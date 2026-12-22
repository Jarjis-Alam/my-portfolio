// Classic Retro Arcade Homages for THE PIXELVERSE:
// - Super Mario: Jump (Space) + floating '?' Mystery Blocks that bump & pop coins
// - Contra: Pulse Laser Blaster (F) popping floating arcade target drones
// - Donkey Kong: Playful rolling wooden barrel along the south lane (jump over for +200!)
// - Floating '+100' / '+200' pixel score popups

import { PALETTE } from "./sprites.js";
import { TILE, WORLD_W } from "./world.js";

export class RetroArcade {
  constructor() {
    this.score = 0;

    // Mario-style vertical jump state
    this.jumpZ = 0;
    this.jumpVz = 0;
    this.grounded = true;

    // 3 Super Mario '?' mystery blocks tucked safely above open spots
    this.blocks = [
      { id: "b1", x: 13.5 * TILE, y: 11.4 * TILE, hit: false, bump: 0 },
      { id: "b2", x: 26.5 * TILE, y: 11.4 * TILE, hit: false, bump: 0 },
      { id: "b3", x: 20 * TILE, y: 7.4 * TILE, hit: false, bump: 0 },
    ];

    // Contra pulse shots
    this.bullets = [];
    this.fireCooldown = 0;

    // Floating target balloons for Contra shots (high meadow, never blocking UI)
    this.targets = [
      { x: 11 * TILE, y: 4.5 * TILE, dir: 1, alive: true, respawn: 0 },
      { x: 29 * TILE, y: 14.5 * TILE, dir: -1, alive: true, respawn: 0 },
    ];

    // Playful Donkey Kong rolling barrel on the lower road (y: 23.0 * TILE)
    this.barrel = {
      x: 8.5 * TILE,
      y: 22.8 * TILE,
      vx: 46,
      rot: 0,
      dodged: false,
      bounceCd: 0,
    };

    // Floating pixel score popups
    this.popups = [];
  }

  addScore(pts, x, y, label = null, color = PALETTE.yellow) {
    this.score += pts;
    this.popups.push({
      text: label || `+${pts}`,
      x: Math.round(x),
      y: Math.round(y),
      vy: -22,
      life: 0,
      maxLife: 0.78,
      color,
    });
  }

  jump() {
    if (!this.grounded) return false;
    this.grounded = false;
    this.jumpVz = 148;
    return true;
  }

  fire(player) {
    if (this.fireCooldown > 0) return false;
    this.fireCooldown = 0.22;
    const speed = 220;
    let vx = 0, vy = 0;
    if (player.dir === "left") vx = -speed;
    else if (player.dir === "right") vx = speed;
    else if (player.dir === "up") vy = -speed;
    else vy = speed;
    this.bullets.push({
      x: player.x + (vx > 0 ? 7 : vx < 0 ? -7 : 0),
      y: player.y - 9 + (vy > 0 ? 4 : vy < 0 ? -6 : 0),
      vx,
      vy,
      life: 0,
      maxLife: 0.9,
    });
    return true;
  }

  update(dt, player, isInterior, hooks = {}) {
    if (this.fireCooldown > 0) this.fireCooldown -= dt;

    // 1. Mario Jump arc
    if (!this.grounded) {
      this.jumpZ += this.jumpVz * dt;
      this.jumpVz -= 460 * dt;
      if (this.jumpZ <= 0) {
        this.jumpZ = 0;
        this.jumpVz = 0;
        this.grounded = true;
      }
    }

    // 2. Popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life += dt;
      p.y += p.vy * dt;
      p.vy *= 0.94;
      if (p.life >= p.maxLife) this.popups.splice(i, 1);
    }

