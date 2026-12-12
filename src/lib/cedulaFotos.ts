import type { CedulaRecorrido } from '../data/cedulasData.ts';
import { FOTOS_POR_PARADA, fotoParadaId } from '../data/cedulas.ts';
import { isMediaRef } from './validation.ts';
import { buildZip, safeName, type ZipEntry } from './zip.ts';
import type { FormValues, MediaRecord } from '../types.ts';

/** Una foto de una parada de la cédula. */
export interface FotoParada {
  /** Número de parada (1 = primera en la ruta). */
  n: number;
  k: number;
  seccion: string;
  tipos: string;
  ubicacion: string;
  mediaId: string;
}

/** Fotos agrupadas por sección electoral (una carpeta por sección). */
export interface GrupoSeccion {
  seccion: string;
  fotos: FotoParada[];
}

/** Fotos capturadas en la cédula, en orden de ruta, agrupadas por sección. */
export function fotosPorSeccion(c: CedulaRecorrido, values: FormValues): GrupoSeccion[] {
  const grupos = new Map<string, FotoParada[]>();
  c.paradas.forEach((p, i) => {
    const n = i + 1;
    for (let k = 1; k <= FOTOS_POR_PARADA; k++) {
      const v = values[fotoParadaId(n, k)];
      if (!isMediaRef(v)) continue;
      const lista = grupos.get(p.seccion) ?? [];
      lista.push({ n, k, seccion: p.seccion, tipos: p.tipos, ubicacion: p.ubicacion, mediaId: v.mediaId });
      grupos.set(p.seccion, lista);
    }
  });
  return [...grupos].map(([seccion, fotos]) => ({ seccion, fotos }));
}

const ext = (mime: string) => (mime.includes('png') ? 'png' : 'jpg');

/** Nombre de archivo de una foto, p. ej. "1446_E2_foto1.jpg". */
export const fotoFilename = (f: FotoParada, mime = 'image/jpeg') => `${safeName(`${f.seccion} ${f.tipos}`)}_foto${f.k}.${ext(mime)}`;

export const carpetaRecorrido = (c: CedulaRecorrido) => `Recorrido_${c.no}_${safeName(c.municipio.replace(/^\d+ /, ''))}_${c.fecha}`;

/**
 * ZIP con una carpeta por sección: Recorrido_25_Las_Choapas_2027-02-04/Seccion_1446/1446_E2_foto1.jpg.
 * `media` es el mapa mediaId → archivo guardado; las fotos que falten se omiten.
 */
export function zipFotos(c: CedulaRecorrido, grupos: GrupoSeccion[], media: Map<string, { data: Uint8Array; mime: string }>): Uint8Array {
  const raiz = carpetaRecorrido(c);
  const entries: ZipEntry[] = [];
  for (const g of grupos)
    for (const f of g.fotos) {
      const m = media.get(f.mediaId);
      if (m) entries.push({ path: `${raiz}/Seccion_${safeName(g.seccion)}/${fotoFilename(f, m.mime)}`, data: m.data });
    }
  return buildZip(entries);
}

/** Lee los archivos de las fotos desde IndexedDB como bytes. */
export async function leerMedia(records: (MediaRecord | undefined)[]): Promise<Map<string, { data: Uint8Array; mime: string; blob: Blob }>> {
  const out = new Map<string, { data: Uint8Array; mime: string; blob: Blob }>();
  for (const r of records) if (r) out.set(r.id, { data: new Uint8Array(await r.blob.arrayBuffer()), mime: r.mime, blob: r.blob });
  return out;
}
