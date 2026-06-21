import type { Project, ThemeMode } from '@/types';

const PROJECT_KEY = 'codeforge.project.v1';
const THEME_KEY = 'codeforge.theme.v1';
const UI_KEY = 'codeforge.ui.v1';

export interface PersistedUI {
  openFileIds: string[];
  activeFileId: string | null;
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadProject(): Project | null {
  const project = safeParse<Project>(localStorage.getItem(PROJECT_KEY));
  if (!project || typeof project !== 'object' || !project.files) return null;
  return project;
}

export function saveProject(project: Project): void {
  try {
    localStorage.setItem(PROJECT_KEY, JSON.stringify(project));
  } catch (err) {
    // Most likely a quota error — surface it without crashing the editor.
    console.error('Failed to persist project to localStorage:', err);
  }
}

export function loadTheme(): ThemeMode {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function saveTheme(theme: ThemeMode): void {
  localStorage.setItem(THEME_KEY, theme);
}

export function loadUI(): PersistedUI | null {
  return safeParse<PersistedUI>(localStorage.getItem(UI_KEY));
}

export function saveUI(ui: PersistedUI): void {
  try {
    localStorage.setItem(UI_KEY, JSON.stringify(ui));
  } catch {
    /* non-critical */
  }
}
