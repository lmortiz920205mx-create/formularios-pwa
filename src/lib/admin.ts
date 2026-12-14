/**
 * Modo administrador con PIN.
 *
 * La app no tiene servidor de usuarios: por defecto abre como USUARIO (solo llena formularios
 * y edita respuestas). El administrador desbloquea el resto con un PIN cuyo hash SHA-256 llega
 * en `VITE_ADMIN_PIN_HASH` (el workflow lo calcula a partir del secreto ADMIN_PIN de GitHub).
 *
 * Es un control de uso, no seguridad fuerte: todo corre en el teléfono, así que alguien con
 * conocimientos técnicos podría saltárselo. Para seguridad real hace falta un backend con login.
 */

import { EN_LINEA } from '../config.ts';

const SALT = 'formularios-pwa:';
/** Con la hoja de Google, el administrador es el usuario "Administrador" de la hoja (rol admin), no el PIN. */
const ROL_KEY = 'sesion-rol';
const SESSION_KEY = 'admin-session';
const FAILS_KEY = 'admin-fails';
export const MAX_FAILS = 5;
export const LOCK_MS = 60_000;
const EVENT = 'admin-change';

export const configuredHash = (): string => (import.meta.env?.VITE_ADMIN_PIN_HASH ?? '').trim().toLowerCase();
export const adminConfigured = () => /^[0-9a-f]{64}$/.test(configuredHash());

/** SHA-256 en hexadecimal de `formularios-pwa:<pin>` (igual que el paso del workflow). */
export async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(SALT + pin);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** La sesión vive en sessionStorage: se pierde al cerrar la app o la pestaña. */
export function isAdmin(): boolean {
  try {
    if (EN_LINEA) return localStorage.getItem(ROL_KEY) === 'admin';
    return adminConfigured() && sessionStorage.getItem(SESSION_KEY) === configuredHash();
  } catch {
    return false;
  }
}

function notify() {
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeAdmin(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

interface Fails {
  count: number;
  until: number;
}
const readFails = (): Fails => {
  try {
    return { count: 0, until: 0, ...JSON.parse(localStorage.getItem(FAILS_KEY) ?? '{}') };
  } catch {
    return { count: 0, until: 0 };
  }
};

/** Milisegundos que faltan para poder volver a intentar (0 = se puede). */
export const lockRemaining = (now = Date.now()) => Math.max(0, readFails().until - now);

export type LoginResult = { ok: true } | { ok: false; reason: 'not-configured' | 'locked' | 'wrong'; left?: number };

export async function loginAdmin(pin: string): Promise<LoginResult> {
  if (!adminConfigured()) return { ok: false, reason: 'not-configured' };
  if (lockRemaining() > 0) return { ok: false, reason: 'locked' };
  if ((await hashPin(pin.trim())) === configuredHash()) {
    localStorage.removeItem(FAILS_KEY);
    sessionStorage.setItem(SESSION_KEY, configuredHash());
    notify();
    return { ok: true };
  }
  const f = readFails();
  const count = f.count + 1;
  // Tras MAX_FAILS intentos fallidos, espera de LOCK_MS y vuelve a contar.
  localStorage.setItem(FAILS_KEY, JSON.stringify(count >= MAX_FAILS ? { count: 0, until: Date.now() + LOCK_MS } : { count, until: 0 }));
  return count >= MAX_FAILS ? { ok: false, reason: 'locked' } : { ok: false, reason: 'wrong', left: MAX_FAILS - count };
}

/** Rol de la sesión iniciada con la hoja de Google (null al cerrar sesión). */
export function setRolSesion(rol: string | null) {
  if ((localStorage.getItem(ROL_KEY) ?? null) === rol) return;
  if (rol) localStorage.setItem(ROL_KEY, rol);
  else localStorage.removeItem(ROL_KEY);
  notify();
}

export function logoutAdmin() {
  sessionStorage.removeItem(SESSION_KEY);
  notify();
}
