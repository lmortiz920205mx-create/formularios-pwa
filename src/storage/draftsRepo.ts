import { db } from './db.ts';
import type { Draft, FormValues } from '../types.ts';

export const draftsRepo = {
  get: (templateId: string): Promise<Draft | undefined> => db.drafts.get(templateId),
  async save(templateId: string, values: FormValues): Promise<void> {
    await db.drafts.put({ templateId, values, updatedAt: Date.now() });
  },
  remove: (templateId: string) => db.drafts.delete(templateId),
};
