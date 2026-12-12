import test from 'node:test';
import assert from 'node:assert/strict';
import { cedulaTemplates, cedulaFor, cedulaTemplateId } from '../src/data/cedulas.ts';
import { CEDULAS } from '../src/data/cedulasData.ts';
import { validateTemplate, hasTemplateErrors, validateValues } from '../src/lib/validation.ts';

test('11 cédulas de recorrido, válidas para el constructor y con ids únicos', () => {
  const tpls = cedulaTemplates();
  assert.equal(tpls.length, 11);
  for (const t of tpls) {
    assert.equal(hasTemplateErrors(validateTemplate(t.name, t.fields)), false, t.name);
    const ids = t.fields.map((f) => f.id);
    assert.equal(new Set(ids).size, ids.length, t.name);
  }
});

test('cada recorrido tiene paradas y se resuelve por id de plantilla', () => {
  for (const c of CEDULAS) {
    assert.ok(c.paradas.length > 0);
    assert.equal(cedulaFor(cedulaTemplateId(c.no))?.no, c.no);
  }
  assert.equal(cedulaFor('anexo2-recopilacion-domicilios'), undefined);
});

test('campo hora: valida HH:MM y exige firma del técnico', () => {
  const t = cedulaTemplates()[0];
  const e = validateValues(t.fields, { hora_salida: '25:00' });
  assert.equal(e['hora_salida'], 'Hora no válida.');
  assert.ok(e['firma_tecnico']);
  assert.equal(validateValues(t.fields, { hora_salida: '06:45' })['hora_salida'], undefined);
});
