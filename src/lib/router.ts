import { useSyncExternalStore } from 'react';

/** Router mínimo basado en hash: funciona offline y sin configurar rewrites en el servidor. */
const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const getPath = () => window.location.hash.replace(/^#/, '') || '/';

export const useRoute = () => useSyncExternalStore(subscribe, getPath, () => '/');

/** Avisa al router (pushState/replaceState no disparan `hashchange` por sí solos). */
const notify = () => window.dispatchEvent(new HashChangeEvent('hashchange'));

/**
 * Cambia de pantalla. Cada entrada creada aquí se marca con `{ app: true }` para saber que
 * la anterior también es de la app (ver `goBack`). `replace` sustituye la pantalla actual en el historial.
 */
export const navigate = (to: string, { replace = false }: { replace?: boolean } = {}) => {
  if (getPath() === to) return;
  if (replace) window.history.replaceState(window.history.state, '', `#${to}`);
  else window.history.pushState({ app: true }, '', `#${to}`);
  notify();
};

/**
 * Salir de una pantalla (Salir, Cancelar, Volver): regresa en el historial en vez de apilar otra entrada,
 * para que el botón "atrás" del teléfono no vuelva a pasar por pantallas ya cerradas.
 * Si no hay pantalla anterior de la app (se abrió con un enlace directo), va a `fallback`.
 */
export const goBack = (fallback: string) => {
  if ((window.history.state as { app?: boolean } | null)?.app) window.history.back();
  else navigate(fallback, { replace: true });
};
