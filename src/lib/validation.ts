import type { FormField, FormValues, MediaRef, QuantityMap, QuantityValue } from '../types.ts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s().-]{7,20}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type FieldErrors = Record<string, string>;

export function isMediaRef(v: unknown): v is MediaRef {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && typeof (v as MediaRef).mediaId === 'string';
}

export function isQuantity(v: unknown): v is QuantityValue {
  if (typeof v !== 'object' || v === null || Array.isArray(v) || !('amount' in v)) return false;
  const a = (v as QuantityValue).amount;
  return typeof a === 'string' || typeof a === 'number';
}

/** Clave donde se guardan las cantidades por opción de un checkbox/select con `optionQuantity`. */
export const qtyKey = (fieldId: string) => `${fieldId}__cantidades`;

/** ¿Esta opción del campo pide cantidad y medida? */
export const asksQuantity = (f: FormField, option: string) =>
  Boolean(f.optionQuantity && (f.type === 'checkbox' || f.type === 'select') && (f.quantityOptions ?? f.options ?? []).includes(option));

/** Opciones elegidas de un checkbox (arreglo) o select (texto). */
const chosen = (v: unknown): string[] => (Array.isArray(v) ? v : typeof v === 'string' && v !== '' ? [v] : []);

export function isQuantityMap(v: unknown): v is QuantityMap {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && !isMediaRef(v) && !isQuantity(v);
}

const MAX_CHOICES = 100;

/**
 * Valores para elegir de una lista (p. ej. 1, 2, … 10) cuando el campo tiene mínimo y máximo.
 * `null` = sin rango definido o demasiados valores: se captura con botones −/+.
 */
export function quantityChoices(f: Pick<FormField, 'min' | 'max' | 'step'>): number[] | null {
  if (f.min === undefined || f.max === undefined || f.min > f.max) return null;
  const step = f.step && f.step > 0 ? f.step : 1;
  const count = Math.floor((f.max - f.min) / step + 1e-9) + 1;
  if (count > MAX_CHOICES) return null;
  return Array.from({ length: count }, (_, i) => Math.round((f.min! + i * step) * 1e6) / 1e6);
}

/** Valida una cantidad ya capturada (no vacía) contra rango y medidas del campo. */
function quantityError(f: FormField, v: unknown): string | undefined {
  const n = isQuantity(v) ? parseNumber(v.amount) : NaN;
  const units = f.units ?? [];
  if (!isQuantity(v) || !Number.isFinite(n)) return 'Ingresa una cantidad válida.';
  if (f.min !== undefined && n < f.min) return `La cantidad mínima es ${f.min}.`;
  if (f.max !== undefined && n > f.max) return `La cantidad máxima es ${f.max}.`;
  if (units.length > 0 && !units.includes(v.unit ?? '')) return 'Selecciona una medida.';
  return undefined;
}

/** Cantidad limpia para guardar: número y, solo si el campo tiene medidas, la unidad. */
const normalizeQuantity = (f: FormField, q: QuantityValue): QuantityValue =>
  (f.units ?? []).length ? { amount: parseNumber(q.amount), unit: q.unit } : { amount: parseNumber(q.amount) };

/** Convierte texto capturado ("1,5") a número; NaN si no es válido. */
export const parseNumber = (v: unknown): number =>
  typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.trim().replace(',', '.')) : NaN;

/** Texto legible de una cantidad, p. ej. "2.5 kg". */
export const formatQuantity = (q: QuantityValue) =>
  !q.unit ? String(q.amount) : /^\d/.test(q.unit) ? `${q.amount} de ${q.unit}` : `${q.amount} ${q.unit}`;

/** Cantidad capturada para una opción, o undefined si no aplica o está vacía. */
export function optionQuantity(f: FormField, values: FormValues, option: string): QuantityValue | undefined {
  if (!asksQuantity(f, option)) return undefined;
  const map = values[qtyKey(f.id)];
  const q = isQuantityMap(map) ? map[option] : undefined;
  return q && !isEmpty(q) ? q : undefined;
}

