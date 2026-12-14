# Servidor en Google Sheets (respuestas en línea y contraseñas)

Con esto, las respuestas de los técnicos se suben solas a una hoja de cálculo de Google:

- hay una pestaña por formulario y una fila por respuesta;
- todo queda en **una sola carpeta de Drive**, **Formularios PWA – 14 JDE**, con la hoja de cálculo dentro y las fotos ordenadas por recorrido y sección:
  ```
  Formularios PWA – 14 JDE/
    (la hoja de cálculo)
    Fotos/
      Recorrido 10 · 063 Las Choapas · 2027-01-22/
        Sección 1441 B/
        Sección 1442 E1/
        Otras fotos/        (croquis y fotos sin casilla)
      Anexo 2 …/
        Sección 2001 …/
  ```
  Para que otra persona vea todo, comparte solo esa carpeta, con permiso de **Lector**. La fila de cada respuesta trae el enlace de cada foto;
- las firmas **no** se suben a Drive: se quedan en el teléfono y en la cédula PDF; la hoja solo dice "Firmada";
- cada técnico entra a la app con su propia contraseña.

El administrador ve todo en la hoja (o desde la app: **Respuestas → "Ver todas las respuestas"**) y puede borrar respuestas desde la app.

Se hace una sola vez y tarda unos 15 minutos. Usa la cuenta de Google que será dueña de los datos: la hoja, la carpeta de Drive y el script quedan en esa cuenta.

## 1. Crear la hoja y pegar el script

1. Entra a <https://sheets.google.com> y crea una hoja en blanco. Llámala, por ejemplo, **Formularios PWA – 14 JDE**.
2. Menú **Extensiones → Apps Script**.
3. Borra lo que trae el archivo `Código.gs` y pega **todo** el contenido de `apps-script/Codigo.gs`.
4. Guarda (icono de disco). Nombra el proyecto **Formularios PWA**.

## 2. Preparar las hojas y asignar contraseñas

1. Regresa a la hoja y recárgala (F5). Aparece el menú **Formularios PWA**.
2. Ejecuta **Formularios PWA → 1. Preparar hojas**.
   - Google pide autorizar el script: **Revisar permisos**, elige tu cuenta, luego **Configuración avanzada → Ir a Formularios PWA (no seguro) → Permitir**.
   - El aviso de "no seguro" sale porque el script es tuyo y no está publicado en la tienda de Google.
   - Se crean las pestañas **Usuarios** (con los 4 TOE y el Administrador), **Registro** y una oculta **Borradas**, y la carpeta de Drive **Formularios PWA – 14 JDE**; la hoja se mueve dentro de esa carpeta.
3. Ejecuta **Formularios PWA → 2. Asignar contraseña** una vez por cada persona.
   - Escribe el nombre tal como aparece en la pestaña **Usuarios** y luego su contraseña (mínimo 6 caracteres).
   - Entrega cada contraseña en privado.
   - Las contraseñas se guardan cifradas: nadie, ni el administrador, puede leerlas, solo asignar una nueva.

## 3. Publicar como aplicación web

1. En Apps Script: **Implementar → Nueva implementación**.
2. En el engrane de "Tipo", elige **Aplicación web**.
3. **Ejecutar como: Yo**. **Quién tiene acceso: Cualquier usuario**.
   - Es necesario para que la app pueda enviar sin cuentas de Google.
   - La protección la dan las contraseñas de cada técnico.
4. **Implementar** y copia la **URL de la aplicación web**. Termina en `/exec`.

## 4. Conectar la app

Las dos direcciones van en el archivo `.env.production` del repositorio:

- `VITE_SHEETS_URL`: la URL de la aplicación web (la que termina en `/exec`);
- `VITE_SHEETS_HOJA`: la URL de la hoja de cálculo.

No son secretas (quedan visibles en la app publicada): la protección la dan las contraseñas.

Al publicar de nuevo la app:

- cada técnico verá la pantalla de contraseña;
- sus respuestas nuevas se subirán solas al tener internet;
- todas las respuestas que ya estaban guardadas en cada teléfono se suben a la hoja la primera vez, a nombre del técnico que inicie sesión ahí. Antes de entrar, quedan en espera.

## Uso diario

- **Técnico:** entra una vez con su contraseña (necesita internet esa vez). La sesión dura 30 días y funciona sin conexión; al vencer, vuelve a pedir la contraseña.
- **Cerrar sesión:** botón **Cerrar sesión** junto al nombre, arriba. Lo que no se haya subido se queda en el teléfono y se sube cuando ese técnico vuelva a entrar.
- **Administrador:** en la app elige **🔑 Administrador** y entra con la contraseña asignada en la hoja. Ve todos los formularios y respuestas, y puede crear o borrar formularios. (El PIN de administrador anterior ya no se usa.)
- **Borrar una respuesta (solo Administrador):** en la app, **Respuestas → ☁️ Respuestas en la nube** muestra todas las de todos los técnicos; **Borrar** quita su fila de la hoja y del Registro y manda sus fotos a la papelera de Drive. El botón **Borrar** de una respuesta guardada en el teléfono hace lo mismo y además la quita del teléfono. Necesita internet. Las fotos se pueden recuperar desde la papelera de Drive durante 30 días. Una respuesta borrada no vuelve a subirse aunque algún teléfono la reenvíe (queda anotada en la pestaña oculta **Borradas**).
- **Dar de baja a alguien:** en la pestaña **Usuarios**, escribe `NO` en la columna **Activo**. Su sesión deja de funcionar de inmediato.
- **Técnico nuevo:** menú **Formularios PWA → Agregar usuario**, asígnale contraseña y pide que se agregue su perfil en la app.
- **Ediciones:** si un técnico edita una respuesta ya enviada, su fila se reemplaza y sus fotos anteriores pasan a la papelera de Drive, sustituidas por las nuevas.
- **Si cambias el script:** guarda y ve a **Implementar → Gestionar implementaciones → Editar (lápiz) → Versión: Nueva versión → Implementar**. La URL no cambia.

## Seguridad

- Sin contraseña válida, la URL `/exec` no permite subir ni leer nada.
- Tras 5 contraseñas incorrectas seguidas, ese usuario queda bloqueado 10 minutos.
- La hoja y la carpeta de Drive son privadas de la cuenta dueña. Compártelas solo con quien deba ver los datos.
- Antes de subir nombres y domicilios a una cuenta de Google, confirma que lo permite tu área.
