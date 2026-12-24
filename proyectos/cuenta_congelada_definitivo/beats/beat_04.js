// El dinero sigue ahí: lo guardan en una gaveta a la que le falta un nombre.
import { armarBeat, solo } from '../utileria/montaje.js';
import { palabras, sube, va, mezclar } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { crearVentanilla, ALTO_MOSTRADOR as Y } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { crearBilletes } from '../utileria/papeles.js';
import { apoya, poner, conIndice, cuadrar } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const w = palabras('beat_04');
export default armarBeat({
  id: 'beat_04',
  rotulos: [{ texto: 'EL BANCO|NO SE LO QUEDA', en: 'no', hasta: 'guarda' }, { texto: 'LO GUARDA', en: 'guarda', hasta: 'quién' }, { texto: '¿A QUIÉN?', en: 'quién' }],
  construir(ctx, { grupo }) {
    const vent = crearVentanilla(); const empleada = crearPersona('empleada'); const billetes = crearBilletes(); grupo.add(vent.grupo, empleada.grupo); const luces = crearLuces(grupo); const g = vent.gavetas.especiales.g;
    return { grupo, vent, empleada, billetes, g, luces, partes: ['vent', 'empleada'], marcas: { rostros: [empleada], apoyos: [apoyoDe('billetes', billetes, Y, 0.03, () => !billetes.userData.guardado)], superficies: [mesaMarca('mostrador', 0, Y, 0, 3.6, 0.62, vent.grupo)] } };
  },
  planos: [
    { tipo: 'PM', en: 'El', luz: { modo: 'banco' }, cuadros: [['a', 'Dice que no y aparta tus billetes de su lado', 0.95, 'no se queda']], montar(e, camara, t) {
      solo(e, 'vent', 'empleada'); e.vent.desde('cliente'); const k = sube(t, w('no'), 0.6); e.g.abrir(sube(t, w('dinero'), 0.5)); e.billetes.userData.guardado = false; const x = 0.02 + 0.13 * k; const z = -0.13 + 0.16 * k; poner(e.vent.grupo, e.billetes, [x, Y, z], [0, 0.1, 0], 1.25);
      e.empleada.poner({ pos: [0, 0, -0.60], giro: 0.08 * k, cabeza: [0.03, -0.30 * Math.sin(k * 3.6), 0.05], cara: { sonrisa: 0.3, ceja: 0.25, alza: 0.3, abre: 0.82 }, izq: apoya(x + 0.16, Y, z - 0.12, [-0.55, -0.05, 0.8], { pose: 'relajada', codo: [1, -0.6, -0.2] }), der: apoya(x - 0.15, Y, z - 0.13, [0.55, -0.05, 0.8], { pose: 'relajada', codo: [-1, -0.6, -0.2] }) }); cuadrar(camara, [0.02, -0.45], 0.12, 1.95, 1.06, { fov: 34, pxC: 268, pxB: 790, sube: 0.10 });
    } },
    { tipo: 'PD', en: 'guarda', luz: { modo: 'banco', de: [0.9, 3.4, 1.4], a: [0, 1.3, -1.8] }, cuadros: [['b', 'Los billetes entran en una gaveta', 3.0, 'guarda']], montar(e, camara, t) {
      solo(e, 'vent'); e.vent.desde('cliente'); const { g } = e; const c = 1 - sube(t, w('hasta') + 0.05, 0.5); const cae = sube(t, w('guarda') - 0.12, 0.42); g.abrir(c); g.etiqueta.estado({}); e.billetes.userData.guardado = true; poner(g, e.billetes, [0, g.piso + 0.34 * (1 - cae), -0.13 - 0.02 * (1 - cae)], [0.35 * (1 - cae), 0.06, 0], 1.5); const q = [g.x, g.y, -1.92]; camara([q[0] + 0.12, q[1] + 0.62, q[2] + 1.75], [q[0], q[1] + 0.03, q[2] + 0.12], 30);
    } },
    { tipo: 'PP', en: 'quién', luz: { modo: 'banco', de: [0.9, 2.6, 1.4], a: [0, 1.3, -1.8] }, cuadros: [['c', 'PARA: nadie. No hay nada escrito', 5.0, 'entregar']], montar(e, camara, t) {
      solo(e, 'vent', 'empleada'); e.vent.desde('cliente'); const { g } = e; g.abrir(0); g.etiqueta.estado({}); poner(g, e.billetes, [0, g.piso, -0.2], [0, 0, 0], 1.3); const k = sube(t, w('entregar') - 0.2, 0.7); const p = [g.x - 0.10 + 0.15 * k, g.y + 0.004, -1.92 + 0.030];
      e.empleada.poner({ pos: [g.x + 0.62, 0, -1.50], giro: -2.3, der: null, izq: null }); e.empleada.poner({ pos: [g.x + 0.40, 0, -1.46], giro: -2.75, der: va(null, conIndice(e.empleada, 'der', p, [-0.62, 0.30, -0.55], [-0.2, -0.5, -0.8]), sube(t, w('lo') - 0.15, 0.4)) }); camara([g.x, g.y + 0.03, -1.92 + 1.24], [g.x, g.y + 0.03, -1.92], 30);
    } },
  ],
});
