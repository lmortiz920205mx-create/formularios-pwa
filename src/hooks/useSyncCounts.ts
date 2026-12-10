import { useLiveQuery } from 'dexie-react-hooks';
import { submissionsRepo } from '../storage/submissionsRepo.ts';
import type { SyncStatus } from '../types.ts';

const ZERO: Record<SyncStatus, number> = { pending: 0, syncing: 0, error: 0, synced: 0 };

/**
 * Conteo por estado, reactivo: se actualiza solo cuando cambia IndexedDB, venga el cambio
 * de esta pestaña, de otra o del Service Worker.
 */
export function useSyncCounts(): Record<SyncStatus, number> {
  return useLiveQuery(() => submissionsRepo.countByStatus(), [], ZERO);
}
