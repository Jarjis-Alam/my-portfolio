// Main game loop, input controller, camera, and start-screen live world

import { CERTIFICATES, LOCATIONS, PROJECTS, SKILL_CATEGORIES } from "./data.js?v=2";
import { audio } from "./audio.js?v=12";
import { GameWorld, MAP_COLS, MAP_ROWS, TILE, WORLD_H, WORLD_W } from "./world.js?v=9";
import { GameUI } from "./ui.js?v=21";
import { actLabel, drawPlayer } from "./sprites.js?v=7";
import { createSpring } from "./motion.js?v=3";
import { InteriorRoom, hasInterior } from "./interiors.js?v=10";
import { Atmosphere, drawMinimap } from "./extras.js?v=10";
import {
  ClassicGameplay,
  INITIAL_COINS,
  PLAZA_CHEST,
  loadSave,
  writeSave,
} from "./gameplay.js";
import { findPath } from "./pathfinding.js";
import { RetroArcade } from "./arcade.js";
import { OverworldNPCs } from "./npcs.js?v=2";
import { IntroCutscene } from "./cutscene.js?v=5";
import { LivingWorld, downloadExplorerCard, LORE_SCROLLS } from "./living-world.js?v=3";
import {
  renderBriefingHTML,
  renderWorldMapHTML,
  renderTrophiesHTML,
  mountPixelSnake,
  getSnakeBest,
} from "./features.js?v=2";
import {
  mountTerminal,
  mountSkillGraph,
  renderCourseworkHTML,
  printDevConsoleBanner,
} from "./cs-features.js?v=2";
import {
  renderControlsSheetHTML,
  renderChangelogHTML,
  mountQueryLab,
} from "./cs-lab.js?v=2";

const SESSION_STARTED = "pixelverse_started_v1";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const introCanvas = document.getElementById("introSpriteCanvas");
const introCtx = introCanvas ? introCanvas.getContext("2d") : null;

const world = new GameWorld();
const atmosphere = new Atmosphere();
const gameplay = new ClassicGameplay();
const arcade = new RetroArcade();
const npcs = new OverworldNPCs();
let nearbyNpc = null;
const minimapCanvas = document.getElementById("minimapCanvas");
const timeBtn = document.getElementById("timeBtn");
const crtBtn = document.getElementById("crtBtn");
const crtOverlay = document.getElementById("crtOverlay");
if (crtBtn && crtOverlay) {
  crtBtn.addEventListener("click", () => {
    const on = crtOverlay.classList.toggle("is-on");
    crtBtn.setAttribute("aria-pressed", String(on));
    crtBtn.style.color = on ? "var(--yellow)" : "";
    audio.playSelect();
  });
}

const weatherBtn = document.getElementById("weatherBtn");
let tourTimer = null;
let nearFountain = false;
let nearPond = false;
let nearChest = false;
let coinTossed = false;
let fpClock = 0;
let edgeWarnCooldown = 0;
let atForestEdge = false;
let atNorthDanger = false;
const livingWorld = new LivingWorld();

// Restore saved RPG progress from localStorage if available
const initialSave = loadSave();
if (initialSave) {
  gameplay.restore(initialSave);
  if (typeof initialSave.timeIdx === "number") atmosphere.timeIdx = initialSave.timeIdx;
  if (typeof initialSave.weatherIdx === "number") atmosphere.weatherIdx = initialSave.weatherIdx;
}

function persistState() {
  writeSave(gameplay.serialize(visited, atmosphere));
}

// Quest objectives always start incomplete (0 / 5) on each fresh load
// and unlock strictly when their corresponding location is discovered.
const visited = new Set(Array.isArray(initialSave?.visited) ? initialSave.visited : []);
let questCompleteShown = visited.size === LOCATIONS.length;
let lastPromptId = null;
let dustClock = 0;

let started = false;
try {
  started = sessionStorage.getItem(SESSION_STARTED) === "1";
} catch {
  started = false;
}

const player = {
  x: 20 * TILE,
  y: 14.8 * TILE,
  dir: "down",
  frame: 0,
  walkClock: 0,
  speed: 82, // logical pixels per second
};

const keys = new Set();
let moveTarget = null; // { path: [{x,y}, ...], openLoc, action, stuckTime, lastX, lastY }
let hoveredLocId = null;
let nearbyLoc = null;

function setWalkDestination(tx, ty, { openLoc = null, action = null } = {}) {
  const map = activeInterior || world;
  const path = findPath(map, player.x, player.y, tx, ty, TILE);
  if (path.length === 0) {
    moveTarget = { path: [{ x: tx, y: ty }], openLoc, action, stuckTime: 0, lastX: player.x, lastY: player.y };
  } else {
    moveTarget = { path, openLoc, action, stuckTime: 0, lastX: player.x, lastY: player.y };
  }
}

// Active interior state (null when in the approved overworld)
let activeInterior = null;
let savedOverworldPos = null;
let nearbyInterior = null;
let hoveredInteriorId = null;

function enterInteriorRoom(loc) {
  savedOverworldPos = { x: player.x, y: player.y, dir: player.dir };
  ui.runSceneFade(() => {
    activeInterior = new InteriorRoom(loc.id);
    player.x = activeInterior.spawnX;
    player.y = activeInterior.spawnY;
    player.dir = "up";
    player.frame = 0;
    moveTarget = null;
    keys.clear();
    hoveredLocId = null;
    nearbyLoc = null;
    nearbyInterior = null;
    hoveredInteriorId = null;
    camInitialized = false;
    audio.setRoomMuffle(true);
    ui.setInteriorMode(loc.name);
    resize();
  });
}

function exitInteriorRoom() {
  if (!activeInterior) return;
  audio.playClose();
  ui.runSceneFade(() => {
    activeInterior = null;
    if (savedOverworldPos) {
      player.x = savedOverworldPos.x;
      player.y = savedOverworldPos.y;
      player.dir = "down";
    }
    player.frame = 0;
    moveTarget = null;
    keys.clear();
    nearbyInterior = null;
    hoveredInteriorId = null;
    lastPromptId = null;
    camInitialized = false;
    audio.setRoomMuffle(false);
    ui.setInteriorMode(null);
    ui.setCustomPrompt(null, null);
    resize();
  });
}

function interactInterior(target) {
  if (!activeInterior || !target) return;
  if (target.type === "exit") {
    exitInteriorRoom();
  } else if (target.type === "station") {
    const s = target.station;
    activeInterior.inspected.add(s.id);
    if (s.action === "project") {
      const proj = activeInterior.getProjectForStation(s);
      if (proj) {
        audio.playConfirm();
        ui.openProjectModal(proj);
      }
    } else if (s.action === "location") {
      const loc = LOCATIONS.find((l) => l.id === s.locId);
      if (loc) {
        audio.playConfirm();
        ui.openStationModal(s, loc);
      }
    }
  }
}

function enterLocation(loc) {
  if (!loc) return;
  moveTarget = null;
  keys.clear();
  if (visited.size < LOCATIONS.length && !visited.has(loc.id)) {
    visited.add(loc.id);
    persistState();
    if (!activeInterior) world.spawnDiscoveryBurst(player.x, player.y - 10, loc.color);
    audio.playDiscover();
    ui.renderQuestChecklist(visited);
    ui.showAchievement(loc.achievement);
    if (visited.size === LOCATIONS.length && !questCompleteShown) {
      questCompleteShown = true;
      setTimeout(() => {
        audio.playQuestComplete();
        ui.showAchievement({
          title: "World Explorer!",
          desc: "All 5 locations in THE PIXELVERSE discovered.",
        });
        ui.openCustomModal({
          id: "finale",
          code: "QUEST COMPLETE · 5 / 5",
          title: "THANK YOU FOR EXPLORING",
          npc: "Munshi Jarjis Alam",
          greeting: "You discovered every corner of THE PIXELVERSE. Let's build something together!",
          color: "#F5D16B",
          html: `
            <div class="rpg-card" style="text-align:center;">
              <p class="rpg-label" style="font-size:9px;color:#315C43;">★ ALL 5 LOCATIONS DISCOVERED ★</p>
              <p class="rpg-text">Thanks for taking the time to explore my interactive portfolio. Feel free to grab my resume or reach out directly.</p>
              <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:14px;">
                <a class="rpg-btn is-small" href="./assets/Munshi_Jarjis_Alam_Resume.pdf" download="Munshi_Jarjis_Alam_Resume.pdf">↓ DOWNLOAD RESUME</a>
                <a class="rpg-btn is-small is-secondary" href="mailto:jarjisalam19@gmail.com">EMAIL ME</a>
                <a class="rpg-btn is-small is-secondary" href="https://github.com/Jarjis-Alam" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
                <a class="rpg-btn is-small is-secondary" href="https://linkedin.com/in/jarjisalam/" target="_blank" rel="noopener noreferrer">LINKEDIN ↗</a>
              </div>
            </div>
          `,
        });
      }, 900);
    }
  } else {
    audio.playConfirm();
  }

  // Enter dedicated playable pixel-art interior if built for this location
  if (hasInterior(loc.id)) {
    enterInteriorRoom(loc);
  } else {
    ui.openModal(loc);
  }
}

