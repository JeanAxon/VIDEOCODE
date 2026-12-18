// Beat 02 — «NI UN DÓLAR SALE» · Acto 1 gancho.
// Cajero 24 h: la tarjeta entra por la ranura, dos teclas, y la pantalla responde
// SALDO NO DISPONIBLE con alarma al caer la bomba.
import { crearBeat, C, crearCajero, crearTarjetaFria, crearDecorFondo, crearPegatina, etiquetaVertical } from '../utileria/hielada.js';
import { crearReciboRechazado } from '../utileria/ilustraciones.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat02 = crearBeat(2, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const cajero = crearCajero(medio, { mensaje: 'CONSULTA DE SALDO' });
    const tarjeta = crearTarjetaFria(heroe, { titular: 'TITULAR FALLECIDO' });
    const recibo = crearReciboRechazado(frente);
    const anillo = crearAnillo(heroe, { color: C.rojo, grosor: 7 });
    const etq = crearPegatina(frente, { fs: 34, relleno: '5px 18px 6px', radio: 14, borde: 5 });
    return { cajero, tarjeta, recibo, anillo, etq };
  },
  render(o, t, { sfx, tBomba }) {
    const tT1 = sfx('tecla_maquina', 1.9, 0);
    const tT2 = sfx('tecla_maquina', tT1 + 0.3, 1);
    // Cajero (390×465 a escala .75 → x 145..535, y 386..850, libre de bomba y UI Shorts)
    o.cajero.poner({ x: 340, y: 604, s: 0.74, r: 1.5 });
    // La tarjeta viaja hasta la ranura y se introduce
    const qV = tramo(t, tT1 - 0.35, tT2 + 0.1, ease.inOut);
    const dentro = tramo(t, tT2 + 0.1, tT2 + 0.35, ease.in);
    o.tarjeta.poner({ x: mezcla(115, 264, qV), y: mezcla(785, 695, qV), s: mezcla(0.2, 0.17, qV) * (1 - dentro), r: mezcla(-16, 6, qV), op: 1 - dentro });
    // Pantalla: siempre se fija en función de t (scrub seguro)
    const rojo = t >= tBomba + 0.04;
    o.cajero.ponerMensaje(rojo ? 'SALDO NO<br>DISPONIBLE' : 'CONSULTA<br>DE SALDO', rojo ? '#FF8A7A' : C.cianPantalla, 44);
    o.cajero.alarma(t > tBomba + 0.08 ? 0.5 + Math.sin((t - tBomba) * 20) * 0.4 : 0);
    // Recibo rojo RECHAZADO sale escupido desde la ranura inferior al saltar la bomba
    const qRec = tramo(t, tBomba + 0.12, tBomba + 0.52, ease.back);
    o.recibo.poner({ x: 245, y: mezcla(730, 774, qRec), s: mezcla(0.55, 0.86, qRec), r: mezcla(-14, -7, qRec), op: qRec > 0.01 ? 1 : 0 });
    o.anillo.poner(t, tBomba + 0.06, { x: 340, y: 566, r0: 60, r1: 250, dur: 11 / 30, col: C.rojo });
    etiquetaVertical(o.etq, { texto: 'CON LA CLAVE Y TODO', fondo: '#FFFFFF', color: C.rojo, x: 606, y: 604, op: tramo(t, tBomba + 0.4, tBomba + 0.75, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.02, 1.08], rot: [-0.5, 0.5], pan: [[-10, 0], [12, -6]], punch: [{ t: tBomba + 0.05, amp: 0.07 }], sacudidas: [[tBomba + 0.05, 0.12, 8]] }),
});
