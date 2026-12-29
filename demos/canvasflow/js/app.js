import { CollabClient } from "./collab.js";
import { exportElementsAsJson, exportElementsAsPng, exportElementsAsSvg } from "./export.js";
import { COLOR_SWATCHES, DesignStore, createStarterElements, uid } from "./store.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const params = new URLSearchParams(location.search);
const ROOM_ID = params.get("room") || "studio-demo";
document.getElementById("room-label").textContent = ROOM_ID;

const view = { x: 40, y: 20, zoom: 1, snap: true, tool: "select", spaceHeld: false };
let drag = null;
let toastTimer = null;

const stage = document.getElementById("canvas-stage");
const svg = document.getElementById("canvas-svg");
const viewportG = document.getElementById("viewport");
const elementsG = document.getElementById("elements-layer");
const selectionG = document.getElementById("selection-layer");
const cursorsG = document.getElementById("cursors-layer");

const store = new DesignStore(() => {
  renderCanvas();
  renderLayers();
  renderInspector();
  updateHistoryButtons();
});

const collab = new CollabClient(ROOM_ID, (msg) => {
  if (msg.type === "status") {
    const pill = document.getElementById("conn-pill");
    pill.classList.toggle("is-online", Boolean(msg.online));
    document.getElementById("conn-text").textContent = msg.label;
    return;
  }
  if (msg.type === "welcome") {
    const remote = msg.snapshot?.elements || [];
    if (remote.length > 0) {
      store.setElements(remote, { record: true });
    } else {
      const starter = createStarterElements();
      store.setElements(starter, { record: true });
      collab.syncAll(starter);
    }
    renderPresence();
    renderCursors();
  } else if (msg.type === "upsert" && msg.element) {
    store.upsert(msg.element, { record: false });
  } else if (msg.type === "delete" && msg.id) {
    store.remove(msg.id, { record: false });
  } else if (msg.type === "sync" && Array.isArray(msg.elements)) {
    store.setElements(msg.elements, { record: false });
  } else if (msg.type === "peer_joined" || msg.type === "peer_left") {
    renderPresence();
    renderCursors();
  } else if (msg.type === "cursor") {
    renderCursors();
  }
});

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
}

function snap(v) {
  return view.snap ? Math.round(v / 8) * 8 : Math.round(v);
}

function screenToWorld(clientX, clientY) {
  const rect = svg.getBoundingClientRect();
  return {
    x: (clientX - rect.left - view.x) / view.zoom,
    y: (clientY - rect.top - view.y) / view.zoom,
  };
}

function updateTransform() {
  viewportG.setAttribute("transform", `translate(${view.x}, ${view.y}) scale(${view.zoom})`);
  document.getElementById("zoom-readout").textContent = `${Math.round(view.zoom * 100)}%`;
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  return node;
}

