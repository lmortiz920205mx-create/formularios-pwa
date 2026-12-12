import test from 'node:test';
import assert from 'node:assert/strict';
import { buildZip, crc32, safeName } from '../src/lib/zip.ts';
import { fotosPorSeccion, zipFotos, fotoFilename } from '../src/lib/cedulaFotos.ts';
import { CEDULAS } from '../src/data/cedulasData.ts';
import { fotoParadaId } from '../src/data/cedulas.ts';

test('crc32 conocido', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});

test('ZIP con estructura válida (firmas, número de archivos, nombres UTF-8)', () => {
  const data = new Uint8Array([1, 2, 3, 4, 5]);
  const zip = buildZip([
    { path: 'Sección_1446/foto1.jpg', data },
    { path: 'Seccion_1451/foto1.jpg', data },
  ]);
  const dv = new DataView(zip.buffer);
  assert.equal(dv.getUint32(0, true), 0x04034b50);
  const eocd = zip.length - 22;
  assert.equal(dv.getUint32(eocd, true), 0x06054b50);
  assert.equal(dv.getUint16(eocd + 10, true), 2);
  const cdOffset = dv.getUint32(eocd + 16, true);
  assert.equal(dv.getUint32(cdOffset, true), 0x02014b50);
  const nameLen = dv.getUint16(cdOffset + 28, true);
  assert.equal(new TextDecoder().decode(zip.slice(cdOffset + 46, cdOffset + 46 + nameLen)), 'Sección_1446/foto1.jpg');
});

test('nombres seguros para carpetas y archivos', () => {
  assert.equal(safeName('1446 B, C1'), '1446_B-C1');
  assert.equal(safeName('a/b:c'), 'a-b-c');
});

test('fotos agrupadas por sección y ZIP con una carpeta por sección', () => {
  const c = CEDULAS.find((x) => x.no === 25)!;
  // Parada 1 = 1451 B; paradas 2+ = sección 1446
  const values = {
    [fotoParadaId(1, 1)]: { mediaId: 'a' },
    [fotoParadaId(2, 1)]: { mediaId: 'b' },
    [fotoParadaId(2, 3)]: { mediaId: 'c' },
    [fotoParadaId(3, 2)]: { mediaId: 'd' },
  };
  const grupos = fotosPorSeccion(c, values);
  assert.deepEqual(grupos.map((g) => [g.seccion, g.fotos.length]), [['1451', 1], ['1446', 3]]);
  assert.equal(fotoFilename(grupos[1].fotos[1]), `1446_${safeName(c.paradas[1].tipos)}_foto3.jpg`);
  const media = new Map(['a', 'b', 'c', 'd'].map((id) => [id, { data: new Uint8Array([9]), mime: 'image/jpeg' }]));
  const zip = zipFotos(c, grupos, media);
  const text = new TextDecoder().decode(zip);
  assert.match(text, /Recorrido_25_Las_Choapas_2027-02-04\/Seccion_1451\/1451_B_foto1\.jpg/);
  assert.match(text, /Recorrido_25_Las_Choapas_2027-02-04\/Seccion_1446\//);
});
