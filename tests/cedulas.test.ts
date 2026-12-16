import test from 'node:test';
import assert from 'node:assert/strict';
import { cedulaTemplates, cedulaFor, cedulaTemplateId } from '../src/data/cedulas.ts';
import { CEDULAS } from '../src/data/cedulasData.ts';
import { validateTemplate, hasTemplateErrors, validateValues } from '../src/lib/validation.ts';

test('12 cédulas de recorrido, válidas para el constructor y con ids únicos', () => {
  const tpls = cedulaTemplates();
  assert.equal(tpls.length, 12);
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
  // La hora de llegada no se prellena ni se muestra estimada: se captura la real.
  assert.equal(v['parada_1_hora'], undefined);
  assert.ok(!t.fields.some((f) => f.label.includes(c.paradas[0].llegada)));
  // Lo que no se conoce queda pendiente.
  for (const k of ['camioneta', 'tecnico_asistencia', 'vocal_nombre', 'parada_1', 'res_accesibilidad', 'firma_tecnico']) assert.equal(v[k], undefined, k);
  // Los valores predeterminados pasan la validación de su campo.
  const e = validateValues(t.fields, v);
  for (const k of Object.keys(v)) assert.equal(e[k], undefined, k);
});

test('el recorrido 16 sale de Las Choapas; los demás, de la JDE', () => {
  for (const c of CEDULAS) {
    const t = cedulaTemplates().find((x) => x.id === cedulaTemplateId(c.no))!;
    const f = t.fields.find((x) => x.id === 'hora_salida')!;
    assert.equal(f.label, c.no === 16 ? 'Hora de salida de Las Choapas' : 'Hora de salida de la JDE');
  }
});

test('el recorrido 14 termina en Las Choapas, de donde sale el 16', () => {
  const d = (no: number) => cedulaTemplates().find((x) => x.id === cedulaTemplateId(no))!.fields.find((x) => x.id === 'km_recorridos')!.help!;
  assert.match(d(14), /salida de la JDE y término en Las Choapas/);
  assert.match(d(16), /salida de Las Choapas y regreso a la JDE/);
  assert.match(d(6), /ida y vuelta desde la JDE/);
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

test('firmas obligatorias, firma por acompañante adicional, TOE y croquis en la cédula en blanco', async () => {
  const { cedulaBlancoTemplate, CROQUIS_ID } = await import('../src/data/cedulas.ts');
  const { isVisible } = await import('../src/lib/validation.ts');
  for (const t of [cedulaTemplates()[0], cedulaBlancoTemplate()]) {
    const f = (id: string) => t.fields.find((x) => x.id === id)!;
    for (const id of ['firma_tecnico', 'firma_vocal', 'firma_consejero', 'firma_otro1', 'firma_otro2']) assert.equal(f(id).required, true, id);
    assert.match(f('tecnico_nombre').label, /Técnico en Organización Electoral \(TOE\)/);
    // Cada firma se exige solo si la persona asistió; la del TOE siempre.
    assert.equal(isVisible(f('firma_otro1'), {}), false);
    assert.ok(!validateValues(t.fields, {}).firma_otro1);
    const conOtro = validateValues(t.fields, { otro1_nombre: 'Ana' });
    assert.ok(conOtro.otro1_asistencia && !conOtro.firma_otro1);
    assert.ok(validateValues(t.fields, { otro1_nombre: 'Ana', otro1_asistencia: 'Sí' }).firma_otro1);
    assert.ok(!validateValues(t.fields, { otro1_nombre: 'Ana', otro1_asistencia: 'No' }).firma_otro1);
    const sinVocal = validateValues(t.fields, { vocal_asistencia: 'No', consejero_asistencia: 'No' });
    assert.ok(!sinVocal.firma_vocal && !sinVocal.firma_consejero && sinVocal.firma_tecnico);
    const conVocal = validateValues(t.fields, { vocal_asistencia: 'Sí', consejero_asistencia: 'Sí' });
    assert.ok(conVocal.firma_vocal && conVocal.firma_consejero);
    assert.ok(validateValues(t.fields, {}).vocal_asistencia);
  }
  const croquis = cedulaBlancoTemplate().fields.find((x) => x.id === CROQUIS_ID)!;
  assert.equal(croquis.type, 'photo');
  assert.ok((croquis.maxSide ?? 0) > 1280);
  assert.equal(cedulaTemplates()[0].fields.find((x) => x.id === 'tecnico_nombre')!.defaultValue, 'Luis Jesús Méndez Ortiz');
});

test('cédula programada: domicilio editable (para agregar manzanas) y usado en la cédula', async () => {
  const { cedulaDeRespuesta, cedulaTemplateId } = await import('../src/data/cedulas.ts');
  const c = CEDULAS[0];
  const t = cedulaTemplates()[0];
  const campo = t.fields.find((f) => f.id === 'parada_1_domicilio')!;
  assert.equal(campo.type, 'textarea');
  assert.equal(campo.defaultValue, c.paradas[0].domicilio);
  const v = cedulaDeRespuesta(cedulaTemplateId(c.no), { parada_1_domicilio: 'calle principal s/n, manzanas 12 y 13' })!;
  assert.equal(v.paradas[0].domicilio, 'CALLE PRINCIPAL S/N, MANZANAS 12 Y 13');
  assert.equal(v.paradas[1].domicilio, c.paradas[1].domicilio);
  assert.equal(cedulaDeRespuesta(cedulaTemplateId(c.no), {})!.paradas[0].domicilio, c.paradas[0].domicilio);
});

test('cédula programada: el croquis programado se muestra en el formulario y una imagen nueva lo reemplaza', () => {
  const c = CEDULAS[0];
  const f = cedulaTemplates()[0].fields.find((x) => x.id === 'foto_ruta')!;
  assert.equal(f.type, 'photo');
  assert.equal(f.placeholderImage, `cedulas/croquis-${c.no}.jpg`);
  assert.ok((f.maxSide ?? 0) > 1280);
});