function renderCanvas() {
  elementsG.innerHTML = "";
  for (const el of store.elements) {
    if (el.visible === false) continue;
    const g = svgEl("g", {
      "data-id": el.id,
      opacity: el.opacity ?? 1,
      style: el.locked ? "pointer-events:none" : "cursor:pointer",
    });

    if (el.type === "rect" || el.type === "frame") {
      const rect = svgEl("rect", {
        x: el.x,
        y: el.y,
        width: Math.max(1, el.w),
        height: Math.max(1, el.h),
        rx: el.radius || 0,
        fill: el.fill || "#ffffff",
        stroke: el.stroke || "none",
        "stroke-width": el.strokeWidth ?? 0,
      });
      if (el.shadow) rect.setAttribute("filter", "drop-shadow(0 12px 24px rgba(0,0,0,0.18))");
      g.appendChild(rect);
      if (el.type === "frame") {
        const label = svgEl("text", {
          x: el.x,
          y: el.y - 8,
          fill: "var(--muted)",
          "font-size": 11,
          "font-weight": 600,
          "font-family": "Inter, sans-serif",
        });
        label.textContent = el.name || "Frame";
        g.appendChild(label);
      }
    } else if (el.type === "ellipse") {
      g.appendChild(
        svgEl("ellipse", {
          cx: el.x + el.w / 2,
          cy: el.y + el.h / 2,
          rx: Math.max(1, Math.abs(el.w) / 2),
          ry: Math.max(1, Math.abs(el.h) / 2),
          fill: el.fill || "#6366f1",
          stroke: el.stroke || "none",
          "stroke-width": el.strokeWidth ?? 0,
        })
      );
    } else if (el.type === "line") {
      g.appendChild(
        svgEl("line", {
          x1: el.x,
          y1: el.y,
          x2: el.x + el.w,
          y2: el.y + el.h,
          stroke: el.stroke || "#6366f1",
          "stroke-width": el.strokeWidth ?? 2.5,
          "stroke-linecap": "round",
        })
      );
    } else if (el.type === "pencil" && Array.isArray(el.points) && el.points.length) {
      const d = el.points.map(([px, py], i) => `${i === 0 ? "M" : "L"}${px},${py}`).join(" ");
      g.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: el.stroke || "#6366f1",
          "stroke-width": el.strokeWidth ?? 2.5,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        })
      );
    } else if (el.type === "text") {
      const fo = svgEl("foreignObject", { x: el.x, y: el.y, width: Math.max(80, el.w || 200), height: Math.max(28, el.h || 40) });
      const div = document.createElement("div");
      div.style.cssText = `color:${el.fill || "#f1f5f9"};font-size:${el.fontSize || 16}px;font-weight:${el.fontWeight || 500};line-height:1.25;font-family:Inter,sans-serif;white-space:pre-wrap;word-break:break-word;`;
      div.textContent = el.text || "Double-click to edit";
      fo.appendChild(div);
      g.appendChild(fo);
    } else if (el.type === "sticky") {
      const card = svgEl("rect", {
        x: el.x,
        y: el.y,
        width: Math.max(80, el.w),
        height: Math.max(70, el.h),
        rx: el.radius ?? 10,
        fill: el.fill || "#fef08a",
        stroke: el.stroke || "#eab308",
        "stroke-width": el.strokeWidth ?? 1.5,
      });
      if (el.shadow !== false) card.setAttribute("filter", "drop-shadow(0 10px 20px rgba(0,0,0,0.22))");
      g.appendChild(card);
      const fo = svgEl("foreignObject", { x: el.x + 12, y: el.y + 12, width: Math.max(56, el.w - 24), height: Math.max(46, el.h - 24) });
      const div = document.createElement("div");
      div.style.cssText = "color:#1e293b;font-size:12.5px;line-height:1.45;font-family:Inter,sans-serif;white-space:pre-wrap;word-break:break-word;";
      div.textContent = el.text || "Sticky note";
      fo.appendChild(div);
      g.appendChild(fo);
    }
    elementsG.appendChild(g);
  }
  renderSelection();
}

function getBounds(el) {
  if (el.type === "line") {
    const x1 = Math.min(el.x, el.x + el.w);
    const y1 = Math.min(el.y, el.y + el.h);
    return { x: x1, y: y1, w: Math.abs(el.w), h: Math.abs(el.h) };
  }
  if (el.type === "pencil" && Array.isArray(el.points) && el.points.length) {
    const xs = el.points.map((p) => p[0]);
    const ys = el.points.map((p) => p[1]);
    return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  }
  return { x: el.x, y: el.y, w: el.w || 100, h: el.h || 32 };
}

