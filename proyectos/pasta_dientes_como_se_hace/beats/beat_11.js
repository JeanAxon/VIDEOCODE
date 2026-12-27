// Beat 11 · El frasco de todos: desde dentro entran los cepillos → la suegra remueve el suyo → él mira el hilo de baba.
import { V3, mez, lim, bola, crearTubo } from '@libreria/piezas3d/index.js';
import { crearMaterialToon as toon } from '@motor/materiales.js';
import { palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { empuñar, CAIDA, DE_PIE, ALTO } from '../utileria/epocas.js';
import { aseo, MESA } from '../utileria/cuarto_aseo.js';
import { crearFrasco, crearCepillo, crearCrema, orientar, SUEGRA, PASTA } from '../utileria/aseo_objetos.js';
import { crearFrascoPorDentro, LEJOS } from '../utileria/frasco_por_dentro.js';
import { SITIO } from './beat_10.js';

const ID = 'beat_11'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID);
const T = { pero: P('Pero'), ese: P('ese'), frasco: P('frasco'), mete: P('mete'), cepillo: P('cepillo'), toda: P('toda'), familia: P('familia'), tu: P('Tu', 1), suegra: P('suegra'), remojar: P('remojar'), suyo: P('suyo'), justo: P('justo'), antes: P('antes'), que: P('que'), final: P('tú', 2) };
export const planos = [
  { t: 0, tipo: 'POV_DESDE_DENTRO', de: [[LEJOS, 0.66, 0.92], [LEJOS, 0.84, -0.42]], a: [[LEJOS, 0.62, 0.84], [LEJOS, 0.70, -0.42]], fov: 88 },
  { t: T.tu, tipo: 'PM_SUEGRA', de: [[0.62, 1.66, 2.62], [0.70, 1.40, 0.20]], a: [[0.66, 1.64, 2.30], [0.70, 1.43, 0.20]], fov: 33 },
  { t: T.justo, tipo: 'PP_REACCION', de: [[0.60, 1.60, 2.42], [0.58, 1.44, 0.24]], a: [[0.60, 1.58, 2.24], [0.585, 1.46, 0.24]], fov: 33 },
];
const ASCO = { ...GESTOS.dolor, boca: -0.8, abreBoca: 0.055, ladeo: 0.3, ancho: 0.125, abre: 1.0, abreI: 0.85, abreD: 1.10, ceja: 0.55, enojo: 0.25, pena: 0.9, mira: [0.50, -0.24] };
let fras; let suyo; let mio; let baba; let gotas; let pegado;
export default { id: ID, duracion: FIN, perezoso: true, preparar() { const a = aseo(); a.e.lugar('dentro', crearFrascoPorDentro); const { c } = a; if (fras) return; fras = c.poner(crearFrasco()); suyo = c.poner(crearCepillo(SUEGRA, '#f6ecd0', 0.8)); mio = c.poner(crearCepillo()); baba = c.poner(crearTubo(toon('#d4f0dc'), { seg: 40, lados: 14 })); gotas = [0, 1, 2].map(() => c.poner(bola(0.0095, toon(PASTA)))); pegado = crearCrema(0.024, 0.9); pegado.rotation.x = Math.PI / 2; pegado.position.set(0, 0.162, 0.034); suyo.add(pegado); c.traerSuegra(); },
actualizar(ctx, t) {
  const a = aseo(); const { m, p, e, c } = a; const cam = m.base.camara; let k = 0; while (k < 2 && t >= planos[k + 1].t) k += 1;
  if (k === 0) {
    a.entrar(); c.g.visible = false; e.lugares.dentro.g.visible = true; m.camara(t, planos, FIN); e.lugares.dentro.poner(t, { asoma: [T.pero, T.cepillo - 0.05, T.toda + 0.05], entra: [T.mete, T.toda - 0.02, T.familia - 0.02], migas: T.familia - 0.35 }); m.marcarBoca(false); m.subtitulo(ID, t); return;
  }
  const s = c.traerSuegra;
  if (k === 1) {
    /* remueve como si fuera sopa, lo levanta goteando y le sonríe */
    a.entrar({ en: [-3, 0, 0], luz: 0.62 }); const v = s(); m.camara(t, planos, FIN); c.acomodar(cam); a.actuar({ patas: DE_PIE, gesto: GESTOS.feliz, der: CAIDA[0], izq: CAIDA[1] }); const ex = 0.66; v.raiz.position.set(ex, ALTO, 0); v.raiz.rotation.y = 0; const alza = S(t, T.remojar + 0.22, T.remojar + 0.52); const f = (t - T.tu) * 10; const w = 1 - alza; const boca = V3(SITIO[0] + 0.022 * Math.cos(f) * w, MESA + 0.122 + 0.012 * Math.sin(f * 0.5) * w, SITIO[2] + 0.018 * Math.sin(f) * w).lerp(V3(0.735, 1.335, 0.50), alza); const Y = V3(0.10 + 0.05 * Math.cos(f) * w, -0.97, 0.16 + 0.04 * Math.sin(f) * w).lerp(V3(0.72, 0.50, 0.12), alza).normalize(); const q = boca.clone().addScaledVector(Y, -0.185); orientar(suyo, q, Y, V3(0.1, 0, 1).lerp(V3(-0.35, 0.5, 0.8), alza)); pegado.visible = alza > 0.05; const L = (r) => [r.x - ex, r.y - ALTO, r.z];
    const gesto = mezclar({ ...GESTOS.feliz, mira: [0.05, -0.22], abre: 0.95, boca: 0.7 }, { ...GESTOS.sonrisa, ceja: 0.7, abre: 0.95, abajo: 0.6, mira: [-0.06, 0.02] }, S(t, T.suegra + 0.10, T.suegra + 0.40)); v.actuar({ patas: DE_PIE, inclina: [0.04, 0], gira: [0.10 * w, 0.02, 0.05 * Math.sin(t * 5)], gesto, der: { a: { tipo: 'yemas', punta: L(q), dedos: [0.42, -0.62, 0.62], palma: [0.45, -0.15, -0.80], codo: [-0.9, -0.2, 0.1] }, b: { tipo: 'yemas', punta: L(q), dedos: [0.72, 0.50, 0.40], palma: [0.40, -0.60, -0.55], codo: [-0.9, -0.5, 0.1] }, k: alza, arco: 0 }, izq: { ...empuñar(1, [SITIO[0] - ex + 0.012, MESA - ALTO + 0.065, SITIO[2]], [0, 1, 0], [-0.95, 0, -0.25], [0.9, -0.5, 0]), pose: 'vaso' } });
    fras.visible = true; fras.position.set(...SITIO); const cab = suyo.localToWorld(V3(0, 0.150, 0.03)); if (alza > 0.5) gotas.forEach((g, i) => { const u = ((t - T.remojar) * 1.7 + i * 0.37) % 1; g.visible = true; g.position.set(cab.x + 0.012 * (i - 1), mez(cab.y - 0.02, MESA + 0.15, u * u), cab.z); g.rotation.x = 0; g.scale.set(1, 1.5, 1); }); m.marcarBoca(false);
  } else {
    /* el hilo une el frasco con el cepillo de ella; él baja el suyo */
    const EN = [0.50, 0, 0]; a.entrar({ en: EN, luz: 0.62 }); m.camara(t, planos, FIN); c.acomodar(cam); const v = s(); const mira = S(t, T.antes - 0.05, T.antes + 0.20); const baja = S(t, T.que + 0.05, T.final + 0.22); const gesto = mezclar({ ...GESTOS.susto, abreBoca: 0.02, boca: 0, ancho: 0.09, mira: [0.5, -0.1], pena: 0.2 }, ASCO, mira); const q = V3(mez(0.335, 0.350, baja), mez(1.315, 1.02, baja), 0.42); const Y = V3(-0.10, 0.98, 0.12); orientar(mio, q, Y, [0.5, 0, 0.85]);
    a.actuar({ patas: DE_PIE, inclina: [-0.04 * mira, 0.05 * mira], gira: [0.02 + 0.06 * mira, 0.24, 0.10 * mira], gesto, alza: 0.03 * mira, der: empuñar(0, a.L(q), Y.toArray(), [0.70, 0, -0.60], [-0.9, -0.7, 0.1]), izq: CAIDA[1] }); e.dientes('blanco', 0.5); e.hilera(gesto, false);
    const ex = 1.20; v.raiz.position.set(ex, ALTO, -0.02); v.raiz.rotation.y = -0.25; const sube = 0.03 * Math.sin((t - T.justo) * 5); const cb = V3(0.800, 1.365 + sube, 0.50); const yb = V3(-0.80, 0.42, 0.10).normalize(); const qb = cb.clone().addScaledVector(yb, -CAB); orientar(suyo, qb, yb, [0, -0.55, 0.8]); pegado.visible = true; v.raiz.updateMatrixWorld(true); const l = v.g.worldToLocal(qb.clone()); v.actuar({ patas: DE_PIE, gira: [0.05, -0.25, 0.05], gesto: GESTOS.feliz, der: { tipo: 'yemas', punta: l.toArray(), dedos: [-0.75, 0.48, 0.45], palma: [0.35, -0.60, -0.60], codo: [-0.6, -0.8, 0.1] }, izq: CAIDA[1] });
    fras.visible = true; fras.position.set(...SITIO); const de = suyo.localToWorld(V3(0, 0.162, 0.046)); const a1 = V3(SITIO[0], MESA + 0.150, SITIO[2]); const med = de.clone().lerp(a1, 0.5); med.x -= 0.020 + 0.012 * Math.sin(t * 6); med.y -= 0.03; baba.visible = true; baba.poner([de, de.clone().lerp(med, 0.5).add(V3(-0.006, 0, 0)), med, med.clone().lerp(a1, 0.6), a1], [0.0150, 0.0060, 0.0042, 0.0060, 0.0190], (u) => 0.0055 * Math.exp(-(((u - lim(((t - T.justo) * 0.9) % 1.1)) / 0.05) ** 2))); m.marcarBoca(true);
  }
  m.subtitulo(ID, t);
} };
const CAB = 0.156;
