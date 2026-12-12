// Posiciones (en puntos, hoja carta 612×792) de cada dato sobre el formato oficial del Anexo 2.
// Generado a partir de "Anexo 2 formato editable.xlsx" (hoja Formato) con las mismas celdas que usa generar.py.
// Fondos: public/anexo2/fondo-1.svg y fondo-2.svg (el formato vacío exportado por Excel). No editar a mano.

/** Texto: caja de la línea (x, y, ancho, alto), tamaño de letra y, si continúa, la segunda línea (cx, cy, cw, ch). */
export interface TextoPos {
  p: number;
  x: number;
  y: number;
  w: number;
  h: number;
  fs: number;
  b: boolean;
  al: 'left' | 'center';
  cx?: number;
  cy?: number;
  cw?: number;
  ch?: number;
}
/** Casilla para marcar con X: centro. */
export interface MarcaPos {
  p: number;
  cx: number;
  cy: number;
}

export const ANEXO2_PAGINAS = 2;
export const ANEXO2_TEXTOS: Record<string, TextoPos> = {
 "tipo_proceso": {
  "p": 0,
  "x": 26.6,
  "y": 71.32,
  "w": 558.82,
  "h": 14.4,
  "fs": 10,
  "b": true,
  "al": "center"
 },
 "organo": {
  "p": 0,
  "x": 159.1,
  "y": 106.36,
  "w": 230.44,
  "h": 14.4,
  "fs": 10,
  "b": true,
  "al": "center"
 },
 "actividad": {
  "p": 0,
  "x": 89.97,
  "y": 141.04,
  "w": 149.79,
  "h": 11.52,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "fecha": {
  "p": 0,
  "x": 478.84,
  "y": 123.28,
  "w": 106.58,
  "h": 11.52,
  "fs": 10,
  "b": false,
  "al": "left"
 },
 "entidad": {
  "p": 0,
  "x": 389.54,
  "y": 141.04,
  "w": 138.27,
  "h": 11.52,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "junta_numero": {
  "p": 0,
  "x": 239.76,
  "y": 161.32,
  "w": 72.01,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "seccion_electoral": {
  "p": 0,
  "x": 389.54,
  "y": 161.32,
  "w": 89.3,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "distrito_local": {
  "p": 0,
  "x": 239.76,
  "y": 173.08,
  "w": 72.01,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "manzana_electoral": {
  "p": 0,
  "x": 389.54,
  "y": 173.08,
  "w": 89.3,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "ut": {
  "p": 0,
  "x": 527.81,
  "y": 173.68,
  "w": 57.61,
  "h": 12.96,
  "fs": 8,
  "b": true,
  "al": "left"
 },
 "coordenadas": {
  "p": 0,
  "x": 389.54,
  "y": 202.12,
  "w": 195.88,
  "h": 15.12,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "tiempo_ine": {
  "p": 0,
  "x": 245.52,
  "y": 448.05,
  "w": 74.89,
  "h": 11.52,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "distancia_ine": {
  "p": 0,
  "x": 245.52,
  "y": 458.97,
  "w": 74.89,
  "h": 11.52,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "tiempo_opl": {
  "p": 0,
  "x": 527.81,
  "y": 448.05,
  "w": 57.61,
  "h": 11.52,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "distancia_opl": {
  "p": 0,
  "x": 527.81,
  "y": 458.97,
  "w": 57.61,
  "h": 11.52,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "num_casillas": {
  "p": 0,
  "x": 159.1,
  "y": 554.85,
  "w": 80.65,
  "h": 21.6,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "medidas_m2": {
  "p": 0,
  "x": 389.54,
  "y": 554.85,
  "w": 89.3,
  "h": 21.6,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "vias_acceso_otro": {
  "p": 0,
  "x": 389.54,
  "y": 608.04,
  "w": 195.88,
  "h": 11.52,
  "fs": 10,
  "b": false,
  "al": "left"
 },
 "tiempo_tel_publico": {
  "p": 0,
  "x": 239.76,
  "y": 684.95,
  "w": 72.01,
  "h": 15.84,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "distancia_tel_publico": {
  "p": 0,
  "x": 389.54,
  "y": 684.95,
  "w": 89.3,
  "h": 15.84,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "companias_otro": {
  "p": 0,
  "x": 478.84,
  "y": 732.11,
  "w": 103.7,
  "h": 11.52,
  "fs": 10,
  "b": true,
  "al": "left"
 },
 "ubicacion_casilla": {
  "p": 0,
  "x": 159.1,
  "y": 420.81,
  "w": 426.32,
  "h": 18.0,
  "fs": 11,
  "b": false,
  "al": "left"
 },
 "alt1_ubicacion": {
  "p": 1,
  "x": 159.1,
  "y": 501.33,
  "w": 426.32,
  "h": 11.52,
  "fs": 11,
  "b": false,
  "al": "left"
 },
 "alt1_manzana": {
  "p": 1,
  "x": 389.54,
  "y": 512.25,
  "w": 195.88,
  "h": 11.52,
  "fs": 11,
  "b": false,
  "al": "left"
 },
 "alt1_vias_otro": {
  "p": 1,
  "x": 389.54,
  "y": 545.01,
  "w": 195.88,
  "h": 11.52,
  "fs": 11,
  "b": false,
  "al": "left"
 },
 "consejero": {
  "p": 1,
  "x": 478.84,
  "y": 702.47,
  "w": 106.58,
  "h": 11.52,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "domicilio": {
  "p": 0,
  "x": 89.97,
  "y": 366.07,
  "w": 495.45,
  "h": 11.52,
  "fs": 8,
  "b": false,
  "al": "left",
  "cx": 26.6,
  "cy": 377.59,
  "cw": 558.82,
  "ch": 15.84
 },
 "referencia": {
  "p": 0,
  "x": 89.97,
  "y": 390.79,
  "w": 495.45,
  "h": 18.0,
  "fs": 11,
  "b": false,
  "al": "left",
  "cx": 26.6,
  "cy": 408.79,
  "cw": 558.82,
  "ch": 15.12
 },
 "alt1_direccion": {
  "p": 1,
  "x": 159.1,
  "y": 457.65,
  "w": 426.32,
  "h": 11.52,
  "fs": 11,
  "b": false,
  "al": "left",
  "cx": 26.6,
  "cy": 469.17,
  "cw": 558.82,
  "ch": 11.52
 },
 "alt1_ref_ubic": {
  "p": 1,
  "x": 89.97,
  "y": 479.49,
  "w": 495.45,
  "h": 11.52,
  "fs": 11,
  "b": false,
  "al": "left",
  "cx": 26.6,
  "cy": 491.01,
  "cw": 558.82,
  "ch": 11.52
 },
 "alt2_bloque": {
  "p": 1,
  "x": 159.1,
  "y": 582.36,
  "w": 426.32,
  "h": 11.52,
  "fs": 11,
  "b": false,
  "al": "left",
  "cx": 26.6,
  "cy": 593.88,
  "cw": 558.82,
  "ch": 11.52
 },
 "cant_mesas": {
  "p": 1,
  "x": 389.54,
  "y": 331.63,
  "w": 89.3,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "cant_tablones": {
  "p": 1,
  "x": 389.54,
  "y": 343.39,
  "w": 89.3,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "cant_sillas": {
  "p": 1,
  "x": 389.54,
  "y": 355.15,
  "w": 89.3,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "cant_carpas": {
  "p": 1,
  "x": 389.54,
  "y": 366.91,
  "w": 89.3,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "cant_lonas": {
  "p": 1,
  "x": 389.54,
  "y": 378.67,
  "w": 89.3,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "cant_toldos": {
  "p": 1,
  "x": 389.54,
  "y": 390.43,
  "w": 89.3,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "cant_lamparas": {
  "p": 1,
  "x": 389.54,
  "y": 402.19,
  "w": 89.3,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "med_carpas": {
  "p": 1,
  "x": 527.81,
  "y": 366.91,
  "w": 57.61,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "med_lonas": {
  "p": 1,
  "x": 527.81,
  "y": 378.67,
  "w": 57.61,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 },
 "med_toldos": {
  "p": 1,
  "x": 527.81,
  "y": 390.43,
  "w": 57.61,
  "h": 12.96,
  "fs": 8,
  "b": false,
  "al": "left"
 }
};

/** Clave "campo:opción" (p. ej. "isla:Sí"). */
export const ANEXO2_MARCAS: Record<string, MarcaPos> = {
 "isla:Sí": {
  "p": 0,
  "cx": 183.59,
  "cy": 209.32
 },
 "isla:No": {
  "p": 0,
  "cx": 225.35,
  "cy": 209.32
 },
 "tipo_casilla:Básica": {
  "p": 0,
  "cx": 222.47,
  "cy": 228.88
 },
 "tipo_casilla:Contigua": {
  "p": 0,
  "cx": 298.81,
  "cy": 228.88
 },
 "tipo_casilla:Extraordinaria": {
  "p": 0,
  "cx": 425.55,
  "cy": 228.88
 },
 "tipo_casilla:Especial": {
  "p": 0,
  "cx": 543.65,
  "cy": 228.88
 },
 "tipo_domicilio:Escuela": {
  "p": 0,
  "cx": 215.27,
  "cy": 254.23
 },
 "tipo_domicilio:Lugar Público": {
  "p": 0,
  "cx": 310.33,
  "cy": 254.23
 },
 "tipo_domicilio:Oficina Pública": {
  "p": 0,
  "cx": 403.95,
  "cy": 254.23
 },
 "tipo_domicilio:Domicilio Particular": {
  "p": 0,
  "cx": 565.26,
  "cy": 254.23
 },
 "proceso_anterior:Proceso ordinario/extraordinario": {
  "p": 0,
  "cx": 365.06,
  "cy": 307.87
 },
 "proceso_anterior:Consulta Popular": {
  "p": 0,
  "cx": 365.06,
  "cy": 322.27
 },
 "proceso_anterior:Revocación de mandato": {
  "p": 0,
  "cx": 537.89,
  "cy": 322.27
 },
 "tipo_acceso:Plano": {
  "p": 0,
  "cx": 291.61,
  "cy": 635.16
 },
 "tipo_acceso:Declive": {
  "p": 0,
  "cx": 363.62,
  "cy": 635.16
 },
 "tipo_acceso:Pedregal": {
  "p": 0,
  "cx": 447.16,
  "cy": 635.16
 },
 "tipo_acceso:Escalón": {
  "p": 0,
  "cx": 545.09,
  "cy": 635.16
 },
 "comunicacion:Telefonía pública: Urbana": {
  "p": 0,
  "cx": 290.17,
  "cy": 657.0
 },
 "comunicacion:Telefonía pública: Rural": {
  "p": 0,
  "cx": 389.54,
  "cy": 657.0
 },
 "comunicacion:Telefonía satelital": {
  "p": 0,
  "cx": 546.53,
  "cy": 657.0
 },
 "comunicacion:Teléfono de Tarjeta": {
  "p": 0,
  "cx": 114.45,
  "cy": 678.12
 },
 "comunicacion:Teléfono de Monedas": {
  "p": 0,
  "cx": 259.92,
  "cy": 678.12
 },
 "comunicacion:Teléfono vía operadora": {
  "p": 0,
  "cx": 431.31,
  "cy": 678.12
 },
 "companias_celular:Telcel": {
  "p": 0,
  "cx": 197.99,
  "cy": 737.87
 },
 "companias_celular:Unefon / AT&T": {
  "p": 0,
  "cx": 310.33,
  "cy": 737.87
 },
 "companias_celular:Movistar": {
  "p": 0,
  "cx": 379.46,
  "cy": 737.87
 },
 "requerimientos_faltantes:Rampa fija": {
  "p": 1,
  "cx": 94.29,
  "cy": 275.71
 },
 "requerimientos_faltantes:Rampa móvil": {
  "p": 1,
  "cx": 200.87,
  "cy": 275.71
 },
 "requerimientos_faltantes:Señalización": {
  "p": 1,
  "cx": 306.01,
  "cy": 275.71
 },
 "requerimientos_faltantes:Pasamanos": {
  "p": 1,
  "cx": 412.59,
  "cy": 275.71
 },
 "requerimientos_faltantes:Acordonamiento": {
  "p": 1,
  "cx": 556.61,
  "cy": 275.71
 },
 "alternos_estado:No se cuenta": {
  "p": 1,
  "cx": 556.61,
  "cy": 425.49
 },
 "alt1_tipo:Escuela": {
  "p": 1,
  "cx": 221.03,
  "cy": 444.21
 },
 "alt1_tipo:Oficina Pública": {
  "p": 1,
  "cx": 314.65,
  "cy": 444.21
 },
 "alt1_tipo:Domicilio Particular": {
  "p": 1,
  "cx": 439.95,
  "cy": 444.21
 },
 "alt1_tipo:Lugar Público": {
  "p": 1,
  "cx": 552.29,
  "cy": 444.21
 },
 "cargo:VE": {
  "p": 1,
  "cx": 125.98,
  "cy": 707.75
 },
 "cargo:VS": {
  "p": 1,
  "cx": 193.67,
  "cy": 707.75
 },
 "cargo:VOE": {
  "p": 1,
  "cx": 277.2,
  "cy": 707.75
 },
 "cargo:VECEyEC": {
  "p": 1,
  "cx": 369.38,
  "cy": 707.75
 },
 "cargo:VRFE": {
  "p": 1,
  "cx": 447.16,
  "cy": 707.75
 },
 "cargo:CAE": {
  "p": 1,
  "cx": 197.99,
  "cy": 729.59
 },
 "cargo:SE": {
  "p": 1,
  "cx": 282.97,
  "cy": 729.59
 },
 "cargo:Técnico/ Admvo": {
  "p": 1,
  "cx": 435.63,
  "cy": 729.59
 },
 "vias_acceso:Pavimento": {
  "p": 0,
  "cx": 113.01,
  "cy": 602.4
 },
 "vias_acceso:Brecha": {
  "p": 0,
  "cx": 274.32,
  "cy": 602.4
 },
 "vias_acceso:Acuática": {
  "p": 0,
  "cx": 421.23,
  "cy": 602.4
 },
 "vias_acceso:Aérea": {
  "p": 0,
  "cx": 553.73,
  "cy": 602.4
 },
 "vias_acceso:Terracería": {
  "p": 0,
  "cx": 113.01,
  "cy": 613.32
 },
 "vias_acceso:Sendero": {
  "p": 0,
  "cx": 274.32,
  "cy": 613.32
 },
 "alt1_vias:Pavimento": {
  "p": 1,
  "cx": 113.01,
  "cy": 539.37
 },
 "alt1_vias:Brecha": {
  "p": 1,
  "cx": 274.32,
  "cy": 539.37
 },
 "alt1_vias:Acuática": {
  "p": 1,
  "cx": 421.23,
  "cy": 539.37
 },
 "alt1_vias:Aérea": {
  "p": 1,
  "cx": 553.73,
  "cy": 539.37
 },
 "alt1_vias:Terracería": {
  "p": 1,
  "cx": 113.01,
  "cy": 550.29
 },
 "alt1_vias:Sendero": {
  "p": 1,
  "cx": 274.32,
  "cy": 550.29
 },
 "uso_anterior:Sí": {
  "p": 0,
  "cx": 448.6,
  "cy": 286.63
 },
 "uso_anterior:No": {
  "p": 0,
  "cx": 552.29,
  "cy": 286.63
 },
 "entorno_partidos:Sí": {
  "p": 0,
  "cx": 509.09,
  "cy": 490.77
 },
 "entorno_partidos:No": {
  "p": 0,
  "cx": 562.38,
  "cy": 490.77
 },
 "entorno_agrupaciones:Sí": {
  "p": 0,
  "cx": 189.35,
  "cy": 518.01
 },
 "entorno_agrupaciones:No": {
  "p": 0,
  "cx": 274.32,
  "cy": 518.01
 },
 "entorno_campanas:Sí": {
  "p": 0,
  "cx": 509.09,
  "cy": 518.01
 },
 "entorno_campanas:No": {
  "p": 0,
  "cx": 562.38,
  "cy": 518.01
 },
 "espacio_suficiente:Sí": {
  "p": 0,
  "cx": 513.41,
  "cy": 545.61
 },
 "espacio_suficiente:No": {
  "p": 0,
  "cx": 562.38,
  "cy": 545.61
 },
 "cobertura_celular:Sí": {
  "p": 0,
  "cx": 347.78,
  "cy": 716.03
 },
 "cobertura_celular:No": {
  "p": 0,
  "cx": 419.79,
  "cy": 716.03
 },
 "rampa:Sí": {
  "p": 1,
  "cx": 369.38,
  "cy": 137.68
 },
 "rampa:No": {
  "p": 1,
  "cx": 522.05,
  "cy": 137.68
 },
 "senalamientos:Sí": {
  "p": 1,
  "cx": 463.0,
  "cy": 159.4
 },
 "senalamientos:No": {
  "p": 1,
  "cx": 545.09,
  "cy": 159.4
 },
 "espacio_discapacidad:Sí": {
  "p": 1,
  "cx": 509.09,
  "cy": 177.28
 },
 "espacio_discapacidad:No": {
  "p": 1,
  "cx": 560.94,
  "cy": 177.28
 },
 "escaleras:Sí": {
  "p": 1,
  "cx": 509.09,
  "cy": 202.48
 },
 "escaleras:No": {
  "p": 1,
  "cx": 560.94,
  "cy": 202.48
 },
 "acondicionar:Sí": {
  "p": 1,
  "cx": 509.09,
  "cy": 218.68
 },
 "acondicionar:No": {
  "p": 1,
  "cx": 560.94,
  "cy": 218.68
 },
 "sanitario_prestan:Sí": {
  "p": 1,
  "cx": 215.27,
  "cy": 307.63
 },
 "sanitario_prestan:No": {
  "p": 1,
  "cx": 301.69,
  "cy": 307.63
 },
 "sanitario_movil:Sí": {
  "p": 1,
  "cx": 215.27,
  "cy": 320.71
 },
 "sanitario_movil:No": {
  "p": 1,
  "cx": 301.69,
  "cy": 320.71
 },
 "mesas_si_no:Sí": {
  "p": 1,
  "cx": 215.27,
  "cy": 337.75
 },
 "mesas_si_no:No": {
  "p": 1,
  "cx": 301.69,
  "cy": 337.75
 },
 "tablones_si_no:Sí": {
  "p": 1,
  "cx": 215.27,
  "cy": 349.51
 },
 "tablones_si_no:No": {
  "p": 1,
  "cx": 301.69,
  "cy": 349.51
 },
 "sillas_si_no:Sí": {
  "p": 1,
  "cx": 215.27,
  "cy": 361.27
 },
 "sillas_si_no:No": {
  "p": 1,
  "cx": 301.69,
  "cy": 361.27
 },
 "carpas_si_no:Sí": {
  "p": 1,
  "cx": 215.27,
  "cy": 373.03
 },
 "carpas_si_no:No": {
  "p": 1,
  "cx": 301.69,
  "cy": 373.03
 },
 "lonas_si_no:Sí": {
  "p": 1,
  "cx": 215.27,
  "cy": 384.79
 },
 "lonas_si_no:No": {
  "p": 1,
  "cx": 301.69,
  "cy": 384.79
 },
 "toldos_si_no:Sí": {
  "p": 1,
  "cx": 215.27,
  "cy": 396.55
 },
 "toldos_si_no:No": {
  "p": 1,
  "cx": 301.69,
  "cy": 396.55
 },
 "lamparas_si_no:Sí": {
  "p": 1,
  "cx": 215.27,
  "cy": 408.31
 },
 "lamparas_si_no:No": {
  "p": 1,
  "cx": 301.69,
  "cy": 408.31
 }
};
