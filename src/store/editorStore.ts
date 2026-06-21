import { create } from 'zustand';
import type { DeviceMode, FileNode, Project, ThemeMode } from '@/types';
import { uid } from '@/lib/id';
import {
  getChildren,
  getDescendantIds,
  isDescendantOf,
  nameExists,
  findEntryHtml,
} from '@/lib/fileTree';
import { hasWebPreview } from '@/lib/preview';
import {
  loadProject,
  loadTheme,
  loadUI,
  saveProject,
  saveTheme,
  saveUI,
} from '@/lib/storage';
import { createProjectFromTemplate, createEmptyProject } from '@/data/templates';

interface EditorState {
  project: Project;
  openFileIds: string[];
  activeFileId: string | null;
  theme: ThemeMode;
  device: DeviceMode;
  sidebarOpen: boolean;
  consoleOpen: boolean;
  previewOpen: boolean;
  dirty: boolean;
  lastSavedAt: number | null;

  // file system -----------------------------------------------------------
  createNode: (parentId: string | null, name: string, type: 'file' | 'folder') => string | null;
  renameNode: (id: string, name: string) => boolean;
  deleteNode: (id: string) => void;
  moveNode: (id: string, newParentId: string | null) => void;
  updateContent: (id: string, content: string) => void;

  // tabs ------------------------------------------------------------------
  openFile: (id: string) => void;
  closeFile: (id: string) => void;
  closeOtherFiles: (id: string) => void;
  setActiveFile: (id: string) => void;
  reorderTabs: (fromId: string, toId: string) => void;

  // project ---------------------------------------------------------------
  newProject: (templateKey: string | null, name?: string) => void;
  renameProject: (name: string) => void;
  save: () => void;

  // ui --------------------------------------------------------------------
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setDevice: (device: DeviceMode) => void;
  setSidebar: (open: boolean) => void;
  toggleSidebar: () => void;
  setConsole: (open: boolean) => void;
  toggleConsole: () => void;
  setPreview: (open: boolean) => void;
  togglePreview: () => void;
}

function applyTheme(theme: ThemeMode) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('light', theme === 'light');
}

/** Choose a sensible file to show on first load. */
function pickInitialFile(project: Project): string | null {
  const entry = findEntryHtml(project.files);
  if (entry) return entry.id;
  const firstFile = Object.values(project.files).find((n) => n.type === 'file');
  return firstFile?.id ?? null;
}

function initProject(): Project {
  return loadProject() ?? createProjectFromTemplate('web');
}

const initialProject = initProject();
const initialTheme = loadTheme();
applyTheme(initialTheme);

const persistedUI = loadUI();
const validOpen = (persistedUI?.openFileIds ?? []).filter(
  (id) => initialProject.files[id]?.type === 'file',
);
const initialActive =
  persistedUI?.activeFileId && initialProject.files[persistedUI.activeFileId]
    ? persistedUI.activeFileId
    : pickInitialFile(initialProject);
const initialOpen = validOpen.length
  ? validOpen
  : initialActive
    ? [initialActive]
    : [];

