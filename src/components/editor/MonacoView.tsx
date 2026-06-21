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
      'editor.background': '#0D0F12',
      'editorGutter.background': '#0D0F12',
      'editor.lineHighlightBackground': '#FFFFFF08',
      'editor.lineHighlightBorder': '#00000000',
      'editorLineNumber.foreground': '#3D434C',
      'editorLineNumber.activeForeground': '#969CA4',
      'editorIndentGuide.background1': '#1C2027',
      'editorIndentGuide.activeBackground1': '#2A2F37',
      'editor.selectionBackground': '#3B82F633',
      'editor.inactiveSelectionBackground': '#3B82F61F',
      'editor.selectionHighlightBackground': '#3B82F622',
      'editorCursor.foreground': '#3B82F6',
      'editorBracketMatch.background': '#3B82F61A',
      'editorBracketMatch.border': '#3B82F680',
      'editorWhitespace.foreground': '#272C34',
      'editorWidget.background': '#1A1D24',
      'editorWidget.border': '#FFFFFF14',
      'editorSuggestWidget.background': '#1A1D24',
      'editorSuggestWidget.selectedBackground': '#262B33',
      'editorSuggestWidget.border': '#FFFFFF14',
      'scrollbarSlider.background': '#262B3399',
      'scrollbarSlider.hoverBackground': '#5C636DAA',
    },
  });
  monaco.editor.defineTheme(LIGHT_THEME, {
    base: 'vs',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#FFFFFF',
      'editorGutter.background': '#FFFFFF',
      'editor.lineHighlightBackground': '#0000000A',
      'editor.lineHighlightBorder': '#00000000',
      'editorLineNumber.foreground': '#B0B4BB',
      'editorLineNumber.activeForeground': '#585F68',
      'editor.selectionBackground': '#2563EB26',
      'editorCursor.foreground': '#2563EB',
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
