// Un nombre viejo se queda ahí hasta que alguien pide el cambio.
import { armarBeat, solo } from '../utileria/montaje.js';
import { palabras, sube, va, golpe, habla, mezclar } from '../utileria/animar.js';
import { lim } from '../utileria/malla.js';
import { crearPersona } from '../utileria/persona.js';
import { crearCasa, crearVentanilla, ALTO_MESA as M, ALTO_MOSTRADOR as Y, SENTADO } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { FOTOS } from '../utileria/fotos.js';
import { crearHoja, crearRetrato, crearPluma, crearHumo } from '../utileria/papeles.js';
import { apoya, poner, escribir, PI } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const w = palabras('beat_11'); const MANANA = { modo: 'manana', de: [-2.0, 2.7, 1.5] };
export default armarBeat({
  id: 'beat_11',
  rotulos: [{ texto: '¿QUIÉN SIGUE AHÍ?', en: 'escrita', hasta: 'alguien' }, { texto: 'PIDE EL CAMBIO', en: 'Pide', hasta: 'cobre' }],
  construir(ctx, { grupo }) {
    const casa = crearCasa(); casa.hora('manana'); const vent = crearVentanilla(); const papa = crearPersona('papa'); const empleada = crearPersona('empleada'); const vieja = crearHoja({ nombre: 'TU EX', vieja: true }); const otras = [crearHoja({ liso: true }), crearHoja({ liso: true }, { color: '#7a3b5e' })]; const retrato = crearRetrato(FOTOS.antiguo(), null, { marco: '#5a3a26' }); const nueva = crearHoja({ nombre: 'TU EX', debajo: 'QUIEN TÚ ELIJAS', kDebajo: 0 }); const pluma = crearPluma(); const polvo = crearHumo(14, '#c9bda4', { ancho: 0.36, alto: 0.03, talla: 0.13, opacidad: 0.5 }); casa.grupo.add(vieja, ...otras, retrato, polvo); vent.grupo.add(nueva, pluma); grupo.add(casa.grupo, vent.grupo, papa.grupo, empleada.grupo); const luces = crearLuces(grupo);
    return { grupo, polvo, casa, vent, papa, empleada, vieja, otras, retrato, nueva, pluma, luces, partes: ['casa', 'vent', 'papa', 'empleada'], marcas: { rostros: [papa, empleada], apoyos: [apoyoDe('retrato', retrato, M), apoyoDe('hoja', nueva, Y)], superficies: [mesaMarca('mesa', 0, M, 0, 1.9, 0.86, casa.grupo), mesaMarca('mostrador', 0, Y, 0, 3.6, 0.62, vent.grupo)] } };
  },
  planos: [
    { tipo: 'PD', en: 'Quizá', luz: MANANA, cuadros: [['a', 'En la hoja vieja sigue escrito otro nombre', 1.75, 'tu expareja']], montar(e, camara, t) {
      solo(e, 'casa', 'papa'); e.retrato.visible = false; e.papa.cuello.visible = false; poner(e.casa.grupo, e.otras[0], [-0.10, M, -0.05], [0, 0.32, 0]); poner(e.casa.grupo, e.otras[1], [0.13, M + 0.002, -0.07], [0, -0.26, 0]); const sa = sube(t, w('Quizá') - 0.05, 0.7); poner(e.casa.grupo, e.vieja, [0, M + 0.005 - 0.004 * (1 - sa), -0.30 * (1 - sa)], [0, 0.03 + 0.2 * (1 - sa), 0]); const so = sube(t, w('escrita') - 0.05, 0.75); e.polvo.visible = so < 0.98; e.polvo.position.set(0.03 + 0.24 * so, M + 0.02 + 0.10 * so, 0.02); e.polvo.children.forEach((s, i) => { s.material.opacity = 0.42 * (1 - so); }); const k = sube(t, w('escrita'), 0.6); e.papa.poner({ pos: [0.06, SENTADO, 0.68], giro: PI, piernas: false, der: apoya(0.02 + 0.17 * k, M + 0.008, 0.245, [-0.1 + 0.1 * k, 0, -1]), izq: apoya(-0.22, M + 0.006, 0.27, [0.2, 0, -1]) }); camara([0, 1.78, 0.44], [0, M, 0.0], 32, { alto: 570 });
    } },
    { tipo: 'PD', en: 'alguien', luz: MANANA, cuadros: [['b', 'O alguien que ya no está', 2.95, 'ya murió']], montar(e, camara, t) { solo(e, 'casa'); e.polvo.visible = false; e.vieja.visible = true; const l = sube(t, w('alguien') - 0.05, 0.8); e.retrato.visible = true; poner(e.casa.grupo, e.vieja, [-0.22, M + 0.005, 0.10], [0, 0.25, 0]); poner(e.casa.grupo, e.retrato, [0.07, M, -0.10], [0, -0.16, 0], 1.1); camara([-0.04 - 0.30 * (1 - l), 1.32, 1.22], [0.045 - 0.26 * (1 - l), 1.0 - 0.05 * (1 - l), -0.06], 34); } },
    { tipo: 'PM', en: 'Pide', luz: { modo: 'banco' }, cuadros: [['c', 'Vas a la ventanilla y pides el cambio', 4.2, 'el cambio']], montar(e, camara, t) {
      solo(e, 'vent', 'papa', 'empleada'); e.vent.marco.visible = false; e.papa.cuello.visible = true; e.vent.desde('cliente'); e.pluma.visible = false; const k = sube(t, w('el') + 0.05, 0.45); e.nueva.estado({ nombre: 'TU EX', debajo: 'QUIEN TÚ ELIJAS', kDebajo: 0 }); poner(e.vent.grupo, e.nueva, [-0.04, Y, 0.21 - 0.15 * k], [0, -0.2, 0]); e.papa.poner({ pos: [-0.34, 0, 0.68], giro: PI - 0.75, mirar: [0.2, 1.52, -0.55], cara: { sonrisa: 0.35, ceja: -0.25, alza: 0.3, abre: 0.84, habla: habla(t, w('Pide'), w('para'), 0.6) }, der: va(null, apoya(0.0, Y + 0.004, 0.42 - 0.10 * k, [-0.05, 0, -1]), sube(t, w('Pide') - 0.1, 0.3)), izq: null }); e.empleada.poner({ pos: [0.20, 0, -0.62], giro: -0.05, mirar: mezclar([-0.35, 1.5, 0.6], [-0.05, 1.1, 0.0], sube(t, w('cambio'), 0.3)), cara: { sonrisa: 0.8, alza: 0.4 }, izq: apoya(0.38, Y, -0.24, [-0.4, 0, 1]), der: apoya(0.06, Y, -0.24, [-0.1, 0, 1]) }); camara([0.98, 1.82, 2.75], [-0.13, 1.43, 0.10], 39);
    } },
    { tipo: 'PD', en: 'cobre', luz: { modo: 'banco', de: [-0.7, 4.2, 0.9], fuerza: 0.80 }, cuadros: [['d', 'Tachas el viejo y escribes a quien tú elijas', 6.25, 'tú quieres']], montar(e, camara, t) {
      solo(e, 'vent', 'papa'); e.papa.cuello.visible = false; e.vent.desde('cliente'); const tk = lim((t - w('cobre')) / 0.35); const k = lim((t - w('persona')) / 0.95); const fin = sube(t, w('persona') + 0.95, 0.3); e.nueva.estado({ nombre: 'TU EX', tachado: Math.round(tk * 20) / 20, debajo: 'QUIEN TÚ ELIJAS', kDebajo: Math.round(k * 60) / 60 }); poner(e.vent.grupo, e.nueva, [0, Y, 0.0], [0, 0, 0]); const p = k > 0 ? e.nueva.enRenglon(0.04 + 0.90 * k, 1, 'medio', true) : e.nueva.enRenglon(0.02 + 0.45 * tk, 0, 'medio', true); const der = escribir(e.papa, 'der', e.pluma, e.vent.grupo, [p.x + 0.006 + 0.03 * fin, Y + 0.004, p.z + 0.10 * fin]); e.papa.poner({ pos: [0.12, 0, 0.56], giro: PI, der, izq: apoya(-0.19, Y + 0.002, 0.33, [0.25, 0, -1]) }); camara([0, 2.10, 0.42], [0, Y, 0.0], 32, { alto: 545 });
    } },
  ],
});