function renderSelection() {
  selectionG.innerHTML = "";
  const sel = store.getSelected();
  if (!sel || sel.visible === false) return;
  const b = getBounds(sel);
  selectionG.appendChild(
    svgEl("rect", {
      x: b.x - 1,
      y: b.y - 1,
      width: Math.max(2, b.w + 2),
      height: Math.max(2, b.h + 2),
      fill: "none",
      stroke: "#6366f1",
      "stroke-width": 1.8 / view.zoom,
      "pointer-events": "none",
    })
  );

  if (sel.type !== "pencil" && sel.type !== "line") {
    const hs = 8 / view.zoom;
    const handles = [
      ["nw", b.x, b.y],
      ["ne", b.x + b.w, b.y],
      ["sw", b.x, b.y + b.h],
      ["se", b.x + b.w, b.y + b.h],
    ];
    handles.forEach(([dir, hx, hy]) => {
      selectionG.appendChild(
        svgEl("rect", {
          "data-handle": dir,
          x: hx - hs / 2,
          y: hy - hs / 2,
          width: hs,
          height: hs,
          rx: 1.5 / view.zoom,
          fill: "#ffffff",
          stroke: "#6366f1",
          "stroke-width": 1.5 / view.zoom,
          style: `cursor:${dir}-resize`,
        })
      );
    });
  }
}

function renderCursors() {
  cursorsG.innerHTML = "";
  for (const peer of collab.peers.values()) {
    const g = svgEl("g", { transform: `translate(${peer.x || 0}, ${peer.y || 0})`, "pointer-events": "none" });
    g.appendChild(svgEl("path", { d: "M0 0 L0 16 L4.5 12.5 L10 12.5 Z", fill: peer.color, stroke: "#fff", "stroke-width": 1 }));
    const pill = svgEl("rect", { x: 10, y: 12, width: Math.max(48, (peer.name || "Peer").length * 7 + 12), height: 18, rx: 9, fill: peer.color });
    const txt = svgEl("text", { x: 16, y: 24, fill: "#fff", "font-size": 10, "font-weight": 700, "font-family": "Inter, sans-serif" });
    txt.textContent = peer.name || "Peer";
    g.appendChild(pill);
    g.appendChild(txt);
    cursorsG.appendChild(g);
  }
}

function renderPresence() {
  const stack = document.getElementById("presence-avatars");
  const all = [];
  if (collab.peer) all.push(collab.peer);
  collab.peers.forEach((p) => all.push(p));
  stack.innerHTML = all
    .slice(0, 5)
    .map((p) => `<span class="avatar-dot" style="background:${p.color}" title="${p.name}">${(p.name || "?").slice(0, 2).toUpperCase()}</span>`)
    .join("");
}

function renderLayers() {
  const list = document.getElementById("layers-list");
  document.getElementById("layer-count").textContent = String(store.elements.length);
  const icons = { frame: "#", rect: "□", ellipse: "○", line: "/", text: "T", sticky: "▤", pencil: "✎" };
  const reversed = [...store.elements].reverse();
  list.innerHTML = reversed
    .map(
      (el) => `
    <div class="layer-item ${el.id === store.selectedId ? "is-selected" : ""}" data-layer-id="${el.id}">
      <span class="layer-type">${icons[el.type] || "◆"}</span>
      <span class="layer-name">${el.name || el.type}</span>
      <button type="button" class="layer-act" data-layer-vis="${el.id}" title="Toggle visibility">${el.visible === false ? "○" : "●"}</button>
      <button type="button" class="layer-act" data-layer-lock="${el.id}" title="Toggle lock">${el.locked ? "🔒" : "·"}</button>
    </div>
  `
    )
    .join("");
}

