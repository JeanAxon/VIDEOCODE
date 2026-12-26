// Beat 12 · «Pero si bastara con ser bajito tu primo tendría ocho Balones de Oro. Su otra ventaja aparece sin la pelota y casi nadie la ve.»
// ESTADO: animado. Pelotas doradas genéricas: no se copia el trofeo.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, pulso } from '../utileria/animar.js';
import { estadio } from '../utileria/lugares2.js';
import { balon as pelota } from '../utileria/objetos2.js';
import { sala, sofa, repisaDorada, televisor, emite, alCampo, jugadaTele, sentar, pompa, dorado } from '../utileria/tanda3.js';
import { encuadra } from '../utileria/encuadre.js';
import { persona, entrar, cara, marcasDe } from '../utileria/escena.js';
import { lim, mez } from '../utileria/base3d.js';
import { secuencia, viva } from '../utileria/mover.js';
import { trota, recta, apoya, pasoDe, rueda } from '../utileria/carrera.js';

const w = palabras('beat_12'); const Z = -1.80; const CADERA = Z + 0.12; const TIRADO = { lejos: 0.68, abre: 0.27, alza: 0.04 };
const NACE = w('bastara') - 0.30; const OCHO = w('ocho') - 0.06; const VUELA = OCHO + 0.36; const CADA = 0.145; const SU = w('Su') - 0.06; const SIN = w('sin') - 0.06; const NADIE = w('nadie') - 0.06;
const sillon = (p, mas) => sentar(p, 0, CADERA, 0, { ...TIRADO, ...mas });

