/** Formatea latitud/longitud como "26.907457, -101.414449" (6 decimales ≈ 11 cm). */
export function formatCoords(lat: number, lng: number): string {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
}

export type GpsResult = { ok: true; coords: string; accuracy: number } | { ok: false; message: string };

/** Pide la ubicación al GPS del dispositivo. Nunca lanza: devuelve un mensaje legible. */
export function getGpsCoords(timeoutMs = 20000): Promise<GpsResult> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({ ok: false, message: 'Este dispositivo no ofrece GPS en el navegador.' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ ok: true, coords: formatCoords(pos.coords.latitude, pos.coords.longitude), accuracy: Math.round(pos.coords.accuracy) }),
      (err) => {
        const message =
          err.code === 1
            ? 'Permiso de ubicación denegado. Actívalo en los ajustes del navegador para este sitio.'
            : err.code === 2
              ? 'No se pudo obtener la ubicación. Sal a un lugar abierto e inténtalo de nuevo.'
              : 'Se agotó el tiempo esperando al GPS. Inténtalo de nuevo.';
        resolve({ ok: false, message });
      },
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 0 },
    );
  });
}