const ui = new GameUI({
  onEnterLocation: enterLocation,
  onExitInterior: exitInteriorRoom,
  onReplayIntro: () => {
    started = false;
    moveTarget = null;
    keys.clear();
    cutscene.reset();
    ui.playIntroSequence();
  },
  onResetGame: () => {
    visited.clear();
    questCompleteShown = false;
    coinTossed = false;
    gameplay.reset();
    atmosphere.timeIdx = 0;
    atmosphere.weatherIdx = 0;
    if (timeBtn) { timeBtn.textContent = atmosphere.timeMode.label; timeBtn.dataset.time = "day"; }
    if (weatherBtn) weatherBtn.textContent = atmosphere.weatherMode;
    ui.renderQuestChecklist(visited);
    ui.updateCoins(0, INITIAL_COINS.length);
    player.x = 20 * TILE;
    player.y = 14.8 * TILE;
    player.dir = "down";
    audio.playClose();
    ui.showAchievement({ title: "New Game", desc: "Exploration progress and collectibles reset." });
  },
  onCloseModal: () => {
    canvas.focus?.();
  },
  onStartGame: () => {
    started = true;
    try {
      sessionStorage.setItem(SESSION_STARTED, "1");
    } catch {
      // Ignore storage restrictions
    }
    ui.renderQuestChecklist(visited);
    ui.updateCoins(gameplay.coinsCollected.size, INITIAL_COINS.length);
    audio.unlockBgm();
    if (!activeInterior && !cutscene.hasCompleted()) {
      cutscene.start(player, reducedMotion);
    }
  },
});

const cutscene = new IntroCutscene({
  audio,
  onComplete: () => {
    audio.playDiscover();
    ui.showAchievement({
      title: "YOU ARE NOW IN CONTROL",
      desc: "Use WASD, arrow keys, or click any building to explore.",
    });
    canvas.focus?.();
  },
});

// Start looping low-volume BGM immediately when browser permits, or on first interaction
audio.unlockBgm();
const unlockAudioOnce = () => {
  audio.unlockBgm();
  window.removeEventListener("pointerdown", unlockAudioOnce);
  window.removeEventListener("keydown", unlockAudioOnce);
};
window.addEventListener("pointerdown", unlockAudioOnce, { passive: true });
window.addEventListener("keydown", unlockAudioOnce, { passive: true });

if (started) {
  ui.stopIntroVideo();
  ui.hideStartScreen();
  ui.renderQuestChecklist(visited);
  ui.updateCoins(gameplay.coinsCollected.size, INITIAL_COINS.length);
  if (!activeInterior && !cutscene.hasCompleted()) {
    cutscene.start(player, reducedMotion);
  }
} else if (reducedMotion) {
  ui.showStartCard(true);
}
if (timeBtn) {
  timeBtn.textContent = atmosphere.timeMode.label;
  timeBtn.dataset.time = atmosphere.timeMode.id;
}
if (weatherBtn) {
  weatherBtn.textContent = atmosphere.weatherMode;
}

// Crisp viewport scaling: pick an integer-friendly zoom that frames the village cleanly
const view = { w: 640, h: 448, scale: 2, camX: 0, camY: 0 };
const camSpringX = createSpring(0, "soft");
const camSpringY = createSpring(0, "soft");
const camZoomSpring = createSpring(1, "soft");
const arrowXSpring = createSpring(player.x, "trail");
const arrowYSpring = createSpring(player.y, "trail");
let camInitialized = false;

function resize() {
  const rect = canvas.parentElement.getBoundingClientRect();
  const cw = Math.max(320, Math.floor(rect.width));
  const ch = Math.max(240, Math.floor(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.floor(cw * dpr);
  canvas.height = Math.floor(ch * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;

  view.w = cw;
  view.h = ch;

  if (activeInterior) {
    view.scale = Math.max(2, Math.min(Math.min(cw / 340, ch / 250), 3.6));
  } else {
    // Cover viewport edge-to-edge so there are zero blue bars on either side
    const coverScale = Math.max(cw / WORLD_W, ch / WORLD_H);
    view.scale = Math.max(coverScale, cw >= 700 ? 1.8 : 2);
  }
}
window.addEventListener("resize", resize);
resize();

// Convert screen pointer coordinates into world pixel coordinates
function screenToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  return {
    x: sx / view.scale + view.camX,
    y: sy / view.scale + view.camY,
  };
}

if (timeBtn) {
  timeBtn.dataset.time = atmosphere.timeMode.id;
  timeBtn.addEventListener("click", () => {
    const mode = atmosphere.cycleTime();
    timeBtn.textContent = mode.label;
    timeBtn.dataset.time = mode.id;
    audio.playSelect();
  });
}

if (weatherBtn) {
  weatherBtn.addEventListener("click", () => {
    const mode = atmosphere.cycleWeather();
    weatherBtn.textContent = mode;
    if (mode === "RAIN") {
      audio.startRain();
      audio.playThunder(true);
    } else {
      audio.stopRain();
    }
    audio.playSelect();
  });
}

// Command Palette / Quick-Jump Spellbook (Ctrl+K / Cmd+K / /)
const cmdModal = document.getElementById("cmdModal");
const cmdBackdrop = document.getElementById("cmdBackdrop");
const cmdInput = document.getElementById("cmdInput");
const cmdResults = document.getElementById("cmdResults");
const cmdBtn = document.getElementById("cmdBtn");
const cmdClose = document.getElementById("cmdClose");

const cmdEntries = [
  ...LOCATIONS.map((l) => ({
    label: `${l.name} (${l.section})`,
    kind: "LOCATION",
    run: () => enterLocation(l),
  })),
  ...PROJECTS.map((p) => ({
    label: `${p.title} — ${p.type}`,
    kind: "PROJECT",
    run: () => {
      audio.playConfirm();
      ui.openProjectModal(p);
    },
  })),
  ...CERTIFICATES.map((c) => ({
    label: `${c.title} (${c.date})`,
    kind: "CERT",
    run: () => enterLocation(LOCATIONS.find((l) => l.id === "guild")),
  })),
  ...SKILL_CATEGORIES.map((s) => ({
    label: `${s.category}: ${s.items.join(", ")}`,
    kind: "SKILL",
    run: () => ui.openModal(LOCATIONS.find((l) => l.id === "inventory")),
  })),
];

function renderCmd(q = "") {
  const term = q.trim().toLowerCase();
  const hits = cmdEntries.filter((e) => !term || e.label.toLowerCase().includes(term) || e.kind.toLowerCase().includes(term));
  cmdResults.innerHTML = hits
    .slice(0, 10)
    .map((h, i) => `<li><button type="button" class="cmd-item" data-cmd-i="${i}">${h.label}<span>${h.kind}</span></button></li>`)
    .join("");
  cmdResults.querySelectorAll("[data-cmd-i]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = hits[Number(btn.dataset.cmdI)];
      closeCmd();
      item?.run();
    });
  });
}

let cmdLastFocused = null;
function openCmd() {
  if (!cmdModal) return;
  cmdLastFocused = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
  cmdModal.classList.add("is-open");
  cmdBackdrop.classList.add("is-open");
  cmdModal.setAttribute("aria-hidden", "false");
  cmdBackdrop.setAttribute("aria-hidden", "false");
  cmdInput.value = "";
  renderCmd("");
  cmdInput.focus();
  audio.playSelect();
}

function closeCmd() {
  if (!cmdModal) return;
  cmdModal.classList.remove("is-open");
  cmdBackdrop.classList.remove("is-open");
  cmdModal.setAttribute("aria-hidden", "true");
  cmdBackdrop.setAttribute("aria-hidden", "true");
  if (cmdLastFocused && cmdLastFocused.isConnected && typeof cmdLastFocused.focus === "function") {
    cmdLastFocused.focus();
  } else {
    canvas?.focus();
  }
  cmdLastFocused = null;
}

