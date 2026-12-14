/**
 * Contrato con el backend. Para conectar uno real basta con implementar `ApiClient`
 * (ver httpApi.ts) o ajustar las rutas ahí.
 *
 *   POST {API_URL}/submissions
 *     Headers: Idempotency-Key: <submission.id>          (reintentos seguros, sin duplicados)
 *              Idempotency-Key: <submission.id>:r<n>     (edición n de una respuesta ya enviada)
 *     Una respuesta editada se reenvía con el MISMO `id` y `revision` mayor: el servidor debe
 *     reemplazar la versión anterior (y quedarse con la de `revision` más alta).
 *     Body:    multipart/form-data
 *                payload       -> JSON (SubmissionPayload sin los Blobs)
 *                file:<mediaId> -> cada foto/firma
 *     200/201: { "id": "<id en el servidor>" }
 *     4xx:     rechazo definitivo (validación) -> la app marca `error` sin reintento automático
 *     5xx/408/429: error temporal -> reintento automático con backoff
 */
export interface UploadFile {
  mediaId: string;
  filename: string;
  mime: string;
  blob: Blob;
  /** Tipo de campo de donde sale el archivo. */
  tipo?: 'photo' | 'signature';
  /** Título del campo (p. ej. "Foto 1 · 2001 B"), para nombrar el archivo. */
  nombre?: string;
  /** Casilla a la que pertenece la foto (p. ej. "Sección 2001 B"), para ordenarla en carpetas. */
  carpeta?: string;
}

export interface SubmissionPayload {
  id: string;
  templateId: string;
  templateName: string;
  templateVersion: number;
  createdAt: number;
  /** 0 = original; n = n-ésima edición (reemplaza a las anteriores con el mismo `id`). */
  revision: number;
  editedAt?: number;
  /** Los campos foto/firma llegan como `{ mediaId }`; el archivo viene en `files`. */
  values: Record<string, unknown>;
  files: UploadFile[];
  /** Texto legible de cada campo (para la hoja de cálculo); fotos y firmas llevan su `mediaId`. */
  columnas?: Columna[];
  /** Técnico que capturó la respuesta en el teléfono. */
  tecnico?: string;
  /** Carpeta de sus fotos en Drive: el recorrido ("Recorrido 10 · Las Choapas · 2027-01-22") o el formulario. */
  grupo?: string;
}

export interface Columna {
  id: string;
  label: string;
  texto?: string;
  mediaId?: string;
}

export interface SubmitResult {
  serverId: string;
}

export interface ApiClient {
  /** false: esta respuesta no se puede subir con la sesión actual (es de otro técnico); se queda en cola. */
  acepta?(tecnico: string | undefined): Promise<boolean>;
  submit(payload: SubmissionPayload): Promise<SubmitResult>;
}

/** No se pudo llegar al servidor (sin red, DNS, timeout). El registro NO se marca como error. */
export class NetworkError extends Error {
  constructor(message = 'Sin conexión con el servidor') {
    super(message);
    this.name = 'NetworkError';
  }
}

/** El servidor respondió con un error HTTP. */
export class ApiError extends Error {
  status: number;
  retryable: boolean;
  constructor(status: number, message: string, retryable: boolean) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryable = retryable;
  }
}
