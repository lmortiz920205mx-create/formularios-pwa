import type { FormField, FormValues } from '../types.ts';
import { CEDULAS, type CedulaParada, type CedulaRecorrido } from './cedulasData.ts';

/**
 * Plantillas "Cédula de programación de recorridos" (una por recorrido de verificación).
 * Los datos programados (municipio, fecha, ruta, casillas, horarios, distancia) vienen de `cedulasData.ts`
 * y se muestran como ayuda; en campo solo se captura lo que falta al terminar y las firmas.
 * La cédula final se genera con el formato oficial en `#/cedula/<idRespuesta>` (imprimir / guardar PDF).
 */
/** Súbela cuando cambien los campos o los datos: la app actualiza las plantillas ya instaladas. */
export const CEDULAS_VERSION = 10;
export const CEDULA_PREFIX = 'cedula-rec-';
export const cedulaTemplateId = (no: number) => `${CEDULA_PREFIX}${no}`;

export const isCedulaTemplate = (templateId: string) => templateId.startsWith(CEDULA_PREFIX);
/** Recorrido programado de la plantilla (no aplica a la cédula en blanco). */
export const cedulaFor = (templateId: string): CedulaRecorrido | undefined =>
  isCedulaTemplate(templateId) ? CEDULAS.find((c) => cedulaTemplateId(c.no) === templateId) : undefined;

/** Cédula en blanco: para cualquier técnico o recorrido no programado; todo se captura a mano. */
export const CEDULA_BLANCO_ID = `${CEDULA_PREFIX}blanco`;
/** Paradas posibles en la cédula en blanco (cada una aparece al llenar la sección de la anterior). */
export const PARADAS_BLANCO = 15;
/** Imagen del croquis que se carga en la cédula en blanco (las programadas traen el suyo). */
export const CROQUIS_ID = 'croquis_ruta';
export const VOCALIAS = [
  'Vocal de Organización Electoral (VOE)',
  'Vocal de Capacitación Electoral y Educación Cívica (VCYEC)',
  'Vocal Secretario (VS)',
  'Vocal del Registro Federal de Electores (VRFE)',
  'Vocal Ejecutivo (VE)',
];
export const CONSEJERIAS = ['CE 1', 'CE 2', 'CE 3', 'CE 4', 'CE 5', 'CE 6'];

/** Cédula lista para mostrar: la programada, o la armada con lo capturado en la cédula en blanco. */
export type CedulaVista = CedulaRecorrido & { enBlanco?: boolean };

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export function fechaLarga(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

/** Cuenta casillas por tipo a partir de textos como "B, C1, C2" o "E1C1". */
export function desgloseCasillas(tipos: string[]): CedulaRecorrido['desglose'] {
  const d = { B: 0, C: 0, E: 0, S: 0, MECVA: 0 };
  for (const t of tipos)
    for (const m of t.toUpperCase().matchAll(/MECVA|[BCES]/g)) d[m[0] as keyof typeof d]++;
  return d;
}

export function cedulaDeRespuesta(templateId: string, values: FormValues): CedulaVista | undefined {
  if (templateId !== CEDULA_BLANCO_ID) {
    const c = cedulaFor(templateId);
    if (!c) return undefined;
    // El domicilio programado se puede corregir en campo (p. ej. para agregar las manzanas seccionales).
    const paradas = c.paradas.map((p, i) => {
      const d = values[`parada_${i + 1}_domicilio`];
      return typeof d === 'string' && d.trim() ? { ...p, domicilio: d.trim().toUpperCase() } : p;
    });
    return { ...c, paradas };
  }
  const s = (id: string) => (values[id] === undefined || values[id] === null ? '' : String(values[id]).trim());
  const paradas: CedulaParada[] = [];
  for (let n = 1; n <= PARADAS_BLANCO && s(`parada_${n}_seccion`); n++)
    paradas.push({
      seccion: s(`parada_${n}_seccion`),
      tipos: s(`parada_${n}_tipos`).toUpperCase(),
      ubicacion: s(`parada_${n}_ubicacion`).toUpperCase(),
      domicilio: s(`parada_${n}_domicilio`).toUpperCase(),
      llegada: s(`parada_${n}_hora`),
      tipoLugar: 'Sin horario',
      horario: '',
      fueraHorario: 0,
    });
  const desglose = desgloseCasillas(paradas.map((p) => p.tipos));
  const vocal = s('vocalia');
  const fecha = s('fecha');
  return {
    enBlanco: true,
    no: Number(s('no_recorrido')) || 0,
    municipio: s('municipio'),
    fecha,
    fechaTexto: fechaLarga(fecha),
    tecnico: s('tecnico_nombre'),
    vocalia: /\(([^)]+)\)/.exec(vocal)?.[1] ?? 'Vocal',
    vocaliaNombre: vocal || 'Vocalía',
    consejeria: s('consejeria') || 'CE',
    secciones: [...new Set(paradas.map((p) => p.seccion))].join(', '),
    totalCasillas: Object.values(desglose).reduce((a, b) => a + b, 0),
    desglose,
    salida: '',
    regreso: '',
    km: Number(s('km_recorridos')) || 0,
    manejoMin: 0,
    paradas,
  };
}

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

