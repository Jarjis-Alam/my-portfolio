// Modular Portfolio & Game Feature Panels for THE PIXELVERSE
// 1. Recruiter Express Briefing
// 2. Project Architecture Pixel-Art Diagrams (factual, zero fabricated metrics)
// 3. Live GitHub Repos Feed (graceful offline fallback)
// 4. Interactive World Map & Fast-Travel Panel
// 5. Trophy Case (Achievements Tracker)
// 6. Playable 16-bit Pixel Snake Mini-Game (saved high score in localStorage)

import { CERTIFICATES, EXPERIENCE, LOCATIONS, PLAYER, PROJECTS } from "./data.js?v=2";

const SNAKE_BEST_KEY = "pixelverse_snake_best_v1";

export function renderArchitectureDiagram(theme) {
  if (theme === "meshpay") {
    return `
      <div class="arch-flow" aria-label="MeshPay offline payment architecture">
        <div class="arch-node"><strong>Peer A</strong><span>Sign RSA-PSS</span></div>
        <div class="arch-arrow">→</div>
        <div class="arch-node"><strong>AES-GCM</strong><span>Encrypted Packet</span></div>
        <div class="arch-arrow">→</div>
        <div class="arch-node"><strong>Peer B</strong><span>Replay Guard</span></div>
        <div class="arch-arrow">→</div>
        <div class="arch-node"><strong>Spring Boot</strong><span>Validate &amp; Reconcile</span></div>
      </div>`;
  }
  if (theme === "vortex") {
    return `
      <div class="arch-flow" aria-label="Vortex BitTorrent client architecture">
        <div class="arch-node"><strong>.torrent</strong><span>Bencode Parse</span></div>
        <div class="arch-arrow">→</div>
        <div class="arch-node"><strong>Tracker</strong><span>Peer Discovery</span></div>
        <div class="arch-arrow">→</div>
        <div class="arch-node"><strong>Handshake</strong><span>Bitfield State</span></div>
        <div class="arch-arrow">→</div>
        <div class="arch-node"><strong>Blocks</strong><span>Piece Transfer</span></div>
      </div>`;
  }
  if (theme === "nexora") {
    return `
      <div class="arch-flow" aria-label="Nexora placement readiness architecture">
        <div class="arch-node"><strong>React UI</strong><span>Timed Mock Test</span></div>
        <div class="arch-arrow">→</div>
        <div class="arch-node"><strong>FastAPI</strong><span>Autosave &amp; Grade</span></div>
        <div class="arch-arrow">→</div>
        <div class="arch-node"><strong>PostgreSQL</strong><span>Attempt Store</span></div>
        <div class="arch-arrow">→</div>
        <div class="arch-node"><strong>Analytics</strong><span>Readiness Score</span></div>
      </div>`;
  }
  return `
    <div class="arch-flow" aria-label="Lumora AI research workspace architecture">
      <div class="arch-node"><strong>PDF Upload</strong><span>Chunking</span></div>
      <div class="arch-arrow">→</div>
      <div class="arch-node"><strong>Embeddings</strong><span>pgvector Store</span></div>
      <div class="arch-arrow">→</div>
      <div class="arch-node"><strong>RAG Search</strong><span>Top-K Retrieval</span></div>
      <div class="arch-arrow">→</div>
      <div class="arch-node"><strong>FastAPI</strong><span>Cited Q&amp;A / Cards</span></div>
    </div>`;
}

export function renderBriefingHTML() {
  return `
    <div class="briefing-grid">
      <div class="rpg-card">
        <p class="rpg-label">EXECUTIVE BRIEFING</p>
        <h3 class="rpg-name">${PLAYER.name}</h3>
        <p class="rpg-role">${PLAYER.role}</p>
        <p class="rpg-text">${PLAYER.intro}</p>
        <p class="rpg-text" style="margin-bottom:8px;"><strong>Education:</strong> ${PLAYER.education.institution} — ${PLAYER.education.degree} (CGPA ${PLAYER.education.cgpa}, ${PLAYER.education.period})</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
          <a class="rpg-btn is-small" href="./assets/Munshi_Jarjis_Alam_Resume.pdf" download="Munshi_Jarjis_Alam_Resume.pdf">↓ RESUME PDF</a>
          <a class="rpg-btn is-small" href="mailto:${PLAYER.contactEmail}">EMAIL</a>
          <a class="rpg-btn is-small" href="${PLAYER.githubProfile}" target="_blank" rel="noopener noreferrer">GITHUB</a>
          <a class="rpg-btn is-small" href="${PLAYER.linkedinProfile}" target="_blank" rel="noopener noreferrer">LINKEDIN</a>
        </div>
      </div>
      <div class="rpg-card">
        <p class="rpg-label">FEATURED PROJECTS</p>
        <ul class="rpg-bullet-list">
          ${PROJECTS.map((p) => `<li><strong>${p.title}</strong> — ${p.type} <em>(${p.technologies.slice(0, 3).join(", ")})</em></li>`).join("")}
        </ul>
        <p class="rpg-label" style="margin-top:14px;">EXPERIENCE &amp; CERTIFICATES</p>
        <p class="rpg-text" style="margin-bottom:6px;"><strong>${EXPERIENCE[0].company}</strong> — ${EXPERIENCE[0].role} (${EXPERIENCE[0].period})</p>
        <p class="rpg-text" style="margin:0;font-size:12px;">${CERTIFICATES.length} verified certificates inside Guild Hall.</p>
      </div>
    </div>
  `;
}

