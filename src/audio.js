// Optional retro Web Audio synthesizer + looping background track
// 3-state mode: OFF / SFX ONLY / SFX + BGM

const BGM_URL = "./assets/bgm-custom.m4a";
const BGM_VOLUME = 0.015; // Whisper-soft background level so SFX & ambience stay crisp

class RetroAudio {
  constructor() {
    this.ctx = null;
    this.mode = 2; // 0 = OFF, 1 = SFX only, 2 = SFX + BGM (loops background track at low volume)
    this.bgmVol = BGM_VOLUME;
    this.sfxVol = 1;
    this.ambienceVol = 1;
    this.bgmTimer = null;
    this.bgmAudio = null;
    this.insideMode = false;
    this.rainNode = null;
    this.rainGain = null;
    this.stepIdx = 0;
    this.lastStepAt = 0;
    this.melody = [
      261.63, 329.63, 392.0, 523.25,
      392.0, 329.63, 293.66, 392.0,
      246.94, 293.66, 392.0, 493.88,
      392.0, 293.66, 329.63, 261.63,
    ];
    this.bass = [130.81, 130.81, 146.83, 146.83, 123.47, 123.47, 110.0, 130.81];

    // Pause BGM politely when the tab is hidden; resume when visible
    document.addEventListener("visibilitychange", () => {
      if (!this.bgmAudio) return;
      if (document.hidden) {
        this.bgmAudio.pause();
      } else if (this.musicEnabled) {
        this.bgmAudio.play().catch(() => {});
      }
    });
  }

  ensureBgmAudio() {
    if (!this.bgmAudio) {
      const el = new Audio(BGM_URL);
      el.loop = true;
      el.preload = "auto";
      el.volume = BGM_VOLUME;
      this.bgmAudio = el;
    }
    return this.bgmAudio;
  }

  setBgmVolume(v) {
    this.bgmVol = Math.max(0, Math.min(1, v));
    if (this.bgmAudio) this.bgmAudio.volume = this.bgmVol;
    if (this.bgmVol > 0 && this.mode === 0) this.mode = 2;
    if (this.bgmVol > 0 && this.musicEnabled) this.unlockBgm();
  }

  setSfxVolume(v) {
    this.sfxVol = Math.max(0, Math.min(1, v));
  }

