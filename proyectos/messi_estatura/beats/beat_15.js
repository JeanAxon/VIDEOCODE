// Beat 15 · «Cristiano mide unos quince centímetros más y convirtió su cuerpo en un arma. Al cabecear parece que se queda colgado en el aire.»
// ESTADO: animado. «Parece»: no se da ninguna altura de salto.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, curva } from '../utileria/animar.js';
import { estadio } from '../utileria/lugares2.js';
import { balon as pelota } from '../utileria/objetos2.js';
import { encuadra } from '../utileria/encuadre.js';
import { persona, entrar, pies, cara, marcasDe } from '../utileria/escena.js';
import { cristiano } from '../utileria/cristiano.js';
import { corre, estira } from '../utileria/futbol.js';
import { lim, mez } from '../utileria/base3d.js';
import { camina, mezPose, secuencia, viva } from '../utileria/mover.js';
import { apoya, pasoDe, recta, reubica, trota } from '../utileria/carrera.js';
import { comparador, sombraSuelo, salta, abiertos, planta, carga, despega, enAire, parabola } from '../utileria/tanda4.js';

const w = palabras('beat_15');
const firme = (p, x, z, r, mas = {}) => ({ pos: [x, p.alto, z], giro: r, pies: pies(p, [x - 0.13 * Math.cos(r), z + 0.13 * Math.sin(r), r - 0.15], [x + 0.13 * Math.cos(r), z - 0.13 * Math.sin(r), r + 0.15]), ...mas });
/** El salto: el mismo cuerpo en el plano abierto y en el cercano. */
export const cuelga = (p, x, z, r, mas = {}) => salta(p, { x, z, r, y: 1.0, inclina: -0.10, pies: [{ d: -0.16, l: 0.09, y: 0.10, punta: 0.8 }, { d: -0.30, l: 0.10, y: 0.30, punta: 1.0 }], ...abiertos(0.66, 0.42, 0.06), cabeza: [-0.10, 0, 0], cara: cara('valiente'), ...mas });
const frente = (p, ba, lejos) => { const a = p.punto('ojoI'); const b = p.punto('ojoD'); const d = p.direccion([0, 0.55, 1]); ba.position.copy(a.add(b).multiplyScalar(0.5)).addScaledVector(d, 0.198 + lejos); ba.rotation.set(0.5, 0.3, 0.7); };

