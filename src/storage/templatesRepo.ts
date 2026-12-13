import { db } from './db.ts';
import { uid } from '../lib/id.ts';
import { ANEXO2_DESCRIPTION, ANEXO2_ID, ANEXO2_NAME, anexo2Fields } from '../data/anexo2.ts';
import { cedulaBlancoTemplate, cedulaTemplates } from '../data/cedulas.ts';
import type { FormField, FormTemplate } from '../types.ts';

export interface TemplateInput {
  id?: string;
  name: string;
  description?: string;
  fields: FormField[];
}

export const templatesRepo = {
  get: (id: string) => db.templates.get(id),

  /** Crea o actualiza. Cada edición sube `version` para saber con qué definición se llenó cada respuesta. */
  async save(input: TemplateInput): Promise<FormTemplate> {
    const now = Date.now();
    const existing = input.id ? await db.templates.get(input.id) : undefined;
    const tpl: FormTemplate = {
      id: existing?.id ?? input.id ?? uid(),
      name: input.name.trim(),
      description: input.description?.trim() || undefined,
      fields: input.fields,
      version: (existing?.version ?? 0) + 1,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await db.templates.put(tpl);
    return tpl;
  },

  /** Borra la plantilla y su borrador. Las respuestas ya enviadas se conservan (tienen su propia copia de los campos). */
  async remove(id: string): Promise<void> {
    await db.transaction('rw', db.templates, db.drafts, db.media, async () => {
      await db.templates.delete(id);
      await db.drafts.delete(id);
      await db.media.where('ownerId').equals(id).delete(); // medios del borrador
    });
  },

  /** Instala (o restaura) la plantilla del Anexo 2. Si ya existe no la pisa, para no perder ediciones. */
  async installAnexo2(): Promise<FormTemplate> {
    const existing = await db.templates.get(ANEXO2_ID);
    if (existing) return existing;
    return templatesRepo.save({ id: ANEXO2_ID, name: ANEXO2_NAME, description: ANEXO2_DESCRIPTION, fields: anexo2Fields });
  },

  /** Actualiza los campos de la plantilla Anexo 2 ya instalada (conserva id, nombre y respuestas enviadas). */
  async upgradeAnexo2(): Promise<void> {
    const existing = await db.templates.get(ANEXO2_ID);
    if (!existing) return; // si la borraron a propósito, no reaparece sola
    await templatesRepo.save({ id: ANEXO2_ID, name: existing.name, description: existing.description, fields: anexo2Fields });
  },

  /**
   * Instala las cédulas de recorrido que falten. Con `upgrade` también actualiza las ya instaladas
   * (nueva versión de la app); las respuestas enviadas conservan su propia copia de los campos.
   */
  async installCedulas({ upgrade = false } = {}): Promise<number> {
    let n = 0;
    for (const t of [cedulaBlancoTemplate(), ...cedulaTemplates()]) {
      const existing = await db.templates.get(t.id);
      if (existing && !upgrade) continue;
      await templatesRepo.save(t);
      n++;
    }
    return n;
  },

  async seedExample(): Promise<FormTemplate> {
    return templatesRepo.save({
      name: 'Inspección de sitio (ejemplo)',
      description: 'Plantilla de muestra con todos los tipos de campo.',
      fields: [
        { id: uid(), type: 'text', label: 'Nombre del inspector', required: true, maxLength: 80 },
        { id: uid(), type: 'text', label: 'Correo de contacto', required: false, format: 'email' },
        { id: uid(), type: 'date', label: 'Fecha de inspección', required: true },
        { id: uid(), type: 'number', label: 'Personas presentes', required: true, min: 0, max: 500 },
        { id: uid(), type: 'select', label: 'Estado general', required: true, options: ['Bueno', 'Regular', 'Malo'] },
        { id: uid(), type: 'checkbox', label: 'Incidencias', required: false, options: ['Fuga', 'Cableado expuesto', 'Sin señalización', 'Ninguna'] },
        { id: uid(), type: 'textarea', label: 'Observaciones', required: false, maxLength: 500 },
        { id: uid(), type: 'photo', label: 'Foto del sitio', required: false },
        { id: uid(), type: 'signature', label: 'Firma del responsable', required: true },
      ],
    });
  },
};
