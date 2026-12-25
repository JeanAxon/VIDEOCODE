// Piezas difíciles, quietas y en el momento del storyboard donde se usan. Sirve a `npm run piezas` y de encuadre de partida
// para las escenas: al construir un beat de verdad, se copia su encuadre y se quita de aquí.
import { ANCLAS } from './utileria/anclasPalabras.js';
import { armarBeat } from './utileria/montaje.js';
import { posarFamilia, dePie, dedoHacia, darLaMano, enLinea, brillo, V3, EMOCION, SITIO, ESTATURA, ESCALA, U, MESA } from './utileria/familia.js';
import { POSES_MANO } from './utileria/mano.js';
import { CM } from './utileria/papel.js';
import { cena, montarEn, TODOS } from './utileria/mundo.js';

const frente = (e, p, d, alto, o = {}) => { const c = p.punto([0, 0, 0]); const g = o.giro ?? 0; return [[c.x + Math.sin(g) * d, c.y + alto, c.z + Math.cos(g) * d], [c.x + (o.dx || 0), c.y + (o.dy || 0), c.z], o.fov || 30]; };

/* Emociones de la suegra: sentada en su sitio, con las manos que pide cada escena. */
const quieta = { en: [-0.92, MESA + 0.05, 0.10], dedos: [0.6, -0.1, -0.7], palma: [0, -1, 0], pose: 'relajada', codo: [-0.3, -0.6, 0.6] };
const MANOS = {
  enojo: {}, triunfo: {}, duda: {}, ternura: {}, culpa: {}, risa: {},
};
function emocion(e, camara, t, q) {
  e.solo(...TODOS.filter((x) => x !== 'novio' && x !== 'hija' && x !== 'hermano')); posarFamilia(e, t, { suegra: { giro: 0.9, inclina: 0.06, manoD: null, manoI: null, ...EMOCION[q], ...MANOS[q] } }); e.reves.visible = true; camara(...frente(e, e.suegra, 2.5, 0.05, { giro: 0.95, dy: -0.10, fov: 28 }));
}

/* Mano con mano: k = 0 la de ella abierta y la de él dudando; k = 1 el apretón. */
function manos(e, camara, t, k) {
  e.solo(...TODOS); e.vasos.visible = e.servilletas.visible = e.fuente.visible = e.tenedor.visible = false; e.platos.children[0].visible = false; /* estorba bajo las manos */ const m = darLaMano({ k }); window.__ML__ = [m.el.en, m.ella.en]; const paz = { pena: 0.35, boca: 0.35, abre: 0.85, mira: [0, -0.2] };
  posarFamilia(e, t, { hija: { manoI: null, manoD: null }, novio: { inclina: 0.36, giro: -0.35, cara: paz, manoD: { ...m.el, estira: 1.2 } }, suegra: { giro: 2.02, inclina: 0.40, ...EMOCION.ternura, manoI: { ...m.ella, estira: 1.1 }, manoD: { en: [-0.86, MESA + 0.05, 0.42], dedos: [0.8, -0.1, -0.4], palma: [0, -1, 0], pose: 'relajada' } } });
  camara([-0.10, 1.90, 0.62], [-0.47 - 0.05 * k, 1.30, -0.18], 31);
}

