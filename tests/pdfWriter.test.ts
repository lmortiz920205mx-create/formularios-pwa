import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPdf } from '../src/lib/pdf/pdfWriter.ts';

test('PDF con una hoja por imagen y tabla xref correcta', () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
  const pdf = buildPdf([{ jpeg, width: 10, height: 13 }, { jpeg, width: 10, height: 13 }], 'Cédula');
  const text = new TextDecoder('latin1').decode(pdf);
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.match(text, /\/Type \/Pages \/Count 2/);
  assert.equal((text.match(/\/Subtype \/Image/g) ?? []).length, 2);
  // Cada desplazamiento de la tabla xref apunta al inicio de su objeto.
  const xrefAt = Number(text.match(/startxref\n(\d+)/)![1]);
  const entries = text.slice(xrefAt).split('\n').slice(3).filter((l) => / n $/.test(l)).map((l) => Number(l.slice(0, 10)));
  entries.forEach((off, i) => assert.ok(text.startsWith(`${i + 1} 0 obj`, off), `objeto ${i + 1}`));
  assert.ok(text.trimEnd().endsWith('%%EOF'));
});
