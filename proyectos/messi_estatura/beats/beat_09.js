// Beat 09 · «Esa hormona no le regaló el talento porque solo repuso la que le faltaba. Otros niños reciben el mismo tratamiento y ninguno juega como él.»
// ESTADO: animado. El hueco de la cinta no lleva cifra. La pluma médica sale cerrada, con su tapa y dentro del botiquín.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, curva, sube, gesto, pulso } from '../utileria/animar.js';
import { campoClub, hierba } from '../utileria/lugares2.js';
import { reglaPie, botiquinAbierto, bancoLargo, balon as pelota } from '../utileria/objetos2.js';
import { R_PELOTA } from '../utileria/objetos.js';
import '../utileria/elenco2.js';
import { encuadra } from '../utileria/encuadre.js';
import { conDosManos } from '../utileria/agarres2.js';
import { persona, entrar, pies, mano, cara, marcasDe } from '../utileria/escena.js';
import { V3, lim, mez } from '../utileria/base3d.js';
import { secuencia, viva } from '../utileria/mover.js';
import { trota, recta, curvada, apoya, pasoDe, conduce, rueda } from '../utileria/carrera.js';

const w = palabras('beat_09'); const HUECO = [1.42, 1.66];
const de_pie = (p, x, z, giro = 0, sep = 0.12) => ({ pos: [x, p.alto, z], giro, pies: pies(p, [x - sep * Math.cos(giro), z + sep * Math.sin(giro), giro - 0.18], [x + sep * Math.cos(giro), z - sep * Math.sin(giro), giro + 0.18]) });
/** Crece entero, con los pies en el piso: `m` metros. Va después de `posar`. */
function crece(p, m) { const k = (m * 1.8) / p.ficha.alto; p.grupo.scale.setScalar(p.escala * k); p.grupo.position.y *= k; p.grupo.updateMatrixWorld(true); }

