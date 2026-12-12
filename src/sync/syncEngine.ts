/**
 * Motor de sincronización. NO usa `window` ni React: corre igual en la página y en el
 * Service Worker (evento `sync`), por eso toda la coordinación pasa por IndexedDB y un candado.
 */
import { api, ApiError, NetworkError, type SubmissionPayload, type UploadFile } from '../api/index.ts';
import { db } from '../storage/db.ts';
import { submissionsRepo } from '../storage/submissionsRepo.ts';
import { isMediaRef } from '../lib/validation.ts';
import type { Submission } from '../types.ts';

export interface SyncResult {
  attempted: number;
  synced: number;
  failed: number;
  /** true si no había red (o se perdió a mitad): lo pendiente sigue en cola. */
  offline: boolean;
  /** true si otro contexto (otra pestaña / el SW) ya estaba sincronizando. */
  skipped: boolean;
}

const LOCK_NAME = 'forms-sync';
const EMPTY: SyncResult = { attempted: 0, synced: 0, failed: 0, offline: false, skipped: false };

let inFlight: Promise<SyncResult> | null = null;

/** Sincroniza lo pendiente. `manual: true` también reintenta los registros en `error`. */
export function syncPending(opts: { manual?: boolean } = {}): Promise<SyncResult> {
  if (inFlight) return inFlight; // mismo contexto: una sola corrida a la vez
  inFlight = withLock(() => run(Boolean(opts.manual))).finally(() => {
    inFlight = null;
  });
  return inFlight;
}

/** Entre contextos (pestañas + Service Worker) el candado evita subir lo mismo dos veces. */
async function withLock(fn: () => Promise<SyncResult>): Promise<SyncResult> {
  // NavigatorLocks existe tanto en la página (Navigator) como en el Service Worker (WorkerNavigator).
  const locks = (globalThis.navigator as Partial<NavigatorLocks> | undefined)?.locks;
  if (!locks?.request) return fn();
  const result = await locks.request(LOCK_NAME, { ifAvailable: true }, async (lock) => (lock ? fn() : { ...EMPTY, skipped: true }));
  return result as SyncResult;
}

async function run(manual: boolean): Promise<SyncResult> {
  const result: SyncResult = { ...EMPTY };
  if (globalThis.navigator?.onLine === false) return { ...result, offline: true };

  // Con el candado en nuestras manos, cualquier `syncing` es huérfano (se cerró la pestaña a medias).
  await submissionsRepo.resetStuck();

  const queue = await submissionsRepo.listSyncable(manual);
  for (const sub of queue) {
    result.attempted++;
    await submissionsRepo.markSyncing(sub.id);
    try {
      const { serverId } = await api.submit(await buildPayload(sub));
      await submissionsRepo.markSynced(sub.id, serverId, sub.revision ?? 0);
      result.synced++;
    } catch (e) {
      if (e instanceof NetworkError) {
        // Sin red: no es un fallo del registro. Vuelve a la cola y se corta el ciclo.
        await submissionsRepo.markPending(sub.id);
        result.offline = true;
        break;
      }
      const retryable = e instanceof ApiError ? e.retryable : true;
      await submissionsRepo.markFailed(sub.id, e instanceof Error ? e.message : String(e), retryable);
      result.failed++;
    }
  }
  return result;
}

async function buildPayload(sub: Submission): Promise<SubmissionPayload> {
  const files: UploadFile[] = [];
  for (const field of sub.fieldsSnapshot) {
    const v = sub.values[field.id];
    if ((field.type === 'photo' || field.type === 'signature') && isMediaRef(v)) {
      const media = await db.media.get(v.mediaId);
      if (!media) throw new ApiError(0, `Falta el archivo local de "${field.label}"`, false);
      const ext = media.mime.split('/')[1]?.split('+')[0] || 'bin';
      files.push({ mediaId: media.id, filename: `${field.type}-${media.id.slice(0, 8)}.${ext}`, mime: media.mime, blob: media.blob });
    }
  }
  return {
    id: sub.id,
    templateId: sub.templateId,
    templateName: sub.templateName,
    templateVersion: sub.templateVersion,
    createdAt: sub.createdAt,
    revision: sub.revision ?? 0,
    ...(sub.editedAt ? { editedAt: sub.editedAt } : {}),
    values: sub.values as Record<string, unknown>,
    files,
  };
}
