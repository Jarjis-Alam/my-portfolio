// Verified resume content, locations, projects, experience, skills, and certificates
// Primary source of truth: Munshi Jarjis Alam's provided resume.
// Phone number intentionally omitted from public-facing portfolio.

export const PLAYER = {
  name: "MUNSHI JARJIS ALAM",
  shortName: "JARJIS ALAM",
  tag: "JARJIS.EXE",
  role: "Creative Developer & Designer",
  tagline: "Designer. Developer. Explorer.",
  intro: "I build digital experiences at the intersection of software engineering, AI and visual design.",
  bio: "I'm Munshi Jarjis Alam, a Computer Science & Technology undergraduate at the Institute of Engineering & Management, Kolkata. I work across software engineering, AI systems, backend architecture, and visual design.",
  approach: "I focus on building practical, well-structured software that pairs sound engineering fundamentals—security, networking, data modeling, and retrieval—with thoughtful visual craft and clear interfaces.",
  education: {
    institution: "Institute of Engineering & Management, Kolkata",
    degree: "B.Tech in Computer Science & Technology",
    cgpa: "8.2/10",
    period: "August 2024 – Present",
  },
  interests: [
    "Software Engineering & Backend Systems",
    "AI, RAG & Semantic Search",
    "Networking & Applied Cryptography",
    "Visual Design & Interactive Interfaces",
  ],
  contactEmail: "jarjisalam19@gmail.com",
  githubProfile: "https://github.com/Jarjis-Alam",
  linkedinProfile: "https://linkedin.com/in/jarjisalam/",
  socials: [
    {
      label: "GitHub",
      handle: "github.com/Jarjis-Alam",
      url: "https://github.com/Jarjis-Alam",
    },
    {
      label: "LinkedIn",
      handle: "linkedin.com/in/jarjisalam",
      url: "https://linkedin.com/in/jarjisalam/",
    },
  ],
};

export const LOCATIONS = [
  {
    id: "hometown",
    code: "01",
    name: "HOMETOWN",
    section: "About",
    npc: "Village Keeper",
    shortLabel: "About",
    greeting: "Welcome to Hometown. Here lies the character profile and academic record.",
    color: "#E58B50",
    x: 6, y: 5, w: 6, h: 5,
    doorX: 8.5, doorY: 10.6,
    interactRadius: 2.3,
    achievement: {
      id: "visit_hometown",
      title: "Home Sweet Pixels",
      desc: "Discovered Hometown (About)",
    },
  },
  {
    id: "forge",
    code: "02",
    name: "CREATIVE FORGE",
    section: "Projects",
    npc: "Master Builder",
    shortLabel: "Projects",
    greeting: "Welcome to the Creative Forge. Inspect the four active engineering workstations.",
    color: "#F5D16B",
    x: 28, y: 5, w: 6, h: 5,
    doorX: 30.5, doorY: 10.6,
    interactRadius: 2.3,
    achievement: {
      id: "visit_forge",
      title: "Into the Forge",
      desc: "Discovered Creative Forge (Projects)",
    },
  },
  {
    id: "guild",
    code: "03",
    name: "GUILD HALL",
    section: "Experience",
    npc: "Guild Archivist",
    shortLabel: "Experience",
    greeting: "The hall preserves completed guild quests and verified certificates.",
    color: "#8C72BC",
    x: 6, y: 16, w: 6, h: 5,
    doorX: 8.5, doorY: 21.6,
    interactRadius: 2.3,
    achievement: {
      id: "visit_guild",
      title: "Hall of Practice",
      desc: "Discovered Guild Hall (Experience)",
    },
  },
  {
    id: "inventory",
    code: "04",
    name: "INVENTORY ROOM",
    section: "Skills",
    npc: "Item Keeper",
    shortLabel: "Skills",
    greeting: "Equipped languages, frameworks, AI tools, and creative instruments.",
    color: "#69B7D8",
    x: 28, y: 16, w: 6, h: 5,
    doorX: 30.5, doorY: 21.6,
    interactRadius: 2.3,
    achievement: {
      id: "visit_inventory",
      title: "Fully Equipped",
      desc: "Discovered Inventory Room (Skills)",
    },
  },
  {
    id: "questboard",
    code: "05",
    name: "QUEST BOARD",
    section: "Contact",
    npc: "Town Herald",
    shortLabel: "Contact",
    greeting: "Open to collaborations and software/design opportunities. Send a message below.",
    color: "#64A85C",
    x: 18, y: 18, w: 4, h: 3,
    doorX: 20, doorY: 21.4,
    interactRadius: 2.5,
    achievement: {
      id: "visit_questboard",
      title: "Call to Adventure",
      desc: "Discovered Quest Board (Contact)",
    },
  },
];