cmdModal?.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    e.preventDefault();
    closeCmd();
    return;
  }
  if (e.key !== "Tab") return;
  const focusables = [...cmdModal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])')].filter((el) => el.offsetParent !== null);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});

cmdBtn?.addEventListener("click", openCmd);
cmdClose?.addEventListener("click", closeCmd);
cmdBackdrop?.addEventListener("click", closeCmd);
cmdInput?.addEventListener("input", () => renderCmd(cmdInput.value));

// Classic Recruiter Mode toggle
const classicBtn = document.getElementById("classicBtn");
const classicView = document.getElementById("classicView");
const classicInner = document.getElementById("classicInner");
function openClassic() {
  ui.renderClassicView(classicInner);
  classicView.hidden = false;
  if (history.replaceState) history.replaceState(null, "", "#classic");
  document.getElementById("printResumeBtn")?.addEventListener("click", () => window.print());
  document.getElementById("exitClassicBtn")?.addEventListener("click", () => {
    classicView.hidden = true;
    if (history.replaceState) history.replaceState(null, "", window.location.pathname);
    audio.playClose();
  });
  audio.playSelect();
}
classicBtn?.addEventListener("click", openClassic);

// Direct URL hash deep-linking (#about, #projects, #experience, #skills, #contact, #classic, #meshpay, etc.)
function handleInitialHash() {
  const hash = (window.location.hash || "").replace(/^#/, "").toLowerCase();
  if (!hash) return;
  started = true;
  ui.stopIntroVideo();
  ui.hideStartScreen();
  ui.renderQuestChecklist(visited);
  ui.updateCoins(gameplay.coinsCollected.size, INITIAL_COINS.length, arcade.score);
  if (hash === "classic") {
    openClassic();
    return;
  }
  const proj = PROJECTS.find((p) => p.id === hash);
  if (proj) {
    ui.openProjectModal(proj);
    return;
  }
  const loc = LOCATIONS.find((l) => l.id === hash || l.section.toLowerCase() === hash);
  if (loc) {
    ui.openModal(loc);
  }
}
handleInitialHash();

// Guided Tour auto-explore
const tourBtn = document.getElementById("tourBtn");
tourBtn?.addEventListener("click", () => {
  if (tourTimer) {
    clearInterval(tourTimer);
    tourTimer = null;
    tourBtn.textContent = "TOUR";
    return;
  }
  let idx = 0;
  tourBtn.textContent = "STOP";
  const stepTour = () => {
    if (idx >= LOCATIONS.length) {
      clearInterval(tourTimer);
      tourTimer = null;
      tourBtn.textContent = "TOUR";
      return;
    }
    const loc = LOCATIONS[idx++];
    audio.playWarp();
    ui.openModal(loc);
  };
  stepTour();
  tourTimer = setInterval(stepTour, 4200);
});

// Clickable minimap warp to any building + hover tooltip
minimapCanvas?.addEventListener("mousemove", (e) => {
  if (!started) return;
  const r = minimapCanvas.getBoundingClientRect();
  const tx = ((e.clientX - r.left) / r.width) * MAP_COLS;
  const ty = ((e.clientY - r.top) / r.height) * MAP_ROWS;
  const hit = LOCATIONS.find(
    (l) => tx >= l.x - 1 && tx <= l.x + l.w + 1 && ty >= l.y - 1 && ty <= l.y + l.h + 1
  );
  minimapCanvas.style.cursor = hit ? "pointer" : "default";
  minimapCanvas.title = hit ? `Click to warp: ${hit.name}` : "World Minimap (double-click to open map)";
});
minimapCanvas?.addEventListener("click", (e) => {
  if (!started) return;
  const r = minimapCanvas.getBoundingClientRect();
  const tx = ((e.clientX - r.left) / r.width) * MAP_COLS;
  const ty = ((e.clientY - r.top) / r.height) * MAP_ROWS;
  const hit = LOCATIONS.find(
    (l) => tx >= l.x - 1 && tx <= l.x + l.w + 1 && ty >= l.y - 1 && ty <= l.y + l.h + 1
  );
  if (hit) {
    audio.playWarp();
    feedback("medium");
    world.spawnDiscoveryBurst(hit.doorX * TILE, hit.doorY * TILE, hit.color);
    enterLocation(hit);
  }
});

// Keyboard controls
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();

  if (started && ((e.metaKey || e.ctrlKey) && k === "k")) {
    e.preventDefault();
    if (cmdModal?.classList.contains("is-open")) closeCmd();
    else openCmd();
    return;
  }

  if (cmdModal?.classList.contains("is-open")) {
    if (k === "escape") closeCmd();
    return;
  }

  if (!started) {
    if (k === "enter" || k === " ") {
      e.preventDefault();
      audio.playConfirm();
      ui.stopIntroVideo();
      ui.hideStartScreen();
      started = true;
      try {
        sessionStorage.setItem(SESSION_STARTED, "1");
      } catch {
        // Ignore
      }
      ui.renderQuestChecklist(visited);
      ui.updateCoins(gameplay.coinsCollected.size, INITIAL_COINS.length);
    }
    return;
  }

  // During the player introduction cutscene, route Enter / Space / Escape cleanly
  if (cutscene.active) {
    if (k === "enter" || k === " ") {
      e.preventDefault();
      cutscene.advance();
    } else if (k === "escape") {
      e.preventDefault();
      cutscene.skip();
    } else if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) {
      e.preventDefault();
    }
    return;
  }

  // Konami code Easter Egg check
  if (started && gameplay.pushKonamiKey(k)) {
    audio.playQuestComplete();
    gameplay.spawnWarpRing(player.x, player.y - 10, "#F5D16B");
    ui.showAchievement({
      title: "Secret Code!",
      desc: "Konami mode unlocked — Golden Crown & Rainbow Trail!",
    });
    persistState();
  }

  // Player emotes (1-4)
  if (started && !ui.isModalOpen()) {
    const emotes = { "1": "♥", "2": "!", "3": "♪", "4": "★" };
    if (emotes[k]) {
      gameplay.triggerEmote(emotes[k]);
      audio.playSelect();
      return;
    }
  }

  if (k === "escape") {
    if (ui.isModalOpen()) {
      ui.closeModal();
    } else if (activeInterior) {
      exitInteriorRoom();
    }
    return;
  }

  if (ui.isModalOpen()) return;

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) {
    e.preventDefault();
    keys.add(k);
    moveTarget = null;
  } else if (k === " ") {
    e.preventDefault();
    if (arcade.jump()) audio.playJump();
  } else if (k === "f") {
    e.preventDefault();
    if (arcade.fire(player)) audio.playLaser();
  } else if (k === "e" || k === "enter") {
    if (activeInterior && nearbyInterior) {
      e.preventDefault();
      interactInterior(nearbyInterior);
    } else if (!activeInterior && gameplay.fishState !== "idle") {
      e.preventDefault();
      const caught = gameplay.reelFish();
      if (caught) {
        audio.playDiscover();
        gameplay.spawnWarpRing(player.x, player.y - 10, "#69B7D8");
        ui.showAchievement({ title: `Caught: ${caught}!`, desc: `Total unique catches: ${gameplay.catches.length}` });
        persistState();
      } else {
        audio.playClose();
      }
    } else if (!activeInterior && nearbyLoc) {
      e.preventDefault();
      enterLocation(nearbyLoc);
    } else if (!activeInterior && nearChest) {
      e.preventDefault();
      openPlazaChest();
    } else if (!activeInterior && nearPond) {
      e.preventDefault();
      gameplay.startFishing(player.x);
      audio.playCoin();
    } else if (!activeInterior && nearbyNpc) {
      e.preventDefault();
      audio.playSelect();
      if (nearbyNpc.kind === "cat" || nearbyNpc.kind === "dog" || nearbyNpc.kind === "bird") {
        gameplay.triggerEmote("♥");
      }
      ui.showAchievement({ title: nearbyNpc.name, desc: nearbyNpc.line });
    } else if (!activeInterior && nearFountain) {
      e.preventDefault();
      tossFountainCoin();
    }
  }
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.key.toLowerCase());
});

window.addEventListener("blur", () => keys.clear());

