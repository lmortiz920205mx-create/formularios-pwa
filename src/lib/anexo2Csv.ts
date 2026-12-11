import { anexo2Fields } from '../data/anexo2.ts';
import { formatQuantity, isQuantity, isQuantityMap, optionQuantity, qtyKey } from './validation.ts';
import type { FormValues, Submission } from '../types.ts';

/**
 * Exporta respuestas del Anexo 2 a un CSV con los MISMOS encabezados que genera Google Forms,
 * que es lo que lee `generar.py` (tabla MAPEO_COLUMNAS). Así las respuestas capturadas en la PWA
 * se incrustan en el formato .xlsx en lote sin tocar el script.
 *
 * Convenciones de Google Forms que respeta:
 *  - casillas múltiples: opciones separadas por ";"  (la opción "Otro" va como "Otro: texto")
 *  - cuadrículas: una columna por fila, con el nombre de la fila entre [corchetes]
 */
interface Col {
  header: string;
  /** id del campo en la plantilla (src/data/anexo2.ts) */
  id?: string;
  /** campo de texto que se anexa como "Otro: ..." en una casilla múltiple */
  otroId?: string;
  kind?: 'timestamp';
  /** Columna armada con las cantidades elegidas en estos campos Sí/No (+ el texto del propio campo). */
  summaryOf?: { id: string; name: string }[];
}

const PERIMETRO = 'Indique si en un perímetro de cincuenta metros al lugar propuesto hay:';
const EQUIPO = 'Mobiliario y equipo requerido para la casilla';

export const ANEXO2_COLUMNS: Col[] = [
  { header: 'Marca temporal', kind: 'timestamp' },
  { header: 'Tipo de proceso', id: 'tipo_proceso' },
  { header: 'Órgano / Instancia', id: 'organo' },
  { header: 'Actividad', id: 'actividad' },
  { header: 'Fecha de visita', id: 'fecha' },
  { header: 'Entidad federativa', id: 'entidad' },
  { header: 'Junta Local / Distrital Ejecutiva (Número)', id: 'junta_numero' },
  { header: 'Distrito Local', id: 'distrito_local' },
  { header: 'Sección Electoral', id: 'seccion_electoral' },
  { header: 'Manzana Electoral', id: 'manzana_electoral' },
  { header: 'UT (Llenar solo en caso de Consulta Popular)', id: 'ut' },
  { header: '¿Se encuentra en una Isla?', id: 'isla' },
  { header: 'Coordenadas de geolocalización', id: 'coordenadas' },
  { header: 'Tipo de Casilla previsto a instalar', id: 'tipo_casilla' },
  { header: 'Tipo de Domicilio', id: 'tipo_domicilio' },
  { header: '1. ¿Se utilizó este inmueble en el Proceso Electoral o de participación ciudadana inmediato anterior?', id: 'uso_anterior' },
  { header: 'Indique el tipo de proceso electoral anterior', id: 'proceso_anterior' },
  { header: 'Domicilio completo', id: 'domicilio' },
  { header: 'Referencia', id: 'referencia' },
  { header: 'Ubicación de la Casilla', id: 'ubicacion_casilla' },
  { header: 'Tiempo: Sede del Consejo Distrital INE a la casilla', id: 'tiempo_ine' },
  { header: 'Distancia: Sede del Consejo Distrital INE a la casilla', id: 'distancia_ine' },
  { header: 'Tiempo: En caso de PEL, casilla a sede del OPL (Opcional)', id: 'tiempo_opl' },
  { header: 'Distancia: En caso de PEL, casilla a sede del OPL (Opcional)', id: 'distancia_opl' },
  { header: `${PERIMETRO} [Oficinas de órganos de partidos políticos]`, id: 'entorno_partidos' },
  { header: `${PERIMETRO} [Agrupaciones políticas]`, id: 'entorno_agrupaciones' },
  { header: `${PERIMETRO} [Casas de campaña de candidato /a]`, id: 'entorno_campanas' },
  { header: '2. ¿El inmueble cuenta con espacio suficiente para la instalación de las casillas para el proceso en curso?', id: 'espacio_suficiente' },
  { header: 'Número de casillas a instalar', id: 'num_casillas' },
  { header: 'Medidas (en m2)', id: 'medidas_m2' },
  { header: '3. Señale las principales vías de acceso al inmueble', id: 'vias_acceso', otroId: 'vias_acceso_otro' },
  { header: '4. El tipo de acceso al inmueble es:', id: 'tipo_acceso' },
  { header: '5. Tipo de comunicación disponible', id: 'comunicacion' },
  { header: 'Tiempo de recorrido del teléfono público a la casilla (Hrs. y Min.)', id: 'tiempo_tel_publico' },
  { header: 'Distancia del teléfono público a la casilla', id: 'distancia_tel_publico' },
  { header: '6. ¿Se cuenta con cobertura de telefonía celular?', id: 'cobertura_celular' },
  { header: '7. Tipo de compañía con cobertura', id: 'companias_celular', otroId: 'companias_otro' },
  { header: '8. ¿El inmueble cuenta con rampa (no considerar aceras)?', id: 'rampa' },
  { header: '9. ¿El inmueble cuenta con señalamientos para personas con discapacidad?', id: 'senalamientos' },
  { header: '10. ¿El inmueble cuenta con espacio dentro de la casilla para que las personas con discapacidad puedan acceder?', id: 'espacio_discapacidad' },
  { header: '11. ¿Se requiere subir escaleras para ingresar A LA CASILLA?', id: 'escaleras' },
  { header: '12. ¿Se requiere acondicionar el domicilio para facilitar la accesibilidad a personas con discapacidad?', id: 'acondicionar' },
  { header: '13. Seleccione los requerimientos faltantes para acondicionar el domicilio:', id: 'requerimientos_faltantes' },
  { header: '14. Servicios sanitarios [Prestan sanitario en domicilio]', id: 'sanitario_prestan' },
  { header: '14. Servicios sanitarios [Requiere sanitario móvil]', id: 'sanitario_movil' },
  { header: `${EQUIPO} [Mesas]`, id: 'mesas_si_no' },
  { header: `${EQUIPO} [Tablones]`, id: 'tablones_si_no' },
  { header: `${EQUIPO} [Sillas]`, id: 'sillas_si_no' },
  { header: `${EQUIPO} [Carpas]`, id: 'carpas_si_no' },
  { header: `${EQUIPO} [Lonas]`, id: 'lonas_si_no' },
  { header: `${EQUIPO} [Toldos]`, id: 'toldos_si_no' },
  { header: `${EQUIPO} [Lámparas o equivalentes]`, id: 'lamparas_si_no' },
  {
    header: 'Cantidades y medidas del equipo requerido',
    id: 'equipo_resumen',
    summaryOf: [
      { id: 'mesas_si_no', name: 'Mesas' },
      { id: 'tablones_si_no', name: 'Tablones' },
      { id: 'sillas_si_no', name: 'Sillas' },
      { id: 'carpas_si_no', name: 'Carpas' },
      { id: 'lonas_si_no', name: 'Lonas' },
      { id: 'toldos_si_no', name: 'Toldos' },
      { id: 'lamparas_si_no', name: 'Lámparas' },
    ],
  },
  { header: '15. ¿Se cuenta con domicilios alternos dentro de la sección donde pueda instalarse la casilla?', id: 'alternos_estado' },
  { header: 'Tipo de domicilio alterno 1', id: 'alt1_tipo' },
  { header: 'Dirección del domicilio alterno 1', id: 'alt1_direccion' },
  { header: 'Referencia y Ubicación de la Casilla (Domicilio alterno 1)', id: 'alt1_ref_ubic' },
  { header: 'Manzana Electoral (Domicilio alterno 1)', id: 'alt1_manzana' },
  { header: 'Principales vías de acceso al inmueble (Domicilio alterno 1)', id: 'alt1_vias', otroId: 'alt1_vias_otro' },
  { header: 'Domicilio alterno 2 (Opcional)', id: 'alt2_bloque' },
  { header: '16. Cargo de quién levantó el cuestionario', id: 'cargo' },
  { header: 'En caso de ser Consejero, especifique (P / S / F)', id: 'consejero_especifique' },
];