export function renderWorldMapHTML(visitedSet, coinsCollectedCount, totalCoins) {
  return `
    <div class="worldmap-panel">
      <p class="rpg-text" style="margin-top:0;">Select any location to fast-travel directly. <strong>Discovered: ${visitedSet.size} / ${LOCATIONS.length}</strong> · <strong>Coins: ${coinsCollectedCount} / ${totalCoins}</strong></p>
      <div class="worldmap-grid">
        ${LOCATIONS.map((loc) => {
          const done = visitedSet.has(loc.id);
          return `
            <button type="button" class="worldmap-tile" data-warp-loc="${loc.id}" style="border-left:5px solid ${loc.color};">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${loc.name}</strong>
                <span class="worldmap-badge ${done ? "is-done" : ""}">${done ? "✓ VISITED" : "NEW"}</span>
              </div>
              <small>${loc.section.toUpperCase()} · ${loc.code}</small>
            </button>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

export function renderTrophiesHTML({ visited, coinsCollected, totalCoins, chestOpened, catches, snakeBest, konami }) {
  const trophies = [
    { name: "First Steps", desc: "Discover any location in THE PIXELVERSE.", done: visited.size >= 1 },
    { name: "World Explorer", desc: "Visit all 5 village locations.", done: visited.size >= LOCATIONS.length },
    { name: "Coin Hunter", desc: `Collect at least 4 of ${totalCoins} hidden coins.`, done: coinsCollected >= 4 },
    { name: "Coin Master", desc: `Collect all ${totalCoins} hidden coins.`, done: coinsCollected >= totalCoins },
    { name: "Treasure Seeker", desc: "Open the Plaza Treasure Chest.", done: Boolean(chestOpened) },
    { name: "Pond Angler", desc: "Catch a fish at the North Pond.", done: (catches?.length || 0) >= 1 },
    { name: "Arcade Challenger", desc: "Score 5+ in Pixel Snake.", done: (snakeBest || 0) >= 5 },
    { name: "Retro Legend", desc: "Enter the secret Konami code.", done: Boolean(konami) },
  ];
  const unlocked = trophies.filter((t) => t.done).length;
  return `
    <p class="rpg-text" style="margin-top:0;"><strong>Trophies Unlocked: ${unlocked} / ${trophies.length}</strong></p>
    <div class="trophy-grid">
      ${trophies.map((t) => `
        <div class="trophy-card ${t.done ? "is-unlocked" : ""}">
          <span class="trophy-icon">${t.done ? "★" : "☆"}</span>
          <div>
            <strong>${t.name}</strong>
            <small>${t.desc}</small>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

function escHtml(val) {
  return String(val ?? "").replace(/[&<>"']/g, (ch) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
  ));
}

function safeHttpsUrl(url, fallback) {
  try {
    const parsed = new URL(String(url));
    return parsed.protocol === "https:" ? parsed.href : fallback;
  } catch {
    return fallback;
  }
}

export async function mountGithubFeed(containerEl) {
  if (!containerEl) return;
  containerEl.innerHTML = `<p class="rpg-text" style="margin:0;font-size:12px;">Loading public repositories from GitHub...</p>`;
  const cacheKey = "pv_gh_repos_v1";
  const cacheTtl = 10 * 60 * 1000;
  try {
    let repos = null;
    try {
      const cached = JSON.parse(sessionStorage.getItem(cacheKey) || "null");
      if (cached && Date.now() - cached.ts < cacheTtl && Array.isArray(cached.data)) {
        repos = cached.data;
      }
    } catch {}
    if (!repos) {
      const res = await fetch("https://api.github.com/users/Jarjis-Alam/repos?sort=updated&per_page=4");
      if (!res.ok) throw new Error("GitHub API unavailable");
      repos = await res.json();
      if (!Array.isArray(repos) || repos.length === 0) throw new Error("Empty repo list");
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: repos }));
      } catch {}
    }
    containerEl.innerHTML = `
      <div class="gh-feed-grid">
        ${repos.map((r) => `
          <a class="gh-repo-card" href="${escHtml(safeHttpsUrl(r.html_url, PLAYER.githubProfile))}" target="_blank" rel="noopener noreferrer">
            <strong>${escHtml(r.name)}</strong>
            <span>${escHtml(r.description || "Public repository")}</span>
            <small>${escHtml(r.language || "Code")} · ★ ${Number(r.stargazers_count) || 0}</small>
          </a>
        `).join("")}
      </div>`;
  } catch {
    containerEl.innerHTML = `<p class="rpg-text" style="margin:0;font-size:12px;">Live feed offline — view all repositories on <a href="${escHtml(PLAYER.githubProfile)}" target="_blank" rel="noopener noreferrer">github.com/Jarjis-Alam</a>.</p>`;
  }
}

