import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';

/* ----------------------------- Menu items -------------------------------- */

interface MenuItemProps {
  icon?: ReactNode;
  children: ReactNode;
  onSelect?: () => void;
  danger?: boolean;
  shortcut?: string;
  disabled?: boolean;
}

export function MenuItem({ icon, children, onSelect, danger, shortcut, disabled }: MenuItemProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
      className={cn(
        'flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[13px] transition-colors duration-150 disabled:opacity-40',
        danger
          ? 'text-accent-red hover:bg-accent-red/15'
          : 'text-content-primary hover:bg-bg-hover',
      )}
    >
      {icon && <span className="flex h-4 w-4 items-center justify-center text-content-secondary">{icon}</span>}
      <span className="flex-1">{children}</span>
      {shortcut && <span className="text-2xs text-content-muted">{shortcut}</span>}
    </button>
  );
}

export function MenuSeparator() {
  return <div className="my-1 h-px bg-border" />;
}

function MenuSurface({ children }: { children: ReactNode }) {
  return (
    <div className="min-w-[180px] animate-scale-in rounded-lg border border-border-strong bg-bg-elevated p-1 shadow-dropdown">
      {children}
    </div>
  );
}

/* --------------------------- Dropdown (anchored) ------------------------- */

interface DropdownMenuProps {
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode;
  children: ReactNode;
  align?: 'left' | 'right';
}

export function DropdownMenu({ trigger, children, align = 'left' }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <div
          className={cn('absolute top-full z-50 mt-1.5', align === 'right' ? 'right-0' : 'left-0')}
          onClick={() => setOpen(false)}
        >
          <MenuSurface>{children}</MenuSurface>
        </div>
      )}
    </div>
  );
}

/* ----------------------- Context menu (position) ------------------------- */

export interface ContextMenuState {
  x: number;
  y: number;
}

interface ContextMenuProps {
  state: ContextMenuState | null;
  onClose: () => void;
  children: ReactNode;
}

export function ContextMenu({ state, onClose, children }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<ContextMenuState | null>(state);

  useEffect(() => setPos(state), [state]);

  useEffect(() => {
    if (!state) return;
    const onClick = () => onClose();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [state, onClose]);

  // Keep the menu inside the viewport.
  useEffect(() => {
    if (!state || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = Math.min(state.x, window.innerWidth - rect.width - 8);
    const y = Math.min(state.y, window.innerHeight - rect.height - 8);
    setPos({ x, y });
  }, [state]);

  if (!state || !pos) return null;

  return createPortal(
    <div
      ref={ref}
      style={{ left: pos.x, top: pos.y }}
      className="fixed z-[90]"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={onClose}
    >
      <MenuSurface>{children}</MenuSurface>
    </div>,
    document.body,
  );
}
