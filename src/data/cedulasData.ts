// Generado a partir de la programación de recorridos de verificación (JDE 14 Minatitlán).
// Orden de visita y horarios calculados por carretera (OpenStreetMap) respetando horarios escolares.
// No editar a mano: regenerar si cambia la programación.

export interface CedulaParada {
  seccion: string;
  tipos: string;
  ubicacion: string;
  domicilio: string;
  /** Hora de llegada programada (HH:MM). */
  llegada: string;
  tipoLugar: string;
  horario: string;
  /** Minutos que la visita terminaría después de la salida de la escuela (0 = a tiempo). */
  fueraHorario: number;
}

export interface CedulaRecorrido {
  no: number;
  municipio: string;
  /** AAAA-MM-DD */
  fecha: string;
  fechaTexto: string;
  tecnico: string;
  vocalia: string;
  vocaliaNombre: string;
  consejeria: string;
  secciones: string;
  totalCasillas: number;
  desglose: { B: number; C: number; E: number; S: number; MECVA: number };
  /** Lugar de salida cuando no es la JDE (p. ej. si se pernocta la noche anterior). */
  salidaDe?: string;
  salida: string;
  /** Lugar donde termina cuando no es la JDE. */
  regresoA?: string;
  regreso: string;
  km: number;
  manejoMin: number;
  paradas: CedulaParada[];
}

