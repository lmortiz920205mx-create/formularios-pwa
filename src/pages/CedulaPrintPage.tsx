import { useLiveQuery } from 'dexie-react-hooks';
import type { ReactNode } from 'react';
import { db } from '../storage/db.ts';
import { cedulaDeRespuesta, CROQUIS_ID, firmaOtroId, FOTOS_POR_PARADA, fotoParadaId, OTROS_INTEGRANTES, RESULTADOS } from '../data/cedulas.ts';
import { useMediaUrl } from '../hooks/useMediaUrl.ts';
import { isMediaRef } from '../lib/validation.ts';
import { goBack, navigate } from '../lib/router.ts';
import { formatDateTime } from '../lib/format.ts';
import { Button, EmptyState, Spinner } from '../components/ui.tsx';
import { PdfShareButtons } from '../components/PdfShareButtons.tsx';
import { CedulaFotosPanel } from '../components/CedulaFotosPanel.tsx';
import type { FormValues } from '../types.ts';

const BASE = import.meta.env.BASE_URL;

function MediaImg({ values, id, className, alt }: { values: FormValues; id: string; className: string; alt: string }) {
  const v = values[id];
  const { url } = useMediaUrl(isMediaRef(v) ? v.mediaId : undefined);
  return url ? <img src={url} alt={alt} className={className} /> : null;
}

const Th = ({ children, className = '' }: { children?: ReactNode; className?: string }) => (
  <th className={`border border-black px-1.5 py-1 text-left font-bold ${className}`}>{children}</th>
);
const Td = ({ children, className = '' }: { children?: ReactNode; className?: string }) => (
  <td className={`border border-black px-1.5 py-1 align-top ${className}`}>{children}</td>
);
const H = ({ children }: { children: ReactNode }) => <h3 className="mb-1.5 mt-4 text-[11pt] font-bold">{children}</h3>;

function Header() {
  return (
    <div className="mb-3 flex items-center justify-between">
      <img src={`${BASE}cedulas/logo-ine.png`} alt="INE" className="h-12" />
      <div className="text-right">
        <p className="text-[11pt] font-bold">CÉDULA DE PROGRAMACIÓN DE RECORRIDOS</p>
        <p className="text-[9pt] font-bold">14 Junta Distrital Ejecutiva Minatitlán</p>
      </div>
    </div>
  );
}

