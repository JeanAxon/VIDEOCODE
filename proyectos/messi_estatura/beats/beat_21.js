// Beat 21 · «Además Messi ha dado unos ciento cincuenta pases de gol más que él. No solo termina las jugadas porque también las inventa para otros.»
// ESTADO: animado. Son 150 líneas exactas; «unos» va siempre en el rótulo.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, curva } from '../utileria/animar.js';
import { estadio } from '../utileria/lugares2.js';
import { balon as pelota } from '../utileria/objetos2.js';
import { R_PELOTA } from '../utileria/objetos.js';
import { persona, entrar, cara, marcasDe } from '../utileria/escena.js';
import { corre, delanteDe } from '../utileria/futbol.js';
import { lim, mez, V3 } from '../utileria/base3d.js';
import { secuencia, viva } from '../utileria/mover.js';
import { reubica } from '../utileria/carrera.js';
import { planta, brazoAbierto, abiertos } from '../utileria/tanda4.js';
import { dePie, enAlto, torre, canchaAire, pases, porteria, cintaLarga, listo, golpe, rodar, entreTomas, toma, PASO } from '../utileria/tanda5.js';

const w = palabras('beat_21');
const ALTURA = 14; // la torre, vista desde arriba, exagerada a propósito
const SUELTA = w('Messi') - 0.10; const TOCA = w('cincuenta') + 0.12; const CAE = [1.6, 11]; // dónde toca el césped
/** Vencido: se tiró hacia un lado y llegó tarde (como en el beat 18). */
const vencido = (p, x, z, r, s, mas = {}) => corre(p, { x, z, r, baja: 0.20, inclina: 0.20, lado: -s * 0.34, pies: s > 0 ? [{ d: -0.10, l: 0.42, y: 0.05, punta: 0.35 }, { d: 0.10, l: 0.28 }] : [{ d: 0.10, l: 0.28 }, { d: -0.10, l: 0.42, y: 0.05, punta: 0.35 }], ...abiertos(0.64, 0.30, 0.14), cabeza: [0.10, 0, 0], cara: cara('extrano'), ...mas });

