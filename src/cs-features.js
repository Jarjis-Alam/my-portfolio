// CS Student Engineering Features for THE PIXELVERSE
// 1. Interactive Linux Terminal Shell (`~ / jarjis`)
// 2. Real Engineering Concept Code Snippets per Project
// 3. Interactive Tech-Stack Dependency Graph (Skill <-> Project)
// 4. Live GitHub Language Breakdown Bar (from public GitHub API)
// 5. Core CS Coursework Card (grounded in resume & verified certificates)
// 6. DevTools Console (F12) ASCII Greeting

import { CERTIFICATES, EXPERIENCE, PLAYER, PROJECTS, SKILL_CATEGORIES } from "./data.js?v=2";

const PROJECT_SNIPPETS = {
  meshpay: {
    lang: "Java · RSA-PSS + Replay Guard",
    code: `// Verify offline signed payment instruction before ledger reconciliation
boolean verifyAndSettle(SignedPacket pkt, PublicKey senderKey) {
  if (seenNonces.contains(pkt.nonce())) return false; // replay guard
  Signature sig = Signature.getInstance("RSASSA-PSS");
  sig.initVerify(senderKey);
  sig.update(pkt.payloadBytes());
  if (!sig.verify(pkt.signature())) return false;
  seenNonces.add(pkt.nonce());
  return ledger.recordIdempotent(pkt.txId(), pkt.decryptedPayload());
}`,
  },
  vortex: {
    lang: "Python · Bencode & Peer Handshake",
    code: `# BitTorrent protocol handshake message (68 bytes)
def build_handshake(info_hash: bytes, peer_id: bytes) -> bytes:
    pstr = b"BitTorrent protocol"
    return (
        bytes([len(pstr)]) + pstr + (b"\\x00" * 8)
        + info_hash + peer_id
    )

def has_piece(bitfield: bytes, index: int) -> bool:
    byte_idx, bit_offset = divmod(index, 8)
    return bool(bitfield[byte_idx] & (1 << (7 - bit_offset)))`,
  },
  nexora: {
    lang: "Python · FastAPI Server-Side Grading",
    code: `# Timed assessment grading & weak-area detection
def grade_attempt(answers: dict[str, str], key: dict[str, dict]):
    correct = 0
    topic_misses: dict[str, int] = {}
    for qid, meta in key.items():
        if answers.get(qid) == meta["answer"]:
            correct += 1
        else:
            topic = meta["topic"]
            topic_misses[topic] = topic_misses.get(topic, 0) + 1
    score = round((correct / max(1, len(key))) * 100, 1)
    return {"score": score, "weak_topics": sorted(topic_misses, key=topic_misses.get, reverse=True)}`,
  },
  lumora: {
    lang: "SQL · pgvector Semantic Retrieval (RAG)",
    code: `-- Top-K semantic chunk retrieval for contextual PDF Q&A
SELECT chunk_id, page_number, content,
       1 - (embedding <=> $1::vector) AS similarity
FROM document_chunks
WHERE document_id = $2
ORDER BY embedding <=> $1::vector
LIMIT 5;`,
  },
};

export function renderCodeSnippetHTML(projectId) {
  const sn = PROJECT_SNIPPETS[projectId];
  if (!sn) return `<p class="rpg-text">No code snippet available.</p>`;
  const esc = sn.code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `
    <p class="rpg-label">${sn.lang}</p>
    <pre class="cs-code-block"><code>${esc}</code></pre>
    <p class="rpg-text" style="margin:8px 0 0;font-size:11px;">Illustrative core concept snippet matching ${projectId.toUpperCase()}'s verified architecture.</p>
  `;
}

export function renderCourseworkHTML() {
  const courses = [
    "Data Structures & Algorithms",
    "Object-Oriented Programming",
    "Database Management Systems (SQL / PostgreSQL)",
    "Computer Networks & Protocols",
    "Cyber Security & System Security",
    "Information Theory",
    "Python Computing & Scripting",
    "AI Retrieval & Applied LLMs (RAG)",
  ];
  return `
    <div class="rpg-card">
      <p class="rpg-label">CORE CS FOUNDATIONS &amp; COURSEWORK</p>
      <p class="rpg-text" style="margin-top:0;">${PLAYER.education.degree} · ${PLAYER.education.institution} (CGPA ${PLAYER.education.cgpa})</p>
      <ul class="rpg-chip-list">
        ${courses.map((c) => `<li>${c}</li>`).join("")}
      </ul>
      <p class="rpg-label" style="margin-top:14px;">VERIFIED SECURITY &amp; CS CERTIFICATES</p>
      <ul class="rpg-bullet-list">
        ${CERTIFICATES.map((c) => `<li><a href="${c.url}" target="_blank" rel="noopener noreferrer">${c.title} ↗</a> (${c.date})</li>`).join("")}
      </ul>
    </div>
  `;
}

