// Beat 18 · «En cambio Messi parece conservar casi la misma agilidad de siempre. Con treinta y nueve años completó más regates que nadie en el último Mundial.»
// ESTADO: animado. Mismo cono y mismo encuadre que el beat 17. «Casi»: las huellas no coinciden del todo.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, curva } from '../utileria/animar.js';
import { estadio } from '../utileria/lugares2.js';
import { balon as pelota } from '../utileria/objetos2.js';
import { encuadra } from '../utileria/encuadre.js';
import { persona, entrar, cara, marcasDe } from '../utileria/escena.js';
import { corre } from '../utileria/futbol.js';
import { lim, mez } from '../utileria/base3d.js';
import { secuencia, viva } from '../utileria/mover.js';
import { apoya, conduce, curvada, pasoDe, recta, reubica, rueda, trota } from '../utileria/carrera.js';
import { cono, salpica, huellas, planta, brazoAbierto } from '../utileria/tanda4.js';

const w = palabras('beat_18');
/** Vencido: se estiró hacia un lado y llegó tarde. s: hacia dónde de la pantalla. */
const vencido = (p, x, z, r, s) => corre(p, { x, z, r, baja: 0.17, inclina: 0.18, lado: -s * 0.26, pies: s > 0 ? [{ d: -0.10, l: 0.40, y: 0.05, punta: 0.35 }, { d: 0.10, l: 0.26 }] : [{ d: 0.10, l: 0.26 }, { d: -0.10, l: 0.40, y: 0.05, punta: 0.35 }], manoD: brazoAbierto(-1, 0.62, 0.30, 0.14), manoI: brazoAbierto(1, 0.62, 0.30, 0.14), cabeza: [0.10, 0, 0], cara: cara('extrano') });
/** Lo esperan de frente y se vence hacia el lado equivocado. T: cuándo termina de vencerse. mira: giro final de la cabeza. */
const seVence = (p, x, z, r, sg, t, T, mira) => { const p0 = corre(p, { x: x - sg * 0.26, z: z - 0.05, r, baja: 0.10, inclina: 0.14, pies: [{ d: 0.04, l: 0.22 }, { d: 0, l: 0.22 }], manoD: brazoAbierto(-1, 0.58, 0.22, 0.16), manoI: brazoAbierto(1, 0.58, 0.22, 0.16), cabeza: [0.08, 0, 0], cara: cara('valiente') }); const p1 = vencido(p, x, z, r, sg); const p2 = { ...p1, cabeza: [0.06, mira, 0] }; return viva(t < T ? reubica(p, p0, p1, lim((t - T + 0.40) / 0.40), { primero: sg > 0 ? 1 : 0 }) : secuencia(p, t, p1, [[T, 0.36, p2]]), t); };

