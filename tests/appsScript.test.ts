import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash, createHmac, randomUUID } from 'node:crypto';
import vm from 'node:vm';

/**
 * Ejecuta apps-script/Codigo.gs con una hoja de cálculo, Drive y servicios de Google simulados,
 * para comprobar inicio de sesión, guardado, ediciones y permisos sin publicar el script.
 */
type Cell = unknown;

class FakeSheet {
  rows: Cell[][] = [];
  name: string;
  constructor(name: string) {
    this.name = name;
  }
  getLastRow() {
    return this.rows.length;
  }
  getLastColumn() {
    return Math.max(0, ...this.rows.map((r) => r.length));
  }
  appendRow(r: Cell[]) {
    this.rows.push([...r]);
  }
  setFrozenRows() {}
  hideColumns() {}
  getRange(a: number | string, c = 1, nr = 1, nc = 1) {
    if (typeof a === 'string') return { setFontWeight: () => undefined };
    const r0 = a - 1;
    const c0 = c - 1;
    const sheet = this;
    const cell = (i: number, j: number) => sheet.rows[r0 + i]?.[c0 + j] ?? '';
    return {
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => cell(i, j))),
      getValue: () => cell(0, 0),
      setValues(vals: Cell[][]) {
        vals.forEach((row, i) => {
          while (sheet.rows.length <= r0 + i) sheet.rows.push([]);
          row.forEach((v, j) => (sheet.rows[r0 + i][c0 + j] = v));
        });
      },
      setValue(v: Cell) {
        this.setValues([[v]]);
      },
      setFontWeight: () => undefined,
    };
  }
}

function entorno() {
  const sheets = new Map<string, FakeSheet>();
  const props = new Map<string, string>();
  const cache = new Map<string, string>();
  const files: { name: string; bytes: number[]; folder: string; folderId: string; trashed?: boolean }[] = [];
  const folders = new Map<string, { id: string; name: string; children: Map<string, string> }>();
  const mkFolder = (name: string) => {
    const id = `f${folders.size}`;
    folders.set(id, { id, name, children: new Map() });
    return folderApi(id);
  };
  const folderApi = (id: string): unknown => {
    const f = folders.get(id)!;
    return {
      getId: () => id,
      getUrl: () => `https://drive/${id}`,
      getFoldersByName: (n: string) => {
        const child = f.children.get(n);
        let done = !child;
        return { hasNext: () => !done, next: () => ((done = true), folderApi(child!)) };
      },
      createFolder: (n: string) => {
        const c = mkFolder(n) as { getId(): string };
        f.children.set(n, c.getId());
        return c;
      },
      getFiles: () => {
        const lista = files.filter((x) => x.folderId === id && !x.trashed);
        let i = 0;
        return { hasNext: () => i < lista.length, next: () => ((x) => ({ getName: () => x.name, setTrashed: (t: boolean) => (x.trashed = t) }))(lista[i++]) };
      },
      createFile: (blob: { name: string; bytes: number[] }) => {
        files.push({ name: blob.name, bytes: blob.bytes, folder: f.name, folderId: id });
        return { getUrl: () => `https://drive/file/${files.length}` };
      },
    };
  };
  const signed = (buf: Buffer) => [...buf].map((b) => (b > 127 ? b - 256 : b));
  const bytesOf = (d: unknown) => (typeof d === 'string' ? Buffer.from(d, 'utf8') : Buffer.from((d as number[]).map((b) => b & 0xff)));
  const ui = { alert: () => undefined, ButtonSet: { OK_CANCEL: 1 }, Button: { OK: 1 } };
  const ctx = {
    SpreadsheetApp: {
      getActive: () => ({
        getSheetByName: (n: string) => sheets.get(n) ?? null,
        insertSheet: (n: string) => {
          const s = new FakeSheet(n);
          sheets.set(n, s);
          return s;
        },
      }),
      getUi: () => ui,
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k: string) => props.get(k) ?? null, setProperty: (k: string, v: string) => props.set(k, v) }) },
    CacheService: { getScriptCache: () => ({ get: (k: string) => cache.get(k) ?? null, put: (k: string, v: string) => cache.set(k, v), remove: (k: string) => cache.delete(k) }) },
    LockService: { getScriptLock: () => ({ waitLock: () => undefined, releaseLock: () => undefined }) },
    DriveApp: { createFolder: mkFolder, getFolderById: folderApi },
    ContentService: { createTextOutput: (t: string) => ({ setMimeType: () => ({ text: t }) }), MimeType: { JSON: 'json' } },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' },
      computeDigest: (_a: string, t: string) => signed(createHash('sha256').update(t, 'utf8').digest()),
      computeHmacSha256Signature: (t: string, k: string) => signed(createHmac('sha256', k).update(t, 'utf8').digest()),
      base64EncodeWebSafe: (d: unknown) => bytesOf(d).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
      base64DecodeWebSafe: (s: string) => signed(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64')),
      base64Decode: (s: string) => signed(Buffer.from(s, 'base64')),
      newBlob: (bytes: number[], _mime?: string, name?: string) => ({ name, bytes, getDataAsString: () => bytesOf(bytes).toString('utf8') }),
      getUuid: () => randomUUID(),
      formatDate: (d: Date) => d.toISOString().slice(0, 10),
    },
  };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../apps-script/Codigo.gs', import.meta.url), 'utf8'), ctx);
  const g = ctx as unknown as Record<string, (...a: unknown[]) => unknown>;
  const post = (body: unknown) => JSON.parse((g.doPost({ postData: { contents: JSON.stringify(body) } }) as { text: string }).text);
  const asignar = (nombre: string, pass: string) => {
    const u = sheets.get('Usuarios')!;
    const fila = u.rows.findIndex((r) => r[0] === nombre);
    const sal = 'sal-' + nombre;
    u.rows[fila][2] = createHash('sha256').update(sal + pass, 'utf8').digest('hex');
    u.rows[fila][3] = sal;
  };
  g.prepararHojas();
  return { g, post, sheets, files, asignar };
}

