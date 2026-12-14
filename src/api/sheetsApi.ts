import { ApiError, NetworkError, type ApiClient, type SubmissionPayload, type SubmitResult, type UploadFile } from './types.ts';
import { sesionValida, type Sesion } from '../storage/sessionRepo.ts';

/**
 * Cliente del servidor en Google Sheets (apps-script/Codigo.gs, publicado como aplicación web).
 * Se envía JSON como text/plain para que el navegador no haga la consulta previa CORS que Apps Script no admite.
 * Apps Script responde siempre 200: el resultado real viene en `{ ok, status, error }`.
 */
const TIMEOUT_MS = 120_000; // las fotos pueden tardar en subir con señal débil

interface Respuesta {
  ok: boolean;
  status?: number;
  error?: string;
  [k: string]: unknown;
}

async function post(url: string, body: unknown, fetchImpl: typeof fetch = fetch): Promise<Respuesta> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetchImpl(url, {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      signal: controller.signal,
    });
  } catch (e) {
    throw new NetworkError(e instanceof Error ? e.message : 'Error de red');
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new ApiError(res.status, `El servidor respondió ${res.status}`, res.status >= 500 || res.status === 429 || res.status === 408);
  let data: Respuesta;
  try {
    data = (await res.json()) as Respuesta;
  } catch {
    // Apps Script devuelve una página HTML si el script no está publicado para "Cualquier usuario".
    throw new ApiError(502, 'El servidor no devolvió una respuesta válida (revisa que la aplicación web esté publicada).', true);
  }
  if (!data.ok) {
    const status = Number(data.status) || 500;
    // 401/403: sesión vencida o sin permiso; se reintenta cuando el técnico vuelva a iniciar sesión.
    throw new ApiError(status, data.error || `Error ${status}`, status >= 500 || status === 429 || status === 401);
  }
  return data;
}

async function base64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export async function iniciarSesion(url: string, nombre: string, password: string, fetchImpl?: typeof fetch): Promise<Sesion> {
  const r = await post(url, { accion: 'login', nombre, password }, fetchImpl);
  return { nombre: String(r.nombre), rol: String(r.rol), token: String(r.token), expira: Number(r.expira) };
}

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** Nombre legible para el archivo en Drive: "Foto 1 · 2001 B.jpeg" → "Foto 1 - 2001 B.jpeg". */
const nombreArchivo = (f: UploadFile) => {
  const ext = f.filename.split('.').pop() || 'jpg';
  const base = (f.nombre || f.filename.replace(/\.[^.]+$/, '')).replace(/[\\/:*?"<>|·]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 80);
  return `${base}.${ext}`;
};

/**
 * Las firmas NO se suben a Drive: se quedan en el teléfono y en la cédula PDF;
 * en la hoja solo se anota "Firmada". Las fotos van a la carpeta de su casilla.
 */
export function createSheetsApi(url: string, getSesion: () => Promise<Sesion | null>, fetchImpl?: typeof fetch): ApiClient {
  const vigente = async () => {
    const s = await getSesion();
    return sesionValida(s) ? s : null;
  };
  return {
    async acepta(tecnico) {
      const s = await vigente();
      // Sin sesión se intenta igual (submit la deja en cola); la del administrador sube cualquier respuesta sin técnico.
      return !s || !tecnico || norm(tecnico) === norm(s.nombre);
    },
    async submit(p: SubmissionPayload): Promise<SubmitResult> {
      const sesion = await vigente();
      // Sin sesión las respuestas siguen en cola (como sin internet) hasta que el técnico entre con su contraseña.
      if (!sesion) throw new NetworkError('Falta iniciar sesión con tu contraseña.');
      const { files, ...rest } = p;
      const firmas = new Set(files.filter((f) => f.tipo === 'signature').map((f) => f.mediaId));
      const fotos = files.filter((f) => !firmas.has(f.mediaId));
      const archivos = await Promise.all(
        fotos.map(async (f) => ({
          mediaId: f.mediaId,
          filename: nombreArchivo(f),
          mime: f.mime,
          ...(f.carpeta ? { carpeta: f.carpeta } : {}),
          base64: await base64(f.blob),
        })),
      );
      const columnas = rest.columnas?.map((c) => (c.mediaId && firmas.has(c.mediaId) ? { id: c.id, label: c.label, texto: 'Firmada' } : c));
      const r = await post(url, { accion: 'enviar', token: sesion.token, payload: { ...rest, columnas }, files: archivos }, fetchImpl);
      return { serverId: String(r.id ?? p.id) };
    },
  };
}

/** Respuesta registrada en la hoja (lista del administrador). */
export interface RespuestaNube {
  id: string;
  revision: number;
  tecnico: string;
  formulario: string;
  capturada: number;
  recibida: number;
  carpeta: string;
}

/** Solo administrador: todas las respuestas que hay en la hoja. */
export async function listarRespuestas(url: string, token: string, fetchImpl?: typeof fetch): Promise<RespuestaNube[]> {
  const r = await post(url, { accion: 'listar', token }, fetchImpl);
  return (r.respuestas as RespuestaNube[]) ?? [];
}

/** Solo administrador: borra la respuesta de la hoja (fila y registro) y manda sus fotos a la papelera de Drive. */
export async function borrarRespuesta(url: string, token: string, id: string, fetchImpl?: typeof fetch): Promise<{ borrada: boolean; fotos: number }> {
  const r = await post(url, { accion: 'borrar', token, id }, fetchImpl);
  return { borrada: Boolean(r.borrada), fotos: Number(r.fotos) || 0 };
}