// Interactive Skill <-> Project Dependency Graph
export function mountSkillGraph(containerEl, onOpenProject) {
  if (!containerEl) return;
  const skills = [
    { id: "Java", links: ["meshpay"] },
    { id: "Cryptography", links: ["meshpay"] },
    { id: "Python", links: ["vortex", "nexora", "lumora"] },
    { id: "Networking", links: ["vortex"] },
    { id: "React", links: ["nexora"] },
    { id: "FastAPI", links: ["nexora", "lumora"] },
    { id: "PostgreSQL", links: ["nexora", "lumora"] },
    { id: "pgvector / RAG", links: ["lumora"] },
  ];

  containerEl.innerHTML = `
    <p class="rpg-text" style="margin-top:0;">Hover or click a technology to highlight the projects that use it.</p>
    <div class="sg-grid">
      <div class="sg-col">
        <p class="rpg-label">SKILLS</p>
        ${skills.map((s) => `<button type="button" class="sg-node sg-skill" data-skill="${s.id}" data-links="${s.links.join(",")}">${s.id}</button>`).join("")}
      </div>
      <div class="sg-col">
        <p class="rpg-label">PROJECTS</p>
        ${PROJECTS.map((p) => `<button type="button" class="sg-node sg-proj" data-proj="${p.id}" style="border-left:4px solid ${p.accent};"><strong>${p.title}</strong><small>${p.type}</small></button>`).join("")}
      </div>
    </div>
  `;

  const skillBtns = containerEl.querySelectorAll(".sg-skill");
  const projBtns = containerEl.querySelectorAll(".sg-proj");

  const highlight = (activeLinks, activeSkillBtn) => {
    skillBtns.forEach((b) => b.classList.toggle("is-lit", b === activeSkillBtn));
    projBtns.forEach((p) => p.classList.toggle("is-lit", activeLinks.includes(p.dataset.proj)));
  };

  skillBtns.forEach((btn) => {
    const links = btn.dataset.links.split(",");
    btn.addEventListener("pointerenter", () => highlight(links, btn));
    btn.addEventListener("click", () => highlight(links, btn));
  });

  projBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PROJECTS.find((x) => x.id === btn.dataset.proj);
      if (p && onOpenProject) onOpenProject(p);
    });
  });
}

