/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_EXECUTION_PROVIDER?: 'piston' | 'judge0';
  readonly VITE_PISTON_URL?: string;
  readonly VITE_JUDGE0_URL?: string;
  readonly VITE_JUDGE0_KEY?: string;
  readonly VITE_JUDGE0_HOST?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
