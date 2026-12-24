// El hueco de la gaveta es el renglón de tu hoja: algo que hoy, vivo y en casa, puedes llenar.
import { armarBeat, solo } from '../utileria/montaje.js';
import { palabras, sube, va, mezclar } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { crearCasa, crearSilla, sueterEnSilla, lentesDoblados, ALTO_MESA as Y, SENTADO } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { crearHoja, crearBilletes, crearRelieve } from '../utileria/papeles.js';
import { apoya, poner, cuadrar } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const PI2 = Math.PI; const w = palabras('beat_05'); const MANANA = { modo: 'manana', de: [-2.0, 2.7, 1.5] };
export default armarBeat({
  id: 'beat_05',
  rotulos: [{ texto: 'ESTE RENGLÓN', en: 'renglón', hasta: 'dejaste' }, { texto: 'LA PERSONA|QUE COBRA', en: 'persona', hasta: 'tú' }, { texto: 'SI TÚ FALTAS', en: 'tú' }],
  construir(ctx, { grupo }) {
    const casa = crearCasa(); const papa = crearPersona('papa'); const hijo = crearPersona('hijo'); const hoja = crearHoja({}); const relieve = crearRelieve('BENEFICIARIO'); const billetes = crearBilletes(); const silla = crearSilla(); const sueter = sueterEnSilla(); silla.add(sueter); const lentes = lentesDoblados(); casa.grupo.add(hoja, billetes, silla, lentes, relieve); grupo.add(casa.grupo, papa.grupo, hijo.grupo); const luces = crearLuces(grupo);
    return { grupo, casa, papa, hijo, hoja, relieve, billetes, silla, lentes, luces, partes: ['papa', 'hijo', 'silla', 'lentes', 'billetes', 'relieve'], marcas: { rostros: [papa, hijo], apoyos: [apoyoDe('hoja', hoja, Y), apoyoDe('lentes', lentes, Y)], superficies: [mesaMarca('mesa', 0, Y, 0, 1.9, 0.86)] } };
  },
  planos: [
    { tipo: 'PD', en: 'Para', luz: MANANA, cuadros: [['a', 'El hueco es el renglón vacío de tu hoja', 1.3, 'renglón']], montar(e, camara, t) { solo(e); e.casa.hora('manana'); poner(e.casa.grupo, e.hoja, [0, Y, 0], [0, 0, 0], 1); e.hoja.estado({ brillo: t > w('renglón') }); const a = sube(t, 0, 0.9); camara([0, 1.42 + 0.47 * a, 0.28 + 0.17 * a], [0, Y, 0.005 - 0.015 * a], 30, { alto: 520 + 60 * a }); } },
    { tipo: 'PR', en: 'dejaste', luz: MANANA, cuadros: [['b', 'Tú, en casa, te bajas los lentes para mirarlo', 2.3, 'vacío']], montar(e, camara, t) {
      solo(e, 'papa'); e.casa.hora('manana'); e.hoja.estado({ brillo: true }); poner(e.casa.grupo, e.hoja, [0.02, Y, -0.08], [0, PI2, 0], 1); const k = sube(t, w('dejaste'), 0.4); e.papa.lentes.position.set(0, -0.075 * k, 0.03 * k); e.papa.poner({ pos: [0, SENTADO, -0.60], piernas: false, inclina: 0.06, cabeza: [0.05 + 0.08 * k, -0.04, 0.05], cara: { sonrisa: -0.1, alza: 0.2 + 0.8 * k, ceja: 0.25, abre: 0.80 + 0.06 * k, mira: [0, -0.26] }, der: { en: [-0.175, 1.262 + 0.075 * (1 - k), -0.345 - 0.03 * (1 - k)], dedos: [0.38, 0.75, 0.05], palma: [0.75, -0.1, -0.35], pose: 'lapiz', codo: [-1, -0.8, 0.1] }, izq: apoya(0.21, Y, -0.24, [-0.25, 0, 1]) }); cuadrar(camara, [0.02, -0.5], 0.10, 1.70, 0.86, { pxC: 200, sube: 0.12 });
    } },
    { tipo: 'PD', en: 'Se', luz: MANANA, cuadros: [['c', 'Se levanta la palabra', 3.7, 'beneficiario']], montar(e, camara, t) { solo(e, 'relieve'); e.casa.hora('manana'); poner(e.casa.grupo, e.hoja, [0, Y, 0], [0, 0, 0], 1); e.hoja.estado({ titulo: false }); const k = sube(t, w('Se'), 0.45); e.relieve.position.set(0, Y + 0.004, -0.020); e.relieve.rotation.x = -PI2 / 2 + 1.02 * k; e.relieve.scale.set(1, 1, Math.max(0.05, k)); camara([0.0, 1.42, 0.86], [0, Y + 0.02, 0.0], 30); } },
    { tipo: 'PM', en: 'persona', luz: { modo: 'atardecer', de: [-2.0, 2.4, 1.7] }, cuadros: [['d', 'Tus billetes llegan a la mano que estaba vacía', 5.25, 'cobra'], ['e', 'En tu lado, tu silla con tu suéter y tus lentes', 6.05, 'faltas']], montar(e, camara, t) {
      const s = t > w('tú') - 0.05; solo(e, 'hijo', 'billetes', 'silla', 'lentes'); e.casa.hora('atardecer'); e.hoja.estado({}); poner(e.casa.grupo, e.hoja, [s ? 0.02 : 0.26, Y, s ? -0.05 : 0.10], [0, s ? -0.1 : 0.1, 0], 1); const HX = -0.40; const vu = sube(t, w('que', 2) - 0.02, 0.5); const mi = sube(t, w('tú') + 0.02, 0.4);
      e.hijo.poner({ pos: [HX, SENTADO, -0.60], giro: 0.22, piernas: false, cabeza: [0.02, 0, 0.04], mirar: mezclar(mezclar([0.26, 0.85, 0.1], [-0.2, 0.9, -0.1], vu), [0.62, 1.05, -0.45], mi), cara: mezclar({ sonrisa: 0.1 + 0.35 * vu, ceja: 0.45, alza: 0.4, abre: 0.76 }, { sonrisa: -0.45, ceja: 0.75, alza: 0.1, abre: 0.76 }, mi), izq: { en: [HX + 0.20, 0.975, -0.27], dedos: [0.12, 0.06, 1], palma: [0, 1, 0.05], pose: 'copa', codo: [1, -0.8, -0.2] }, der: apoya(HX - 0.14, Y, -0.24, [0.2, 0, 1]) });
      poner(e.casa.grupo, e.billetes, [mezclar(0.26, HX + 0.215, vu), mezclar(Y + 0.004, 1.005, vu) + 0.16 * Math.sin(vu * PI2), mezclar(0.10, -0.15, vu)], [0, 1.35 * vu, 0], 0.7 + 0.45 * vu); poner(e.casa.grupo, e.silla, [0.47, 0, -0.60], [0, -0.30, 0]); poner(e.casa.grupo, e.lentes, [0.34, Y + 0.001, 0.12], [0, -0.25, 0], 1.25); if (s) camara([0.07, 1.72, 2.76], [0.03, 1.17, -0.5], 38, { alto: 550 }); else cuadrar(camara, [HX + 0.07, -0.5], 0.10, 1.70, 0.84, { pxC: 268, sube: 0.08 });
    } },
  ],
});
