// Beat 03 — «EL BUZÓN SE LLENA» · Acto 1: Metáfora central del buzón con sobres rojos.
import { crearBeat, C, crearDecorFondo, crearBuzon, crearSobrecito, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat03 = crearBeat(3, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const voladores = [
      crearSobrecito(medio, { color: C.rojoAlerta, texto: 'FACT.' }),
      crearSobrecito(medio, { color: C.rojoAlerta, texto: 'VISA*' }),
      crearSobrecito(medio, { color: C.azulNoche, texto: 'CRÉD.' }),
    ];
    const buzon = crearBuzon(heroe, { etiqueta: 'BUZÓN' });
    const anillo = crearAnillo(heroe, { color: C.rojoAlerta, grosor: 6 });
    const p1 = crearPegatina(frente, { fs: 26, relleno: '6px 14px', radio: 12, borde: 4 });
    return { voladores, buzon, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tClank = sfx('clank_metal', 1.2);
    const qIn = tramo(t, 0.05, 0.45, ease.back);
    o.buzon.poner({ x: 370, y: 625, s: 0.96 * mezcla(0.8, 1, qIn), r: mezcla(-4, 0, qIn) });
    o.buzon.animar(tramo(t, tClank - 0.1, tClank + 0.25, ease.back), tramo(t, tBomba - 0.15, tBomba + 0.25, ease.back));

    const coords = [
      [155, 445, -16],
      [565, 465, 14],
      [555, 725, -10],
    ];
    o.voladores.forEach((v, i) => {
      const q = tramo(t, tBomba - 0.1 + i * 0.22, tBomba + 0.25 + i * 0.22, ease.back);
      const [tx, ty, rot] = coords[i];
      v.poner({ x: mezcla(320, tx, q), y: mezcla(540, ty, q) + Math.sin(t * 2 + i) * 7, s: mezcla(0.4, 1.05, q), r: rot + Math.sin(t + i) * 3, op: q });
    });

    o.anillo.poner(t, tBomba, { x: 320, y: 550, r0: 60, r1: 230, dur: 10 / 30, col: C.rojoAlerta });
    o.p1.poner({ texto: 'FACTURAS · TARJETAS · PRÉSTAMOS', fondo: C.tinta, color: '#fff', x: 360, y: 822, op: tramo(t, tBomba + 0.2, tBomba + 0.55, ease.out) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.04, 1.0], rot: [0.35, -0.35], punch: [{ t: tBomba, amp: 0.07 }], sacudidas: [[tBomba, 0.12, 7]] }),
});
