import test from 'node:test';
import assert from 'node:assert/strict';
import { anexo2Llenado } from '../src/lib/anexo2Formato.ts';
import { ANEXO2_MARCAS, ANEXO2_TEXTOS } from '../src/data/anexo2Layout.ts';
import { anexo2Fields } from '../src/data/anexo2.ts';
import { qtyKey } from '../src/lib/validation.ts';

test('cada opción de las preguntas marcables tiene su casilla en el formato', () => {
  const marcables = ['isla', 'tipo_casilla', 'tipo_domicilio', 'uso_anterior', 'proceso_anterior', 'vias_acceso', 'tipo_acceso', 'comunicacion',
    'cobertura_celular', 'companias_celular', 'rampa', 'senalamientos', 'espacio_discapacidad', 'escaleras', 'acondicionar',
    'requerimientos_faltantes', 'sanitario_prestan', 'sanitario_movil', 'alt1_tipo', 'alt1_vias', 'mesas_si_no', 'carpas_si_no'];
  for (const id of marcables) {
    const f = anexo2Fields.find((x) => x.id === id)!;
    for (const o of f.options!) assert.ok(ANEXO2_MARCAS[`${id}:${o}`], `${id}:${o}`);
  }
  // "Consejero" no tiene casilla: va como texto.
  for (const o of anexo2Fields.find((x) => x.id === 'cargo')!.options!.filter((o) => o !== 'Consejero')) assert.ok(ANEXO2_MARCAS[`cargo:${o}`], o);
});

test('llenado: textos, mayúsculas, fecha, X y cantidades del equipo', () => {
  const r = anexo2Llenado({
    seccion_electoral: '1446',
    fecha: '2027-02-04',
    domicilio: 'Calle principal s/n',
    isla: 'No',
    tipo_casilla: ['Básica', 'Contigua'],
    carpas_si_no: 'Sí',
    [qtyKey('carpas_si_no')]: { 'Sí': { amount: 2, unit: '3x3 m' } },
    mesas_si_no: 'No',
    cargo: 'Consejero',
    consejero_especifique: 'P',
  });
  assert.equal(r.textos.seccion_electoral, '1446');
  assert.equal(r.textos.fecha, '04/02/2027');
  assert.equal(r.textos.domicilio, 'CALLE PRINCIPAL S/N');
  assert.equal(r.textos.cant_carpas, '2');
  assert.equal(r.textos.med_carpas, '3x3 m');
  assert.equal(r.textos.consejero, 'Consejero: P');
  assert.equal(r.textos.tiempo_tel_publico, 'Hrs.          Min.');
  assert.deepEqual(r.marcas.sort(), ['carpas_si_no:Sí', 'isla:No', 'mesas_si_no:No', 'tipo_casilla:Básica', 'tipo_casilla:Contigua'].sort());
  for (const k of Object.keys(r.textos)) assert.ok(ANEXO2_TEXTOS[k], k);
});
