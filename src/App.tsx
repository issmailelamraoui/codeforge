import { useEffect } from 'react';
import { Toolbar } from './components/Toolbar';
import { StatusBar } from './components/StatusBar';
import { DesktopLayout } from './components/layout/DesktopLayout';
import { MobileLayout } from './components/layout/MobileLayout';
import { useEditorStore } from './store/editorStore';
import { useRunStore, type TerminalStream } from './store/runStore';
import { useIsMobile } from './hooks/useMediaQuery';

export default function App() {
  const isMobile = useIsMobile();
  const project = useEditorStore((s) => s.project);
  const dirty = useEditorStore((s) => s.dirty);
  const save = useEditorStore((s) => s.save);
  const appendConsole = useRunStore((s) => s.append);

  // Autosave to localStorage shortly after the project stops changing.
  useEffect(() => {
    if (!dirty) return;
    const id = setTimeout(() => save(), 800);
    return () => clearTimeout(id);
  }, [project, dirty, save]);

  // Persist immediately before the tab is closed.
  useEffect(() => {
    const handler = () => useEditorStore.getState().save();
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  // Forward console output from the preview iframe into the Console panel.
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const data = event.data;
      if (!data || data.source !== 'codeforge-preview') return;
      appendConsole((data.level as TerminalStream) ?? 'log', String(data.text ?? ''));
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [appendConsole]);

  // Global Ctrl/Cmd+S save (also bound inside Monaco).
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        useEditorStore.getState().save();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-bg-base">
      <Toolbar />
      {isMobile ? <MobileLayout /> : <DesktopLayout />}
      {!isMobile && <StatusBar />}
    </div>
  );
}
