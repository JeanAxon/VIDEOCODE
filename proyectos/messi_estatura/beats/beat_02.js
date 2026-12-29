// Beat 02 · «Eso habría medido de adulto sin tratamiento según su propio médico. A los once años medía uno treinta. Parecía un niño de ocho o nueve.»
// ESTADO: animado.
// La regla de este beat empieza en 1,05 m, como las de consulta: así ningún número cae bajo el rótulo ni bajo el subtítulo.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, curva, sube, pulso } from '../utileria/animar.js';
import { cuartoPuerta } from '../utileria/lugares.js';
import { escuadra } from '../utileria/objetos.js';
import { persona, entrar, pies, mano, cara, marcasDe, sombraPlana } from '../utileria/escena.js';
import { lim, mez } from '../utileria/base3d.js';
import { secuencia, viva, mezCara, camina } from '../utileria/mover.js';

const w = palabras('beat_02'); const M = 1.8; const TOPE = 0.034;
const de_pie = (p, x, z, giro = 0, sep = 0.12) => ({ pos: [x, p.alto, z], giro, pies: pies(p, [x - sep * Math.cos(giro), z + sep * Math.sin(giro), giro - 0.18], [x + sep * Math.cos(giro), z - sep * Math.sin(giro), giro + 0.18]) });
/** El tope une la regla (x = 0) con la cabeza; el médico lo toma por la punta con la mano en línea con el antebrazo: dedos por detrás, pulgar delante. Con la palma encima, la muñeca se quebraba. */
const medir = (e, x, y, fin) => { e.esc.position.set(x, y, 0); e.esc.puente(-x, fin - x); };
const tomaTope = (fin, y, codo = [0.6, -0.8, 0.4]) => mano([fin + 0.055, y + TOPE - 0.125, 0.30], [-0.30, 0.95, -0.05], [-0.95, -0.30, 0], 'placa', codo);

