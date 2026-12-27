// RPG Dialogue, Portfolio Modals, HUD, Quest Tracker & Pixel Project Previews

import {
  CERTIFICATES,
  EXPERIENCE,
  LOCATIONS,
  PLAYER,
  PROJECTS,
  SKILL_CATEGORIES,
} from "./data.js?v=2";
import { audio } from "./audio.js?v=12";
import {
  renderArchitectureDiagram,
  mountGithubFeed,
} from "./features.js?v=2";
import {
  renderCodeSnippetHTML,
  mountLanguageBar,
} from "./cs-features.js?v=2";
import { renderTradeoffsHTML } from "./cs-lab.js?v=2";
import {
  attachMagnetic,
  animateOdometerCoins,
  animateQuestCounter,
  animateStartExit,
  createModalSpring,
  createPromptSpring,
  playIrisTransition,
  playParticleTransition,
  springBannerPulse,
  springToastIn,
  springToastOut,
  staggerSpringReveal,
} from "./motion.js?v=3";

// Crisp pixel-art SVG emblems for each real project (no blur, pure crisp rects)
function projectPixelArt(theme, accent) {
  if (theme === "meshpay") {
    return `<svg viewBox="0 0 64 40" shape-rendering="crispEdges" class="proj-art" aria-hidden="true">
      <rect width="64" height="40" fill="#17243A"/>
      <rect x="8" y="10" width="16" height="20" fill="#E58B50"/>
      <rect x="10" y="12" width="12" height="16" fill="#F5EACD"/>
      <rect x="40" y="10" width="16" height="20" fill="#E58B50"/>
      <rect x="42" y="12" width="12" height="16" fill="#F5EACD"/>
      <rect x="27" y="15" width="10" height="2" fill="#F5D16B"/>
      <rect x="27" y="21" width="10" height="2" fill="#69B7D8"/>
      <rect x="30" y="18" width="4" height="2" fill="#F5EACD"/>
    </svg>`;
  }
  if (theme === "vortex") {
    return `<svg viewBox="0 0 64 40" shape-rendering="crispEdges" class="proj-art" aria-hidden="true">
      <rect width="64" height="40" fill="#17243A"/>
      <rect x="10" y="6" width="44" height="8" fill="#2B466B"/>
      <rect x="10" y="16" width="44" height="8" fill="#2B466B"/>
      <rect x="10" y="26" width="44" height="8" fill="#2B466B"/>
      <rect x="14" y="9" width="4" height="2" fill="#69B7D8"/>
      <rect x="20" y="9" width="4" height="2" fill="#F5D16B"/>
      <rect x="14" y="19" width="4" height="2" fill="#64A85C"/>
      <rect x="22" y="19" width="16" height="2" fill="#69B7D8"/>
      <rect x="14" y="29" width="4" height="2" fill="#F5D16B"/>
      <rect x="22" y="29" width="10" height="2" fill="#B9E4F2"/>
    </svg>`;
  }
  if (theme === "nexora") {
    return `<svg viewBox="0 0 64 40" shape-rendering="crispEdges" class="proj-art" aria-hidden="true">
      <rect width="64" height="40" fill="#17243A"/>
      <rect x="8" y="30" width="48" height="3" fill="#F5EACD"/>
      <rect x="14" y="22" width="6" height="8" fill="#8C72BC"/>
      <rect x="24" y="16" width="6" height="14" fill="#69B7D8"/>
      <rect x="34" y="12" width="6" height="18" fill="#F5D16B"/>
      <rect x="44" y="8" width="6" height="22" fill="#64A85C"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 64 40" shape-rendering="crispEdges" class="proj-art" aria-hidden="true">
    <rect width="64" height="40" fill="#17243A"/>
    <rect x="12" y="8" width="18" height="24" fill="#F5EACD"/>
    <rect x="15" y="12" width="12" height="2" fill="#315C43"/>
    <rect x="15" y="17" width="10" height="2" fill="#315C43"/>
    <rect x="15" y="22" width="12" height="2" fill="#315C43"/>
    <rect x="38" y="10" width="6" height="6" fill="${accent}"/>
    <rect x="48" y="14" width="6" height="6" fill="#69B7D8"/>
    <rect x="40" y="24" width="6" height="6" fill="#F5D16B"/>
    <rect x="30" y="18" width="10" height="2" fill="#64A85C"/>
  </svg>`;
}

export function renderLocationContent(locId) {
  if (locId === "hometown") {
    return `
      <div class="rpg-panel-grid">
        <div class="rpg-card">
          <div class="availability-pill"><span class="availability-dot" aria-hidden="true"></span>OPEN TO SOFTWARE · AI · DESIGN INTERNSHIPS</div>
          <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px;">
            <img src="./assets/jarjis-portrait.jpg" alt="Munshi Jarjis Alam pixel portrait" style="width:76px;height:76px;object-fit:cover;object-position:center 22%;border:3px solid var(--navy-deep);box-shadow:0 3px 0 0 rgba(23,36,58,0.28);flex-shrink:0;">
            <div>
              <p class="rpg-label" style="margin-bottom:4px;">CHARACTER PROFILE</p>
              <h3 class="rpg-name">${PLAYER.name}</h3>
              <p class="rpg-role" style="margin:4px 0 0;">${PLAYER.role}</p>
            </div>
          </div>
          <p class="rpg-text">${PLAYER.intro}</p>
          <p class="rpg-text">${PLAYER.bio}</p>
          <p class="rpg-text">${PLAYER.approach}</p>
          <div style="margin-top:12px;">
            <a class="rpg-btn is-small" href="./assets/Munshi_Jarjis_Alam_Resume.pdf" download="Munshi_Jarjis_Alam_Resume.pdf">↓ DOWNLOAD RESUME (PDF)</a>
          </div>
        </div>
        <div class="rpg-side-stack">
          <div class="rpg-card">
            <p class="rpg-label">EDUCATION</p>
            <p class="rpg-edu-school">${PLAYER.education.institution}</p>
            <p class="rpg-text" style="margin-bottom:4px;">${PLAYER.education.degree}</p>
            <p class="rpg-edu-meta">CGPA: ${PLAYER.education.cgpa} · ${PLAYER.education.period}</p>
          </div>
          <div class="rpg-card">
            <p class="rpg-label">INTERESTS</p>
            <ul class="rpg-bullet-list">
              ${PLAYER.interests.map((d) => `<li>${d}</li>`).join("")}
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  if (locId === "forge") {
    const filters = ["ALL", "Python", "Java", "React", "FastAPI", "RAG"];
    return `
      <div class="proj-filter-bar" role="group" aria-label="Filter projects by technology">
        ${filters.map((f, i) => `<button type="button" class="filter-pill${i === 0 ? " is-active" : ""}" data-proj-filter="${f}">${f}</button>`).join("")}
      </div>
      <div class="projects-grid" id="modalProjectsGrid">
        ${PROJECTS.map(
          (p, i) => `
          <article class="project-slot" data-techs="${p.technologies.join(",").toLowerCase()}" style="--proj-accent: ${p.accent}">
            <div class="project-head">
              ${projectPixelArt(p.theme, p.accent)}
              <div>
                <span class="project-idx">STATION 0${i + 1} · ${p.period}</span>
                <h3 class="project-title">${p.title}</h3>
                <span class="project-type">${p.type}</span>
              </div>
            </div>
            <p class="rpg-text">${p.summary}</p>
            <ul class="rpg-chip-list is-compact">
              ${p.technologies.map((d) => `<li>${d}</li>`).join("")}
            </ul>
            <button type="button" class="rpg-btn is-small is-secondary" data-open-project="${p.id}">OPEN CASE STUDY →</button>
          </article>`
        ).join("")}
      </div>
    `;
  }

  if (locId === "guild") {
    return `
      <div class="exp-stack">
        ${EXPERIENCE.map(
          (e) => `
          <article class="rpg-card exp-entry">
            <div class="exp-entry-head">
              <span class="exp-badge">${e.badge}</span>
              <span class="exp-context">${e.period}</span>
            </div>
            <h3 class="exp-title">${e.org} — ${e.role}</h3>
            <ul class="rpg-bullet-list" style="margin-bottom: 12px;">
              ${e.responsibilities.map((r) => `<li>${r}</li>`).join("")}
            </ul>
            <ul class="rpg-chip-list is-compact">
              ${e.tools.map((t) => `<li>${t}</li>`).join("")}
            </ul>
            ${
              e.certificateUrl
                ? `<div style="margin-top:12px;"><a class="rpg-btn is-small is-secondary" href="${e.certificateUrl}" target="_blank" rel="noopener noreferrer">VIEW CERTIFICATE ↗</a></div>`
                : ""
            }
          </article>`
        ).join("")}

        <div class="rpg-card">
          <p class="rpg-label">CERTIFICATES &amp; COMPLETED SCROLLS</p>
          <div class="cert-grid">
            ${CERTIFICATES.map(
              (c) => `
              <a class="cert-slot cert-link" href="${c.url}" target="_blank" rel="noopener noreferrer">
                <strong>${c.title} ↗</strong>
                <span>${c.date}</span>
              </a>`
            ).join("")}
          </div>
        </div>
      </div>
    `;
  }

  if (locId === "inventory") {
    return `
      <div class="inventory-wrap">
        <p class="rpg-footnote" style="margin:0;">Highlighted skills link directly to projects in the Creative Forge — click to inspect.</p>
        ${SKILL_CATEGORIES.map(
          (cat) => `
          <div class="inv-group">
            <h3 class="inv-heading">${cat.category}</h3>
            <ul class="rpg-chip-list inv-chip-grid">
              ${cat.items
                .map((item) => {
                  const matches = PROJECTS.filter((p) =>
                    p.technologies.some((t) => t.toLowerCase() === item.toLowerCase())
                  );
                  if (matches.length) {
                    return `<li><button type="button" class="inv-chip-btn is-linked" data-skill-project="${matches[0].id}" title="Used in ${matches.map((m) => m.title).join(", ")}">${item} ↗</button></li>`;
                  }
                  return `<li class="inv-chip">${item}</li>`;
                })
                .join("")}
            </ul>
          </div>`
        ).join("")}
      </div>
    `;
  }

  if (locId === "questboard") {
    return `
      <div class="questboard-wrap">
        <div class="rpg-card">
          <div class="availability-pill"><span class="availability-dot" aria-hidden="true"></span>AVAILABLE FOR COLLABORATIONS &amp; INTERNSHIPS</div>
          <p class="rpg-label">COLLABORATION QUEST</p>
          <h3 class="rpg-name">Ready to collaborate?</h3>
          <p class="rpg-text">I’m open to software engineering, AI, and creative design collaborations as well as internship opportunities. Reach out directly through email, the form below, or GitHub &amp; LinkedIn.</p>
          <div class="contact-email-box">
            <a class="contact-email-link" href="mailto:${PLAYER.contactEmail}" id="modalEmailLink">${PLAYER.contactEmail}</a>
            <button type="button" class="rpg-btn is-small" id="copyEmailBtn">COPY</button>
          </div>
          <form class="contact-form" id="questContactForm">
            <label>YOUR NAME <input type="text" name="name" required placeholder="Alex Rivera"></label>
            <label>YOUR EMAIL <input type="email" name="email" required placeholder="alex@example.com"></label>
            <label>MESSAGE <textarea name="message" required placeholder="Let's build something together..."></textarea></label>
            <div>
              <button type="submit" class="rpg-btn is-small">SEND MESSAGE →</button>
            </div>
            <p class="form-status" id="formStatus" role="status"></p>
          </form>
        </div>

        <div class="rpg-card">
          <p class="rpg-label">VERIFIED PROFILES</p>
          <div class="social-grid">
            ${PLAYER.socials
              .map(
                (s) => `
              <a class="social-tile" href="${s.url}" target="_blank" rel="noopener noreferrer">
                <strong>${s.label} ↗</strong>
                <span>${s.handle}</span>
              </a>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
  }

  return "";
}

export class GameUI {
  constructor({ onEnterLocation, onCloseModal, onStartGame, onExitInterior, onResetGame, onReplayIntro }) {
    this.onEnterLocation = onEnterLocation;
    this.onCloseModal = onCloseModal;
    this.onStartGame = onStartGame;
    this.onExitInterior = onExitInterior;
    this.onResetGame = onResetGame;
    this.onReplayIntro = onReplayIntro;

    this.startScreen = document.getElementById("startScreen");
    this.introVideo = document.getElementById("introVideo");
    this.introEnterPill = document.getElementById("introEnterPill");
    this.introBar = document.getElementById("introBar");
    this.introMuteBtn = document.getElementById("introMuteBtn");
    this.startBtn = document.getElementById("startBtn");
    this.skipBtn = document.getElementById("skipBtn");
    this.hud = document.getElementById("hud");
    this.hudLocation = document.getElementById("hudLocation");
    this.hudCoins = document.getElementById("hudCoins");
    this.hudProgress = document.getElementById("hudProgress");
    this.questList = document.getElementById("questList");
    this.questToggle = document.getElementById("questToggle");
    this.questPanel = document.getElementById("questPanel");
    this.interactPrompt = document.getElementById("interactPrompt");
    this.interactText = document.getElementById("interactText");
    this.modalBackdrop = document.getElementById("modalBackdrop");
    this.modal = document.getElementById("rpgModal");
    this.modalCode = document.getElementById("modalCode");
    this.modalTitle = document.getElementById("modalTitle");
    this.modalNpc = document.getElementById("modalNpc");
    this.modalGreeting = document.getElementById("modalGreeting");
    this.modalBody = document.getElementById("modalBody");
    this.modalClose = document.getElementById("modalClose");
    this.navMenuBtn = document.getElementById("navMenuBtn");
    this.navDropdown = document.getElementById("navDropdown");
    this.audioBtn = document.getElementById("audioBtn");
    this.exitInteriorBtn = document.getElementById("exitInteriorBtn");
    this.sceneFade = document.getElementById("sceneFade");
    this.transitionCanvas = document.getElementById("transitionCanvas");
    this.locationBanner = document.getElementById("locationBanner");
    this.toastRoot = document.getElementById("toastRoot");

    this.activeModalId = null;
    this.lastQuestCount = 0;
    this.startCard = document.getElementById("startCard");
    this.modalSpring = createModalSpring(this.modal, this.modalBackdrop);
    this.promptSpring = createPromptSpring(this.interactPrompt);

    // Attach D3 Motion magnetic springs to primary interactive controls
    attachMagnetic(this.startBtn, 0.25);
    attachMagnetic(this.skipBtn, 0.2);
    attachMagnetic(this.navMenuBtn, 0.18);
    attachMagnetic(this.audioBtn, 0.18);
    attachMagnetic(this.modalClose, 0.16);
    this.prevCoins = 0;
    this.prevScore = 0;
    attachMagnetic(this.exitInteriorBtn, 0.2);
    attachMagnetic(this.modalClose, 0.2);

    this.bindEvents();
    this.buildNavDropdown();
    this.renderQuestChecklist(new Set());
  }

  bindEvents() {
    const enterFromIntro = () => {
      audio.playConfirm();
      this.stopIntroVideo();
      this.hideStartScreen();
      this.onStartGame();
    };

    this.modal.addEventListener("keydown", (e) => {
      if (e.key !== "Tab" || !this.activeModalId) return;
      const focusables = [...this.modal.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )].filter((el) => el.offsetParent !== null);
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

    this.skipBtn.addEventListener("click", enterFromIntro);
    this.startBtn.addEventListener("click", enterFromIntro);
    this.introEnterPill?.addEventListener("click", enterFromIntro);

    if (this.introMuteBtn && this.introVideo) {
      this.introMuteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.introVideo.muted = !this.introVideo.muted;
        const muted = this.introVideo.muted;
        this.introMuteBtn.setAttribute("aria-pressed", String(muted));
        this.introMuteBtn.textContent = muted ? "INTRO SFX: OFF" : "INTRO SFX: ON";
        if (!muted && this.introVideo.paused && !this.introEnded) {
          this.introVideo.play().catch(() => {});
        }
      });
    }

    if (this.introVideo) {
      this.introEnded = false;

      // Try unmuted autoplay first; if browser blocks it, play muted and prompt to unmute
      this.tryPlayIntroVideo();

      const handleIntroEnd = () => {
        if (this.introEnded) return;
        this.introEnded = true;
        if (this._stallTimer) { clearTimeout(this._stallTimer); this._stallTimer = null; }
        if (this._maxBootTimer) { clearTimeout(this._maxBootTimer); this._maxBootTimer = null; }
        if (this.introEnterPill) this.introEnterPill.hidden = false;
        if (this.skipBtn) this.skipBtn.textContent = "START GAME →";
      };

      const clearStall = () => {
        if (this._stallTimer) { clearTimeout(this._stallTimer); this._stallTimer = null; }
      };
      const armStallFallback = () => {
        if (this.introEnded || this._stallTimer) return;
        this._stallTimer = setTimeout(() => {
          if (!this.introEnded && this.introVideo.currentTime < 0.2) {
            this.showStartCard(true);
          } else if (!this.introEnded) {
            handleIntroEnd();
          }
        }, 4500);
      };

      this.introVideo.addEventListener("ended", handleIntroEnd);
      this.introVideo.addEventListener("playing", clearStall);
      this.introVideo.addEventListener("canplay", clearStall);
      this.introVideo.addEventListener("waiting", armStallFallback);
      this.introVideo.addEventListener("stalled", armStallFallback);
      this._maxBootTimer = setTimeout(() => {
        if (!this.introEnded) handleIntroEnd();
      }, 12000);
      this.introVideo.addEventListener("timeupdate", () => {
        if (
          this.introVideo.duration > 0 &&
          this.introVideo.currentTime >= this.introVideo.duration - 0.12
        ) {
          handleIntroEnd();
        }
      });
      this.introVideo.addEventListener("error", () => {
        this.showStartCard(true);
      });

      // Clicking the video unmutes if still playing muted, or enters the game once ended
      this.introVideo.addEventListener("click", () => {
        if (this.introEnded) {
          enterFromIntro();
        } else if (this.introVideo.muted) {
          this.introVideo.muted = false;
          if (this.introMuteBtn) {
            this.introMuteBtn.setAttribute("aria-pressed", "false");
            this.introMuteBtn.textContent = "INTRO SFX: ON";
          }
        } else {
          enterFromIntro();
        }
      });
    }

    this.modalClose.addEventListener("click", () => this.closeModal());
    this.modalBackdrop.addEventListener("click", () => this.closeModal());

    this.interactPrompt.addEventListener("click", () => {
      if (this.customPromptAction) {
        this.customPromptAction();
      } else if (this.currentPromptLoc) {
        this.onEnterLocation(this.currentPromptLoc);
      }
    });

    this.questToggle.addEventListener("click", () => {
      audio.playSelect();
      const open = this.questPanel.classList.toggle("is-collapsed");
      this.questToggle.setAttribute("aria-expanded", String(!open));
    });

    this.navMenuBtn.addEventListener("click", () => {
      audio.playSelect();
      const isOpen = this.navDropdown.classList.toggle("is-open");
      this.navMenuBtn.setAttribute("aria-expanded", String(isOpen));
      if (isOpen) {
        staggerSpringReveal(this.navDropdown, "button, a", 0.025, 0.36);
      }
    });

    this.audioBtn.addEventListener("click", () => {
      audio.cycle();
      this.audioBtn.setAttribute("aria-pressed", String(audio.enabled));
      this.audioBtn.textContent = audio.label;
    });

    if (this.exitInteriorBtn) {
      this.exitInteriorBtn.addEventListener("click", () => {
        if (this.onExitInterior) this.onExitInterior();
      });
    }
  }

  showLocationBanner(text) {
    if (!this.locationBanner) return;
    if (this.bannerTimer) clearTimeout(this.bannerTimer);
    this.locationBanner.textContent = `— ${text} —`;
    this.locationBanner.classList.add("is-visible");
    springBannerPulse(this.locationBanner);
    this.bannerTimer = setTimeout(() => {
      this.locationBanner.classList.remove("is-visible");
    }, 1700);
  }

  setInteriorMode(roomName) {
    const inside = Boolean(roomName);
    if (this.exitInteriorBtn) this.exitInteriorBtn.hidden = !inside;
    this.hudLocation.textContent = inside ? `${roomName} · INTERIOR` : "VILLAGE SQUARE";
    this.showLocationBanner(inside ? roomName : "VILLAGE SQUARE");
  }

  setCustomPrompt(label, onAction) {
    this.customPromptAction = onAction || null;
    if (label && !this.activeModalId) {
      this.interactText.textContent = label;
      this.promptSpring.setVisible(true);
    } else {
      this.promptSpring.setVisible(false);
    }
  }

  runSceneFade(midCallback) {
    if (this.transitionCanvas) {
      playIrisTransition(this.transitionCanvas, midCallback);
      return;
    }
    if (!this.sceneFade) {
      midCallback();
      return;
    }
    this.sceneFade.classList.add("is-active");
    setTimeout(() => {
      midCallback();
      requestAnimationFrame(() => {
        this.sceneFade.classList.remove("is-active");
      });
    }, 240);
  }

  _saveOpenerFocus() {
    if (!this.activeModalId && document.activeElement && document.activeElement !== document.body) {
      this._lastFocused = document.activeElement;
    }
  }

  openProjectModal(project) {
    this._saveOpenerFocus();
    const idx = PROJECTS.findIndex((p) => p.id === project.id);
    const prevProj = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
    const nextProj = PROJECTS[(idx + 1) % PROJECTS.length];
    this.activeModalId = `project:${project.id}`;
    if (history.replaceState) history.replaceState(null, "", `#${project.id}`);
    this.promptSpring.setVisible(false);
    this.modalCode.textContent = `CREATIVE FORGE · ${project.period.toUpperCase()}`;
    this.modalTitle.textContent = project.title;
    this.modalNpc.textContent = project.type;
    this.modalGreeting.textContent = `Inspecting ${project.title} case study.`;
    this.modal.style.setProperty("--loc-color", project.accent);
    this.modalBody.innerHTML = `
      <div class="rpg-card">
        <div class="project-head" style="margin-bottom: 12px;">
          ${projectPixelArt(project.theme, project.accent)}
          <div>
            <span class="project-idx">${project.period}</span>
            <h3 class="rpg-name">${project.title}</h3>
            <span class="project-type">${project.type}</span>
          </div>
        </div>
        <div class="proj-tabs" role="tablist" aria-label="Case study sections">
          <button type="button" class="filter-pill is-active" data-ptab="overview" role="tab" aria-selected="true">OVERVIEW</button>
          <button type="button" class="filter-pill" data-ptab="arch" role="tab" aria-selected="false">ARCHITECTURE</button>
          <button type="button" class="filter-pill" data-ptab="code" role="tab" aria-selected="false">CODE &amp; DESIGN</button>
          <button type="button" class="filter-pill" data-ptab="tradeoffs" role="tab" aria-selected="false">TRADEOFFS</button>
          <button type="button" class="filter-pill" data-ptab="stack" role="tab" aria-selected="false">TECH STACK</button>
          <button type="button" class="filter-pill" data-ptab="gh" role="tab" aria-selected="false">LIVE REPOS</button>
          <button type="button" class="filter-pill" id="copyProjLinkBtn" aria-label="Copy direct link to this project">COPY LINK</button>
        </div>
        <div id="projTabBody">
          <p class="rpg-text">${project.summary}</p>
          <p class="rpg-label" style="margin-top: 12px;">IMPLEMENTATION HIGHLIGHTS</p>
          <ul class="rpg-bullet-list">
            ${project.highlights.map((h) => `<li>${h}</li>`).join("")}
          </ul>
        </div>
        <div style="margin-top: 16px; display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
          ${
            project.url
              ? `<a class="rpg-btn is-small" href="${project.url}" target="_blank" rel="noopener noreferrer">VIEW ON GITHUB ↗</a>`
              : `<a class="rpg-btn is-small is-secondary" href="${PLAYER.githubProfile}" target="_blank" rel="noopener noreferrer">GITHUB PROFILE ↗</a>`
          }
          <span class="rpg-footnote" style="margin: 0;">${project.url ? "Verified repository link from resume." : "Verified profile link — add direct repo URL in <code>src/data.js</code>."}</span>
        </div>
        <div class="proj-nav-row">
          <button type="button" class="rpg-btn is-small is-secondary" id="prevProjBtn">← ${prevProj.title}</button>
          <button type="button" class="rpg-btn is-small" id="nextProjBtn">${nextProj.title} →</button>
        </div>
      </div>
    `;
    const tabBody = document.getElementById("projTabBody");
    this.modalBody.querySelectorAll("[data-ptab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.playSelect();
        this.modalBody.querySelectorAll("[data-ptab]").forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
        const tab = btn.dataset.ptab;
        if (tab === "overview") {
          tabBody.innerHTML = `<p class="rpg-text">${project.summary}</p><p class="rpg-label" style="margin-top:12px;">IMPLEMENTATION HIGHLIGHTS</p><ul class="rpg-bullet-list">${project.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>`;
        } else if (tab === "arch") {
          tabBody.innerHTML = `<p class="rpg-label">SYSTEM FLOW DIAGRAM</p>${renderArchitectureDiagram(project.theme)}<p class="rpg-text" style="margin-top:10px;font-size:12px;">High-level component flow based on ${project.title}'s verified implementation highlights.</p>`;
        } else if (tab === "code") {
          tabBody.innerHTML = renderCodeSnippetHTML(project.id);
        } else if (tab === "tradeoffs") {
          tabBody.innerHTML = renderTradeoffsHTML(project.id);
        } else if (tab === "stack") {
          tabBody.innerHTML = `<p class="rpg-label">TECHNOLOGIES USED</p><ul class="rpg-chip-list">${project.technologies.map((d) => `<li>${d}</li>`).join("")}</ul>`;
        } else if (tab === "gh") {
          tabBody.innerHTML = `<div id="ghLangSlot" style="margin-bottom:12px;"></div><div id="ghRepoSlot"></div>`;
          mountLanguageBar(tabBody.querySelector("#ghLangSlot"));
          mountGithubFeed(tabBody.querySelector("#ghRepoSlot"));
        }
      });
    });
    document.getElementById("copyProjLinkBtn")?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      const url = `${window.location.origin}${window.location.pathname}#${project.id}`;
      try {
        await navigator.clipboard.writeText(url);
        btn.textContent = "COPIED!";
        audio.playConfirm();
        setTimeout(() => { btn.textContent = "COPY LINK"; }, 1400);
      } catch {
        btn.textContent = `#${project.id}`;
      }
    });
    document.getElementById("prevProjBtn")?.addEventListener("click", () => {
      audio.playSelect();
      this.openProjectModal(prevProj);
    });
    document.getElementById("nextProjBtn")?.addEventListener("click", () => {
      audio.playSelect();
      this.openProjectModal(nextProj);
    });
    this.modalBackdrop.classList.add("is-open");
    this.modal.classList.add("is-open");
    this.modal.setAttribute("aria-hidden", "false");
    this.modalBackdrop.setAttribute("aria-hidden", "false");
    this.modalSpring.open();
    staggerSpringReveal(this.modalBody, ".rpg-card", 0.04, 0.45);
    this.modalClose.focus();
  }

  showStartCard(isFallback = false) {
    if (isFallback) {
      this.startScreen.classList.add("is-fallback");
      if (this.introVideo) this.introVideo.style.display = "none";
    } else if (this.introVideo) {
      this.introVideo.classList.add("is-dimmed");
    }
    if (this.startCard) this.startCard.hidden = false;
    if (this.introBar) this.introBar.style.display = "none";
    this.startBtn?.focus();
  }

  stopIntroVideo() {
    if (!this.introVideo) return;
    try {
      this.introVideo.pause();
    } catch {
      // Ignore
    }
  }

  tryPlayIntroVideo() {
    if (!this.introVideo) return;
    this.introVideo.muted = false;
    const p = this.introVideo.play();
    if (p && typeof p.catch === "function") {
      p.then(() => {
        if (this.introMuteBtn) {
          this.introMuteBtn.setAttribute("aria-pressed", "false");
          this.introMuteBtn.textContent = "INTRO SFX: ON";
        }
      }).catch(() => {
        // Browser blocked unmuted autoplay -> fall back cleanly to muted playback
        this.introVideo.muted = true;
        if (this.introMuteBtn) {
          this.introMuteBtn.setAttribute("aria-pressed", "true");
          this.introMuteBtn.textContent = "TAP TO UNMUTE";
        }
        this.introVideo.play().catch(() => this.showStartCard(true));
      });
    }
  }

  playIntroSequence() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.introEnded = false;
    this.startScreen.classList.remove("is-hidden", "is-fallback");
    this.startScreen.setAttribute("aria-hidden", "false");
    this.hud.classList.remove("is-visible");
    if (this.introEnterPill) this.introEnterPill.hidden = true;
    if (this.skipBtn) this.skipBtn.textContent = "SKIP INTRO →";
    if (reduced || !this.introVideo) {
      this.showStartCard(true);
      return;
    }
    if (this.startCard) this.startCard.hidden = true;
    if (this.introBar) this.introBar.style.display = "flex";
    this.introVideo.style.display = "block";
    this.introVideo.classList.remove("is-dimmed");
    this.introVideo.currentTime = 0;
    this.tryPlayIntroVideo();
  }

  buildNavDropdown() {
    this.navDropdown.innerHTML =
      `<div class="mobile-env-row">
        <button type="button" id="mobTimeBtn">☀ TIME</button>
        <button type="button" id="mobWeatherBtn">WEATHER</button>
      </div>` +
      LOCATIONS.map(
        (loc) => `
      <button type="button" class="nav-jump-btn" data-loc="${loc.id}">
        <span class="nav-jump-code">${loc.code}</span>
        <span>${loc.name}</span>
        <span class="nav-jump-sec">${loc.section}</span>
      </button>`
      ).join("") +
      `<a class="nav-jump-btn" href="./assets/Munshi_Jarjis_Alam_Resume.pdf" download="Munshi_Jarjis_Alam_Resume.pdf" style="color:var(--yellow);text-decoration:none;">
        <span class="nav-jump-code">↓</span>
        <span>DOWNLOAD RESUME</span>
        <span class="nav-jump-sec">PDF</span>
      </a>` +
      `<button type="button" class="nav-jump-btn" id="terminalMenuBtn" style="color:#7ee787;">
        <span class="nav-jump-code">&gt;_</span>
        <span>TERMINAL</span>
        <span class="nav-jump-sec">Shell</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="skillGraphMenuBtn" style="color:#b9e4f2;">
        <span class="nav-jump-code">⬡</span>
        <span>SKILL GRAPH</span>
        <span class="nav-jump-sec">Map</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="queryLabMenuBtn" style="color:#b9e4f2;">
        <span class="nav-jump-code">SQL</span>
        <span>QUERY LAB</span>
        <span class="nav-jump-sec">RAG</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="astarMenuBtn" style="color:#69e4ff;">
        <span class="nav-jump-code">A*</span>
        <span>A* DEBUG</span>
        <span class="nav-jump-sec">Key P</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="controlsMenuBtn">
        <span class="nav-jump-code">?</span>
        <span>CONTROLS</span>
        <span class="nav-jump-sec">Keys</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="seasonMenuBtn" style="color:#ffc2d9;">
        <span class="nav-jump-code">❀</span>
        <span>SEASON: AUTO</span>
        <span class="nav-jump-sec">Theme</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="snapMenuBtn" style="color:#f5d16b;">
        <span class="nav-jump-code">📷</span>
        <span>SNAP POSTCARD</span>
        <span class="nav-jump-sec">Key C</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="licenseMenuBtn" style="color:#b9e4f2;">
        <span class="nav-jump-code">★</span>
        <span>EXPLORER CARD</span>
        <span class="nav-jump-sec">PNG</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="changelogMenuBtn">
        <span class="nav-jump-code">v2</span>
        <span>CHANGELOG</span>
        <span class="nav-jump-sec">Log</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="courseworkMenuBtn">
        <span class="nav-jump-code">▤</span>
        <span>COURSEWORK</span>
        <span class="nav-jump-sec">CS Core</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="briefingMenuBtn" style="color:#b9e4f2;">
        <span class="nav-jump-code">⚡</span>
        <span>BRIEFING</span>
        <span class="nav-jump-sec">1-Click</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="mapMenuBtn">
        <span class="nav-jump-code">◎</span>
        <span>WORLD MAP</span>
        <span class="nav-jump-sec">Warp</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="trophiesMenuBtn" style="color:var(--yellow);">
        <span class="nav-jump-code">★</span>
        <span>TROPHIES</span>
        <span class="nav-jump-sec">Badges</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="snakeMenuBtn" style="color:#88cc6e;">
        <span class="nav-jump-code">◆</span>
        <span>PIXEL SNAKE</span>
        <span class="nav-jump-sec">Play</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="replayIntroBtn" style="color:var(--sky-light);">
        <span class="nav-jump-code">▶</span>
        <span>REPLAY INTRO</span>
        <span class="nav-jump-sec">Video</span>
      </button>` +
      `<button type="button" class="nav-jump-btn" id="resetGameBtn" style="color:#f6aa6e;">
        <span class="nav-jump-code">↺</span>
        <span>RESET GAME</span>
        <span class="nav-jump-sec">Clear</span>
      </button>`;

    this.navDropdown.querySelectorAll("[data-loc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const loc = LOCATIONS.find((l) => l.id === btn.dataset.loc);
        this.navDropdown.classList.remove("is-open");
        this.navMenuBtn.setAttribute("aria-expanded", "false");
        if (loc) this.onEnterLocation(loc);
      });
    });

    const replayBtn = document.getElementById("replayIntroBtn");
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        this.navDropdown.classList.remove("is-open");
        this.navMenuBtn.setAttribute("aria-expanded", "false");
        this.onReplayIntro?.();
      });
    }

    const resetBtn = document.getElementById("resetGameBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        this.navDropdown.classList.remove("is-open");
        this.navMenuBtn.setAttribute("aria-expanded", "false");
        this.onResetGame?.();
      });
    }
  }

  updateCoins(count, total, score = 0) {
    if (this.hudCoins) {
      animateOdometerCoins(this.hudCoins, this.prevCoins || 0, count, total, this.prevScore || 0, score);
      this.prevCoins = count;
      this.prevScore = score;
    }
  }

  runTypewriter(text) {
    if (this.typeTimer) {
      clearInterval(this.typeTimer);
      this.typeTimer = null;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !text) {
      this.modalGreeting.textContent = text;
      return;
    }
    this.modalGreeting.textContent = "";
    let i = 0;
    this.typeTimer = setInterval(() => {
      i++;
      this.modalGreeting.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(this.typeTimer);
        this.typeTimer = null;
      }
    }, 18);
  }

  hideStartScreen() {
    this.startScreen.setAttribute("aria-hidden", "true");
    if (this.introEnterPill) this.introEnterPill.hidden = true;
    this.stopIntroVideo();
    playParticleTransition(
      this.transitionCanvas,
      this.startScreen,
      this.startCard,
      () => {
        this.hud.classList.add("is-visible");
        this.showLocationBanner("VILLAGE SQUARE");
      }
    );
  }

  updateInteractPrompt(loc) {
    this.currentPromptLoc = loc;
    if (loc && !this.activeModalId) {
      const isTouch = typeof window !== "undefined" && (Boolean(window.matchMedia?.("(pointer: coarse)")?.matches) || window.innerWidth <= 768);
      this.interactText.textContent = isTouch ? `TAP: ENTER ${loc.name}` : `[E] ENTER ${loc.name}`;
      this.promptSpring.setVisible(true);
      this.hudLocation.textContent = loc.name;
    } else {
      this.promptSpring.setVisible(false);
      this.hudLocation.textContent = "VILLAGE SQUARE";
    }
  }

  renderQuestChecklist(visitedSet) {
    animateQuestCounter(this.hudProgress, this.lastQuestCount, visitedSet.size);
    this.lastQuestCount = visitedSet.size;
    this.questList.innerHTML = LOCATIONS.map((loc) => {
      const done = visitedSet.has(loc.id);
      return `<li class="${done ? "is-done" : ""}">
        <span class="q-check" aria-hidden="true">${done ? "✓" : " "}</span>
        <button type="button" data-q-loc="${loc.id}">${loc.name}</button>
      </li>`;
    }).join("");

    this.questList.querySelectorAll("[data-q-loc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const loc = LOCATIONS.find((l) => l.id === btn.dataset.qLoc);
        if (loc) this.onEnterLocation(loc);
      });
    });
  }

  showAchievement(ach) {
    const el = document.createElement("div");
    el.className = "ach-toast";
    el.setAttribute("role", "status");
    el.innerHTML = `
      <span class="ach-star" aria-hidden="true">★</span>
      <div>
        <strong>ACHIEVEMENT: ${ach.title}</strong>
        <span>${ach.desc}</span>
      </div>
    `;
    this.toastRoot.appendChild(el);
    springToastIn(el);
    setTimeout(() => {
      springToastOut(el, () => el.remove());
    }, 3400);
  }

  openStationModal(station, loc) {
    this._saveOpenerFocus();
    const sid = station.id;
    this.activeModalId = `station:${loc.id}:${sid}`;
    this.promptSpring.setVisible(false);
    this.modal.style.setProperty("--loc-color", station.accent || loc.color);

    let title = station.label;
    let subtitle = loc.name;
    let greeting = `Inspecting ${station.label}.`;
    let html = "";

    if (sid === "desk") {
      subtitle = "HOMETOWN · CHARACTER PROFILE";
      greeting = "Meet Munshi Jarjis Alam — Creative Developer & Designer.";
      html = `
        <div class="rpg-card">
          <div class="availability-pill"><span class="availability-dot" aria-hidden="true"></span>OPEN TO SOFTWARE · AI · DESIGN INTERNSHIPS</div>
          <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px;">
            <img src="./assets/jarjis-portrait.jpg" alt="Munshi Jarjis Alam pixel portrait" style="width:76px;height:76px;object-fit:cover;object-position:center 22%;border:3px solid var(--navy-deep);box-shadow:0 3px 0 0 rgba(23,36,58,0.28);flex-shrink:0;">
            <div>
              <h3 class="rpg-name">${PLAYER.name}</h3>
              <p class="rpg-role" style="margin:4px 0 0;">${PLAYER.role}</p>
            </div>
          </div>
          <p class="rpg-text">${PLAYER.intro}</p>
          <p class="rpg-text">${PLAYER.bio}</p>
          <p class="rpg-text">${PLAYER.approach}</p>
          <div style="margin-top:12px;">
            <a class="rpg-btn is-small" href="./assets/Munshi_Jarjis_Alam_Resume.pdf" download="Munshi_Jarjis_Alam_Resume.pdf">↓ DOWNLOAD RESUME (PDF)</a>
          </div>
        </div>`;
    } else if (sid === "shelf") {
      subtitle = "HOMETOWN · ACADEMIC RECORD";
      greeting = "Degree details & core interests from the study shelf.";
      html = `
        <div class="rpg-card" style="margin-bottom:14px;">
          <p class="rpg-label">EDUCATION</p>
          <p class="rpg-edu-school">${PLAYER.education.institution}</p>
          <p class="rpg-text" style="margin-bottom:6px;">${PLAYER.education.degree}</p>
          <p class="rpg-edu-meta">CGPA: ${PLAYER.education.cgpa} · ${PLAYER.education.period}</p>
        </div>
        <div class="rpg-card">
          <p class="rpg-label">INTERESTS</p>
          <ul class="rpg-bullet-list">${PLAYER.interests.map((d) => `<li>${d}</li>`).join("")}</ul>
        </div>`;
    } else if (sid === "certs") {
      subtitle = "GUILD HALL · VERIFIED SCROLLS";
      greeting = "Four verified certificates archived inside Guild Hall.";
      html = `
        <div class="rpg-card">
          <p class="rpg-label">CERTIFICATES &amp; COMPLETED SCROLLS</p>
          <div class="cert-grid">
            ${CERTIFICATES.map((c) => `<a class="cert-slot cert-link" href="${c.url}" target="_blank" rel="noopener noreferrer"><strong>${c.title} ↗</strong><span>${c.date}</span></a>`).join("")}
          </div>
        </div>`;
    } else if (sid === "exions") {
      subtitle = "GUILD HALL · INTERNSHIP QUEST";
      greeting = "Completed Graphics Designer Internship at Exions Tech.";
      const e = EXPERIENCE[0];
      html = `
        <div class="rpg-card">
          <div class="exp-entry-head">
            <span class="exp-badge">${e.badge}</span>
            <span class="exp-context">${e.period}</span>
          </div>
          <h3 class="exp-title">${e.org} — ${e.role}</h3>
          <ul class="rpg-bullet-list" style="margin-bottom:12px;">
            ${e.responsibilities.map((r) => `<li>${r}</li>`).join("")}
          </ul>
          <ul class="rpg-chip-list is-compact">${e.tools.map((t) => `<li>${t}</li>`).join("")}</ul>
          ${
            e.certificateUrl
              ? `<div style="margin-top:12px;"><a class="rpg-btn is-small is-secondary" href="${e.certificateUrl}" target="_blank" rel="noopener noreferrer">VIEW CERTIFICATE ↗</a></div>`
              : ""
          }
        </div>`;
    } else if (sid.startsWith("skill_")) {
      const idx = Number(sid.split("_")[1]);
      const cat = SKILL_CATEGORIES[idx] || SKILL_CATEGORIES[0];
      title = cat.category.toUpperCase();
      subtitle = "INVENTORY ROOM · EQUIPPED GEAR";
      greeting = `Showing ${cat.category} — click highlighted items to jump to matching projects!`;
      const extra = idx === 5 ? [SKILL_CATEGORIES[6]] : [];
      html = [cat, ...extra]
        .map(
          (c) => `
          <div class="rpg-card" style="margin-bottom:12px;">
            <p class="rpg-label">${c.category.toUpperCase()}</p>
            <ul class="rpg-chip-list inv-chip-grid">
              ${c.items
                .map((item) => {
                  const matches = PROJECTS.filter((p) =>
                    p.technologies.some((t) => t.toLowerCase() === item.toLowerCase())
                  );
                  if (matches.length) {
                    return `<li><button type="button" class="inv-chip-btn is-linked" data-skill-project="${matches[0].id}" title="Used in ${matches.map((m) => m.title).join(", ")}">${item} ↗</button></li>`;
                  }
                  return `<li class="inv-chip">${item}</li>`;
                })
                .join("")}
            </ul>
          </div>`
        )
        .join("");
    } else if (sid === "mail") {
      subtitle = "QUEST BOARD · DIRECT EMAIL";
      greeting = "Send an email directly or copy the address with one click.";
      html = `
        <div class="rpg-card">
          <div class="availability-pill"><span class="availability-dot" aria-hidden="true"></span>AVAILABLE FOR COLLABORATIONS &amp; INTERNSHIPS</div>
          <div class="contact-email-box">
            <a class="contact-email-link" href="mailto:${PLAYER.contactEmail}" id="modalEmailLink">${PLAYER.contactEmail}</a>
            <button type="button" class="rpg-btn is-small" id="copyEmailBtn">COPY</button>
          </div>
        </div>`;
    } else if (sid === "links") {
      subtitle = "QUEST BOARD · VERIFIED PROFILES";
      greeting = "Connect on GitHub and LinkedIn.";
      html = `
        <div class="rpg-card">
          <div class="social-grid">
            ${PLAYER.socials
              .map(
                (s) => `
              <a class="social-tile" href="${s.url}" target="_blank" rel="noopener noreferrer">
                <strong>${s.label} ↗</strong>
                <span>${s.handle}</span>
              </a>`
              )
              .join("")}
          </div>
        </div>`;
    } else if (sid === "collab") {
      subtitle = "QUEST BOARD · SEND A MESSAGE";
      greeting = "Write a quick inquiry to start a collaboration.";
      html = `
        <div class="rpg-card">
          <form class="contact-form" id="questContactForm">
            <label>YOUR NAME <input type="text" name="name" required placeholder="Alex Rivera"></label>
            <label>YOUR EMAIL <input type="email" name="email" required placeholder="alex@example.com"></label>
            <label>MESSAGE <textarea name="message" required placeholder="Let's build something together..."></textarea></label>
            <div><button type="submit" class="rpg-btn is-small">SEND MESSAGE →</button></div>
            <p class="form-status" id="formStatus" role="status"></p>
          </form>
        </div>`;
    } else if (sid === "archive") {
      title = "JOURNEY & TIMELINE";
      subtitle = "GUILD HALL · MILESTONES";
      greeting = "Chronological summary of education, internship, and active builds.";
      html = `
        <div class="rpg-card">
          <p class="rpg-label">TIMELINE</p>
          <ul class="rpg-bullet-list">
            <li><strong>August 2024 – Present:</strong> B.Tech in Computer Science &amp; Technology at Institute of Engineering &amp; Management, Kolkata (CGPA: 8.2/10).</li>
            <li><strong>June 2025 – August 2025:</strong> Graphics Designer Intern at Exions Tech (social media, campaigns &amp; branding).</li>
            <li><strong>October 2025 – March 2026:</strong> Earned 4 verified certificates in Python, Cyber Security, System Security &amp; Information Theory.</li>
            <li><strong>July 2026 – Present:</strong> Building MeshPay, Vortex, Nexora &amp; Lumora in the Creative Forge.</li>
          </ul>
        </div>`;
    } else {
      this.openModal(loc);
      return;
    }

    this.modalCode.textContent = subtitle;
    this.modalTitle.textContent = title;
    this.modalNpc.textContent = loc.npc;
    this.runTypewriter(greeting);
    this.modalBody.innerHTML = html;
    this.bindModalBodyControls();

    this.modalBackdrop.classList.add("is-open");
    this.modal.classList.add("is-open");
    this.modal.setAttribute("aria-hidden", "false");
    this.modalBackdrop.setAttribute("aria-hidden", "false");
    this.modalSpring.open();
    staggerSpringReveal(this.modalBody, ".rpg-card, .cert-slot, .inv-chip-btn, .social-tile", 0.04, 0.45);
    this.modalClose.focus();
  }

  bindModalBodyControls() {
    const copyBtn = document.getElementById("copyEmailBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(PLAYER.contactEmail);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = PLAYER.contactEmail;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        audio.playSelect();
        copyBtn.textContent = "COPIED!";
        setTimeout(() => (copyBtn.textContent = "COPY"), 1800);
      });
    }

    this.modalBody.querySelectorAll("[data-proj-filter]").forEach((pill) => {
      pill.addEventListener("click", () => {
        audio.playSelect();
        const term = pill.dataset.projFilter.toLowerCase();
        this.modalBody.querySelectorAll("[data-proj-filter]").forEach((p) => p.classList.toggle("is-active", p === pill));
        this.modalBody.querySelectorAll("[data-techs]").forEach((card) => {
          const show = term === "all" || card.dataset.techs.includes(term);
          card.style.display = show ? "" : "none";
        });
      });
    });

    this.modalBody.querySelectorAll("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const proj = PROJECTS.find((p) => p.id === btn.dataset.openProject);
        if (proj) {
          audio.playConfirm();
          this.openProjectModal(proj);
        }
      });
    });

    const form = document.getElementById("questContactForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const name = String(fd.get("name") || "").trim();
        const email = String(fd.get("email") || "").trim();
        const msg = String(fd.get("message") || "").trim();
        const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
        const body = encodeURIComponent(`${msg}\n\n— ${name} (${email})`);
        const status = document.getElementById("formStatus");
        if (status) status.textContent = "Opening your email client with the message pre-filled!";
        audio.playConfirm();
        window.location.href = `mailto:${PLAYER.contactEmail}?subject=${subject}&body=${body}`;
      });
    }

    this.modalBody.querySelectorAll("[data-skill-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const proj = PROJECTS.find((p) => p.id === btn.dataset.skillProject);
        if (proj) {
          audio.playConfirm();
          this.openProjectModal(proj);
        }
      });
    });
  }

    openCustomModal({ id, code, title, npc, greeting, color = "#F5D16B", html, onMount, onCleanup }) {
    this._saveOpenerFocus();
    if (this._customCleanup) { this._customCleanup(); this._customCleanup = null; }
    this.activeModalId = id;
    this.updateInteractPrompt(null);
    this.modalCode.textContent = code;
    this.modalTitle.textContent = title;
    this.modalNpc.textContent = npc;
    this.runTypewriter(greeting);
    this.modalBody.innerHTML = html;
    this.modal.style.setProperty("--loc-color", color);
    if (onMount) {
      const maybeCleanup = onMount(this.modalBody);
      if (typeof maybeCleanup === "function") this._customCleanup = maybeCleanup;
    }
    if (typeof onCleanup === "function") {
      const prev = this._customCleanup;
      this._customCleanup = () => { prev?.(); onCleanup(); };
    }
    this.modalBackdrop.classList.add("is-open");
    this.modal.classList.add("is-open");
    this.modal.setAttribute("aria-hidden", "false");
    this.modalBackdrop.setAttribute("aria-hidden", "false");
    this.modalSpring.open();
    this.modalClose.focus();
  }

  openModal(loc) {
    this._saveOpenerFocus();
    if (this._customCleanup) { this._customCleanup(); this._customCleanup = null; }
    if (history.replaceState) history.replaceState(null, "", `#${loc.id}`);
    this.activeModalId = loc.id;
    this.updateInteractPrompt(null);
    this.modalCode.textContent = `LOCATION ${loc.code} · ${loc.section.toUpperCase()}`;
    this.modalTitle.textContent = loc.name;
    this.modalNpc.textContent = loc.npc;
    this.runTypewriter(loc.greeting);
    this.modalBody.innerHTML = renderLocationContent(loc.id);
    this.modal.style.setProperty("--loc-color", loc.color);

    this.bindModalBodyControls();

    this.modalBackdrop.classList.add("is-open");
    this.modal.classList.add("is-open");
    this.modal.setAttribute("aria-hidden", "false");
    this.modalBackdrop.setAttribute("aria-hidden", "false");
    this.modalSpring.open();
    staggerSpringReveal(
      this.modalBody,
      ".rpg-card, .project-slot, .inv-slot, .social-tile",
      0.04,
      0.52
    );
    this.modalClose.focus();
  }

  closeModal() {
    if (!this.activeModalId) return;
    if (this._customCleanup) { this._customCleanup(); this._customCleanup = null; }
    audio.playClose();
    this.activeModalId = null;
    this.modal.setAttribute("aria-hidden", "true");
    this.modalBackdrop.setAttribute("aria-hidden", "true");
    this.modalSpring.close(() => {
      this.modalBackdrop.classList.remove("is-open");
      this.modal.classList.remove("is-open");
      const restore = this._lastFocused;
      this._lastFocused = null;
      if (restore && restore.isConnected && typeof restore.focus === "function") {
        restore.focus();
      } else {
        document.getElementById("gameCanvas")?.focus();
      }
      this.onCloseModal();
    });
  }

  isModalOpen() {
    return this.activeModalId !== null;
  }

  renderClassicView(container) {
    if (!container) return;
    container.innerHTML = `
      <div class="classic-top">
        <div>
          <h1 style="margin:0;font-family:var(--font-pixel);font-size:clamp(16px,2.5vw,24px);color:var(--yellow);">${PLAYER.name}</h1>
          <p style="margin:6px 0 0;color:var(--sky-light);font-size:14px;">${PLAYER.role} · ${PLAYER.education.institution}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="rpg-btn is-small" href="./assets/Munshi_Jarjis_Alam_Resume.pdf" download="Munshi_Jarjis_Alam_Resume.pdf">↓ RESUME PDF</a>
          <button type="button" class="rpg-btn is-small is-secondary" id="printResumeBtn">PRINT</button>
          <button type="button" class="rpg-btn is-small is-secondary" id="exitClassicBtn">← BACK TO RPG</button>
        </div>
      </div>
      <div class="classic-card">
        <h2>ABOUT &amp; EDUCATION</h2>
        <p class="rpg-text">${PLAYER.intro}</p>
        <p class="rpg-text">${PLAYER.bio}</p>
        <p class="rpg-text"><strong>${PLAYER.education.degree}</strong> — ${PLAYER.education.institution} (CGPA: ${PLAYER.education.cgpa}, ${PLAYER.education.period})</p>
      </div>
      <div class="classic-card">
        <h2>PROJECTS</h2>
        <div class="projects-grid">
          ${PROJECTS.map((p) => `
            <article class="project-slot" style="--proj-accent:${p.accent}">
              <h3 class="project-title">${p.title}</h3>
              <span class="project-type">${p.type} · ${p.period}</span>
              <p class="rpg-text">${p.summary}</p>
              <ul class="rpg-chip-list is-compact">${p.technologies.map((t) => `<li>${t}</li>`).join("")}</ul>
            </article>
          `).join("")}
        </div>
      </div>
      <div class="classic-card">
        <h2>EXPERIENCE &amp; CERTIFICATES</h2>
        ${EXPERIENCE.map((e) => `
          <p class="rpg-text"><strong>${e.org} — ${e.role}</strong> (${e.period})</p>
          <ul class="rpg-bullet-list">${e.responsibilities.map((r) => `<li>${r}</li>`).join("")}</ul>
        `).join("")}
        <div class="cert-grid" style="margin-top:14px;">
          ${CERTIFICATES.map((c) => `<a class="cert-slot cert-link" href="${c.url}" target="_blank" rel="noopener noreferrer"><strong>${c.title} ↗</strong><span>${c.date}</span></a>`).join("")}
        </div>
      </div>
      <div class="classic-card">
        <h2>SKILLS</h2>
        <div class="inventory-wrap">
          ${SKILL_CATEGORIES.map((cat) => `
            <div>
              <h3 class="inv-heading">${cat.category}</h3>
              <ul class="rpg-chip-list is-compact">${cat.items.map((i) => `<li>${i}</li>`).join("")}</ul>
            </div>
          `).join("")}
        </div>
      </div>
      <div class="classic-card">
        <h2>CONTACT</h2>
        <p class="rpg-text">Email: <a href="mailto:${PLAYER.contactEmail}" style="color:var(--navy);font-weight:700;text-decoration:underline;">${PLAYER.contactEmail}</a></p>
        <p class="rpg-text">GitHub: <a href="${PLAYER.githubProfile}" target="_blank" rel="noopener noreferrer" style="color:var(--navy);text-decoration:underline;">${PLAYER.githubProfile}</a> · LinkedIn: <a href="${PLAYER.linkedinProfile}" target="_blank" rel="noopener noreferrer" style="color:var(--navy);text-decoration:underline;">${PLAYER.linkedinProfile}</a></p>
      </div>
    `;
  }
}
