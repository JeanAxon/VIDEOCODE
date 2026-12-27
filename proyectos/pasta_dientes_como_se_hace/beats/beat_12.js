// Beat 12 · El tubo de los pintores: lo ve por la ventana → aprieta pintura azul → mismo encuadre con pasta → tubo de cristal y el otro cepillo choca.
import { V3, mez, lim, suave } from '@libreria/piezas3d/index.js';
import { palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { CAIDA, DE_PIE, ALTO, empuñar } from '../utileria/epocas.js';
import { aseo, MESA, crearCaballete } from '../utileria/cuarto_aseo.js';
import { crearTuboMetal, crearChorizo, crearCepillo, crearPincel, crearPaleta, crearFrasco, crearRayos, orientar, PASTA, SUEGRA, BOQUILLA } from '../utileria/aseo_objetos.js';
import { crearDestello } from '../utileria/terraza_romana.js';
import { SITIO } from './beat_10.js';

const ID = 'beat_12'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID);
const T = { ent: P('Entonces'), ves: P('ves'), pintor: P('pintor'), apretar: P('apretar'), tubo: P('tubo'), pintura: P('pintura'), metes: P('Metes'), pasta: P('pasta'), uno: P('uno', 0), igual: P('igual'), ningun: P('ningún'), cepillo: P('cepillo'), vuelve: P('vuelve'), tocarla: P('tocarla'), dentro: P('dentro') };
const PIN = [-1.95, 0, -3.30]; /* pintor en el jardín */ const YO = [0.50, 0, 0];
const mas = (o, q) => [o[0] + q[0], o[1] + q[1], o[2] + q[2]];
const CAMARA = [[0.17, 1.50, 1.62], [0.045, 1.155, 0.43]]; const CAMARA2 = [[0.10, 1.47, 1.46], [0.045, 1.150, 0.43]]; /* relativo a quien aprieta: idéntico en los dos planos */
export const planos = [
  { t: 0, tipo: 'OTS_VENTANA', de: [[1.20, 1.86, 1.75], [-0.36, 1.58, -1.30]], a: [[1.14, 1.82, 1.50], [-0.42, 1.60, -1.30]], fov: 34 },
  { t: T.apretar, tipo: 'PP_MANOS', de: CAMARA.map((q) => mas(PIN, q)), a: CAMARA2.map((q) => mas(PIN, q)), fov: 33 },
  { t: T.metes, tipo: 'PP_MANOS_IGUAL', de: CAMARA2.map((q) => mas(YO, q)), a: CAMARA2.map((q) => mas(YO, q)), fov: 33 },
  { t: T.ningun, tipo: 'PP_CORTE', de: [[0.68, 1.36, 2.02], [0.640, 1.100, 0.45]], a: [[0.67, 1.32, 1.90], [0.640, 1.110, 0.45]], fov: 33 },
];
let azul; let blanco; let chA; let chB; let cep; let suyo; let pal; let caba; let pincel; let brillo; let rayas; let fras;
/** Las dos manos y el tubo, en coordenadas de quien aprieta. */
function apretando(o, tubo, k, otra) { const Y = V3(0.80, -0.52, 0.18).normalize(); const Q = V3(-0.025, 1.235, 0.435); orientar(tubo, Q.clone().add(V3(...o)), Y, [-0.12, 0.05, 1]); tubo.poner({ aprieta: k, en: -0.045 }); const pin = Q.clone().addScaledVector(Y, -0.045); const sale = Q.clone().addScaledVector(Y, BOQUILLA); return { Y, sale, manos: { der: { tipo: 'yemas', punta: [pin.x, pin.y - ALTO + 0.004, pin.z], dedos: [0.42, -0.70, 0.42], palma: [0.30, -0.10, -0.90], codo: [-0.95, -0.1, 0.0] }, izq: otra } }; }
export default { id: ID, duracion: FIN, perezoso: true, preparar() { const { c } = aseo(); if (azul) return; azul = c.poner(crearTuboMetal('#3b78c9', '#2f6fd0')); blanco = c.poner(crearTuboMetal('#58b3a4', PASTA)); chA = c.poner(crearChorizo('#2f6fd0')); chB = c.poner(crearChorizo(PASTA)); cep = c.poner(crearCepillo()); suyo = c.poner(crearCepillo(SUEGRA)); pal = c.poner(crearPaleta()); caba = c.poner(crearCaballete()); pincel = c.poner(crearPincel()); pincel.scale.setScalar(1.45); brillo = c.poner(crearDestello()); rayas = c.poner(crearRayos()); fras = c.poner(crearFrasco()); c.traerPintor(); c.traerSuegra(); },
actualizar(ctx, t) {
  const a = aseo(); const { m, p, c } = a; const cam = m.base.camara; let k = 0; while (k < 3 && t >= planos[k + 1].t) k += 1; m.camara(t, planos, FIN);
  if (k === 0) {
    /* se vuelve hacia la ventana; el pintor da pinceladas y saca el tubo */
    const g = S(t, T.ent - 0.05, T.ent + 0.42); const giro = mez(0.35, -2.55, g); a.entrar({ en: [0.76, 0, 0.02], giro, luz: 0.80 }); c.acomodar(cam); a.actuar({ patas: DE_PIE, inclina: [0.05 * g, 0], gira: [0.02, -0.12 * g, 0.05 * Math.sin(t * 4)], gesto: { ...GESTOS.susto, abreBoca: 0.02 }, der: CAIDA[0], izq: CAIDA[1] }); fras.visible = true; fras.position.set(...SITIO); pintarFuera(t, c); m.marcarBoca(false);
  } else if (k === 1) {
    a.entrar({ en: [6, 0, 0] }); c.acomodar(cam); a.actuar({ patas: DE_PIE, gesto: GESTOS.feliz, der: CAIDA[0], izq: CAIDA[1] }); const v = c.traerPintor(); v.raiz.position.set(PIN[0], ALTO, PIN[2]); v.raiz.rotation.y = 0; const ap = S(t, T.apretar + 0.05, T.pintura + 0.35); const sal = S(t, T.tubo, T.pintura + 0.75);
    const x = apretando(PIN, azul, ap, { tipo: 'yemas', punta: [0.240, 0.735, 0.450], dedos: [-0.72, 0.30, 0.55], palma: [-0.30, -0.65, -0.60], codo: [0.95, -0.6, 0.1] }); v.actuar({ patas: DE_PIE, inclina: [0.05, 0], gira: [0.28, 0, 0], gesto: GESTOS.concentrado, ...x.manos }); pal.visible = true; pal.position.set(PIN[0] + 0.095, 1.055, PIN[2] + 0.440); pal.rotation.set(0.24, -0.10, 0.06); chA.position.set(...PIN); chA.salir(sal, camino(x, 0));
  } else if (k === 2) {
    a.entrar({ en: YO, luz: 0.80 }); c.acomodar(cam); const ap = S(t, T.metes + 0.08, T.igual); const sal = S(t, T.pasta - 0.12, T.igual + 0.22); const q = V3(0.232, 1.055, 0.450); orientar(cep, V3(...YO).add(q), [-1, 0.03, 0.02], [0, 1, 0.20]); const x = apretando(YO, blanco, ap, { tipo: 'yemas', punta: [q.x + 0.012, q.y - ALTO, q.z], dedos: [-0.80, 0.34, 0.45], palma: [-0.30, -0.62, -0.60], codo: [0.95, -0.55, 0.1] }); a.actuar({ patas: DE_PIE, inclina: [0.05, 0], gira: [0.28, 0, 0], gesto: GESTOS.concentrado, ...x.manos }); chB.position.set(...YO); chB.salir(sal, camino(x, 1));
  } else {
    /* tubo tumbado: se vuelve cristal y el cepillo de la suegra rebota en la boquilla */
    a.entrar({ en: [0.36, 0, 0], luz: 0.80 }); c.acomodar(cam); const cr = S(t, T.ningun, T.ningun + 0.35); const golpes = [T.cepillo + 0.12, T.vuelve + 0.10, T.tocarla + 0.10]; const lejos = golpes.reduce((d, g) => Math.min(d, Math.max(0, Math.abs(t - g) - 0.05) / 0.24), 1); const dist = 0.075 * suave(lejos) + mez(0.16, 0, S(t, T.ningun, T.cepillo)) + 0.05 * S(t, T.dentro - 0.1, T.dentro + 0.2); const ult = golpes.filter((g) => t >= g).pop(); const du = ult === undefined ? 9 : t - ult; const tem = 0.006 * Math.sin(du * 60) * Math.exp(-du * 14);
    const Q = V3(0.520 - tem, 1.235, 0.450); const Y = V3(1, 0.03, 0.05).normalize(); orientar(blanco, Q, Y, [0, 0.25, 1]); blanco.poner({ aprieta: 0, cristal: cr, asoma: true }); /* el puño baja desde arriba y rodea la cola: los dedos se cierran por delante */ a.actuar({ patas: DE_PIE, inclina: [0.05, 0], gira: [0.24, 0.05, 0], gesto: GESTOS.feliz, der: { ...empuñar(0, a.L(Q.clone().addScaledVector(Y, -0.086)), Y.toArray(), [0, -0.95, -0.25], [-0.95, 0.1, 0]), pose: 'vaso' }, izq: CAIDA[1] });
    const punta = Q.clone().addScaledVector(Y, BOQUILLA + 0.004); const yb = V3(-0.86, 0.50, 0.02).normalize(); /* llega de abajo, en diagonal: en línea con el tubo parecían una sola pieza */ const qb = punta.clone().add(V3(dist + 0.012, -0.010 - 0.5 * dist, 0)).addScaledVector(yb, -0.190); orientar(suyo, qb, yb, [0.50, 0.80, 0.30]); suyo.rotateX(0.10 * Math.sin(du * 40) * Math.exp(-du * 9)); const v = c.traerSuegra(); v.raiz.position.set(1.22, ALTO, 0); v.raiz.rotation.y = -0.20; v.raiz.updateMatrixWorld(true); const l = v.g.worldToLocal(qb.clone().addScaledVector(yb, 0.045)); v.actuar({ patas: DE_PIE, inclina: [0.05, 0], gira: [0.15, -0.2, 0], gesto: GESTOS.concentrado, der: { tipo: 'yemas', punta: l.toArray(), dedos: [-0.80, 0.34, 0.45], palma: [0.30, -0.62, -0.60], codo: [-0.7, -0.8, 0.1] }, izq: CAIDA[1] });
    if (du < 0.17) { rayas.visible = true; rayas.position.copy(punta).add(V3(0, 0.0, 0.03)); rayas.quaternion.copy(cam.quaternion); rayas.position.y += 0.015; rayas.scale.setScalar(0.090 * (0.8 + 1.2 * du)); }
    const db = t - T.dentro + 0.05; if (db > 0 && db < 0.6) { brillo.visible = true; brillo.position.set(Q.x + 0.01, Q.y + 0.022, Q.z + 0.056); brillo.quaternion.copy(cam.quaternion); brillo.rotateZ(db * 1.4); brillo.scale.setScalar(0.050 * Math.sin(Math.PI * lim(db / 0.6)) + 1e-4); }
  }
  if (k) m.marcarBoca(false); m.subtitulo(ID, t);
} };
/** Por dónde cae el chorizo: de la boquilla a la paleta (0) o a lo largo de las cerdas (1). */
function camino(x, cual) { const s = x.sale; const d = s.clone().addScaledVector(x.Y, 0.022); return cual ? [s, d, V3(0.105, 1.120, 0.452), V3(0.083, 1.101, 0.456), V3(0.060, 1.104, 0.456), V3(0.045, 1.110, 0.456)] : [s, d, V3(0.105, 1.115, 0.450), V3(0.075, 1.083, 0.465), V3(0.100, 1.083, 0.495), V3(0.140, 1.087, 0.475), V3(0.125, 1.096, 0.445), V3(0.092, 1.104, 0.460)]; }
function pintarFuera(t, c) { const v = c.traerPintor(); v.raiz.position.set(PIN[0], ALTO, PIN[2]); v.raiz.rotation.y = 0.95; const pi = Math.sin((t - T.ves) * 11) * S(t, T.ves - 0.2, T.ves); caba.visible = true; caba.position.set(PIN[0] + 0.78, 0, PIN[2] + 0.12); caba.rotation.y = -0.12; v.raiz.updateMatrixWorld(true); const q = V3(PIN[0] + 0.52, 1.36 + 0.07 * pi, PIN[2] + 0.36); const Y = V3(0.80, 0.10, -0.55).normalize(); orientar(pincel, q, Y, [0, 0, 1]); const l = v.g.worldToLocal(q.clone()); const d = Y.clone().transformDirection(v.g.matrixWorld.clone().invert()); const pp = v.g.localToWorld(V3(0.27, 0.70, 0.36)); pal.visible = true; pal.position.copy(pp); pal.rotation.set(0.55, 0.6, 0.10); v.actuar({ patas: DE_PIE, inclina: [0.02, 0.02 * pi], gira: [0, -0.15, 0.04 * pi], gesto: GESTOS.feliz, der: { tipo: 'yemas', punta: l.toArray(), dedos: [d.x, d.y + 0.1, d.z], palma: [0.30, -0.70, -0.40], codo: [-0.9, -0.6, 0.1] }, izq: { en: [0.27, 0.665, 0.27], dedos: [-0.15, 0.15, 1], palma: [0, 1, -0.15], codo: [0.9, -0.7, 0], pose: 'ofrecer' } }); }
