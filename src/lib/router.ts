import { useSyncExternalStore } from 'react';

/** Router mínimo basado en hash: funciona offline y sin configurar rewrites en el servidor. */
const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const getPath = () => window.location.hash.replace(/^#/, '') || '/';

export const useRoute = () => useSyncExternalStore(subscribe, getPath, () => '/');
export const navigate = (to: string) => {
  window.location.hash = to;
};
