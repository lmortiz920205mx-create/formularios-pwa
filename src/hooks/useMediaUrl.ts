import { useEffect, useState } from 'react';
import { mediaRepo } from '../storage/mediaRepo.ts';

/** Convierte un Blob guardado en IndexedDB en una URL temporal para mostrarlo en <img>. */
export function useMediaUrl(mediaId: string | undefined): { url: string | null; missing: boolean } {
  const [state, setState] = useState<{ url: string | null; missing: boolean }>({ url: null, missing: false });

  useEffect(() => {
    if (!mediaId) {
      setState({ url: null, missing: false });
      return;
    }
    let objectUrl: string | null = null;
    let cancelled = false;
    mediaRepo
      .get(mediaId)
      .then((m) => {
        if (cancelled) return;
        if (!m) return setState({ url: null, missing: true });
        objectUrl = URL.createObjectURL(m.blob);
        setState({ url: objectUrl, missing: false });
      })
      .catch(() => !cancelled && setState({ url: null, missing: true }));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [mediaId]);

  return state;
}
