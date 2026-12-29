import {
  ACCENT_SWATCHES,
  THEME_PRESETS,
  createDefaultState,
} from "./defaults.js";
import { escapeHtml, renderPortfolioDocument, sanitizeUrl, slugify } from "./renderer.js";

const STORAGE_KEY = "foliocraft_portfolio_v1";
const MAX_HISTORY = 40;

let state = loadState();
let history = [structuredClone(state)];
let historyIndex = 0;
let toastTimer = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const defaults = createDefaultState();
    return {
      profile: { ...defaults.profile, ...(parsed.profile || {}), socials: { ...defaults.profile.socials, ...(parsed.profile?.socials || {}) } },
      projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
      skills: Array.isArray(parsed.skills) ? parsed.skills : defaults.skills,
      experience: Array.isArray(parsed.experience) ? parsed.experience : defaults.experience,
      design: { ...defaults.design, ...(parsed.design || {}) },
    };
  } catch {
    return createDefaultState();
  }
}

function saveLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const el = document.getElementById("save-status");
    el.textContent = "Saved locally";
  } catch {
    const el = document.getElementById("save-status");
    el.textContent = "Storage full";
  }
}

function commitState(nextState, { pushHistory = true } = {}) {
  state = nextState;
  if (pushHistory) {
    history = history.slice(0, historyIndex + 1);
    history.push(structuredClone(state));
    if (history.length > MAX_HISTORY) history.shift();
    else historyIndex += 1;
  }
  saveLocal();
  updateHistoryButtons();
  renderAll();
}

