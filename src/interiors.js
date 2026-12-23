// Revamped 16-bit SNES Cozy Pixel-Art Interiors for ALL 5 locations in THE PIXELVERSE:
// Rich brick/stone chimney fireplaces, exposed ceiling beams, wainscoting,
// bookshelves, potted plants, sunlit window shafts, tapestries, and 10 unique cat breeds.

import { PROJECTS, SKILL_CATEGORIES } from "./data.js?v=2";
import { PALETTE, actLabel, drawPlayer, drawPlayerArrow, isTouchUI } from "./sprites.js?v=6";

export const INT_TILE = 16;

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawFireplace(ctx, cx, y, tick, accent = "#E58B50", wide = false) {
  const fw = wide ? 44 : 34;
  const x = Math.round(cx - fw / 2);
  const f1 = Math.sin(tick * 8 + cx) > 0 ? 1 : 0;
  const f2 = Math.cos(tick * 11 + cx) > 0 ? 1 : 0;

  // Chimney flue extending up to ceiling
  px(ctx, cx - 10, 0, 20, y + 6, PALETTE.outline);
  px(ctx, cx - 8, 0, 16, y + 6, PALETTE.stoneDark);
  px(ctx, cx - 6, 0, 4, y + 6, PALETTE.stone);
  // Subtle brick courses on chimney
  for (let by = 4; by < y + 4; by += 6) {
    px(ctx, cx - 8, by, 16, 1, PALETTE.outline);
  }

  // Stone hearth body
  px(ctx, x, y, fw, 32, PALETTE.outline);
  px(ctx, x + 2, y + 2, fw - 4, 28, PALETTE.stone);
  px(ctx, x + 2, y + 2, fw - 4, 3, PALETTE.stoneLight);
  // Thick carved wood/stone mantel shelf
  px(ctx, x - 3, y + 5, fw + 6, 5, PALETTE.outline);
  px(ctx, x - 2, y + 6, fw + 4, 3, PALETTE.woodLight);
  // Little candle / potion bottle on mantel
  px(ctx, x + 4, y + 1, 3, 4, PALETTE.cream);
  px(ctx, x + 5, y - f1, 1, 2, PALETTE.yellow);
  px(ctx, x + fw - 8, y + 1, 4, 4, PALETTE.outline);
  px(ctx, x + fw - 7, y + 2, 2, 2, PALETTE.skyLight);

  // Arched firebox opening
  const ox = x + 7;
  const ow = fw - 14;
  px(ctx, ox, y + 13, ow, 19, PALETTE.outline);
  px(ctx, ox + 2, y + 15, ow - 4, 15, "#1E1418");
  // Logs
  px(ctx, ox + 3, y + 26, ow - 6, 3, PALETTE.woodDark);
  px(ctx, ox + 5, y + 25, ow - 10, 2, PALETTE.wood);
  // Animated crackling flame
  px(ctx, ox + 4, y + 20, ow - 8, 7, "#B43C24");
  px(ctx, ox + 5, y + 18 + f1, ow - 10, 8, accent);
  px(ctx, ox + 7, y + 19 + f2, ow - 14, 6, PALETTE.yellow);
  px(ctx, cx - 2, y + 22 + f1, 4, 3, "#FFF9D9");

  // Warm hearth stone apron on floor
  px(ctx, x - 2, y + 32, fw + 4, 7, PALETTE.outline);
  px(ctx, x, y + 33, fw, 5, PALETTE.stoneLight);
  px(ctx, x + 4, y + 34, fw - 8, 3, PALETTE.stone);

  // Warm crackling light pool spilling onto the floor
  ctx.fillStyle = f1 ? "rgba(255, 196, 102, 0.2)" : "rgba(255, 168, 82, 0.14)";
  ctx.fillRect(x - 10, y + 30, fw + 20, 22);
  ctx.fillStyle = "rgba(255, 218, 128, 0.16)";
  ctx.fillRect(x - 2, y + 32, fw + 4, 12);
}

function drawPottedPlant(ctx, x, y) {
  ctx.fillStyle = "rgba(16, 25, 40, 0.28)";
  ctx.fillRect(x + 1, y + 14, 10, 2);
  // Terracotta pot
  px(ctx, x + 2, y + 8, 8, 7, PALETTE.outline);
  px(ctx, x + 3, y + 9, 6, 5, PALETTE.orangeDark);
  px(ctx, x + 1, y + 7, 10, 3, PALETTE.outline);
  px(ctx, x + 2, y + 8, 8, 1, PALETTE.orangeLight);
  // Lush leaves
  px(ctx, x + 2, y + 2, 8, 5, PALETTE.outline);
  px(ctx, x + 3, y + 3, 6, 3, PALETTE.forest);
  px(ctx, x + 4, y + 1, 4, 4, PALETTE.forestLight);
  px(ctx, x + 5, y + 1, 2, 2, "#88CC6E");
}

function drawWallSconce(ctx, x, y, tick) {
  const glow = Math.sin(tick * 6 + x) > 0 ? 1 : 0;
  px(ctx, x, y + 3, 4, 5, PALETTE.woodDark);
  px(ctx, x - 1, y, 6, 4, PALETTE.outline);
  px(ctx, x, y + 1, 4, 2, glow ? PALETTE.yellow : PALETTE.orangeLight);
  ctx.fillStyle = glow ? "rgba(255, 218, 118, 0.22)" : "rgba(255, 178, 86, 0.16)";
  ctx.fillRect(x - 6, y - 5, 16, 16);
}

function drawBreedCat(ctx, cx, bottomY, breed, tick) {
  const bob = Math.sin(tick * 2.2 + cx * 0.08) > 0.55 ? 1 : 0;
  const tail = Math.sin(tick * 4.5 + cx * 0.1) > 0 ? -1 : 1;
  const x = Math.round(cx - 6);
  const y = Math.round(bottomY - 8);

  const coats = {
    calico: { body: "#F7F3EA", spot: "#E58B50", dark: "#2A2530", ear: "#E58B50", eye: "#17243A" },
    siamese: { body: "#F2E6D0", spot: "#E5D3B3", dark: "#5C4033", ear: "#4E3428", eye: "#4DA8DA" },
    tuxedo: { body: "#202430", spot: "#FFFFFF", dark: "#10131C", ear: "#202430", eye: "#F5D16B" },
    russian: { body: "#728299", spot: "#8FA1B8", dark: "#4A5669", ear: "#728299", eye: "#64D98B" },
    persian: { body: "#FAF4E6", spot: "#FFFFFF", dark: "#D8CEBA", ear: "#E5DEC9", eye: "#E58B50" },
    bengal: { body: "#D9924C", spot: "#6B3F1E", dark: "#4A2912", ear: "#D9924C", eye: "#64D98B" },
    sphynx: { body: "#DFC0B4", spot: "#CFA89B", dark: "#B0897B", ear: "#D4A396", eye: "#69B7D8" },
    fold: { body: "#A3ACB8", spot: "#CBD2DC", dark: "#707885", ear: "#7F8896", eye: "#F5D16B" },
    british: { body: "#7B8A9C", spot: "#99A8BA", dark: "#536070", ear: "#6A788A", eye: "#E58B50" },
    tabby: { body: "#E89B4E", spot: "#BA6525", dark: "#8C4315", ear: "#E89B4E", eye: "#4A8256" },
  };
  const c = coats[breed] || coats.tabby;

  ctx.fillStyle = "rgba(16, 25, 40, 0.28)";
  ctx.fillRect(x + 1, Math.round(bottomY - 1), 10, 2);
  px(ctx, x + 1, y + 2, 10, 5 + bob, PALETTE.outline);
  px(ctx, x + 2, y + 3, 8, 3 + bob, c.body);
  px(ctx, x + 3, y + 3, 4, 2, c.spot);
  if (breed === "calico") px(ctx, x + 7, y + 4, 2, 2, c.dark);
  px(ctx, x + 7, y, 5, 4, PALETTE.outline);
  px(ctx, x + 8, y + 1, 3, 2, breed === "siamese" ? c.dark : c.body);
  if (breed === "fold") {
    px(ctx, x + 7, y + 1, 1, 1, c.ear);
    px(ctx, x + 11, y + 1, 1, 1, c.ear);
  } else {
    px(ctx, x + 7, y - 1, 2, 2, c.ear);
    px(ctx, x + 10, y - 1, 2, 2, c.ear);
  }
  px(ctx, x + 8, y + 2, 1, 1, c.eye);
  px(ctx, x + 10, y + 2, 1, 1, c.eye);
  px(ctx, x - 1, y + 2 + tail, 2, 3, breed === "siamese" ? c.dark : c.spot);
}

