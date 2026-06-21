import { PanelResizeHandle } from 'react-resizable-panels';
import { cn } from '@/lib/cn';

/** A slim draggable divider that highlights on hover/drag. */
export function ResizeHandle({ direction = 'horizontal' }: { direction?: 'horizontal' | 'vertical' }) {
  const isH = direction === 'horizontal';
  return (
    <PanelResizeHandle
      className={cn(
        'group relative flex items-center justify-center bg-border transition-colors data-[resize-handle-state=drag]:bg-brand data-[resize-handle-state=hover]:bg-brand/60',
        isH ? 'w-px cursor-col-resize' : 'h-px cursor-row-resize',
      )}
    >
      {/* Larger invisible hit area for easier grabbing. */}
      <span
        className={cn('absolute z-10', isH ? 'inset-y-0 -inset-x-1.5' : 'inset-x-0 -inset-y-1.5')}
      />
    </PanelResizeHandle>
  );
}