function updateHistoryButtons() {
  document.getElementById("btn-undo").disabled = historyIndex <= 0;
  document.getElementById("btn-redo").disabled = historyIndex >= history.length - 1;
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

function validateUrlField(inputEl, errEl) {
  const val = inputEl.value.trim();
  if (!val) {
    inputEl.removeAttribute("aria-invalid");
    if (errEl) errEl.textContent = "";
    return true;
  }
  const ok = Boolean(sanitizeUrl(val));
  if (!ok) {
    inputEl.setAttribute("aria-invalid", "true");
    if (errEl) errEl.textContent = "Enter a valid http(s):// URL.";
  } else {
    inputEl.removeAttribute("aria-invalid");
    if (errEl) errEl.textContent = "";
  }
  return ok;
}

function validateEmailField(inputEl, errEl) {
  const val = inputEl.value.trim();
  const ok = !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  if (!ok) {
    inputEl.setAttribute("aria-invalid", "true");
    if (errEl) errEl.textContent = "Enter a valid email address.";
  } else {
    inputEl.removeAttribute("aria-invalid");
    if (errEl) errEl.textContent = "";
  }
  return ok;
}

function validateRequired(inputEl, errEl, label) {
  const ok = Boolean(inputEl.value.trim());
  if (!ok) {
    inputEl.setAttribute("aria-invalid", "true");
    if (errEl) errEl.textContent = `${label} is required.`;
  } else {
    inputEl.removeAttribute("aria-invalid");
    if (errEl) errEl.textContent = "";
  }
  return ok;
}

function renderPreview() {
  const doc = renderPortfolioDocument(state);
  const frame = document.getElementById("preview-frame");
  frame.srcdoc = doc;
  document.getElementById("chrome-url").textContent = `foliocraft.preview/${slugify(state.profile.name)}`;
  const fsOverlay = document.getElementById("fullscreen-overlay");
  if (!fsOverlay.hidden) {
    document.getElementById("fullscreen-frame").srcdoc = doc;
  }
}

function syncProfileInputs() {
  const p = state.profile;
  document.getElementById("profile-name").value = p.name;
  document.getElementById("profile-role").value = p.role;
  document.getElementById("profile-headline").value = p.headline;
  document.getElementById("profile-bio").value = p.bio;
  document.getElementById("profile-location").value = p.location;
  document.getElementById("profile-email").value = p.email;
  document.getElementById("profile-initials").value = p.initials;
  document.getElementById("profile-avatar-url").value = p.avatarUrl;
  document.getElementById("profile-resume-url").value = p.resumeUrl;
  document.getElementById("toggle-availability").checked = Boolean(p.showAvailability);
  document.getElementById("profile-availability").value = p.availability;
  document.getElementById("social-linkedin").value = p.socials.linkedin || "";
  document.getElementById("social-dribbble").value = p.socials.dribbble || "";
  document.getElementById("social-behance").value = p.socials.behance || "";
  document.getElementById("social-github").value = p.socials.github || "";
}

function renderProjectsList() {
  const container = document.getElementById("projects-list");
  if (!state.projects.length) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No case studies yet. Showcase your UX process, metrics, and outcomes.</p>
        <button type="button" class="btn btn-primary btn-sm" id="empty-add-project">Add your first case study</button>
      </div>
    `;
    document.getElementById("empty-add-project").addEventListener("click", () => openProjectModal());
    return;
  }

  container.innerHTML = state.projects
    .map(
      (proj, idx) => `
    <div class="item-card">
      <div class="item-card-head">
        <h3 class="item-card-title">${escapeHtml(proj.title)}</h3>
      </div>
      <div class="item-card-meta">${escapeHtml(proj.role || "UI/UX Designer")}${proj.year ? ` · ${escapeHtml(proj.year)}` : ""}${proj.impact ? ` · <strong>${escapeHtml(proj.impact)}</strong>` : ""}</div>
      <p class="item-card-summary">${escapeHtml(proj.summary)}</p>
      <div class="item-card-actions">
        <div class="item-btn-row">
          <button type="button" class="mini-btn" data-action="move-up" data-idx="${idx}" ${idx === 0 ? "disabled" : ""} aria-label="Move project up">&uarr;</button>
          <button type="button" class="mini-btn" data-action="move-down" data-idx="${idx}" ${idx === state.projects.length - 1 ? "disabled" : ""} aria-label="Move project down">&darr;</button>
        </div>
        <div class="item-btn-row">
          <button type="button" class="mini-btn" data-action="edit" data-idx="${idx}">Edit</button>
          <button type="button" class="mini-btn" data-action="dup" data-idx="${idx}">Duplicate</button>
          <button type="button" class="mini-btn danger" data-action="del" data-idx="${idx}">Delete</button>
        </div>
      </div>
    </div>
  `
    )
    .join("");
}

function renderSkillsChips() {
  const container = document.getElementById("skills-chips");
  if (!state.skills.length) {
    container.innerHTML = `<div class="empty-state" style="width:100%"><p>No skills added yet.</p></div>`;
    return;
  }
  container.innerHTML = state.skills
    .map(
      (skill, idx) => `
    <span class="skill-chip">
      ${escapeHtml(skill)}
      <button type="button" data-remove-skill="${idx}" aria-label="Remove ${escapeHtml(skill)}">&times;</button>
    </span>
  `
    )
    .join("");
}

function renderExperienceList() {
  const container = document.getElementById("experience-list");
  if (!state.experience.length) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No experience entries yet.</p>
        <button type="button" class="btn btn-primary btn-sm" id="empty-add-exp">Add experience</button>
      </div>
    `;
    document.getElementById("empty-add-exp").addEventListener("click", () => openExpModal());
    return;
  }

  container.innerHTML = state.experience
    .map(
      (exp, idx) => `
    <div class="item-card">
      <div class="item-card-head">
        <h3 class="item-card-title">${escapeHtml(exp.role)}</h3>
      </div>
      <div class="item-card-meta">${escapeHtml(exp.company)}${exp.period ? ` · ${escapeHtml(exp.period)}` : ""}</div>
      ${exp.highlight ? `<p class="item-card-summary">${escapeHtml(exp.highlight)}</p>` : ""}
      <div class="item-card-actions">
        <div class="item-btn-row">
          <button type="button" class="mini-btn" data-exp-action="move-up" data-idx="${idx}" ${idx === 0 ? "disabled" : ""} aria-label="Move experience up">&uarr;</button>
          <button type="button" class="mini-btn" data-exp-action="move-down" data-idx="${idx}" ${idx === state.experience.length - 1 ? "disabled" : ""} aria-label="Move experience down">&darr;</button>
        </div>
        <div class="item-btn-row">
          <button type="button" class="mini-btn" data-exp-action="edit" data-idx="${idx}">Edit</button>
          <button type="button" class="mini-btn danger" data-exp-action="del" data-idx="${idx}">Delete</button>
        </div>
      </div>
    </div>
  `
    )
    .join("");
}

