import JSZip from 'jszip';
import type { Project } from '@/types';
import { getPath } from './fileTree';

/** Bundle every file in the project into a downloadable ZIP archive. */
export async function exportProjectAsZip(project: Project): Promise<void> {
  const zip = new JSZip();

  for (const node of Object.values(project.files)) {
    if (node.type !== 'file') continue;
    zip.file(getPath(project.files, node.id), node.content);
  }

  // Ensure empty folders are still represented.
  for (const node of Object.values(project.files)) {
    if (node.type === 'folder') zip.folder(getPath(project.files, node.id));
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const safeName = project.name.replace(/[^a-z0-9-_]+/gi, '-').toLowerCase() || 'project';
  triggerDownload(blob, `${safeName}.zip`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
