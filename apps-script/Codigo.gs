/**
 * Formularios PWA · servidor en Google Sheets (14 JDE Minatitlán).
 *
 * - Cada respuesta enviada desde la app queda en una hoja por formulario (una fila por respuesta)
 *   y en la hoja "Registro"; las fotos se guardan en Drive en una carpeta por casilla y la fila trae su enlace.
 *   Las firmas NO se suben: se quedan en el teléfono y en la cédula PDF (la hoja solo dice "Firmada").
 * - Cada técnico entra con su contraseña. Las contraseñas se guardan cifradas (SHA-256 con sal)
 *   en la hoja "Usuarios"; nadie las puede leer, solo volver a asignar.
 * - Una respuesta editada en la app se reenvía con el mismo ID y reemplaza su fila.
 *
 * Instalación: ver apps-script/LEEME.md.
 */

var HOJA_USUARIOS = 'Usuarios';
var HOJA_REGISTRO = 'Registro';
var CARPETA_RAIZ = 'Formularios PWA (archivos)';
var DIAS_SESION = 30;
var MAX_INTENTOS = 5;
var BLOQUEO_SEG = 600;
var TOES = ['Luis Jesús Méndez Ortiz', 'Derian Eli Luna Mariano', 'Ernesto de Jesús Lara Ramos', 'David Blanco Dionisio'];
var FIJAS = ['ID', 'Revisión', 'Técnico', 'Capturada', 'Recibida', 'Archivos'];

// ------------------------------------------------------------------ Menú de la hoja

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Formularios PWA')
    .addItem('1. Preparar hojas', 'prepararHojas')
    .addItem('2. Asignar contraseña', 'asignarContrasena')
    .addItem('Agregar usuario', 'agregarUsuario')
    .addToUi();
}

function prepararHojas() {
  var ss = SpreadsheetApp.getActive();
  var u = ss.getSheetByName(HOJA_USUARIOS);
  if (!u) {
    u = ss.insertSheet(HOJA_USUARIOS);
    u.appendRow(['Nombre', 'Rol', 'Hash', 'Sal', 'Activo']);
    TOES.forEach(function (n) {
      u.appendRow([n, 'toe', '', '', 'SI']);
    });
    u.appendRow(['Administrador', 'admin', '', '', 'SI']);
    u.setFrozenRows(1);
    u.getRange('A1:E1').setFontWeight('bold');
    u.hideColumns(3, 2);
  }
  var r = ss.getSheetByName(HOJA_REGISTRO);
  if (!r) {
    r = ss.insertSheet(HOJA_REGISTRO);
    r.appendRow(['ID', 'Revisión', 'Técnico', 'Formulario', 'Capturada', 'Recibida', 'Archivos', 'Hoja']);
    r.setFrozenRows(1);
    r.getRange('A1:H1').setFontWeight('bold');
  }
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SECRETO')) props.setProperty('SECRETO', Utilities.getUuid() + Utilities.getUuid());
  carpetaRaiz_();
  SpreadsheetApp.getUi().alert(
    'Hojas listas. Ahora asigna una contraseña a cada técnico y al Administrador (menú Formularios PWA → 2. Asignar contraseña).',
  );
}

function asignarContrasena() {
  var ui = SpreadsheetApp.getUi();
  var r1 = ui.prompt('Asignar contraseña', 'Nombre del usuario tal como aparece en la hoja "Usuarios":', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  var fila = buscarUsuario_(r1.getResponseText());
  if (!fila) return ui.alert('No existe ese usuario en la hoja "Usuarios".');
  var r2 = ui.prompt('Contraseña para ' + fila.nombre, 'Escribe la nueva contraseña (mínimo 6 caracteres):', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  var pass = r2.getResponseText();
  if (pass.length < 6) return ui.alert('La contraseña debe tener al menos 6 caracteres.');
  var sal = Utilities.getUuid();
  var hoja = SpreadsheetApp.getActive().getSheetByName(HOJA_USUARIOS);
  hoja.getRange(fila.fila, 3, 1, 2).setValues([[sha256Hex_(sal + pass), sal]]);
  ui.alert('Contraseña asignada a ' + fila.nombre + '. Compártela con esa persona en privado.');
}

function agregarUsuario() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Agregar usuario', 'Nombre completo del nuevo técnico:', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK || !r.getResponseText().trim()) return;
  SpreadsheetApp.getActive().getSheetByName(HOJA_USUARIOS).appendRow([r.getResponseText().trim(), 'toe', '', '', 'SI']);
  ui.alert('Agregado. Asígnale una contraseña y pide que se agregue su perfil en la app.');
}

// ------------------------------------------------------------------ Web app

function doGet() {
  return json_({ ok: true, servicio: 'Formularios PWA' });
}

function doPost(e) {
  var out;
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (req.accion === 'login') out = login_(req);
    else if (req.accion === 'enviar') out = enviar_(req);
    else throw error_(400, 'Acción desconocida.');
  } catch (x) {
    out = { ok: false, status: x.status || 500, error: String((x && x.message) || x) };
  }
  return json_(out);
}

