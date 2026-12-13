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

test('cédula en blanco: válida, paradas progresivas y cédula armada con lo capturado', async () => {
  const { cedulaBlancoTemplate, cedulaDeRespuesta, desgloseCasillas, CEDULA_BLANCO_ID, isCedulaTemplate } = await import('../src/data/cedulas.ts');
  const { isVisible } = await import('../src/lib/validation.ts');
  const t = cedulaBlancoTemplate();
  assert.ok(isCedulaTemplate(t.id));
  assert.equal(hasTemplateErrors(validateTemplate(t.name, t.fields)), false);
  const ids = t.fields.map((f) => f.id);
  assert.equal(new Set(ids).size, ids.length);

  const values: Record<string, unknown> = { parada_1_seccion: '1446', parada_1_tipos: 'b, c1', parada_2_seccion: '1450', parada_2_tipos: 'E1C1' };
  const visibles = t.fields.filter((f) => isVisible(f, values as never)).map((f) => f.id);
  assert.ok(visibles.includes('parada_2_tipos') && visibles.includes('parada_3_seccion'));
  assert.ok(!visibles.includes('parada_3_tipos') && !visibles.includes('parada_4_seccion'));
  // Lo oculto no se exige: falta el resultado de las paradas 1 y 2, pero no el de la 3.
  const errs = validateValues(t.fields, values as never);
  assert.ok(errs.parada_1 && errs.parada_2 && !errs.parada_3 && !errs.parada_3_tipos);

  const c = cedulaDeRespuesta(CEDULA_BLANCO_ID, { ...values, no_recorrido: 31, fecha: '2027-02-10', municipio: '108 Minatitlán', vocalia: 'Vocal Secretario (VS)' } as never)!;
  assert.equal(c.enBlanco, true);
  assert.equal(c.paradas.length, 2);
  assert.equal(c.paradas[0].tipos, 'B, C1');
  assert.equal(c.totalCasillas, 4);
  assert.equal(c.vocalia, 'VS');
  assert.equal(c.fechaTexto, 'Miércoles 10 de febrero de 2027');
  assert.deepEqual(desgloseCasillas(['B, C1, C2', 'MECVA', 'S1']), { B: 1, C: 2, E: 0, S: 1, MECVA: 1 });
});