function renderInspector() {
  const body = document.getElementById("inspector-body");
  const sel = store.getSelected();
  document.getElementById("inspector-type").textContent = sel ? sel.type : "Canvas";

  if (!sel) {
    body.innerHTML = `
      <div class="insp-empty">
        <p>Select any element on the canvas to inspect and adjust its layout, fill, stroke, or layer order.</p>
        <p><strong>Quick Shortcuts</strong><br>
        <span class="kbd">V</span> Select &nbsp; <span class="kbd">R</span> Rect &nbsp; <span class="kbd">O</span> Ellipse<br>
        <span class="kbd">F</span> Frame &nbsp; <span class="kbd">T</span> Text &nbsp; <span class="kbd">S</span> Sticky<br>
        <span class="kbd">P</span> Pencil &nbsp; <span class="kbd">H</span> Pan &nbsp; <span class="kbd">Del</span> Delete<br>
        <span class="kbd">Ctrl+D</span> Duplicate &nbsp; <span class="kbd">Ctrl+Z</span> Undo</p>
        <button type="button" class="btn btn-ghost btn-sm btn-block" id="btn-reset-demo">Reset Starter Wireframe</button>
      </div>
    `;
    document.getElementById("btn-reset-demo").addEventListener("click", () => {
      const starter = createStarterElements();
      store.setElements(starter);
      collab.syncAll(starter);
      fitToView();
      toast("Reset to starter UI wireframe");
    });
    return;
  }

  const swatches = COLOR_SWATCHES.map((c) => `<button type="button" class="swatch" style="background:${c}" data-swatch="${c}" aria-label="Color ${c}"></button>`).join("");

  body.innerHTML = `
    <div class="insp-section">
      <div class="insp-title">Identity</div>
      <div class="insp-field"><label>Name</label><input type="text" data-prop="name" value="${(sel.name || "").replaceAll('"', "&quot;")}"></div>
    </div>
    <div class="insp-section">
      <div class="insp-title">Layout</div>
      <div class="insp-grid">
        <div class="insp-field"><label>X</label><input type="number" data-prop="x" value="${Math.round(sel.x)}"></div>
        <div class="insp-field"><label>Y</label><input type="number" data-prop="y" value="${Math.round(sel.y)}"></div>
        <div class="insp-field"><label>W</label><input type="number" data-prop="w" value="${Math.round(sel.w || 0)}"></div>
        <div class="insp-field"><label>H</label><input type="number" data-prop="h" value="${Math.round(sel.h || 0)}"></div>
      </div>
      <div class="insp-grid">
        <div class="insp-field"><label>Radius</label><input type="number" min="0" max="100" data-prop="radius" value="${sel.radius ?? 0}"></div>
        <div class="insp-field"><label>Opacity</label><input type="number" min="0.1" max="1" step="0.05" data-prop="opacity" value="${sel.opacity ?? 1}"></div>
      </div>
    </div>
    <div class="insp-section">
      <div class="insp-title">Appearance</div>
      ${sel.type !== "line" && sel.type !== "pencil" ? `
        <div class="insp-field">
          <label>Fill</label>
          <div class="color-field">
            <input type="color" data-prop="fill" value="${/^#[0-9a-fA-F]{6}$/.test(sel.fill) ? sel.fill : "#6366f1"}">
            <input type="text" data-prop="fill" value="${sel.fill || "#6366f1"}">
          </div>
          <div class="swatch-grid">${swatches}</div>
        </div>
      ` : ""}
      <div class="insp-grid">
        <div class="insp-field"><label>Stroke</label><input type="color" data-prop="stroke" value="${/^#[0-9a-fA-F]{6}$/.test(sel.stroke) ? sel.stroke : "#334155"}"></div>
        <div class="insp-field"><label>Width</label><input type="number" min="0" max="24" step="0.5" data-prop="strokeWidth" value="${sel.strokeWidth ?? 0}"></div>
      </div>
      ${sel.type === "text" ? `
        <div class="insp-grid">
          <div class="insp-field"><label>Font Size</label><input type="number" min="10" max="96" data-prop="fontSize" value="${sel.fontSize || 16}"></div>
          <div class="insp-field"><label>Weight</label><select data-prop="fontWeight"><option value="400" ${sel.fontWeight == 400 ? "selected" : ""}>Regular</option><option value="600" ${sel.fontWeight == 600 ? "selected" : ""}>SemiBold</option><option value="700" ${sel.fontWeight == 700 ? "selected" : ""}>Bold</option></select></div>
        </div>
      ` : ""}
    </div>
    <div class="insp-section">
      <div class="insp-title">Layer Order</div>
      <div class="align-row">
        <button type="button" class="btn btn-ghost btn-sm" data-order="front" title="Bring to front">Front</button>
        <button type="button" class="btn btn-ghost btn-sm" data-order="up" title="Bring forward">&uarr;</button>
        <button type="button" class="btn btn-ghost btn-sm" data-order="down" title="Send backward">&darr;</button>
        <button type="button" class="btn btn-ghost btn-sm" data-order="back" title="Send to back">Back</button>
      </div>
    </div>
    <div class="row-2">
      <button type="button" class="btn btn-ghost btn-sm" id="btn-dup-el">Duplicate</button>
      <button type="button" class="btn btn-danger btn-sm" id="btn-del-el">Delete</button>
    </div>
  `;

  body.querySelectorAll("[data-prop]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const prop = inp.dataset.prop;
      const numeric = ["x", "y", "w", "h", "radius", "opacity", "strokeWidth", "fontSize", "fontWeight"];
      const updated = { ...sel, [prop]: numeric.includes(prop) ? Number(inp.value) : inp.value };
      store.upsert(updated, { record: false });
      collab.upsert(updated);
    });
    inp.addEventListener("change", () => store.pushHistory());
  });

  body.querySelectorAll("[data-swatch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const updated = { ...sel, fill: btn.dataset.swatch };
      store.upsert(updated);
      collab.upsert(updated);
    });
  });

  body.querySelectorAll("[data-order]").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.moveOrder(sel.id, btn.dataset.order);
      collab.syncAll(store.elements);
    });
  });

  document.getElementById("btn-dup-el").addEventListener("click", duplicateSelected);
  document.getElementById("btn-del-el").addEventListener("click", deleteSelected);
}

