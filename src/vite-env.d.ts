/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NESTO_CANDIDAT: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
