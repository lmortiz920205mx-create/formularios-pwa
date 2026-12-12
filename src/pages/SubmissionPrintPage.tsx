import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Anexo2Formato } from '../components/Anexo2Formato.tsx';
import { db } from '../storage/db.ts';
import { ANEXO2_ID } from '../data/anexo2.ts';
import { useMediaUrl } from '../hooks/useMediaUrl.ts';
import { isMediaRef } from '../lib/validation.ts';
import { bySection, submissionSubtitle, valueText } from '../lib/submissionText.ts';
import { goBack, navigate } from '../lib/router.ts';
import { formatDateTime } from '../lib/format.ts';
import { Button, EmptyState, Spinner } from '../components/ui.tsx';
import { PdfShareButtons } from '../components/PdfShareButtons.tsx';


const BASE = import.meta.env.BASE_URL;

function Media({ mediaId, alt, signature }: { mediaId: string; alt: string; signature: boolean }) {
  const { url, missing } = useMediaUrl(mediaId);
  if (missing) return <span className="text-slate-500">Archivo no disponible</span>;
  if (!url) return null;
  return <img src={url} alt={alt} className={signature ? 'max-h-[22mm] max-w-[70mm]' : 'max-h-[70mm] max-w-full border border-slate-300'} />;
}

/** Cualquier respuesta (p. ej. Anexo 2) en formato imprimible, para guardar como PDF desde el navegador. */
export function SubmissionPrintPage({ submissionId }: { submissionId: string }) {
  const sub = useLiveQuery(() => db.submissions.get(submissionId).then((s) => s ?? null), [submissionId]);
  /** Anexo 2: formato oficial (por defecto) o tabla simple. */
  const [vista, setVista] = useState<'formato' | 'tabla'>('formato');
  if (sub === undefined) return <Spinner label="Preparando documento…" />;
  if (!sub)
    return (
      <div className="p-6">
        <EmptyState title="No se encontró la respuesta" action={<Button onClick={() => navigate('/responses')}>Volver</Button>} />
      </div>
    );

  const sections = bySection(sub.fieldsSnapshot);
  const esAnexo2 = sub.templateId === ANEXO2_ID;
  const sub2 = submissionSubtitle(sub);

  return (
    <div className="bg-slate-200 print:bg-white">
      <div className="no-print sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-slate-300 bg-white px-4 py-2">
        <Button variant="primary" onClick={() => window.print()}>
          Imprimir
        </Button>
        <Button onClick={() => navigate(`/edit/${sub.id}`)}>Editar</Button>
        <Button variant="ghost" onClick={() => goBack('/responses')}>
          Volver
        </Button>
        {esAnexo2 && (
          <Button variant="ghost" onClick={() => setVista(vista === 'formato' ? 'tabla' : 'formato')}>
            {vista === 'formato' ? 'Ver como tabla' : 'Ver formato oficial'}
          </Button>
        )}
        <PdfShareButtons sub={sub} anexo2Tabla={esAnexo2 && vista === 'tabla'} />
        <p className="w-full text-xs text-slate-500">“Compartir PDF” lo envía por WhatsApp u otra app. Para imprimir: en el diálogo de impresión elige “Guardar como PDF”, tamaño Carta{esAnexo2 && vista === 'formato' ? ' y márgenes “Ninguno” si aparece la opción' : ''}.</p>
      </div>

      {esAnexo2 && vista === 'formato' ? (
        <div className="py-2 print:py-0">
          <Anexo2Formato values={sub.values} />
        </div>
      ) : (

      <div className="cedula mx-auto bg-white text-[8.5pt] leading-tight text-black">
        <section className="cedula-page">
          <div className="mb-3 flex items-center justify-between gap-4 border-b-2 border-black pb-2">
            <img src={`${BASE}cedulas/logo-ine.png`} alt="INE" className="h-11" />
            <div className="text-right">
              <p className="text-[11pt] font-bold uppercase">{sub.templateName}</p>
              {sub2 && <p className="text-[9pt] font-bold">{sub2}</p>}
            </div>
          </div>

          {sections.map((s, i) => (
            <div key={i} className="mb-2">
              {s.title && <h3 className="mb-1 break-after-avoid bg-slate-200 px-1.5 py-0.5 text-[9.5pt] font-bold uppercase print:bg-slate-200">{s.title}</h3>}
              <table className="w-full border-collapse">
                <tbody>
                  {s.fields.map((f) => {
                    const v = sub.values[f.id];
                    const media = (f.type === 'photo' || f.type === 'signature') && isMediaRef(v);
                    return (
                      <tr key={f.id} className="break-inside-avoid">
                        <th className="w-[46%] border border-slate-400 px-1.5 py-0.5 text-left align-top font-normal text-slate-700">{f.label}</th>
                        <td className="border border-slate-400 px-1.5 py-0.5 align-top font-medium">
                          {media ? <Media mediaId={(v as { mediaId: string }).mediaId} alt={f.label} signature={f.type === 'signature'} /> : valueText(f, sub.values)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}

          <p className="mt-4 text-[7pt] text-slate-500">
            Capturada {formatDateTime(sub.createdAt)}
            {sub.editedAt ? ` · editada ${formatDateTime(sub.editedAt)}` : ''} · plantilla v{sub.templateVersion} · ID {sub.id.slice(0, 8)}
          </p>
        </section>
      </div>
      )}
    </div>
  );
}