export function getSnakeBest() {
  try {
    return parseInt(localStorage.getItem(SNAKE_BEST_KEY) || "0", 10) || 0;
  } catch {
    return 0;
  }
}

function saveSnakeBest(score) {
  try {
    localStorage.setItem(SNAKE_BEST_KEY, String(score));
  } catch {
    // Ignore storage limits
  }
}

// Mounts a crisp 16-bit Pixel Snake game inside a modal container
export function mountPixelSnake(containerEl, audio, onScoreChange) {
  if (!containerEl) return () => {};
  let best = getSnakeBest();
  containerEl.innerHTML = `
    <div class="snake-wrap">
      <div class="snake-hud">
        <span>SCORE: <strong id="snakeScore">0</strong></span>
        <span>BEST: <strong id="snakeBest">${best}</strong></span>
        <button type="button" class="hud-btn" id="snakeRestart">RESTART</button>
      </div>
      <canvas id="snakeCanvas" width="280" height="220"></canvas>
      <div class="snake-controls" aria-label="Snake touch controls">
        <button type="button" class="hud-btn" data-sdir="up">▲</button>
        <div>
          <button type="button" class="hud-btn" data-sdir="left">◀</button>
          <button type="button" class="hud-btn" data-sdir="down">▼</button>
          <button type="button" class="hud-btn" data-sdir="right">▶</button>
        </div>
      </div>
      <p class="rpg-text" style="margin:6px 0 0;font-size:12px;text-align:center;">Use WASD / Arrow Keys or buttons above.</p>
    </div>
  `;

  const canvas = containerEl.querySelector("#snakeCanvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = containerEl.querySelector("#snakeScore");
  const bestEl = containerEl.querySelector("#snakeBest");
  const restartBtn = containerEl.querySelector("#snakeRestart");

  const CELL = 10;
  const COLS = Math.floor(canvas.width / CELL);
  const ROWS = Math.floor(canvas.height / CELL);
  let snake, dir, nextDir, food, score, alive, timer;

  function placeFood() {
    let f;
    do {
      f = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
    } while (snake.some((s) => s.x === f.x && s.y === f.y));
    food = f;
  }

  function reset() {
    snake = [{ x: 10, y: 11 }, { x: 9, y: 11 }, { x: 8, y: 11 }];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    alive = true;
    scoreEl.textContent = "0";
    placeFood();
    draw();
  }

  function draw() {
    ctx.fillStyle = "#101928";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Faint retro grid
    ctx.fillStyle = "rgba(105, 183, 216, 0.06)";
    for (let x = 0; x < COLS; x++) {
      for (let y = 0; y < ROWS; y++) {
        if ((x + y) % 2 === 0) ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }
    // Food apple
    ctx.fillStyle = "#E58B50";
    ctx.fillRect(food.x * CELL + 1, food.y * CELL + 1, CELL - 2, CELL - 2);
    ctx.fillStyle = "#F5D16B";
    ctx.fillRect(food.x * CELL + 2, food.y * CELL + 2, 2, 2);

    // Snake
    snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? "#F5D16B" : "#64A85C";
      ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
    });

    if (!alive) {
      ctx.fillStyle = "rgba(16, 25, 40, 0.72)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#F5D16B";
      ctx.font = 'bold 12px "Press Start 2P", monospace';
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 4);
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.fillStyle = "#F5EACD";
      ctx.fillText("PRESS RESTART", canvas.width / 2, canvas.height / 2 + 16);
    }
  }

  function step() {
    if (!alive) return;
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (
      head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS ||
      snake.some((s) => s.x === head.x && s.y === head.y)
    ) {
      alive = false;
      audio?.playBonk?.();
      draw();
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score++;
      scoreEl.textContent = String(score);
      if (score > best) {
        best = score;
        bestEl.textContent = String(best);
        saveSnakeBest(best);
      }
      onScoreChange?.(best);
      audio?.playCoin?.();
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function setDir(name) {
    if (name === "up" && dir.y === 0) nextDir = { x: 0, y: -1 };
    if (name === "down" && dir.y === 0) nextDir = { x: 0, y: 1 };
    if (name === "left" && dir.x === 0) nextDir = { x: -1, y: 0 };
    if (name === "right" && dir.x === 0) nextDir = { x: 1, y: 0 };
  }

  const onKey = (e) => {
    const k = e.key.toLowerCase();
    if (k === "arrowup" || k === "w") { e.preventDefault(); setDir("up"); }
    if (k === "arrowdown" || k === "s") { e.preventDefault(); setDir("down"); }
    if (k === "arrowleft" || k === "a") { e.preventDefault(); setDir("left"); }
    if (k === "arrowright" || k === "d") { e.preventDefault(); setDir("right"); }
  };
  window.addEventListener("keydown", onKey);
  containerEl.querySelectorAll("[data-sdir]").forEach((b) => {
    b.addEventListener("click", () => setDir(b.dataset.sdir));
  });
  restartBtn.addEventListener("click", reset);

  reset();
  timer = setInterval(step, 110);

  return () => {
    clearInterval(timer);
    window.removeEventListener("keydown", onKey);
  };
}
