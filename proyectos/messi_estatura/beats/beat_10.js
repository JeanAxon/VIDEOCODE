// Beat 10 · «Messi terminó midiendo uno sesenta y nueve y le sacó provecho. Él mismo contó que por ser más chico también era más ágil.»
// ESTADO: animado. «Más ágil» es testimonio suyo: no se añade ningún dato.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, pulso } from '../utileria/animar.js';
import { cuartoPuerta } from '../utileria/lugares.js';
import { estadio } from '../utileria/lugares2.js';
import { reglaPie, balon as pelota } from '../utileria/objetos2.js';
import { R_PELOTA } from '../utileria/objetos.js';
import '../utileria/elenco2.js';
import { encuadra } from '../utileria/encuadre.js';
import { M } from '../utileria/persona.js';
import { persona, entrar, pies, cara, marcasDe } from '../utileria/escena.js';
import { lim, mez } from '../utileria/base3d.js';
import { camina, secuencia, viva } from '../utileria/mover.js';
import { corre, estira } from '../utileria/futbol.js';
import { trota, curvada, apoya, pasoDe, conduce, rueda, reubica } from '../utileria/carrera.js';

const w = palabras('beat_10');
const de_pie = (p, x, z, giro = 0, sep = 0.14) => ({ pos: [x, p.alto, z], giro, pies: pies(p, [x - sep * Math.cos(giro), z + sep * Math.sin(giro), giro - 0.18], [x + sep * Math.cos(giro), z - sep * Math.sin(giro), giro + 0.18]) });
/** Defensa plantado: piernas abiertas, algo agachado y brazos separados para cerrar el paso. */
const cierra = (p, x, z, r, mas = {}) => corre(p, { x, z, r, baja: 0.10, inclina: 0.16, pies: [{ d: 0.06, l: 0.24 }, { d: -0.04, l: 0.24 }], cara: cara('valiente'), ...mas, ...Object.fromEntries([-1, 1].map((s) => [s > 0 ? 'manoI' : 'manoD', { loc: true, en: [s * 0.66, 0.28, 0.16], dedos: [s * 0.55, -0.62, 0.40], palma: [-s * 0.2, -0.3, 0.9], codo: [s * 0.5, -0.3, -0.9], pose: 'abierta' }])) });

