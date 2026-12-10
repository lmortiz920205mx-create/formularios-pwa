import { syncPending } from './syncEngine.ts';

export const BG_SYNC_TAG = 'sync-submissions';

/**
 * Registra una Background Sync: el navegador despierta al Service Worker cuando hay red,
 * incluso con la pestaña cerrada. Donde no existe (Safari/Firefox) se usan los demás disparadores.
 */
export async function requestBackgroundSync(): Promise<void> {
  try {
    const reg = (await navigator.serviceWorker?.ready) as (ServiceWorkerRegistration & { sync?: { register(tag: string): Promise<void> } }) | undefined;
    await reg?.sync?.register(BG_SYNC_TAG);
  } catch {
    /* sin soporte o sin permiso: no pasa nada */
  }
}

/** Disparadores de sincronización mientras la app está abierta. Devuelve la función de limpieza. */
export function startSyncTriggers(): () => void {
  const run = () => void syncPending();
  const onVisible = () => {
    if (document.visibilityState === 'visible') run();
  };

  window.addEventListener('online', run);
  document.addEventListener('visibilitychange', onVisible);
  const timer = window.setInterval(() => {
    if (navigator.onLine) run(); // reintentos automáticos (respetan el backoff de cada registro)
  }, 30_000);
  run(); // al abrir la app

  return () => {
    window.removeEventListener('online', run);
    document.removeEventListener('visibilitychange', onVisible);
    window.clearInterval(timer);
  };
}
