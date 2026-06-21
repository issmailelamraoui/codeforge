import type { FileNode, Project } from '@/types';
import { uid } from './id';

/** Children of a node (or of the root when parentId is null), sorted. */
export function getChildren(files: Record<string, FileNode>, parentId: string | null): FileNode[] {
  return Object.values(files)
    .filter((n) => n.parentId === parentId)
    .sort(sortNodes);
}

/** Folders first, then alphabetical (case-insensitive). */
export function sortNodes(a: FileNode, b: FileNode): number {
  if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
  return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
}

/** Full slash-delimited path of a node, e.g. "src/utils/math.js". */
export function getPath(files: Record<string, FileNode>, id: string): string {
  const parts: string[] = [];
  let current: FileNode | undefined = files[id];
  while (current) {
    parts.unshift(current.name);
    current = current.parentId ? files[current.parentId] : undefined;
  }
  return parts.join('/');
}

/** All descendant ids of a node (not including the node itself). */
export function getDescendantIds(files: Record<string, FileNode>, id: string): string[] {
  const result: string[] = [];
  const stack = getChildren(files, id).map((n) => n.id);
  while (stack.length) {
    const current = stack.pop()!;
    result.push(current);
    for (const child of getChildren(files, current)) stack.push(child.id);
  }
  return result;
}

/** True if `name` already exists among siblings under `parentId`. */
export function nameExists(
  files: Record<string, FileNode>,
  parentId: string | null,
  name: string,
  excludeId?: string,
): boolean {
  return getChildren(files, parentId).some(
    (n) => n.id !== excludeId && n.name.toLowerCase() === name.toLowerCase(),
  );
}

/** Would moving `nodeId` under `targetId` create a cycle? */
export function isDescendantOf(
  files: Record<string, FileNode>,
  nodeId: string,
  targetId: string | null,
): boolean {
  let current = targetId;
  while (current) {
    if (current === nodeId) return true;
    current = files[current]?.parentId ?? null;
  }
  return false;
}

/**
 * Build a flat file map from a list of `{ path, content }` entries, creating
 * intermediate folders as needed. Used by project templates.
 */
export function buildFilesFromPaths(
  entries: { path: string; content: string }[],
): Record<string, FileNode> {
  const files: Record<string, FileNode> = {};
  const folderIds = new Map<string, string>(); // folderPath -> id

  const ensureFolder = (path: string): string | null => {
    if (!path) return null;
    if (folderIds.has(path)) return folderIds.get(path)!;
    const segments = path.split('/');
    const name = segments.pop()!;
    const parentPath = segments.join('/');
    const parentId = ensureFolder(parentPath);
    const id = uid('d');
    files[id] = { id, name, type: 'folder', parentId, content: '' };
    folderIds.set(path, id);
    return id;
  };

  for (const entry of entries) {
    const segments = entry.path.split('/');
    const name = segments.pop()!;
    const parentId = ensureFolder(segments.join('/'));
    const id = uid('f');
    files[id] = { id, name, type: 'file', parentId, content: entry.content };
  }

  return files;
}

/** Find the first file matching a predicate, ordered by tree position. */
export function findFile(
  files: Record<string, FileNode>,
  predicate: (n: FileNode) => boolean,
): FileNode | undefined {
  const walk = (parentId: string | null): FileNode | undefined => {
    for (const node of getChildren(files, parentId)) {
      if (node.type === 'file' && predicate(node)) return node;
      if (node.type === 'folder') {
        const found = walk(node.id);
        if (found) return found;
      }
    }
    return undefined;
  };
  return walk(null);
}

/** Convenience: pull the entry HTML file for the live preview, if any. */
export function findEntryHtml(files: Record<string, FileNode>): FileNode | undefined {
  return (
    findFile(files, (n) => n.name.toLowerCase() === 'index.html') ??
    findFile(files, (n) => n.name.toLowerCase().endsWith('.html'))
  );
}

export function touchProject(project: Project): Project {
  return { ...project, updatedAt: Date.now() };
}
