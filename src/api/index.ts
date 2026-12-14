import { createHttpApi } from './httpApi.ts';
import { createMockApi } from './mockApi.ts';
import { createSheetsApi } from './sheetsApi.ts';
import { SHEETS_URL } from '../config.ts';
import { sessionRepo } from '../storage/sessionRepo.ts';
import type { ApiClient } from './types.ts';

const url = import.meta.env.VITE_API_URL as string | undefined;

/** Con VITE_SHEETS_URL usa Google Sheets; con VITE_API_URL, un backend HTTP; sin ninguna, el mock local. */
export const api: ApiClient = SHEETS_URL
  ? createSheetsApi(SHEETS_URL, () => sessionRepo.token())
  : url
  ? createHttpApi(url, import.meta.env.VITE_API_TOKEN || undefined)
  : createMockApi({
      failRate: Number(import.meta.env.VITE_MOCK_FAIL_RATE ?? 0.15),
      latencyMs: Number(import.meta.env.VITE_MOCK_LATENCY_MS ?? 800),
    });

export const usingMockApi = !url && !SHEETS_URL;
export * from './types.ts';