  setAmbienceVolume(v) {
    this.ambienceVol = Math.max(0, Math.min(1, v));
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setTargetAtTime(0.11 * this.ambienceVol, this.ctx.currentTime, 0.08);
    }
  }

  unlockBgm() {
    if (!this.musicEnabled || this.bgmVol <= 0) return;
    const el = this.ensureBgmAudio();
    if (el.paused && !document.hidden) {
      el.volume = this.bgmVol;
      el.play().catch(() => {});
    }
  }

  get enabled() {
    return this.mode > 0;
  }

  get musicEnabled() {
    return this.mode === 2;
  }

  get label() {
    if (this.mode === 0) return "AUDIO: OFF";
    if (this.mode === 1) return "SFX ONLY";
    return "SFX + BGM";
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  cycle() {
    this.mode = (this.mode + 1) % 3;
    if (this.mode === 1) {
      this.ensureContext();
      this.stopBgm();
      this.playConfirm();
    } else if (this.mode === 2) {
      this.ensureContext();
      this.playConfirm();
      this.startBgm();
    } else {
      this.stopBgm();
    }
    return this.mode;
  }

  toggle() {
    return this.cycle() > 0;
  }

  tone(freq, dur = 0.08, type = "square", gainVal = 0.05, delay = 0) {
    if (!this.enabled || this.sfxVol <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    const scaledGain = Math.max(0.0001, gainVal * this.sfxVol);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(scaledGain, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  setRoomMuffle(inside) {
    this.insideMode = Boolean(inside);
    if (this.bgmAudio) {
      const target = this.insideMode ? this.bgmVol * 0.52 : this.bgmVol;
      this.bgmAudio.volume = Math.max(0, Math.min(1, target));
    }
    if (this.rainGain && this.ctx) {
      const base = this.insideMode ? 0.032 : 0.11;
      this.rainGain.gain.setTargetAtTime(base * this.ambienceVol, this.ctx.currentTime, 0.12);
    }
  }

  playStep(surface = "grass") {
    const now = performance.now();
    if (!this.enabled || now - this.lastStepAt < 190) return;
    this.lastStepAt = now;
    const even = this.stepIdx % 2 === 0;
    this.stepIdx++;
    if (surface === "snow") {
      this.tone(even ? 210 : 185, 0.055, "sawtooth", 0.014);
    } else if (surface === "wood") {
      this.tone(even ? 120 : 102, 0.05, "square", 0.016);
    } else if (surface === "stone") {
      this.tone(even ? 195 : 172, 0.04, "triangle", 0.022);
    } else {
      this.tone(even ? 155 : 132, 0.045, "triangle", 0.028);
    }
  }

  playShutter() {
    this.tone(920, 0.035, "square", 0.03);
    this.tone(420, 0.05, "triangle", 0.028, 0.03);
  }

  playSelect() {
    this.tone(520, 0.06, "square", 0.032);
    this.tone(680, 0.07, "square", 0.028, 0.04);
  }

  playConfirm() {
    this.tone(392, 0.07, "square", 0.032);
    this.tone(523.25, 0.09, "square", 0.032, 0.06);
    this.tone(659.25, 0.14, "triangle", 0.04, 0.12);
  }

  playClose() {
    this.tone(420, 0.06, "square", 0.028);
    this.tone(290, 0.09, "triangle", 0.028, 0.05);
  }

  playDiscover() {
    this.tone(523.25, 0.08, "square", 0.04);
    this.tone(659.25, 0.08, "square", 0.04, 0.08);
    this.tone(783.99, 0.1, "square", 0.04, 0.16);
    this.tone(1046.5, 0.24, "triangle", 0.05, 0.24);
  }

  playPrompt() {
    this.tone(660, 0.045, "triangle", 0.022);
  }

  playCoin() {
    this.tone(987.77, 0.06, "square", 0.035);
    this.tone(1318.51, 0.22, "triangle", 0.04, 0.06);
  }

  playWarp() {
    this.tone(330, 0.06, "square", 0.028);
    this.tone(493.88, 0.06, "square", 0.028, 0.05);
    this.tone(740, 0.08, "triangle", 0.032, 0.1);
  }

  playQuestComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.tone(f, idx === notes.length - 1 ? 0.34 : 0.09, "square", 0.04, idx * 0.08);
    });
  }

  playJump() {
    this.tone(330, 0.05, "square", 0.03);
    this.tone(523, 0.09, "triangle", 0.032, 0.04);
  }

  playLaser() {
    this.tone(880, 0.04, "square", 0.028);
    this.tone(420, 0.06, "sawtooth", 0.02, 0.03);
  }

  playBonk() {
    this.tone(180, 0.08, "sawtooth", 0.032);
    this.tone(120, 0.12, "triangle", 0.03, 0.05);
  }

  startRain() {
    const ctx = this.ensureContext();
    if (!ctx || this.rainNode) return;
    // Create a 2-second seamless rain noise buffer (bandpass/lowpass filtered for cozy rain patter)
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.4 + white * 0.22;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 420;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 3200;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 0.6);

    src.connect(hp);
    hp.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    this.rainNode = src;
    this.rainGain = gain;
  }

  stopRain() {
    if (!this.rainNode || !this.rainGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      this.rainGain.gain.cancelScheduledValues(now);
      this.rainGain.gain.setValueAtTime(this.rainGain.gain.value, now);
      this.rainGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      const oldNode = this.rainNode;
      setTimeout(() => {
        try { oldNode.stop(); } catch {}
      }, 420);
    } catch {
      // Ignore
    }
    this.rainNode = null;
    this.rainGain = null;
  }

  playThunder(force = false) {
    if (!force && !this.enabled && !this.rainNode) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 1.6;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Double-rumble envelope for realistic distant rolling thunder
      const t = i / bufferSize;
      const env = Math.exp(-t * 2.6) * (0.75 + 0.35 * Math.sin(t * 26));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(55, now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);
  }

  startBgm() {
    this.stopBgm();
    if (!this.musicEnabled) return;
    const el = this.ensureBgmAudio();
    el.volume = BGM_VOLUME;
    el.play().catch(() => {});
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
  }
}

export const audio = new RetroAudio();
