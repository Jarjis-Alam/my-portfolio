// Living World module for THE PIXELVERSE
// 1. World-space NPC/pet micro-barks (no modal interruption)
// 2. Weather-reactive easter eggs (rainbow after rain, night shooting stars, snow snowman)
// 3. Polaroid postcard SNAP exporter (C key / MENU)
// 4. Shareable Explorer License PNG card

import { TILE } from "./world.js";

const BARK_LINES = {
  aria: {
    DAY: ["Nice breeze!", "Hi traveler!"],
    DUSK: ["Golden hour!"],
    NIGHT: ["So quiet..."],
    SNOW: ["Cold today!"],
    RAIN: ["Stay dry!"],
  },
  bolt: {
    DAY: ["See the gold!", "New builds!"],
    DUSK: ["Lanterns on!"],
    NIGHT: ["Still coding!"],
    SNOW: ["Chilly gear!"],
    RAIN: ["Watch wires!"],
  },
  lyra: {
    DAY: ["Check Guild!"],
    DUSK: ["Story time~"],
    NIGHT: ["zZz..."],
    SNOW: ["Hot cocoa?"],
    RAIN: ["Cozy rain."],
  },
  kai: {
    DAY: ["Press K!"],
    DUSK: ["Nice glow!"],
    NIGHT: ["Starlight!"],
    SNOW: ["Snowy boots!"],
    RAIN: ["Puddles!"],
  },
  milo: {
    DAY: ["purr...", "meow?"],
    DUSK: ["stretch~"],
    NIGHT: ["zZz", "purr..."],
    SNOW: ["brrr meow"],
    RAIN: ["hiss rain"],
  },
  biscuit: {
    DAY: ["woof!", "arf!"],
    DUSK: ["wag wag!"],
    NIGHT: ["*snore*"],
    SNOW: ["snow zoom!"],
    RAIN: ["shake!"],
  },
};

export const SEASONS = [
  { id: "OFF", label: "AUTO" },
  { id: "SPRING", label: "SPRING" },
  { id: "SUMMER", label: "SUMMER" },
  { id: "AUTUMN", label: "AUTUMN" },
  { id: "WINTER", label: "WINTER" },
];

export const LORE_SCROLLS = [
  {
    id: "zero_fw",
    title: "Dev Note #1 · Zero Frameworks",
    x: 15.2 * TILE,
    y: 8.6 * TILE,
    note: "THE PIXELVERSE runs on pure vanilla HTML, CSS, and ES Modules—no React, no bundler, zero runtime npm packages.",
  },
  {
    id: "astar_grid",
    title: "Dev Note #2 · A* Pathfinding",
    x: 24.6 * TILE,
    y: 11.4 * TILE,
    note: "Click anywhere to walk: a grid-based A* solver routes around cottages, trees, and the north pond. Press P to watch it live!",
  },
  {
    id: "pixel_crisp",
    title: "Dev Note #3 · Crisp Pixels",
    x: 14.8 * TILE,
    y: 21.4 * TILE,
    note: "Camera shake and zoom snap coordinates to integer canvas pixels with imageSmoothingEnabled = false so sprites never shimmer.",
  },
  {
    id: "weather_mix",
    title: "Dev Note #4 · Blended Weather",
    x: 24.2 * TILE,
    y: 22.8 * TILE,
    note: "Day, Dusk, Night, Rain, and Snow blend via continuous mix weights so the village transitions smoothly without hard cuts.",
  },
];

const LORE_KEY = "pv_lore_v1";

