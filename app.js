const STRENGTHS = [
  { title: "Problem Solving", desc: "Logical thinking, algorithmic problem-solving, and structured debugging." },
  { title: "Analytical Thinking", desc: "Data analysis, critical evaluation, and evidence-backed technical decisions." },
  { title: "AI / ML Development", desc: "Deep learning architectures, model pipelines, evaluation, and XAI." },
  { title: "Software Development", desc: "Python engineering, FastAPI REST services, and clean frontend UX." },
  { title: "Database Management", desc: "Relational modeling, SQL queries, MySQL, and SQLite persistence." },
  { title: "Team Collaboration", desc: "Adaptable communicator shaped by rapid 24-hour hackathon builds." },
];

const SKILLS = [
  { group: "Programming Languages", items: ["Python", "C", "C++", "SQL"] },
  { group: "Core Computer Science", items: ["DSA", "OOP", "Problem Solving"] },
  { group: "AI & Machine Learning", items: ["Machine Learning", "Deep Learning", "NLP", "Transformers", "Explainable AI", "CNN"] },
  { group: "Deep Learning Architectures", items: ["U-Net", "U-Net++", "ResNet-18", "PyTorch"] },
  { group: "Backend & APIs", items: ["FastAPI", "REST APIs", "WebSockets", "HTTP", "JSON"] },
  { group: "Databases & Tooling", items: ["MySQL", "SQLite", "Git", "GitHub", "VS Code", "Postman", "Streamlit"] },
];

