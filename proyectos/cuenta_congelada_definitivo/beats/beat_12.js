// El nombre está bien y aun así baja la cortina. La salida no es pelear: es una hoja por escrito.
import { armarBeat, solo } from '../utileria/montaje.js';
import { palabras, sube, va, golpe, habla, mezclar } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { crearVentanilla, ALTO_MOSTRADOR as Y } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { crearHoja, crearPapel, crearPluma } from '../utileria/papeles.js';
import { apoya, poner, cuadrar, PI } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const w = palabras('beat_12'); const TARDE = { modo: 'atardecer', de: [1.6, 2.6, 2.6], contra: [-2.2, 2.2, -1.4] };
export default armarBeat({
  id: 'beat_12',
  rotulos: [{ texto: 'BIEN ESCRITO', en: 'bien', hasta: 'aun' }, { texto: 'Y AUN ASÍ|PONEN TRABAS', en: 'aun', hasta: 'Diles' }, { texto: 'SIN DISCUTIR', en: 'no', hasta: 'pidan' }, { texto: 'PIDE LA RESPUESTA', en: 'pidan', hasta: 'por' }, { texto: 'POR ESCRITO', en: 'por' }],
  construir(ctx, { grupo }) {
    const vent = crearVentanilla(); const hijo = crearPersona('hijo'); const hoja = crearHoja({ nombre: 'TU HIJO' }); const blanca = crearPapel('', { cuerpo: 0, borde: false }); const respuesta = crearPapel('RESPUESTA', { color: '#1d5a4c', sello: { texto: 'BANCO' } }); const pluma = crearPluma(); vent.grupo.add(hoja, blanca, respuesta, pluma); grupo.add(vent.grupo, hijo.grupo); const luces = crearLuces(grupo);
    return { grupo, vent, hijo, hoja, blanca, respuesta, pluma, luces, partes: ['vent', 'hijo'], marcas: { rostros: [hijo], apoyos: [apoyoDe('hoja', hoja, Y), apoyoDe('respuesta', respuesta, Y)], superficies: [mesaMarca('mostrador', 0, Y, 0, 3.6, 0.62, vent.grupo)] } };
  },
  planos: [
    { tipo: 'PD', en: 'A', luz: TARDE, cuadros: [['a', 'El nombre está puesto y bien escrito', 1.62, 'bien escrito']], montar(e, camara, t) { solo(e, 'vent', 'hijo'); e.vent.desde('cliente'); e.vent.cerrar(null); e.blanca.visible = e.respuesta.visible = e.pluma.visible = false; e.hijo.cuello.visible = false; poner(e.vent.grupo, e.hoja, [0, Y, 0], [0, 0, 0]); e.hoja.estado({ nombre: 'TU HIJO', visto: t > w('bien') }); e.hijo.poner({ pos: [0, 0, 0.66], giro: PI, der: va(apoya(0.21, Y + 0.002, 0.30, [-0.25, 0, -1]), apoya(0.15, Y + 0.05, 0.20, [-0.4, 0, -1]), golpe(t, w('bien') - 0.25, 0.6)), izq: apoya(-0.21, Y + 0.002, 0.30, [0.25, 0, -1]) }); camara([0, 2.08, 0.42], [0, Y, 0.0], 33, { alto: 565 }); } },
    { tipo: 'PM', en: 'aun', luz: TARDE, cuadros: [['b', 'La cortina cae y se queda a medias', 2.95, 'ponen trabas']], montar(e, camara, t) {
      solo(e, 'vent', 'hijo'); e.hijo.cuello.visible = true; e.vent.desde('cliente'); e.vent.marco.visible = false; e.blanca.visible = e.respuesta.visible = e.pluma.visible = false; e.hoja.estado({ nombre: 'TU HIJO', visto: true }); e.vent.cerrar(2.1 - 0.82 * sube(t, w('aun'), 0.42)); poner(e.vent.grupo, e.hoja, [0.06, Y, 0.17], [0, 0, 0], 0.8); e.hijo.poner({ pos: [-0.16, 0, 0.70], giro: PI - 1.0, mirar: [1.0, 1.62, 0.55], inclina: 0.03 - 0.10 * sube(t, w('aun') + 0.1, 0.3), cara: { sonrisa: -0.2 - 0.4 * sube(t, w('aun'), 0.3), ceja: 0.2, alza: sube(t, w('aun'), 0.3), abre: 0.85 + 0.15 * sube(t, w('aun'), 0.3), habla: habla(t, w('así'), w('trabas') + 0.5) }, der: va(null, { en: [0.22, 1.27, 0.42], dedos: [0.35, 0.75, -0.6], palma: [0.3, -0.4, -0.85], pose: 'vacia', codo: [0.8, -1, 0.2] }, sube(t, w('aun') + 0.05, 0.4)), izq: null }); camara([1.02, 1.80, 2.80], [-0.06, 1.44, 0.10], 39);
    } },
    { tipo: 'PP', en: 'Diles', luz: { modo: 'atardecer', de: [-1.0, 2.15, -2.8], contra: [1.6, 2.4, 2.6] }, cuadros: [['c', 'Iba a protestar…', 4.1, 'Diles a tus hijos'], ['d', '…respira y baja la mano', 5.15, 'no discutan']], montar(e, camara, t) {
      solo(e, 'vent', 'hijo'); e.vent.desde('banco'); e.vent.cerrar(null); e.hoja.visible = e.blanca.visible = e.respuesta.visible = e.pluma.visible = false; const c = sube(t, w('no') - 0.1, 0.45); const a = 1 - c; e.hijo.poner({ pos: [0, 0, 0.66], giro: PI, inclina: 0.06 * a, cabeza: [0.02 + 0.06 * c, 0, 0.05 * c], cara: { sonrisa: -0.6 + 0.6 * c, ceja: -1 * a + 0.2 * c, alza: 0.2 * c, abre: 0.88 - 0.26 * c, habla: habla(t, w('Diles') + 0.1, w('no') - 0.1, 0.8) }, der: va({ loc: true, en: [-0.24 + 0.012 * Math.sin(t * 13) * a, 1.16 + 0.02 * Math.sin(t * 9) * a, 0.26], dedos: [0.08, 1, 0.12], palma: [0.5, 0, 0.85], pose: 'uno', codo: [-1, -0.9, 0] }, apoya(0.20, Y, 0.24, [-0.3, 0, -1]), c), izq: apoya(-0.20, Y, 0.24, [0.3, 0, -1]) }); cuadrar(camara, [0, 0.62], PI, 1.94, 1.07, { pxC: 262 });
    } },
    { tipo: 'PD', en: 'pidan', luz: TARDE, cuadros: [['e', 'La hoja vuelve escrita y sellada', 6.95, 'por escrito']], montar(e, camara, t) {
      solo(e, 'vent', 'hijo'); e.vent.desde('cliente'); e.vent.cerrar(1.30); e.hoja.visible = false; e.hijo.cuello.visible = false; const vuelve = t >= w('por') - 0.05; const k = vuelve ? sube(t, w('por') - 0.05, 0.4) : 1 - sube(t, w('respuesta'), 0.4); e.blanca.visible = !vuelve; e.respuesta.visible = vuelve; const h = vuelve ? e.respuesta : e.blanca; h.position.set(0, Y, -0.22 + 0.29 * k); h.scale.setScalar(0.9); h.rotation.set(0, 0.03, 0); e.pluma.visible = !vuelve; e.pluma.position.set(0.19, Y + 0.010, 0.12); e.pluma.rotation.set(0, 0.5, 0); e.hijo.poner({ pos: [0.12, 0, 0.72], giro: PI, der: apoya(0.21, Y + 0.004, 0.32 - 0.12 * (vuelve ? 0 : 1 - k), [-0.3, 0, -1]), izq: null }); camara([0, 2.02, 0.56], [0, Y + 0.02, 0.08], 34, { alto: 560 });
    } },
  ],
});
