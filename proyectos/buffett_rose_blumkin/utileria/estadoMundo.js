// Estado del mundo heredado (§6.7): posición, rotación y visibilidad
// INICIALES de los objetos permanentes de cada beat, heredadas del estado
// FINAL del beat anterior del mismo escenario. Ningún beat recoloca el
// mundo "a ojo": lee su estado de aquí y declara en su ficha solo los
// cambios de entrada/salida. Plano secuencia = este archivo + la cámara
// igualada N→N+1 dentro del mismo escenario.
export const ALTURA_ACERA = 0.05;

// Escenario D · La calle de las dos tiendas (permanente en todo el video).
export const ESCENARIO_CALLE_D = {
  fachadaGrande: { posicion: [-3.0, 0, -2.45] },
  fachadaRose: { posicion: [2.8, 0, -2.45] },
  cartelEncendido: { posicion: [2.3, 2.38, -1.6] },
  cartelAire: { posicion: [2.3, 4.7, -1.5], rotacion: [0.15, 0, 0.1] },
  cartelClavado: { posicion: [2.05, 1.05, -1.2], rotacion: [0, -0.08, -0.06] },
};

// Estados iniciales de los beats del piloto (Fase 0.5). El resto de beats
// se completa en la tarea TFICHAS a partir de este mismo formato.
const ESTADOS_PILOTO = {
  beat_01: {
    escenario: 'D',
    rose: { posicion: [1.35, ALTURA_ACERA, 3.1], rotY: -0.35 },
    warren: { posicion: [-1.6, ALTURA_ACERA, -1.1], rotY: 0.3 },
    scooter: { posicion: [2.0, ALTURA_ACERA, 2.0], rotY: 0.35, visible: true },
    cartel: { visible: true, posicion: ESCENARIO_CALLE_D.cartelEncendido.posicion, rotacion: [0, 0, 0] },
    camara: { posicion: [0.2, 1.7, 12.5], objetivo: [0, 1.35, -1] },
  },
  beat_12: {
    escenario: 'D',
    roseScooter: {
      posicionInicio: [-3.6, ALTURA_ACERA, 0.9],
      posicionFin: [1.35, ALTURA_ACERA, 0.9],
      rotY: Math.PI / 2,
    },
    warren: { posicion: [-2.05, ALTURA_ACERA, -1.45], rotY: 0.35 },
    empleados: [
      { posicion: [-2.65, ALTURA_ACERA, -1.5], rotY: 0.2 },
      { posicion: [-1.35, ALTURA_ACERA, -1.5], rotY: -0.15 },
    ],
    cartel: {
      visible: false,
      posicionAire: ESCENARIO_CALLE_D.cartelAire.posicion,
      rotacionAire: ESCENARIO_CALLE_D.cartelAire.rotacion,
      posicionClavado: ESCENARIO_CALLE_D.cartelClavado.posicion,
      rotacionClavado: ESCENARIO_CALLE_D.cartelClavado.rotacion,
    },
    camara: { posicion: [0, 5.4, 11.5], objetivo: [0, 2.0, -1] },
  },
  beat_02: {
    escenario: 'C',
    rose: { posicion: [-0.55, 0, -1.55], rotY: 0.25 },
    cliente: { posicion: [1.05, 0, 0.85], rotY: Math.PI },
    mostrador: { posicion: [-0.2, 0, -0.7] },
    camara: { posicion: [0.4, 1.55, 4.6], objetivo: [0.2, 1.05, -0.8] },
  },
  beat_03: {
    escenario: 'A',
    rose: { posicionInicio: [-4.2, 0, -1.4], posicionFin: [4.0, 0, 0.3], rotY: 1.35 },
    billete: { posicionInicio: [4.0, 3.4, 0.3], posicionFin: [4.45, 1.15, 0.5] },
    camara: { posicion: [0, 6.2, 7.2], objetivo: [0, 0.8, -0.6] },
  },
  beat_04: {
    escenario: 'B',
    rose: { posicion: [0.5, 0, 1.6], rotY: Math.PI },
    esposo: { posicion: [-1.35, 0.55, -0.9], rotY: 0.35 },
    cartelMano: { posicionInicio: [0.5, 1.25, 1.15], posicionFin: [0.3, 2.45, -2.7] },
    camara: { posicion: [-2.6, 2.1, 5.2], objetivo: [0.4, 1.1, -0.5] },
  },
  beat_05: {
    escenario: 'C',
    rose: { posicion: [0.85, 0, 0.4], rotY: -0.9 },
    juez: { posicion: [-0.6, 0.35, -2.2], rotY: 0.4 },
    atril: { posicion: [-0.6, 0, -1.8] },
    rival_1: { posicion: [-2.55, 0, -0.9], rotY: 1.1 },
    rival_2: { posicion: [-2.0, 0, -1.5], rotY: 0.9 },
    camara: { posicion: [0.2, 1.6, 5.6], objetivo: [-0.3, 1.1, -1] },
  },
  beat_06: {
    escenario: 'B->C',
    roseScooterInicio: { posicion: [-1.2, 0, 1.2] },
    roseScooterFin: { posicion: [3.4, 0, 0.9] },
    reloj: { posicion: [1.2, 3.25, -3.35] },
    camaraB: { posicion: [-1.8, 2.0, 5.4], objetivo: [0.2, 1.1, -0.8] },
    camaraC: { posicion: [0.6, 1.6, 6.4], objetivo: [0.6, 1.1, -1] },
  },
};

export function estadoBeat(beatId) {
  const base = ESTADOS_PILOTO[beatId] || { escenario: 'D' };
  return JSON.parse(JSON.stringify(base));
}