/** Cédula con el formato oficial, lista para imprimir o guardar como PDF desde el navegador. */
export function CedulaPrintPage({ submissionId }: { submissionId: string }) {
  const sub = useLiveQuery(() => db.submissions.get(submissionId).then((s) => s ?? null), [submissionId]);
  if (sub === undefined) return <Spinner label="Preparando cédula…" />;
  const c = sub ? cedulaDeRespuesta(sub.templateId, sub.values) : undefined;
  if (!sub || !c)
    return (
      <div className="p-6">
        <EmptyState title="No se encontró la cédula" action={<Button onClick={() => navigate('/responses')}>Volver</Button>} />
      </div>
    );

  const v = sub.values;
  const s = (id: string) => {
    const x = v[id];
    return x === undefined || x === null ? '' : String(x);
  };
  const integrantes: { nombre: string; cargo: string; asistencia: string }[] = [
    { nombre: s('tecnico_nombre') || c.tecnico, cargo: 'Técnico en Organización Electoral (TOE)', asistencia: s('tecnico_asistencia') },
    { nombre: s('vocal_nombre'), cargo: c.vocaliaNombre, asistencia: s('vocal_asistencia') },
    { nombre: s('consejero_nombre'), cargo: `Consejería Electoral (${c.consejeria})`, asistencia: s('consejero_asistencia') },
  ];
  for (let i = 1; i <= OTROS_INTEGRANTES; i++)
    integrantes.push({ nombre: s(`otro${i}_nombre`), cargo: s(`otro${i}_cargo`), asistencia: s(`otro${i}_asistencia`) });

  const fotosPorParada = c.paradas
    .map((_, i) => {
      const n = i + 1;
      const ids = Array.from({ length: FOTOS_POR_PARADA }, (_, k) => fotoParadaId(n, k + 1)).filter((id) => isMediaRef(v[id]));
      return { n, ids };
    })
    .filter((x) => x.ids.length > 0);

  const firmas = [
    { id: 'firma_tecnico', nombre: integrantes[0].nombre, cargo: 'Técnico en Organización Electoral (TOE)' },
    { id: 'firma_vocal', nombre: integrantes[1].nombre, cargo: c.vocaliaNombre },
    { id: 'firma_consejero', nombre: integrantes[2].nombre, cargo: `Consejería Electoral (${c.consejeria})` },
    // Acompañantes adicionales: su firma aparece cuando se capturó su nombre.
    ...Array.from({ length: OTROS_INTEGRANTES }, (_, k) => ({
      id: firmaOtroId(k + 1),
      nombre: integrantes[3 + k].nombre,
      cargo: integrantes[3 + k].cargo || 'Integrante del recorrido',
    })).filter((f) => f.nombre),
  ];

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
        <PdfShareButtons sub={sub} />
        <p className="w-full text-xs text-slate-500">“Compartir PDF” lo envía por WhatsApp u otra app; “Imprimir” usa el diálogo del navegador (tamaño Carta).</p>
      </div>

      <CedulaFotosPanel c={c} values={v} />

      <div className="cedula mx-auto bg-white text-[9.5pt] leading-snug text-black">
        {/* ---------- Hoja 1 ---------- */}
        <section className="cedula-page">
          <Header />
          <p className="mb-2 text-[11pt] font-bold">
            No. de Recorrido: <span className="underline">&nbsp;{c.no}&nbsp;</span>
          </p>

          <H>1. DATOS GENERALES DEL RECORRIDO</H>
          <table className="w-full border-collapse">
            <tbody>
              {[
                ['Municipio(s)', c.municipio],
                ['Fecha', c.fechaTexto],
                ['Hora de salida de la JDE', `${s('hora_salida')} hrs${c.enBlanco ? '' : ` (programada ${c.salida})`}`],
                ['Hora de conclusión', `${s('hora_conclusion')} hrs${c.enBlanco ? '' : ` (estimada ${c.regreso})`}`],
                ['Técnico en Organización Electoral (TOE)', integrantes[0].nombre],
                ['Camioneta', s('camioneta')],
                [c.enBlanco ? 'Ruta' : 'Ruta programada', `JDE → ${c.paradas.map((p, i) => `(${i + 1}) ${p.seccion} ${p.tipos}`).join(' → ')} → JDE`],
              ].map(([k, val]) => (
                <tr key={k}>
                  <Th className="w-[34%]">{k}</Th>
                  <Td>{val}</Td>
                </tr>
              ))}
            </tbody>
          </table>

          <H>2. INTEGRANTES DEL RECORRIDO</H>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <Th className="w-[50%]">Nombre</Th>
                <Th>Cargo</Th>
                <Th className="w-[16%]">Asistencia</Th>
              </tr>
            </thead>
            <tbody>
              {integrantes.map((x, i) => (
                <tr key={i} className="h-6">
                  <Td>{x.nombre}</Td>
                  <Td className="text-[8pt]">{x.cargo}</Td>
                  <Td className="text-center">{x.asistencia}</Td>
                </tr>
              ))}
            </tbody>
          </table>

          <H>3. SECCIONES Y CASILLAS PROGRAMADAS</H>
          <table className="w-full border-collapse text-[8pt]">
            <thead className="text-[8.5pt]">
              <tr>
                <Th className="w-[11%] text-center">Sección</Th>
                <Th className="w-[9%] text-center">Tipo de Casilla</Th>
                <Th className="w-[20%]">Ubicación Propuesta</Th>
                <Th>Domicilio (incluir manzanas)</Th>
                <Th className="w-[17%]">Resultado</Th>
              </tr>
            </thead>
            <tbody>
              {c.paradas.map((p, i) => {
                const n = i + 1;
                return (
                  <tr key={n} className="break-inside-avoid">
                    <Td className="text-center">
                      ({n}) {p.seccion}
                      {!c.enBlanco && (
                        <>
                          <br />
                          <span className="text-[7pt] text-slate-600">prog. {p.llegada}</span>
                        </>
                      )}
                    </Td>
                    <Td className="text-center">{p.tipos}</Td>
                    <Td>{p.ubicacion}</Td>
                    <Td>{p.domicilio}</Td>
                    <Td>
                      <b>{s(`parada_${n}`)}</b>
                      {s(`parada_${n}_hora`) && <> · {s(`parada_${n}_hora`)}</>}
                      {s(`parada_${n}_obs`) && <div>{s(`parada_${n}_obs`)}</div>}
                      {(() => {
                        const k = fotosPorParada.find((x) => x.n === n)?.ids.length ?? 0;
                        return k > 0 ? <div className="text-[7pt] text-slate-600">{k} foto{k === 1 ? '' : 's'} en anexo</div> : null;
                      })()}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-1">
            <b>Total de Casillas a Verificar:</b> <span className="font-bold underline">&nbsp;{c.totalCasillas}&nbsp;</span>{' '}
            <span className="text-[8.5pt]">
              (B: {c.desglose.B} C: {c.desglose.C} E: {c.desglose.E} S: {c.desglose.S} MECVA: {c.desglose.MECVA})
            </span>
          </p>

          {/* Las secciones 4 a 6 siguen a continuación (sin hoja nueva forzada) para no dejar espacios en blanco. */}
          <div className="break-inside-avoid">
            <H>4. CROQUIS O IMAGEN DE RUTA</H>
            {c.enBlanco ? (
              <MediaImg values={v} id={CROQUIS_ID} alt="Croquis del recorrido" className="mx-auto max-h-[70mm] max-w-full border border-slate-300 object-contain" />
            ) : (
              <img src={`${BASE}cedulas/croquis-${c.no}.jpg`} alt={`Croquis del recorrido ${c.no}`} className="mx-auto max-h-[70mm] border border-slate-300" />
            )}
          </div>
          <MediaImg values={v} id="foto_ruta" alt="Captura adicional de la ruta" className="mx-auto mt-2 max-h-[50mm] border border-slate-300" />
          <p className="mt-2">
            {!c.enBlanco && (
              <>
                <b>Distancia estimada:</b> <span className="underline">&nbsp;{c.km}&nbsp;</span> km{' '}
              </>
            )}
            {s('km_recorridos') && (
              <>
                {!c.enBlanco && '· '}
                <b>Distancia {c.enBlanco ? 'recorrida' : 'real'}:</b> <span className="underline">&nbsp;{s('km_recorridos')}&nbsp;</span> km
              </>
            )}
          </p>

          <H>5. RESULTADOS</H>
          <table className="w-full break-inside-avoid border-collapse">
            <thead>
              <tr>
                <Th className="w-[30%]">Aspecto Verificado</Th>
                <Th className="w-[8%] text-center">Sí</Th>
                <Th className="w-[8%] text-center">No</Th>
                <Th>Observaciones</Th>
              </tr>
            </thead>
            <tbody>
              {RESULTADOS.map((r) => (
                <tr key={r.id}>
                  <Td>{r.label}</Td>
                  <Td className="text-center font-bold">{s(`res_${r.id}`) === 'Sí' ? 'X' : ''}</Td>
                  <Td className="text-center font-bold">{s(`res_${r.id}`) === 'No' ? 'X' : ''}</Td>
                  <Td>{s(`res_${r.id}_obs`)}</Td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="break-inside-avoid">
            <H>6. OBSERVACIONES GENERALES</H>
            <div className="min-h-[14mm] whitespace-pre-wrap border-b border-black pb-1">{s('obs_generales')}</div>
          </div>
          <MediaImg values={v} id="foto_evidencia" alt="Foto de evidencia" className="mt-2 max-h-[45mm] border border-slate-300" />

          <div className="mt-6 grid grid-cols-3 gap-x-4 gap-y-6 break-inside-avoid text-center text-[8.5pt]">
            {firmas.map((f) => (
              <div key={f.id}>
                <div className="flex h-[22mm] items-end justify-center">
                  <MediaImg values={v} id={f.id} alt={`Firma ${f.cargo}`} className="max-h-[22mm] max-w-full" />
                </div>
                <div className="border-t border-black pt-1">
                  <p className="font-bold">{f.nombre || ' '}</p>
                  <p>{f.cargo}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[7pt] text-slate-500">
            Capturada {formatDateTime(sub.createdAt)}
            {sub.editedAt ? ` · editada ${formatDateTime(sub.editedAt)}` : ''} · ID {sub.id.slice(0, 8)}
          </p>
        </section>

        {/* ---------- Anexo fotográfico: una hoja por parada (solo las que tienen fotos) ---------- */}
        {fotosPorParada.map(({ n, ids }) => {
          const p = c.paradas[n - 1];
          const big = ids.length === 1;
          const stacked = ids.length === 2;
          return (
            <section key={n} className="cedula-page cedula-break">
              <Header />
              <p className="text-[10.5pt] font-bold">ANEXO FOTOGRÁFICO · Recorrido {c.no}</p>
              <p className="mb-2 text-[9.5pt]">
                <b>
                  ({n}) Sección {p.seccion} · Casilla {p.tipos}
                </b>{' '}
                · {p.ubicacion}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {ids.map((id) => (
                  <MediaImg
                    key={id}
                    values={v}
                    id={id}
                    alt={`Foto ${p.seccion} ${p.tipos}`}
                    className={`${big ? 'col-span-2 h-[200mm]' : stacked ? 'col-span-2 h-[104mm]' : 'h-[104mm]'} w-full border border-slate-300 bg-slate-50 object-contain`}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
