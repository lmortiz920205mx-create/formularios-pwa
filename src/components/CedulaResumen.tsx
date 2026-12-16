import { kmAlcance } from '../data/cedulas.ts';
import type { CedulaRecorrido } from '../data/cedulasData.ts';

/** Datos ya programados de la cédula (los mismos del Word): solo lectura, arriba del formulario. */
export function CedulaResumen({ c }: { c: CedulaRecorrido }) {
  const filas: [string, string][] = [
    ['No. de recorrido', String(c.no)],
    ['Municipio', c.municipio],
    ['Fecha', c.fechaTexto],
    ['Técnico en Organización Electoral (TOE)', c.tecnico],
    ['Integrantes programados', `${c.vocaliaNombre} · Consejería Electoral (${c.consejeria})`],
    ['Salida / regreso programados', `${c.salida}${c.salidaDe ? ` (desde ${c.salidaDe})` : ''} / ${c.regreso}${c.regresoA ? ` (en ${c.regresoA})` : ''} hrs`],
    ['Distancia estimada', `${c.km} km (${kmAlcance(c)})`],
    [
      'Casillas a verificar',
      `${c.totalCasillas} (B: ${c.desglose.B} C: ${c.desglose.C} E: ${c.desglose.E} S: ${c.desglose.S} MECVA: ${c.desglose.MECVA})`,
    ],
  ];
  return (
    <details className="card text-sm" open>
      <summary className="cursor-pointer font-semibold text-blue-800">Datos programados (ya incluidos en la cédula)</summary>
      <dl className="mt-2 grid grid-cols-[auto,1fr] gap-x-3 gap-y-1">
        {filas.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-slate-500">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-slate-500">Ruta programada</p>
      <ol className="mt-1 space-y-0.5">
        {c.paradas.map((p, i) => (
          <li key={i}>
            <span className="font-medium">
              ({i + 1}) {p.seccion} {p.tipos}
            </span>{' '}
            <span className="text-slate-600">{p.ubicacion}</span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-slate-500">
        Ya vienen llenas las horas de salida y conclusión, la distancia y el técnico; solo cámbialas si fueron distintas. Falta capturar: camioneta, asistencia, nombres de vocalía y consejería,
        resultado de cada parada, resultados, observaciones y firmas.
      </p>
    </details>
  );
}
