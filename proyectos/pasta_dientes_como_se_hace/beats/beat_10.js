// Beat 10 · Nace la pasta: hilo de jarabe sobre el polvo → la botella enseña «GLICERINA» → la cuchara bate hasta el pico → frasco en el lavabo.
import { V3, mez, lim } from '@libreria/piezas3d/index.js';
import { palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { empuñar, CAIDA, DE_PIE } from '../utileria/epocas.js';
import { aseo, MESA } from '../utileria/cuarto_aseo.js';
import { crearCuenco, crearBotella, crearJarabe, crearCuchara, crearFrasco, crearCrema, orientar } from '../utileria/aseo_objetos.js';

const ID = 'beat_10'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID);
const T = { por: P('Por'), eso: P('eso'), echas: P('echas'), jarabe: P('jarabe'), espeso: P('espeso'), llamado: P('llamado'), glice: P('glicerina'), el: P('El'), vuelve: P('vuelve'), pasta: P('pasta'), guardas: P('guardas'), frasco: P('frasco'), sobre: P('sobre'), lavabo: P('lavabo') };
export const EN = [0.50, 0, 0]; export const SITIO = [0.74, MESA, 0.53]; /* dónde queda el frasco en los beats 10 a 12 */
const C = [0.50, MESA, 0.50];
export const planos = [
  { t: 0, tipo: 'PP_DETALLE', de: [[0.56, 1.42, 1.55], [0.50, 1.055, 0.50]], a: [[0.52, 1.36, 1.36], [0.50, 1.060, 0.50]], fov: 33 },
  { t: T.llamado, tipo: 'PP_ETIQUETA', de: [[0.56, 1.24, 1.50], [0.50, 1.055, 0.50]], a: [[0.50, 1.18, 1.32], [0.50, 1.050, 0.50]], fov: 33 },
  { t: T.el, tipo: 'CENITAL', de: [[0.50, 1.92, 0.86], [0.50, 0.985, 0.52]], a: [[0.52, 1.52, 1.42], [0.50, 1.075, 0.50]], fov: 33 },
  { t: T.guardas, tipo: 'PM_REMATE', de: [[0.66, 1.66, 2.35], [0.56, 1.42, 0.20]], a: [[0.60, 1.68, 2.58], [0.55, 1.44, 0.20]], fov: 33 },
];
const ORGULLO = { ...GESTOS.sonrisa, boca: 1.0, abreBoca: 0.070, ceja: 1.0, abre: 1.05, mira: [0, 0.05] };
let cuenco; let bot; let jar; let cuch; let fras; let trozo;
export default { id: ID, duracion: FIN, perezoso: true, preparar() { const { c } = aseo(); if (cuenco) return; cuenco = c.poner(crearCuenco()); bot = c.poner(crearBotella()); jar = c.poner(crearJarabe()); cuch = c.poner(crearCuchara()); fras = c.poner(crearFrasco()); trozo = c.poner(crearCrema(0.036, 0.95)); },
actualizar(ctx, t) {
  const a = aseo(); const { m, p } = a; const cam = m.base.camara; let k = 0; while (k < 3 && t >= planos[k + 1].t) k += 1; a.entrar({ en: EN }); m.camara(t, planos, FIN); a.c.acomodar(cam); cuenco.position.set(...C); const codoD = [-0.9, -0.3, 0]; const sostiene = { en: [0.172, 0.622, 0.375], dedos: [-0.12, 0.02, 1], palma: [-1, -0.22, -0.05], codo: [0.95, -0.2, -0.3], pose: 'copa' }; /* por fuera del cuenco */
  if (k === 0) {
    /* la botella se inclina arriba; el hilo cae, toca el polvo y se enrosca */
    cuenco.visible = true; cuenco.mezcla(0.0); const inc = S(t, -0.25, T.eso); const cae = lim((t - T.eso + 0.02) / 0.55); const jun = S(t, T.eso + 0.50, T.llamado); const boca = V3(0.475 + 0.006 * Math.sin(t * 3), 1.335, 0.50); const A = V3(mez(-0.2, 0.62, inc), mez(0.98, -0.74, inc), 0.04).normalize(); const base = boca.clone().addScaledVector(A, -0.285); orientar(bot, base, A, [0, 0, 1]); bot.corcho.visible = false; jar.visible = cae > 0.02; if (jar.visible) jar.poner(t, cae, jun, boca.toArray(), [0.500, C[1] + 0.086, 0.505]);
    const ag = base.clone().addScaledVector(A, 0.06); a.actuar({ patas: DE_PIE, inclina: [0.10, 0], gira: [0.25, 0, 0], gesto: GESTOS.concentrado, der: { ...empuñar(0, a.L(ag), A.toArray(), [0.05, -0.55, -0.80], codoD), pose: 'vaso' }, izq: sostiene }); m.marcarBoca(false);
  } else if (k === 1) {
    /* los dedos giran el corcho y la etiqueta acaba de cara */
    const g = S(t, T.llamado + 0.02, T.glice + 0.16); bot.visible = true; bot.corcho.visible = true; bot.position.set(0.50, MESA, 0.50); bot.quaternion.identity(); bot.rotation.y = mez(-2.7, 0.02, g) + 0.03 * Math.sin((t - T.glice) * 9) * Math.exp(-Math.max(0, t - T.glice) * 4); const q = a.L([0.50, MESA + 0.322, 0.505]); const w = mez(-0.5, 0.35, g); cuenco.visible = true; cuenco.position.set(0.79, MESA, 0.36); cuenco.mezcla(0.30);
    a.actuar({ patas: DE_PIE, inclina: [0.08, 0], gira: [0.25, 0, 0], gesto: GESTOS.concentrado, der: { tipo: 'yemas', punta: q, dedos: [0.40 + 0.25 * w, -0.62, 0.45 - 0.3 * w], palma: [0.45, 0.10, -0.80], codo: [-0.9, 0.0, 0.1] }, izq: CAIDA[1] }); m.marcarBoca(false);
  } else if (k === 2) {
    /* polvo → grumos → crema; en «pasta» voltea la cuchara y no se cae */
    const mz = mez(0.30, 1, S(t, T.el + 0.05, T.pasta + 0.06)); const f = -(t - T.el) * 11; const alza = S(t, T.pasta - 0.14, T.pasta + 0.16); const vol = S(t, T.pasta + 0.02, T.pasta + 0.30); cuenco.visible = true; cuenco.mezcla(mz, (t - T.el) * 5 * (1 - alza) + alza * 7); const r = 0.050; const punta = V3(C[0] + r * Math.cos(f), MESA + 0.076, C[2] + 0.01 + r * 0.8 * Math.sin(f)).lerp(V3(0.525, 1.205, 0.53), alza); const Y = V3(0.24, -0.84, 0.34).lerp(V3(0.96, 0.02, 0.22), alza).normalize(); const Z = V3(0.7, 0.30, 0.5).lerp(V3(0, 0.95, 0.35), alza).lerp(V3(0, -1, 0.10), vol); const q = punta.clone().addScaledVector(Y, -0.175); orientar(cuch, q, Y, Z); cuch.pega.visible = true; const tie = 1 + 0.10 * Math.sin((t - T.pasta) * 16) * Math.exp(-Math.max(0, t - T.pasta - 0.2) * 5) * vol; { const g = mez(0.62, 1, alza); cuch.pega.scale.set(g, tie * g, 1.22 * g); }
    a.actuar({ patas: DE_PIE, inclina: [0.12, 0], gira: [0.28, 0, 0], gesto: mezclar(GESTOS.concentrado, GESTOS.feliz, vol), der: { a: { tipo: 'yemas', punta: a.L(q), dedos: [0.40, -0.72, 0.50], palma: [0.40, -0.10, -0.85], codo: [-0.9, 0, 0.1] }, b: { tipo: 'yemas', punta: a.L(q), dedos: [0.86, 0.02, 0.45], palma: [0.25, -0.75, -0.55], codo: [-0.9, -0.3, 0.1] }, k: alza, arco: 0 }, izq: sostiene }); m.marcarBoca(false);
  } else {
    /* echa la última cucharada, planta el frasco y se pone en jarras */
    const echa = S(t, T.guardas, T.guardas + 0.24); const cae = lim((t - T.guardas - 0.14) / 0.16); const fuera = S(t, T.guardas + 0.34, T.guardas + 0.60); const pon = S(t, T.frasco - 0.30, T.frasco + 0.02) ** 1.4; const jarras = S(t, T.sobre, T.lavabo + 0.05); const golpe = Math.max(0, t - T.frasco - 0.02); const F = V3(0.70, 1.215, 0.42).lerp(V3(...SITIO), pon); if (golpe > 0) F.y += 0.010 * Math.abs(Math.sin(golpe * 26)) * Math.exp(-golpe * 12); fras.visible = true; fras.position.copy(F); fras.nivel(mez(0.80, 1, lim(cae * 1.2)));
    const punta = V3(0.680, 1.430, 0.43); const Y = V3(0.88, -0.12, 0.10).normalize(); const Z = V3(0, 1, 0.12).lerp(V3(0, -1, 0.10), echa); const q = punta.clone().addScaledVector(Y, -0.175); if (fuera < 0.98) { q.x -= 0.10 * fuera; q.y -= 0.42 * fuera; orientar(cuch, q, Y, Z); cuch.visible = fuera < 0.7; cuch.pega.visible = cae <= 0; cuch.pega.scale.set(1, 1, 1.22); } if (cae > 0 && cae < 1) { trozo.visible = true; trozo.position.set(mez(punta.x, F.x, cae), mez(punta.y - 0.03, F.y + 0.11, cae * cae), 0.43); trozo.rotation.x = Math.PI; }
    const gesto = mezclar({ ...GESTOS.concentrado, mira: [0.45, -0.26], abre: 0.95 }, ORGULLO, S(t, T.frasco, T.frasco + 0.25)); const jd = { en: [-0.262, 0.610, 0.075], dedos: [0.50, -0.40, 0.70], palma: [0.75, 0.05, -0.60], codo: [-1, 0.05, -0.25], pose: 'apoyada' }; const ji = { en: [0.262, 0.610, 0.075], dedos: [-0.50, -0.40, 0.70], palma: [-0.75, 0.05, -0.60], codo: [1, 0.05, -0.25], pose: 'apoyada' };
    a.actuar({ patas: DE_PIE, inclina: [0.03 * (1 - jarras) - 0.03 * jarras, 0], gira: [0.06 - 0.10 * jarras, 0.18 * (1 - jarras), -0.05 + 0.05 * jarras], gesto, alza: 0.02 * jarras, der: { a: { tipo: 'yemas', punta: a.L(q), dedos: [0.84, 0.10, 0.45], palma: [0.25, -0.75, -0.55], codo: [-0.9, -0.3, 0.1] }, b: jd, k: fuera, arco: 0.06 }, izq: { a: { ...empuñar(1, a.L([F.x + 0.012, F.y + 0.070, F.z]), [0, 1, 0], [-0.95, 0, -0.25], [0.9, -0.6, 0]), pose: 'vaso' }, b: ji, k: jarras, arco: 0.10 } }); a.e.dientes('blanco', 0.5); a.e.hilera(gesto, false);
    a.e.soplo.poner(lim(golpe / 0.45), cam, { en: [SITIO[0], MESA + 0.02, SITIO[2] + 0.02], dir: [0, 0.01, 0.02], abre: 0.15, tam: 0.020, tonos: ['#ffffff', '#d5dfe6'], sem: 7, escalona: 0.2 }); m.marcarBoca(true);
  }
  m.subtitulo(ID, t);
} };
