// presets.js — ciclo FK de 8 fotogramas y datos de personaje del rig editorial 2D.

/**
 * Sistema de signos (personaje mirando y caminando hacia la IZQUIERDA, -X):
 * - Ángulo positivo (+deg) balancea la extremidad HACIA ADELANTE (-X).
 * - Piernas: pantorrillaRad = musloRad - flexRodillaRad (rodilla flexiona hacia atrás +X).
 * - Pies: inclPie > 0 levanta la punta (ataque de talón); inclPie < 0 levanta el talón (despegue).
 * - Brazos: antebrazoRad = brazoRad + flexCodoRad (codo flexiona hacia adelante -X).
 */
export const CICLO_CAMINATA_FK = {
  // 8 fotogramas clave cíclicos: 0.000, 0.125, 0.250, 0.375, 0.500, 0.625, 0.750, 0.875
  musloGrados:       [ 20,  19,   1, -11, -21, -10,  12,  24],
  flexRodillaGrados: [  4,  30,   5,   3,  16,  48,  46,  15],
  inclPieGrados:     [ 14,   0,   0, -22, -32, -20,  -8,  10],

  // Brazos (brazo cercano usa (p + 0.5) % 1, brazo lejano usa p)
  brazoGrados:       [ 18,  14,   0, -13, -19, -13,   1,  14],
  flexCodoGrados:    [ 24,  30,  22,  12,   8,  10,  16,  22],

  inclinacionTorsoGrados: 3.0, // 3° hacia adelante (-X)
  amplitudGiroCadera: 6.0,
  amplitudGiroHombro: 10.0
};

export const SECUENCIA_FACIAL_ALEGRE = {
  duracion: 12.0,
  claves: [
    { t: 0.0,  giroCabeza: -0.46, cabeceo: -0.02, ladeo: -1.4, mirarX: -0.50, mirarY:  0.00, sonrisaOjos: 0.22, cejaAltura: 0.16, cejaAnimo: -0.26, bocaAncho: 20.4, bocaComisuraY: -3.2, bocaApertura: 0.12, bocaDientes: 0.35 },
    { t: 2.6,  giroCabeza: -0.42, cabeceo: -0.04, ladeo: -0.8, mirarX: -0.44, mirarY: -0.04, sonrisaOjos: 0.28, cejaAltura: 0.22, cejaAnimo: -0.32, bocaAncho: 21.5, bocaComisuraY: -3.7, bocaApertura: 0.20, bocaDientes: 0.52 },
    { t: 4.3,  giroCabeza: -0.14, cabeceo: -0.05, ladeo:  1.5, mirarX:  0.08, mirarY: -0.02, sonrisaOjos: 0.38, cejaAltura: 0.32, cejaAnimo: -0.38, bocaAncho: 23.2, bocaComisuraY: -4.4, bocaApertura: 0.42, bocaDientes: 0.76 },
    { t: 6.3,  giroCabeza: -0.10, cabeceo: -0.06, ladeo:  2.2, mirarX:  0.05, mirarY: -0.02, sonrisaOjos: 0.40, cejaAltura: 0.34, cejaAnimo: -0.40, bocaAncho: 23.8, bocaComisuraY: -4.7, bocaApertura: 0.46, bocaDientes: 0.80 },
    { t: 8.3,  giroCabeza: -0.26, cabeceo: -0.07, ladeo: -1.8, mirarX: -0.24, mirarY: -0.05, sonrisaOjos: 0.28, cejaAltura: 0.24, cejaAnimo: -0.32, bocaAncho: 22.0, bocaComisuraY: -3.8, bocaApertura: 0.22, bocaDientes: 0.50 },
    { t: 10.3, giroCabeza: -0.48, cabeceo: -0.02, ladeo: -1.6, mirarX: -0.52, mirarY:  0.00, sonrisaOjos: 0.20, cejaAltura: 0.14, cejaAnimo: -0.24, bocaAncho: 20.0, bocaComisuraY: -3.0, bocaApertura: 0.10, bocaDientes: 0.24 },
    { t: 12.0, giroCabeza: -0.46, cabeceo: -0.02, ladeo: -1.4, mirarX: -0.50, mirarY:  0.00, sonrisaOjos: 0.22, cejaAltura: 0.16, cejaAnimo: -0.26, bocaAncho: 20.4, bocaComisuraY: -3.2, bocaApertura: 0.12, bocaDientes: 0.35 }
  ],
  parpadeos: [
    { t: 1.8, dur: 0.19 },
    { t: 5.1, dur: 0.20 },
    { t: 8.4, dur: 0.19 },
    { t: 11.1, dur: 0.20 }
  ]
};

