// Búscalo hoy: en la app, y si no aparece, en la ventanilla.
import { armarBeat, solo } from '../utileria/montaje.js';
import { palabras, sube, va, golpe, mezclar } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { crearCasa, crearVentanilla, ALTO_MESA, ALTO_MOSTRADOR as Y, SENTADO } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { crearCelular, crearHoja, crearTimbre } from '../utileria/papeles.js';
import { apoya, poner, conIndice, tomarCelular, PI } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const w = palabras('beat_06'); const MANANA = { modo: 'manana', de: [-2.0, 2.7, 1.5] }; const LETRAS = 12;
export default armarBeat({
  id: 'beat_06',
  rotulos: [{ texto: 'ABRE TU APP', en: 'app', hasta: 'busca' }, { texto: 'PREGUNTA|EN VENTANILLA', en: 'Entonces', hasta: 'pide' }, { texto: 'PIDE VERLA', en: 'pide' }],
  construir(ctx, { grupo }) {
    const casa = crearCasa(); casa.hora('manana'); const vent = crearVentanilla(); const papa = crearPersona('papa'); const empleada = crearPersona('empleada'); const celular = crearCelular(); const hoja = crearHoja({}); const timbre = crearTimbre(); vent.grupo.add(hoja, timbre); grupo.add(casa.grupo, vent.grupo, papa.grupo, empleada.grupo); const luces = crearLuces(grupo);
    return { grupo, casa, vent, papa, empleada, celular, hoja, timbre, luces, partes: ['casa', 'vent', 'papa', 'empleada'], marcas: { rostros: [papa, empleada], apoyos: [apoyoDe('timbre', timbre, Y), apoyoDe('hoja', hoja, Y)], superficies: [mesaMarca('mesa', 0, ALTO_MESA, 0, 1.9, 0.86, casa.grupo), mesaMarca('mostrador', 0, Y, 0, 3.6, 0.62, vent.grupo)] } };
  },
  planos: [
    { tipo: 'PD', en: 'Abre', luz: { ...MANANA, de: [-1.8, 2.8, -1.6], contra: [1.8, 2.4, 1.8] }, cuadros: [['a', 'Abres la app de tu banco', 1.2, 'app de tu banco']], montar(e, camara, t) {
      // visto desde sus ojos: el antebrazo entra por debajo del celular y se ven muñeca y puño
      solo(e, 'casa', 'papa'); e.casa.desde('atras'); e.papa.cuello.visible = false; e.celular.estado({ modo: 'buscar', letras: 0 }); const s = sube(t, 0.0, 0.65); e.papa.poner({ pos: [-0.05, SENTADO, -0.60], piernas: false, izq: tomarCelular(e.papa, 'izq', e.celular, { en: [0.13 + 0.05 * (1 - s), 0.96 + 0.09 * s, -0.15 - 0.02 * (1 - s)], dedos: [-0.1 - 0.25 * (1 - s), 0.30 + 0.20 * s, 0.85], palma: [0, 0.85, -0.30 - 0.20 * s], codo: [0.8, -1, 0] }), der: apoya(-0.30, ALTO_MESA, -0.24, [0.4, 0, 1]) }); e.celular.translateY(0.035); camara([0.11, 1.84, -0.60], [0.11, 1.0, 0.02], 42.5, { alto: 568 });
    } },
    { tipo: 'PD', en: 'busca', luz: MANANA, cuadros: [['b', 'Buscas la palabra', 3.7, 'beneficiario'], ['c', 'No sale, y detrás aparece tu cara', 5.3, 'no aparece ahí']], montar(e, camara, t) {
      solo(e, 'casa', 'papa'); e.casa.desde('frente'); const no = t >= w('A'); const k = sube(t, w('no') - 0.05, 0.4); e.celular.estado(no ? { modo: 'nada' } : { modo: 'buscar', letras: Math.round(LETRAS * Math.min(1, Math.max(0, (t - w('busca')) / 0.95))) });
      e.papa.poner({ pos: [0.03 - 0.05 * (1 - k ** 4), SENTADO, -0.60], piernas: false, cabeza: [0.06, 0, 0.07 * k], cara: { sonrisa: -0.5, ceja: -0.35, alza: 0.15, abre: 0.78, mira: [-0.05, -0.12] }, der: tomarCelular(e.papa, 'der', e.celular, { en: [-0.06, 1.04 - 0.03 * k, -0.17], dedos: [0.10, 1, 0.06], palma: [0, -0.06, 1], codo: [-1, -0.8, 0] }), izq: apoya(0.25, ALTO_MESA, -0.22, [-0.3, 0, 1]) });
      const a = [[-0.045, 1.17, 0.40], [-0.045, 1.175, -0.12]]; const b = [[0.0, 1.31, 1.02], [-0.005, 1.24, -0.40]]; const m = (p, q) => p.map((v, i) => v + (q[i] - v) * k); camara(m(a[0], b[0]), m(a[1], b[1]), 34 + 5 * k);
    } },
    { tipo: 'PM', en: 'Entonces', avance: 0, luz: { modo: 'banco' }, cuadros: [['d', 'Tocas el timbre de la ventanilla', 7.1, 'ventanilla']], montar(e, camara, t) {
      const li = sube(t, w('Entonces') + 0.05, 0.55); const toca = golpe(t, w('ventanilla') - 0.12, 0.22); const son = sube(t, w('ventanilla'), 0.35); e.timbre.boton.position.y = -0.006 * toca;
      solo(e, 'vent', 'papa', 'empleada'); e.vent.marco.visible = false; e.vent.desde('cliente'); e.hoja.visible = e.celular.visible = false; e.timbre.position.set(0.06, Y, 0.13); e.empleada.poner({ pos: [0.20, 0, -0.62], giro: 0.0, mirar: mezclar([0.2, 1.1, -0.1], [-0.45, 1.55, 0.6], son), cara: { sonrisa: 0.3 + 0.7 * son, alza: 0.4 * son, abre: 0.80 }, izq: apoya(0.36, Y, -0.24, [-0.4, 0, 1]), der: apoya(0.0, Y, -0.26, [0.3, 0, 1]) });
      e.papa.poner({ pos: [-0.34, 0, 0.64], giro: PI - 0.75, cabeza: [0, 0, 0.03], mirar: [0.12, 1.55, -0.55], cara: { sonrisa: 0.7, alza: 0.4, abre: 0.8 }, der: va(null, conIndice(e.papa, 'der', [0.06, Y + 0.099 + 0.045 * (1 - golpe(t, w('ventanilla') - 0.25, 0.5)) - 0.006 * toca, 0.13], [0.42, -0.62, -0.55], [0.3, -0.7, 0.5]), li, 0.05), izq: null }); camara([0.98, 1.74, 2.75], [-0.13, 1.44, 0.10], 39);
    } },
    { tipo: 'PD', en: 'pide', luz: { modo: 'banco' }, cuadros: [['e', 'Ella gira la hoja hacia ti: ahí está el renglón', 8.4, 'verla']], montar(e, camara, t) {
      solo(e, 'vent', 'empleada'); e.vent.desde('cliente'); const k = sube(t, w('pide'), 0.5); e.hoja.visible = true; e.hoja.estado({ brillo: true }); e.timbre.position.set(0.30, Y, -0.15); poner(e.vent.grupo, e.hoja, [0, Y, 0.04], [0, PI * (1 - k), 0]); e.empleada.poner({ pos: [0, 0, -0.60], izq: apoya(0.135 + 0.05 * Math.sin(k * PI), Y + 0.002 + 0.05 * Math.sin(k * PI), -0.245, [-0.35, 0, 1]), der: apoya(-0.135 - 0.05 * Math.sin(k * PI), Y + 0.002 + 0.05 * Math.sin(k * PI), -0.245, [0.35, 0, 1]), cabeza: [0.3, 0, 0], cara: { sonrisa: 0.7, abre: 0.6 } }); camara([0, 2.18, 0.46], [0, Y, 0.0], 34, { alto: 540 });
    } },
  ],
});
