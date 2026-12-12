import { ANEXO2_ID } from '../data/anexo2.ts';
import { describeSelection, formatQuantity, isQuantity } from './validation.ts';
import type { FormField, FormValues, Submission } from '../types.ts';

/** Textos de una respuesta para mostrarla o imprimirla (vista imprimible y PDF generado). */
export function valueText(f: FormField, values: FormValues): string {
  const v = values[f.id];
  if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) return '—';
  if (Array.isArray(v) || f.type === 'select') return describeSelection(f, values).join(', ');
  if (isQuantity(v)) return formatQuantity(v);
  if (f.type === 'date' && typeof v === 'string') return v.split('-').reverse().join('/');
  return String(v);
}

/** Agrupa los campos por sección (título) para imprimir una tabla por bloque. */
export function bySection(fields: FormField[]): { title?: string; fields: FormField[] }[] {
  const out: { title?: string; fields: FormField[] }[] = [{ fields: [] }];
  for (const f of fields) {
    if (f.type === 'section') out.push({ title: f.label, fields: [] });
    else out[out.length - 1].fields.push(f);
  }
  return out.filter((s) => s.fields.length > 0);
}

/** Datos que identifican la respuesta en el encabezado (para el Anexo 2: sección, fecha y casilla). */
export function submissionSubtitle(s: Submission): string | null {
  if (s.templateId !== ANEXO2_ID) return null;
  const f = (id: string) => s.fieldsSnapshot.find((x) => x.id === id);
  const parts = [
    f('seccion_electoral') && `Sección ${valueText(f('seccion_electoral')!, s.values)}`,
    f('tipo_casilla') && valueText(f('tipo_casilla')!, s.values),
    f('fecha') && valueText(f('fecha')!, s.values),
  ].filter((x): x is string => Boolean(x) && !x!.endsWith('—'));
  return parts.length ? parts.join(' · ') : null;
}

