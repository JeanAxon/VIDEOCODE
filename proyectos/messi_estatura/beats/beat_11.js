// Beat 11 · «Corre en tu casa con pasos cortos y gira de golpe hacia un lado. Ahora hazlo con zancadas largas y verás que te cuesta más frenar.»
// ESTADO: animado. Mundo común a los cinco planos: raya en x = −0,75 y espalda del sofá en x = 1,15. Pasos cortos: 0,26 u; zancadas: 1 u.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, pulso } from '../utileria/animar.js';
import { sala, sofa, cuadro, rayaPiso, SOFA, PULGAR } from '../utileria/tanda3.js';
import { encuadra } from '../utileria/encuadre.js';
import { persona, entrar, pies, cara, marcasDe } from '../utileria/escena.js';
import { lim, mez } from '../utileria/base3d.js';
import { secuencia, viva } from '../utileria/mover.js';
import { corre } from '../utileria/futbol.js';
import { trota, recta, reubica } from '../utileria/carrera.js';

const w = palabras('beat_11'); const RAYA = -0.75; const BORDE = 1.15; const DER = Math.PI / 2;
const GIRA = w('gira') - 0.06; const LADO = w('lado') - 0.10; const ARRANCA = w('hazlo') + 0.14; const VERAS = w('verás') - 0.06; const CUESTA = w('cuesta') - 0.06; const SOFA_T = CUESTA + 0.50;
/** El hijo hace de juez: x, z y hacia dónde mira. */
const juez = (p, x, z, g, mas = {}) => ({ pos: [x, p.alto, z], giro: g, pies: pies(p, [x - 0.11 * Math.cos(g), z + 0.11 * Math.sin(g), g - 0.15], [x + 0.11 * Math.cos(g), z - 0.11 * Math.sin(g), g + 0.25]), cara: cara('sereno'), ...mas });
/** Se pasó de la raya: el pie derecho pisa el mismo punto en los dos últimos planos. */
const pasado = (p) => corre(p, { x: RAYA + 0.50, z: 0.32, r: DER, baja: 0.10, inclina: -0.04, pies: [{ d: -0.10, l: 0.09 }, { d: 0.30, l: 0.09, y: 0.012, punta: -0.20 }], cara: cara('asombro') });

