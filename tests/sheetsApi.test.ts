import test from 'node:test';
import assert from 'node:assert/strict';
import { createSheetsApi, iniciarSesion } from '../src/api/sheetsApi.ts';
import { ApiError, NetworkError } from '../src/api/types.ts';
import { sesionValida } from '../src/storage/sessionRepo.ts';

const respuesta = (body: unknown, status = 200) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });

test('inicio de sesión: envía JSON como text/plain y devuelve la sesión', async () => {
  let enviado: RequestInit | undefined;
  const s = await iniciarSesion('https://script/x', 'Derian', 'clave', async (_u, init) => {
    enviado = init;
    return respuesta({ ok: true, token: 't.k', nombre: 'Derian Eli Luna Mariano', rol: 'toe', expira: Date.now() + 1000 });
  });
  assert.equal((enviado!.headers as Record<string, string>)['Content-Type'], 'text/plain;charset=utf-8');
  assert.deepEqual(JSON.parse(String(enviado!.body)), { accion: 'login', nombre: 'Derian', password: 'clave' });
  assert.equal(s.nombre, 'Derian Eli Luna Mariano');
  assert.ok(sesionValida(s));
  assert.ok(!sesionValida({ ...s, expira: Date.now() - 1 }));
  await assert.rejects(
    iniciarSesion('https://script/x', 'Derian', 'mal', async () => respuesta({ ok: false, status: 401, error: 'Nombre o contraseña incorrectos.' })),
    /incorrectos/,
  );
});

const ses = (nombre = 'Derian Eli Luna Mariano') => async () => ({ nombre, rol: 'toe', token: 'tok', expira: Date.now() + 60_000 });

test('envío: archivos en base64, sin sesión no envía, errores temporales se reintentan', async () => {
  const payload = {
    id: 's1', templateId: 't', templateName: 'T', templateVersion: 1, createdAt: 1, revision: 0, values: {},
    files: [
      { mediaId: 'm1', filename: 'photo-m1.png', mime: 'image/png', blob: new Blob(['hola']), tipo: 'photo' as const, nombre: 'Foto 1 · 2001 B', carpeta: 'Sección 2001 B' },
      { mediaId: 'm9', filename: 'signature-m9.png', mime: 'image/png', blob: new Blob(['firma']), tipo: 'signature' as const, nombre: 'Firma' },
    ],
    columnas: [{ id: 'a', label: 'A', texto: 'x' }, { id: 'f', label: 'Firma', mediaId: 'm9' }],
  };
  let body: { accion: string; token: string; payload: Record<string, unknown>; files: { base64: string; filename: string; carpeta?: string }[] } | undefined;
  const api = createSheetsApi('https://script/x', ses(), async (_u, init) => {
    body = JSON.parse(String(init!.body));
    return respuesta({ ok: true, id: 's1' });
  });
  assert.equal((await api.submit(payload)).serverId, 's1');
  assert.equal(body!.accion, 'enviar');
  assert.equal(body!.token, 'tok');
  assert.equal(Buffer.from(body!.files[0].base64, 'base64').toString(), 'hola');
  assert.equal(body!.files.length, 1, 'las firmas no se suben');
  assert.equal(body!.files[0].filename, 'Foto 1 - 2001 B.png');
  assert.equal(body!.files[0].carpeta, 'Sección 2001 B');
  assert.equal(body!.payload.files, undefined);
  assert.deepEqual(body!.payload.columnas, [payload.columnas[0], { id: 'f', label: 'Firma', texto: 'Firmada' }]);

  // Una respuesta de otro técnico espera a que él inicie sesión; las que no tienen técnico sí se suben.
  assert.equal(await api.acepta!('David Blanco Dionisio'), false);
  assert.equal(await api.acepta!('derian eli luna mariano'), true);
  assert.equal(await api.acepta!(undefined), true);

  const sinSesion = createSheetsApi('u', async () => null, async () => assert.fail('no debe enviar'));
  await assert.rejects(sinSesion.submit(payload), (e) => e instanceof NetworkError && /sesión/.test(e.message));

  const caido = createSheetsApi('u', ses(), async () => {
    throw new TypeError('Failed to fetch');
  });
  await assert.rejects(caido.submit(payload), (e) => e instanceof NetworkError);

  const html = createSheetsApi('u', ses(), async () => respuesta('<html>Inicia sesión en Google</html>'));
  await assert.rejects(html.submit(payload), (e) => e instanceof ApiError && e.retryable && /publicada/.test(e.message));

  const rechazo = createSheetsApi('u', ses(), async () => respuesta({ ok: false, status: 400, error: 'Respuesta incompleta.' }));
  await assert.rejects(rechazo.submit(payload), (e) => e instanceof ApiError && !e.retryable);
});
