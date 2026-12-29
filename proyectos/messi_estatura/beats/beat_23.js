// Beat 23 · «Mándaselo a ese papá que quiere sacar a su hijo por bajito. Dile que primero lo mire jugar y después lo mida.»
// ESTADO: animado. La cancha y la gente del beat 01: el mismo niño, igual de bajito.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, pulso, curva } from '../utileria/animar.js';
import { canchaBarrio } from '../utileria/lugares.js';
import { rolloCinta } from '../utileria/objetos.js';
import { balon as pelota } from '../utileria/objetos2.js';
import { manoCon, sujetar, lim, mez } from '../utileria/base3d.js';
import { persona, entrar, cara, marcasDe } from '../utileria/escena.js';
import { secuencia, viva } from '../utileria/mover.js';
import { trota, curvada, conduce, rueda, reubica, pasoDe, apoya } from '../utileria/carrera.js';
import { planta } from '../utileria/tanda4.js';
import { dePie, bolso, entreTomas, toma } from '../utileria/tanda5.js';

const w = palabras('beat_23');
/** Rodilla izquierda en el césped, pie derecho plantado delante. */
const arrodilla = (p, x, z, r, mas = {}) => { const [a, b] = p.ficha.pierna.map((v) => v * p.escala); const c = p.ficha.cadera * p.escala; const u = [Math.sin(r), Math.cos(r)]; const v = [Math.cos(r), -Math.sin(r)]; const en = (d, l) => [x + u[0] * d + v[0] * l, z + u[1] * d + v[1] * l]; const y = a + 0.11; const D = en(a * 0.74, -c * 1.3); const I = en(-b * 0.93, c); return { pos: [x, y, z], giro: r, pies: [[D[0], p.tobillo, D[1], r, 0], [I[0], p.tobillo + 0.10, I[1], r, 1.15]], rodillas: [[u[0], 0.9, u[1]], [u[0] * 0.3, -1, u[1] * 0.3]], ...mas }; };
/** La cinta en la mano izquierda, a la altura del pecho: así el brazo no choca con el bolso. */
const conCinta = (p, x, y, z) => manoCon(p, 'I', 'celular', [x, y, z], [-0.75, 0.45, 0.35], [-0.15, 0.25, -0.95], [0.8, -0.6, 0.1]);
const enseña = (rollos, k) => rollos[Math.min(rollos.length - 1, Math.floor(k * rollos.length))];

