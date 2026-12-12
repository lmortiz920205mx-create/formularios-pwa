import type { FormField } from '../types.ts';
import { CEDULAS, type CedulaRecorrido } from './cedulasData.ts';

/**
 * Plantillas "Cédula de programación de recorridos" (una por recorrido de verificación).
 * Los datos programados (municipio, fecha, ruta, casillas, horarios, distancia) vienen de `cedulasData.ts`
 * y se muestran como ayuda; en campo solo se captura lo que falta al terminar y las firmas.
 * La cédula final se genera con el formato oficial en `#/cedula/<idRespuesta>` (imprimir / guardar PDF).
 */
/** Súbela cuando cambien los campos o los datos: la app actualiza las plantillas ya instaladas. */
export const CEDULAS_VERSION = 3;
export const CEDULA_PREFIX = 'cedula-rec-';
export const cedulaTemplateId = (no: number) => `${CEDULA_PREFIX}${no}`;

export const isCedulaTemplate = (templateId: string) => templateId.startsWith(CEDULA_PREFIX);
export const cedulaFor = (templateId: string): CedulaRecorrido | undefined =>
  isCedulaTemplate(templateId) ? CEDULAS.find((c) => cedulaTemplateId(c.no) === templateId) : undefined;

export const RESULTADOS: { id: string; label: string }[] = [
  { id: 'domicilios_localizados', label: 'Domicilios localizados' },
  { id: 'accesibilidad', label: 'Accesibilidad a la casilla' },
  { id: 'espacio_suficiente', label: 'Espacio suficiente' },
  { id: 'prestamo_mobiliario', label: 'Préstamo de mobiliario' },
  { id: 'prestamo_sanitarios', label: 'Préstamo de sanitarios' },
  { id: 'cambio_domicilio', label: 'Requiere cambio de domicilio' },
];

export const RESULTADO_PARADA = ['Verificada', 'No verificada', 'Reprogramar'];
export const OTROS_INTEGRANTES = 2;
/** Fotos de evidencia por cada domicilio (parada) visitado. */
export const FOTOS_POR_PARADA = 4;
export const fotoParadaId = (n: number, k: number) => `parada_${n}_foto${k}`;

const SI_NO = ['Sí', 'No'];
const section = (id: string, label: string, help?: string): FormField => ({ id, type: 'section', label, required: false, help });

export const cedulaName = (c: CedulaRecorrido) =>
  `Cédula de recorrido ${c.no} · ${c.municipio.replace(/^\d+ /, '')} · ${c.fecha.split('-').reverse().join('/')}`;

export const cedulaDescription = (c: CedulaRecorrido) =>
  `${c.fechaTexto}. Secciones ${c.secciones}. ${c.totalCasillas} casillas. Salida programada ${c.salida}, regreso ${c.regreso} (${c.km} km).`;

export const paradaLabel = (c: CedulaRecorrido, i: number) => {
  const p = c.paradas[i];
  return `(${i + 1}) ${p.llegada} · ${p.seccion} ${p.tipos} · ${p.ubicacion}`;
};