export const beat15 = armarBeat({
  id: 'beat_15', ambiente: 0.32,
  rotulos: [{ texto: 'UNOS 15 CM MÁS', de: w('quince') - 0.04, a: w('cuerpo') - 0.06, y: 116, px: 68, color: '#ffd23f' }, { texto: 'MESSI', a: w('cuerpo') - 0.06, x: 205, y: 212, px: 42 }, { texto: 'CRISTIANO', a: w('cuerpo') - 0.06, x: 520, y: 212, px: 42 }],
  construir(ctx, { grupo }) {
    const sets = { estadio: estadio({ hojas: [-5, 5, -5, 8] }) }; grupo.add(sets.estadio); const [messi, a, b] = ['messi', 'defensa_a', 'defensa_b'].map((q) => persona(q)); const cris = cristiano(); const tabla = comparador(); const balon = pelota(); const sombra = sombraSuelo();
    return { sets, messi, cris, a, b, tabla, balon, sombra, actores: [messi, cris, a, b, tabla, balon, sombra], marcas: marcasDe([messi, cris, a, b]) };
  },
  planos: [
    { tipo: 'PG', en: 'Cristiano', montar(e, camara, t) {
      /* llegan andando, quedan espalda con espalda, bajan los topes y la cinta sube por la diferencia; al final él se va */
      const { messi, cris, tabla } = e; entrar(e, 'estadio', [messi, cris, tabla]); const Q = w('quince'); const V = w('convirtió') - 0.02; tabla.position.set(0, 0, 0.4); tabla.topes(sube(t, Q - 0.12, 0.24) * (1 - sube(t, V - 0.16, 0.22))); tabla.sube(gesto(t, Q + 0.14, 0.42, 0.5));
      const llega = (p, sg, fin, x1) => { const x0 = x1 + sg * 0.50; const z0 = -0.95; const D = Math.hypot(x1 - x0, 0.50 - z0); const k = lim(t / 0.66); const q = estira(p, camina(p, { desde: [x0, z0], rumbo: Math.atan2(x1 - x0, 0.50 - z0), total: D, s: D * (0.22 + 0.78 * (1 - (1 - k) ** 1.7)), L: D / 2, sep: 0.10 })); return reubica(p, { ...q, cabeza: [0, 0, 0], cara: cara('sereno') }, fin, lim((t - 0.52) / 0.44), { primero: sg < 0 ? 0 : 1 }); };
      const m1 = firme(messi, -0.58, 0.50, -0.95, { cabeza: [-0.02, 0.35, 0], cara: cara('sereno') }); const c1 = firme(cris, 0.60, 0.50, 0.95, { cabeza: [-0.02, -0.35, 0], cara: cara('sereno') });
      const m = t < 1.0 ? llega(messi, -1, m1, -0.58) : secuencia(messi, t, m1, [[w('centímetros'), 0.35, { ...m1, cabeza: [-0.16, 0.50, 0.04], cara: cara('sereno', { ceja: 0.5, mira: [0.1, 0.2] }) }], [w('más') + 0.10, 0.35, { ...m1, cara: cara('sereno', { boca: 0.45 }) }]]);
      const c2 = { ...c1, cabeza: [-0.05, -0.62, 0], cara: cara('sereno', { boca: 0.55, ceja: 0.2 }) }; const sale = corre(cris, { x: 1.05, z: 0.80, r: 1.10, baja: 0.14, inclina: 0.26, pies: [{ d: 0.28, l: 0.08 }, { d: -0.22, l: 0.08, y: 0.05, punta: 0.7 }], delante: 'I', cabeza: [-0.2, -0.05, 0], cara: cara('valiente') });
      const c = t < 1.0 ? llega(cris, 1, c1, 0.60) : t < V ? secuencia(cris, t, c1, [[w('centímetros') + 0.12, 0.35, c2]]) : reubica(cris, c2, sale, lim((t - V) / 0.56), { primero: 0 });
      messi.posar(viva(m, t, { ojos: [2.05] })); cris.posar(viva(c, t, { fase: 2, ojos: [1.80] }));
      encuadra(camara, { zs: 0.5, alto: 3.62, techo: 275, suelo: 826 });
    } },
    { tipo: 'PM', en: 'cuerpo', montar(e, camara, t) {
      /* corre con la cámara a su lado, frena y se agacha para saltar */
      const { cris } = e; entrar(e, 'estadio', [cris]); const L = pasoDe(cris) * 0.92; const total = 4 * L; const u = w('arma') + 0.34 - t; const falta = u <= 0 ? 0 : u < 0.4 ? (3.5 * u * u) / 0.8 : 3.5 * (u - 0.2); const s = total - falta; const via = recta(-0.1, 0.6, 1.05, total);
      const q = trota(cris, { via, s, L, total, baja: 0.10, inclina: 0.30, patada: 0.30, cabeza: [-0.26, -0.15, 0], cara: cara('valiente') }); const g = { ...carga(cris, 0, 0, 1.05, { cabeza: [-0.42, -0.15, 0], cara: cara('valiente', { aprieta: 0.7 }) }), pies: q.pies }; g.pos = [q.pos[0], g.pos[1], q.pos[2]];
      cris.posar(mezPose(cris, q, g, curva((t - w('arma') - 0.16) / 0.36))); encuadra(camara, { x: q.pos[0] + 0.1, zs: q.pos[2], alto: 3.0, techo: 190, suelo: 796 });
    } },
    { tipo: 'PG', en: 'Al', montar(e, camara, t) {
      /* los tres saltan; los defensas bajan y él sigue arriba */
      const { cris, a, b, balon, sombra } = e; entrar(e, 'estadio', [cris, a, b, balon, sombra]); const T = w('Al') + 0.06; const x = lim((t - T) / 0.60); const k = 1 - (1 - x) ** 2.4; const flota = 0.03 * Math.sin((t - T) * 2.2) * lim((t - T - 0.5) / 0.3);
      const q = despega(cris, carga(cris, -0.05, 0.6, 0.75, { cara: cara('valiente') }), cuelga(cris, -0.05, 0.6, 0.75), k); q.pos[1] += flota; q.pies = q.pies.map((f) => [f[0], f[1] + flota, f[2] - 0.05 * lim((t - T - 0.6) / 0.9), f[3], f[4]]); cris.posar(viva(q, t, { cuanto: 0.5 }));
      const v = 1 - lim((t - T + 0.06) / 0.66); frente(cris, balon, 0.40); balon.position.x += 2.6 * v ** 1.5; balon.position.y += 0.75 * v - 0.4 * v * v; balon.position.z += 0.5 * v; balon.rotation.z += 1.2 * (T + 0.6 - t); sombra.bajo(-0.05, 0.6, k, 1.5); sombra.visible = k > 0.25;
      const def = (p, X, Z, r, d) => { const h = parabola(t, T + 0.02 + d, 0.60); const cae = Math.max(0, t - T - 0.62 - d); const am = 0.10 * Math.exp(-cae * 5) * Math.sin(Math.min(cae * 12, Math.PI)); const p0 = planta(p, X, Z, r, { baja: 0.14 + am, cabeza: [-0.45, r > 0 ? 0.1 : -0.1, 0], cara: cara(cae > 0.1 ? 'asombro' : 'valiente') }); const arr = planta(p, X, Z, r, { baja: 0.02, inclina: 0, cabeza: [-0.40, r > 0 ? 0.1 : -0.1, 0], cara: cara('valiente') }); p.posar(viva(despega(p, p0, enAire(arr, 0.42), h), t, { fase: d * 30 })); }; def(a, -1.35, -0.5, 0.75, 0); def(b, 1.35, -0.6, -0.75, 0.07);
      encuadra(camara, { zs: 0.6, alto: 4.75, techo: 110, suelo: 836, y: 1.2 });
    } },
    { tipo: 'PP', en: 'colgado', montar(e, camara, t) {
      /* suspendido: la pelota se acerca despacio y él echa la cabeza atrás para golpear */
      const { cris, balon } = e; entrar(e, 'estadio', [cris, balon]); const C = w('colgado'); const base = cuelga(cris, -0.05, 0.6, 0.75, abiertos(0.50, 0.02, 0.0)); cris.posar(base); const c = cris.punto('ojoI'); camara([c.x + 0.15, c.y - 0.35, c.z + 3.3], [c.x + 0.15, c.y - 0.05, c.z], 34, { sube: 90 });
      frente(cris, balon, mez(0.52, 0.16, 1 - (1 - lim((t - C + 0.06) / 1.60)) ** 1.6)); balon.rotation.z += 0.9 * (C + 0.6 - t); balon.rotation.x += 0.35 * (C - t); const at = { ...base, inclina: -0.20, cabeza: [-0.20, 0.02, 0], cara: cara('valiente', { aprieta: 0.8, enojo: 0.45, abre: 0.86 }) }; const q = secuencia(cris, t, { ...base, cabeza: [0.02, 0, 0] }, [[C - 0.06, 0.55, base], [w('aire') + 0.10, 0.60, at]]); q.pos = [q.pos[0], q.pos[1] + 0.05 * Math.sin((t - C) * 1.9), q.pos[2]]; cris.posar(viva(q, t, { ojos: [C + 0.42], cuanto: 0.6 }));
    } },
  ],
});
