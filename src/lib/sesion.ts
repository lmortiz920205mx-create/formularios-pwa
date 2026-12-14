import { db } from '../storage/db.ts';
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
