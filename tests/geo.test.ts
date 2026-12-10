import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatCoords } from '../src/lib/geo.ts';

test('formatCoords usa 6 decimales y coma', () => {
  assert.equal(formatCoords(26.9074571, -101.4144494), '26.907457, -101.414449');
  assert.equal(formatCoords(19.4, -99), '19.400000, -99.000000');
});
