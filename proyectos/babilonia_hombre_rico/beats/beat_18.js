// beats/beat_18.js — Cierre y llamado a comentarios: "¿Cuánto te pagaste este mes?"
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat18 = crearBeatTinta({
  id: 'beat_18',
  duracion: ANCLAS.beat_18?.duracion || 7.5,
  anclas: ANCLAS.beat_18,
  modo: 'dia',
  escenario: 'palacio',
  titulo: [
    { texto: '¿CUÁNTO TE PAGASTE', tamano: 38 },
    { texto: 'ESTE MES?', tamano: 40, color: '#b4552f' },
    { texto: 'CUÉNTALO ABAJO', tamano: 28, color: '#6b5a44' },
  ],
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
    { id: 'monedas', tipo: 'monedas', x: 204, y: 848, escala: 1.4 },
    { id: 'cofre', tipo: 'cofre', x: 526, y: 848, escala: 1.38 },
  ],
  camara: [
    { t0: 0, t1: 2.3, desde: { x: 360, y: 635, zoom: 1.0 }, hasta: { x: 360, y: 642, zoom: 1.06 } },
    { t0: 2.3, t1: 4.8, transicionSeg: 0.25, desde: { x: 360, y: 656, zoom: 1.2 }, hasta: { x: 360, y: 650, zoom: 1.28 } },
    { t0: 4.8, t1: 99, transicionSeg: 0.25, desde: { x: 364, y: 644, zoom: 1.16 }, hasta: { x: 360, y: 638, zoom: 1.22 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'hablar' },
      expresiones: { arkad: 'feliz' },
      miradas: { arkad: { x: 0, y: 0 } },
      hablan: { arkad: true },
    },
    {
      desde: 0.48,
      poses: { arkad: 'erguido' },
      expresiones: { arkad: 'determinado' },
      miradas: { arkad: { x: 0, y: 0 } },
      hablan: { arkad: true },
    },
    {
      desde: 0.74,
      poses: { arkad: 'festejar' },
      expresiones: { arkad: 'orgulloso' },
      miradas: { arkad: { x: 0, y: 0 } },
      hablan: { arkad: true },
    },
  ],
});
