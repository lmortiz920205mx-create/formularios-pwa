import { useRef, useState } from 'react';
import { mediaRepo } from '../../storage/mediaRepo.ts';
import { useMediaUrl } from '../../hooks/useMediaUrl.ts';
import { Button } from '../ui.tsx';
import type { MediaRef } from '../../types.ts';

const MAX_SIDE = 1280;

/** Reduce la foto (máx. 1280 px, JPEG 0.8) para ahorrar espacio local y datos al subir. */
async function compress(file: File, maxSide = MAX_SIDE): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fff'; // capturas PNG con transparencia: fondo blanco en lugar de negro
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  }
  bitmap.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', maxSide > MAX_SIDE ? 0.9 : 0.8));
  if (!blob) throw new Error('No se pudo procesar la imagen.');
  return blob;
}

interface Props {
  id: string;
  ownerId: string;
  value: MediaRef | null | undefined;
  onChange: (v: MediaRef | null) => void;
  invalid?: boolean;
  /** Editando una respuesta: no borra el archivo anterior al cambiarlo/quitarlo (se limpia al guardar o cancelar). */
  keepReplaced?: boolean;
  /** Vista reducida (miniatura y botones cortos) para series de fotos. */
  compact?: boolean;
  /** Lado mayor máximo al guardar (px). */
  maxSide?: number;
  /** Imagen mostrada mientras no hay foto (p. ej. croquis programado); la foto cargada la reemplaza. */
  placeholderUrl?: string;
}

export function PhotoInput({ id, ownerId, value, onChange, invalid, keepReplaced, compact, maxSide, placeholderUrl }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  /** Menú abierto para elegir entre cámara y galería. */
  const [menu, setMenu] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { url, missing } = useMediaUrl(value?.mediaId);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await compress(file, maxSide);
      const mediaId = await mediaRepo.save(blob, ownerId);
      if (value && !keepReplaced) await mediaRepo.remove(value.mediaId).catch(() => undefined); // no dejar huérfanos
      onChange({ mediaId });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar la foto.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
      if (galleryRef.current) galleryRef.current.value = '';
    }
  };

  const remove = async () => {
    if (value && !keepReplaced) await mediaRepo.remove(value.mediaId).catch(() => undefined);
    onChange(null);
  };

  return (
    <div>
      <input
        ref={inputRef}
        tabIndex={-1}
        aria-hidden
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => void pick(e.target.files?.[0])}
      />
      {/* Sin "capture": el teléfono abre la galería / archivos en lugar de la cámara. */}
      <input ref={galleryRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void pick(e.target.files?.[0])} />
      {!value && placeholderUrl && (
        <figure className="mb-2 overflow-hidden rounded-lg border border-slate-300 bg-white">
          <img src={placeholderUrl} alt="Imagen programada" className="max-h-72 w-full object-contain" />
          <figcaption className="border-t border-slate-200 px-2 py-1 text-xs text-slate-500">Programado · ya va en la cédula. Si cargas otra imagen, la reemplaza.</figcaption>
        </figure>
      )}
      {value && (
        <div className="mb-2 overflow-hidden rounded-lg border border-slate-300 bg-white">
          {url ? <img src={url} alt="Foto adjunta" className={`${compact ? "h-28 object-cover" : "max-h-64 object-contain"} w-full`} /> : <p className="p-6 text-center text-sm text-slate-500">{missing ? 'La foto ya no está disponible.' : 'Cargando…'}</p>}
        </div>
      )}
      {/* Un solo botón: al tocarlo pregunta si se toma la foto con la cámara o se elige de la galería. */}
      {menu && !busy ? (
        <div role="menu" aria-label="Agregar foto" className="flex flex-wrap gap-2 rounded-lg border border-blue-200 bg-blue-50 p-2">
          <Button
            role="menuitem"
            variant="primary"
            className={compact ? 'flex-1 !px-1.5 text-xs' : ''}
            onClick={() => {
              setMenu(false);
              inputRef.current?.click();
            }}
          >
            📷 Cámara
          </Button>
          <Button
            role="menuitem"
            variant="primary"
            className={compact ? 'flex-1 !px-1.5 text-xs' : ''}
            onClick={() => {
              setMenu(false);
              galleryRef.current?.click();
            }}
          >
            🖼️ Galería
          </Button>
          <Button variant="ghost" className={compact ? 'w-full !px-1.5 text-xs' : ''} onClick={() => setMenu(false)}>
            Cancelar
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            id={id}
            aria-haspopup="menu"
            onClick={() => setMenu(true)}
            disabled={busy}
            className={`${compact ? 'flex-1 !px-1.5 text-xs' : ''} ${invalid ? 'border-red-500' : ''}`}
          >
            {busy ? 'Procesando…' : value ? (compact ? '📷 Cambiar' : '📷 Cambiar foto') : placeholderUrl ? '📷 Reemplazar imagen' : compact ? '📷 Foto' : '📷 Agregar foto'}
          </Button>
          {value && !busy && (
            <Button variant="ghost" className={compact ? '!px-1.5 text-xs' : ''} onClick={() => void remove()}>
              {placeholderUrl ? 'Usar la programada' : 'Quitar'}
            </Button>
          )}
        </div>
      )}
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
