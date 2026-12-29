// Beat 16 · «Esa altura le ayudó a ganar por arriba y a aguantar los choques. Y hoy suma más goles totales y más Champions que Messi.»
// ESTADO: animado. Los balones no son una cuenta: solo dicen «un poco más». Copas: 5 y 4.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, curva } from '../utileria/animar.js';
import { estadio } from '../utileria/lugares2.js';
import { balon as pelota } from '../utileria/objetos2.js';
import { encuadra } from '../utileria/encuadre.js';
import { persona, entrar, pies, cara, marcasDe } from '../utileria/escena.js';
import { cristiano } from '../utileria/cristiano.js';
import { corre } from '../utileria/futbol.js';
import { lim, mez } from '../utileria/base3d.js';
import { mezPose, secuencia, viva } from '../utileria/mover.js';
import { reubica } from '../utileria/carrera.js';
import { carga, despega, enAire, parabola, sombraSuelo, salta, abiertos, brazoAbierto, planta, porteria, monton, copa, estelas } from '../utileria/tanda4.js';

const w = palabras('beat_16');
const firme = (p, x, z, r, mas = {}) => ({ pos: [x, p.alto, z], giro: r, pies: pies(p, [x - 0.15 * Math.cos(r), z + 0.15 * Math.sin(r), r - 0.18], [x + 0.15 * Math.cos(r), z - 0.15 * Math.sin(r), r + 0.18]), ...mas });

/** Festejo: los dos puños arriba, codos abiertos. */
const PUÑO = (s) => ({ loc: true, en: [s * 0.60, 1.06, 0.12], dedos: [-s * 0.10, 1, 0.10], palma: [-s * 0.3, 0, 1], codo: [s, -0.5, 0], pose: 'puño' });

