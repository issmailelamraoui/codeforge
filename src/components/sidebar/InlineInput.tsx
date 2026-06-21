import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

interface InlineInputProps {
  initialValue?: string;
  /** Commit handler returns true on success, false to keep editing (e.g. name clash). */
  onCommit: (value: string) => boolean;
  onCancel: () => void;
  icon?: React.ReactNode;
  indent: number;
  selectExtension?: boolean;
}

/** A focused text input used for inline file/folder create & rename. */
export function InlineInput({
  initialValue = '',
  onCommit,
  onCancel,
  icon,
  indent,
  selectExtension = false,
}: InlineInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState(false);
  const committed = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    const dot = initialValue.lastIndexOf('.');
    if (initialValue && !selectExtension && dot > 0) el.setSelectionRange(0, dot);
    else el.select();
  }, [initialValue, selectExtension]);

  const commit = () => {
    if (committed.current) return;
    const trimmed = value.trim();
    if (!trimmed) {
      onCancel();
      return;
    }
    if (onCommit(trimmed)) {
      committed.current = true;
    } else {
      setError(true);
    }
  };

  return (
    <div
      className="flex items-center gap-1.5 py-0.5 pr-2"
      style={{ paddingLeft: indent * 12 + 8 }}
    >
      {icon}
      <input
        ref={ref}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError(false);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          else if (e.key === 'Escape') onCancel();
        }}
        onBlur={commit}
        className={cn(
          'min-w-0 flex-1 rounded border bg-bg-inset px-1.5 py-0.5 text-[13px] text-content-primary outline-none',
          error ? 'border-accent-red ring-1 ring-accent-red' : 'border-brand ring-1 ring-brand',
        )}
        spellCheck={false}
        autoComplete="off"
      />
    </div>
  );
}
