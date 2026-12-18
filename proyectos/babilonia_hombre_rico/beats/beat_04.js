// beats/beat_04.js — Trato nocturno: Arkad trabaja toda la noche por el secreto.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat04 = crearBeatTinta({
  id: 'beat_04',
  duracion: ANCLAS.beat_04?.duracion || 7.5,
  anclas: ANCLAS.beat_04,
  modo: 'noche',
  escenario: 'taller',
  personajes: [
    {
      id: 'arkad',
      x: 222,
      yPies: 845,
      escala: 1.44,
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
    {
      id: 'algamish',
      x: 516,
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
    },
  ],
  props: [
    { id: 'banco', tipo: 'banco', x: 210, y: 846, escala: 1.3, detras: true },
    { id: 'mesa', tipo: 'mesa', x: 356, y: 848, escala: 1.32 },
    { id: 'tablilla', tipo: 'tablilla', x: 344, y: 780, escala: 1.0 },
  ],
  camara: [
    { t0: 0, t1: 2.3, desde: { x: 360, y: 635, zoom: 1.0 }, hasta: { x: 364, y: 642, zoom: 1.06 } },
    { t0: 2.3, t1: 4.5, transicionSeg: 0.25, desde: { x: 368, y: 665, zoom: 1.18 }, hasta: { x: 372, y: 672, zoom: 1.26 } },
    { t0: 4.5, t1: 99, transicionSeg: 0.25, desde: { x: 295, y: 695, zoom: 1.28 }, hasta: { x: 304, y: 702, zoom: 1.36 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'hablar', algamish: 'reposo' },
      expresiones: { arkad: 'determinado', algamish: 'smug' },
      hablan: { arkad: true, algamish: false },
    },
    {
      desde: 0.4,
      poses: { arkad: 'hablar', algamish: 'entregar' },
      expresiones: { arkad: 'feliz', algamish: 'orgulloso' },
      hablan: { arkad: true, algamish: true },
    },
    {
      desde: 0.66,
      poses: { arkad: 'escribirSentado', algamish: 'erguido' },
      expresiones: { arkad: 'esfuerzo', algamish: 'smug' },
      miradas: { arkad: { x: 0.72, y: 0.42 }, algamish: { x: -0.75, y: 0.1 } },
      hablan: { arkad: false, algamish: false },
    },
  ],
});
