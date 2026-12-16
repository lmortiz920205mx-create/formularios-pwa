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
    "no": 2,
    "municipio": "109 Minatitlán",
    "fecha": "2027-01-15",
    "fechaTexto": "Viernes 15 de enero de 2027",
    "tecnico": "Luis Jesús Méndez Ortiz",
    "vocalia": "VCYEC",
    "vocaliaNombre": "Vocal de Capacitación Electoral y Educación Cívica (VCYEC)",
    "consejeria": "CE 2",
    "secciones": "2466, 2467, 2471, 2480, 2484, 2485, 2487, 2488, 4900, 4901, 4902, 4904",
    "totalCasillas": 28,
    "desglose": {
      "B": 12,
      "C": 15,
      "E": 0,
      "S": 0,
      "MECVA": 1
    },
    "salida": "08:00",
    "regreso": "14:03",
    "km": 16.2,
    "manejoMin": 28,
    "paradas": [
      {
        "seccion": "4900",
        "tipos": "MECVA",
        "ubicacion": "14 JUNTA DISTRITAL EJECUTIVA",
        "domicilio": "BOULEVARD INSTITUTOS TECNOLÓGICOS, NÚMERO 3104, COLONIA LA FUENTE, CÓDIGO POSTAL 96790, ENTRE CALLES 22 DE JULIO Y RÍO COATZACOALCOS, MANZANA 0021",
        "llegada": "08:00",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "4900",
        "tipos": "B, C1, C2, C3",
        "ubicacion": "ESCUELA PRIMARIA HÉROES NACIONALES",
        "domicilio": "CALLE RÍO PAPALOAPAN, NÚMERO 185, COLONIA LA FUENTE, CÓDIGO POSTAL 96729, ENTRE CALLES RÍO BALSAS Y RÍO USUMACINTA, MANZANA 0012",
        "llegada": "08:21",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "4901",
        "tipos": "B",
        "ubicacion": "INSTITUTO PEDRO CASTILLO",
        "domicilio": "CALLE BRUSELAS, SIN NÚMERO, COLONIA NUEVA MINA, CÓDIGO POSTAL 96729, ENTRE CALLES URUGUAY Y PANAMÁ, MANZANA 0002",
        "llegada": "08:57",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "2467",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA Y PREESCOLAR DEL GOLFO DE MÉXICO CAMPUS MINATITLÁN",
        "domicilio": "CALLE URUGUAY, NÚMERO 64, COLONIA NUEVA MINA, CÓDIGO POSTAL 96760, ENTRE CALLE PARÍS Y AVENIDA ATENAS, MANZANA 0006",
        "llegada": "09:20",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "2466",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA ESTATAL URBANA LIBERTADOR MIGUEL HIDALGO Y COSTILLA",
        "domicilio": "CALLE PARÍS, SIN NÚMERO, COLONIA NUEVA MINA, CÓDIGO POSTAL 96760, ESQUINA CON CALLE BUENOS AIRES Y CALLE MANAGUA, MANZANA 0017",
        "llegada": "09:46",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "2484",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA SECUNDARIA TÉCNICA INDUSTRIAL NÚMERO 88",
        "domicilio": "CALLE ATENAS, NÚMERO 43, COLONIA MIGUEL HIDALGO, CÓDIGO POSTAL 96770, ENTRE CALLES NIÑO PERDIDO Y PASEO DE LA REFORMA, MANZANA 0024",
        "llegada": "10:08",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      },
      {
        "seccion": "4904",
        "tipos": "B, C1, C2, C3",
        "ubicacion": "JARDÍN DE NIÑOS EULALIO PLAZA DE AZUARA",
        "domicilio": "CALLE JARDÍN DE NIÑOS, SIN NÚMERO, COLONIA PRADERAS DEL JAGÜEY, CÓDIGO POSTAL 96770, ENTRE CALLES VICENTE SUÁREZ Y RÍO BLANCO, MANZANA 0002",
        "llegada": "10:35",
        "tipoLugar": "Jardín de niños",
        "horario": "09:00-12:00",
        "fueraHorario": 0
      },
      {
        "seccion": "2487",
        "tipos": "B",
        "ubicacion": "DOMICILIO PARTICULAR",
        "domicilio": "CALLE JOSÉ AZUETA, NÚMERO 30, COLONIA PLAYÓN SUR, CÓDIGO POSTAL 96757, ENTRE CALLES JUAN DE LA BARRERA Y AGUSTÍN MELGAR, MANZANA 0028",
        "llegada": "11:15",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "2488",
        "tipos": "B, C1, C2",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL PRIMERO DE JUNIO",
        "domicilio": "CALLE VIRGILIO URIBE, NÚMERO 45, COLONIA PLAYÓN SUR, CÓDIGO POSTAL 96757, ENTRE CALLEJÓN MÉRIDA Y CALLE JUAN DE LA BARRERA, MANZANA 0054",
        "llegada": "11:35",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "2480",
        "tipos": "B, C1",
        "ubicacion": "DOMICILIO PARTICULAR",
        "domicilio": "CALLE ÚRSULO GALVÁN, NÚMERO 25, COLONIA EL PALMAR, CÓDIGO POSTAL 96798, ENTRE CALLES TUXTLA GUTIÉRREZ Y OLMOS, MANZANA 0032",
        "llegada": "12:06",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "2471",
        "tipos": "B, C1",
        "ubicacion": "CENTRO DEPORTIVO Y DE CONVENCIONES",
        "domicilio": "AVENIDA JUSTO SIERRA, SIN NÚMERO, COLONIA EL PALMAR, CÓDIGO POSTAL 96790, ENTRE CALLES ACAPULCO Y MÉRIDA, MANZANA 0010",
        "llegada": "12:33",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "2485",
        "tipos": "B, C1",
        "ubicacion": "DOMICILIO PARTICULAR",
        "domicilio": "CALLE RÍO BLANCO, NÚMERO 37, COLONIA MIGUEL HIDALGO, CÓDIGO POSTAL 96770, ENTRE CALLES CHAMIZAL Y NAOLINCO, MANZANA 0081",
        "llegada": "13:03",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "4902",
        "tipos": "B, C1, C2",
        "ubicacion": "POLIDEPORTIVO CULTURAL HIDALGO",
        "domicilio": "CALLE GAVIOTAS, SIN NÚMERO, COLONIA VILLAS DEL SOL, CÓDIGO POSTAL 96770, ENTRE CALLES BERLÍN Y ABUBILLAS, MANZANA 0016",
        "llegada": "13:29",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      }
    ]
  },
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
    "salida": "05:30",
    "regreso": "15:06",
    "km": 309.7,
    "manejoMin": 370,
    "paradas": [
      {
        "seccion": "1440",
        "tipos": "B",
        "ubicacion": "TELESECUNDARIA TECUANAPA",
        "domicilio": "CALLE PRINCIPAL BENJAMÍN PABLO, SIN NÚMERO, COLONIA VICENTE GUERRERO Y TECUANAPAN, CÓDIGO POSTAL 96984, FRENTE A LA ESCUELA PRIMARIA, MANZANA 0001",
        "llegada": "07:00",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1443",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA RURAL MANUEL ÁVILA CAMACHO",
        "domicilio": "CARRETERA AL CERRO DE NANCHITAL, SIN NÚMERO, CONGREGACIÓN EL CHICHÓN, CÓDIGO POSTAL 96980, A UN COSTADO DEL JARDÍN DE NIÑOS JUAN DE LA BARRERA, MANZANA 0003",
        "llegada": "08:00",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1443",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA LÁZARO CÁRDENAS DEL RÍO",
        "domicilio": "CARRETERA AL CHICHÓN, SIN NÚMERO, EJIDO GUADALUPE VICTORIA, CÓDIGO POSTAL 96980, FRENTE AL JARDÍN DE NIÑOS MOCTEZUMA",
        "llegada": "08:56",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1443",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA BENITO JUÁREZ GARCÍA",
        "domicilio": "CARRETERA A CERRO DE NANCHITAL KILÓMETRO 10, SIN NÚMERO, LOCALIDAD BENITO JUÁREZ GARCÍA, CÓDIGO POSTAL 96980, JUNTO A LA TELESECUNDARIA SALVADOR DÍAZ MIRÓN",
        "llegada": "10:06",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1445",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA TELESECUNDARIA SALVADOR DÍAZ MIRÓN",
        "domicilio": "CALLE SALVADOR DÍAZ MIRÓN, SIN NÚMERO, EJIDO ALTO UXPANAPA EL AMATE, CÓDIGO POSTAL 96980, ENTRE CALLES JUAN ESCUTIA Y FRANCISCO VILLA, MANZANA 0020",
        "llegada": "10:40",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1448",
        "tipos": "B",
        "ubicacion": "JARDÍN DE NIÑOS ANDRÉS QUINTANA ROO",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD LA NUEVA ESPERANZA, CÓDIGO POSTAL 96980, FRENTE A LA CONASUPO, MANZANA 0003",
        "llegada": "11:08",
        "tipoLugar": "Jardín de niños",
        "horario": "09:00-12:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1448",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL FEDERAL IGNACIO ZARAGOZA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD EL MULATO, CÓDIGO POSTAL 96980, A UN COSTADO DEL JARDÍN DE NIÑOS MELCHOR OCAMPO",
        "llegada": "11:40",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1449",
        "tipos": "B",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE 5 DE MAYO, SIN NÚMERO, CONGREGACIÓN CERRO DE NANCHITAL, CÓDIGO POSTAL 96980, ENTRE CALLES JOSEFA ORTIZ DE DOMÍNGUEZ Y MIGUEL HIDALGO, MANZANA 0007",
        "llegada": "12:03",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1454",
        "tipos": "B, C1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO IGNACIO ZARAGOZA TRONCONADA, CÓDIGO POSTAL 96980, A UN COSTADO DEL JARDÍN DE NIÑOS, MANZANA 0022",
        "llegada": "12:41",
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
    "regreso": "16:03",
    "km": 331.1,
    "manejoMin": 341,
    "paradas": [
      {
        "seccion": "1441",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA RAFAEL RAMÍREZ CASTAÑEDA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD EJIDO NIÑOS HÉROES, CÓDIGO POSTAL 96980, A UN COSTADO DEL JARDÍN DE NIÑOS, MANZANA 0015",
        "llegada": "08:00",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1441",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA ESTATAL EMILIANO ZAPATA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO SAN JUAN DE ULÚA, CÓDIGO POSTAL 96980, FRENTE A LA TIENDA COMUNITARIA",
        "llegada": "08:37",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1444",
        "tipos": "E1",
        "ubicacion": "JARDÍN DE NIÑOS MARÍA ENRIQUETA CAMARILLO",
        "domicilio": "CALLE FRANCISCO VILLA, SIN NÚMERO, EJIDO CUAUHTÉMOC PEDREGAL, CÓDIGO POSTAL 96980, ENTRE CALLES RICARDO FLORES MAGON E IGNACIO ALLENDE, MANZANA 0003",
        "llegada": "09:09",
        "tipoLugar": "Jardín de niños",
        "horario": "09:00-12:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1444",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA RURAL FRANCISCO VILLA",
        "domicilio": "CALLE 20 DE NOVIEMBRE, NÚMERO 30, EJIDO FRANCISCO VILLA, CÓDIGO POSTAL 96990, A UN COSTADO DEL JARDÍN DE NIÑOS, MANZANA 0009",
        "llegada": "09:50",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1447",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL JESÚS GONZÁLEZ ORTEGA",
        "domicilio": "CALLE LOS GARCÍA, SIN NÚMERO, LOCALIDAD NACIMIENTO ARROYO GRANDE, CÓDIGO POSTAL 96980, A UN COSTADO DE LA TIENDA COMUNITARIA, MANZANA 0018",
        "llegada": "10:19",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1444",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA RURAL MATUTINA LICENCIADO BENITO JUÁREZ GARCÍA",
        "domicilio": "CALLE TULIPANES, SIN NÚMERO, LOCALIDAD ARROYO GRANDE, CÓDIGO POSTAL 96980, ENTRE CALLES LUIS ECHEVERRIA Y LAURO AGUIRRE, MANZANA 0005",
        "llegada": "11:09",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1447",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL LICENCIADO ADOLFO LÓPEZ MATEOS",
        "domicilio": "CALLE 16 DE SEPTIEMBRE, SIN NÚMERO, LOCALIDAD 5 DE MAYO, CÓDIGO POSTAL 96980, FRENTE A LA CASA DE SALUD, MANZANA 0003",
        "llegada": "12:08",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1447",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA RURAL BENITO JUÁREZ GARCÍA",
        "domicilio": "CALLE EMILIANO ZAPATA, SIN NÚMERO, EJIDO PLAN DE IGUALA, CÓDIGO POSTAL 96995, ENTRE CALLES PINO SUÁREZ Y VENUSTIANO CARRANZA, MANZANA 0005",
        "llegada": "12:45",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 35
      },
      {
        "seccion": "1444",
        "tipos": "E3",
        "ubicacion": "ESCUELA TELESECUNDARIA NIÑOS HÉROES",
        "domicilio": "CALLE BENITO JUÁREZ, SIN NÚMERO, LOCALIDAD NUEVO PROGRESO, CÓDIGO POSTAL 96990, ESQUINA IGNACIO ZARAGOZA, MANZANA 0015, COORDENADAS: 17.6915, -93.83397",
        "llegada": "13:41",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 61
      },
      {
        "seccion": "1442",
        "tipos": "E1",
        "ubicacion": "DOMICILIO PARTICULAR",
        "domicilio": "CARRETERA FRANCISCO RUEDA, SIN NÚMERO, LOCALIDAD PASO LA CEIBA, CÓDIGO POSTAL 96987, A 300 METROS DE LA ESCUELA PRIMARIA CRISTÓBAL COLÓN",
        "llegada": "14:29",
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
    "regreso": "14:46",
    "km": 326.2,
    "manejoMin": 506,
    "paradas": [
      {
        "seccion": "1455",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA RURAL CRISTÓBAL COLÓN",
        "domicilio": "CALLE FELIPE ÁNGELES, SIN NÚMERO, LOCALIDAD FELIPE ÁNGELES, CÓDIGO POSTAL 96980, ENTRE CALLES 18 DE MARZO Y PRIMERO DE MAYO, MANZANA 0025",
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
        "llegada": "09:07",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1455",
        "tipos": "E3",
        "ubicacion": "ESCUELA PRIMARIA GENERAL HERIBERTO JARA CORONA",
        "domicilio": "CALLE LOS TULIPANES, SIN NÚMERO, EJIDO PRIMITIVO R. VALENCIA, CÓDIGO POSTAL 96980, ENTRE CALLES GUILLERMO BANDALA Y RENATO TRONCO, MANZANA 0004",
        "llegada": "10:02",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1455",
        "tipos": "E5",
        "ubicacion": "ESCUELA PRIMARIA MIGUEL ALEMÁN VALDÉS",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO RÍO PLAYAS SAMARIA, CÓDIGO POSTAL 96996, A UN COSTADO DE LA TIENDA COMUNITARIA, MANZANA 0005",
        "llegada": "10:55",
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
    "salida": "06:15",
    "regreso": "18:35",
    "km": 388.4,
    "manejoMin": 529,
    "paradas": [
      {
        "seccion": "1453",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL JOSÉ MARÍA MORELOS Y PAVÓN",
        "domicilio": "CALLE BENITO JUÁREZ, SIN NÚMERO, EJIDO AMATÁN, CÓDIGO POSTAL 96980, FRENTE AL DOMO, MANZANA 0030",
        "llegada": "08:00",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1452",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL 16 DE SEPTIEMBRE",
        "domicilio": "CALLE BENITO JUÁREZ, SIN NÚMERO, EJIDO PLAYA SANTA, CÓDIGO POSTAL 96980, A UN COSTADO DE LA CASETA TELEFÓNICA, MANZANA 0019",
        "llegada": "08:31",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1452",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA RURAL SALVADOR DÍAZ MIRÓN",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD PUEBLO VIEJO PEDREGAL, CÓDIGO POSTAL 96980, A UN COSTADO DEL TEMPLO, MANZANA 0003",
        "llegada": "09:47",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1452",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL FRANCISCO IGNACIO MADERO",
        "domicilio": "CALLE BELISARIO DOMÍNGUEZ, SIN NÚMERO, EJIDO AQUILES SERDÁN, CÓDIGO POSTAL 96980, ENTRE CALLES NIÑOS HÉROES Y BENITO JUÁREZ, MANZANA 0010",
        "llegada": "10:22",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1452",
        "tipos": "E3",
        "ubicacion": "ESCUELA PRIMARIA RURAL FEDERAL NIÑOS HÉROES DE CHAPULTEPEC",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD PUEBLO VIEJO, CÓDIGO POSTAL 96980, JUNTO A LA TIENDA COMUNITARIA",
        "llegada": "11:14",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1451",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL LICENCIADO BENITO JUÁREZ GARCÍA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO SANTA TERESA, CÓDIGO POSTAL 96986, FRENTE AL CAMPO DEPORTIVO",
        "llegada": "11:47",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1455",
        "tipos": "E4",
        "ubicacion": "ESCUELA PRIMARIA EDUCACIÓN INDÍGENA EMILIANO ZAPATA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO SAN LORENZO, CÓDIGO POSTAL 96996, A UN COSTADO DE LA IGLESIA",
        "llegada": "12:20",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 10
      },
      {
        "seccion": "1453",
        "tipos": "E3",
        "ubicacion": "ESCUELA PRIMARIA VENUSTIANO CARRANZA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO CONSTITUYENTES II, CÓDIGO POSTAL 96980, CASI ENFRENTE DE LA CASA EJIDAL, COORDENADAS: 17.30807, -93.7784",
        "llegada": "13:39",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 89
      },
      {
        "seccion": "1453",
        "tipos": "E2",
        "ubicacion": "CASA EJIDAL",
        "domicilio": "CALLE DEL CAMPO, SIN NÚMERO, EJIDO CONSTITUYENTES 1, CÓDIGO POSTAL 96994, JUNTO A LA ESCUELA PRIMARIA BELISARIO DOMÍNGUEZ",
        "llegada": "14:20",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1453",
        "tipos": "B, C1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO LICENCIADO BENITO JUÁREZ, CÓDIGO POSTAL 96980, FRENTE A LA ESCUELA PRIMARIA JOSEFA ORTIZ DE DOMÍNGUEZ",
        "llegada": "15:06",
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
    "salida": "06:00",
    "regreso": "17:01",
    "km": 355.5,
    "manejoMin": 473,
    "paradas": [
      {
        "seccion": "1442",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA RAFAEL RAMÍREZ CASTAÑEDA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, RANCHERÍA EL JOBO, CÓDIGO POSTAL 96980, FRENTE AL CENTRO DE SALUD",
        "llegada": "08:00",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1445",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA RURAL ESTATAL FRANCISCO VILLA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, LOCALIDAD ARROYO DE LAS CHOLINAS, CÓDIGO POSTAL 96980, A UN COSTADO DE LA CASA DE SALUD",
        "llegada": "08:43",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1450",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA RURAL CUAUHTÉMOC",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO LOS AZTECAS, CÓDIGO POSTAL 96980, JUNTO A LA IGLESIA ADVENTISTA",
        "llegada": "09:23",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1450",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA INDÍGENA LÁZARO CÁRDENAS DEL RÍO",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO EL SACRIFICIO, CÓDIGO POSTAL 96980, FRENTE AL CAMPO DEPORTIVO",
        "llegada": "10:25",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1455",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL DE EDUCACIÓN INDÍGENA RAFAEL RAMÍREZ CASTAÑEDA",
        "domicilio": "CALLE ANTONIO POCHOULEN, SIN NÚMERO, EJIDO LICENCIADO RAFAEL MURILLO VIDAL, CÓDIGO POSTAL 96980, FRENTE A LA TIENDA DE ABARROTES, MANZANA 0001",
        "llegada": "11:08",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1454",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA JOSÉ ACOSTA LUCERO",
        "domicilio": "CALLE MONTES DE BAZÁN, SIN NÚMERO, EJIDO EL DESENGAÑO, CÓDIGO POSTAL 96980, ENTRE CALLES NIÑOS HÉROES Y LOS PINOS, MANZANA 0005",
        "llegada": "12:05",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1454",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL JUSTO SIERRA",
        "domicilio": "CALLE 16 DE SEPTIEMBRE, SIN NÚMERO, LOCALIDAD LA LIBERTAD, CÓDIGO POSTAL 96980, FRENTE A LA CASA DE SALUD",
        "llegada": "13:02",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 52
      },
      {
        "seccion": "1445",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL LA UNIÓN",
        "domicilio": "AVENIDA NAUTLA, SIN NÚMERO, COLONIA LA NUEVA TABASQUEÑA, CÓDIGO POSTAL 96980, ENTRE CALLES 5 DE FEBRERO Y ALTO LUCERO, MANZANA 0011",
        "llegada": "14:49",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 159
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
    "salida": "05:00",
    "regreso": "12:54",
    "km": 296.4,
    "manejoMin": 304,
    "paradas": [
      {
        "seccion": "1451",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA CUAUHTÉMOC",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO EL REMOLINO, CÓDIGO POSTAL 96980, A ORILLA DE CARRETERA",
        "llegada": "08:00",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1446",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA RURAL FEDERAL JOSEFA ORTIZ DE DOMÍNGUEZ",
        "domicilio": "CALLE UNIÓN, SIN NÚMERO, NUEVO CENTRO DE POBLACIÓN AGRÍCOLA IGNACIO LÓPEZ RAYÓN, CÓDIGO POSTAL 96980, ENTRE CALLES 5 DE FEBRERO Y 16 DE SEPTIEMBRE, MANZANA 0013",
        "llegada": "08:39",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1446",
        "tipos": "E3",
        "ubicacion": "ESCUELA PRIMARIA JOSÉ VASCONCELOS",
        "domicilio": "CARRETERA A GRACIANO SÁNCHEZ, SIN NÚMERO, EJIDO LINDA VISTA, CÓDIGO POSTAL 96980, A 50 METROS DE LA CLÍNICA",
        "llegada": "09:06",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1446",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL 24 DE FEBRERO",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO GRACIANO SÁNCHEZ, CÓDIGO POSTAL 96980, FRENTE A LA TIENDA COMUNITARIA",
        "llegada": "09:31",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1446",
        "tipos": "E4",
        "ubicacion": "ESCUELA PRIMARIA MELCHOR OCAMPO",
        "domicilio": "CALLE LOS CARRILES, SIN NÚMERO, EJIDO SAN MIGUEL ALLENDE, CÓDIGO POSTAL 96980, FRENTE A LA TIENDA COMUNITARIA, MANZANA 0011",
        "llegada": "10:12",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1446",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA MIGUEL HIDALGO Y COSTILLA",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, EJIDO LOS ROBLES RÍO PLAYA, CÓDIGO POSTAL 96980, FRENTE AL CAMPO DEPORTIVO Y TELESECUNDARIA, MANZANA 0008",
        "llegada": "11:00",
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
    "totalCasillas": 26,
    "desglose": {
      "B": 13,
      "C": 12,
      "E": 1,
      "S": 0,
      "MECVA": 0
    },
    "salida": "07:00",
    "regreso": "16:15",
    "km": 186.0,
    "manejoMin": 207,
    "paradas": [
      {
        "seccion": "1437",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL CLUB DE LEONES",
        "domicilio": "CARRETERA PARALELO KILÓMETRO 2.5, SIN NÚMERO, FRACCIONAMIENTO J. MARIO ROSADO SEGUNDA SECCIÓN, CÓDIGO POSTAL 96980, FRENTE A LA COMPAÑÍA PROVIT, MANZANA 0002",
        "llegada": "08:00",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1428",
        "tipos": "B",
        "ubicacion": "COLEGIO ALEXANDER BAIN",
        "domicilio": "CALLE CORREGIDORA, SIN NÚMERO, COLONIA TEPITO, CÓDIGO POSTAL 96980, ENTRE CALLES NARCISO MENDOZA Y JUÁREZ, MANZANA 0038",
        "llegada": "08:32",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1431",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL FELIPE CARRILLO PUERTO",
        "domicilio": "CALLE AVIADOR ROVIROSA, NÚMERO 403, COLONIA FRANCISCO VILLA, CÓDIGO POSTAL 96980, ENTRE CALLES J. CARMEN SOBERANO Y ONÉSIMO ESCOBAR, MANZANA 0023",
        "llegada": "08:54",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1427",
        "tipos": "B, C1",
        "ubicacion": "JARDÍN DE NIÑOS DOROTEO ARANGO",
        "domicilio": "CALLE AVIADOR ROVIROSA, SIN NÚMERO, COLONIA FRANCISCO VILLA, CÓDIGO POSTAL 96980, ENTRE CALLES SALOMÓN REYES Y TENIENTE AZUETA, MANZANA 0012",
        "llegada": "09:20",
        "tipoLugar": "Jardín de niños",
        "horario": "09:00-12:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1432",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA JOSÉ MARIANO ABASOLO",
        "domicilio": "CALLE ABASOLO, NÚMERO 202, COLONIA ANÁHUAC, CÓDIGO POSTAL 96980, ENTRE CALLES ORQUÍDEAS Y TIZÓC, MANZANA 0008",
        "llegada": "09:48",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1429",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA GENERAL MESA REDONDA PANAMERICANA",
        "domicilio": "CALLE PRIMO VERDAD, SIN NÚMERO, COLONIA CARMEN ROMANO, CÓDIGO POSTAL 96980, ENTRE CALLES ANTONIO BONFIL Y AZCARATE, MANZANA 0025",
        "llegada": "10:15",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1433",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA ANÁHUAC",
        "domicilio": "CALLE NETZAHUALCÓYOTL, NÚMERO 1, COLONIA ANÁHUAC, CÓDIGO POSTAL 96980, ENTRE CALLES COATZACOALCOS Y 20 DE NOVIEMBRE, MANZANA 0018",
        "llegada": "10:42",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1434",
        "tipos": "B, C1, C2",
        "ubicacion": "ESCUELA PRIMARIA EDUARDO SOTO INNES",
        "domicilio": "CALLE AVIACIÓN, NÚMERO 109, COLONIA LA SABANA, CÓDIGO POSTAL 96980, ENTRE CALLE 20 DE NOVIEMBRE Y PROLONGACIÓN NARANJOS, MANZANA 0018",
        "llegada": "11:03",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1436",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA FRANCISCO VILLA",
        "domicilio": "CALLE HÉROES DE LA INDEPENDENCIA, SIN NÚMERO, COLONIA IGNACIO ZARAGOZA, CÓDIGO POSTAL 96980, ENTRE CALLES JOSÉ MARÍA MORELOS Y PAVÓN Y 21 DE OCTUBRE, MANZANA 0012",
        "llegada": "11:36",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1438",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA MANUEL GÓMEZ CAMARGO",
        "domicilio": "CALLE MANUEL GÓMEZ CAMARGO, SIN NÚMERO, COLONIA TANCOCHAPA, CÓDIGO POSTAL 96985, ENTRE CALLES VICENTE GUERRERO Y LOS MANGOS, MANZANA 0003",
        "llegada": "12:04",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1439",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA GENERAL IGNACIO ZARAGOZA",
        "domicilio": "CALLE LIBERTADORES DE AMÉRICA, NÚMERO 6, CONGREGACIÓN SAN JOSÉ DEL CARMEN, CÓDIGO POSTAL 96985, ENTRE CALLES LIBERTAD Y MIGUEL HIDALGO, MANZANA 0015",
        "llegada": "12:32",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 22
      },
      {
        "seccion": "1437",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA RURAL JUAN ESCUTIA",
        "domicilio": "CALLE JUAN ESCUTIA, SIN NÚMERO, EJIDO CEIBA BLANCA, CÓDIGO POSTAL 96980, FRENTE A LA CASA EJIDAL, MANZANA 0007",
        "llegada": "13:24",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 74
      },
      {
        "seccion": "1435",
        "tipos": "B, C1, C2",
        "ubicacion": "DIF MUNICIPAL",
        "domicilio": "CALLE TLÁLOC, SIN NÚMERO, COLONIA LA SABANA, CÓDIGO POSTAL 96980, ENTRE CALLES HUILCAMINA Y TEOTIHUACÁN, MANZANA 0092",
        "llegada": "14:22",
        "tipoLugar": "DIF",
        "horario": "08:00-15:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1430",
        "tipos": "B, C1",
        "ubicacion": "DOMICILIO PARTICULAR",
        "domicilio": "CALLE JINICUIL, NÚMERO 133, COLONIA AVIACIÓN, CÓDIGO POSTAL 96980, ENTRE CALLEJÓN JINICUIL Y CALLE CUATRO CAMINOS, MANZANA 0044",
        "llegada": "14:54",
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
    "salida": "06:00",
    "regreso": "15:12",
    "km": 155.4,
    "manejoMin": 141,
    "paradas": [
      {
        "seccion": "1418",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA SECUNDARIA GENERAL LÁZARO CÁRDENAS DEL RÍO",
        "domicilio": "BOULEVARD ANTONIO M. QUIRASCO, SIN NÚMERO, COLONIA MÉXICO, CÓDIGO POSTAL 96980, ENTRE CALLE FRANCISCO ZARCO Y PROLONGACIÓN TAMAULIPAS, MANZANA 0012",
        "llegada": "07:00",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1417",
        "tipos": "S1",
        "ubicacion": "TERMINAL DE AUTOBUSES DE ORIENTE",
        "domicilio": "BOULEVARD ANTONIO M. QUIRASCO, SIN NÚMERO, COLONIA CAMPO NUEVO, CÓDIGO POSTAL 96980, ENTRE CALLES AGUA DULCE Y BELEM, MANZANA 0073",
        "llegada": "07:26",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1420",
        "tipos": "B, C1, C2",
        "ubicacion": "ESCUELA PRIMARIA ADOLFO LÓPEZ MATEOS",
        "domicilio": "CALLE CERRADA DE NAZARETH, NÚMERO 102, COLONIA NAZARETH, CÓDIGO POSTAL 96980, A UN COSTADO DEL ICATVER, MANZANA 0058",
        "llegada": "08:00",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1425",
        "tipos": "B, C1, C2",
        "ubicacion": "ESCUELA PRIMARIA JESÚS GARCÍA",
        "domicilio": "PROLONGACIÓN FRANCISCO TOLEDO, SIN NÚMERO, COLONIA LA AURORA, CÓDIGO POSTAL 96980, ENTRE CALLEJÓN JINICUIL Y CALLE LÓPEZ ARIAS, MANZANA 0077",
        "llegada": "08:32",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1424",
        "tipos": "B, C1, C2",
        "ubicacion": "ESCUELA PRIMARIA HERMANOS FLORES MAGÓN",
        "domicilio": "CALLE JINICUIL, NÚMERO 105, COLONIA AVIACIÓN, CÓDIGO POSTAL 96980, ENTRE CALLES 4 CAMINOS Y SANTA CRUZ, MANZANA 0022",
        "llegada": "09:03",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1426",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL SECCIÓN 26",
        "domicilio": "CALLE 20 DE NOVIEMBRE, NÚMERO 615, BARRIO LAS FLORES, CÓDIGO POSTAL 96980, ENTRE CALLES IGNACIO DE LA LLAVE Y LÓPEZ RAYÓN, MANZANA 0013",
        "llegada": "09:36",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1421",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL LEONA VICARIO",
        "domicilio": "AVENIDA MIGUEL HIDALGO, NÚMERO 1006, COLONIA AGRARIA, CÓDIGO POSTAL 96980, ENTRE CALLES ÁLVARO OBREGÓN Y ABELARDO RODRÍGUEZ, MANZANA 0051",
        "llegada": "10:03",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1423",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA 18 DE MARZO",
        "domicilio": "AVENIDA MIGUEL HIDALGO, NÚMERO 101, COLONIA CENTRO, CÓDIGO POSTAL 96980, ENTRE CALLES JIMÉNEZ REGALADO Y SOTO INÉS, MANZANA 0021",
        "llegada": "10:29",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1417",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA ARTÍCULO 123",
        "domicilio": "BOULEVARD ANTONIO M. QUIRASCO, SIN NÚMERO, COLONIA CAMPO NUEVO, CÓDIGO POSTAL 96980, ENTRE CALLES MIGUEL HIDALGO Y JOSÉ MARÍA MORELOS, MANZANA 0069",
        "llegada": "10:50",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1419",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL LICENCIADO BENITO JUÁREZ GARCÍA",
        "domicilio": "CALLE QUINTANA ROO, NÚMERO 103, COLONIA MÉXICO, CÓDIGO POSTAL 96980, ENTRE CALLES TAMAULIPAS Y VERACRUZ, MANZANA 0025",
        "llegada": "11:16",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1415",
        "tipos": "B, C1",
        "ubicacion": "PARQUECITO DIANA LAURA",
        "domicilio": "BOULEVARD ANTONIO M. QUIRASCO, SIN NÚMERO, COLONIA MÉXICO, CÓDIGO POSTAL 96980, ENTRE BOULEVARD MÉXICO Y BOULEVARD ANTONIO M. QUIRASCO, MANZANA 0015",
        "llegada": "11:42",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1416",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA CULTURA OLMECA",
        "domicilio": "CALLE CORAS, SIN NÚMERO, COLONIA OLMECA, CÓDIGO POSTAL 96980, FRENTE AL JARDÍN DE NIÑOS FEDERICO FROEBEL, MANZANA 0078",
        "llegada": "12:10",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 5
      },
      {
        "seccion": "1413",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA MARGARITA MAZA DE JUÁREZ",
        "domicilio": "CALLE MANZANO, NÚMERO 14, COLONIA HUAPACALITO, CÓDIGO POSTAL 96980, ENTRE CALLES OCOTE Y TRIGO, MANZANA 0013",
        "llegada": "12:39",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 34
      },
      {
        "seccion": "1414",
        "tipos": "B, C1, C2, C3, C4",
        "ubicacion": "ESCUELA PRIMARIA FEDERAL RICARDO FLORES MAGÓN",
        "domicilio": "CALLE MÁRTIRES DE CHICAGO, NÚMERO 110, COLONIA J. MARIO ROSADO, CÓDIGO POSTAL 96980, ENTRE CARRETERA A CUICHAPA Y CALLE TLAXCALTECA, MANZANA 0076",
        "llegada": "13:06",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 76
      },
      {
        "seccion": "1422",
        "tipos": "B, C1",
        "ubicacion": "PARQUE BENITO JUÁREZ",
        "domicilio": "AVENIDA MIGUEL HIDALGO, SIN NÚMERO, COLONIA CENTRO, CÓDIGO POSTAL 96980, ENTRE CALLES CINCO DE MAYO Y REVOLUCIÓN, MANZANA 0005",
        "llegada": "13:52",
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
    "totalCasillas": 9,
    "desglose": {
      "B": 3,
      "C": 2,
      "E": 4,
      "S": 0,
      "MECVA": 0
    },
    "salida": "05:30",
    "regreso": "13:56",
    "km": 201.5,
    "manejoMin": 280,
    "paradas": [
      {
        "seccion": "1585",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA EMILIANO ZAPATA",
        "domicilio": "CALLE PORFIRIO DÍAZ, SIN NÚMERO, CONGREGACIÓN LA ESPERANZA, CÓDIGO POSTAL 96947, A UN COSTADO DEL KÍNDER",
        "llegada": "08:00",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1585",
        "tipos": "B, C1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE EMILIANO ZAPATA, SIN NÚMERO, LOCALIDAD LICENCIADO GABRIEL RAMOS MILLÁN, CÓDIGO POSTAL 96937, ENTRE CALLES ISABEL LA CATÓLICA Y MOCTEZUMA, MANZANA 0005",
        "llegada": "08:45",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1586",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA LÁZARO CÁRDENAS DEL RÍO",
        "domicilio": "CALLE JUAN DE LA BARRERA, SIN NÚMERO, EJIDO POTRERO LARGO, CÓDIGO POSTAL 96932, ATRÁS DE LA TIENDA CONASUPO",
        "llegada": "09:18",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1589",
        "tipos": "B, C1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE VICENTE GUERRERO, SIN NÚMERO, CONGREGACIÓN VICENTE GUERRERO, CÓDIGO POSTAL 96940, ENTRE CALLES 13 DE ABRIL Y 16 DE SEPTIEMBRE, MANZANA 0025",
        "llegada": "09:54",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1590",
        "tipos": "E2",
        "ubicacion": "ESCUELA PRIMARIA NICOLÁS BRAVO",
        "domicilio": "CALLE JUAN ESCUTIA, SIN NÚMERO, EJIDO EL PROGRESO, CÓDIGO POSTAL 96930, ENTRE CALLES AGUSTÍN MELGAR Y JUAN ESCUTIA, MANZANA 0010",
        "llegada": "10:36",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1590",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA CRISTÓBAL COLÓN",
        "domicilio": "CALLE PRIMERO DE MAYO, SIN NÚMERO, LOCALIDAD PRIMERO DE MAYO, CÓDIGO POSTAL 96930, ENTRE CALLES DEL RÍO Y DEL PUENTE, MANZANA 0002",
        "llegada": "11:08",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1590",
        "tipos": "E1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE VICENTE GUERRERO, SIN NÚMERO, COLONIA MIGUEL HIDALGO, CÓDIGO POSTAL 96930, FRENTE A LA TIENDA DICONSA, MANZANA 0011",
        "llegada": "11:39",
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
    "salida": "07:10",
    "regreso": "14:21",
    "km": 201.2,
    "manejoMin": 286,
    "paradas": [
      {
        "seccion": "1583",
        "tipos": "E1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE PRINCIPAL, SIN NÚMERO, COLONIA AGRÍCOLA Y GANADERA GENERAL RODOLFO SÁNCHEZ TABOADA ZONA UNO, CÓDIGO POSTAL 96947, ENTRE IGLESIA CRISTIANA Y LA TIENDA CONASUPO",
        "llegada": "08:14",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1587",
        "tipos": "E1",
        "ubicacion": "ESCUELA PRIMARIA MI PATRIA ES PRIMERO",
        "domicilio": "AVENIDA VICENTE GUERRERO, SIN NÚMERO, COLONIA GANADERA Y AGRÍCOLA GENERAL RODOLFO SÁNCHEZ TABOADA ZONA 2 LOS JUANES, CÓDIGO POSTAL 96947, FRENTE AL PARQUE CENTRAL",
        "llegada": "09:04",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1588",
        "tipos": "E1",
        "ubicacion": "SALÓN EJIDAL",
        "domicilio": "CALLE 16 DE SEPTIEMBRE, SIN NÚMERO, NUEVO CENTRO DE POBLACIÓN EJIDAL IGNACIO ALLENDE EL GRANDE, CÓDIGO POSTAL 96946, ENTRE CALLES IGNACIO ZARAGOZA Y LOS PINOS, MANZANA 0007",
        "llegada": "09:49",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1588",
        "tipos": "B",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE CUAUHTÉMOC, SIN NÚMERO, EJIDO LICENCIADO JAVIER ROJO GÓMEZ, CÓDIGO POSTAL 96930, ENTRE CALLES MIGUEL HIDALGO Y BENITO JUÁREZ, MANZANA 0015",
        "llegada": "10:30",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1586",
        "tipos": "B, C1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE CARLOS SALINAS, SIN NÚMERO, LOCALIDAD ADOLFO LÓPEZ MATEOS, CÓDIGO POSTAL 96932, TIENDA DICONSA DENTRO DEL DOMO, MANZANA 0010",
        "llegada": "11:15",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1585",
        "tipos": "E1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE INDEPENDENCIA, SIN NÚMERO, EJIDO ARROYO DE LA PALMA, CÓDIGO POSTAL 96943, ESQUINA 5 DE MAYO, A UN COSTADO DEL PARQUE, MANZANA 0017",
        "llegada": "11:51",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1587",
        "tipos": "B",
        "ubicacion": "ESCUELA TELESECUNDARIA NICOLÁS BRAVO",
        "domicilio": "CALLE ALLENDE, SIN NÚMERO, NUEVO CENTRO DE POBLACIÓN EJIDAL ADALBERTO TEJEDA, CÓDIGO POSTAL 96938, ENTRE CALLES SAN JUAN Y FRANCISCO IGNACIO MADERO, MANZANA 0009",
        "llegada": "12:30",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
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
    "totalCasillas": 12,
    "desglose": {
      "B": 6,
      "C": 4,
      "E": 2,
      "S": 0,
      "MECVA": 0
    },
    "salida": "06:00",
    "regreso": "12:18",
    "km": 123.0,
    "manejoMin": 180,
    "paradas": [
      {
        "seccion": "1579",
        "tipos": "B, C1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE FRANCISCO IGNACIO MADERO, SIN NÚMERO, COLONIA CENTRO, CÓDIGO POSTAL 96930, FRENTE AL PALACIO MUNICIPAL, MANZANA 0029, COORDENADAS: 17.771, -94.65049",
        "llegada": "07:00",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1581",
        "tipos": "B, C1",
        "ubicacion": "SALÓN LAS MACALLAS",
        "domicilio": "CALLE CUAUHTÉMOC, NÚMERO 100, BARRIO LOMA COLORADA, CÓDIGO POSTAL 96930, ENTRE CALLE 10 DE ABRIL Y PROLONGACIÓN NIÑOS HEROES, MANZANA 0017",
        "llegada": "07:27",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1583",
        "tipos": "B, C1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE ITURBIDE, SIN NÚMERO, LOCALIDAD EL MACAYAL, CÓDIGO POSTAL 96930, ENTRE CALLES SAN FERNANDO Y HIDALGO, MANZANA 0030",
        "llegada": "08:22",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1584",
        "tipos": "E1",
        "ubicacion": "DOMO EJIDAL",
        "domicilio": "CALLE GUTIÉRREZ ZAMORA, SIN NÚMERO, COMUNIDAD LA MERCED, CÓDIGO POSTAL 96930, ESQUINA CALLE IGNACIO ZARAGOZA, MANZANA 0004",
        "llegada": "08:56",
        "tipoLugar": "Sin horario",
        "horario": "07:00-18:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1584",
        "tipos": "B",
        "ubicacion": "ESCUELA TELESECUNDARIA NICOLÁS BRAVO",
        "domicilio": "CALLE GUSTAVO DÍAZ ORDAZ, SIN NÚMERO, LOCALIDAD SAN CARLOS, CÓDIGO POSTAL 96930, ENTRE CALLES VENUSTIANO CARRANZA Y EMILIANO ZAPATA, MANZANA 0012",
        "llegada": "09:34",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      },
      {
        "seccion": "1582",
        "tipos": "B",
        "ubicacion": "ESCUELA PRIMARIA ABRAHAM CASTELLANOS",
        "domicilio": "CALLE EMILIANO ZAPATA, SIN NÚMERO, LOCALIDAD EL ARROZAL, CÓDIGO POSTAL 96930, A UN COSTADO DE LA IGLESIA ADVENTISTA, MANZANA 0010",
        "llegada": "10:14",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1580",
        "tipos": "B, C1",
        "ubicacion": "ESCUELA PRIMARIA CUAUHTÉMOC NÚMERO 1",
        "domicilio": "CALLE CONSTITUCIÓN, SIN NÚMERO, COLONIA CENTRO, CÓDIGO POSTAL 96930, ENTRE CALLES CUAUHTÉMOC Y SALVADOR DÍAZ MIRON, MANZANA 0056",
        "llegada": "10:41",
        "tipoLugar": "Primaria",
        "horario": "08:00-12:30",
        "fueraHorario": 0
      },
      {
        "seccion": "1582",
        "tipos": "E1",
        "ubicacion": "TELESECUNDARIA JUAN DE LA BARRERA",
        "domicilio": "CALLE MI PATRIA ES PRIMERO, SIN NÚMERO, LOCALIDAD LAS PALOMAS, CÓDIGO POSTAL 96930, FRENTE A CALLE VICENTE GUERRERO, MANZANA 0011, COORDENADAS: 17.81369, -94.63219",
        "llegada": "11:18",
        "tipoLugar": "Secundaria",
        "horario": "07:00-13:00",
        "fueraHorario": 0
      }
    ]
  }
];