export const beat09 = armarBeat({
  id: 'beat_09', ambiente: 0.3,
  construir(ctx, { grupo }) {
    const sets = { campo: campoClub({ hojas: [-5, 5, -6, 8] }) }; const s = sets.campo; grupo.add(s); const tupida = hierba([-2.1, 0.1, -1.6, 2.0], 26000, '#6aa544', { alto: 1.05, semilla: 77, sombra: [-1.00, 0.40, 0.30] }); s.add(tupida); const [messi, a, b, c] = ['messi_13', 'tratado_a', 'tratado_b', 'tratado_c'].map((q) => persona(q)); const balones = [0, 1, 2, 3].map(() => pelota()); const regla = reglaPie({ alto: 1.86, cifras: false, hueco: HUECO }); const banca = bancoLargo(2.5, 0.92, 0.42, [-0.43, 0.43]); const botis = [0, 1, 2].map(() => botiquinAbierto()); banca.add(...botis); const tapas = botis.map((q) => q.children.at(-1)); s.add(regla, banca);
    return { tapas, sets, tupida, messi, a, b, c, balones, regla, banca, botis, actores: [messi, a, b, c, ...balones], marcas: marcasDe([messi, a, b, c]) };
  },
  planos: [
    { tipo: 'PG', en: 'Esa', montar(e, camara, t) {
      const { messi, balones: [ba], regla } = e; entrar(e, 'campo', [messi, ba]); e.tupida.visible = false; e.banca.visible = false; regla.visible = true; regla.position.set(0.34, 0, 0); regla.rellena(HUECO[0]); const H = w('hormona'); const R = w('regaló');
      /* descubre el hueco, lo toca con la punta de los dedos y se vuelve hacia la pelota */ const m0 = { ...de_pie(messi, -0.36, 0.06, 0.12), cabeza: [0.06, 0.05, 0], cara: cara('neutra') }; const m1 = { ...m0, cabeza: [-0.12, 0.36, 0], cara: cara('sereno', { mira: [0.22, 0.16] }) }; const m2 = { ...m1, inclina: -0.02, cabeza: [-0.20, 0.42, 0], manoI: mano([0.115, 2.50, 0.26], [0.45, 0.86, -0.22], [0.35, 0.05, -0.94], 'uno', [0.7, -0.7, 0.3]) }; const m3 = { ...m0, cabeza: [0.16, -0.62, 0], cara: cara('sereno', { mira: [-0.22, -0.25] }) };
      messi.posar(viva(secuencia(messi, t, m0, [[0.04, 0.32, m1], [H + 0.30, 0.36, m2, { arco: 0.16 }], [R - 0.10, 0.34, m3, { arco: 0.12 }]]), t, { ojos: [0.22, R] })); ba.position.set(-1.02, R_PELOTA, 0.42); ba.rotation.set(0.4, 0.7, 0);
      encuadra(camara, { x: -0.18, zs: 0.3, alto: 3.35, techo: 80, suelo: 828 });
    } },
    { tipo: 'PD', en: 'talento', montar(e, camara, t) {
      /* la pelota no se mueve: es la idea. Baja y se acerca la cámara */ const { balones: [ba], regla } = e; entrar(e, 'campo', [ba]); e.tupida.visible = false; e.banca.visible = false; regla.visible = false; e.tupida.visible = true; ba.position.set(-1.02, R_PELOTA, 0.42); ba.rotation.set(0.4, 0.7, 0); const k = 1 - sube(t, w('talento') - 0.10, 0.55); const c = 0.10 * sube(t, w('porque'), 0.5);
      camara([-1.02, 0.42 + 0.55 * k, 2.15 + 0.55 * k - c], [-1.02, 0.30, 0.42], 32, { sube: 205 });
    } },
    { tipo: 'PG', en: 'repuso', montar(e, camara, t) {
      const { messi, balones: [ba], regla } = e; entrar(e, 'campo', [messi, ba]); e.tupida.visible = false; e.banca.visible = false; regla.visible = true; regla.position.set(0.34, 0, 0); const F = w('faltaba');
      /* el tramo se rellena por golpes de voz y él sube con la cinta, justo hasta el borde */ const m = HUECO[0] + 0.06 * curva((t - w('repuso') - 0.04) / 0.28) + 0.06 * curva((t - w('que')+ 0.10) / 0.24) + 0.12 * curva((t - F + 0.02) / 0.32); regla.rellena(m);
      const m0 = { ...de_pie(messi, -0.36, 0.06, 0.12), cabeza: [-0.12, 0.36, 0], cara: cara('sereno', { mira: [0.22, 0.14] }) }; const m1 = { ...m0, cabeza: [-0.10, 0.36, 0], cara: cara('sereno', { boca: 0.45, ceja: 0.35, mira: [0.22, 0.14] }) }; const m2 = { ...m1, inclina: -0.02, cabeza: [0.02, -0.10, 0], cara: cara('carino', { boca: 0.6, mira: [0, 0] }) }; messi.posar(viva(secuencia(messi, t, m0, [[w('que'), 0.30, m1], [F + 0.44, 0.34, m2]]), t, { ojos: [F + 0.46] })); crece(messi, m - 0.02); ba.position.set(-1.02, R_PELOTA, 0.42); ba.rotation.set(0.4, 0.7, 0);
      encuadra(camara, { x: -0.18, y: 2.1, zs: 0.3, alto: 3.35, techo: 60, suelo: 834 });
    } },
    { tipo: 'PM', en: 'reciben', antes: 0.70, montar(e, camara, t) {
      const { a, b, c, balones, banca, botis, tapas } = e; entrar(e, 'campo', [a, b, c, ...balones.slice(1)]); e.tupida.visible = false; e.regla.visible = false; banca.visible = true; banca.position.set(0, 0, 0.62); const O = w('Otros'); const RE = w('reciben'); const Y = w('y');
      [[a, -0.86, 0.16], [b, 0, 0], [c, 0.86, -0.16]].forEach(([p, x, g], i) => {
        /* cada uno abre su botiquín con una mano mientras aprieta la pelota contra la cadera; luego la toma con las dos y la lanza un poco al aire */ const d = 0.10 * i; const ab = curva((t - O - 0.16 - d) / 0.42); const q = de_pie(p, x, -0.10, g); const en = (lx, y, lz) => [x + lx * Math.cos(g) + lz * Math.sin(g), y, -0.10 - lx * Math.sin(g) + lz * Math.cos(g)]; botis[i].position.set(x * 0.98, banca.alto, 0); botis[i].rotation.y = -g * 0.6; tapas[i].rotation.x = -1.85 * ab; botis[i].updateWorldMatrix(true, true);
        const sg = 1; const Cl = en(sg * [0.36, 0.36, 0.31][i], p.alto + 0.10, 0.14); const Cf = en(0, p.alto + 0.30, 0.36); const k = curva((t - RE - d) / 0.42); const C = Cl.map((v, j) => mez(v, Cf[j], k)); const u = lim((t - Y + 0.24 - 0.12 * i) / 0.42); const alto = 0.62 * u * (1 - u) * 1.5; const vuelo = Math.min(1, alto / 0.05); const f = conDosManos(p, C, g, R_PELOTA); const par = f.map((m) => ({ ...m, en: [m.en[0], m.en[1] - 0.03 * Math.sin(Math.PI * u), m.en[2]] }));
        const borde = tapas[i].localToWorld(V3(0, 0.085, 0.20)).toArray(); const tira = { en: [borde[0], borde[1] + 0.030, borde[2] - 0.16], dedos: [0, mez(-0.10, 0.55, ab), mez(0.98, 0.80, ab)], palma: [0, mez(-0.98, -0.75, ab), mez(-0.15, 0.60, ab)], codo: [-sg, -0.6, -0.4], pose: 'copa' };
        const [aprieta, libre] = sg > 0 ? ['manoI', 'manoD'] : ['manoD', 'manoI']; const [pa, li] = sg > 0 ? [par[1], par[0]] : par; const mira = [0.35, 0, -0.35][i]; const p0 = { ...q, pos: [q.pos[0], q.pos[1] - 0.012, q.pos[2] + 0.10], inclina: 0.27, cabeza: [0.16, 0, 0], cara: cara('sereno', { mira: [0, -0.25] }), [aprieta]: pa, [libre]: tira }; const p1 = { ...q, cabeza: [0.04, -g * 1.1 + mira, 0], cara: cara(['risa', 'carino', 'burla_amable'][i], { mira: [[0.15, 0, -0.15][i], 0] }), [aprieta]: pa, [libre]: li };
        const r = secuencia(p, t, p0, [[RE - 0.04 + d, 0.40, p1, { arco: 0.10 }]]); r.cabeza = [r.cabeza[0] - 0.30 * vuelo * Math.min(1, alto * 5), r.cabeza[1], r.cabeza[2]]; r[aprieta] = pa; p.posar(viva(r, t, { fase: 2 * i, ojos: [5.25 + d], cuanto: 0.5 })); const ba = balones[i + 1]; ba.position.set(C[0], C[1] + alto, C[2]); ba.rotation.set(0.5 + i - 2.4 * curva(u), 0.8 * i, 0.2); });
      encuadra(camara, { y: 2.3, zs: 0.80, alto: 2.55, techo: 165, suelo: 840, fov: 34 });
    } },
    { tipo: 'PG', en: 'ninguno', montar(e, camara, t) {
      const { messi, a, b, c, balones: [b0, b1, b2, b3] } = e; entrar(e, 'campo', [messi, a, b, c, b0, b1, b2, b3]); e.tupida.visible = false; e.regla.visible = e.banca.visible = false; const T = w('como') + 0.06;
      /* entra por la izquierda, pasa entre ellos con la pelota pegada al pie y sale por la derecha */ const L = pasoDe(messi); const s0 = apoya(L, 'D'); const via = curvada(-0.10, 0.5, s0, (d) => (d < 0 ? 0.80 + 0.30 * Math.min(2, -d) : 0.80 + 0.62 * Math.min(1.2, d))); const s = s0 + (t < T ? 2.7 : 1.75) * (t - T); messi.posar(trota(messi, { via, s, L, baja: 0.12, inclina: 0.20, abre: 0.05, cabeza: [-0.10, -0.35, 0], cara: cara('valiente', { boca: 0.35 }) })); rueda(b0, via, s + conduce(s, L, { cerca: 0.84, suelta: 0.13, pie: 'D' }), -0.04);
      /* los demás juegan a su aire: van más despacio y la pelota se les adelanta un poco */ [[a, b1, -1.32, -2.0, 0.5, 'I', 'risa', 0], [b, b2, 0.80, -3.6, -0.55, 'D', 'risa', 0.3], [c, b3, 1.56, -2.0, -0.75, 'I', 'burla_amable', 0.6]].forEach(([p, ba, x, z, r, pie, gesto1, f], i) => { const l = 0.72 * pasoDe(p); const q0 = apoya(l, pie); const v = recta(x, z, r, q0); const q = q0 + (t < T ? 1.15 : 0.75) * (t - T); const pasa = lim((t - T + 0.55) / 1.1); p.posar(trota(p, { via: v, s: q, L: l, baja: 0.05, inclina: 0.08, patada: 0.13, cara: cara(gesto1), cabeza: [0.08, [mez(-0.5, 0.55, pasa), mez(-0.1, 0.75, pasa), mez(-0.35, 0.55, pasa)][i], 0] })); rueda(ba, v, q + conduce(q, l, { cerca: 0.92, suelta: 0.26, pie }) + 0.02 * f); });
      camara([0.05, 0.92, 7.6], [0.05, 1.20, 0], 36, { sube: 170 });
    } },
  ],
});
