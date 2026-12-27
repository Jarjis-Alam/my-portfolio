// D3 Motion Pro integration layer for THE PIXELVERSE
// Uses zero-dependency spring physics & easing directly from ../d3motion-pro/scripts/d3motion-core.js

import {
  createSpring,
  soft,
  spring,
  mix,
  clamp,
  rollDigits,
  io,
  expo,
  kf,
  seg,
  SPRING_PRESETS,
} from "../d3motion-pro/scripts/d3motion-core.js";

export {
  createSpring,
  soft,
  spring,
  mix,
  clamp,
  rollDigits,
  io,
  expo,
  kf,
  seg,
  SPRING_PRESETS,
};

const reducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function prefersReducedMotion() {
  return reducedMotion;
}

// Active DOM spring runners (shared single rAF loop so animations stay buttery 60/120 FPS)
const activeBindings = new Set();
let rafId = null;
let lastTime = 0;

function ensureLoop() {
  if (rafId !== null || activeBindings.size === 0) return;
  lastTime = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    for (const b of activeBindings) {
      if (reducedMotion) {
        b.snap();
        activeBindings.delete(b);
      } else {
        const done = b.step(dt);
        if (done) activeBindings.delete(b);
      }
    }

    if (activeBindings.size > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };
  rafId = requestAnimationFrame(tick);
}

export function registerSpringTask(task) {
  activeBindings.add(task);
  ensureLoop();
  return () => activeBindings.delete(task);
}

// Magnetic button micro-interaction (D3 Motion Recipe #1: follow + settle springs)
export function attachMagnetic(el, strength = 0.24) {
  if (!el || reducedMotion) return () => {};
  const sx = createSpring(0, "follow");
  const sy = createSpring(0, "follow");
  const sScale = createSpring(1, "pop");

  const apply = () => {
    el.style.transform = `translate3d(${sx.value.toFixed(2)}px, ${sy.value.toFixed(2)}px, 0) scale(${sScale.value.toFixed(3)})`;
  };

  const task = {
    step(dt) {
      sx.step(dt);
      sy.step(dt);
      sScale.step(dt);
      apply();
      return sx.isSettled(0.05) && sy.isSettled(0.05) && sScale.isSettled(0.002);
    },
    snap() {
      sx.snap(0);
      sy.snap(0);
      sScale.snap(1);
      el.style.transform = "";
    },
  };

  const onMove = (e) => {
    if (e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    sx.setTarget(clamp(dx * strength, -12, 12), "follow");
    sy.setTarget(clamp(dy * strength, -8, 8), "follow");
    sScale.setTarget(1.03, "pop");
    registerSpringTask(task);
  };

  const onLeave = () => {
    sx.setTarget(0, "settle");
    sy.setTarget(0, "settle");
    sScale.setTarget(1, "settle");
    registerSpringTask(task);
  };

  const onDown = () => {
    sScale.setTarget(0.95, "pop");
    registerSpringTask(task);
  };

  const onUp = () => {
    sScale.setTarget(1.03, "pop");
    registerSpringTask(task);
  };

  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointerup", onUp);

  return () => {
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerleave", onLeave);
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointerup", onUp);
  };
}

// Smooth spring-driven modal open/close controller (D3 Motion soft + settle)
export function createModalSpring(modalEl, backdropEl) {
  const s = createSpring(0, "soft");
  let onClosedCallback = null;

  const apply = (v) => {
    const p = clamp(v, 0, 1.08);
    const op = clamp(soft(clamp(v)), 0, 1);
    backdropEl.style.opacity = op.toFixed(3);
    modalEl.style.opacity = op.toFixed(3);
    const isMobile = typeof window !== "undefined" && window.innerWidth <= 640;
    if (isMobile) {
      // Bottom-sheet animation on narrow phones — never translate(-50%, -50%) offscreen
      const ty = mix(36, 0, p);
      modalEl.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0)`;
    } else {
      const ty = mix(28, 0, p);
      const sc = mix(0.92, 1, p);
      modalEl.style.transform = `translate(-50%, calc(-50% + ${ty.toFixed(2)}px)) scale(${sc.toFixed(4)})`;
    }
  };

  const task = {
    step(dt) {
      const v = s.step(dt);
      apply(v);
      const settled = s.isSettled(0.002);
      if (settled && s.value < 0.02 && onClosedCallback) {
        const cb = onClosedCallback;
        onClosedCallback = null;
        cb();
      }
      return settled;
    },
    snap() {
      apply(s.value < 0.5 ? 0 : 1);
      if (s.value < 0.5 && onClosedCallback) {
        const cb = onClosedCallback;
        onClosedCallback = null;
        cb();
      }
    },
  };

  return {
    open() {
      onClosedCallback = null;
      s.snap(0);
      apply(0);
      s.setTarget(1, "settle");
      if (reducedMotion) {
        s.snap(1);
        apply(1);
        return;
      }
      registerSpringTask(task);
    },
    close(cb) {
      onClosedCallback = cb || null;
      s.setTarget(0, "fade");
      if (reducedMotion) {
        s.snap(0);
        apply(0);
        if (onClosedCallback) {
          const fn = onClosedCallback;
          onClosedCallback = null;
          fn();
        }
        return;
      }
      registerSpringTask(task);
    },
  };
}

// Staggered spring entrance for cards/slots inside RPG modals
export function staggerSpringReveal(container, selector, staggerSec = 0.045, durSec = 0.55) {
  if (!container) return;
  const items = Array.from(container.querySelectorAll(selector));
  if (!items.length || reducedMotion) return;

  const start = performance.now();
  const totalDur = durSec + Math.max(0, items.length - 1) * staggerSec;

  items.forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = "translate3d(0, 14px, 0) scale(0.97)";
  });

  const task = {
    step() {
      const elapsed = (performance.now() - start) / 1000;
      items.forEach((el, i) => {
        const local = clamp((elapsed - i * staggerSec) / durSec);
        const op = soft(local);
        const sp = spring(local);
        const y = mix(14, 0, sp);
        const sc = mix(0.97, 1, sp);
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      });
      if (elapsed >= totalDur) {
        items.forEach((el) => {
          el.style.opacity = "";
          el.style.transform = "";
        });
        return true;
      }
      return false;
    },
    snap() {
      items.forEach((el) => {
        el.style.opacity = "";
        el.style.transform = "";
      });
    },
  };
  registerSpringTask(task);
}

// Pop spring animation for toast notifications & interactive pills
export function springToastIn(el) {
  if (!el || reducedMotion) {
    el?.classList.add("is-visible");
    return;
  }
  const s = createSpring(0, "pop");
  s.setTarget(1, "pop");
  el.style.opacity = "0";
  el.style.transform = "translate3d(-32px, 0, 0) scale(0.92)";

  const task = {
    step(dt) {
      const v = s.step(dt);
      const op = clamp(soft(clamp(v)));
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(${mix(-32, 0, v).toFixed(2)}px, 0, 0) scale(${mix(0.92, 1, v).toFixed(4)})`;
      return s.isSettled(0.002);
    },
    snap() {
      el.style.opacity = "1";
      el.style.transform = "translate3d(0, 0, 0) scale(1)";
    },
  };
  registerSpringTask(task);
}

