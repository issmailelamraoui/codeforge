import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface TooltipProps {
  label: ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  children: ReactNode;
  className?: string;
}

const SIDE_STYLES: Record<NonNullable<TooltipProps['side']>, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

/** Lightweight CSS tooltip — appears on hover/focus after a short delay. */
export function Tooltip({ label, side = 'bottom', children, className }: TooltipProps) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocusCapture={() => setOpen(true)}
      onBlurCapture={() => setOpen(false)}
    >
      {children}
      {open && label && (
        <span
          role="tooltip"
          className={cn(
            'pointer-events-none absolute z-50 animate-fade-in whitespace-nowrap rounded-md border border-border-strong bg-bg-elevated px-2 py-1 text-2xs font-medium text-content-primary shadow-dropdown',
            SIDE_STYLES[side],
          )}
        >
          {label}
        </span>
      )}
    </span>
  );
}
