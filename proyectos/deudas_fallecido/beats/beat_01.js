// Beat 01 — «¿LA DEUDA ES TUYA?» · Acto 1: Gancho concreto + escena + pregunta.
// Frame 0 = portada: sobre rojo grande ya visible con carta "$8.000" de TU BANCO, sin fundido.
import { crearBeat, C, crearDecorFondo, crearSobreDeuda, crearSobrecito, crearPegatina, etiquetaVertical } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat01 = crearBeat(1, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const s1 = crearSobrecito(fondo, { color: C.rojoAlerta, texto: '$' });
    const s2 = crearSobrecito(fondo, { color: C.azulNoche, texto: '!' });
    const sobre = crearSobreDeuda(heroe, { monto: '$8.000', banco: 'TU BANCO', etiqueta: 'COBRO URGENTE', rojo: true });
    const anillo = crearAnillo(heroe, { color: C.rojoAlerta, grosor: 7 });
    const etq = crearPegatina(frente, { fs: 30, relleno: '6px 16px', radio: 12, borde: 5 });
    return { s1, s2, sobre, anillo, etq };
  },
  render(o, t, { sfx, tBomba }) {
    const tRasg = sfx('rasgado_ticket', tBomba * 0.55);
    // Sobrecitos en fondo con deriva determinista
    o.s1.poner({ x: 118 + Math.sin(t * 1.4) * 14, y: 410 + Math.cos(t * 1.1) * 12, r: -14 + t * 4, op: 0.55 });
    o.s2.poner({ x: 590 + Math.cos(t * 1.3) * 12, y: 740 + Math.sin(t * 1.2) * 10, r: 12 - t * 3, op: 0.5 });

    // Sobre rojo héroe: visible desde frame 0 (portada) con carta ya asomando $8.000
    const qAbrir = mezcla(0.68, 1.0, tramo(t, tRasg - 0.1, tRasg + 0.35, ease.back));
    const pulso = t > tBomba ? 1 + 0.05 * Math.sin((t - tBomba) * 10) * Math.exp(-(t - tBomba) * 2.5) : 1;
    o.sobre.poner({ x: 365, y: 635, s: 0.92 * pulso, r: mezcla(-2, 1.5, tramo(t, 0.2, 1.8, ease.out)) });
    o.sobre.abrir(qAbrir);
    o.sobre.sellar(tramo(t, tBomba + 0.25, tBomba + 0.55, ease.back), { texto: '¿TE TOCA A TI?', color: C.azulNoche });

    o.anillo.poner(t, tBomba, { x: 365, y: 580, r0: 60, r1: 240, dur: 10 / 30, col: C.rojoAlerta });
    etiquetaVertical(o.etq, { texto: 'CARTA DEL BANCO', fondo: C.azulNoche, color: '#FFFFFF', x: 76, y: 620, op: tramo(t, 0.3, 0.65, ease.out) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.05, 1.0], rot: [0.4, -0.4], punch: [{ t: tBomba, amp: 0.08 }], sacudidas: [[tBomba, 0.14, 8]] }),
});