function drawNpc(ctx, cx, bottomY, shirtColor, hairColor, tick) {
  const x = Math.round(cx - 7);
  const bob = Math.sin(tick * 2.4 + cx * 0.1) > 0.5 ? -1 : 0;
  const y = Math.round(bottomY - 18) + bob;
  ctx.fillStyle = "rgba(16, 25, 40, 0.3)";
  ctx.fillRect(x + 2, Math.round(bottomY - 2), 10, 3);
  px(ctx, x + 3, y + 8, 8, 7, PALETTE.outline);
  px(ctx, x + 4, y + 9, 6, 5, shirtColor);
  px(ctx, x + 3, y + 1, 8, 8, PALETTE.outline);
  px(ctx, x + 4, y + 2, 6, 6, PALETTE.skin);
  px(ctx, x + 3, y, 8, 3, hairColor);
  px(ctx, x + 5, y + 5, 1, 1, PALETTE.outline);
  px(ctx, x + 8, y + 5, 1, 1, PALETTE.outline);
}

export function hasInterior(locId) {
  return ["hometown", "forge", "guild", "inventory", "questboard"].includes(locId);
}

function baseWallsAndExit(cols, rows, exitLabel = "EXIT") {
  const width = cols * INT_TILE;
  const height = rows * INT_TILE;
  const exitZone = {
    x: 8.5 * INT_TILE,
    y: 11.5 * INT_TILE,
    w: 3 * INT_TILE,
    h: 2.2 * INT_TILE,
    cx: 10 * INT_TILE,
    cy: 12.2 * INT_TILE,
    label: exitLabel,
  };
  const colliders = [
    { x: 0, y: 0, w: width, h: 3 * INT_TILE },
    { x: 0, y: 0, w: INT_TILE, h: height },
    { x: width - INT_TILE, y: 0, w: INT_TILE, h: height },
    { x: 0, y: height - INT_TILE, w: 8.5 * INT_TILE, h: INT_TILE },
    { x: 11.5 * INT_TILE, y: height - INT_TILE, w: 8.5 * INT_TILE, h: INT_TILE },
  ];
  return { cols, rows, width, height, exitZone, colliders };
}

function buildCreativeForge() {
  const base = baseWallsAndExit(20, 14);
  // 4 LARGE framed project paintings arranged prominently on the back gallery wall
  // so all four are immediately visible upon entering the room.
  const stations = [
    { id: "meshpay", kind: "painting", action: "project", projectId: "meshpay", label: "MESHPAY", x: 24, y: 8, w: 50, h: 36, ix: 49, iy: 60, accent: "#E58B50", frame: "#B45E32", frameHi: "#F6AA6E" },
    { id: "vortex", kind: "painting", action: "project", projectId: "vortex", label: "VORTEX", x: 88, y: 8, w: 50, h: 36, ix: 113, iy: 60, accent: "#69B7D8", frame: "#38688C", frameHi: "#B9E4F2" },
    { id: "nexora", kind: "painting", action: "project", projectId: "nexora", label: "NEXORA", x: 182, y: 8, w: 50, h: 36, ix: 207, iy: 60, accent: "#8C72BC", frame: "#533E7A", frameHi: "#C7B2EB" },
    { id: "lumora", kind: "painting", action: "project", projectId: "lumora", label: "LUMORA", x: 246, y: 8, w: 50, h: 36, ix: 271, iy: 60, accent: "#64A85C", frame: "#2E5E3E", frameHi: "#A6E29B" },
  ];
  // Solid furniture colliders (kept spacious so the player walks freely around the gallery)
  base.colliders.push(
    { x: 132, y: 112, w: 56, h: 28 }, // central worktable
    { x: 26, y: 150, w: 44, h: 28 },  // retro computer workstation (bottom-left)
    { x: 250, y: 146, w: 46, h: 32 }  // wooden bookshelf (bottom-right)
  );
  // Subtle warm floating dust motes catching gallery lantern light
  const embers = Array.from({ length: 12 }, (_, i) => ({
    x: 24 + (i * 25) % (base.width - 48),
    y: 44 + (i * 17) % (base.height - 80),
    speed: 4 + (i % 3) * 2,
    phase: i * 1.3,
  }));
  return {
    ...base,
    id: "forge",
    name: "CREATIVE FORGE",
    accent: "#F5D16B",
    floorA: "#8A5D3B",
    floorB: "#7C5233",
    wall: "#5B3926",
    wallLine: "#43281A",
    rugA: "#223A57",
    rugB: "#315075",
    spawnX: 10 * INT_TILE,
    spawnY: 11.3 * INT_TILE,
    npc: { x: 10 * INT_TILE, y: 5.9 * INT_TILE, shirt: "#E58B50", hair: "#2B1E1A", name: "Gallery Curator" },
    stations,
    embers,
  };
}

function buildHometown() {
  const base = baseWallsAndExit(20, 14);
  const stations = [
    { id: "desk", kind: "study", action: "location", locId: "hometown", label: "PROFILE", x: 3.2 * INT_TILE, y: 3.6 * INT_TILE, w: 3.4 * INT_TILE, h: 2 * INT_TILE, ix: 4.9 * INT_TILE, iy: 6.1 * INT_TILE, accent: "#E58B50" },
    { id: "shelf", kind: "bookshelf", action: "location", locId: "hometown", label: "EDUCATION", x: 13.4 * INT_TILE, y: 3.5 * INT_TILE, w: 3.4 * INT_TILE, h: 2 * INT_TILE, ix: 15.1 * INT_TILE, iy: 6.0 * INT_TILE, accent: "#F5D16B" },
  ];
  base.colliders.push({ x: 14.5 * INT_TILE, y: 8.2 * INT_TILE, w: 3.5 * INT_TILE, h: 2.3 * INT_TILE });
  stations.forEach((s) => base.colliders.push({ x: s.x + 2, y: s.y + 8, w: s.w - 4, h: s.h - 8 }));
  return {
    ...base,
    id: "hometown",
    name: "HOMETOWN",
    accent: "#E58B50",
    floorA: "#9C7048",
    floorB: "#8E643E",
    wall: "#D9C39A",
    wallLine: "#BCA57C",
    rugA: "#2E5B42",
    rugB: "#4C8758",
    spawnX: 10 * INT_TILE,
    spawnY: 11.2 * INT_TILE,
    npc: { x: 10 * INT_TILE, y: 5.5 * INT_TILE, shirt: "#64A85C", hair: "#3B2820", name: "Village Keeper" },
    stations,
    embers: [],
  };
}