// Mouse hover & click on buildings, interior stations, or ground
canvas.addEventListener("pointermove", (e) => {
  if (!started || cutscene.active || ui.isModalOpen()) return;
  const pt = screenToWorld(e.clientX, e.clientY);
  if (activeInterior) {
    const hit = activeInterior.findAtPoint(pt.x, pt.y);
    hoveredInteriorId = hit ? (hit.type === "exit" ? "exit" : hit.station.id) : null;
    canvas.style.cursor = hit ? "pointer" : "default";
    return;
  }
  const loc = world.findLocationAtWorldPoint(pt.x, pt.y);
  hoveredLocId = loc ? loc.id : null;
  canvas.style.cursor = loc ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (e) => {
  if (!started || cutscene.active || ui.isModalOpen()) return;
  const pt = screenToWorld(e.clientX, e.clientY);
  if (activeInterior) {
    const hit = activeInterior.findAtPoint(pt.x, pt.y);
    if (hit) {
      const d = Math.hypot(player.x - hit.x, player.y - hit.y);
      if (d <= 44) {
        interactInterior(hit);
      } else {
        setWalkDestination(hit.x, hit.y, { action: () => interactInterior(hit) });
      }
    } else {
      setWalkDestination(pt.x, pt.y);
    }
    return;
  }
  const loc = world.findLocationAtWorldPoint(pt.x, pt.y);
  if (loc) {
    const dist = Math.hypot(player.x / TILE - loc.doorX, player.y / TILE - loc.doorY);
    if (dist <= 4.2) {
      enterLocation(loc);
    } else {
      setWalkDestination(loc.doorX * TILE, loc.doorY * TILE, { openLoc: loc });
    }
  } else {
    setWalkDestination(pt.x, pt.y);
  }
});

// Rock-solid mobile touch / pointer D-pad (supports hold, thumb-slide & clean release)
const dpadEl = document.querySelector(".dpad");
const dpadButtons = document.querySelectorAll("[data-dir]");
const dpadActiveDirs = new Set();

function syncDpadDirs(nextDirs) {
  for (const dir of dpadActiveDirs) {
    if (!nextDirs.has(dir)) {
      keys.delete(dir);
      dpadActiveDirs.delete(dir);
    }
  }
  for (const dir of nextDirs) {
    if (!dpadActiveDirs.has(dir)) {
      keys.add(dir);
      dpadActiveDirs.add(dir);
      moveTarget = null;
    }
  }
  dpadButtons.forEach((btn) => {
    btn.classList.toggle("is-pressed", dpadActiveDirs.has(btn.dataset.dir));
  });
}

function resolveDirAtPoint(x, y) {
  if (!dpadEl) return null;
  const el = document.elementFromPoint(x, y);
  const btn = el?.closest?.("[data-dir]");
  if (btn) return btn.dataset.dir;
  // Soft angle fallback if thumb drifts slightly off a button inside the dpad bounds
  const r = dpadEl.getBoundingClientRect();
  const dx = x - (r.left + r.width / 2);
  const dy = y - (r.top + r.height / 2);
  if (Math.hypot(dx, dy) < 12) return null;
  return Math.abs(dx) > Math.abs(dy)
    ? (dx > 0 ? "arrowright" : "arrowleft")
    : (dy > 0 ? "arrowdown" : "arrowup");
}

if (dpadEl) {
  const handleTouches = (e) => {
    if (!started || cutscene.active) return;
    e.preventDefault();
    e.stopPropagation();
    const next = new Set();
    for (let i = 0; i < e.touches.length; i++) {
      const t = e.touches[i];
      const d = resolveDirAtPoint(t.clientX, t.clientY);
      if (d) next.add(d);
    }
    syncDpadDirs(next);
  };
  dpadEl.addEventListener("touchstart", handleTouches, { passive: false });
  dpadEl.addEventListener("touchmove", handleTouches, { passive: false });
  dpadEl.addEventListener("touchend", handleTouches, { passive: false });
  dpadEl.addEventListener("touchcancel", () => syncDpadDirs(new Set()), { passive: false });

  // Mouse / non-touch pointer fallback for desktop narrow windows
  let mouseHeld = false;
  const handlePointer = (e) => {
    if (e.pointerType === "touch" || !mouseHeld) return;
    if (!started || cutscene.active) return;
    e.preventDefault();
    const d = resolveDirAtPoint(e.clientX, e.clientY);
    syncDpadDirs(d ? new Set([d]) : new Set());
  };
  dpadEl.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    mouseHeld = true;
    handlePointer(e);
  });
  window.addEventListener("pointermove", handlePointer);
  window.addEventListener("pointerup", () => {
    if (!mouseHeld) return;
    mouseHeld = false;
    syncDpadDirs(new Set());
  });
  window.addEventListener("blur", () => syncDpadDirs(new Set()));
}

function openPlazaChest() {
  if (!gameplay.chestOpened) {
    gameplay.chestOpened = true;
    audio.playQuestComplete();
    gameplay.spawnWarpRing(PLAZA_CHEST.x + 8, PLAZA_CHEST.y + 6, "#F5D16B");
    persistState();
  } else {
    audio.playSelect();
  }
  ui.showAchievement({ title: PLAZA_CHEST.title, desc: PLAZA_CHEST.desc });
}

function tossFountainCoin() {
  audio.playCoin();
  world.spawnDiscoveryBurst(world.fountain.x * TILE + 24, world.fountain.y * TILE + 12, "#69B7D8");
  if (!coinTossed) {
    coinTossed = true;
    ui.showAchievement({
      title: "Make a Wish",
      desc: "Tossed a coin into the village fountain.",
    });
  }
}

const touchInteract = document.getElementById("touchInteract");
if (touchInteract) {
  touchInteract.addEventListener("click", () => {
    if (activeInterior && nearbyInterior) interactInterior(nearbyInterior);
    else if (!activeInterior && nearbyLoc) enterLocation(nearbyLoc);
    else if (!activeInterior && nearFountain) tossFountainCoin();
  });
}