export const beat23 = armarBeat({
  id: 'beat_23', ambiente: 0.32,
  rotulos: [{ texto: 'MÁNDASELO', a: w('sacar') - 0.06, y: 140, px: 92, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { cancha: canchaBarrio() }; grupo.add(sets.cancha); const [papa, hijo, a, b] = ['papa', 'hijo', 'companero_a', 'companero_b'].map((q) => persona(q)); const rollos = [0.62, 0.50, 0.38, 0.27, 0.17, 0.09].map((l) => rolloCinta(l)); const balon = pelota(); const bol = bolso(); papa.torso.add(bol);
    return { sets, papa, hijo, a, b, rollos, balon, bol, actores: [papa, hijo, a, b, balon, ...rollos], marcas: marcasDe([papa, hijo, a, b]) };
  },
  planos: [
    { tipo: 'PM', en: 'Mándaselo', montar(e, camara, t) {
      /* desenrolla la cinta, la mira y mira a su hijo: duda y se decide a irse */
      const { papa, rollos } = e; const rollo = enseña([...rollos].reverse(), lim((t - 0.05) / 0.45)); entrar(e, 'cancha', [papa, rollo]); e.bol.visible = true; const P = w('papá'); const Q = w('quiere');
      const m0 = dePie(papa, 0.05, 0, -0.30, 0.16, { cabeza: [0.24, 0.22, 0], cara: cara('sereno', { mira: [0.10, -0.30], boca: 0 }), manoI: conCinta(papa, 0.22, 2.34, 0.66) }); const m1 = { ...m0, cabeza: [0.06, -0.28, 0.02], cara: cara('duda', { mira: [-0.25, -0.05] }), manoI: conCinta(papa, 0.22, 2.26, 0.66) }; const m2 = { ...m1, inclina: 0.03, cabeza: [0.12, -0.20, 0.06], cara: cara('duda', { aprieta: 0.9, pena: 0.75, abre: 0.80, mira: [-0.15, -0.20] }) };
      papa.posar(viva(secuencia(papa, t, m0, [[P - 0.36, 0.40, m1], [Q - 0.16, 0.36, m2]]), t, { ojos: [P - 0.30] })); sujetar(papa, 'I', rollo, 'celular'); rollo.rotation.set(0, -0.35, 0.10 * Math.sin(t * 4.2) * Math.exp(-t * 0.6));
      camara([-0.1, 2.30, 5.6 - 0.25 * curva(t / 1.6)], [0, 2.22, 0], 34, { sube: 85 });
    } },
    { tipo: 'PG', en: 'sacar', montar(e, camara, t) {
      /* lo llama con la mano; el niño ni lo ve: se va con la pelota */
      const { papa, hijo, a, b, balon, rollos } = e; entrar(e, 'cancha', [papa, hijo, a, b, balon, rollos[0]]); e.bol.visible = true; const S = w('sacar') - 0.06; const J = w('bajito'); const ag = Math.sin((t - S) * 11) * sube(t, S + 0.22, 0.15) * (1 - sube(t, J + 0.05, 0.25));
      const r = Math.PI + 0.25; const lleva = { loc: true, en: [0.20, 0.52, 0.34], dedos: [-0.75, 0.45, 0.45], palma: [-0.10, 0.2, -0.95], codo: [0.8, -0.6, 0.1], pose: 'celular' }; const p0 = dePie(papa, 0.66, 1.2, r, 0.16, { cabeza: [0.05, 0.10, 0], manoI: lleva }); const p1 = { ...p0, cabeza: [0, 0.16, 0], manoD: { loc: true, en: [-0.44 + 0.07 * ag, 1.02, 0.16], dedos: [-0.10 + 0.35 * ag, 0.98, 0.10], palma: [0, 0.05, 1], codo: [-0.9, -0.5, 0], pose: 'abierta' } }; const p2 = { ...p0, inclina: 0.06, cabeza: [0.18, 0.14, 0] };
      papa.posar(viva(secuencia(papa, t, p0, [[S + 0.02, 0.32, p1, { arco: -0.10 }], [J + 0.12, 0.42, p2, { arco: -0.10 }]]), t)); sujetar(papa, 'I', rollos[0], 'celular'); rollos[0].rotation.set(0, r, 0);
      const L = pasoDe(hijo) * 0.92; const s0 = apoya(L, 'D'); const via = curvada(-0.25, -1.7, s0, (d) => -1.30 + 0.30 * Math.sin(d * 1.4)); const s = s0 + 0.95 * (t - 2.25); hijo.posar(trota(hijo, { via, s, L, baja: 0.08, inclina: 0.16, cabeza: [0.18, 0, 0], cara: cara('sereno', { boca: 0.5 }) })); rueda(balon, via, s + conduce(s, L, { cerca: 0.72, suelta: 0.12, pie: 'D' }));
      const [hx] = via(s); a.posar(viva(planta(a, -2.0, -3.7, 0.45, { cabeza: [0.05, 0.3 * (hx + 0.9), 0] }), t)); b.posar(viva(planta(b, -0.10, -4.1, -0.3, { cabeza: [0.05, 0.4 * (hx + 0.2), 0] }), t, { fase: 3 }));
      entreTomas(camara, toma({ zs: 1.2, alto: 3.75, techo: 160, suelo: 830, y: 2.2 }), toma({ x: -0.1, zs: 1.0, alto: 3.68, techo: 160, suelo: 832, y: 2.2 }), curva((t - S) / 1.9));
    } },
    { tipo: 'PG', en: 'Dile', montar(e, camara, t) {
      /* la pelota llega a sus pies; en «mire» sale entre los dos más altos y se va */
      const { hijo, a, b, balon } = e; entrar(e, 'cancha', [hijo, a, b, balon]); const D = w('Dile'); const T = w('primero') + 0.18; const L = pasoDe(hijo) * 0.95; const via = curvada(-0.10, -1.55, 0, (d) => 0.10 + 0.42 * Math.sin(d * 1.9)); const u = Math.max(0, t - T); const s = 2.45 * (u - 0.22 * (1 - Math.exp(-u / 0.22)));
      const llega = 1 - (1 - lim((t - D + 0.10) / 0.60)) ** 2; const q = trota(hijo, { via, s, L, sep: 0.09, baja: 0.08, inclina: 0.18, patada: 0.20, cabeza: [mez(0.34, -0.02, sube(t, T + 0.15, 0.3)), 0, 0], cara: cara('sereno', { boca: 0.6 }) }); hijo.posar(viva(q, t, { cuanto: 0.3 })); rueda(balon, via, s + conduce(s, L, { cerca: 0.62, suelta: 0.12, pie: 'D' }), 0.06); if (s < 0.02) { balon.position.x += 1.5 * (1 - llega); balon.rotateZ(0); balon.rotation.z += (1.5 * (1 - llega)) / -0.198; }
      const C = T + 0.42; const [hx, hz] = via(s); const mira = (x, z, r) => { const g = Math.atan2(hx - x, hz - z) - r; return Math.max(-1.0, Math.min(1.0, g)); };
      const cierra = (p, x, r, sg, d) => { const f = (m = {}) => ({ inclina: 0.20, cara: cara('asombro'), ...m }); const A = planta(p, x, -0.55, r, f()); const B = planta(p, x - sg * 0.10, -0.38, r * 0.7, f({ baja: 0.15, inclina: 0.30, lado: -sg * 0.08 })); const k = reubica(p, A, B, lim((t - C - d) / 0.42), { primero: sg > 0 ? 0 : 1 }); k.cabeza = [0.16, mira(x, -0.5, r) * 0.8, 0]; p.posar(viva(k, t, { fase: d * 20 })); }; cierra(a, -1.06, 0.60, -1, 0); cierra(b, 1.08, -0.60, 1, 0.08);
      entreTomas(camara, [[0.55, 0.45, 1.95], [0.10, 0.48, -1.55], 34, 105], toma({ zs: 0.9, alto: 2.95, techo: 190, suelo: 805, y: 1.25 }), curva((t - T + 0.12) / 0.62));
    } },
    { tipo: 'PM', en: 'después', montar(e, camara, t) {
      /* la cinta se enrolla sola en su mano; se arrodilla a la altura del niño y le pone la mano en la cabeza */
      const { papa, hijo, rollos } = e; const D = w('después') - 0.06; const rollo = enseña(rollos, lim((t - D - 0.04) / 0.30)); entrar(e, 'cancha', [papa, hijo, rollo]); e.bol.visible = true; const M0 = w('mida'); const K = D + 0.26; const cima = 1.15 * 1.8; const kx = -0.62;
      const manoI = { loc: true, en: [0.30, 0.50, 0.36], dedos: [-0.62, 0.45, 0.60], palma: [-0.30, 0.2, -0.92], codo: [0.8, -0.6, -0.1], pose: 'celular' }; const p0 = { ...dePie(papa, 0.62, 0.15, -0.95, 0.15, { manoI, cabeza: [0.30, 0.20, 0], cara: cara('sereno', { mira: [0, -0.2] }) }), rodillas: [[-0.8, 0.3, 0.6], [-0.8, 0.3, 0.6]] }; const p1 = arrodilla(papa, 0.62, 0.15, -1.05, { inclina: 0.10, manoI, cabeza: [0.06, 0.05, 0], cara: cara('risa') }); const p2 = { ...p1, manoD: { en: [kx + 0.17, cima + 0.085, 0.28], dedos: [-0.97, -0.24, 0.05], palma: [-0.22, -0.97, 0], codo: [0.4, -0.6, -0.7], pose: 'copa' } };
      const ja = Math.sin((t - M0) * 19) * sube(t, M0 + 0.22, 0.12); const q = secuencia(papa, t, p0, [[K, 0.42, p1], [K + 0.22, 0.36, p2]]); papa.posar(viva({ ...q, cabeza: [q.cabeza[0] + 0.02 * ja, q.cabeza[1], q.cabeza[2]] }, t, { cuanto: 0.3 })); sujetar(papa, 'I', rollo, 'celular'); rollo.rotation.set(0, -0.5, 0);
      const h0 = dePie(hijo, kx, 0.3, 0.55, 0.12, { cabeza: [-0.30, 0.35, 0], cara: cara('sereno', { boca: 0.4 }) }); const h1 = { ...h0, cabeza: [-0.06, 0.25, 0], cara: cara('risa') }; const hq = secuencia(hijo, t, h0, [[K + 0.10, 0.38, h1]]); hijo.posar(viva({ ...hq, cabeza: [hq.cabeza[0] - 0.02 * ja, hq.cabeza[1], hq.cabeza[2]] }, t, { fase: 2, cuanto: 0.3 }));
      entreTomas(camara, [[0.30, 2.05, 4.3], [0.18, 1.98, 0.3], 34, 90], toma({ x: 0.05, zs: 0.3, alto: 2.75, techo: 200, suelo: 820, y: 1.15 }), curva((t - K + 0.02) / 0.46));
    } },
  ],
});