export const beat12 = armarBeat({
  id: 'beat_12', ambiente: 0.32,
  construir(ctx, { grupo }) {
    const sets = { sala: sala(), cuartoTele: sala(), estadio: estadio({ hojas: [-6, 6, -5, 6] }) }; grupo.add(...Object.values(sets)); const s = sofa(); s.position.set(0, 0, Z); const repisa = repisaDorada(); repisa.position.set(0, 2.86, -2.60); sets.sala.add(s, repisa); const tele = televisor(); tele.position.set(0, 0, -2.2); sets.cuartoTele.add(tele);
    const pompas = repisa.balones.map((b) => { const q = pompa(); q.position.set(b.position.x, b.position.y, b.position.z + 0.12); repisa.add(q); return q; });
    const [primo, messi, a, b, c] = ['primo', 'messi', 'defensa_a', 'defensa_b', 'defensa_c'].map((q) => persona(q)); const balon = pelota(); const e = { sets, raiz: grupo, repisa, pompas, tele, primo, messi, a, b, c, balon, actores: [primo, messi, a, b, c, balon] }; e.casa = marcasDe([primo]); e.campo = marcasDe([messi, a, b]); return e;
  },
  planos: [
    { tipo: 'PG', en: 'Pero', montar(e, camara, t) { // tirado en el sofá: la repisa se llena de pelotas y él se crece
      const { primo, repisa, pompas } = e; entrar(e, 'sala', [primo]); e.marcas = e.casa; repisa.balones.forEach((q, i) => dorado(q, gesto(t, NACE + 0.15 * i, 0.30, 1.4))); pompas.forEach((q) => q.pon(0));
      const a = sillon(primo, { inclina: -0.24, cabeza: [0.16, 0, 0], cara: cara('sereno', { boca: 0.3 }) }); const mira = { ...a, inclina: -0.26, cabeza: [-0.30, 0.18, 0.05], cara: cara('asombro', { mira: [0, 0.3] }) }; const creido = { ...a, inclina: -0.32, cabeza: [0.06, 0, 0.12], cara: cara('sereno', { boca: 0.85, ceja: 0.45 }) };
      const q = secuencia(primo, t, a, [[NACE + 0.12, 0.34, mira], [w('primo') - 0.10, 0.36, creido]]); q.cabeza = [q.cabeza[0] + 0.07 * Math.sin((t - w('primo')) * 12) * pulso(t, w('primo') + 0.12, 0.75), q.cabeza[1], q.cabeza[2]]; primo.posar(viva(q, t, { ojos: [0.35] })); encuadra(camara, { zs: Z + 0.6, alto: 4.05, techo: 95, suelo: 818 });
    } },
    { tipo: 'PM', en: 'ocho', montar(e, camara, t) { // levanta la mano y revientan una por una
      const { primo, repisa, pompas } = e; entrar(e, 'sala', [primo]); e.marcas = e.casa; repisa.balones.forEach((q, i) => { const x = t - VUELA - CADA * i; dorado(q, x < 0 ? 1 : x < 0.07 ? 1 + 1.6 * x : 0); pompas[i].pon(lim((x - 0.07) / 0.34)); });
      const a = sillon(primo, { inclina: -0.32, cabeza: [0.06, 0, 0.12], cara: cara('sereno', { boca: 0.85, ceja: 0.45 }) }); const alza = sillon(primo, { inclina: -0.22, cabeza: [-0.30, 0.40, 0], cara: cara('asombro', { mira: [0.1, 0.3] }), manoI: { loc: true, en: [0.62, 1.12, 0.16], dedos: [0.25, 1, 0.02], palma: [-0.25, 0, 1], codo: [1, -0.3, 0], pose: 'abierta' } });
      const otra = { ...alza, cabeza: [-0.30, -0.35, 0], cara: cara('asombro', { mira: [-0.1, 0.3] }), manoI: { ...alza.manoI, en: [0.56, 1.16, 0.18], dedos: [0.05, 1, 0.02] } }; const nada = sillon(primo, { inclina: -0.26, cabeza: [0.08, 0, 0], cara: cara('inseguro') });
      primo.posar(viva(secuencia(primo, t, a, [[OCHO + 0.04, 0.32, alza, { arco: 0.10 }], [VUELA + 0.45, 0.34, otra], [VUELA + 8 * CADA + 0.06, 0.34, nada, { arco: 0.10 }]]), t)); encuadra(camara, { zs: Z, alto: 3.98, techo: 62, suelo: 985, y: 2.3 });
    } },
    { tipo: 'PP', en: 'Su', montar(e, camara, t) { // se encoge de hombros y se vuelve hacia el televisor
      const { primo, repisa, pompas } = e; entrar(e, 'sala', [primo]); e.marcas = e.casa; repisa.balones.forEach((q) => dorado(q, 0)); pompas.forEach((q) => q.pon(0));
      const a = sillon(primo, { inclina: -0.20, cabeza: [0.06, 0, 0], cara: cara('inseguro') }); const enc = { ...a, pos: [a.pos[0], a.pos[1] + 0.045, a.pos[2]], cabeza: [0.14, 0.04, 0.14], cara: cara('extrano', { ceja: 0.7 }) }; const mira = { ...a, tuerce: 0.12, cabeza: [0.02, 0.62, 0.06], cara: cara('extrano', { mira: [0.22, 0] }) }; const intriga = { ...mira, inclina: -0.06, cabeza: [-0.02, 0.66, 0.02], cara: cara('asombro', { mira: [0.22, 0], abreBoca: 0.012 }) };
      primo.posar(viva(secuencia(primo, t, a, [[SU + 0.06, 0.24, enc], [SU + 0.38, 0.32, mira], [w('aparece') - 0.08, 0.32, intriga]]), t, { ojos: [SU + 0.42] })); const y = 2.12; camara([-0.25, y, Z + 3.1], [0.02, y, Z], 34, { sube: 150 });
    } },
    { tipo: 'PG', en: 'sin', montar(e, camara, t) { // todos detrás de la pelota; la cámara entra y se va hacia el que nadie mira
      const { messi, a, b, c, balon, tele } = e; entrar(e, 'cuartoTele', []); emite(e, [messi, a, b, c, balon]); e.marcas = undefined; jugadaTele(e, t - SIN - 0.85); const k = sube(t, w('pelota') + 0.12, NADIE - w('pelota') - 0.08);
      camara([0.50 * k, mez(tele.centro, tele.centro + 0.10, k), mez(2.45, 0.35, k)], [0.50 * k, mez(tele.centro, tele.centro + 0.10, k), -2.2], 36, { sube: mez(110, 150, k) });
    } },
    { tipo: 'PG', en: 'nadie', montar(e, camara, t) { // todos pasan de largo; él, quieto, los mira ir
      const { messi, a, b, balon } = e; alCampo(e); entrar(e, 'estadio', [messi, a, b, balon]); e.marcas = e.campo; const m0 = { pos: [-0.35, messi.alto, 0], giro: 0.35, pies: [[-0.50, messi.tobillo, 0.05, 0.15, 0], [-0.20, messi.tobillo, -0.05, 0.55, 0]], cabeza: [0, 0.35, 0], cara: cara('sereno') };
      messi.posar(viva(secuencia(messi, t, m0, [[NADIE + 0.72, 0.50, { ...m0, giro: 0.22, cabeza: [0, -0.62, 0], cara: cara('sereno', { mira: [-0.16, 0] }) }]]), t, { ojos: [NADIE + 0.75] }));
      const va = (p, x, z, r, pie, cuando) => { const L = pasoDe(p); const s0 = apoya(L, pie) + 6 * L; const via = recta(x, z, r, s0); const s = s0 + 4.4 * (t - cuando); p.posar(trota(p, { via, s, L, cara: cara('valiente') })); return { via, s }; };
      va(a, 2.0, -5.2, 1.35, 'I', NADIE + 0.55); const q = va(b, 0.6, -4.2, -1.45, 'D', NADIE + 1.05); rueda(balon, q.via, q.s + 1.15); encuadra(camara, { zs: 0, alto: 3.9, techo: 200, suelo: 828 });
    } },
  ],
});
