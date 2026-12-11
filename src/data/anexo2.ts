import type { FormField } from '../types.ts';

/**
 * Plantilla "Anexo 2 - Recopilación y Verificación de Domicilios para Casillas",
 * copiada del Google Form original (60 preguntas, 16 secciones).
 *
 * Los `id` de cada campo coinciden con los nombres internos de generar.py
 * (tipo_proceso, seccion_electoral, mesas_si_no, ...), así una respuesta de la PWA
 * se puede convertir a una fila del CSV sin renombrar nada.
 */
/** Súbela cuando cambie `anexo2Fields`: la app actualiza la plantilla ya instalada en cada dispositivo. */
export const ANEXO2_VERSION = 4;
export const ANEXO2_ID = 'anexo2-recopilacion-domicilios';
export const ANEXO2_NAME = 'Anexo 2 - Recopilación y Verificación de Domicilios para Casillas';
export const ANEXO2_DESCRIPTION =
  'Formato para recopilación y verificación de datos de domicilios para la ubicación de casillas (captura en campo).';

type Opt = Partial<Omit<FormField, 'id' | 'type' | 'label'>>;

const section = (id: string, label: string): FormField => ({ id, type: 'section', label, required: false });
const text = (id: string, label: string, required: boolean, o: Opt = {}): FormField => ({ id, type: 'text', label, required, ...o });
const para = (id: string, label: string, required: boolean, o: Opt = {}): FormField => ({ id, type: 'textarea', label, required, ...o });
const pick = (id: string, label: string, options: string[], required: boolean, o: Opt = {}): FormField => ({ id, type: 'select', label, required, options, ...o });
const multi = (id: string, label: string, options: string[], required: boolean, o: Opt = {}): FormField => ({ id, type: 'checkbox', label, required, options, ...o });
const yn = (id: string, label: string, required = true, o: Opt = {}): FormField => pick(id, label, ['Sí', 'No'], required, o);

const ENTIDADES = [
  'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Coahuila', 'Colima', 'Chiapas', 'Chihuahua',
  'Ciudad de México', 'Durango', 'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'Estado de México', 'Michoacán',
  'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa',
  'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas',
];

const VIAS = ['Pavimento', 'Brecha', 'Acuática', 'Aérea', 'Terracería', 'Sendero'];
const TIPOS_DOMICILIO_ALTERNO = ['Escuela', 'Oficina Pública', 'Domicilio Particular', 'Lugar Público'];
const OTRO_HELP = 'Solo si marcaste "Otro". Escribe cuál.';

/** Medidas preestablecidas para carpas, lonas y toldos (se pueden editar desde "Editar"). */
export const MEDIDAS_CUBIERTA = ['3x3 m', '3x6 m', '4x4 m', '4x8 m', '5x5 m', '6x6 m', '6x12 m'];

/**
 * Sí/No de mobiliario: al elegir "Sí" se pide la cantidad (lista del 1 al `max`)
 * y, si hay `medidas`, una medida preestablecida.
 */
const equipo = (id: string, label: string, max: number, medidas?: string[]): FormField =>
  yn(id, label, true, { optionQuantity: true, quantityOptions: ['Sí'], min: 1, max, ...(medidas ? { units: medidas } : {}) });