export const beat11 = armarBeat({
  id: 'beat_11', ambiente: 0.32,
  construir(ctx, { grupo }) {
    const sets = { sala: sala() }; grupo.add(sets.sala); const s = sofa(); s.rotation.y = DER; const raya = rayaPiso(3.0); raya.position.set(RAYA, 0.004, -0.35); const q = cuadro(1.2, 0.86); q.position.set(0.15, 3.25, -2.56); sets.sala.add(s, raya, q);
    const [papa, hijo] = ['papa_casa', 'hijo_casa'].map((x) => persona(x)); return { sets, papa, hijo, mueble: s, actores: [papa, hijo], marcas: marcasDe([papa, hijo]) };
  },
  planos: [
    { tipo: 'PD', en: 'Corre', montar(e, camara, t) { // pasitos: la cámara va con él y el último pie pisa la raya
      const { papa, hijo } = e; entrar(e, 'sala', [papa, hijo]); e.mueble.position.set(BORDE - SOFA.espalda, 0, -0.95);
      const L = 0.26; const s = mez(0.90, 12 * L - 0.33 * L, lim(t / GIRA)); const x0 = RAYA - 12 * L; papa.posar(trota(papa, { via: recta(x0, 0.35, DER), s, L, sep: 0.055, patada: 0.13, baja: 0.055, bota: 0.012, inclina: 0.10, brazos: 0.6, cara: cara('valiente') }));
      hijo.posar(viva(juez(hijo, RAYA + 0.62, -1.5, -0.45, { cabeza: [0.20, -0.25, 0] }), t, { ojos: [1.2] })); encuadra(camara, { x: x0 + s + 0.06, zs: 0.35, alto: 1.42, techo: 230, suelo: 812, y: 0.72, fov: 34 });
    } },
    { tipo: 'PG', en: 'gira', montar(e, camara, t) { // el pie derecho queda clavado en la raya y el cuerpo gira sobre él
      const { papa, hijo } = e; entrar(e, 'sala', [papa, hijo]); e.mueble.position.set(BORDE - SOFA.espalda, 0, -0.95);
      const a = corre(papa, { x: RAYA - 0.09, z: 0.42, r: DER, baja: 0.07, inclina: 0.12, delante: 'I', pies: [{ d: 0.06, l: 0.06 }, { d: -0.20, l: 0.06, y: 0.08, punta: 0.6 }], cara: cara('valiente') });
      const b = corre(papa, { x: RAYA + 0.24, z: 0.42, r: 0.30, baja: 0.09, inclina: 0.14, lado: 0.12, delante: 'D', abre: 0.05, pies: [{ d: 0.0, l: 0.16 }, { d: 0.16, l: 0.24 }], cabeza: [0, 0.15, 0], cara: cara('risa', { abreBoca: 0.015 }) });
      const c = { ...b, pos: [b.pos[0] + 0.02, b.pos[1] + 0.05, b.pos[2]], inclina: 0.02, lado: 0, cabeza: [0, 0.55, 0], cara: cara('risa') };
      papa.posar(viva(t < LADO - 0.1 ? reubica(papa, a, b, lim((t - GIRA - 0.06) / 0.46), { primero: 0, alza: 0.12 }) : secuencia(papa, t, b, [[LADO - 0.1, 0.40, c]]), t));
      const k0 = juez(hijo, RAYA + 1.05, -0.95, -0.45, { cabeza: [-0.10, -0.25, 0] }); const y = 0.02 * Math.sin((t - LADO) * 16) * pulso(t, LADO + 0.28, 0.6);
      const k1 = { ...k0, cabeza: [-0.12, -0.2, 0.08], cara: cara('risa'), manoI: { loc: true, en: [0.30, 0.72 + y, 0.30], dedos: [-0.92, 0.05, 0.38], palma: [-0.38, 0, -0.92], codo: [1, -0.6, -0.2], pose: PULGAR } };
      hijo.posar(viva(secuencia(hijo, t, k0, [[LADO, 0.32, k1, { arco: 0.06 }]]), t, { ojos: [GIRA + 0.4] })); encuadra(camara, { x: RAYA + 0.45, zs: 0.42, alto: 3.45, techo: 200, suelo: 830 });
    } },
    { tipo: 'PG', en: 'Ahora', montar(e, camara, t) { // toma impulso y repite la carrera con zancadas
      const { papa, hijo } = e; entrar(e, 'sala', [papa, hijo]); e.mueble.position.set(BORDE - SOFA.espalda, 0, -0.95);
      const s = 2.02 * lim((t - ARRANCA) / (VERAS - ARRANCA)) ** 1.5; const q = trota(papa, { via: recta(RAYA + 0.354 - 2, 0.42, DER), s, L: 1, inclina: 0.22, patada: 0.24, cara: cara('valiente') }); const g = pulso(t, w('Ahora') - 0.02, ARRANCA - w('Ahora') + 0.22); q.pos[1] -= 0.09 * g; q.inclina += 0.16 * g; papa.posar(q);
      const k0 = juez(hijo, RAYA + 0.95, -1.35, -0.55, { cabeza: [-0.08, -0.40, 0] }); hijo.posar(viva(secuencia(hijo, t, k0, [[w('zancadas'), 0.3, { ...k0, inclina: -0.05, cabeza: [-0.10, -0.25, 0], cara: cara('asombro') }]]), t, { ojos: [4.3] })); encuadra(camara, { x: RAYA - 0.25, zs: 0.42, alto: 3.45, techo: 200, suelo: 830 });
    } },
    { tipo: 'PD', en: 'verás', montar(e, camara, t) { // un pie se pasa de la raya, y el otro también
      const { papa, hijo } = e; entrar(e, 'sala', [papa, hijo]); e.mueble.position.set(BORDE - SOFA.espalda, 0, -0.95); const b = pasado(papa); const a = { ...corre(papa, { x: RAYA + 0.10, z: 0.32, r: DER, baja: 0.08, inclina: 0.14, delante: 'I', pies: [{ d: 0, l: 0.09 }, { d: -0.42, l: 0.09, y: 0.16, punta: 0.9 }] }) }; a.pies[0] = [...b.pies[0]];
      papa.posar(reubica(papa, a, b, 0.46 + 0.54 * lim((t - VERAS) / 0.40), { primero: 0, alza: 0.10 })); const k0 = juez(hijo, RAYA - 0.12, -1.35, 0.25, { cabeza: [0.10, 0.10, 0] }); hijo.posar(viva(secuencia(hijo, t, k0, [[VERAS + 0.08, 0.28, { ...k0, cabeza: [0.24, 0.45, 0], cara: cara('asombro') }]]), t)); encuadra(camara, { x: RAYA + 0.52, zs: 0.35, alto: 1.42, techo: 230, suelo: 812, y: 0.72, fov: 34 });
    } },
    { tipo: 'PG', en: 'cuesta', montar(e, camara, t) { // no alcanza a frenar: lo para el respaldo; el hijo señala lo que se pasó
      const { papa, hijo } = e; entrar(e, 'sala', [papa, hijo]); const golpe = 0.035 * gesto(t, SOFA_T - 0.04, 0.12) * (1 - 0.6 * sube(t, SOFA_T + 0.08, 0.3)); e.mueble.position.set(BORDE - SOFA.espalda + golpe, 0, -0.95); const palma = (z) => ({ en: [BORDE - 0.055 + golpe, SOFA.respaldo + 0.075, z], dedos: [1, -0.10, 0], palma: [-0.05, -1, 0], codo: [-0.4, -0.5, z > 0.42 ? 1 : -1], pose: 'relajada' });
      const b = pasado(papa); const c = corre(papa, { x: 0.36, z: 0.30, r: DER, baja: 0.05, inclina: 0.34, pies: [{ d: -0.26, l: 0.08, punta: 0.30, y: 0.03 }, { d: 0.18, l: 0.08 }], cabeza: [-0.10, 0.20, 0], cara: cara('asombro'), manoD: palma(0.50), manoI: palma(0.10) });
      const q = reubica(papa, b, c, lim((t - CUESTA) / 0.50), { primero: 0, alza: 0.10 }); q.inclina += 0.07 * pulso(t, SOFA_T - 0.02, 0.36); q.cabeza = [mez(q.cabeza[0], -0.02, sube(t, w('frenar') + 0.10, 0.34)), mez(q.cabeza[1], 0.75, sube(t, w('frenar') + 0.10, 0.34)), 0]; papa.posar(q);
      const k0 = juez(hijo, RAYA - 0.42, 0.10, 0.75, { cabeza: [0.02, 0.35, 0], cara: cara('asombro') }); const k1 = { ...k0, inclina: 0.14, cabeza: [0.20, 0.25, 0], cara: cara('risa'), manoI: { loc: true, en: [0.26, 0.30 + 0.025 * Math.sin((t - w('frenar')) * 13) * sube(t, w('frenar') + 0.25, 0.1), 0.36], dedos: [0.10, -0.75, 0.65], palma: [-0.9, -0.2, 0.2], codo: [0.9, -0.3, -0.5], pose: 'uno' } };
      hijo.posar(viva(secuencia(hijo, t, k0, [[w('frenar') - 0.12, 0.32, k1, { arco: 0.05 }]]), t)); encuadra(camara, { x: 0.12, zs: 0.30, alto: 3.40, techo: 205, suelo: 830 });
    } },
  ],
});
