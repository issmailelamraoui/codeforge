import { useMemo, useState } from 'react';
import { Monitor, Tablet, Smartphone, RotateCw, ExternalLink, Globe } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { buildPreviewDocument } from '@/lib/preview';
import type { DeviceMode } from '@/types';
import { cn } from '@/lib/cn';
import { IconButton } from '../ui/IconButton';

const DEVICE_SIZES: Record<DeviceMode, { w: number | null; h: number | null; label: string }> = {
  desktop: { w: null, h: null, label: 'Responsive' },
  tablet: { w: 768, h: 1024, label: '768 × 1024' },
  mobile: { w: 390, h: 844, label: '390 × 844' },
};

const DEVICE_ICONS: Record<DeviceMode, typeof Monitor> = {
  desktop: Monitor,
  tablet: Tablet,
  mobile: Smartphone,
};

export function PreviewPane() {
  const files = useEditorStore((s) => s.project.files);
  const device = useEditorStore((s) => s.device);
  const setDevice = useEditorStore((s) => s.setDevice);
  const [reloadKey, setReloadKey] = useState(0);

  // Rebuild the preview a beat after typing stops to keep the editor snappy.
  const debouncedFiles = useDebouncedValue(files, 350);
  const build = useMemo(() => buildPreviewDocument(debouncedFiles), [debouncedFiles]);

  const openInNewTab = () => {
    if (!build.html) return;
    const blob = new Blob([build.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };

  const size = DEVICE_SIZES[device];

  return (
    <div className="flex h-full flex-col bg-bg-base">
      {/* Device / actions toolbar */}
      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border bg-bg-elevated px-2">
        <div className="flex items-center gap-0.5 rounded-md bg-bg-inset p-0.5">
          {(Object.keys(DEVICE_SIZES) as DeviceMode[]).map((mode) => {
            const Icon = DEVICE_ICONS[mode];
            return (
              <button
                key={mode}
                onClick={() => setDevice(mode)}
                aria-label={`${mode} preview`}
                className={cn(
                  'focus-ring flex h-6 w-7 items-center justify-center rounded transition-colors',
                  device === mode
                    ? 'bg-bg-active text-content-primary shadow-sm'
                    : 'text-content-muted hover:text-content-secondary',
                )}
              >
                <Icon size={14} />
              </button>
            );
          })}
        </div>

        <span className="hidden truncate text-2xs text-content-muted sm:block">{size.label}</span>

        <div className="flex items-center gap-0.5">
          <IconButton
            size="sm"
            icon={<RotateCw size={14} />}
            label="Reload preview"
            onClick={() => setReloadKey((k) => k + 1)}
          />
          <IconButton
            size="sm"
            icon={<ExternalLink size={14} />}
            label="Open in new tab"
            onClick={openInNewTab}
            disabled={!build.html}
          />
        </div>
      </div>

      {/* Preview surface */}
      <div className="relative flex-1 overflow-auto bg-dots">
        {build.html ? (
          <div
            className={cn(
              'flex min-h-full min-w-full',
              device === 'desktop' ? '' : 'items-start justify-center p-5',
            )}
          >
            <div
              className={cn(
                'overflow-hidden bg-white',
                device === 'desktop'
                  ? 'h-full w-full'
                  : 'rounded-2xl border-4 border-bg-active shadow-panel',
              )}
              style={
                device === 'desktop'
                  ? undefined
                  : { width: size.w ?? undefined, height: size.h ?? undefined, maxWidth: '100%' }
              }
            >
              <iframe
                key={reloadKey}
                title="Live preview"
                srcDoc={build.html}
                sandbox="allow-scripts allow-modals allow-forms allow-popups allow-pointer-lock"
                className="h-full w-full border-0 bg-white"
                style={device === 'desktop' ? { minHeight: '100%' } : undefined}
              />
            </div>
          </div>
        ) : (
          <PreviewEmptyState />
        )}
      </div>
    </div>
  );
}

function PreviewEmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-bg-elevated text-content-muted shadow-sm">
        <Globe size={30} />
      </div>
      <div>
        <h2 className="text-base font-semibold text-content-primary">Nothing to preview</h2>
        <p className="mt-1 max-w-xs text-sm text-content-secondary">
          Add an <code className="rounded bg-bg-inset px-1 py-0.5 text-xs text-brand">index.html</code>{' '}
          file (with optional CSS, JS or JSX) to see your site render live here.
        </p>
      </div>
    </div>
  );
}
