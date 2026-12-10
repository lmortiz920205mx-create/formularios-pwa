import { createHttpApi } from './httpApi.ts';
import { createMockApi } from './mockApi.ts';
import type { ApiClient } from './types.ts';

const url = import.meta.env.VITE_API_URL as string | undefined;

/** Con VITE_API_URL usa el backend real; sin ella, el mock local. */
export const api: ApiClient = url
  ? createHttpApi(url, import.meta.env.VITE_API_TOKEN || undefined)
  : createMockApi({
      failRate: Number(import.meta.env.VITE_MOCK_FAIL_RATE ?? 0.15),
      latencyMs: Number(import.meta.env.VITE_MOCK_LATENCY_MS ?? 800),
    });

export const usingMockApi = !url;
export * from './types.ts';
