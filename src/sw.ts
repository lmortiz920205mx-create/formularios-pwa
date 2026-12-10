/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { syncPending } from './sync/syncEngine';

declare let self: ServiceWorkerGlobalScope;

interface SyncEvent extends ExtendableEvent {
  readonly tag: string;
  readonly lastChance: boolean;
}

// 1) App shell offline: todo lo que genera el build queda precacheado.
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
// Cualquier navegación (recarga offline incluida) sirve index.html; el ruteo es por hash.
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));

// 2) Actualización controlada: la página decide cuándo aplicar la versión nueva.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') void self.skipWaiting();
});
clientsClaim();

// 3) Background Sync: el navegador nos despierta al volver la red, aunque no haya pestañas abiertas.
self.addEventListener('sync', (event) => {
  const e = event as SyncEvent;
  if (e.tag !== 'sync-submissions') return;
  e.waitUntil(
    syncPending().then((r) => {
      // Si se cayó la red a medias, lanzar error hace que el navegador reprograme el evento.
      if (r.offline) throw new Error('Sin red: reintentar');
    }),
  );
});