function buildGuildHall() {
  const base = baseWallsAndExit(20, 14);
  const stations = [
    { id: "exions", kind: "guildtable", action: "location", locId: "guild", label: "EXIONS TECH", x: 8.0 * INT_TILE, y: 4.0 * INT_TILE, w: 4.0 * INT_TILE, h: 2.1 * INT_TILE, ix: 10 * INT_TILE, iy: 6.7 * INT_TILE, accent: "#8C72BC" },
    { id: "certs", kind: "scrollrack", action: "location", locId: "guild", label: "CERTIFICATES", x: 2.8 * INT_TILE, y: 4.0 * INT_TILE, w: 3.2 * INT_TILE, h: 2.0 * INT_TILE, ix: 4.4 * INT_TILE, iy: 6.5 * INT_TILE, accent: "#F5D16B" },
    { id: "archive", kind: "scrollrack", action: "location", locId: "guild", label: "EXPERIENCE", x: 14.0 * INT_TILE, y: 4.0 * INT_TILE, w: 3.2 * INT_TILE, h: 2.0 * INT_TILE, ix: 15.6 * INT_TILE, iy: 6.5 * INT_TILE, accent: "#B19AD8" },
  ];
  stations.forEach((s) => base.colliders.push({ x: s.x + 2, y: s.y + 8, w: s.w - 4, h: s.h - 8 }));
  return {
    ...base,
    id: "guild",
    name: "GUILD HALL",
    accent: "#8C72BC",
    floorA: "#6E657E",
    floorB: "#605770",
    wall: "#4D3A6A",
    wallLine: "#36274E",
    rugA: "#583E80",
    rugB: "#8A6BC0",
    spawnX: 10 * INT_TILE,
    spawnY: 11.2 * INT_TILE,
    npc: { x: 10 * INT_TILE, y: 8.6 * INT_TILE, shirt: "#8C72BC", hair: "#231E2E", name: "Guild Archivist" },
    stations,
    embers: [],
  };
}

function buildInventoryRoom() {
  const base = baseWallsAndExit(20, 14);
  const stations = SKILL_CATEGORIES.slice(0, 6).map((cat, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = (2.6 + col * 5.9) * INT_TILE;
    const y = (3.8 + row * 4.2) * INT_TILE;
    return {
      id: `skill_${i}`,
      kind: "chest",
      action: "location",
      locId: "inventory",
      label: cat.category.toUpperCase() === "PROGRAMMING" ? "PROGRAMMING" : cat.category.toUpperCase() === "TOOLS" ? "TOOLS & ART" : cat.category.toUpperCase(),
      x,
      y,
      w: 3.0 * INT_TILE,
      h: 1.9 * INT_TILE,
      ix: x + 1.5 * INT_TILE,
      iy: y + 2.4 * INT_TILE,
      accent: i % 2 === 0 ? "#69B7D8" : "#F5D16B",
    };
  });
  stations.forEach((s) => base.colliders.push({ x: s.x + 2, y: s.y + 8, w: s.w - 4, h: s.h - 8 }));
  return {
    ...base,
    id: "inventory",
    name: "INVENTORY ROOM",
    accent: "#69B7D8",
    floorA: "#37516E",
    floorB: "#2E4661",
    wall: "#25446B",
    wallLine: "#18304F",
    rugA: "#19314D",
    rugB: "#3D80A8",
    spawnX: 10 * INT_TILE,
    spawnY: 11.2 * INT_TILE,
    npc: { x: 10 * INT_TILE, y: 6.4 * INT_TILE, shirt: "#69B7D8", hair: "#231E2E", name: "Item Keeper" },
    stations,
    embers: [],
  };
}

function buildQuestBoard() {
  const base = baseWallsAndExit(20, 14);
  const stations = [
    { id: "mail", kind: "mailbox", action: "location", locId: "questboard", label: "EMAIL", x: 3.2 * INT_TILE, y: 4.5 * INT_TILE, w: 3.2 * INT_TILE, h: 2 * INT_TILE, ix: 4.8 * INT_TILE, iy: 7.0 * INT_TILE, accent: "#F5D16B" },
    { id: "links", kind: "postpc", action: "location", locId: "questboard", label: "GITHUB / LI", x: 8.4 * INT_TILE, y: 4.2 * INT_TILE, w: 3.2 * INT_TILE, h: 2 * INT_TILE, ix: 10 * INT_TILE, iy: 6.8 * INT_TILE, accent: "#69B7D8" },
    { id: "collab", kind: "envelope", action: "location", locId: "questboard", label: "COLLAB", x: 13.6 * INT_TILE, y: 4.5 * INT_TILE, w: 3.2 * INT_TILE, h: 2 * INT_TILE, ix: 15.2 * INT_TILE, iy: 7.0 * INT_TILE, accent: "#64A85C" },
  ];
  stations.forEach((s) => base.colliders.push({ x: s.x + 2, y: s.y + 8, w: s.w - 4, h: s.h - 8 }));
  return {
    ...base,
    id: "questboard",
    name: "QUEST BOARD",
    accent: "#64A85C",
    floorA: "#5D9E55",
    floorB: "#518E4B",
    wall: "#2B563E",
    wallLine: "#1D3C2B",
    rugA: "#9C7A4E",
    rugB: "#D4B685",
    spawnX: 10 * INT_TILE,
    spawnY: 11.2 * INT_TILE,
    npc: { x: 10 * INT_TILE, y: 8.7 * INT_TILE, shirt: "#64A85C", hair: "#4E3022", name: "Town Herald" },
    stations,
    embers: [],
  };
}

export class InteriorRoom {
  constructor(locId) {
    if (locId === "forge") this.data = buildCreativeForge();
    else if (locId === "hometown") this.data = buildHometown();
    else if (locId === "guild") this.data = buildGuildHall();
    else if (locId === "inventory") this.data = buildInventoryRoom();
    else if (locId === "questboard") this.data = buildQuestBoard();
    else throw new Error(`No interior defined for ${locId}`);
    this.inspected = new Set();
    this.dust = [];
  }

  get width() { return this.data.width; }
  get height() { return this.data.height; }
  get spawnX() { return this.data.spawnX; }
  get spawnY() { return this.data.spawnY; }

  spawnStepDust(x, y) {
    this.dust.push({
      x: x + (Math.random() - 0.5) * 4,
      y: y - 1,
      vx: (Math.random() - 0.5) * 8,
      vy: -4 - Math.random() * 5,
      life: 0,
      maxLife: 0.28,
    });
  }

  update(dt) {
    for (let i = this.dust.length - 1; i >= 0; i--) {
      const p = this.dust[i];
      p.life += dt;
      if (p.life >= p.maxLife) this.dust.splice(i, 1);
      else { p.x += p.vx * dt; p.y += p.vy * dt; }
    }
  }