const PROJECTS = [
  {
    id: "smilix-dental",
    title: "Smilix Dental — Multispeciality Hospital Website",
    category: "ui-ux",
    categoryLabel: "UI / UX · Healthcare",
    cover: "linear-gradient(135deg, #0B1F33 0%, #087F8C 60%, #C9A96E 100%)",
    badge: "Live + Figma",
    summary: "Responsive Desktop & Mobile website, interactive Figma prototype, Admin Dashboard, and RLS-secured Supabase booking system for Smilix Dental, Navalur, Chennai.",
    highlights: [
      "Designed complete Desktop (1440px) & Mobile (390px) UI/UX in Figma with Royal Navy (#0B1F33), Champagne Gold (#C9A96E), Ivory (#FAF9F6), and Teal (#087F8C) tokens.",
      "Integrated Supabase PostgreSQL with Row Level Security (RLS), Staff Admin Dashboard, WhatsApp (+91 75503 26555), and Call Now.",
      "Includes 8 dental treatments, Dr. Nivedha's Clinical Director profile, real clinic photography, and interactive prototype flow.",
    ],
    tags: ["Figma", "HTML/CSS/JS", "Supabase RLS", "UI/UX", "Responsive"],
    live: "https://nkumarnaveen2005-blip.github.io/smilix-dental-hospital/",
    repo: "https://github.com/nkumarnaveen2005-blip/smilix-dental-hospital",
  },
  {
    id: "echo-lv-xai",
    title: "ECHO-LV-XAI — Cardiac Segmentation & XAI",
    category: "ai-ml",
    categoryLabel: "AI / ML Research",
    cover: "linear-gradient(135deg, #1e1b4b 0%, #4338ca 52%, #06b6d4 100%)",
    badge: "Flagship",
    summary: "Explainable echocardiography analysis pipeline combining U-Net / U-Net++ Left Ventricular segmentation with ResNet-18 classification.",
    highlights: [
      "Implemented U-Net and U-Net++ architectures for Left Ventricular (LV) segmentation on echocardiography images.",
      "Built a ResNet-18 classification pipeline comparing full-image, cropped ROI, and masked-image inputs.",
      "Integrated Explainable AI (XAI) techniques to interpret predictions and improve clinical transparency.",
    ],
    tags: ["PyTorch", "U-Net++", "ResNet-18", "XAI", "Streamlit"],
    repo: "https://github.com/nkumarnaveen2005-blip",
  },
  {
    id: "drishtix-ax",
    title: "Drishtix AX (drishtix_AI)",
    category: "ai-ml",
    categoryLabel: "AI / ML",
    cover: "linear-gradient(135deg, #0c4a6e 0%, #0284c7 55%, #34d399 100%)",
    badge: "GitHub",
    summary: "AI-based application focused on solving real-world problems through intelligent data processing and modern ML workflows.",
    highlights: [
      "Applied Python, data processing, and AI/ML modeling concepts to build practical application features.",
      "Published source repository on GitHub under nkumarnaveen2005-blip/drishtix_AI.",
    ],
    tags: ["Python", "AI / ML", "Data Processing"],
    repo: "https://github.com/nkumarnaveen2005-blip/drishtix_AI",
  },
  {
    id: "ai-study-assistant",
    title: "AI Study Assistant",
    category: "full-stack",
    categoryLabel: "Full-Stack",
    cover: "linear-gradient(135deg, #312e81 0%, #7c3aed 55%, #ec4899 100%)",
    badge: "FastAPI",
    summary: "Intelligent study companion with Summarizer, Quiz Generator, Study Planner, and Progress Tracker backed by FastAPI and SQLite.",
    highlights: [
      "Designed modular REST APIs with FastAPI for study summaries, quiz generation, and progress tracking.",
      "Persisted structured learning data using SQLite for reliable session continuity.",
    ],
    tags: ["FastAPI", "REST API", "SQLite", "AI"],
    repo: "https://github.com/nkumarnaveen2005-blip",
  },
  {
    id: "gradeflow-pro",
    title: "GradeFlow Pro — CGPA Analytics",
    category: "full-stack",
    categoryLabel: "Full-Stack",
    cover: "linear-gradient(135deg, #064e3b 0%, #059669 55%, #a3e635 100%)",
    badge: "Bootcamp",
    summary: "GPA/CGPA calculator and semester-wise academic performance analytics built during the Takshashila University & Xebia AIML Bootcamp.",
    highlights: [
      "Implemented accurate grade processing and semester-wise cumulative GPA calculations.",
      "Delivered an interactive JavaScript results interface for quick academic insight.",
    ],
    tags: ["JavaScript", "Analytics", "UI"],
    live: "https://nkumarnaveen2005-blip.github.io/boot-camp-cgpa/",
    repo: "https://github.com/nkumarnaveen2005-blip/boot-camp-cgpa",
  },
  {
    id: "canvasflow",
    title: "CanvasFlow — Collaborative Design Tool",
    category: "ui-ux",
    categoryLabel: "UI / UX · Advanced",
    cover: "linear-gradient(135deg, #1e293b 0%, #6366f1 55%, #ec4899 100%)",
    badge: "ProjectHub #92",
    summary: "Figma-inspired infinite canvas with real-time WebSocket multiplayer cursors, layers panel, properties inspector, and SVG/PNG export.",
    highlights: [
      "Built 9 interactive tools (Frame, Rect, Ellipse, Line, Text, Sticky, Pencil, Select, Hand) with grid snapping.",
      "Added FastAPI WebSocket room sync with throttled cursors (~22fps), room isolation, and pytest verification.",
      "Includes dark/light studio theme toggle and multi-tab BroadcastChannel fallback.",
    ],
    tags: ["WebSockets", "SVG Canvas", "FastAPI", "UI/UX"],
    live: "https://nkumarnaveen2005-blip.github.io/portfolio/demos/canvasflow/",
    repo: "https://github.com/Akash-C17/projecthub/pull/25",
  },
  {
    id: "cinecraft",
    title: "CineCraft — Movie Ticket Booking",
    category: "ui-ux",
    categoryLabel: "UI / UX · Intermediate",
    cover: "linear-gradient(135deg, #451a03 0%, #d97706 55%, #fb7185 100%)",
    badge: "ProjectHub #38",
    summary: "Cinema booking UX featuring multi-facet filtering, curved-screen interactive seat map, promo codes, QR e-tickets, and SQLite persistence.",
    highlights: [
      "Interactive VIP/Prime/Standard seat map with accessible seating indicators and live pricing breakdown.",
      "Atomic double-booking conflict protection (409 Conflict) and cancellation seat release verified by pytest.",
      "Live browser demo runs full booking, promo codes (FIRST10 / CINE20), QR pass, and cancellation via localStorage.",
    ],
    tags: ["FastAPI", "SQLite", "Seat Map UX", "QR Pass"],
    live: "https://nkumarnaveen2005-blip.github.io/portfolio/demos/cinecraft/",
    repo: "https://github.com/Akash-C17/projecthub/pull/24",
  },
  {
    id: "foliocraft",
    title: "FolioCraft — UI/UX Portfolio Builder",
    category: "ui-ux",
    categoryLabel: "UI / UX · Beginner",
    cover: "linear-gradient(135deg, #0f172a 0%, #4f46e5 55%, #a855f7 100%)",
    badge: "ProjectHub #04",
    summary: "Split-pane live portfolio studio with 4 theme presets, font pairings, Desktop/Tablet/Mobile preview, and standalone HTML export.",
    highlights: [
      "Isolated live iframe preview synchronized with one-click standalone HTML/JSON export.",
      "Full keyboard accessibility, inline validation, undo/redo history, and empty states.",
    ],
    tags: ["Design Tokens", "HTML/CSS/JS", "A11y"],
    live: "https://nkumarnaveen2005-blip.github.io/portfolio/demos/foliocraft/",
    repo: "https://github.com/Akash-C17/projecthub/pull/23",
  },
  {
    id: "patient-readmission",
    title: "Patient Readmission Prediction",
    category: "ai-ml",
    categoryLabel: "AI / ML",
    cover: "linear-gradient(135deg, #164e63 0%, #0891b2 55%, #818cf8 100%)",
    badge: "GitHub",
    summary: "Healthcare ML pipeline predicting patient readmission risk from clinical records using Python.",
    highlights: [
      "Structured data preprocessing, modeling, and evaluation workflow for clinical risk prediction.",
      "Open-source repository available on GitHub.",
    ],
    tags: ["Python", "ML", "Healthcare"],
    repo: "https://github.com/nkumarnaveen2005-blip/patient-readmissionprediction",
  },
  {
    id: "fake-news-detection",
    title: "Fake News Detection & Price Bot",
    category: "ai-ml",
    categoryLabel: "NLP",
    cover: "linear-gradient(135deg, #3b0764 0%, #9333ea 55%, #f43f5e 100%)",
    badge: "GitHub",
    summary: "NLP classification project detecting misinformation alongside a product price comparison query chatbot.",
    highlights: [
      "Implemented text preprocessing and NLP query handling pipelines in Python.",
      "Demonstrates practical text understanding for both classification and conversational search.",
    ],
    tags: ["Python", "NLP", "Chatbot"],
    repo: "https://github.com/nkumarnaveen2005-blip/fake-news-detection",
  },
];

