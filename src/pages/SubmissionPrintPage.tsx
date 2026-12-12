import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Anexo2Formato } from '../components/Anexo2Formato.tsx';
import { db } from '../storage/db.ts';
import { ANEXO2_ID } from '../data/anexo2.ts';
import { useMediaUrl } from '../hooks/useMediaUrl.ts';
import { describeSelection, formatQuantity, isMediaRef, isQuantity } from '../lib/validation.ts';
import { goBack, navigate } from '../lib/router.ts';
import { formatDateTime } from '../lib/format.ts';
import { Button, EmptyState, Spinner } from '../components/ui.tsx';
import type { FormField, FormValues, Submission } from '../types.ts';

const BASE = import.meta.env.BASE_URL;

function Media({ mediaId, alt, signature }: { mediaId: string; alt: string; signature: boolean }) {
  const { url, missing } = useMediaUrl(mediaId);
  if (missing) return <span className="text-slate-500">Archivo no disponible</span>;
  if (!url) return null;
  return <img src={url} alt={alt} className={signature ? 'max-h-[22mm] max-w-[70mm]' : 'max-h-[70mm] max-w-full border border-slate-300'} />;
}

function valueText(f: FormField, values: FormValues): string {
  const v = values[f.id];
  if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) return '—';
  if (Array.isArray(v) || f.type === 'select') return describeSelection(f, values).join(', ');
  if (isQuantity(v)) return formatQuantity(v);
  if (f.type === 'date' && typeof v === 'string') return v.split('-').reverse().join('/');
  return String(v);
}

/** Agrupa los campos por sección (título) para imprimir una tabla por bloque. */
function bySection(fields: FormField[]): { title?: string; fields: FormField[] }[] {
  const out: { title?: string; fields: FormField[] }[] = [{ fields: [] }];
  for (const f of fields) {
    if (f.type === 'section') out.push({ title: f.label, fields: [] });
    else out[out.length - 1].fields.push(f);
  }
  return out.filter((s) => s.fields.length > 0);
}

/** Datos que identifican la respuesta en el encabezado (para el Anexo 2: sección, fecha y casilla). */
function subtitle(s: Submission): string | null {
  if (s.templateId !== ANEXO2_ID) return null;
  const f = (id: string) => s.fieldsSnapshot.find((x) => x.id === id);
  const parts = [
    f('seccion_electoral') && `Sección ${valueText(f('seccion_electoral')!, s.values)}`,
    f('tipo_casilla') && valueText(f('tipo_casilla')!, s.values),
    f('fecha') && valueText(f('fecha')!, s.values),
  ].filter((x): x is string => Boolean(x) && !x!.endsWith('—'));
  return parts.length ? parts.join(' · ') : null;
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
  const sub2 = subtitle(sub);

  return (
    <div className="bg-slate-200 print:bg-white">
      <div className="no-print sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-slate-300 bg-white px-4 py-2">
        <Button variant="primary" onClick={() => window.print()}>
          Imprimir / Guardar PDF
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
        <p className="w-full text-xs text-slate-500">En el diálogo de impresión elige “Guardar como PDF”, tamaño Carta{esAnexo2 && vista === 'formato' ? ' y márgenes “Ninguno” si aparece la opción' : ''}.</p>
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