  isBlocked(x, y, radius = 5) {
    if (x - radius < INT_TILE || x + radius > this.width - INT_TILE) return true;
    if (y - radius < 3 * INT_TILE || y + radius > this.height - 6) return true;
    const box = { x: x - radius, y: y - radius + 2, w: radius * 2, h: radius * 1.5 };
    for (const c of this.data.colliders) {
      if (box.x < c.x + c.w && box.x + box.w > c.x && box.y < c.y + c.h && box.y + box.h > c.y) return true;
    }
    return false;
  }

  findNearbyInteractive(x, y) {
    const ez = this.data.exitZone;
    if (x >= ez.x && x <= ez.x + ez.w && y >= ez.y && y <= ez.y + ez.h) {
      return { type: "exit", label: "EXIT TO WORLD", cx: ez.cx, cy: ez.cy };
    }
    let best = null;
    let bestDist = Infinity;
    for (const s of this.data.stations) {
      const d = Math.hypot(x - s.ix, y - s.iy);
      const radius = s.kind === "painting" ? 30 : 28;
      if (d <= radius && d < bestDist) {
        bestDist = d;
        const promptLabel = s.kind === "painting" ? `INSPECT ${s.label}` : s.label;
        best = { type: "station", station: s, label: promptLabel, cx: s.x + s.w / 2, cy: s.kind === "painting" ? s.y + s.h + 2 : s.y };
      }
    }
    return best;
  }

  findAtPoint(wx, wy) {
    const pad = isTouchUI() ? 10 : 4;
    const ez = this.data.exitZone;
    if (wx >= ez.x - pad && wx <= ez.x + ez.w + pad && wy >= ez.y - pad && wy <= ez.y + ez.h + pad + 4) {
      return { type: "exit", label: "EXIT TO WORLD", x: ez.cx, y: ez.cy - 4 };
    }
    for (const s of this.data.stations) {
      if (wx >= s.x - pad && wx <= s.x + s.w + pad && wy >= s.y - 10 - (isTouchUI() ? 4 : 0) && wy <= s.y + s.h + pad + 2) {
        return { type: "station", station: s, label: s.label, x: s.ix, y: s.iy };
      }
    }
    return null;
  }

  getProjectForStation(station) {
    return PROJECTS.find((p) => p.id === station.projectId) || null;
  }

  render(ctx, player, tick, hoveredId, nearby, reducedMotion) {
    const { width, height, cols, rows, stations, embers, exitZone, id, floorA, floorB, wall, wallLine, rugA, rugB, npc } = this.data;

    // 1. Rich textured plank / flagstone floor
    for (let y = 3; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const fx = x * INT_TILE;
        const fy = y * INT_TILE;
        px(ctx, fx, fy, INT_TILE, INT_TILE, (x + y) % 2 === 0 ? floorA : floorB);
        if (id === "forge" || id === "hometown") {
          px(ctx, fx, fy + 7, INT_TILE, 1, "rgba(16,25,40,0.2)");
          px(ctx, fx, fy + 15, INT_TILE, 1, "rgba(16,25,40,0.26)");
          if ((x * 5 + y * 3) % 4 === 0) px(ctx, fx + 4, fy + 3, 5, 1, "rgba(255,235,200,0.12)");
        } else if (id === "guild" || id === "inventory") {
          px(ctx, fx, fy + 15, INT_TILE, 1, "rgba(16,25,40,0.24)");
          px(ctx, fx + 15, fy, 1, INT_TILE, "rgba(16,25,40,0.18)");
          if ((x + y) % 3 === 0) px(ctx, fx + 2, fy + 2, 12, 1, "rgba(255,255,255,0.08)");
        } else if (id === "questboard" && (x + y * 3) % 4 === 0) {
          px(ctx, fx + 5, fy + 6, 2, 2, PALETTE.grassLight);
          px(ctx, fx + 11, fy + 10, 2, 2, PALETTE.yellow);
        }
      }
    }

    // Ornate central woven rug with fringe & gold corner diamonds
    px(ctx, 6.2 * INT_TILE, 5.6 * INT_TILE, 7.6 * INT_TILE, 4.3 * INT_TILE, PALETTE.outline);
    px(ctx, 6.4 * INT_TILE, 5.8 * INT_TILE, 7.2 * INT_TILE, 3.9 * INT_TILE, rugA);
    px(ctx, 6.8 * INT_TILE, 6.2 * INT_TILE, 6.4 * INT_TILE, 3.1 * INT_TILE, rugB);
    px(ctx, 7.0 * INT_TILE, 6.4 * INT_TILE, 6.0 * INT_TILE, 1, PALETTE.yellow);
    px(ctx, 7.0 * INT_TILE, 9.0 * INT_TILE, 6.0 * INT_TILE, 1, PALETTE.yellow);
    px(ctx, 7.0 * INT_TILE, 6.4 * INT_TILE, 1, 2.7 * INT_TILE, PALETTE.yellow);
    px(ctx, 13.0 * INT_TILE, 6.4 * INT_TILE, 1, 2.7 * INT_TILE, PALETTE.yellow);

    // 2. Rich back wall with courses, wainscoting, chair rail & exposed timber rafters
    px(ctx, 0, 0, width, 3 * INT_TILE, PALETTE.outline);
    px(ctx, INT_TILE, 4, width - 2 * INT_TILE, 3 * INT_TILE - 6, wall);
    for (let by = 10; by < 44; by += 6) px(ctx, INT_TILE, by, width - 2 * INT_TILE, 1, wallLine);
    // Warm timber wainscoting & vertical paneling
    px(ctx, INT_TILE, 34, width - 2 * INT_TILE, 14, PALETTE.woodDark);
    px(ctx, INT_TILE, 34, width - 2 * INT_TILE, 2, PALETTE.woodLight);
    for (let wx = INT_TILE + 8; wx < width - INT_TILE; wx += 14) {
      px(ctx, wx, 36, 2, 12, PALETTE.outline);
    }
    // Deep floor shadow under wall
    px(ctx, INT_TILE, 48, width - 2 * INT_TILE, 5, "rgba(16,25,40,0.38)");

    // Exposed vertical ceiling timber beams (skip middle beams on Creative Forge gallery wall)
    const beams = id === "forge" ? [14, 157, 300] : [24, 92, 224, 292];
    for (const bx of beams) {
      px(ctx, bx, 0, 6, 48, PALETTE.woodDark);
      px(ctx, bx + 1, 0, 2, 48, PALETTE.woodLight);
    }