/** Opciones elegidas con su cantidad, p. ej. ["Mesas (3 Piezas)", "Sillas (10 Piezas)"] o ["Sí (2 de 4x4 m)"]. */
export function describeSelection(f: FormField, values: FormValues): string[] {
  return chosen(values[f.id]).map((o) => {
    const q = optionQuantity(f, values, o);
    return q ? `${o} (${formatQuantity(q)})` : o;
  });
}

export function isEmpty(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (Array.isArray(v)) return v.length === 0;
  if (isMediaRef(v)) return v.mediaId === '';
  if (isQuantity(v)) return isEmpty(v.amount);
  return false;
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function validDate(s: string): boolean {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Un campo con `showIf` solo aparece cuando el campo indicado tiene valor (o vale `showIfValue`). */
export function isVisible(f: FormField, values: FormValues): boolean {
  if (!f.showIf) return true;
  const v = values[f.showIf];
  return f.showIfValue !== undefined ? v === f.showIfValue : !isEmpty(v);
}

/** Devuelve un mapa `fieldId -> mensaje`. Vacío = válido. */
export function validateValues(fields: FormField[], values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  for (const f of fields) {
    if (f.type === 'section' || !isVisible(f, values)) continue;
    const v = values[f.id];
    if (isEmpty(v)) {
      if (f.required) errors[f.id] = 'Este campo es obligatorio.';
      continue;
    }
    switch (f.type) {
      case 'text':
      case 'textarea': {
        const s = String(v).trim();
        if (f.maxLength && s.length > f.maxLength) errors[f.id] = `Máximo ${f.maxLength} caracteres.`;
        else if (f.type === 'text' && f.format === 'email' && !EMAIL_RE.test(s)) errors[f.id] = 'Correo electrónico no válido.';
        else if (f.type === 'text' && f.format === 'phone' && !PHONE_RE.test(s)) errors[f.id] = 'Teléfono no válido.';
        break;
      }
      case 'number': {
        const n = typeof v === 'number' ? v : Number(String(v).replace(',', '.'));
        if (!Number.isFinite(n)) errors[f.id] = 'Ingresa un número válido.';
        else if (f.min !== undefined && n < f.min) errors[f.id] = `El valor mínimo es ${f.min}.`;
        else if (f.max !== undefined && n > f.max) errors[f.id] = `El valor máximo es ${f.max}.`;
        break;
      }
      case 'quantity': {
        const err = quantityError(f, v);
        if (err) errors[f.id] = err;
        break;
      }
      case 'date':
        if (typeof v !== 'string' || !validDate(v)) errors[f.id] = 'Fecha no válida.';
        break;
      case 'time':
        if (typeof v !== 'string' || !TIME_RE.test(v)) errors[f.id] = 'Hora no válida.';
        break;
      case 'select':
      case 'checkbox': {
        const valid = f.type === 'select' ? typeof v === 'string' && (f.options ?? []).includes(v) : Array.isArray(v) && v.every((o) => (f.options ?? []).includes(o));
        if (!valid) {
          errors[f.id] = f.type === 'select' ? 'Selecciona una opción válida.' : 'Selección no válida.';
          break;
        }
        const map = values[qtyKey(f.id)];
        for (const o of chosen(v).filter((x) => asksQuantity(f, x))) {
          const q = isQuantityMap(map) ? map[o] : undefined;
          const err = isEmpty(q) ? 'Indica la cantidad.' : quantityError(f, q);
          if (err) {
            // En Sí/No basta el mensaje; en casillas se dice de qué opción es.
            errors[f.id] = f.type === 'select' ? err : `${o}: ${err.charAt(0).toLowerCase()}${err.slice(1)}`;
            break;
          }
        }
        break;
      }
      case 'signature':
      case 'photo':
        if (!isMediaRef(v)) errors[f.id] = 'Archivo no válido.';
        break;
    }
  }
  return errors;
}

/** Valores iniciales de un formulario nuevo: los `defaultValue` de cada campo. */
export function defaultValues(fields: FormField[]): FormValues {
  const out: FormValues = {};
  for (const f of fields) if (f.type !== 'section' && f.defaultValue !== undefined && f.defaultValue !== '') out[f.id] = f.defaultValue;
  return out;
}

/**
 * Adapta un borrador a la definición actual de los campos: si un campo pasó de opción única a
 * selección múltiple (o al revés) conserva lo ya capturado en vez de marcarlo como inválido.
 */
export function coerceValues(fields: FormField[], values: FormValues): FormValues {
  const out: FormValues = { ...values };
  for (const f of fields) {
    const v = out[f.id];
    if (f.type === 'checkbox' && typeof v === 'string') out[f.id] = v === '' ? [] : [v];
    else if (f.type === 'select' && Array.isArray(v)) out[f.id] = v[0] ?? '';
    else if (f.type === 'quantity' && (typeof v === 'string' || typeof v === 'number')) out[f.id] = { amount: v, unit: f.units?.[0] };
    else if (f.type === 'number' && isQuantity(v)) out[f.id] = v.amount;
  }
  return out;
}

/** Limpia y tipa los valores antes de guardarlos (texto recortado, números como `number`, valores huérfanos fuera). */
export function normalizeValues(fields: FormField[], values: FormValues): FormValues {
  const out: FormValues = {};
  for (const f of fields) {
    if (f.type === 'section') continue;
    const v = values[f.id];
    if (isEmpty(v)) continue;
    if (f.type === 'number') out[f.id] = parseNumber(v);
    else if (f.type === 'quantity' && isQuantity(v)) out[f.id] = normalizeQuantity(f, v);
    else if (typeof v === 'string') out[f.id] = v.trim();
    else out[f.id] = v;
    // Cantidades por opción: solo las de opciones elegidas.
    if (f.optionQuantity) {
      const entries = chosen(v).flatMap((o) => {
        const q = optionQuantity(f, values, o);
        return q ? [[o, normalizeQuantity(f, q)] as const] : [];
      });
      if (entries.length) out[qtyKey(f.id)] = Object.fromEntries(entries);
    }
  }
  return out;
}

export interface TemplateErrors {
  name?: string;
  general?: string;
  fields: Record<string, string>;
}

export function validateTemplate(name: string, fields: FormField[]): TemplateErrors {
  const errors: TemplateErrors = { fields: {} };
  if (!name.trim()) errors.name = 'Escribe un nombre para la plantilla.';
  if (fields.length === 0) errors.general = 'Agrega al menos un campo.';
  for (const f of fields) {
    if (!f.label.trim()) {
      errors.fields[f.id] = 'La etiqueta no puede estar vacía.';
      continue;
    }
    if (f.type === 'select' || f.type === 'checkbox') {
      const opts = (f.options ?? []).map((o) => o.trim()).filter(Boolean);
      if (opts.length < 2) errors.fields[f.id] = 'Agrega al menos 2 opciones (una por línea).';
      else if (new Set(opts).size !== opts.length) errors.fields[f.id] = 'Hay opciones repetidas.';
    }
    const optQty = (f.type === 'checkbox' || f.type === 'select') && f.optionQuantity;
    if (optQty && (f.quantityOptions ?? []).some((o) => !(f.options ?? []).includes(o)) && !errors.fields[f.id]) {
      errors.fields[f.id] = 'La opción que pide cantidad ya no existe en la lista.';
    }
    if ((f.type === 'number' || f.type === 'quantity' || optQty) && f.min !== undefined && f.max !== undefined && f.min > f.max) {
      errors.fields[f.id] = 'El mínimo no puede ser mayor que el máximo.';
    }
    if (f.type === 'quantity' || (optQty && !errors.fields[f.id])) {
      const units = f.units ?? [];
      if (new Set(units).size !== units.length) errors.fields[f.id] = 'Hay medidas repetidas.';
      else if (f.step !== undefined && !(f.step > 0)) errors.fields[f.id] = 'El incremento debe ser mayor que 0.';
    }
  }
  return errors;
}

export const hasTemplateErrors = (e: TemplateErrors) =>
  Boolean(e.name || e.general || Object.keys(e.fields).length);
