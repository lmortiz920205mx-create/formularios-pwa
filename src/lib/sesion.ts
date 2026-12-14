import { db } from '../storage/db.ts';
import { SHEETS_URL } from '../config.ts';
import { borrarRespuesta, listarRespuestas, type RespuestaNube } from '../api/sheetsApi.ts';
import { submissionsRepo } from '../storage/submissionsRepo.ts';
import { sessionRepo } from '../storage/sessionRepo.ts';
import { setRolSesion } from './admin.ts';
import { mismoTecnico, setTecnico } from './tecnico.ts';

/** Nombre del usuario administrador en la hoja "Usuarios". */
export const ADMINISTRADOR = 'Administrador';

/** Respuestas de este técnico que aún no se suben (se quedan en el teléfono al cerrar sesión). */
export async function pendientesDe(tecnico: string): Promise<number> {
  const rows = await db.submissions.where('status').anyOf('pending', 'error', 'syncing').toArray();
  return rows.filter((s) => s.tecnico && mismoTecnico(tecnico, s.tecnico)).length;
}

/** Cierra la sesión de este teléfono: borra el token y vuelve a la pantalla de usuarios. */
export async function cerrarSesion(): Promise<void> {
  await sessionRepo.clear();
  setRolSesion(null);
  setTecnico(null);
}

async function tokenAdmin(): Promise<string> {
  const t = await sessionRepo.token();
  if (!t) throw new Error('Tu sesión venció: cierra sesión y vuelve a entrar.');
  return t;
}

/** Administrador: lista de todas las respuestas en la nube. */
export async function respuestasEnNube(): Promise<RespuestaNube[]> {
  return listarRespuestas(SHEETS_URL, await tokenAdmin());
}

/**
 * Administrador: borra la respuesta de la nube (fila de la hoja y fotos en Drive) y, si está
 * en este teléfono, también de aquí. Sin internet no borra nada.
 */
export async function borrarDeNube(id: string): Promise<{ fotos: number }> {
  const r = await borrarRespuesta(SHEETS_URL, await tokenAdmin(), id);
  await submissionsRepo.remove(id).catch(() => undefined);
  return { fotos: r.fotos };
}