function updatePlayer(dt) {
  let vx = 0;
  let vy = 0;

  if (keys.has("w") || keys.has("arrowup")) vy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) vy += 1;
  if (keys.has("a") || keys.has("arrowleft")) vx -= 1;
  if (keys.has("d") || keys.has("arrowright")) vx += 1;

  if (vx === 0 && vy === 0 && moveTarget && moveTarget.path && moveTarget.path.length > 0) {
    const wp = moveTarget.path[0];
    const dx = wp.x - player.x;
    const dy = wp.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d < 5) {
      moveTarget.path.shift();
      if (moveTarget.path.length === 0) {
        const targetLoc = moveTarget.openLoc;
        const targetAction = moveTarget.action;
        moveTarget = null;
        if (targetAction) targetAction();
        else if (targetLoc) enterLocation(targetLoc);
      }
    } else {
      vx = dx / d;
      vy = dy / d;
    }

    // Stuck failsafe: if player made almost zero progress for 0.35s, cancel cleanly
    if (moveTarget) {
      const moved = Math.hypot(player.x - moveTarget.lastX, player.y - moveTarget.lastY);
      if (moved < 0.25) {
        moveTarget.stuckTime += dt;
        if (moveTarget.stuckTime > 0.35) {
          moveTarget = null;
          vx = 0;
          vy = 0;
        }
      } else {
        moveTarget.stuckTime = 0;
        moveTarget.lastX = player.x;
        moveTarget.lastY = player.y;
      }
    }
  }

  const moving = vx !== 0 || vy !== 0;
  const map = activeInterior || world;
  if (moving) {
    const sprinting = keys.has("shift");
    const moveSpeed = sprinting ? player.speed * 1.58 : player.speed;
    const len = Math.hypot(vx, vy) || 1;
    const stepX = (vx / len) * moveSpeed * dt;
    const stepY = (vy / len) * moveSpeed * dt;

    if (Math.abs(vx) > Math.abs(vy)) {
      player.dir = vx < 0 ? "left" : "right";
    } else {
      player.dir = vy < 0 ? "up" : "down";
    }

    const nx = player.x + stepX;
    if (!map.isBlocked(nx, player.y)) player.x = nx;
    const ny = player.y + stepY;
    if (!map.isBlocked(player.x, ny)) player.y = ny;

    // Warn when trying to escape past the village border or into the open northern gap above the pond
    if (!activeInterior) {
      const edgePadX = 4.65 * TILE;
      const edgePadTop = 2.55 * TILE;
      const edgePadBot = 2.55 * TILE;
      const nearOpenNorth = player.x >= 15.8 * TILE && player.x <= 24.2 * TILE && player.y <= 3.4 * TILE;
      const pushingOut =
        (nx < edgePadX && stepX < 0) ||
        (nx > WORLD_W - edgePadX && stepX > 0) ||
        (ny < edgePadTop && stepY < 0) ||
        (ny > WORLD_H - edgePadBot && stepY > 0);
      atNorthDanger = nearOpenNorth;
      atForestEdge = pushingOut && !nearOpenNorth;
      if ((pushingOut || nearOpenNorth) && edgeWarnCooldown <= 0) {
        edgeWarnCooldown = 3.8;
        audio.playBonk();
        gameplay.triggerEmote("!");
        ui.showAchievement(
          nearOpenNorth
            ? {
                title: "⚠ DANGER AHEAD!",
                desc: "Uncharted wilds beyond the north pond — turn back to the village!",
              }
            : {
                title: "Turn back, explorer!",
                desc: "A dense forest lies beyond THE PIXELVERSE — stay in the village.",
              }
        );
      }
    } else {
      atForestEdge = false;
      atNorthDanger = false;
    }

    player.walkClock += dt * (sprinting ? 14 : 9);
    player.frame = Math.floor(player.walkClock) % 4;
    dustClock += dt;
    fpClock += dt;
    if (!reducedMotion && dustClock > (sprinting ? 0.08 : 0.16)) {
      dustClock = 0;
      map.spawnStepDust(player.x, player.y);
      gameplay.addRainbowSpark(player.x, player.y);
    }
    if (!activeInterior && fpClock > 0.24) {
      fpClock = 0;
      atmosphere.addFootprint(player.x, player.y);
    }
    audio.playStep(activeInterior ? "wood" : atmosphere.snowMix > 0.35 ? "snow" : "grass");
  } else {
    player.frame = 0;
    player.walkClock = 0;
    dustClock = 0;
  }

  if (activeInterior) {
    nearbyInterior = activeInterior.findNearbyInteractive(player.x, player.y);
    const id = nearbyInterior ? (nearbyInterior.type === "exit" ? "exit" : nearbyInterior.station.id) : null;
    if (id && id !== lastPromptId) audio.playPrompt();
    lastPromptId = id;
    ui.setCustomPrompt(
      nearbyInterior ? actLabel(nearbyInterior.label) : null,
      nearbyInterior ? () => interactInterior(nearbyInterior) : null
    );
    if (touchInteract) {
      touchInteract.disabled = !nearbyInterior;
      touchInteract.classList.toggle("is-ready", Boolean(nearbyInterior));
    }
    return;
  }

  nearbyLoc = world.findNearbyLocation(player.x, player.y);
  nearbyNpc = !nearbyLoc ? npcs.findNearby(player.x, player.y) : null;
  const fDist = Math.hypot(player.x - (world.fountain.x * TILE + 24), player.y - (world.fountain.y * TILE + 16));
  nearFountain = !nearbyLoc && !nearbyNpc && fDist <= 34;
  nearChest = !nearbyLoc && gameplay.isNearChest(player.x, player.y);
  nearPond = !nearbyLoc && gameplay.isNearPond(player.x, player.y);

  const newPromptId = nearbyLoc
    ? nearbyLoc.id
    : gameplay.fishState !== "idle"
      ? "fishing"
      : nearChest
        ? "chest"
        : nearPond
          ? "pond"
          : nearFountain
            ? "fountain"
            : null;
  if (newPromptId && newPromptId !== lastPromptId) {
    audio.playPrompt();
  }
  lastPromptId = newPromptId;
  if (nearbyNpc && gameplay.fishState === "idle") {
    const isPet = nearbyNpc.kind === "cat" || nearbyNpc.kind === "dog" || nearbyNpc.kind === "bird";
    ui.setCustomPrompt(`${actLabel(isPet ? "PET" : "TALK")}: ${nearbyNpc.name.split(" · ")[0].toUpperCase()}`, () => {
      audio.playSelect();
      if (isPet) gameplay.triggerEmote("♥");
      ui.showAchievement({ title: nearbyNpc.name, desc: nearbyNpc.line });
    });
  } else if (gameplay.fishState === "bite") {
    ui.setCustomPrompt(actLabel("REEL IN!"), () => {
      const caught = gameplay.reelFish();
      if (caught) {
        audio.playDiscover();
        gameplay.spawnWarpRing(player.x, player.y - 10, "#69B7D8");
        ui.showAchievement({ title: `Caught: ${caught}!`, desc: `Unique catches: ${gameplay.catches.length}` });
        persistState();
      }
    });
  } else if (gameplay.fishState === "waiting") {
    ui.setCustomPrompt(`WAITING... ${actLabel("CANCEL")}`, () => gameplay.cancelFishing());
  } else if (nearChest) {
    ui.setCustomPrompt(gameplay.chestOpened ? actLabel("READ NOTE") : actLabel("OPEN CHEST"), openPlazaChest);
  } else if (nearPond) {
    ui.setCustomPrompt(actLabel("FISH POND"), () => {
      gameplay.startFishing(player.x);
      audio.playCoin();
    });
  } else if (nearFountain) {
    ui.setCustomPrompt(actLabel("TOSS COIN"), tossFountainCoin);
  } else {
    ui.setCustomPrompt(null, null);
    ui.updateInteractPrompt(nearbyLoc);
  }
  if (touchInteract) {
    touchInteract.disabled = !(nearbyLoc || nearFountain || nearChest || nearPond || gameplay.fishState !== "idle");
    touchInteract.classList.toggle("is-ready", !touchInteract.disabled);
  }
}

function updateCamera(dt) {
  const vw = view.w / view.scale;
  const vh = view.h / view.scale;
  const mapW = activeInterior ? activeInterior.width : WORLD_W;
  const mapH = activeInterior ? activeInterior.height : WORLD_H;
  const lookX = !activeInterior && !cutscene.active && player.frame > 0 ? (player.dir === "right" ? 10 : player.dir === "left" ? -10 : 0) : 0;
  const lookY = !activeInterior && !cutscene.active && player.frame > 0 ? (player.dir === "down" ? 8 : player.dir === "up" ? -8 : 0) : 0;
  const targetX =
    vw >= mapW
      ? -(vw - mapW) / 2
      : Math.max(0, Math.min(mapW - vw, player.x + lookX - vw / 2));
  const targetY =
    vh >= mapH
      ? -(vh - mapH) / 2
      : Math.max(0, Math.min(mapH - vh, player.y + lookY - vh / 2));

  if (!camInitialized || reducedMotion) {
    camSpringX.snap(targetX);
    camSpringY.snap(targetY);
    camInitialized = true;
  } else {
    camSpringX.setTarget(targetX, "soft");
    camSpringY.setTarget(targetY, "soft");
    camSpringX.step(dt);
    camSpringY.step(dt);
  }
  view.camX = camSpringX.value;
  view.camY = camSpringY.value;
}

let prev = performance.now();
let elapsed = 0;

// Game-feel: trauma-based camera shake (decays in real time, WCAG 2.3.1 thunder cap)
let shakeTrauma = 0;
let shakeTime = 0;
let lastThunderAt = 0;
const reduceFx = (() => {
  try { return localStorage.getItem("pv_reduce_fx") === "1"; } catch { return false; }
})();

function feedback(tier) {
  if (reducedMotion || reduceFx) return;
  const add = tier === "large" ? 0.48 : tier === "medium" ? 0.26 : 0.12;
  shakeTrauma = Math.min(1, shakeTrauma + add);
}

