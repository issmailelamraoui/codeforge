import { create } from 'zustand';
import type { ExecutionResult, LanguageId } from '@/types';
import { executeCode, ExecutionError, EXECUTION_PROVIDER } from '@/lib/execution';
import { uid } from '@/lib/id';

export type TerminalStream =
  | 'stdout'
  | 'stderr'
  | 'log'
  | 'info'
  | 'warn'
  | 'error'
  | 'system'
  | 'status';

export interface TerminalEntry {
  id: string;
  stream: TerminalStream;
  text: string;
  timestamp: number;
}

interface RunPayload {
  languageId: LanguageId;
  source: string;
  filename: string;
}

interface RunState {
  running: boolean;
  lastResult: ExecutionResult | null;
  stdin: string;
  entries: TerminalEntry[];
  provider: string;

  append: (stream: TerminalStream, text: string) => void;
  clear: () => void;
  setStdin: (stdin: string) => void;
  run: (payload: RunPayload) => Promise<void>;
}

export const useRunStore = create<RunState>((set, get) => ({
  running: false,
  lastResult: null,
  stdin: '',
  entries: [],
  provider: EXECUTION_PROVIDER,

  append: (stream, text) =>
    set((state) => ({
      entries: [
        ...state.entries,
        { id: uid('t'), stream, text, timestamp: Date.now() },
      ].slice(-500), // cap history
    })),

  clear: () => set({ entries: [], lastResult: null }),

  setStdin: (stdin) => set({ stdin }),

  run: async ({ languageId, source, filename }) => {
    if (get().running) return;
    const { append, stdin } = get();
    set({ running: true });
    append('system', `$ run ${filename}`);

    try {
      const result = await executeCode(languageId, source, stdin);
      if (result.stdout) append('stdout', result.stdout.replace(/\n$/, ''));
      if (result.stderr) append('stderr', result.stderr.replace(/\n$/, ''));
      if (!result.stdout && !result.stderr) append('system', '(no output)');

      const parts = [`Exited with code ${result.exitCode ?? '—'}`];
      if (result.signal) parts.push(`signal ${result.signal}`);
      if (result.timeMs != null) parts.push(`in ${result.timeMs} ms`);
      append('status', parts.join(' · '));
      set({ lastResult: result });
    } catch (err) {
      const message =
        err instanceof ExecutionError
          ? err.message
          : err instanceof Error
            ? `Network error: ${err.message}. Check your connection or execution API configuration.`
            : 'Unknown execution error.';
      append('error', message);
      append('status', 'Execution failed');
      set({ lastResult: null });
    } finally {
      set({ running: false });
    }
  },
}));
