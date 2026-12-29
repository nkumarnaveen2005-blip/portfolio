import { COVER_GRADIENTS, FONT_PAIRINGS, THEME_PRESETS } from "./defaults.js";

export function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function sanitizeUrl(raw) {
  const value = String(raw ?? "").trim();
  if (!value) return "";
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
  } catch {
    return "";
  }
}

export function slugify(text) {
  return String(text || "portfolio")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "portfolio";
}

function contrastText(hex) {
  const clean = String(hex || "#4f46e5").replace("#", "");
  if (clean.length !== 6) return "#ffffff";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "#111827" : "#ffffff";
}

export function renderPortfolioDocument(state) {
  const theme = THEME_PRESETS[state.design.theme] || THEME_PRESETS.minimal;
  const font = FONT_PAIRINGS[state.design.font] || FONT_PAIRINGS.editorial;
  const accent = /^#[0-9a-fA-F]{6}$/.test(state.design.accent) ? state.design.accent : theme.accent;
  const accentInk = contrastText(accent);
  const radius = Math.max(0, Math.min(28, Number(state.design.radius ?? 16)));
  const densityMap = { airy: "88px", balanced: "64px", compact: "42px" };
  const sectionPad = densityMap[state.design.density] || densityMap.balanced;

  const p = state.profile;
  const name = escapeHtml(p.name || "Your Name");
  const role = escapeHtml(p.role || "UI/UX Designer");
  const headline = escapeHtml(p.headline || "Designing thoughtful digital experiences.");
  const bio = escapeHtml(p.bio || "");
  const location = escapeHtml(p.location || "");
  const email = escapeHtml(p.email || "");
  const initials = escapeHtml((p.initials || (p.name || "Y").slice(0, 2)).toUpperCase());
  const avatarUrl = sanitizeUrl(p.avatarUrl);
  const resumeUrl = sanitizeUrl(p.resumeUrl);

  const socialEntries = [
    ["LinkedIn", sanitizeUrl(p.socials?.linkedin)],
    ["Dribbble", sanitizeUrl(p.socials?.dribbble)],
    ["Behance", sanitizeUrl(p.socials?.behance)],
    ["GitHub", sanitizeUrl(p.socials?.github)],
  ].filter(([, href]) => Boolean(href));

  const projectCount = state.projects.length;
  const skillCount = state.skills.length;
  const yearsText = state.experience.length ? `${state.experience.length}+ roles` : "Ready to ship";

  const avatarMarkup = avatarUrl
    ? `<img class="avatar-img" src="${escapeHtml(avatarUrl)}" alt="${name}">`
    : `<div class="avatar-fallback" aria-hidden="true">${initials}</div>`;

  const projectsMarkup = projectCount
    ? state.projects
        .map((proj) => {
          const title = escapeHtml(proj.title || "Untitled Case Study");
          const projRole = escapeHtml(proj.role || "");
          const year = escapeHtml(proj.year || "");
          const summary = escapeHtml(proj.summary || "");
          const impact = escapeHtml(proj.impact || "");
          const url = sanitizeUrl(proj.url);
          const imageUrl = sanitizeUrl(proj.imageUrl);
          const gradient = COVER_GRADIENTS[proj.cover] || COVER_GRADIENTS.aurora;
          const tags = (proj.tags || [])
            .filter(Boolean)
            .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
            .join("");
          const coverStyle = imageUrl
            ? `background-image: linear-gradient(to top, rgba(0,0,0,0.45), rgba(0,0,0,0.08)), url('${escapeHtml(imageUrl)}'); background-size: cover; background-position: center;`
            : `background: ${gradient};`;

          const linkMarkup = url
            ? `<a class="case-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">View case study <span aria-hidden="true">&rarr;</span></a>`
            : `<span class="case-link muted">Case study summary</span>`;

          return `
            <article class="case-card">
              <div class="case-cover" style="${coverStyle}">
                ${impact ? `<span class="impact-pill">${impact}</span>` : ""}
              </div>
              <div class="case-body">
                <div class="case-meta">
                  <span>${projRole || "UI/UX Design"}</span>
                  ${year ? `<span>&middot; ${year}</span>` : ""}
                </div>
                <h3>${title}</h3>
                <p>${summary}</p>
                ${tags ? `<div class="tag-row">${tags}</div>` : ""}
                <div class="case-footer">${linkMarkup}</div>
              </div>
            </article>
          `;
        })
        .join("")
    : `<div class="empty-box">No case studies added yet. Add your first project from the <strong>Projects</strong> tab to showcase your work.</div>`;

  const metricsSection = state.design.showMetrics
    ? `
      <section class="metrics-strip" aria-label="Portfolio highlights">
        <div class="metric-item">
          <strong>${projectCount}</strong>
          <span>Case studies</span>
        </div>
        <div class="metric-item">
          <strong>${skillCount}</strong>
          <span>Core skills</span>
        </div>
        <div class="metric-item">
          <strong>${escapeHtml(yearsText)}</strong>
          <span>Experience</span>
        </div>
        <div class="metric-item">
          <strong>${location || "Remote"}</strong>
          <span>Location</span>
        </div>
      </section>
    `
    : "";

  const skillsSection =
    state.design.showSkills && skillCount
      ? `
      <section id="skills" class="section">
        <div class="section-head">
          <span class="eyebrow">Capabilities</span>
          <h2>Skills &amp; Tools</h2>
        </div>
        <div class="skill-grid">
          ${state.skills.map((s) => `<span class="skill-pill">${escapeHtml(s)}</span>`).join("")}
        </div>
      </section>
    `
      : "";

  const expSection =
    state.design.showExperience && state.experience.length
      ? `
      <section id="experience" class="section">
        <div class="section-head">
          <span class="eyebrow">Career</span>
          <h2>Experience</h2>
        </div>
        <ol class="timeline">
          ${state.experience
            .map(
              (exp) => `
            <li class="timeline-item">
              <div class="timeline-top">
                <div>
                  <h3>${escapeHtml(exp.role)}</h3>
                  <span class="company">${escapeHtml(exp.company)}</span>
                </div>
                ${exp.period ? `<span class="period">${escapeHtml(exp.period)}</span>` : ""}
              </div>
              ${exp.highlight ? `<p>${escapeHtml(exp.highlight)}</p>` : ""}
            </li>
          `
            )
            .join("")}
        </ol>
      </section>
    `
      : "";

  const contactSection = state.design.showContact
    ? `
      <section id="contact" class="section">
        <div class="cta-card">
          <div>
            <span class="eyebrow">Let's collaborate</span>
            <h2>Have a product challenge worth solving?</h2>
            <p>${email ? `Reach out at ${email} or explore my work below.` : "Let's connect and talk about product design opportunities."}</p>
          </div>
          <div class="cta-actions">
            ${email ? `<a class="btn btn-primary" href="mailto:${email}">Email me</a>` : ""}
            ${resumeUrl ? `<a class="btn btn-outline" href="${escapeHtml(resumeUrl)}" target="_blank" rel="noopener noreferrer">Download Resume</a>` : ""}
          </div>
        </div>
      </section>
    `
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${name} — ${role}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: ${theme.bg};
      --surface: ${theme.surface};
      --surface-alt: ${theme.surfaceAlt};
      --text: ${theme.text};
      --muted: ${theme.muted};
      --border: ${theme.border};
      --accent: ${accent};
      --accent-ink: ${accentInk};
      --radius: ${radius}px;
      --font-heading: ${font.heading};
      --font-body: ${font.body};
      --section-pad: ${sectionPad};
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: var(--font-body);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    .container { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
    a { color: inherit; }
    .nav {
      position: sticky; top: 0; z-index: 10;
      backdrop-filter: blur(12px);
      background: color-mix(in srgb, var(--bg) 82%, transparent);
      border-bottom: 1px solid var(--border);
    }
    .nav-inner {
      height: 68px;
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
    }
    .nav-brand {
      display: flex; align-items: center; gap: 10px;
      text-decoration: none; font-weight: 700; font-size: 15px;
    }
    .nav-links { display: flex; align-items: center; gap: 22px; font-size: 14px; color: var(--muted); }
    .nav-links a { text-decoration: none; transition: color 150ms ease; }
    .nav-links a:hover { color: var(--text); }
    .avatar-fallback, .avatar-img {
      width: 34px; height: 34px; border-radius: 50%; object-fit: cover; flex-shrink: 0;
    }
    .avatar-fallback {
      display: grid; place-items: center;
      background: var(--accent); color: var(--accent-ink);
      font-weight: 700; font-size: 12px;
    }
    .hero { padding: var(--section-pad) 0 calc(var(--section-pad) * 0.72); }
    .badge {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 6px 13px; border-radius: 999px;
      background: var(--surface); border: 1px solid var(--border);
      font-size: 12.5px; font-weight: 500; color: var(--muted);
      margin-bottom: 22px;
    }
    .badge-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.18);
    }
    .hero-eyebrow {
      font-size: 13px; font-weight: 600; color: var(--accent);
      text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px;
    }
    .hero h1 {
      font-family: var(--font-heading);
      font-weight: ${font.headingWeight};
      font-size: clamp(2.35rem, 5.2vw * ${font.headingScale}, 4.35rem);
      line-height: 1.07;
      letter-spacing: -0.025em;
      margin: 0 0 18px;
      max-width: 18ch;
    }
    .hero p {
      font-size: 17px; color: var(--muted); max-width: 58ch; margin: 0 0 28px;
    }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 11px 20px; border-radius: calc(var(--radius) * 0.65);
      font-size: 14px; font-weight: 600; text-decoration: none;
      border: 1px solid transparent;
      transition: transform 120ms ease, opacity 140ms ease, border-color 140ms ease;
    }
    .btn:hover { transform: translateY(-1px); }
    .btn-primary { background: var(--accent); color: var(--accent-ink); }
    .btn-outline { background: var(--surface); border-color: var(--border); color: var(--text); }
    .btn-outline:hover { border-color: var(--accent); }
    .metrics-strip {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px;
      padding: 20px; margin-bottom: calc(var(--section-pad) * 0.6);
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    }
    .metric-item strong {
      display: block; font-size: 20px; font-weight: 700; letter-spacing: -0.02em;
    }
    .metric-item span { font-size: 12.5px; color: var(--muted); }
    .section { padding: calc(var(--section-pad) * 0.58) 0; }
    .section-head { margin-bottom: 24px; }
    .eyebrow {
      display: inline-block; font-size: 12px; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent);
      margin-bottom: 6px;
    }
    .section h2 {
      font-family: var(--font-heading); font-weight: ${font.headingWeight};
      font-size: clamp(1.7rem, 3vw * ${font.headingScale}, 2.4rem);
      margin: 0; letter-spacing: -0.02em; line-height: 1.15;
    }
    .case-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }
    .case-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      display: flex; flex-direction: column;
      transition: transform 180ms ease, border-color 180ms ease;
    }
    .case-card:hover { transform: translateY(-3px); border-color: var(--accent); }
    .case-cover {
      height: 170px; padding: 16px;
      display: flex; align-items: flex-end; justify-content: flex-start;
    }
    .impact-pill {
      padding: 5px 11px; border-radius: 999px;
      background: rgba(255, 255, 255, 0.92); color: #111827;
      font-size: 12px; font-weight: 700;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14);
    }
    .case-body { padding: 20px; display: flex; flex-direction: column; flex: 1; }
    .case-meta {
      display: flex; gap: 6px; font-size: 12px; font-weight: 600;
      color: var(--muted); margin-bottom: 8px;
    }
    .case-body h3 { margin: 0 0 8px; font-size: 19px; line-height: 1.25; letter-spacing: -0.015em; }
    .case-body p { margin: 0 0 14px; font-size: 14px; color: var(--muted); }
    .tag-row { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }
    .tag {
      font-size: 11.5px; font-weight: 500;
      padding: 4px 9px; border-radius: 999px;
      background: var(--surface-alt); color: var(--text);
    }
    .case-footer { margin-top: auto; padding-top: 12px; border-top: 1px solid var(--border); }
    .case-link {
      font-size: 13.5px; font-weight: 600; color: var(--accent);
      text-decoration: none; display: inline-flex; align-items: center; gap: 6px;
    }
    .case-link.muted { color: var(--muted); font-weight: 500; }
    .skill-grid { display: flex; flex-wrap: wrap; gap: 10px; }
    .skill-pill {
      padding: 9px 15px; border-radius: 999px;
      background: var(--surface); border: 1px solid var(--border);
      font-size: 13.5px; font-weight: 500;
    }
    .timeline { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 14px; }
    .timeline-item {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 18px 20px;
    }
    .timeline-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
    .timeline-item h3 { margin: 0; font-size: 16px; }
    .company { font-size: 13.5px; color: var(--accent); font-weight: 600; }
    .period { font-size: 12.5px; color: var(--muted); font-weight: 500; }
    .timeline-item p { margin: 10px 0 0; font-size: 14px; color: var(--muted); }
    .cta-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: calc(var(--radius) * 1.15);
      padding: 36px;
      display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap;
    }
    .cta-card h2 { max-width: 18ch; margin-bottom: 8px; }
    .cta-card p { margin: 0; color: var(--muted); font-size: 15px; }
    .cta-actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .empty-box {
      grid-column: 1 / -1;
      padding: 36px 20px; text-align: center;
      border: 1.5px dashed var(--border); border-radius: var(--radius);
      color: var(--muted); background: var(--surface);
    }
    footer {
      border-top: 1px solid var(--border);
      margin-top: calc(var(--section-pad) * 0.6);
      padding: 26px 0 40px;
      font-size: 13px; color: var(--muted);
    }
    .footer-inner {
      display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
    }
    .social-links { display: flex; gap: 16px; flex-wrap: wrap; }
    .social-links a { text-decoration: none; font-weight: 500; }
    .social-links a:hover { color: var(--accent); }
    @media (max-width: 780px) {
      .case-grid { grid-template-columns: 1fr; }
      .metrics-strip { grid-template-columns: repeat(2, 1fr); }
      .nav-links { display: none; }
      .cta-card { padding: 24px; }
    }
  </style>
