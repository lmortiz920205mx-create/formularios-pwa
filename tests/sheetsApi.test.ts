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

test('envío: archivos en base64, sin sesión no envía, errores temporales se reintentan', async () => {
  const payload = {
    id: 's1', templateId: 't', templateName: 'T', templateVersion: 1, createdAt: 1, revision: 0, values: {},
    files: [{ mediaId: 'm1', filename: 'f.png', mime: 'image/png', blob: new Blob(['hola']) }],
    columnas: [{ id: 'a', label: 'A', texto: 'x' }],
  };
  let body: { accion: string; token: string; payload: Record<string, unknown>; files: { base64: string }[] } | undefined;
  const api = createSheetsApi('https://script/x', async () => 'tok', async (_u, init) => {
    body = JSON.parse(String(init!.body));
    return respuesta({ ok: true, id: 's1' });
  });
  assert.equal((await api.submit(payload)).serverId, 's1');
  assert.equal(body!.accion, 'enviar');
  assert.equal(body!.token, 'tok');
  assert.equal(Buffer.from(body!.files[0].base64, 'base64').toString(), 'hola');
  assert.equal(body!.payload.files, undefined);
  assert.deepEqual(body!.payload.columnas, payload.columnas);

  const sinSesion = createSheetsApi('u', async () => null, async () => assert.fail('no debe enviar'));
  await assert.rejects(sinSesion.submit(payload), (e) => e instanceof NetworkError && /sesión/.test(e.message));

  const caido = createSheetsApi('u', async () => 'tok', async () => {
    throw new TypeError('Failed to fetch');
  });
  await assert.rejects(caido.submit(payload), (e) => e instanceof NetworkError);

  const html = createSheetsApi('u', async () => 'tok', async () => respuesta('<html>Inicia sesión en Google</html>'));
  await assert.rejects(html.submit(payload), (e) => e instanceof ApiError && e.retryable && /publicada/.test(e.message));

  const rechazo = createSheetsApi('u', async () => 'tok', async () => respuesta({ ok: false, status: 400, error: 'Respuesta incompleta.' }));
  await assert.rejects(rechazo.submit(payload), (e) => e instanceof ApiError && !e.retryable);
});