/** Id de la firma de cada acompañante adicional. */
export const firmaOtroId = (i: number) => `firma_otro${i}`;
/** Firma obligatoria de quien asistió: aparece al marcar su asistencia como "Sí". */
const siAsistio = (asistencia: string) => ({ showIf: asistencia, showIfValue: 'Sí' });
/** Una firma por cada acompañante adicional que asistió. */
const firmasOtros = (): FormField[] =>
  Array.from({ length: OTROS_INTEGRANTES }, (_, k) => ({
    id: firmaOtroId(k + 1),
    type: 'signature' as const,
    label: `Firma del otro integrante ${k + 1}`,
    required: true,
    ...siAsistio(`otro${k + 1}_asistencia`),
  }));
const section = (id: string, label: string, help?: string): FormField => ({ id, type: 'section', label, required: false, help });

export const cedulaName = (c: CedulaRecorrido) =>
  `Cédula de recorrido ${c.no} · ${c.municipio.replace(/^\d+ /, '')} · ${c.fecha.split('-').reverse().join('/')}`;

export const cedulaDescription = (c: CedulaRecorrido) =>
  `${c.fechaTexto}. Secciones ${c.secciones}. ${c.totalCasillas} casillas. Salida programada ${c.salida}${c.salidaDe ? ` desde ${c.salidaDe}` : ''}, ${c.regresoA ? `término en ${c.regresoA}` : 'regreso'} ${c.regreso} (${c.km} km).`;

export const paradaLabel = (c: CedulaRecorrido, i: number) => {
  const p = c.paradas[i];
  return `(${i + 1}) ${p.seccion} ${p.tipos} · ${p.ubicacion}`;
};

export const salidaLabel = (c: { salidaDe?: string }) => `Hora de salida de ${c.salidaDe ?? 'la JDE'}`;
/** Qué tramos incluye la distancia estimada. */
export const kmAlcance = (c: { salidaDe?: string; regresoA?: string }) =>
  c.regresoA
    ? `salida de ${c.salidaDe ?? 'la JDE'} y término en ${c.regresoA}`
    : c.salidaDe
      ? `salida de ${c.salidaDe} y regreso a la JDE`
      : 'ida y vuelta desde la JDE';

/** Ruta de sección a sección (sin los tramos de salida y regreso a la JDE), igual que el croquis. */
export const rutaTexto = (c: { paradas: { seccion: string; tipos: string }[] }) =>
  c.paradas.map((p, i) => `(${i + 1}) ${p.seccion} ${p.tipos}`).join(' → ');

