/** A single node in the project's virtual file system. */
export interface FileNode {
  id: string;
  /** File or folder name including extension, e.g. "index.html". */
  name: string;
  type: 'file' | 'folder';
  /** `null` for nodes at the project root. */
  parentId: string | null;
  /** File contents. Always an empty string for folders. */
  content: string;
}

export interface Project {
  id: string;
  name: string;
  /** Flat map of nodeId -> node. The tree is derived from `parentId`. */
  files: Record<string, FileNode>;
  createdAt: number;
  updatedAt: number;
}

export type ThemeMode = 'dark' | 'light';

export type DeviceMode = 'desktop' | 'tablet' | 'mobile';

/** Which surface the right-hand dock is currently showing. */
export type DockView = 'preview' | 'console';

/** Identifiers used to resolve Monaco language + execution runtime. */
export type LanguageId =
  | 'html'
  | 'css'
  | 'javascript'
  | 'jsx'
  | 'typescript'
  | 'tsx'
  | 'python'
  | 'java'
  | 'c'
  | 'cpp'
  | 'json'
  | 'markdown'
  | 'plaintext';

export interface LanguageMeta {
  id: LanguageId;
  label: string;
  /** Monaco language identifier. */
  monaco: string;
  /** Whether this language can be executed via the run API. */
  runnable: boolean;
  /** Whether the file participates in the live web preview. */
  web: boolean;
  /** Accent color (hex) used for the file-type icon dot. */
  color: string;
}

/** Normalized result returned from any execution provider. */
export interface ExecutionResult {
  stdout: string;
  stderr: string;
  /** Combined compile + runtime output, ready to print. */
  output: string;
  /** Process exit code, when the provider reports one. */
  exitCode: number | null;
  /** Signal that terminated the process, if any (e.g. "SIGKILL"). */
  signal: string | null;
  /** Wall-clock execution time in milliseconds, when available. */
  timeMs: number | null;
  language: string;
  version: string;
  /** True when compilation or execution produced an error. */
  isError: boolean;
}

/** A line forwarded from the preview iframe's console. */
export interface ConsoleMessage {
  id: string;
  level: 'log' | 'info' | 'warn' | 'error';
  text: string;
  timestamp: number;
}