// Lightweight SNES-style Gamepad support (D-pad/Stick move, A act, B close/jump, Start menu)
let padPrevBtns = [];
const padDirHeld = { ArrowLeft: false, ArrowRight: false, ArrowUp: false, ArrowDown: false };
function pollGamepad() {
  if (!started || cutscene.active || !navigator.getGamepads) return;
  const pads = navigator.getGamepads();
  const pad = pads && [...pads].find((p) => p && p.connected);
  if (!pad) return;
  const ax = pad.axes?.[0] || 0;
  const ay = pad.axes?.[1] || 0;
  const btn = (i) => Boolean(pad.buttons?.[i]?.pressed);
  const justPressed = (i) => btn(i) && !padPrevBtns[i];

  const syncDir = (key, active) => {
    if (active) {
      keys.add(key);
      padDirHeld[key] = true;
    } else if (padDirHeld[key]) {
      keys.delete(key);
      padDirHeld[key] = false;
    }
  };
  if (!ui.isModalOpen()) {
    syncDir("ArrowLeft", ax < -0.35 || btn(14));
    syncDir("ArrowRight", ax > 0.35 || btn(15));
    syncDir("ArrowUp", ay < -0.35 || btn(12));
    syncDir("ArrowDown", ay > 0.35 || btn(13));
  } else {
    Object.keys(padDirHeld).forEach((k) => syncDir(k, false));
  }
  if (justPressed(0) && !ui.isModalOpen()) {
    if (nearbyInterior) interactInterior(nearbyInterior);
    else if (nearbyLoc) enterInteriorRoom(nearbyLoc);
    else if (nearbyNpc) ui.showToast?.(nearbyNpc.lines?.[0] || "Hello!");
  }
  if (justPressed(1)) {
    if (ui.isModalOpen()) ui.closeModal();
    else if (cmdModal?.classList.contains("is-open")) closeCmd();
    else arcade.triggerJump?.();
  }
  if (justPressed(9)) {
    if (cmdModal?.classList.contains("is-open")) closeCmd();
    else openCmd();
  }
  padPrevBtns = pad.buttons.map((b) => Boolean(b?.pressed));
}

function renderIntroSprite(t) {
  if (!introCtx) return;
  introCtx.clearRect(0, 0, introCanvas.width, introCanvas.height);
  introCtx.imageSmoothingEnabled = false;
  const frame = reducedMotion ? 0 : Math.floor(t * 3.5) % 4;
  drawPlayer(introCtx, 16, 26, "down", frame, t);
}

function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden) {
    prev = now;
    return;
  }
  const rawDt = Math.min(0.1, (now - prev) / 1000);
  const dt = Math.min(0.05, rawDt);
  prev = now;
  elapsed += dt;
  pollGamepad();

  if (shakeTrauma > 0) {
    shakeTrauma = Math.max(0, shakeTrauma - 1.8 * rawDt);
    shakeTime += rawDt * 32;
  }

  if (!started) {
    renderIntroSprite(elapsed);
    return; // Keep 100% of CPU/GPU free for the boot intro video
  } else if (cutscene.active) {
    cutscene.update(dt, player);
  } else if (!ui.isModalOpen()) {
    updatePlayer(dt);
  }

  if (edgeWarnCooldown > 0) edgeWarnCooldown -= dt;
  if (activeInterior) {
    atForestEdge = false;
    activeInterior.update(dt);
  } else {
    world.updateEffects(dt);
    npcs.update(dt, player);
    gameplay.update(
      dt,
      player,
      (_, count, total) => {
        audio.playCoin();
        feedback("small");
        arcade.addScore(50, player.x, player.y - 20, "+50", "#F5D16B");
        ui.updateCoins(count, total, arcade.score);
        persistState();
        if (count === total) {
          audio.playQuestComplete();
          ui.showAchievement({ title: "Coin Master!", desc: `Collected all ${total} coins in THE PIXELVERSE!` });
        }
      },
      () => audio.playPrompt()
    );
  }
  arcade.update(dt, player, Boolean(activeInterior), {
    onBlockBump: (bx, by) => {
      audio.playCoin();
      feedback("medium");
      world.spawnDiscoveryBurst(bx, by - 12, "#F5D16B");
      ui.updateCoins(gameplay.coinsCollected.size, INITIAL_COINS.length, arcade.score);
    },
    onTargetHit: (tx, ty) => {
      audio.playDiscover();
      feedback("medium");
      world.spawnDiscoveryBurst(tx, ty, "#69E4FF");
      ui.updateCoins(gameplay.coinsCollected.size, INITIAL_COINS.length, arcade.score);
    },
    onBarrelJump: () => {
      audio.playCoin();
      feedback("small");
      ui.updateCoins(gameplay.coinsCollected.size, INITIAL_COINS.length, arcade.score);
    },
    onBarrelBonk: () => {
      audio.playBonk();
      feedback("medium");
    },
  });
  atmosphere.update(dt, () => {
    const tNow = performance.now();
    if (!activeInterior && tNow - lastThunderAt >= 400) {
      lastThunderAt = tNow;
      audio.playThunder(atmosphere.weatherMode === "RAIN");
      feedback("large");
    }
  });
  livingWorld.update(dt, atmosphere.weatherMode, atmosphere.effectiveTimeId, reducedMotion);
  if (!activeInterior && started && !cutscene.active) {
    const lore = livingWorld.collectNearbyLore(player);
    if (lore) {
      audio.playDiscover();
      feedback("medium");
      world.spawnDiscoveryBurst(lore.x, lore.y, "#F5D16B");
      ui.showAchievement({
        title: `${lore.title} (${livingWorld.foundLore.size}/${LORE_SCROLLS.length})`,
        desc: lore.note,
      });
    }
  }
  updateCamera(dt);
  const targetZoom = !reducedMotion && !activeInterior && !cutscene.active && nearbyLoc ? 1.06 : 1;
  camZoomSpring.setTarget(targetZoom, "soft");
  camZoomSpring.step(dt);
  const zoom = camZoomSpring.value;

  // Background deep navy fill outside map edges
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = activeInterior ? "#101928" : "#17243A";
  ctx.fillRect(0, 0, view.w, view.h);

  // Integer-snapped trauma camera shake so pixel art never shimmers
  const shakeAmt = shakeTrauma > 0 ? shakeTrauma * shakeTrauma * 5 : 0;
  const shakeX = shakeAmt > 0.05 ? Math.round(Math.sin(shakeTime * 1.7) * shakeAmt) : 0;
  const shakeY = shakeAmt > 0.05 ? Math.round(Math.sin(shakeTime * 2.3) * shakeAmt) : 0;

  ctx.save();
  if (Math.abs(zoom - 1) > 0.001) {
    ctx.translate(view.w / 2, view.h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-view.w / 2, -view.h / 2);
  }
  ctx.scale(view.scale, view.scale);
  ctx.translate(-Math.round(view.camX) + shakeX, -Math.round(view.camY) + shakeY);
  arrowXSpring.setTarget(player.x, "trail");
  arrowYSpring.setTarget(player.y - arcade.jumpZ, "trail");
  if (reducedMotion || cutscene.active) {
    arrowXSpring.snap(player.x);
    arrowYSpring.snap(player.y - arcade.jumpZ);
  } else {
    arrowXSpring.step(dt);
    arrowYSpring.step(dt);
  }
  const drawPlayerState = {
    ...player,
    y: player.y - arcade.jumpZ,
    arrowX: arrowXSpring.value,
    arrowY: arrowYSpring.value,
  };
  if (activeInterior) {
    activeInterior.render(ctx, drawPlayerState, elapsed, hoveredInteriorId, nearbyInterior, reducedMotion);
    arcade.renderShotsAndPopups(ctx);
    atmosphere.renderOverlay(ctx, world, elapsed, true, player);
  } else {
    world.render(ctx, drawPlayerState, elapsed, hoveredLocId, nearbyLoc, visited, reducedMotion, atmosphere.effectiveTimeId, atmosphere.snowMix, atmosphere.rainMix);
    npcs.render(ctx, elapsed, nearbyNpc);
    livingWorld.renderOverworldEffects(ctx, elapsed, atmosphere.effectiveTimeId, atmosphere.snowMix);
    atmosphere.renderFootprints(ctx);
    gameplay.renderWorldObjects(ctx, drawPlayerState, elapsed);
    arcade.renderOverworld(ctx, elapsed);
    arcade.renderShotsAndPopups(ctx);
    livingWorld.renderBarks(ctx, player, npcs.npcs, elapsed, atmosphere.weatherMode, atmosphere.effectiveTimeId);
    if ((atForestEdge || atNorthDanger) && !activeInterior) {
      const wx = Math.round(player.x);
      const wy = Math.round(player.y - 34 + Math.sin(elapsed * 8) * 1.5);
      const label = atNorthDanger ? "⚠ DANGER AHEAD" : "⚠ DEEP FOREST";
      ctx.font = 'bold 4.5px "Press Start 2P", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#101928";
      ctx.fillRect(wx - 36, wy - 6, 72, 11);
      ctx.fillStyle = atNorthDanger ? "#E58B50" : "#D95757";
      ctx.fillRect(wx - 35, wy - 5, 70, 9);
      ctx.fillStyle = atNorthDanger ? "#101928" : "#FFF6D1";
      ctx.fillText(label, wx, wy);
    }
    atmosphere.renderOverlay(ctx, world, elapsed, false, player);
  }
  ctx.restore();
  livingWorld.renderShutterFlash(ctx, view.w, view.h);

  if (started && !cutscene.active && !activeInterior) {
    drawMinimap(minimapCanvas, player, world, visited);
  }
  cutscene.render(elapsed);

  // Live A* Pathfinding Visualizer Overlay (toggle with P)
  if (showAstarOverlay && moveTarget && Array.isArray(moveTarget.path) && moveTarget.path.length) {
    ctx.save();
    if (Math.abs(zoom - 1) > 0.001) {
      ctx.translate(view.w / 2, view.h / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-view.w / 2, -view.h / 2);
    }
    ctx.scale(view.scale, view.scale);
    ctx.translate(-Math.round(view.camX), -Math.round(view.camY));
    ctx.strokeStyle = "rgba(105, 228, 255, 0.9)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    for (const wp of moveTarget.path) ctx.lineTo(wp.x, wp.y);
    ctx.stroke();
    for (const wp of moveTarget.path) {
      ctx.fillStyle = "rgba(245, 209, 107, 0.9)";
      ctx.fillRect(Math.round(wp.x - 2), Math.round(wp.y - 2), 4, 4);
    }
    ctx.restore();
  livingWorld.renderShutterFlash(ctx, view.w, view.h);
  }

  // Minecraft-style F3 Engine Inspector HUD
  if (showEngineHud && engineHudEl) {
    fpsFrames++;
    fpsAccum += dt;
    if (fpsAccum >= 0.25) {
      lastFps = Math.round(fpsFrames / fpsAccum);
      fpsFrames = 0;
      fpsAccum = 0;
    }
    engineHudEl.textContent =
      `THE PIXELVERSE ENGINE\n` +
      `FPS: ${lastFps} (${(dt * 1000).toFixed(1)} ms)\n` +
      `POS: (${(player.x / TILE).toFixed(1)}, ${(player.y / TILE).toFixed(1)})\n` +
      `SCENE: ${activeInterior ? activeInterior.id.toUpperCase() : "OVERWORLD"}\n` +
      `MODE: ${atmosphere.timeMode.id.toUpperCase()} / ${atmosphere.weatherMode}\n` +
      `A*: ${showAstarOverlay ? "ON" : "OFF"} (${moveTarget?.path?.length || 0} nodes)\n` +
      `COINS: ${gameplay.coinsCollected.size}/${INITIAL_COINS.length}  PTS: ${arcade.score}`;
  }
}

