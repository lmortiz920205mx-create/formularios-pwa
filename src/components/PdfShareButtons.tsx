import { useEffect, useState } from 'react';
import { submissionPdf } from '../lib/pdf/documentos.ts';
import { downloadBlob } from '../lib/download.ts';
import { errorMessage } from '../lib/format.ts';
import { Button } from './ui.tsx';
import type { Submission } from '../types.ts';

/**
 * Genera el PDF en el teléfono (sin internet) y lo comparte con el menú del sistema (WhatsApp, correo, Drive…)
 * o lo descarga. Si el navegador pide un segundo toque para compartir (el PDF tardó), se avisa.
 */
export function PdfShareButtons({ sub, anexo2Tabla = false, autorizacion = false }: { sub: Submission; anexo2Tabla?: boolean; autorizacion?: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Si la respuesta cambia (se editó) o se cambia de vista, el PDF preparado ya no sirve.
  useEffect(() => {
    setFile(null);
    setMsg(null);
  }, [sub.id, sub.updatedAt, anexo2Tabla, autorizacion]);

  const canShareFiles = typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([''], 'x.pdf', { type: 'application/pdf' })] });

  const prepare = async (): Promise<File> => {
    if (file) return file;
    const pdf = await submissionPdf(sub, { anexo2Tabla, autorizacion });
    const f = new File([pdf.blob], pdf.filename, { type: 'application/pdf' });
    setFile(f);
    return f;
  };

  const run = async (action: 'share' | 'download') => {
    setError(null);
    setMsg(null);
    setBusy(true);
    let f: File;
    try {
      f = await prepare();
    } catch (e) {
      setError(`No se pudo generar el PDF: ${errorMessage(e)}`);
      setBusy(false);
      return;
    }
    setBusy(false);
    if (action === 'download') {
      downloadBlob(f.name, f);
      setMsg(`PDF descargado: ${f.name}`);
      return;
    }
    try {
      await navigator.share({ files: [f], title: f.name.replace(/\.pdf$/, '') });
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return; // cerró el menú
      if (e instanceof DOMException && e.name === 'NotAllowedError') {
        setMsg('El PDF ya está listo: toca otra vez "Compartir PDF".');
        return;
      }
      setError(`No se pudo compartir: ${errorMessage(e)}`);
    }
  };

  return (
    <div className="flex w-full flex-wrap items-center gap-2">
      {canShareFiles && (
        <Button variant="primary" disabled={busy} onClick={() => void run('share')}>
          {busy ? 'Generando PDF…' : 'Compartir PDF (WhatsApp…)'}
        </Button>
      )}
      <Button disabled={busy} onClick={() => void run('download')}>
        {busy && !canShareFiles ? 'Generando PDF…' : 'Descargar PDF'}
      </Button>
      {msg && <span className="text-xs text-green-700">{msg}</span>}
      {error && <span className="text-xs text-red-700">{error}</span>}
    </div>
  );
}
