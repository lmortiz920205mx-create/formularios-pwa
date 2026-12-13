import { ANEXO2_ID } from '../../data/anexo2.ts';
import { ANEXO2_MARCAS, ANEXO2_PAGINAS, ANEXO2_TEXTOS } from '../../data/anexo2Layout.ts';
import { cedulaDeRespuesta, CROQUIS_ID, firmaOtroId, FOTOS_POR_PARADA, fotoParadaId, OTROS_INTEGRANTES, RESULTADOS, type CedulaVista } from '../../data/cedulas.ts';
import { mediaRepo } from '../../storage/mediaRepo.ts';
import { anexo2Llenado, ENCABEZADO, fitSize, maxSize } from '../anexo2Formato.ts';
import { bySection, submissionSubtitle, valueText } from '../submissionText.ts';
import { isMediaRef } from '../validation.ts';
import { formatDateTime } from '../format.ts';
import { safeName } from '../zip.ts';
import { CanvasDoc, FONT, loadImageBlob, loadImageUrl, PX_PER_PT, type Cell, type Img } from './canvasDoc.ts';
import { buildPdf, LETTER } from './pdfWriter.ts';
import type { FormValues, Submission } from '../../types.ts';

/**
 * PDF de una respuesta generado en el teléfono (mismo contenido que la vista imprimible),
 * para compartirlo por WhatsApp o descargarlo sin pasar por el diálogo de impresión.
 */
export interface PdfFile {
  blob: Blob;
  filename: string;
  title: string;
}

const BASE = import.meta.env.BASE_URL;

async function mediaImg(values: FormValues, id: string): Promise<Img | null> {
  const v = values[id];
  if (!isMediaRef(v)) return null;
  const m = await mediaRepo.get(v.mediaId).catch(() => undefined);
  return m ? loadImageBlob(m.blob).catch(() => null) : null;
}

async function finish(doc: CanvasDoc, title: string, filename: string): Promise<PdfFile> {
  const bytes = buildPdf(await doc.toPdfPages(), title);
  return { blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }), filename, title };
}

/** Encabezado con logo del INE y título a la derecha. */
function header(doc: CanvasDoc, logo: Img | null, title: string, subtitle?: string | null): void {
  if (logo) doc.imageFit(logo, doc.left, doc.y, 90, 30, 'left');
  const right = doc.left + doc.width;
  doc.textAt(title, right, doc.y + 4, 10.5, { bold: true, align: 'right' });
  if (subtitle) doc.textAt(subtitle, right, doc.y + 18, 8.5, { bold: true, align: 'right' });
  doc.y += 38;
}

// ---------------------------------------------------------------- Anexo 2 (formato oficial)

