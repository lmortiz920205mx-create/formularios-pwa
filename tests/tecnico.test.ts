import test from 'node:test';
import assert from 'node:assert/strict';
import { mismoTecnico, respuestaDelTecnico, visibleParaTecnico, TECNICOS } from '../src/lib/tecnico.ts';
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
  const tec = CEDULAS[0].tecnico;
  const suya = cedulaTemplateId(CEDULAS.find((c) => c.tecnico === tec)!.no);
  assert.ok(visibleParaTecnico(suya, tec));
  assert.ok(!visibleParaTecnico(suya, 'Otro Técnico'));
  assert.ok(!visibleParaTecnico(suya, null));
  assert.ok(visibleParaTecnico(CEDULA_BLANCO_ID, 'Otro Técnico'));
  assert.ok(visibleParaTecnico('anexo2-recopilacion-domicilios', null));
});

test('los 4 TOE tienen perfil; cada uno ve solo sus respuestas (y las anteriores sin técnico)', () => {
  for (const n of ['Luis Jesús Méndez Ortiz', 'Derian Eli Luna Mariano', 'Ernesto de Jesús Lara Ramos', 'David Blanco Dionisio']) assert.ok(TECNICOS.includes(n), n);
  assert.equal(TECNICOS.length, 4);
  assert.ok(respuestaDelTecnico('David Blanco Dionisio', 'David Blanco Dionisio'));
  assert.ok(!respuestaDelTecnico('David Blanco Dionisio', 'Derian Eli Luna Mariano'));
  assert.ok(respuestaDelTecnico(undefined, 'Derian Eli Luna Mariano'));
  assert.ok(!visibleParaTecnico('cedula-rec-6', 'Derian Eli Luna Mariano'));
});
