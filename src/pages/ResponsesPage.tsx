import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../storage/db.ts';
import { submissionsRepo } from '../storage/submissionsRepo.ts';
import { syncPending, type SyncResult } from '../sync/syncEngine.ts';
import { usingMockApi } from '../api/index.ts';
import { useOnlineStatus } from '../hooks/useOnlineStatus.ts';
import { useSyncCounts } from '../hooks/useSyncCounts.ts';
import { useMediaUrl } from '../hooks/useMediaUrl.ts';
import { ANEXO2_ID } from '../data/anexo2.ts';
import { isCedulaTemplate } from '../data/cedulas.ts';
import { respuestaDelTecnico, useTecnico } from '../lib/tecnico.ts';
import { EN_LINEA, SHEETS_HOJA } from '../config.ts';
import { RespuestasNube } from '../components/RespuestasNube.tsx';
import { borrarDeNube } from '../lib/sesion.ts';
import { anexo2CsvFilename, buildAnexo2Csv } from '../lib/anexo2Csv.ts';
import { downloadText } from '../lib/download.ts';
import { errorMessage, formatDateTime } from '../lib/format.ts';
import { describeSelection, formatQuantity, isMediaRef, isQuantity } from '../lib/validation.ts';
import { Button, EmptyState, ErrorBox, Notice, Spinner } from '../components/ui.tsx';
import { useIsAdmin } from '../hooks/useIsAdmin.ts';
import { navigate } from '../lib/router.ts';
import type { FormField, FormValues, SyncStatus } from '../types.ts';

type Filter = 'all' | SyncStatus;
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Todas' },
  { key: 'pending', label: 'Pendientes' },
  { key: 'error', label: 'Con error' },
  { key: 'synced', label: 'Sincronizadas' },
];

const STATUS: Record<SyncStatus, { label: string; cls: string }> = {
  pending: { label: 'Pendiente', cls: 'bg-amber-100 text-amber-900' },
  syncing: { label: 'Sincronizando…', cls: 'bg-blue-100 text-blue-900' },
  synced: { label: 'Sincronizada', cls: 'bg-green-100 text-green-900' },
  error: { label: 'Error', cls: 'bg-red-100 text-red-900' },
};

function Media({ mediaId, alt }: { mediaId: string; alt: string }) {
  const { url, missing } = useMediaUrl(mediaId);
  if (missing) return <span className="text-sm text-slate-400">Archivo no disponible</span>;
  return url ? (
    <img src={url} alt={alt} className="max-h-40 rounded border border-slate-200 bg-white" />
  ) : (
    <span className="text-sm text-slate-400">Cargando…</span>
  );
}

function renderValue(field: FormField, values: FormValues) {
  const v = values[field.id];
  if (v === undefined || v === null || (Array.isArray(v) && v.length === 0)) return <span className="text-slate-400">—</span>;
  if (isMediaRef(v)) return <Media mediaId={v.mediaId} alt={field.label} />;
  if (Array.isArray(v) || field.type === 'select') return <>{describeSelection(field, values).join(', ')}</>;
  if (isQuantity(v)) return <>{formatQuantity(v)}</>;
  return <>{String(v)}</>;
}

