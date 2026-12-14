import Dexie, { type Table } from 'dexie';
import type { Draft, FormTemplate, MediaRecord, Submission } from '../types.ts';

/** Registro del "servidor" simulado (solo lo usa api/mockApi.ts). */
export interface MockServerRecord {
  id: string; // = submission.id (idempotencia)
  serverId: string;
  receivedAt: number;
  revision?: number;
  payload: unknown;
}

/** Ajuste guardado por clave (p. ej. la sesión iniciada con el servidor). */
export interface Ajuste {
  clave: string;
  valor: unknown;
}

export class AppDB extends Dexie {
  templates!: Table<FormTemplate, string>;
  drafts!: Table<Draft, string>;
  submissions!: Table<Submission, string>;
  media!: Table<MediaRecord, string>;
  mockServer!: Table<MockServerRecord, string>;
  ajustes!: Table<Ajuste, string>;

  constructor() {
    super('formularios-offline');
    // Solo se listan campos indexados; el resto del objeto se guarda igual.
    this.version(1).stores({
      templates: 'id, updatedAt',
      drafts: 'templateId, updatedAt',
      submissions: 'id, status, createdAt, templateId',
      media: 'id, ownerId',
      mockServer: 'id',
    });
    // v2: ajustes (sesión del técnico; la lee también el Service Worker al sincronizar).
    this.version(2).stores({ ajustes: 'clave' });
  }
}

/** Funciona igual en la página y en el Service Worker (misma base IndexedDB). */
export const db = new AppDB();