let activeFilter = "all";
let searchQuery = "";
let toastTimer = null;

function esc(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2400);
}

function renderStrengths() {
  document.getElementById("strengths-grid").innerHTML = STRENGTHS.map(
    (s) => `<article class="strength-card"><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p></article>`
  ).join("");
}

function renderSkills() {
  document.getElementById("skills-grid").innerHTML = SKILLS.map(
    (g) => `
    <article class="skill-card">
      <h3>${esc(g.group)}</h3>
      <div class="pill-wrap">${g.items.map((i) => `<span class="skill-pill">${esc(i)}</span>`).join("")}</div>
    </article>
  `
  ).join("");
}

function renderProjects() {
  const q = searchQuery.trim().toLowerCase();
  const list = PROJECTS.filter((p) => {
    const matchesCat = activeFilter === "all" || p.category === activeFilter;
    if (!matchesCat) return false;
    if (!q) return true;
    const hay = `${p.title} ${p.summary} ${p.categoryLabel} ${p.tags.join(" ")}`.toLowerCase();
    return hay.includes(q);
  });
  const grid = document.getElementById("projects-grid");
  if (!list.length) {
    grid.innerHTML = `<div class="empty-projects">No projects match "<strong>${esc(searchQuery)}</strong>". Try clearing the search or switching filters.</div>`;
    return;
  }
  grid.innerHTML = list
    .map(
      (p) => `
    <article class="project-card">
      <div class="project-cover" style="background:${p.cover}">
        <span class="cat-tag">${esc(p.categoryLabel)}</span>
        <span class="cat-tag">${esc(p.badge)}</span>
      </div>
      <div class="project-body">
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary)}</p>
        <div class="tag-row">${p.tags.map((t) => `<span class="tech-tag">${esc(t)}</span>`).join("")}</div>
        <div class="project-foot">
          <button type="button" class="link-btn" data-open-project="${p.id}">View Details &rarr;</button>
          <div style="display:flex; gap:12px; align-items:center">
            ${p.live ? `<a class="link-btn" href="${esc(p.live)}" target="_blank" rel="noopener noreferrer">Live &#8599;</a>` : ""}
            <a class="link-btn" href="${esc(p.repo)}" target="_blank" rel="noopener noreferrer">Repo &#8599;</a>
          </div>
        </div>
      </div>
    </article>
  `
    )
    .join("");
}

function openProjectModal(id) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;
  document.getElementById("modal-category").textContent = `${p.categoryLabel} · ${p.badge}`;
  document.getElementById("modal-title").textContent = p.title;
  document.getElementById("modal-body").innerHTML = `
    <p>${esc(p.summary)}</p>
    <ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
    <div class="tag-row" style="margin-bottom:20px">${p.tags.map((t) => `<span class="tech-tag">${esc(t)}</span>`).join("")}</div>
    <div style="display:flex; gap:10px; justify-content:flex-end">
      <button type="button" class="btn btn-outline btn-sm" id="modal-cancel">Close</button>
      ${p.live ? `<a class="btn btn-outline btn-sm" href="${esc(p.live)}" target="_blank" rel="noopener noreferrer">Live Demo &#8599;</a>` : ""}
      <a class="btn btn-primary btn-sm" href="${esc(p.repo)}" target="_blank" rel="noopener noreferrer">Open Repository &#8599;</a>
    </div>
  `;
  document.getElementById("project-modal").hidden = false;
  document.getElementById("modal-cancel").addEventListener("click", closeModal);
}

function closeModal() {
  document.getElementById("project-modal").hidden = true;
}

function openResumeModal() {
  document.getElementById("resume-modal").hidden = false;
}

function closeResumeModal() {
  document.getElementById("resume-modal").hidden = true;
}

/* Events */
document.querySelector(".filter-bar").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-filter]");
  if (!btn) return;
  activeFilter = btn.dataset.filter;
  document.querySelectorAll(".filter-pill").forEach((b) => {
    const active = b === btn;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-selected", String(active));
  });
  renderProjects();
});

document.getElementById("projects-grid").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-open-project]");
  if (btn) openProjectModal(btn.dataset.openProject);
});

document.getElementById("project-search").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderProjects();
});

document.getElementById("btn-open-resume").addEventListener("click", openResumeModal);
document.getElementById("btn-hero-resume").addEventListener("click", openResumeModal);
document.getElementById("resume-close").addEventListener("click", closeResumeModal);
document.getElementById("btn-modal-print").addEventListener("click", () => window.print());
document.getElementById("resume-modal").addEventListener("click", (e) => {
  if (e.target.id === "resume-modal") closeResumeModal();
});

document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("project-modal").addEventListener("click", (e) => {
  if (e.target.id === "project-modal") closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
    closeResumeModal();
  }
});

const backTopBtn = document.getElementById("back-to-top");
backTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
window.addEventListener("scroll", () => {
  backTopBtn.hidden = window.scrollY < 420;
  const sections = ["about", "skills", "projects", "experience", "contact"];
  let current = "";
  for (const id of sections) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= 140) current = id;
  }
  document.querySelectorAll(".nav-links a").forEach((a) => {
    a.classList.toggle("is-active", a.getAttribute("href") === `#${current}`);
  });
}, { passive: true });

