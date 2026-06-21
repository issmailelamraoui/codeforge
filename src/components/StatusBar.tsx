import { Check, Circle, Loader2, Cpu } from 'lucide-react';
import { useEditorStore, selectActiveFile } from '@/store/editorStore';
import { useRunStore } from '@/store/runStore';
import { getLanguageMeta } from '@/constants/languages';
import { getPath } from '@/lib/fileTree';

export function StatusBar() {
  const activeFile = useEditorStore(selectActiveFile);
  const files = useEditorStore((s) => s.project.files);
  const dirty = useEditorStore((s) => s.dirty);
  const running = useRunStore((s) => s.running);
  const provider = useRunStore((s) => s.provider);

  const meta = activeFile ? getLanguageMeta(activeFile.name) : null;
  const path = activeFile ? getPath(files, activeFile.id) : null;

  return (
    <footer className="flex h-6 shrink-0 items-center justify-between border-t border-border bg-bg-elevated px-3 text-2xs text-content-muted">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          {running ? (
            <>
              <Loader2 size={11} className="animate-spin text-accent-green" /> Running
            </>
          ) : dirty ? (
            <>
              <Circle size={9} className="fill-accent-yellow text-accent-yellow" /> Unsaved changes
            </>
          ) : (
            <>
              <Check size={11} className="text-accent-green" /> All changes saved
            </>
          )}
        </span>
        {path && <span className="hidden truncate md:inline">{path}</span>}
      </div>
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1 capitalize">
          <Cpu size={11} /> {provider}
        </span>
        <span className="hidden sm:inline">Spaces: 2</span>
        <span className="hidden sm:inline">UTF-8</span>
        {meta && (
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
            {meta.label}
          </span>
        )}
      </div>
    </footer>
  );
}
