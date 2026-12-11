import test from 'node:test';
import assert from 'node:assert/strict';
import { anexo2Fields, ANEXO2_NAME } from '../src/data/anexo2.ts';
import { validateTemplate, hasTemplateErrors, validateValues, qtyKey } from '../src/lib/validation.ts';
import type { FormValues } from '../src/types.ts';

const questions = anexo2Fields.filter((f) => f.type !== 'section');

test('la plantilla Anexo 2 es válida para el constructor', () => {
  assert.equal(hasTemplateErrors(validateTemplate(ANEXO2_NAME, anexo2Fields)), false);
});

test('ids únicos', () => {
  const ids = anexo2Fields.map((f) => f.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('estructura esperada: 11 secciones, 61 preguntas del formulario + 3 campos "otro"', () => {
  assert.equal(anexo2Fields.filter((f) => f.type === 'section').length, 11);
  assert.equal(questions.length, 64); // 61 columnas del CSV + vias_acceso_otro, companias_otro, alt1_vias_otro
  const firstPage = questions.slice(0, 12);
  assert.equal(firstPage.length, 12);
  assert.equal(firstPage.filter((f) => f.required).length, 11); // solo "UT" es opcional
});

test('las secciones no exigen ni reciben respuesta', () => {
  const e = validateValues(anexo2Fields, {});
  for (const f of anexo2Fields.filter((x) => x.type === 'section')) assert.equal(e[f.id], undefined);
  assert.ok(e['seccion_electoral']); // obligatoria vacía sí marca error
});

test('una respuesta completa mínima valida sin errores', () => {
  const v: FormValues = {};
  for (const f of questions.filter((q) => q.required)) {
    if (f.type === 'select') {
      v[f.id] = f.options![0];
      if (f.optionQuantity) v[qtyKey(f.id)] = { [f.options![0]]: { amount: f.min ?? 1, unit: f.units?.[0] } };
    }
    else if (f.type === 'checkbox') v[f.id] = [f.options![0]];
    else if (f.type === 'date') v[f.id] = '2026-12-09';
    else v[f.id] = 'x';
  }
  assert.deepEqual(validateValues(anexo2Fields, v), {});
});

import { coerceValues } from '../src/lib/validation.ts';

test('Tipo de casilla permite marcar varias; Entidad es lista desplegable', () => {
  const tc = anexo2Fields.find((f) => f.id === 'tipo_casilla')!;
  assert.equal(tc.type, 'checkbox');
  assert.deepEqual(validateValues([tc], { tipo_casilla: ['Básica', 'Contigua'] }), {});
  const ent = anexo2Fields.find((f) => f.id === 'entidad')!;
  assert.equal(ent.type, 'select');
  assert.equal(ent.display, 'dropdown');
});

test('un borrador viejo (texto) se adapta a selección múltiple', () => {
  const tc = anexo2Fields.find((f) => f.id === 'tipo_casilla')!;
  assert.deepEqual(coerceValues([tc], { tipo_casilla: 'Básica' }), { tipo_casilla: ['Básica'] });
  assert.deepEqual(validateValues([tc], coerceValues([tc], { tipo_casilla: 'Básica' })), {});
});

test('mobiliario: al elegir "Sí" pide cantidad; carpas, lonas y toldos también medida', () => {
  const carpas = anexo2Fields.find((f) => f.id === 'carpas_si_no')!;
  const mesas = anexo2Fields.find((f) => f.id === 'mesas_si_no')!;
  assert.deepEqual(validateValues([carpas], { carpas_si_no: 'No' }), {});
  assert.equal(validateValues([carpas], { carpas_si_no: 'Sí' }).carpas_si_no, 'Indica la cantidad.');
  assert.ok(validateValues([carpas], { carpas_si_no: 'Sí', carpas_si_no__cantidades: { 'Sí': { amount: 2 } } }).carpas_si_no);
  assert.deepEqual(validateValues([carpas], { carpas_si_no: 'Sí', carpas_si_no__cantidades: { 'Sí': { amount: 2, unit: '4x4 m' } } }), {});
  assert.equal(mesas.units, undefined);
  assert.deepEqual(validateValues([mesas], { mesas_si_no: 'Sí', mesas_si_no__cantidades: { 'Sí': { amount: 3 } } }), {});
});
