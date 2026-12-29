# #04 — FolioCraft: UI/UX Portfolio Builder

- **Difficulty:** Beginner
- **Description:** Interactive UI/UX portfolio generator with live responsive preview, design token customization, case study management, and one-click standalone HTML export.
- **Reference Repo:** [cobidev/gatsby-simplefolio](https://github.com/cobidev/gatsby-simplefolio)
- **Hub Page:** [https://akash-c17.github.io/projecthub/projects/4](https://akash-c17.github.io/projecthub/projects/4)

---

## Features

- **Split-Pane Live Studio:** Edit your profile, case studies, skills, and experience while viewing real-time updates inside an isolated `iframe` preview.
- **Responsive Viewport Switcher:** Preview Desktop (`100%`), Tablet (`768px`), and Mobile (`390px`) layouts or launch a full-screen preview.
- **Design Token Customizer:**
  - 4 curated theme presets (**Minimal Studio**, **Midnight Editorial**, **Warm Paper**, **Ocean Slate**)
  - Custom accent color picker with automatic accessible button text contrast
  - 4 typography pairings (**Editorial**, **Modern Studio**, **Swiss Clean**, **Craft & Code**)
  - Adjustable corner radius, section spacing density, and section visibility toggles
- **Case Study & Experience CRUD:** Add, edit, duplicate, reorder (`↑`/`↓`), and delete case studies with impact metrics, tags, gradient/image covers, and links.
- **Import / Export:** Export a complete self-contained **standalone `.html` portfolio**, or save/reload your editable `.json` configuration.
- **Validation, Persistence & Accessibility:**
  - Inline validation for required fields, emails, and `http(s)://` URLs
  - Polished empty states with direct call-to-action buttons
  - Automatic `localStorage` persistence with undo/redo history
  - Accessible keyboard navigation (skip link, arrow-key tabs, focus rings, `Escape` to close modals, `Ctrl/Cmd+S` save toast, `Ctrl/Cmd+Z` / `Ctrl/Cmd+Shift+Z` undo/redo)
  - XSS-safe HTML escaping and URL sanitization in both preview and export

---

## Project Structure

```text
04-portfolio-builder/
├── index.html       # Studio shell, ARIA tabs, modals, preview frame
├── styles.css       # Editor UI design tokens and responsive layout
├── js/
│   ├── defaults.js  # Theme presets, fonts, cover gradients, sample UI/UX data
│   ├── renderer.js  # Pure standalone HTML/CSS portfolio generator (preview + export)
│   └── app.js       # State, undo/redo, validation, CRUD, import/export, shortcuts
└── README.md
```

---

## Getting Started

No build step or package manager is required. Because `index.html` uses ES modules (`type="module"`), serve the folder over HTTP:

```bash
# Option 1: Python
python -m http.server 8000

# Option 2: uv (if global python is not installed)
uv run --no-project python -m http.server 8000

# Option 3: Node
npx serve .
```

Then open [http://localhost:8000](http://localhost:8000).

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `←` / `→` | Navigate editor tabs |
| `Ctrl/Cmd + S` | Force save to `localStorage` |
| `Ctrl/Cmd + Z` | Undo (outside text inputs) |
| `Ctrl/Cmd + Shift + Z` | Redo (outside text inputs) |
| `Escape` | Close active modal or full-screen preview |

---

## Starter Tasks Checklist

- [x] Scaffold a clean starter app inside this folder (HTML/CSS/JS) with responsive layout.
- [x] Implement the core interactive feature and add clear usage instructions to this README.
- [x] Add basic input validation, empty states, and accessible keyboard navigation.
