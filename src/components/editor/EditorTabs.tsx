import { useState } from 'react';
import { X } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';
import { cn } from '@/lib/cn';
import { FileIcon } from '../ui/FileIcon';
import { ContextMenu, MenuItem, type ContextMenuState } from '../ui/Menu';

interface MenuState extends ContextMenuState {
  fileId: string;
}

export function EditorTabs() {
  const files = useEditorStore((s) => s.project.files);
  const openFileIds = useEditorStore((s) => s.openFileIds);
  const activeFileId = useEditorStore((s) => s.activeFileId);
  const setActiveFile = useEditorStore((s) => s.setActiveFile);
  const closeFile = useEditorStore((s) => s.closeFile);
  const closeOtherFiles = useEditorStore((s) => s.closeOtherFiles);
  const reorderTabs = useEditorStore((s) => s.reorderTabs);

  const [menu, setMenu] = useState<MenuState | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  if (openFileIds.length === 0) return null;

  return (
    <div className="flex h-9 shrink-0 items-stretch overflow-x-auto border-b border-border bg-bg-surface no-scrollbar">
      {openFileIds.map((id) => {
        const file = files[id];
        if (!file) return null;
        const active = id === activeFileId;
        return (
          <div
            key={id}
            role="tab"
            aria-selected={active}
            draggable
            onDragStart={() => setDragId(id)}
            onDragEnd={() => setDragId(null)}
            onDragOver={(e) => {
              e.preventDefault();
              if (dragId && dragId !== id) reorderTabs(dragId, id);
            }}
            onClick={() => setActiveFile(id)}
            onAuxClick={(e) => e.button === 1 && closeFile(id)}
            onContextMenu={(e) => {
              e.preventDefault();
              setMenu({ x: e.clientX, y: e.clientY, fileId: id });
            }}
            className={cn(
              'group relative flex max-w-[200px] cursor-pointer items-center gap-2 border-r border-border px-3 text-[13px] transition-colors duration-150',
              active
                ? 'bg-bg-base text-content-primary'
                : 'bg-bg-surface text-content-muted hover:bg-bg-hover hover:text-content-secondary',
            )}
          >
            {active && <span className="absolute inset-x-0 top-0 h-px bg-brand" />}
            <FileIcon filename={file.name} size={14} />
            <span className="truncate">{file.name}</span>
            <button
              aria-label={`Close ${file.name}`}
              onClick={(e) => {
                e.stopPropagation();
                closeFile(id);
              }}
              className={cn(
                'flex h-4 w-4 shrink-0 items-center justify-center rounded transition-opacity duration-150 hover:bg-bg-active',
                active ? 'opacity-70 hover:opacity-100' : 'opacity-0 group-hover:opacity-70',
              )}
            >
              <X size={13} />
            </button>
          </div>
        );
      })}

      <ContextMenu state={menu} onClose={() => setMenu(null)}>
        <MenuItem onSelect={() => menu && closeFile(menu.fileId)}>Close</MenuItem>
        <MenuItem onSelect={() => menu && closeOtherFiles(menu.fileId)}>Close others</MenuItem>
      </ContextMenu>
    </div>
  );
}
