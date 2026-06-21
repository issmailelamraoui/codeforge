import { useMemo, useState, useCallback } from 'react';
import {
  ChevronRight,
  Folder,
  FolderOpen,
  FilePlus,
  FolderPlus,
  Trash2,
  Pencil,
  Files,
} from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';
import { getChildren } from '@/lib/fileTree';
import type { FileNode } from '@/types';
import { cn } from '@/lib/cn';
import { FileIcon } from '../ui/FileIcon';
import { IconButton } from '../ui/IconButton';
import { ContextMenu, MenuItem, MenuSeparator, type ContextMenuState } from '../ui/Menu';
import { InlineInput } from './InlineInput';

interface Creating {
  parentId: string | null;
  type: 'file' | 'folder';
}

interface MenuTarget extends ContextMenuState {
  node: FileNode | null; // null => root background
}

export function FileExplorer() {
  const files = useEditorStore((s) => s.project.files);
  const activeFileId = useEditorStore((s) => s.activeFileId);
  const createNode = useEditorStore((s) => s.createNode);
  const renameNode = useEditorStore((s) => s.renameNode);
  const deleteNode = useEditorStore((s) => s.deleteNode);
  const moveNode = useEditorStore((s) => s.moveNode);
  const openFile = useEditorStore((s) => s.openFile);

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [creating, setCreating] = useState<Creating | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [menu, setMenu] = useState<MenuTarget | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | 'root' | null>(null);

  const roots = useMemo(() => getChildren(files, null), [files]);

  const expand = useCallback((id: string) => {
    setExpanded((prev) => new Set(prev).add(id));
  }, []);

  const toggleExpand = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const startCreate = (parentId: string | null, type: 'file' | 'folder') => {
    if (parentId) expand(parentId);
    setRenamingId(null);
    setCreating({ parentId, type });
  };

  const handleDrop = (targetId: string | null) => {
    if (dragId) moveNode(dragId, targetId);
    setDragId(null);
    setDropTarget(null);
  };

  const openMenu = (e: React.MouseEvent, node: FileNode | null) => {
    e.preventDefault();
    e.stopPropagation();
    setMenu({ x: e.clientX, y: e.clientY, node });
  };

  /* Recursive row renderer ------------------------------------------------ */
  const renderNodes = (parentId: string | null, depth: number) => {
    const nodes = getChildren(files, parentId);
    return (
      <>
        {creating?.parentId === parentId && (
          <InlineInput
            indent={depth}
            icon={
              creating.type === 'folder' ? (
                <Folder size={15} className="shrink-0 text-content-muted" />
              ) : (
                <Files size={15} className="shrink-0 text-content-muted" />
              )
            }
            onCommit={(value) => {
              const id = createNode(parentId, value, creating.type);
              if (id) {
                setCreating(null);
                return true;
              }
              return false;
            }}
            onCancel={() => setCreating(null)}
          />
        )}
        {nodes.map((node) => (
          <TreeRow
            key={node.id}
            node={node}
            depth={depth}
            isActive={node.id === activeFileId}
            isExpanded={expanded.has(node.id)}
            isRenaming={renamingId === node.id}
            isDropTarget={dropTarget === node.id}
            onToggle={() => toggleExpand(node.id)}
            onOpen={() => openFile(node.id)}
            onContextMenu={(e) => openMenu(e, node)}
            onRenameCommit={(value) => {
              if (renameNode(node.id, value)) {
                setRenamingId(null);
                return true;
              }
              return false;
            }}
            onRenameCancel={() => setRenamingId(null)}
            // drag & drop
            onDragStart={() => setDragId(node.id)}
            onDragEnd={() => {
              setDragId(null);
              setDropTarget(null);
            }}
            onDragOverFolder={() => node.type === 'folder' && dragId && setDropTarget(node.id)}
            onDropOnFolder={() => node.type === 'folder' && handleDrop(node.id)}
          >
            {node.type === 'folder' && expanded.has(node.id) && renderNodes(node.id, depth + 1)}
          </TreeRow>
        ))}
      </>
    );
  };

  const isEmpty = roots.length === 0 && !creating;

  return (
    <div className="flex h-full flex-col bg-bg-surface">
      {/* Header */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-border px-3">
        <span className="text-2xs font-semibold uppercase tracking-wider text-content-secondary">
          Explorer
        </span>
        <div className="flex items-center gap-0.5">
          <IconButton
            size="sm"
            icon={<FilePlus size={15} />}
            label="New file"
            onClick={() => startCreate(null, 'file')}
          />
          <IconButton
            size="sm"
            icon={<FolderPlus size={15} />}
            label="New folder"
            onClick={() => startCreate(null, 'folder')}
          />
        </div>
      </div>

      {/* Tree / empty state */}
      <div
        className="no-scrollbar flex-1 overflow-y-auto py-1.5"
        onContextMenu={(e) => {
          if (e.target === e.currentTarget) openMenu(e, null);
        }}
        onDragOver={(e) => {
          if (dragId) {
            e.preventDefault();
            if (e.target === e.currentTarget) setDropTarget('root');
          }
        }}
        onDrop={() => dropTarget === 'root' && handleDrop(null)}
      >
        {isEmpty ? (
          <button
            onClick={() => startCreate(null, 'file')}
            className="mx-2 mt-2 flex w-[calc(100%-1rem)] flex-col items-center gap-2 rounded-lg border border-dashed border-border-strong px-4 py-6 text-center text-content-muted transition-colors hover:border-brand hover:text-content-secondary"
          >
            <FilePlus size={20} />
            <span className="text-xs">No files yet. Create one to start.</span>
          </button>
        ) : (
          <div
            className={cn(
              'min-h-full',
              dropTarget === 'root' && 'rounded bg-brand-subtle/30 ring-1 ring-inset ring-brand/40',
            )}
          >
            {renderNodes(null, 0)}
          </div>
        )}
      </div>

      <ContextMenu state={menu} onClose={() => setMenu(null)}>
        {menu?.node?.type === 'folder' && (
          <>
            <MenuItem icon={<FilePlus size={15} />} onSelect={() => startCreate(menu.node!.id, 'file')}>
              New file
            </MenuItem>
            <MenuItem
              icon={<FolderPlus size={15} />}
              onSelect={() => startCreate(menu.node!.id, 'folder')}
            >
              New folder
            </MenuItem>
            <MenuSeparator />
          </>
        )}
        {menu?.node ? (
          <>
            <MenuItem icon={<Pencil size={15} />} onSelect={() => setRenamingId(menu.node!.id)}>
              Rename
            </MenuItem>
            <MenuItem
              icon={<Trash2 size={15} />}
              danger
              onSelect={() => {
                if (confirm(`Delete "${menu.node!.name}"? This cannot be undone.`)) {
                  deleteNode(menu.node!.id);
                }
              }}
            >
              Delete
            </MenuItem>
          </>
        ) : (
          <>
            <MenuItem icon={<FilePlus size={15} />} onSelect={() => startCreate(null, 'file')}>
              New file
            </MenuItem>
            <MenuItem icon={<FolderPlus size={15} />} onSelect={() => startCreate(null, 'folder')}>
              New folder
            </MenuItem>
          </>
        )}
      </ContextMenu>
    </div>
  );
}

/* --------------------------------- Row ----------------------------------- */

interface TreeRowProps {
  node: FileNode;
  depth: number;
  isActive: boolean;
  isExpanded: boolean;
  isRenaming: boolean;
  isDropTarget: boolean;
  onToggle: () => void;
  onOpen: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onRenameCommit: (value: string) => boolean;
  onRenameCancel: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDragOverFolder: () => void;
  onDropOnFolder: () => void;
  children?: React.ReactNode;
}

function TreeRow({
  node,
  depth,
  isActive,
  isExpanded,
  isRenaming,
  isDropTarget,
  onToggle,
  onOpen,
  onContextMenu,
  onRenameCommit,
  onRenameCancel,
  onDragStart,
  onDragEnd,
  onDragOverFolder,
  onDropOnFolder,
  children,
}: TreeRowProps) {
  const isFolder = node.type === 'folder';

  if (isRenaming) {
    return (
      <InlineInput
        indent={depth}
        initialValue={node.name}
        icon={
          isFolder ? (
            <Folder size={15} className="shrink-0 text-content-muted" />
          ) : (
            <FileIcon filename={node.name} />
          )
        }
        onCommit={onRenameCommit}
        onCancel={onRenameCancel}
      />
    );
  }

  return (
    <>
      <div
        role="treeitem"
        draggable
        onDragStart={(e) => {
          e.stopPropagation();
          onDragStart();
        }}
        onDragEnd={onDragEnd}
        onDragOver={(e) => {
          if (isFolder) {
            e.preventDefault();
            e.stopPropagation();
            onDragOverFolder();
          }
        }}
        onDrop={(e) => {
          if (isFolder) {
            e.preventDefault();
            e.stopPropagation();
            onDropOnFolder();
          }
        }}
        onClick={() => (isFolder ? onToggle() : onOpen())}
        onContextMenu={onContextMenu}
        style={{ paddingLeft: depth * 12 + 8 }}
        className={cn(
          'group relative flex h-7 cursor-pointer select-none items-center gap-1.5 pr-2 text-xs transition-colors duration-150',
          isActive
            ? 'bg-bg-active text-content-primary'
            : 'text-content-secondary hover:bg-bg-hover',
          isDropTarget && 'bg-brand-subtle/40 ring-1 ring-inset ring-brand/50',
        )}
      >
        {isActive && <span className="absolute inset-y-0 left-0 w-0.5 bg-brand" />}
        {isFolder ? (
          <ChevronRight
            size={13}
            className={cn(
              'shrink-0 text-content-muted transition-transform duration-150',
              isExpanded && 'rotate-90',
            )}
          />
        ) : (
          <span className="w-[13px] shrink-0" />
        )}
        {isFolder ? (
          isExpanded ? (
            <FolderOpen size={15} className="shrink-0 text-content-secondary" />
          ) : (
            <Folder size={15} className="shrink-0 text-content-muted" />
          )
        ) : (
          <FileIcon filename={node.name} />
        )}
        <span className="truncate">{node.name}</span>
      </div>
      {children}
    </>
  );
}