export const beat21 = armarBeat({
  id: 'beat_21', ambiente: 0.32,
  rotulos: [{ texto: 'UNOS 150|PASES DE GOL MÁS', de: w('pases') - 0.04, a: w('No') - 0.06, y: 146, px: 64, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { aire: canchaAire(), estadio: estadio({ hojas: [-5, 5, -5, 8] }) }; grupo.add(...Object.values(sets)); const [messi, a, b, amigo] = ['messi', 'defensa_a', 'defensa_b', 'companero_pro'].map((q) => persona(q)); const balon = pelota(); const t1 = torre(8, 0); t1.position.set(0, ALTURA - 8 * PASO, 22); t1.nivel(8); const red = pases(); const arco = porteria(4.4, 2.5); const hilo = cintaLarga([[-0.72, 0.05, 0.85], [0.10, 0.05, -1.2], [0.62, 0.05, -4.15]], { ancho: 0.12, brilla: 0.5 });
    return { sets, messi, a, b, amigo, balon, t1, red, arco, hilo, actores: [messi, a, b, amigo, balon, t1, red, arco, hilo], marcas: marcasDe([messi, a, b, amigo]) };
  },
  planos: [
    { tipo: 'POV', en: 'Además', montar(e, camara, t) {
      /* suelta la pelota desde lo alto, caemos con ella y, al tocar, enciende una línea, y otra, y otra */
      const { messi, balon, t1, red } = e; const abajo = t >= TOCA; const alto = t < TOCA + 0.05; entrar(e, 'aire', [...(alto ? [messi, t1] : []), ...(t < TOCA + 0.9 ? [balon] : []), ...(abajo ? [red] : [])]);
      if (alto) { const lleva = { loc: true, en: [-0.44, 0.50, 0.44], dedos: [-0.30, 0.08, 0.95], palma: [0, 1, 0.05], codo: [-0.5, -1, -0.1], pose: 'ofrecer' }; const m0 = dePie(messi, -0.1, 22, Math.PI - 0.25, 0.16, { inclina: 0.06, cabeza: [0.20, -0.30, 0], manoD: lleva, cara: cara('sereno') }); const m1 = { ...m0, inclina: 0.12, cabeza: [0.36, -0.25, 0], manoD: { ...lleva, en: [-0.46, 0.44, 0.50], dedos: [-0.25, -0.45, 0.85], palma: [0, 0.80, 0.60] } }; messi.posar(viva(enAlto(secuencia(messi, t, m0, [[SUELTA - 0.18, 0.26, m1]]), ALTURA), t)); }
      const mano = [0.80, ALTURA + 2.62, 20.75]; if (alto) { const p = messi.brazos[0].mano.interior.localToWorld(V3(0, -0.03, 0.06)); mano.splice(0, 3, p.x, p.y + R_PELOTA + 0.01, p.z); } const u = t - SUELTA; const k = lim(u / (TOCA - SUELTA));
      if (u < 0) balon.position.set(...mano); else if (!abajo) balon.position.set(mez(mano[0], CAE[0], k), mez(mano[1], R_PELOTA, k * k), mez(mano[2], CAE[1], k)); else { const v = t - TOCA; balon.position.set(CAE[0] - 0.5 * v, R_PELOTA + 1.3 * Math.abs(Math.sin(v * 5)) * Math.exp(-v * 2.2), CAE[1] - 5 * v); } balon.rotation.set(0.5 - Math.max(0, u) * 5, 0.4, 0.2);
      if (abajo) red.ver(mez(0.045 * lim((t - TOCA) / 0.40), 1, curva((t - TOCA - 0.30) / 1.75)));
      const A = [[0.7, ALTURA + 5.8, 30.4], [0.25, ALTURA - 2.2, 14], 34, 90]; const B = [[3.4, 7.2, 20.5], [1.5, 0.6, 10.2], 38, 60]; const C = [[0, 33, 24], [0, 0, -7], 36, -190]; if (t < TOCA + 0.10) entreTomas(camara, A, B, curva((t - SUELTA - 0.02) / (TOCA + 0.10 - SUELTA))); else entreTomas(camara, B, C, curva((t - TOCA - 0.10) / 1.25));
    } },
    { tipo: 'PG', en: 'No', montar(e, camara, t) {
      /* corre hacia la pelota y arma la pierna; en «termina» amaga, los dos se tiran y él ya mira el hueco */
      const { messi, a, b, balon } = e; entrar(e, 'estadio', [messi, a, b, balon]); const N = w('No') - 0.06; const T = w('termina') + 0.04;
      const R0 = corre(messi, { x: -0.80, z: 0.42, r: 0.95, baja: 0.08, inclina: 0.20, delante: 'I', pies: [{ d: 0.28, l: 0.08 }, { d: -0.30, l: 0.08, y: 0.12, punta: 0.9 }], cabeza: [0.10, -0.05, 0], cara: cara('valiente') }); const R1 = corre(messi, { x: 0, z: 0.9, r: 0.95, baja: 0.09, inclina: 0.10, abre: 0.08, delante: 'D', pies: [{ d: -0.40, l: 0.08, y: 0.36, punta: 1.0 }, { d: 0.08, l: 0.08 }], cabeza: [0.16, -0.10, 0], cara: cara('valiente') });
      const R2 = corre(messi, { x: 0.0, z: 0.95, r: 0.40, baja: 0.10, inclina: 0.10, delante: 'I', abre: 0.06, pies: [{ d: 0.16, l: 0.12 }, { d: -0.06, l: 0.10 }], cabeza: [0.08, 0, 0], cara: cara('valiente') }); const R3 = { ...R2, cabeza: [-0.02, 0.62, 0], cara: cara('sereno', { boca: 0.4, mira: [0.2, 0] }) };
      let q = t < T ? reubica(messi, R0, R1, lim((t - N) / 0.44), { primero: 1 }) : reubica(messi, R1, R2, lim((t - T) / 0.36), { primero: 0 }); if (t > w('jugadas')) q = secuencia(messi, t, R2, [[w('jugadas') + 0.06, 0.32, R3]]); messi.posar(viva(q, t, { cuanto: 0.4 }));
      const [bx, bz] = delanteDe(0, 0.9, 0.95, 0.80, -0.12); if (t < T + 0.30) rodar(balon, [bx - 0.35, bz - 0.24], [bx, bz], 1 - (1 - lim((t - N) / 0.5)) ** 2); else rodar(balon, [bx, bz], [bx - 0.16, bz + 0.10], curva((t - T - 0.30) / 0.4));
      const tira = (p, A, B1, d) => p.posar(viva(reubica(p, A, B1, lim((t - T - d) / 0.50), { primero: d > 0.12 ? 0 : 1, alza: 0.12 }), t, { fase: d * 9 })); tira(a, planta(a, -1.28, -0.75, 0.55), vencido(a, -1.42, -0.45, 0.35, -1), 0.08); tira(b, planta(b, 1.36, -0.75, -0.55), vencido(b, 1.46, -0.50, -0.30, 1), 0.16);
      entreTomas(camara, toma({ zs: 0.9, alto: 3.70, techo: 170, suelo: 825, y: 0.9 }), toma({ zs: 1.0, alto: 3.50, techo: 170, suelo: 815, y: 1.6 }), sube(t, T, 0.7));
    } },
    { tipo: 'PG', en: 'también', montar(e, camara, t) {
      /* el pase sale por el hueco entre los dos, hacia el compañero solo */
      const { messi, a, b, amigo, balon, arco, hilo } = e; const T = w('inventa') - 0.08; const va = lim((t - T) / 0.52); const v = 1 - (1 - va) ** 1.5; entrar(e, 'estadio', [messi, a, b, amigo, balon, arco, ...(va > 0 ? [hilo] : [])]); const L = [-1.38, 1.25, 2.55]; const base = listo(messi, ...L, { cabeza: [0.05, 0.05, 0], cara: cara('sereno') });
      messi.posar(viva(secuencia(messi, t, base, golpe(messi, T, L, { k: 0.60, base, vuelve: 0.45, mas: { cabeza: [0.02, 0.05, 0], cara: cara('sereno') } })), t)); const gira = sube(t, T + 0.10, 0.35); a.posar(vencido(a, -0.62, -1.7, 0.5, -1, { cabeza: [0.08, 0.7 * gira, 0] })); b.posar(vencido(b, 1.66, -1.2, -0.4, 1, { cabeza: [0.08, -0.7 * gira, 0] }));
      if (va <= 0) { balon.position.set(-0.80, R_PELOTA, 0.62); balon.rotation.set(0.5, 0.3, 0.7); } else { const p = hilo.curva.getPointAt(Math.max(0.001, v)); rodar(balon, [-0.72, 0.85], [p.x, p.z], 1); } hilo.hasta(Math.max(0, v - 0.03)); arco.position.set(0.55, 0, -8.6);
      const am = (sal) => corre(amigo, { x: 0.72, z: -4.75, r: -0.12, baja: 0.06, inclina: 0.06, pies: [{ d: 0.05, l: 0.14 }, { d: -0.05, l: 0.14 }], manoI: { ...brazoAbierto(1, 0.50, 0.98 + sal, 0.10, 'abierta'), dedos: [0.25, 0.95, 0.10], palma: [0, 0, 1] }, cabeza: [0.05, 0, 0], cara: cara('risa') }); amigo.posar(am(0.05 * Math.sin(t * 13) * (1 - va)));
      entreTomas(camara, toma({ x: 0.15, zs: 1.2, alto: 3.75, techo: 150, suelo: 830, y: 2.5 }), toma({ x: 0.25, zs: 0.6, alto: 3.55, techo: 150, suelo: 850, y: 2.3 }), sube(t, T, 0.6));
    } },
    { tipo: 'PM', en: 'otros', montar(e, camara, t) {
      /* el gol: la pelota entra, él se gira y señala a quien se la dio */
      const { amigo, balon, arco } = e; entrar(e, 'estadio', [amigo, balon, arco]); const T = w('otros') - 0.06; arco.position.set(-0.45, 0, -3.4); const g = lim((t - T) / 0.26); balon.position.set(mez(0.0, -0.95, g), mez(0.9, 1.35, g) - 1.15 * lim((t - T - 0.26) / 0.45) ** 2, mez(-0.6, -4.35, g)); balon.rotation.set(-t * 9 * (1 - lim((t - T) / 0.7)), 0.4, 0.3);
      const m0 = dePie(amigo, 0.42, 0.6, -1.75, 0.16, { cabeza: [0, 0.10, 0], cara: cara('valiente') }); const m1 = dePie(amigo, 0.42, 0.6, -0.30, 0.18, { cabeza: [0, -0.15, 0], cara: cara('risa') }); const m2 = { ...m1, manoD: { loc: true, en: [-0.72, 0.66 + 0.02 * Math.sin(t * 12), 0.26], dedos: [-0.93, 0.08, 0.30], palma: [0, -1, 0], codo: [-0.2, -1, -0.3], pose: 'uno' }, cabeza: [0, -0.35, 0] };
      amigo.posar(viva(t < T + 0.60 ? reubica(amigo, m0, m1, lim((t - T - 0.16) / 0.42), { primero: 0 }) : secuencia(amigo, t, m1, [[T + 0.58, 0.28, m2, { arco: 0.12 }]]), t));
      camara([0, 2.45, 6.1], [0, 2.35, 0.6], 34, { sube: 95 });
    } },
  ],
});
