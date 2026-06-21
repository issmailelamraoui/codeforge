import type { LanguageId, LanguageMeta } from '@/types';

/** Metadata for every language the editor understands. */
export const LANGUAGES: Record<LanguageId, LanguageMeta> = {
  html: { id: 'html', label: 'HTML', monaco: 'html', runnable: false, web: true, color: '#e34c26' },
  css: { id: 'css', label: 'CSS', monaco: 'css', runnable: false, web: true, color: '#2965f1' },
  javascript: { id: 'javascript', label: 'JavaScript', monaco: 'javascript', runnable: false, web: true, color: '#f1e05a' },
  jsx: { id: 'jsx', label: 'React JSX', monaco: 'javascript', runnable: false, web: true, color: '#61dafb' },
  typescript: { id: 'typescript', label: 'TypeScript', monaco: 'typescript', runnable: false, web: false, color: '#3178c6' },
  tsx: { id: 'tsx', label: 'React TSX', monaco: 'typescript', runnable: false, web: false, color: '#3178c6' },
  python: { id: 'python', label: 'Python', monaco: 'python', runnable: true, web: false, color: '#3572A5' },
  java: { id: 'java', label: 'Java', monaco: 'java', runnable: true, web: false, color: '#b07219' },
  c: { id: 'c', label: 'C', monaco: 'c', runnable: true, web: false, color: '#555555' },
  cpp: { id: 'cpp', label: 'C++', monaco: 'cpp', runnable: true, web: false, color: '#f34b7d' },
  json: { id: 'json', label: 'JSON', monaco: 'json', runnable: false, web: false, color: '#cbcb41' },
  markdown: { id: 'markdown', label: 'Markdown', monaco: 'markdown', runnable: false, web: false, color: '#519aba' },
  plaintext: { id: 'plaintext', label: 'Plain Text', monaco: 'plaintext', runnable: false, web: false, color: '#9aa0a6' },
};

/** File extension -> language id. */
const EXTENSION_MAP: Record<string, LanguageId> = {
  html: 'html',
  htm: 'html',
  css: 'css',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'jsx',
  ts: 'typescript',
  tsx: 'tsx',
  py: 'python',
  java: 'java',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  json: 'json',
  md: 'markdown',
  markdown: 'markdown',
};

export function getExtension(filename: string): string {
  const dot = filename.lastIndexOf('.');
  return dot === -1 ? '' : filename.slice(dot + 1).toLowerCase();
}

/** Resolve a language id from a filename's extension. */
export function detectLanguage(filename: string): LanguageId {
  return EXTENSION_MAP[getExtension(filename)] ?? 'plaintext';
}

export function getLanguageMeta(filename: string): LanguageMeta {
  return LANGUAGES[detectLanguage(filename)];
}

/**
 * Piston runtime mapping. The `version` values are sensible defaults; the
 * execution layer queries the live /runtimes endpoint and upgrades these to the
 * latest available version automatically (see lib/execution.ts).
 */
export const PISTON_RUNTIMES: Partial<
  Record<LanguageId, { language: string; version: string; filename: string }>
> = {
  python: { language: 'python', version: '3.10.0', filename: 'main.py' },
  java: { language: 'java', version: '15.0.2', filename: 'Main.java' },
  c: { language: 'c', version: '10.2.0', filename: 'main.c' },
  cpp: { language: 'c++', version: '10.2.0', filename: 'main.cpp' },
  javascript: { language: 'javascript', version: '18.15.0', filename: 'index.js' },
  typescript: { language: 'typescript', version: '5.0.3', filename: 'index.ts' },
};

export function isRunnable(filename: string): boolean {
  return getLanguageMeta(filename).runnable;
}