function duplicateSelected() {
  const sel = store.getSelected();
  if (!sel) return;
  const copy = { ...structuredClone(sel), id: uid(sel.type), x: sel.x + 24, y: sel.y + 24, name: `${sel.name || sel.type} Copy` };
  store.upsert(copy);
  store.select(copy.id);
  collab.upsert(copy);
}

function deleteSelected() {
  const sel = store.getSelected();
  if (!sel) return;
  store.remove(sel.id);
  collab.remove(sel.id);
}

function setTool(tool) {
  view.tool = tool;
  stage.dataset.tool = tool;
  document.querySelectorAll(".tool-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.tool === tool));
}

function updateHistoryButtons() {
  document.getElementById("btn-undo").disabled = !store.canUndo();
  document.getElementById("btn-redo").disabled = !store.canRedo();
}

function fitToView() {
  if (!store.elements.length) return;
  const xs = [];
  const ys = [];
  store.elements.forEach((e) => {
    const b = getBounds(e);
    xs.push(b.x, b.x + b.w);
    ys.push(b.y, b.y + b.h);
  });
  const rect = svg.getBoundingClientRect();
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const bw = Math.max(100, Math.max(...xs) - minX);
  const bh = Math.max(100, Math.max(...ys) - minY);
  const pad = 70;
  view.zoom = Math.min(1.5, Math.max(0.25, Math.min((rect.width - pad * 2) / bw, (rect.height - pad * 2) / bh)));
  view.x = (rect.width - bw * view.zoom) / 2 - minX * view.zoom;
  view.y = (rect.height - bh * view.zoom) / 2 - minY * view.zoom;
  updateTransform();
  renderSelection();
}

function startInlineEdit(el) {
  const editor = document.getElementById("inline-text-editor");
  const rect = svg.getBoundingClientRect();
  const sx = rect.left + view.x + el.x * view.zoom;
  const sy = rect.top + view.y + el.y * view.zoom;
  editor.value = el.text || "";
  editor.style.left = `${sx - rect.left}px`;
  editor.style.top = `${sy - rect.top}px`;
  editor.style.width = `${Math.max(140, (el.w || 180) * view.zoom)}px`;
  editor.style.height = `${Math.max(44, (el.h || 60) * view.zoom)}px`;
  editor.hidden = false;
  editor.focus();
  editor.select();

  const finish = () => {
    editor.hidden = true;
    const updated = { ...el, text: editor.value };
    store.upsert(updated);
    collab.upsert(updated);
    editor.removeEventListener("blur", finish);
    editor.removeEventListener("keydown", onKey);
  };
  const onKey = (e) => {
    if (e.key === "Escape") finish();
  };
  editor.addEventListener("blur", finish);
  editor.addEventListener("keydown", onKey);
}

/* Pointer interactions */
svg.addEventListener("pointerdown", (e) => {
  const pt = screenToWorld(e.clientX, e.clientY);
  if (view.tool === "hand" || view.spaceHeld || e.button === 1) {
    drag = { kind: "pan", startX: e.clientX, startY: e.clientY, origX: view.x, origY: view.y };
    stage.classList.add("is-panning");
    svg.setPointerCapture(e.pointerId);
    return;
  }

  const handle = e.target.getAttribute?.("data-handle");
  if (handle && store.getSelected()) {
    drag = { kind: "resize", handle, el: structuredClone(store.getSelected()), startX: pt.x, startY: pt.y };
    svg.setPointerCapture(e.pointerId);
    return;
  }

  if (view.tool === "select") {
    const target = e.target.closest?.("[data-id]");
    if (target) {
      const id = target.getAttribute("data-id");
      const el = store.elements.find((x) => x.id === id);
      store.select(id);
      if (el && !el.locked) {
        drag = { kind: "move", el: structuredClone(el), startX: pt.x, startY: pt.y };
        svg.setPointerCapture(e.pointerId);
      }
    } else {
      store.select(null);
    }
    return;
  }

  if (view.tool === "text") {
    const el = { id: uid("txt"), type: "text", name: "Text", x: snap(pt.x), y: snap(pt.y), w: 200, h: 36, text: "New heading", fill: document.documentElement.dataset.theme === "light" ? "#111827" : "#f8fafc", fontSize: 18, fontWeight: 600, opacity: 1, visible: true, locked: false };
    store.upsert(el);
    store.select(el.id);
    collab.upsert(el);
    setTool("select");
    startInlineEdit(el);
    return;
  }

  if (view.tool === "sticky") {
    const el = { id: uid("note"), type: "sticky", name: "Sticky Note", x: snap(pt.x), y: snap(pt.y), w: 200, h: 140, text: "Idea or UX note...", fill: "#fef08a", stroke: "#eab308", strokeWidth: 1.5, radius: 10, opacity: 1, shadow: true, visible: true, locked: false };
    store.upsert(el);
    store.select(el.id);
    collab.upsert(el);
    setTool("select");
    startInlineEdit(el);
    return;
  }

  if (view.tool === "pencil") {
    const el = { id: uid("path"), type: "pencil", name: "Sketch", x: 0, y: 0, w: 0, h: 0, points: [[Math.round(pt.x), Math.round(pt.y)]], stroke: "#6366f1", strokeWidth: 2.5, opacity: 1, visible: true, locked: false };
    store.upsert(el, { record: false });
    drag = { kind: "pencil", el };
    svg.setPointerCapture(e.pointerId);
    return;
  }

  const defaults = {
    frame: { fill: "#ffffff", stroke: "#cbd5e1", strokeWidth: 1.5, radius: 12, shadow: true, name: "Frame" },
    rect: { fill: "#6366f1", stroke: "none", strokeWidth: 0, radius: 10, shadow: false, name: "Rectangle" },
    ellipse: { fill: "#ec4899", stroke: "none", strokeWidth: 0, radius: 0, shadow: false, name: "Ellipse" },
    line: { fill: "none", stroke: "#f59e0b", strokeWidth: 3, radius: 0, shadow: false, name: "Line" },
  };
  const el = { id: uid(view.tool), type: view.tool, x: snap(pt.x), y: snap(pt.y), w: 1, h: 1, opacity: 1, visible: true, locked: false, ...defaults[view.tool] };
  store.upsert(el, { record: false });
  drag = { kind: "draw", el, startX: el.x, startY: el.y };
  svg.setPointerCapture(e.pointerId);
});

svg.addEventListener("pointermove", (e) => {
  const pt = screenToWorld(e.clientX, e.clientY);
  collab.sendCursor(pt.x, pt.y);
  if (!drag) return;

  if (drag.kind === "pan") {
    view.x = drag.origX + (e.clientX - drag.startX);
    view.y = drag.origY + (e.clientY - drag.startY);
    updateTransform();
  } else if (drag.kind === "move") {
    const dx = pt.x - drag.startX;
    const dy = pt.y - drag.startY;
    const moved = { ...drag.el, x: snap(drag.el.x + dx), y: snap(drag.el.y + dy) };
    store.upsert(moved, { record: false });
    collab.upsert(moved);
  } else if (drag.kind === "resize") {
    const dx = pt.x - drag.startX;
    const dy = pt.y - drag.startY;
    const next = { ...drag.el };
    if (drag.handle.includes("e")) next.w = Math.max(20, snap(drag.el.w + dx));
    if (drag.handle.includes("s")) next.h = Math.max(20, snap(drag.el.h + dy));
    if (drag.handle.includes("w")) { next.x = snap(drag.el.x + dx); next.w = Math.max(20, snap(drag.el.w - dx)); }
    if (drag.handle.includes("n")) { next.y = snap(drag.el.y + dy); next.h = Math.max(20, snap(drag.el.h - dy)); }
    store.upsert(next, { record: false });
    collab.upsert(next);
  } else if (drag.kind === "draw") {
    if (drag.el.type === "line") {
      drag.el.w = snap(pt.x - drag.startX);
      drag.el.h = snap(pt.y - drag.startY);
    } else {
      drag.el.x = Math.min(drag.startX, snap(pt.x));
      drag.el.y = Math.min(drag.startY, snap(pt.y));
      drag.el.w = Math.max(12, Math.abs(snap(pt.x) - drag.startX));
      drag.el.h = Math.max(12, Math.abs(snap(pt.y) - drag.startY));
    }
    store.upsert(drag.el, { record: false });
  } else if (drag.kind === "pencil") {
    drag.el.points.push([Math.round(pt.x), Math.round(pt.y)]);
    store.upsert(drag.el, { record: false });
  }
});

svg.addEventListener("pointerup", () => {
  if (!drag) return;
  stage.classList.remove("is-panning");
  if (drag.kind === "move" || drag.kind === "resize") {
    store.pushHistory();
  } else if (drag.kind === "draw" || drag.kind === "pencil") {
    store.pushHistory();
    store.select(drag.el.id);
    collab.upsert(drag.el);
    if (drag.kind === "draw") setTool("select");
  }
  drag = null;
});

svg.addEventListener("dblclick", (e) => {
  const target = e.target.closest?.("[data-id]");
  if (!target) return;
  const el = store.elements.find((x) => x.id === target.getAttribute("data-id"));
  if (el && (el.type === "text" || el.type === "sticky")) startInlineEdit(el);
});

svg.addEventListener("wheel", (e) => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    view.zoom = Math.min(4, Math.max(0.2, view.zoom * factor));
    updateTransform();
    renderSelection();
  } else {
    view.x -= e.deltaX;
    view.y -= e.deltaY;
    updateTransform();
  }
}, { passive: false });