export const PROJECTS = [
  {
    id: "meshpay",
    title: "MESHPAY",
    type: "Offline Payment & Reconciliation System",
    period: "September 2026 – Present",
    theme: "meshpay",
    accent: "#E58B50",
    summary:
      "Experimental offline payment prototype enabling peer-to-peer exchange of signed payment instructions between nearby devices using Multipeer Connectivity.",
    technologies: ["Java", "Spring Boot", "Cryptography"],
    highlights: [
      "Experimental offline payment prototype with peer-to-peer exchange of signed payment instructions via Multipeer Connectivity.",
      "Implemented RSA-PSS digital signatures, AES-GCM encryption, packet replay protection, and idempotent payment submission.",
      "Built a Spring Boot backend for payment validation, account authorization, transaction processing, and reconciliation with automated tests.",
    ],
    url: "https://github.com/Jarjis-Alam/upimesh",
  },
  {
    id: "vortex",
    title: "VORTEX",
    type: "BitTorrent Client",
    period: "July 2026 – Present",
    theme: "vortex",
    accent: "#69B7D8",
    summary:
      "A Python BitTorrent client implementing core peer-to-peer protocol parsing, tracker communication, and distributed piece transfer.",
    technologies: ["Python", "Networking"],
    highlights: [
      "Implemented bencode decoding, torrent metadata parsing, tracker communication, peer discovery, and peer handshakes.",
      "Built core P2P protocol workflows including bitfield processing, peer state management, piece requests, and piece and block data transfer.",
      "Debugged real-world peer connections, timeouts, and protocol messages for network-level distributed file transfer.",
    ],
    url: null,
  },
  {
    id: "nexora",
    title: "NEXORA",
    type: "Placement Readiness Platform",
    period: "August 2026 – Present",
    theme: "nexora",
    accent: "#8C72BC",
    summary:
      "A full-stack placement preparation platform featuring timed mock tests, server-side grading, analytics, and readiness scoring.",
    technologies: ["React", "FastAPI", "PostgreSQL"],
    highlights: [
      "Built a persistent test engine with timed assessments, autosave, question navigation, review marking, and server-side grading.",
      "Developed performance analytics, readiness scoring, and weak-area detection.",
      "Covered subject/topic-level analysis across Aptitude, DSA, DBMS, OS, CN, OOP, and SQL.",
    ],
    url: null,
  },
  {
    id: "lumora",
    title: "LUMORA",
    type: "AI Research Workspace",
    period: "July 2026 – Present",
    theme: "lumora",
    accent: "#64A85C",
    summary:
      "An AI-powered document intelligence platform for contextual PDF conversations using semantic search and retrieval-augmented generation.",
    technologies: ["Python", "FastAPI", "PostgreSQL", "pgvector", "RAG"],
    highlights: [
      "Implemented text extraction, document chunking, embeddings, and vector-based retrieval for context-aware responses.",
      "Enabled contextual PDF conversations powered by semantic search and retrieval-augmented generation (RAG).",
      "Added research tools including document summaries, citations, flashcards, quizzes, and knowledge exploration.",
    ],
    url: null,
  },
];

export const EXPERIENCE = [
  {
    badge: "COMPLETED QUEST",
    role: "Graphics Designer Intern",
    org: "Exions Tech",
    period: "June 2025 – August 2025",
    certificateUrl:
      "https://www.linkedin.com/posts/jarjisalam_im-thrilled-to-share-that-ive-successfully-activity-7357074043725885440-YLg5?utm_source=share&utm_medium=member_desktop&rcm=ACoAAFSHX0AB4nhkd0XbDFzryLilpX_0A7EtQSc",
    responsibilities: [
      "Designed graphics and digital assets for social media, marketing campaigns, and branding using Photoshop, Illustrator, and Figma.",
      "Collaborated with marketing and content teams to deliver design solutions aligned with campaign and brand requirements.",
    ],
    tools: ["Photoshop", "Illustrator", "Figma"],
  },
];

export const CERTIFICATES = [
  {
    title: "The Joy of Computing using Python",
    date: "October 2025",
    url: "https://drive.google.com/file/d/1elt88EcYlwo8jTODSrlsdyldzuvH_ld0/view?usp=sharing",
  },
  {
    title: "Cyber Security Fundamentals",
    date: "October 2025",
    url: "https://www.coursera.org/account/accomplishments/verify/KI1DH4VJI6RN",
  },
  {
    title: "Advanced System Security Topics",
    date: "November 2025",
    url: "https://www.coursera.org/account/accomplishments/verify/4AEYSD3FISWY",
  },
  {
    title: "Information Theory",
    date: "March 2026",
    url: "https://www.coursera.org/account/accomplishments/verify/BL81B99K3Y5I",
  },
];

// Organized cleanly with NO arbitrary skill levels or proficiency percentages
export const SKILL_CATEGORIES = [
  {
    category: "Programming",
    items: ["Python", "Java", "C", "JavaScript", "TypeScript", "SQL"],
  },
  {
    category: "Frontend",
    items: ["React", "Next.js", "Tailwind CSS"],
  },
  {
    category: "Backend",
    items: ["FastAPI", "Node.js"],
  },
  {
    category: "Databases",
    items: ["PostgreSQL", "pgvector", "Drizzle ORM"],
  },
  {
    category: "AI / ML",
    items: ["LLMs", "RAG", "Semantic Search", "Embeddings", "Scikit-learn"],
  },
  {
    category: "Tools",
    items: ["Git", "GitHub", "Jupyter", "VS Code", "IntelliJ IDEA"],
  },
  {
    category: "Creative Tools",
    items: ["Photoshop", "Illustrator", "Figma", "Canva"],
  },
];
