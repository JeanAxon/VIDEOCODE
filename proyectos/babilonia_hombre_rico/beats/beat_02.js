// beats/beat_02.js — Arkad copiando tablillas a mano, bolsa vacía al fin de mes.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat02 = crearBeatTinta({
  id: 'beat_02',
  duracion: ANCLAS.beat_02?.duracion || 7.5,
  anclas: ANCLAS.beat_02,
  modo: 'dia',
  escenario: 'taller',
  personajes: [
    {
      id: 'arkad',
      x: 318,
      yPies: 845,
      escala: 1.46,
      sentado: true,
      orientacion: 'der',
      pelo: 'corto',
      barba: 'ninguna',
      vestuario: 'tunica',
      accesorios: ['sello'],
      complexion: 'delgada',
      hombros: 'estrechos',
      tono: '#fbf6e8',
    },
  ],
  props: [
    { id: 'banco', tipo: 'banco', x: 306, y: 846, escala: 1.35, detras: true },
    { id: 'mesa', tipo: 'mesa', x: 446, y: 848, escala: 1.35 },
    { id: 'tablilla', tipo: 'tablilla', x: 432, y: 778, escala: 1.0 },
    { id: 'bolsa', tipo: 'bolsa', x: 178, y: 848, escala: 1.15 },
  ],
  camara: [
    { t0: 0, t1: 2.6, desde: { x: 360, y: 640, zoom: 1.0 }, hasta: { x: 364, y: 646, zoom: 1.06 } },
    { t0: 2.6, t1: 5.0, transicionSeg: 0.25, desde: { x: 372, y: 685, zoom: 1.24 }, hasta: { x: 382, y: 690, zoom: 1.32 } },
    { t0: 5.0, t1: 99, transicionSeg: 0.25, desde: { x: 295, y: 710, zoom: 1.22 }, hasta: { x: 285, y: 718, zoom: 1.3 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'escribirSentado' },
      expresiones: { arkad: 'esfuerzo' },
      miradas: { arkad: { x: 0.75, y: 0.38 } },
      hablan: { arkad: false },
    },
    {
      desde: 0.52,
      poses: { arkad: 'decepcion' },
      expresiones: { arkad: 'decepcion' },
      miradas: { arkad: { x: -0.6, y: 0.4 } },
      hablan: { arkad: false },
    },
    {
      desde: 0.78,
      poses: { arkad: 'encogido' },
      expresiones: { arkad: 'triste' },
      miradas: { arkad: { x: -0.5, y: 0.35 } },
      hablan: { arkad: false },
    },
  ],
});
