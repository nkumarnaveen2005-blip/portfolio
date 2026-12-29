export const COLOR_SWATCHES = [
  "#6366f1",
  "#4f46e5",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#0ea5e9",
  "#ef4444",
  "#1e293b",
  "#f8fafc",
  "#fef08a",
];

export function uid(prefix = "el") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createStarterElements() {
  return [
    {
      id: "frame-hero",
      type: "frame",
      name: "Mobile Onboarding Screen",
      x: 120,
      y: 80,
      w: 360,
      h: 520,
      fill: "#ffffff",
      stroke: "#cbd5e1",
      strokeWidth: 1.5,
      radius: 24,
      opacity: 1,
      shadow: true,
      visible: true,
      locked: false,
    },
    {
      id: "el-badge",
      type: "rect",
      name: "Header Pill",
      x: 152,
      y: 120,
      w: 112,
      h: 28,
      fill: "#eef2ff",
      stroke: "#c7d2fe",
      strokeWidth: 1,
      radius: 14,
      opacity: 1,
      shadow: false,
      visible: true,
      locked: false,
    },
    {
      id: "el-badge-text",
      type: "text",
      name: "Badge Label",
      x: 177,
      y: 127,
      w: 84,
      h: 22,
      text: "NEW FLOW",
      fill: "#4f46e5",
      fontSize: 11,
      fontWeight: 700,
      opacity: 1,
      visible: true,
      locked: false,
    },
    {
      id: "el-title",
      type: "text",
      name: "Headline",
      x: 152,
      y: 170,
      w: 296,
      h: 72,
      text: "Design together in real time.",
      fill: "#0f172a",
      fontSize: 28,
      fontWeight: 700,
      opacity: 1,
      visible: true,
      locked: false,
    },
    {
      id: "el-sub",
      type: "text",
      name: "Body Copy",
      x: 152,
      y: 256,
      w: 290,
      h: 48,
      text: "Explore wireframes, leave sticky feedback, and export crisp SVG assets.",
      fill: "#475569",
      fontSize: 14,
      fontWeight: 400,
      opacity: 1,
      visible: true,
      locked: false,
    },
    {
      id: "el-card",
      type: "rect",
      name: "Feature Visual Card",
      x: 152,
      y: 326,
      w: 296,
      h: 156,
      fill: "#1e293b",
      stroke: "none",
      strokeWidth: 0,
      radius: 16,
      opacity: 1,
      shadow: true,
      visible: true,
      locked: false,
    },
    {
      id: "el-orb-1",
      type: "ellipse",
      name: "Accent Orb",
      x: 204,
      y: 356,
      w: 88,
      h: 88,
      fill: "#6366f1",
      stroke: "none",
      strokeWidth: 0,
      opacity: 0.92,
      visible: true,
      locked: false,
    },
    {
      id: "el-orb-2",
      type: "ellipse",
      name: "Pink Orb",
      x: 264,
      y: 374,
      w: 72,
      h: 72,
      fill: "#ec4899",
      stroke: "none",
      strokeWidth: 0,
      opacity: 0.85,
      visible: true,
      locked: false,
    },
    {
      id: "el-cta",
      type: "rect",
      name: "Primary CTA Button",
      x: 152,
      y: 514,
      w: 296,
      h: 48,
      fill: "#4f46e5",
      stroke: "none",
      strokeWidth: 0,
      radius: 12,
      opacity: 1,
      shadow: false,
      visible: true,
      locked: false,
    },
    {
      id: "el-cta-text",
      type: "text",
      name: "CTA Label",
      x: 258,
      y: 529,
      w: 120,
      h: 24,
      text: "Get Started",
      fill: "#ffffff",
      fontSize: 15,
      fontWeight: 600,
      opacity: 1,
      visible: true,
      locked: false,
    },
    {
      id: "sticky-1",
      type: "sticky",
      name: "UX Review Note",
      x: 540,
      y: 120,
      w: 210,
      h: 150,
      text: "UX Note:\nTry double-clicking any text or sticky to edit inline.\n\nOpen a second browser tab to see live multiplayer cursors!",
      fill: "#fef08a",
      stroke: "#eab308",
      strokeWidth: 1.5,
      radius: 10,
      opacity: 1,
      shadow: true,
      visible: true,
      locked: false,
    },
    {
      id: "sticky-2",
      type: "sticky",
      name: "Accessibility Check",
      x: 540,
      y: 300,
      w: 210,
      h: 120,
      text: "A11y Check:\nCTA contrast ratio > 7:1.\nVerify focus states & touch target >= 44px.",
      fill: "#bae6fd",
      stroke: "#0284c7",
      strokeWidth: 1.5,
      radius: 10,
      opacity: 1,
      shadow: true,
      visible: true,
      locked: false,
    },
  ];
}

export class DesignStore {
  constructor(onChange) {
    this.elements = [];
    this.selectedId = null;
    this.history = [];
    this.historyIndex = -1;
    this.maxHistory = 50;
    this.onChange = onChange;
  }

  setElements(elements, { record = true, notify = true } = {}) {
    this.elements = structuredClone(elements);
    if (this.selectedId && !this.elements.some((e) => e.id === this.selectedId)) {
      this.selectedId = null;
    }
    if (record) this.pushHistory();
    if (notify) this.onChange();
  }

  pushHistory() {
    this.history = this.history.slice(0, this.historyIndex + 1);
    this.history.push(structuredClone(this.elements));
    if (this.history.length > this.maxHistory) this.history.shift();
    else this.historyIndex += 1;
  }

  canUndo() { return this.historyIndex > 0; }
  canRedo() { return this.historyIndex < this.history.length - 1; }

  undo() {
    if (!this.canUndo()) return false;
    this.historyIndex -= 1;
    this.elements = structuredClone(this.history[this.historyIndex]);
    this.onChange();
    return true;
  }

  redo() {
    if (!this.canRedo()) return false;
    this.historyIndex += 1;
    this.elements = structuredClone(this.history[this.historyIndex]);
    this.onChange();
    return true;
  }

  getSelected() {
    return this.elements.find((e) => e.id === this.selectedId) || null;
  }

  select(id) {
    this.selectedId = id;
    this.onChange();
  }

  upsert(el, { record = true } = {}) {
    const idx = this.elements.findIndex((e) => e.id === el.id);
    if (idx >= 0) this.elements[idx] = structuredClone(el);
    else this.elements.push(structuredClone(el));
    if (record) this.pushHistory();
    this.onChange();
  }

  remove(id, { record = true } = {}) {
    this.elements = this.elements.filter((e) => e.id !== id);
    if (this.selectedId === id) this.selectedId = null;
    if (record) this.pushHistory();
    this.onChange();
  }

  moveOrder(id, direction) {
    const idx = this.elements.findIndex((e) => e.id === id);
    if (idx < 0) return;
    if (direction === "front" && idx < this.elements.length - 1) {
      const [item] = this.elements.splice(idx, 1);
      this.elements.push(item);
    } else if (direction === "back" && idx > 0) {
      const [item] = this.elements.splice(idx, 1);
      this.elements.unshift(item);
    } else if (direction === "up" && idx < this.elements.length - 1) {
      [this.elements[idx], this.elements[idx + 1]] = [this.elements[idx + 1], this.elements[idx]];
    } else if (direction === "down" && idx > 0) {
      [this.elements[idx], this.elements[idx - 1]] = [this.elements[idx - 1], this.elements[idx]];
    }
    this.pushHistory();
    this.onChange();
  }
}
