/** Servidor en Google Sheets (apps-script/Codigo.gs). Sin URL, la app usa el servidor simulado y no pide contraseña. */
export const SHEETS_URL = (import.meta.env?.VITE_SHEETS_URL ?? '').trim();
/** Hoja de cálculo con todas las respuestas (el administrador la abre desde Respuestas). */
export const SHEETS_HOJA = (import.meta.env?.VITE_SHEETS_HOJA ?? '').trim();
/** true: cada técnico entra con contraseña y las respuestas se suben a la hoja de Google. */
export const EN_LINEA = SHEETS_URL !== '';
