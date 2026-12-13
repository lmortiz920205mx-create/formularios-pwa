import test from 'node:test';
import assert from 'node:assert/strict';
import { mismoTecnico, visibleParaTecnico, TECNICOS_PROGRAMADOS } from '../src/lib/tecnico.ts';
import { CEDULA_BLANCO_ID, cedulaTemplateId } from '../src/data/cedulas.ts';
import { CEDULAS } from '../src/data/cedulasData.ts';

test('el nombre elegido coincide con el de la programación sin importar acentos ni apellidos', () => {
  assert.ok(mismoTecnico('Luis', 'Luis'));
  assert.ok(mismoTecnico('Luis', 'Luis Jesús Méndez Ortiz'));
  assert.ok(mismoTecnico('Luis Jesus Mendez Ortiz', 'Luis Jesús Méndez Ortiz'));
  assert.ok(mismoTecnico('luis jesús méndez', 'Luis'));
  assert.ok(mismoTecnico('  LUÍS ', 'Luis'));
  assert.ok(!mismoTecnico('Luisa', 'Luis'));
  assert.ok(!mismoTecnico('María', 'Luis'));
});

test('cada técnico ve solo sus cédulas programadas; la cédula en blanco y otros formularios, todos', () => {
  const tec = TECNICOS_PROGRAMADOS[0];
  const suya = cedulaTemplateId(CEDULAS.find((c) => c.tecnico === tec)!.no);
  assert.ok(visibleParaTecnico(suya, tec));
  assert.ok(!visibleParaTecnico(suya, 'Otro Técnico'));
  assert.ok(!visibleParaTecnico(suya, null));
  assert.ok(visibleParaTecnico(CEDULA_BLANCO_ID, 'Otro Técnico'));
  assert.ok(visibleParaTecnico('anexo2-recopilacion-domicilios', null));
});
