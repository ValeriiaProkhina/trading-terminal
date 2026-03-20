/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Override verify-code/register prefix (default `/api/v1/auth`). Legacy: `/api/auth` */
  readonly VITE_PUBLIC_AUTH_PREFIX?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
