import { useEffect, useMemo, useState } from 'react';
import { db } from '../storage/db.ts';
import type { CedulaRecorrido } from '../data/cedulasData.ts';
import { carpetaRecorrido, fotoFilename, fotosPorSeccion, leerMedia, zipFotos, type GrupoSeccion } from '../lib/cedulaFotos.ts';
import { downloadBlob } from '../lib/download.ts';
import { errorMessage } from '../lib/format.ts';
import { Button, ErrorBox } from './ui.tsx';
import type { FormValues } from '../types.ts';

type Media = Map<string, { data: Uint8Array; mime: string; blob: Blob }>;

/**
 * Acciones con las fotos de la cédula (no se imprimen):
 * - ZIP con una carpeta por sección, para guardarlas en el teléfono o la computadora.
 * - Compartir por sección con el menú del teléfono (WhatsApp, correo, Drive…).
 */
export function CedulaFotosPanel({ c, values }: { c: CedulaRecorrido; values: FormValues }) {
  const grupos = useMemo(() => fotosPorSeccion(c, values), [c, values]);
  const total = grupos.reduce((n, g) => n + g.fotos.length, 0);
  // Se cargan antes de tocar "Compartir": el navegador solo permite compartir justo después del toque.
  const [media, setMedia] = useState<Media | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const ids = grupos.flatMap((g) => g.fotos.map((f) => f.mediaId));
    db.media
      .bulkGet(ids)
      .then(leerMedia)
      .then((m) => !cancelled && setMedia(m))
      .catch((e) => !cancelled && setError(`No se pudieron leer las fotos: ${errorMessage(e)}`));
    return () => {
      cancelled = true;
    };
  }, [grupos]);

  if (total === 0) return null;

  const archivos = (g: GrupoSeccion): File[] =>
    g.fotos.flatMap((f) => {
      const m = media?.get(f.mediaId);
      return m ? [new File([m.blob], fotoFilename(f, m.mime), { type: m.mime })] : [];
    });

  const puedeCompartir = (files: File[]) => typeof navigator.canShare === 'function' && navigator.canShare({ files });

  const descargarZip = () => {
    if (!media) return;
    setError(null);
    try {
      downloadBlob(`${carpetaRecorrido(c)}_fotos.zip`, zipFotos(c, grupos, media), 'application/zip');
      setMsg('ZIP descargado. Al abrirlo verás una carpeta por sección.');
    } catch (e) {
      setError(`No se pudo crear el ZIP: ${errorMessage(e)}`);
    }
  };

  const compartir = async (files: File[], titulo: string) => {
    setError(null);
    setMsg(null);
    try {
      await navigator.share({ files, title: titulo, text: titulo });
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return; // el usuario cerró el menú
      setError(`No se pudieron compartir: ${errorMessage(e)}`);
    }
  };

  const todas = grupos.flatMap(archivos);
  const titulo = (g?: GrupoSeccion) =>
    `Recorrido ${c.no} · ${c.municipio.replace(/^\d+ /, '')} · ${c.fecha.split('-').reverse().join('/')}${g ? ` · Sección ${g.seccion}` : ''}`;

  return (
    <div className="no-print mx-auto max-w-[216mm] space-y-2 bg-white px-4 py-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <p className="flex-1 font-semibold">
          Fotos de las secciones: {total} en {grupos.length} sección{grupos.length === 1 ? '' : 'es'}
        </p>
        <Button disabled={!media} onClick={descargarZip}>
          ⬇ Descargar ZIP (carpeta por sección)
        </Button>
        {media && puedeCompartir(todas) && (
          <Button variant="primary" onClick={() => void compartir(todas, titulo())}>
            Compartir todas
          </Button>
        )}
      </div>
      <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
        {grupos.map((g) => {
          const files = archivos(g);
          return (
            <li key={g.seccion} className="flex flex-wrap items-center gap-2 px-3 py-2">
              <span className="flex-1">
                <b>Sección {g.seccion}</b> · {g.fotos.length} foto{g.fotos.length === 1 ? '' : 's'}{' '}
                <span className="text-slate-500">({[...new Set(g.fotos.map((f) => f.tipos))].join(' / ')})</span>
              </span>
              {media && puedeCompartir(files) ? (
                <Button onClick={() => void compartir(files, titulo(g))}>Compartir (WhatsApp…)</Button>
              ) : null}
            </li>
          );
        })}
      </ul>
      {media && !puedeCompartir(todas) && (
        <p className="text-xs text-slate-500">Este navegador no permite compartir archivos; usa el ZIP o abre la app en el teléfono.</p>
      )}
      <p className="text-xs text-slate-500">
        Al compartir se abre el menú del teléfono: elige WhatsApp y el contacto o grupo. Por seguridad, una página web no puede enviar fotos directo a un número.
      </p>
      {msg && <p className="text-xs text-green-700">{msg}</p>}
      {error && <ErrorBox>{error}</ErrorBox>}
    </div>
  );
}
