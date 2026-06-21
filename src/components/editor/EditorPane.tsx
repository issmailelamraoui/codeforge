import { Code2, FilePlus } from 'lucide-react';
import { useEditorStore, selectActiveFile } from '@/store/editorStore';
import { EditorTabs } from './EditorTabs';
import { MonacoView } from './MonacoView';

export function EditorPane() {
  const activeFile = useEditorStore(selectActiveFile);
  const theme = useEditorStore((s) => s.theme);
  const updateContent = useEditorStore((s) => s.updateContent);
  const save = useEditorStore((s) => s.save);

  return (
    <div className="flex h-full flex-col bg-bg-surface">
      <EditorTabs />
      <div className="relative min-h-0 flex-1">
        {activeFile ? (
          <MonacoView
            key="editor"
            file={activeFile}
            theme={theme}
            onChange={(value) => updateContent(activeFile.id, value)}
            onSave={save}
          />
        ) : (
          <EmptyEditor />
        )}
      </div>
    </div>
  );
}

function EmptyEditor() {
  return (
    <div className="bg-dots flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-bg-elevated text-content-muted shadow-sm">
        <Code2 size={30} />
      </div>
      <div>
        <h2 className="text-base font-semibold text-content-primary">No file open</h2>
        <p className="mt-1 max-w-xs text-sm text-content-secondary">
          Select a file from the explorer, or create a new one to start coding.
        </p>
      </div>
      <div className="flex items-center gap-1.5 rounded-md border border-border bg-bg-elevated px-2.5 py-1.5 text-2xs text-content-muted">
        <FilePlus size={13} />
        Use the <span className="font-medium text-content-secondary">＋</span> buttons in the Explorer
      </div>
    </div>
  );
}
