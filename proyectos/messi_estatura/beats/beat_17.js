// Beat 17 · «Pero un cuerpo tan grande pesa y los años le pasaron factura. Hoy se le ve menos ágil y más tosco al moverse.»
// ESTADO: animado. Se compara con él mismo de joven (dibujo de tiza clara): esfuerzo, no burla.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, curva } from '../utileria/animar.js';
import { estadio, hierba } from '../utileria/lugares2.js';
import { encuadra } from '../utileria/encuadre.js';
import { entrar, cara, marcasDe } from '../utileria/escena.js';
import { cristiano, cristianoJoven } from '../utileria/cristiano.js';
import { corre } from '../utileria/futbol.js';
import { lim, mez } from '../utileria/base3d.js';
import { mezPose, secuencia, viva } from '../utileria/mover.js';
import { apoya, curvada, pasoDe, recta, reubica, trota } from '../utileria/carrera.js';
import { abiertos, cono, salpica, huellas } from '../utileria/tanda4.js';

const w = palabras('beat_17');
export const PASO = [{ d: 0.30, l: 0.07 }, { d: -0.34, l: 0.07, y: 0.16, punta: 0.9 }];
const esfuerzo = cara('valiente', { aprieta: 0.8, enojo: 0.45, pena: 0.35, abre: 0.84 });