export const beat10 = armarBeat({
  id: 'beat_10', ambiente: 0.32,
  rotulos: [{ texto: '1,69 M', de: w('nueve') - 0.04, a: w('Él') - 0.06, y: 146, px: 104, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { cuarto: cuartoPuerta(), estadio: estadio({ hojas: [-5, 5, -5, 8] }) }; grupo.add(...Object.values(sets)); sets.cuarto.cinta.visible = false; const [nino, messi, a, b] = ['messi_13', 'messi', 'defensa_a', 'defensa_b'].map((q) => persona(q)); const regla = reglaPie({ alto: 1.90 }); sets.cuarto.add(regla); const balon = pelota();
    return { sets, nino, messi, a, b, regla, balon, actores: [nino, messi, a, b, balon], marcas: marcasDe([nino, messi, a, b]) };
  },
  planos: [
    { tipo: 'PM', en: 'Messi', montar(e, camara, t) {
      /* entra niño por la izquierda; detrás de la regla se cambia por el adulto, con los dos cuerpos tapados y los brazos pegados */ const { nino, messi, regla } = e; const C = w('midiendo') - 0.05; const sale = t >= C; const p = sale ? messi : nino; entrar(e, 'cuarto', [p]); regla.position.set(0, 0, 1.15); regla.cinta.hasta(1.645); const llega = w('midiendo') + 0.42;
      regla.flecha(1.60 + 0.02 * pulso(t, llega - 0.04, 0.34)); let q; if (!sale) { const x = 1.75 * (t - C); q = camina(nino, { desde: [-2.2, 0.44], rumbo: Math.PI / 2, total: 5, s: 2.2 + x, L: 0.55, sep: 0.085 }); q.giro = 1.30; q = { ...estira(nino, q), cabeza: [-0.02, 0, 0], cara: cara('sereno') }; } else { const u = lim((t - C) / 0.56); const x = 0.72 * (1 - (1 - u) ** 1.9); q = camina(messi, { desde: [0.72 - 2.16, 0.48], rumbo: Math.PI / 2, total: 2.16, s: 1.44 + x, L: 0.72, sep: 0.085 }); q.giro = 1.25; q = { ...estira(messi, q), cabeza: [-0.02, -0.62 * sube(t, C + 0.20, 0.32), 0], cara: cara('sereno') }; }
      p.posar(viva(q, t, { cuanto: 0.4 })); encuadra(camara, { zs: 0.9, alto: 3.05, techo: 150, suelo: 822, fov: 34 });
    } },
    { tipo: 'PP', en: 'nueve', montar(e, camara, t) {
      const { messi, regla } = e; entrar(e, 'cuarto', [messi]); regla.position.set(-0.36, 0, 0.62); const N = w('nueve'); regla.cinta.tramo(1.25, mez(1.60, 1.676, gesto(t, N, 0.30, 0.6))); /* el borde del tope queda en 1,69; por debajo, madera limpia tras el subtítulo */ regla.flecha(1.60);
      /* mira a cámara, luego la marca que dejó abajo, y sonríe en «provecho» */ const m0 = { ...de_pie(messi, 0.26, 0.86, -0.10), cabeza: [-0.02, -0.20, 0], cara: cara('sereno', { mira: [-0.12, 0.05] }) }; const m1 = { ...m0, cabeza: [-0.03, 0.05, 0], cara: cara('sereno', { boca: 0.55, ceja: 0.2 }) }; const m2 = { ...m1, cabeza: [0.04, -0.50, 0.03], cara: cara('sereno', { boca: 0.35, ceja: 0.35, mira: [-0.24, -0.04] }) }; const m3 = { ...m1, inclina: -0.02, cabeza: [-0.05, 0.04, 0.05], cara: cara('sereno', { boca: 0.80, ceja: 0.35, abajo: 0.2 }) }; const P = w('provecho'); const si = 0.06 * Math.sin((t - P - 0.1) * 11) * pulso(t, P + 0.10, 0.60); const q = viva(secuencia(messi, t, m0, [[N - 0.04, 0.30, m1], [w('y', 2) + 0.24, 0.36, m2], [w('sacó') - 0.02, 0.36, m1], [P, 0.32, m3]]), t, { ojos: [2.36, 3.02, 3.95], cuanto: 0.5 }); q.cabeza[0] += si; messi.posar(q);
      camara([-0.02, 1.69 * M, 4.15], [-0.02, 1.69 * M, 0.7], 32, { sube: 405 }); // a la altura de 1,69: sin engaño de perspectiva
    } },
    { tipo: 'PG', en: 'Él', montar(e, camara, t) {
      const { messi, a, b, balon } = e; entrar(e, 'estadio', [messi, a, b, balon]); const T = w('contó') + 0.24; const L = pasoDe(messi) * 0.92; const s0 = apoya(L, 'I');
      /* llega conduciendo y frena; los dos dan un paso y le cierran la puerta */ const u = t - T; const s = s0 + (u < 0 ? 2.5 * u : 0.42 * u + 0.26 * (1 - Math.exp(-u * 8))); const via = curvada(-1.12, 0.45, s0, (d) => 1.25 + 0.25 * Math.max(0, d)); messi.posar(trota(messi, { via, s, L, baja: 0.08, inclina: 0.14, cabeza: [0.02, -0.15 * Math.sin(Math.max(0, u) * 6), 0], cara: cara('valiente') })); rueda(balon, via, s + conduce(s, L, { cerca: 0.92, suelta: 0.16, pie: 'I' }), 0.02);
      const baja = { loc: true, en: [0.46, 0.02, 0.10], dedos: [0.25, -1, 0.25], palma: [-1, -0.1, 0.2], codo: [0.6, 0.1, -0.9], pose: 'relajada' }; const a1 = { ...cierra(a, 0.30, -1.05, -0.85), manoI: baja }; const a0 = { ...cierra(a, 0.78, -1.75, -0.60, { baja: 0.06 }), manoI: baja }; const a2 = { ...cierra(a, 0.40, -0.92, -0.95, { baja: 0.14 }), manoI: baja }; const B = { baja: 0.15, pies: [{ d: 0.16, l: 0.26 }, { d: -0.12, l: 0.24 }] }; const b1 = cierra(b, 1.24, 0.45, -1.10, B); const b0 = cierra(b, 1.72, 0.05, -1.10, { ...B, baja: 0.08 }); const b2 = cierra(b, 1.10, 0.35, -1.20, { ...B, baja: 0.19 });
      const paso = (p, A, B1, C1, d) => (t < T + 0.28 + d ? reubica(p, A, B1, lim((t - T + 0.52 - d) / 0.50), { primero: d ? 1 : 0 }) : reubica(p, B1, C1, lim((t - T - 0.28 - d) / 0.46))); a.posar(viva(paso(a, a0, a1, a2, 0), t)); b.posar(viva(paso(b, b0, b1, b2, 0.08), t, { fase: 2 }));
      encuadra(camara, { x: 0.05, zs: 0.95, alto: 3.58, techo: 120, suelo: 832 });
    } },
    { tipo: 'PM', en: 'chico', montar(e, camara, t) {
      const { messi, a, b, balon } = e; entrar(e, 'estadio', [messi, a, b, balon]); const G = w('ágil') - 0.06; const L = pasoDe(messi);
      if (t < G) { /* se agacha y pasa entre los dos */ const T = w('chico') + 0.24; const s0 = apoya(L, 'D'); const via = curvada(-0.10, 0.35, s0, (d) => (d < 0 ? 0.62 + 0.75 * Math.max(-1.2, d) : 0.62 + 0.70 * Math.min(1.35, d))); const u = t - T; const s = s0 + (u < 0 ? 2.3 : 1.45) * u; const cae = sube(t, T - 0.32, 0.28) * (1 - 0.6 * sube(t, T + 0.42, 0.40)); const q = trota(messi, { via, s, L, patada: 0.18, baja: mez(0.10, 0.32, cae), inclina: mez(0.20, 0.56, cae), bota: 0.012, cabeza: [mez(-0.08, -0.42, cae), -0.35 * cae, 0], cara: cara('valiente') });
        /* brazo abierto en el plano de la pantalla: hombro, codo, antebrazo y mano */ const abre = { ...q, manoI: { loc: true, en: [0.76, 0.50, 0.60], dedos: [0.55, 0.70, 0.35], palma: [-0.2, -0.45, 0.85], codo: [0.3, -1, -0.3], pose: 'relajada' } }; const m = secuencia(messi, t, q, [[T - 0.34, 0.28, abre], [T + 0.40, 0.34, q]]); messi.posar({ ...q, manoI: m.manoI, manoD: m.manoD }); rueda(balon, via, s + conduce(s, L, { cerca: 1.06, suelta: 0.12, pie: 'D' }), 0.24);
        const cierran = (p, x, z, r, sg, d) => { const p1 = cierra(p, x, z, r, { inclina: 0.26, cabeza: [0.25, sg * 0.10, 0] }); const p0 = cierra(p, x - sg * 0.30, z - 0.34, r, { inclina: 0.16, cabeza: [0.18, -sg * 0.10, 0] }); const p2 = cierra(p, x + sg * 0.10, z + 0.16, r - sg * 0.35, { baja: 0.15, inclina: 0.32, cabeza: [0.25, -sg * 0.55, 0], cara: cara('extrano') }); const q1 = t < T + 0.22 + d ? reubica(p, p0, p1, lim((t - T + 0.36 - d) / 0.34), { primero: sg > 0 ? 1 : 0 }) : reubica(p, p1, p2, lim((t - T - 0.22 - d) / 0.42)); return viva(q1, t, { fase: 2 * d }); }; a.posar(cierran(a, -1.06, -0.40, 0.95, 1, 0)); b.posar(cierran(b, 1.18, -0.60, -0.95, -1, 0.06));
        encuadra(camara, { zs: 1.25, alto: 3.30, techo: 90, suelo: 838 });
      } else { /* uno se venció hacia el lado equivocado; el otro gira tarde */ const T = w('ágil') + 0.24; const u = t - T; const M1 = { baja: 0.17, inclina: 0.20, lado: -0.30, pies: [{ d: -0.10, l: 0.42, y: 0.05, punta: 0.35 }, { d: 0.10, l: 0.30 }], cabeza: [0.10, -1.05, 0.10], cara: cara('extrano') }; const a1 = cierra(a, 0.40, -1.25, 0.75, M1); const a0 = cierra(a, 0.16, -1.20, 0.95, { ...M1, lado: -0.05, pies: [{ d: 0, l: 0.26 }, { d: 0.06, l: 0.26 }], cabeza: [0.15, -0.30, 0] }); const a2 = cierra(a, 0.62, -1.42, 0.10, { baja: 0.12, inclina: 0.18, cabeza: [0.08, -0.60, 0], cara: cara('extrano') }); a.posar(viva(u < 0.16 ? reubica(a, a0, a1, lim((u + 0.30) / 0.32), { primero: 1 }) : reubica(a, a1, a2, lim((u - 0.16) / 0.40)), t));
        const Lb = pasoDe(b) * 0.8; const sb = apoya(Lb, 'I'); b.posar(trota(b, { via: curvada(2.00, -3.2, sb, (d) => -1.05 + 0.5 * Math.max(0, d)), s: sb + (u < 0 ? 1.8 * u : 0.8 * (1 - Math.exp(-u * 2.2))), L: Lb, sep: 0.13, patada: 0.14, abre: 0.10, baja: 0.10, inclina: 0.24, cabeza: [0.10, -0.05, 0], cara: cara('extrano') }));
        const s0 = apoya(L, 'I'); const via = curvada(-0.62, 1.1, s0, (d) => -0.45 - 0.45 * Math.min(1, Math.max(-0.2, d))); const s = s0 + (u < 0 ? 2.6 : 1.30) * u; messi.posar(trota(messi, { via, s, L, baja: 0.08, inclina: 0.18, patada: 0.29, cabeza: [0, 0.35, 0], cara: cara('sereno', { boca: 0.40 }) })); rueda(balon, via, s + conduce(s, L, { cerca: 0.92, suelta: 0.14, pie: 'I' }), 0.04); encuadra(camara, { x: 0.05, zs: 1.9, alto: 3.15, techo: 110, suelo: 838 }); }
    } },
  ],
});
