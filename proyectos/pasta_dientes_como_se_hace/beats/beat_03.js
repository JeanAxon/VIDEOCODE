// Beat 3 · Tapón de brea: el hoyo tiembla con el aire → alud de carne → manos con brea → tapón con fibras.
import * as THREE from 'three';
import { crearMaterialToon as toon } from '@motor/materiales.js';
import { mez, lim, suave, azar, V3, bola, crearTubo } from '@libreria/piezas3d/index.js';
import { mundo, palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { sinTinta, plano } from '../utileria/tinta.js';

const ID = 'beat_03'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID);
const T = { pero: P('Pero'), abierto: P('abierto'), cada: P('cada'), bocado: P('bocado'), mete: P('mete'), ahi: P('ahí'), por: P('Por'), rellenas: P('rellenas'), brea: P('brea'), fibras: P('fibras'), planta: P('planta') };
export const planos = [
  { t: 0, tipo: 'DETALLE_HEROE', de: [[1.3, 4.6, 5.3], [0.05, 0.75, 0.1]], a: [[0.5, 5.1, 4.6], [0.03, 0.72, 0.15]], fov: 40 },
  { t: T.cada - 0.04, tipo: 'RAS_DE_DIENTES', de: [[-2.3, 3.0, 7.0], [0.05, 1.15, 0]], a: [[-1.5, 3.5, 5.8], [0.05, 0.95, 0.1]], fov: 42 },
  { t: T.por, tipo: 'DETALLE_MANOS', de: [[0.10, 1.14, 1.68], [0, 0.93, 0.38]], a: [[0.08, 1.11, 1.60], [0, 0.93, 0.38]], fov: 32 },
  { t: T.brea, tipo: 'DETALLE_HEROE', de: [[-1.5, 4.5, 6.3], [0.05, 0.95, 0.1]], a: [[-1.0, 4.4, 5.6], [0.05, 0.85, 0.1]], fov: 40 },
];
let hilos = null; let bolita = null; let pegotes = null; let brillos = null;
/** Hebras de la brea: nacen repartidas en la bola de una mano y se juntan en los dedos de la otra, como chicle. de y a = dónde sale de cada mano, cae = cuánto cuelga, x = dónde está lo más fino, r = [en la bola, en lo más fino, en los dedos]. */
const HEBRAS = [
  { de: [0.010, 0.010, 0.010], a: [0, -0.004, 0.006], cae: 0.016, x: 0.62, r: [0.024, 0.0030, 0.013], grumo: 0.30 },
  { de: [0.026, -0.006, 0.012], a: [0.004, -0.012, 0.008], cae: 0.046, x: 0.55, r: [0.013, 0.0012, 0.007], grumo: 0.72 },
  { de: [-0.012, 0.022, 0.010], a: [-0.006, 0.002, 0.010], cae: 0.004, x: 0.50, r: [0.013, 0.0011, 0.007], grumo: 0.40 },
  { de: [0.028, -0.018, 0.016], a: [0.010, -0.014, 0.006], cae: 0.080, x: 0.58, r: [0.010, 0.0010, 0.006], grumo: 0.44 },
];
/** Goterones que cuelgan de la bola y de los dedos: [u a lo largo, largo, grosor del hilo, grosor de la gota]. */
const GOTAS = [[0.02, 0.100, 0.0022, 0.010], [0.13, 0.062, 0.0018, 0.0075], [0.97, 0.050, 0.0016, 0.0070]];
function crearBrea() {
  const mb = toon('#1d1815'); const luz = plano('#aab2c2'); bolita = new THREE.Group(); bolita.add(bola(0.043, mb, 0, 0, 0, 1, 0.92, 0.95), sinTinta(bola(0.010, luz, -0.013, 0.022, 0.033, 1.5, 0.8, 0.5)));
  hilos = [...HEBRAS, ...GOTAS].map((_, n) => crearTubo(mb, { seg: n < 4 ? 40 : 18, lados: n ? 10 : 20 }));
  /* restos: un bulto desigual en cada mano y pegotes sobre las yemas */
  const lista = [[[0.006, 0.000, 0.008], 0.040, 1.05, 0.88, 0.85], [[-0.016, -0.012, 0.014], 0.026, 1.2, 0.9, 0.8], [[0.026, 0.012, 0.010], 0.022, 1, 1, 0.9]];
  const otra = [[[0, 0, 0.006], 0.0165, 1.1, 0.95, 0.9]];
  pegotes = [lista, otra].map((L) => { const g = new THREE.Group(); for (const [p, r, a, b, c] of L) g.add(bola(r, mb, ...p, a, b, c)); const [q, r] = L[0]; /* brillo de brea fresca */ g.add(sinTinta(bola(r * 0.24, luz, q[0] - r * 0.36, q[1] + r * 0.42, q[2] + r * 0.66, 1.7, 0.7, 0.4)), sinTinta(bola(r * 0.09, luz, q[0] + r * 0.12, q[1] + r * 0.50, q[2] + r * 0.66, 1, 1, 0.4))); return g; });
  brillos = [0, 1, 2].map(() => sinTinta(crearTubo(luz, { seg: 12, lados: 8 }))); return [bolita, ...hilos, ...pegotes, ...brillos];
}
function estirar(A, Z, sep, t) {
  const eje = (h, v) => { const x = v < h.x ? 0.5 * (v / h.x) : 0.5 + 0.5 * ((v - h.x) / (1 - h.x)); return A.clone().add(V3(...h.de)).lerp(Z.clone().add(V3(...h.a)), v).add(V3(0, -h.cae * sep * Math.sin(Math.PI * x) ** 1.3, 0)); };
  HEBRAS.forEach((h, n) => { const U = [0, 0.08, 0.18, 0.30, 0.42, 0.54, 0.66, 0.78, 0.90, 1]; hilos[n].visible = n === 0 || sep > 0.12 * n;
    const R = U.map((v) => { const lado = v < h.x ? h.r[0] : h.r[2]; const k = v < h.x ? 1 - v / h.x : (v - h.x) / (1 - h.x); const fino = mez(lado, h.r[1], sep); return fino + (lado - fino) * k ** 2.2 + (n ? 0.0016 : 0.0040) * sep * Math.exp(-(((v - h.grumo) / 0.055) ** 2)) + (n ? 0.0001 : 0.0006) * Math.sin(v * 31 + n * 2); }); hilos[n].poner(U.map((v) => eje(h, v)), R); });
  GOTAS.forEach(([u, largo, fino, gordo], n) => { const h = hilos[4 + n]; const k = lim((sep - 0.25 - 0.1 * n) / 0.6); h.visible = k > 0; if (!h.visible) return; const p = eje(HEBRAS[0], u); const L = largo * k; const vaiven = 0.004 * Math.sin(t * 9 + n * 2); h.poner([p, p.clone().add(V3(vaiven * 0.4, -L * 0.5, 0.004)), p.clone().add(V3(vaiven, -L * 0.82, 0.004)), p.clone().add(V3(vaiven, -L, 0.004))], [fino * 4, fino * 0.75, gordo * 0.62, gordo]); });
  pegotes[0].visible = pegotes[1].visible = true; pegotes[0].position.copy(A); pegotes[1].position.copy(Z);
  [[0.24, 0.40], [0.46, 0.54], [0.82, 0.90]].forEach(([a, b], n) => { brillos[n].visible = true; brillos[n].poner([a, (a + b) / 2, b].map((v) => eje(HEBRAS[0], v).add(V3(0, 0.003, mez(0.016, 0.0085, sep)))), [0.0010, [0.0020, 0.0011, 0.0014][n], 0.0008]); });
}
export default { id: ID, duracion: FIN, preparar() { const m = mundo(); if (!hilos) m.brea.add(...crearBrea()); }, actualizar(ctx, t) {
  const m = mundo(); const B = m.boca; let i = 0; while (i < 3 && t >= planos[i + 1].t) i += 1; let sac = 0;
  if (i === 2) {
    m.lugar('bosque'); m.brea.visible = true; const rueda = 1 - S(t, T.rellenas - 0.12, T.rellenas + 0.02); const sep = S(t, T.rellenas - 0.04, T.rellenas + 0.42); const w = 0.030 + 0.060 * sep; const gi = 0.018 * Math.sin((t - T.por) * 24) * rueda; const C = V3(0, 0.90, 0.43);
    const pd = [C.x - w, C.y + gi - 0.055 * sep, C.z]; const pi = [C.x + w, C.y - gi + 0.085 * sep, C.z];
    m.p.posar({ inclina: [0.10, 0], gira: [0.30, 0, 0], gesto: GESTOS.concentrado, der: { tipo: 'yemas', punta: pd, dedos: [0.40, -0.45, 0.80], palma: [0.90, 0.05, 0.15], codo: [-1, -0.5, -0.3] }, izq: { libre: { tipo: 'yemas', punta: pi, dedos: [-0.40, -0.45, 0.80], palma: [-0.90, 0.05, 0.15], codo: [1, -0.5, -0.3] } } });
    bolita.visible = sep < 0.12; bolita.position.copy(C).add(V3(0, 0, 0.008)); bolita.rotation.z = gi * 20; [...hilos, ...pegotes, ...brillos].forEach((h) => { h.visible = false; }); if (!bolita.visible) estirar(V3(...pd), V3(...pi), sep, t);
  } else {
    m.lugar('boca'); B.malo.poner({ hoyo: 1, podrido: 0 });
    if (i === 0) { const k = S(t, T.pero, T.pero + 0.1) * (1 - S(t, 1.35, 1.6)); B.malo.rotation.z = 0.030 * k * Math.sin(t * 46); B.malo.position.x = 0.018 * k * Math.sin(t * 39); B.ponerAire((t - T.abierto + 0.28) / 0.95); }
    if (i === 1) {
      const baja = S(t, T.mete - 0.15, T.mete + 0.10) * (1 - S(t, T.ahi + 0.25, T.ahi + 0.6)); B.arriba.position.y = mez(5.2, 3.25, baja); sac = 0.05 * Math.max(0, 1 - Math.abs(t - T.mete - 0.12) / 0.2);
      B.trozos.forEach((o, n) => { const t0 = T.cada + 0.02 + n * 0.055; const q = t - t0; o.visible = q > 0; if (q <= 0) return; const e = n === 0 ? 0.40 : 0.30 + 0.24 * azar(n + 3); const cx = n === 0 ? 0 : (n % 2 ? 1 : -1) * (0.55 + 1.7 * azar(n + 11)); const cz = n === 0 ? 0.26 : -0.35 + 1.0 * azar(n + 17); const piso = n === 0 ? 1.42 : 1.05 + e * 0.75; const y = Math.max(piso, 5.4 - 9.5 * q * q); const cayo = Math.sqrt((5.4 - piso) / 9.5); const d = Math.max(0, q - cayo); const bote = 0.32 * Math.abs(Math.sin(Math.min(Math.PI, d * 11))) * Math.exp(-d * 4);
        const mete = n === 0 ? S(t, T.mete, T.ahi + 0.05) : 0; const aplana = n === 0 ? 0 : baja * 0.35; o.position.set(cx, y + bote - mete * 0.52 - aplana * e * 0.5, cz); if (n > 0 && d > 0.75) { const r = d - 0.75; o.position.x += Math.sign(cx) * r * 0.5; o.position.z += r * (cz > 0.1 ? 1.1 : -0.8); if (Math.abs(o.position.z) > 0.85) o.position.y -= (Math.abs(o.position.z) - 0.85) * 2.6; }
        o.scale.set(e * (1 + aplana * 0.4) * (1 - 0.08 * mete), e * (0.9 - aplana), e * (1 - 0.08 * mete)); o.rotation.set(Math.min(q, cayo) * 6 + n, n * 2, Math.min(q, cayo) * 4); });
    }
    if (i === 3) {
      const mete = S(t, T.brea, T.brea + 0.36); const sube = S(t, T.brea + 0.42, T.brea + 0.72); const aprieta = S(t, T.planta - 0.14, T.planta + 0.10); const sale = S(t, T.planta + 0.30, T.planta + 0.70);
      B.ponerTapon(mez(0, 0.45, S(t, T.brea + 0.28, T.brea + 0.44)) + 0.55 * aprieta, mez(2.4, 0, mete)); B.ponerFibras([T.fibras - 0.10, T.fibras + 0.05, T.fibras + 0.20].map((q) => (t - q) / 0.20), aprieta);
      const alto = aprieta > 0 ? mez(mez(2.6, 0.17, aprieta), 3.4, sale) : mez(mez(2.75, 0.42, mete), 3.2, sube); B.ponerDedo(V3(0.02, 0.98 + alto, 0.28)); sac = 0.03 * Math.max(0, 1 - Math.abs(t - T.planta - 0.1) / 0.18);
    }
  }
  m.camara(t, planos, FIN, sac); if (i === 2) m.bosque.acomodar('sentado', t, m.base.camara); m.marcarBoca(false); m.subtitulo(ID, t);
} };
