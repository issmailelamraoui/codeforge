import { useEffect, useState } from 'react';
import { Files, Code2, Globe, Terminal } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';
import { useRunStore } from '@/store/runStore';
import { cn } from '@/lib/cn';
import { FileExplorer } from '../sidebar/FileExplorer';
import { EditorPane } from '../editor/EditorPane';
import { PreviewPane } from '../preview/PreviewPane';
import { ConsolePanel } from '../console/ConsolePanel';

type Tab = 'files' | 'code' | 'preview' | 'console';

const TABS: { id: Tab; label: string; icon: typeof Files }[] = [
  { id: 'files', label: 'Files', icon: Files },
  { id: 'code', label: 'Code', icon: Code2 },
  { id: 'preview', label: 'Preview', icon: Globe },
  { id: 'console', label: 'Console', icon: Terminal },
];

export function MobileLayout() {
  const [tab, setTab] = useState<Tab>('code');
  const activeFileId = useEditorStore((s) => s.activeFileId);
  const running = useRunStore((s) => s.running);

  // Jump to the editor when a file is opened from the explorer.
  useEffect(() => {
    if (activeFileId) setTab('code');
  }, [activeFileId]);

  // Surface the console as soon as a run starts.
  useEffect(() => {
    if (running) setTab('console');
  }, [running]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative min-h-0 flex-1">
        <Pane show={tab === 'files'}>
          <FileExplorer />
        </Pane>
        <Pane show={tab === 'code'}>
          <EditorPane />
        </Pane>
        <Pane show={tab === 'preview'}>
          <PreviewPane />
        </Pane>
        <Pane show={tab === 'console'}>
          <ConsolePanel />
        </Pane>
      </div>

      <nav className="flex h-14 shrink-0 items-stretch border-t border-border bg-bg-elevated">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              'flex flex-1 flex-col items-center justify-center gap-1 text-2xs font-medium transition-colors',
              tab === id ? 'text-brand' : 'text-content-muted hover:text-content-secondary',
            )}
          >
            <Icon size={19} />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

/** Keep every pane mounted (preserves Monaco/iframe state) and toggle visibility. */
function Pane({ show, children }: { show: boolean; children: React.ReactNode }) {
  return <div className={cn('absolute inset-0', show ? 'block' : 'hidden')}>{children}</div>;
}