requestAnimationFrame(loop);

// =========================================================
// WIRE FUNCTIONAL PANELS: BRIEFING, WORLD MAP, TROPHIES,
// PIXEL SNAKE, AUDIO MIXER, MOBILE QUICK-BAR & DEEP LINKS
// =========================================================
function openBriefing() {
  audio.playConfirm();
  ui.openCustomModal({
    id: "briefing",
    code: "EXPRESS OVERVIEW",
    title: "RECRUITER BRIEFING",
    npc: "Munshi Jarjis Alam",
    greeting: "One-click summary of projects, experience, education, and resume.",
    color: "#69B7D8",
    html: renderBriefingHTML(),
  });
}

function openWorldMap() {
  audio.playConfirm();
  ui.openCustomModal({
    id: "worldmap",
    code: "FAST TRAVEL",
    title: "WORLD MAP",
    npc: "Village Cartographer",
    greeting: "Click any building to fast-travel straight to its interior.",
    color: "#F5D16B",
    html: renderWorldMapHTML(visited, gameplay.coinsCollected.size, INITIAL_COINS.length),
    onMount: (body) => {
      body.querySelectorAll("[data-warp-loc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const loc = LOCATIONS.find((l) => l.id === btn.dataset.warpLoc);
          ui.closeModal();
          if (loc) enterLocation(loc);
        });
      });
    },
  });
}

function openTrophies() {
  audio.playConfirm();
  ui.openCustomModal({
    id: "trophies",
    code: "ACHIEVEMENTS",
    title: "TROPHY CASE",
    npc: "Guild Keeper",
    greeting: "Exploration milestones and hidden secrets unlocked in THE PIXELVERSE.",
    color: "#F5D16B",
    html: renderTrophiesHTML({
      visited,
      coinsCollected: gameplay.coinsCollected.size,
      totalCoins: INITIAL_COINS.length,
      chestOpened: gameplay.chestOpened,
      catches: gameplay.catches,
      snakeBest: getSnakeBest(),
      konami: gameplay.konamiUnlocked,
    }),
  });
}

function openSnakeGame() {
  audio.playConfirm();
  let cleanup = null;
  ui.openCustomModal({
    id: "snake",
    code: "ARCADE CABINET",
    title: "PIXEL SNAKE",
    npc: "High Score Machine",
    greeting: "Take a quick break! Scores save automatically to localStorage.",
    color: "#64A85C",
    html: `<div id="snakeMount"></div>`,
    onMount: (body) => {
      cleanup = mountPixelSnake(body.querySelector("#snakeMount"), audio);
      return () => cleanup?.();
    },
  });
}

const closeNavDrop = () => {
  document.getElementById("navDropdown")?.classList.remove("is-open");
  document.getElementById("navMenuBtn")?.setAttribute("aria-expanded", "false");
};
document.getElementById("briefingMenuBtn")?.addEventListener("click", () => { closeNavDrop(); openBriefing(); });
document.getElementById("mapMenuBtn")?.addEventListener("click", () => { closeNavDrop(); openWorldMap(); });
document.getElementById("trophiesMenuBtn")?.addEventListener("click", () => { closeNavDrop(); openTrophies(); });
document.getElementById("snakeMenuBtn")?.addEventListener("click", () => { closeNavDrop(); openSnakeGame(); });
document.getElementById("mqMap")?.addEventListener("click", openWorldMap);
document.getElementById("mqBrief")?.addEventListener("click", openBriefing);
document.getElementById("mqSnake")?.addEventListener("click", openSnakeGame);
document.getElementById("minimapWrap")?.addEventListener("dblclick", openWorldMap);

// Compact Audio Volume Mixer popover
const mixerBtn = document.getElementById("mixerBtn");
const audioMixer = document.getElementById("audioMixer");
if (mixerBtn && audioMixer) {
  mixerBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = audioMixer.hidden;
    audioMixer.hidden = !open;
    mixerBtn.setAttribute("aria-expanded", String(open));
    audio.playSelect();
  });
  document.getElementById("bgmVol")?.addEventListener("input", (e) => {
    audio.setBgmVolume(parseFloat(e.target.value));
  });
  document.getElementById("sfxVol")?.addEventListener("input", (e) => {
    audio.setSfxVolume(parseFloat(e.target.value));
  });
  document.getElementById("ambVol")?.addEventListener("input", (e) => {
    audio.setAmbienceVolume(parseFloat(e.target.value));
  });
  document.addEventListener("click", (e) => {
    if (!audioMixer.hidden && !audioMixer.contains(e.target) && e.target !== mixerBtn) {
      audioMixer.hidden = true;
      mixerBtn.setAttribute("aria-expanded", "false");
    }
  });
}