export const beat16 = armarBeat({
  id: 'beat_16', ambiente: 0.32,
  rotulos: [{ texto: 'A FAVOR', a: w('Y') - 0.06, y: 140, px: 104, color: '#ffd23f' }, { texto: 'MÁS GOLES', de: w('Y') - 0.04, a: w('más', 2) - 0.08, y: 116, px: 88, color: '#ffd23f' }, { texto: 'MÁS CHAMPIONS', de: w('más', 2) - 0.06, a: w('Messi') - 0.08, y: 116, px: 66, color: '#ffd23f' },
    { texto: 'CRISTIANO', de: w('Y') - 0.04, a: w('Messi') - 0.08, x: 190, y: 212, px: 42 }, { texto: 'MESSI', de: w('Y') - 0.04, a: w('Messi') - 0.08, x: 535, y: 212, px: 42 }],
  construir(ctx, { grupo }) {
    const sets = { estadio: estadio({ hojas: [-5, 5, -5, 8] }) }; grupo.add(sets.estadio); const [messi, a, b] = ['messi', 'defensa_a', 'defensa_b'].map((q) => persona(q)); const cris = cristiano(); const balon = pelota(); const sombra = sombraSuelo(); const viento = estelas();
    const arco = porteria({ w: 4.4, h: 2.4, d: 1.4 }); const redes = [[-1.02, 13], [1.02, 11]].map(([x, n]) => { const g = porteria(); g.position.set(x, 0, 0.8); g.monton = monton(pelota, n); g.add(g.monton); return g; }); const copas = [...Array(9)].map((_, i) => { const c = copa(); c.position.set(i < 5 ? -1.82 + i * 0.40 : 0.52 + (i - 5) * 0.40, 0, 1.15); return c; });
    return { sets, messi, cris, a, b, balon, sombra, viento, arco, redes, copas, actores: [messi, cris, a, b, balon, sombra, viento, arco, ...redes, ...copas], marcas: marcasDe([messi, cris, a, b]) };
  },
  planos: [
    { tipo: 'PP', en: 'Esa', montar(e, camara, t) {
      /* golpe seco de cabeza: la pelota sale y él empieza a caer */
      const { cris, balon, viento } = e; entrar(e, 'estadio', [cris, balon, viento]); const G = 0.15; const aire = { x: -0.55, z: 0.6, r: 1.10, y: 1.0, pies: [{ d: -0.16, l: 0.09, y: 0.10, punta: 0.8 }, { d: -0.30, l: 0.10, y: 0.30, punta: 1 }] };
      const g1 = salta(cris, { ...aire, inclina: 0.26, ...abiertos(0.52, 0.10, -0.12), cabeza: [0.02, -0.05, 0], cara: cara('valiente', { enojo: 0.35, aprieta: 0.7 }) }); const g0 = { ...g1, inclina: -0.16, cabeza: [-0.22, -0.02, 0], ...abiertos(0.60, 0.26, 0.14) }; const g2 = { ...g1, inclina: 0.12, cabeza: [-0.02, -0.18, 0], cara: cara('valiente', { boca: 0.35 }) };
      cris.posar(g1); const f = cris.punto('ojoI').add(cris.punto('ojoD')).multiplyScalar(0.5); const v = Math.max(0, t - G); const d = 0.62 * (1 - Math.exp(-v * 10)) + 0.35 * v + 6 * Math.max(0, t - 0.72) ** 2; balon.position.set(f.x + 0.34 + d, f.y + 0.13 + 0.07 * d, f.z + 0.10); balon.rotation.set(0.4, 0.9, 0.2 - 5 * d); viento.position.copy(balon.position); viento.rotation.set(0, 0, 0.06); viento.scale.x = Math.max(0.01, lim(v / 0.14)); viento.visible = v > 0.02;
      const cae = 1.1 * Math.max(0, t - 0.62) ** 2; const q = secuencia(cris, t, g0, [[0.03, 0.15, g1], [0.60, 0.45, g2]]); cris.posar({ ...q, pos: [q.pos[0], q.pos[1] - cae, q.pos[2]], pies: q.pies.map((p) => [p[0], p[1] - cae, p[2], p[3], p[4]]) }); camara([0.26, f.y - 0.25, 5.5], [0.26, f.y - 0.15, 0.6], 34, { sube: 110 });
    } },
    { tipo: 'PG', en: 'ganar', montar(e, camara, t) {
      /* la pelota pasa por encima de los dos defensas, que saltan y no llegan, y entra en el arco */
      const { a, b, balon, arco } = e; entrar(e, 'estadio', [a, b, balon, arco]); const T = w('ganar') - 0.06; const E = w('y') + 0.10; const u = lim((t - T) / (E - T)); arco.position.set(0.1, 0, -6.4); const cae = Math.max(0, t - E); const y = mez(3.35, 1.45, u) + 6.2 * u * (1 - u) - 4.5 * cae * cae; balon.position.set(mez(0, 0.45, u), Math.max(0.2, y), mez(7, -7.45, u) + 0.5 * lim(cae / 0.4)); balon.rotation.set(-9 * u - 3 * cae, 0.2, 0.5);
      const def = (p, x, z, r, d) => { const h = parabola(t, T + 0.12 + d, 0.56); const tarde = sube(t, T + 0.66 + d, 0.40); const s = Math.sign(-x); const junto = { manoD: brazoAbierto(-1, 0.52, 0.16, 0.14), manoI: brazoAbierto(1, 0.52, 0.16, 0.14) }; const p0 = planta(p, x, z, r, { baja: 0.12, ...junto, cabeza: [mez(-0.50, -0.10, tarde), s * mez(0.15, 0.95, tarde), 0], cara: cara('asombro') }); const p1 = planta(p, x, z, r, { baja: 0.01, inclina: 0, manoD: brazoAbierto(-1, 0.56, 0.40, 0.14), manoI: brazoAbierto(1, 0.56, 0.40, 0.14), cabeza: [-0.55, s * 0.15, 0], cara: cara('asombro') }); p.posar(despega(p, p0, enAire(p1, 0.36), h)); }; def(a, -1.15, -0.6, 0.25, 0); def(b, 1.15, -0.9, -0.25, 0.06);
      encuadra(camara, { zs: -0.6, alto: 4.9, techo: 185, suelo: 822, y: 3.4 });
    } },
    { tipo: 'PM', en: 'aguantar', montar(e, camara, t) {
      /* cae, le cargan el hombro y el que rebota es el defensa */
      const { cris, b } = e; entrar(e, 'estadio', [cris, b]); const T = w('aguantar') - 0.06; const H = w('choques') - 0.06; const golpe = Math.exp(-Math.max(0, t - H) * 7) * (t >= H ? 1 : 0);
      const c1 = corre(cris, { x: -0.62, z: 0.6, r: 0.55, baja: 0.10, inclina: 0.12, lado: -0.12, pies: [{ d: 0.02, l: 0.24 }, { d: 0.10, l: 0.22 }], manoD: brazoAbierto(-1, 0.60, 0.22, 0.10), manoI: { loc: true, en: [0.40, 0.18, 0.26], dedos: [0.05, -0.6, 0.8], palma: [-1, 0, 0], codo: [0.5, -0.4, -0.8], pose: 'copa' }, cabeza: [-0.02, 0.30, 0], cara: cara('valiente', { aprieta: 0.7, enojo: 0.3 }) }); const c0 = { ...c1, pos: [c1.pos[0], c1.pos[1] - 0.30, c1.pos[2]], inclina: 0.34, cabeza: [-0.20, 0.15, 0] };
      const c = t < T + 0.14 ? despega(cris, c0, enAire(c1, 0.55), 0.62 * (1 - lim((t - T) / 0.14) ** 2)) : secuencia(cris, t, c0, [[T + 0.16, 0.32, c1], [H + 0.30, 0.40, { ...c1, lado: 0, cara: cara('valiente', { boca: 0.45 }) }]]); cris.posar({ ...c, pos: [c.pos[0] - 0.06 * golpe, c.pos[1] - 0.03 * golpe, c.pos[2]], lado: (c.lado || 0) + 0.10 * golpe });
      const b2 = corre(b, { x: 0.86, z: 0.45, r: -0.35, baja: 0.08, inclina: -0.10, lado: -0.34, pies: [{ d: 0.10, l: 0.02, y: 0.10, punta: -0.2 }, { d: -0.08, l: 0.30 }], manoI: brazoAbierto(1, 0.70, 0.46, 0.10, 'abierta'), manoD: { loc: true, en: [-0.46, 0.30, 0.30], dedos: [-0.3, 0.4, 0.8], palma: [0, -0.4, 0.9], codo: [-0.4, -0.8, -0.4], pose: 'abierta' }, cabeza: [0, -0.20, 0.10], cara: cara('asombro') });
      const pega = { loc: true, en: [-0.36, 0.06, 0.16], dedos: [0.05, -0.85, 0.5], palma: [1, 0, 0], codo: [-0.6, -0.2, -0.8], pose: 'copa' }; const b1 = corre(b, { x: 0.40, z: 0.50, r: -0.70, baja: 0.14, inclina: 0.14, lado: 0.14, pies: [{ d: 0.14, l: 0.10 }, { d: -0.20, l: 0.16, y: 0.03, punta: 0.4 }], manoD: pega, manoI: brazoAbierto(1, 0.56, 0.20, 0.0), cabeza: [0, -0.10, 0], cara: cara('valiente', { aprieta: 0.7 }) }); const b0 = corre(b, { x: 1.62, z: 0.20, r: -1.05, baja: 0.10, inclina: 0.22, pies: [{ d: -0.26, l: 0.08, y: 0.05, punta: 0.6 }, { d: 0.26, l: 0.08 }], manoD: pega, manoI: brazoAbierto(1, 0.50, 0.16, 0.0), cabeza: [-0.10, 0, 0], cara: cara('valiente') });
      const b3 = corre(b, { x: 1.28, z: 0.30, r: -0.45, baja: 0.12, inclina: 0.10, lado: 0.04, pies: [{ d: 0.06, l: 0.18 }, { d: -0.06, l: 0.26 }], ...abiertos(0.60, 0.20, 0.14), cabeza: [0.05, -0.25, 0], cara: cara('extrano') });
      b.posar(t < H ? reubica(b, b0, b1, lim((t - H + 0.46) / 0.46), { primero: 0 }) : t < H + 0.30 ? mezPose(b, b1, b2, 1 - (1 - lim((t - H) / 0.24)) ** 2) : reubica(b, b2, b3, lim((t - H - 0.30) / 0.46), { primero: 1 }));
      encuadra(camara, { zs: 0.6, alto: 3.45, techo: 240, suelo: 830 });
    } },
    { tipo: 'PG', en: 'Y', montar(e, camara, t) {
      /* las dos redes se llenan a la vez; cuando la de Messi se detiene, a la de Cristiano le entran dos más */
      const { cris, messi, redes } = e; entrar(e, 'estadio', [cris, messi, ...redes]); const T = w('Y') - 0.02; redes.forEach((g) => g.monton.balones.forEach((b, i) => { const P = b.userData.sitio; const a = i < 11 ? T + 0.078 * i : w('totales') + 0.02 + 0.20 * (i - 11); const k = lim((t - a) / 0.30); b.visible = k > 0; const h = 1 - k; const bota = k >= 1 ? 0.05 * parabola(t, a + 0.30, 0.16) : 0; b.position.set(P[0], P[1] + 0.95 * h + 1.0 * h * k + bota, P[2] + 3.0 * h); b.rotation.set(i * 1.7 - 7 * h, i * 2.3, i * 0.9); }));
      const F = w('totales'); const c0 = firme(cris, -1.02, -0.9, 0.12, { cabeza: [0.22, 0, 0], cara: cara('sereno', { mira: [0, -0.2] }) }); const c1 = { ...c0, inclina: -0.03, cabeza: [-0.08, 0, 0], cara: cara('sereno', { boca: 0.75, ceja: 0.3 }) }; const m0 = firme(messi, 1.02, -0.9, -0.12, { cabeza: [0.22, 0, 0], cara: cara('sereno', { mira: [0, -0.2] }) }); const m1 = { ...m0, cabeza: [0.16, -0.60, 0], cara: cara('sereno', { ceja: 0.4, mira: [-0.15, -0.15] }) }; cris.posar(viva(secuencia(cris, t, c0, [[F + 0.12, 0.34, c1]]), t, { ojos: [4.9] })); messi.posar(viva(secuencia(messi, t, m0, [[F - 0.05, 0.34, m1]]), t, { fase: 2, ojos: [5.1] }));
      encuadra(camara, { zs: 0.8, alto: 3.45, techo: 215, suelo: 826, y: 2.1 });
    } },
    { tipo: 'PG', en: ['más', 2], montar(e, camara, t) {
      /* brotan las copas de fuera hacia dentro; la quinta suya, la última */
      const { cris, messi, copas } = e; entrar(e, 'estadio', [cris, messi, ...copas]); const T = w('más', 2) - 0.05; copas.forEach((c, i) => { const n = i < 5 ? i : i - 5; const k = gesto(t, T + (n === 4 ? 0.40 : 0.075 * n), 0.24, 1.0); c.visible = k > 0; c.position.y = -0.70 * (1 - k); c.rotation.y = 1.4 * (1 - lim(k)); });
      const c0 = firme(cris, -1.02, 0.2, 0.12, { cabeza: [0.16, 0, 0], cara: cara('sereno', { boca: 0.6 }) }); cris.posar(viva(secuencia(cris, t, c0, [[T + 0.36, 0.30, { ...c0, cabeza: [-0.06, 0, 0.04], cara: cara('sereno', { boca: 0.85, ceja: 0.35 }) }]]), t)); const m0 = firme(messi, 1.12, 0.2, -0.12, { cabeza: [0.14, 0, 0], cara: cara('sereno') }); messi.posar(viva(secuencia(messi, t, m0, [[T + 0.38, 0.30, { ...m0, cabeza: [0.08, -0.45, 0] }]]), t, { fase: 2 }));
      encuadra(camara, { zs: 1.15, alto: 3.45, techo: 235, suelo: 832, y: 2.1 });
    } },
    { tipo: 'PM', en: 'Messi', montar(e, camara, t) {
      /* gran salto de festejo; el beat 17 empieza cuando cae */
      const { cris, sombra } = e; entrar(e, 'estadio', [cris, sombra]); const T = w('Messi') - 0.02; const x = lim((t - T) / 0.34); const k = t < T + 0.44 ? 1 - (1 - x) ** 2.2 : 1 - 0.75 * lim((t - T - 0.44) / 0.42) ** 2; const arriba = salta(cris, { x: 0, z: 0.6, r: 0.18, y: 0.85, inclina: -0.05, pies: [{ d: -0.16, l: 0.22, y: 0.16, punta: 0.7 }, { d: -0.10, l: 0.22, y: 0.10, punta: 0.7 }], manoD: PUÑO(-1), manoI: PUÑO(1), cabeza: [-0.08, 0, 0], cara: cara('risa') });
      cris.posar(despega(cris, carga(cris, 0, 0.6, 0.18, { cabeza: [-0.20, 0, 0], cara: cara('sereno', { boca: 0.8 }), pies: [{ d: 0.04, l: 0.18 }, { d: 0.0, l: 0.18 }] }), arriba, k)); sombra.bajo(0, 0.6, 0.85 * k, 1.5); sombra.visible = k > 0.25;
      encuadra(camara, { zs: 0.6, alto: 4.45, techo: 150, suelo: 834, y: 0.9 });
    } },
  ],
});
