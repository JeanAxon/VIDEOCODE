// Beat 01 — «LA CUENTA SE CONGELA» · Acto 1 gancho.
// Teléfono con la app bancaria desde el fotograma 0; el copo gigante cae sobre el saldo
// al decir "congela", la pantalla se escarcha y salta la notificación.
import { crearBeat, C, crearTelefonoNotif, crearCopo, crearCopitos, volarCopitos, crearDecorFondo, crearPegatina, etiquetaVertical } from '../utileria/hielada.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat01 = crearBeat(1, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const copitos = crearCopitos(fondo);
    const tel = crearTelefonoNotif(medio, { notif: 'SALDO BLOQUEADO' });
    const copo = crearCopo(heroe, { tam: 250, color: '#FFFFFF', trazo: 6 });
    const anillo = crearAnillo(heroe, { color: C.cian, grosor: 7 });
    const etq = crearPegatina(frente, { fs: 34, relleno: '5px 18px 6px', radio: 14, borde: 5 });
    return { copitos, tel, copo, anillo, etq };
  },
  render(o, t, { sfx, tBomba }) {
    const tPing = sfx('alerta_ping', tBomba + 1.6);
    volarCopitos(o.copitos, t);
    // Teléfono (258×456 a escala .76 → y 388..844, libre de bomba y subtítulos)
    const q0 = tramo(t, 0.1, 0.6, ease.out);
    o.tel.poner({ x: mezcla(432, 404, q0), y: 616, s: 0.76, r: mezcla(3, -1.5, q0) });
    o.tel.hielar(tramo(t, tBomba + 0.05, tBomba + 0.55, ease.out));
    o.tel.notif(tramo(t, tPing - 0.05, tPing + 0.25, ease.back));
    // Copo gigante sobre el saldo
    const dt = t - tBomba;
    const qC = tramo(t, tBomba - 0.34, tBomba, ease.in);
    const pulso = dt > 0 ? 1 + 0.07 * Math.sin(dt * 9) * Math.exp(-dt * 2.2) : 1;
    o.copo.poner({ x: 404, y: mezcla(-170, 486, qC), s: mezcla(0.5, 0.96, qC) * pulso, r: mezcla(-120, 0, qC), op: qC > 0.01 ? 1 : 0 });
    o.anillo.poner(t, tBomba, { x: 404, y: 486, r0: 70, r1: 240, dur: 10 / 30, col: C.cian });
    etiquetaVertical(o.etq, { texto: 'SIN AVISO PREVIO', fondo: C.tinta, color: '#FFFFFF', x: 146, y: 616, op: tramo(t, tPing + 0.1, tPing + 0.45, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.06, 1.0], rot: [0.5, -0.5], punch: [{ t: tBomba, amp: 0.08 }], sacudidas: [[tBomba, 0.14, 9]] }),
});
