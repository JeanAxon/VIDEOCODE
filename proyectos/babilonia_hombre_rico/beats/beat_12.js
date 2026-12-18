// beats/beat_12.js — Algamish estalla en carcajadas: lo estafaron con vidrio pintado.
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat12 = crearBeatTinta({
  id: 'beat_12',
  duracion: ANCLAS.beat_12?.duracion || 7.5,
  anclas: ANCLAS.beat_12,
  modo: 'atardecer',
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
    { id: 'joyas', tipo: 'joyas', x: 364, y: 850, escala: 1.28 },
    { id: 'bolsa', tipo: 'bolsa', x: 584, y: 848, escala: 1.05 },
  ],
  camara: [
    { t0: 0, t1: 2.2, desde: { x: 344, y: 646, zoom: 1.12 }, hasta: { x: 332, y: 652, zoom: 1.2 } },
    {
      t0: 2.2,
      t1: 4.5,
      transicionSeg: 0.22,
      desde: { x: 364, y: 668, zoom: 1.24 },
      hasta: { x: 374, y: 676, zoom: 1.32 },
      sacudida: { tImpacto: 2.6, intensidad: 0.22, duracion: 0.26 },
    },
    { t0: 4.5, t1: 99, transicionSeg: 0.25, desde: { x: 408, y: 660, zoom: 1.26 }, hasta: { x: 416, y: 666, zoom: 1.35 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { algamish: 'risa', arkad: 'reposo' },
      expresiones: { algamish: 'risa', arkad: 'confundido' },
      hablan: { algamish: true, arkad: false },
    },
    {
      desde: 0.4,
      poses: { algamish: 'festejar', arkad: 'encogido' },
      expresiones: { algamish: 'risa', arkad: 'panico' },
      hablan: { algamish: true, arkad: false },
    },
    {
      desde: 0.72,
      poses: { algamish: 'risa', arkad: 'decepcion' },
      expresiones: { algamish: 'risa', arkad: 'triste' },
      hablan: { algamish: false, arkad: false },
    },
  ],
  actualizarExtra(estado, _t, p) {
    // Las joyas falsas caen con gravedad determinista al momento de revelar la estafa
    const joyas = estado.props.joyas;
    if (joyas && Array.isArray(joyas.extrasAnim?.piezas)) {
      const caida = Math.max(0, Math.min(1, (p - 0.44) / 0.2));
      const despl = caida * caida;
      joyas.extrasAnim.piezas.forEach((pieza, i) => {
        const dx = (i - 1.5) * 10 * despl;
        const dy = Math.sin(caida * Math.PI) * -14 + despl * 6;
        const rot = (i % 2 === 0 ? 1 : -1) * 28 * despl;
        pieza.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${rot.toFixed(1)})`);
      });
    }
  },
});
