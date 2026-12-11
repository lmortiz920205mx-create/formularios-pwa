# Formularios sin conexión (PWA offline-first)

React + TypeScript + Tailwind + Dexie (IndexedDB) + Service Worker (Workbox / vite-plugin-pwa).

## Arranque

```bash
npm install
cp .env.example .env     # opcional
npm run dev              # desarrollo (el SW también corre en dev)
npm run build && npm run preview   # versión de producción, la mejor para probar offline
npm test                 # pruebas de validación (Node 22+)
npm run typecheck
```

## Plantilla Anexo 2

Al abrir la app por primera vez se instala sola la plantilla **Anexo 2 - Recopilación y Verificación de Domicilios para Casillas**
(`src/data/anexo2.ts`), copiada del Google Form: 11 secciones y 61 preguntas. Los `id` de los campos son los mismos nombres que usa
`generar.py` (`seccion_electoral`, `mesas_si_no`, ...). Si la borras, "Restaurar plantilla Anexo 2" la vuelve a crear.

Diferencias con el Google Form: las 3 cuadrículas (entorno de 50 m, sanitarios, mobiliario) pasan a ser una pregunta Sí/No por fila,
y la opción "Otro" de las casillas de vías de acceso / compañías es un campo de texto aparte (`*_otro`).

## Usuarios y administrador

La app abre siempre como **usuario**: puede llenar formularios y, en *Respuestas*, ver, **editar**, reintentar y descargar el CSV.
No puede crear, editar ni eliminar formularios, ni borrar respuestas.

El **administrador** toca *Administrador* (arriba) y escribe el PIN: puede hacer todo. La sesión dura hasta cerrar la app
o tocar *Salir*. Tras 5 PIN incorrectos hay que esperar 1 minuto.

- El PIN se define en GitHub: **Settings → Secrets and variables → Actions → New repository secret**, nombre `ADMIN_PIN`.
  El workflow solo publica su hash SHA-256; si falta el secreto, la publicación falla (y queda la versión anterior).
- Para cambiar el PIN: edita el secreto y vuelve a ejecutar el workflow (Actions → *Run workflow*).
- En local: pon `VITE_ADMIN_PIN_HASH` en `.env.local` (ver `.env.example`).
- Es un control de uso, no seguridad fuerte: todo corre en el teléfono y alguien con conocimientos técnicos podría saltárselo.
  Para seguridad real hace falta un backend con inicio de sesión.

Editar una respuesta ya enviada la regresa a la cola y se reenvía con el mismo `id` y `revision` mayor (ver contrato).

## Cómo probar el modo offline

1. `npm run build && npm run preview`, abre la URL una vez con internet (se precachea la app).
2. DevTools → Network → **Offline** (o modo avión). Recarga: la app sigue cargando.
3. Crea una plantilla (o "Cargar ejemplo"), llénala y envía: queda `pending` en *Respuestas*.
4. Quita el modo offline: la cola se sube sola (`pending → syncing → synced`).
5. DevTools → Application → *Service Workers* → "Sync" con la etiqueta `sync-submissions` simula Background Sync.

Con el mock (sin `VITE_API_URL`) ~15 % de los envíos falla a propósito para ver el estado `error` y el botón **Reintentar**
(`VITE_MOCK_FAIL_RATE=0` lo desactiva). Lo recibido por el "servidor" se ve en IndexedDB → `formularios-offline` → `mockServer`.

## Estructura

```
src/
├─ main.tsx / App.tsx        arranque, rutas (hash), ErrorBoundary, disparadores de sync
├─ sw.ts                     Service Worker: precache, navegación offline, evento `sync`
├─ types.ts                  modelos (FormTemplate, Draft, Submission, MediaRecord)
├─ pages/                    UI: Templates, Builder, Fill, Responses
├─ components/               Layout, ConnectionBadge, PwaStatus, ui, fields/ (FieldInput, SignaturePad, PhotoInput)
├─ hooks/                    useOnlineStatus, useSyncCounts (liveQuery), useMediaUrl
├─ storage/                  db (Dexie) + repos: templates, drafts, submissions (= cola), media
├─ sync/                     syncEngine (sin DOM, corre en página y SW), triggers
├─ api/                      contrato ApiClient, mockApi (IndexedDB), httpApi (fetch real)
└─ lib/                      validation, router, id, format
tests/                       validation.test.ts
```

## Contrato del backend

```
POST {VITE_API_URL}/submissions
  Idempotency-Key: <submission.id>           (o <submission.id>:r<n> si es la edición n)
  multipart/form-data: payload (JSON) + file:<mediaId> por cada foto/firma
  → 200/201 { "id": "..." }
  → 4xx rechazo definitivo (estado `error`, solo reintento manual)
  → 5xx / 408 / 429 temporal (reintento automático, backoff 30 s → 1 h, máx. 5)
```

El servidor debe tratar `Idempotency-Key` repetida como el mismo registro (la app puede reenviar si no llegó a
guardar la confirmación). Una respuesta editada llega con el mismo `id` y `revision` mayor en el payload: debe
reemplazar a la anterior (quedarse con la `revision` más alta). Para otro formato de API, edita solo `src/api/httpApi.ts`.

## Límites conocidos

- Background Sync solo existe en navegadores Chromium; en Safari/Firefox se sincroniza al abrir la app, al reconectar
  (`online`), al volver a la pestaña y cada 30 s mientras esté abierta.
- Las plantillas viven en el dispositivo (no se descargan de un servidor). Compartirlas entre dispositivos requeriría
  un endpoint `GET /templates` y su sincronización.
- Fotos y firmas se guardan como Blob en IndexedDB; el navegador puede limitar la cuota (la app pide almacenamiento persistente).

## Del celular al formato Anexo 2 (en lote)

1. En la PWA, captura los Anexo 2 (funciona sin conexión).
2. Ve a **Respuestas** y pulsa **Descargar CSV (Anexo 2)**. El CSV usa los mismos encabezados que el Google Form.
3. Pon en una misma carpeta: ese CSV, `generar.py` y `Anexo 2 formato editable.xlsx`.
4. Ejecuta `python generar.py`. Se crea la carpeta `salida_anexo2/` con un .xlsx por registro y un reporte de avisos.

Notas:
- Si hay varios CSV cuyo nombre contiene "Anexo 2", se usa el más reciente.
- En "Cantidades y medidas del equipo" sirven los dos estilos: `Mesas: 3, Sillas: 10` o `3 mesas, 10 sillas`.
- `generar.py` no llena las celdas de "Medidas" de carpas, lonas y toldos.

## Publicar en GitHub Pages (para probar en el celular)

1. Crea un repositorio en GitHub y sube el proyecto a la rama `main`.
2. En el repo: **Settings → Pages → Source: GitHub Actions**.
3. Cada `git push` a `main` ejecuta `.github/workflows/deploy.yml`, que prueba, compila y publica.
4. Abre `https://TU_USUARIO.github.io/NOMBRE_REPO/` en el celular (HTTPS, así que se puede instalar y funciona sin conexión).
