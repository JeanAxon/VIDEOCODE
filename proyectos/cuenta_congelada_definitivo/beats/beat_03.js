// Pasan los días y la luz sigue verde; con un golpe de sello, tarjeta y clave dejan de servir.
import { armarBeat, solo } from '../utileria/montaje.js';
import { palabras, sube, golpe } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { crearCajero, crearVentanilla, ALTO_MOSTRADOR as Y } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { crearActa, crearCalendario, crearSello, crearTarjeta, crearLector } from '../utileria/papeles.js';
import { agarrar, apoya, poner, cuadrar, PI } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const w = palabras('beat_03');
export default armarBeat({
  id: 'beat_03',
  rotulos: [{ texto: 'NO SIEMPRE ES|EL MISMO DÍA', en: 'bloqueo', hasta: 'Pero' }, { texto: 'EL BANCO|SE ENTERA', en: 'banco', hasta: 'sirven' }, { texto: 'TU TARJETA|YA NO SIRVE', en: 'sirven', hasta: 'ni' }, { texto: 'NI TU CLAVE', en: 'ni' }],
  construir(ctx, { grupo }) {
    const cajero = crearCajero(); cajero.lado(false); const vent = crearVentanilla(); const empleada = crearPersona('empleada'); const acta = crearActa(); const sello = crearSello(); const cal = crearCalendario(); const lector = crearLector(); const tarjeta = crearTarjeta(); vent.grupo.add(cal, lector, ...cal.sueltas); lector.add(tarjeta); tarjeta.position.set(0, 0.041, -0.012); tarjeta.rotation.x = 0.16; const luces = crearLuces(grupo); grupo.add(cajero.grupo, vent.grupo, empleada.grupo);
    return { grupo, cajero, vent, empleada, acta, sello, cal, lector, tarjeta, luces, partes: ['cajero', 'vent', 'empleada'], marcas: { rostros: [empleada], apoyos: [apoyoDe('calendario', cal, Y), apoyoDe('lector', lector, Y)], superficies: [mesaMarca('mostrador', 0, Y, 0, 3.6, 0.62, vent.grupo)] } };
  },
  planos: [
    { tipo: 'PD', en: 'Por', luz: { modo: 'banco' }, cuadros: [['a', 'Cae la primera hoja y la luz sigue verde', 1.3, 'bloqueo no'], ['b', 'Los días vuelan; tu tarjeta sigue activa', 2.2, 'llega']], montar(e, camara, t) {
      solo(e, 'vent'); const { cal, lector } = e; e.vent.desde('cliente'); e.acta.visible = e.sello.visible = false; cal.visible = lector.visible = true; poner(e.vent.grupo, cal, [-0.10, Y, -0.06], [0, 0.22, 0]); poner(e.vent.grupo, lector, [0.14, Y, 0.09], [0, -0.22, 0]); lector.luz(1); e.tarjeta.gris(false);
      const A = [w('bloqueo'), w('llega') - 0.1, w('llega') + 0.12]; cal.sueltas.forEach((h, i) => { const k = sube(t, A[i], 0.9); h.visible = k < 0.985; h.position.set(-0.10 + [-0.02, -0.05, 0.16][i] * k * 2, Y + 0.14 + [0.16, 0.20, 0.10][i] * k * 1.1, -0.05 + 0.004 * (3 - i) + 0.62 * k); h.rotation.set(-0.5 * k - 0.2, 0.22 + 0.7 * k * (i % 2 ? -1 : 1), (i % 2 ? 0.7 : -0.6) * k); }); camara([0.08, 1.46, 1.86], [0.015, 1.20, 0], 32, { alto: 590 });
    } },
    { tipo: 'PR', en: 'Pero', luz: { modo: 'banco' }, cuadros: [['c', 'El banco se entera: ella lee el acta', 4.7, 'entera']], montar(e, camara, t) {
      solo(e, 'vent', 'empleada'); e.vent.desde('cliente'); e.vent.marco.visible = false; e.cal.visible = e.lector.visible = false; e.cal.sueltas.forEach((h) => { h.visible = false; }); const k = sube(t, w('se') - 0.05, 0.35); const baja = sube(t, w('ya') - 0.22, 0.18); const lee = Math.sin((t - w('Pero')) * 4.2) * (1 - k); e.empleada.poner({ pos: [0, 0, -0.62], cabeza: [0.22 - 0.14 * k + 0.06 * baja, 0.02 + 0.05 * lee, 0.06 * k], cara: { sonrisa: -0.35, ceja: 0.55, abre: 0.70, alza: 0.5 * k, mira: [0.10 * lee, -0.26 + 0.22 * k - 0.10 * baja] }, izq: apoya(0.17, Y + 0.002, -0.27, [-0.45, 0, 1]), der: { en: [-0.17, 1.235 + 0.10 * (1 - baja), -0.27], dedos: [0.1, -0.35, 1], palma: [0.2, -1, -0.2], pose: 'agarre', codo: [-1, -0.7, -0.2] } });
      poner(e.vent.grupo, e.acta, [0.03, Y, -0.09], [0, PI + 0.10, 0], 1.15); agarrar(e.empleada, 'der', e.sello, { x: -0.005, y: -0.125, z: 0.092, rot: [0, 0, 0] }); cuadrar(camara, [0, -0.45], 0.10, 1.96, 1.02, { fov: 34, pxC: 275, pxB: 775, sube: 0.55 });
    } },
    { tipo: 'PD', en: 'sirven', luz: { modo: 'banco', fuerza: 0.8 }, cuadros: [['d', 'Tu tarjeta se vuelve gris', 6.1, 'tarjeta']], montar(e, camara, t) {
      solo(e, 'vent'); e.vent.desde('cliente'); e.acta.visible = e.sello.visible = e.cal.visible = false; e.cal.sueltas.forEach((h) => { h.visible = false; }); const k = t > w('sirven') + 0.25; const g = golpe(t, w('sirven') + 0.22, 0.16); poner(e.vent.grupo, e.lector, [0, Y, 0.05], [0, -0.10 + 0.03 * g, 0]); e.tarjeta.position.y = 0.041 + 0.012 * g; e.lector.luz(k ? 0 : 1); e.tarjeta.gris(k); camara([0.05, 1.60, 0.62], [0, Y + 0.03, 0.05], 32);
    } },
    { tipo: 'PD', en: 'ni', luz: { modo: 'atardecer', de: [1.2, 3.2, 1.8], fuerza: 0.7 }, cuadros: [['e', 'El teclado se apaga fila por fila', 6.85, 'clave']], montar(e, camara, t) {
      solo(e, 'cajero'); e.cajero.lado(false); e.cajero.ver('no'); e.cajero.teclado(4 - Math.floor(Math.max(0, Math.min(4, (t - w('ni')) / 0.18)))); camara([-0.40, 1.78, 0.56], [-0.40, 1.09, 0.165], 30);
    } },
  ],
});
