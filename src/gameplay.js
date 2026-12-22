// Classic 16-bit RPG Gameplay Systems for THE PIXELVERSE:
// - 8 Collectible coins hidden around the overworld
// - North Pond Fishing Minigame (cast, wait for '!' bite, reel in tech-themed catches!)
// - Interactive Treasure Chest near the plaza
// - Player Emote Bubbles (1=heart, 2=alert, 3=music, 4=idea)
// - Konami Code Easter Egg (↑↑↓↓←→←→BA -> Golden Crown + Rainbow Trail!)
// - Warp Sparkle Rings & localStorage Save/Reset helper

import { PALETTE } from "./sprites.js";
import { TILE } from "./world.js";

const SAVE_KEY = "pixelverse_save_v1";

export const FISHING_CATCHES = [
  "Golden Packet",
  "Rare Embedding",
  "Clean Commit",
  "RSA Key Shard",
  "Zero-Bug Build",
  "Signed Ledger",
  "Crisp Pixel",
  "FastAPI Scroll",
];

export const INITIAL_COINS = [
  { id: "c1", x: 5.5 * TILE, y: 12.2 * TILE },   // west road edge
  { id: "c2", x: 15.5 * TILE, y: 8.2 * TILE },   // north-west meadow (clear of tree)
  { id: "c3", x: 26.5 * TILE, y: 6.5 * TILE },   // north-east meadow
  { id: "c4", x: 34.5 * TILE, y: 12.2 * TILE },  // east road edge
  { id: "c5", x: 14.5 * TILE, y: 19.2 * TILE },  // south-west tree grove
  { id: "c6", x: 26.5 * TILE, y: 19.2 * TILE },  // south-east tree grove
  { id: "c7", x: 10.5 * TILE, y: 22.8 * TILE },  // lower loop west
  { id: "c8", x: 29.5 * TILE, y: 22.8 * TILE },  // lower loop east
];