export const beat02 = armarBeat({
  id: 'beat_02', ambiente: 0.32,
  rotulos: [{ texto: 'ESTIMACIÓN DE|SU MÉDICO', de: 0, a: w('A') - 0.06, y: 150, px: 62 }, { texto: '1,30 M', de: w('uno') - 0.04, a: w('niño') - 0.06, y: 146, px: 104, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { puerta: cuartoPuerta() }; grupo.add(sets.puerta); const [messi, medico, silueta, nino] = ['messi_11', 'medico', 'silueta', 'nino_8'].map((q) => persona(q)); const esc = escuadra();
    return { sets, messi, medico, silueta, nino, esc, actores: [messi, medico, silueta, nino, esc], marcas: marcasDe([messi, medico, nino]) };
  },
  planos: [
    { tipo: 'PD', en: 'Eso', montar(e, camara, t) {
      const { medico, silueta, esc } = e; const T = w('medido'); const baja = curva((t - 0.06) / (T - 0.06)); const y = mez(1.685, 1.60, baja) * M + 0.012 * pulso(t, T, 0.20); const toca = t >= T - 0.05; esc.riel(1.05, 1.715);
      entrar(e, 'puerta', [medico, silueta, esc]).cinta.tramo(1.05, 1.665).marca(toca ? 1.60 : null);
      silueta.posar({ ...de_pie(silueta, 0.42, 0.10, 0), piso: null }); sombraPlana(silueta, 0.19, 1 - 0.010 * pulso(t, T, 0.24)); medir(e, 0.42, y, 0.70);
      medico.posar(viva({ ...de_pie(medico, 1.34, 0.72, -1.75, 0.16), inclina: 0.04, manoD: tomaTope(0.70, y + 0.010 * pulso(t, w('adulto'), 0.4)), cara: cara('sereno') }, t));
      const z = curva(t / 1.7); camara([0.36, 2.50, 4.95 - 0.22 * z], [0.36, 2.50, 0], 32, { sube: 126 });
    } },
    { tipo: 'PM', en: 'tratamiento', montar(e, camara, t) {
      const { messi, medico, silueta, esc } = e; entrar(e, 'puerta', [messi, medico, silueta, esc]).cinta.tramo(1.05, 1.665).marca(1.60); esc.riel(1.05, 1.715);
      silueta.posar({ ...de_pie(silueta, 0.60, 0.10, 0), piso: null }); sombraPlana(silueta); medir(e, 0.60, 1.60 * M, 0.90);
      const base = de_pie(medico, 1.56, 0.62, -0.46, 0.16); const toma = { ...base, cabeza: [0.20, -0.62, 0], cara: cara('sereno', { mira: [-0.2, -0.05] }), manoD: tomaTope(0.90, 1.60 * M, [0.2, -1, 0.3]) }; const mira = { ...toma, cabeza: [0.30, -0.50, 0], cara: cara('sereno', { boca: 0.35, mira: [-0.22, -0.25] }) }; const suelta = { ...base, cabeza: [0.26, -0.46, 0], cara: cara('sereno', { boca: 0.35, mira: [-0.22, -0.22] }), manoD: { loc: true, en: [-0.42, 0.10, 0.16], dedos: [-0.05, -1, 0.2], palma: [1, 0, 0.1], codo: [-0.7, -0.3, -0.6] } };
      const q = secuencia(medico, t, toma, [[w('su'), 0.40, mira], [w('médico') + 0.14, 0.62, suelta, { arco: 0.16 }]]); q.cabeza = [q.cabeza[0] + 0.15 * pulso(t, w('según'), 0.34) + 0.17 * pulso(t, w('médico') - 0.06, 0.36), q.cabeza[1], q.cabeza[2]]; medico.posar(viva(q, t, { fase: 2, ojos: [2.62, 3.75] }));
      const n0 = { ...de_pie(messi, -0.38, 0.80, 0.55), cabeza: [-0.12, 0.30, 0], cara: cara('sereno', { mira: [0.15, 0.10] }) }; const n1 = { ...n0, inclina: -0.03, cabeza: [-0.34, 0.45, 0], cara: cara('asombro', { mira: [0.15, 0.15], abreBoca: 0.02 }) }; const n2 = { ...n0, cabeza: [-0.20, 0.34, 0.05], cara: cara('inseguro', { mira: [0.12, 0.12] }) }; messi.posar(viva(secuencia(messi, t, n0, [[w('tratamiento') + 0.10, 0.45, n1], [w('médico') + 0.25, 0.5, n2]]), t, { ojos: [2.9, 4.05] }));
      camara([0.52, 2.42, 8.2], [0.52, 2.35, 0], 34);
    } },
    { tipo: 'PP', en: 'once', montar(e, camara, t) {
      const { messi, esc } = e; /* el tope corre por el riel y se sostiene solo: sin mano */ entrar(e, 'puerta', [messi, esc]).cinta.tramo(1.05, 1.46).marca(null); esc.riel(1.05, 1.50);
      const T = w('uno'); const y = mez(mez(1.455, 1.375, sube(t, w('once') + 0.02, 0.5)), 1.30, curva((t - w('medía') + 0.12) / (T - w('medía') + 0.12))); const toca = pulso(t, T - 0.02, 0.30); medir(e, -0.42, y * M - 0.008 * toca, 0.37);
      const arriba = lim((y - 1.30) / 0.15); const lado = sube(t, w('Parecía') - 0.05, 0.38); const pr = de_pie(messi, -0.42, 0.34, 0); pr.pos[1] -= 0.014 * toca;
      const ca = mezCara(messi, cara('asombro', { abreBoca: 0.012, mira: [0.10, 0.34] }), cara('sereno', { ceja: 0.35, mira: [0.02, mez(0.10, 0.02, sube(t, T + 0.25, 0.3))] }), 1 - arriba); messi.posar(viva({ ...pr, cabeza: [-0.05 * arriba + 0.05 * toca, 0.34 * lado, 0], cara: mezCara(messi, ca, cara('extrano', { mira: [0.30, 0.02] }), lado) }, t, { cuanto: 0.4, ojos: [T, 6.75] }));
      camara([-0.16, 2.34, 4.1], [-0.16, 2.34, 0], 32, { sube: 150 });
    } },
    { tipo: 'PG', en: 'niño', montar(e, camara, t) {
      const { messi, nino } = e; entrar(e, 'puerta', [messi, nino]).cinta.tramo(1.05, 1.665).marca(null); const t0 = w('niño') - 0.06; const LL = 0.98; const N = w('nueve');
      const m0 = { ...de_pie(messi, -0.52, 0.42, 0.20), cabeza: [0, 0.10, 0], cara: cara('sereno') }; const m1 = { ...m0, cabeza: [0, 0.55, 0], cara: cara('extrano', { mira: [0.28, 0] }) }; const m2 = { ...m1, cabeza: [-0.10, 0.50, -0.06], cara: cara('asombro', { mira: [0.26, 0.18], abreBoca: 0.018 }) }; messi.posar(viva(secuencia(messi, t, m0, [[t0 + 0.15, 0.4, m1], [N + 0.14, 0.36, m2], [N + 0.62, 0.3, { ...m1, cabeza: [0.03, 0.62, 0.05] }]]), t, { ojos: [8.3] }));
      const an = camina(nino, { desde: [1.72, 0.42], rumbo: -Math.PI / 2, total: 1.20, s: 1.20 * lim((t - t0 + 0.10) / LL) ** 0.92, L: 0.36, sep: 0.085 }); const llega = { ...de_pie(nino, 0.52, 0.42, -0.20), cabeza: [0, -0.55, 0], cara: cara('asombro', { mira: [-0.28, 0], abreBoca: 0.014 }) };
      const compara = { ...llega, inclina: -0.05, cabeza: [-0.16, -0.46, 0.09], cara: cara('extrano', { mira: [-0.28, 0.20] }) }; /* con la mano en alto para comparar tapaba el 130 */ const encoge = { ...llega, inclina: 0.02, cabeza: [0.04, -0.60, -0.05], cara: cara('asombro', { mira: [-0.30, 0], abreBoca: 0.022 }) };
      nino.posar(viva(secuencia(nino, t, { ...an, cabeza: [0, 0.30, 0], cara: cara('sereno') }, [[t0 + LL - 0.22, 0.36, llega], [N - 0.02, 0.36, compara], [N + 0.52, 0.32, encoge]]), t, { fase: 2, ojos: [9.05] }));
      camara([0, 1.95, 7.9], [0, 1.95, 0], 36, { sube: 348 });
    } },
  ],
});
