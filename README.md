# ⚡ CodeForge

A professional, full-featured **online code editor** in the browser — think CodeSandbox / StackBlitz / Replit — built with React, Vite, TypeScript, Tailwind CSS and the Monaco editor (the engine behind VS Code).

Write HTML/CSS/JS/JSX with a **live preview**, or write Python / Java / C / C++ and **run** it through a safe, sandboxed execution API. Everything is saved locally and can be exported as a ZIP.

---

## ✨ Features

- **Monaco-powered editor** with syntax highlighting & IntelliSense for HTML, CSS, JavaScript, JSX, TypeScript, Python, Java, C and C++. Language mode auto-detects from the file extension.
- **VS Code–style tabs** — open multiple files, reorder by dragging, middle-click or right-click to close.
- **File explorer** with create / rename / delete, nested folders, drag-and-drop to move, and right-click context menus.
- **Live preview** for web projects in a sandboxed `<iframe>` that updates as you type. Local `<link>` / `<script>` references are inlined automatically, and **JSX is transpiled on the fly with Babel**.
  - Desktop / tablet / mobile **viewport toggle**, plus **reload** and **open-in-new-tab**.
- **Run non-web languages** (Python, Java, C, C++) via the **Piston API** (default, free, no key) or **Judge0**. Output streams into a terminal-style **console** showing stdout, stderr, exit code and execution time, with optional **stdin**.
- **Console bridge** — `console.log`/errors from the live preview are forwarded into the Console panel.
- **Polished, themeable UI** — VS Code "Dark+" by default with a one-click **light theme**, a real design-token system, lucide icons, smooth transitions, and designed empty / loading / error states.
- **Resizable, collapsible panels** (explorer · editor · console · preview) with draggable dividers; layout is remembered.
- **Persistence** — autosaves to `localStorage` (and on ⌘/Ctrl‑S). Create **New Projects** from templates or **Export as ZIP**.
- **Responsive** — on phones the panes collapse into a clean bottom-tab layout.

---

## 🚀 Getting started

Requires **Node 18+**.

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default <http://localhost:5173>).

### Other scripts

| Command             | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm run dev`       | Start the Vite dev server.                    |
| `npm run build`     | Type-check and build for production (`dist/`). |
| `npm run preview`   | Preview the production build locally.         |
| `npm run typecheck` | Run the TypeScript compiler (no emit).        |

> The Monaco editor and the React/Babel runtimes used for the JSX preview load
> from a CDN, so an internet connection is needed the first time.

---

## ⚙️ Configuring the code-execution API

Running Python/Java/C/C++ never touches your machine — code is sent to a sandboxed execution service. By default CodeForge uses the **public Piston API**, which needs **no API key**, so it works out of the box.

To customise it, copy `.env.example` to `.env` and edit the values, then restart `npm run dev`:

```bash
cp .env.example .env
```

### Option A — Piston (default)

```env
VITE_EXECUTION_PROVIDER=piston
# Optional: point at your own self-hosted Piston instance
VITE_PISTON_URL=https://emkc.org/api/v2/piston
```

Self-hosting Piston (recommended for heavy use) is documented at
<https://github.com/engineer-man/piston>.

### Option B — Judge0 (requires a RapidAPI key)

1. Subscribe to [Judge0 CE on RapidAPI](https://rapidapi.com/judge0-official/api/judge0-ce) and copy your key.
2. Set the following in `.env`:

```env
VITE_EXECUTION_PROVIDER=judge0
VITE_JUDGE0_URL=https://judge0-ce.p.rapidapi.com
VITE_JUDGE0_HOST=judge0-ce.p.rapidapi.com
VITE_JUDGE0_KEY=your-rapidapi-key-here
```

### Plugging in a different provider

All execution logic is isolated in [`src/lib/execution.ts`](src/lib/execution.ts).
The dispatcher returns a normalized `ExecutionResult`, so adding a new backend is
just a matter of writing one `async` function and wiring it into `executeCode()`.
Language → runtime mappings live in [`src/constants/languages.ts`](src/constants/languages.ts).

---

## 🗂️ Project structure

```
src/
├── main.tsx · App.tsx · index.css      # entry, shell, design tokens
├── types/                              # Project / FileNode / Execution models
├── constants/languages.ts             # ext → Monaco lang + runtime + icon
├── data/templates.ts                  # starter projects (web, react, py, java, c/c++)
├── lib/
│   ├── storage.ts                     # localStorage persistence
│   ├── fileTree.ts                    # tree helpers (children, paths, move…)
│   ├── preview.ts                     # inline css/js + Babel → iframe srcdoc
│   ├── execution.ts                   # Piston / Judge0 provider abstraction
│   └── exportZip.ts                   # JSZip export
├── store/
│   ├── editorStore.ts                 # files, tabs, theme, layout (zustand)
│   └── runStore.ts                    # console output + run state
├── hooks/                             # useMediaQuery, useDebouncedValue
└── components/
    ├── Toolbar.tsx · StatusBar.tsx · NewProjectModal.tsx
    ├── sidebar/    FileExplorer · InlineInput
    ├── editor/     EditorPane · EditorTabs · MonacoView
    ├── preview/    PreviewPane
    ├── console/    ConsolePanel
    ├── layout/     DesktopLayout · MobileLayout · ResizeHandle
    └── ui/         Button · IconButton · Tooltip · Modal · Menu · Spinner · FileIcon
```

---

## 🔒 A note on safety

- The live preview runs inside a **sandboxed iframe** (`allow-scripts`, no same-origin), isolating it from the app.
- Compiled/interpreted languages are executed **remotely** in the provider's sandbox — arbitrary code is **never** run on the host serving CodeForge.

---

## 🧭 Tips

- **⌘/Ctrl‑S** saves; the app also autosaves a moment after you stop typing.
- Right-click files/folders (or the empty explorer area) for actions.
- Toggle the explorer, console and preview from the toolbar icons on the right.
- Switch to the **React (JSX)** template from *New project* to see live Babel transpilation.

---

Built with React · Vite · TypeScript · Tailwind CSS · Monaco · zustand · lucide-react.