</head>
<body>
  <header class="nav">
    <div class="container nav-inner">
      <a class="nav-brand" href="#top">${avatarMarkup}<span>${name}</span></a>
      <nav class="nav-links" aria-label="Primary navigation">
        <a href="#work">Work</a>
        ${state.design.showSkills && skillCount ? `<a href="#skills">Skills</a>` : ""}
        ${state.design.showExperience && state.experience.length ? `<a href="#experience">Experience</a>` : ""}
        ${state.design.showContact ? `<a href="#contact">Contact</a>` : ""}
      </nav>
    </div>
  </header>

  <main id="top" class="container">
    <section class="hero">
      ${p.showAvailability && p.availability ? `<div class="badge"><span class="badge-dot" aria-hidden="true"></span>${escapeHtml(p.availability)}</div>` : ""}
      <div class="hero-eyebrow">${role}</div>
      <h1>${headline}</h1>
      ${bio ? `<p>${bio}</p>` : ""}
      <div class="hero-actions">
        <a class="btn btn-primary" href="#work">Explore Case Studies</a>
        ${resumeUrl ? `<a class="btn btn-outline" href="${escapeHtml(resumeUrl)}" target="_blank" rel="noopener noreferrer">Resume</a>` : ""}
        ${email ? `<a class="btn btn-outline" href="mailto:${email}">Get in touch</a>` : ""}
      </div>
    </section>

    ${metricsSection}

    <section id="work" class="section">
      <div class="section-head">
        <span class="eyebrow">Selected Work</span>
        <h2>Featured Case Studies</h2>
      </div>
      <div class="case-grid">${projectsMarkup}</div>
    </section>

    ${skillsSection}
    ${expSection}
    ${contactSection}
  </main>

  <footer>
    <div class="container footer-inner">
      <span>&copy; ${new Date().getFullYear()} ${name}${location ? ` &middot; ${location}` : ""}</span>
      ${
        socialEntries.length
          ? `<div class="social-links">${socialEntries
              .map(([label, href]) => `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`)
              .join("")}</div>`
          : ""
      }
    </div>
  </footer>
</body>
</html>`;
}