export const anexo2Fields: FormField[] = [
  section('s_encabezado', 'Datos generales'),
  pick('tipo_proceso', 'Tipo de proceso', ['PROCESO ELECTORAL CONCURRENTE', 'PROCESO ELECTORAL FEDERAL', 'PROCESO ELECTORAL LOCAL', 'CONSULTA POPULAR', 'REVOCACIÓN DE MANDATO'], true),
  pick('organo', 'Órgano / Instancia', ['JUNTA DISTRITAL EJECUTIVA', 'CONSEJO DISTRITAL', 'SUPERVISIÓN JUNTA LOCAL EJECUTIVA', 'SUPERVISIÓN CONSEJO LOCAL'], true),
  pick('actividad', 'Actividad', ['Recorridos', 'Visitas de examinación', 'Recorridos JL', 'Visitas de supervisión CL'], true),
  { id: 'fecha', type: 'date', label: 'Fecha de visita', required: true },
  pick('entidad', 'Entidad federativa', ENTIDADES, true, { display: 'dropdown' }),
  text('junta_numero', 'Junta Local / Distrital Ejecutiva (Número)', true, { maxLength: 10 }),
  text('distrito_local', 'Distrito Local', true, { maxLength: 10 }),
  text('seccion_electoral', 'Sección Electoral', true, { maxLength: 10 }),
  text('manzana_electoral', 'Manzana Electoral', true, { maxLength: 10 }),
  text('ut', 'UT (Llenar solo en caso de Consulta Popular)', false, { maxLength: 20 }),
  yn('isla', '¿Se encuentra en una Isla?'),
  text('coordenadas', 'Coordenadas de geolocalización', true, { help: 'Se captura sola con el GPS al abrir el formulario. Si no, toca "Usar mi ubicación" o pégala (Ej: 26.907457, -101.414449).', maxLength: 60, gps: true }),

  section('s_casilla', 'Datos de la Casilla y Domicilio Propuesto'),
  multi('tipo_casilla', 'Tipo de Casilla previsto a instalar', ['Básica', 'Contigua', 'Extraordinaria', 'Especial'], true, { help: 'Puedes marcar más de una (por ejemplo Básica y Contigua).' }),
  pick('tipo_domicilio', 'Tipo de Domicilio', ['Escuela', 'Lugar Público', 'Oficina Pública', 'Domicilio Particular'], true),
  yn('uso_anterior', '1. ¿Se utilizó este inmueble en el Proceso Electoral o de participación ciudadana inmediato anterior?'),

  section('s_proceso_anterior', 'Proceso Electoral Anterior'),
  pick('proceso_anterior', 'Indique el tipo de proceso electoral anterior', ['Proceso ordinario/extraordinario', 'Consulta Popular', 'Revocación de mandato'], false),

  section('s_domicilio', 'Domicilio, Tiempos y Entorno (50 metros)'),
  para('domicilio', 'Domicilio completo', true, { help: 'Calle, número, colonia, código postal y municipio/alcaldía.' }),
  para('referencia', 'Referencia', true, { help: 'Entre qué calles o puntos de referencia conocidos se ubica.' }),
  para('ubicacion_casilla', 'Ubicación de la Casilla', true, { help: 'Ej. Patio cívico, aula 1, acceso principal, etc.' }),
  text('tiempo_ine', 'Tiempo: Sede del Consejo Distrital INE a la casilla', false, { help: 'Ej. 45 minutos' }),
  text('distancia_ine', 'Distancia: Sede del Consejo Distrital INE a la casilla', false, { help: 'Ej. 15 km' }),
  text('tiempo_opl', 'Tiempo: En caso de PEL, casilla a sede del OPL (Opcional)', false),
  text('distancia_opl', 'Distancia: En caso de PEL, casilla a sede del OPL (Opcional)', false),
  // En el Google Form esto es una cuadrícula (3 filas x Sí/No); aquí cada fila es una pregunta.
  yn('entorno_partidos', 'En un perímetro de cincuenta metros hay: Oficinas de órganos de partidos políticos'),
  yn('entorno_agrupaciones', 'En un perímetro de cincuenta metros hay: Agrupaciones políticas'),
  yn('entorno_campanas', 'En un perímetro de cincuenta metros hay: Casas de campaña de candidato /a'),
  yn('espacio_suficiente', '2. ¿El inmueble cuenta con espacio suficiente para la instalación de las casillas para el proceso en curso?'),
  { id: 'num_casillas', type: 'number', label: 'Número de casillas a instalar', required: false, min: 0, max: 99 },
  text('medidas_m2', 'Medidas (en m2)', false, { help: 'Ej. 7 m x 10 m' }),

  section('s_accesos', 'Accesos y Comunicación'),
  multi('vias_acceso', '3. Señale las principales vías de acceso al inmueble', VIAS, true),
  text('vias_acceso_otro', '3. Otra vía de acceso (opcional)', false, { help: OTRO_HELP }),
  pick('tipo_acceso', '4. El tipo de acceso al inmueble es:', ['Plano', 'Declive', 'Pedregal', 'Escalón'], true),
  multi('comunicacion', '5. Tipo de comunicación disponible', ['Telefonía pública: Urbana', 'Telefonía pública: Rural', 'Telefonía satelital', 'Teléfono de Tarjeta', 'Teléfono de Monedas', 'Teléfono vía operadora'], false),
  text('tiempo_tel_publico', 'Tiempo de recorrido del teléfono público a la casilla (Hrs. y Min.)', false),
  text('distancia_tel_publico', 'Distancia del teléfono público a la casilla', false),
  yn('cobertura_celular', '6. ¿Se cuenta con cobertura de telefonía celular?'),

  section('s_celular', 'Cobertura de Telefonía Celular'),
  multi('companias_celular', '7. Tipo de compañía con cobertura', ['Telcel', 'Unefon / AT&T', 'Movistar'], false, { help: 'Si la respuesta a la pregunta 6 fue "No", sáltala.' }),
  text('companias_otro', '7. Otra compañía (opcional)', false, { help: 'Escribe el nombre de la compañía si no está en la lista.' }),

  section('s_accesibilidad', 'Accesibilidad para Personas con Discapacidad'),
  yn('rampa', '8. ¿El inmueble cuenta con rampa (no considerar aceras)?'),
  yn('senalamientos', '9. ¿El inmueble cuenta con señalamientos para personas con discapacidad?'),
  yn('espacio_discapacidad', '10. ¿El inmueble cuenta con espacio dentro de la casilla para que las personas con discapacidad puedan acceder?'),
  yn('escaleras', '11. ¿Se requiere subir escaleras para ingresar A LA CASILLA?'),
  yn('acondicionar', '12. ¿Se requiere acondicionar el domicilio para facilitar la accesibilidad a personas con discapacidad?'),

  section('s_requerimientos', 'Requerimientos Faltantes de Accesibilidad'),
  multi('requerimientos_faltantes', '13. Seleccione los requerimientos faltantes para acondicionar el domicilio:', ['Rampa fija', 'Rampa móvil', 'Señalización', 'Pasamanos', 'Acordonamiento'], false, { help: 'Si en la pregunta 12 respondiste "No", pasa a la pregunta 14.' }),

  section('s_equipamiento', 'Equipamiento Requerido para la Casilla'),
  // Cuadrículas del formulario original (Sí/No por fila).
  yn('sanitario_prestan', '14. Servicios sanitarios: Prestan sanitario en domicilio'),
  yn('sanitario_movil', '14. Servicios sanitarios: Requiere sanitario móvil'),
  equipo('mesas_si_no', 'Mobiliario y equipo requerido: Mesas', 20),
  equipo('tablones_si_no', 'Mobiliario y equipo requerido: Tablones', 20),
  equipo('sillas_si_no', 'Mobiliario y equipo requerido: Sillas', 50),
  equipo('carpas_si_no', 'Mobiliario y equipo requerido: Carpas', 10, MEDIDAS_CUBIERTA),
  equipo('lonas_si_no', 'Mobiliario y equipo requerido: Lonas', 10, MEDIDAS_CUBIERTA),
  equipo('toldos_si_no', 'Mobiliario y equipo requerido: Toldos', 10, MEDIDAS_CUBIERTA),
  equipo('lamparas_si_no', 'Mobiliario y equipo requerido: Lámparas o equivalentes', 20),
  para('equipo_resumen', 'Notas sobre el equipo requerido (opcional)', false, {
    help: 'Las cantidades y medidas se eligen arriba al marcar "Sí". Usa este espacio solo para aclaraciones (p. ej. una carpa de otra medida).',
  }),
  pick('alternos_estado', '15. ¿Se cuenta con domicilios alternos dentro de la sección donde pueda instalarse la casilla?', ['Sí (registrar domicilios alternos)', 'No se cuenta'], true),

  section('s_alternos', 'Domicilios Alternos'),
  pick('alt1_tipo', 'Tipo de domicilio alterno 1', TIPOS_DOMICILIO_ALTERNO, false),
  para('alt1_direccion', 'Dirección del domicilio alterno 1', false),
  para('alt1_ref_ubic', 'Referencia y Ubicación de la Casilla (Domicilio alterno 1)', false),
  text('alt1_manzana', 'Manzana Electoral (Domicilio alterno 1)', false, { maxLength: 10 }),
  multi('alt1_vias', 'Principales vías de acceso al inmueble (Domicilio alterno 1)', VIAS, false),
  text('alt1_vias_otro', 'Otra vía de acceso (Domicilio alterno 1, opcional)', false, { help: OTRO_HELP }),
  para('alt2_bloque', 'Domicilio alterno 2 (Opcional)', false, {
    help: 'Si existe un segundo domicilio alterno, anote aquí: Tipo, Dirección, Referencia, Ubicación, Manzana y Vías de acceso.',
  }),

  section('s_responsable', 'Responsable del Levantamiento'),
  pick('cargo', '16. Cargo de quién levantó el cuestionario', ['VE', 'VS', 'VOE', 'VECEyEC', 'VRFE', 'CAE', 'SE', 'Técnico/ Admvo', 'Consejero'], true),
  text('consejero_especifique', 'En caso de ser Consejero, especifique (P / S / F)', false, { maxLength: 40 }),
];
