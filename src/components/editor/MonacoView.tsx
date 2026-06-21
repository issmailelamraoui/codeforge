import { useRef } from 'react';
import Editor, { type Monaco, type OnMount } from '@monaco-editor/react';
import type { editor } from 'monaco-editor';
import type { FileNode, ThemeMode } from '@/types';
import { getLanguageMeta } from '@/constants/languages';
import { Spinner } from '../ui/Spinner';

interface MonacoViewProps {
  file: FileNode;
  theme: ThemeMode;
  onChange: (value: string) => void;
  onSave: () => void;
}

const DARK_THEME = 'codeforge-dark';
const LIGHT_THEME = 'codeforge-light';

function defineThemes(monaco: Monaco) {
  monaco.editor.defineTheme(DARK_THEME, {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#1e1e1e',
      'editorGutter.background': '#1e1e1e',
      'editor.lineHighlightBackground': '#ffffff0a',
      'editorLineNumber.foreground': '#5a5a5e',
      'editorLineNumber.activeForeground': '#c8c8cc',
      'editorIndentGuide.background1': '#2a2a2c',
    },
  });
  monaco.editor.defineTheme(LIGHT_THEME, {
    base: 'vs',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#ffffff',
      'editorGutter.background': '#ffffff',
      'editor.lineHighlightBackground': '#0000000a',
    },
  });
}

function configureLanguages(monaco: Monaco) {
  const jsx = monaco.languages.typescript.JsxEmit.React;
  const target = monaco.languages.typescript.ScriptTarget.Latest;
  const common = {
    jsx,
    target,
    allowJs: true,
    allowNonTsExtensions: true,
    esModuleInterop: true,
    moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
  };
  monaco.languages.typescript.javascriptDefaults.setCompilerOptions(common);
  monaco.languages.typescript.typescriptDefaults.setCompilerOptions(common);
  // Don't surface noisy "cannot find module" errors for CDN/global usage.
  monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
    diagnosticCodesToIgnore: [2304, 2552, 2307],
  });
}

export function MonacoView({ file, theme, onChange, onSave }: MonacoViewProps) {
  const monacoRef = useRef<Monaco | null>(null);

  const handleBeforeMount = (monaco: Monaco) => {
    monacoRef.current = monaco;
    defineThemes(monaco);
    configureLanguages(monaco);
  };

  const handleMount: OnMount = (editorInstance, monaco) => {
    editorInstance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, onSave);
  };

  const options: editor.IStandaloneEditorConstructionOptions = {
    fontFamily: '"JetBrains Mono", "Fira Code", Menlo, Consolas, monospace',
    fontLigatures: true,
    fontSize: 13.5,
    lineHeight: 21,
    minimap: { enabled: true, scale: 0.85 },
    smoothScrolling: true,
    cursorBlinking: 'smooth',
    cursorSmoothCaretAnimation: 'on',
    padding: { top: 12, bottom: 12 },
    scrollBeyondLastLine: false,
    automaticLayout: true,
    tabSize: 2,
    renderLineHighlight: 'all',
    roundedSelection: true,
    scrollbar: { verticalScrollbarSize: 11, horizontalScrollbarSize: 11 },
    bracketPairColorization: { enabled: true },
    guides: { bracketPairs: true, indentation: true },
    suggestOnTriggerCharacters: true,
    fixedOverflowWidgets: true,
  };

  return (
    <Editor
      path={`${file.id}/${file.name}`}
      language={getLanguageMeta(file.name).monaco}
      value={file.content}
      theme={theme === 'dark' ? DARK_THEME : LIGHT_THEME}
      beforeMount={handleBeforeMount}
      onMount={handleMount}
      onChange={(value) => onChange(value ?? '')}
      options={options}
      loading={
        <div className="flex items-center gap-2 text-sm text-content-muted">
          <Spinner /> Loading editor…
        </div>
      }
    />
  );
}
