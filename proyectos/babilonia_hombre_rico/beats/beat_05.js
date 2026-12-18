// beats/beat_05.js — Amanecer: la copia perfecta y la frase que cambió su vida.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat05 = crearBeatTinta({
  id: 'beat_05',
  duracion: ANCLAS.beat_05?.duracion || 7.5,
  anclas: ANCLAS.beat_05,
  modo: 'amanecer',
  personajes: [
    {
      id: 'arkad',
      x: 228,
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
      x: 492,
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
    { id: 'tablilla', tipo: 'tablilla', x: 330, y: 846, escala: 1.0 },
    { id: 'bolsa', tipo: 'bolsa', x: 405, y: 848, escala: 1.1 },
  ],
  camara: [
    { t0: 0, t1: 2.3, desde: { x: 360, y: 635, zoom: 1.0 }, hasta: { x: 364, y: 642, zoom: 1.06 } },
    { t0: 2.3, t1: 4.5, transicionSeg: 0.25, desde: { x: 358, y: 678, zoom: 1.24 }, hasta: { x: 364, y: 684, zoom: 1.32 } },
    { t0: 4.5, t1: 99, transicionSeg: 0.25, desde: { x: 375, y: 660, zoom: 1.22 }, hasta: { x: 382, y: 656, zoom: 1.3 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'entregar', algamish: 'recibir' },
      expresiones: { arkad: 'alivio', algamish: 'sorpresa' },
      hablan: { arkad: false, algamish: false },
    },
    {
      desde: 0.4,
      poses: { arkad: 'recibir', algamish: 'entregar' },
      expresiones: { arkad: 'feliz', algamish: 'feliz' },
      hablan: { arkad: false, algamish: true },
    },
    {
      desde: 0.72,
      poses: { arkad: 'erguido', algamish: 'hablar' },
      expresiones: { arkad: 'orgulloso', algamish: 'determinado' },
      hablan: { arkad: false, algamish: true },
    },
  ],
});
