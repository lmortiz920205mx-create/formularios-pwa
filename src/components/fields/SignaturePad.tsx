import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { mediaRepo } from '../../storage/mediaRepo.ts';
import { useMediaUrl } from '../../hooks/useMediaUrl.ts';
import { Button } from '../ui.tsx';
import type { MediaRef } from '../../types.ts';

interface Props {
  id: string;
  ownerId: string;
  value: MediaRef | null | undefined;
  onChange: (v: MediaRef | null) => void;
  invalid?: boolean;
  /** Editando una respuesta: no borra el archivo anterior al cambiarlo/quitarlo (se limpia al guardar o cancelar). */
  keepReplaced?: boolean;
}

type Bounds = { minX: number; minY: number; maxX: number; maxY: number } | null;

const PAD = 12; // margen alrededor del trazo al recortar (px CSS)

/** Carga un Blob como imagen dibujable en canvas. */
function loadImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo cargar la firma.'));
    };
    img.src = url;
  });
}

/**
 * Firma con el dedo/mouse, en tantos trazos como haga falta (levantar el dedo no la termina).
 * "Pantalla completa" amplía el área de firma a toda la pantalla (en horizontal si el teléfono lo permite).
 * Al terminar cada trazo se guarda la firma, recortada a lo dibujado, como PNG en IndexedDB.
 */
