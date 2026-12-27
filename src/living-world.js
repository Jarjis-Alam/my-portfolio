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

export class LivingWorld {
  constructor() {
    this.prevWeather = "CLEAR";
    this.rainbowTimer = 0; // seconds remaining for post-rain fountain rainbow
    this.stars = [];
    this.starCooldown = 4;
    this.snowmanBuilt = false;
    this.shutterAlpha = 0;
  }

  update(dt, weatherMode, effectiveTimeId, reducedMotion) {
    // Detect RAIN -> CLEAR transition to trigger fountain rainbow
    if (this.prevWeather === "RAIN" && weatherMode !== "RAIN") {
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
