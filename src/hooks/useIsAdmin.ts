import { useSyncExternalStore } from 'react';
import { isAdmin, subscribeAdmin } from '../lib/admin.ts';

/** true mientras el modo administrador esté desbloqueado en esta sesión. */
export const useIsAdmin = () => useSyncExternalStore(subscribeAdmin, isAdmin, () => false);
