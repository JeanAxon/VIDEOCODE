// beats/beat_01.js — Gancho: Arkad y la bolsa vacía (Tinta editorial 2D).
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat01 = crearBeatTinta({
  id: 'beat_01',
  duracion: ANCLAS.beat_01?.duracion || 7.5,
  anclas: ANCLAS.beat_01,
  modo: 'dia',
  titulo: [
    { texto: '¿POR QUÉ TU BOLSA', tamano: 40 },
    { texto: 'ESTÁ VACÍA?', tamano: 42, color: '#b4552f' },
  ],
  personajes: [
    {
      id: 'arkad',
      x: 368,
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
    { id: 'bolsa', tipo: 'bolsa', x: 204, y: 848, escala: 1.25 },
    { id: 'monedas', tipo: 'monedas', x: 540, y: 848, escala: 1.35 },
  ],
  camara: [
    { t0: 0, t1: 2.5, desde: { x: 360, y: 635, zoom: 1.0 }, hasta: { x: 364, y: 640, zoom: 1.06 } },
    { t0: 2.5, t1: 4.8, transicionSeg: 0.25, desde: { x: 325, y: 690, zoom: 1.2 }, hasta: { x: 332, y: 696, zoom: 1.28 } },
    { t0: 4.8, t1: 99, transicionSeg: 0.25, desde: { x: 368, y: 650, zoom: 1.26 }, hasta: { x: 368, y: 642, zoom: 1.36 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'decepcion' },
      expresiones: { arkad: 'decepcion' },
      miradas: { arkad: { x: -0.55, y: 0.45 } },
      hablan: { arkad: false },
    },
    {
      desde: 0.36,
      poses: { arkad: 'encogido' },
      expresiones: { arkad: 'triste' },
      miradas: { arkad: { x: -0.4, y: 0.3 } },
      hablan: { arkad: false },
    },
    {
      desde: 0.68,
      poses: { arkad: 'erguido' },
      expresiones: { arkad: 'determinado' },
      miradas: { arkad: { x: 0, y: 0 } },
      hablan: { arkad: true },
    },
  ],
});