    // 3. Contra shots
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.life += dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      let hit = false;
      if (!isInterior) {
        for (const t of this.targets) {
          if (t.alive && Math.hypot(b.x - t.x, b.y - t.y) < 11) {
            t.alive = false;
            t.respawn = 4.2;
            hit = true;
            this.addScore(150, t.x, t.y - 6, "POW +150", "#69B7D8");
            hooks.onTargetHit?.(t.x, t.y);
            break;
          }
        }
      }
      if (hit || b.life >= b.maxLife || b.x < 0 || b.x > WORLD_W) {
        this.bullets.splice(i, 1);
      }
    }

    if (isInterior) return;

    // 4. '?' Mystery Block bump detection
    for (const blk of this.blocks) {
      if (blk.bump > 0) blk.bump = Math.max(0, blk.bump - dt * 16);
      if (!blk.hit && Math.hypot(player.x - blk.x, player.y - 8 - blk.y) < 15) {
        blk.hit = true;
        blk.bump = 5;
        this.addScore(100, blk.x, blk.y - 12, "+100", PALETTE.yellow);
        hooks.onBlockBump?.(blk.x, blk.y);
      }
    }

    // 5. Target drone gentle drift & respawn
    for (const t of this.targets) {
      if (!t.alive) {
        t.respawn -= dt;
        if (t.respawn <= 0) t.alive = true;
        continue;
      }
      t.x += t.dir * 22 * dt;
      if (t.x < 7 * TILE) t.dir = 1;
      if (t.x > 33 * TILE) t.dir = -1;
    }

    // 6. Donkey Kong rolling barrel on south loop road
    const bar = this.barrel;
    bar.x += bar.vx * dt;
    bar.rot += dt * 7;
    if (bar.bounceCd > 0) bar.bounceCd -= dt;
    if (bar.x > 31.5 * TILE) { bar.vx = -Math.abs(bar.vx); bar.dodged = false; }
    if (bar.x < 8.5 * TILE) { bar.vx = Math.abs(bar.vx); bar.dodged = false; }

    const dx = Math.abs(player.x - bar.x);
    const dy = Math.abs(player.y - (bar.y + 4));
    if (dx < 11 && dy < 10) {
      if (this.jumpZ > 5 && !bar.dodged) {
        bar.dodged = true;
        this.addScore(200, player.x, player.y - 24, "JUMP +200!", "#7DC268");
        hooks.onBarrelJump?.(player.x, player.y);
      } else if (this.jumpZ <= 3 && bar.bounceCd <= 0) {
        bar.bounceCd = 0.8;
        this.jumpVz = 92;
        this.grounded = false;
        this.addScore(0, player.x, player.y - 22, "BONK!", "#E58B50");
        hooks.onBarrelBonk?.();
      }
    }
  }

  renderOverworld(ctx, tick) {
    // 1. Mario '?' Mystery Blocks
    for (const blk of this.blocks) {
      const bx = Math.round(blk.x - 7);
      const by = Math.round(blk.y - 14 - blk.bump);
      ctx.fillStyle = "rgba(16, 25, 40, 0.24)";
      ctx.fillRect(bx + 1, Math.round(blk.y + 1), 12, 3);
      ctx.fillStyle = PALETTE.outline;
      ctx.fillRect(bx, by, 14, 14);
      ctx.fillStyle = blk.hit ? "#7A583E" : PALETTE.yellow;
      ctx.fillRect(bx + 1, by + 1, 12, 12);
      ctx.fillStyle = blk.hit ? "#593D28" : "#FFF2B2";
      ctx.fillRect(bx + 1, by + 1, 12, 2);
      if (!blk.hit) {
        ctx.font = 'bold 7px "Press Start 2P", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = Math.sin(tick * 5) > 0 ? "#B45E32" : PALETTE.outline;
        ctx.fillText("?", Math.round(blk.x), by + 8);
      }
    }

    // 2. Floating Contra target drones
    for (const t of this.targets) {
      if (!t.alive) continue;
      const tx = Math.round(t.x);
      const ty = Math.round(t.y + Math.sin(tick * 4 + t.x * 0.05) * 3);
      ctx.fillStyle = PALETTE.outline;
      ctx.fillRect(tx - 6, ty - 6, 12, 12);
      ctx.fillStyle = "#D95757";
      ctx.fillRect(tx - 5, ty - 5, 10, 10);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(tx - 3, ty - 3, 6, 6);
      ctx.fillStyle = "#D95757";
      ctx.fillRect(tx - 1, ty - 1, 2, 2);
    }

    // 3. Donkey Kong wooden rolling barrel on south lane
    const bar = this.barrel;
    const x = Math.round(bar.x - 6);
    const y = Math.round(bar.y - 4);
    ctx.fillStyle = "rgba(16, 25, 40, 0.3)";
    ctx.fillRect(x + 1, y + 10, 10, 3);
    ctx.fillStyle = PALETTE.outline;
    ctx.fillRect(x, y, 12, 11);
    ctx.fillStyle = "#9C5A34";
    ctx.fillRect(x + 1, y + 1, 10, 9);
    // Iron bands
    ctx.fillStyle = "#4A5568";
    ctx.fillRect(x + 1, y + 2, 10, 2);
    ctx.fillRect(x + 1, y + 7, 10, 2);
    // Spinning wood grain highlight
    const stripe = Math.floor(bar.rot) % 2 === 0 ? 3 : 7;
    ctx.fillStyle = "#C97E4E";
    ctx.fillRect(x + stripe, y + 4, 2, 3);
  }

  renderShotsAndPopups(ctx) {
    // Contra laser pulse bolts
    for (const b of this.bullets) {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(Math.round(b.x) - 2, Math.round(b.y) - 1, 5, 3);
      ctx.fillStyle = "#69E4FF";
      ctx.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 2, 3, 5);
    }

    // Floating pixel score popups
    for (const p of this.popups) {
      const a = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = 'bold 5px "Press Start 2P", monospace';
      ctx.textAlign = "center";
      ctx.fillStyle = PALETTE.outline;
      ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
      ctx.restore();
    }
  }
}
