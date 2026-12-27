// Beat 6 · Conchas quemadas: granos con picos → surcos y virutas → gira y es romano → ostras al fuego que se vuelven polvo.
import * as THREE from 'three';
import { V3, mez, azar, lim } from '@libreria/piezas3d/index.js';
import { palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { epocas, actuar, empuñar, alinear, CAIDA, DE_PIE, ALTO } from '../utileria/epocas.js';
import { crearPatio, crearMazo } from '../utileria/patio_egipcio.js';
import { crearTerraza, BRASERO } from '../utileria/terraza_romana.js';
import { crearRaspado, SURCOS } from '../utileria/boca_aspera.js';
import { PASO } from '../utileria/diente_gigante.js';

const ID = 'beat_06'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID); const X = -PASO;
const T = { esa: P('esa'), aspera: P('áspera'), tambien: P('también'), raspa: P('raspa'), diente: P('diente'), entonces: P('Entonces'), vuelves: P('vuelves'), romano: P('romano'), pruebas: P('pruebas'), conchas: P('conchas'), ostra: P('ostra'), quemadas: P('quemadas') };
export const planos = [
  { t: 0, tipo: 'DETALLE_HEROE', de: [[X + 0.9, 4.5, 5.6], [X + 0.22, 0.86, 0.1]], a: [[X + 0.55, 4.2, 5.0], [X + 0.12, 0.82, 0.12]], fov: 40 },
  { t: T.tambien, tipo: 'DETALLE_RAS', de: [[X + 1.55, 5.00, 4.35], [X + 0.06, 0.74, 0.26]], a: [[X + 1.05, 4.70, 4.00], [X + 0.03, 0.74, 0.28]], fov: 40 },
  { t: T.entonces, tipo: 'PG_ESTABLECIMIENTO', de: [[0.30, 1.45, 4.90], [0, 1.02, 0.55]], a: [[0.22, 1.42, 4.55], [0, 1.06, 0.55]], fov: 34 },
  { t: T.pruebas, tipo: 'DETALLE_MESA', de: [[0.34, 1.86, 1.62], [0.01, 0.955, 0.585]], a: [[0.22, 1.72, 1.45], [0.0, 0.965, 0.58]], fov: 34 },
];
let mazo; let ras;
export default { id: ID, duracion: FIN, perezoso: true, preparar() { const e = epocas(); e.lugar('patio', crearPatio); e.lugar('terraza', crearTerraza); if (!mazo) mazo = e.llevar(crearMazo()); if (!ras) { ras = crearRaspado(); ras.g.visible = false; const q = new THREE.Group(); q.add(ras.g); e.m.boca.g.add(q); ras.sano = e.m.boca.g.children.find((o) => o.superficie && Math.abs(o.position.x + PASO) < 0.01); const antes = e.m.lugar; e.m.lugar = (c) => { ras.g.visible = false; ras.sano.visible = true; antes(c); }; } }, actualizar(ctx, t) {
  const e = epocas(); const { m, p } = e; const cam = m.base.camara; let k = 0; while (k < 3 && t >= planos[k + 1].t) k += 1; ras.g.visible = false; ras.sano.visible = true;
  if (k < 2) {
    e.boca(); ras.g.visible = true; ras.sano.visible = false; const B = m.boca; B.malo.poner({ hoyo: 1, podrido: 0 }); B.ponerTapon(1); B.ponerFibras([1, 1, 1], 1); B.vecino.poner({ hoyo: 1, podrido: 1, mancha: 1 });
    const temb = k ? 0.018 * S(t, T.raspa - 0.1, T.raspa) * (1 - S(t, T.entonces - 0.25, T.entonces)) : 0; m.camara(t, planos, FIN, temb);
    if (k === 0) { ras.rayar([0, 0, 0]);
      /* seis granos entran rodando desde la izquierda y dan tumbos sobre el esmalte */
      const meta = [[-0.42, 0.42], [0.10, -0.10], [0.42, 0.40], [-0.10, 0.62], [-0.50, -0.25], [0.55, -0.30]]; ras.granos.forEach((q, i) => { const r = q.userData.r; q.scale.setScalar(r); const t0 = -0.25 + i * 0.13; const u = lim((t - t0) / 0.95); const e2 = 1 - (1 - u) ** 2.2; const rueda = 0.10 * S(t, T.aspera - 0.25, T.tambien) * Math.sin(i + 1); const x = mez(-3.6 - 0.4 * azar(i), meta[i][0] + rueda, e2); const z = mez(meta[i][1] + 0.5, meta[i][1], e2); const suelo = Math.abs(x) < 0.90 ? ras.alt(x, z) : 0.55; const salto = Math.abs(Math.cos(u * 7.8 + i)) * 1.1 * (1 - u) ** 1.3; q.visible = u > 0; q.position.set(X + x, suelo + r * 0.80 + salto, z); q.rotation.set(0.6 * i + rueda * 9, i, -(x * 1.0) / (r * 0.9)); }); ras.virutas.forEach((v) => { v.visible = false; });
    } else {
      /* cada grano ara su surco: primero el del centro, luego los de los lados */
      const K = [S(t, T.raspa - 0.02, T.diente + 0.02), S(t, T.tambien - 0.02, T.raspa + 0.22), S(t, T.raspa + 0.22, T.diente + 0.30)].map((v) => 0.97 * v); ras.rayar(K); const quien = [2, 0, 4];
      ras.granos.forEach((q, i) => { const j = quien.indexOf(i); if (j < 0) { q.visible = false; return; } const s = K[j]; const r = q.userData.r * 0.62; q.scale.setScalar(r); const c = ras.enSurco(j, s); q.visible = true; q.position.set(c.x, c.y + r * 0.62 - SURCOS[j][4] * 0.4, c.z + 0.10); q.rotation.set(s * 4.4 + 0.10 * Math.sin(t * 50 + i), 0.4 * i, 0.12 * Math.sin(t * 43 + j)); });
      ras.virutas.forEach((v, i) => { const j = i % 3; const nace = mez(T.tambien + 0.12, T.entonces - 0.25, i / ras.virutas.length); const s = t - nace; v.visible = s > 0 && s < 0.66; if (!v.visible) return; const c = ras.enSurco(j, lim(K[j] - s * 0.5)); const lado = i % 2 ? 1 : -1; v.position.set(c.x + lado * (0.08 + (0.4 + 0.5 * azar(i)) * s), c.y + 0.05 + 1.9 * s - 2.9 * s * s, c.z + 0.05 + 0.35 * s); v.rotation.set(i + s * 5, i * 2, s * 6 * lado); v.scale.setScalar(0.85 * lim(s / 0.10)); });
    }
    m.marcarBoca(false);
  } else if (k === 2) {
    /* dos vueltas; a mitad de la segunda cambian ropa y muro */
    const u = S(t, T.vuelves - 0.45, T.romano + 0.30); const cambio = u > 0.5; const giro = u * Math.PI * 4; e.entrar(cambio ? 'terraza' : 'patio', cambio ? 'toga' : 'lino_pie', { pie: true, giro, en: [0, 0, 0.55] }); m.camara(t, planos, FIN); const vuela = Math.sin(Math.PI * u); const pose = S(t, T.romano + 0.12, T.romano + 0.40);
    const gesto = mezclar(GESTOS.feliz, GESTOS.sonrisa, Math.max(0.2, pose)); const ab = (s) => ({ a: CAIDA[s > 0 ? 1 : 0], b: { en: [s * 0.60, 0.83, 0.06], dedos: [s * 0.95, 0.10, 0.12], palma: [0, -1, 0.1], codo: [s * 0.4, -0.9, -0.2], pose: 'abierta' }, k: vuela });
    const luce = { en: [-0.30, 0.66, 0.20], dedos: [0.86, -0.10, 0.42], palma: [0.35, -0.2, -0.9], codo: [-1, -0.1, -0.3], pose: 'relajada' };
    actuar(p, { patas: DE_PIE, inclina: [0, 0], gira: [0, 0.10 * pose, -0.06 * pose], gesto, der: pose > 0 ? { a: CAIDA[0], b: luce, k: pose } : ab(-1), izq: ab(1) }); e.hilera(gesto);
    (cambio ? e.lugares.terraza : e.lugares.patio).acomodar(cam);
    e.soplo.poner(lim((t - (T.vuelves + T.romano) / 2 + 0.30) / 0.80), cam, { en: [0, 0.85, 0.95], abre: 0.72, tam: 0.12, tonos: ['#fff3cf', '#ecd08e'], sem: 4 }); m.marcarBoca(true);
  } else {
    e.entrar('terraza', 'toga', { pie: true }); m.camara(t, planos, FIN); const ter = e.lugares.terraza; ter.acomodar(cam, { conMesa: true });
    /* el mazo baja en «quemadas» y toca tres conchas seguidas */
    const g = [T.quemadas - 0.05, T.quemadas + 0.24, T.quemadas + 0.50]; const sitios = [2, 0, 1].map((n) => ter.conchas[n].o.position); const w = BRASERO; const punto = (n) => V3(w.x + sitios[n].x, 0.91 + sitios[n].y + 0.02, w.z + sitios[n].z); let q = punto(0); if (t > g[0]) q = punto(0).lerp(punto(1), S(t, g[0] + 0.06, g[1])); if (t > g[1]) q = punto(1).lerp(punto(2), S(t, g[1] + 0.06, g[2])); let alto = 0.17 * (1 - S(t, g[0] - 0.42, g[0])); for (const [a, b] of [[g[0], g[1]], [g[1], g[2]]]) if (t > a && t < b) alto = 0.055 * Math.sin((Math.PI * (t - a)) / (b - a)); q.y += alto + 0.03; const A = V3(-0.42, 0.82, -0.28).normalize(); const agarre = q.clone().addScaledVector(A, 0.20); agarre.y -= ALTO;
    actuar(p, { patas: DE_PIE, inclina: [0.14, 0], gira: [0.30, 0, 0], gesto: GESTOS.concentrado, der: empuñar(0, agarre.toArray(), A.toArray(), [0.85, 0.35, 0.2], [-0.9, -0.3, -0.2]), izq: { en: [0.40, 0.605, 0.46], dedos: [-0.55, -0.08, 0.83], palma: [-0.05, -1, -0.08], codo: [0.9, -0.2, -0.1], pose: 'apoyada' } }); alinear(mazo, agarre.clone().add(V3(-0.020, -0.008, -0.004)), A);
    const des = [1, 2, 0].map((n) => S(t, g[n] - 0.02, g[n] + 0.22)); ter.quemar(S(t, T.conchas + 0.25, T.ostra + 0.35), [des[0], des[1], des[2], 0], t);
    e.soplo.poner(lim((t - g[0]) / 0.9), cam, { en: [w.x, 1.08, w.z + 0.05], dir: [0, 0.08, 0], abre: 0.20, tam: 0.036, tonos: ['#ffffff', '#dcd8d2'], sem: 9 }); m.marcarBoca(false);
  }
  m.subtitulo(ID, t);
} };
