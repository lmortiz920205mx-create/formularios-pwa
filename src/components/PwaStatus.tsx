import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from './ui.tsx';

/** Registra el Service Worker una sola vez y avisa de "listo offline" y "versión nueva". */
export function PwaStatus() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh && !offlineReady) return null;
  return needRefresh ? (
    <div role="status" className="flex items-center justify-between gap-2 bg-blue-700 px-4 py-2 text-sm text-white">
      <span>Hay una versión nueva de la app.</span>
      <Button variant="secondary" onClick={() => void updateServiceWorker(true)}>
        Actualizar
      </Button>
    </div>
  ) : (
    <div role="status" className="flex items-center justify-between gap-2 bg-green-700 px-4 py-2 text-sm text-white">
      <span>Lista para usarse sin conexión.</span>
      <Button variant="secondary" onClick={() => setOfflineReady(false)}>
        Entendido
      </Button>
    </div>
  );
}