function login_(req) {
  var nombre = String(req.nombre || '').trim();
  var cache = CacheService.getScriptCache();
  var clave = 'intentos:' + normaliza_(nombre);
  var intentos = Number(cache.get(clave) || 0);
  if (intentos >= MAX_INTENTOS) throw error_(429, 'Demasiados intentos. Espera 10 minutos e inténtalo de nuevo.');
  var u = buscarUsuario_(nombre);
  var ok = u && u.activo && u.hash && sha256Hex_(u.sal + String(req.password || '')) === u.hash;
  if (!ok) {
    cache.put(clave, String(intentos + 1), BLOQUEO_SEG);
    if (u && u.activo && !u.hash) throw error_(403, 'Aún no tienes contraseña asignada. Pídela al administrador.');
    throw error_(401, 'Nombre o contraseña incorrectos.');
  }
  cache.remove(clave);
  var expira = Date.now() + DIAS_SESION * 864e5;
  return { ok: true, token: firmar_({ n: u.nombre, r: u.rol, e: expira }), nombre: u.nombre, rol: u.rol, expira: expira };
}

function enviar_(req) {
  var sesion = verificar_(req.token);
  var p = req.payload || {};
  if (!p.id || !p.templateName) throw error_(400, 'Respuesta incompleta.');
  var revision = Number(p.revision || 0);
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var ss = SpreadsheetApp.getActive();
    var registro = ss.getSheetByName(HOJA_REGISTRO);
    if (!registro) throw error_(500, 'El servidor no está preparado (menú Formularios PWA → Preparar hojas).');
    var filaReg = buscarFila_(registro, p.id);
    if (filaReg) {
      var revGuardada = Number(registro.getRange(filaReg, 2).getValue() || 0);
      if (revision <= revGuardada) return { ok: true, id: p.id, duplicada: true }; // reintento: ya estaba
    }

    // Fotos a Drive: Formularios PWA (archivos) / <formulario> / <casilla, p. ej. "Sección 2001 B"> / <fecha técnico id foto>.
    // Las firmas no se guardan en Drive (solo se anota "Firmada" en la hoja).
    var carpeta = subcarpeta_(carpetaRaiz_(), limpia_(p.templateName, 80));
    var id8 = String(p.id).slice(0, 8);
    var prefijo = fechaIso_(p.createdAt) + ' ' + sesion.n + ' ' + id8 + ' ';
    var enlaces = {};
    var firmas = {};
    var limpias = {};
    (req.files || []).forEach(function (f) {
      if (f.tipo === 'signature' || /^signature-/.test(String(f.filename || ''))) {
        firmas[f.mediaId] = true; // versión anterior de la app: se descarta
        return;
      }
      var destino = subcarpeta_(carpeta, f.carpeta ? limpia_(f.carpeta, 80) : 'Otras fotos');
      // Edición: se quitan las fotos anteriores de esta respuesta en esa carpeta (van a la papelera de Drive).
      if (revision > 0 && !limpias[destino.getId()]) {
        limpias[destino.getId()] = true;
        var viejas = destino.getFiles();
        while (viejas.hasNext()) {
          var v = viejas.next();
          if (v.getName().indexOf(' ' + id8 + ' ') >= 0) v.setTrashed(true);
        }
      }
      var nombre = prefijo + limpia_(f.filename || f.mediaId, 100);
      var blob = Utilities.newBlob(Utilities.base64Decode(f.base64), f.mime || 'application/octet-stream', nombre);
      enlaces[f.mediaId] = destino.createFile(blob).getUrl();
    });

    // Hoja del formulario: columnas fijas + una por campo (por etiqueta; se agregan si la plantilla cambió).
    var hojaNombre = limpia_(p.templateName, 90);
    var hoja = ss.getSheetByName(hojaNombre) || ss.insertSheet(hojaNombre);
    if (hoja.getLastRow() === 0) {
      hoja.appendRow(FIJAS);
      hoja.setFrozenRows(1);
    }
    var encabezado = hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0];
    var fila = new Array(encabezado.length).fill('');
    var poner = function (titulo, valor) {
      var i = encabezado.indexOf(titulo);
      if (i < 0) {
        encabezado.push(titulo);
        fila.push('');
        hoja.getRange(1, encabezado.length).setValue(titulo);
        i = encabezado.length - 1;
      }
      // Un texto que empieza con = + - @ se guarda como texto, nunca como fórmula.
      fila[i] = typeof valor === 'string' && /^[=+\-@]/.test(valor) ? "'" + valor : valor;
    };
    poner('ID', p.id);
    poner('Revisión', revision);
    poner('Técnico', sesion.n);
    poner('Capturada', new Date(Number(p.createdAt) || Date.now()));
    poner('Recibida', new Date());
    poner('Archivos', carpeta.getUrl());
    (p.columnas || []).forEach(function (c) {
      var v = c.mediaId ? (firmas[c.mediaId] ? 'Firmada' : enlaces[c.mediaId] || '') : c.texto;
      poner(String(c.label || c.id), v === undefined || v === null ? '' : v);
    });
    hoja.getRange(1, 1, 1, encabezado.length).setFontWeight('bold');
    var filaHoja = buscarFila_(hoja, p.id);
    if (filaHoja) hoja.getRange(filaHoja, 1, 1, fila.length).setValues([fila]);
    else hoja.appendRow(fila);

    var datosReg = [p.id, revision, sesion.n, p.templateName, new Date(Number(p.createdAt) || Date.now()), new Date(), carpeta.getUrl(), hojaNombre];
    if (filaReg) registro.getRange(filaReg, 1, 1, datosReg.length).setValues([datosReg]);
    else registro.appendRow(datosReg);
    return { ok: true, id: p.id };
  } finally {
    lock.releaseLock();
  }
}

