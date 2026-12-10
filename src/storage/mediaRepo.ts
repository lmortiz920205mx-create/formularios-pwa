import { db } from './db.ts';
import { uid } from '../lib/id.ts';
import type { MediaRecord } from '../types.ts';

export const mediaRepo = {
  /** Guarda un Blob (foto/firma) y devuelve su id. `ownerId` = id de plantilla mientras es borrador. */
  async save(blob: Blob, ownerId: string): Promise<string> {
    const id = uid();
    const rec: MediaRecord = { id, blob, mime: blob.type || 'application/octet-stream', ownerId, createdAt: Date.now() };
    await db.media.add(rec);
    return id;
  },
  get: (id: string) => db.media.get(id),
  remove: (id: string) => db.media.delete(id),
};
