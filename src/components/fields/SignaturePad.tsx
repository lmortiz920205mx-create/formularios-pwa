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

/**
 * Firma con el dedo/mouse, en tantos trazos como haga falta (levantar el dedo no la termina).
 * Al terminar cada trazo se guarda la firma completa como PNG en IndexedDB, para no perderla si se cierra la app.
 */
export function SignaturePad({ id, ownerId, value, onChange, invalid, keepReplaced }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const dirty = useRef(false);
  /** Archivos creados en esta sesión de firma: los intermedios se borran al guardar el siguiente trazo. */
  const ownMedia = useRef(new Set<string>());
  const valueRef = useRef(value);
  valueRef.current = value;
  /** true = se muestra el lienzo (firmando); false = se muestra la firma ya guardada. */
  const [editing, setEditing] = useState(!value);
  const [error, setError] = useState<string | null>(null);
  const { url } = useMediaUrl(editing ? undefined : value?.mediaId);

  // Ajusta la resolución del canvas a la pantalla (nitidez en pantallas retina). Solo al abrir el lienzo:
  // cambiar el tamaño del canvas lo borra, por eso no depende del valor.
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !editing) return;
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
  }, [editing]);

  // Si desde fuera se vacía el campo (p. ej. "Llenar otro" o "Descartar"), limpia el lienzo.
  useEffect(() => {
    if (value) return;
    const c = canvasRef.current;
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    dirty.current = false;
    setEditing(true);
  }, [value]);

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
    const current = valueRef.current;
    if (current) await removeMedia(current.mediaId);
    onChange(null);
    setEditing(true);
  };

  return (
    <div id={id} tabIndex={-1}>
      {editing ? (
        <canvas
          ref={canvasRef}
          aria-label="Área para firmar"
          className={`h-40 w-full touch-none rounded-lg border bg-white ${invalid ? 'border-red-500' : 'border-slate-300'}`}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={() => void end()}
          onPointerCancel={() => void end()}
        />
      ) : (
        <div className="rounded-lg border border-slate-300 bg-white p-2">
          {url ? <img src={url} alt="Firma capturada" className="h-32 w-full object-contain" /> : <p className="py-10 text-center text-sm text-slate-500">Cargando firma…</p>}
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {editing ? (
          <>
            <Button onClick={() => void clear()}>Borrar</Button>
            {value && <Button onClick={() => setEditing(false)}>Listo</Button>}
            <span className="text-xs text-slate-500">{value ? 'Firma guardada; puedes seguir trazando.' : 'Firma dentro del recuadro; puedes levantar el dedo.'}</span>
          </>
        ) : (
          <Button onClick={() => void clear()}>Volver a firmar</Button>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
