// CS Engineering Lab & Inspector Modules for THE PIXELVERSE
// 1. Project System-Design Tradeoffs (factual, zero fabricated metrics)
// 2. Interactive SQL-like & RAG Similarity Playground (pure client-side)
// 3. 16-bit Controls Cheat Sheet (?)
// 4. Git-Style Changelog

import { PROJECTS, SKILL_CATEGORIES } from "./data.js?v=2";

const PROJECT_TRADEOFFS = {
  meshpay: [
    ["Why RSA-PSS over plain HMAC?", "Asymmetric signatures let peers verify instructions without sharing a single secret key across offline devices."],
    ["Why AES-GCM encryption?", "Provides both confidentiality and authenticated integrity in one pass, catching tampered payment payloads."],
    ["Why idempotent reconciliation?", "Offline exchanges can retry or arrive out of order; replay guards + idempotency keys prevent double settlement."],
  ],
  vortex: [
    ["Why implement Bencode from scratch?", "Direct byte-level parsing clarifies torrent metadata structure and exact SHA-1 info-hash calculation."],
    ["Why track peer bitfields explicitly?", "Knowing which peer holds which piece enables targeted block requests and clean state transitions."],
    ["Why separate tracker vs. peer protocol?", "Decouples peer discovery from high-frequency block transfer, keeping networking logic modular."],
  ],
  nexora: [
    ["Why server-side grading?", "Prevents client-side tampering during timed mock tests and keeps readiness scoring consistent."],
    ["Why periodic autosave?", "Protects timed test progress from accidental refreshes or flaky campus networks."],
    ["Why relational PostgreSQL?", "Structured schemas suit attempts, question banks, per-topic analytics, and weak-area queries."],
  ],
  lumora: [
    ["Why pgvector inside PostgreSQL?", "Keeps document metadata, chunks, and vector embeddings in one transactional store with fewer moving parts."],
    ["Why chunking before embedding?", "Smaller focused passages improve semantic retrieval precision and enable page-level citations."],
    ["Why combine RAG with flashcards/quizzes?", "Pairs source-grounded Q&A with active recall tools for deeper research workflows."],
  ],
};

export function renderTradeoffsHTML(projectId) {
  const rows = PROJECT_TRADEOFFS[projectId] || [];
  if (!rows.length) return `<p class="rpg-text">No design notes listed.</p>`;
  return `
    <p class="rpg-label">ARCHITECTURE &amp; ENGINEERING TRADEOFFS</p>
    <div class="tradeoff-list">
      ${rows.map(([q, a]) => `
        <div class="tradeoff-item">
          <strong>${q}</strong>
          <p>${a}</p>
        </div>
      `).join("")}
    </div>
  `;
}

export function renderControlsSheetHTML() {
  const keys = [
    ["WASD / Arrows", "Walk around village & interiors"],
    ["Shift", "Sprint faster"],
    ["Space", "Mario jump & bump ? blocks"],
    ["F", "Contra pulse shot"],
    ["E / Enter", "Enter building, inspect, fish, talk"],
    ["1 – 4", "Player emotes (♥ ! ♪ ★)"],
    ["` (Backtick)", "Open JarjisOS Terminal Shell"],
    ["⌘K / Ctrl+K", "Quick-Jump Command Palette"],
    ["P", "Toggle live A* Pathfinding Visualizer"],
    ["F3", "Toggle Engine Inspector HUD (FPS / Tile)"],
    ["?", "Open this Controls Cheat Sheet"],
    ["Esc", "Close modal / exit interior"],
    ["↑↑↓↓←→←→BA", "Secret Konami mode"],
  ];
  return `
    <p class="rpg-text" style="margin-top:0;">All keyboard shortcuts available in THE PIXELVERSE:</p>
    <div class="controls-grid">
      ${keys.map(([k, desc]) => `
        <div class="control-row">
          <kbd>${k}</kbd>
          <span>${desc}</span>
        </div>
      `).join("")}
    </div>
  `;
}