export function cedulaFields(c: CedulaRecorrido): FormField[] {
  const fields: FormField[] = [
    section(
      'sec_datos',
      '1. Datos generales del recorrido',
      `Municipio: ${c.municipio} · Fecha: ${c.fechaTexto} · Técnico: ${c.tecnico} · Ruta: secciones ${c.secciones}.`,
    ),
    { id: 'hora_salida', type: 'time', label: salidaLabel(c), required: true, defaultValue: c.salida, help: `Programada: ${c.salida} hrs. Cámbiala si salieron a otra hora.` },
    { id: 'hora_conclusion', type: 'time', label: 'Hora de conclusión', required: true, defaultValue: c.regreso, help: `${c.regresoA ? `Llegada estimada a ${c.regresoA}` : 'Regreso estimado'}: ${c.regreso} hrs. Cámbiala por la hora real al terminar.` },
    { id: 'camioneta', type: 'text', label: 'Camioneta (número económico o placas)', required: true, maxLength: 60 },
    {
      id: 'km_recorridos',
      type: 'number',
      label: 'Distancia recorrida (km)',
      required: false,
      defaultValue: c.km,
      min: 0,
      max: 2000,
      help: `Estimada: ${c.km} km (${kmAlcance(c)}). Corrígela con el odómetro si fue distinta.`,
    },

    section('sec_integrantes', '2. Integrantes del recorrido'),
    { id: 'tecnico_nombre', type: 'text', label: 'Técnico en Organización Electoral (TOE): nombre completo', required: true, maxLength: 100, defaultValue: c.tecnico },
    { id: 'tecnico_asistencia', type: 'select', label: 'Asistencia del TOE', required: true, options: SI_NO },
    { id: 'vocal_nombre', type: 'text', label: `${c.vocaliaNombre}: nombre completo`, required: false, maxLength: 100 },
    { id: 'vocal_asistencia', type: 'select', label: `Asistencia (${c.vocalia})`, required: true, options: SI_NO },
    { id: 'consejero_nombre', type: 'text', label: `Consejería Electoral (${c.consejeria}): nombre completo`, required: false, maxLength: 100 },
    { id: 'consejero_asistencia', type: 'select', label: `Asistencia (${c.consejeria})`, required: true, options: SI_NO },
  ];
  for (let i = 1; i <= OTROS_INTEGRANTES; i++) {
    fields.push(
      { id: `otro${i}_nombre`, type: 'text', label: `Otro integrante ${i}: nombre`, required: false, maxLength: 100 },
      { id: `otro${i}_cargo`, type: 'text', label: `Otro integrante ${i}: cargo`, required: false, maxLength: 60 },
      { id: `otro${i}_asistencia`, type: 'select', label: `Otro integrante ${i}: asistencia`, required: true, options: SI_NO, showIf: `otro${i}_nombre` },
    );
  }

  fields.push(
    section(
      'sec_casillas',
      '3. Secciones y casillas programadas',
      `Orden de visita. Total: ${c.totalCasillas} casillas (B ${c.desglose.B}, C ${c.desglose.C}, E ${c.desglose.E}, S ${c.desglose.S}).`,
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
        help: p.tipoLugar !== 'Sin horario' ? `${p.tipoLugar} ${p.horario}` : undefined,
      },
      {
        id: `parada_${n}_domicilio`,
        type: 'textarea',
        label: `Domicilio (${p.seccion} ${p.tipos})`,
        required: false,
        maxLength: 400,
        defaultValue: p.domicilio,
        help: 'Prellenado con el domicilio programado. Corrígelo o agrega las manzanas seccionales cuando las tengas verificadas.',
      },
      { id: `parada_${n}_hora`, type: 'time', label: `Hora de llegada (${p.seccion} ${p.tipos})`, required: false, help: 'Hora real de llegada.' },
      { id: `parada_${n}_obs`, type: 'text', label: `Observaciones (${p.seccion} ${p.tipos})`, required: false, maxLength: 200 },
    );
    for (let k = 1; k <= FOTOS_POR_PARADA; k++)
      fields.push({ id: fotoParadaId(n, k), type: 'photo', label: `Foto ${k} · ${p.seccion} ${p.tipos}`, required: false, compact: true });
  });

  fields.push(
    section('sec_croquis', '4. Croquis o imagen de ruta'),
    {
      id: 'foto_ruta',
      type: 'photo',
      label: 'Croquis del recorrido',
      required: false,
      maxSide: 2400,
      placeholderImage: `cedulas/croquis-${c.no}.jpg`,
      help: 'Se muestra el croquis programado. Solo si cambió la ruta, carga otra imagen: reemplaza al programado (no se agregan dos).',
    },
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
    section('sec_firmas', 'Firmas', 'Firma obligatoria de cada persona que asistió (la del vocal, la consejería y los acompañantes aparece al marcar su asistencia como “Sí”). Toca “Firmar” para firmar a pantalla completa. Los nombres se toman de la sección 2.'),
    { id: 'firma_tecnico', type: 'signature', label: 'Firma del Técnico en Organización Electoral (TOE)', required: true },
    { id: 'firma_vocal', type: 'signature', label: `Firma (${c.vocalia})`, required: true, ...siAsistio('vocal_asistencia') },
    { id: 'firma_consejero', type: 'signature', label: `Firma (Consejería ${c.consejeria})`, required: true, ...siAsistio('consejero_asistencia') },
    ...firmasOtros(),
  );
  return fields;
}