export const PRESETS_PERSONAJE = {
  chica_editorial: {
    id: 'chica_editorial',
    nombre: 'Chica Editorial',
    estiloCabello: 'largo_doble_onda',
    periodoPaso: 1.05,
    proporciones: {
      escalaCabeza: 0.66,
      largoTorso: 164,
      anchoHombros: 86,
      anchoCintura: 72,
      anchoCadera: 82,
      largoMuslo: 140,
      largoPantorrilla: 138,
      largoBrazo: 104,
      largoAntebrazo: 96,
      radioMuslo: 22.5,
      radioRodilla: 15.8,
      radioTobillo: 10.8,
      radioHombro: 16.8,
      radioCodo: 13.2,
      radioMuneca: 10.2,
      largoCuello: 34,
      anchoCuello: 27,
      grosorCeja: 1.0,
      escalaOjos: 1.0,
      alturaZapatilla: 18
    },
    colores: {
      piel: '#d6936f',
      pielSombra: '#bc7856',
      pielLejana: '#c5825f',
      rubor: '#d27762',
      cabello: '#241b17',
      cabelloOscuro: '#1c1411',
      cabelloReflejo: '#30241f',
      iris: '#633d29',
      ceja: '#1e1614',
      labioSuperior: '#9c473e',
      labioInferior: '#b35449',
      cavidadBoca: '#6d2b26',
      prendaSuperior: '#ebe2d3',
      prendaSuperiorSombra: '#ded2bf',
      prendaSuperiorLejana: '#d5c7b2',
      prendaSuperiorPuno: '#dfd3c0',
      prendaInferior: '#2b3536',
      prendaInferiorLejana: '#222b2c',
      zapatilla: '#9c473e',
      zapatillaLejana: '#843a32',
      suela: '#f1ece1',
      cordones: '#f1ece1'
    }
  },

  hombre_casual: {
    id: 'hombre_casual',
    nombre: 'Hombre Casual',
    estiloCabello: 'corto_lateral',
    periodoPaso: 1.14,
    proporciones: {
      escalaCabeza: 0.63,
      largoTorso: 176,
      anchoHombros: 104,
      anchoCintura: 88,
      anchoCadera: 88,
      largoMuslo: 146,
      largoPantorrilla: 144,
      largoBrazo: 112,
      largoAntebrazo: 104,
      radioMuslo: 24.5,
      radioRodilla: 17.2,
      radioTobillo: 11.8,
      radioHombro: 19.8,
      radioCodo: 15.2,
      radioMuneca: 11.6,
      largoCuello: 36,
      anchoCuello: 35,
      grosorCeja: 1.38,
      escalaOjos: 0.90,
      alturaZapatilla: 19
    },
    colores: {
      piel: '#d6916b',
      pielSombra: '#b97450',
      pielLejana: '#c27e5a',
      rubor: '#cc7a64',
      cabello: '#231b18',
      cabelloOscuro: '#191311',
      cabelloReflejo: '#342924',
      iris: '#4a3121',
      ceja: '#1e1614',
      labioSuperior: '#a86455',
      labioInferior: '#b97463',
      cavidadBoca: '#662c27',
      prendaSuperior: '#2a4159',
      prendaSuperiorSombra: '#203347',
      prendaSuperiorLejana: '#1c2d3f',
      prendaSuperiorPuno: '#23384d',
      prendaInferior: '#c8b496',
      prendaInferiorLejana: '#b19c7e',
      zapatilla: '#4a3a32',
      zapatillaLejana: '#3a2d27',
      suela: '#ede6da',
      cordones: '#dfd6c8'
    }
  },

  nino_casual: {
    id: 'nino_casual',
    nombre: 'Niño Casual',
    estiloCabello: 'infantil_mechon',
    periodoPaso: 0.84,
    proporciones: {
      // Altura total anclada al suelo ~0.75x la de chica_editorial:
      // piernas y torso mas cortos, cabeza proporcionalmente mas grande.
      escalaCabeza: 0.78,
      largoTorso: 108,
      anchoHombros: 66,
      anchoCintura: 62,
      anchoCadera: 64,
      largoMuslo: 90,
      largoPantorrilla: 88,
      largoBrazo: 70,
      largoAntebrazo: 64,
      radioMuslo: 17.0,
      radioRodilla: 12.4,
      radioTobillo: 8.8,
      radioHombro: 13.2,
      radioCodo: 10.4,
      radioMuneca: 8.4,
      largoCuello: 22,
      anchoCuello: 23,
      grosorCeja: 0.92,
      escalaOjos: 1.14,
      alturaZapatilla: 16
    },
    colores: {
      piel: '#e09d78',
      pielSombra: '#c5825f',
      pielLejana: '#cc8a66',
      rubor: '#df7d69',
      cabello: '#2d1f19',
      cabelloOscuro: '#211612',
      cabelloReflejo: '#3f2c24',
      iris: '#5a3924',
      ceja: '#241914',
      labioSuperior: '#b9645a',
      labioInferior: '#cb786d',
      cavidadBoca: '#6e2e29',
      prendaSuperior: '#e2a93b',
      prendaSuperiorSombra: '#cd942a',
      prendaSuperiorLejana: '#bf8822',
      prendaSuperiorPuno: '#d49b2f',
      prendaInferior: '#375878',
      prendaInferiorLejana: '#2a4560',
      zapatilla: '#c85244',
      zapatillaLejana: '#a84236',
      suela: '#f4efe6',
      cordones: '#f4efe6'
    }
  }
};
