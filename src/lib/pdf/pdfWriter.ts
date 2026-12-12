/**
 * Escritor mínimo de PDF: una imagen JPEG por hoja carta (612×792 pt). Sin dependencias.
 * Las hojas se dibujan antes en un canvas (ver canvasDoc.ts) y aquí solo se empaquetan.
 */

export interface PdfPage {
  /** Bytes de la imagen JPEG de la hoja completa. */
  jpeg: Uint8Array;
  width: number;
  height: number;
}

export const LETTER = { w: 612, h: 792 };

export function buildPdf(pages: PdfPage[], title = 'Documento'): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let pos = 0;
  const push = (b: Uint8Array) => {
    chunks.push(b);
    pos += b.length;
  };
  const text = (s: string) => push(enc.encode(s));
  const obj = (n: number, body: () => void) => {
    offsets[n] = pos;
    text(`${n} 0 obj\n`);
    body();
    text('\nendobj\n');
  };

  // 1 catálogo, 2 árbol de páginas, 3 info; por hoja: página, contenido e imagen.
  const pageObj = (i: number) => 4 + i * 3;
  const total = 3 + pages.length * 3;
  push(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a])); // %PDF-1.4 + binario

  obj(1, () => text('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => text(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${pageObj(i)} 0 R`).join(' ')}] >>`));
  // Título en UTF-16BE para que los acentos se vean bien en el visor.
  const hex = [...title].map((ch) => ch.charCodeAt(0).toString(16).padStart(4, '0')).join('');
  obj(3, () => text(`<< /Title <FEFF${hex}> /Producer (Formularios PWA) >>`));

  pages.forEach((p, i) => {
    const n = pageObj(i);
    const content = `q ${LETTER.w} 0 0 ${LETTER.h} 0 0 cm /Im0 Do Q`;
    obj(n, () =>
      text(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${LETTER.w} ${LETTER.h}] /Resources << /XObject << /Im0 ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`),
    );
    obj(n + 1, () => text(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
    obj(n + 2, () => {
      text(`<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`);
      push(p.jpeg);
      text('\nendstream');
    });
  });

  const xref = pos;
  text(`xref\n0 ${total + 1}\n0000000000 65535 f \n`);
  for (let n = 1; n <= total; n++) text(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`);
  text(`trailer\n<< /Size ${total + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  const out = new Uint8Array(pos);
  let o = 0;
  for (const c of chunks) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}
