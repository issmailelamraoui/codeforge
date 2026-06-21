import { useState } from 'react';
import {
  Play,
  Save,
  Sun,
  Moon,
  PanelLeft,
  PanelRight,
  PanelBottom,
  Plus,
  Download,
  ChevronDown,
  Check,
  Loader2,
  FolderGit2,
} from 'lucide-react';
import { Button } from './ui/Button';
import { IconButton } from './ui/IconButton';
import { DropdownMenu, MenuItem, MenuSeparator } from './ui/Menu';
import { NewProjectModal } from './NewProjectModal';
import { useEditorStore, selectActiveFile } from '@/store/editorStore';
import { useRunStore } from '@/store/runStore';
import { detectLanguage, getLanguageMeta, isRunnable } from '@/constants/languages';
import { exportProjectAsZip } from '@/lib/exportZip';
import { cn } from '@/lib/cn';

export function Toolbar() {
  const project = useEditorStore((s) => s.project);
  const theme = useEditorStore((s) => s.theme);
  const dirty = useEditorStore((s) => s.dirty);
  const sidebarOpen = useEditorStore((s) => s.sidebarOpen);
  const consoleOpen = useEditorStore((s) => s.consoleOpen);
  const previewOpen = useEditorStore((s) => s.previewOpen);
  const activeFile = useEditorStore(selectActiveFile);
  const toggleTheme = useEditorStore((s) => s.toggleTheme);
  const toggleSidebar = useEditorStore((s) => s.toggleSidebar);
  const toggleConsole = useEditorStore((s) => s.toggleConsole);
  const togglePreview = useEditorStore((s) => s.togglePreview);
  const save = useEditorStore((s) => s.save);
  const renameProject = useEditorStore((s) => s.renameProject);
  const setConsole = useEditorStore((s) => s.setConsole);

  const running = useRunStore((s) => s.running);
  const runCode = useRunStore((s) => s.run);

  const [showNewProject, setShowNewProject] = useState(false);
  const [nameDraft, setNameDraft] = useState(project.name);

  const runnable = activeFile ? isRunnable(activeFile.name) : false;
  const langMeta = activeFile ? getLanguageMeta(activeFile.name) : null;

  const handleRun = () => {
    if (!activeFile || !runnable) return;
    setConsole(true);
    runCode({
      languageId: detectLanguage(activeFile.name),
      source: activeFile.content,
      filename: activeFile.name,
    });
  };

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border bg-bg-elevated px-2 sm:px-3">
      {/* Left cluster */}
      <div className="flex min-w-0 items-center gap-1.5">
        <IconButton
          icon={<PanelLeft size={17} />}
          label={sidebarOpen ? 'Hide explorer' : 'Show explorer'}
          active={sidebarOpen}
          onClick={toggleSidebar}
        />
        <div className="mx-1 hidden items-center gap-2 sm:flex">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-white">
            <FolderGit2 size={16} />
          </div>
          <span className="hidden select-none text-sm font-semibold tracking-tight text-content-primary lg:inline">
            CodeForge
          </span>
        </div>
        <div className="mx-1 hidden h-5 w-px bg-border sm:block" />
        <input
          aria-label="Project name"
          value={nameDraft}
          onChange={(e) => setNameDraft(e.target.value)}
          onBlur={() => renameProject(nameDraft || project.name)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          }}
          className="focus-ring min-w-0 max-w-[42vw] truncate rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-medium text-content-primary hover:border-border focus:border-border focus:bg-bg-inset sm:max-w-[220px]"
        />
      </div>

      {/* Right cluster */}
      <div className="flex items-center gap-1.5">
        {langMeta && (
          <span className="hidden items-center gap-1.5 rounded-md border border-border bg-bg-inset px-2 py-1 text-2xs font-medium text-content-secondary md:flex">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: langMeta.color }} />
            {langMeta.label}
          </span>
        )}

        <Button
          variant="success"
          size="sm"
          onClick={handleRun}
          disabled={!runnable || running}
          title={runnable ? 'Run code' : 'Open a Python, Java, C or C++ file to run'}
          leftIcon={running ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
          className="px-3"
        >
          {running ? 'Running' : 'Run'}
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={save}
          leftIcon={dirty ? <Save size={14} /> : <Check size={14} className="text-accent-green" />}
        >
          {dirty ? 'Save' : 'Saved'}
        </Button>

        <DropdownMenu
          align="right"
          trigger={({ toggle }) => (
            <button
              onClick={toggle}
              className={cn(
                'focus-ring flex h-7 items-center gap-1 rounded-md border border-border bg-bg-elevated px-2 text-content-secondary hover:bg-bg-hover hover:text-content-primary',
              )}
              aria-label="Project menu"
            >
              <ChevronDown size={15} />
            </button>
          )}
        >
          <MenuItem icon={<Plus size={15} />} onSelect={() => setShowNewProject(true)}>
            New project…
          </MenuItem>
          <MenuItem icon={<Download size={15} />} onSelect={() => exportProjectAsZip(project)}>
            Export as ZIP
          </MenuItem>
          <MenuSeparator />
          <MenuItem
            icon={theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            onSelect={toggleTheme}
          >
            {theme === 'dark' ? 'Light theme' : 'Dark theme'}
          </MenuItem>
        </DropdownMenu>

        <div className="mx-0.5 hidden h-5 w-px bg-border sm:block" />

        <div className="hidden items-center gap-0.5 lg:flex">
          <IconButton
            icon={<PanelBottom size={17} />}
            label={consoleOpen ? 'Hide console' : 'Show console'}
            active={consoleOpen}
            onClick={toggleConsole}
          />
          <IconButton
            icon={<PanelRight size={17} />}
            label={previewOpen ? 'Hide preview' : 'Show preview'}
            active={previewOpen}
            onClick={togglePreview}
          />
        </div>

        <IconButton
          icon={theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          label={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          onClick={toggleTheme}
          className="hidden sm:inline-flex"
        />
      </div>

      <NewProjectModal open={showNewProject} onClose={() => setShowNewProject(false)} />
    </header>
  );
}
