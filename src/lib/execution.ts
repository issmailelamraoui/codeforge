import type { ExecutionResult, LanguageId } from '@/types';
import { PISTON_RUNTIMES } from '@/constants/languages';

/* ===========================================================================
 * Configuration — overridable via Vite env vars (see README / .env.example).
 * Default provider is Piston (free, public, no API key required).
 * =========================================================================== */
const env = import.meta.env;
const PROVIDER = (env.VITE_EXECUTION_PROVIDER ?? 'piston').toLowerCase();
const PISTON_URL = env.VITE_PISTON_URL ?? 'https://emkc.org/api/v2/piston';
const JUDGE0_URL = env.VITE_JUDGE0_URL ?? 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY = env.VITE_JUDGE0_KEY ?? '';
const JUDGE0_HOST = env.VITE_JUDGE0_HOST ?? 'judge0-ce.p.rapidapi.com';

export const EXECUTION_PROVIDER = PROVIDER;

export class ExecutionError extends Error {}

/* ------------------------------- Piston ---------------------------------- */

interface PistonRuntime {
  language: string;
  version: string;
  aliases: string[];
}

let runtimeCache: Promise<PistonRuntime[]> | null = null;

async function getPistonRuntimes(): Promise<PistonRuntime[]> {
  if (!runtimeCache) {
    runtimeCache = fetch(`${PISTON_URL}/runtimes`)
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => [] as PistonRuntime[]);
  }
  return runtimeCache;
}

/** Pick the newest available version for a language, falling back to defaults. */
async function resolvePistonVersion(language: string, fallback: string): Promise<string> {
  const runtimes = await getPistonRuntimes();
  const matches = runtimes.filter(
    (r) => r.language === language || r.aliases?.includes(language),
  );
  if (matches.length === 0) return fallback;
  // Sort versions descending (semver-ish) and take the latest.
  matches.sort((a, b) => compareVersions(b.version, a.version));
  return matches[0].version;
}

function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

async function runPiston(
  languageId: LanguageId,
  source: string,
  stdin: string,
): Promise<ExecutionResult> {
  const runtime = PISTON_RUNTIMES[languageId];
  if (!runtime) throw new ExecutionError(`Language "${languageId}" is not runnable.`);

  const version = await resolvePistonVersion(runtime.language, runtime.version);
  const started = performance.now();

  const res = await fetch(`${PISTON_URL}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: runtime.language,
      version,
      files: [{ name: runtime.filename, content: source }],
      stdin,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new ExecutionError(`Piston API error ${res.status}. ${body}`.trim());
  }

  const data = await res.json();
  const elapsed = Math.round(performance.now() - started);
  const compile = data.compile;
  const run = data.run ?? {};

  const compileErr = compile && compile.code !== 0 ? compile.stderr || compile.output || '' : '';
  const stdout = run.stdout ?? '';
  const stderr = (compileErr ? compileErr + '\n' : '') + (run.stderr ?? '');
  const exitCode = run.code ?? null;
  const isError = !!compileErr || (typeof exitCode === 'number' && exitCode !== 0) || !!run.signal;

  return {
    stdout,
    stderr,
    output: [compileErr, run.output ?? run.stdout].filter(Boolean).join('\n') || stdout,
    exitCode,
    signal: run.signal ?? null,
    timeMs: elapsed,
    language: data.language ?? runtime.language,
    version: data.version ?? version,
    isError,
  };
}

/* ------------------------------- Judge0 ---------------------------------- */

const JUDGE0_IDS: Partial<Record<LanguageId, number>> = {
  python: 71, // Python 3.8
  java: 62, // Java OpenJDK 13
  c: 50, // C (GCC 9)
  cpp: 54, // C++ (GCC 9)
  javascript: 63, // Node.js
  typescript: 74, // TypeScript
};

async function runJudge0(
  languageId: LanguageId,
  source: string,
  stdin: string,
): Promise<ExecutionResult> {
  const languageNumber = JUDGE0_IDS[languageId];
  if (!languageNumber) throw new ExecutionError(`Language "${languageId}" is not runnable.`);

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (JUDGE0_KEY) {
    headers['X-RapidAPI-Key'] = JUDGE0_KEY;
    headers['X-RapidAPI-Host'] = JUDGE0_HOST;
  }

  const res = await fetch(`${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ source_code: source, language_id: languageNumber, stdin }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new ExecutionError(`Judge0 API error ${res.status}. ${body}`.trim());
  }

  const data = await res.json();
  const compileOutput = data.compile_output ?? '';
  const stderr = [compileOutput, data.stderr].filter(Boolean).join('\n');
  const statusId = data.status?.id ?? 0;
  const isError = statusId !== 3; // 3 = Accepted

  return {
    stdout: data.stdout ?? '',
    stderr,
    output: [data.stdout, stderr].filter(Boolean).join('\n'),
    exitCode: typeof data.exit_code === 'number' ? data.exit_code : null,
    signal: data.status?.description ?? null,
    timeMs: data.time ? Math.round(parseFloat(data.time) * 1000) : null,
    language: String(languageNumber),
    version: data.status?.description ?? '',
    isError,
  };
}

/* ------------------------------ Dispatcher ------------------------------- */

export async function executeCode(
  languageId: LanguageId,
  source: string,
  stdin = '',
): Promise<ExecutionResult> {
  if (PROVIDER === 'judge0') return runJudge0(languageId, source, stdin);
  return runPiston(languageId, source, stdin);
}
