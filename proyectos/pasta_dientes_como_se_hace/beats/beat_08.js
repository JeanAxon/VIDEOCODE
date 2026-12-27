// Beat 8 · Boca negra: escupe y brilla → su aliento tumba a dos vecinos → carbón y corteza → sonrisa negra.
import { V3, mez, lim, bola } from '@libreria/piezas3d/index.js';
import { palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { epocas, actuar, empuñar, alinear, frotar, crearReflejo, CAIDA, DE_PIE, ALTO } from '../utileria/epocas.js';
import { crearTerraza, crearEspejo, crearCarbon, crearCorteza, crearDestello } from '../utileria/terraza_romana.js';
import { plano } from '../utileria/tinta.js';
import * as THREE from 'three';

const ID = 'beat_08'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID);
const T = { tus: P('Tus'), dientes: P('dientes'), aclaran: P('aclaran'), pero: P('pero'), nadie: P('nadie'), aguanta: P('aguanta'), aliento: P('aliento'), para: P('Para'), taparlo: P('taparlo'), tallas: P('tallas'), carbon: P('carbón'), corteza: P('corteza'), acabas: P('acabas'), boca: P('boca'), negra: P('negra') };
export const planos = [
  { t: 0, tipo: 'PP_EMOCION', de: [[0.12, 1.65, 1.75], [0, 1.54, 0.16]], a: [[0.06, 1.64, 1.45], [0, 1.57, 0.16]], fov: 33 },
  { t: T.pero, tipo: 'PG_ACCION', de: [[0.14, 1.52, 5.55], [0.17, 1.02, 0]], a: [[0.24, 1.50, 5.40], [0.24, 1.04, 0]], fov: 34 },
  { t: T.para, tipo: 'PM_DETALLE', de: [[0.16, 1.55, 1.95], [0, 1.40, 0.18]], a: [[0.08, 1.60, 1.70], [0, 1.45, 0.18]], fov: 33 },
  { t: T.acabas, tipo: 'PP_REMATE', de: [[0, 1.66, 1.85], [0, 1.57, 0.16]], a: [[0.11, 1.66, 2.42], [0.130, 1.575, 0.16]], fov: 33 },
];
const LLENO = { ...GESTOS.concentrado, boca: -0.15, ladeo: 0, abreBoca: 0, ancho: 0.052, ceja: 0.9, abre: 1.0, mira: [-0.25, -0.12], pena: 0.8, enojo: 0, aprieta: 0.7 };
const ESCUPE = { ...LLENO, abreBoca: 0.040, ancho: 0.050, abre: 0.45, enojo: 0.5 };
const HABLA = { ...GESTOS.sonrisa, abreBoca: 0.10, ancho: 0.125, ceja: 0.9 };
const ASCO = { ...GESTOS.dolor, abreBoca: 0.05, ladeo: 0.2, abre: 0.25, abreI: 0.12, abreD: 0.35, ceja: 0.2 };
const ENORME = { ...GESTOS.sonrisa, boca: 1.0, abreBoca: 0.088, ancho: 0.164, ceja: 1.05, abre: 1.15, arriba: 0.40 };
let espejo; let ref; let carbon; let corteza; let destello; let chorro;
export default { id: ID, duracion: FIN, perezoso: true, preparar() { const e = epocas(); e.lugar('terraza', crearTerraza); if (espejo) return; ref = crearReflejo(512); espejo = e.llevar(crearEspejo(ref.textura)); carbon = e.llevar(crearCarbon()); corteza = e.llevar(crearCorteza()); destello = e.llevar(crearDestello()); chorro = e.llevar(new THREE.Group()); const a = plano('#f2c531'); const b = plano('#ffe36b'); for (let i = 0; i < 26; i += 1) chorro.add(bola(0.013 + 0.010 * ((i * 7) % 5) / 5, i % 4 ? a : b, 0, 0, 0, 1.5, 0.9, 1)); }, actualizar(ctx, t) {
  const e = epocas(); const { m, p } = e; const cam = m.base.camara; const ter = e.lugares.terraza; let k = 0; while (k < 3 && t >= planos[k + 1].t) k += 1; const local = (q) => p.g.worldToLocal(p.enCabeza(q));
  if (k === 0) {
    e.entrar('terraza', 'toga', { pie: true }); m.camara(t, planos, FIN); ter.acomodar(cam); const s0 = 0.10; const esc = S(t, s0, s0 + 0.10); const fin = S(t, T.dientes - 0.02, T.dientes + 0.26); let gesto = mezclar(LLENO, ESCUPE, esc); gesto = mezclar(gesto, { ...GESTOS.sonrisa, ceja: 1.0 }, fin);
    actuar(p, { patas: DE_PIE, inclina: [0.06 * esc * (1 - fin), 0], gira: [0.12 * esc * (1 - fin) - 0.05 * fin, -0.62 * esc * (1 - fin), -0.06 * fin], gesto, cachetes: 1 - S(t, s0, s0 + 0.30), der: CAIDA[0], izq: CAIDA[1] }); e.dientes('blanco', S(t, T.dientes, T.aclaran), 'amarillo');
    if (t > s0 && t < s0 + 0.62) { chorro.visible = true; const o = local([0, -0.262, 0.36]); chorro.children.forEach((q, i) => { const s = t - s0 - 0.010 * i; q.visible = s > 0; if (s > 0) q.position.set(o.x - 2.1 * s - 0.02 * ((i * 3) % 4), o.y + 0.25 * s - 4.2 * s * s + 0.012 * ((i * 5) % 3), o.z + 1.2 * s); }); }
    if (fin > 0.3) e.hilera(gesto); const d = t - T.aclaran; if (d > -0.05 && d < 0.62) { destello.visible = true; destello.position.copy(local([-0.055, -0.225 - 0.0, 0.43])); destello.quaternion.copy(cam.quaternion); destello.rotateZ(d * 1.4); destello.scale.setScalar(0.105 * Math.sin(Math.PI * lim((d + 0.05) / 0.67)) + 1e-4); } m.marcarBoca(true);
  } else if (k === 1) {
    e.entrar('terraza', 'toga', { pie: true, giro: 0.95, en: [-0.44, 0, 0.10] }); m.camara(t, planos, FIN); ter.acomodar(cam); const V = ter.traerVecinos(); const h = Math.max(0, Math.sin(t * 15)); const gesto = { ...HABLA, abreBoca: 0.050 + 0.075 * h }; e.dientes('blanco', 1);
    actuar(p, { patas: DE_PIE, inclina: [0.05, 0], gira: [0.04 * h, 0, 0.04 * Math.sin(t * 5)], gesto, der: { en: [-0.36, 0.86 + 0.03 * h, 0.30], dedos: [-0.25, 0.75, 0.60], palma: [0.55, 0.35, 0.75], codo: [-0.8, -0.8, 0], pose: 'abierta' }, izq: { en: [0.20, 0.84 - 0.03 * h, 0.33], dedos: [-0.10, 0.70, 0.65], palma: [-0.55, 0.45, 0.60], codo: [0.8, -0.8, 0], pose: 'abierta' } }); e.hilera(gesto);
    const llega = [T.aguanta, T.aguanta + 0.18]; V.forEach((v, i) => { const d = S(t, llega[i], T.aliento + 0.12 * i); const tos = Math.sin(t * 21 + i) * d; v.raiz.position.set(i ? 0.84 : 0.36, ALTO, i ? -0.30 : 0.02); v.raiz.rotation.y = (i ? -0.62 : -0.50) + 0.35 * d; const nariz = [0.01, -0.150, 0.415]; const M = i ? 1 : 0; const s = M ? 1 : -1; const tapa = { cabeza: true, tipo: 'yemas', punta: nariz, dedos: [-s * 0.62, 0.62, -0.46], palma: [-s * 0.55, -0.35, -0.75], codo: [s * 0.9, -0.7, 0.1] }; const abanica = { en: [-s * 0.38, 0.92 + 0.05 * tos, 0.34], dedos: [-s * 0.2, 0.85, 0.40], palma: [-s * 0.15, -0.35, 0.9], codo: [-s * 0.9, -0.6, 0], pose: 'abierta' }; const mT = { a: CAIDA[M], b: tapa, k: S(t, llega[i], llega[i] + 0.30) }; const mA = { a: CAIDA[1 - M], b: abanica, k: d }; actuar(v, { patas: DE_PIE, inclina: [0.30 * d + 0.02 * tos, (i ? -0.10 : -0.05) * d], gira: [0.12 * d, -0.30 * d, 0.05 * tos], gesto: mezclar(GESTOS.feliz, ASCO, d), der: M ? mA : mT, izq: M ? mT : mA }); });
    const b = p.enCabeza([0, -0.27, 0.42]); e.soplo.poner(lim((t - T.nadie + 0.05) / 2.3), cam, { en: b.toArray(), dir: [0.95, 0.20, -0.62], abre: 0.24, tam: 0.090, tonos: ['#a9cf4a', '#7da832'], sem: 6, escalona: 0.9 }); e.soplo2.poner(lim((t - T.aguanta) / 1.7), cam, { en: [b.x + 0.45, b.y + 0.05, b.z], dir: [0.40, 0.42, -0.45], abre: 0.24, tam: 0.055, tonos: ['#c3df6a', '#93bb42'], sem: 12, escalona: 0.6 }); m.marcarBoca(true);
  } else if (k === 2) {
    /* tritura los dos trozos a la altura del pecho y luego se frota con el dedo tiznado */
    e.entrar('terraza', 'toga', { pie: true }); m.camara(t, planos, FIN); ter.acomodar(cam); const fr = S(t, T.tallas - 0.12, T.tallas + 0.24); const r = Math.sin((t - T.para) * 20); const v = Math.sin((t - T.tallas) * 23); const neg = S(t, T.carbon - 0.15, T.corteza + 0.40); const gesto = mezclar({ ...GESTOS.concentrado, mira: [0, -0.24], abre: 0.95 }, 'frota', fr); e.dientes('negro', 0.80 * neg, 'blanco'); e.hollin.visible = neg > 0.55; if (fr > 0.2) e.hilera(gesto);
    const c = V3(-0.092, 0.945 + 0.012 * r, 0.395); const q = V3(0.048, mez(0.975, 0.80, fr) - 0.014 * r * (1 - fr), 0.385);
    actuar(p, { patas: DE_PIE, inclina: [0.03, 0.02 * v * fr], gira: [mez(0.20, -0.02, fr), 0.04 - 0.04 * v * fr, 0.03 * v * fr], gesto, alza: 0.02, der: { a: { tipo: 'yemas', punta: c.toArray(), dedos: [0.80, 0.42, 0.42], palma: [0.30, -0.55, -0.60], codo: [-0.95, -0.55, 0.1] }, b: frotar(v), k: fr, arco: 0.03 }, izq: { tipo: 'yemas', punta: [q.x + 0.045, q.y, q.z], dedos: [-0.80, 0.42, 0.42], palma: [-0.30, -0.55, -0.60], codo: [0.95, -0.55, 0.1] } });
    corteza.visible = true; corteza.position.set(q.x + 0.018, q.y + 0.070, q.z + 0.004); corteza.rotation.set(0.10, 0.15, 0.42); if (fr < 0.35) { carbon.visible = true; carbon.position.set(c.x, c.y - 0.004, c.z + 0.010); carbon.rotation.set(0.12, 0.4, -0.62 + r * 0.05); }
    if (fr > 0.6) e.enYema([-0.045 + 0.030 * v, -0.243, 0.352], '#2a2422'); const b = p.enCabeza([0, -0.285, 0.38]); if (fr < 0.3) e.migas.poner(t, T.para + 0.12, T.tallas, [0.01, c.y + ALTO - 0.02, 0.41], ['#2b2320', '#7a4d2b', '#17110e'], { ancho: 0.030, dura: 0.20, sale: [0, 0.20, 0.2], tam: 0.42, tinta: false }); else e.migas.poner(t, T.carbon - 0.1, T.acabas, b.toArray(), ['#2b2320', '#4a3a30', '#17110e'], { ancho: 0.08, sale: [0, 0.05, 0.25], dura: 0.26, tam: 0.6, tinta: false }); m.marcarBoca(fr > 0.5);
  } else {
    /* remate: la sonrisa más grande del video, negra; mira el espejo y se tapa */
    e.entrar('terraza', 'toga', { pie: true }); m.camara(t, planos, FIN); ter.acomodar(cam); const sus = S(t, T.negra - 0.08, T.negra + 0.10); const tapa = S(t, T.negra + 0.10, Math.min(FIN - 0.12, T.negra + 0.42)); const gesto = mezclar(ENORME, { ...GESTOS.susto, mira: [0.26, -0.20], abreBoca: 0.09 }, sus); e.dientes('negro', 1); e.hollin.visible = true;
    const sube = S(t, T.boca - 0.18, T.boca + 0.12); const A = V3(0.10, 0.99, -0.02).normalize(); const c = V3(mez(0.42, 0.285, sube), mez(0.42, 1.085, sube), 0.40);
    actuar(p, { patas: DE_PIE, inclina: [0, 0], gira: [0.02 + 0.10 * sus, 0.16 * sus, 0.05 * Math.sin(t * 6) * (1 - sus)], gesto, alza: 0.03 * sus, der: { a: { en: [-0.34, 0.78, 0.26], dedos: [-0.15, 0.90, 0.35], palma: [0.25, -0.30, 0.90], codo: [-0.8, -0.8, 0], pose: 'abierta' }, b: { cabeza: true, en: [-0.235, -0.330, 0.375], dedos: [0.93, 0.26, -0.02], palma: [0.10, 0.05, -1], codo: [-0.9, -0.7, 0.2], pose: 'apoyada' }, k: tapa, arco: 0.10 }, izq: empuñar(1, c.toArray(), A.toArray(), [-0.75, 0, -0.55], [0.9, -0.7, 0.1]) }); e.hilera(gesto, false);
    /* mismo espejo del beat 7: de cara a medio camino entre sus ojos y la cámara, con el reflejo dibujado desde él */
    espejo.visible = true; espejo.scale.setScalar(0.86); espejo.position.copy(c); p.raiz.updateMatrixWorld(true); const w = p.g.localToWorld(espejo.centro.clone().multiplyScalar(0.86).add(c)); const n = p.enCabeza([0, -0.05, 0.30]).sub(w).normalize().multiplyScalar(0.55).add(cam.position.clone().sub(w).normalize()).normalize(); n.addScaledVector(A, -n.dot(A)).normalize(); espejo.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(A.clone().cross(n), A, n));
    if (sube > 0.2) { const cara = p.enCabeza([0, -0.13, 0.30]); const dir = p.enCabeza([0.10, -0.10, 1.5]).sub(cara).normalize(); ref.cam.fov = 30; ref.cam.position.copy(cara).addScaledVector(dir, 0.74); ref.cam.lookAt(cara); ref.dibujar(m.base, [espejo]); } m.marcarBoca(true);
  }
  m.subtitulo(ID, t);
} };
