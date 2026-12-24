// Gancho: lo tiene todo y va confiado; tú te vuelves un hueco en la foto y la pantalla no le da nada.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, va, golpe, mezclar } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { crearCajero, RANURA } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { crearTarjeta } from '../utileria/papeles.js';
import { agarrar, meterTarjeta, poner, cuadrar, PI } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const w = palabras('beat_01'); export const SITIO = [0.10, 0, 0.76];
const GOLPE = { modo: 'atardecer', de: [2.4, 2.9, 2.2], contra: [-2.2, 2.2, 1.6], extra: [0xff3a22, 0.9, [-0.05, 1.45, 0.42]] };
/** Encuadre del fotograma 0; el beat 17 lo repite de mañana. */
export const encuadreCajero = (camara, cerca = 0) => camara([2.34 - 0.14 * cerca, 1.74, 1.58 - 0.05 * cerca], [0.10, 1.48, 0.42], 40);
export default armarBeat({
  id: 'beat_01',
  rotulos: [{ texto: 'TU HIJO', de: 0, a: 1.1 }, { texto: 'TU TARJETA', en: 'tarjeta', hasta: 'clave' }, { texto: 'Y TU CLAVE', en: 'clave', hasta: 'Tú' }, { texto: 'NO LE DA NADA', en: 'entrega' }],
  construir(ctx, { grupo }) {
    const cajero = crearCajero(); cajero.hora('atardecer'); const hijo = crearPersona('hijo'); const tarjeta = crearTarjeta(); const metida = crearTarjeta('TU NOMBRE', { chip: 400 }); const luces = crearLuces(grupo); grupo.add(cajero.grupo, hijo.grupo);
    return { grupo, cajero, hijo, tarjeta, metida, luces, marcas: { rostros: [hijo], apoyos: [apoyoDe('cartera', cajero.cartera, 1.081)], superficies: [mesaMarca('repisa', 0, 1.08, 0.22, 1.1, 0.44)] } };
  },
  planos: [
    { tipo: 'OTS', en: 'Tu', luz: { modo: 'atardecer', de: [2.4, 2.9, 2.2], contra: [-2.2, 2.2, 1.6] }, cuadros: [['a', 'Primer fotograma: llega confiado con tu tarjeta', 0.0, 'Tu hijo']], montar(e, camara, t) {
      const { cajero, hijo, tarjeta } = e; cajero.lado(false); cajero.ver('hola'); cajero.cartera.foto(0); hijo.grupo.visible = true; const k = sube(t, 0.0, 1.1);
      hijo.poner({ pos: SITIO, giro: PI - 0.22, cabeza: [0.04, -1.25, 0.06], cara: { sonrisa: 1, alza: 0.35, abre: 0.84, mira: [0.50, -0.10] }, izq: meterTarjeta(hijo, e.metida, cajero.grupo, [RANURA[0], RANURA[1], 0.245 - 0.090 * k]) }); tarjeta.visible = false; encuadreCajero(camara);
    } },
    { tipo: 'PP', en: 'con', luz: { modo: 'atardecer', de: [-1.6, 2.7, -1.9], contra: [1.8, 2.4, 3] }, cuadros: [['b', 'Nos enseña tu tarjeta', 1.8, 'tarjeta']], montar(e, camara, t) {
      const { cajero, hijo, tarjeta } = e; cajero.lado(true); e.metida.visible = false; cajero.cartera.foto(0); hijo.grupo.visible = true; const c = sube(t, w('clave') - 0.12, 0.45); const cae = sube(t, w('clave') - 0.12, 0.22); // baja la tarjeta tras la repisa y sube a teclear
      const tecla = [0, 1, 2, 3].reduce((a, i) => a + golpe(t, w('clave') + 0.30 + i * 0.13, 0.12), 0); const L = t > w('clave') + 0.28 ? 0.35 + 0.65 * tecla : 0; e.luces.extra.color.set(0xffc36a); e.luces.extra.intensity = 1.1 * L; e.luces.extra.position.set(-0.10, 1.30, 0.30);
      const EN = { loc: true, en: [-0.17, 1.13 - 0.42 * cae, 0.30], dedos: [0.10, 1, 0.10], palma: [0.05, -0.1, 1], pose: 'tarjeta', codo: [-1, -0.8, 0] }; const TE = { en: [-0.27, 1.225 - 0.022 * tecla, 0.36], dedos: [-0.25, -0.45, -1], palma: [0, -1, 0.4], pose: 'uno' };
      hijo.poner({ pos: SITIO, giro: PI, inclina: 0.16 * c, cabeza: mezclar([0.03, 0.10, 0.09], [0.32, 0.12, 0], c), cara: mezclar({ sonrisa: 1, alza: 0.5, abre: 0.86, mira: [0.0, -0.03] }, { sonrisa: 0.7, alza: 0, abre: 0.62, mira: [0.1, -0.2] }, c), der: EN, izq: va(null, TE, sube(t, w('clave') - 0.05, 0.36), 0.05) }); if (cae < 1) agarrar(hijo, 'der', tarjeta, { x: -0.022, y: -0.066, z: 0.168, rot: [0, 0, 0] }); else tarjeta.visible = false; cuadrar(camara, [SITIO[0], SITIO[2]], PI, 1.95 - 0.02 * c, 1.06 + 0.06 * c, { fov: 38 });
    } },
    { tipo: 'PD', en: 'Tú', luz: { modo: 'atardecer', de: [1.2, 3.2, 1.8] }, cuadros: [['c', 'En la foto, tú te vuelves un hueco de papel', 3.88, 'ya no estás']], montar(e, camara, t) {
      const { cajero, hijo } = e; cajero.lado(false); hijo.grupo.visible = e.metida.visible = false; cajero.ver('no'); cajero.cartera.foto(sube(t, w('ya'), 0.4), sube(t, w('y', 2), 0.35) * 0.8); camara([0.31, 1.70, 0.40], [0.31, 1.09, 0.205], 24, { alto: 545 });
    } },
    { tipo: 'OTS', en: 'pantalla', luz: GOLPE, cuadros: [['d', 'La misma imagen del principio, en rojo', 4.6, 'pantalla'], ['e', 'Se gira hacia nosotros con la palma vacía', 5.7, 'nada']], montar(e, camara, t) {
      const { cajero, hijo, tarjeta } = e; cajero.lado(false); cajero.ver('no'); cajero.cartera.foto(1, 0.5); tarjeta.visible = e.metida.visible = false; hijo.grupo.visible = true; const k = sube(t, w('entrega') - 0.1, 0.45);
      hijo.poner({ pos: SITIO, giro: PI - 0.22 - 0.10 * k, cabeza: [0.04 + 0.05 * k, -1.20 - 0.02 * k, 0.08 * k], cara: { sonrisa: 0.1 - 1.0 * k, ceja: 0.2 + 0.7 * k, alza: 0.6, abre: 0.92 - 0.06 * k, mira: [0.30 * (1 - k), -0.02] }, alza: 0.3 * k, der: va({ en: [0.20, 1.135, 0.52], dedos: [0.0, -0.1, -1], palma: [0, -1, 0.1], pose: 'relajada', codo: [0.8, -1, 0.3] }, { en: [0.34, 1.225, 0.50], dedos: [0.18, 0.12, -1], palma: [0.35, 1, 0.1], pose: 'vacia', codo: [0.8, -1, 0.3] }, k, 0.05) }); encuadreCajero(camara, 1);
    } },
  ],
});