/* Layers panel */
document.getElementById("layers-list").addEventListener("click", (e) => {
  const vis = e.target.closest("[data-layer-vis]");
  if (vis) {
    const el = store.elements.find((x) => x.id === vis.dataset.layerVis);
    if (el) { const u = { ...el, visible: el.visible === false }; store.upsert(u); collab.upsert(u); }
    return;
  }
  const lock = e.target.closest("[data-layer-lock]");
  if (lock) {
    const el = store.elements.find((x) => x.id === lock.dataset.layerLock);
    if (el) { const u = { ...el, locked: !el.locked }; store.upsert(u); collab.upsert(u); }
    return;
  }
  const row = e.target.closest("[data-layer-id]");
  if (row) store.select(row.dataset.layerId);
});

/* Toolbar & Controls */
document.querySelectorAll(".tool-btn").forEach((b) => b.addEventListener("click", () => setTool(b.dataset.tool)));
document.getElementById("btn-undo").addEventListener("click", () => { if (store.undo()) collab.syncAll(store.elements); });
document.getElementById("btn-redo").addEventListener("click", () => { if (store.redo()) collab.syncAll(store.elements); });
document.getElementById("btn-zoom-in").addEventListener("click", () => { view.zoom = Math.min(4, view.zoom * 1.15); updateTransform(); renderSelection(); });
document.getElementById("btn-zoom-out").addEventListener("click", () => { view.zoom = Math.max(0.2, view.zoom / 1.15); updateTransform(); renderSelection(); });
document.getElementById("btn-zoom-fit").addEventListener("click", fitToView);
document.getElementById("btn-snap").addEventListener("click", (e) => { view.snap = !view.snap; e.currentTarget.classList.toggle("is-active", view.snap); });
document.getElementById("btn-theme").addEventListener("click", (e) => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  e.currentTarget.innerHTML = next === "dark" ? "&#9790;" : "&#9728;";
});
document.getElementById("btn-share").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(location.href); toast("Collaboration room URL copied"); }
  catch { toast(`Room: ${ROOM_ID}`); }
});
document.getElementById("btn-export-svg").addEventListener("click", () => {
  if (exportElementsAsSvg(store.elements)) toast("Exported SVG");
});
document.getElementById("btn-export-png").addEventListener("click", () => {
  if (exportElementsAsPng(store.elements)) toast("Exported PNG (2×)");
});
document.getElementById("btn-export-json").addEventListener("click", () => {
  exportElementsAsJson(store.elements);
  toast("Exported project JSON");
});
document.getElementById("btn-import-json").addEventListener("click", () => document.getElementById("import-file").click());
document.getElementById("import-file").addEventListener("change", async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  try {
    const parsed = JSON.parse(await f.text());
    if (Array.isArray(parsed.elements)) {
      store.setElements(parsed.elements);
      collab.syncAll(parsed.elements);
      fitToView();
      toast("Imported canvas project");
    }
  } catch {
    toast("Invalid JSON file");
  } finally {
    e.target.value = "";
  }
});

/* Keyboard shortcuts */
document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea, select")) return;
  const k = e.key.toLowerCase();
  if (e.code === "Space") { view.spaceHeld = true; stage.dataset.tool = "hand"; return; }
  if (e.ctrlKey || e.metaKey) {
    if (k === "z") { e.preventDefault(); if (e.shiftKey ? store.redo() : store.undo()) collab.syncAll(store.elements); }
    else if (k === "d") { e.preventDefault(); duplicateSelected(); }
    return;
  }
  const map = { v: "select", h: "hand", f: "frame", r: "rect", o: "ellipse", l: "line", t: "text", s: "sticky", p: "pencil" };
  if (map[k]) setTool(map[k]);
  else if (e.key === "Delete" || e.key === "Backspace") deleteSelected();
});

document.addEventListener("keyup", (e) => {
  if (e.code === "Space") { view.spaceHeld = false; stage.dataset.tool = view.tool; }
});

/* Boot */
store.setElements(createStarterElements(), { record: true });
updateTransform();
fitToView();
collab.connect();
