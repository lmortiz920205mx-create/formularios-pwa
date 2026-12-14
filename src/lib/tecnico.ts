import { useSyncExternalStore } from 'react';
import { CEDULAS } from '../data/cedulasData.ts';
import { cedulaFor } from '../data/cedulas.ts';
import { TOES } from '../data/tecnicos.ts';

/**
 * Técnica(o) que usa este teléfono. Se elige al abrir la app por primera vez y queda guardado;
 * con él se muestran solo sus cédulas programadas (el administrador ve todas).
 * No es una cuenta ni una contraseña: solo ordena qué formularios ve cada quien.
 */
const KEY = 'tecnico';
const EVENT = 'tecnico-change';

/** Perfiles para elegir: los TOE de la junta y cualquier otro técnico con recorridos programados. */
export const TECNICOS = [...new Set([...TOES, ...CEDULAS.map((c) => c.tecnico)])];

export function getTecnico(): string | null {
  try {
    return localStorage.getItem(KEY)?.trim() || null;
  } catch {
    return null;
  }
}

export function setTecnico(nombre: string | null): void {
  if (nombre?.trim()) localStorage.setItem(KEY, nombre.trim());
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
};

export const useTecnico = () => useSyncExternalStore(subscribe, getTecnico, () => null);

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** ¿El nombre elegido corresponde al técnico de la programación? ("Luis" coincide con "Luis Méndez Ortiz"). */
export function mismoTecnico(elegido: string, programado: string): boolean {
  const a = norm(elegido);
  const b = norm(programado);
  return a === b || a.startsWith(`${b} `) || b.startsWith(`${a} `);
}

/** Respuesta visible para el técnico elegido: la suya, o una sin técnico (anterior a los perfiles). */
export function respuestaDelTecnico(tecnicoRespuesta: string | undefined, tecnico: string | null): boolean {
  return !tecnicoRespuesta || (tecnico !== null && mismoTecnico(tecnico, tecnicoRespuesta));
}

/** Las cédulas programadas se muestran solo a su técnico; el resto de formularios, a todos. */
export function visibleParaTecnico(templateId: string, tecnico: string | null): boolean {
  const c = cedulaFor(templateId);
  return !c || (tecnico !== null && mismoTecnico(tecnico, c.tecnico));
}
