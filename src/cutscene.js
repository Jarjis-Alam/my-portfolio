// Character-Centric 16-bit RPG Introduction Cutscene for THE PIXELVERSE
// Renders Jarjis's actual custom pixel-art sprite (`drawPlayer`) HUGE in the foreground
// (~40-50% viewport height, crisp nearest-neighbor scaling) over the dimmed live Village Square.
//
// Sequences:
//   1. arrive  — Village dims; large full-body sprite walks into center facing the visitor
//   2. dialogue — Character breathes/blinks center stage; retro RPG dialogue box at bottom
//   3. wave    — Dialogue fades out; character performs a waving animation
//   4. exit    — Character turns right and walks off-screen while fading out; dim lifts
//   5. respawn — Overworld player fades in at village center, unlocks controls + notification

import { TILE } from "./world.js?v=3";
import { drawHeroJarjis } from "./cutscene-hero.js?v=1";
import { io, kf, expo } from "./motion.js?v=2";

const CUTSCENE_DONE_KEY = "pixelverse_cutscene_done_v1";

const DIALOGUE_LINES = [
  "Hey, I'm Jarjis!",
  "I'm a Computer Science student, creative designer and developer. I love turning ideas into digital experiences through design and technology.",
  "Welcome to my little world. Let's explore!",
];

const SPAWN_X = 20 * TILE;
const SPAWN_Y = 14.8 * TILE;
const CHARS_PER_SEC = 44;

