// beats/beat_17.js — Años después: Algamish le confía sus tierras y Arkad es el más rico.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat17 = crearBeatTinta({
  id: 'beat_17',
  duracion: ANCLAS.beat_17?.duracion || 7.5,
  anclas: ANCLAS.beat_17,
  modo: 'amanecer',
  personajes: [
    {
      id: 'algamish',
      x: 228,
      yPies: 845,
      escala: 1.56,
      orientacion: 'der',
      pelo: 'calvo',
      barba: 'larga',
      vestuario: 'manto',
      accesorios: ['bolso'],
      complexion: 'media',
      hombros: 'anchos',
      tono: '#dfe7ee',
    },
    {
      id: 'arkad',
      x: 492,
      yPies: 845,
      escala: 1.48,
      orientacion: 'izq',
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
    { id: 'cofre', tipo: 'cofre', x: 364, y: 848, escala: 1.38 },
  ],
  camara: [
    { t0: 0, t1: 2.3, desde: { x: 360, y: 635, zoom: 1.0 }, hasta: { x: 364, y: 642, zoom: 1.06 } },
    { t0: 2.3, t1: 4.8, transicionSeg: 0.25, desde: { x: 364, y: 660, zoom: 1.2 }, hasta: { x: 372, y: 664, zoom: 1.28 } },
    { t0: 4.8, t1: 99, transicionSeg: 0.25, desde: { x: 400, y: 652, zoom: 1.24 }, hasta: { x: 408, y: 646, zoom: 1.34 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { algamish: 'hablar', arkad: 'reposo' },
      expresiones: { algamish: 'orgulloso', arkad: 'alivio' },
      hablan: { algamish: true, arkad: false },
    },
    {
      desde: 0.4,
      poses: { algamish: 'entregar', arkad: 'recibir' },
      expresiones: { algamish: 'feliz', arkad: 'sorpresa' },
      hablan: { algamish: true, arkad: false },
    },
    {
      desde: 0.74,
      poses: { algamish: 'erguido', arkad: 'erguido' },
      expresiones: { algamish: 'alivio', arkad: 'orgulloso' },
      hablan: { algamish: false, arkad: false },
    },
  ],
});
