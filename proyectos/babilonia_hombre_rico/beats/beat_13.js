// beats/beat_13.js — Lo perdió todo, pero se levanta y vuelve a ahorrar.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat13 = crearBeatTinta({
  id: 'beat_13',
  duracion: ANCLAS.beat_13?.duracion || 7.5,
  anclas: ANCLAS.beat_13,
  modo: 'atardecer',
  escenario: 'mercado',
  personajes: [
    {
      id: 'arkad',
      x: 360,
      yPies: 845,
      escala: 1.48,
      orientacion: 'frente',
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
    { id: 'bolsa', tipo: 'bolsa', x: 224, y: 848, escala: 1.15 },
    { id: 'monedas', tipo: 'monedas', x: 500, y: 848, escala: 1.35 },
  ],
  camara: [
    { t0: 0, t1: 2.3, desde: { x: 360, y: 695, zoom: 1.18 }, hasta: { x: 360, y: 702, zoom: 1.26 } },
    { t0: 2.3, t1: 4.8, transicionSeg: 0.25, desde: { x: 360, y: 650, zoom: 1.16 }, hasta: { x: 364, y: 644, zoom: 1.26 } },
    { t0: 4.8, t1: 99, transicionSeg: 0.25, desde: { x: 378, y: 672, zoom: 1.24 }, hasta: { x: 386, y: 668, zoom: 1.34 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'arrodillado' },
      expresiones: { arkad: 'triste' },
      miradas: { arkad: { x: 0, y: 0.5 } },
      hablan: { arkad: false },
    },
    {
      desde: 0.34,
      poses: { arkad: 'erguido' },
      expresiones: { arkad: 'determinado' },
      miradas: { arkad: { x: 0, y: 0 } },
      hablan: { arkad: false },
    },
    {
      desde: 0.68,
      poses: { arkad: 'recibir' },
      expresiones: { arkad: 'alivio' },
      miradas: { arkad: { x: 0.45, y: 0.35 } },
      hablan: { arkad: false },
    },
  ],
});