// Shareable deep links: #hometown, #forge, #guild, #inventory, #questboard, #meshpay, #vortex, #nexora, #lumora, #briefing, #map, #snake
function applyDeepLinkHash() {
  const hash = (window.location.hash || "").replace(/^#/, "").toLowerCase();
  if (!hash || !started) return;
  if (hash === "briefing") { openBriefing(); return; }
  if (hash === "map") { openWorldMap(); return; }
  if (hash === "trophies") { openTrophies(); return; }
  if (hash === "snake") { openSnakeGame(); return; }
  if (hash === "night" || hash === "dusk") {
    atmosphere.timeIdx = hash === "dusk" ? 1 : 2;
    if (timeBtn) { timeBtn.textContent = atmosphere.timeMode.label; timeBtn.dataset.time = atmosphere.timeMode.id; }
    return;
  }
  const proj = PROJECTS.find((p) => p.id === hash);
  if (proj) { ui.openProjectModal(proj); return; }
  const loc = LOCATIONS.find((l) => l.id === hash);
  if (loc) enterLocation(loc);
}
window.addEventListener("hashchange", applyDeepLinkHash);
setTimeout(applyDeepLinkHash, 450);

// =========================================================
// CS STUDENT FEATURES: TERMINAL, SKILL GRAPH, COURSEWORK,
// BACKTICK (`) HOTKEY & DEVTOOLS CONSOLE GREETING
// =========================================================
printDevConsoleBanner();

function openTerminal() {
  audio.playConfirm();
  ui.openCustomModal({
    id: "terminal",
    code: "JARJISOS v1.0",
    title: "TERMINAL",
    npc: "Interactive Shell",
    greeting: "Keyboard-first portfolio shell. Type 'help' to begin.",
    color: "#7ee787",
    html: `<div id="terminalMount"></div>`,
    onMount: (body) =>
      mountTerminal(body.querySelector("#terminalMount"), {
        audio,
        onOpenProject: (p) => ui.openProjectModal(p),
        onClose: () => ui.closeModal(),
      }),
  });
}

function openSkillGraph() {
  audio.playConfirm();
  ui.openCustomModal({
    id: "skillgraph",
    code: "DEPENDENCY MAP",
    title: "SKILL GRAPH",
    npc: "Tech Architect",
    greeting: "Explore how languages, frameworks, and tools connect to projects.",
    color: "#69B7D8",
    html: `<div id="skillGraphMount"></div>`,
    onMount: (body) =>
      mountSkillGraph(body.querySelector("#skillGraphMount"), (p) => ui.openProjectModal(p)),
  });
}

function openCoursework() {
  audio.playConfirm();
  ui.openCustomModal({
    id: "coursework",
    code: "CS FOUNDATIONS",
    title: "COURSEWORK",
    npc: "Academic Archive",
    greeting: "Core computer science subjects and verified security certificates.",
    color: "#8C72BC",
    html: renderCourseworkHTML(),
  });
}

document.getElementById("terminalMenuBtn")?.addEventListener("click", () => { closeNavDrop(); openTerminal(); });
document.getElementById("skillGraphMenuBtn")?.addEventListener("click", () => { closeNavDrop(); openSkillGraph(); });
function snapPostcard() {
  audio.playShutter();
  const label = activeInterior ? (ui.hudLocation?.textContent || "INTERIOR") : atmosphere.weatherMode;
  livingWorld.takePostcardSnap(canvas, label);
}

function saveExplorerCard() {
  audio.playConfirm();
  downloadExplorerCard({
    visitedCount: visited.size,
    totalLocations: LOCATIONS.length,
    coins: gameplay.coinsCollected.size,
    totalCoins: INITIAL_COINS.length,
    score: arcade.score,
    snakeBest: getSnakeBest(),
  });
}

document.getElementById("seasonMenuBtn")?.addEventListener("click", (e) => {
  const s = livingWorld.cycleSeason();
  audio.playSelect();
  const label = e.currentTarget.querySelector("span:nth-child(2)");
  if (label) label.textContent = `SEASON: ${s.label}`;
});
document.getElementById("snapMenuBtn")?.addEventListener("click", () => { closeNavDrop(); snapPostcard(); });
document.getElementById("licenseMenuBtn")?.addEventListener("click", () => { closeNavDrop(); saveExplorerCard(); });
document.getElementById("courseworkMenuBtn")?.addEventListener("click", () => { closeNavDrop(); openCoursework(); });

window.addEventListener("keydown", (e) => {
  if (e.key === "`" && started && !cutscene.active && document.activeElement?.id !== "termInput") {
    e.preventDefault();
    if (ui.isModalOpen() && ui.activeModalId === "terminal") ui.closeModal();
    else openTerminal();
  } else if (e.key === "F3") {
    e.preventDefault();
    toggleEngineHud();
  } else if ((e.key === "p" || e.key === "P") && started && !ui.isModalOpen() && !cutscene.active && document.activeElement?.tagName !== "INPUT") {
    toggleAstarOverlay();
  } else if ((e.key === "c" || e.key === "C") && started && !ui.isModalOpen() && !cutscene.active && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
    snapPostcard();
  } else if ((e.key === "e" || e.key === "E") && started && !activeInterior && !ui.isModalOpen() && livingWorld.isNearSnowman(player, atmosphere.snowMix)) {
    const built = livingWorld.toggleSnowman();
    audio.playDiscover();
    feedback("medium");
    ui.showAchievement({
      title: built ? "Frosty Friend!" : "Hat Removed",
      desc: built ? "You dressed up the north-pond snowman with a scarf & top hat!" : "Snowman back to classic cozy look.",
    });
  } else if (e.key === "?" && started && !cutscene.active && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
    e.preventDefault();
    openControlsSheet();
  }
});

// =========================================================
// CS LAB: A* VISUALIZER (P), F3 HUD, SQL/RAG LAB, CONTROLS,
// AND GIT-STYLE CHANGELOG
// =========================================================
let showAstarOverlay = false;
let showEngineHud = false;
let fpsFrames = 0;
let fpsAccum = 0;
let lastFps = 60;
const engineHudEl = document.getElementById("engineHud");

function toggleAstarOverlay() {
  showAstarOverlay = !showAstarOverlay;
  audio.playSelect();
  ui.showAchievement({
    title: showAstarOverlay ? "A* Debug: ON" : "A* Debug: OFF",
    desc: showAstarOverlay ? "Click anywhere to visualize live A* waypoints." : "Pathfinding overlay hidden.",
  });
}

function toggleEngineHud() {
  showEngineHud = !showEngineHud;
  if (engineHudEl) engineHudEl.hidden = !showEngineHud;
  audio.playSelect();
}

function openQueryLab() {
  audio.playConfirm();
  ui.openCustomModal({
    id: "querylab",
    code: "CLIENT-SIDE LAB",
    title: "SQL & RAG LAB",
    npc: "Database Architect",
    greeting: "Run SQL-style filters or test Lumora-style chunk ranking live.",
    color: "#69B7D8",
    html: `<div id="queryLabMount"></div>`,
    onMount: (body) => mountQueryLab(body.querySelector("#queryLabMount")),
  });
}

function openControlsSheet() {
  audio.playConfirm();
  ui.openCustomModal({
    id: "controls",
    code: "SNES MANUAL",
    title: "CONTROLS",
    npc: "Game Keeper",
    greeting: "Every keyboard shortcut and hidden command in THE PIXELVERSE.",
    color: "#F5D16B",
    html: renderControlsSheetHTML(),
  });
}

function openChangelog() {
  audio.playConfirm();
  ui.openCustomModal({
    id: "changelog",
    code: "RELEASE NOTES",
    title: "CHANGELOG",
    npc: "Build Log",
    greeting: "Version history of how THE PIXELVERSE evolved.",
    color: "#8C72BC",
    html: renderChangelogHTML(),
  });
}

// Subtle haptic feedback on supported mobile devices (no-op on desktop/iOS)
const haptic = (ms = 12) => {
  try { navigator.vibrate?.(ms); } catch {}
};

// Virtual JUMP button for mobile players
document.getElementById("touchJump")?.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  if (!started || cutscene.active) return;
  if (arcade.jump()) {
    audio.playJump();
    haptic(12);
  }
});

// Dismissible portrait rotate tip on narrow phones
const rotateTip = document.getElementById("rotateTip");
if (rotateTip) {
  try {
    if (sessionStorage.getItem("pv_rot_dismiss") !== "1") rotateTip.hidden = false;
  } catch {
    rotateTip.hidden = false;
  }
  document.getElementById("rotateTipClose")?.addEventListener("click", () => {
    rotateTip.hidden = true;
    try { sessionStorage.setItem("pv_rot_dismiss", "1"); } catch {}
  });
}

// Mobile-only Time & Weather toggle buttons inside MENU ▾
document.getElementById("mobTimeBtn")?.addEventListener("click", () => {
  timeBtn?.click();
  const btn = document.getElementById("mobTimeBtn");
  if (btn && timeBtn) btn.textContent = timeBtn.textContent;
  haptic(10);
});
document.getElementById("mobWeatherBtn")?.addEventListener("click", () => {
  weatherBtn?.click();
  const btn = document.getElementById("mobWeatherBtn");
  if (btn && weatherBtn) btn.textContent = weatherBtn.textContent;
  haptic(10);
});

document.getElementById("touchInteract")?.addEventListener("click", () => haptic(14));

document.getElementById("queryLabMenuBtn")?.addEventListener("click", () => { closeNavDrop(); openQueryLab(); });
document.getElementById("astarMenuBtn")?.addEventListener("click", () => { closeNavDrop(); toggleAstarOverlay(); });
document.getElementById("controlsMenuBtn")?.addEventListener("click", () => { closeNavDrop(); openControlsSheet(); });
document.getElementById("changelogMenuBtn")?.addEventListener("click", () => { closeNavDrop(); openChangelog(); });