function renderDesignControls() {
  const grid = document.getElementById("theme-grid");
  grid.innerHTML = Object.values(THEME_PRESETS)
    .map(
      (t) => `
    <button type="button" role="radio" aria-checked="${state.design.theme === t.id}" class="theme-option ${state.design.theme === t.id ? "is-active" : ""}" data-theme="${t.id}">
      <div class="theme-swatch-bar" style="background:${t.bg}">
        <span style="background:${t.surface}; border:1px solid ${t.border}"></span>
        <span style="background:${t.text}"></span>
        <span style="background:${t.accent}"></span>
      </div>
      <strong>${escapeHtml(t.label)}</strong>
    </button>
  `
    )
    .join("");

  const swatches = document.getElementById("accent-swatches");
  swatches.innerHTML = ACCENT_SWATCHES.map(
    (c) => `<button type="button" class="accent-dot" style="background:${c}" data-accent="${c}" aria-label="Set accent color ${c}"></button>`
  ).join("");

  document.getElementById("design-accent").value = state.design.accent;
  document.getElementById("design-font").value = state.design.font;
  document.getElementById("design-radius").value = state.design.radius;
  document.getElementById("radius-value").textContent = `${state.design.radius}px`;
  document.getElementById("design-density").value = state.design.density;
  document.getElementById("show-metrics").checked = Boolean(state.design.showMetrics);
  document.getElementById("show-skills").checked = Boolean(state.design.showSkills);
  document.getElementById("show-experience").checked = Boolean(state.design.showExperience);
  document.getElementById("show-contact").checked = Boolean(state.design.showContact);
}

function renderAll() {
  syncProfileInputs();
  renderProjectsList();
  renderSkillsChips();
  renderExperienceList();
  renderDesignControls();
  renderPreview();
}

/* Tabs with arrow-key navigation */
function activateTab(tabName) {
  const tabs = [...document.querySelectorAll(".tab-btn")];
  const panels = [...document.querySelectorAll(".tab-panel")];
  tabs.forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
    btn.tabIndex = active ? 0 : -1;
  });
  panels.forEach((panel) => {
    const active = panel.id === `panel-${tabName}`;
    panel.classList.toggle("is-active", active);
    panel.hidden = !active;
  });
}

document.querySelector(".tabs").addEventListener("click", (e) => {
  const btn = e.target.closest(".tab-btn");
  if (btn) activateTab(btn.dataset.tab);
});

document.querySelector(".tabs").addEventListener("keydown", (e) => {
  const tabs = [...document.querySelectorAll(".tab-btn")];
  const idx = tabs.indexOf(document.activeElement);
  if (idx === -1) return;
  if (e.key === "ArrowRight") {
    e.preventDefault();
    const next = tabs[(idx + 1) % tabs.length];
    next.focus();
    activateTab(next.dataset.tab);
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
    prev.focus();
    activateTab(prev.dataset.tab);
  }
});

/* Profile live bindings with debounce for history */
let profileHistoryTimer = null;
function scheduleHistorySave() {
  saveLocal();
  renderPreview();
  clearTimeout(profileHistoryTimer);
  profileHistoryTimer = setTimeout(() => {
    history = history.slice(0, historyIndex + 1);
    history.push(structuredClone(state));
    if (history.length > MAX_HISTORY) history.shift();
    else historyIndex += 1;
    updateHistoryButtons();
  }, 450);
}

const profileBindings = [
  ["profile-name", (v) => { state.profile.name = v; }, (el) => validateRequired(el, document.getElementById("err-name"), "Full name")],
  ["profile-role", (v) => { state.profile.role = v; }, (el) => validateRequired(el, document.getElementById("err-role"), "Role")],
  ["profile-headline", (v) => { state.profile.headline = v; }],
  ["profile-bio", (v) => { state.profile.bio = v; }],
  ["profile-location", (v) => { state.profile.location = v; }],
  ["profile-email", (v) => { state.profile.email = v; }, (el) => validateEmailField(el, document.getElementById("err-email"))],
  ["profile-initials", (v) => { state.profile.initials = v.toUpperCase(); }],
  ["profile-avatar-url", (v) => { state.profile.avatarUrl = v; }, (el) => validateUrlField(el, document.getElementById("err-avatar"))],
  ["profile-resume-url", (v) => { state.profile.resumeUrl = v; }, (el) => validateUrlField(el, document.getElementById("err-resume"))],
  ["profile-availability", (v) => { state.profile.availability = v; }],
  ["social-linkedin", (v) => { state.profile.socials.linkedin = v; }, (el) => validateUrlField(el, document.getElementById("err-linkedin"))],
  ["social-dribbble", (v) => { state.profile.socials.dribbble = v; }, (el) => validateUrlField(el, document.getElementById("err-dribbble"))],
  ["social-behance", (v) => { state.profile.socials.behance = v; }, (el) => validateUrlField(el, document.getElementById("err-behance"))],
  ["social-github", (v) => { state.profile.socials.github = v; }, (el) => validateUrlField(el, document.getElementById("err-github"))],
];

