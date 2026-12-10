import test from 'node:test';
import assert from 'node:assert/strict';
import { validateValues, normalizeValues, validateTemplate, hasTemplateErrors, isEmpty } from '../src/lib/validation.ts';
import type { FormField } from '../src/types.ts';

const f = (over: Partial<FormField> & Pick<FormField, 'id' | 'type'>): FormField => ({ label: over.id, required: false, ...over });

test('campos obligatorios vacíos', () => {
  const fields = [f({ id: 'a', type: 'text', required: true }), f({ id: 'b', type: 'checkbox', required: true, options: ['x', 'y'] }), f({ id: 'c', type: 'signature', required: true })];
  const e = validateValues(fields, { a: '   ', b: [] });
  assert.deepEqual(Object.keys(e).sort(), ['a', 'b', 'c']);
});

test('opcionales vacíos no generan error', () => {
  assert.deepEqual(validateValues([f({ id: 'a', type: 'number', min: 5 })], {}), {});
});

test('formatos de texto', () => {
  const fields = [f({ id: 'm', type: 'text', format: 'email' }), f({ id: 't', type: 'text', format: 'phone' })];
  assert.equal(Object.keys(validateValues(fields, { m: 'no-es-correo', t: 'abc' })).length, 2);
  assert.deepEqual(validateValues(fields, { m: 'a@b.mx', t: '+52 921 123 4567' }), {});
});

test('número: rango y formato', () => {
  const fields = [f({ id: 'n', type: 'number', min: 0, max: 10 })];
  assert.ok(validateValues(fields, { n: '11' }).n);
  assert.ok(validateValues(fields, { n: '-1' }).n);
  assert.ok(validateValues(fields, { n: 'abc' }).n);
  assert.deepEqual(validateValues(fields, { n: '3,5' }), {}); // coma decimal
  assert.deepEqual(validateValues(fields, { n: 0 }), {}); // cero es un valor válido, no "vacío"
});

test('fecha: rechaza fechas imposibles', () => {
  const fields = [f({ id: 'd', type: 'date' })];
  assert.ok(validateValues(fields, { d: '2026-02-30' }).d);
  assert.ok(validateValues(fields, { d: '09/12/2026' }).d);
  assert.deepEqual(validateValues(fields, { d: '2026-12-09' }), {});
});

test('select y checkbox solo aceptan opciones definidas', () => {
  const fields = [f({ id: 's', type: 'select', options: ['A', 'B'] }), f({ id: 'c', type: 'checkbox', options: ['X', 'Y'] })];
  assert.equal(Object.keys(validateValues(fields, { s: 'Z', c: ['X', 'Q'] })).length, 2);
  assert.deepEqual(validateValues(fields, { s: 'A', c: ['X', 'Y'] }), {});
});

test('maxLength', () => {
  assert.ok(validateValues([f({ id: 'a', type: 'textarea', maxLength: 3 })], { a: 'abcd' }).a);
});

test('normalizeValues: números tipados, texto recortado, vacíos fuera', () => {
  const fields = [f({ id: 'n', type: 'number' }), f({ id: 't', type: 'text' }), f({ id: 'e', type: 'text' })];
  assert.deepEqual(normalizeValues(fields, { n: '3,5', t: '  hola ', e: '  ', huerfano: 'x' }), { n: 3.5, t: 'hola' });
});

test('isEmpty distingue 0 de vacío', () => {
  assert.equal(isEmpty(0), false);
  assert.equal(isEmpty(''), true);
  assert.equal(isEmpty([]), true);
  assert.equal(isEmpty({ mediaId: 'abc' }), false);
});

test('validateTemplate', () => {
  assert.ok(hasTemplateErrors(validateTemplate('', [])));
  const bad = validateTemplate('X', [f({ id: 's', type: 'select', options: ['solo'] }), f({ id: 'n', type: 'number', min: 5, max: 1 }), f({ id: 'l', type: 'text', label: ' ' })]);
  assert.equal(Object.keys(bad.fields).length, 3);
  assert.equal(hasTemplateErrors(validateTemplate('Ok', [f({ id: 'a', type: 'text' })])), false);
});
