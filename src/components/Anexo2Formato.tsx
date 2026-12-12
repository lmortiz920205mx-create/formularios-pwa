import { useEffect, useState, type CSSProperties } from 'react';
import { ANEXO2_MARCAS, ANEXO2_PAGINAS, ANEXO2_TEXTOS, type TextoPos } from '../data/anexo2Layout.ts';
import { anexo2Llenado } from '../lib/anexo2Formato.ts';
import type { FormValues } from '../types.ts';

const BASE = import.meta.env.BASE_URL;
const ANCHO_PX = 816; // 8.5 in a 96 dpi
/** Filas de encabezado que el formato repite en cada hoja (proceso y órgano). */
const ENCABEZADO = new Set(['tipo_proceso', 'organo']);
/** Las respuestas van en Arial 8–9 como en generar.py; solo el encabezado conserva su tamaño. */
const maxSize = (k: string, fs: number) => (ENCABEZADO.has(k) ? fs : Math.min(fs, 9));

/** Letra que cabe: se reduce (hasta 5.5 pt) si el texto no entra en el espacio de la línea. */
function fitSize(text: string, width: number, max: number, lines = 1): number {
  const avg = 0.56; // ancho medio de un carácter en Arial, en "em"
  const fit = (width * lines * 0.97) / Math.max(1, text.length * avg);
  return Math.max(5.5, Math.min(max, Math.floor(fit * 4) / 4));
}

function Texto({ k, text }: { k: string; text: string }) {
  const p: TextoPos = ANEXO2_TEXTOS[k];
  const max = maxSize(k, p.fs);
  const font: CSSProperties = { fontFamily: 'Arial, Helvetica, "Liberation Sans", sans-serif', fontWeight: p.b ? 700 : 400, color: '#000' };
  if (p.cx !== undefined && p.cy !== undefined) {
    // Dos líneas: la primera empieza después de la etiqueta y la segunda en el margen (como el formato).
    const lh = p.cy - p.y;
    const width = p.x + p.w - p.cx;
    const fs = fitSize(text, (p.w + (p.cw ?? width)) / 2, max, 2);
    return (
      <div
        style={{
          ...font,
          position: 'absolute',
          left: `${p.cx}pt`,
          top: `${p.y + (p.h - lh) / 2}pt`,
          width: `${width}pt`,
          height: `${lh * 2}pt`,
          textIndent: `${p.x - p.cx + 1.5}pt`,
          lineHeight: `${lh}pt`,
          fontSize: `${fs}pt`,
          overflow: 'hidden',
          wordBreak: 'break-word',
        }}
      >
        {text}
      </div>
    );
  }
  return (
    <div
      style={{
        ...font,
        position: 'absolute',
        left: `${p.x + 1.5}pt`,
        top: `${p.y}pt`,
        width: `${p.w - 3}pt`,
        height: `${p.h}pt`,
        lineHeight: `${p.h}pt`,
        fontSize: `${fitSize(text, p.w - 3, max)}pt`,
        textAlign: p.al,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
      }}
    >
      {text}
    </div>
  );
}

/**
 * El Anexo 2 sobre su formato oficial (el de "Anexo 2 formato editable.xlsx"), en hojas carta.
 * En pantalla se reduce para caber; al imprimir sale a tamaño real y sin márgenes extra.
 */
export function Anexo2Formato({ values }: { values: FormValues }) {
  const { textos, marcas } = anexo2Llenado(values);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const fit = () => setZoom(Math.min(1, (window.innerWidth - 16) / ANCHO_PX));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  return (
    <>
      {Array.from({ length: ANEXO2_PAGINAS }, (_, p) => (
        <div key={p} className="anexo2-hoja" style={{ zoom } as CSSProperties}>
          <img src={`${BASE}anexo2/fondo-${p + 1}.svg`} alt="" className="absolute inset-0 h-full w-full" />
          {Object.entries(textos)
            .filter(([k]) => ANEXO2_TEXTOS[k].p === p || (p > 0 && ENCABEZADO.has(k)))
            .map(([k, t]) => (
              <Texto key={k} k={k} text={t} />
            ))}
          {marcas
            .filter((k) => ANEXO2_MARCAS[k].p === p)
            .map((k) => (
              <span
                key={k}
                style={{
                  position: 'absolute',
                  left: `${ANEXO2_MARCAS[k].cx}pt`,
                  top: `${ANEXO2_MARCAS[k].cy}pt`,
                  transform: 'translate(-50%, -50%)',
                  fontFamily: 'Arial, Helvetica, sans-serif',
                  fontWeight: 700,
                  fontSize: '10pt',
                  lineHeight: 1,
                }}
              >
                X
              </span>
            ))}
        </div>
      ))}
    </>
  );
}
