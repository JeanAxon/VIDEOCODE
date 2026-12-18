// beats/beat_07.js — Arkad se ríe; Algamish señala al panadero, sastre y zapatero.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat07 = crearBeatTinta({
  id: 'beat_07',
  duracion: ANCLAS.beat_07?.duracion || 7.5,
  anclas: ANCLAS.beat_07,
  modo: 'dia',
  escenario: 'mercado',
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
    { id: 'bolsa', tipo: 'bolsa', x: 360, y: 848, escala: 1.1 },
  ],
  camara: [
    { t0: 0, t1: 2.3, desde: { x: 356, y: 642, zoom: 1.04 }, hasta: { x: 344, y: 648, zoom: 1.12 } },
    { t0: 2.3, t1: 4.5, transicionSeg: 0.25, desde: { x: 320, y: 662, zoom: 1.24 }, hasta: { x: 332, y: 668, zoom: 1.3 } },
    { t0: 4.5, t1: 99, transicionSeg: 0.25, desde: { x: 392, y: 658, zoom: 1.24 }, hasta: { x: 404, y: 664, zoom: 1.34 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'risa', algamish: 'reposo' },
      expresiones: { arkad: 'risa', algamish: 'smug' },
      hablan: { arkad: true, algamish: false },
    },
    {
      desde: 0.42,
      poses: { arkad: 'hablar', algamish: 'senalar' },
      expresiones: { arkad: 'confundido', algamish: 'determinado' },
      hablan: { arkad: false, algamish: true },
    },
    {
      desde: 0.74,
      poses: { arkad: 'decepcion', algamish: 'senalar' },
      expresiones: { arkad: 'decepcion', algamish: 'enojo' },
      hablan: { arkad: false, algamish: true },
    },
  ],
});
