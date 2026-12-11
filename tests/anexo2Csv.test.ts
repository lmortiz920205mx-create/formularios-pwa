import test from 'node:test';
import assert from 'node:assert/strict';
import { ANEXO2_COLUMNS, buildAnexo2Csv } from '../src/lib/anexo2Csv.ts';
import { anexo2Fields } from '../src/data/anexo2.ts';

test('cada columna del CSV apunta a un campo real de la plantilla', () => {
  const ids = new Set(anexo2Fields.map((f) => f.id));
  for (const c of ANEXO2_COLUMNS) {
    if (c.id) assert.ok(ids.has(c.id), `id inexistente: ${c.id}`);
    if (c.otroId) assert.ok(ids.has(c.otroId), `otroId inexistente: ${c.otroId}`);
  }
});

test('todas las preguntas de la plantilla se exportan (salvo secciones y campos "otro")', () => {
  const exported = new Set(ANEXO2_COLUMNS.flatMap((c) => [c.id, c.otroId]).filter(Boolean));
  const missing = anexo2Fields.filter((f) => f.type !== 'section' && !exported.has(f.id)).map((f) => f.id);
  assert.deepEqual(missing, []);
});

test('encabezados únicos y 62 columnas (61 preguntas + marca temporal, como el CSV de Google Forms)', () => {
  const h = ANEXO2_COLUMNS.map((c) => c.header);
  assert.equal(new Set(h).size, h.length);
  assert.equal(h.length, 62);
});

test('formato de valores: ";" en múltiples, "Otro:" y comillas escapadas', () => {
  const csv = buildAnexo2Csv([
    { createdAt: new Date(2026, 11, 9, 16, 43, 11).getTime(), values: { vias_acceso: ['Pavimento', 'Brecha'], vias_acceso_otro: 'Lancha', domicilio: 'Calle "A", #5\nCol. Centro', fecha: '2026-12-09' } },
  ]);
  const lines = csv.split('\r\n');
  assert.ok(lines[0].startsWith('"Marca temporal","Tipo de proceso"'));
  assert.ok(csv.includes('"Pavimento;Brecha;Otro: Lancha"'));
  assert.ok(csv.includes('"Calle ""A"", #5\nCol. Centro"'));
  assert.ok(csv.includes('"2026/12/09 16:43:11"'));
});

test('varios tipos de casilla salen separados por ";"', () => {
  const csv = buildAnexo2Csv([{ createdAt: Date.now(), values: { tipo_casilla: ['Básica', 'Contigua'] } }]);
  assert.ok(csv.includes('"Básica;Contigua"'));
});

test('las cantidades de mobiliario llenan la columna de cantidades y medidas', () => {
  const csv = buildAnexo2Csv([
    {
      createdAt: Date.now(),
      values: {
        mesas_si_no: 'Sí',
        mesas_si_no__cantidades: { 'Sí': { amount: 3 } },
        sillas_si_no: 'Sí',
        sillas_si_no__cantidades: { 'Sí': { amount: 10 } },
        carpas_si_no: 'Sí',
        carpas_si_no__cantidades: { 'Sí': { amount: 2, unit: '4x4 m' } },
        lonas_si_no: 'No',
        equipo_resumen: 'Una carpa extra de 2x2',
      },
    },
  ]);
  assert.ok(csv.includes('"Mesas: 3, Sillas: 10, Carpas: 2 de 4x4 m, Una carpa extra de 2x2"'));
  assert.ok(csv.includes('"Sí","","Sí","Sí","No"')); // columnas Sí/No intactas
});