export function SignaturePad({ id, ownerId, value, onChange, invalid, keepReplaced }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const dirty = useRef(false);
  const bounds = useRef<Bounds>(null);
  /** Archivos creados en esta sesión de firma: los intermedios se borran al guardar el siguiente trazo. */
  const ownMedia = useRef(new Set<string>());
  const valueRef = useRef(value);
  valueRef.current = value;
  /** true = se muestra el lienzo (firmando); false = se muestra la firma ya guardada. */
  const [editing, setEditing] = useState(!value);
  const [full, setFull] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { url } = useMediaUrl(editing ? undefined : value?.mediaId);

  const grow = (x: number, y: number) => {
    const b = bounds.current;
    bounds.current = b
      ? { minX: Math.min(b.minX, x), minY: Math.min(b.minY, y), maxX: Math.max(b.maxX, x), maxY: Math.max(b.maxY, y) }
      : { minX: x, minY: y, maxX: x, maxY: y };
  };

  /**
   * Ajusta la resolución del canvas a su tamaño en pantalla (nitidez en pantallas retina) y vuelve a pintar
   * la firma ya guardada, centrada. Cambiar el tamaño de un canvas lo borra; por eso se repinta.
   */
  const setup = async () => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = c.getBoundingClientRect();
    c.width = Math.round(rect.width * dpr);
    c.height = Math.round(rect.height * dpr);
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = full ? 3.5 : 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
    bounds.current = null;
    const current = valueRef.current;
    if (!current) return;
    const media = await mediaRepo.get(current.mediaId).catch(() => undefined);
    if (!media || canvasRef.current !== c) return;
    const img = await loadImage(media.blob).catch(() => null);
    if (!img) return;
    const scale = Math.min((rect.width - 2 * PAD) / img.width, (rect.height - 2 * PAD) / img.height, 1 / dpr); // sin agrandar más que su tamaño original
    const w = img.width * scale;
    const h = img.height * scale;
    const x = (rect.width - w) / 2;
    const y = (rect.height - h) / 2;
    ctx.drawImage(img, x, y, w, h);
    grow(x, y);
    grow(x + w, y + h);
    dirty.current = true;
  };

  // Al abrir el lienzo, al cambiar a/desde pantalla completa y al girar el teléfono.
  useEffect(() => {
    if (!editing) return;
    void setup();
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => void setup());
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
    };
  }, [editing, full]);

  // Si desde fuera se vacía el campo (p. ej. "Llenar otro" o "Descartar"), limpia el lienzo.
  useEffect(() => {
    if (value) return;
    const c = canvasRef.current;
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    dirty.current = false;
    bounds.current = null;
    setEditing(true);
  }, [value]);

  // En pantalla completa no se desplaza la página de fondo.
  useEffect(() => {
    if (!full) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [full]);

  const openFull = async () => {
    setEditing(true);
    setFull(true);
    // Mejor esfuerzo: pantalla completa real y horizontal (Android). Si el navegador no lo permite, queda la vista ampliada.
    try {
      await document.documentElement.requestFullscreen?.();
      await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape');
    } catch {
      /* no soportado (p. ej. iPhone): se usa la vista ampliada */
    }
  };

  const closeFull = async () => {
    setFull(false);
    try {
      screen.orientation?.unlock?.();
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
      /* nada que hacer */
    }
  };

  // Si se sale de la pantalla completa con el botón "atrás" del sistema, cierra también la vista ampliada.
  useEffect(() => {
    if (!full) return;
    const onFs = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, [full]);

  const removeMedia = async (mediaId: string) => {
    // Al editar una respuesta enviada, el archivo original se conserva hasta guardar o cancelar.
    if (ownMedia.current.has(mediaId) || !keepReplaced) await mediaRepo.remove(mediaId).catch(() => undefined);
    ownMedia.current.delete(mediaId);
  };

  const pos = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const start = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const { x, y } = pos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y + 0.01); // punto aunque no haya movimiento
    ctx.stroke();
    grow(x, y);
    dirty.current = true;
  };
  const move = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const { x, y } = pos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    grow(x, y);
  };

  /** PNG de solo la parte dibujada (más un margen), para que la firma se vea grande en la cédula. */
  const exportTrimmed = async (c: HTMLCanvasElement): Promise<Blob | null> => {
    const b = bounds.current;
    const dpr = window.devicePixelRatio || 1;
    if (!b) return new Promise((res) => c.toBlob(res, 'image/png'));
    const sx = Math.max(0, Math.floor((b.minX - PAD) * dpr));
    const sy = Math.max(0, Math.floor((b.minY - PAD) * dpr));
    const sw = Math.min(c.width - sx, Math.ceil((b.maxX - b.minX + 2 * PAD) * dpr));
    const sh = Math.min(c.height - sy, Math.ceil((b.maxY - b.minY + 2 * PAD) * dpr));
    const out = document.createElement('canvas');
    out.width = Math.max(1, sw);
    out.height = Math.max(1, sh);
    out.getContext('2d')?.drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh);
    return new Promise((res) => out.toBlob(res, 'image/png'));
  };

  const end = async () => {
    if (!drawing.current) return;
    drawing.current = false;
    const c = canvasRef.current;
    if (!c || !dirty.current) return;
    try {
      const blob = await exportTrimmed(c);
      if (!blob) throw new Error('No se pudo generar la imagen de la firma.');
      const previous = valueRef.current;
      const mediaId = await mediaRepo.save(blob, ownerId);
      ownMedia.current.add(mediaId);
      onChange({ mediaId });
      if (previous && previous.mediaId !== mediaId) await removeMedia(previous.mediaId);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar la firma.');
    }
  };

  const clear = async () => {
    const c = canvasRef.current;
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    dirty.current = false;
    bounds.current = null;
    const current = valueRef.current;
    if (current) await removeMedia(current.mediaId);
    onChange(null);
    setEditing(true);
  };

  const canvas = (
    <canvas
      ref={canvasRef}
      aria-label="Área para firmar"
      className={
        full
          ? 'min-h-0 w-full flex-1 touch-none rounded-lg border-2 border-dashed border-slate-300 bg-white'
          : `h-40 w-full touch-none rounded-lg border bg-white ${invalid ? 'border-red-500' : 'border-slate-300'}`
      }
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={() => void end()}
      onPointerCancel={() => void end()}
    />
  );

  return (
    <div id={id} tabIndex={-1}>
      {full ? (
        <div role="dialog" aria-modal="true" aria-label="Firma en pantalla completa" className="fixed inset-0 z-50 flex flex-col gap-2 bg-slate-100 p-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex-1 text-sm font-medium text-slate-700">
              Firma dentro del recuadro; puedes levantar el dedo.
              <span className="block text-xs font-normal text-slate-500 landscape:hidden">Gira el teléfono a lo horizontal para tener más espacio.</span>
            </span>
            <Button onClick={() => void clear()}>Borrar</Button>
            <Button
              variant="primary"
              onClick={() => {
                void closeFull();
                if (valueRef.current) setEditing(false);
              }}
            >
              Listo
            </Button>
          </div>
          {canvas}
        </div>
      ) : editing ? (
        canvas
      ) : (
        <div className="rounded-lg border border-slate-300 bg-white p-2">
          {url ? <img src={url} alt="Firma capturada" className="h-32 w-full object-contain" /> : <p className="py-10 text-center text-sm text-slate-500">Cargando firma…</p>}
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => void openFull()}>
          ⤢ Pantalla completa
        </Button>
        {editing ? (
          <>
            <Button onClick={() => void clear()}>Borrar</Button>
            {value && <Button onClick={() => setEditing(false)}>Listo</Button>}
            <span className="text-xs text-slate-500">{value ? 'Firma guardada; puedes seguir trazando.' : 'Puedes levantar el dedo y seguir firmando.'}</span>
          </>
        ) : (
          <Button onClick={() => void clear()}>Volver a firmar</Button>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
