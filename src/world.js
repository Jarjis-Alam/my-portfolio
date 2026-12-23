// Tilemap world, collisions, and 2D pixel-art renderer for THE PIXELVERSE

import { LOCATIONS } from "./data.js";
import {
  PALETTE,
  drawBuilding,
  drawBush,
  drawFountain,
  drawLantern,
  drawPlayer,
  drawPlayerArrow,
  drawTree,
  drawWorldPrompt,
} from "./sprites.js?v=6";

export const TILE = 16;
export const MAP_COLS = 40;
export const MAP_ROWS = 28;
export const WORLD_W = MAP_COLS * TILE;
export const WORLD_H = MAP_ROWS * TILE;

// Deterministic hash so grass tufts and cobbles never flicker
function hash(x, y) {
  let n = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

export class GameWorld {
  constructor() {
    this.tiles = [];
    this.colliders = [];
    this.trees = [];
    this.bushes = [];
    this.lanterns = [];
    this.fountain = { x: 18.5, y: 11.2, w: 3, h: 1.8 };
    this.butterflies = [];
    this.birds = [];
    this.pollen = [];
    this.clouds = [];
    this.bursts = []; // location discovery bursts & step dust puffs
    this.buildMap();
  }

  buildMap() {
    // 0 = grass, 1 = path, 2 = water, 3 = stone plaza
    this.tiles = Array.from({ length: MAP_ROWS }, () => new Array(MAP_COLS).fill(0));

    const fillRect = (x0, y0, x1, y1, val) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (y >= 0 && y < MAP_ROWS && x >= 0 && x < MAP_COLS) {
            this.tiles[y][x] = val;
          }
        }
      }
    };

    // Central stone town square
    fillRect(16, 10, 23, 16, 3);
    // Horizontal main road connecting West & East wings
    fillRect(7, 11, 32, 13, 1);
    // Vertical spine connecting north/south plaza & quest board
    fillRect(18, 7, 21, 22, 1);
    // Paths up to Hometown & Creative Forge doors
    fillRect(8, 10, 9, 13, 1);
    fillRect(30, 10, 31, 13, 1);
    // Paths down to Guild Hall & Inventory Room doors
    fillRect(8, 14, 9, 22, 1);
    fillRect(30, 14, 31, 22, 1);
    // Lower loop road linking Guild Hall, Quest Board, Inventory Room
    fillRect(8, 22, 31, 23, 1);

    // Scenic meadow pond (east-north-center)
    fillRect(18, 2, 21, 4, 2);
    fillRect(17, 3, 22, 3, 2);
    // Solid water collision
    this.colliders.push({ x: 17 * TILE, y: 2 * TILE, w: 6 * TILE, h: 3 * TILE });

    // Fountain collision
    this.colliders.push({
      x: this.fountain.x * TILE + 6,
      y: this.fountain.y * TILE + 10,
      w: 36,
      h: 18,
    });

    // Building solid footprints
    LOCATIONS.forEach((loc) => {
      if (loc.id === "questboard") {
        this.colliders.push({
          x: loc.x * TILE + 6,
          y: loc.y * TILE + 14,
          w: loc.w * TILE - 12,
          h: loc.h * TILE - 14,
        });
      } else {
        this.colliders.push({
          x: loc.x * TILE + 4,
          y: loc.y * TILE + 24,
          w: loc.w * TILE - 8,
          h: loc.h * TILE - 24,
        });
      }
    });

    // Outer forest border trees (solid)
    const addTree = (tx, ty, variant = 0) => {
      this.trees.push({ x: tx * TILE, y: ty * TILE, variant });
      this.colliders.push({
        x: tx * TILE + 7,
        y: ty * TILE + 18,
        w: 18,
        h: 12,
      });
    };

    for (let x = 0; x < MAP_COLS; x += 2) {
      if (x < 16 || x > 23) addTree(x, 0, (x / 2) % 3);
      addTree(x, MAP_ROWS - 2, ((x / 2) + 1) % 3);
    }
    for (let y = 2; y < MAP_ROWS - 2; y += 2) {
      addTree(0, y, y % 3);
      addTree(2, y, (y + 1) % 3);
      addTree(MAP_COLS - 2, y, (y + 2) % 3);
      addTree(MAP_COLS - 4, y, y % 3);
    }
    // Decorative interior meadow trees (away from paths & doors)
    addTree(13, 5, 1);
    addTree(24, 5, 2);
    addTree(13, 17, 2);
    addTree(24, 17, 1);

    // Shrubs flanking paths & pond
    const bushCoords = [
      [5, 10], [12, 10], [27, 10], [34, 10],
      [5, 21], [12, 21], [27, 21], [34, 21],
      [16, 4], [23, 4], [15, 15], [24, 15],
      [17, 18], [22, 18],
    ];
    bushCoords.forEach(([tx, ty]) => {
      this.bushes.push({ x: tx * TILE, y: ty * TILE });
      this.colliders.push({ x: tx * TILE + 3, y: ty * TILE + 6, w: 10, h: 7 });
    });

    // Warm pixel lantern posts around plaza & intersections
    this.lanterns = [
      { x: 15.5 * TILE, y: 10.5 * TILE },
      { x: 23.5 * TILE, y: 10.5 * TILE },
      { x: 15.5 * TILE, y: 15.5 * TILE },
      { x: 23.5 * TILE, y: 15.5 * TILE },
      { x: 11 * TILE, y: 11.2 * TILE },
      { x: 28 * TILE, y: 11.2 * TILE },
      { x: 17.2 * TILE, y: 21 * TILE },
      { x: 22 * TILE, y: 21 * TILE },
    ];

    // Gentle ambient butterflies
    for (let i = 0; i < 6; i++) {
      this.butterflies.push({
        baseX: (7 + hash(i, 11) * 26) * TILE,
        baseY: (6 + hash(i, 23) * 16) * TILE,
        phase: i * 1.4,
        color: i % 2 === 0 ? PALETTE.yellow : PALETTE.skyLight,
      });
    }

    // Soft drifting cloud shadows
    this.clouds = [
      { x: 40, y: 60, w: 110, h: 36, speed: 6 },
      { x: 340, y: 210, w: 140, h: 42, speed: 4.5 },
      { x: 510, y: 110, w: 92, h: 30, speed: 7 },
    ];

    // Decorative non-blocking visual storytelling props (keep all collisions unchanged!)
    this.lilyPads = [
      { x: 17.6 * TILE, y: 3.3 * TILE },
      { x: 20.8 * TILE, y: 2.8 * TILE },
      { x: 19.2 * TILE, y: 3.9 * TILE },
    ];
    this.mushrooms = [
      { x: 4.7 * TILE, y: 7.4 * TILE, color: "#E56B55" },
      { x: 13.6 * TILE, y: 7.9 * TILE, color: "#F5D16B" },
      { x: 25.4 * TILE, y: 8.1 * TILE, color: "#E56B55" },
      { x: 34.4 * TILE, y: 19.2 * TILE, color: "#E56B55" },
      { x: 13.9 * TILE, y: 20.2 * TILE, color: "#F5D16B" },
      { x: 26.2 * TILE, y: 20.1 * TILE, color: "#D97C8C" },
    ];
    this.fenceRuns = [
      // Hometown cozy picket fence flanks
      { x: 4.6 * TILE, y: 10.1 * TILE, w: 20 },
      { x: 12.2 * TILE, y: 10.1 * TILE, w: 16 },
      // Inventory Room hedge border rail
      { x: 26.6 * TILE, y: 21.1 * TILE, w: 18 },
      { x: 34.2 * TILE, y: 21.1 * TILE, w: 16 },
    ];
    this.signposts = [
      { x: 16.2 * TILE, y: 10.2 * TILE },
      { x: 23.2 * TILE, y: 10.2 * TILE },
    ];

    // Flocks of tiny pixel birds gliding gently across the village
    this.birds = [
      { x: -20, y: 68, speed: 24, phase: 0.0, size: 1 },
      { x: -34, y: 78, speed: 24, phase: 1.1, size: 1 },
      { x: 240, y: 196, speed: 19, phase: 2.3, size: 1 },
      { x: 254, y: 188, speed: 19, phase: 3.1, size: 1 },
    ];

    // Subtle floating pollen motes catching the sunlight
    for (let i = 0; i < 18; i++) {
      this.pollen.push({
        x: (4 + hash(i, 41) * 32) * TILE,
        y: (3 + hash(i, 53) * 22) * TILE,
        phase: hash(i, 67) * Math.PI * 2,
        speed: 4 + hash(i, 79) * 5,
      });
    }
  }

  spawnDiscoveryBurst(x, y, color = PALETTE.yellow) {
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const spd = 28 + (i % 3) * 14;
      this.bursts.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 8,
        life: 0,
        maxLife: 0.65,
        size: i % 2 === 0 ? 3 : 2,
        color: i % 3 === 0 ? PALETTE.cream : color,
      });
    }
  }

  spawnStepDust(x, y) {
    this.bursts.push({
      x: x + (Math.random() - 0.5) * 4,
      y: y - 1,
      vx: (Math.random() - 0.5) * 10,
      vy: -6 - Math.random() * 6,
      life: 0,
      maxLife: 0.32,
      size: 2,
      color: "rgba(235, 211, 169, 0.72)",
    });
  }

  updateEffects(dt) {
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const p = this.bursts[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.bursts.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
    }
  }

  isBlocked(px, py, radius = 5) {
    // World boundary clamp
    if (px - radius < 4 * TILE || px + radius > (MAP_COLS - 4) * TILE) return true;
    if (py - radius < 2 * TILE || py + radius > (MAP_ROWS - 2) * TILE) return true;

    const box = {
      x: px - radius,
      y: py - radius + 2,
      w: radius * 2,
      h: radius * 1.6,
    };

    for (let i = 0; i < this.colliders.length; i++) {
      const c = this.colliders[i];
      if (
        box.x < c.x + c.w &&
        box.x + box.w > c.x &&
        box.y < c.y + c.h &&
        box.y + box.h > c.y
      ) {
        return true;
      }
    }
    return false;
  }

  findNearbyLocation(px, py) {
    let best = null;
    let bestDist = Infinity;
    for (const loc of LOCATIONS) {
      const dx = px / TILE - loc.doorX;
      const dy = py / TILE - loc.doorY;
      const d = Math.hypot(dx, dy);
      if (d <= loc.interactRadius && d < bestDist) {
        best = loc;
        bestDist = d;
      }
    }
    return best;
  }

  findLocationAtWorldPoint(wx, wy) {
    for (const loc of LOCATIONS) {
      const lx = loc.x * TILE;
      const ly = loc.y * TILE;
      const lw = loc.w * TILE;
      const lh = loc.h * TILE;
      if (wx >= lx - 4 && wx <= lx + lw + 4 && wy >= ly - 8 && wy <= ly + lh + 10) {
        return loc;
      }
    }
    return null;
  }

  renderGround(ctx, tick, reducedMotion, snowMix = 0, rainMix = 0) {
    const waterFrame = reducedMotion ? 0 : Math.floor(tick * 2.5) % 4;
    for (let y = 0; y < MAP_ROWS; y++) {
      for (let x = 0; x < MAP_COLS; x++) {
        const t = this.tiles[y][x];
        const px = x * TILE;
        const py = y * TILE;
        const h = hash(x, y);

        if (t === 0) {
          // Lush multi-tone meadow grass with organic moss & sunlit patches
          const patch = Math.sin(x * 0.45) * Math.cos(y * 0.45);
          ctx.fillStyle = patch > 0.35 ? "#6EB360" : patch < -0.32 ? "#599A54" : PALETTE.grass;
          ctx.fillRect(px, py, TILE, TILE);

          // Tiny clovers / grass speckles for painterly richness
          if (h > 0.8) {
            const sway = reducedMotion ? 0 : Math.round(Math.sin(tick * 2.4 + x * 0.5 + y * 0.35));
            ctx.fillStyle = "#86CC6C";
            ctx.fillRect(px + 3 + sway, py + 4, 1, 3);
            ctx.fillRect(px + 5, py + 5, 1, 2);
            ctx.fillRect(px + 10 + sway, py + 10, 1, 3);
            ctx.fillRect(px + 12, py + 11, 1, 2);
          } else if (h > 0.58 && h <= 0.72) {
            ctx.fillStyle = "#76BC63";
            ctx.fillRect(px + 2, py + 9, 2, 1);
            ctx.fillRect(px + 11, py + 3, 2, 1);
          } else if (h < 0.22) {
            ctx.fillStyle = "#488147";
            ctx.fillRect(px + 5, py + 10, 3, 1);
            ctx.fillRect(px + 9, py + 4, 2, 1);
          }

          // Richer wildflower clusters (yellow, cream, sky, soft coral)
          if (h > 0.945) {
            ctx.fillStyle = "#F5D16B";
            ctx.fillRect(px + 6, py + 7, 2, 2);
            ctx.fillStyle = "#FFF7DC";
            ctx.fillRect(px + 8, py + 6, 2, 2);
            ctx.fillStyle = "#488147";
            ctx.fillRect(px + 7, py + 9, 2, 1);
          } else if (h > 0.91 && h <= 0.945) {
            ctx.fillStyle = "#B9E4F2";
            ctx.fillRect(px + 10, py + 4, 2, 2);
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(px + 11, py + 4, 1, 1);
          } else if (h > 0.885 && h <= 0.91) {
            ctx.fillStyle = "#F29D8E";
            ctx.fillRect(px + 4, py + 11, 2, 2);
            ctx.fillStyle = "#FFE5B4";
            ctx.fillRect(px + 5, py + 11, 1, 1);
          }

          // Crisp snowy white ground layer with pixel snowdrifts & ice sparkles during SNOW mode
          if (snowMix > 0.01) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, snowMix);
            ctx.fillStyle = patch > 0.35 ? "#F6FAFF" : patch < -0.32 ? "#DAE7F5" : "#EBF3FC";
            ctx.fillRect(px, py, TILE, TILE);
            // Soft pixel snowdrift ridge
            if (h > 0.52) {
              ctx.fillStyle = "#FFFFFF";
              ctx.fillRect(px + 2, py + 3, 6, 2);
              ctx.fillRect(px + 3, py + 2, 4, 1);
              ctx.fillStyle = "#C3D6EB";
              ctx.fillRect(px + 2, py + 5, 6, 1);
            } else if (h < 0.28) {
              ctx.fillStyle = "#CFE0F2";
              ctx.fillRect(px + 7, py + 10, 5, 2);
              ctx.fillRect(px + 3, py + 6, 3, 1);
            }
            // Subtle ice-crystal sparkle dots
            if (h > 0.78) {
              ctx.fillStyle = "#FFFFFF";
              ctx.fillRect(px + 11, py + 4, 1, 1);
              ctx.fillRect(px + 4, py + 12, 1, 1);
            }
            // Tiny blue-tinted shadow speckle for textured depth
            if (h > 0.38 && h <= 0.52) {
              ctx.fillStyle = "#BFD3E8";
              ctx.fillRect(px + 10, py + 9, 2, 1);
            }
            ctx.restore();
          }
        } else if (t === 1) {
          // Layered warm flagstone / cobblestone road with subtle mortar seams
          ctx.fillStyle = "#C9A978";
          ctx.fillRect(px, py, TILE, TILE);
          // Inset warm bricks
          ctx.fillStyle = h > 0.45 ? "#DEC295" : "#D4B685";
          ctx.fillRect(px + 1, py + 1, 6, 6);
          ctx.fillRect(px + 9, py + 1, 6, 6);
          ctx.fillRect(px + 1, py + 9, 8, 6);
          ctx.fillRect(px + 11, py + 9, 4, 6);
          // Sunlit top highlights
          ctx.fillStyle = "#F0DBB5";
          ctx.fillRect(px + 1, py + 1, 5, 1);
          ctx.fillRect(px + 9, py + 1, 5, 1);
          ctx.fillRect(px + 1, py + 9, 6, 1);
          // Mortar speckles
          if (h > 0.72) {
            ctx.fillStyle = "#A98A5D";
            ctx.fillRect(px + 4, py + 4, 2, 1);
            ctx.fillRect(px + 12, py + 12, 1, 1);
          }

          // Natural curbing & grass tuft edge framing
          if (y > 0 && this.tiles[y - 1][x] === 0) {
            ctx.fillStyle = snowMix > 0.2 ? "#C8DAEE" : "#8C6F47";
            ctx.fillRect(px, py, TILE, 1);
            ctx.fillStyle = snowMix > 0.2 ? "#FFFFFF" : "#7DC268";
            ctx.fillRect(px + (x % 3) * 4 + 1, py, 3, 1);
          }
          if (y < MAP_ROWS - 1 && this.tiles[y + 1][x] === 0) {
            ctx.fillStyle = "#8C6F47";
            ctx.fillRect(px, py + TILE - 1, TILE, 1);
            if (h > 0.4) {
              ctx.fillStyle = "#488147";
              ctx.fillRect(px + (x % 4) * 3 + 2, py + TILE - 2, 2, 1);
            }
          }
          if (x > 0 && this.tiles[y][x - 1] === 0) {
            ctx.fillStyle = "#8C6F47";
            ctx.fillRect(px, py, 1, TILE);
          }
          if (x < MAP_COLS - 1 && this.tiles[y][x + 1] === 0) {
            ctx.fillStyle = snowMix > 0.2 ? "#C8DAEE" : "#8C6F47";
            ctx.fillRect(px + TILE - 1, py, 1, TILE);
          }

          // Wet cobblestone specular reflections during RAIN mode
          if (rainMix > 0.05) {
            ctx.save();
            ctx.globalAlpha = Math.min(0.45, rainMix * 0.42);
            ctx.fillStyle = "#5B8FB8";
            ctx.fillRect(px + 2, py + 2, 5, 2);
            if (h > 0.55) {
              ctx.fillStyle = "#B9E4F2";
              ctx.fillRect(px + 9, py + 10, 4, 1);
            }
            ctx.restore();
          }
        } else if (t === 3) {
          // Decorative patterned central town square flagstones
          const alt = (x + y) % 2 === 0;
          ctx.fillStyle = alt ? "#E2D7BE" : "#CFC3A5";
          ctx.fillRect(px, py, TILE, TILE);
          ctx.fillStyle = alt ? "#F2E9D4" : "#DBD0B6";
          ctx.fillRect(px + 1, py + 1, TILE - 2, 2);
          ctx.fillStyle = "#A99C80";
          ctx.fillRect(px, py + TILE - 1, TILE, 1);
          ctx.fillRect(px + TILE - 1, py, 1, TILE);
          // Subtle inner stone tile rosette accents on the plaza corners
          if ((x === 16 || x === 23) && (y === 10 || y === 16)) {
            ctx.fillStyle = "#B89A68";
            ctx.fillRect(px + 5, py + 5, 6, 6);
            ctx.fillStyle = "#E8CFA3";
            ctx.fillRect(px + 6, py + 6, 4, 4);
          }
        } else if (t === 2) {
          // Animated 16-bit water pond
          ctx.fillStyle = PALETTE.waterDeep;
          ctx.fillRect(px, py, TILE, TILE);
          ctx.fillStyle = PALETTE.waterMid;
          ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
          const off = (waterFrame + (x % 2)) * 2;
          ctx.fillStyle = PALETTE.skyLight;
          ctx.fillRect(px + 2 + (off % 8), py + 5, 4, 1);
          ctx.fillRect(px + 8 - (off % 6), py + 11, 3, 1);
          if (y > 0 && this.tiles[y - 1][x] === 0) {
            ctx.fillStyle = PALETTE.forestDark;
            ctx.fillRect(px, py, TILE, 2);
            // Animated shoreline foam ripple
            const foam = (waterFrame + x) % 3 === 0 ? 1 : 0;
            if (foam) {
              ctx.fillStyle = PALETTE.skyLight;
              ctx.fillRect(px + 2, py + 2, 5, 1);
            }
          }
          if (y < MAP_ROWS - 1 && this.tiles[y + 1][x] === 0) {
            const foam = (waterFrame + x + 1) % 3 === 0 ? 1 : 0;
            if (foam) {
              ctx.fillStyle = PALETTE.skyLight;
              ctx.fillRect(px + 6, py + TILE - 2, 5, 1);
            }
          }
          // Frozen pale-blue ice sheen & diagonal specular shine lines during SNOW mode
          if (snowMix > 0.05) {
            ctx.save();
            ctx.globalAlpha = Math.min(0.82, snowMix * 0.85);
            ctx.fillStyle = "#CFE9FA";
            ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
            ctx.fillStyle = "#FFFFFF";
            if ((x + y) % 2 === 0) {
              ctx.fillRect(px + 3, py + 3, 2, 2);
              ctx.fillRect(px + 5, py + 5, 2, 2);
              ctx.fillRect(px + 7, py + 7, 2, 2);
            } else {
              ctx.fillRect(px + 10, py + 4, 3, 1);
              ctx.fillRect(px + 4, py + 11, 4, 1);
            }
            ctx.restore();
          }
        }
      }
    }
  }

  render(ctx, player, tick, hoveredLocId, nearbyLoc, visitedSet, reducedMotion, timeId = "day", snowMix = 0, rainMix = 0) {
    this.renderGround(ctx, tick, reducedMotion, snowMix, rainMix);

    // Floating pond lily pads & tiny blooming lotus
    for (const lp of this.lilyPads) {
      const bob = reducedMotion ? 0 : Math.round(Math.sin(tick * 1.8 + lp.x) * 0.8);
      const lx = Math.round(lp.x);
      const ly = Math.round(lp.y) + bob;
      ctx.fillStyle = "#2E6A46";
      ctx.fillRect(lx, ly, 7, 5);
      ctx.fillStyle = "#5DA862";
      ctx.fillRect(lx + 1, ly + 1, 5, 3);
      ctx.fillStyle = "#4F98BC";
      ctx.fillRect(lx + 5, ly + 2, 2, 1); // lily notch
      if (lp.x > 19 * TILE && lp.x < 20 * TILE) {
        ctx.fillStyle = "#F5A8B8";
        ctx.fillRect(lx + 2, ly, 2, 2);
      }
      if (snowMix > 0.25) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.85, snowMix);
        ctx.fillStyle = "#EBF6FF";
        ctx.fillRect(lx + 1, ly, 5, 1);
        ctx.restore();
      }
    }

    // Organic shoreline foam, mossy boulders & shimmering water caustics around north pond
    if (!reducedMotion) {
      for (const lp of this.lilyPads) {
        const rx = Math.round(lp.x + 3);
        const ry = Math.round(lp.y + 3);
        const pulse = (Math.sin(tick * 2.2 + lp.x * 0.15) + 1) * 0.5;
        ctx.fillStyle = `rgba(215, 244, 255, ${(0.12 + pulse * 0.18).toFixed(2)})`;
        ctx.fillRect(rx - 4, ry + 3, 8, 1);
      }
      // Subtle animated water caustic glints inside pond
      const pondX = 18 * TILE;
      const pondY = 1 * TILE;
      for (let i = 0; i < 6; i++) {
        const cx = Math.round(pondX + ((i * 22 + tick * 7) % (4 * TILE)));
        const cy = Math.round(pondY + 4 + ((i * 11) % (2 * TILE)));
        const a = 0.22 + Math.sin(tick * 3.5 + i * 1.3) * 0.18;
        ctx.fillStyle = `rgba(235, 250, 255, ${a.toFixed(2)})`;
        ctx.fillRect(cx, cy, 4, 1);
      }
      // Water splash ripple ring when player stands close to pond or fountain
      const dFount = Math.hypot(player.x - (this.fountain.x * TILE + 24), player.y - (this.fountain.y * TILE + 18));
      if (dFount < 42) {
        const rf = (tick * 1.4) % 1;
        ctx.strokeStyle = `rgba(220, 245, 255, ${(0.45 * (1 - rf)).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(this.fountain.x * TILE + 24, this.fountain.y * TILE + 18, 10 + rf * 16, 4 + rf * 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Swaying living tall grass tufts that physically bend as Jarjis walks through them
    const tufts = [
      [14, 10], [15, 11], [24, 10], [25, 11],
      [13, 17], [14, 18], [26, 17], [27, 18],
      [11, 13], [29, 13], [16, 22], [23, 22],
      [8, 15], [32, 15], [10, 21], [30, 21],
    ];
    for (const [tx, ty] of tufts) {
      const gx = tx * TILE + 4;
      const gy = ty * TILE + 8;
      const dist = Math.hypot(player.x - gx, player.y - gy);
      const push = dist < 18 ? (player.x < gx ? 2 : -2) : 0;
      const sway = reducedMotion ? 0 : Math.round(Math.sin(tick * 2.6 + tx + ty) * 1.1) + push;
      ctx.fillStyle = snowMix > 0.4 ? "#BFD3E8" : "#2E6A3A";
      ctx.fillRect(gx, gy, 1, 4);
      ctx.fillRect(gx + 3, gy - 1, 1, 5);
      ctx.fillRect(gx + 6, gy + 1, 1, 3);
      ctx.fillStyle = snowMix > 0.4 ? "#FFFFFF" : "#7DC268";
      ctx.fillRect(gx + sway, gy - 1, 1, 2);
      ctx.fillRect(gx + 3 + sway, gy - 2, 1, 2);
      ctx.fillRect(gx + 6 + sway, gy, 1, 2);
    }

    // Tiny mushrooms tucked beside tree groves
    for (const m of this.mushrooms) {
      ctx.fillStyle = PALETTE.cream;
      ctx.fillRect(Math.round(m.x) + 1, Math.round(m.y) + 2, 2, 2);
      ctx.fillStyle = m.color;
      ctx.fillRect(Math.round(m.x), Math.round(m.y), 4, 2);
      ctx.fillStyle = "#FFF8DC";
      ctx.fillRect(Math.round(m.x) + 1, Math.round(m.y), 1, 1);
    }

    // Cozy picket fences & wooden crossroads signposts
    for (const f of this.fenceRuns) {
      const fx = Math.round(f.x);
      const fy = Math.round(f.y);
      ctx.fillStyle = "rgba(16,25,40,0.22)";
      ctx.fillRect(fx, fy + 6, f.w, 2);
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(fx, fy + 2, f.w, 2);
      ctx.fillStyle = PALETTE.cream;
      for (let x = 0; x < f.w; x += 5) {
        ctx.fillRect(fx + x, fy, 3, 6);
        ctx.fillStyle = PALETTE.woodLight;
        ctx.fillRect(fx + x + 1, fy + 4, 1, 2);
        ctx.fillStyle = PALETTE.cream;
      }
    }

    for (const sp of this.signposts) {
      const sx = Math.round(sp.x);
      const sy = Math.round(sp.y);
      ctx.fillStyle = "rgba(16,25,40,0.25)";
      ctx.fillRect(sx + 1, sy + 9, 8, 2);
      ctx.fillStyle = PALETTE.outline;
      ctx.fillRect(sx + 3, sy + 4, 4, 6);
      ctx.fillRect(sx, sy, 10, 6);
      ctx.fillStyle = PALETTE.woodLight;
      ctx.fillRect(sx + 1, sy + 1, 8, 4);
      ctx.fillStyle = PALETTE.cream;
      ctx.fillRect(sx + 2, sy + 2, 6, 1);
    }

    // Depth-sorted drawables (Y-sorting for genuine 16-bit RPG depth)
    const drawables = [];

    for (const t of this.trees) {
      drawables.push({
        y: t.y + 28,
        draw: () => drawTree(ctx, t.x, t.y, t.variant, reducedMotion ? 0 : tick, snowMix),
      });
    }

    for (const b of this.bushes) {
      drawables.push({
        y: b.y + 12,
        draw: () => drawBush(ctx, b.x, b.y, snowMix),
      });
    }

    for (const l of this.lanterns) {
      drawables.push({
        y: l.y + 14,
        draw: () => drawLantern(ctx, l.x, l.y, tick),
      });
    }

    drawables.push({
      y: this.fountain.y * TILE + 26,
      draw: () => drawFountain(ctx, this.fountain.x * TILE, this.fountain.y * TILE, tick),
    });

    for (const loc of LOCATIONS) {
      drawables.push({
        y: (loc.y + loc.h) * TILE - 2,
        draw: () =>
          drawBuilding(
            ctx,
            loc,
            TILE,
            tick,
            hoveredLocId === loc.id,
            visitedSet.has(loc.id),
            snowMix,
            timeId
          ),
      });
    }

    drawables.push({
      y: player.y + 2,
      draw: () => {
        const a = typeof player.alpha === "number" ? player.alpha : 1;
        if (a <= 0.01) return;
        const ax = typeof player.arrowX === "number" ? player.arrowX : player.x;
        const ay = typeof player.arrowY === "number" ? player.arrowY : player.y;
        if (a < 0.999) {
          ctx.save();
          ctx.globalAlpha = a;
          drawPlayer(ctx, player.x, player.y, player.dir, player.frame, tick, Boolean(player.waving));
          drawPlayerArrow(ctx, ax, ay, tick);
          ctx.restore();
        } else {
          drawPlayer(ctx, player.x, player.y, player.dir, player.frame, tick, Boolean(player.waving));
          drawPlayerArrow(ctx, ax, ay, tick);
        }
      },
    });

    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.draw();

    // Warm golden-amber lantern ground halos during DUSK golden hour
    if (timeId === "dusk") {
      ctx.save();
      for (const l of this.lanterns) {
        const lx = l.x + 8;
        const ly = l.y + 14;
        const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
        g.addColorStop(0, "rgba(255, 206, 112, 0.32)");
        g.addColorStop(1, "rgba(255, 168, 72, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Swaying Village Square festival bunting stretched between upper lamp posts
    if (!reducedMotion) {
      const bCols = ["#F5D16B", "#E58B50", "#69B7D8", "#F5EACD", "#8C72BC"];
      const x0 = 16.5 * TILE;
      const x1 = 23.5 * TILE;
      const yBase = 10.6 * TILE;
      const steps = 10;
      ctx.fillStyle = "#3B2820";
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const bx = Math.round(x0 + (x1 - x0) * u);
        const sag = Math.sin(u * Math.PI) * 5 + Math.sin(tick * 2.2 + u * 4) * 0.8;
        const by = Math.round(yBase + sag);
        ctx.fillRect(bx, by, 2, 1);
        if (i < steps) {
          ctx.fillStyle = bCols[i % bCols.length];
          ctx.fillRect(bx + 2, by + 1, 4, 3);
          ctx.fillRect(bx + 3, by + 4, 2, 1);
          ctx.fillStyle = "#3B2820";
        }
      }
    }

    // Animated HD-2D architectural storytelling & warm bounce light per building
    for (const loc of LOCATIONS) {
      const bx = loc.x * TILE;
      const by = loc.y * TILE;
      const bw = loc.w * TILE;
      const bh = loc.h * TILE;

      // Directional long ground shadow shifting across DAY / DUSK / NIGHT
      const shadowShift = timeId === "dusk" ? 10 : timeId === "night" ? 6 : 3;
      ctx.fillStyle = timeId === "dusk" ? "rgba(48, 22, 58, 0.22)" : "rgba(16, 25, 40, 0.14)";
      ctx.fillRect(bx + 4 + shadowShift, by + bh - 1, bw - 2, 4 + Math.round(shadowShift * 0.35));

      if (!reducedMotion) {
        if (loc.id === "forge") {
          // Rising hot glowing ember sparks from the forge smelter chimney
          for (let i = 0; i < 4; i++) {
            const p = (tick * 0.9 + i * 0.27) % 1;
            const ex = Math.round(bx + 18 + Math.sin(tick * 3 + i * 2) * 5);
            const ey = Math.round(by - 6 - p * 24);
            ctx.fillStyle = `rgba(255, 198, 92, ${(1 - p).toFixed(2)})`;
            ctx.fillRect(ex, ey, i % 2 === 0 ? 2 : 1, 1);
          }
          // Warm flickering doorway bounce glow spilling across the plaza
          const flick = 0.12 + Math.sin(tick * 8) * 0.05;
          ctx.fillStyle = `rgba(255, 148, 66, ${flick.toFixed(2)})`;
          ctx.fillRect(bx + bw - 38, by + bh - 2, 28, 8);
        } else if (loc.id === "guild") {
          // Subtle royal stained-glass light wash spilling south onto the stone steps
          ctx.fillStyle = "rgba(185, 152, 255, 0.11)";
          ctx.fillRect(bx + 18, by + bh, bw - 36, 9);
          // Tiny waving pennant flags fluttering on the roof corners
          const wave = Math.sin(tick * 5) > 0 ? 1 : 0;
          ctx.fillStyle = "#F5D16B";
          ctx.fillRect(bx + 6, by + 2, 2, 8);
          ctx.fillStyle = "#8C72BC";
          ctx.fillRect(bx + 8, by + 2 + wave, 6, 3);
        } else if (loc.id === "inventory") {
          // Observatory dome starlight sparkles rotating gently
          for (let i = 0; i < 3; i++) {
            const ang = tick * 1.4 + i * 2.1;
            const sx = Math.round(bx + bw / 2 + Math.cos(ang) * 14);
            const sy = Math.round(by + 10 + Math.sin(ang) * 5);
            ctx.fillStyle = "rgba(215, 244, 255, 0.85)";
            ctx.fillRect(sx, sy, 2, 2);
          }
        } else if (loc.id === "hometown") {
          // Warm cozy porch lantern pool spilling onto the welcome step
          const glow = 0.12 + Math.sin(tick * 3.2) * 0.03;
          ctx.fillStyle = `rgba(255, 224, 130, ${glow.toFixed(2)})`;
          ctx.fillRect(bx + bw / 2 - 14, by + bh - 2, 28, 9);
        }
      }
    }

    // Active burst particles (discovery sparkles & walking dust puffs)
    for (const p of this.bursts) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      ctx.restore();
    }

    // Crisp in-world floating proximity prompt above the active nearby building
    if (nearbyLoc) {
      drawWorldPrompt(ctx, nearbyLoc, TILE, tick);
    }

    // Ambient butterflies, sunlit pollen, birds & cloud shadows
    if (!reducedMotion) {
      for (const bf of this.butterflies) {
        const bx = Math.round(bf.baseX + Math.sin(tick * 1.1 + bf.phase) * 14);
        const by = Math.round(bf.baseY + Math.cos(tick * 1.6 + bf.phase) * 8);
        const flap = Math.sin(tick * 14 + bf.phase) > 0 ? 1 : 0;
        ctx.fillStyle = bf.color;
        ctx.fillRect(bx, by, 2 + flap, 2);
        ctx.fillStyle = PALETTE.outline;
        ctx.fillRect(bx + 1, by + 1, 1, 1);
      }

      // Drifting sunlit pollen motes
      for (const m of this.pollen) {
        const mx = Math.round(m.x + Math.sin(tick * 0.6 + m.phase) * 8);
        const my = Math.round((m.y - tick * m.speed + WORLD_H * 4) % WORLD_H);
        const alpha = 0.28 + Math.sin(tick * 2.2 + m.phase) * 0.2;
        ctx.fillStyle = `rgba(245, 234, 205, ${alpha.toFixed(2)})`;
        ctx.fillRect(mx, my, 1, 1);
      }

      // Tiny animated pixel birds flapping across the sky with faint ground shadow
      for (const bird of this.birds) {
        const bx = Math.round(((bird.x + tick * bird.speed) % (WORLD_W + 80)) - 40);
        const by = Math.round(bird.y + Math.sin(tick * 1.4 + bird.phase) * 4);
        const wingUp = Math.sin(tick * 10 + bird.phase) > 0;
        // Shadow below bird
        ctx.fillStyle = "rgba(16, 25, 40, 0.14)";
        ctx.fillRect(bx, by + 22, 5, 2);
        // Bird silhouette
        ctx.fillStyle = PALETTE.cream;
        ctx.fillRect(bx + 2, by, 2, 1);
        ctx.fillStyle = PALETTE.navy;
        if (wingUp) {
          ctx.fillRect(bx, by - 1, 2, 1);
          ctx.fillRect(bx + 4, by - 1, 2, 1);
        } else {
          ctx.fillRect(bx, by + 1, 2, 1);
          ctx.fillRect(bx + 4, by + 1, 2, 1);
        }
      }

      // Foreground parallax canopy silhouettes drifting slightly faster near top corners
      const pxShift = Math.round(Math.sin(tick * 0.55) * 3 - (player.x - WORLD_W / 2) * 0.04);
      ctx.fillStyle = "rgba(18, 38, 28, 0.28)";
      ctx.fillRect(-10 + pxShift, -4, 46, 12);
      ctx.fillRect(-4 + pxShift, 6, 26, 8);
      ctx.fillRect(WORLD_W - 38 + pxShift, -4, 48, 12);
      ctx.fillRect(WORLD_W - 22 + pxShift, 6, 28, 8);

      // Soft pixel cloud shadows drifting across the village
      ctx.fillStyle = "rgba(23, 36, 58, 0.08)";
      for (const c of this.clouds) {
        const cx = ((c.x + tick * c.speed) % (WORLD_W + c.w)) - c.w;
        ctx.fillRect(Math.round(cx), c.y, c.w, c.h);
        ctx.fillRect(Math.round(cx + 12), c.y - 6, c.w - 24, 6);
      }
    }
  }
}
