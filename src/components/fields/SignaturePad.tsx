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

/** Firma con el dedo/mouse. Al levantar el trazo se guarda como PNG en IndexedDB. */
export function SignaturePad({ id, ownerId, value, onChange, invalid, keepReplaced }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const dirty = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const { url } = useMediaUrl(value?.mediaId);

  // Ajusta la resolución del canvas a la pantalla (nitidez en pantallas retina).
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || value) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = c.getBoundingClientRect();
    c.width = Math.round(rect.width * dpr);
    c.height = Math.round(rect.height * dpr);
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
  }, [value]);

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
    dirty.current = true;
  };
  const move = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const { x, y } = pos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };
  const end = async () => {
    if (!drawing.current) return;
    drawing.current = false;
    const c = canvasRef.current;
    if (!c || !dirty.current) return;
    try {
      const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/png'));
      if (!blob) throw new Error('No se pudo generar la imagen de la firma.');
      onChange({ mediaId: await mediaRepo.save(blob, ownerId) });
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar la firma.');
    }
  };

  const clear = async () => {
    dirty.current = false;
    if (value && !keepReplaced) await mediaRepo.remove(value.mediaId).catch(() => undefined);
    onChange(null);
  };

  return (
    <div id={id} tabIndex={-1}>
      {value ? (
        <div className="rounded-lg border border-slate-300 bg-white p-2">
          {url ? <img src={url} alt="Firma capturada" className="h-32 w-full object-contain" /> : <p className="py-10 text-center text-sm text-slate-500">Cargando firma…</p>}
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          aria-label="Área para firmar"
          className={`h-40 w-full touch-none rounded-lg border bg-white ${invalid ? 'border-red-500' : 'border-slate-300'}`}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={() => void end()}
          onPointerCancel={() => void end()}
        />
      )}
      <div className="mt-2 flex items-center gap-2">
        <Button onClick={() => void clear()}>{value ? 'Volver a firmar' : 'Borrar'}</Button>
        {!value && <span className="text-xs text-slate-500">Firma dentro del recuadro</span>}
      </div>
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