export function cedulaFields(c: CedulaRecorrido): FormField[] {
  const fields: FormField[] = [
    section(
      'sec_datos',
      '1. Datos generales del recorrido',
      `Municipio: ${c.municipio} · Fecha: ${c.fechaTexto} · Técnico: ${c.tecnico} · Ruta: secciones ${c.secciones}.`,
    ),
    { id: 'hora_salida', type: 'time', label: 'Hora de salida de la JDE', required: true, defaultValue: c.salida, help: `Programada: ${c.salida} hrs. Cámbiala si salieron a otra hora.` },
    { id: 'hora_conclusion', type: 'time', label: 'Hora de conclusión', required: true, defaultValue: c.regreso, help: `Regreso estimado: ${c.regreso} hrs. Cámbiala por la hora real al terminar.` },
    { id: 'camioneta', type: 'text', label: 'Camioneta (número económico o placas)', required: true, maxLength: 60 },
    {
      id: 'km_recorridos',
      type: 'number',
      label: 'Distancia recorrida (km)',
      required: false,
      defaultValue: c.km,
      min: 0,
      max: 2000,
      help: `Estimada: ${c.km} km ida y vuelta. Corrígela con el odómetro si fue distinta.`,
    },

    section('sec_integrantes', '2. Integrantes del recorrido'),
    { id: 'tecnico_nombre', type: 'text', label: 'Técnica(o) responsable: nombre completo', required: true, maxLength: 100, defaultValue: c.tecnico },
    { id: 'tecnico_asistencia', type: 'select', label: 'Asistencia de la técnica(o)', required: true, options: SI_NO },
    { id: 'vocal_nombre', type: 'text', label: `${c.vocaliaNombre}: nombre completo`, required: false, maxLength: 100 },
    { id: 'vocal_asistencia', type: 'select', label: `Asistencia (${c.vocalia})`, required: false, options: SI_NO },
    { id: 'consejero_nombre', type: 'text', label: `Consejería Electoral (${c.consejeria}): nombre completo`, required: false, maxLength: 100 },
    { id: 'consejero_asistencia', type: 'select', label: `Asistencia (${c.consejeria})`, required: false, options: SI_NO },
  ];
  for (let i = 1; i <= OTROS_INTEGRANTES; i++) {
    fields.push(
      { id: `otro${i}_nombre`, type: 'text', label: `Otro integrante ${i}: nombre`, required: false, maxLength: 100 },
      { id: `otro${i}_cargo`, type: 'text', label: `Otro integrante ${i}: cargo`, required: false, maxLength: 60 },
      { id: `otro${i}_asistencia`, type: 'select', label: `Otro integrante ${i}: asistencia`, required: false, options: SI_NO },
    );
  }

  fields.push(
    section(
      'sec_casillas',
      '3. Secciones y casillas programadas',
      `Orden de visita con hora programada de llegada. Total: ${c.totalCasillas} casillas (B ${c.desglose.B}, C ${c.desglose.C}, E ${c.desglose.E}, S ${c.desglose.S}).`,
    ),
  );
  c.paradas.forEach((p, i) => {
    const n = i + 1;
    fields.push(
      {
        id: `parada_${n}`,
        type: 'select',
        label: paradaLabel(c, i),
        required: true,
        options: RESULTADO_PARADA,
        help: `${p.domicilio}${p.tipoLugar !== 'Sin horario' ? ` · ${p.tipoLugar} ${p.horario}` : ''}${p.fueraHorario ? ` · Atención: termina ${p.fueraHorario} min después de la salida de la escuela` : ''}`,
      },
      { id: `parada_${n}_hora`, type: 'time', label: `Hora de llegada (${p.seccion} ${p.tipos})`, required: false, defaultValue: p.llegada, help: 'Programada; cámbiala por la hora real.' },
      { id: `parada_${n}_obs`, type: 'text', label: `Observaciones (${p.seccion} ${p.tipos})`, required: false, maxLength: 200 },
    );
    for (let k = 1; k <= FOTOS_POR_PARADA; k++)
      fields.push({ id: fotoParadaId(n, k), type: 'photo', label: `Foto ${k} · ${p.seccion} ${p.tipos}`, required: false, compact: true });
  });

  fields.push(
    section('sec_croquis', '4. Croquis o imagen de ruta', 'El croquis de la ruta programada se agrega solo a la cédula PDF.'),
    { id: 'foto_ruta', type: 'photo', label: 'Foto o captura adicional de la ruta (opcional)', required: false },
    section('sec_resultados', '5. Resultados'),
  );
  for (const r of RESULTADOS) {
    fields.push(
      { id: `res_${r.id}`, type: 'select', label: r.label, required: true, options: SI_NO },
      { id: `res_${r.id}_obs`, type: 'text', label: `Observaciones: ${r.label.toLowerCase()}`, required: false, maxLength: 200 },
    );
  }

  fields.push(
    section('sec_observaciones', '6. Observaciones generales'),
    { id: 'obs_generales', type: 'textarea', label: 'Observaciones generales', required: false, maxLength: 1500 },
    { id: 'foto_evidencia', type: 'photo', label: 'Foto de evidencia (opcional)', required: false },
    section('sec_firmas', 'Firmas', 'Firma con el dedo en la pantalla. Los nombres se toman de la sección 2.'),
    { id: 'firma_tecnico', type: 'signature', label: 'Firma de la técnica(o) responsable', required: true },
    { id: 'firma_vocal', type: 'signature', label: `Firma (${c.vocalia})`, required: false },
    { id: 'firma_consejero', type: 'signature', label: `Firma (Consejería ${c.consejeria})`, required: false },
  );
  return fields;
}

export const cedulaTemplates = () =>
  CEDULAS.map((c) => ({ id: cedulaTemplateId(c.no), name: cedulaName(c), description: cedulaDescription(c), fields: cedulaFields(c) }));