export function springToastOut(el, onDone) {
  if (!el || reducedMotion) {
    onDone?.();
    return;
  }
  const s = createSpring(1, "fade");
  s.setTarget(0, "fade");
  const task = {
    step(dt) {
      const v = s.step(dt);
      el.style.opacity = clamp(v).toFixed(3);
      el.style.transform = `translate3d(${mix(-20, 0, v).toFixed(2)}px, 0, 0) scale(${mix(0.95, 1, v).toFixed(4)})`;
      if (s.isSettled(0.01)) {
        onDone?.();
        return true;
      }
      return false;
    },
    snap() {
      onDone?.();
    },
  };
  registerSpringTask(task);
}

// Smooth spring-driven prompt bounce
export function createPromptSpring(el) {
  const s = createSpring(0, "pop");
  let visible = false;
  const apply = (v) => {
    const op = clamp(soft(clamp(v)));
    el.style.opacity = op.toFixed(3);
    const y = mix(16, 0, v);
    const sc = mix(0.88, 1, v);
    el.style.transform = `translate(-50%, ${y.toFixed(2)}px) scale(${sc.toFixed(4)})`;
  };
  const task = {
    step(dt) {
      const v = s.step(dt);
      apply(v);
      return s.isSettled(0.002);
    },
    snap() {
      apply(visible ? 1 : 0);
    },
  };
  return {
    setVisible(next) {
      if (next === visible) return;
      visible = next;
      el.classList.toggle("is-visible", next);
      s.setTarget(next ? 1 : 0, next ? "pop" : "fade");
      if (reducedMotion) {
        s.snap(next ? 1 : 0);
        apply(next ? 1 : 0);
        return;
      }
      registerSpringTask(task);
    },
  };
}

// Odometer counter animation for Quest progress (D3 Motion rollDigits)
export function animateQuestCounter(el, prevVal, nextVal) {
  if (!el) return;
  if (reducedMotion || prevVal === nextVal) {
    el.textContent = `${nextVal} / 5`;
    return;
  }
  const start = performance.now();
  const dur = 0.55;
  const task = {
    step() {
      const l = (performance.now() - start) / 1000;
      el.innerHTML = `${rollDigits(String(prevVal), String(nextVal), l, dur, 0.04)} / 5`;
      if (l >= dur + 0.08) {
        el.textContent = `${nextVal} / 5`;
        return true;
      }
      return false;
    },
    snap() {
      el.textContent = `${nextVal} / 5`;
    },
  };
  registerSpringTask(task);
}