// ------------------------------------------------------------------ Sesión (token firmado)

function firmar_(datos) {
  var cuerpo = Utilities.base64EncodeWebSafe(JSON.stringify(datos), Utilities.Charset.UTF_8);
  return cuerpo + '.' + hmac_(cuerpo);
}

function verificar_(token) {
  var partes = String(token || '').split('.');
  if (partes.length !== 2 || hmac_(partes[0]) !== partes[1]) throw error_(401, 'Sesión no válida: vuelve a iniciar sesión.');
  var datos = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(partes[0])).getDataAsString('UTF-8'));
  if (!datos.e || datos.e < Date.now()) throw error_(401, 'Tu sesión venció: vuelve a iniciar sesión.');
  var u = buscarUsuario_(datos.n);
  if (!u || !u.activo) throw error_(403, 'Usuario dado de baja.');
  return datos;
}

function hmac_(texto) {
  var secreto = PropertiesService.getScriptProperties().getProperty('SECRETO');
  if (!secreto) throw error_(500, 'El servidor no está preparado (menú Formularios PWA → Preparar hojas).');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(texto, secreto));
}

// ------------------------------------------------------------------ Utilidades

function buscarUsuario_(nombre) {
  var hoja = SpreadsheetApp.getActive().getSheetByName(HOJA_USUARIOS);
  if (!hoja || hoja.getLastRow() < 2) return null;
  var datos = hoja.getRange(2, 1, hoja.getLastRow() - 1, 5).getValues();
  var buscado = normaliza_(nombre);
  for (var i = 0; i < datos.length; i++) {
    if (normaliza_(datos[i][0]) === buscado && buscado)
      return {
        fila: i + 2,
        nombre: String(datos[i][0]).trim(),
        rol: String(datos[i][1] || 'toe').trim(),
        hash: String(datos[i][2] || ''),
        sal: String(datos[i][3] || ''),
        activo: String(datos[i][4] || '').trim().toUpperCase() !== 'NO',
      };
  }
  return null;
}

function buscarFila_(hoja, id) {
  if (hoja.getLastRow() < 2) return 0;
  var ids = hoja.getRange(2, 1, hoja.getLastRow() - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}

function carpetaRaiz_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('CARPETA');
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (x) {
      /* se borró: se crea otra */
    }
  }
  var c = DriveApp.createFolder(CARPETA_RAIZ);
  props.setProperty('CARPETA', c.getId());
  return c;
}

function subcarpeta_(padre, nombre) {
  var it = padre.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : padre.createFolder(nombre);
}

function sha256Hex_(texto) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texto, Utilities.Charset.UTF_8)
    .map(function (b) {
      return ('0' + (b & 0xff).toString(16)).slice(-2);
    })
    .join('');
}

function normaliza_(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function limpia_(s, max) {
  return String(s || 'Formulario').replace(/[\[\]*?:\/\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function fechaIso_(ms) {
  return Utilities.formatDate(new Date(Number(ms) || Date.now()), 'America/Mexico_City', 'yyyy-MM-dd');
}

function error_(status, mensaje) {
  var e = new Error(mensaje);
  e.status = status;
  return e;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
