// Si tu banco no tiene esa casilla: pregunta qué papeles pedirían y déjalos juntos en la carpeta ámbar.
import { armarBeat, solo } from '../utileria/montaje.js';
import { palabras, sube, va, golpe, habla, mezclar } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { crearCasa, crearVentanilla, ALTO_MESA, ALTO_MOSTRADOR as Y } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { crearHoja, crearCarpeta, crearActa, crearIdentificacion } from '../utileria/papeles.js';
import { apoya, poner, cuadrar, PI } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const SENT = -0.25; const w = palabras('beat_07'); const MANANA = { modo: 'manana', de: [-2.0, 2.7, 1.5] };
export default armarBeat({
  id: 'beat_07',
  rotulos: [{ texto: '¿Y SI NO EXISTE?', en: 'casilla', hasta: 'porque' }, { texto: 'CADA BANCO|ES DISTINTO', en: 'es', hasta: 'Entonces' }, { texto: '¿QUÉ PAPELES|PEDIRÍAN?', en: 'pregunta', hasta: 'pedirían' }, { texto: 'DÉJALOS JUNTOS', en: 'déjalos' }],
  construir(ctx, { grupo }) {
    const casa = crearCasa(); casa.hora('manana'); const vent = crearVentanilla(); const papa = crearPersona('papa'); const empleada = crearPersona('empleada'); const lisa = crearHoja({ liso: true }); const hojas = [crearHoja({ donde: 'arriba', brillo: true }, { titulo: 'BANCO 1' }), crearHoja({ donde: 'abajo', brillo: true }, { titulo: 'BANCO 2', color: '#7a3b5e' }), crearHoja({ liso: true }, { titulo: 'BANCO 3', color: '#28618f' })]; const carpeta = crearCarpeta(); const acta = crearActa(); const id = crearIdentificacion(); vent.grupo.add(lisa, ...hojas); casa.grupo.add(carpeta, acta, id); grupo.add(casa.grupo, vent.grupo, papa.grupo, empleada.grupo); const luces = crearLuces(grupo);
    return { grupo, casa, vent, papa, empleada, lisa, hojas, carpeta, acta, id, luces, partes: ['casa', 'vent', 'papa', 'empleada'], marcas: { rostros: [papa, empleada], apoyos: [apoyoDe('hoja', lisa, Y), apoyoDe('carpeta', carpeta, ALTO_MESA)], superficies: [mesaMarca('mesa', 0, ALTO_MESA, 0, 1.9, 0.86, casa.grupo), mesaMarca('mostrador', 0, Y, 0, 3.6, 0.62, vent.grupo)] } };
  },
  planos: [
    { tipo: 'PM', en: 'Quizá', luz: { modo: 'banco' }, cuadros: [['a', 'Esta hoja no tiene renglón: solo papel liso', 1.6, 'casilla']], montar(e, camara, t) {
      solo(e, 'vent', 'empleada'); e.vent.marco.visible = false; e.vent.desde('cliente'); e.lisa.visible = true; const nie = Math.sin(sube(t, w('no') - 0.05, 0.8) * PI * 2) * 0.16; e.hojas.forEach((h) => { h.visible = false; }); poner(e.vent.grupo, e.lisa, [0, Y, 0.06], [0, 0.04, 0], 1.12); const k = sube(t, w('ofrezca'), 0.75); e.empleada.poner({ pos: [0, 0, -0.60], inclina: 0.06, cabeza: [0.08 + 0.10 * k, nie, 0.09], cara: { sonrisa: -0.35, ceja: 0.7, alza: 0.5, abre: 0.80, mira: [0, -0.05 - 0.15 * k] }, der: apoya(-0.13 + 0.16 * k, Y + 0.004, -0.13, [0.15, 0, 1]), izq: apoya(0.23, Y, -0.22, [-0.3, 0, 1]) }); cuadrar(camara, [0, -0.35], 0.06, 1.97, 1.0, { pxC: 262, pxB: 800, sube: 0.75 });
    } },
    { tipo: 'PD', en: 'porque', luz: { modo: 'banco' }, cuadros: [['b', 'Tres bancos: arriba, abajo y sin renglón', 2.75, 'no es igual']], montar(e, camara, t) {
      const br = t > w('igual') - 0.05; e.hojas[0].estado({ donde: 'arriba', brillo: br }); e.hojas[1].estado({ donde: 'abajo', brillo: br });
      solo(e, 'vent'); e.vent.desde('cliente'); e.lisa.visible = false; e.hojas.forEach((h, i) => { const c = sube(t, w('porque') - 0.10 + i * 0.17, 0.34); const [x, y, z] = [[-0.128, Y, -0.14], [0.128, Y + 0.002, -0.12], [0.0, Y + 0.006, 0.185]][i]; const s = golpe(t, w('todas') - 0.1 + i * 0.16, 0.3); poner(e.vent.grupo, h, [x * (1 + 0.8 * (1 - c)), y + 0.9 * (1 - c) + 0.05 * s, z], [0.5 * (1 - c), [0.06, -0.05, 0.03][i] + [0.8, -0.7, 0.6][i] * (1 - c), 0], 0.76); }); e.vent.marco.visible = false; camara([0, 2.95, 0.62], [0, Y, 0.02], 33, { alto: 575 });
    } },
    { tipo: 'PR', en: 'Entonces', luz: { modo: 'banco', de: [-1.0, 2.15, -2.8], contra: [1.6, 2.4, 2.6] }, cuadros: [['c', 'Te queda una pregunta', 4.9, 'pregunta qué']], montar(e, camara, t) {
      solo(e, 'vent', 'papa'); e.vent.marco.visible = true; e.vent.desde('banco'); e.vent.hora('manana'); e.lisa.visible = false; e.hojas.forEach((h) => { h.visible = false; }); const k = sube(t, w('Entonces'), 0.4); e.papa.poner({ pos: [0, 0, 0.62], giro: PI, cabeza: [0, 0.05, 0.08], cara: { sonrisa: 0.3, alza: 0.4 + 0.6 * k, ceja: 0.2, abre: 0.88, habla: habla(t, w('pregunta'), w('le')) }, der: { loc: true, en: [-0.27, 0.86 + 0.30 * k + 0.012 * Math.sin(t * 7) * k, 0.24], dedos: [0.02 + 0.10 * Math.sin(t * 5) * k, 1, 0.08], palma: [0.25, 0, 1], pose: 'uno', codo: [-1, -0.9, 0] }, izq: apoya(-0.24, Y, 0.22, [0.3, 0, -1]) }); cuadrar(camara, [0, 0.62], PI - 0.10, 1.93, 1.10, { pxC: 272, sube: 0.05 });
    } },
    { tipo: 'PD', en: 'papeles', antes: 0.02, luz: MANANA, cuadros: [['d', 'El acta y la identificación, en una carpeta', 5.9, 'pedirían'], ['e', 'Todo junto y cerrado', 7.5, 'juntos']], montar(e, camara, t) {
      solo(e, 'casa', 'papa'); const M = ALTO_MESA; const c = sube(t, w('déjalos') - 0.1, 0.45); poner(e.casa.grupo, e.carpeta, [0.06, M, 0], [0, 0, 0]); e.carpeta.abrir(1 - c); e.acta.visible = e.id.visible = c < 0.9; const a = sube(t, w('papeles') - 0.02, 0.4); const b = sube(t, w('pedirían') - 0.05, 0.38); poner(e.casa.grupo, e.acta, [0.06, M + 0.006 + 0.5 * (1 - a), 0.01 - 0.1 * (1 - a)], [0.5 * (1 - a), 0.05 - 0.5 * (1 - a), 0]); poner(e.casa.grupo, e.id, [0.075 + 0.1 * (1 - b), M + 0.010 + 0.6 * (1 - b), 0.075], [-0.5 * (1 - b), -0.12 + 0.8 * (1 - b), 0]); e.acta.visible = c < 0.9; e.id.visible = c < 0.9 && b > 0.01; const el = golpe(t, w('juntos') - 0.02, 0.22); e.carpeta.scale.set(1 + 0.03 * el, 1 + 0.5 * el, 1 - 0.02 * el);
      e.papa.cuello.visible = false; e.papa.poner({ pos: [0.02, SENT, 0.66], giro: PI, piernas: false, der: va({ en: [0.30, 0.90, 0.25], dedos: [-0.6, -0.2, -1], palma: [0, -1, 0], pose: 'relajada' }, apoya(0.13, M + 0.024 - 0.006 * el, 0.215, [-0.15, 0, -1]), sube(t, w('déjalos') + 0.05, 0.4), 0.08), izq: va(apoya(-0.24, M, 0.24, [0.25, 0, -1]), apoya(-0.30, M + 0.02, 0.50, [0.1, 0, -1]), sube(t, w('déjalos') + 0.02, 0.35), 0.12) }); const q = -0.03 + 0.08 * c; const h = 2.22 - 0.27 * c; camara([q, h, 0.55], [q, M, 0.02], 34, { alto: 540 });
    } },
  ],
});
