import { ANEXO2_MARCAS, ANEXO2_TEXTOS } from '../data/anexo2Layout.ts';
import { isQuantityMap, qtyKey } from './validation.ts';
import type { FieldValue, FormValues } from '../types.ts';

/**
 * Convierte una respuesta del Anexo 2 en lo que se escribe sobre el formato oficial:
 * textos (clave de ANEXO2_TEXTOS → texto) y casillas marcadas con X (claves de ANEXO2_MARCAS).
 * Sigue las mismas reglas que generar.py (domicilios en mayúsculas, fecha dd/mm/aaaa, cantidades del equipo…).
 */
export interface Anexo2Llenado {
  textos: Record<string, string>;
  marcas: string[];
}

const str = (v: FieldValue): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
const list = (v: FieldValue): string[] => (Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : []);

/** Campos de texto que van tal cual a su línea del formato. */
const TEXTO_DIRECTO = [
  'tipo_proceso', 'organo', 'actividad', 'entidad', 'junta_numero', 'seccion_electoral', 'distrito_local', 'manzana_electoral', 'ut',
  'coordenadas', 'tiempo_ine', 'distancia_ine', 'tiempo_opl', 'distancia_opl', 'num_casillas', 'medidas_m2', 'vias_acceso_otro',
  'tiempo_tel_publico', 'distancia_tel_publico', 'companias_otro', 'alt1_direccion', 'alt1_ref_ubic', 'alt1_manzana', 'alt1_vias_otro',
  'alt2_bloque',
];
/** El formato pide domicilio, referencia y ubicación en mayúsculas (igual que generar.py). */
const MAYUSCULAS = ['domicilio', 'referencia', 'ubicacion_casilla'];
/** Preguntas de opción (única o múltiple) que se marcan con X; la clave en el formato es "campo:opción". */
const OPCIONES = [
  'isla', 'tipo_casilla', 'tipo_domicilio', 'uso_anterior', 'proceso_anterior', 'entorno_partidos', 'entorno_agrupaciones', 'entorno_campanas',
  'espacio_suficiente', 'vias_acceso', 'tipo_acceso', 'comunicacion', 'cobertura_celular', 'companias_celular', 'rampa', 'senalamientos',
  'espacio_discapacidad', 'escaleras', 'acondicionar', 'requerimientos_faltantes', 'sanitario_prestan', 'sanitario_movil', 'alternos_estado',
  'alt1_tipo', 'alt1_vias', 'cargo',
];
const EQUIPO = ['mesas', 'tablones', 'sillas', 'carpas', 'lonas', 'toldos', 'lamparas'];
const CON_MEDIDA = ['carpas', 'lonas', 'toldos'];

export function anexo2Llenado(values: FormValues): Anexo2Llenado {
  const textos: Record<string, string> = {};
  const marcas: string[] = [];
  const put = (key: string, text: string) => {
    if (text && ANEXO2_TEXTOS[key]) textos[key] = text;
  };
  const mark = (key: string) => {
    if (ANEXO2_MARCAS[key]) marcas.push(key);
  };

  for (const id of TEXTO_DIRECTO) put(id, str(values[id]));
  for (const id of MAYUSCULAS) put(id, str(values[id]).toUpperCase());

  const fecha = str(values.fecha);
  put('fecha', /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha.split('-').reverse().join('/') : fecha);

  for (const id of OPCIONES) for (const o of list(values[id])) mark(`${id}:${o}`);

  // Consejero no tiene casilla: se escribe "Consejero: P / S / F" en su línea (como en el formato).
  if (str(values.cargo) === 'Consejero') put('consejero', `Consejero: ${str(values.consejero_especifique) || 'P___ S___ F__'}`);

  // Mobiliario: X en Sí/No y, si es Sí, la cantidad (y la medida en carpas, lonas y toldos).
  for (const it of EQUIPO) {
    const id = `${it}_si_no`;
    const sino = str(values[id]);
    if (sino) mark(`${id}:${sino}`);
    const q = values[qtyKey(id)];
    const sel = sino === 'Sí' && isQuantityMap(q) ? q['Sí'] : undefined;
    if (sel && sel.amount !== '' && sel.amount !== undefined) put(`cant_${it}`, String(sel.amount));
    if (sel?.unit && CON_MEDIDA.includes(it)) put(`med_${it}`, sel.unit);
  }

  // La celda de tiempo del teléfono público trae impreso "Hrs. Min.": si no hay dato se deja esa guía.
  if (!textos.tiempo_tel_publico) textos.tiempo_tel_publico = 'Hrs.          Min.';
  return { textos, marcas };
}

/** Filas de encabezado que el formato repite en cada hoja (proceso y órgano). */
export const ENCABEZADO = new Set(['tipo_proceso', 'organo']);
/** Las respuestas van en Arial 8–9 como en generar.py; solo el encabezado conserva su tamaño. */
export const maxSize = (k: string, fs: number) => (ENCABEZADO.has(k) ? fs : Math.min(fs, 9));

/** Letra que cabe: se reduce (hasta 5.5 pt) si el texto no entra en el espacio de la línea. */
export function fitSize(text: string, width: number, max: number, lines = 1): number {
  const avg = 0.56; // ancho medio de un carácter en Arial, en "em"
  const fit = (width * lines * 0.97) / Math.max(1, text.length * avg);
  return Math.max(5.5, Math.min(max, Math.floor(fit * 4) / 4));
}

