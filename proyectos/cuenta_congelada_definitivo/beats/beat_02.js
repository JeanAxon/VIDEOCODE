// ¿Quién le avisa al banco? Un timbre que nadie toca, hasta que llega la familia o un sobre oficial.
import { armarBeat, solo } from '../utileria/montaje.js';
import { palabras, sube, gesto, va, golpe, mezclar } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { crearCajero, crearVentanilla, ALTO_MOSTRADOR as Y } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { crearActa, crearSobre, crearTimbre, crearBilletes } from '../utileria/papeles.js';
import { ENCOGE, apoya, poner, cuadrar, conIndice, PI } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const w = palabras('beat_02');
export default armarBeat({
  id: 'beat_02',
  rotulos: [{ texto: '¿QUIÉN LE AVISA?', en: 'quién', hasta: 'Suele' }, { texto: 'TU FAMILIA', en: 'tu', hasta: 'acta' }, { texto: 'CON EL ACTA', en: 'acta', hasta: 'veces' }, { texto: 'O UN AVISO OFICIAL', en: 'aviso' }],
  construir(ctx, { grupo }) {
    const cajero = crearCajero(); cajero.hora('atardecer'); cajero.lado(true); const vent = crearVentanilla(); const hijo = crearPersona('hijo'); const pareja = crearPersona('pareja'); const empleada = crearPersona('empleada'); const acta = crearActa(); const sobre = crearSobre(); const timbre = crearTimbre(); const fajos = [0, 1, 2].map((i) => poner(vent.grupo, crearBilletes(['#f7b23c', '#3a6ea5', '#c4552f'][i]), [-0.34 + i * 0.025, Y + i * 0.051, -0.13], [0, 0.12 * i, 0])); vent.grupo.add(acta, sobre, timbre); const luces = crearLuces(grupo); grupo.add(cajero.grupo, vent.grupo, hijo.grupo, pareja.grupo, empleada.grupo);
    return { grupo, cajero, vent, hijo, pareja, empleada, acta, sobre, timbre, fajos, luces, partes: ['cajero', 'vent', 'hijo', 'pareja', 'empleada'], marcas: { rostros: [hijo, pareja, empleada], apoyos: [apoyoDe('timbre', timbre, Y), apoyoDe('acta', acta, Y), apoyoDe('sobre', sobre, Y)], superficies: [mesaMarca('mostrador', 0, Y, 0, 3.6, 0.62, vent.grupo)] } };
  },
  planos: [
    { tipo: 'PP', en: 'Casi', luz: { modo: 'atardecer', de: [-1.6, 2.7, -1.9], contra: [1.8, 2.4, 3], extra: [0xff4a2a, 0.5, [-0.1, 1.4, 0.1]] }, cuadros: [['a', 'No entiende cómo lo supo el banco', 0.65, 'nadie sabe']], montar(e, camara, t) {
      solo(e, 'cajero', 'hijo'); const k = sube(t, 0.12, 0.5); e.hijo.poner({ pos: [0, 0, 0.76], giro: PI, cabeza: [0.02 + 0.10 * (1 - k), 0.05 + 0.55 * (1 - k), 0.13 * k], cara: { sonrisa: -0.5, ceja: 0.7, alza: 0.4 + 0.6 * k, abre: 0.95, mira: [0.2 * (1 - k), 0] }, alza: k, der: va(null, ENCOGE(1).der, k, 0.03), izq: va(null, ENCOGE(1).izq, k, 0.03) }); cuadrar(camara, [0, 0.76], PI, 1.95, 1.02, { fov: 38, pxC: 215 });
    } },
    { tipo: 'PM', en: 'quién', luz: { modo: 'banco' }, cuadros: [['b', 'El banco sigue tranquilo: nadie toca el timbre', 1.9, 'noticia']], montar(e, camara, t) {
      solo(e, 'vent', 'empleada'); e.vent.desde('cliente'); e.acta.visible = e.sobre.visible = false; e.timbre.position.set(0.30, Y, -0.17); e.fajos.forEach((f) => { f.visible = true; }); const c = sube(t, w('quién') + 0.05, 0.75); const f = [-0.29 + 0.20 * (1 - c), Y + 0.102 + 0.05 * Math.sin(c * Math.PI) + 0.10 * (1 - c), -0.13 + 0.02 * (1 - c)]; e.fajos[2].position.set(...f); const m = sube(t, w('banco') - 0.1, 0.35) * (1 - sube(t, w('banco') + 0.55, 0.3));
      e.empleada.poner({ pos: [-0.12, 0, -0.62], cabeza: [0.16 * (1 - m), 0, 0.03], mirar: mezclar([-0.32, 1.2, -0.1], [0.30, 1.30, 0.1], m), cara: { sonrisa: 0.6, abre: 0.70 }, izq: apoya(f[0] + 0.17, f[1] - 0.002, f[2] - 0.09, [-0.8, -0.1, 0.5], { pose: 'relajada', codo: [1, -0.4, -0.3] }), der: apoya(-0.50, Y, -0.24, [0.25, 0, 1]) });
      camara([0.48, 1.86, 1.95], [0.02, 1.47, -0.25], 38, { alto: 575 });
    } },
    { tipo: 'OTS', en: 'Suele', luz: { modo: 'banco', de: [-1.0, 2.15, -2.8], contra: [1.6, 2.4, 2.6] }, cuadros: [['c', 'Tu familia llega con el acta y toca el timbre', 4.75, 'acta']], montar(e, camara, t) {
      solo(e, 'vent', 'hijo', 'pareja', 'empleada'); e.vent.desde('banco'); e.fajos.forEach((f) => { f.visible = false; }); e.sobre.visible = false; const en = sube(t, w('Suele') - 0.05, 0.75); const paso = (1 - en) * Math.abs(Math.sin(t * 9)) * 0.03; const ac = sube(t, w('con'), 0.45); const li = sube(t, w('y') - 0.32, 0.26); const toca = golpe(t, w('y') - 0.10, 0.22); const oye = sube(t, w('y') + 0.05, 0.3);
      poner(e.vent.grupo, e.acta, [0.12, Y + 0.10 * (1 - ac) ** 0.7, 0.09 + 0.20 * (1 - ac)], [-0.5 * (1 - ac), PI + 0.10, 0], 1.2); e.acta.visible = en > 0.6; e.timbre.boton.position.y = -0.006 * toca; e.timbre.position.set(-0.34, Y, 0.20);
      e.hijo.poner({ pos: [-0.16 + 0.9 * (1 - en), paso, 0.74 + 0.1 * (1 - en)], giro: PI - 0.5 * (1 - en), mirar: mezclar([0.05, 1.2, 0.0], [0.6, 1.5, -0.6], sube(t, w('y') + 0.2, 0.3)), cara: { sonrisa: -0.2, ceja: 0.45, abre: 0.84 }, der: va(null, apoya(0.20, Y + 0.004 + 0.10 * (1 - ac) ** 0.7, 0.40 + 0.16 * (1 - ac), [-0.2, 0, -1]), en), izq: va(null, conIndice(e.hijo, 'izq', [-0.34, Y + 0.118 + 0.05 * (1 - li) + 0.03 * (1 - toca) * sube(t, w('y') + 0.05, 0.3) - 0.006 * toca, 0.20], [-0.05, -0.62, -0.7], [0, -0.7, 0.62]), li, 0.08) });
      e.pareja.poner({ pos: [0.36 + 1.0 * (1 - en), -0.06 + paso, 0.84], giro: PI + 0.18 - 0.5 * (1 - en), mirar: [0.35 + 0.9 * (1 - en), 1.45, -0.7], cara: { sonrisa: -0.3, ceja: 0.6, abre: 0.78 }, der: { en: [0.42 + 1.0 * (1 - en), 1.04, 0.54], dedos: [-0.9, 0.1, -0.1], palma: [0, -0.4, 1], pose: 'copa' }, izq: { en: [0.23 + 1.0 * (1 - en), 1.05, 0.52], dedos: [0.9, 0.05, -0.1], palma: [0, -0.4, 1], pose: 'copa' } });
      e.empleada.poner({ pos: [0.86, -0.05, -0.66], giro: -0.7, mirar: mezclar([0.5, 1.1, -0.1], [-0.1, 1.5, 0.6], oye), cara: { sonrisa: 0.2, alza: 0.7 * oye }, der: apoya(0.60, Y, -0.26, [-0.4, 0, 1]) }); camara([0.30, 2.02, -2.35], [0.10, 1.40, 0.35], 40);
    } },
    { tipo: 'PD', en: 'veces', luz: { modo: 'banco' }, cuadros: [['d', 'El otro camino: un sobre oficial', 6.5, 'oficial']], montar(e, camara, t) {
      solo(e, 'vent'); e.fajos.forEach((f) => { f.visible = false; }); e.vent.desde('cliente'); poner(e.vent.grupo, e.acta, [-0.17, Y, -0.09], [0, 0.10, 0], 1); e.timbre.position.set(0.20, Y, -0.17); const cae = sube(t, w('veces') - 0.05, 0.42); const reb = golpe(t, w('veces') + 0.36, 0.18) * 0.012; poner(e.vent.grupo, e.sobre, [0.05 + 0.12 * (1 - cae), Y + 0.003 + 0.55 * (1 - cae) + reb, 0.12 + 0.10 * (1 - cae)], [0.7 * (1 - cae), -0.10 - 0.9 * (1 - cae), 0.4 * (1 - cae)], 1.25); camara([0.02, 2.05, 0.98], [-0.01, Y, 0.02], 39);
    } },
  ],
});
