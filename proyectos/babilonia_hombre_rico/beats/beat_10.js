// beats/beat_10.js — Un año después: Algamish pregunta y Arkad responde orgulloso.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat10 = crearBeatTinta({
  id: 'beat_10',
  duracion: ANCLAS.beat_10?.duracion || 7.5,
  anclas: ANCLAS.beat_10,
  modo: 'dia',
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
      escala: 1.46,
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
    { id: 'bolsa', tipo: 'bolsa', x: 364, y: 848, escala: 1.12 },
  ],
  camara: [
    { t0: 0, t1: 2.3, desde: { x: 360, y: 635, zoom: 1.0 }, hasta: { x: 364, y: 642, zoom: 1.06 } },
    { t0: 2.3, t1: 4.5, transicionSeg: 0.25, desde: { x: 325, y: 658, zoom: 1.2 }, hasta: { x: 332, y: 664, zoom: 1.28 } },
    { t0: 4.5, t1: 99, transicionSeg: 0.25, desde: { x: 400, y: 656, zoom: 1.24 }, hasta: { x: 408, y: 652, zoom: 1.34 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { algamish: 'hablar', arkad: 'reposo' },
      expresiones: { algamish: 'confundido', arkad: 'feliz' },
      hablan: { algamish: true, arkad: false },
    },
    {
      desde: 0.48,
      poses: { algamish: 'reposo', arkad: 'hablar' },
      expresiones: { algamish: 'smug', arkad: 'orgulloso' },
      hablan: { algamish: false, arkad: true },
    },
    {
      desde: 0.78,
      poses: { algamish: 'reposo', arkad: 'erguido' },
      expresiones: { algamish: 'sorpresa', arkad: 'orgulloso' },
      hablan: { algamish: false, arkad: true },
    },
  ],
});
