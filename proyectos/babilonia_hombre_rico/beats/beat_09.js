// beats/beat_09.js — Arkad empieza a ahorrar el 10 % y junta su primer ahorro real.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat09 = crearBeatTinta({
  id: 'beat_09',
  duracion: ANCLAS.beat_09?.duracion || 7.5,
  anclas: ANCLAS.beat_09,
  modo: 'dia',
  escenario: 'taller',
  personajes: [
    {
      id: 'arkad',
      x: 348,
      yPies: 845,
      escala: 1.48,
      orientacion: 'der',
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
    { id: 'bolsa', tipo: 'bolsa', x: 224, y: 848, escala: 1.25 },
    { id: 'monedas', tipo: 'monedas', x: 486, y: 848, escala: 1.45 },
  ],
  camara: [
    { t0: 0, t1: 2.4, desde: { x: 356, y: 690, zoom: 1.18 }, hasta: { x: 346, y: 696, zoom: 1.26 } },
    { t0: 2.4, t1: 5.0, transicionSeg: 0.25, desde: { x: 356, y: 654, zoom: 1.14 }, hasta: { x: 364, y: 660, zoom: 1.24 } },
    { t0: 5.0, t1: 99, transicionSeg: 0.25, desde: { x: 396, y: 676, zoom: 1.26 }, hasta: { x: 406, y: 672, zoom: 1.35 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'arrodillado' },
      expresiones: { arkad: 'esfuerzo' },
      miradas: { arkad: { x: -0.5, y: 0.5 } },
      hablan: { arkad: false },
    },
    {
      desde: 0.36,
      poses: { arkad: 'recibir' },
      expresiones: { arkad: 'feliz' },
      miradas: { arkad: { x: 0.55, y: 0.35 } },
      hablan: { arkad: false },
    },
    {
      desde: 0.7,
      poses: { arkad: 'erguido' },
      expresiones: { arkad: 'orgulloso' },
      miradas: { arkad: { x: 0.35, y: 0 } },
      hablan: { arkad: false },
    },
  ],
  actualizarExtra(estado, _t, p) {
    const mon = estado.props.monedas;
    if (mon) {
      const esc = 1.25 + Math.min(1, p * 1.15) * 0.45;
      mon.posicionar(mon.xBase, mon.yBase, esc);
    }
  },
});
