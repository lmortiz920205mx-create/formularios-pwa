import { db } from './db.ts';

/** Sesión iniciada con el servidor de Google Sheets (dura 30 días; sirve sin internet hasta vencer). */
export interface Sesion {
  nombre: string;
  rol: string;
  token: string;
  expira: number;
}

const CLAVE = 'sesion';

export const sesionValida = (s: Sesion | null | undefined, ahora = Date.now()): s is Sesion => Boolean(s && s.token && s.expira > ahora);

export const sessionRepo = {
  async get(): Promise<Sesion | null> {
    const a = await db.ajustes.get(CLAVE);
    return (a?.valor as Sesion | undefined) ?? null;
  },
  async set(s: Sesion): Promise<void> {
    await db.ajustes.put({ clave: CLAVE, valor: s });
  },
  async clear(): Promise<void> {
    await db.ajustes.delete(CLAVE);
  },
  /** Token vigente o null (sin sesión o vencida). */
  async token(): Promise<string | null> {
    const s = await this.get();
    return sesionValida(s) ? s.token : null;
  },
};