export const beat17 = armarBeat({
  id: 'beat_17', ambiente: 0.32,
  rotulos: [{ texto: 'LA FACTURA', a: w('años') - 0.06, y: 140, px: 96, color: '#ffd23f' }, { texto: 'MÁS PESO|QUE FRENAR', de: w('menos') - 0.04, a: w('tosco') - 0.06, y: 140, px: 78, color: '#ffd23f' }, { texto: 'HOY', de: w('Hoy') - 0.04, a: w('tosco') - 0.06, x: 112, y: 832, px: 36, color: '#ffffff', fondo: '#c93a34' }, { texto: 'JOVEN', de: w('Hoy') - 0.04, a: w('tosco') - 0.06, x: 262, y: 832, px: 36, color: '#14202a', fondo: '#ffd9cf' }],
  construir(ctx, { grupo }) {
    const sets = { estadio: estadio({ hojas: [-5, 5, -5, 8] }) }; grupo.add(sets.estadio); const cris = cristiano(); const joven = cristianoJoven(); const marca = cono(); const pasto = salpica(); const mata = hierba([-0.75, 0.75, 0.45, 1.0], 5200, '#58a84c', { alto: 1.5 });
    const hHoy = huellas('#c93a34', { radio: 1.10, paso: 0.44, largo: 1.0 }); const hJoven = huellas('#ffd9cf', { radio: 0.50, paso: 0.50, largo: 1.0 });
    return { sets, cris, joven, marca, pasto, mata, hHoy, hJoven, actores: [cris, joven, marca, pasto, mata, hHoy, hJoven], marcas: marcasDe([cris]) };
  },
  planos: [
    { tipo: 'PD', en: 'Pero', montar(e, camara, t) {
      /* cae del salto: las botas se hunden, salta césped y las piernas aguantan el peso */
      const { cris, pasto, mata } = e; entrar(e, 'estadio', [cris, pasto, mata]); const G = 0.17; const v = Math.max(0, t - G); const h = t < G ? 0.80 * (1 - (t / G) ** 2) : 0; const hunde = curva(v / 0.16) * (1 - 0.42 * curva((v - 0.24) / 0.55)); const q = corre(cris, { x: 0, z: 0.45, r: 0.45, baja: mez(0.08, 0.30, hunde), inclina: 0.16 + 0.18 * hunde, pies: [{ d: 0.02, l: 0.14, punta: 0.45 * lim(h * 2) }, { d: 0.06, l: 0.14, punta: 0.45 * lim(h * 2) }], cara: esfuerzo });
      q.pos[1] += h; for (const f of q.pies) f[1] += h; cris.posar(q); pasto.en(0, 0.6, lim(v / 0.95), 1.5); camara([0, 0.62, 3.75], [0, 0.55, 0.5], 34, { sube: 215 });
    } },
    { tipo: 'PG', en: 'grande', montar(e, camara, t) {
      /* corre hacia el cono; su sombra joven se despega y se adelanta */
      const { cris, joven, marca } = e; entrar(e, 'estadio', [cris, joven, marca]); const T = 1.72; marca.position.set(1.55, 0, 0.75); const L = pasoDe(cris) * 0.92; const s0 = apoya(L, 'I'); const sc = 1.45 * (t - T); const corren = { L, cabeza: [-0.10, -0.20, 0] };
      cris.posar(trota(cris, { ...corren, via: recta(-0.95, 0.6, 1.20, s0), s: s0 + sc, baja: 0.10, inclina: 0.20, patada: 0.22, cara: esfuerzo })); joven.posar(trota(joven, { ...corren, via: recta(-0.95, 0.05, 1.20, s0), s: s0 + sc + 1.55 * curva((t - 1.10) / 0.66) + 0.8 * Math.max(0, t - 1.70), baja: 0.06, inclina: 0.20, patada: 0.30 }));
      encuadra(camara, { zs: 0.6, alto: 3.62, techo: 235, suelo: 828, y: 1.62 });
    } },
    { tipo: 'PM', en: 'años', montar(e, camara, t) {
      /* la sombra joven rodea el cono cerrada y ligera; él todavía llega */
      const { cris, joven, marca } = e; entrar(e, 'estadio', [cris, joven, marca]); const T = 2.62; marca.position.set(0.36, 0, 0.48); const L = pasoDe(cris) * 0.92; const s0 = apoya(L, 'I');
      cris.posar(trota(cris, { via: recta(-0.95, 0.15, 1.10, s0), s: s0 + 1.35 * (t - T), L, baja: 0.12, inclina: 0.16, patada: 0.20, cabeza: [-0.05, -0.25, 0], cara: esfuerzo })); const Lj = pasoDe(joven) * 0.70; const sj = apoya(Lj, 'D'); const u = t - T; joven.posar(trota(joven, { via: curvada(1.08, 0.48, sj, (d) => mez(1.5, -1.65, lim((d + 1.05) / 2.1))), s: sj + 2.3 * u, L: Lj, baja: 0.12, inclina: 0.16, patada: 0.24, lado: 0.24, cabeza: [0, 0.2, 0] }));
      encuadra(camara, { zs: 0.6, alto: 3.45, techo: 200, suelo: 806, y: 1.62 });
    } },
    { tipo: 'PD', en: 'factura', montar(e, camara, t) {
      /* clava la bota: el pie se queda y el tronco sigue un poco más */
      const { cris, marca, pasto } = e; entrar(e, 'estadio', [cris, marca, pasto]); const G = w('factura') + 0.10; marca.position.set(0.98, 0, 0.35); const P = { r: 1.15, delante: 'I', cabeza: [-0.2, 0, 0], cara: esfuerzo };
      const b1 = corre(cris, { ...P, x: -0.40, z: 0.5, baja: 0.20, inclina: 0.42, pies: [{ d: 0.42, l: 0.08, punta: -0.10 }, { d: -0.30, l: 0.10, y: 0.06, punta: 0.8 }] }); const b0 = corre(cris, { ...P, x: -0.86, z: 0.30, baja: 0.08, inclina: 0.24, pies: [{ d: 0.46, l: 0.08, y: 0.14, punta: -0.18 }, { d: -0.22, l: 0.10, y: 0.03, punta: 0.6 }] }); const b2 = { ...b1, pos: [b1.pos[0] + 0.20, b1.pos[1] - 0.10, b1.pos[2] + 0.07], inclina: 0.58, pies: b1.pies.map((f, i) => (i ? f : [f[0], f[1], f[2], f[3], 0])) }; const b3 = { ...b2, pos: [b1.pos[0] + 0.05, b1.pos[1] - 0.02, b1.pos[2] + 0.02], inclina: 0.36 };
      cris.posar(t < G ? mezPose(cris, b0, b1, lim((t - G + 0.18) / 0.18)) : secuencia(cris, t, b1, [[G, 0.34, b2], [G + 0.36, 0.55, b3]])); pasto.en(0.36, 0.65, lim((t - G) / 0.95), 0.9); camara([0.10, 0.95, 5.0], [0.10, 0.90, 0.5], 34, { sube: 285 });
    } },
    { tipo: 'CEN', en: 'Hoy', montar(e, camara, t) {
      /* la joven termina antes; la de hoy va más ancha y necesita más pasos */
      const { marca, hHoy, hJoven } = e; entrar(e, 'estadio', [marca, hHoy, hJoven]); const T = w('Hoy') - 0.06; marca.position.set(0, 0, 0); hJoven.hasta((t - T) / 0.85 + 0.12); hHoy.hasta((t - T) / 1.36 + 0.08); camara([0, 9.4, 2.4], [0, 0, 0.18], 34, { sube: 64 });
    } },
    { tipo: 'PG', en: ['más', 1], montar(e, camara, t) {
      /* carga las dos piernas, empuja y completa el giro; la sombra ya se va */
      const { cris, joven, marca, pasto } = e; entrar(e, 'estadio', [cris, joven, marca, pasto]); const T = w('más') - 0.06; marca.position.set(-0.42, 0, 1.0); const P = { x: 0.70, z: 0.45, r: -0.55, pies: [{ d: 0.22, l: 0.14 }, { d: -0.20, l: 0.24, y: 0.03, punta: 0.5 }], ...abiertos(0.58, 0.22, 0.12), cabeza: [-0.10, 0.10, -0.10], cara: esfuerzo }; const q1 = corre(cris, { ...P, baja: 0.17, inclina: 0.24, lado: 0.16 }); const q0 = corre(cris, { ...P, x: 0.80, baja: 0.27, inclina: 0.36, lado: 0.26, cabeza: [-0.02, 0.10, -0.12] }); q0.pies = q1.pies; const q2 = corre(cris, { ...P, x: 0.38, z: 0.36, r: -0.95, baja: 0.09, inclina: 0.18, lado: 0.04, pies: [{ d: 0.26, l: 0.10 }, { d: -0.20, l: 0.12, y: 0.04, punta: 0.5 }], cabeza: [-0.10, 0.20, 0] });
      const E = w('tosco') + 0.16; cris.posar(t < E ? mezPose(cris, q0, q1, curva((t - T - 0.06) / 0.34)) : reubica(cris, q1, q2, lim((t - E) / 0.42), { primero: 1 })); const L = pasoDe(joven); const s0 = apoya(L, 'I'); joven.posar(trota(joven, { via: recta(-1.25, -0.5, -1.05, s0), s: s0 + 1.9 * (t - 6.05), L, baja: 0.06, inclina: 0.20 })); pasto.en(0.98, 0.35, lim((t - T) / 0.8), 0.8);
      encuadra(camara, { zs: 0.6, alto: 3.45, techo: 200, suelo: 818, y: 1.62 });
    } },
    { tipo: 'PP', en: 'moverse', montar(e, camara, t) {
      /* suelta el aire y levanta la cabeza */
      const { cris } = e; entrar(e, 'estadio', [cris]); const T = w('moverse') - 0.06; const base = { pos: [0, cris.alto, 0.6], giro: -0.22, inclina: 0.06, cabeza: [-0.10, 0.12, 0] }; cris.posar(base); const f = cris.punto('ojoI'); camara([0, f.y - 0.1, 4.1], [0, f.y - 0.1, 0.6], 34, { sube: 150 });
      const m0 = { ...base, pos: [0, cris.alto - 0.05, 0.6], inclina: 0.16, cabeza: [0.24, 0.05, -0.04], cara: cara('valiente', { aprieta: 0.7, pena: 0.35, abre: 0.70, mira: [0, -0.25] }) }; const m1 = { ...base, cara: cara('sereno', { boca: 0.10, abreBoca: 0.016, dientes: 0, ceja: 0.2, pena: 0.15 }) }; const q = secuencia(cris, t, m0, [[T + 0.05, 0.42, m1]]); const aire = Math.sin((t - T) * 8.5); cris.posar(viva({ ...q, pos: [0, q.pos[1] + 0.012 * aire, 0.6] }, t, { ojos: [T + 0.12], cuanto: 0.4 }));
    } },
  ],
});