profileBindings.forEach(([id, setter, validator]) => {
  const el = document.getElementById(id);
  el.addEventListener("input", () => {
    setter(el.value);
    if (validator) validator(el);
    scheduleHistorySave();
  });
});

document.getElementById("toggle-availability").addEventListener("change", (e) => {
  const next = structuredClone(state);
  next.profile.showAvailability = e.target.checked;
  commitState(next);
});

/* Viewport switcher */
document.querySelectorAll(".vp-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const vp = btn.dataset.viewport;
    document.getElementById("preview-chrome").dataset.viewport = vp;
    document.getElementById("chrome-meta").textContent = vp === "desktop" ? "100%" : vp === "tablet" ? "768px" : "390px";
    document.querySelectorAll(".vp-btn").forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
  });
});

/* Modal helpers */
function openModal(id) {
  const el = document.getElementById(id);
  el.hidden = false;
  const firstInput = el.querySelector("input:not([type=hidden]), textarea, select");
  if (firstInput) firstInput.focus();
}

function closeModal(id) {
  document.getElementById(id).hidden = true;
}

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) backdrop.hidden = true;
  });
});

/* Project CRUD */
function openProjectModal(proj = null) {
  document.getElementById("project-modal-title").textContent = proj ? "Edit Case Study" : "Add Case Study";
  document.getElementById("proj-id").value = proj?.id || "";
  document.getElementById("proj-title").value = proj?.title || "";
  document.getElementById("proj-role").value = proj?.role || "";
  document.getElementById("proj-year").value = proj?.year || String(new Date().getFullYear());
  document.getElementById("proj-summary").value = proj?.summary || "";
  document.getElementById("proj-impact").value = proj?.impact || "";
  document.getElementById("proj-tags").value = (proj?.tags || []).join(", ");
  document.getElementById("proj-url").value = proj?.url || "";
  document.getElementById("proj-cover").value = proj?.cover || "aurora";
  document.getElementById("proj-image").value = proj?.imageUrl || "";
  document.getElementById("err-project-form").textContent = "";
  openModal("project-modal");
}

document.getElementById("btn-add-project").addEventListener("click", () => openProjectModal());

document.getElementById("project-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("proj-title").value.trim();
  const summary = document.getElementById("proj-summary").value.trim();
  const urlRaw = document.getElementById("proj-url").value.trim();
  const imgRaw = document.getElementById("proj-image").value.trim();
  const errEl = document.getElementById("err-project-form");

  if (!title || !summary) {
    errEl.textContent = "Title and summary are required.";
    return;
  }
  if ((urlRaw && !sanitizeUrl(urlRaw)) || (imgRaw && !sanitizeUrl(imgRaw))) {
    errEl.textContent = "URLs must start with http:// or https://.";
    return;
  }

  const next = structuredClone(state);
  const id = document.getElementById("proj-id").value || `proj-${Date.now()}`;
  const entry = {
    id,
    title,
    role: document.getElementById("proj-role").value.trim(),
    year: document.getElementById("proj-year").value.trim(),
    summary,
    impact: document.getElementById("proj-impact").value.trim(),
    tags: document.getElementById("proj-tags").value.split(",").map((t) => t.trim()).filter(Boolean),
    url: urlRaw,
    cover: document.getElementById("proj-cover").value,
    imageUrl: imgRaw,
  };

  const existingIdx = next.projects.findIndex((p) => p.id === id);
  if (existingIdx >= 0) next.projects[existingIdx] = entry;
  else next.projects.unshift(entry);

  closeModal("project-modal");
  commitState(next);
  showToast(existingIdx >= 0 ? "Case study updated" : "Case study added");
});