async function anexo2Pdf(sub: Submission): Promise<PdfFile> {
  const { textos, marcas } = anexo2Llenado(sub.values);
  const doc = new CanvasDoc();
  for (let p = 0; p < ANEXO2_PAGINAS; p++) {
    doc.newPage(false);
    const ctx = doc.ctx;
    const fondo = await loadImageUrl(`${BASE}anexo2/fondo-${p + 1}.svg`);
    ctx.drawImage(fondo, 0, 0, LETTER.w, LETTER.h);
    ctx.fillStyle = '#000';
    for (const [k, text] of Object.entries(textos)) {
      const pos = ANEXO2_TEXTOS[k];
      if (pos.p !== p && !(p > 0 && ENCABEZADO.has(k))) continue;
      const max = maxSize(k, pos.fs);
      ctx.save();
      ctx.textBaseline = 'middle';
      if (pos.cx !== undefined && pos.cy !== undefined) {
        // Dos líneas: la primera después de la etiqueta, la segunda desde el margen.
        const lh = pos.cy - pos.y;
        const fs = fitSize(text, (pos.w + (pos.cw ?? pos.w)) / 2, max, 2);
        const first = doc.wrap(text, pos.x + pos.w - (pos.x + 1.5), fs, pos.b);
        const firstLine = first[0] ?? '';
        const rest = text.slice(text.indexOf(firstLine) + firstLine.length).trim();
        const second = rest ? doc.wrap(rest, pos.x + pos.w - pos.cx, fs, pos.b)[0] ?? '' : '';
        ctx.font = `${pos.b ? 'bold ' : ''}${fs}px ${FONT}`;
        ctx.fillText(firstLine, pos.x + 1.5, pos.y + pos.h / 2);
        if (second) ctx.fillText(second, pos.cx, pos.y + pos.h / 2 + lh);
      } else {
        const fs = fitSize(text, pos.w - 3, max);
        ctx.font = `${pos.b ? 'bold ' : ''}${fs}px ${FONT}`;
        ctx.beginPath();
        ctx.rect(pos.x, pos.y - 2, pos.w, pos.h + 4);
        ctx.clip();
        ctx.textAlign = pos.al === 'center' ? 'center' : 'left';
        ctx.fillText(text, pos.al === 'center' ? pos.x + pos.w / 2 : pos.x + 1.5, pos.y + pos.h / 2);
      }
      ctx.restore();
    }
    ctx.font = `bold 10px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const k of marcas) {
      const m = ANEXO2_MARCAS[k];
      if (m.p === p) ctx.fillText('X', m.cx, m.cy + 0.5);
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
  }
  const sec = safeName(valueText({ id: 'seccion_electoral', type: 'text', label: '', required: false }, sub.values).replace('—', '')) || 'S0';
  const mz = safeName(valueText({ id: 'manzana_electoral', type: 'text', label: '', required: false }, sub.values).replace('—', '')) || 'Mz';
  return finish(doc, `Anexo 2 · Sección ${sec}`, `Anexo2_Sec${sec}_Mz${mz}.pdf`);
}

// ---------------------------------------------------------------- Cédula de recorrido

async function cedulaPdf(sub: Submission, c: CedulaVista, autorizacion = false): Promise<PdfFile> {
  const v = sub.values;
  const s = (id: string) => {
    const x = v[id];
    return x === undefined || x === null ? '' : String(x);
  };
  const logo = await loadImageUrl(`${BASE}cedulas/logo-ine.png`).catch(() => null);
  const doc = new CanvasDoc();
  doc.onNewPage = (d) => header(d, logo, 'CÉDULA DE PROGRAMACIÓN DE RECORRIDOS', '14 Junta Distrital Ejecutiva Minatitlán');
  doc.newPage();

  doc.textAt(`No. de Recorrido: ${c.no}`, doc.left, doc.y, 11, { bold: true });
  if (autorizacion) doc.textAt('PARA AUTORIZACIÓN DEL RECORRIDO', doc.left + doc.width, doc.y, 10, { bold: true, color: '#b91c1c', align: 'right' });
  doc.y += 14;

  doc.heading('1. DATOS GENERALES DEL RECORRIDO');
  const integrantes = [
    { nombre: s('tecnico_nombre') || c.tecnico, cargo: 'Técnico en Organización Electoral (TOE)', asistencia: s('tecnico_asistencia') },
    { nombre: s('vocal_nombre'), cargo: c.vocaliaNombre, asistencia: s('vocal_asistencia') },
    { nombre: s('consejero_nombre'), cargo: `Consejería Electoral (${c.consejeria})`, asistencia: s('consejero_asistencia') },
  ];
  for (let i = 1; i <= OTROS_INTEGRANTES; i++)
    integrantes.push({ nombre: s(`otro${i}_nombre`), cargo: s(`otro${i}_cargo`), asistencia: s(`otro${i}_asistencia`) });
  doc.table({
    cols: [0.34, 0.66],
    rows: [
      ['Municipio(s)', c.municipio],
      ['Fecha', c.fechaTexto],
      ['Hora de salida de la JDE', `${s('hora_salida')} hrs${c.enBlanco ? '' : ` (programada ${c.salida})`}`],
      ['Hora de conclusión', `${s('hora_conclusion')} hrs${c.enBlanco ? '' : ` (estimada ${c.regreso})`}`],
      ['Técnico en Organización Electoral (TOE)', integrantes[0].nombre],
      ['Camioneta', s('camioneta')],
      [c.enBlanco ? 'Ruta' : 'Ruta programada', `JDE → ${c.paradas.map((p, i) => `(${i + 1}) ${p.seccion} ${p.tipos}`).join(' → ')} → JDE`],
    ].map(([k, val]) => [{ text: k, bold: true }, { text: val }]),
  });

  doc.heading('2. INTEGRANTES DEL RECORRIDO');
  doc.table({
    cols: [0.5, 0.34, 0.16],
    header: [{ text: 'Nombre' }, { text: 'Cargo' }, { text: 'Asistencia', align: 'center' }],
    rows: integrantes.map((x) => [{ text: x.nombre }, { text: x.cargo, size: 7.5 }, { text: x.asistencia, align: 'center' }]),
    minRow: 15,
  });

  const fotos = c.paradas.map((_, i) => {
    const n = i + 1;
    return Array.from({ length: FOTOS_POR_PARADA }, (_, k) => fotoParadaId(n, k + 1)).filter((id) => isMediaRef(v[id]));
  });
  doc.heading('3. SECCIONES Y CASILLAS PROGRAMADAS');
  doc.table({
    cols: [0.11, 0.09, 0.2, 0.43, 0.17],
    size: 7.5,
    header: [
      { text: 'Sección', align: 'center' },
      { text: 'Tipo de Casilla', align: 'center' },
      { text: 'Ubicación Propuesta' },
      { text: 'Domicilio (incluir manzanas)' },
      { text: 'Resultado' },
    ],
    rows: c.paradas.map((p, i) => {
      const n = i + 1;
      const res = [s(`parada_${n}_hora`), s(`parada_${n}_obs`), fotos[i].length ? `${fotos[i].length} foto(s) en anexo` : ''].filter(Boolean).join(' · ');
      return [
        { text: `(${n}) ${p.seccion}`, sub: c.enBlanco ? undefined : `prog. ${p.llegada}`, align: 'center' },
        { text: p.tipos, align: 'center' },
        { text: p.ubicacion },
        { text: p.domicilio },
        { text: s(`parada_${n}`), bold: true, sub: res || undefined },
      ] as Cell[];
    }),
  });
  doc.space(3);
  doc.paragraph(
    `Total de Casillas a Verificar: ${c.totalCasillas}   (B: ${c.desglose.B} C: ${c.desglose.C} E: ${c.desglose.E} S: ${c.desglose.S} MECVA: ${c.desglose.MECVA})`,
    9,
    { bold: true },
  );

  // Cédula en blanco: el croquis cargado por el técnico; se ajusta al espacio sin deformarse.
  // La imagen cargada en campo reemplaza al croquis programado (nunca van los dos).
  const croquis = c.enBlanco
    ? await mediaImg(v, CROQUIS_ID)
    : ((await mediaImg(v, 'foto_ruta')) ?? (await loadImageUrl(`${BASE}cedulas/croquis-${c.no}.jpg`).catch(() => null)));
  doc.heading('4. CROQUIS O IMAGEN DE RUTA', 10.5, croquis ? 200 : 40);
  if (croquis) doc.image(croquis, 198);
  doc.paragraph(
    c.enBlanco
      ? `Distancia recorrida: ${s('km_recorridos') || '—'} km`
      : `Distancia estimada: ${c.km} km${s('km_recorridos') && !autorizacion ? ` · Distancia real: ${s('km_recorridos')} km` : ''}`,
    9,
  );

  doc.heading('5. RESULTADOS', 10.5, 120);
  doc.table({
    cols: [0.3, 0.08, 0.08, 0.54],
    header: [{ text: 'Aspecto Verificado' }, { text: 'Sí', align: 'center' }, { text: 'No', align: 'center' }, { text: 'Observaciones' }],
    rows: RESULTADOS.map((r) => [
      { text: r.label },
      { text: s(`res_${r.id}`) === 'Sí' ? 'X' : '', align: 'center', bold: true },
      { text: s(`res_${r.id}`) === 'No' ? 'X' : '', align: 'center', bold: true },
      { text: s(`res_${r.id}_obs`) },
    ]),
  });

  doc.heading('6. OBSERVACIONES GENERALES');
  const y0 = doc.y;
  if (s('obs_generales')) doc.paragraph(s('obs_generales'), 9);
  doc.y = Math.max(doc.y, y0 + 30);
  doc.ctx.strokeStyle = '#000';
  doc.ctx.lineWidth = 0.6;
  doc.ctx.beginPath();
  doc.ctx.moveTo(doc.left, doc.y);
  doc.ctx.lineTo(doc.left + doc.width, doc.y);
  doc.ctx.stroke();
  doc.space(6);
  const evid = await mediaImg(v, 'foto_evidencia');
  if (evid) doc.image(evid, 128);

  // Firmas: filas de tres columnas; una fila no se separa entre hojas.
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
  const colW = (doc.width - 24) / 3;
  doc.space(14);
  let top = doc.y;
  for (let i = 0; i < firmas.length; i++) {
    if (i % 3 === 0) {
      if (i > 0) doc.y = top + 104;
      doc.ensure(100);
      top = doc.y;
    }
    const f = firmas[i];
    const x = doc.left + (i % 3) * (colW + 12);
    const img = await mediaImg(v, f.id);
    if (img) doc.imageFit(img, x, top, colW, 58);
    doc.ctx.beginPath();
    doc.ctx.moveTo(x, top + 62);
    doc.ctx.lineTo(x + colW, top + 62);
    doc.ctx.stroke();
    doc.textAt(f.nombre || ' ', x + colW / 2, top + 65, 8, { bold: true, align: 'center' });
    for (const [j, line] of doc.wrap(f.cargo, colW, 7.5).entries()) doc.textAt(line, x + colW / 2, top + 76 + j * 9, 7.5, { align: 'center' });
  }
  doc.y = top + 98;
  doc.textAt(
    autorizacion
      ? `Cédula prellenada para autorización del recorrido · generada ${formatDateTime(Date.now())}`
      : `Capturada ${formatDateTime(sub.createdAt)}${sub.editedAt ? ` · editada ${formatDateTime(sub.editedAt)}` : ''} · ID ${sub.id.slice(0, 8)}`,
    doc.left,
    doc.y,
    6.5,
    { color: '#64748b' },
  );

  // Anexo fotográfico: una hoja por parada con fotos, ajustadas para llenar la hoja.
  for (let i = 0; i < c.paradas.length; i++) {
    const ids = fotos[i];
    if (!ids.length) continue;
    const p = c.paradas[i];
    doc.newPage();
    doc.textAt(`ANEXO FOTOGRÁFICO · Recorrido ${c.no}`, doc.left, doc.y, 10.5, { bold: true });
    doc.y += 14;
    doc.paragraph(`(${i + 1}) Sección ${p.seccion} · Casilla ${p.tipos} · ${p.ubicacion}`, 9, { bold: true });
    doc.space(4);
    const imgs = (await Promise.all(ids.map((id) => mediaImg(v, id)))).filter((x): x is Img => Boolean(x));
    const gap = 6;
    const areaH = doc.bottom - doc.y;
    const boxes: [number, number, number, number][] =
      imgs.length === 1
        ? [[doc.left, doc.y, doc.width, areaH]]
        : imgs.length === 2
          ? [0, 1].map((r) => [doc.left, doc.y + r * (areaH / 2 + gap / 2), doc.width, areaH / 2 - gap / 2] as [number, number, number, number])
          : [0, 1, 2, 3].map((k) => {
              const w = (doc.width - gap) / 2;
              const h = (areaH - gap) / 2;
              return [doc.left + (k % 2) * (w + gap), doc.y + Math.floor(k / 2) * (h + gap), w, h] as [number, number, number, number];
            });
    imgs.forEach((img, k) => {
      const [x, y, w, h] = boxes[k];
      doc.ctx.fillStyle = '#f8fafc';
      doc.ctx.fillRect(x, y, w, h);
      doc.imageFit(img, x, y, w, h);
      doc.ctx.strokeStyle = '#cbd5e1';
      doc.ctx.strokeRect(x, y, w, h);
    });
  }

  const nombre = `Cedula_Recorrido_${c.no}_${safeName(c.tecnico.split(' ')[0] || 'TOE')}_${c.fecha}${autorizacion ? '_autorizacion' : ''}.pdf`.replace(/_(?=_)/g, '');
  return finish(doc, `Cédula de recorrido ${c.no}${autorizacion ? ' (para autorización)' : ''}`, nombre);
}

// ---------------------------------------------------------------- Cualquier formulario (tabla)

async function tablaPdf(sub: Submission): Promise<PdfFile> {
  const logo = await loadImageUrl(`${BASE}cedulas/logo-ine.png`).catch(() => null);
  const doc = new CanvasDoc();
  const titulo = sub.templateName.toUpperCase();
  const subt = submissionSubtitle(sub);
  doc.onNewPage = (d) => header(d, logo, titulo.length > 70 ? `${titulo.slice(0, 68)}…` : titulo, subt);
  doc.newPage();
  for (const sec of bySection(sub.fieldsSnapshot)) {
    if (sec.title) {
      doc.ensure(40);
      doc.y += 4;
      doc.ctx.fillStyle = '#e2e8f0';
      doc.ctx.fillRect(doc.left, doc.y, doc.width, 13);
      doc.textAt(sec.title.toUpperCase(), doc.left + 3, doc.y + 2.5, 8.5, { bold: true });
      doc.y += 13;
    }
    const rows: Cell[][] = [];
    for (const f of sec.fields) {
      const media = f.type === 'photo' || f.type === 'signature' ? await mediaImg(sub.values, f.id) : null;
      rows.push([
        { text: f.label, color: '#334155' },
        media ? { image: media, imageMaxH: f.type === 'signature' ? 50 : 170 } : { text: valueText(f, sub.values), bold: true },
      ]);
    }
    doc.table({ cols: [0.46, 0.54], rows, size: 8 });
    doc.space(4);
  }
  doc.ensure(12);
  doc.textAt(
    `Capturada ${formatDateTime(sub.createdAt)}${sub.editedAt ? ` · editada ${formatDateTime(sub.editedAt)}` : ''} · plantilla v${sub.templateVersion} · ID ${sub.id.slice(0, 8)}`,
    doc.left,
    doc.y + 4,
    6.5,
    { color: '#64748b' },
  );
  const fecha = new Date(sub.createdAt).toISOString().slice(0, 10);
  return finish(doc, sub.templateName, `${safeName(sub.templateName).slice(0, 60)}_${fecha}.pdf`);
}

/** PDF de la respuesta: cédula, Anexo 2 (formato oficial o tabla) o tabla genérica. */
export function submissionPdf(sub: Submission, opts: { anexo2Tabla?: boolean; autorizacion?: boolean } = {}): Promise<PdfFile> {
  const c = cedulaDeRespuesta(sub.templateId, sub.values);
  if (c) return cedulaPdf(sub, c, opts.autorizacion);
  if (sub.templateId === ANEXO2_ID && !opts.anexo2Tabla) return anexo2Pdf(sub);
  return tablaPdf(sub);
}

export { PX_PER_PT };