export const beat18 = armarBeat({
  id: 'beat_18', ambiente: 0.32,
  rotulos: [{ texto: 'CASI IGUAL', de: w('casi') - 0.04, a: w('Con') - 0.43, y: 140, px: 96, color: '#ffd23f' }, { texto: '39 AÑOS', de: w('Con') - 0.04, a: w('más') - 0.06, y: 140, px: 104, color: '#ffd23f' }, { texto: 'HOY', de: w('casi') - 0.04, a: w('Con') - 0.43, x: 200, y: 832, px: 36, color: '#ffffff', fondo: '#2f7fb0' }, { texto: 'JOVEN', de: w('casi') - 0.04, a: w('Con') - 0.43, x: 350, y: 832, px: 36, color: '#14202a', fondo: '#e4f4ff' }],
  construir(ctx, { grupo }) {
    const sets = { estadio: estadio({ hojas: [-5, 5, -5, 8] }) }; grupo.add(sets.estadio); const [messi, joven, a, b, c] = ['messi_39', 'messi_joven', 'defensa_a', 'defensa_b', 'defensa_tercero'].map((q) => persona(q)); const marca = cono(); const pasto = salpica(); const balon = pelota(); const hHoy = huellas('#2f7fb0', { radio: 0.68, paso: 0.4545, largo: 1.0 }); const hJoven = huellas('#e4f4ff', { radio: 0.56, paso: 0.413, largo: 1.0 });
    return { sets, messi, joven, a, b, c, marca, pasto, balon, hHoy, hJoven, actores: [messi, joven, a, b, c, marca, pasto, balon, hHoy, hJoven], marcas: marcasDe([messi, a, b, c]) };
  },
  planos: [
    { tipo: 'PG', en: 'En', montar(e, camara, t) {
      /* misma prueba que el beat 17: aquí la sombra joven apenas se le adelanta */
      const { messi, joven, marca } = e; entrar(e, 'estadio', [messi, joven, marca]); marca.position.set(1.55, 0, 0.75); const L = pasoDe(messi) * 0.92; const s0 = apoya(L, 'I'); const s = s0 + 2.0 * (t - 0.66); const corren = { s, L, baja: 0.06, inclina: 0.18, patada: 0.30, cabeza: [-0.08, -0.20, 0] };
      messi.posar(trota(messi, { ...corren, via: recta(-0.55, 0.6, 1.20, s0), cara: cara('valiente') })); joven.posar(trota(joven, { ...corren, s: s + 0.10 * lim(t / 0.8), via: recta(0.36, 0.0, 1.20, s0) }));
      encuadra(camara, { zs: 0.6, alto: 3.62, techo: 235, suelo: 828, y: 1.62 });
    } },
    { tipo: 'PD', en: 'conservar', montar(e, camara, t) {
      /* pasos cortos y giro: los pies de los dos van a la vez */
      const { messi, joven, marca, pasto } = e; entrar(e, 'estadio', [messi, joven, marca, pasto]); const T = 1.66; marca.position.set(0.95, 0, 0.45); const L = pasoDe(messi) * 0.56; const s0 = apoya(L, 'I'); const u = t - T; const s = s0 + (u < 0 ? 1.5 * u : 1.1 * u); const gira = (d) => 0.95 - 0.9 * Math.max(-0.4, d); const pasos = { s, L, baja: 0.14, inclina: 0.22, patada: 0.16, lado: 0.08 };
      messi.posar(trota(messi, { ...pasos, via: curvada(-0.42, 0.70, s0, gira), cara: cara('valiente') })); joven.posar(trota(joven, { ...pasos, via: curvada(0.26, -0.25, s0, gira) })); pasto.en(-0.05, 0.95, lim((t - T + 0.12) / 0.7), 0.6); camara([0.10, 0.85, 5.0], [0.10, 0.80, 0.5], 34, { sube: 278 });
    } },
    { tipo: 'CEN', en: 'casi', montar(e, camara, t) {
      /* las dos huellas avanzan a la vez y casi se pisan */
      const { marca, hHoy, hJoven } = e; entrar(e, 'estadio', [marca, hHoy, hJoven]); const T = w('casi') - 0.06; marca.position.set(0, 0, 0); const k = (t - T) / 1.55; hJoven.hasta(k + 0.10); hHoy.hasta(k + 0.06); camara([0, 9.4, 2.4], [0, 0, 0.18], 34, { sube: 64 });
    } },
    { tipo: 'PM', en: 'Con', antes: 0.42, montar(e, camara, t) {
      /* mira al frente, asiente y sonríe */
      const { messi } = e; entrar(e, 'estadio', [messi]); const T = w('Con'); const base = { pos: [0, messi.alto, 0.6], giro: 0.28, cabeza: [-0.02, -0.18, 0] }; messi.posar(base); const f = messi.punto('ojoI'); camara([0, f.y - 0.1, 4.1], [0, f.y - 0.1, 0.6], 34, { sube: 130 });
      const m0 = { ...base, giro: 0.62, cabeza: [0.10, 0.20, 0], cara: cara('sereno', { mira: [0.1, -0.1] }) }; const m1 = { ...base, cara: cara('sereno', { boca: 0.35 }) }; const m2 = { ...base, inclina: -0.03, cabeza: [-0.06, -0.20, 0.05], cara: cara('sereno', { boca: 0.75, ceja: 0.30, abajo: 0.2 }) }; const A = w('años'); const q = secuencia(messi, t, m0, [[T - 0.30, 0.46, m1], [A, 0.36, m2]]); const si = 0.05 * Math.sin((t - A) * 11) * lim((t - A) / 0.1) * (1 - lim((t - A - 0.35) / 0.25)); messi.posar(viva({ ...q, cabeza: [q.cabeza[0] + si, q.cabeza[1], q.cabeza[2]] }, t, { ojos: [4.42, 5.50], cuanto: 0.6 }));
    } },
    { tipo: 'PG', en: 'más', montar(e, camara, t) {
      /* conduce entre el primero y el segundo, que se vencen hacia el lado equivocado */
      const { messi, a, b, balon } = e; entrar(e, 'estadio', [messi, a, b, balon]); const T = 6.22; const L = pasoDe(messi) * 0.92; const s0 = apoya(L, 'I'); const s = s0 + 1.9 * (t - T); const via = curvada(0.35, 1.0, s0, (d) => 0.75 + 0.35 * Math.max(-1, Math.min(1, -d))); const q = trota(messi, { via, s, L, baja: 0.09, inclina: 0.20, patada: 0.28, cabeza: [0, -0.25, 0], cara: cara('valiente') }); messi.posar(q); rueda(balon, via, s + conduce(s, L, { cerca: 0.96, suelta: 0.14, pie: 'I' }), 0.0);
      a.posar(seVence(a, -1.15, 0.10, 0.45, -1, t, 6.06, 0.55)); b.posar(seVence(b, 1.30, -1.60, -0.35, 1, t, 6.40, -0.10)); encuadra(camara, { x: 0.05 + 0.5 * (q.pos[0] - 0.35), zs: q.pos[2], alto: 3.45, techo: 200, suelo: 800, y: 1.7 });
    } },
    { tipo: 'PG', en: 'nadie', montar(e, camara, t) {
      /* pasa al tercero; la cámara retrocede delante de él por el mismo hueco y los tres quedan atrás */
      const { messi, a, b, c, balon } = e; entrar(e, 'estadio', [messi, a, b, c, balon]); const T = 7.24; const L = pasoDe(messi) * 0.92; const s0 = apoya(L, 'I'); const s = s0 + 2.1 * (t - T); const via = curvada(0.52, 1.0, s0, (d) => 0.30 + (d < 0 ? -0.35 * Math.max(-1.3, d) : -0.22 * Math.min(1.6, d))); const ri = sube(t, w('Mundial') - 0.05, 0.35); const q = trota(messi, { via, s, L, baja: 0.09, inclina: 0.20, patada: 0.28, lado: -0.08 * (1 - ri), cabeza: [-0.04 * ri, 0, 0], cara: cara('sereno', { boca: mez(0.30, 0.80, ri), ceja: 0.3 * ri }) }); messi.posar(viva(q, t, { ojos: [7.6], cuanto: 0.5 })); rueda(balon, via, s + conduce(s, L, { cerca: 0.94, suelta: 0.14, pie: 'I' }), 0.04);
      c.posar(seVence(c, -0.85, 0.35, 0.35, -1, t, 7.10, 0.60)); a.posar(viva(planta(a, -1.55, -5.2, 0.35, { cabeza: [0, 0.2, 0], cara: cara('extrano') }), t)); b.posar(viva(planta(b, -0.25, -6.6, 0.1, { cara: cara('extrano') }), t, { fase: 2 })); encuadra(camara, { x: q.pos[0] - 0.52, zs: q.pos[2], alto: 3.45, techo: 190, suelo: 790, y: 1.7 });
    } },
  ],
});