export const useEditorStore = create<EditorState>((set, get) => ({
  project: initialProject,
  openFileIds: initialOpen,
  activeFileId: initialActive,
  theme: initialTheme,
  device: 'desktop',
  sidebarOpen: true,
  consoleOpen: !hasWebPreview(initialProject.files),
  previewOpen: hasWebPreview(initialProject.files),
  dirty: false,
  lastSavedAt: null,

  createNode: (parentId, rawName, type) => {
    const name = rawName.trim();
    if (!name) return null;
    const { project } = get();
    if (nameExists(project.files, parentId, name)) return null;

    const id = uid(type === 'folder' ? 'd' : 'f');
    const node: FileNode = { id, name, type, parentId, content: '' };
    set((state) => ({
      project: {
        ...state.project,
        files: { ...state.project.files, [id]: node },
        updatedAt: Date.now(),
      },
      dirty: true,
    }));
    if (type === 'file') get().openFile(id);
    return id;
  },

  renameNode: (id, rawName) => {
    const name = rawName.trim();
    const { project } = get();
    const node = project.files[id];
    if (!node || !name) return false;
    if (nameExists(project.files, node.parentId, name, id)) return false;

    set((state) => ({
      project: {
        ...state.project,
        files: { ...state.project.files, [id]: { ...node, name } },
        updatedAt: Date.now(),
      },
      dirty: true,
    }));
    return true;
  },

  deleteNode: (id) => {
    const { project } = get();
    if (!project.files[id]) return;
    const idsToRemove = new Set([id, ...getDescendantIds(project.files, id)]);

    const files = { ...project.files };
    idsToRemove.forEach((rid) => delete files[rid]);

    set((state) => {
      const openFileIds = state.openFileIds.filter((fid) => !idsToRemove.has(fid));
      let activeFileId = state.activeFileId;
      if (activeFileId && idsToRemove.has(activeFileId)) {
        activeFileId = openFileIds[openFileIds.length - 1] ?? null;
      }
      return {
        project: { ...state.project, files, updatedAt: Date.now() },
        openFileIds,
        activeFileId,
        dirty: true,
      };
    });
  },

  moveNode: (id, newParentId) => {
    const { project } = get();
    const node = project.files[id];
    if (!node || node.parentId === newParentId) return;
    // Disallow moving a folder into itself/its descendants.
    if (newParentId && isDescendantOf(project.files, id, newParentId)) return;
    if (nameExists(project.files, newParentId, node.name, id)) return;

    set((state) => ({
      project: {
        ...state.project,
        files: { ...state.project.files, [id]: { ...node, parentId: newParentId } },
        updatedAt: Date.now(),
      },
      dirty: true,
    }));
  },

  updateContent: (id, content) => {
    const node = get().project.files[id];
    if (!node || node.content === content) return;
    set((state) => ({
      project: {
        ...state.project,
        files: { ...state.project.files, [id]: { ...node, content } },
        updatedAt: Date.now(),
      },
      dirty: true,
    }));
  },

  openFile: (id) => {
    const node = get().project.files[id];
    if (!node || node.type !== 'file') return;
    set((state) => ({
      openFileIds: state.openFileIds.includes(id)
        ? state.openFileIds
        : [...state.openFileIds, id],
      activeFileId: id,
    }));
  },

  closeFile: (id) => {
    set((state) => {
      const idx = state.openFileIds.indexOf(id);
      const openFileIds = state.openFileIds.filter((fid) => fid !== id);
      let activeFileId = state.activeFileId;
      if (activeFileId === id) {
        activeFileId = openFileIds[idx] ?? openFileIds[idx - 1] ?? openFileIds[0] ?? null;
      }
      return { openFileIds, activeFileId };
    });
  },

  closeOtherFiles: (id) => {
    set((state) => ({
      openFileIds: state.openFileIds.includes(id) ? [id] : state.openFileIds,
      activeFileId: id,
    }));
  },

  setActiveFile: (id) => set({ activeFileId: id }),

  reorderTabs: (fromId, toId) => {
    set((state) => {
      const ids = [...state.openFileIds];
      const from = ids.indexOf(fromId);
      const to = ids.indexOf(toId);
      if (from === -1 || to === -1) return {};
      ids.splice(to, 0, ids.splice(from, 1)[0]);
      return { openFileIds: ids };
    });
  },

  newProject: (templateKey, name) => {
    const project = templateKey
      ? createProjectFromTemplate(templateKey, name)
      : createEmptyProject(name);
    const active = pickInitialFile(project);
    set({
      project,
      openFileIds: active ? [active] : [],
      activeFileId: active,
      previewOpen: hasWebPreview(project.files),
      consoleOpen: !hasWebPreview(project.files),
      dirty: true,
    });
    get().save();
  },

  renameProject: (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    set((state) => ({
      project: { ...state.project, name: trimmed, updatedAt: Date.now() },
      dirty: true,
    }));
  },

  save: () => {
    const { project, openFileIds, activeFileId } = get();
    saveProject(project);
    saveUI({ openFileIds, activeFileId });
    set({ dirty: false, lastSavedAt: Date.now() });
  },

  setTheme: (theme) => {
    applyTheme(theme);
    saveTheme(theme);
    set({ theme });
  },

  toggleTheme: () => get().setTheme(get().theme === 'dark' ? 'light' : 'dark'),

  setDevice: (device) => set({ device }),
  setSidebar: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setConsole: (open) => set({ consoleOpen: open }),
  toggleConsole: () => set((s) => ({ consoleOpen: !s.consoleOpen })),
  setPreview: (open) => set({ previewOpen: open }),
  togglePreview: () => set((s) => ({ previewOpen: !s.previewOpen })),
}));

// Derived selector helpers (kept outside the store to avoid re-renders).
export const selectActiveFile = (state: EditorState): FileNode | null =>
  state.activeFileId ? (state.project.files[state.activeFileId] ?? null) : null;

export const selectRootChildren = (state: EditorState) =>
  getChildren(state.project.files, null);
