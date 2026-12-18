// beats/beat_11.js — Arkad le confía sus ahorros a Azmur el ladrillero para comprar joyas.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat11 = crearBeatTinta({
  id: 'beat_11',
  duracion: ANCLAS.beat_11?.duracion || 7.5,
  anclas: ANCLAS.beat_11,
  modo: 'dia',
  escenario: 'mercado',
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
      id: 'azmur',
      x: 492,
      yPies: 845,
      escala: 1.52,
      orientacion: 'izq',
      pelo: 'rizado',
      barba: 'corta',
      vestuario: 'traje',
      accesorios: ['bolso'],
      complexion: 'media',
      hombros: 'medios',
      tono: '#f2ddd0',
    },
  ],
  props: [
    { id: 'bolsa', tipo: 'bolsa', x: 356, y: 848, escala: 1.15 },
    { id: 'joyas', tipo: 'joyas', x: 564, y: 850, escala: 1.3 },
  ],
  camara: [
    { t0: 0, t1: 2.4, desde: { x: 360, y: 635, zoom: 1.0 }, hasta: { x: 366, y: 642, zoom: 1.06 } },
    { t0: 2.4, t1: 4.8, transicionSeg: 0.25, desde: { x: 374, y: 662, zoom: 1.2 }, hasta: { x: 382, y: 668, zoom: 1.28 } },
    { t0: 4.8, t1: 99, transicionSeg: 0.25, desde: { x: 416, y: 672, zoom: 1.26 }, hasta: { x: 424, y: 678, zoom: 1.34 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'hablar', azmur: 'hablar' },
      expresiones: { arkad: 'feliz', azmur: 'smug' },
      hablan: { arkad: true, azmur: true },
    },
    {
      desde: 0.42,
      poses: { arkad: 'entregar', azmur: 'recibir' },
      expresiones: { arkad: 'feliz', azmur: 'malvado' },
      hablan: { arkad: false, azmur: false },
    },
    {
      desde: 0.72,
      poses: { arkad: 'erguido', azmur: 'hablar' },
      expresiones: { arkad: 'orgulloso', azmur: 'smug' },
      hablan: { arkad: false, azmur: true },
    },
  ],
});
