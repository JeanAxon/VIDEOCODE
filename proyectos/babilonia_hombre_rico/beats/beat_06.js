// beats/beat_06.js — La ley del 10 %: "una parte de lo que gano es mía".
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatTinta } from '../utileria/tinta2d.js';

export const beat06 = crearBeatTinta({
  id: 'beat_06',
  duracion: ANCLAS.beat_06?.duracion || 7.5,
  anclas: ANCLAS.beat_06,
  modo: 'dia',
  titulo: [{ texto: 'REGLA DEL 10 %', tamano: 40, color: '#b4552f' }],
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
    { id: 'monedas', tipo: 'monedas', x: 364, y: 848, escala: 1.45 },
  ],
  camara: [
    { t0: 0, t1: 2.3, desde: { x: 345, y: 645, zoom: 1.06 }, hasta: { x: 335, y: 650, zoom: 1.14 } },
    {
      t0: 2.3,
      t1: 4.8,
      transicionSeg: 0.25,
      desde: { x: 370, y: 660, zoom: 1.2 },
      hasta: { x: 378, y: 666, zoom: 1.28 },
      sacudida: { tImpacto: 2.35, intensidad: 0.14, duracion: 0.22 },
    },
    { t0: 4.8, t1: 99, transicionSeg: 0.25, desde: { x: 386, y: 690, zoom: 1.28 }, hasta: { x: 380, y: 694, zoom: 1.36 } },
  ],
  fases: [
    {
      desde: 0,
      poses: { algamish: 'hablar', arkad: 'reposo' },
      expresiones: { algamish: 'orgulloso', arkad: 'sorpresa' },
      hablan: { algamish: true, arkad: false },
    },
    {
      desde: 0.38,
      poses: { algamish: 'senalar', arkad: 'recibir' },
      expresiones: { algamish: 'determinado', arkad: 'sorpresa' },
      hablan: { algamish: true, arkad: false },
    },
    {
      desde: 0.72,
      poses: { algamish: 'erguido', arkad: 'erguido' },
      expresiones: { algamish: 'orgulloso', arkad: 'feliz' },
      hablan: { algamish: true, arkad: false },
    },
  ],
});