document.getElementById("projects-list").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const idx = Number(btn.dataset.idx);
  const action = btn.dataset.action;

  if (action === "edit") return openProjectModal(state.projects[idx]);

  const next = structuredClone(state);
  if (action === "del") {
    next.projects.splice(idx, 1);
    commitState(next);
    showToast("Case study removed");
  } else if (action === "dup") {
    const copy = structuredClone(next.projects[idx]);
    copy.id = `proj-${Date.now()}`;
    copy.title = `${copy.title} (Copy)`;
    next.projects.splice(idx + 1, 0, copy);
    commitState(next);
    showToast("Case study duplicated");
  } else if (action === "move-up" && idx > 0) {
    [next.projects[idx - 1], next.projects[idx]] = [next.projects[idx], next.projects[idx - 1]];
    commitState(next);
  } else if (action === "move-down" && idx < next.projects.length - 1) {
    [next.projects[idx], next.projects[idx + 1]] = [next.projects[idx + 1], next.projects[idx]];
    commitState(next);
  }
});

/* Skills CRUD */
document.getElementById("skill-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("skill-input");
  const raw = input.value.trim();
  if (!raw) return;
  const additions = raw.split(",").map((s) => s.trim()).filter(Boolean);
  const next = structuredClone(state);
  additions.forEach((skill) => {
    if (!next.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      next.skills.push(skill);
    }
  });
  input.value = "";
  commitState(next);
});

document.getElementById("skills-chips").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-remove-skill]");
  if (!btn) return;
  const idx = Number(btn.dataset.removeSkill);
  const next = structuredClone(state);
  next.skills.splice(idx, 1);
  commitState(next);
});

/* Experience CRUD */
function openExpModal(exp = null) {
  document.getElementById("exp-modal-title").textContent = exp ? "Edit Experience" : "Add Experience";
  document.getElementById("exp-id").value = exp?.id || "";
  document.getElementById("exp-role").value = exp?.role || "";
  document.getElementById("exp-company").value = exp?.company || "";
  document.getElementById("exp-period").value = exp?.period || "";
  document.getElementById("exp-highlight").value = exp?.highlight || "";
  document.getElementById("err-exp-form").textContent = "";
  openModal("exp-modal");
}

document.getElementById("btn-add-exp").addEventListener("click", () => openExpModal());

document.getElementById("exp-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const role = document.getElementById("exp-role").value.trim();
  const company = document.getElementById("exp-company").value.trim();
  if (!role || !company) {
    document.getElementById("err-exp-form").textContent = "Role and company are required.";
    return;
  }
  const next = structuredClone(state);
  const id = document.getElementById("exp-id").value || `exp-${Date.now()}`;
  const entry = {
    id,
    role,
    company,
    period: document.getElementById("exp-period").value.trim(),
    highlight: document.getElementById("exp-highlight").value.trim(),
  };
  const existingIdx = next.experience.findIndex((x) => x.id === id);
  if (existingIdx >= 0) next.experience[existingIdx] = entry;
  else next.experience.unshift(entry);
  closeModal("exp-modal");
  commitState(next);
  showToast(existingIdx >= 0 ? "Experience updated" : "Experience added");
});

document.getElementById("experience-list").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-exp-action]");
  if (!btn) return;
  const idx = Number(btn.dataset.idx);
  const action = btn.dataset.expAction;
  if (action === "edit") return openExpModal(state.experience[idx]);
  const next = structuredClone(state);
  if (action === "del") {
    next.experience.splice(idx, 1);
    commitState(next);
  } else if (action === "move-up" && idx > 0) {
    [next.experience[idx - 1], next.experience[idx]] = [next.experience[idx], next.experience[idx - 1]];
    commitState(next);
  } else if (action === "move-down" && idx < next.experience.length - 1) {
    [next.experience[idx], next.experience[idx + 1]] = [next.experience[idx + 1], next.experience[idx]];
    commitState(next);
  }
});

/* Design Controls */
document.getElementById("theme-grid").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-theme]");
  if (!btn) return;
  const themeId = btn.dataset.theme;
  const preset = THEME_PRESETS[themeId];
  if (!preset) return;
  const next = structuredClone(state);
  next.design.theme = themeId;
  next.design.accent = preset.accent;
  commitState(next);
});

