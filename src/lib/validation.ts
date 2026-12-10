import type { FormField, FormValues, MediaRef } from '../types.ts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s().-]{7,20}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type FieldErrors = Record<string, string>;

export function isMediaRef(v: unknown): v is MediaRef {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && typeof (v as MediaRef).mediaId === 'string';
}

export function isEmpty(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (Array.isArray(v)) return v.length === 0;
  if (isMediaRef(v)) return v.mediaId === '';
  return false;
}

function validDate(s: string): boolean {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Devuelve un mapa `fieldId -> mensaje`. Vacío = válido. */
export function validateValues(fields: FormField[], values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  for (const f of fields) {
    if (f.type === 'section') continue;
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
      case 'date':
        if (typeof v !== 'string' || !validDate(v)) errors[f.id] = 'Fecha no válida.';
        break;
      case 'select':
        if (typeof v !== 'string' || !(f.options ?? []).includes(v)) errors[f.id] = 'Selecciona una opción válida.';
        break;
      case 'checkbox':
        if (!Array.isArray(v) || !v.every((o) => (f.options ?? []).includes(o))) errors[f.id] = 'Selección no válida.';
        break;
      case 'signature':
      case 'photo':
        if (!isMediaRef(v)) errors[f.id] = 'Archivo no válido.';
        break;
    }
  }
  return errors;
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
    if (f.type === 'number') out[f.id] = typeof v === 'number' ? v : Number(String(v).replace(',', '.'));
    else if (typeof v === 'string') out[f.id] = v.trim();
    else out[f.id] = v;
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
    if (f.type === 'number' && f.min !== undefined && f.max !== undefined && f.min > f.max) {
      errors.fields[f.id] = 'El mínimo no puede ser mayor que el máximo.';
    }
  }
  return errors;
}

export const hasTemplateErrors = (e: TemplateErrors) =>
  Boolean(e.name || e.general || Object.keys(e.fields).length);