export function ResponsesPage() {
  const online = useOnlineStatus();
  const counts = useSyncCounts();
  const [filter, setFilter] = useState<Filter>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const admin = useIsAdmin();
  const tecnico = useTecnico();

  const rows = useLiveQuery(async () => {
    const all = (await db.submissions.orderBy('createdAt').reverse().toArray()).filter((s) => admin || respuestaDelTecnico(s.tecnico, tecnico));
    return filter === 'all' ? all : all.filter((s) => s.status === filter);
  }, [filter, admin, tecnico]);

  const describe = (r: SyncResult) => {
    if (r.skipped) return 'Ya hay una sincronización en curso.';
    if (r.offline && r.synced === 0) return 'Sin conexión con el servidor: se enviará solo al reconectar.';
    if (r.attempted === 0) return 'No hay nada pendiente por subir.';
    const parts = [`${r.synced} subida${r.synced === 1 ? '' : 's'}`];
    if (r.failed) parts.push(`${r.failed} con error`);
    if (r.offline) parts.push('se perdió la conexión; el resto sigue en cola');
    return parts.join(' · ');
  };

  const sync = async (afterRetryId?: string) => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      if (afterRetryId) await submissionsRepo.retry(afterRetryId);
      setResult(describe(await syncPending({ manual: true })));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const anexo2Count = useLiveQuery(() => db.submissions.where('templateId').equals(ANEXO2_ID).count(), [], 0);

  /** CSV con los encabezados del Google Form: listo para que generar.py lo incruste en el formato .xlsx. */
  const exportCsv = async () => {
    setError(null);
    try {
      const rows = await db.submissions.where('templateId').equals(ANEXO2_ID).sortBy('createdAt');
      downloadText(anexo2CsvFilename(), buildAnexo2Csv(rows));
      setResult(`CSV descargado con ${rows.length} respuesta${rows.length === 1 ? '' : 's'} del Anexo 2.`);
    } catch (e) {
      setError(`No se pudo generar el CSV: ${errorMessage(e)}`);
    }
  };

  const toUpload = counts.pending + counts.error + counts.syncing;
  const opened = rows?.find((s) => s.id === openId) ?? null;

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <div className="grid grid-cols-4 gap-2 text-center">
          {(['pending', 'syncing', 'error', 'synced'] as SyncStatus[]).map((s) => (
            <div key={s}>
              <p className="text-2xl font-bold">{counts[s]}</p>
              <p className="text-xs text-slate-500">{STATUS[s].label.replace('…', '')}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" disabled={busy || toUpload === 0} onClick={() => void sync()}>
            {busy ? 'Sincronizando…' : 'Sincronizar ahora'}
          </Button>
          <Button disabled={anexo2Count === 0} onClick={() => void exportCsv()}>
            Descargar CSV (Anexo 2){anexo2Count > 0 ? ` · ${anexo2Count}` : ''}
          </Button>
          {admin && (
            <Button
              variant="ghost"
              disabled={counts.synced === 0}
              onClick={() => {
                if (confirm(`¿Borrar del dispositivo las ${counts.synced} respuestas ya sincronizadas?`))
                  void submissionsRepo.clearSynced().catch((e) => setError(errorMessage(e)));
              }}
            >
              Limpiar sincronizadas
            </Button>
          )}
        </div>
        {!online && toUpload > 0 && <Notice>Sin conexión: puedes seguir llenando formularios; todo se enviará al volver internet.</Notice>}
        {usingMockApi && (
          <p className="text-xs text-slate-400">Modo demostración: las respuestas no salen del teléfono (aún no está conectada la hoja de Google).</p>
        )}
        {EN_LINEA && !usingMockApi && (
          <p className="text-xs text-slate-500">“Sincronizada” = ya está en la hoja de Google del administrador, con sus fotos en Drive (una carpeta por casilla). Las firmas se quedan en el teléfono y en la cédula PDF.</p>
        )}
        {admin && SHEETS_HOJA && (
          <a href={SHEETS_HOJA} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-medium text-blue-800 underline">
            📊 Ver todas las respuestas de todos los técnicos (hoja de Google)
          </a>
        )}
        {result && <Notice>{result}</Notice>}
        {error && <ErrorBox>{error}</ErrorBox>}
      </div>

      {admin && EN_LINEA && <RespuestasNube />}

      <div role="tablist" className="flex gap-1 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            role="tab"
            aria-selected={filter === f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-sm ${filter === f.key ? 'bg-blue-700 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {rows === undefined ? (
        <Spinner label="Cargando respuestas…" />
      ) : rows.length === 0 ? (
        <EmptyState
          title={filter === 'all' ? 'Aún no hay respuestas' : 'Nada en esta categoría'}
          text={filter === 'all' ? 'Cuando envíes un formulario aparecerá aquí con su estado de sincronización.' : undefined}
        />
      ) : (
        <ul className="space-y-2">
          {rows.map((s) => (
            <li key={s.id} className="card">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{s.templateName}</p>
                  <p className="text-xs text-slate-500">Creada {formatDateTime(s.createdAt)}</p>
                  {s.editedAt && <p className="text-xs text-slate-500">Editada {formatDateTime(s.editedAt)}</p>}
                  {s.syncedAt && <p className="text-xs text-slate-500">Sincronizada {formatDateTime(s.syncedAt)}</p>}
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[s.status].cls}`}>{STATUS[s.status].label}</span>
              </div>
              {s.status === 'error' && (
                <p className="mt-2 text-sm text-red-700">
                  {s.lastError ?? 'Error desconocido'} · intentos: {s.attempts}
                  {s.retryable === false ? ' · el servidor la rechazó' : ''}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button onClick={() => setOpenId(openId === s.id ? null : s.id)}>{openId === s.id ? 'Ocultar' : 'Ver detalle'}</Button>
                {s.status === 'error' && (
                  <Button variant="primary" disabled={busy || !online} onClick={() => void sync(s.id)}>
                    Reintentar
                  </Button>
                )}
                {isCedulaTemplate(s.templateId) ? (
                  <Button variant="primary" onClick={() => navigate(`/cedula/${s.id}`)}>
                    Cédula PDF
                  </Button>
                ) : (
                  <Button onClick={() => navigate(`/imprimir/${s.id}`)}>PDF</Button>
                )}
                {s.status !== 'syncing' && <Button onClick={() => navigate(`/edit/${s.id}`)}>Editar</Button>}
                {admin && s.status !== 'syncing' && (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      // Ya está en la hoja: se borra de la nube (fila y fotos) y de este teléfono.
                      if (EN_LINEA && s.serverId) {
                        const ok = confirm(
                          'Se borrará de la nube (su fila en la hoja de Google y sus fotos en Drive) y de este teléfono. No se puede deshacer desde la app.\n\n¿Borrar?',
                        );
                        if (ok)
                          void borrarDeNube(s.id)
                            .then(({ fotos }) => setResult(`Respuesta borrada de la nube${fotos ? ` junto con ${fotos} foto${fotos === 1 ? '' : 's'}` : ''} y del teléfono.`))
                            .catch((e) => setError(navigator.onLine ? errorMessage(e) : 'Sin internet: no se borró nada. Inténtalo con conexión.'));
                        return;
                      }
                      const msg =
                        s.status === 'synced'
                          ? '¿Borrar esta respuesta del dispositivo?'
                          : 'Esta respuesta AÚN NO se ha subido. ¿Borrarla definitivamente?';
                      if (confirm(msg)) void submissionsRepo.remove(s.id).catch((e) => setError(errorMessage(e)));
                    }}
                  >
                    Borrar
                  </Button>
                )}
              </div>
              {opened?.id === s.id && (
                <dl className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-sm">
                  {s.fieldsSnapshot.map((f) =>
                    f.type === 'section' ? (
                      <h4 key={f.id} className="border-b border-slate-200 pt-3 text-xs font-bold uppercase text-blue-800">
                        {f.label}
                      </h4>
                    ) : (
                      <div key={f.id}>
                        <dt className="text-xs font-medium text-slate-500">{f.label}</dt>
                        <dd>{renderValue(f, s.values)}</dd>
                      </div>
                    ),
                  )}
                  <p className="text-xs text-slate-400">
                    ID {s.id.slice(0, 8)} · plantilla v{s.templateVersion}
                    {s.serverId ? ` · servidor: ${s.serverId}` : ''}
                  </p>
                </dl>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
