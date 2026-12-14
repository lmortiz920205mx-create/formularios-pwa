import { db } from './db.ts';
import { uid } from '../lib/id.ts';
import { isMediaRef, normalizeValues } from '../lib/validation.ts';
import type { FormField, FormTemplate, FormValues, Submission, SyncStatus } from '../types.ts';

export const MAX_AUTO_ATTEMPTS = 5;
const BACKOFF_BASE_MS = 30_000;
const BACKOFF_MAX_MS = 60 * 60_000;

export function collectMediaIds(fields: FormField[], values: FormValues): string[] {
  const ids: string[] = [];
  for (const f of fields) {
    const v = values[f.id];
    if ((f.type === 'photo' || f.type === 'signature') && isMediaRef(v)) ids.push(v.mediaId);
  }
  return ids;
}

export const submissionsRepo = {
  /**
   * Guarda la respuesta en la cola (`pending`) y borra el borrador en UNA transacción:
   * o se hace todo o nada, así nunca se pierde ni se duplica el trabajo del usuario.
   * No toca la red: funciona igual con o sin conexión.
   */
  async create(template: FormTemplate, rawValues: FormValues, tecnico?: string | null): Promise<Submission> {
    const now = Date.now();
    const values = normalizeValues(template.fields, rawValues);
    const sub: Submission = {
      id: uid(),
      templateId: template.id,
      templateName: template.name,
      templateVersion: template.version,
      fieldsSnapshot: template.fields,
      values,
      ...(tecnico ? { tecnico } : {}),
      createdAt: now,
      updatedAt: now,
      status: 'pending',
      attempts: 0,
    };
    const mediaIds = collectMediaIds(template.fields, values);
    // Callback sin async/await: todas las operaciones se encolan a la vez dentro de la misma transacción.
    await db.transaction('rw', db.submissions, db.drafts, db.media, () =>
      Promise.all([
        db.submissions.add(sub),
        db.drafts.delete(template.id),
        ...mediaIds.map((mediaId) => db.media.update(mediaId, { ownerId: sub.id })),
      ]),
    );
    return sub;
  },

  get: (id: string) => db.submissions.get(id),

  /**
   * Guarda la edición de una respuesta: sube `revision` y la regresa a la cola para reenviarla.
   * Se valida y normaliza con los campos con que se llenó (`fieldsSnapshot`). Borra fotos/firmas
   * que la edición reemplazó o quitó.
   */
  async update(id: string, rawValues: FormValues): Promise<Submission> {
    return db.transaction('rw', db.submissions, db.media, async () => {
      const s = await db.submissions.get(id);
      if (!s) throw new Error('La respuesta ya no existe.');
      if (s.status === 'syncing') throw new Error('Se está subiendo en este momento. Intenta de nuevo en unos segundos.');
      const values = normalizeValues(s.fieldsSnapshot, rawValues);
      const now = Date.now();
      const updated: Submission = {
        ...s,
        values,
        revision: (s.revision ?? 0) + 1,
        editedAt: now,
        updatedAt: now,
        status: 'pending',
        attempts: 0,
        lastError: undefined,
        retryable: undefined,
        nextRetryAt: undefined,
      };
      await db.submissions.put(updated);
      await submissionsRepo.discardUnusedMedia(id, values);
      return updated;
    });
  },

  /** Borra los archivos de la respuesta que ya no aparecen en `keepValues` (p. ej. al cancelar o guardar una edición). */
  async discardUnusedMedia(id: string, keepValues: FormValues): Promise<void> {
    const s = await db.submissions.get(id);
    const keep = new Set(collectMediaIds(s?.fieldsSnapshot ?? [], keepValues));
    const owned = await db.media.where('ownerId').equals(id).primaryKeys();
    await db.media.bulkDelete(owned.filter((m) => !keep.has(m)));
  },

  async countByStatus(): Promise<Record<SyncStatus, number>> {
    const statuses: SyncStatus[] = ['pending', 'syncing', 'error', 'synced'];
    const counts = await Promise.all(statuses.map((s) => db.submissions.where('status').equals(s).count()));
    return { pending: counts[0], syncing: counts[1], error: counts[2], synced: counts[3] };
  },

  /** Registros que el motor debe intentar subir ahora, del más antiguo al más nuevo. */
  async listSyncable(manual: boolean): Promise<Submission[]> {
    const now = Date.now();
    const rows = await db.submissions.where('status').anyOf('pending', 'error').sortBy('createdAt');
    return rows.filter((s) => {
      if (s.status === 'pending') return true;
      if (manual) return true; // reintento manual: todo lo que esté en error
      return s.retryable !== false && s.attempts < MAX_AUTO_ATTEMPTS && (s.nextRetryAt ?? 0) <= now;
    });
  },

  /**
   * Cambió el servidor (p. ej. del simulado a la hoja de Google): todo lo guardado en el teléfono
   * vuelve a la cola para subirse al servidor nuevo. El servidor ignora duplicados por id.
   */
  async requeueAll(): Promise<number> {
    return db.submissions
      .where('status')
      .anyOf('synced', 'error')
      .modify({ status: 'pending', attempts: 0, lastError: undefined, nextRetryAt: undefined, retryable: undefined, updatedAt: Date.now() });
  },

  /** Si la pestaña se cerró a mitad de una subida quedan filas en `syncing`: se devuelven a la cola. */
  async resetStuck(): Promise<number> {
    return db.submissions.where('status').equals('syncing').modify({ status: 'pending', updatedAt: Date.now() });
  },

  markSyncing: (id: string) => db.submissions.update(id, { status: 'syncing', updatedAt: Date.now() }),

  /**
   * Marca como subida la `revision` que se envió. Si mientras tanto la editaron (otra revisión),
   * queda en `pending` para subir también la versión nueva.
   */
  markSynced: (id: string, serverId: string, sentRevision = 0) =>
    db.transaction('rw', db.submissions, async () => {
      const s = await db.submissions.get(id);
      if (!s) return;
      const stale = (s.revision ?? 0) !== sentRevision;
      await db.submissions.update(id, {
        status: stale ? 'pending' : 'synced',
        serverId,
        syncedAt: Date.now(),
        updatedAt: Date.now(),
        lastError: undefined,
        nextRetryAt: undefined,
      });
    }),

  /** Falló por red: no es culpa de la respuesta, vuelve a la cola sin sumar intentos. */
  markPending: (id: string) => db.submissions.update(id, { status: 'pending', updatedAt: Date.now() }),

  async markFailed(id: string, message: string, retryable: boolean): Promise<void> {
    const s = await db.submissions.get(id);
    if (!s) return;
    const attempts = s.attempts + 1;
    const delay = Math.min(BACKOFF_BASE_MS * 2 ** (attempts - 1), BACKOFF_MAX_MS);
    await db.submissions.update(id, {
      status: 'error',
      attempts,
      lastError: message,
      retryable,
      nextRetryAt: retryable ? Date.now() + delay : undefined,
      updatedAt: Date.now(),
    });
  },

  /** Reintento manual de un registro: vuelve a `pending` y reinicia sus contadores. */
  retry: (id: string) =>
    db.submissions.update(id, { status: 'pending', attempts: 0, lastError: undefined, retryable: undefined, nextRetryAt: undefined, updatedAt: Date.now() }),

  async remove(id: string): Promise<void> {
    await db.transaction('rw', db.submissions, db.media, async () => {
      await db.submissions.delete(id);
      await db.media.where('ownerId').equals(id).delete();
    });
  },

  async clearSynced(): Promise<number> {
    const ids = await db.submissions.where('status').equals('synced').primaryKeys();
    await db.transaction('rw', db.submissions, db.media, async () => {
      await db.submissions.bulkDelete(ids);
      await Promise.all(ids.map((id) => db.media.where('ownerId').equals(id).delete()));
    });
    return ids.length;
  },
};
