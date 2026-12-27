// Beat 13 · Siguen saliendo hoyos: sonríe al espejo y la pared salta de siglo → se abre un hoyo en el diente blanco → bolitas de flúor en el tubo → capa que rebota la gota ácida.
import * as THREE from 'three';
import { crearMaterialToon as toon } from '@motor/materiales.js';
import { V3, mez, lim, azar, bola } from '@libreria/piezas3d/index.js';
import { palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { CAIDA, DE_PIE, empuñar } from '../utileria/epocas.js';
import { veinte } from '../utileria/siglo_veinte.js';
import { fluor, X, AZUL, letraF } from '../utileria/fluor.js';
import { crearTuboMetal, orientar, medidaTubo, PASTA, BOQUILLA } from '../utileria/aseo_objetos.js';
import { crearDestello } from '../utileria/terraza_romana.js';

const ID = 'beat_13'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID); const EN = [0.36, 0, 0];
const T = { tus: P('Tus'), quedan: P('quedan'), limpios: P('limpios'), pero: P('pero'), todavia: P('todavía'), salen: P('salen'), hoyos: P('hoyos'), en: P('En'), siglo: P('siglo'), veinte: P('veinte'), pones: P('pones'), fluor: P('flúor'), para: P('para'), que: P('que'), resistan: P('resistan'), mas: P('más') };
export const planos = [
  { t: 0, tipo: 'PP_ESPEJO', de: [[0.42, 1.66, 2.16], [0.36, 1.525, 0.16]], a: [[0.37, 1.67, 2.02], [0.36, 1.540, 0.16]], fov: 33 },
  { t: T.pero - 0.04, tipo: 'DETALLE_HEROE', de: [[-0.9, 4.6, 6.2], [0.02, 0.82, 0.1]], a: [[-0.35, 4.0, 4.6], [0.02, 0.80, 0.16]], fov: 40 },
  { t: T.en - 0.04, tipo: 'PP_TUBO', de: [[0.40, 1.30, 1.46], [0.365, 1.215, 0.43]], a: [[0.37, 1.28, 1.38], [0.365, 1.220, 0.43]], fov: 33 },
  { t: T.para - 0.02, tipo: 'DETALLE_RAS', de: [[X + 1.0, 4.0, 5.6], [X + 0.12, 0.95, 0.1]], a: [[X + 0.6, 3.5, 5.0], [X + 0.05, 0.98, 0.12]], fov: 40 },
];
const NB = 12; let suyo; let brillo; let granos; let caja3;
export default { id: ID, duracion: FIN, perezoso: true, preparar() {
  const { a } = veinte(); fluor(); if (suyo) return; suyo = a.c.poner(crearTuboMetal('#58b3a4', PASTA)); brillo = a.c.poner(crearDestello()); caja3 = a.c.poner(new THREE.Group());
  granos = Array.from({ length: NB }, (_, i) => { const q = new THREE.Group(); const r = 0.0086; q.userData.r = r; q.add(bola(r, toon(AZUL)), letraF(r)); caja3.add(q); return q; });
}, actualizar(ctx, t) {
  const v = veinte(); const { a } = v; const { m, c, e } = a; const cam = m.base.camara; let k = 0; while (k < 3 && t >= planos[k + 1].t) k += 1;
  if (k === 0) {
    /* presume a un lado y a otro; en «limpios» se enciende el foco y la pared se alicata */
    const s = T.limpios - 0.10; const enc = t < s ? 0 : t < s + 0.05 ? 0.7 : t < s + 0.09 ? 0.25 : 1; const pared = lim((t - s) / 0.62); v.entrar({ en: EN, k: pared, luz: enc, ropa: t >= s + 0.03, t }); m.camara(t, planos, FIN); c.acomodar(cam); v.marco.pegar(cam);
    const son = S(t, -0.15, T.tus + 0.30); const susto = S(t, s + 0.02, s + 0.16) * (1 - S(t, s + 0.42, s + 0.62)); const g = mezclar(mezclar({ ...GESTOS.feliz, ceja: 0.7 }, { ...GESTOS.sonrisa, boca: 1.0, abreBoca: 0.074 }, son), { ...GESTOS.sonrisa, ceja: 1.25, abre: 1.32, mira: [0.42, 0.50] }, susto);
    const lado = 0.20 * Math.sin((t - T.tus) * 5.2) * (1 - S(t, s - 0.15, s)); const Y = V3(0.10, 1, 0.05); const Q = V3(EN[0] - 0.192 + 0.006 * Math.sin(t * 4), 1.440 + 0.010 * Math.sin(t * 5.2), 0.345); orientar(suyo, Q, Y, [0.25, 0, 1]); suyo.poner({}); suyo.tapa.visible = true;
    v.actuar({ patas: DE_PIE, inclina: [0.03 * son, -lado * 0.12], gira: [-0.05 * son - 0.06 * susto, lado + 0.10 * susto, lado * 0.3], gesto: g, alza: 0.012 * susto, der: empuñar(0, a.L(Q.clone().addScaledVector(Y, -0.092)), Y.toArray(), [0.55, 0, -0.85], [-0.8, -0.9, 0.1]), izq: CAIDA[1] }); e.dientes('blanco', 0.8); e.hilera(g, false);
    const d = t - T.quedan + 0.05; if (d > 0 && d < 0.5) { brillo.visible = true; brillo.position.copy(m.p.enCabeza([0.075, -0.205, 0.42])); brillo.quaternion.copy(cam.quaternion); brillo.rotateZ(d * 1.6); brillo.scale.setScalar(0.060 * Math.sin(Math.PI * lim(d / 0.5)) + 1e-4); } m.marcarBoca(true);
  } else if (k === 1) {
    /* reluce, le sale una mancha y se hunde el hoyo; los vecinos se apartan */
    m.lugar('boca'); const B = m.boca; const man = S(t, T.todavia + 0.02, T.salen + 0.25); const h = S(t, T.hoyos - 0.22, T.hoyos + 0.20); const reb = h > 0 && h < 1 ? Math.sin(h * Math.PI) : 0; B.malo.poner({ hoyo: h, podrido: 1, mancha: man }); m.camara(t, planos, FIN, 0.05 * reb); const s = t - T.hoyos; B.malo.rotation.z = 0.030 * Math.sin(s * 34) * Math.exp(-Math.max(0, s) * 7) * lim(h * 4); B.vecino.rotation.z = -0.055 * S(t, T.hoyos, T.hoyos + 0.18);
    B.virutas.slice(1, 9).forEach((q, i) => { const d = t - T.hoyos - 0.02 - i * 0.012; q.visible = d > 0 && d < 0.75; if (!q.visible) return; const f = i * 0.785 + 0.3; q.position.set(Math.cos(f) * (0.25 + 1.5 * d), 1.1 + 2.7 * d - 5.0 * d * d, 0.26 + Math.sin(f) * (0.2 + 0.9 * d)); q.rotation.set(d * 9 + i, i, d * 7); q.scale.setScalar(1.25 * lim(d / 0.10)); });
    e.g.visible = true; const d = t - T.pero + 0.02; const F = fluor(); if (d > 0 && d < 0.42) { F.g.visible = true; F.entrar(); B.malo.poner({ hoyo: h, podrido: 1, mancha: man }); F.pasta.visible = false; F.destello(0, [-X + 0.42, 0.92, 0.95], 0.62 * Math.sin(Math.PI * lim(d / 0.42)), cam, d * 1.5); } m.marcarBoca(false);
  } else if (k === 2) {
    /* se quita la tapa, el tubo se aclara y las bolitas entran una a una */
    v.entrar({ en: EN, t }); m.camara(t, planos, FIN); c.acomodar(cam); const Q = V3(0.36, 1.250 + 0.004 * Math.sin(t * 2.4), 0.430); const Y = V3(0.0, 1, 0.04).normalize(); orientar(suyo, Q, Y, [0, 0, 1]); const cr = S(t, T.en + 0.10, T.siglo + 0.25); suyo.poner({ cristal: cr, asoma: t > T.siglo }); const quita = S(t, T.en - 0.05, T.siglo + 0.12); const boca = Q.clone().addScaledVector(Y, BOQUILLA);
    suyo.tapa.visible = quita < 0.98; suyo.tapa.position.set(-0.30 * quita ** 2, 0.10 * quita, 0.02 * quita); suyo.tapa.rotation.y = quita * 9; const mano = boca.clone().add(V3(-0.012, 0.094 + 0.006 * Math.sin(t * 19), 0.004)); const t0 = T.siglo + 0.30; const t1 = T.fluor + 0.02; orientar(caja3, Q, Y, [0, 0, 1]);
    granos.forEach((q, i) => { const s = t - mez(t0, t1 - 0.25, i / (NB - 1)); q.visible = s > 0; if (!q.visible) return; const y = mez(-0.040, 0.038, (Math.floor(i / 3) + 0.34 * ((i * 2) % 3)) / 3.7); const w = medidaTubo(y).w * 0.86; const x = w * 0.58 * (i % 3 - 1 + 0.25 * (azar(i + 21) - 0.5)); const fin = V3(x, y, 0); const cae = lim(s / 0.15); const nada = S(s, 0.13, 0.62); const arr = V3(-0.012, BOQUILLA + 0.084, 0.004); q.position.copy(arr.lerp(V3(0, 0.080, 0.004), cae * cae)).lerp(fin, nada); if (cae >= 1) { const { w: w2, d: d2 } = medidaTubo(q.position.y); /* medio hundida en la pasta y sin atravesar la pared */ q.position.z = d2 * Math.sqrt(Math.max(0.05, 1 - Math.min(0.95, (q.position.x / w2) ** 2))) * 1.025 + q.userData.r * 0.10; } q.position.y += 0.0022 * Math.sin(t * 3 + i) * nada; q.scale.setScalar(mez(0.85, 1.05, nada)); if (cae >= 1 && q.position.y > 0.056) q.visible = false; /* dentro del cuello de metal no se ve */ });
    const der = { a: { tipo: 'yemas', punta: a.L(boca.clone().add(V3(-0.02, 0.006, 0.0))), dedos: [0.62, -0.62, 0.35], palma: [0.45, 0.05, -0.85], codo: [-0.95, 0.0, 0.1] }, b: { tipo: 'yemas', punta: a.L(mano), dedos: [0.62, -0.55, 0.30], palma: [0.40, 0.05, -0.88], codo: [-0.95, 0.05, 0.1] }, k: S(t, T.siglo + 0.02, T.siglo + 0.24), arco: 0.02 };
    v.actuar({ patas: DE_PIE, inclina: [0.05, 0], gira: [0.26, 0, 0], gesto: GESTOS.concentrado, der, izq: { tipo: 'yemas', punta: a.L(Q.clone().addScaledVector(Y, -0.104).add(V3(0.046, 0, 0.004))), dedos: [-0.93, 0.02, 0.34], palma: [-0.30, -0.12, -0.93], codo: [0.95, -0.9, -0.1] } });
    const cual = t >= T.fluor - 0.05 ? 'flúor' : t >= T.siglo ? 'siglo XX' : ''; const w = S(t, cual === 'flúor' ? T.fluor - 0.05 : T.siglo, (cual === 'flúor' ? T.fluor - 0.05 : T.siglo) + 0.16); m.rotulo.textContent = cual; m.rotulo.style.transform = `translate(180px, 95px) scale(${mez(0.7, 1, w)})`; m.rotulo.style.opacity = cual ? 1 : 0; m.marcarBoca(false);
  } else {
    /* llegan las bolitas, se incrustan, la capa crece y la gota ácida rebota */
    const F = fluor(); F.entrar(); const golpe = T.mas + 0.04; m.camara(t, planos, FIN, t > golpe && t < golpe + 0.2 ? 0.05 * (1 - (t - golpe) / 0.2) : 0); F.mirar(cam); F.anclas.forEach((q, i) => { const lleg = mez(T.para + 0.18, T.resistan + 0.12, ((i * 5) % 14) / 13); const u = lim((t - lleg + 0.34) / 0.34); const b = F.bolitas[i]; b.visible = u > 0; const de = V3(q.x * 1.6 + 0.9, 4.4, q.z + 1.0); b.position.copy(de.lerp(q, u * u)); const s = t - lleg; const ap = s > 0 ? 1 - 0.30 * Math.exp(-s * 12) * Math.cos(s * 30) : 1; b.scale.set(1 / Math.sqrt(ap), ap, 1 / Math.sqrt(ap)); }); F.capa.poner(S(t, T.para + 0.30, T.resistan + 0.40));
    const imp = [0.12, F.sup(0.12, 0.2) + 0.32, 0.30]; const s = t - golpe; F.gota.visible = t > golpe - 0.42 && s < 0.65; if (s < 0) { const u = lim(1 + s / 0.42); F.gota.position.set(imp[0] + 0.5 * (1 - u), mez(4.6, imp[1], u * u), imp[2]); F.gota.rotation.set(0, 0, 0); F.gota.scale.set(0.92, 1.12, 0.92); } else { const ap = 1 - 0.55 * Math.exp(-s * 16); F.gota.position.set(imp[0] + 2.6 * s, imp[1] - 0.12 * Math.exp(-s * 16) + 5.4 * s - 6.0 * s * s, imp[2] + 0.4 * s); F.gota.rotation.set(0, 0, -7 * s); F.gota.scale.set(1 / Math.sqrt(ap), ap, 1 / Math.sqrt(ap)); }
    F.salpicar(s, [imp[0], imp[1] - 0.15, imp[2]]); if (s > 0 && s < 0.26) { F.rayos.visible = true; F.rayos.position.set(imp[0], imp[1] - 0.05, imp[2] + 0.3); F.rayos.quaternion.copy(cam.quaternion); F.rayos.scale.setScalar(0.95 * (0.8 + 1.3 * s)); } const d = t - golpe - 0.16; F.destello(0, [0.02, 0.86, 1.02], d > 0 ? 0.34 * Math.sin(Math.PI * lim(d / 0.5)) : 0, cam, d); m.marcarBoca(false);
  }
  m.subtitulo(ID, t);
} };
