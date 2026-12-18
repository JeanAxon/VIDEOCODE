// beats/beat_15.js — Gasta las ganancias en una fiesta y Algamish lo reprende.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat15 = crearBeatTinta({
  id: 'beat_15',
  duracion: ANCLAS.beat_15?.duracion || 7.5,
  anclas: ANCLAS.beat_15,
  modo: 'noche',
  escenario: 'palacio',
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
    { id: 'monedas', tipo: 'monedas', x: 360, y: 848, escala: 1.35 },
    { id: 'cofre', tipo: 'cofre', x: 586, y: 848, escala: 1.12 },
  ],
  camara: [
    { t0: 0, t1: 2.3, desde: { x: 360, y: 635, zoom: 1.0 }, hasta: { x: 374, y: 642, zoom: 1.08 } },
    {
      t0: 2.3,
      t1: 4.8,
      transicionSeg: 0.22,
      desde: { x: 344, y: 660, zoom: 1.2 },
      hasta: { x: 336, y: 666, zoom: 1.28 },
      sacudida: { tImpacto: 2.4, intensidad: 0.18, duracion: 0.24 },
    },
    { t0: 4.8, t1: 99, transicionSeg: 0.25, desde: { x: 392, y: 662, zoom: 1.24 }, hasta: { x: 402, y: 668, zoom: 1.34 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { algamish: 'reposo', arkad: 'festejar' },
      expresiones: { algamish: 'enojo', arkad: 'risa' },
      hablan: { algamish: false, arkad: true },
    },
    {
      desde: 0.44,
      poses: { algamish: 'senalar', arkad: 'decepcion' },
      expresiones: { algamish: 'enojo', arkad: 'panico' },
      hablan: { algamish: true, arkad: false },
    },
    {
      desde: 0.74,
      poses: { algamish: 'senalar', arkad: 'encogido' },
      expresiones: { algamish: 'enojo', arkad: 'decepcion' },
      hablan: { algamish: true, arkad: false },
    },
  ],
});
