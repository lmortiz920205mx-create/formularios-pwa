import { useOnlineStatus } from '../hooks/useOnlineStatus.ts';
import { useSyncCounts } from '../hooks/useSyncCounts.ts';
import { navigate } from '../lib/router.ts';

type Kind = 'offline' | 'syncing' | 'pending' | 'online';

const styles: Record<Kind, { dot: string; box: string }> = {
  offline: { dot: 'bg-slate-500', box: 'bg-slate-200 text-slate-800' },
  syncing: { dot: 'bg-blue-600 animate-pulse', box: 'bg-blue-100 text-blue-900' },
  pending: { dot: 'bg-amber-500', box: 'bg-amber-100 text-amber-900' },
  online: { dot: 'bg-green-600', box: 'bg-green-100 text-green-900' },
};

/** Indicador permanente: En línea / Sin conexión / Sincronizando / Pendientes por subir. */
export function ConnectionBadge() {
  const online = useOnlineStatus();
  const { pending, syncing, error } = useSyncCounts();
  const toUpload = pending + syncing + error;

  let kind: Kind;
  let text: string;
  if (!online) {
    kind = 'offline';
    text = toUpload ? `Sin conexión · ${toUpload} por subir` : 'Sin conexión';
  } else if (syncing > 0) {
    kind = 'syncing';
    text = `Sincronizando… (${syncing})`;
  } else if (pending + error > 0) {
    kind = 'pending';
    text = error
      ? `${pending + error} pendiente${pending + error > 1 ? 's' : ''} · ${error} con error`
      : `${pending} pendiente${pending > 1 ? 's' : ''} por subir`;
  } else {
    kind = 'online';
    text = 'En línea';
  }

  return (
    <button
      type="button"
      onClick={() => navigate('/responses')}
      aria-live="polite"
      title="Ver respuestas y estado de sincronización"
      className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${styles[kind].box}`}
    >
      <span className={`h-2.5 w-2.5 rounded-full ${styles[kind].dot}`} />
      {text}
    </button>
  );
}
