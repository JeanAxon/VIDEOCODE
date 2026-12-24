// Beat 01 · «Hasta con dos cervezas manejo mejor que tú.» · él: descaro · ella: hartazgo. Carro apagado.
import { armarBeat } from '../utileria/montaje.js';
import { llaves, botella } from '../utileria/objetos.js';
import { decorado, persona, entrar, posarEl, posarElla, gesto, NARANJA, AZUL, XEL, XELLA } from '../utileria/escena.js';
import { palabras, onda, sube, curva } from '../utileria/animar.js';
import { poses, viva, abrir, mecerLlaves, mecerPelo, golpe, camina } from '../utileria/accion.js';

const w = palabras('beat_01'); const ALTO = 1.33; // cadera de él de pie
/* 1 · balancea las llaves, presume la botella y coge impulso */
const EL1 = [
  { punto: [-0.03, 2.03, 0.76], cara: gesto('descaro'), bot: { en: [-0.50, 1.93, 0.52] }, giro: 0.55, inclina: 0.02, pos: [XEL, ALTO, 0] },
  { t: w('dos') - 0.10, d: 0.30, q: 0.8, bot: { en: [-0.52, 1.985, 0.64] }, cara: gesto('descaro', { cejaI: 1.2, cejaD: 0.45, cabeza: [-0.13, 0.05, 0.15] }) },
  { t: w('cervezas') + 0.14, d: 0.30, punto: [-0.08, 2.09, 0.64], bot: { en: [-0.52, 1.93, 0.50] }, inclina: -0.06, cara: gesto('descaro', { cabeza: [-0.16, 0.04, 0.08] }) },
];
const punto1 = (s) => { const p = poses(s, EL1).punto; const k = 1 - 0.6 * sube(s, w('cervezas') + 0.1, 0.3); return [p[0] + 0.020 * k * onda(s, 0.66), p[1] + 0.006 * onda(s, 0.33), p[2] + 0.030 * k * onda(s, 0.66, 0.1)]; };
/* 2 · se le echa encima; en «tú» planta las llaves ante el lente */
const EL2 = [
  { pos: [XEL - 0.03, ALTO, -0.12], giro: 0.62, inclina: 0.0, punto: [0.09, 2.36, 0.36], cara: gesto('descaro', { cabeza: [-0.10, 0.02, 0.06], mira: [0.24, -0.03], abreBoca: 0.030 }), bot: { en: [-0.52, 1.92, 0.42] } },
  { t: w('manejo') - 0.02, d: 0.40, q: 0.5, pos: [XEL, ALTO, 0], giro: 0.72, inclina: 0.22, punto: [0.21, 2.42, 0.54], cara: gesto('descaro', { cabeza: [-0.20, 0.02, 0.12], mira: [0.24, -0.03], abreBoca: 0.030 }), bot: { en: [-0.50, 1.92, 0.58] } },
  { t: w('que') - 0.06, d: 0.16, punto: [0.18, 2.44, 0.47], inclina: 0.19 },
  { t: w('tú') - 0.02, d: 0.17, q: 0.35, pos: [XEL + 0.07, ALTO, 0.10], inclina: 0.27, punto: [0.33, 2.39, 0.76], cara: gesto('descaro', { cabeza: [-0.22, 0.03, 0.17], mira: [0.24, -0.03], cejaI: 1.25, cejaD: 0.35, abreBoca: 0.010, boca: 1.1 }) },
];
const punto2 = (s) => poses(s, EL2).punto;
/* 3 · ella no retrocede: le aguanta la mirada, baja los ojos a las llaves y levanta la ceja */
const punto3 = (s) => { const a = sube(s, w('Se') - 0.10, 0.30); const b = sube(s, w('su'), 0.10) * (1 - sube(s, w('novia') + 0.22, 0.16)); return [0.04 + 0.022 * b * onda(s, 0.20), 2.46 + 0.10 * (1 - a) + 0.012 * b * onda(s, 0.20, 0.25), 0.36]; };
const ELLA3 = [
  { giro: -0.78, inclina: -0.05, cara: gesto('hartazgo', { cabeza: [-0.08, 0.07, 0.03], cejaI: 0.10, enojo: 0.6, mira: [-0.26, 0.12] }) },
  { t: w('Se') + 0.06, d: 0.30, q: 0.7, giro: -0.80, inclina: -0.03, cara: gesto('hartazgo', { cabeza: [-0.03, 0.02, 0.10], cejaI: 1.25, cejaD: -0.10, enojo: 0.35, abre: 0.72, mira: [-0.24, -0.06] }) },
  { t: w('novia') + 0.02, d: 0.30, cara: gesto('hartazgo', { cabeza: [-0.10, 0.10, 0.02], cejaI: 1.05, cejaD: 0.05, enojo: 0.45, abre: 0.62, boca: -0.95, ladeo: -0.6, mira: [-0.26, 0.10] }) },
];
/* 4 · las llaves bajan al centro; ella termina por darle la cara al otro lado */
const EL4 = [
  { punto: [-0.05, 2.20, 0.60], cara: gesto('descaro', { cabeza: [-0.02, 0, 0.05] }), inclina: 0.0 },
  { t: w('llaves') - 0.05, d: 0.30, q: 0.7, punto: [-0.02, 1.86, 0.76], inclina: 0.02, cara: gesto('descaro', { cabeza: [0.08, 0, 0.08] }) },
  { t: w('mano') - 0.02, d: 0.28, q: 0.8, punto: [-0.02, 1.92, 0.78], cara: gesto('descaro', { cabeza: [0.04, 0.04, 0.14], cejaI: 1.2, cejaD: 0.4 }) },
];
const punto4 = (s) => poses(s, EL4).punto;
const ELLA4 = [
  { cara: gesto('hartazgo', { cabeza: [0.06, 0.05, 0.02], mira: [-0.26, 0.06] }) },
  { t: w('llaves') + 0.02, d: 0.26, cara: gesto('hartazgo', { cabeza: [0.14, 0.05, 0.05], mira: [-0.26, -0.18] }) },
  { t: w('mano') + 0.05, d: 0.34, q: 0.5, giro: -0.52, inclina: -0.05, cara: gesto('hartazgo', { cabeza: [-0.02, 0.36, 0.06], mira: [0.18, 0.12], abre: 0.42, boca: -0.95, cejaI: 0.7 }) },
];

