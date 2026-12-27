// Beat 9 · El polvo se cae: sale del lavabo en el siglo XIX → polvo sobre el cepillo → el montón resbala → muerde un cepillo vacío.
import * as THREE from 'three';
import { crearMaterialToon as toon } from '@motor/materiales.js';
import { V3, mez, lim, suave, bola } from '@libreria/piezas3d/index.js';
import { palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { empuñar, CAIDA, DE_PIE } from '../utileria/epocas.js';
import { aseo, MESA } from '../utileria/cuarto_aseo.js';
import { crearCepillo, crearLata, crearMonton, crearChorroPolvo, orientar } from '../utileria/aseo_objetos.js';

const ID = 'beat_09'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID);
const T = { llegas: P('Llegas'), siglo: P('siglo'), diez: P('diecinueve'), cepillo: P('cepillo'), cerdas: P('cerdas'), otro: P('otro'), polvo: P('polvo'), pero: P('Pero'), cae: P('cae'), lavabo: P('lavabo'), antes: P('antes'), llegar: P('llegar'), boca: P('boca') };
const T1 = T.cepillo - 0.22;
export const planos = [
  { t: 0, tipo: 'PM_REVELACION', de: [[0.10, 1.66, 2.55], [0, 1.34, 0.20]], a: [[0.02, 1.70, 2.25], [0, 1.605, 0.14]], fov: 33 },
  { t: T1, tipo: 'PP_DETALLE', de: [[0.08, 1.42, 1.62], [0.010, 1.135, 0.44]], a: [[0.02, 1.38, 1.46], [-0.005, 1.160, 0.44]], fov: 33 },
  { t: T.pero, tipo: 'PP_LATERAL', de: [[-0.70, 1.24, 1.60], [0.02, 1.09, 0.48]], a: [[-0.62, 1.20, 1.56], [0.02, 1.07, 0.48]], fov: 34 },
  { t: T.antes, tipo: 'PP_EMOCION', de: [[0.10, 1.67, 1.95], [0.02, 1.56, 0.16]], a: [[0.03, 1.66, 1.62], [0.02, 1.565, 0.16]], fov: 33 },
];
const FRESCO = { ...GESTOS.feliz, ceja: 0.95, abre: 1.18 };
const VACIO = { ...GESTOS.concentrado, boca: -0.55, abreBoca: 0, ancho: 0.100, ceja: 0.75, abre: 1.0, mira: [0, -0.27], pena: 0.95, enojo: 0, arriba: 0.42 };
let cep; let lata; let monton; let grumos; let caido; let bigote; let gotas; let chorro;
export default { id: ID, duracion: FIN, perezoso: true, preparar() { const a = aseo(); if (cep) return; cep = a.c.poner(crearCepillo()); chorro = a.c.poner(crearChorroPolvo()); lata = a.c.poner(crearLata());
  monton = crearMonton('#ffffff', '#d3dbe1', 0.026, 3); monton.rotation.x = Math.PI / 2; monton.position.set(0, 0.156, 0.034); cep.add(monton); grumos = [0.024, 0.019, 0.021].map((r, i) => a.c.poner(crearMonton('#ffffff', '#d3dbe1', r, i + 5))); caido = a.c.poner(crearMonton('#ffffff', '#d3dbe1', 0.105, 8));
  bigote = new THREE.Group(); const b = toon('#ffffff'); [[-0.10, -0.205, 0.020], [-0.055, -0.196, 0.024], [0.0, -0.200, 0.018], [0.05, -0.197, 0.023], [0.105, -0.210, 0.018], [0.02, -0.345, 0.024], [-0.045, -0.352, 0.016]].forEach(([x, y, r]) => { const q = bola(r, b, x, y, a.p.cab.zCara(x, y) + 0.026, 1.35, 0.62, 0.5); q.castShadow = false; bigote.add(q); }); a.p.cabeza.add(bigote); bigote.visible = false; (a.e.mano ||= []).push(bigote);
  gotas = a.c.poner(new THREE.Group()); const ag = toon('#8fd0ea'); for (let i = 0; i < 16; i += 1) gotas.add(bola(0.010 + 0.006 * ((i * 7) % 4) / 4, ag, 0, 0, 0, 0.8, 1.25, 0.8)); },
actualizar(ctx, t) {
  const a = aseo(); const { m, p, e } = a; const cam = m.base.camara; let k = 0; while (k < 3 && t >= planos[k + 1].t) k += 1; a.entrar(); m.camara(t, planos, FIN); a.c.acomodar(cam);
  if (k === 0) {
    /* estaba doblado enjuagándose: sube, escurre agua, mira el cuarto y se estrena los tirantes */
    const s = S(t, T.llegas - 0.02, T.llegas + 0.62); const mira = Math.sin((t - T.siglo) * 3.4) * S(t, T.siglo, T.siglo + 0.2); a.c.agua(true); const toca = S(t, T.diez - 0.05, T.diez + 0.30); let gesto = mezclar({ ...GESTOS.concentrado, abre: 0.1, boca: 0 }, { ...GESTOS.susto, abreBoca: 0.03, boca: 0.2, pena: 0.1, ancho: 0.08, mira: [0.45 * mira, 0.05] }, s); gesto = mezclar(gesto, FRESCO, toca);
    const canto = (i) => ({ en: [i ? 0.33 : -0.33, 0.640, 0.33], dedos: [i ? -0.10 : 0.10, -0.12, 1], palma: [0, -1, -0.1], codo: [i ? 0.9 : -0.9, 0.2, -0.5], pose: 'apoyada' });
    a.actuar({ patas: DE_PIE, inclina: [mez(1.02, 0.02, s), 0], gira: [mez(0.45, -0.02, s), 0.20 * mira, 0.04 * Math.sin(t * 24) * s * (1 - S(t, 0.7, 1.0))], gesto, der: { a: canto(0), b: { tipo: 'yemas', punta: [-0.130 - 0.012 * Math.sin((t - T.diez) * 14) * Math.exp(-Math.max(0, t - T.diez - 0.3) * 6), 0.815, 0.205], dedos: [0.78, 0.45, 0.10], palma: [0.25, -0.35, -0.90], codo: [-1, -0.35, 0] }, k: toca, arco: 0.06 }, izq: canto(1) });
    gotas.visible = true; gotas.children.forEach((q, i) => { const n = 0.05 + 0.055 * i; const u = t - n; const x = -0.17 + 0.34 * ((i * 5) % 7) / 6; q.visible = u > 0 && u < 0.42; const o = p.enCabeza([x * 1.4, 0.02 * (i % 3), 0.36]); const h = mez(0.62, 0.0, S(n, 0, 0.7)); q.position.set(o.x + 0.3 * x * u, Math.max(MESA - 0.05, o.y - 0.05 - h * 0.06 - 2.6 * u * u), o.z + 0.10 * u); });
    if (t > T.siglo) m.rotulo.textContent = 'siglo XIX'; m.marcarBoca(s > 0.6);
  } else if (k === 1) {
    /* cepillo en la izquierda, lata en la derecha: el polvo cae y el montón crece */
    const llega = S(t, T1, T1 + 0.25); const vuelca = S(t, T.otro - 0.12, T.otro + 0.14); const fin = S(t, T.pero - 0.22, T.pero - 0.04); const gira = Math.sin((t - T1) * 3.2); const crece = S(t, T.otro + 0.12, T.pero - 0.20); const Q = V3(0.150, mez(1.00, 1.170, llega), 0.445); const Y = V3(-1, 0.02, 0.10); const Z = V3(0, 1, 0.22 + 0.55 * (1 - S(t, T.cerdas, T.cerdas + 0.3)) + 0.10 * gira * (1 - vuelca)); orientar(cep, Q, Y, Z);
    const LQ = V3(mez(-0.36, -0.105, vuelca), mez(1.20, 1.350 + 0.008 * Math.sin(t * 34) * (1 - fin), vuelca), 0.440); const A = V3(mez(0.25, 0.92, vuelca), mez(0.95, -0.40, vuelca), 0.12).normalize(); orientar(lata, LQ, A, [0, 0, 1]);
    a.actuar({ patas: DE_PIE, inclina: [0.05, 0], gira: [0.24, -0.04, 0.03], gesto: { ...GESTOS.concentrado, mira: [0, -0.4] }, der: empuñar(0, a.L(LQ), A.toArray(), [0, 0.20, 1], [-0.9, -0.6, -0.2]), izq: { tipo: 'yemas', punta: a.L([Q.x + 0.012, Q.y, Q.z]), dedos: [-0.80, 0.38, 0.42], palma: [-0.30, -0.60, -0.60], codo: [0.95, -0.55, 0.1] } });
    monton.visible = crece > 0.02; monton.scale.set(0.55 + 0.45 * crece, 0.2 + 1.25 * crece, 0.6 + 0.6 * crece); const b = lata.localToWorld(V3(0.030, 0.056, 0.0)); const cima = cep.localToWorld(V3(0, 0.156, 0.038 + 0.022 * crece)); const sal = lim((t - T.otro) / 0.16) ** 1.6; chorro.visible = vuelca > 0.6 && fin < 0.9; if (chorro.visible) { const w = 1 - fin; chorro.poner(t, b, cima, sal, w); } if (vuelca > 0.6) e.migas.poner(t, T.otro + 0.1, T.pero - 0.1, [cima.x, cima.y + 0.012, cima.z + 0.01], ['#ffffff', '#eef2f5', '#dfe6ec'], { ancho: 0.030, dura: 0.24, sale: [0, 0.12, 0.10], tam: 0.32, tinta: false }); m.marcarBoca(false);
  } else if (k === 2) {
    /* el cepillo sube hacia la boca, se ladea y el montón se desliza en tres trozos */
    const sube = S(t, T.pero, T.antes + 0.2); const lad = S(t, T.cae - 0.26, T.cae + 0.10); const Q = V3(mez(0.155, 0.150, sube), mez(1.13, 1.255, sube), 0.47); const Y = V3(-1, mez(0.02, 0.16, sube), 0.02); const Z = V3(0, mez(1, 0.42, lad), mez(0.12, 0.95, lad)); orientar(cep, Q, Y, Z); monton.visible = lad < 0.35; monton.scale.set(1, 1.45, 1.2);
    a.actuar({ patas: DE_PIE, inclina: [0.10, 0], gira: [0.20, 0, 0], gesto: { ...GESTOS.sonrisa, mira: [0, -0.3] }, der: { en: [-0.34, 0.640, 0.33], dedos: [0.10, -0.12, 1], palma: [0, -1, -0.1], codo: [-0.9, 0.2, -0.5], pose: 'apoyada' }, izq: { tipo: 'yemas', punta: a.L([Q.x + 0.012, Q.y, Q.z]), dedos: [-0.80, 0.38, 0.42], palma: [-0.30, -0.60, -0.60], codo: [0.95, -0.55, 0.1] } });
    const fondo = MESA - 0.118; const choca = []; grumos.forEach((q, i) => { const t0 = T.cae - 0.10 + 0.13 * i; const u = t - t0; q.visible = lad >= 0.35; const o = cep.localToWorld(V3(0, 0.136 + 0.020 * i, 0.040)); const des = suave(lim(u / 0.12)); const v = Math.max(0, u - 0.08); const y = o.y - 0.02 * des - 4.0 * v * v; choca.push(t0 + 0.08 + Math.sqrt(Math.max(0, o.y - fondo) / 4.0)); q.position.set(o.x - 0.02 * v + 0.012 * (i - 1), Math.max(fondo, y), o.z + 0.012 * des + 0.05 * v); q.rotation.set(1.1 * des + 5 * v * (i % 2 ? 1 : -1), 0, 2 * v); if (y <= fondo) q.visible = false; });
    const cho = choca[0]; const cr = S(t, cho, cho + 0.35); caido.visible = cr > 0.02; caido.position.set(-0.005, fondo - 0.008, 0.52); caido.scale.set(0.5 + 0.5 * cr, 0.25 + 0.85 * cr, 0.5 + 0.4 * cr); const cb = cep.localToWorld(V3(0, 0.155, 0.040)); e.migas.poner(t, T.cae - 0.08, T.antes - 0.05, [cb.x, cb.y - 0.01, cb.z + 0.01], ['#ffffff', '#eef2f5', '#dfe6ec'], { ancho: 0.035, dura: 0.27, sale: [-0.02, 0, 0.05], tam: 0.6, tinta: false }); e.soplo.poner(lim((t - cho) / 0.95), cam, { en: [0, MESA + 0.0, 0.52], dir: [0, 0.10, 0.03], abre: 0.17, tam: 0.042, tonos: ['#ffffff', '#d5dfe6'], sem: 4, escalona: 0.4 }); m.marcarBoca(false);
  } else {
    /* muerde en vacío, saborea la nada y baja los ojos */
    const cae = S(t, T.boca - 0.12, T.boca + 0.14); const mastica = Math.max(0, Math.sin((t - T.antes) * 15)) * (1 - S(t, T.llegar, T.llegar + 0.25)); let gesto = mezclar({ ...GESTOS.frota, abreBoca: 0.060 + 0.030 * mastica, mira: [0.05, 0.05] }, { ...GESTOS.frota, boca: 0, abreBoca: 0.075, ceja: 1.05, abre: 1.3, mira: [0, -0.30] }, S(t, T.llegar - 0.05, T.llegar + 0.15)); gesto = mezclar(gesto, VACIO, cae); const baja = cae * 0.10; const D = [-0.86, 0.16, -0.10]; const q = [0.245, -0.285 - baja * 1.5, 0.372 + 0.10 * cae];
    a.actuar({ patas: DE_PIE, inclina: [0.02 + 0.03 * cae, 0], gira: [0.02 + 0.15 * cae, 0.03 * mastica, 0.03 + 0.06 * cae], gesto, alza: 0.04 * cae, der: CAIDA[0], izq: { cabeza: true, tipo: 'yemas', punta: q, dedos: [-0.78, 0.40, -0.36], palma: [-0.28, -0.62, -0.72], codo: [0.9, -0.6, 0.2] } }); e.dientes('blanco', 0.5); if (gesto.abreBoca > 0.05) e.hilera(gesto, false); orientar(cep, p.enCabeza(q), a.dir(D), a.dir([0.05, 0.55 * cae, -0.95])); monton.visible = false; bigote.visible = true; m.marcarBoca(true);
  }
  m.subtitulo(ID, t);
} };
