import type { FileNode } from '@/types';
import { getPath, findEntryHtml } from './fileTree';
import { getExtension } from '@/constants/languages';

const REACT_CDN = 'https://unpkg.com/react@18/umd/react.development.js';
const REACT_DOM_CDN = 'https://unpkg.com/react-dom@18/umd/react-dom.development.js';
const BABEL_CDN = 'https://unpkg.com/@babel/standalone/babel.min.js';

/**
 * Script injected into every preview. It forwards console output and runtime
 * errors to the parent window via postMessage so the Console panel can show
 * them, and reports load failures gracefully.
 */
const CONSOLE_BRIDGE = `
<script>
(function () {
  var send = function (level, args) {
    try {
      var text = Array.prototype.map.call(args, function (a) {
        if (a instanceof Error) return a.stack || a.message;
        if (typeof a === 'object') { try { return JSON.stringify(a, null, 2); } catch (e) { return String(a); } }
        return String(a);
      }).join(' ');
      parent.postMessage({ source: 'codeforge-preview', level: level, text: text }, '*');
    } catch (e) {}
  };
  ['log', 'info', 'warn', 'error'].forEach(function (level) {
    var original = console[level];
    console[level] = function () { send(level, arguments); original && original.apply(console, arguments); };
  });
  window.addEventListener('error', function (e) {
    send('error', [e.message + (e.filename ? ' (' + e.filename.split('/').pop() + ':' + e.lineno + ')' : '')]);
  });
  window.addEventListener('unhandledrejection', function (e) {
    send('error', ['Unhandled promise rejection: ' + (e.reason && e.reason.message ? e.reason.message : e.reason)]);
  });
})();
<\/script>
`;

/** Build a `path -> node` map for resolving relative references. */
function buildPathIndex(files: Record<string, FileNode>): Map<string, FileNode> {
  const index = new Map<string, FileNode>();
  for (const node of Object.values(files)) {
    if (node.type === 'file') index.set(getPath(files, node.id), node);
  }
  return index;
}

/** Resolve a possibly-relative reference against a base directory path. */
function resolveRef(baseDir: string, ref: string): string {
  const fromRoot = ref.startsWith('/');
  const baseParts = fromRoot || !baseDir ? [] : baseDir.split('/');
  const stack = [...baseParts];
  for (const part of (fromRoot ? ref.slice(1) : ref).split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') stack.pop();
    else stack.push(part);
  }
  return stack.join('/');
}

function isExternal(url: string): boolean {
  return /^(https?:)?\/\//i.test(url) || url.startsWith('data:');
}

export interface PreviewBuild {
  html: string | null;
  /** Reason there's nothing to preview, for the empty state. */
  reason?: 'no-html';
}

/**
 * Assemble a single self-contained HTML document (for an iframe `srcdoc`) from
 * the project's files: inlines local stylesheets and scripts, transpiles JSX
 * via Babel, and injects the console bridge.
 */
export function buildPreviewDocument(files: Record<string, FileNode>): PreviewBuild {
  const entry = findEntryHtml(files);
  if (!entry) return { html: null, reason: 'no-html' };

  const pathIndex = buildPathIndex(files);
  const entryPath = getPath(files, entry.id);
  const baseDir = entryPath.includes('/') ? entryPath.slice(0, entryPath.lastIndexOf('/')) : '';

  let doc: Document;
  try {
    doc = new DOMParser().parseFromString(entry.content, 'text/html');
  } catch {
    return { html: entry.content };
  }

  let needsBabel = false;
  const resolve = (ref: string) => pathIndex.get(resolveRef(baseDir, ref));

  // Inline local stylesheets.
  doc.querySelectorAll('link[rel="stylesheet"][href]').forEach((link) => {
    const href = link.getAttribute('href')!;
    if (isExternal(href)) return;
    const node = resolve(href);
    if (!node) return;
    const style = doc.createElement('style');
    style.setAttribute('data-href', href);
    style.textContent = node.content;
    link.replaceWith(style);
  });

  // Inline local scripts (and detect JSX/Babel usage).
  doc.querySelectorAll('script[src]').forEach((script) => {
    const src = script.getAttribute('src')!;
    if (isExternal(src)) return;
    const node = resolve(src);
    if (!node) return;
    const ext = getExtension(node.name);
    const type = (script.getAttribute('type') || '').toLowerCase();
    const isJsx = ext === 'jsx' || ext === 'tsx' || type.includes('babel');

    const inline = doc.createElement('script');
    if (isJsx) {
      inline.setAttribute('type', 'text/babel');
      inline.setAttribute('data-presets', ext === 'tsx' ? 'react,typescript' : 'react');
      needsBabel = true;
    } else if (type) {
      inline.setAttribute('type', type);
    }
    inline.textContent = node.content;
    script.replaceWith(inline);
  });

  // Inline <script type="text/babel"> that were already inline.
  doc.querySelectorAll('script[type="text/babel"]:not([src])').forEach(() => {
    needsBabel = true;
  });

  const head = doc.head || doc.createElement('head');

  // Inject runtime dependencies for JSX, before the babel scripts run.
  if (needsBabel) {
    const deps = [REACT_CDN, REACT_DOM_CDN, BABEL_CDN];
    deps.reverse().forEach((url) => {
      const s = doc.createElement('script');
      s.src = url;
      head.insertBefore(s, head.firstChild);
    });
  }

  let serialized = `<!doctype html>\n${doc.documentElement.outerHTML}`;
  // Console bridge must run first — prepend into <head>.
  serialized = serialized.replace(/<head[^>]*>/i, (m) => `${m}${CONSOLE_BRIDGE}`);

  return { html: serialized };
}

export function hasWebPreview(files: Record<string, FileNode>): boolean {
  return !!findEntryHtml(files);
}