export const PLAZA_CHEST = {
  id: "plaza_chest",
  x: 16.5 * TILE,
  y: 13.5 * TILE,
  title: "Explorer's Chest",
  desc: "Found the secret developer note: built with zero frameworks, crisp Canvas pixels & D3 Motion springs!",
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeSave(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota/privacy restrictions
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
}

export class ClassicGameplay {
  constructor() {
    this.coinsCollected = new Set();
    this.chestOpened = false;
    this.catches = [];
    this.konamiUnlocked = false;

    // Fishing state: "idle" | "waiting" | "bite"
    this.fishState = "idle";
    this.fishTimer = 0;
    this.bobber = null;

    // Active emote above player
    this.emote = null; // { glyph, life, maxLife }

    // Expanding warp sparkle rings
    this.rings = [];

    // Rainbow sparkle trail for Konami mode
    this.trail = [];

    // Konami input buffer
    this.konamiSeq = [
      "arrowup", "arrowup", "arrowdown", "arrowdown",
      "arrowleft", "arrowright", "arrowleft", "arrowright",
      "b", "a",
    ];
    this.konamiBuf = [];
  }

  restore(save) {
    if (!save) return;
    if (Array.isArray(save.coins)) save.coins.forEach((id) => this.coinsCollected.add(id));
    if (save.chestOpened) this.chestOpened = true;
    if (Array.isArray(save.catches)) this.catches = save.catches.slice(0, 12);
    if (save.konamiUnlocked) this.konamiUnlocked = true;
  }

  serialize(visited, atm) {
    return {
      visited: [...visited],
      coins: [...this.coinsCollected],
      chestOpened: this.chestOpened,
      catches: this.catches,
      konamiUnlocked: this.konamiUnlocked,
      timeIdx: atm?.timeIdx ?? 0,
      weatherIdx: atm?.weatherIdx ?? 0,
    };
  }

  reset() {
    this.coinsCollected.clear();
    this.chestOpened = false;
    this.catches = [];
    this.konamiUnlocked = false;
    this.fishState = "idle";
    this.bobber = null;
    this.emote = null;
    this.rings = [];
    this.trail = [];
    clearSave();
  }

  pushKonamiKey(key) {
    const k = key.toLowerCase();
    this.konamiBuf.push(k);
    if (this.konamiBuf.length > this.konamiSeq.length) this.konamiBuf.shift();
    if (
      !this.konamiUnlocked &&
      this.konamiBuf.length === this.konamiSeq.length &&
      this.konamiSeq.every((v, i) => this.konamiBuf[i] === v)
    ) {
      this.konamiUnlocked = true;
      return true;
    }
    return false;
  }

  triggerEmote(glyph) {
    this.emote = { glyph, life: 0, maxLife: 1.8 };
  }

  spawnWarpRing(x, y, color = PALETTE.yellow) {
    this.rings.push({ x, y, r: 4, maxR: 30, life: 0, maxLife: 0.45, color });
  }

  addRainbowSpark(x, y) {
    if (!this.konamiUnlocked) return;
    const colors = ["#F5D16B", "#E58B50", "#8C72BC", "#69B7D8", "#64A85C"];
    this.trail.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y - 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 0,
      maxLife: 0.45,
    });
  }

  isNearPond(x, y) {
    return x >= 17 * TILE && x <= 23 * TILE && y >= 5.0 * TILE && y <= 6.8 * TILE;
  }

  isNearChest(x, y) {
    return Math.hypot(x - (PLAZA_CHEST.x + 8), y - (PLAZA_CHEST.y + 8)) <= 24;
  }

  startFishing(playerX) {
    this.fishState = "waiting";
    this.fishTimer = 1.6 + Math.random() * 1.8;
    this.bobber = { x: Math.max(17.6 * TILE, Math.min(22.4 * TILE, playerX)), y: 3.8 * TILE };
  }

  cancelFishing() {
    this.fishState = "idle";
    this.bobber = null;
  }

  reelFish() {
    if (this.fishState !== "bite") {
      this.cancelFishing();
      return null;
    }
    const pick = FISHING_CATCHES[Math.floor(Math.random() * FISHING_CATCHES.length)];
    if (!this.catches.includes(pick)) this.catches.push(pick);
    this.cancelFishing();
    return pick;
  }

  update(dt, player, onCoinPickup, onBite) {
    // Check coin pickups
    for (const c of INITIAL_COINS) {
      if (this.coinsCollected.has(c.id)) continue;
      if (Math.hypot(player.x - c.x, player.y - 6 - c.y) <= 13) {
        this.coinsCollected.add(c.id);
        this.spawnWarpRing(c.x, c.y, PALETTE.yellow);
        onCoinPickup?.(c, this.coinsCollected.size, INITIAL_COINS.length);
      }
    }

    // Fishing timer
    if (this.fishState === "waiting") {
      this.fishTimer -= dt;
      if (this.fishTimer <= 0) {
        this.fishState = "bite";
        this.fishTimer = 2.6;
        onBite?.();
      }
    } else if (this.fishState === "bite") {
      this.fishTimer -= dt;
      if (this.fishTimer <= 0) {
        this.cancelFishing();
      }
    }

    // Emote timer
    if (this.emote) {
      this.emote.life += dt;
      if (this.emote.life >= this.emote.maxLife) this.emote = null;
    }

    // Warp rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const rg = this.rings[i];
      rg.life += dt;
      rg.r = 4 + (rg.maxR - 4) * (rg.life / rg.maxLife);
      if (rg.life >= rg.maxLife) this.rings.splice(i, 1);
    }

    // Konami rainbow trail
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const t = this.trail[i];
      t.life += dt;
      t.y -= 8 * dt;
      if (t.life >= t.maxLife) this.trail.splice(i, 1);
    }
  }

  renderWorldObjects(ctx, player, tick) {
    // 1. Shimmering collectible coins
    for (const c of INITIAL_COINS) {
      if (this.coinsCollected.has(c.id)) continue;
      const bob = Math.round(Math.sin(tick * 5 + c.x * 0.1) * 2);
      const cx = Math.round(c.x);
      const cy = Math.round(c.y) + bob;
      ctx.fillStyle = "rgba(16, 25, 40, 0.28)";
      ctx.fillRect(cx - 3, Math.round(c.y) + 4, 6, 2);
      ctx.fillStyle = PALETTE.outline;
      ctx.fillRect(cx - 4, cy - 4, 8, 8);
      ctx.fillStyle = PALETTE.yellow;
      ctx.fillRect(cx - 3, cy - 3, 6, 6);
      ctx.fillStyle = "#FFF8D4";
      ctx.fillRect(cx - 2, cy - 2, 2, 3);
    }

    // 2. Interactive treasure chest beside the plaza
    const chx = Math.round(PLAZA_CHEST.x);
    const chy = Math.round(PLAZA_CHEST.y);
    ctx.fillStyle = "rgba(16, 25, 40, 0.3)";
    ctx.fillRect(chx + 1, chy + 11, 14, 3);
    ctx.fillStyle = PALETTE.outline;
    ctx.fillRect(chx, chy, 16, 12);
    ctx.fillStyle = this.chestOpened ? "#5B3B28" : "#8E5A38";
    ctx.fillRect(chx + 1, chy + 1, 14, 10);
    ctx.fillStyle = PALETTE.yellow;
    ctx.fillRect(chx + 1, chy + 5, 14, 2);
    ctx.fillRect(chx + 6, chy + 4, 4, 4);
    if (!this.chestOpened) {
      // Subtle sparkle on unopened chest
      const sp = Math.sin(tick * 4) > 0.3 ? 1 : 0;
      if (sp) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(chx + 12, chy - 2, 2, 2);
      }
    }

    // 3. Fishing line & bobber inside the north pond
    if (this.bobber) {
      const bx = Math.round(this.bobber.x);
      const by = Math.round(this.bobber.y + (this.fishState === "bite" ? Math.sin(tick * 24) * 2 : Math.sin(tick * 4)));
      // Line from player hand to bobber
      ctx.strokeStyle = PALETTE.cream;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.round(player.x), Math.round(player.y - 10));
      ctx.lineTo(bx, by);
      ctx.stroke();
      // Bobber float
      ctx.fillStyle = PALETTE.outline;
      ctx.fillRect(bx - 3, by - 3, 6, 6);
      ctx.fillStyle = this.fishState === "bite" ? PALETTE.yellow : "#D95757";
      ctx.fillRect(bx - 2, by - 2, 4, 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(bx - 2, by, 4, 2);
      // Ripple ring on water
      if (this.fishState === "bite") {
        ctx.strokeStyle = "#FFFFFF";
        ctx.strokeRect(bx - 6, by - 4, 12, 8);
        ctx.font = 'bold 7px "Press Start 2P", monospace';
        ctx.textAlign = "center";
        ctx.fillStyle = PALETTE.yellow;
        ctx.fillText("!", bx, by - 8);
      }
    }

    // 4. Konami golden crown on player + rainbow sparkles
    for (const t of this.trail) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t.life / t.maxLife);
      ctx.fillStyle = t.color;
      ctx.fillRect(Math.round(t.x), Math.round(t.y), 2, 2);
      ctx.restore();
    }
    if (this.konamiUnlocked) {
      const kx = Math.round(player.x);
      const ky = Math.round(player.y - 23 + Math.sin(tick * 4) * 1);
      ctx.fillStyle = PALETTE.outline;
      ctx.fillRect(kx - 5, ky - 2, 10, 5);
      ctx.fillStyle = PALETTE.yellow;
      ctx.fillRect(kx - 4, ky, 8, 2);
      ctx.fillRect(kx - 4, ky - 1, 2, 1);
      ctx.fillRect(kx - 1, ky - 1, 2, 1);
      ctx.fillRect(kx + 2, ky - 1, 2, 1);
    }

    // 5. Warp sparkle rings
    for (const rg of this.rings) {
      const a = Math.max(0, 1 - rg.life / rg.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(Math.round(rg.x), Math.round(rg.y), Math.round(rg.r), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Player emote bubble
    if (this.emote) {
      const ex = Math.round(player.x);
      const ey = Math.round(player.y - 31 - Math.sin((this.emote.life / this.emote.maxLife) * Math.PI) * 4);
      ctx.fillStyle = PALETTE.outline;
      ctx.fillRect(ex - 7, ey - 7, 14, 12);
      ctx.fillStyle = PALETTE.cream;
      ctx.fillRect(ex - 6, ey - 6, 12, 10);
      ctx.font = "8px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = PALETTE.navy;
      ctx.fillText(this.emote.glyph, ex, ey - 1);
    }
  }
}
