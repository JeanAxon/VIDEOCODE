// beats/beat_08.js — "Les pagas a todos menos a ti. Por eso tu plata nunca alcanza."
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat08 = crearBeatTinta({
  id: 'beat_08',
  duracion: ANCLAS.beat_08?.duracion || 7.5,
  anclas: ANCLAS.beat_08,
  modo: 'atardecer',
  escenario: 'mercado',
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
    { id: 'bolsa', tipo: 'bolsa', x: 364, y: 848, escala: 1.18 },
    { id: 'joyas', tipo: 'joyas', x: 582, y: 850, escala: 0.95 },
  ],
  camara: [
    { t0: 0, t1: 2.0, desde: { x: 336, y: 650, zoom: 1.12 }, hasta: { x: 344, y: 656, zoom: 1.2 } },
    { t0: 2.0, t1: 3.6, transicionSeg: 0.22, desde: { x: 374, y: 690, zoom: 1.28 }, hasta: { x: 382, y: 696, zoom: 1.35 } },
    { t0: 3.6, t1: 99, transicionSeg: 0.25, desde: { x: 408, y: 660, zoom: 1.22 }, hasta: { x: 416, y: 666, zoom: 1.32 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { algamish: 'senalar', arkad: 'reposo' },
      expresiones: { algamish: 'enojo', arkad: 'sorpresa' },
      hablan: { algamish: true, arkad: false },
    },
    {
      desde: 0.48,
      poses: { algamish: 'hablar', arkad: 'decepcion' },
      expresiones: { algamish: 'determinado', arkad: 'decepcion' },
      hablan: { algamish: true, arkad: false },
    },
    {
      desde: 0.74,
      poses: { algamish: 'senalar', arkad: 'encogido' },
      expresiones: { algamish: 'determinado', arkad: 'triste' },
      hablan: { algamish: true, arkad: false },
    },
  ],
});