const pad = (n: number) => String(n).padStart(2, '0');
/** Marca temporal en hora local, p. ej. 2026/12/09 16:43:11 */
export const formatTimestamp = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const FIELD_BY_ID = new Map(anexo2Fields.map((f) => [f.id, f]));

/** "Mesas: 3, Sillas: 10, Carpas: 2 de 4x4 m" (mismo formato que se pedía escribir a mano) + notas. */
function summaryCell(col: Col, values: FormValues): string {
  const parts = (col.summaryOf ?? []).flatMap(({ id, name }) => {
    const f = FIELD_BY_ID.get(id);
    const answer = values[id];
    const q = f && typeof answer === 'string' ? optionQuantity(f, values, answer) : undefined;
    return q ? [`${name}: ${formatQuantity(q)}`] : [];
  });
  const notes = col.id ? values[col.id] : undefined;
  if (typeof notes === 'string' && notes.trim()) parts.push(notes.trim());
  return parts.join(', ');
}

function cell(col: Col, values: FormValues, createdAt: number): string {
  if (col.kind === 'timestamp') return formatTimestamp(createdAt);
  if (col.summaryOf) return summaryCell(col, values);
  const v = col.id ? values[col.id] : undefined;
  // Casillas con cantidad por opción: "Mesas (3 Piezas)".
  const qty = col.id ? values[qtyKey(col.id)] : undefined;
  const withQty = (o: string) => (isQuantityMap(qty) && qty[o] ? `${o} (${formatQuantity(qty[o])})` : o);
  const parts: string[] = Array.isArray(v) ? v.map(withQty) : v === undefined || v === null ? [] : isQuantity(v) ? [formatQuantity(v)] : [String(v)];
  if (col.otroId) {
    const otro = values[col.otroId];
    if (typeof otro === 'string' && otro.trim()) parts.push(`Otro: ${otro.trim()}`);
  }
  return parts.join(';');
}

/** Todo entre comillas y con "" escapadas: seguro para comas, saltos de línea y acentos. */
const q = (s: string) => `"${s.replace(/"/g, '""')}"`;

export function buildAnexo2Csv(submissions: Pick<Submission, 'values' | 'createdAt'>[]): string {
  const lines = [ANEXO2_COLUMNS.map((c) => q(c.header)).join(',')];
  for (const s of submissions) lines.push(ANEXO2_COLUMNS.map((c) => q(cell(c, s.values, s.createdAt))).join(','));
  return lines.join('\r\n') + '\r\n';
}

/** Nombre que `generar.py` reconoce (contiene "Anexo 2"). */
export function anexo2CsvFilename(now = new Date()): string {
  return `Anexo 2 - Respuestas PWA ${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}${pad(now.getMinutes())}.csv`;
}