export const CEDULAS: CedulaRecorrido[] = [
  {
    "no": 6,
    "municipio": "063 Las Choapas",
    "fecha": "2027-01-19",
    "fechaTexto": "Martes 19 de enero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VOE",
    "vocaliaNombre": "Vocal de Organización Electoral (VOE)",
    "consejeria": "CE 6",
    "secciones": "1440, 1443, 1445, 1448, 1449, 1454",
    "totalCasillas": 12,
    "desglose": {
      "B": 6,
      "C": 3,
      "E": 3,
      "S": 0,
      "MECVA": 0
    },
    "salida": "05:45",
    "regreso": "14:54",
    "km": 309.7,
    "manejoMin": 354,
    "paradas": [
      {
        "seccion": "1440",
        "tipos": "B",
        "ubicacion": "TELESECUNDARIA TECUANAPA",
        "domicilio": "CALLE PRINCIPAL BENJAMÍN PABLO, SIN NÚMERO, COLONIA VICENTE GUERRERO TECUANAPA, CÓDIGO POSTAL 96984, FRENTE A LA ESCUELA PRIMARIA",
        "llegada": "07:10",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1443",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA RURAL MANUEL ÁVILA CAMACHO",
        "domicilio": "CARRETERA AL CERRO DE NANCHITAL, SIN NÚMERO, CONGREGACIÓN EL CHICHÓN, CÓDIGO POSTAL 96980, A UN COSTADO DEL JARDÍN DE NIÑOS JUAN DE LA BARRERA",
        "llegada": "08:03",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1443",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA LÁZARO CÁRDENAS DEL RÍO",
        "domicilio": "CARRETERA AL CHICHÓN, SIN NÚMERO, EJIDO GUADALUPE VICTORIA, CÓDIGO POSTAL 96980, FRENTE AL JARDÍN DE NIÑOS MOCTEZUMA",
        "llegada": "08:53",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1443",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA BENITO JUÁREZ GARCÍA",
        "domicilio": "CARRETERA LAS CHOAPAS A CERRO DE NANCHITAL, KILÓMETRO 10, LOCALIDAD BENITO JUÁREZ, CÓDIGO POSTAL 96980, FRENTE A LA TELESECUNDARIA",
        "llegada": "09:53",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1445",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA TELESECUNDARIA SALVADOR DÍAZ MIRÓN",
        "domicilio": "CALLE SALVADOR DÍAZ MIRÓN, SIN NÚMERO, EJIDO ALTO UXPANAPA EL AMATE, CÓDIGO POSTAL 96980, A UN COSTADO DEL TELEBACHILLERATO",
        "llegada": "10:26",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1448",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA GENERAL EMILIANO ZAPATA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD LA NUEVA ESPERANZA, CÓDIGO POSTAL 96980, CARRETERA AL CERRO DE NANCHITAL, FRENTE A LA TIENDA COMUNITARIA",
        "llegada": "10:54",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1448",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL FEDERAL IGNACIO ZARAGOZA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD EL MULATO, CÓDIGO POSTAL 96980, A UN COSTADO DEL JARDÍN DE NIÑOS MELCHOR OCAMPO",
        "llegada": "11:26",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1449",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA GENERAL PENSAMIENTO LIBERAL MEXICANO",
        "domicilio": "CALLE PRIMERO DE MAYO, NÚMERO 26, CONGREGACIÓN CERRO DE NANCHITAL, CÓDIGO POSTAL 96980, ENTRE CALLE BELISARIO DOMÍNGUEZ Y CALLE NIÑOS HÉROES",
        "llegada": "11:48",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1454",
        "tipos": "B, C1",
        "ubicacion": "CASA EJIDAL",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO IGNACIO ZARAGOZA TRONCONADA, CÓDIGO POSTAL 96980, A UN COSTADO DEL JARDÍN DE NIÑOS",
        "llegada": "12:31",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      }
    ]
  },
  {
    "no": 10,
    "municipio": "063 Las Choapas",
    "fecha": "2027-01-22",
    "fechaTexto": "Viernes 22 de enero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VOE",
    "vocaliaNombre": "Vocal de Organización Electoral (VOE)",
    "consejeria": "CE 4",
    "secciones": "1441, 1442, 1444, 1447",
    "totalCasillas": 11,
    "desglose": {
      "B": 3,
      "C": 1,
      "E": 7,
      "S": 0,
      "MECVA": 0
    },
    "salida": "06:50",
    "regreso": "15:32",
    "km": 330.9,
    "manejoMin": 314,
    "paradas": [
      {
        "seccion": "1442",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL CRISTÓBAL COLÓN",
        "domicilio": "CARRETERA FRANCISCO RUEDA, SIN NÚMERO, LOCALIDAD PASO LA CEIBA, CÓDIGO POSTAL 96987, A UN COSTADO DEL RANCHO CALLEJAS",
        "llegada": "07:57",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1441",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA RAFAEL RAMÍREZ CASTAÑEDA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD EJIDO NIÑOS HÉROES, CÓDIGO POSTAL 96980, A UN COSTADO DE UN JARDÍN DE NIÑOS",
        "llegada": "08:29",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1441",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA ESTATAL EMILIANO ZAPATA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO SAN JUAN DE ULÚA, CÓDIGO POSTAL 96980, FRENTE A LA TIENDA COMUNITARIA",
        "llegada": "09:02",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1444",
        "tipos": "B",
        "ubicacion": "JARDÍN DE NIÑOS MARÍA ENRIQUETA CAMARILLO",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO CUAUHTÉMOC PEDREGAL, CÓDIGO POSTAL 96980, A UN COSTADO DE LA CASA EJIDAL",
        "llegada": "09:34",
        "tipoLugar": "Jardín de niños",
        "horario": "09:00-12:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1447",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL JESÚS GONZÁLEZ ORTEGA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD NACIMIENTO ARROYO GRANDE, CÓDIGO POSTAL 96980, A UN COSTADO DE LA TIENDA COMUNITARIA",
        "llegada": "10:24",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1444",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA FRANCISCO VILLA",
        "domicilio": "CALLE 20 DE NOVIEMBRE, NÚMERO 30, EJIDO FRANCISCO VILLA, CÓDIGO POSTAL 96990, A UN COSTADO DEL JARDÍN DE NIÑOS",
        "llegada": "10:53",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1444",
        "tipos": "E1C1",
        "ubicacion": "ESCUELA PRIMARIA RURAL MATUTINA LICENCIADO BENITO JUÁREZ GARCÍA",
        "domicilio": "CALLE LUIS ECHEVERRÍA, SIN NÚMERO, LOCALIDAD ARROYO GRANDE, CÓDIGO POSTAL 96980, A UN COSTADO DE LA IGLESIA",
        "llegada": "11:32",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1447",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL LICENCIADO ADOLFO LÓPEZ MATEOS",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD CINCO DE MAYO, CÓDIGO POSTAL 96980, ENTRADA KILÓMETRO 82.2 METROS, CARRETERA AUTOPISTA",
        "llegada": "12:13",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 8
      },
      {
        "seccion": "1447",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA RURAL BENITO JUÁREZ GARCÍA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO PLAN DE IGUALA, CÓDIGO POSTAL 96995; A 50 METROS DE LA TIENDA DICONSA",
        "llegada": "12:54",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 44
      },
      {
        "seccion": "1444",
        "tipos": "E3",
        "ubicacion": "NUEVA CASILLA (POR DEFINIR)",
        "domicilio": "LOCALIDAD NUEVO PROGRESO, COORDENADAS: 17.6915, -93.83397",
        "llegada": "13:50",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      }
    ]
  },
  {
    "no": 14,
    "municipio": "063 Las Choapas",
    "fecha": "2027-01-26",
    "fechaTexto": "Martes 26 de enero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VOE",
    "vocaliaNombre": "Vocal de Organización Electoral (VOE)",
    "consejeria": "CE 2",
    "secciones": "1455",
    "totalCasillas": 4,
    "desglose": {
      "B": 1,
      "C": 0,
      "E": 3,
      "S": 0,
      "MECVA": 0
    },
    "salida": "05:00",
    "regresoA": "Las Choapas",
    "regreso": "13:53",
    "km": 306.5,
    "manejoMin": 453,
    "paradas": [
      {
        "seccion": "1455",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA RURAL CRISTÓBAL COLÓN",
        "domicilio": "CALLE PRIMERO DE MAYO, SIN NÚMERO, LOCALIDAD FELIPE ÁNGELES, CÓDIGO POSTAL 96980, FRENTE A LA CANCHA DEPORTIVA",
        "llegada": "08:18",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1455",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA CUAUHTÉMOC",
        "domicilio": "CALLE EMILIANO ZAPATA, SIN NÚMERO, EJIDO XOCHITLÁN, CÓDIGO POSTAL 96980, FRENTE A LA TELESECUNDARIA",
        "llegada": "09:06",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1455",
        "tipos": "E3",
        "ubicacion": "ESCUELA PRIMARIA GENERAL HERIBERTO JARA CORONA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO PRIMITIVO R. VALENCIA, CÓDIGO POSTAL 96980, ENTRE CALLE GUILLERMO BANDALA Y CALLE RENATO TRONCO",
        "llegada": "10:01",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1455",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL DE EDUCACIÓN INDÍGENA RAFAEL RAMÍREZ CASTAÑEDA",
        "domicilio": "CALLE ANTONIO POCHOULEN, SIN NÚMERO, LOCALIDAD LICENCIADO RAFAEL MURILLO VIDAL, CÓDIGO POSTAL 96980, FRENTE A LA TIENDA DE ABARROTES",
        "llegada": "11:36",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      }
    ]
  },
  {
    "no": 16,
    "municipio": "063 Las Choapas",
    "fecha": "2027-01-27",
    "fechaTexto": "Miércoles 27 de enero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VOE",
    "vocaliaNombre": "Vocal de Organización Electoral (VOE)",
    "consejeria": "CE 2",
    "secciones": "1451, 1452, 1453, 1455",
    "totalCasillas": 11,
    "desglose": {
      "B": 2,
      "C": 1,
      "E": 8,
      "S": 0,
      "MECVA": 0
    },
    "salidaDe": "Las Choapas",
    "salida": "05:40",
    "regreso": "19:31",
    "km": 414.6,
    "manejoMin": 626,
    "paradas": [
      {
        "seccion": "1451",
        "tipos": "C1",
        "ubicacion": "ESCUELA TELESECUNDARIA BENITO JUÁREZ GARCÍA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO EL REMOLINO, CÓDIGO POSTAL 96980, A UN COSTADO DE LA ESCUELA PRIMARIA CUAUHTÉMOC",
        "llegada": "07:15",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1451",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL LICENCIADO BENITO JUÁREZ GARCÍA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO SANTA TERESA, CÓDIGO POSTAL 96986; FRENTE AL CAMPO DEPORTIVO",
        "llegada": "08:11",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1452",
        "tipos": "E3",
        "ubicacion": "ESCUELA PRIMARIA RURAL FEDERAL NIÑOS HÉROES DE CHAPULTEPEC",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD PUEBLO VIEJO, CÓDIGO POSTAL 96980, JUNTO A LA TIENDA COMUNITARIA",
        "llegada": "08:44",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1452",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL FRANCISCO I. MADERO",
        "domicilio": "CALLE BENITO JUÁREZ, SIN NÚMERO, EJIDO AQUILES SERDÁN, CÓDIGO POSTAL 96980, FRENTE A LA CLÍNICA DEL INSTITUTO MEXICANO DEL SEGURO SOCIAL",
        "llegada": "09:35",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1452",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA SALVADOR DÍAZ MIRÓN",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD PUEBLO VIEJO PEDREGAL, CÓDIGO POSTAL 96980, A UN COSTADO DEL TEMPLO",
        "llegada": "10:10",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1453",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA JOSÉ MARÍA MORELOS Y PAVÓN",
        "domicilio": "CALLE BENITO JUÁREZ, SIN NÚMERO, EJIDO AMATÁN, CÓDIGO POSTAL 96980, A UN COSTADO DE LA IGLESIA",
        "llegada": "11:36",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1452",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL 16 DE SEPTIEMBRE",
        "domicilio": "CALLE BENITO JUÁREZ, SIN NÚMERO, EJIDO PLAYA SANTA, CÓDIGO POSTAL 96980, A UN COSTADO DE LA CASETA TELEFÓNICA",
        "llegada": "12:07",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1453",
        "tipos": "E1, E1C1",
        "ubicacion": "ESCUELA PRIMARIA JOSEFA ORTIZ DE DOMÍNGUEZ",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO LICENCIADO BENITO JUÁREZ, CÓDIGO POSTAL 96980, FRENTE AL DOMO",
        "llegada": "14:26",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 141
      },
      {
        "seccion": "1453",
        "tipos": "E2",
        "ubicacion": "CASA EJIDAL",
        "domicilio": "CALLE DEL CAMPO, SIN NÚMERO, EJIDO CONSTITUYENTES 1, CÓDIGO POSTAL 96994, JUNTO A LA ESCUELA PRIMARIA BELISARIO DOMÍNGUEZ Y FRENTE A LA TIENDA COMUNITARIA",
        "llegada": "15:15",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1453",
        "tipos": "E3",
        "ubicacion": "NUEVA CASILLA (POR DEFINIR)",
        "domicilio": "LOCALIDAD CONSTITUYENTES II, COORDENADAS: 17.30807, -93.7784",
        "llegada": "15:55",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      }
    ]
  },
  {
    "no": 20,
    "municipio": "063 Las Choapas",
    "fecha": "2027-01-29",
    "fechaTexto": "Viernes 29 de enero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VOE",
    "vocaliaNombre": "Vocal de Organización Electoral (VOE)",
    "consejeria": "CE 2",
    "secciones": "1442, 1445, 1450, 1454, 1455",
    "totalCasillas": 8,
    "desglose": {
      "B": 2,
      "C": 0,
      "E": 6,
      "S": 0,
      "MECVA": 0
    },
    "salida": "06:10",
    "regreso": "19:29",
    "km": 445.4,
    "manejoMin": 638,
    "paradas": [
      {
        "seccion": "1445",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL LA UNIÓN",
        "domicilio": "AVENIDA NAUTLA, SIN NÚMERO, COLONIA NUEVA TABASQUEÑA, CÓDIGO POSTAL 96980, FRENTE A LA ESCUELA TELESECUNDARIA CARLOS ARTURO CARRILLO",
        "llegada": "07:59",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1442",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA RAFAEL RAMÍREZ CASTAÑEDA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, RANCHERÍA EL JOBO, CÓDIGO POSTAL 96980, FRENTE AL CENTRO DE SALUD",
        "llegada": "09:20",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1445",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA RURAL ESTATAL FRANCISCO VILLA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD ARROYO DE LAS CHOLINAS, CÓDIGO POSTAL 96980, A UN COSTADO DE LA CASA DE SALUD",
        "llegada": "10:02",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1450",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA RURAL CUAUHTÉMOC",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO LOS AZTECAS, CÓDIGO POSTAL 96980, JUNTO A LA IGLESIA ADVENTISTA",
        "llegada": "10:42",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1450",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA INDIGENA LÁZARO CÁRDENAS DEL RIO",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO EL SACRIFICIO, CÓDIGO POSTAL 96980, ENTRE ESCUELA PRIMARIA Y CLÍNICA DEL IMSS",
        "llegada": "11:38",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1454",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL JUSTO SIERRA",
        "domicilio": "CALLE 16 DE SEPTIEMBRE, SIN NÚMERO, LOCALIDAD LA LIBERTAD, CÓDIGO POSTAL 96980, FRENTE A LA CASA DE SALUD",
        "llegada": "13:00",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 50
      },
      {
        "seccion": "1454",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA ESTATAL JOSÉ ACOSTA LUCERO",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD EL DESENGAÑO ARROYO VERDE, CÓDIGO POSTAL 96980, FRENTE A LA CASA DE SALUD",
        "llegada": "13:58",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 108
      },
      {
        "seccion": "1455",
        "tipos": "E4",
        "ubicacion": "ESCUELA PRIMARIA EDUCACIÓN INDÍGENA EMILIANO ZAPATA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO SAN LORENZO, CÓDIGO POSTAL 96993, A UN COSTADO DE LA IGLESIA",
        "llegada": "16:04",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 234
      }
    ]
  },
  {
    "no": 25,
    "municipio": "063 Las Choapas",
    "fecha": "2027-02-04",
    "fechaTexto": "Jueves 4 de febrero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VOE",
    "vocaliaNombre": "Vocal de Organización Electoral (VOE)",
    "consejeria": "CE 1",
    "secciones": "1446, 1451",
    "totalCasillas": 7,
    "desglose": {
      "B": 2,
      "C": 1,
      "E": 4,
      "S": 0,
      "MECVA": 0
    },
    "salida": "05:10",
    "regreso": "12:16",
    "km": 296.4,
    "manejoMin": 301,
    "paradas": [
      {
        "seccion": "1451",
        "tipos": "B",
        "ubicacion": "ESCUELA TELESECUNDARIA BENITO JUÁREZ GARCÍA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO EL REMOLINO, CÓDIGO POSTAL 96980, A UN COSTADO DE LA ESCUELA PRIMARIA CUAUHTÉMOC",
        "llegada": "07:25",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1446",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA JOSEFA ORTIZ DE DOMÍNGUEZ",
        "domicilio": "CALLE UNIÓN, SIN NÚMERO, NUEVO CENTRO DE POBLACIÓN AGRÍCOLA IGNACIO LÓPEZ RAYÓN, CÓDIGO POSTAL 96980, ENTRE CALLE LAS AMÉRICAS Y CALLE 15 DE SEPTIEMBRE",
        "llegada": "08:03",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1446",
        "tipos": "E3",
        "ubicacion": "ESCUELA PRIMARIA JOSÉ VASCONCELOS",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD LINDAVISTA, CÓDIGO POSTAL 96980, A 50 METROS DE LA CLÍNICA",
        "llegada": "08:30",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1446",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA 24 DE FEBRERO",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO GRACIANO SÁNCHEZ, CÓDIGO POSTAL 96980, FRENTE A LA TIENDA COMUNITARIA",
        "llegada": "08:54",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1446",
        "tipos": "E4",
        "ubicacion": "ESCUELA PRIMARIA MELCHOR OCAMPO",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO SAN MIGUEL ALLENDE, CÓDIGO POSTAL 96980, FRENTE A LA TIENDA COMUNITARIA",
        "llegada": "09:34",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1446",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA MIGUEL HIDALGO Y COSTILLA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO LOS ROBLES RÍO PLAYA, CÓDIGO POSTAL 96980, FRENTE AL CAMPO DEPORTIVO",
        "llegada": "10:23",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      }
    ]
  },
  {
    "no": 28,
    "municipio": "063 Las Choapas",
    "fecha": "2027-02-05",
    "fechaTexto": "Viernes 5 de febrero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VCYEC",
    "vocaliaNombre": "Vocal de Capacitación Electoral y Educación Cívica (VCYEC)",
    "consejeria": "CE 4",
    "secciones": "1427, 1428, 1429, 1430, 1431, 1432, 1433, 1434, 1435, 1436, 1437, 1438, 1439",
    "totalCasillas": 28,
    "desglose": {
      "B": 13,
      "C": 14,
      "E": 1,
      "S": 0,
      "MECVA": 0
    },
    "salida": "07:05",
    "regreso": "16:18",
    "km": 188.3,
    "manejoMin": 200,
    "paradas": [
      {
        "seccion": "1437",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA CLUB DE LEONES",
        "domicilio": "CARRETERA PARALELO, KILÓMETRO 2.5, FRACCIONAMIENTO J. MARIO ROSADO, CÓDIGO POSTAL 96980, FRENTE A LA COMPAÑIA PROVIT",
        "llegada": "07:57",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1432",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA JOSÉ MARIANO ABASOLO",
        "domicilio": "CALLE ABASOLO, NÚMERO 202, COLONIA ANÁHUAC, CÓDIGO POSTAL 96980, ENTRE CALLE ORQUÍDEAS Y CALLE TÍZOC",
        "llegada": "08:33",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1431",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL FELIPE CARRILLO PUERTO",
        "domicilio": "CALLE AVIADOR ROVIROSA, NÚMERO 403, COLONIA FRANCISCO VILLA, CÓDIGO POSTAL 96980, ENTRE CALLE J. CARMEN SOBERANO Y CALLE ONÉSIMO ESCOBAR",
        "llegada": "09:00",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1427",
        "tipos": "B, C1",
        "ubicacion": "JARDÍN DE NIÑOS DOROTEO ARANGO",
        "domicilio": "CALLE AVIADOR ROVIROSA, SIN NÚMERO, COLONIA FRANCISCO VILLA, CÓDIGO POSTAL 96980, ENTRE CALLE SALOMÓN REYES Y CALLE TENIENTE AZUETA",
        "llegada": "09:25",
        "tipoLugar": "Jardín de niños",
        "horario": "09:00-12:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1429",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA MESA REDONDA PANAMERICANA",
        "domicilio": "CALLE PRIMO VERDAD, SIN NÚMERO, COLONIA CARMEN ROMANO, CÓDIGO POSTAL 96980, ENTRE CALLE ANTONIO BONFIL Y CALLE AZCARATE",
        "llegada": "09:53",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1433",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA ANÁHUAC",
        "domicilio": "CALLE NETZAHUALCÓYOTL, NÚMERO 1, COLONIA ANÁHUAC, CÓDIGO POSTAL 96980, ENTRE CALLE COATZACOALCOS Y CALLE 20 DE NOVIEMBRE",
        "llegada": "10:20",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1434",
        "tipos": "B, C1, C2",
        "ubicacion": "ESCUELA PRIMARIA EDUARDO SOTO INNES",
        "domicilio": "CALLE AVIACIÓN, NÚMERO 109, COLONIA LA SABANA, CÓDIGO POSTAL 96980, ENTRE CALLE 20 DE NOVIEMBRE Y PROLONGACIÓN NARANJOS",
        "llegada": "10:46",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1436",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA FRANCISCO VILLA",
        "domicilio": "CALLE HÉROES DE LA INDEPENDENCIA, SIN NÚMERO, COLONIA IGNACIO ZARAGOZA, CÓDIGO POSTAL 96980, ENTRE CALLE JOSÉ MARÍA MORELOS Y PAVÓN Y CALLE 21 DE OCTUBRE",
        "llegada": "11:17",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1438",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA MANUEL GÓMEZ CAMARGO",
        "domicilio": "CALLE DEL CAMPO, SIN NÚMERO, COLONIA TANCOCHAPA, CÓDIGO POSTAL 96985, ENTRE CALLE VICENTE GUERRERO Y CALLE LOS MANGOS",
        "llegada": "11:45",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1439",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA GENERAL IGNACIO ZARAGOZA",
        "domicilio": "CALLE LIBERTADORES DE AMÉRICA, NÚMERO 6, CONGREGACIÓN SAN JOSÉ DEL CARMEN, CÓDIGO POSTAL 96985, ENTRE CALLE LIBERTAD Y MIGUEL HIDALGO",
        "llegada": "12:13",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 3
      },
      {
        "seccion": "1437",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL FEDERAL JUAN ESCUTIA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO CEIBA BLANCA, CÓDIGO POSTAL 96980, A 150 METROS DE LA TIENDA DICONSA",
        "llegada": "13:05",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 55
      },
      {
        "seccion": "1435",
        "tipos": "B, C1, C2",
        "ubicacion": "DIF MUNICIPAL",
        "domicilio": "CALLE TLÁLOC, SIN NÚMERO, COLONIA LA SABANA, CÓDIGO POSTAL 96980, ENTRE CALLE HUILCAMINA Y CALLE TEOTIHUACÁN",
        "llegada": "13:57",
        "tipoLugar": "DIF",
        "horario": "08:00-15:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1430",
        "tipos": "B, C1",
        "ubicacion": "DOMICILIO PARTICULAR",
        "domicilio": "CALLE LOS COCOS, NÚMERO 502, COLONIA LA SABANA, CÓDIGO POSTAL 96980, ENTRE CALLEJÓN LOS COCOS Y CALLE 4 CAMINOS",
        "llegada": "14:29",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1428",
        "tipos": "B, C1",
        "ubicacion": "DOMICILIO PARTICULAR",
        "domicilio": "CALLE GUADALUPE VICTORIA, NÚMERO 25, COLONIA TEPITO, CÓDIGO POSTAL 96980, ENTRE CALLE 16 DE SEPTIEMBRE Y CALLE 1RO DE MAYO",
        "llegada": "14:57",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      }
    ]
  },
  {
    "no": 32,
    "municipio": "063 Las Choapas",
    "fecha": "2027-02-09",
    "fechaTexto": "Martes 9 de febrero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VS",
    "vocaliaNombre": "Vocal Secretario (VS)",
    "consejeria": "CE 2",
    "secciones": "1413, 1414, 1415, 1416, 1417, 1418, 1419, 1420, 1421, 1422, 1423, 1424, 1425, 1426",
    "totalCasillas": 34,
    "desglose": {
      "B": 14,
      "C": 19,
      "E": 0,
      "S": 1,
      "MECVA": 0
    },
    "salida": "06:15",
    "regreso": "15:11",
    "km": 155.4,
    "manejoMin": 138,
    "paradas": [
      {
        "seccion": "1418",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA SECUNDARIA GENERAL LÁZARO CÁRDENAS DEL RÍO",
        "domicilio": "BOULEVARD ANTONIO M. QUIRASCO, SIN NÚMERO, COLONIA MÉXICO, CÓDIGO POSTAL 96980, ENTRE CALLE FRANCISCO ZARCO Y PROLONGACIÓN TAMAULIPAS",
        "llegada": "07:08",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1417",
        "tipos": "S1",
        "ubicacion": "TERMINAL DE AUTOBUSES DE ORIENTE",
        "domicilio": "BOULEVARD ANTONIO M. QUIRASCO, SIN NÚMERO, COLONIA CAMPO NUEVO, CÓDIGO POSTAL 96980; ENTRE CALLE AGUA DULCE Y CALLE BELEM, FRENTE A LA ESCUELA LÁZARO CÁRDENAS",
        "llegada": "07:34",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1420",
        "tipos": "B, C1, C2",
        "ubicacion": "ESCUELA PRIMARIA ADOLFO LÓPEZ MATEOS",
        "domicilio": "CALLE CERRADA DE NAZARETH, NÚMERO 102, COLONIA NAZARETH, CÓDIGO POSTAL 96980, A UN COSTADO DEL ICATVER",
        "llegada": "07:58",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1425",
        "tipos": "B, C1, C2",
        "ubicacion": "ESCUELA PRIMARIA JESÚS GARCÍA",
        "domicilio": "PROLONGACIÓN FRANCISCO TOLEDO, SIN NÚMERO, COLONIA LA AURORA, CÓDIGO POSTAL 96980, ENTRE CALLE LÓPEZ ARIAS Y CALLE ACOSTA LAGUNES",
        "llegada": "08:32",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1424",
        "tipos": "B, C1, C2",
        "ubicacion": "ESCUELA PRIMARIA HERMANOS FLORES MAGÓN",
        "domicilio": "CALLE JINICUIL, NÚMERO 105, COLONIA AVIACIÓN, CÓDIGO POSTAL 96980, ENTRE CALLE CUATRO CAMINOS Y CALLE SANTA CRUZ",
        "llegada": "09:03",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1426",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL SECCIÓN 26",
        "domicilio": "CALLE 20 DE NOVIEMBRE, NÚMERO 615, COLONIA BARRIO LAS FLORES, CÓDIGO POSTAL 96980, ENTRE CALLE LÓPEZ RAYÓN Y CALLE IGNACIO DE LA LLAVE",
        "llegada": "09:36",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1421",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA LEONA VICARIO",
        "domicilio": "AVENIDA MIGUEL HIDALGO, NÚMERO 1006, COLONIA AGRARIA, CÓDIGO POSTAL 96980, ENTRE CALLE ÁLVARO OBREGÓN Y CALLE REFORMA (ABELARDO RODRÍGUEZ)",
        "llegada": "10:03",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1423",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA 18 DE MARZO",
        "domicilio": "AVENIDA MIGUEL HIDALGO, NÚMERO 101, COLONIA CENTRO, CÓDIGO POSTAL 96980, ENTRE CALLE JIMÉNEZ REGALADO Y CALLE SOTO INÉS",
        "llegada": "10:28",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1417",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA ARTÍCULO 123",
        "domicilio": "BOULEVARD ANTONIO M. QUIRASCO, SIN NÚMERO, COLONIA CAMPO NUEVO, CÓDIGO POSTAL 96980, ENTRE CALLE IGNACIO RAMÍREZ Y CALLE MIGUEL HIDALGO",
        "llegada": "10:49",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1419",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL LICENCIADO BENITO JUÁREZ GARCÍA",
        "domicilio": "CALLE QUINTANA ROO, NÚMERO 103, COLONIA MÉXICO, CÓDIGO POSTAL 96980, ENTRE CALLE TAMAULIPAS Y CALLE VERACRUZ",
        "llegada": "11:15",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1415",
        "tipos": "B, C1",
        "ubicacion": "COLEGIO REFORMA LA SALLE",
        "domicilio": "BOULEVARD ANTONIO M. QUIRASCO, NÚMERO 213, COLONIA MÉXICO, CÓDIGO POSTAL 96980, ENTRE CALLE OAXACA Y CALLE CHIAPAS",
        "llegada": "11:41",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1416",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA CULTURA OLMECA",
        "domicilio": "CALLE CORAS, SIN NÚMERO, COLONIA OLMECA, CÓDIGO POSTAL 96980, ENTRE CALLE EL RASTRO Y CALLE TLAXCALTECA, FRENTE AL JARDÍN DE NIÑOS",
        "llegada": "12:09",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 4
      },
      {
        "seccion": "1413",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA MARGARITA MAZA DE JUÁREZ",
        "domicilio": "CALLE MANZANO, NÚMERO 14, COLONIA HUAPACALITO, CÓDIGO POSTAL 96980, ENTRE CALLE OCOTE Y CALLE TRIGO",
        "llegada": "12:38",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 33
      },
      {
        "seccion": "1414",
        "tipos": "B, C1, C2, C3, C4",
        "ubicacion": "ESCUELA PRIMARIA RICARDO FLORES MAGÓN",
        "domicilio": "CALLE MÁRTIRES DE CHICAGO, NÚMERO 110, COLONIA MARIO J. ROSADO, CÓDIGO POSTAL 96980, ENTRE CARRETERA A CUICHAPA Y CALLE FRANCISCO I. MADERO",
        "llegada": "13:05",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 75
      },
      {
        "seccion": "1422",
        "tipos": "B, C1",
        "ubicacion": "PARQUE BENITO JUÁREZ",
        "domicilio": "AVENIDA MIGUEL HIDALGO, SIN NÚMERO, COLONIA CENTRO, CÓDIGO POSTAL 96980, ENTRE CALLE CINCO DE MAYO Y CALLE REVOLUCIÓN",
        "llegada": "13:50",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      }
    ]
  },
  {
    "no": 36,
    "municipio": "071 Hidalgotitlán",
    "fecha": "2027-02-11",
    "fechaTexto": "Jueves 11 de febrero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VCYEC",
    "vocaliaNombre": "Vocal de Capacitación Electoral y Educación Cívica (VCYEC)",
    "consejeria": "CE 6",
    "secciones": "1585, 1586, 1589, 1590",
    "totalCasillas": 8,
    "desglose": {
      "B": 3,
      "C": 1,
      "E": 4,
      "S": 0,
      "MECVA": 0
    },
    "salida": "05:35",
    "regreso": "12:34",
    "km": 202.8,
    "manejoMin": 274,
    "paradas": [
      {
        "seccion": "1585",
        "tipos": "E1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE INDEPENDENCIA, SIN NÚMERO, EJIDO ARROYO DE LA PALMA, CÓDIGO POSTAL 96943, A UN LADO DEL PARQUE",
        "llegada": "07:01",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1590",
        "tipos": "E1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE VICENTE GUERRERO, SIN NÚMERO, COLONIA MIGUEL HIDALGO, CÓDIGO POSTAL 96930",
        "llegada": "07:53",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1590",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA CRISTÓBAL COLÓN",
        "domicilio": "CALLE PRIMERO DE MAYO, SIN NÚMERO, LOCALIDAD PRIMERO DE MAYO, CÓDIGO POSTAL 96930",
        "llegada": "08:25",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1590",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA NICOLÁS BRAVO",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO EL PROGRESO, CÓDIGO POSTAL 96930",
        "llegada": "08:54",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1589",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA RURAL FEDERAL NIÑOS HÉROES",
        "domicilio": "CALLE VICENTE GUERRERO, SIN NÚMERO, CONGREGACIÓN VICENTE GUERRERO, CÓDIGO POSTAL 96932",
        "llegada": "09:31",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1586",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA LÁZARO CÁRDENAS DEL RÍO",
        "domicilio": "CALLE JUAN DE LA BARRERA, SIN NÚMERO, EJIDO POTRERO LARGO, CÓDIGO POSTAL 96932",
        "llegada": "10:12",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1585",
        "tipos": "B",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE EMILIANO ZAPATA, SIN NÚMERO, LOCALIDAD LICENCIADO GABRIEL RAMOS MILLÁN, CÓDIGO POSTAL 96937",
        "llegada": "10:40",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      }
    ]
  },
  {
    "no": 38,
    "municipio": "071 Hidalgotitlán",
    "fecha": "2027-02-12",
    "fechaTexto": "Viernes 12 de febrero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VOE",
    "vocaliaNombre": "Vocal de Organización Electoral (VOE)",
    "consejeria": "CE 4",
    "secciones": "1583, 1585, 1586, 1587, 1588",
    "totalCasillas": 8,
    "desglose": {
      "B": 3,
      "C": 1,
      "E": 4,
      "S": 0,
      "MECVA": 0
    },
    "salida": "06:10",
    "regreso": "13:34",
    "km": 217.1,
    "manejoMin": 299,
    "paradas": [
      {
        "seccion": "1583",
        "tipos": "E1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, COLONIA CENTRO (SÁNCHEZ TABOADA), CÓDIGO POSTAL 96947",
        "llegada": "07:13",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1587",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA MI PATRIA ES PRIMERO",
        "domicilio": "AVENIDA VICENTE GUERRERO, SIN NÚMERO, COLONIA GANADERA Y AGRÍCOLA GRAL. RODOLFO SÁNCHEZ TABOADA LOS JUANES, CÓDIGO POSTAL 96947",
        "llegada": "08:02",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1588",
        "tipos": "E1",
        "ubicacion": "SALÓN EJIDAL",
        "domicilio": "CALLE 16 DE SEPTIEMBRE, SIN NÚMERO, NUEVO CENTRO DE POBLACIÓN EJIDAL IGNACIO ALLENDE EL GRANDE, CÓDIGO POSTAL 96946",
        "llegada": "08:48",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1588",
        "tipos": "B",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE CUAUHTÉMOC, SIN NÚMERO, EJIDO LICENCIADO JAVIER ROJO GÓMEZ, CÓDIGO POSTAL 96930",
        "llegada": "09:28",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1586",
        "tipos": "B, C1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE CARLOS SALINAS, SIN NÚMERO, LOCALIDAD ADOLFO LÓPEZ MATEOS, CÓDIGO POSTAL 96932",
        "llegada": "10:13",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1587",
        "tipos": "B",
        "ubicacion": "ESCUELA TELESECUNDARIA NICOLÁS BRAVO",
        "domicilio": "CALLE ALLENDE, SIN NÚMERO, NUEVO CENTRO DE POBLACIÓN EJIDAL ADALBERTO TEJEDA, CÓDIGO POSTAL 96938",
        "llegada": "11:02",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1585",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA EMILIANO ZAPATA",
        "domicilio": "CALLE PORFIRIO DÍAZ, SIN NÚMERO, CONGREGACIÓN LA ESPERANZA, CÓDIGO POSTAL 96947",
        "llegada": "12:00",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      }
    ]
  },
  {
    "no": 40,
    "municipio": "071 Hidalgotitlán",
    "fecha": "2027-02-15",
    "fechaTexto": "Lunes 15 de febrero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VS",
    "vocaliaNombre": "Vocal Secretario (VS)",
    "consejeria": "CE 4",
    "secciones": "1579, 1580, 1581, 1582, 1583, 1584",
    "totalCasillas": 11,
    "desglose": {
      "B": 6,
      "C": 3,
      "E": 2,
      "S": 0,
      "MECVA": 0
    },
    "salida": "06:20",
    "regreso": "12:12",
    "km": 123.0,
    "manejoMin": 177,
    "paradas": [
      {
        "seccion": "1579",
        "tipos": "B, C1",
        "ubicacion": "POR CONFIRMAR",
        "domicilio": "COORDENADAS: 17.771, -94.65049",
        "llegada": "07:02",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1581",
        "tipos": "B, C1",
        "ubicacion": "DOMO",
        "domicilio": "ENTRE CALLE 10 DE ABRIL Y CALLEJÓN SIN NOMBRE",
        "llegada": "07:28",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1583",
        "tipos": "B",
        "ubicacion": "COMISARIADO EJIDAL",
        "domicilio": "CALLE SAN FERNANDO, SIN NÚMERO, LOCALIDAD EL MACAYAL, CÓDIGO POSTAL 96930",
        "llegada": "08:23",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1584",
        "tipos": "E1",
        "ubicacion": "DOMO",
        "domicilio": "CALLE JUAN ALDAMA, SIN NÚMERO, COMUNIDAD LA MERCED, CÓDIGO POSTAL 96930",
        "llegada": "08:51",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1584",
        "tipos": "B",
        "ubicacion": "DOMO",
        "domicilio": "CALLE LÁZARO CÁRDENAS, SIN NÚMERO, LOCALIDAD SAN CARLOS, CÓDIGO POSTAL 96930",
        "llegada": "09:29",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1582",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA ABRAHAM CASTELLANOS",
        "domicilio": "CALLE EMILIANO ZAPATA, SIN NÚMERO, LOCALIDAD EL ARROZAL, CÓDIGO POSTAL 96930",
        "llegada": "10:09",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1580",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA CUAUHTÉMOC",
        "domicilio": "CALLE VICENTE GUERRERO, NÚMERO 33, HIDALGOTITLÁN, VERACRUZ, CÓDIGO POSTAL 96930",
        "llegada": "10:36",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1582",
        "tipos": "E1",
        "ubicacion": "POR CONFIRMAR",
        "domicilio": "CALLE MIGUEL HIDALGO, SIN NÚMERO, LOCALIDAD LAS PALOMAS, CÓDIGO POSTAL 96930, COORDENADAS: 17.81369, -94.63219",
        "llegada": "11:12",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      }
    ]
  }
];
