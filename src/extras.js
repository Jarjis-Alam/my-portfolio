// Exact art-directed 16-bit SNES NIGHT (Moonlit Village) & DUSK (Golden Hour)
// Night matches reference: deep midnight sky band at top with luminous FULL pixel moon,
// moonlit layered clouds, shooting star, cool indigo-teal village atmosphere,
// tight warm amber-gold lamp & window glows, warm Inventory windows, and glowing cyan-blue fountain.

import { LOCATIONS } from "./data.js";
import { MAP_COLS, MAP_ROWS, TILE, WORLD_H, WORLD_W } from "./world.js";

export const TIME_MODES = [
  { id: "day", label: "☀ DAY" },
  { id: "dusk", label: "DUSK" },
  { id: "night", label: "☾ NIGHT" },
  { id: "auto", label: "AUTO TIME" },
];

export const WEATHER_MODES = ["CLEAR", "LEAVES", "RAIN", "SNOW", "AUTO"];
const AUTO_WEATHER_CYCLE = ["CLEAR", "LEAVES", "RAIN", "SNOW"];

export class Atmosphere {
  constructor() {
    this.timeIdx = 0;
    this.weatherIdx = 0;
    this.duskMix = 0;
    this.nightMix = 0;
    this.rainMix = 0;
    this.snowMix = 0;
    this.autoWeatherTimer = 0;
    this.autoWeatherIdx = 0;

    this.flakes = Array.from({ length: 82 }, (_, i) => ({
      x: (i * 29) % WORLD_W,
      y: (i * 19) % WORLD_H,
      size: i % 5 === 0 ? 2 : 1,
      speed: 22 + (i % 4) * 10,
      phase: i * 0.85,
    }));

    // Storm thunder & lightning state
    this.lightningFlash = 0;
    this.boltTimer = 0;
    this.boltX = 240;
    this.thunderCooldown = 2.4;

    this.footprints = [];
    this.lightCanvas = null;
    this.lightCtx = null;

    this.drops = Array.from({ length: 110 }, (_, i) => ({
      x: (i * 31) % WORLD_W,
      y: (i * 23) % WORLD_H,
      len: 6 + (i % 3) * 2,
      speed: 195 + (i % 5) * 28,
    }));

    this.splashes = Array.from({ length: 22 }, (_, i) => ({
      x: 56 + (i * 47) % (WORLD_W - 112),
      y: 68 + (i * 39) % (WORLD_H - 110),
      phase: i * 0.7,
    }));

    this.leaves = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 43) % WORLD_W,
      y: (i * 31) % WORLD_H,
      speed: 14 + (i % 3) * 6,
      phase: i * 1.1,
      color: i % 3 === 0 ? "#F5A864" : i % 3 === 1 ? "#F5D16B" : "#E57A58",
    }));

    // Subtle slowly drifting fireflies
    this.fireflies = Array.from({ length: 14 }, (_, i) => ({
      x: 84 + (i * 57) % (WORLD_W - 168),
      y: 66 + (i * 43) % (WORLD_H - 132),
      phase: i * 1.7,
      speed: 0.42 + (i % 4) * 0.14,
    }));

    // Twinkling stars inside the upper midnight sky strip
    this.skyStars = Array.from({ length: 28 }, (_, i) => ({
      x: 12 + (i * 23) % (WORLD_W - 24),
      y: 3 + (i * 7) % 30,
      phase: i * 0.9,
      big: i % 7 === 0,
    }));

    this.meteor = { active: false, x: 295, y: 8, vx: -52, vy: 28, life: 0, cooldown: 2.2 };

    this.chimneySparks = Array.from({ length: 6 }, (_, i) => ({
      ox: (i % 3) * 3 - 3,
      phase: i * 0.9,
    }));
  }

  get timeMode() { return TIME_MODES[this.timeIdx]; }
  get weatherMode() { return WEATHER_MODES[this.weatherIdx]; }

  // Effective time resolved from real local clock when set to AUTO TIME
  get effectiveTimeId() {
    if (this.timeMode.id !== "auto") return this.timeMode.id;
    const hr = new Date().getHours();
    if (hr >= 6 && hr < 17) return "day";
    if (hr >= 17 && hr < 20) return "dusk";
    return "night";
  }

  // Effective weather resolved organically when set to AUTO
  get effectiveWeather() {
    if (this.weatherMode !== "AUTO") return this.weatherMode;
    return AUTO_WEATHER_CYCLE[this.autoWeatherIdx];
  }

  cycleTime() {
    this.timeIdx = (this.timeIdx + 1) % TIME_MODES.length;
    return this.timeMode;
  }

  cycleWeather() {
    this.weatherIdx = (this.weatherIdx + 1) % WEATHER_MODES.length;
    return this.weatherMode;
  }

  addFootprint(x, y) {
    this.footprints.push({ x: Math.round(x), y: Math.round(y), life: 0, maxLife: 2.2 });
    if (this.footprints.length > 26) this.footprints.shift();
  }

  ensureLightBuffer(w, h) {
    if (typeof document === "undefined") return null;
    if (!this.lightCanvas) {
      this.lightCanvas = document.createElement("canvas");
      this.lightCtx = this.lightCanvas.getContext("2d");
    }
    if (this.lightCanvas.width !== w || this.lightCanvas.height !== h) {
      this.lightCanvas.width = w;
      this.lightCanvas.height = h;
    }
    return this.lightCtx;
  }

  update(dt, onThunder = null) {
    if (this.weatherMode === "AUTO") {
      this.autoWeatherTimer += dt;
      if (this.autoWeatherTimer >= 35) {
        this.autoWeatherTimer = 0;
        this.autoWeatherIdx = (this.autoWeatherIdx + 1) % AUTO_WEATHER_CYCLE.length;
      }
    }
    const effTime = this.effectiveTimeId;
    const effWx = this.effectiveWeather;
    const targetDusk = effTime === "dusk" ? 1 : 0;
    const targetNight = effTime === "night" ? 1 : 0;
    const targetRain = effWx === "RAIN" ? 1 : 0;
    const targetSnow = effWx === "SNOW" ? 1 : 0;
    const rate = 1 - Math.exp(-dt * 4.5);
    this.duskMix += (targetDusk - this.duskMix) * rate;
    this.nightMix += (targetNight - this.nightMix) * rate;
    this.rainMix += (targetRain - this.rainMix) * rate;
    this.snowMix += (targetSnow - this.snowMix) * rate;
    if (Math.abs(targetDusk - this.duskMix) < 0.004) this.duskMix = targetDusk;
    if (Math.abs(targetNight - this.nightMix) < 0.004) this.nightMix = targetNight;
    if (Math.abs(targetRain - this.rainMix) < 0.004) this.rainMix = targetRain;
    if (Math.abs(targetSnow - this.snowMix) < 0.004) this.snowMix = targetSnow;

    if (this.lightningFlash > 0) this.lightningFlash = Math.max(0, this.lightningFlash - dt * 2.8);
    if (this.boltTimer > 0) this.boltTimer = Math.max(0, this.boltTimer - dt);

    for (let i = this.footprints.length - 1; i >= 0; i--) {
      this.footprints[i].life += dt;
      if (this.footprints[i].life >= this.footprints[i].maxLife) {
        this.footprints.splice(i, 1);
      }
    }

    if (effWx === "RAIN") {
      for (const d of this.drops) {
        d.x -= d.speed * 0.28 * dt;
        d.y += d.speed * dt;
        if (d.y > WORLD_H) { d.y = -10; d.x = (d.x + WORLD_W + 90) % WORLD_W; }
      }
      // Periodic dramatic lightning bolt & thunder clap
      this.thunderCooldown -= dt;
      if (this.thunderCooldown <= 0) {
        this.thunderCooldown = 4.5 + Math.random() * 4.5;
        this.lightningFlash = 0.85;
        this.boltTimer = 0.24;
        this.boltX = 96 + Math.random() * (WORLD_W - 192);
        onThunder?.();
      }
    } else {
      this.thunderCooldown = 1.6;
    }
    if (effWx === "SNOW") {
      for (const f of this.flakes) {
        f.y += f.speed * dt;
        f.x += Math.sin(f.phase + f.y * 0.05) * 8 * dt;
        if (f.y > WORLD_H) { f.y = -4; f.x = (f.x + 67) % WORLD_W; }
        if (f.x > WORLD_W) f.x = 0;
        if (f.x < 0) f.x = WORLD_W;
      }
    }
    if (effWx === "LEAVES" || this.duskMix > 0.05) {
      for (const l of this.leaves) {
        l.x += 11 * dt;
        l.y += l.speed * dt;
        if (l.y > WORLD_H) { l.y = -4; l.x = (l.x + 80) % WORLD_W; }
        if (l.x > WORLD_W) l.x = -4;
      }
    }

    // Periodic diagonal shooting star right of the moon
    if (this.nightMix > 0.5) {
      if (!this.meteor.active) {
        this.meteor.cooldown -= dt;
        if (this.meteor.cooldown <= 0) {
          this.meteor.active = true;
          this.meteor.x = 308;
          this.meteor.y = 4;
          this.meteor.vx = -62;
          this.meteor.vy = 26;
          this.meteor.life = 0;
          this.meteor.cooldown = 5.5;
        }
      } else {
        this.meteor.life += dt;
        this.meteor.x += this.meteor.vx * dt;
        this.meteor.y += this.meteor.vy * dt;
        if (this.meteor.life > 0.7) this.meteor.active = false;
      }
    } else {
      this.meteor.active = false;
    }
  }

  renderFootprints(ctx) {
    for (const f of this.footprints) {
      const t = f.life / f.maxLife;
      const a = Math.max(0, 1 - t);
      if (this.snowMix > 0.25) {
        // Crisp recessed blue-grey footprints in snow
        ctx.fillStyle = `rgba(148, 178, 210, ${(a * 0.65).toFixed(2)})`;
        ctx.fillRect(f.x - 2, f.y - 1, 2, 2);
        ctx.fillRect(f.x + 1, f.y, 2, 2);
      } else if (this.rainMix > 0.25) {
        // Tiny expanding puddle splash ring on wet roads
        const r = Math.round(2 + t * 7);
        ctx.strokeStyle = `rgba(195, 232, 255, ${(a * 0.55).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, r, Math.max(1, Math.round(r * 0.45)), 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(78, 48, 34, ${(a * 0.22).toFixed(2)})`;
        ctx.fillRect(f.x - 2, f.y - 1, 2, 1);
        ctx.fillRect(f.x + 1, f.y, 2, 1);
      }
    }
  }

  // Bright crisp Morning/Day Sky Band with clear pixel sun, fluffy clouds & gentle sunbeams
  drawDaySkyBand(ctx, dayMix, tick) {
    ctx.save();
    ctx.globalAlpha = dayMix;
    const sky = ctx.createLinearGradient(0, 0, 0, 54);
    sky.addColorStop(0, "#4FA3E3");
    sky.addColorStop(0.5, "#87CBF7");
    sky.addColorStop(0.84, "#CDEEFF");
    sky.addColorStop(1, "rgba(205, 238, 255, 0)");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WORLD_W, 54);

    // Clear luminous morning pixel sun & warm halo
    const sx = 222;
    const sy = 23;
    const sh = ctx.createRadialGradient(sx, sy, 4, sx, sy, 44);
    sh.addColorStop(0, "rgba(255, 250, 210, 0.9)");
    sh.addColorStop(0.32, "rgba(255, 228, 128, 0.45)");
    sh.addColorStop(0.7, "rgba(255, 238, 175, 0.14)");
    sh.addColorStop(1, "rgba(255, 238, 175, 0)");
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.arc(sx, sy, 44, 0, Math.PI * 2);
    ctx.fill();

    // Crisp subtle sun-rays pulsing gently
    const pulse = 1 + Math.sin(tick * 2.2) * 0.5;
    ctx.fillStyle = "#FFF4B8";
    ctx.fillRect(sx - 1, sy - 12 - Math.round(pulse), 2, 3);
    ctx.fillRect(sx - 1, sy + 9 + Math.round(pulse), 2, 3);
    ctx.fillRect(sx - 13 - Math.round(pulse), sy - 1, 3, 2);
    ctx.fillRect(sx + 10 + Math.round(pulse), sy - 1, 3, 2);
    ctx.fillRect(sx - 10, sy - 10, 2, 2);
    ctx.fillRect(sx + 8, sy - 10, 2, 2);
    ctx.fillRect(sx - 10, sy + 8, 2, 2);
    ctx.fillRect(sx + 8, sy + 8, 2, 2);

    // Crisp layered pixel sun disc
    ctx.fillStyle = "#FFD85E";
    ctx.fillRect(sx - 7, sy - 7, 14, 14);
    ctx.fillRect(sx - 8, sy - 5, 16, 10);
    ctx.fillRect(sx - 5, sy - 8, 10, 16);
    ctx.fillStyle = "#FFF3A8";
    ctx.fillRect(sx - 5, sy - 5, 10, 10);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(sx - 4, sy - 4, 6, 5);

    // Fluffy white morning clouds with soft pale-blue bottoms
    const drift = Math.sin(tick * 0.2) * 5;
    const drawCloud = (cx, cy, w) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(cx, cy + 4, w, 5);
      ctx.fillRect(cx + 8, cy + 1, w - 16, 4);
      ctx.fillRect(cx + 15, cy - 1, Math.max(6, w - 30), 2);
      ctx.fillStyle = "#D4ECFA";
      ctx.fillRect(cx + 3, cy + 8, Math.max(8, w - 6), 2);
    };
    drawCloud(Math.round(108 + drift), 16, 54);
    drawCloud(Math.round(284 + drift * 0.65), 14, 48);
    drawCloud(Math.round(418 - drift * 0.45), 19, 44);

    // Morning birds gliding across the clear sky
    for (let i = 0; i < 2; i++) {
      const bx = Math.round((140 + i * 44 + tick * 10) % WORLD_W);
      const by = 12 + i * 5 + (Math.sin(tick * 6 + i) > 0 ? 0 : 1);
      ctx.fillStyle = "#2E4F70";
      ctx.fillRect(bx, by, 2, 1);
      ctx.fillRect(bx + 2, by + 1, 2, 1);
      ctx.fillRect(bx + 4, by, 2, 1);
    }

    ctx.restore();
  }

  // Vivid Golden-Hour Sunset Sky Band (deep plum -> rose-coral -> tangerine -> honey gold)
  drawDuskSkyBand(ctx, dm, tick) {
    ctx.save();
    ctx.globalAlpha = dm;
    const sky = ctx.createLinearGradient(0, 0, 0, 56);
    sky.addColorStop(0, "#3B1E54");
    sky.addColorStop(0.32, "#A84968");
    sky.addColorStop(0.62, "#F28D4E");
    sky.addColorStop(0.84, "#FFD372");
    sky.addColorStop(1, "rgba(255, 211, 114, 0)");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WORLD_W, 56);

    // Wide luminous setting pixel sun halo
    const sx = 222;
    const sy = 28;
    const sh = ctx.createRadialGradient(sx, sy, 4, sx, sy, 48);
    sh.addColorStop(0, "rgba(255, 246, 198, 0.85)");
    sh.addColorStop(0.35, "rgba(255, 198, 102, 0.48)");
    sh.addColorStop(0.7, "rgba(242, 122, 82, 0.18)");
    sh.addColorStop(1, "rgba(242, 122, 82, 0)");
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.arc(sx, sy, 48, 0, Math.PI * 2);
    ctx.fill();

    // Crisp layered pixel setting sun disc
    ctx.fillStyle = "#FFE084";
    ctx.fillRect(sx - 8, sy - 8, 16, 13);
    ctx.fillRect(sx - 9, sy - 6, 18, 9);
    ctx.fillStyle = "#FFF5C8";
    ctx.fillRect(sx - 6, sy - 7, 12, 8);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(sx - 4, sy - 6, 6, 4);

    // Backlit sunset clouds with purple tops & glowing honey-gold lower rims
    const drift = Math.sin(tick * 0.22) * 4;
    const drawCloud = (cx, cy, w) => {
      ctx.fillStyle = "#5C2C5E";
      ctx.fillRect(cx, cy + 4, w, 6);
      ctx.fillRect(cx + 8, cy + 1, w - 16, 4);
      ctx.fillRect(cx + 16, cy - 1, Math.max(6, w - 32), 2);
      ctx.fillStyle = "#FFCF75";
      ctx.fillRect(cx + 4, cy + 9, Math.max(8, w - 8), 1);
      ctx.fillStyle = "#FFA45B";
      ctx.fillRect(cx + 6, cy + 8, Math.max(6, w - 12), 1);
    };
    drawCloud(Math.round(118 + drift), 18, 56);
    drawCloud(Math.round(256 + drift * 0.7), 20, 52);
    drawCloud(Math.round(372 - drift * 0.5), 12, 46);
    drawCloud(Math.round(470 + drift * 0.4), 19, 44);

    // Tiny silhouette birds gliding across the sunset sky
    for (let i = 0; i < 3; i++) {
      const bx = Math.round(((180 + i * 32 + tick * 8) % WORLD_W));
      const by = 14 + i * 4 + (Math.sin(tick * 6 + i) > 0 ? 0 : 1);
      ctx.fillStyle = "#2E173B";
      ctx.fillRect(bx, by, 2, 1);
      ctx.fillRect(bx + 2, by + 1, 2, 1);
      ctx.fillRect(bx + 4, by, 2, 1);
    }

    ctx.restore();
  }

  // Deep midnight sky strip with luminous FULL pixel moon, clouds, stars & shooting star
  drawNightSkyBand(ctx, nm, tick) {
    ctx.save();
    ctx.globalAlpha = nm;

    // Gradient sky fading cleanly into the midnight village edge
    const sky = ctx.createLinearGradient(0, 0, 0, 46);
    sky.addColorStop(0, "#081430");
    sky.addColorStop(0.55, "#112854");
    sky.addColorStop(0.88, "rgba(18, 42, 78, 0.78)");
    sky.addColorStop(1, "rgba(18, 42, 78, 0)");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WORLD_W, 46);

    // Twinkling pixel stars
    for (const st of this.skyStars) {
      const tw = 0.45 + Math.sin(tick * 2.4 + st.phase) * 0.5;
      if (tw < 0.2) continue;
      ctx.fillStyle = `rgba(225, 240, 255, ${tw.toFixed(2)})`;
      ctx.fillRect(st.x, st.y, st.big ? 2 : 1, st.big ? 2 : 1);
    }

    // Shooting star streaking softly across sky right of the moon
    if (this.meteor.active) {
      const fade = Math.max(0, 1 - this.meteor.life / 0.7);
      for (let i = 0; i < 8; i++) {
        const tx = Math.round(this.meteor.x + i * 2.6);
        const ty = Math.round(this.meteor.y - i * 1.1);
        ctx.fillStyle = `rgba(240, 248, 255, ${(fade * (1 - i / 8)).toFixed(2)})`;
        ctx.fillRect(tx, ty, i === 0 ? 2 : 1, i === 0 ? 2 : 1);
      }
    }

    // Luminous FULL pixel moon centered-left (matches reference composition)
    const mx = 222;
    const my = 18;
    const mh = ctx.createRadialGradient(mx, my, 4, mx, my, 34);
    mh.addColorStop(0, "rgba(210, 234, 255, 0.52)");
    mh.addColorStop(0.42, "rgba(130, 185, 255, 0.22)");
    mh.addColorStop(1, "rgba(130, 185, 255, 0)");
    ctx.fillStyle = mh;
    ctx.beginPath();
    ctx.arc(mx, my, 34, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pixelated full moon disc with subtle craters
    ctx.fillStyle = "#DCEBFF";
    ctx.fillRect(mx - 6, my - 7, 12, 14);
    ctx.fillRect(mx - 7, my - 5, 14, 10);
    ctx.fillRect(mx - 5, my - 8, 10, 16);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(mx - 5, my - 6, 8, 9);
    ctx.fillRect(mx - 6, my - 4, 10, 5);
    ctx.fillStyle = "#B4CBE8";
    ctx.fillRect(mx + 1, my - 2, 3, 2);
    ctx.fillRect(mx - 3, my + 2, 2, 2);
    ctx.fillRect(mx + 2, my + 3, 2, 2);

    // Layered moonlit pixel clouds flanking the moon
    const drawCloud = (cx, cy, w) => {
      ctx.fillStyle = "#193663";
      ctx.fillRect(cx, cy + 5, w, 6);
      ctx.fillRect(cx + 6, cy + 2, w - 12, 4);
      ctx.fillRect(cx + 14, cy, w - 28, 3);
      // Cool silver rim light facing the moon
      ctx.fillStyle = "#4874AD";
      ctx.fillRect(cx + 8, cy + 2, Math.max(8, w - 22), 1);
      ctx.fillRect(cx + 15, cy, Math.max(4, w - 34), 1);
    };
    const drift = Math.sin(tick * 0.25) * 4;
    drawCloud(Math.round(140 + drift), 23, 52);
    drawCloud(Math.round(244 + drift * 0.7), 24, 48);
    drawCloud(Math.round(92 - drift * 0.5), 14, 34);
    drawCloud(Math.round(350 + drift * 0.4), 18, 42);

    ctx.restore();
  }

  // Exact localized lighting sources aligned to reference image
  getLightSources(world, tick, isInterior, player = null) {
    if (isInterior) {
      return [
        { x: 160, y: 112, r: 132, rgb: "255, 224, 152", glow: 0.24, strength: 0.92 },
        { x: 28, y: 180, r: 54, rgb: "255, 166, 86", glow: 0.36, strength: 0.92 },
        ...(player ? [{ x: player.x, y: player.y - 8, r: 30, rgb: "225, 240, 255", glow: 0.08, strength: 0.8 }] : []),
      ];
    }

    const sources = [];
    // 8 street lamps — crisp warm orange-amber localized glow
    for (let i = 0; i < world.lanterns.length; i++) {
      const l = world.lanterns[i];
      const fl = Math.sin(tick * 3.8 + i * 1.9) * 1.5;
      sources.push({
        x: l.x + 8,
        y: l.y + 4,
        r: 26 + fl,
        bulb: 9,
        rgb: "255, 168, 62",
        coreRgb: "255, 236, 158",
        glow: 0.38,
        strength: 1.0,
      });
    }

    // Building windows (ALL four corners glow warm cozy golden-amber matching reference!)
    sources.push(
      // Hometown cottage windows
      { x: 6 * TILE + 23, y: 5 * TILE + 55, r: 24, bulb: 10, rgb: "255, 196, 86", coreRgb: "255, 244, 178", glow: 0.36, strength: 0.98 },
      { x: 12 * TILE - 23, y: 5 * TILE + 55, r: 24, bulb: 10, rgb: "255, 196, 86", coreRgb: "255, 244, 178", glow: 0.36, strength: 0.98 },
      // Creative Forge furnace window (deep warm amber-orange)
      { x: 28 * TILE + 25, y: 5 * TILE + 57, r: 32, bulb: 13, rgb: "255, 140, 48", coreRgb: "255, 224, 128", glow: 0.46, strength: 1.0 },
      // Guild Hall twin entrance torches
      { x: 6 * TILE + 33, y: 16 * TILE + 60, r: 22, bulb: 8, rgb: "255, 168, 62", coreRgb: "255, 240, 164", glow: 0.38, strength: 0.96 },
      { x: 12 * TILE - 33, y: 16 * TILE + 60, r: 22, bulb: 8, rgb: "255, 168, 62", coreRgb: "255, 240, 164", glow: 0.38, strength: 0.96 },
      // Inventory Room (SKILLS) — warm glowing golden windows matching reference!
      { x: 28 * TILE + 22, y: 16 * TILE + 55, r: 24, bulb: 9, rgb: "255, 206, 98", coreRgb: "255, 246, 186", glow: 0.38, strength: 0.96 },
      { x: 34 * TILE - 22, y: 16 * TILE + 55, r: 24, bulb: 9, rgb: "255, 206, 98", coreRgb: "255, 246, 186", glow: 0.38, strength: 0.96 },
      // Central fountain — luminous electric cyan-blue glow
      { x: 20 * TILE, y: 12.1 * TILE, r: 30, bulb: 11, rgb: "38, 198, 255", coreRgb: "205, 246, 255", glow: 0.48, strength: 1.0 }
    );

    // Subtle cool spotlight right on Jarjis so the player pops cleanly
    if (player) {
      sources.push({
        x: player.x,
        y: player.y - 8,
        r: 26,
        bulb: 0,
        rgb: "215, 232, 255",
        glow: 0.08,
        strength: 0.9,
      });
    }

    return sources;
  }

  renderOverlay(ctx, world, tick, isInterior, player = null) {
    const dm = this.duskMix;
    const nm = this.nightMix;
    const rm = this.rainMix;
    const w = isInterior ? 320 : WORLD_W;
    const h = isInterior ? 224 : WORLD_H;

    // 0. Storm darkness & rolling dark clouds (RAIN MODE)
    if (rm > 0.01) {
      ctx.fillStyle = `rgba(14, 24, 48, ${(0.44 * rm).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);

      if (!isInterior) {
        const cloudGrad = ctx.createLinearGradient(0, 0, 0, 52);
        cloudGrad.addColorStop(0, `rgba(18, 28, 48, ${(0.94 * rm).toFixed(2)})`);
        cloudGrad.addColorStop(0.75, `rgba(34, 48, 72, ${(0.62 * rm).toFixed(2)})`);
        cloudGrad.addColorStop(1, "rgba(34, 48, 72, 0)");
        ctx.fillStyle = cloudGrad;
        ctx.fillRect(0, 0, WORLD_W, 52);

        const shift = (tick * 12) % WORLD_W;
        for (let i = 0; i < 9; i++) {
          const cx = ((i * 96 + shift) % (WORLD_W + 120)) - 60;
          const cy = 6 + (i % 3) * 8;
          ctx.save();
          ctx.globalAlpha = rm * 0.9;
          ctx.fillStyle = "#1E2D46";
          ctx.fillRect(Math.round(cx), cy + 6, 72, 10);
          ctx.fillStyle = "#2E4263";
          ctx.fillRect(Math.round(cx) + 8, cy + 2, 54, 6);
          ctx.fillStyle = "#455E85";
          ctx.fillRect(Math.round(cx) + 16, cy, 36, 3);
          ctx.restore();
        }
      }
    }

    // ---------------------------------------------------------
    // 0. DAY / MORNING MODE — Clear blue sky with radiant pixel sun
    // ---------------------------------------------------------
    const dayMix = Math.max(0, 1 - dm - nm);
    if (!isInterior && dayMix > 0.01 && rm < 0.85) {
      this.drawDaySkyBand(ctx, dayMix * (1 - rm * 0.85), tick);
    }

    // ---------------------------------------------------------
    // 1. DUSK MODE — Vivid Golden Hour (warm honey-amber sunbeams + rose-violet shadows)
    // ---------------------------------------------------------
    if (dm > 0.01) {
      if (!isInterior) {
        // Longer crisp twilight-violet shadows cast rightward from buildings
        ctx.fillStyle = `rgba(58, 28, 76, ${(0.22 * dm).toFixed(3)})`;
        for (const loc of LOCATIONS) {
          const sx = (loc.x + loc.w) * TILE - 2;
          const sy = loc.y * TILE + 26;
          const sh = loc.h * TILE - 22;
          ctx.fillRect(Math.round(sx), Math.round(sy), Math.round(28 * dm), sh);
        }
        // Bright golden-hour rim light along rooftops & sun-facing left edges
        ctx.fillStyle = `rgba(255, 224, 138, ${(0.44 * dm).toFixed(3)})`;
        for (const loc of LOCATIONS) {
          const lx = loc.x * TILE;
          const ly = loc.y * TILE;
          const lw = loc.w * TILE;
          ctx.fillRect(lx + 6, ly + 8, Math.round(lw * 0.65), 2);
          ctx.fillRect(lx + 4, ly + 30, 2, Math.round(loc.h * TILE * 0.46));
        }

        // Warm diagonal golden sun rays sweeping from the setting sun across the plaza
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const ray = ctx.createLinearGradient(222, 24, w * 0.72, h);
        ray.addColorStop(0, `rgba(255, 212, 118, ${(0.20 * dm).toFixed(3)})`);
        ray.addColorStop(0.5, `rgba(255, 168, 92, ${(0.10 * dm).toFixed(3)})`);
        ray.addColorStop(1, "rgba(255, 168, 92, 0)");
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(150, 0);
        ctx.lineTo(310, 0);
        ctx.lineTo(w * 0.85, h);
        ctx.lineTo(w * 0.16, h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Clean warm golden-amber to soft rose-lavender gradient (no muddy brown!)
      const duskGrad = ctx.createLinearGradient(0, 0, w * 0.5, h);
      duskGrad.addColorStop(0, `rgba(255, 164, 78, ${(0.20 * dm).toFixed(3)})`);
      duskGrad.addColorStop(0.45, `rgba(242, 128, 118, ${(0.12 * dm).toFixed(3)})`);
      duskGrad.addColorStop(1, `rgba(92, 52, 128, ${(0.24 * dm).toFixed(3)})`);
      ctx.fillStyle = duskGrad;
      ctx.fillRect(0, 0, w, h);

      if (!isInterior) {
        this.drawDuskSkyBand(ctx, dm, tick);
      }
    }

    // ---------------------------------------------------------
    // 2. NIGHT MODE — Exact Reference Moonlit Village
    // ---------------------------------------------------------
    if (nm > 0.01) {
      const lctx = this.ensureLightBuffer(w, h);
      const sources = this.getLightSources(world, tick, isInterior, player);

      if (lctx) {
        lctx.clearRect(0, 0, w, h);
        lctx.globalCompositeOperation = "source-over";
        // Deep sapphire-indigo night shade (rich contrast, zero mud!)
        lctx.fillStyle = `rgba(10, 24, 56, ${(0.56 * nm).toFixed(3)})`;
        lctx.fillRect(0, 0, w, h);

        // Soft midnight edge vignette around outer forest
        const vig = lctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.24, w * 0.5, h * 0.5, w * 0.62);
        vig.addColorStop(0, "rgba(0,0,0,0)");
        vig.addColorStop(1, `rgba(4, 10, 28, ${(0.38 * nm).toFixed(2)})`);
        lctx.fillStyle = vig;
        lctx.fillRect(0, 0, w, h);

        // Smooth tight cutouts carving clear warm pools around lamps, windows, fountain & player
        lctx.globalCompositeOperation = "destination-out";
        for (const s of sources) {
          const g = lctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
          g.addColorStop(0, `rgba(0,0,0,${Math.min(1, 0.96 * s.strength * nm).toFixed(2)})`);
          g.addColorStop(0.45, `rgba(0,0,0,${(0.62 * s.strength * nm).toFixed(2)})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          lctx.fillStyle = g;
          lctx.beginPath();
          lctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          lctx.fill();
        }
        lctx.globalCompositeOperation = "source-over";
        ctx.drawImage(this.lightCanvas, 0, 0);
      }

      // Draw crisp warm golden panes over Inventory Room windows (matching reference image!)
      if (!isInterior) {
        ctx.save();
        ctx.globalAlpha = nm;
        const winL = { x: 28 * TILE + 18, y: 16 * TILE + 48 };
        const winR = { x: 34 * TILE - 26, y: 16 * TILE + 48 };
        for (const win of [winL, winR]) {
          ctx.fillStyle = "#FFC958";
          ctx.fillRect(win.x, win.y, 8, 14);
          ctx.fillStyle = "#FFF0A8";
          ctx.fillRect(win.x + 1, win.y + 1, 6, 6);
        }
        // Bright glowing cyan-blue fountain water & reflection rim
        const fPulse = Math.floor(tick * 4) % 2;
        ctx.fillStyle = "#1FA8FF";
        ctx.fillRect(19 * TILE, 12.1 * TILE, 32, 8);
        ctx.fillStyle = "#69E4FF";
        ctx.fillRect(19 * TILE + 2 + fPulse, 12.2 * TILE, 28 - fPulse * 2, 4);
        ctx.fillStyle = "#D8FAFF";
        ctx.fillRect(20 * TILE - 2, 11.4 * TILE, 4, 12);
        ctx.restore();

        // Draw luminous midnight sky strip with FULL pixel moon, clouds, stars & shooting star
        this.drawNightSkyBand(ctx, nm, tick);
      }
    }

    // ---------------------------------------------------------
    // 3. TIGHT ADDITIVE WARM AMBER & FOUNTAIN CYAN GLOWS
    // ---------------------------------------------------------
    const glowAmt = Math.max(dm * 0.45, nm * 1.0, rm * 0.78);
    if (glowAmt > 0.02) {
      const sources = this.getLightSources(world, tick, isInterior, player);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const s of sources) {
        if (!s.glow) continue;
        const r = s.r * 0.92;
        const g = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, r);
        g.addColorStop(0, `rgba(${s.rgb}, ${(s.glow * glowAmt).toFixed(3)})`);
        g.addColorStop(0.5, `rgba(${s.rgb}, ${(s.glow * 0.34 * glowAmt).toFixed(3)})`);
        g.addColorStop(1, `rgba(${s.rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();

        if (s.bulb && s.coreRgb) {
          const cg = ctx.createRadialGradient(s.x, s.y, 0.5, s.x, s.y, s.bulb);
          cg.addColorStop(0, `rgba(${s.coreRgb}, ${(0.55 * glowAmt).toFixed(2)})`);
          cg.addColorStop(1, `rgba(${s.coreRgb}, 0)`);
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.bulb, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 4. Rising Forge chimney sparks & subtle fireflies
    if (!isInterior && (dm > 0.1 || nm > 0.1)) {
      const chX = 28 * TILE + 19;
      const chY = 5 * TILE - 2;
      for (const sp of this.chimneySparks) {
        const prog = (tick * 0.7 + sp.phase) % 1;
        const sy = Math.round(chY - prog * 24);
        const sx = Math.round(chX + sp.ox + Math.sin(tick * 2.8 + sp.phase) * 2);
        ctx.fillStyle = `rgba(255, 204, 114, ${((1 - prog) * 0.75 * Math.max(dm, nm)).toFixed(2)})`;
        ctx.fillRect(sx, sy, 2, 2);
      }
    }

    if (!isInterior && nm > 0.05) {
      for (const f of this.fireflies) {
        const glow = 0.28 + Math.sin(tick * 3.1 + f.phase) * 0.62;
        if (glow <= 0.22) continue;
        const fx = Math.round(f.x + Math.sin(tick * f.speed + f.phase) * 14);
        const fy = Math.round(f.y + Math.cos(tick * (f.speed * 0.8) + f.phase) * 8);
        ctx.fillStyle = `rgba(255, 248, 180, ${(Math.min(1, glow) * 0.9 * nm).toFixed(2)})`;
        ctx.fillRect(fx, fy, 1, 1);
      }
    }

    // 5. Heavy slanted thunderstorm rain, splashes & lightning bolt
    const effWx = this.effectiveWeather;
    if (!isInterior && effWx === "RAIN") {
      ctx.fillStyle = "rgba(185, 228, 248, 0.68)";
      for (const d of this.drops) {
        ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, d.len);
        ctx.fillRect(Math.round(d.x + 1), Math.round(d.y - 2), 1, 2);
      }

      for (const sp of this.splashes) {
        const u = (tick * 2.4 + sp.phase) % 1;
        if (u > 0.45) continue;
        const r = Math.round(2 + u * 8);
        ctx.fillStyle = `rgba(210, 240, 255, ${((0.45 - u) * 1.1).toFixed(2)})`;
        ctx.fillRect(sp.x - r, sp.y, 2, 1);
        ctx.fillRect(sp.x + r - 2, sp.y, 2, 1);
      }

      if (this.boltTimer > 0) {
        let bx = Math.round(this.boltX);
        ctx.fillStyle = "#E8F8FF";
        for (let by = 4; by < 108; by += 8) {
          const step = ((by * 7 + Math.round(this.boltX)) % 14) - 7;
          ctx.fillRect(bx, by, 2, 9);
          ctx.fillStyle = "#9BE6FF";
          ctx.fillRect(bx - 1, by, 1, 8);
          ctx.fillStyle = "#E8F8FF";
          bx += step;
        }
      }

      if (this.lightningFlash > 0.02) {
        ctx.fillStyle = `rgba(220, 238, 255, ${(this.lightningFlash * 0.42).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
    } else if (!isInterior && effWx === "SNOW") {
      // Subtle crisp winter frost tint + drifting pixel snowfall
      ctx.fillStyle = `rgba(210, 234, 255, ${(0.12 * this.snowMix).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      for (const f of this.flakes) {
        const alpha = (0.68 + Math.sin(tick * 2 + f.phase) * 0.24) * Math.max(0.2, this.snowMix);
        ctx.fillStyle = `rgba(248, 252, 255, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      }
    } else if (!isInterior && (effWx === "LEAVES" || dm > 0.05)) {
      const leafAlpha = effWx === "LEAVES" ? 0.92 : dm * 0.82;
      for (const l of this.leaves) {
        const ox = Math.sin(tick * 2.1 + l.phase) * 5;
        ctx.save();
        ctx.globalAlpha = leafAlpha;
        ctx.fillStyle = l.color;
        ctx.fillRect(Math.round(l.x + ox), Math.round(l.y), 2, 2);
        ctx.restore();
      }
    }

    // 6. Subtle soft edge vignette framing the village center cleanly
    if (!isInterior) {
      const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.72);
      vig.addColorStop(0, "rgba(10, 16, 28, 0)");
      vig.addColorStop(1, "rgba(10, 16, 28, 0.26)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  }
}

export function drawMinimap(canvas, player, world, visited) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const sx = w / MAP_COLS;
  const sy = h / MAP_ROWS;

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#315C43";
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      const t = world.tiles[y][x];
      if (t === 0) ctx.fillStyle = "#64A85C";
      else if (t === 1) ctx.fillStyle = "#D8BA8A";
      else if (t === 2) ctx.fillStyle = "#4F98BC";
      else ctx.fillStyle = "#C9BE9F";
      ctx.fillRect(Math.floor(x * sx), Math.floor(y * sy), Math.ceil(sx), Math.ceil(sy));
    }
  }

  for (const loc of LOCATIONS) {
    ctx.fillStyle = visited.has(loc.id) ? "#84C874" : "#F5D16B";
    ctx.fillRect(Math.round(loc.x * sx), Math.round(loc.y * sy), Math.round(loc.w * sx), Math.round(loc.h * sy));
    ctx.strokeStyle = "#101928";
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(loc.x * sx), Math.round(loc.y * sy), Math.round(loc.w * sx), Math.round(loc.h * sy));
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(Math.round((player.x / TILE) * sx) - 1, Math.round((player.y / TILE) * sy) - 1, 3, 3);
  ctx.fillStyle = "#E58B50";
  ctx.fillRect(Math.round((player.x / TILE) * sx), Math.round((player.y / TILE) * sy), 2, 2);
}