    if (id === "forge") {
      // Gallery warm wall-mounted lanterns & central gallery plaque between the pairs of paintings
      drawWallSconce(ctx, 158, 16, tick);
      px(ctx, 146, 30, 28, 10, PALETTE.outline);
      px(ctx, 148, 32, 24, 6, PALETTE.navy);
      ctx.font = 'bold 4px "Press Start 2P", monospace';
      ctx.textAlign = "center";
      ctx.fillStyle = PALETTE.yellow;
      ctx.fillText("GALLERY", 160, 36);
      // Warm overhead gallery lighting cones casting soft pools onto wall & floor under each painting
      stations.forEach((s) => {
        const cx = s.x + s.w / 2;
        const flick = 0.1 + Math.sin(tick * 2.4 + cx * 0.05) * 0.02;
        // Picture-lamp brass bar above frame
        px(ctx, cx - 8, s.y - 4, 16, 3, PALETTE.outline);
        px(ctx, cx - 7, s.y - 3, 14, 1, PALETTE.yellow);
        ctx.fillStyle = `rgba(255, 232, 158, ${flick.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(cx - 10, s.y - 1);
        ctx.lineTo(cx + 10, s.y - 1);
        ctx.lineTo(cx + 30, s.y + s.h + 26);
        ctx.lineTo(cx - 30, s.y + s.h + 26);
        ctx.closePath();
        ctx.fill();
      });
    } else {
      // Recessed windows with drifting pixel clouds + warm sunlit floor shafts (other interiors)
      [6.1 * INT_TILE, 12.4 * INT_TILE].forEach((wx, idx) => {
        px(ctx, wx, 9, 24, 22, PALETTE.outline);
        px(ctx, wx + 2, 11, 20, 18, PALETTE.sky);
        px(ctx, wx + 4, 13, 16, 8, PALETTE.skyLight);
        if (!reducedMotion) {
          const clx = Math.round(wx + 3 + ((tick * 3 + idx * 9) % 12));
          px(ctx, clx, 14, 6, 2, "#FFFFFF");
        }
        px(ctx, wx + 11, 11, 2, 18, PALETTE.woodDark);
        px(ctx, wx + 2, 19, 20, 2, PALETTE.woodDark);
        // Warm diagonal light shaft on floor
        ctx.fillStyle = "rgba(255, 240, 196, 0.1)";
        ctx.fillRect(wx - 4, 48, 32, 34);
      });

      // Warm glowing wall sconces flanking the room
      drawWallSconce(ctx, 42, 18, tick);
      drawWallSconce(ctx, 274, 18, tick);

      // SIGNATURE CENTERPIECE CHIMNEY FIREPLACE ON BACK WALL!
      drawFireplace(ctx, width / 2, 16, tick, this.data.accent, id === "guild");
    }

    // Guild Hall extra gold-trimmed purple tapestries
    if (id === "guild") {
      [56, 250].forEach((tx) => {
        px(ctx, tx, 10, 14, 24, PALETTE.outline);
        px(ctx, tx + 2, 12, 10, 19, PALETTE.purple);
        px(ctx, tx + 6, 15, 2, 12, PALETTE.yellow);
      });
    }

    // Side & bottom walls with warm inner wood trim
    px(ctx, 0, 0, INT_TILE, height, PALETTE.navy);
    px(ctx, width - INT_TILE, 0, INT_TILE, height, PALETTE.navy);
    px(ctx, 0, height - INT_TILE, 8.5 * INT_TILE, INT_TILE, PALETTE.navy);
    px(ctx, 11.5 * INT_TILE, height - INT_TILE, 8.5 * INT_TILE, INT_TILE, PALETTE.navy);
    px(ctx, INT_TILE - 2, 3 * INT_TILE, 2, height - 4 * INT_TILE, PALETTE.wood);
    px(ctx, width - INT_TILE, 3 * INT_TILE, 2, height - 4 * INT_TILE, PALETTE.wood);

    // Exit mat
    const isExitHover = hoveredId === "exit";
    px(ctx, exitZone.x + 2, exitZone.y + 10, exitZone.w - 4, 24, PALETTE.outline);
    px(ctx, exitZone.x + 4, exitZone.y + 12, exitZone.w - 8, 20, isExitHover ? PALETTE.yellow : "#B45E32");
    px(ctx, exitZone.x + 6, exitZone.y + 14, exitZone.w - 12, 16, isExitHover ? "#FFE082" : PALETTE.orange);
    const abob = Math.round(Math.sin(tick * 4) * 1.5);
    px(ctx, exitZone.cx - 4, exitZone.y + 19 + abob, 8, 2, PALETTE.outline);
    px(ctx, exitZone.cx - 2, exitZone.y + 21 + abob, 4, 2, PALETTE.outline);
    ctx.font = 'bold 5px "Press Start 2P", monospace';
    ctx.textAlign = "center";
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText("EXIT", exitZone.cx, height - 6);

    const drawables = [];

    // Lush corner potted plants in every interior
    if (id === "forge") {
      drawables.push({ y: 4.5 * INT_TILE, draw: () => drawPottedPlant(ctx, 18, 48) });
      drawables.push({ y: 4.5 * INT_TILE, draw: () => drawPottedPlant(ctx, 290, 48) });
      drawables.push({ y: 12.1 * INT_TILE, draw: () => drawPottedPlant(ctx, 18, 178) });
      drawables.push({ y: 12.1 * INT_TILE, draw: () => drawPottedPlant(ctx, 290, 178) });
    } else {
      drawables.push({ y: 4.5 * INT_TILE, draw: () => drawPottedPlant(ctx, 1.3 * INT_TILE, 3.0 * INT_TILE) });
      drawables.push({ y: 4.5 * INT_TILE, draw: () => drawPottedPlant(ctx, 17.9 * INT_TILE, 3.0 * INT_TILE) });
      drawables.push({ y: 12.1 * INT_TILE, draw: () => drawPottedPlant(ctx, 1.4 * INT_TILE, 10.6 * INT_TILE) });
      drawables.push({ y: 12.1 * INT_TILE, draw: () => drawPottedPlant(ctx, 17.8 * INT_TILE, 10.6 * INT_TILE) });
    }

    // Creative Forge Gallery furnishings: computer workstation, wooden bookshelf & central worktable
    if (id === "forge") {
      // Bottom-left retro developer computer workstation
      drawables.push({
        y: 178,
        draw: () => {
          const cx = 26;
          const cy = 150;
          ctx.fillStyle = "rgba(16,25,40,0.34)";
          ctx.fillRect(cx + 2, cy + 25, 42, 6);
          // Oak desk
          px(ctx, cx, cy + 12, 44, 16, PALETTE.outline);
          px(ctx, cx + 2, cy + 14, 40, 9, PALETTE.woodLight);
          px(ctx, cx + 2, cy + 23, 40, 3, PALETTE.woodDark);
          // Retro CRT monitor with live blinking code lines
          px(ctx, cx + 10, cy - 2, 24, 17, PALETTE.outline);
          px(ctx, cx + 12, cy, 20, 13, PALETTE.creamShade);
          px(ctx, cx + 14, cy + 2, 16, 9, "#112233");
          px(ctx, cx + 15, cy + 4, 9, 1, "#64D98B");
          px(ctx, cx + 15, cy + 6, 12, 1, "#69B7D8");
          if (Math.sin(tick * 5) > 0) px(ctx, cx + 15, cy + 8, 5, 1, PALETTE.yellow);
          // Keyboard & mouse
          px(ctx, cx + 12, cy + 17, 16, 4, PALETTE.cream);
          px(ctx, cx + 31, cy + 18, 4, 3, PALETTE.stoneLight);
        },
      });
      // Bottom-right tall wooden bookshelf packed with colorful spines & mini trophy
      drawables.push({
        y: 178,
        draw: () => {
          const bx = 250;
          const by = 142;
          ctx.fillStyle = "rgba(16,25,40,0.34)";
          ctx.fillRect(bx + 2, by + 33, 44, 5);
          px(ctx, bx, by, 46, 36, PALETTE.outline);
          px(ctx, bx + 2, by + 2, 42, 32, PALETTE.woodDark);
          const bookColors = ["#E58B50", "#69B7D8", "#8C72BC", "#64A85C", "#F5D16B", "#D95757"];
          [4, 14, 24].forEach((ry, row) => {
            px(ctx, bx + 3, by + ry + 7, 40, 2, PALETTE.woodLight);
            for (let i = 0; i < 8; i++) {
              const bh = 5 + ((i + row) % 2);
              px(ctx, bx + 4 + i * 5, by + ry + (7 - bh), 4, bh, bookColors[(i + row * 2) % bookColors.length]);
            }
          });
        },
      });
      // Central oak worktable with open sketchbook, brass lamp & steaming coffee mug
      drawables.push({
        y: 140,
        draw: () => {
          const tx = 132;
          const ty = 112;
          ctx.fillStyle = "rgba(16,25,40,0.32)";
          ctx.fillRect(tx + 2, ty + 25, 54, 6);
          px(ctx, tx, ty, 56, 28, PALETTE.outline);
          px(ctx, tx + 2, ty + 2, 52, 20, PALETTE.woodLight);
          px(ctx, tx + 2, ty + 22, 52, 4, PALETTE.woodDark);
          // Open sketchbook / blueprint
          px(ctx, tx + 10, ty + 5, 22, 13, PALETTE.cream);
          px(ctx, tx + 20, ty + 5, 2, 13, PALETTE.creamShade);
          px(ctx, tx + 12, ty + 8, 6, 1, PALETTE.sky);
          px(ctx, tx + 24, ty + 8, 6, 1, PALETTE.orange);
          px(ctx, tx + 24, ty + 11, 5, 1, PALETTE.purple);
          // Steaming mug
          px(ctx, tx + 40, ty + 6, 6, 7, PALETTE.outline);
          px(ctx, tx + 41, ty + 7, 4, 5, PALETTE.cream);
          const st = Math.floor(tick * 3) % 3;
          ctx.fillStyle = "rgba(245,234,205,0.72)";
          ctx.fillRect(tx + 42, ty + 2 - st * 2, 1, 2);
          ctx.fillRect(tx + 44, ty + 1 - st * 2, 1, 2);
        },
      });
    }

    // Hometown cozy quilt bed
    if (id === "hometown") {
      drawables.push({
        y: 10.5 * INT_TILE,
        draw: () => {
          const bx = 14.5 * INT_TILE;
          const by = 8.2 * INT_TILE;
          px(ctx, bx, by, 56, 36, PALETTE.outline);
          px(ctx, bx + 2, by + 2, 52, 32, PALETTE.wood);
          px(ctx, bx + 4, by + 4, 48, 28, PALETTE.cream);
          px(ctx, bx + 4, by + 13, 48, 19, PALETTE.orange);
          px(ctx, bx + 4, by + 18, 48, 3, PALETTE.yellow);
          px(ctx, bx + 6, by + 5, 16, 8, "#FFFDF5");
        },
      });
    }

    for (const s of stations) {
      drawables.push({
        y: s.y + s.h,
        draw: () => this.drawStation(ctx, s, tick, hoveredId === s.id, this.inspected.has(s.id)),
      });
    }

    // Two distinct cat breeds inside EVERY house interior!
    const roomCats = {
      hometown: [
        { x: 16.4 * INT_TILE, y: 10.6 * INT_TILE, breed: "calico" },
        { x: 7.4 * INT_TILE, y: 8.8 * INT_TILE, breed: "siamese" },
      ],
      forge: [
        { x: 7.0 * INT_TILE, y: 10.2 * INT_TILE, breed: "tuxedo" },
        { x: 13.0 * INT_TILE, y: 10.2 * INT_TILE, breed: "russian" },
      ],
      guild: [
        { x: 6.8 * INT_TILE, y: 9.8 * INT_TILE, breed: "persian" },
        { x: 13.4 * INT_TILE, y: 9.8 * INT_TILE, breed: "bengal" },
      ],
      inventory: [
        { x: 7.0 * INT_TILE, y: 10.4 * INT_TILE, breed: "sphynx" },
        { x: 13.0 * INT_TILE, y: 10.4 * INT_TILE, breed: "fold" },
      ],
      questboard: [
        { x: 7.0 * INT_TILE, y: 9.8 * INT_TILE, breed: "british" },
        { x: 13.2 * INT_TILE, y: 9.8 * INT_TILE, breed: "tabby" },
      ],
    };
    for (const cat of roomCats[id] || []) {
      drawables.push({
        y: cat.y + 1,
        draw: () => drawBreedCat(ctx, cat.x, cat.y, cat.breed, tick),
      });
    }

    if (npc) {
      drawables.push({
        y: npc.y + 1,
        draw: () => drawNpc(ctx, npc.x, npc.y, npc.shirt, npc.hair, tick),
      });
    }

    drawables.push({
      y: player.y + 2,
      draw: () => {
        drawPlayer(ctx, player.x, player.y, player.dir, player.frame, tick);
        drawPlayerArrow(ctx, player.x, player.y, tick);
      },
    });

    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.draw();

    for (const p of this.dust) {
      const a = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = `rgba(235, 211, 169, ${(a * 0.65).toFixed(2)})`;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }

    if (!reducedMotion) {
      if (id !== "forge") {
        // Slanting warm HD-2D window light shafts pouring diagonally across the floor
        ctx.save();
        ctx.fillStyle = "rgba(255, 240, 188, 0.09)";
        [78, width - 102].forEach((wx) => {
          ctx.beginPath();
          ctx.moveTo(wx, 44);
          ctx.lineTo(wx + 24, 44);
          ctx.lineTo(wx + 48, 126);
          ctx.lineTo(wx + 12, 126);
          ctx.closePath();
          ctx.fill();
        });
        // Dancing warm fireplace glow illuminating center rug & cats
        const fg = 0.09 + Math.sin(tick * 7.2) * 0.035;
        const fx = Math.round(width / 2);
        const grad = ctx.createRadialGradient(fx, 56, 4, fx, 78, 86);
        grad.addColorStop(0, `rgba(255, 182, 92, ${(fg * 2.1).toFixed(2)})`);
        grad.addColorStop(0.55, `rgba(255, 138, 62, ${fg.toFixed(2)})`);
        grad.addColorStop(1, "rgba(255, 138, 62, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(fx - 90, 20, 180, 150);
        ctx.restore();
      }

      for (const e of embers) {
        const ey = ((e.y - tick * e.speed + height) % (height - 40)) + 28;
        const ex = e.x + Math.sin(tick * 1.4 + e.phase) * 5;
        ctx.fillStyle = Math.sin(tick * 5 + e.phase) > 0 ? "rgba(245,209,107,0.52)" : "rgba(229,139,80,0.42)";
        ctx.fillRect(Math.round(ex), Math.round(ey), 1, 1);
      }
    }

    if (nearby) {
      const text = nearby.type === "exit" ? actLabel("EXIT") : actLabel(nearby.label);
      ctx.font = 'bold 5px "Press Start 2P", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const bw = Math.max(44, text.length * 5.2 + 10);
      const bx = Math.round(nearby.cx - bw / 2);
      const by = Math.round(nearby.cy - 20 + Math.sin(tick * 5) * 2);
      px(ctx, bx, by, bw, 11, PALETTE.outline);
      px(ctx, bx + 1, by + 1, bw - 2, 9, PALETTE.yellow);
      ctx.fillStyle = PALETTE.outline;
      ctx.fillText(text, Math.round(nearby.cx), by + 6);
      px(ctx, Math.round(nearby.cx) - 2, by + 11, 4, 2, PALETTE.outline);
      px(ctx, Math.round(nearby.cx) - 1, by + 11, 2, 1, PALETTE.yellow);
    }
  }

  drawStation(ctx, s, tick, isHovered, isInspected) {
    const { x, y, w, h, kind, accent, label } = s;
    const pulse = Math.sin(tick * 4 + x * 0.1) > 0 ? 1 : 0;

    // Bespoke framed 16-bit gallery painting renderer for Creative Forge
    if (kind === "painting") {
      const fCol = isHovered ? PALETTE.yellow : s.frame || PALETTE.wood;
      const fHi = isHovered ? "#FFF6C2" : s.frameHi || PALETTE.yellow;

      // Drop shadow against gallery wall
      ctx.fillStyle = "rgba(10, 16, 28, 0.45)";
      ctx.fillRect(x + 2, y + 3, w, h);

      // Ornate carved frame + mat
      px(ctx, x, y, w, h, PALETTE.outline);
      px(ctx, x + 2, y + 2, w - 4, h - 4, fCol);
      px(ctx, x + 2, y + 2, w - 4, 2, fHi);
      px(ctx, x + 2, y + 2, 2, h - 4, fHi);
      px(ctx, x + 4, y + 4, w - 8, h - 8, "#EFE4CC"); // gallery mat
      const ax = x + 6;
      const ay = y + 6;
      const aw = w - 12;
      const ah = h - 12;
      px(ctx, ax, ay, aw, ah, "#121E33"); // canvas background

      if (s.id === "meshpay") {
        // Secure payment terminal + glowing shield lock + connected transaction nodes
        px(ctx, ax + 3, ay + 4, 14, 16, PALETTE.outline);
        px(ctx, ax + 4, ay + 5, 12, 14, "#2B466B");
        px(ctx, ax + 6, ay + 7, 8, 6, pulse ? "#F5D16B" : "#E58B50");
        // Shield padlock dot
        px(ctx, ax + 9, ay + 9, 2, 2, PALETTE.outline);
        // Connected transaction network nodes + pulsing packet
        const nodes = [[ax + 24, ay + 6], [ax + 32, ay + 12], [ax + 24, ay + 18]];
        ctx.fillStyle = "#E58B50";
        nodes.forEach(([nx, ny]) => {
          px(ctx, ax + 17, ay + 11, nx - (ax + 17), 1, "rgba(229,139,80,0.65)");
          px(ctx, nx, ny, 4, 4, PALETTE.yellow);
        });
        const pxDot = ax + 17 + Math.round(((tick * 16) % 14));
        px(ctx, pxDot, ay + 11, 2, 2, "#FFFFFF");
      } else if (s.id === "vortex") {
        // Retro computer + interconnected P2P file-transfer nodes
        px(ctx, ax + 4, ay + 5, 15, 12, PALETTE.creamShade);
        px(ctx, ax + 6, ay + 7, 11, 8, "#0F2438");
        px(ctx, ax + 8, ay + 9, 7, 1, "#69E4FF");
        px(ctx, ax + 8, ay + 11, 5, 1, "#64D98B");
        px(ctx, ax + 9, ay + 17, 5, 3, PALETTE.stone);
        // Interconnected P2P mesh
        px(ctx, ax + 22, ay + 10, 12, 1, "#69B7D8");
        px(ctx, ax + 27, ay + 4, 1, 14, "#69B7D8");
        px(ctx, ax + 25, ay + 3, 5, 5, pulse ? "#B9E4F2" : "#69B7D8");
        px(ctx, ax + 31, ay + 9, 5, 5, "#64A85C");
        px(ctx, ax + 25, ay + 15, 5, 5, "#F5D16B");
      } else if (s.id === "nexora") {
        // Computer displaying timed exam & rising performance analytics
        px(ctx, ax + 3, ay + 3, aw - 6, ah - 6, "#1B1633");
        px(ctx, ax + 6, ay + 6, 10, 12, "#F5EACD");
        px(ctx, ax + 8, ay + 8, 6, 1, "#533E7A");
        px(ctx, ax + 8, ay + 11, 5, 1, "#533E7A");
        px(ctx, ax + 8, ay + 14, 4, 1, "#64A85C");
        // Rising analytics bars
        const bH = pulse ? 1 : 0;
        px(ctx, ax + 19, ay + 14, 4, 5, "#8C72BC");
        px(ctx, ax + 24, ay + 10 - bH, 4, 9 + bH, "#69B7D8");
        px(ctx, ax + 29, ay + 6 + bH, 4, 13 - bH, "#F5D16B");
        px(ctx, ax + 18, ay + 19, 17, 1, "#F5EACD");
      } else if (s.id === "lumora") {
        // Magical digital research library with books, floating pages & sparkles
        px(ctx, ax, ay, aw, ah, "#122921");
        // Mini bookshelves
        px(ctx, ax + 3, ay + 3, 9, 18, "#4E3022");
        px(ctx, ax + 4, ay + 5, 3, 5, "#E58B50");
        px(ctx, ax + 8, ay + 5, 3, 5, "#69B7D8");
        px(ctx, ax + 4, ay + 12, 3, 5, "#F5D16B");
        px(ctx, ax + 8, ay + 12, 3, 5, "#8C72BC");
        // Glowing central open knowledge book
        const bob = Math.sin(tick * 3.5) > 0 ? -1 : 0;
        px(ctx, ax + 17, ay + 11 + bob, 14, 9, "#F5EACD");
        px(ctx, ax + 23, ay + 11 + bob, 2, 9, "#315C43");
        px(ctx, ax + 19, ay + 14 + bob, 3, 1, "#315C43");
        px(ctx, ax + 26, ay + 14 + bob, 3, 1, "#315C43");
        // Floating magical citation sparkles
        px(ctx, ax + 23, ay + 5 + bob, 2, 2, pulse ? "#FFF8D8" : "#64D98B");
        px(ctx, ax + 18, ay + 6 - bob, 1, 1, "#69E4FF");
        px(ctx, ax + 30, ay + 7 - bob, 1, 1, "#F5D16B");
      }

      if (isHovered) {
        ctx.strokeStyle = PALETTE.yellow;
        ctx.lineWidth = 1;
        ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
      }

      // Readable brass nameplate plaque centered below the frame
      ctx.font = 'bold 4.5px "Press Start 2P", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const sw = Math.max(38, label.length * 4.8 + 8);
      const sx = Math.round(x + w / 2 - sw / 2);
      const sy = Math.round(y + h + 1);
      px(ctx, sx, sy, sw, 8, PALETTE.outline);
      px(ctx, sx + 1, sy + 1, sw - 2, 6, isInspected ? "#315C43" : PALETTE.navy);
      ctx.fillStyle = isInspected ? "#BDF2B0" : accent;
      ctx.fillText(label, Math.round(x + w / 2), sy + 4.5);
      return;
    }

    ctx.fillStyle = "rgba(16, 25, 40, 0.34)";
    ctx.fillRect(x + 2, y + h - 3, w - 2, 7);

    px(ctx, x, y + 12, w, h - 12, PALETTE.outline);
    px(ctx, x + 2, y + 14, w - 4, h - 18, PALETTE.woodLight);
    px(ctx, x + 2, y + h - 5, w - 4, 3, PALETTE.woodDark);

    if (kind === "vault") {
      px(ctx, x + 6, y - 1, w - 12, 19, PALETTE.outline);
      px(ctx, x + 8, y + 1, w - 16, 15, PALETTE.navy);
      px(ctx, x + 13, y + 6, 8, 7, accent);
      px(ctx, x + 15, y + 3, 4, 3, PALETTE.yellow);
      px(ctx, x + 26, y + 5, 10, 2, pulse ? PALETTE.yellow : PALETTE.cream);
      px(ctx, x + 26, y + 9, 14, 2, accent);
    } else if (kind === "server") {
      px(ctx, x + 6, y - 2, w - 12, 20, PALETTE.outline);
      px(ctx, x + 8, y, w - 16, 16, "#1B2E47");
      for (let row = 0; row < 3; row++) {
        const ry = y + 2 + row * 5;
        px(ctx, x + 11, ry, w - 22, 3, "#2B466B");
        px(ctx, x + 12, ry + 1, 3, 1, (row + pulse) % 2 === 0 ? accent : PALETTE.yellow);
        px(ctx, x + 17, ry + 1, 2, 1, PALETTE.grassLight);
      }
    } else if (kind === "analytics") {
      px(ctx, x + 4, y - 1, 21, 18, PALETTE.outline);
      px(ctx, x + 6, y + 1, 17, 14, PALETTE.navy);
      px(ctx, x + 8, y + 10, 3, 4, accent);
      px(ctx, x + 12, y + 7, 3, 7, PALETTE.yellow);
      px(ctx, x + 16, y + 4, 3, 10, PALETTE.skyLight);
      px(ctx, x + 27, y - 1, 20, 18, PALETTE.outline);
      px(ctx, x + 29, y + 1, 16, 14, "#241E38");
      px(ctx, x + 31, y + 4, 12, 2, PALETTE.cream);
      px(ctx, x + 31, y + 8, 9, 2, accent);
    } else if (kind === "study") {
      // Story Museum laptop workstation
      px(ctx, x + 10, y - 1, w - 20, 14, PALETTE.outline);
      px(ctx, x + 12, y + 1, w - 24, 10, "#15253D");
      px(ctx, x + 14, y + 3, 12, 1, "#69E4FF");
      px(ctx, x + 14, y + 6, 16, 1, "#F5D16B");
      px(ctx, x + 8, y + 12, w - 16, 4, PALETTE.stoneLight);
    } else if (kind === "bookshelf") {
      // Framed IEM diploma scroll + stacked books
      px(ctx, x + 8, y - 2, 18, 15, PALETTE.outline);
      px(ctx, x + 10, y, 14, 11, PALETTE.cream);
      px(ctx, x + 12, y + 3, 10, 1, PALETTE.woodDark);
      px(ctx, x + 12, y + 6, 8, 1, PALETTE.woodDark);
      px(ctx, x + 19, y + 8, 3, 3, PALETTE.red);
      px(ctx, x + 29, y + 1, 12, 12, PALETTE.woodDark);
      px(ctx, x + 30, y + 2, 3, 10, "#E58B50");
      px(ctx, x + 34, y + 3, 3, 9, "#69B7D8");
      px(ctx, x + 38, y + 2, 2, 10, "#64A85C");
    } else if (kind === "chest") {
      // RPG Creative Toolkit Treasure Chest (opens once inspected!)
      const open = isInspected;
      px(ctx, x + 10, y + (open ? -2 : 2), w - 20, 16, PALETTE.outline);
      px(ctx, x + 12, y + (open ? 0 : 4), w - 24, 12, open ? "#1B2E47" : "#8B5232");
      px(ctx, x + 12, y + 8, w - 24, 2, PALETTE.yellow);
      px(ctx, x + w / 2 - 2, y + 7, 4, 4, PALETTE.yellow);
      if (open) px(ctx, x + 18, y + 3, w - 36, 4, accent);
    } else if (kind === "mailbox") {
      // Tiny Post Office classic mailbox with red fluttering flag
      px(ctx, x + w / 2 - 2, y + 10, 4, 12, PALETTE.woodDark);
      px(ctx, x + 10, y - 1, w - 20, 14, PALETTE.outline);
      px(ctx, x + 12, y + 1, w - 24, 10, "#356FA8");
      px(ctx, x + 12, y + 1, w - 24, 3, "#69B7D8");
      px(ctx, x + w - 12, y - 3 + pulse, 4, 6, PALETTE.red);
    } else if (kind === "postpc") {
      // Contact desk monitor for GitHub & LinkedIn
      px(ctx, x + 10, y - 2, w - 20, 16, PALETTE.outline);
      px(ctx, x + 12, y, w - 24, 12, "#13233A");
      px(ctx, x + 15, y + 3, 14, 2, "#69E4FF");
      px(ctx, x + 15, y + 7, 10, 2, "#F5D16B");
    } else if (kind === "envelope") {
      // Oversized sealed golden letter envelope for collaboration messages
      px(ctx, x + 9, y + 1, w - 18, 15, PALETTE.outline);
      px(ctx, x + 11, y + 3, w - 22, 11, PALETTE.cream);
      px(ctx, x + 11, y + 3, w - 22, 2, "#DFD0AC");
      px(ctx, x + w / 2 - 3, y + 6, 6, 5, PALETTE.red);
    } else if (kind === "ai") {
      px(ctx, x + 5, y - 1, 22, 18, PALETTE.outline);
      px(ctx, x + 7, y + 1, 18, 14, "#173326");
      px(ctx, x + 10, y + 4, 4, 4, accent);
      px(ctx, x + 17, y + 3, 4, 4, PALETTE.skyLight);
      px(ctx, x + 13, y + 10, 5, 3, pulse ? PALETTE.yellow : PALETTE.cream);
      px(ctx, x + 31, y + 6, 14, 10, PALETTE.outline);
      px(ctx, x + 33, y + 8, 10, 6, PALETTE.cream);
    } else {
      px(ctx, x + 8, y, w - 16, 16, PALETTE.outline);
      px(ctx, x + 10, y + 2, w - 20, 12, PALETTE.navy);
      px(ctx, x + 13, y + 5, w - 26, 6, pulse ? accent : PALETTE.cream);
    }

    if (isHovered) {
      ctx.strokeStyle = PALETTE.yellow;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y - 2.5, w - 1, h + 2);
    }

    ctx.font = 'bold 4.5px "Press Start 2P", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const sw = Math.max(32, label.length * 4.8 + 6);
    const sx = Math.round(x + w / 2 - sw / 2);
    const sy = Math.round(y + h - 3);
    px(ctx, sx, sy, sw, 8, PALETTE.outline);
    px(ctx, sx + 1, sy + 1, sw - 2, 6, isInspected ? "#315C43" : PALETTE.navy);
    ctx.fillStyle = isInspected ? "#BDF2B0" : accent;
    ctx.fillText(label, Math.round(x + w / 2), sy + 4.5);

    if (!isInspected) {
      const py = Math.round(y - 11 + Math.sin(tick * 4.5 + x) * 2);
      px(ctx, x + w / 2 - 3, py, 6, 6, PALETTE.outline);
      px(ctx, x + w / 2 - 2, py + 1, 4, 4, accent);
    }
  }
}