export const beat01 = armarBeat({
  id: 'beat_01', ambiente: 0.16,
  rotulos: [{ texto: '2', de: 0, a: 2.70, x: 180, y: 112, px: 92, color: NARANJA }, { texto: 'CERVEZAS', de: 0, a: 2.70, x: 180, y: 190, px: 46, color: NARANJA }, { texto: '0', de: 0, a: 2.70, x: 540, y: 112, px: 92, color: AZUL }, { texto: 'CERVEZAS', de: 0, a: 2.70, x: 540, y: 190, px: 46, color: AZUL }],
  construir(ctx, { grupo }) {
    const noche = decorado(); const el = persona('el'); const ella = persona('ella'); const ll = llaves(0.88); const bo = botella(); grupo.add(noche);
    return { sets: { noche }, actores: [el, ella, ll, bo], el, ella, ll, bo, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PM', en: 'Hasta', cuadros: [['b01_p1', 'gancho', 0]], montar(e, camara, t) { // los dos y, delante, las llaves que él balancea hacia nosotros
      entrar(e, 'noche', [e.el, e.ella, e.ll, e.bo]); const q = viva(poses(t, EL1), t, { ojos: [0.90] });
      posarEl(e.el, { ...q, punto: punto1(t), llaves: e.ll, botella: e.bo, bam: 0.20 * Math.cos((t / 0.66) * Math.PI * 2) * (1 - 0.5 * sube(t, 0.7, 0.4)) }); mecerLlaves(e.ll, t, -0.9, punto1);
      const h = viva(poses(t, [{ giro: -0.55, inclina: -0.03, cara: gesto('hartazgo') }, { t: w('dos') + 0.04, d: 0.24, cara: gesto('hartazgo', { cabeza: [-0.06, 0.12, 0.10], abre: 0.50, mira: [-0.10, 0.30], cejaI: 0.75 }) }, { t: w('cervezas') + 0.16, d: 0.26, giro: -0.50, inclina: -0.06, cara: gesto('hartazgo', { cabeza: [-0.04, 0.02, 0.02], enojo: 0.8, mira: [-0.28, 0.06], cejaI: 0.2 }) }]), t, { fase: 0.4 }); posarElla(e.ella, h); mecerPelo(e.ella, t, 0, (s) => [0.12 * sube(s, w('dos') + 0.04, 0.24) - 0.05 * sube(s, 0.8, 0.26), 0, 0]);
      const k = curva(t / 1.2); camara([-0.04, 2.02, 3.45 - 0.22 * k], [-0.02, 1.90, 0], 44);
    } },
    { tipo: 'PP', en: 'manejo', cuadros: [['b01_p2', 'se le echa encima', 1.7]], montar(e, camara, t) { // desde el sitio de ella, mirando hacia arriba
      entrar(e, 'noche', [e.el, e.ll, e.bo]); posarEl(e.el, { ...viva(poses(t, EL2), t, { ojos: [2.42] }), llaves: e.ll, botella: e.bo }); mecerLlaves(e.ll, t, 1.10, punto2, { x0: [0.03, -0.03], tope: 0.24, topeZ: 0.36 });
      const g = golpe(t, w('tú') + 0.13, 0.010); const k = sube(t, w('manejo') - 0.02, 0.45); camara([0.95 + 0.02 * k, 2.00 + g, 1.72 + 0.03 * k], [-0.06, 2.27 + g, 0.18], 42);
    } },
    { tipo: 'PR', en: 'Se', cuadros: [['b01_p3', 'ella no se achica', 3.2]], montar(e, camara, t) { // lateral y cerca: ceja en alto, ojos en las llaves
      entrar(e, 'noche', [e.el, e.ella, e.ll]); posarEl(e.el, { punto: punto3(t), cara: gesto('descaro'), llaves: e.ll }); mecerLlaves(e.ll, t, 2.66, punto3, { x0: [0.05, 0.02] });
      const h = viva(poses(t, ELLA3), t, { ojos: [2.84, 3.98] }); posarElla(e.ella, h); mecerPelo(e.ella, t, 2.66, (s) => { const p = poses(s, ELLA3); return [p.giro + p.cara.cabeza[1] - p.cara.cabeza[2] * 0.6, 0, 0]; }, { k: 1.6 });
      const k = curva((t - 2.7) / 1.8); camara(camina([-0.20, 2.22, 1.80], [-0.17, 2.22, 1.70], k), [0.31, 2.17, 0.10], 34);
    } },
    { tipo: 'PG', en: 'llaves', cuadros: [['b01_p4', 'las llaves mandan', 4.8]], montar(e, camara, t) { // desde abajo: llaves enormes, los dos y el carro apagado detrás
      entrar(e, 'noche', [e.el, e.ella, e.ll]); posarEl(e.el, { ...viva(poses(t, EL4), t), llaves: e.ll }); mecerLlaves(e.ll, t, 4.26, punto4, { x0: [-0.05, 0], tope: 0.45, topeZ: 0.26 });
      const Q4 = [{ giro: -0.55, inclina: -0.03, ...ELLA4[0] }, ...ELLA4.slice(1)]; posarElla(e.ella, viva(poses(t, Q4), t, { ojos: [5.02], fase: 0.4 })); mecerPelo(e.ella, t, 4.26, (s) => { const p = poses(s, Q4); return [p.giro + p.cara.cabeza[1], 0, 0]; }, { k: 1.4 });
      camara([0.02, 1.05, 1.52 - 0.05 * curva((t - 4.3) / 1.1)], [0.0, 1.84, 0.10], 66);
    } },
  ],
});
