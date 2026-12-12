import { LETTER, type PdfPage } from './pdfWriter.ts';

/**
 * Motor de dibujo para generar PDF en el teléfono, sin internet ni dependencias:
 * cada hoja carta es un canvas (unidades en puntos) y luego se empaqueta como JPEG en el PDF.
 * Controla los saltos de hoja: las filas de tabla no se parten y su encabezado se repite.
 */

/** Píxeles por punto: 2.5 ≈ 180 dpi, nítido al imprimir y ligero para WhatsApp. */
export const PX_PER_PT = 2.5;
export const FONT = 'Arial, Helvetica, "Liberation Sans", Roboto, sans-serif';

export type Img = HTMLImageElement | ImageBitmap | HTMLCanvasElement;

export interface Cell {
  text?: string;
  /** Segunda línea pequeña en gris (p. ej. hora programada). */
  sub?: string;
  bold?: boolean;
  align?: 'left' | 'center' | 'right';
  size?: number;
  color?: string;
  fill?: string;
  image?: Img | null;
  /** Altura máxima de la imagen en la celda (pt). */
  imageMaxH?: number;
}

export interface TableSpec {
  /** Anchos de columna como fracción del ancho útil (suman 1). */
  cols: number[];
  header?: Cell[];
  rows: Cell[][];
  size?: number;
  /** Altura mínima de fila (pt). */
  minRow?: number;
  headerFill?: string;
}

const imgSize = (img: Img) =>
  img instanceof HTMLImageElement ? { w: img.naturalWidth || img.width, h: img.naturalHeight || img.height } : { w: img.width, h: img.height };

export class CanvasDoc {
  readonly pages: HTMLCanvasElement[] = [];
  ctx!: CanvasRenderingContext2D;
  /** Posición vertical actual (pt). */
  y = 0;
  readonly margin = { l: 34, r: 34, t: 30, b: 30 };
  /** Dibuja el encabezado de cada hoja nueva; debe dejar `y` debajo de él. */
  onNewPage?: (doc: CanvasDoc) => void;

  get left() {
    return this.margin.l;
  }
  get width() {
    return LETTER.w - this.margin.l - this.margin.r;
  }
  get bottom() {
    return LETTER.h - this.margin.b;
  }
  get remaining() {
    return this.bottom - this.y;
  }

  newPage(withHeader = true): void {
    const c = document.createElement('canvas');
    c.width = Math.round(LETTER.w * PX_PER_PT);
    c.height = Math.round(LETTER.h * PX_PER_PT);
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('El navegador no permitió dibujar el PDF.');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.scale(PX_PER_PT, PX_PER_PT);
    ctx.textBaseline = 'top';
    this.pages.push(c);
    this.ctx = ctx;
    this.y = this.margin.t;
    if (withHeader) this.onNewPage?.(this);
  }

  /** Salta de hoja si no caben `h` puntos más. */
  ensure(h: number): void {
    if (!this.pages.length || this.y + h > this.bottom) this.newPage();
  }

  font(size: number, bold = false): void {
    this.ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  }

