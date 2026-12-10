export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'select'
  | 'checkbox'
  | 'date'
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
  /** select: 'dropdown' = lista desplegable en vez de botones de opción */
  display?: 'dropdown';
  /** text */
  format?: TextFormat;
  /** text: muestra botón de GPS y lo captura solo al abrir el formulario */
  gps?: boolean;
  /** text / textarea */
  maxLength?: number;
  /** number */
  min?: number;
  max?: number;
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

export type FieldValue = string | number | string[] | MediaRef | null | undefined;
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
}

export interface MediaRecord {
  id: string;
  blob: Blob;
  mime: string;
  /** templateId mientras está en borrador; submissionId una vez enviada. */
  ownerId: string;
  createdAt: number;
}
