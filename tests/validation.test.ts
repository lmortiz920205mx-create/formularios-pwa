import test from 'node:test';
import assert from 'node:assert/strict';
import { validateValues, normalizeValues, validateTemplate, hasTemplateErrors, isEmpty, describeSelection, quantityChoices } from '../src/lib/validation.ts';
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

test('cantidad con medida: validación', () => {
  const q = f({ id: 'q', type: 'quantity', required: true, min: 1, max: 10, units: ['kg', 'Litros'] });
  assert.deepEqual(validateValues([q], { q: { amount: '', unit: 'kg' } }), { q: 'Este campo es obligatorio.' });
  assert.ok(validateValues([q], { q: { amount: 'abc', unit: 'kg' } }).q);
  assert.ok(validateValues([q], { q: { amount: '0', unit: 'kg' } }).q);
  assert.ok(validateValues([q], { q: { amount: '11', unit: 'kg' } }).q);
  assert.equal(validateValues([q], { q: { amount: '2', unit: 'm' } }).q, 'Selecciona una medida.');
  assert.deepEqual(validateValues([q], { q: { amount: '2,5', unit: 'Litros' } }), {});
});

test('cantidad sin medidas y normalización', () => {
  const sin = f({ id: 's', type: 'quantity' });
  const con = f({ id: 'c', type: 'quantity', units: ['kg'] });
  assert.deepEqual(validateValues([sin], { s: { amount: '3' } }), {});
  assert.deepEqual(normalizeValues([sin, con], { s: { amount: '3' }, c: { amount: '1,5', unit: 'kg' } }), { s: { amount: 3 }, c: { amount: 1.5, unit: 'kg' } });
  assert.ok(isEmpty({ amount: ' ' }));
});

test('plantilla: medidas repetidas e incremento inválido', () => {
  assert.ok(hasTemplateErrors(validateTemplate('x', [f({ id: 'q', type: 'quantity', units: ['kg', 'kg'] })])));
  assert.ok(hasTemplateErrors(validateTemplate('x', [f({ id: 'q', type: 'quantity', step: 0 })])));
  assert.ok(!hasTemplateErrors(validateTemplate('x', [f({ id: 'q', type: 'quantity', units: ['kg'], step: 0.5 })])));
});

test('casillas con cantidad y medida por opción', () => {
  const c = f({ id: 'a', type: 'checkbox', options: ['Mesas', 'Sillas', 'Lonas'], optionQuantity: true, min: 1, max: 10, units: ['Piezas', 'Juegos'] });
  // Opción marcada sin cantidad
  assert.equal(validateValues([c], { a: ['Mesas'] }).a, 'Mesas: indica la cantidad.');
  assert.ok(validateValues([c], { a: ['Sillas'], a__cantidades: { Sillas: { amount: 11, unit: 'Piezas' } } }).a?.startsWith('Sillas:'));
  assert.ok(validateValues([c], { a: ['Sillas'], a__cantidades: { Sillas: { amount: 2, unit: 'kg' } } }).a);
  const values = { a: ['Mesas', 'Sillas'], a__cantidades: { Mesas: { amount: 3, unit: 'Piezas' }, Sillas: { amount: '10', unit: 'Juegos' }, Lonas: { amount: 1, unit: 'Piezas' } } };
  assert.deepEqual(validateValues([c], values), {});
  // Solo se guardan las cantidades de opciones marcadas
  assert.deepEqual(normalizeValues([c], values), { a: ['Mesas', 'Sillas'], a__cantidades: { Mesas: { amount: 3, unit: 'Piezas' }, Sillas: { amount: 10, unit: 'Juegos' } } });
  assert.deepEqual(describeSelection(c, values), ['Mesas (3 Piezas)', 'Sillas (10 Juegos)']);
});

test('lista de cantidades según rango', () => {
  assert.deepEqual(quantityChoices({ min: 1, max: 10 }), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(quantityChoices({ min: 0, max: 1, step: 0.25 }), [0, 0.25, 0.5, 0.75, 1]);
  assert.equal(quantityChoices({ min: 0 }), null);
  assert.equal(quantityChoices({ min: 1, max: 1000 }), null);
});

test('selección única: solo la opción configurada pide cantidad', () => {
  const s = f({ id: 's', type: 'select', options: ['Sí', 'No'], optionQuantity: true, quantityOptions: ['Sí'], min: 1, max: 5, units: ['3x3 m', '4x4 m'] });
  assert.deepEqual(validateValues([s], { s: 'No' }), {});
  assert.equal(validateValues([s], { s: 'Sí' }).s, 'Indica la cantidad.');
  const values = { s: 'Sí', s__cantidades: { 'Sí': { amount: '2', unit: '4x4 m' } } };
  assert.deepEqual(validateValues([s], values), {});
  assert.deepEqual(normalizeValues([s], values), { s: 'Sí', s__cantidades: { 'Sí': { amount: 2, unit: '4x4 m' } } });
  assert.deepEqual(describeSelection(s, values), ['Sí (2 de 4x4 m)']);
  // Si cambia a "No", la cantidad ya no se guarda
  assert.deepEqual(normalizeValues([s], { ...values, s: 'No' }), { s: 'No' });
  assert.ok(hasTemplateErrors(validateTemplate('x', [{ ...s, quantityOptions: ['Tal vez'] }])));
});