document.getElementById("accent-swatches").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-accent]");
  if (!btn) return;
  const next = structuredClone(state);
  next.design.accent = btn.dataset.accent;
  commitState(next);
});

document.getElementById("design-accent").addEventListener("input", (e) => {
  state.design.accent = e.target.value;
  scheduleHistorySave();
});

document.getElementById("design-font").addEventListener("change", (e) => {
  const next = structuredClone(state);
  next.design.font = e.target.value;
  commitState(next);
});

document.getElementById("design-radius").addEventListener("input", (e) => {
  state.design.radius = Number(e.target.value);
  document.getElementById("radius-value").textContent = `${state.design.radius}px`;
  scheduleHistorySave();
});

document.getElementById("design-density").addEventListener("change", (e) => {
  const next = structuredClone(state);
  next.design.density = e.target.value;
  commitState(next);
});

[
  ["show-metrics", "showMetrics"],
  ["show-skills", "showSkills"],
  ["show-experience", "showExperience"],
  ["show-contact", "showContact"],
].forEach(([id, key]) => {
  document.getElementById(id).addEventListener("change", (e) => {
    const next = structuredClone(state);
    next.design[key] = e.target.checked;
    commitState(next);
  });
});

document.getElementById("btn-reset").addEventListener("click", () => {
  commitState(createDefaultState());
  showToast("Reset to sample UI/UX portfolio");
});

/* Undo / Redo */
function undo() {
  if (historyIndex <= 0) return;
  historyIndex -= 1;
  state = structuredClone(history[historyIndex]);
  saveLocal();
  updateHistoryButtons();
  renderAll();
  showToast("Undone");
}

function redo() {
  if (historyIndex >= history.length - 1) return;
  historyIndex += 1;
  state = structuredClone(history[historyIndex]);
  saveLocal();
  updateHistoryButtons();
  renderAll();
  showToast("Redone");
}

document.getElementById("btn-undo").addEventListener("click", undo);
document.getElementById("btn-redo").addEventListener("click", redo);

/* Import / Export */
function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function exportHtml() {
  const doc = renderPortfolioDocument(state);
  downloadBlob(doc, `${slugify(state.profile.name)}-portfolio.html`, "text/html;charset=utf-8");
  showToast("Exported standalone HTML portfolio");
}

document.getElementById("btn-export-html").addEventListener("click", exportHtml);
document.getElementById("btn-fs-export").addEventListener("click", exportHtml);

document.getElementById("btn-export-json").addEventListener("click", () => {
  downloadBlob(JSON.stringify(state, null, 2), `${slugify(state.profile.name)}-portfolio.json`, "application/json");
  showToast("Exported JSON configuration");
});

document.getElementById("btn-import").addEventListener("click", () => {
  document.getElementById("import-file").click();
});

document.getElementById("import-file").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const defaults = createDefaultState();
    const next = {
      profile: { ...defaults.profile, ...(parsed.profile || {}), socials: { ...defaults.profile.socials, ...(parsed.profile?.socials || {}) } },
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      experience: Array.isArray(parsed.experience) ? parsed.experience : [],
      design: { ...defaults.design, ...(parsed.design || {}) },
    };
    commitState(next);
    showToast("Portfolio imported successfully");
  } catch {
    showToast("Invalid JSON file — import canceled");
  } finally {
    e.target.value = "";
  }
});

/* Fullscreen Preview */
document.getElementById("btn-fullscreen").addEventListener("click", () => {
  const overlay = document.getElementById("fullscreen-overlay");
  overlay.hidden = false;
  document.getElementById("fullscreen-frame").srcdoc = renderPortfolioDocument(state);
});

document.getElementById("btn-fs-close").addEventListener("click", () => {
  document.getElementById("fullscreen-overlay").hidden = true;
});

/* Global Keyboard Shortcuts */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.getElementById("fullscreen-overlay").hidden = true;
    closeModal("project-modal");
    closeModal("exp-modal");
    return;
  }
  const mod = e.ctrlKey || e.metaKey;
  if (!mod) return;
  if (e.key.toLowerCase() === "s") {
    e.preventDefault();
    saveLocal();
    showToast("Saved locally");
  } else if (e.key.toLowerCase() === "z" && !e.target.matches("input, textarea")) {
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
  }
});

/* Initial render */
updateHistoryButtons();
renderAll();