const PLANOS = {
  beat_06: [
    ['El', (e, camara, t) => { e.solo(...TODOS, 'papel'); posarFamilia(e, t, {}); e.fuente.visible = e.servilletas.visible = e.cubiertos.visible = false; e.muñecos('papa', 'mama', 'hijo'); e.M.papa.colocar(-0.11, MESA, 0.30, 0.34); e.M.hijo.colocar(0.14, MESA, 0.34, 0.24); e.M.mama.colocar(0.39, MESA, 0.30, 0.10); e.M.hijo.plegar(0); camara([0.14, 1.68, 2.85], [0.14, 1.50, 0.3], 34); }],
    ['hijo', (e, camara, t) => { e.solo('cuarto', 'papel'); e.fuente.visible = e.servilletas.visible = e.cubiertos.visible = false; e.muñecos('hijo', 'hijo2', 'hijo3'); [['hijo', -0.17, 0.70], ['hijo2', 0.06, 0.42], ['hijo3', 0.28, 0]].forEach(([k, x, d]) => { e.M[k].colocar(x + 0.1, MESA, 0.52, -0.45); e.M[k].plegar(d); }); camara([0.13, 1.70, 2.85], [0.13, 1.38, 0.5], 34); }],
  ],
  beat_08: [['lado', (e, camara, t) => emocion(e, camara, t, 'duda')]],
  beat_10: [['mide', (e, camara, t) => {
    e.solo('novio', 'hija', 'hermano', 'suegra', 'cuarto', 'regla'); e.mesa.visible = false;
    for (const [q, x] of [['suegra', -1.65], ['hija', -0.6], ['novio', 0.45], ['hermano', 1.6]]) { e[q].tono(1).posar(dePie(e[q], x, 0.2, { cara: { boca: 0.4 } })); brillo(e[q]); }
    camara([0, 1.75, 11.9], [0, 2.07, 0], 36.8);
  }]],
  beat_13: [['necesita', (e, camara, t) => emocion(e, camara, t, 'ternura')]],
  beat_17: [
    ['La', (e, camara, t) => emocion(e, camara, t, 'enojo')],
    ['niña', (e, camara, t) => { e.solo('nina', 'cuarto', 'sillas', 'tenedorNina'); e.cubiertos.visible = e.fuente.visible = e.servilletas.visible = e.vasos.visible = false; const pl = e.platos.children[1].children; pl.forEach((o, i) => { o.visible = i < 2 || !!o.userData.nina; }); /* casi vacío: una cucharada de arroz y cinco frijoles */ const p = e.extra.nina; p.posar({ pos: [0.02, 0.86, -1.0], cabeza: [-0.04, 0, 0], cara: { pena: 0.9, ceja: 0.2, boca: -0.5, ancho: 0.045, abre: 0.9, mira: [0, 0.05] }, manoI: { en: [0.385, MESA + 0.045, -0.64], dedos: [-0.12, 0.0, 1], palma: [0, -1, 0], pose: 'apoyada', codo: [0.8, -0.5, -0.4] }, manoD: { en: [-0.345, MESA + 0.045, -0.64], dedos: [0.12, 0.0, 1], palma: [0, -1, 0], pose: 'apoyada', codo: [-0.8, -0.5, -0.4] } }); brillo(p); camara([0.1, 1.95, 2.3], [0.02, 1.62, -0.9], 30); }],
  ],
  beat_18: [['es', (e, camara, t) => emocion(e, camara, t, 'culpa')]],
  beat_19: [
    ['y', (e, camara, t) => manos(e, camara, t, 0)],
    ['apode', (e, camara, t) => manos(e, camara, t, 1)],
  ],
  beat_20: [['estatura', (e, camara, t) => emocion(e, camara, t, 'risa')]],
};

/** `reales`: escenas ya construidas, por id. El banco solo rellena las demás. */
export function crearBanco(reales = {}) {
  return Object.keys(ANCLAS).map((id) => reales[id] || armarBeat({
    id, ambiente: 0.34,
    construir(ctx, { grupo }) { return { grupo, ...cena(), suelto: grupo }; },
    planos: (PLANOS[id] || [[ANCLAS[id].palabras[0].txt.replace(/[.,]/g, ''), (e, camara, t) => { e.solo(...TODOS); posarFamilia(e, t); camara([-0.55, 2.9, 7.9], [-0.27, 1.72, -0.4], 34); }]]).map(([en, montar]) => ({ tipo: 'PM', en, montar: montarEn(montar) })),
  }));
}
export { CM, ESCALA, ESTATURA, SITIO };
