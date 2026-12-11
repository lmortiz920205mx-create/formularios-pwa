import { db } from '../storage/db.ts';
import { ApiError, NetworkError, type ApiClient, type SubmissionPayload, type SubmitResult } from './types.ts';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface MockOptions {
  /** Probabilidad (0..1) de responder 503 para probar el estado `error` y los reintentos. */
  failRate: number;
  latencyMs: number;
}

/**
 * "Servidor" simulado que vive en IndexedDB (tabla `mockServer`).
 * Respeta la idempotencia: reenviar el mismo `id` devuelve el mismo `serverId`.
 * Puedes inspeccionar lo recibido en DevTools > Application > IndexedDB > formularios-offline.
 */
export function createMockApi(opts: MockOptions): ApiClient {
  return {
    async submit(p: SubmissionPayload): Promise<SubmitResult> {
      await sleep(opts.latencyMs * (0.5 + Math.random()));
      if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new NetworkError('Sin conexión');

      // Mismo id: si es la misma revisión (o una vieja) es un reintento; si es mayor, una edición que reemplaza.
      const existing = await db.mockServer.get(p.id);
      if (existing && (existing.revision ?? 0) >= p.revision) return { serverId: existing.serverId };

      if (!p.templateId || !p.id) throw new ApiError(422, 'Payload inválido (simulado)', false);
      if (Math.random() < opts.failRate) throw new ApiError(503, 'Servidor no disponible (simulado)', true);

      const serverId = existing?.serverId ?? `srv_${p.id.slice(0, 8)}`;
      const { files, ...rest } = p;
      await db.mockServer.put({
        id: p.id,
        serverId,
        receivedAt: Date.now(),
        revision: p.revision,
        payload: { ...rest, files: files.map((f) => ({ mediaId: f.mediaId, mime: f.mime, bytes: f.blob.size })) },
      });
      return { serverId };
    },
  };
}