export function renderChangelogHTML() {
  const entries = [
    ["v2.1", "CS Lab & Inspector", "Added live A* path overlay (P), F3 engine inspector, SQL/RAG Query Lab, design tradeoffs, controls sheet (?), and changelog."],
    ["v2.0", "CS Student Toolkit", "Added JarjisOS interactive terminal (`), project Code & Design snippets, Skill Graph, Coursework card, GitHub language bar & F12 banner."],
    ["v1.9", "Portfolio & Arcade Suite", "Added Recruiter Briefing, World Map warp, Trophy Case, playable Pixel Snake, Audio Mixer, deep links (#hash) & mobile quick-bar."],
    ["v1.8", "HD-2D & d3motion Polish", "Added dynamic shadows, pond caustics, bending grass, building effects, interior light shafts, iris wipe, rolling odometers & trail arrow."],
    ["v1.7", "Hero Intro & BGM", "Added full-body 16-bit hero cutscene (once per tab session) and low-volume looping Night Shade 8-bit soundtrack."],
    ["v1.0", "Village Launch", "Built 5 explorable locations, custom pixel sprite, interiors with 10 cat breeds, Day/Dusk/Night modes, Rain/Thunder SFX & A* movement."],
  ];
  return `
    <div class="changelog-list">
      ${entries.map(([ver, title, desc]) => `
        <div class="changelog-item">
          <span class="cl-ver">${ver}</span>
          <div>
            <strong>${title}</strong>
            <p>${desc}</p>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

// Client-side SQL filter + RAG cosine-overlap simulator
export function mountQueryLab(containerEl) {
  if (!containerEl) return;
  containerEl.innerHTML = `
    <div class="lab-grid">
      <div class="rpg-card">
        <p class="rpg-label">MINI SQL RUNNER (PROJECTS &amp; SKILLS)</p>
        <div class="lab-presets">
          <button type="button" class="filter-pill" data-sql="SELECT * FROM projects WHERE tech LIKE 'Python'">Python projects</button>
          <button type="button" class="filter-pill" data-sql="SELECT * FROM projects WHERE tech LIKE 'PostgreSQL'">PostgreSQL</button>
          <button type="button" class="filter-pill" data-sql="SELECT * FROM skills">All skills</button>
        </div>
        <div style="display:flex;gap:6px;margin:8px 0;">
          <input type="text" id="sqlInput" class="lab-input" value="SELECT * FROM projects WHERE tech LIKE 'Python'">
          <button type="button" class="rpg-btn is-small" id="sqlRunBtn">RUN</button>
        </div>
        <pre class="cs-code-block" id="sqlOutput" style="min-height:92px;"></pre>
      </div>
      <div class="rpg-card">
        <p class="rpg-label">RAG RETRIEVAL SIMULATOR (LUMORA DEMO)</p>
        <p class="rpg-text" style="margin:0 0 6px;font-size:12px;">Type a keyword to rank project chunks by token overlap:</p>
        <div style="display:flex;gap:6px;margin-bottom:8px;">
          <input type="text" id="ragInput" class="lab-input" value="encryption signatures offline" placeholder="e.g. vector pdf citations">
          <button type="button" class="rpg-btn is-small" id="ragRunBtn">RANK</button>
        </div>
        <div id="ragOutput" class="tradeoff-list"></div>
      </div>
    </div>
  `;

  const sqlIn = containerEl.querySelector("#sqlInput");
  const sqlOut = containerEl.querySelector("#sqlOutput");
  const ragIn = containerEl.querySelector("#ragInput");
  const ragOut = containerEl.querySelector("#ragOutput");

  const runSql = () => {
    const q = (sqlIn.value || "").trim();
    const low = q.toLowerCase();
    if (low.includes("from skills")) {
      const rows = SKILL_CATEGORIES.map((c) => `${c.title.padEnd(14)} | ${c.items.join(", ")}`);
      sqlOut.textContent = `rows: ${rows.length}\n` + rows.join("\n");
      return;
    }
    let filtered = PROJECTS;
    const likeMatch = q.match(/like\s+['"]%?([^'"]+)%?['"]/i);
    if (likeMatch) {
      const needle = likeMatch[1].toLowerCase();
      filtered = PROJECTS.filter((p) =>
        [p.title, p.type, p.summary, ...p.technologies].join(" ").toLowerCase().includes(needle)
      );
    }
    sqlOut.textContent = filtered.length
      ? `rows: ${filtered.length}\n` + filtered.map((p) => `${p.title.padEnd(8)} | ${p.type} | [${p.technologies.join(", ")}]`).join("\n")
      : "0 rows returned.";
  };

  const runRag = () => {
    const queryTokens = (ragIn.value || "").toLowerCase().split(/\W+/).filter((t) => t.length > 1);
    const ranked = PROJECTS.map((p) => {
      const doc = `${p.title} ${p.type} ${p.summary} ${p.highlights.join(" ")} ${p.technologies.join(" ")}`.toLowerCase();
      const docTokens = new Set(doc.split(/\W+/));
      const hits = queryTokens.filter((t) => docTokens.has(t));
      const sim = queryTokens.length ? hits.length / Math.sqrt(queryTokens.length * Math.max(1, Math.min(8, docTokens.size))) : 0;
      return { p, score: Math.min(0.99, sim * 1.4), hits };
    }).sort((a, b) => b.score - a.score);

    const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
    ));
    ragOut.innerHTML = ranked.map((r) => `
      <div class="tradeoff-item" style="padding:7px 10px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;">
          <strong>${esc(r.p.title)}</strong>
          <span style="font-family:var(--font-pixel);font-size:7px;color:#315c43;">SCORE ${r.score.toFixed(2)}</span>
        </div>
        <p style="margin:2px 0 0;font-size:11px;">Matched: ${r.hits.length ? esc(r.hits.join(", ")) : "none"}</p>
      </div>
    `).join("");
  };

  containerEl.querySelectorAll("[data-sql]").forEach((btn) => {
    btn.addEventListener("click", () => { sqlIn.value = btn.dataset.sql; runSql(); });
  });
  containerEl.querySelector("#sqlRunBtn")?.addEventListener("click", runSql);
  containerEl.querySelector("#ragRunBtn")?.addEventListener("click", runRag);
  runSql();
  runRag();
}