const payload = (id: string, revision = 0, extra: Record<string, unknown> = {}) => ({
  id,
  templateId: 'cedula-rec-6',
  templateName: 'Cédula de recorrido 6 · Las Choapas · 19/01/2027',
  templateVersion: 1,
  createdAt: Date.UTC(2027, 0, 19),
  revision,
  values: {},
  columnas: [
    { id: 'camioneta', label: 'Camioneta', texto: 'INE-045' },
    { id: 'obs', label: 'Observaciones', texto: '=HACK()' },
    { id: 'parada_1_foto1', label: 'Foto 1 · 2001 B', mediaId: 'm2' },
    { id: 'firma_tecnico', label: 'Firma del TOE', mediaId: 'm1' },
  ],
  ...extra,
});

test('Apps Script: contraseña, sesión, guardado en hoja y Drive, ediciones sin duplicar', () => {
  const { post, sheets, files, asignar } = entorno();
  const usuarios = sheets.get('Usuarios')!.rows.map((r) => r[0]);
  assert.deepEqual(usuarios.slice(1), ['Luis Jesús Méndez Ortiz', 'Derian Eli Luna Mariano', 'Ernesto de Jesús Lara Ramos', 'David Blanco Dionisio', 'Administrador']);

  assert.equal(post({ accion: 'login', nombre: 'Derian Eli Luna Mariano', password: 'x' }).status, 403); // sin contraseña asignada
  asignar('Derian Eli Luna Mariano', 'secreta1');
  const mal = post({ accion: 'login', nombre: 'Derian Eli Luna Mariano', password: 'otra' });
  assert.equal(mal.ok, false);
  assert.equal(mal.status, 401);
  const ses = post({ accion: 'login', nombre: 'derian eli luna mariano', password: 'secreta1' });
  assert.equal(ses.ok, true);
  assert.equal(ses.nombre, 'Derian Eli Luna Mariano');

  // Sin sesión válida no se acepta nada.
  assert.equal(post({ accion: 'enviar', token: 'falso.token', payload: payload('a1') }).status, 401);
  const tokenAlterado = ses.token.replace(/^./, (c: string) => (c === 'A' ? 'B' : 'A'));
  assert.equal(post({ accion: 'enviar', token: tokenAlterado, payload: payload('a1') }).status, 401);

  // La firma de una versión anterior de la app se descarta; la foto va a la carpeta de su casilla.
  const firma = { mediaId: 'm1', filename: 'signature-abc.png', mime: 'image/png', base64: Buffer.from('FIRMA').toString('base64') };
  const foto = { mediaId: 'm2', filename: 'Foto 1 - 2001 B.jpeg', mime: 'image/jpeg', tipo: 'photo', carpeta: 'Sección 2001 B', base64: Buffer.from('JPGDATA').toString('base64') };
  const archivo = [firma, foto];
  assert.equal(post({ accion: 'enviar', token: ses.token, payload: payload('a1'), files: archivo }).ok, true);
  const hoja = sheets.get('Cédula de recorrido 6 · Las Choapas · 19 01 2027')!;
  assert.ok(hoja, 'hoja por formulario');
  const enc = hoja.rows[0];
  const fila = hoja.rows[1];
  const col = (t: string) => fila[enc.indexOf(t)];
  assert.equal(col('Técnico'), 'Derian Eli Luna Mariano'); // lo pone el servidor según la sesión
  assert.equal(col('Camioneta'), 'INE-045');
  assert.equal(col('Observaciones'), "'=HACK()"); // nunca como fórmula
  assert.equal(col('Firma del TOE'), 'Firmada'); // las firmas no van a Drive
  assert.match(String(col('Foto 1 · 2001 B')), /^https:\/\/drive\/file\//);
  assert.equal(files.length, 1);
  assert.equal(files[0].folder, 'Sección 2001 B');
  assert.match(files[0].name, /^2027-01-1[89] Derian Eli Luna Mariano a1 Foto 1 - 2001 B\.jpeg$/);
  assert.equal(Buffer.from(files[0].bytes.map((b) => b & 0xff)).toString(), 'JPGDATA');

  // Reintento de la misma revisión: no duplica. Edición (revisión 1): reemplaza la fila.
  assert.equal(post({ accion: 'enviar', token: ses.token, payload: payload('a1'), files: archivo }).duplicada, true);
  const editada = payload('a1', 1);
  (editada.columnas[0] as { texto: string }).texto = 'INE-099';
  assert.equal(post({ accion: 'enviar', token: ses.token, payload: editada, files: archivo }).ok, true);
  assert.equal(hoja.rows.length, 2);
  assert.equal(hoja.rows[1][enc.indexOf('Camioneta')], 'INE-099');
  // La foto anterior va a la papelera: queda solo la de la edición.
  assert.deepEqual(files.map((x) => Boolean(x.trashed)), [true, false]);
  assert.equal(sheets.get('Registro')!.rows.length, 2);

  // Campo nuevo en la plantilla: se agrega su columna.
  const conNuevo = payload('a2', 0);
  conNuevo.columnas.push({ id: 'nuevo', label: 'Campo nuevo', texto: 'sí' });
  post({ accion: 'enviar', token: ses.token, payload: conNuevo, files: [] });
  assert.ok(hoja.rows[0].includes('Campo nuevo'));
  assert.equal(hoja.rows[2][hoja.rows[0].indexOf('Campo nuevo')], 'sí');
});

test('Apps Script: bloquea tras 5 intentos fallidos y rechaza usuarios dados de baja', () => {
  const { post, sheets, asignar } = entorno();
  asignar('David Blanco Dionisio', 'clave123');
  for (let i = 0; i < 5; i++) post({ accion: 'login', nombre: 'David Blanco Dionisio', password: 'mal' });
  assert.equal(post({ accion: 'login', nombre: 'David Blanco Dionisio', password: 'clave123' }).status, 429);

  asignar('Ernesto de Jesús Lara Ramos', 'clave456');
  const ses = post({ accion: 'login', nombre: 'Ernesto de Jesús Lara Ramos', password: 'clave456' });
  assert.equal(ses.ok, true);
  const u = sheets.get('Usuarios')!;
  u.rows[u.rows.findIndex((r) => r[0] === 'Ernesto de Jesús Lara Ramos')][4] = 'NO';
  assert.equal(post({ accion: 'enviar', token: ses.token, payload: payload('b1') }).status, 403);
});