  /** Parte un texto en líneas que caben en `width` (respeta saltos de línea y corta palabras muy largas). */
  wrap(text: string, width: number, size: number, bold = false): string[] {
    this.font(size, bold);
    const out: string[] = [];
    for (const para of text.split(/\r?\n/)) {
      let line = '';
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const test = line ? `${line} ${word}` : word;
        if (this.ctx.measureText(test).width <= width) {
          line = test;
          continue;
        }
        if (line) out.push(line);
        // Palabra más larga que la línea: se corta por caracteres.
        let w = word;
        while (this.ctx.measureText(w).width > width && w.length > 1) {
          let n = w.length - 1;
          while (n > 1 && this.ctx.measureText(w.slice(0, n)).width > width) n--;
          out.push(w.slice(0, n));
          w = w.slice(n);
        }
        line = w;
      }
      out.push(line);
    }
    return out;
  }

  textAt(s: string, x: number, y: number, size: number, opts: { bold?: boolean; color?: string; align?: 'left' | 'center' | 'right' } = {}): void {
    this.font(size, opts.bold);
    this.ctx.fillStyle = opts.color ?? '#000';
    this.ctx.textAlign = opts.align ?? 'left';
    this.ctx.fillText(s, x, y);
    this.ctx.textAlign = 'left';
  }

  space(h: number): void {
    this.y += h;
  }

  /** Título de sección (no se queda solo al final de una hoja: pide espacio para lo que sigue). */
  heading(text: string, size = 10.5, keepWith = 40): void {
    this.ensure(size * 1.6 + keepWith);
    this.y += 7;
    this.textAt(text, this.left, this.y, size, { bold: true });
    this.y += size * 1.35;
  }

  /** Párrafo con salto de hoja por línea. */
  paragraph(text: string, size = 9, opts: { bold?: boolean; color?: string; indent?: number } = {}): void {
    const lh = size * 1.3;
    for (const line of this.wrap(text, this.width - (opts.indent ?? 0), size, opts.bold)) {
      this.ensure(lh);
      this.textAt(line, this.left + (opts.indent ?? 0), this.y, size, opts);
      this.y += lh;
    }
  }

  /** Dibuja una imagen ajustada (sin deformar) dentro de la caja x,y,w,h. */
  imageFit(img: Img, x: number, y: number, w: number, h: number, align: 'center' | 'left' = 'center'): { w: number; h: number } {
    const s = imgSize(img);
    const k = Math.min(w / s.w, h / s.h);
    const dw = s.w * k;
    const dh = s.h * k;
    const dx = align === 'center' ? x + (w - dw) / 2 : x;
    this.ctx.drawImage(img, dx, y + (h - dh) / 2, dw, dh);
    return { w: dw, h: dh };
  }

  /** Imagen en el flujo del documento, centrada, con altura máxima. */
  image(img: Img, maxH: number, maxW = this.width, border = true): void {
    const s = imgSize(img);
    const k = Math.min(maxW / s.w, maxH / s.h);
    const w = s.w * k;
    const h = s.h * k;
    this.ensure(h + 4);
    const x = this.left + (this.width - w) / 2;
    this.ctx.drawImage(img, x, this.y, w, h);
    if (border) {
      this.ctx.strokeStyle = '#cbd5e1';
      this.ctx.lineWidth = 0.6;
      this.ctx.strokeRect(x, this.y, w, h);
    }
    this.y += h + 4;
  }

  private cellHeight(cell: Cell, w: number, size: number): number {
    const pad = 3;
    let h = 0;
    if (cell.image) {
      const s = imgSize(cell.image);
      const maxH = cell.imageMaxH ?? 60;
      h = Math.min(maxH, (s.h * (w - 2 * pad)) / s.w);
    }
    const fs = cell.size ?? size;
    if (cell.text) h += this.wrap(cell.text, w - 2 * pad, fs, cell.bold).length * fs * 1.22;
    if (cell.sub) h += this.wrap(cell.sub, w - 2 * pad, fs * 0.82).length * fs * 0.82 * 1.22;
    return h + 2 * pad;
  }

  private drawRow(cells: Cell[], widths: number[], h: number, size: number): void {
    const pad = 3;
    let x = this.left;
    const ctx = this.ctx;
    cells.forEach((cell, i) => {
      const w = widths[i];
      if (cell.fill) {
        ctx.fillStyle = cell.fill;
        ctx.fillRect(x, this.y, w, h);
      }
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 0.6;
      ctx.strokeRect(x, this.y, w, h);
      let cy = this.y + pad;
      if (cell.image) {
        const s = imgSize(cell.image);
        const ih = Math.min(cell.imageMaxH ?? 60, (s.h * (w - 2 * pad)) / s.w);
        this.imageFit(cell.image, x + pad, cy, w - 2 * pad, ih, cell.align === 'center' ? 'center' : 'left');
        cy += ih;
      }
      const fs = cell.size ?? size;
      const tx = cell.align === 'center' ? x + w / 2 : cell.align === 'right' ? x + w - pad : x + pad;
      if (cell.text)
        for (const line of this.wrap(cell.text, w - 2 * pad, fs, cell.bold)) {
          this.textAt(line, tx, cy, fs, { bold: cell.bold, color: cell.color, align: cell.align });
          cy += fs * 1.22;
        }
      if (cell.sub)
        for (const line of this.wrap(cell.sub, w - 2 * pad, fs * 0.82)) {
          this.textAt(line, tx, cy, fs * 0.82, { color: '#475569', align: cell.align });
          cy += fs * 0.82 * 1.22;
        }
      x += w;
    });
    this.y += h;
  }

  /** Tabla con bordes: una fila nunca se parte entre hojas y el encabezado se repite en la hoja nueva. */
  table(spec: TableSpec): void {
    const size = spec.size ?? 9;
    const widths = spec.cols.map((f) => f * this.width);
    const header = spec.header?.map((c) => ({ bold: true, fill: spec.headerFill, ...c }));
    const hh = header ? Math.max(spec.minRow ?? 0, ...header.map((c, i) => this.cellHeight(c, widths[i], size))) : 0;
    const rowH = (r: Cell[]) => Math.max(spec.minRow ?? 0, ...r.map((c, i) => this.cellHeight(c, widths[i], size)));
    const first = spec.rows[0] ? rowH(spec.rows[0]) : 0;
    this.ensure(hh + first);
    if (header) this.drawRow(header, widths, hh, size);
    for (const r of spec.rows) {
      const h = rowH(r);
      if (this.y + h > this.bottom) {
        this.newPage();
        if (header) this.drawRow(header, widths, hh, size);
      }
      this.drawRow(r, widths, h, size);
    }
  }

  /** Convierte cada hoja a JPEG para el PDF. */
  async toPdfPages(quality = 0.82): Promise<PdfPage[]> {
    const out: PdfPage[] = [];
    for (const c of this.pages) {
      const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/jpeg', quality));
      if (!blob) throw new Error('No se pudo generar la imagen de la hoja.');
      out.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), width: c.width, height: c.height });
    }
    return out;
  }
}

/** Carga una imagen desde una URL de la app (logo, croquis, fondos). */
export function loadImageUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${url}`));
    img.src = url;
  });
}

/** Carga una imagen guardada (foto o firma) desde su Blob. */
export async function loadImageBlob(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImageUrl(url);
    await img.decode().catch(() => undefined);
    return img;
  } finally {
    // Ya decodificada, la imagen sigue disponible para drawImage.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}