document.getElementById("theme-toggle").addEventListener("click", (e) => {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  e.currentTarget.innerHTML = next === "dark" ? "&#9728;" : "&#9790;";
});

document.getElementById("btn-copy-email").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("nkumarnaveen2005@gmail.com");
    showToast("Email copied to clipboard");
  } catch {
    showToast("nkumarnaveen2005@gmail.com");
  }
});

document.getElementById("btn-print-cv").addEventListener("click", () => window.print());
document.getElementById("year").textContent = String(new Date().getFullYear());

/* Subtle Interactive Particle Mesh Background */
function initBackground() {
  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let w = 0, h = 0;
  const nodes = Array.from({ length: 34 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00028,
    vy: (Math.random() - 0.5) * 0.00028,
  }));

  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  window.addEventListener("resize", resize);
  resize();

  function frame() {
    ctx.clearRect(0, 0, w, h);
    const isDark = document.documentElement.dataset.theme === "dark";
    const dotColor = isDark ? "rgba(129, 140, 248, 0.55)" : "rgba(79, 70, 229, 0.35)";
    const lineColor = isDark ? "rgba(129, 140, 248, 0.14)" : "rgba(79, 70, 229, 0.09)";

    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > 1) a.vx *= -1;
      if (a.y < 0 || a.y > 1) a.vy *= -1;

      const ax = a.x * w, ay = a.y * h;
      ctx.beginPath();
      ctx.arc(ax, ay, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const bx = b.x * w, by = b.y * h;
        const dist = Math.hypot(ax - bx, ay - by);
        if (dist < 160) {
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.strokeStyle = lineColor;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

document.querySelectorAll(".topic-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    const subject = encodeURIComponent(`${btn.dataset.topic} — Naveen Kumar`);
    const body = encodeURIComponent("Hi Naveen,\n\nI came across your portfolio and would like to connect regarding ");
    window.location.href = `mailto:nkumarnaveen2005@gmail.com?subject=${subject}&body=${body}`;
  });
});

