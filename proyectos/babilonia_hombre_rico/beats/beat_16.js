// beats/beat_16.js — Interés compuesto en 2D editorial vibrante: reinvierte y florece el árbol de oro.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat16 = crearBeatTinta({
  id: 'beat_16',
  duracion: ANCLAS.beat_16?.duracion || 7.5,
  anclas: ANCLAS.beat_16,
  modo: 'dia',
  escenario: 'palacio',
  titulo: [{ texto: 'INTERÉS COMPUESTO', tamano: 38, color: '#c44524' }],
  personajes: [
    {
      id: 'arkad',
      x: 242,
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
  ],
  props: [
    { id: 'monedas', tipo: 'monedas', x: 386, y: 848, escala: 1.45 },
    { id: 'arbolOro', tipo: 'arbolOro', x: 532, y: 848, escala: 1.45 },
    { id: 'cofre', tipo: 'cofre', x: 615, y: 850, escala: 0.95 },
  ],
  camara: [
    { t0: 0, t1: 2.3, desde: { x: 360, y: 645, zoom: 1.02 }, hasta: { x: 372, y: 650, zoom: 1.1 } },
    {
      t0: 2.3,
      t1: 4.8,
      transicionSeg: 0.25,
      desde: { x: 386, y: 652, zoom: 1.18 },
      hasta: { x: 398, y: 644, zoom: 1.28 },
      sacudida: { tImpacto: 2.4, intensidad: 0.14, duracion: 0.22 },
    },
    { t0: 4.8, t1: 99, transicionSeg: 0.25, desde: { x: 396, y: 636, zoom: 1.14 }, hasta: { x: 390, y: 628, zoom: 1.24 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { arkad: 'escribir' },
      expresiones: { arkad: 'esfuerzo' },
      miradas: { arkad: { x: 0.65, y: 0.35 } },
      hablan: { arkad: false },
    },
    {
      desde: 0.34,
      poses: { arkad: 'recibir' },
      expresiones: { arkad: 'sorpresa' },
      miradas: { arkad: { x: 0.8, y: -0.15 } },
      hablan: { arkad: false },
    },
    {
      desde: 0.68,
      poses: { arkad: 'festejar' },
      expresiones: { arkad: 'orgulloso' },
      miradas: { arkad: { x: 0.65, y: -0.2 } },
      hablan: { arkad: false },
    },
  ],
  actualizarExtra(estado, _t, p) {
    const k = Math.min(1, p * 1.15);
    const s = k * k * (3 - 2 * k);
    const arbol = estado.props.arbolOro;
    if (arbol) {
      arbol.posicionar(arbol.xBase, arbol.yBase, 1.15 + s * 0.82);
    }
    const mon = estado.props.monedas;
    if (mon) {
      mon.posicionar(mon.xBase, mon.yBase, 1.25 + s * 0.55);
    }
  },
});