export class LivingWorld {
  constructor() {
    this.prevWeather = "CLEAR";
    this.rainbowTimer = 0; // seconds remaining for post-rain fountain rainbow
    this.stars = [];
    this.starCooldown = 4;
    this.snowmanBuilt = false;
    this.shutterAlpha = 0;
    this.seasonIdx = 0;
    this.seasonParticles = Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 73) % 640),
      y: ((i * 47) % 440),
      speed: 14 + (i % 5) * 4,
      phase: i * 1.1,
    }));
    this.foundLore = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(LORE_KEY) || "[]");
      if (Array.isArray(saved)) saved.forEach((id) => this.foundLore.add(id));
    } catch {}
  }

  get season() {
    return SEASONS[this.seasonIdx];
  }

  cycleSeason() {
    this.seasonIdx = (this.seasonIdx + 1) % SEASONS.length;
    return this.season;
  }

  collectNearbyLore(player) {
    for (const s of LORE_SCROLLS) {
      if (this.foundLore.has(s.id)) continue;
      if (Math.hypot(player.x - s.x, player.y - s.y) < 16) {
        this.foundLore.add(s.id);
        try {
          localStorage.setItem(LORE_KEY, JSON.stringify([...this.foundLore]));
        } catch {}
        return s;
      }
    }
    return null;
  }

  update(dt, weatherMode, effectiveTimeId, reducedMotion) {
    // Detect RAIN -> CLEAR transition to trigger fountain rainbow (never in SNOW)
    if (this.prevWeather === "RAIN" && weatherMode === "CLEAR") {
      this.rainbowTimer = 7.5;
    }
    this.prevWeather = weatherMode;
    if (this.rainbowTimer > 0) this.rainbowTimer = Math.max(0, this.rainbowTimer - dt);

    // Night shooting stars
    if (!reducedMotion && effectiveTimeId === "NIGHT") {
      this.starCooldown -= dt;
      if (this.starCooldown <= 0) {
        this.starCooldown = 5 + Math.random() * 8;
        this.stars.push({
          x: (6 + Math.random() * 24) * TILE,
          y: (1.5 + Math.random() * 6) * TILE,
          vx: 110 + Math.random() * 60,
          vy: 42 + Math.random() * 24,
          life: 0.75,
          maxLife: 0.75,
        });
      }
    }
    for (let i = this.stars.length - 1; i >= 0; i--) {
      const s = this.stars[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.stars.splice(i, 1);
    }

    if (this.shutterAlpha > 0) {
      this.shutterAlpha = Math.max(0, this.shutterAlpha - dt * 2.8);
    }

    // Seasonal ambient particles
    const sid = this.season.id;
    if (!reducedMotion && sid !== "OFF") {
      for (const p of this.seasonParticles) {
        if (sid === "SUMMER") {
          p.x += Math.sin(p.phase) * 14 * dt;
          p.y += Math.cos(p.phase * 1.3) * 8 * dt;
          p.phase += dt * 1.8;
        } else {
          p.x += (Math.sin(p.phase) * 10 + (sid === "AUTUMN" ? 12 : 6)) * dt;
          p.y += p.speed * dt;
          p.phase += dt * 1.2;
        }
        if (p.y > 440) { p.y = -6; p.x = Math.random() * 640; }
        if (p.x > 650) p.x = -6;
        if (p.x < -10) p.x = 640;
      }
    }
  }

  isNearSnowman(player, snowMix) {
    if (snowMix < 0.4) return false;
    const sx = 20 * TILE;
    const sy = 7.6 * TILE;
    return Math.hypot(player.x - sx, player.y - sy) < 26;
  }

  toggleSnowman() {
    this.snowmanBuilt = !this.snowmanBuilt;
    return this.snowmanBuilt;
  }

  renderOverworldEffects(ctx, elapsed, effectiveTimeId, snowMix) {
    // 1. Snowman easter egg near north pond
    if (snowMix > 0.35) {
      const sx = Math.round(20 * TILE);
      const sy = Math.round(7.6 * TILE);
      ctx.save();
      ctx.globalAlpha = Math.min(1, snowMix * 1.15);
      // Ground shadow
      ctx.fillStyle = "rgba(38, 62, 92, 0.32)";
      ctx.fillRect(sx - 7, sy + 2, 14, 4);
      // Body + head
      ctx.fillStyle = "#E8F4FF";
      ctx.fillRect(sx - 5, sy - 6, 10, 8);
      ctx.fillRect(sx - 4, sy - 13, 8, 7);
      // Outline shading
      ctx.fillStyle = "#A9C3DE";
      ctx.fillRect(sx - 5, sy, 10, 2);
      ctx.fillRect(sx - 4, sy - 7, 8, 1);
      // Scarf & carrot nose when built/active
      ctx.fillStyle = this.snowmanBuilt ? "#D95757" : "#4F98BC";
      ctx.fillRect(sx - 4, sy - 7, 8, 2);
      ctx.fillStyle = "#E58B50";
      ctx.fillRect(sx + 1, sy - 10, 3, 1);
      // Eyes
      ctx.fillStyle = "#17243A";
      ctx.fillRect(sx - 2, sy - 11, 1, 1);
      ctx.fillRect(sx + 1, sy - 11, 1, 1);
      // Top hat when decorated
      if (this.snowmanBuilt) {
        ctx.fillStyle = "#1F2A3C";
        ctx.fillRect(sx - 5, sy - 14, 10, 1);
        ctx.fillRect(sx - 3, sy - 18, 6, 4);
        ctx.fillStyle = "#F5D16B";
        ctx.fillRect(sx - 3, sy - 15, 6, 1);
      }
      ctx.restore();
    }

    // 2. Post-rain fountain rainbow
    if (this.rainbowTimer > 0) {
      const alpha = Math.min(0.65, this.rainbowTimer * 0.25, (7.5 - this.rainbowTimer + 0.6) * 0.45);
      const cx = 19.5 * TILE;
      const cy = 14.5 * TILE;
      const colors = ["#E25D5D", "#F2A65A", "#F5D16B", "#64B86E", "#69B7D8", "#9B7AD6"];
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      colors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 42 - i * 2.2, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 3. Night shooting stars
    if (effectiveTimeId === "NIGHT" && this.stars.length) {
      ctx.save();
      for (const s of this.stars) {
        const a = Math.max(0, s.life / s.maxLife);
        ctx.globalAlpha = a * 0.9;
        ctx.strokeStyle = "#FFF6D1";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - 16, s.y - 6);
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(Math.round(s.x) - 1, Math.round(s.y) - 1, 2, 2);
      }
      ctx.restore();
    }

    // 4. Cozy pixel campfire + two wooden benches (east of plaza)
    const fx = Math.round(24.4 * TILE);
    const fy = Math.round(17.4 * TILE);
    ctx.save();
    // Warm flickering glow at DUSK/NIGHT
    if (effectiveTimeId !== "DAY") {
      const r = 26 + Math.sin(elapsed * 8) * 3;
      const g = ctx.createRadialGradient(fx, fy - 2, 2, fx, fy - 2, r);
      g.addColorStop(0, "rgba(255, 196, 98, 0.42)");
      g.addColorStop(0.55, "rgba(235, 118, 52, 0.16)");
      g.addColorStop(1, "rgba(235, 118, 52, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx, fy - 2, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Two cozy benches flanking the fire
    const drawBench = (bx, by) => {
      ctx.fillStyle = "rgba(23, 36, 58, 0.25)";
      ctx.fillRect(bx - 1, by + 3, 14, 3);
      ctx.fillStyle = "#6F462A";
      ctx.fillRect(bx, by, 12, 3);
      ctx.fillStyle = "#9C6A42";
      ctx.fillRect(bx, by, 12, 1);
      ctx.fillStyle = "#3E2618";
      ctx.fillRect(bx + 1, by + 3, 2, 2);
      ctx.fillRect(bx + 9, by + 3, 2, 2);
    };
    drawBench(fx - 20, fy - 1);
    drawBench(fx + 8, fy - 1);
    // Stones & crossed logs
    ctx.fillStyle = "#48566B";
    ctx.fillRect(fx - 5, fy + 1, 10, 4);
    ctx.fillStyle = "#7D8DA3";
    ctx.fillRect(fx - 4, fy, 8, 3);
    ctx.fillStyle = "#5D3822";
    ctx.fillRect(fx - 4, fy + 1, 8, 2);
    // Animated flame pixels
    const fl = Math.sin(elapsed * 14) > 0 ? 1 : 0;
    ctx.fillStyle = "#E56534";
    ctx.fillRect(fx - 3, fy - 4 - fl, 6, 5 + fl);
    ctx.fillStyle = "#F5A63E";
    ctx.fillRect(fx - 2, fy - 3 - fl, 4, 4);
    ctx.fillStyle = "#FFF2A6";
    ctx.fillRect(fx - 1, fy - 2, 2, 2);
    // Floating embers
    for (let i = 0; i < 3; i++) {
      const et = (elapsed * 1.4 + i * 0.37) % 1;
      const ex = fx + Math.sin(et * 8 + i) * 4;
      const ey = fy - 4 - et * 16;
      ctx.globalAlpha = (1 - et) * 0.9;
      ctx.fillStyle = i % 2 === 0 ? "#FFD86B" : "#FF8A4C";
      ctx.fillRect(Math.round(ex), Math.round(ey), 1, 1);
    }
    ctx.restore();

    // 5. Collectible "Dev Lore" glowing scrolls
    ctx.save();
    for (const s of LORE_SCROLLS) {
      if (this.foundLore.has(s.id)) continue;
      const sx = Math.round(s.x);
      const sy = Math.round(s.y + Math.sin(elapsed * 3.5 + s.x) * 1.5);
      // Soft halo
      ctx.fillStyle = "rgba(245, 209, 107, 0.28)";
      ctx.fillRect(sx - 5, sy - 5, 10, 10);
      // Rolled parchment pixel scroll
      ctx.fillStyle = "#17243A";
      ctx.fillRect(sx - 4, sy - 3, 8, 6);
      ctx.fillStyle = "#FFF3C4";
      ctx.fillRect(sx - 3, sy - 2, 6, 4);
      ctx.fillStyle = "#D95757";
      ctx.fillRect(sx - 1, sy - 2, 2, 4);
    }
    ctx.restore();

    // 6. Seasonal ambient particles
    const sid = this.season.id;
    if (sid !== "OFF") {
      ctx.save();
      for (const p of this.seasonParticles) {
        const px = Math.round(p.x);
        const py = Math.round(p.y);
        if (sid === "SPRING") {
          ctx.fillStyle = "#FFC2D9";
          ctx.fillRect(px, py, 2, 2);
        } else if (sid === "SUMMER") {
          ctx.fillStyle = Math.sin(p.phase * 5) > 0 ? "#FFF08A" : "#FFD166";
          ctx.fillRect(px, py, 2, 1);
          ctx.fillRect(px + 2, py + 1, 1, 1);
        } else if (sid === "AUTUMN") {
          ctx.fillStyle = p.speed > 20 ? "#E58B50" : "#F5C25B";
          ctx.fillRect(px, py, 2, 2);
        } else if (sid === "WINTER") {
          ctx.fillStyle = "#EAF6FF";
          ctx.fillRect(px, py, 2, 2);
        }
      }
      ctx.restore();
    }
  }

  renderBarks(ctx, player, npcsList, elapsed, weatherMode, effectiveTimeId) {
    if (!npcsList || !npcsList.length) return;
    const key = weatherMode === "SNOW" ? "SNOW" : weatherMode === "RAIN" ? "RAIN" : effectiveTimeId;
    ctx.save();
    ctx.font = 'bold 4px "Press Start 2P", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const n of npcsList) {
      const dist = Math.hypot(player.x - n.x, player.y - n.y);
      if (dist > 44) continue;
      const bank = BARK_LINES[n.id];
      if (!bank) continue;
      const pool = bank[key] || bank.DAY;
      const text = pool[Math.floor((elapsed / 4 + n.x * 0.01) % pool.length)];
      const bx = Math.round(n.x);
      const by = Math.round(n.y - (n.kind ? 15 : 22) + Math.sin(elapsed * 4) * 0.8);
      const tw = Math.max(26, ctx.measureText(text).width + 8);
      // Bubble frame
      ctx.fillStyle = "#17243A";
      ctx.fillRect(bx - tw / 2 - 1, by - 5, tw + 2, 9);
      ctx.fillStyle = "#FFF8E1";
      ctx.fillRect(bx - tw / 2, by - 4, tw, 7);
      // Tiny tail
      ctx.fillStyle = "#17243A";
      ctx.fillRect(bx - 1, by + 4, 2, 2);
      ctx.fillStyle = "#FFF8E1";
      ctx.fillRect(bx - 1, by + 3, 2, 1);
      // Text
      ctx.fillStyle = "#17243A";
      ctx.fillText(text, bx, by - 0.5);
    }
    ctx.restore();
  }

  renderShutterFlash(ctx, w, h) {
    if (this.shutterAlpha <= 0.01) return;
    ctx.save();
    ctx.fillStyle = `rgba(255, 252, 240, ${this.shutterAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  takePostcardSnap(sourceCanvas, label = "VILLAGE SQUARE") {
    if (!sourceCanvas) return false;
    this.shutterAlpha = 0.85;
    const pad = 28;
    const footer = 74;
    const out = document.createElement("canvas");
    out.width = sourceCanvas.width + pad * 2;
    out.height = sourceCanvas.height + pad + footer;
    const c = out.getContext("2d");
    c.imageSmoothingEnabled = false;
    c.fillStyle = "#F7EED6";
    c.fillRect(0, 0, out.width, out.height);
    c.strokeStyle = "#17243A";
    c.lineWidth = 4;
    c.strokeRect(2, 2, out.width - 4, out.height - 4);
    c.drawImage(sourceCanvas, pad, pad);
    c.strokeStyle = "#17243A";
    c.lineWidth = 3;
    c.strokeRect(pad - 2, pad - 2, sourceCanvas.width + 4, sourceCanvas.height + 4);
    c.fillStyle = "#17243A";
    c.font = 'bold 20px "Press Start 2P", monospace';
    c.textAlign = "left";
    c.fillText("THE PIXELVERSE", pad, sourceCanvas.height + pad + 42);
    c.font = 'bold 14px "Press Start 2P", monospace';
    c.textAlign = "right";
    c.fillStyle = "#3B5478";
    c.fillText(`${label.toUpperCase()} · jarjis.is-a.dev`, out.width - pad, sourceCanvas.height + pad + 42);

    const link = document.createElement("a");
    link.download = `pixelverse-postcard-${Date.now()}.png`;
    link.href = out.toDataURL("image/png");
    link.click();
    return true;
  }
}

export function downloadExplorerCard({ visitedCount = 0, totalLocations = 5, coins = 0, totalCoins = 8, score = 0, snakeBest = 0 }) {
  const out = document.createElement("canvas");
  out.width = 760;
  out.height = 420;
  const c = out.getContext("2d");
  c.imageSmoothingEnabled = false;

  // Deep navy RPG card base
  c.fillStyle = "#17243A";
  c.fillRect(0, 0, out.width, out.height);
  c.strokeStyle = "#F5D16B";
  c.lineWidth = 6;
  c.strokeRect(12, 12, out.width - 24, out.height - 24);
  c.strokeStyle = "#69E4FF";
  c.lineWidth = 2;
  c.strokeRect(22, 22, out.width - 44, out.height - 44);

  c.fillStyle = "#F5D16B";
  c.font = 'bold 24px "Press Start 2P", monospace';
  c.fillText("EXPLORER LICENSE", 48, 82);

  c.fillStyle = "#B9E4F2";
  c.font = 'bold 13px "Press Start 2P", monospace';
  c.fillText("THE PIXELVERSE · JARJIS ALAM'S WORLD", 48, 118);

  c.fillStyle = "#FFF8E1";
  c.font = 'bold 16px "Press Start 2P", monospace';
  c.fillText(`LOCATIONS   ${visitedCount} / ${totalLocations}`, 48, 195);
  c.fillText(`COINS       ${coins} / ${totalCoins}`, 48, 240);
  c.fillText(`SCORE       ${String(score).padStart(4, "0")}`, 48, 285);
  c.fillText(`SNAKE BEST  ${snakeBest}`, 48, 330);

  c.fillStyle = "#F5D16B";
  c.font = 'bold 11px "Press Start 2P", monospace';
  const dateStr = new Date().toLocaleDateString();
  c.fillText(`ISSUED ${dateStr} · https://jarjis.is-a.dev`, 48, 376);

  const link = document.createElement("a");
  link.download = "pixelverse-explorer-license.png";
  link.href = out.toDataURL("image/png");
  link.click();
}
