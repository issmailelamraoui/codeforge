import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Tooltip } from './Tooltip';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label: string;
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
  active?: boolean;
  size?: 'sm' | 'md';
  showTooltip?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    { icon, label, tooltipSide = 'bottom', active, size = 'md', showTooltip = true, className, ...props },
    ref,
  ) => {
    const button = (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        className={cn(
          'focus-ring inline-flex items-center justify-center rounded-md transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40',
          size === 'sm' ? 'h-7 w-7' : 'h-8 w-8',
          active
            ? 'bg-brand-subtle text-brand'
            : 'text-content-secondary hover:bg-bg-hover hover:text-content-primary',
          className,
        )}
        {...props}
      >
        {icon}
      </button>
    );

    if (!showTooltip) return button;
    return (
      <Tooltip label={label} side={tooltipSide}>
        {button}
      </Tooltip>
    );
  },
);
IconButton.displayName = 'IconButton';
