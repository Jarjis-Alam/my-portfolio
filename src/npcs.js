// Lively roaming & idling overworld NPCs for THE PIXELVERSE
// 4 villager NPCs + 1 adorable ginger village cat patrolling safe open tiles.

import { PALETTE } from "./sprites.js";
import { TILE } from "./world.js";

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export class OverworldNPCs {
  constructor() {
    this.npcs = [
      {
        id: "aria",
        name: "Aria · Gardener",
        x: 11.4 * TILE,
        y: 12.2 * TILE,
        minX: 10.6 * TILE,
        maxX: 14.2 * TILE,
        vx: 14,
        dir: "right",
        pause: 0,
        shirt: "#4E8D5B",
        hair: "#D9A441",
        skin: "#EAB892",
        line: "Welcome! Head north-west into Hometown to learn about Jarjis & IEM Kolkata.",
      },
      {
        id: "bolt",
        name: "Bolt · Tinkerer",
        x: 26.8 * TILE,
        y: 12.2 * TILE,
        minX: 25.0 * TILE,
        maxX: 28.4 * TILE,
        vx: -16,
        dir: "left",
        pause: 0,
        shirt: "#E58B50",
        hair: "#2E2633",
        skin: "#D99E72",
        line: "Step into the Creative Forge for MeshPay, Vortex, Nexora & Lumora!",
      },
      {
        id: "lyra",
        name: "Lyra · Scribe",
        x: 11.8 * TILE,
        y: 22.8 * TILE,
        minX: 10.5 * TILE,
        maxX: 14.8 * TILE,
        vx: 12,
        dir: "right",
        pause: 0,
        shirt: "#8C72BC",
        hair: "#3B2836",
        skin: "#F0BE98",
        line: "Guild Hall holds the Exions Tech internship and 4 verified certificates.",
      },
      {
        id: "kai",
        name: "Kai · Archivist",
        x: 27.2 * TILE,
        y: 22.8 * TILE,
        minX: 25.0 * TILE,
        maxX: 29.0 * TILE,
        vx: -13,
        dir: "left",
        pause: 0,
        shirt: "#4F98BC",
        hair: "#1F2A3C",
        skin: "#E2AC84",
        line: "Tip: Highlighted skills inside Inventory link straight to matching projects!",
      },
      {
        id: "milo",
        name: "Milo · Ginger Cat",
        kind: "cat",
        x: 17.5 * TILE,
        y: 15.2 * TILE,
        minX: 16.8 * TILE,
        maxX: 22.6 * TILE,
        vx: 18,
        dir: "right",
        pause: 0,
        line: "Purr! Press Space to jump, F to blast, or fish at the north pond!",
      },
      {
        id: "biscuit",
        name: "Biscuit · Golden Dog",
        kind: "dog",
        fur: "#E5B460",
        furShade: "#BA863B",
        x: 13.8 * TILE,
        y: 12.6 * TILE,
        minX: 11.2 * TILE,
        maxX: 15.2 * TILE,
        vx: 16,
        dir: "right",
        pause: 0,
        line: "Woof! Wag wag! Jump over the rolling barrel on the south road!",
      },
      {
        id: "oreo",
        name: "Oreo · Border Collie",
        kind: "dog",
        fur: "#262B38",
        furShade: "#F5F7FA",
        x: 25.8 * TILE,
        y: 12.6 * TILE,
        minX: 24.4 * TILE,
        maxX: 28.0 * TILE,
        vx: -15,
        dir: "left",
        pause: 0,
        line: "Arf! Walk into the Creative Forge to see 4 engineering builds!",
      },
      {
        id: "pip",
        name: "Pip · Meadow Bird",
        kind: "bird",
        feather: "#69B7D8",
        wing: "#F5EACD",
        x: 16.6 * TILE,
        y: 21.4 * TILE,
        minX: 15.6 * TILE,
        maxX: 17.6 * TILE,
        vx: 12,
        dir: "right",
        pause: 0,
        line: "Chirp chirp! Check the north pond for the fishing minigame!",
      },
      {
        id: "sunny",
        name: "Sunny · Canary",
        kind: "bird",
        feather: "#F5D16B",
        wing: "#E58B50",
        x: 14.2 * TILE,
        y: 22.8 * TILE,
        minX: 12.8 * TILE,
        maxX: 15.4 * TILE,
        vx: -11,
        dir: "left",
        pause: 0,
        line: "Tweet! Four verified certificates are stored inside Guild Hall!",
      },
    ];
  }

  update(dt, player) {
    for (const n of this.npcs) {
      // Gently pause when player stands close so talking feels natural
      const nearPlayer = Math.hypot(player.x - n.x, player.y - n.y) < 28;
      if (nearPlayer) {
        n.dir = player.x < n.x ? "left" : "right";
        continue;
      }

      if (n.pause > 0) {
        n.pause -= dt;
        continue;
      }

      n.x += n.vx * dt;
      if (n.x <= n.minX) {
        n.x = n.minX;
        n.vx = Math.abs(n.vx);
        n.dir = "right";
        n.pause = 1.4;
      } else if (n.x >= n.maxX) {
        n.x = n.maxX;
        n.vx = -Math.abs(n.vx);
        n.dir = "left";
        n.pause = 1.4;
      }
    }
  }

  findNearby(pxPos, pyPos) {
    let best = null;
    let bestD = Infinity;
    for (const n of this.npcs) {
      const d = Math.hypot(pxPos - n.x, pyPos - n.y);
      if (d <= 24 && d < bestD) {
        best = n;
        bestD = d;
      }
    }
    return best;
  }

  render(ctx, tick, nearbyNpc) {
    for (const n of this.npcs) {
      if (n.kind === "cat") {
        this.drawCat(ctx, n, tick);
      } else if (n.kind === "dog") {
        this.drawDog(ctx, n, tick);
      } else if (n.kind === "bird") {
        this.drawPetBird(ctx, n, tick);
      } else {
        this.drawVillager(ctx, n, tick);
      }

      // Crisp floating badge when nearby
      if (nearbyNpc && nearbyNpc.id === n.id) {
        const isPet = n.kind === "cat" || n.kind === "dog" || n.kind === "bird";
        const bx = Math.round(n.x);
        const by = Math.round(n.y - (isPet ? 19 : 28) + Math.sin(tick * 5) * 2);
        ctx.font = 'bold 4.5px "Press Start 2P", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        px(ctx, bx - 19, by - 5, 38, 10, PALETTE.outline);
        px(ctx, bx - 18, by - 4, 36, 8, PALETTE.cream);
        ctx.fillStyle = PALETTE.outline;
        const isTouch = typeof window !== "undefined" && (Boolean(window.matchMedia?.("(pointer: coarse)")?.matches) || window.innerWidth <= 768);
        ctx.fillText(isTouch ? (isPet ? "TAP: PET" : "TAP: TALK") : (isPet ? "[E] PET" : "[E] TALK"), bx, by + 0.5);
      }
    }
  }

  drawVillager(ctx, n, tick) {
    const walking = n.pause <= 0;
    const step = walking ? Math.sin(tick * 8 + n.x * 0.05) : 0;
    const bob = walking && Math.abs(step) > 0.6 ? -1 : Math.sin(tick * 2.5 + n.x) > 0.7 ? -1 : 0;
    const x = Math.round(n.x - 7);
    const y = Math.round(n.y - 18) + bob;

    ctx.fillStyle = "rgba(16, 25, 40, 0.28)";
    ctx.fillRect(x + 2, Math.round(n.y - 2), 10, 3);

    // Legs
    px(ctx, x + 4, Math.round(n.y - 5 + (step > 0 ? -1 : 0)), 3, 4, PALETTE.pants);
    px(ctx, x + 8, Math.round(n.y - 5 + (step < 0 ? -1 : 0)), 3, 4, PALETTE.pants);

    // Tunic / jacket
    px(ctx, x + 3, y + 8, 9, 6, PALETTE.outline);
    px(ctx, x + 4, y + 9, 7, 4, n.shirt);

    // Head
    px(ctx, x + 3, y + 1, 9, 8, PALETTE.outline);
    px(ctx, x + 4, y + 2, 7, 6, n.skin);
    px(ctx, x + 3, y, 9, 3, n.hair);

    // Eyes facing direction
    if (n.dir === "left") {
      px(ctx, x + 4, y + 5, 1, 2, PALETTE.outline);
      px(ctx, x + 7, y + 5, 1, 2, PALETTE.outline);
    } else {
      px(ctx, x + 6, y + 5, 1, 2, PALETTE.outline);
      px(ctx, x + 9, y + 5, 1, 2, PALETTE.outline);
    }
  }

  drawCat(ctx, c, tick) {
    const x = Math.round(c.x - 6);
    const y = Math.round(c.y - 8);
    const tail = Math.sin(tick * 5) > 0 ? -1 : 1;
    ctx.fillStyle = "rgba(16, 25, 40, 0.24)";
    ctx.fillRect(x + 1, Math.round(c.y - 1), 10, 2);

    // Ginger body
    px(ctx, x + 1, y + 2, 10, 6, PALETTE.outline);
    px(ctx, x + 2, y + 3, 8, 4, PALETTE.orange);
    px(ctx, x + 3, y + 3, 4, 2, PALETTE.yellow);
    // Pointed ears & face
    const hx = c.dir === "left" ? x + 1 : x + 7;
    px(ctx, hx, y, 4, 3, PALETTE.outline);
    px(ctx, hx + 1, y + 1, 2, 2, PALETTE.orange);
    px(ctx, hx + (c.dir === "left" ? 1 : 2), y + 2, 1, 1, PALETTE.outline);
    // Wagging tail
    const tx = c.dir === "left" ? x + 11 : x - 1;
    px(ctx, tx, y + 2 + tail, 2, 3, PALETTE.orange);
  }

  drawDog(ctx, d, tick) {
    const x = Math.round(d.x - 7);
    const y = Math.round(d.y - 10);
    const step = d.pause <= 0 ? (Math.sin(tick * 10 + d.x) > 0 ? 1 : -1) : 0;
    const wag = Math.sin(tick * 11 + d.x) > 0 ? -1 : 1;

    ctx.fillStyle = "rgba(16, 25, 40, 0.26)";
    ctx.fillRect(x + 1, Math.round(d.y - 1), 12, 2);

    // Legs
    px(ctx, x + 2, y + 7 + (step > 0 ? -1 : 0), 2, 3, PALETTE.outline);
    px(ctx, x + 10, y + 7 + (step < 0 ? -1 : 0), 2, 3, PALETTE.outline);

    // Body
    px(ctx, x + 1, y + 3, 12, 6, PALETTE.outline);
    px(ctx, x + 2, y + 4, 10, 4, d.fur);
    px(ctx, x + 4, y + 4, 5, 3, d.furShade);

    // Head & floppy ears
    const hx = d.dir === "left" ? x : x + 8;
    px(ctx, hx, y, 6, 5, PALETTE.outline);
    px(ctx, hx + 1, y + 1, 4, 3, d.fur);
    px(ctx, hx + (d.dir === "left" ? 1 : 4), y + 2, 1, 1, PALETTE.outline); // nose/eye
    px(ctx, hx + (d.dir === "left" ? 4 : 0), y + 1, 2, 3, PALETTE.woodDark); // ear

    // Happy wagging tail
    const tx = d.dir === "left" ? x + 13 : x - 1;
    px(ctx, tx, y + 2 + wag, 2, 3, d.fur);
  }

  drawPetBird(ctx, b, tick) {
    const hop = Math.abs(Math.sin(tick * 7 + b.x * 0.2)) > 0.72 ? -2 : 0;
    const x = Math.round(b.x - 4);
    const y = Math.round(b.y - 6) + hop;

    ctx.fillStyle = "rgba(16, 25, 40, 0.22)";
    ctx.fillRect(x + 1, Math.round(b.y - 1), 6, 2);

    // Tiny feet
    px(ctx, x + 2, Math.round(b.y - 2), 1, 2, PALETTE.orange);
    px(ctx, x + 5, Math.round(b.y - 2), 1, 2, PALETTE.orange);
    // Round feathered body
    px(ctx, x + 1, y, 6, 5, PALETTE.outline);
    px(ctx, x + 2, y + 1, 4, 3, b.feather);
    px(ctx, x + 3, y + 2, 3, 2, b.wing);
    // Beak & eye
    const bx = b.dir === "left" ? x : x + 7;
    px(ctx, bx, y + 2, 2, 1, PALETTE.orange);
    px(ctx, b.dir === "left" ? x + 2 : x + 5, y + 1, 1, 1, PALETTE.outline);
  }
}
