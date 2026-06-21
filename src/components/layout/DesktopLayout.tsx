import { useEffect, useRef } from 'react';
import { Panel, PanelGroup, type ImperativePanelHandle } from 'react-resizable-panels';
import { useEditorStore } from '@/store/editorStore';
import { ResizeHandle } from './ResizeHandle';
import { FileExplorer } from '../sidebar/FileExplorer';
import { EditorPane } from '../editor/EditorPane';
import { ConsolePanel } from '../console/ConsolePanel';
import { PreviewPane } from '../preview/PreviewPane';

/** Keep an imperative panel's collapsed state in sync with a boolean. */
function useCollapseSync(ref: React.RefObject<ImperativePanelHandle>, open: boolean) {
  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    if (open && panel.isCollapsed()) panel.expand();
    else if (!open && panel.isExpanded()) panel.collapse();
  }, [ref, open]);
}

export function DesktopLayout() {
  const sidebarOpen = useEditorStore((s) => s.sidebarOpen);
  const consoleOpen = useEditorStore((s) => s.consoleOpen);
  const previewOpen = useEditorStore((s) => s.previewOpen);
  const setSidebar = useEditorStore((s) => s.setSidebar);
  const setConsole = useEditorStore((s) => s.setConsole);
  const setPreview = useEditorStore((s) => s.setPreview);

  const sidebarRef = useRef<ImperativePanelHandle>(null);
  const consoleRef = useRef<ImperativePanelHandle>(null);
  const previewRef = useRef<ImperativePanelHandle>(null);

  useCollapseSync(sidebarRef, sidebarOpen);
  useCollapseSync(consoleRef, consoleOpen);
  useCollapseSync(previewRef, previewOpen);

  return (
    <PanelGroup direction="horizontal" autoSaveId="codeforge.layout.h" className="min-h-0 flex-1">
      <Panel
        id="sidebar"
        order={1}
        ref={sidebarRef}
        collapsible
        collapsedSize={0}
        defaultSize={sidebarOpen ? 18 : 0}
        minSize={12}
        maxSize={32}
        onCollapse={() => setSidebar(false)}
        onExpand={() => setSidebar(true)}
        className="min-w-0"
      >
        <FileExplorer />
      </Panel>
      <ResizeHandle />

      <Panel id="center" order={2} minSize={30} className="min-w-0">
        <PanelGroup direction="vertical" autoSaveId="codeforge.layout.v">
          <Panel id="editor" order={1} minSize={20} className="min-h-0">
            <EditorPane />
          </Panel>
          <ResizeHandle direction="vertical" />
          <Panel
            id="console"
            order={2}
            ref={consoleRef}
            collapsible
            collapsedSize={0}
            defaultSize={consoleOpen ? 32 : 0}
            minSize={12}
            onCollapse={() => setConsole(false)}
            onExpand={() => setConsole(true)}
            className="min-h-0"
          >
            <ConsolePanel />
          </Panel>
        </PanelGroup>
      </Panel>
      <ResizeHandle />

      <Panel
        id="preview"
        order={3}
        ref={previewRef}
        collapsible
        collapsedSize={0}
        defaultSize={previewOpen ? 34 : 0}
        minSize={18}
        maxSize={60}
        onCollapse={() => setPreview(false)}
        onExpand={() => setPreview(true)}
        className="min-w-0"
      >
        <PreviewPane />
      </Panel>
    </PanelGroup>
  );
}
