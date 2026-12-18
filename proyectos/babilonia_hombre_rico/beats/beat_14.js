// beats/beat_14.js — Arkad presta su plata a Agger, fabricante de escudos, y cobra intereses.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat14 = crearBeatTinta({
  id: 'beat_14',
  duracion: ANCLAS.beat_14?.duracion || 7.5,
  anclas: ANCLAS.beat_14,
  modo: 'dia',
  escenario: 'taller',
  personajes: [
    {
      id: 'arkad',
      x: 222,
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
      id: 'agger',
      x: 486,
      yPies: 845,
      escala: 1.54,
      orientacion: 'izq',
      pelo: 'rapado',
      barba: 'corta',
      vestuario: 'delantal',
      accesorios: ['martillo'],
      complexion: 'fornida',
      hombros: 'anchos',
      tono: '#efe3d0',
    },
  ],
  props: [
    { id: 'escudo', tipo: 'escudo', x: 586, y: 848, escala: 1.38 },
    { id: 'monedas', tipo: 'monedas', x: 356, y: 848, escala: 1.45 },
  ],
  camara: [
    { t0: 0, t1: 2.3, desde: { x: 360, y: 635, zoom: 1.0 }, hasta: { x: 366, y: 642, zoom: 1.06 } },
    { t0: 2.3, t1: 4.8, transicionSeg: 0.25, desde: { x: 382, y: 662, zoom: 1.2 }, hasta: { x: 392, y: 668, zoom: 1.28 } },
    { t0: 4.8, t1: 99, transicionSeg: 0.25, desde: { x: 360, y: 676, zoom: 1.26 }, hasta: { x: 352, y: 670, zoom: 1.35 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'entregar', agger: 'recibir' },
      expresiones: { arkad: 'determinado', agger: 'determinado' },
      hablan: { arkad: true, agger: false },
    },
    {
      desde: 0.42,
      poses: { arkad: 'reposo', agger: 'hablar' },
      expresiones: { arkad: 'alivio', agger: 'feliz' },
      hablan: { arkad: false, agger: true },
    },
    {
      desde: 0.72,
      poses: { arkad: 'recibir', agger: 'entregar' },
      expresiones: { arkad: 'feliz', agger: 'orgulloso' },
      hablan: { arkad: false, agger: true },
    },
  ],
});
