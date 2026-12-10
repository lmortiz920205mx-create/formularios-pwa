const dtf = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
const tf = new Intl.DateTimeFormat('es-MX', { timeStyle: 'short' });

export const formatDateTime = (ts: number) => dtf.format(new Date(ts));
export const formatTime = (ts: number) => tf.format(new Date(ts));
export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));
