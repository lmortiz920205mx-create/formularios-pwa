/**
 * Motor de sincronización. NO usa `window` ni React: corre igual en la página y en el
 * Service Worker (evento `sync`), por eso toda la coordinación pasa por IndexedDB y un candado.
 */
import { api, ApiError, NetworkError, type Columna, type SubmissionPayload, type UploadFile } from '../api/index.ts';
import { db } from '../storage/db.ts';
import { submissionsRepo } from '../storage/submissionsRepo.ts';
import { isMediaRef, isVisible } from '../lib/validation.ts';
import { valueText } from '../lib/submissionText.ts';
import { cedulaDeRespuesta } from '../data/cedulas.ts';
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
    // Respuesta de otro técnico de este teléfono: espera a que él inicie sesión.
    if (api.acepta && !(await api.acepta(sub.tecnico))) continue;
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
      const carpeta = casillaDeFoto(sub, field.id);
      files.push({
        mediaId: media.id,
        filename: `${field.type}-${media.id.slice(0, 8)}.${ext}`,
        mime: media.mime,
        blob: media.blob,
        tipo: field.type,
        nombre: field.label,
        ...(carpeta ? { carpeta } : {}),
      });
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
    columnas: columnas(sub),
    ...(sub.tecnico ? { tecnico: sub.tecnico } : {}),
    grupo: grupoDeFotos(sub),
  };
}

/** Carpeta de las fotos de una respuesta: su recorrido en las cédulas; el nombre del formulario en las demás. */
export function grupoDeFotos(sub: Pick<Submission, 'templateId' | 'templateName' | 'values'>): string {
  const c = cedulaDeRespuesta(sub.templateId, sub.values);
  if (!c?.no) return sub.templateName;
  return ['Recorrido ' + c.no, c.municipio, c.fecha].filter(Boolean).join(' · ');
}

/**
 * Casilla de una foto, para guardarla en su carpeta: en las cédulas, la de su parada
 * ("Sección 2001 B C1"); en formularios con `seccion_electoral` (Anexo 2), esa sección y tipo.
 */
export function casillaDeFoto(sub: Pick<Submission, 'templateId' | 'values'>, fieldId: string): string | undefined {
  const m = /^parada_(\d+)_foto\d+$/.exec(fieldId);
  if (m) {
    const p = cedulaDeRespuesta(sub.templateId, sub.values)?.paradas[Number(m[1]) - 1];
    return p?.seccion ? `Sección ${p.seccion} ${p.tipos}`.trim() : undefined;
  }
  const seccion = String(sub.values.seccion_electoral ?? '').trim();
  if (!seccion) return undefined;
  const tipo = sub.values.tipo_casilla;
  return `Sección ${seccion} ${Array.isArray(tipo) ? tipo.join(' ') : String(tipo ?? '')}`.trim();
}

/** Texto de cada campo, en orden, para las columnas de la hoja de cálculo. */
function columnas(sub: Submission): Columna[] {
  const out: Columna[] = [];
  const vistos = new Set<string>();
  for (const f of sub.fieldsSnapshot) {
    // Sin secciones ni campos ocultos (p. ej. paradas no usadas de la cédula en blanco).
    if (f.type === 'section' || !isVisible(f, sub.values)) continue;
    // La hoja ubica cada dato por el título de su columna: los títulos repetidos se distinguen con el id.
    const label = vistos.has(f.label) ? `${f.label} (${f.id})` : f.label;
    vistos.add(label);
    const v = sub.values[f.id];
    if (f.type === 'photo' || f.type === 'signature') out.push({ id: f.id, label, ...(isMediaRef(v) ? { mediaId: v.mediaId } : { texto: '' }) });
    else out.push({ id: f.id, label, texto: valueText(f, sub.values).replace(/^—$/, '') });
  }
  return out;
}