async function syncGitHubStats() {
  try {
    const res = await fetch("https://api.github.com/users/nkumarnaveen2005-blip");
    if (!res.ok) return;
    const data = await res.json();
    if (typeof data.public_repos === "number") {
      document.getElementById("gh-repo-count").textContent = String(data.public_repos);
    }
    if (typeof data.followers === "number") {
      document.getElementById("gh-followers-count").textContent = String(data.followers);
    }
  } catch {
    // Keep static fallback counts when offline/rate-limited
  }
}

const WEBSITE_BUILDERS = [
  {
    name: "Wix",
    badge: "Best for Beginners",
    badgeClass: "",
    url: "https://www.wix.com",
    desc: "All-in-one hosted drag-and-drop website builder with AI site setup and 900+ templates.",
    price: "$17 / month",
    billing: "Light Plan · Billed annually (Free subdomain tier)",
    features: ["Visual drag-and-drop editor", "Built-in hosting & SSL", "App Market integrations"],
    pros: ["Fastest learning curve", "No coding required"],
    cons: ["Rigid template switching", "Less clean code export"],
    useCase: "Small businesses & beginners launching fast",
    logo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7l3 10 3-7 3 7 3-10"/><path d="M19 7v10"/></svg>`
  },
  {
    name: "WordPress",
    badge: "Content & Plugins",
    badgeClass: "",
    url: "https://wordpress.com",
    desc: "World's most widely used CMS ecosystem, available as managed hosting (.com) or open-source (.org).",
    price: "$4 / month",
    billing: "Personal Plan · Billed annually ($9/mo monthly)",
    features: ["60,000+ plugins & themes", "Full blogging & SEO tools", "Open-source extensibility"],
    pros: ["Massive ecosystem & ownership", "Strong SEO & content publishing"],
    cons: ["Plugin updates & maintenance", "Security needs hardening"],
    useCase: "Blogs, content portals & customizable business sites",
    logo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 9l3.5 9M16 9l-3.5 9M5.5 9h13"/></svg>`
  },
  {
    name: "Webflow",
    badge: "Best for Pro Developers",
    badgeClass: "dev",
    url: "https://webflow.com",
    desc: "Visual web development platform giving full CSS Grid, Flexbox, CMS, and production HTML control.",
    price: "$15 / month",
    billing: "Basic Plan · Billed annually ($25/mo monthly)",
    features: ["True CSS Grid & Flexbox UI", "Custom interactions & CMS", "Clean semantic code output"],
    pros: ["Pixel-level responsive control", "Zero plugin bloat"],
    cons: ["Steeper CSS learning curve", "Higher CMS/tier pricing"],
    useCase: "Agencies, UI/UX designers & custom marketing sites",
    logo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l3.5 10L11 9l3 8 6-10"/></svg>`
  },
  {
    name: "Framer",
    badge: "Modern Motion UI",
    badgeClass: "dev",
    url: "https://www.framer.com",
    desc: "Design-first site builder inspired by Figma with native spring animations and instant publishing.",
    price: "$10 / month",
    billing: "Basic Site · Billed annually ($15/mo monthly)",
    features: ["Figma-to-Framer copy/paste", "Built-in spring animations", "Fast global edge CDN"],
    pros: ["Effortless interactive motion", "Familiar to Figma designers"],
    cons: ["Limited e-commerce features", "Smaller plugin ecosystem"],
    useCase: "Startup landing pages, SaaS & interactive portfolios",
    logo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14v6H12L5 4Zm0 6h7l7 6H5v-6Zm0 6h7v4l-7-4Z"/></svg>`
  },
  {
    name: "Shopify",
    badge: "Best for E-Commerce",
    badgeClass: "ecom",
    url: "https://www.shopify.com",
    desc: "Dedicated commerce platform engineered for online stores, inventory, payments, and global shipping.",
    price: "$29 / month",
    billing: "Basic Plan · Billed annually ($39/mo monthly)",
    features: ["Unified POS & online checkout", "Inventory, tax & shipping tools", "8,000+ commerce apps"],
    pros: ["Highest-converting checkout", "Scales from 1 to 100K+ SKUs"],
    cons: ["Transaction fees on 3rd-party gateways", "Less flexible outside retail"],
    useCase: "D2C brands, retail stores & scalable e-commerce",
    logo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>`
  }
];

function renderWebsiteBuilders() {
  const grid = document.getElementById("builders-grid");
  if (!grid) return;
  grid.innerHTML = WEBSITE_BUILDERS.map((b) => `
    <article class="builder-card ${b.badgeClass ? "is-featured" : ""}">
      <div class="builder-head">
        <div class="builder-logo" aria-hidden="true">${b.logo}</div>
        <div>
          <h3>${esc(b.name)}</h3>
          <span class="builder-badge ${b.badgeClass}">${esc(b.badge)}</span>
        </div>
      </div>
      <p class="builder-desc">${esc(b.desc)}</p>
      <div class="builder-price">
        <strong>${esc(b.price)}</strong>
        <span>${esc(b.billing)}</span>
      </div>
      <div class="builder-block">
        <h4>Key Features</h4>
        <ul class="builder-list">${b.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      </div>
      <div class="builder-block">
        <h4>Advantages</h4>
        <ul class="builder-list">${b.pros.map((p) => `<li>+ ${esc(p)}</li>`).join("")}</ul>
      </div>
      <div class="builder-block">
        <h4>Disadvantages</h4>
        <ul class="builder-list">${b.cons.map((c) => `<li>− ${esc(c)}</li>`).join("")}</ul>
      </div>
      <div class="builder-usecase">
        <span>Best Use Case</span>
        <strong>${esc(b.useCase)}</strong>
      </div>
      <a class="btn btn-outline btn-sm" style="width:100%;justify-content:center;" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">Visit ${esc(b.name)} ↗</a>
    </article>
  `).join("");
}

function initScrollReveal() {
  const targets = document.querySelectorAll(".section, .project-card, .skill-card, .strength-card, .builder-card");
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  targets.forEach((el) => {
    el.classList.add("reveal");
    io.observe(el);
  });
}

renderStrengths();
renderSkills();
renderProjects();
renderWebsiteBuilders();
initBackground();
initScrollReveal();
syncGitHubStats();
