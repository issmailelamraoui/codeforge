import { useEffect, useRef, useState } from 'react';
import { Terminal, Trash2, ChevronRight, CornerDownLeft, Loader2 } from 'lucide-react';
import { useRunStore, type TerminalStream } from '@/store/runStore';
import { cn } from '@/lib/cn';
import { IconButton } from '../ui/IconButton';

const STREAM_STYLES: Record<TerminalStream, string> = {
  stdout: 'text-content-primary',
  stderr: 'text-accent-red',
  error: 'text-accent-red',
  warn: 'text-accent-yellow',
  log: 'text-content-secondary',
  info: 'text-brand',
  system: 'text-accent-purple',
  status: '',
};

export function ConsolePanel() {
  const entries = useRunStore((s) => s.entries);
  const running = useRunStore((s) => s.running);
  const provider = useRunStore((s) => s.provider);
  const stdin = useRunStore((s) => s.stdin);
  const setStdin = useRunStore((s) => s.setStdin);
  const clear = useRunStore((s) => s.clear);

  const [showStdin, setShowStdin] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries, running]);

  return (
    <div className="flex h-full flex-col bg-bg-inset">
      {/* Header */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-border bg-bg-elevated px-2.5">
        <div className="flex items-center gap-2 text-content-secondary">
          <Terminal size={14} />
          <span className="text-2xs font-semibold uppercase tracking-wider">Console</span>
          {running && <Loader2 size={12} className="animate-spin text-accent-green" />}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="hidden rounded border border-border bg-bg-inset px-1.5 py-0.5 text-2xs capitalize text-content-muted sm:block">
            {provider}
          </span>
          <button
            onClick={() => setShowStdin((s) => !s)}
            className={cn(
              'focus-ring rounded px-1.5 py-1 text-2xs font-medium transition-colors',
              showStdin ? 'bg-brand-subtle text-brand' : 'text-content-muted hover:text-content-secondary',
            )}
          >
            stdin
          </button>
          <IconButton size="sm" icon={<Trash2 size={14} />} label="Clear console" onClick={clear} />
        </div>
      </div>

      {/* stdin input */}
      {showStdin && (
        <div className="shrink-0 border-b border-border bg-bg-base px-2.5 py-2">
          <label className="mb-1 block text-2xs font-medium text-content-muted">
            Standard input (passed to the program)
          </label>
          <textarea
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            rows={2}
            placeholder="Type input here, one value per line…"
            className="focus-ring w-full resize-none rounded-md border border-border bg-bg-inset px-2 py-1.5 font-mono text-xs text-content-primary placeholder:text-content-muted"
            spellCheck={false}
          />
        </div>
      )}

      {/* Output */}
      <div ref={scrollRef} className="flex-1 overflow-auto px-3 py-2 font-mono text-xs leading-relaxed">
        {entries.length === 0 ? (
          <EmptyConsole />
        ) : (
          entries.map((entry) =>
            entry.stream === 'status' ? (
              <StatusLine key={entry.id} text={entry.text} />
            ) : (
              <div key={entry.id} className="flex gap-2">
                {entry.stream === 'system' && <ChevronRight size={13} className="mt-0.5 shrink-0 text-accent-purple" />}
                <pre
                  className={cn('whitespace-pre-wrap break-words', STREAM_STYLES[entry.stream])}
                >
                  {entry.text}
                </pre>
              </div>
            ),
          )
        )}
      </div>
    </div>
  );
}

function StatusLine({ text }: { text: string }) {
  const ok = /code 0\b/.test(text) && !/failed/i.test(text);
  return (
    <div className="my-1.5 flex items-center gap-2">
      <div className="h-px flex-1 bg-border" />
      <span
        className={cn(
          'rounded-full border px-2 py-0.5 text-2xs font-medium',
          ok
            ? 'border-accent-green/30 bg-accent-green/10 text-accent-green'
            : 'border-accent-red/30 bg-accent-red/10 text-accent-red',
        )}
      >
        {text}
      </span>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}

function EmptyConsole() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-center font-sans">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-bg-elevated text-content-muted">
        <Terminal size={22} />
      </div>
      <div>
        <p className="text-sm font-medium text-content-secondary">Console output appears here</p>
        <p className="mt-0.5 flex items-center justify-center gap-1 text-2xs text-content-muted">
          Open a Python/Java/C/C++ file and press
          <span className="inline-flex items-center gap-1 rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-content-secondary">
            Run <CornerDownLeft size={10} />
          </span>
        </p>
      </div>
    </div>
  );
}
