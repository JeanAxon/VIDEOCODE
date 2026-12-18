// beats/beat_03.js — Llega Algamish, el banquero más rico, y le encarga copiar una ley.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat03 = crearBeatTinta({
  id: 'beat_03',
  duracion: ANCLAS.beat_03?.duracion || 7.5,
  anclas: ANCLAS.beat_03,
  modo: 'dia',
  escenario: 'taller',
  personajes: [
    {
      id: 'arkad',
      x: 224,
      yPies: 845,
      escala: 1.46,
      orientacion: 'der',
      pelo: 'corto',
      barba: 'ninguna',
      vestuario: 'tunica',
      accesorios: ['sello'],
      complexion: 'delgada',
      hombros: 'estrechos',
      tono: '#fbf6e8',
    },
    {
      id: 'algamish',
      x: 496,
      yPies: 845,
      escala: 1.56,
      orientacion: 'izq',
      pelo: 'calvo',
      barba: 'larga',
      vestuario: 'manto',
      accesorios: ['bolso'],
      complexion: 'media',
      hombros: 'anchos',
      tono: '#dfe7ee',
      deriva: (_t, p) => (p < 0.28 ? (1 - p / 0.28) * 58 : 0),
    },
  ],
  props: [
    { id: 'tablilla', tipo: 'tablilla', x: 362, y: 846, escala: 1.0 },
  ],
  camara: [
    { t0: 0, t1: 2.5, desde: { x: 360, y: 635, zoom: 1.0 }, hasta: { x: 366, y: 642, zoom: 1.06 } },
    { t0: 2.5, t1: 4.8, transicionSeg: 0.25, desde: { x: 370, y: 660, zoom: 1.2 }, hasta: { x: 376, y: 665, zoom: 1.28 } },
    { t0: 4.8, t1: 99, transicionSeg: 0.25, desde: { x: 356, y: 685, zoom: 1.26 }, hasta: { x: 360, y: 690, zoom: 1.34 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'reposo', algamish: 'caminar' },
      expresiones: { arkad: 'sorpresa', algamish: 'orgulloso' },
      hablan: { arkad: false, algamish: false },
    },
    {
      desde: 0.3,
      poses: { arkad: 'reposo', algamish: 'entregar' },
      expresiones: { arkad: 'confundido', algamish: 'smug' },
      hablan: { arkad: false, algamish: true },
    },
    {
      desde: 0.62,
      poses: { arkad: 'recibir', algamish: 'hablar' },
      expresiones: { arkad: 'determinado', algamish: 'orgulloso' },
      hablan: { arkad: false, algamish: true },
    },
  ],
});