export class IntroCutscene {
  constructor({ audio, onComplete }) {
    this.audio = audio;
    this.onComplete = onComplete;

    this.phase = "idle"; // idle | arrive | dialogue | wave | exit | respawn
    this.phaseTime = 0;
    this.lineIdx = 0;
    this.typedChars = 0;
    this.walkClock = 0;
    this.lastStepSound = 0;

    // Foreground hero sprite state (normalized horizontal offset from viewport center)
    this.heroNormX = 0;
    this.heroDir = "right";
    this.heroFrame = 0;
    this.heroAlpha = 0;
    this.heroWaving = false;

    this.dimEl = document.getElementById("cutsceneDim");
    this.stageCanvas = document.getElementById("cutsceneStageCanvas");
    this.stageCtx = this.stageCanvas ? this.stageCanvas.getContext("2d") : null;
    this.box = document.getElementById("cutsceneDialogue");
    this.textEl = document.getElementById("cutsceneText");
    this.nextEl = document.getElementById("cutsceneNext");
    this.skipBtn = document.getElementById("cutsceneSkip");

    this.resizeStage = this.resizeStage.bind(this);
    window.addEventListener("resize", this.resizeStage);
    this.resizeStage();

    if (this.box) {
      this.box.addEventListener("click", (e) => {
        if (e.target.closest("#cutsceneSkip")) return;
        this.advance();
      });
    }
    if (this.skipBtn) {
      this.skipBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.skip();
      });
    }
  }

  get active() {
    return this.phase !== "idle";
  }

  resizeStage() {
    if (!this.stageCanvas || !this.stageCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.stageCanvas.width = Math.max(1, Math.floor(w * dpr));
    this.stageCanvas.height = Math.max(1, Math.floor(h * dpr));
    this.stageCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.stageCtx.imageSmoothingEnabled = false;
  }

  clearStage() {
    if (!this.stageCtx || !this.stageCanvas) return;
    this.stageCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  hasCompleted() {
    try {
      return sessionStorage.getItem(CUTSCENE_DONE_KEY) === "1";
    } catch {
      return false;
    }
  }

  markCompleted() {
    try {
      sessionStorage.setItem(CUTSCENE_DONE_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
  }

  reset() {
    try {
      sessionStorage.removeItem(CUTSCENE_DONE_KEY);
    } catch {
      // Ignore
    }
  }

  setDimVisible(on) {
    if (!this.dimEl) return;
    this.dimEl.classList.toggle("is-visible", on);
  }

  showDialogueBox() {
    if (!this.box) return;
    this.box.hidden = false;
    this.box.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      this.box.classList.add("is-visible");
    });
  }

  hideDialogueBox() {
    if (!this.box) return;
    this.box.classList.remove("is-visible");
    this.box.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (!this.box.classList.contains("is-visible")) {
        this.box.hidden = true;
      }
    }, 320);
  }

  start(player, reducedMotion = false) {
    this.player = player;
    if (reducedMotion) {
      this.finishImmediate();
      return;
    }
    this.phase = "arrive";
    this.phaseTime = 0;
    this.lineIdx = 0;
    this.typedChars = 0;
    this.walkClock = 0;
    this.lastStepSound = 0;

    // Hide tiny overworld sprite while the large hero sprite takes center stage
    player.x = SPAWN_X;
    player.y = SPAWN_Y;
    player.dir = "down";
    player.frame = 0;
    player.alpha = 0;
    player.waving = false;

    // Start off to the left of center and walk right into the spotlight
    this.heroNormX = -0.34;
    this.heroDir = "right";
    this.heroFrame = 1;
    this.heroAlpha = 0;
    this.heroWaving = false;

    this.resizeStage();
    this.setDimVisible(true);
    this.hideDialogueBox();
  }

  advance() {
    if (this.phase !== "dialogue") return;
    const line = DIALOGUE_LINES[this.lineIdx];
    if (this.typedChars < line.length) {
      this.typedChars = line.length;
      if (this.textEl) this.textEl.textContent = line;
      if (this.nextEl) this.nextEl.classList.add("is-ready");
      this.audio.playSelect();
      return;
    }

    this.audio.playConfirm();
    this.lineIdx++;
    if (this.lineIdx < DIALOGUE_LINES.length) {
      this.typedChars = 0;
      if (this.textEl) this.textEl.textContent = "";
      if (this.nextEl) this.nextEl.classList.remove("is-ready");
    } else {
      // Sequence 4: wave -> turn right -> walk off-screen
      this.hideDialogueBox();
      this.phase = "wave";
      this.phaseTime = 0;
      this.heroDir = "down";
      this.heroFrame = 0;
      this.heroWaving = true;
    }
  }

  skip() {
    if (!this.active) return;
    this.audio.playClose();
    this.finishImmediate();
  }

  finishImmediate() {
    this.hideDialogueBox();
    this.setDimVisible(false);
    this.clearStage();
    this.phase = "idle";
    this.markCompleted();
    if (this.player) {
      this.player.x = SPAWN_X;
      this.player.y = SPAWN_Y;
      this.player.dir = "down";
      this.player.frame = 0;
      this.player.alpha = 1;
      this.player.waving = false;
    }
    if (this.onComplete) this.onComplete();
  }

  update(dt, player) {
    if (!this.active) return;
    this.player = player;
    this.phaseTime += dt;

    if (this.phase === "arrive") {
      const dur = 1.05;
      const t = Math.min(1, this.phaseTime / dur);
      // d3motion `kf` + `io` quintic curve for smooth cinematic entrance with gentle stop
      this.heroNormX = kf(t, [[0, -0.36], [0.85, 0.015], [1, 0]], io);
      this.heroAlpha = expo(Math.min(1, this.phaseTime / 0.42));
      this.heroDir = "right";
      this.heroWaving = false;
      this.walkClock += dt;
      this.heroFrame = (Math.floor(this.walkClock * 7.5) % 4) || 1;
      if (this.phaseTime - this.lastStepSound > 0.24) {
        this.lastStepSound = this.phaseTime;
        this.audio.playStep();
      }
      if (t >= 1) {
        this.heroNormX = 0;
        this.heroAlpha = 1;
        this.heroDir = "down";
        this.heroFrame = 0;
        this.phase = "dialogue";
        this.phaseTime = 0;
        this.lineIdx = 0;
        this.typedChars = 0;
        if (this.textEl) this.textEl.textContent = "";
        if (this.nextEl) this.nextEl.classList.remove("is-ready");
        this.showDialogueBox();
        this.audio.playPrompt();
      }
      return;
    }

    if (this.phase === "dialogue") {
      this.heroNormX = 0;
      this.heroDir = "down";
      this.heroFrame = 0;
      this.heroAlpha = 1;
      this.heroWaving = false;
      const line = DIALOGUE_LINES[this.lineIdx];
      if (this.typedChars < line.length) {
        this.typedChars = Math.min(line.length, this.typedChars + dt * CHARS_PER_SEC);
        const shown = line.slice(0, Math.floor(this.typedChars));
        if (this.textEl && this.textEl.textContent !== shown) {
          this.textEl.textContent = shown;
        }
        if (this.typedChars >= line.length && this.nextEl) {
          this.nextEl.classList.add("is-ready");
        }
      }
      return;
    }

    if (this.phase === "wave") {
      this.heroDir = "down";
      this.heroFrame = 0;
      this.heroAlpha = 1;
      this.heroWaving = true;
      if (this.phaseTime >= 1.1) {
        this.heroWaving = false;
        this.heroDir = "right";
        this.phase = "exit";
        this.phaseTime = 0;
        this.walkClock = 0;
        this.lastStepSound = 0;
      }
      return;
    }

    if (this.phase === "exit") {
      const dur = 1.05;
      const t = Math.min(1, this.phaseTime / dur);
      this.heroDir = "right";
      this.heroWaving = false;
      this.heroNormX = kf(t, [[0, 0], [1, 0.44]], io);
      this.heroAlpha = Math.max(0, 1 - expo(Math.max(0, (t - 0.3) / 0.7)));
      this.walkClock += dt;
      this.heroFrame = (Math.floor(this.walkClock * 8) % 4) || 1;
      if (this.phaseTime - this.lastStepSound > 0.22) {
        this.lastStepSound = this.phaseTime;
        this.audio.playStep();
      }
      if (t >= 1) {
        this.clearStage();
        this.setDimVisible(false);
        player.x = SPAWN_X;
        player.y = SPAWN_Y;
        player.dir = "down";
        player.frame = 0;
        player.alpha = 0;
        this.phase = "respawn";
        this.phaseTime = 0;
      }
      return;
    }

    if (this.phase === "respawn") {
      player.alpha = Math.min(1, this.phaseTime / 0.45);
      if (this.phaseTime >= 0.45) {
        player.alpha = 1;
        this.phase = "idle";
        this.markCompleted();
        if (this.onComplete) this.onComplete();
      }
    }
  }

  render(tick) {
    if (!this.stageCtx || !this.stageCanvas) return;
    if (!this.active || this.phase === "respawn") {
      this.clearStage();
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const ctx = this.stageCtx;
    ctx.clearRect(0, 0, vw, vh);
    ctx.imageSmoothingEnabled = false;

    // Reserve space at bottom for the retro RPG dialogue box so feet are always visible above it
    const isMobile = vw <= 600;
    const dialogueReserve = isMobile
      ? Math.min(vh * 0.3, 185)
      : Math.min(vh * 0.27, 210);
    const availableHeight = vh - dialogueReserve - 36;

    // Target ~46-50% of viewport height (hero sprite is ~60 logical px tall from hair crest to boots)
    const targetPxH = Math.min(vh * 0.5, availableHeight * 0.9);
    const scale = Math.max(3, targetPxH / 60);

    const cx = Math.round(vw * 0.5 + this.heroNormX * vw);
    const feetY = Math.round(vh - dialogueReserve - Math.max(14, (availableHeight - 60 * scale) * 0.35));

    if (this.heroAlpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = this.heroAlpha;

    // Soft grounded spotlight oval beneath Jarjis's boots for crisp figure-ground separation
    const rx = Math.round(13 * scale);
    const ry = Math.round(3.2 * scale);
    ctx.fillStyle = "rgba(10, 16, 28, 0.42)";
    ctx.beginPath();
    ctx.ellipse(cx, feetY + Math.round(scale * 0.3), rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(245, 209, 107, 0.14)";
    ctx.beginPath();
    ctx.ellipse(cx, feetY + Math.round(scale * 0.3), Math.round(rx * 1.25), Math.round(ry * 1.25), 0, 0, Math.PI * 2);
    ctx.fill();

    // Scale strictly with nearest-neighbor crisp pixels around the bottom-center anchor
    ctx.translate(cx, feetY);
    ctx.scale(scale, scale);
    drawHeroJarjis(ctx, 0, 0, this.heroDir, this.heroFrame, tick, this.heroWaving);

    ctx.restore();
  }
}