// Cinematic pixel-particle fade-in transition between the boot intro video and live Village Square
export function playParticleTransition(canvasEl, screenEl, cardEl, onRevealed) {
  if (!screenEl) {
    onRevealed?.();
    return;
  }
  if (reducedMotion || !canvasEl) {
    screenEl.classList.add("is-hidden");
    onRevealed?.();
    return;
  }

  const ctx = canvasEl.getContext("2d");
  const w = Math.max(320, Math.floor(window.innerWidth));
  const h = Math.max(240, Math.floor(window.innerHeight));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvasEl.width = Math.floor(w * dpr);
  canvasEl.height = Math.floor(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  canvasEl.classList.add("is-active");

  const palette = ["#F5D16B", "#69B7D8", "#F5EACD", "#E58B50", "#8C72BC", "#64A85C"];
  const cx = w / 2;
  const cy = h / 2;
  const maxDist = Math.hypot(cx, cy);

  // 180 crisp square pixel motes expanding radially across the viewport
  const particles = Array.from({ length: 180 }, (_, i) => {
    const ang = (i / 180) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const spd = 0.45 + Math.random() * 0.95;
    const size = Math.random() > 0.62 ? 6 : 4;
    return {
      x: cx + (Math.random() - 0.5) * 44,
      y: cy + (Math.random() - 0.5) * 32,
      vx: Math.cos(ang) * maxDist * spd * 0.95,
      vy: Math.sin(ang) * maxDist * spd * 0.95 - 18,
      size,
      color: palette[i % palette.length],
      delay: Math.random() * 0.14,
      life: 0.72 + Math.random() * 0.36,
    };
  });

  const start = performance.now();
  const totalDur = 1.1;
  let revealed = false;

  const task = {
    step() {
      const t = (performance.now() - start) / 1000;
      const fadeP = soft(clamp(t / 0.78));

      // Gently zoom & dissolve the intro screen out to reveal the live village underneath
      screenEl.style.opacity = clamp(1 - fadeP).toFixed(3);
      screenEl.style.transform = `scale(${mix(1, 1.055, fadeP).toFixed(4)})`;
      if (cardEl && !cardEl.hidden) {
        cardEl.style.transform = `translate3d(0, ${mix(0, -28, fadeP).toFixed(1)}px, 0) scale(${mix(1, 0.94, fadeP).toFixed(4)})`;
      }

      if (!revealed && fadeP > 0.52) {
        revealed = true;
        onRevealed?.();
      }

      // Draw expanding pixel-art shimmer wave & drifting particles
      ctx.clearRect(0, 0, w, h);

      // Subtle warm-gold flash ring at the start of the burst
      const ringP = clamp(t / 0.58);
      if (ringP < 1) {
        const ringR = mix(18, maxDist * 0.95, soft(ringP));
        const ringA = (1 - ringP) * 0.42;
        ctx.strokeStyle = `rgba(245, 209, 107, ${ringA.toFixed(3)})`;
        ctx.lineWidth = Math.max(2, Math.round((1 - ringP) * 14));
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (const p of particles) {
        const local = t - p.delay;
        if (local <= 0 || local >= p.life) continue;
        const u = local / p.life;
        const ease = soft(u);
        const px = Math.round(p.x + p.vx * ease);
        const py = Math.round(p.y + p.vy * ease + u * u * 26);
        const alpha = (1 - u) * (u < 0.15 ? u / 0.15 : 1);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = p.color;
        ctx.fillRect(px, py, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      if (t >= totalDur) {
        ctx.clearRect(0, 0, w, h);
        canvasEl.classList.remove("is-active");
        screenEl.classList.add("is-hidden");
        screenEl.style.opacity = "";
        screenEl.style.transform = "";
        if (cardEl) cardEl.style.transform = "";
        if (!revealed) onRevealed?.();
        return true;
      }
      return false;
    },
    snap() {
      ctx.clearRect(0, 0, w, h);
      canvasEl.classList.remove("is-active");
      screenEl.classList.add("is-hidden");
      screenEl.style.opacity = "";
      screenEl.style.transform = "";
      if (cardEl) cardEl.style.transform = "";
      if (!revealed) onRevealed?.();
    },
  };

  registerSpringTask(task);
}

// Iconic 16-bit SNES Zelda/Pokemon circular iris wipe transition using d3motion `io` quintic easing
export function playIrisTransition(canvasEl, midCallback) {
  if (reducedMotion || !canvasEl) {
    midCallback?.();
    return;
  }
  const ctx = canvasEl.getContext("2d");
  const w = Math.max(320, Math.floor(window.innerWidth));
  const h = Math.max(240, Math.floor(window.innerHeight));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvasEl.width = Math.floor(w * dpr);
  canvasEl.height = Math.floor(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  canvasEl.classList.add("is-active");

  const cx = w / 2;
  const cy = h / 2;
  const maxR = Math.hypot(cx, cy) + 20;
  const start = performance.now();
  const halfDur = 0.28;
  let swapped = false;

  const task = {
    step() {
      const t = (performance.now() - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      let r = 0;
      if (t < halfDur) {
        const p = io(clamp(t / halfDur));
        r = mix(maxR, 0, p);
      } else {
        if (!swapped) {
          swapped = true;
          midCallback?.();
        }
        const p = io(clamp((t - halfDur) / halfDur));
        r = mix(0, maxR, p);
      }

      ctx.fillStyle = "#101928";
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      if (r > 1) ctx.arc(cx, cy, r, 0, Math.PI * 2, true);
      ctx.fill("evenodd");

      if (t >= halfDur * 2) {
        ctx.clearRect(0, 0, w, h);
        canvasEl.classList.remove("is-active");
        if (!swapped) midCallback?.();
        return true;
      }
      return false;
    },
    snap() {
      ctx.clearRect(0, 0, w, h);
      canvasEl.classList.remove("is-active");
      if (!swapped) midCallback?.();
    },
  };
  registerSpringTask(task);
}

// Rolling odometer animation for Coin count & Arcade Score (`rollDigits`)
export function animateOdometerCoins(el, prevCount, nextCount, total, prevScore, nextScore) {
  if (!el) return;
  const pScoreStr = String(prevScore).padStart(4, "0");
  const nScoreStr = String(nextScore).padStart(4, "0");
  if (reducedMotion || (prevCount === nextCount && prevScore === nextScore)) {
    el.textContent = `★ ${nextCount} / ${total} · PTS ${nScoreStr}`;
    return;
  }
  const start = performance.now();
  const dur = 0.5;
  const task = {
    step() {
      const l = (performance.now() - start) / 1000;
      const cHtml = prevCount === nextCount ? String(nextCount) : rollDigits(String(prevCount), String(nextCount), l, dur, 0.04);
      const sHtml = prevScore === nextScore ? nScoreStr : rollDigits(pScoreStr, nScoreStr, l, dur, 0.03);
      el.innerHTML = `★ ${cHtml} / ${total} · PTS ${sHtml}`;
      if (l >= dur + 0.14) {
        el.textContent = `★ ${nextCount} / ${total} · PTS ${nScoreStr}`;
        return true;
      }
      return false;
    },
    snap() {
      el.textContent = `★ ${nextCount} / ${total} · PTS ${nScoreStr}`;
    },
  };
  registerSpringTask(task);
}

// Spring overshoot entrance for floating RPG location banner ribbon
export function springBannerPulse(el) {
  if (!el || reducedMotion) return;
  const s = createSpring(0, "pop");
  s.setTarget(1, "pop");
  el.style.transform = "translate(-50%, -18px) scale(0.9)";
  const task = {
    step(dt) {
      const v = s.step(dt);
      const y = mix(-18, 0, v);
      const sc = mix(0.9, 1, v);
      el.style.transform = `translate(-50%, ${y.toFixed(2)}px) scale(${sc.toFixed(4)})`;
      return s.isSettled(0.002);
    },
    snap() {
      el.style.transform = "";
    },
  };
  registerSpringTask(task);
}

// Spring transition for the Start Screen card entering the game world
export function animateStartExit(screenEl, cardEl, onDone) {
  if (!screenEl || reducedMotion) {
    screenEl?.classList.add("is-hidden");
    onDone?.();
    return;
  }
  const s = createSpring(0, "soft");
  s.setTarget(1, "settle");
  const task = {
    step(dt) {
      const v = s.step(dt);
      const p = clamp(v);
      screenEl.style.opacity = clamp(1 - soft(p)).toFixed(3);
      if (cardEl) {
        cardEl.style.transform = `translate3d(0, ${mix(0, -34, v).toFixed(2)}px, 0) scale(${mix(1, 0.92, v).toFixed(4)})`;
      }
      if (p >= 0.96 || s.isSettled(0.005)) {
        screenEl.classList.add("is-hidden");
        screenEl.style.opacity = "";
        if (cardEl) cardEl.style.transform = "";
        onDone?.();
        return true;
      }
      return false;
    },
    snap() {
      screenEl.classList.add("is-hidden");
      screenEl.style.opacity = "";
      if (cardEl) cardEl.style.transform = "";
      onDone?.();
    },
  };
  registerSpringTask(task);
}