export const cedulaTemplates = () =>
  CEDULAS.map((c) => ({ id: cedulaTemplateId(c.no), name: cedulaName(c), description: cedulaDescription(c), fields: cedulaFields(c) }));

/** Plantilla de la cédula en blanco: mismos campos que las programadas, pero los datos del recorrido se capturan. */
export function cedulaBlancoFields(): FormField[] {
  const fields: FormField[] = [
    section('sec_datos', '1. Datos generales del recorrido', 'Cédula en blanco: captura los datos del recorrido. Al guardar se genera la cédula PDF con el mismo formato.'),
    { id: 'no_recorrido', type: 'number', label: 'No. de recorrido', required: true, min: 1, max: 999 },
    { id: 'municipio', type: 'text', label: 'Municipio(s)', required: true, maxLength: 120, help: 'Ej. 108 Minatitlán' },
    { id: 'fecha', type: 'date', label: 'Fecha del recorrido', required: true },
    { id: 'hora_salida', type: 'time', label: 'Hora de salida de la JDE', required: true },
    { id: 'hora_conclusion', type: 'time', label: 'Hora de conclusión', required: true },
    { id: 'camioneta', type: 'text', label: 'Camioneta (número económico o placas)', required: true, maxLength: 60 },
    { id: 'km_recorridos', type: 'number', label: 'Distancia recorrida (km)', required: false, min: 0, max: 2000 },

    section('sec_integrantes', '2. Integrantes del recorrido'),
    { id: 'tecnico_nombre', type: 'text', label: 'Técnico en Organización Electoral (TOE): nombre completo', required: true, maxLength: 100 },
    { id: 'tecnico_asistencia', type: 'select', label: 'Asistencia del TOE', required: true, options: SI_NO },
    { id: 'vocalia', type: 'select', label: 'Vocalía que acompaña', required: false, options: VOCALIAS },
    { id: 'vocal_nombre', type: 'text', label: 'Vocal: nombre completo', required: false, maxLength: 100 },
    { id: 'vocal_asistencia', type: 'select', label: 'Asistencia del vocal', required: true, options: SI_NO },
    { id: 'consejeria', type: 'select', label: 'Consejería Electoral', required: false, options: CONSEJERIAS },
    { id: 'consejero_nombre', type: 'text', label: 'Consejera(o) Electoral: nombre completo', required: false, maxLength: 100 },
    { id: 'consejero_asistencia', type: 'select', label: 'Asistencia de la consejería', required: true, options: SI_NO },
  ];
  for (let i = 1; i <= OTROS_INTEGRANTES; i++) {
    fields.push(
      { id: `otro${i}_nombre`, type: 'text', label: `Otro integrante ${i}: nombre`, required: false, maxLength: 100 },
      { id: `otro${i}_cargo`, type: 'text', label: `Otro integrante ${i}: cargo`, required: false, maxLength: 60 },
      { id: `otro${i}_asistencia`, type: 'select', label: `Otro integrante ${i}: asistencia`, required: true, options: SI_NO, showIf: `otro${i}_nombre` },
    );
  }

  fields.push(
    section('sec_casillas', '3. Secciones y casillas visitadas', 'Captura cada domicilio en el orden de visita. Al escribir la sección aparece el resto de la parada y el lugar para la siguiente.'),
  );
  for (let n = 1; n <= PARADAS_BLANCO; n++) {
    const own = `parada_${n}_seccion`;
    fields.push(
      { id: own, type: 'text', label: `Parada ${n}: sección`, required: n === 1, maxLength: 10, showIf: n > 1 ? `parada_${n - 1}_seccion` : undefined, help: n > 1 ? 'Déjala vacía si ya no hubo más paradas.' : undefined },
      { id: `parada_${n}_tipos`, type: 'text', label: `Parada ${n}: tipo(s) de casilla`, required: true, maxLength: 40, help: 'Ej. B, C1 o E1C1', showIf: own },
      { id: `parada_${n}_ubicacion`, type: 'text', label: `Parada ${n}: ubicación propuesta`, required: false, maxLength: 150, showIf: own },
      { id: `parada_${n}_domicilio`, type: 'textarea', label: `Parada ${n}: domicilio (incluir manzanas)`, required: false, maxLength: 400, showIf: own },
      { id: `parada_${n}`, type: 'select', label: `Parada ${n}: resultado`, required: true, options: RESULTADO_PARADA, showIf: own },
      { id: `parada_${n}_hora`, type: 'time', label: `Parada ${n}: hora de llegada`, required: false, showIf: own },
      { id: `parada_${n}_obs`, type: 'text', label: `Parada ${n}: observaciones`, required: false, maxLength: 200, showIf: own },
    );
    for (let k = 1; k <= FOTOS_POR_PARADA; k++)
      fields.push({ id: fotoParadaId(n, k), type: 'photo', label: `Foto ${k} · parada ${n}`, required: false, compact: true, showIf: own });
  }

  fields.push(
    section('sec_croquis', '4. Croquis o imagen de ruta', 'Carga el croquis o una captura del mapa con la ruta: se ajusta solo al espacio de la cédula sin deformarse.'),
    { id: CROQUIS_ID, type: 'photo', label: 'Croquis del recorrido', required: false, maxSide: 2400 },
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
    section('sec_firmas', 'Firmas', 'Firma obligatoria de cada persona que asistió (la del vocal, la consejería y los acompañantes aparece al marcar su asistencia como “Sí”). Toca “Firmar” para firmar a pantalla completa. Los nombres se toman de la sección 2.'),
    { id: 'firma_tecnico', type: 'signature', label: 'Firma del Técnico en Organización Electoral (TOE)', required: true },
    { id: 'firma_vocal', type: 'signature', label: 'Firma del vocal', required: true, ...siAsistio('vocal_asistencia') },
    { id: 'firma_consejero', type: 'signature', label: 'Firma de la consejería electoral', required: true, ...siAsistio('consejero_asistencia') },
    ...firmasOtros(),
  );
  return fields;
}

export const cedulaBlancoTemplate = () => ({
  id: CEDULA_BLANCO_ID,
  name: 'Cédula de recorrido (en blanco)',
  description: 'Para cualquier técnico o recorrido no programado: se capturan municipio, fecha, secciones y casillas. Genera la misma cédula PDF.',
  fields: cedulaBlancoFields(),
});
