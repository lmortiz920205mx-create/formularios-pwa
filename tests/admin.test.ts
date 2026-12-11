import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { hashPin } from '../src/lib/admin.ts';

test('el hash del PIN coincide con el que calcula el workflow (sha256sum de "formularios-pwa:<PIN>")', async () => {
  const expected = createHash('sha256').update('formularios-pwa:1234').digest('hex');
  assert.equal(await hashPin('1234'), expected);
  assert.notEqual(await hashPin('1235'), expected);
});
