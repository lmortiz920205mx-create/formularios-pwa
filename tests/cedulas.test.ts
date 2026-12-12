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

test('las cédulas vienen prellenadas con los datos programados', async () => {
  const { defaultValues } = await import('../src/lib/validation.ts');
  const c = CEDULAS[0];
  const t = cedulaTemplates()[0];
  const v = defaultValues(t.fields);
  assert.equal(v['hora_salida'], c.salida);
  assert.equal(v['hora_conclusion'], c.regreso);
  assert.equal(v['tecnico_nombre'], c.tecnico);
  assert.equal(v['km_recorridos'], c.km);
  assert.equal(v['parada_1_hora'], c.paradas[0].llegada);
  // Lo que no se conoce queda pendiente.
  for (const k of ['camioneta', 'tecnico_asistencia', 'vocal_nombre', 'parada_1', 'res_accesibilidad', 'firma_tecnico']) assert.equal(v[k], undefined, k);
  // Los valores predeterminados pasan la validación de su campo.
  const e = validateValues(t.fields, v);
  for (const k of Object.keys(v)) assert.equal(e[k], undefined, k);
});

test('cada parada tiene 4 fotos opcionales en vista reducida', async () => {
  const { FOTOS_POR_PARADA, fotoParadaId } = await import('../src/data/cedulas.ts');
  assert.equal(FOTOS_POR_PARADA, 4);
  const c = CEDULAS[0];
  const t = cedulaTemplates()[0];
  for (let n = 1; n <= c.paradas.length; n++)
    for (let k = 1; k <= 4; k++) {
      const f = t.fields.find((x) => x.id === fotoParadaId(n, k));
      assert.ok(f, `parada ${n} foto ${k}`);
      assert.equal(f.type, 'photo');
      assert.equal(f.required, false);
      assert.equal(f.compact, true);
    }
  assert.equal(t.fields.find((x) => x.id === fotoParadaId(c.paradas.length + 1, 1)), undefined);
});