// Live GitHub Language Breakdown Bar (cached in sessionStorage for 10 min)
export async function mountLanguageBar(containerEl) {
  if (!containerEl) return;
  containerEl.innerHTML = `<p class="rpg-text" style="margin:0;font-size:11px;">Loading language breakdown from GitHub...</p>`;
  const colors = {
    Python: "#69B7D8",
    Java: "#E58B50",
    JavaScript: "#F5D16B",
    TypeScript: "#8C72BC",
    HTML: "#D95757",
    CSS: "#64A85C",
    C: "#8D99A8",
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
  ));
  const cacheKey = "pv_gh_langs_v1";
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
      const res = await fetch("https://api.github.com/users/Jarjis-Alam/repos?per_page=30");
      if (!res.ok) throw new Error("API error");
      repos = await res.json();
      if (!Array.isArray(repos)) throw new Error("Invalid API payload");
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: repos }));
      } catch {}
    }
    const counts = {};
    let total = 0;
    for (const r of repos) {
      if (!r?.language) continue;
      counts[r.language] = (counts[r.language] || 0) + 1;
      total++;
    }
    if (!total) throw new Error("No languages");
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    containerEl.innerHTML = `
      <div class="lang-bar" aria-label="GitHub repository language distribution">
        ${entries.map(([lang, n]) => `<span style="width:${((n / total) * 100).toFixed(1)}%;background:${colors[lang] || "#9FB0C8"};" title="${esc(lang)}: ${Number(n) || 0} repos"></span>`).join("")}
      </div>
      <div class="lang-legend">
        ${entries.map(([lang, n]) => `<span><i style="background:${colors[lang] || "#9FB0C8"};"></i>${esc(lang)} ${Math.round((n / total) * 100)}%</span>`).join("")}
      </div>
    `;
  } catch {
    containerEl.innerHTML = `<p class="rpg-text" style="margin:0;font-size:11px;">Offline — explore languages on <a href="${esc(PLAYER.githubProfile)}" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>`;
  }
}

// Interactive Linux Terminal Shell (`~ / jarjis`)
export function mountTerminal(containerEl, { onOpenProject, onClose, audio }) {
  if (!containerEl) return () => {};
  containerEl.innerHTML = `
    <div class="term-shell">
      <div class="term-out" id="termOut" aria-live="polite"></div>
      <div class="term-in-row">
        <span class="term-prompt">jarjis@pixelverse:~$</span>
        <input type="text" id="termInput" autocomplete="off" spellcheck="false" placeholder="type 'help'..." aria-label="Terminal command input">
      </div>
    </div>
  `;

  const out = containerEl.querySelector("#termOut");
  const input = containerEl.querySelector("#termInput");

  const print = (text, cls = "") => {
    const line = document.createElement("div");
    line.className = `term-line ${cls}`;
    line.textContent = text;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  };

  print("Welcome to JarjisOS v1.0 (THE PIXELVERSE Shell)", "term-hi");
  print("Type 'help' to list available commands.");

  const runCmd = (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    print(`jarjis@pixelverse:~$ ${cmd}`, "term-cmd");
    const [name, ...args] = cmd.toLowerCase().split(/\s+/);
    const arg = args.join(" ");

    if (name === "help") {
      print("Commands: help, whoami, ls, cat about.txt, projects, open <name>, skills, certs, resume, github, linkedin, contact, clear, exit");
    } else if (name === "whoami") {
      print(`${PLAYER.name} — ${PLAYER.role} | ${PLAYER.education.institution}`);
    } else if (name === "ls") {
      print("about.txt   projects/   skills/   experience/   certificates.log   resume.pdf");
    } else if (name === "cat" && (arg === "about.txt" || !arg)) {
      print(PLAYER.intro);
      print(PLAYER.bio);
    } else if (name === "projects") {
      PROJECTS.forEach((p) => print(`- ${p.id.padEnd(8)} : ${p.title} — ${p.type}`));
      print("Tip: run 'open meshpay' (or vortex / nexora / lumora).");
    } else if (name === "open") {
      const p = PROJECTS.find((x) => x.id === arg || x.title.toLowerCase() === arg);
      if (p) {
        audio?.playConfirm?.();
        onOpenProject?.(p);
      } else {
        print(`open: '${arg}' not found. Try: meshpay, vortex, nexora, lumora`);
      }
    } else if (name === "skills") {
      SKILL_CATEGORIES.forEach((c) => print(`[${c.title}] ${c.items.join(", ")}`));
    } else if (name === "certs") {
      CERTIFICATES.forEach((c) => print(`- ${c.title} (${c.date})`));
    } else if (name === "experience") {
      EXPERIENCE.forEach((e) => print(`${e.org} — ${e.role} (${e.period})`));
    } else if (name === "resume") {
      window.open("./assets/Munshi_Jarjis_Alam_Resume.pdf", "_blank", "noopener,noreferrer");
      print("Opened Munshi_Jarjis_Alam_Resume.pdf");
    } else if (name === "github") {
      window.open(PLAYER.githubProfile, "_blank", "noopener,noreferrer");
      print(PLAYER.githubProfile);
    } else if (name === "linkedin") {
      window.open(PLAYER.linkedinProfile, "_blank", "noopener,noreferrer");
      print(PLAYER.linkedinProfile);
    } else if (name === "contact") {
      print(`Email: ${PLAYER.contactEmail}`);
      print(`GitHub: ${PLAYER.githubProfile}`);
      print(`LinkedIn: ${PLAYER.linkedinProfile}`);
    } else if (name === "clear") {
      out.innerHTML = "";
    } else if (name === "exit") {
      onClose?.();
    } else {
      print(`command not found: ${name}. Type 'help'.`);
    }
  };

  const onKey = (e) => {
    e.stopPropagation(); // Keep WASD/arrows from moving Jarjis while typing!
    if (e.key === "Enter") {
      audio?.playSelect?.();
      runCmd(input.value);
      input.value = "";
    } else if (e.key === "Escape") {
      onClose?.();
    }
  };
  input.addEventListener("keydown", onKey);
  setTimeout(() => input.focus(), 40);

  return () => {
    input.removeEventListener("keydown", onKey);
  };
}

// DevTools Console (F12) ASCII greeting for curious engineers & recruiters
export function printDevConsoleBanner() {
  try {
    console.log(
      "%c  THE PIXELVERSE  %c  Munshi Jarjis Alam  ",
      "background:#17243A;color:#F5D16B;font-weight:bold;padding:4px 8px;border:2px solid #F5D16B;",
      "background:#F5D16B;color:#101928;font-weight:bold;padding:4px 8px;"
    );
    console.log(
      "Hey curious engineer! Press ` (backtick) inside the game to open the interactive terminal shell.\n" +
      `GitHub   : ${PLAYER.githubProfile}\n` +
      `LinkedIn : ${PLAYER.linkedinProfile}\n` +
      `Email    : ${PLAYER.contactEmail}\n` +
      "Resume   : ./assets/Munshi_Jarjis_Alam_Resume.pdf"
    );
  } catch {
    // Ignore console restrictions
  }
}
