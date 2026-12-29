export function exportElementsAsSvg(elements, filename = "canvasflow-design.svg") {
  const visible = elements.filter((e) => e.visible !== false);
  if (!visible.length) return false;

  const xs = [];
  const ys = [];
  visible.forEach((e) => {
    if (e.type === "line") {
      xs.push(e.x, e.x + (e.w || 0));
      ys.push(e.y, e.y + (e.h || 0));
    } else if (e.type === "pencil" && Array.isArray(e.points)) {
      e.points.forEach(([px, py]) => { xs.push(px); ys.push(py); });
    } else {
      xs.push(e.x, e.x + (e.w || 0));
      ys.push(e.y, e.y + (e.h || 0));
    }
  });
  const minX = Math.min(...xs) - 24;
  const minY = Math.min(...ys) - 24;
  const maxX = Math.max(...xs) + 24;
  const maxY = Math.max(...ys) + 24;
  const w = Math.max(100, Math.round(maxX - minX));
  const h = Math.max(100, Math.round(maxY - minY));

  const esc = (s) => String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

  const body = visible
    .map((e) => {
      const op = e.opacity ?? 1;
      if (e.type === "rect" || e.type === "frame") {
        return `<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="${e.radius || 0}" fill="${esc(e.fill || "#fff")}" stroke="${esc(e.stroke || "none")}" stroke-width="${e.strokeWidth || 0}" opacity="${op}"/>`;
      }
      if (e.type === "ellipse") {
        return `<ellipse cx="${e.x + e.w / 2}" cy="${e.y + e.h / 2}" rx="${Math.abs(e.w) / 2}" ry="${Math.abs(e.h) / 2}" fill="${esc(e.fill || "#6366f1")}" stroke="${esc(e.stroke || "none")}" stroke-width="${e.strokeWidth || 0}" opacity="${op}"/>`;
      }
      if (e.type === "line") {
        return `<line x1="${e.x}" y1="${e.y}" x2="${e.x + e.w}" y2="${e.y + e.h}" stroke="${esc(e.stroke || "#6366f1")}" stroke-width="${e.strokeWidth || 2}" stroke-linecap="round" opacity="${op}"/>`;
      }
      if (e.type === "pencil" && Array.isArray(e.points)) {
        const d = e.points.map(([px, py], i) => `${i === 0 ? "M" : "L"}${px},${py}`).join(" ");
        return `<path d="${d}" fill="none" stroke="${esc(e.stroke || "#6366f1")}" stroke-width="${e.strokeWidth || 2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
      }
      if (e.type === "text") {
        return `<text x="${e.x}" y="${e.y + (e.fontSize || 16)}" fill="${esc(e.fill || "#111827")}" font-family="Inter, sans-serif" font-size="${e.fontSize || 16}" font-weight="${e.fontWeight || 500}" opacity="${op}">${esc(e.text)}</text>`;
      }
      if (e.type === "sticky") {
        const lines = String(e.text || "").split("\n");
        const tspans = lines.map((ln, idx) => `<tspan x="${e.x + 12}" dy="${idx === 0 ? 0 : 18}">${esc(ln)}</tspan>`).join("");
        return `<g opacity="${op}"><rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="${e.radius || 8}" fill="${esc(e.fill || "#fef08a")}" stroke="${esc(e.stroke || "#eab308")}" stroke-width="1.5"/><text x="${e.x + 12}" y="${e.y + 26}" fill="#1e293b" font-family="Inter, sans-serif" font-size="13">${tspans}</text></g>`;
      }
      return "";
    })
    .join("\n  ");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${w} ${h}" width="${w}" height="${h}">\n  ${body}\n</svg>`;
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  download(blob, filename);
  return true;
}

export function exportElementsAsPng(elements, filename = "canvasflow-design.png") {
  const visible = elements.filter((e) => e.visible !== false);
  if (!visible.length) return false;
  const xs = [];
  const ys = [];
  visible.forEach((e) => {
    if (e.type === "pencil" && Array.isArray(e.points)) e.points.forEach(([px, py]) => { xs.push(px); ys.push(py); });
    else { xs.push(e.x, e.x + (e.w || 0)); ys.push(e.y, e.y + (e.h || 0)); }
  });
  const minX = Math.min(...xs) - 24;
  const minY = Math.min(...ys) - 24;
  const w = Math.max(200, Math.round(Math.max(...xs) + 24 - minX));
  const h = Math.max(200, Math.round(Math.max(...ys) + 24 - minY));

  const svgNode = document.getElementById("elements-layer").cloneNode(true);
  const wrapper = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${w} ${h}" width="${w * 2}" height="${h * 2}"><rect x="${minX}" y="${minY}" width="${w}" height="${h}" fill="#f8fafc"/>${svgNode.innerHTML}</svg>`;
  const img = new Image();
  const url = URL.createObjectURL(new Blob([wrapper], { type: "image/svg+xml;charset=utf-8" }));
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = w * 2;
    canvas.height = h * 2;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) download(blob, filename);
      URL.revokeObjectURL(url);
    });
  };
  img.src = url;
  return true;
}

export function exportElementsAsJson(elements, filename = "canvasflow-project.json") {
  const blob = new Blob([JSON.stringify({ app: "CanvasFlow", version: 1, elements }, null, 2)], { type: "application/json" });
  download(blob, filename);
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
