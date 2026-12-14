import { ApiError, NetworkError, type ApiClient, type SubmissionPayload, type SubmitResult } from './types.ts';
import type { Sesion } from '../storage/sessionRepo.ts';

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

export function createSheetsApi(url: string, getToken: () => Promise<string | null>, fetchImpl?: typeof fetch): ApiClient {
  return {
    async submit(p: SubmissionPayload): Promise<SubmitResult> {
      const token = await getToken();
      // Sin sesión las respuestas siguen en cola (como sin internet) hasta que el técnico entre con su contraseña.
      if (!token) throw new NetworkError('Falta iniciar sesión con tu contraseña.');
      const { files, ...rest } = p;
      const archivos = await Promise.all(files.map(async (f) => ({ mediaId: f.mediaId, filename: f.filename, mime: f.mime, base64: await base64(f.blob) })));
      const r = await post(url, { accion: 'enviar', token, payload: rest, files: archivos }, fetchImpl);
      return { serverId: String(r.id ?? p.id) };
    },
  };
}
