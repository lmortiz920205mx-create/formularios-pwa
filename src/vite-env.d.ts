/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_API_TOKEN?: string;
  readonly VITE_MOCK_FAIL_RATE?: string;
  readonly VITE_MOCK_LATENCY_MS?: string;
  /** SHA-256 de `formularios-pwa:<PIN>`; lo calcula el workflow desde el secreto ADMIN_PIN. */
  readonly VITE_ADMIN_PIN_HASH?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
