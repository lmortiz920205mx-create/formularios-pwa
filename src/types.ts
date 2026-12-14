export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  /** Cantidad con botones −/+ y selector de unidad de medida configurable. */
  | 'quantity'
  | 'select'
  | 'checkbox'
  | 'date'
  /** Hora del día (HH:MM). */
  | 'time'
  | 'signature'
  | 'photo'
  /** Solo un título para separar bloques; no recibe respuesta. */
  | 'section';

export type TextFormat = 'none' | 'email' | 'phone';

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  required: boolean;
  help?: string;
  /** select (opción única) y checkbox (múltiple) */
  options?: string[];
  /** checkbox / select: al elegir una opción se pide su cantidad (min/max/step) y medida (units) */
  optionQuantity?: boolean;
  /** optionQuantity: solo estas opciones piden cantidad (p. ej. ["Sí"]). Sin definir = todas. */
  quantityOptions?: string[];
  /** select: 'dropdown' = lista desplegable en vez de botones de opción */
  display?: 'dropdown';
  /** text */
  format?: TextFormat;
  /** text: muestra botón de GPS y lo captura solo al abrir el formulario */
  gps?: boolean;
  /** text / textarea */
  maxLength?: number;
  /** number / quantity / checkbox con optionQuantity */
  min?: number;
  max?: number;
  /** quantity / optionQuantity: incremento entre valores (por defecto 1) */
  step?: number;
  /** quantity / optionQuantity: medidas disponibles (kg, litros, piezas…). Vacío = cantidad sin unidad. */
  units?: string[];
  /** photo: vista reducida, dos fotos por renglón (para series de fotos). */
  compact?: boolean;
  /** Valor con el que inicia el campo en un formulario nuevo (texto, número u hora). Se puede cambiar al llenar. */
  defaultValue?: string | number;
  /** Solo se muestra (y se valida) cuando el campo con este id tiene valor. */
  showIf?: string;
  /** Con `showIf`: solo se muestra si ese campo vale exactamente esto (p. ej. asistencia "Sí"). */
  showIfValue?: string;
  /** Fotos: lado mayor máximo en px al guardar (predeterminado 1280). Más alto para croquis o mapas. */
  maxSide?: number;
  /** Fotos: imagen que se muestra mientras no se carga otra (ruta dentro de la app, p. ej. el croquis programado). */
  placeholderImage?: string;
}

export interface FormTemplate {
  id: string;
  name: string;
  description?: string;
  fields: FormField[];
  version: number;
  createdAt: number;
  updatedAt: number;
}

/** Referencia a un Blob guardado en la tabla `media` (foto o firma). */
export interface MediaRef {
  mediaId: string;
}

/** Respuesta de un campo `quantity`. `amount` es texto mientras se captura y número al guardar. */
export interface QuantityValue {
  amount: number | string;
  unit?: string;
}

/** Cantidad por opción de un checkbox/select con `optionQuantity`; se guarda en `values[qtyKey(field.id)]`. */
export type QuantityMap = Record<string, QuantityValue>;

export type FieldValue = string | number | string[] | MediaRef | QuantityValue | QuantityMap | null | undefined;
export type FormValues = Record<string, FieldValue>;

/** Borrador en progreso: uno por plantilla (la clave es el id de la plantilla). */
export interface Draft {
  templateId: string;
  values: FormValues;
  updatedAt: number;
}

export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'error';

/** Respuesta enviada. Esta tabla ES la cola de sincronización. */
export interface Submission {
  id: string;
  templateId: string;
  templateName: string;
  templateVersion: number;
  /** Copia de los campos al momento de enviar, para poder mostrar la respuesta aunque la plantilla cambie o se borre. */
  fieldsSnapshot: FormField[];
  values: FormValues;
  /** Técnica(o) que capturó la respuesta (perfil elegido en el teléfono). */
  tecnico?: string;
  createdAt: number;
  updatedAt: number;
  status: SyncStatus;
  /** Intentos fallidos contra el servidor (no cuenta errores de red). */
  attempts: number;
  lastError?: string;
  /** false si el servidor rechazó la respuesta de forma definitiva (4xx): solo reintento manual. */
  retryable?: boolean;
  nextRetryAt?: number;
  syncedAt?: number;
  serverId?: string;
  /** Veces que se editó después de enviarla (0/undefined = original). Cada edición se vuelve a subir. */
  revision?: number;
  editedAt?: number;
}

export interface MediaRecord {
  id: string;
  blob: Blob;
  mime: string;
  /** templateId mientras está en borrador; submissionId una vez enviada. */
  ownerId: string;
  createdAt: number;
}
