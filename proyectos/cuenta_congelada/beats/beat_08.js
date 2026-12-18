// Beat 08 — «LA VIDA NO ESPERA» · Acto 2.
// Contraste práctico: arriba el ahorro congelado inmóvil en hielo; abajo caen
// 4 facturas ilustradas reales (Luz, Agua, Renta, Gastos) mientras la vida sigue.
import { crearBeat, C, crearBloqueHielo, crearDecorFondo, crearPegatina } from '../utileria/hielada.js';
import { crearFacturaIcono } from '../utileria/ilustraciones.js';
import { ease, tramo, mezcla } from '@libreria/papel2d/index.js';

const FACTURAS = [
  { tipo: 'luz', titulo: 'LUZ', monto: '$140', color: C.ambar, x: 162, y: 696, r: -6 },
  { tipo: 'agua', titulo: 'AGUA', monto: '$65', color: C.cian, x: 300, y: 716, r: 4 },
  { tipo: 'casa', titulo: 'RENTA', monto: '$850', color: C.azul, x: 438, y: 696, r: -4 },
  { tipo: 'salud', titulo: 'GASTOS', monto: '$320', color: C.rojo, x: 562, y: 714, r: 6 },
];

export const beat08 = crearBeat(8, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const hielo = crearBloqueHielo(medio, { w: 280, h: 210, conBillete: true });
    const bills = FACTURAS.map((f) => crearFacturaIcono(heroe, f));
    const nota = crearPegatina(frente, { fs: 28, relleno: '5px 18px 6px', radio: 14, borde: 5 });
    return { hielo, bills, nota };
  },
  render(o, t, { sfx, tBomba, A }) {
    const tClank = sfx('clank_metal', A.duracion - 1.0);
    // Ahorro inmóvil congelado arriba (despejado de CONGELADO bomba)
    o.hielo.poner({ x: 360, y: 474, s: 0.96, r: -1.5 });
    // Facturas reales cayendo una tras otra
    const caidas = [0.55, sfx('pagina_voltea', 1.8, 0) - 0.1, sfx('pagina_voltea', 2.6, 1) - 0.1, tBomba - 0.1];
    o.bills.forEach((b, i) => {
      const q = tramo(t, caidas[i], caidas[i] + 0.45, ease.back);
      const f = FACTURAS[i];
      b.poner({ x: f.x, y: mezcla(-140, f.y, q), s: mezcla(0.65, 0.84, q), r: mezcla(f.r - 12, f.r, q), op: q > 0.01 ? 1 : 0 });
    });
    const qN = tramo(t, tClank + 0.05, tClank + 0.4, ease.back);
    o.nota.poner({ texto: 'EL BANCO NO NEGOCIA CON NADIE', fondo: C.tinta, color: '#FFFFFF', x: 360, y: 584, r: -1.5, s: mezcla(1.35, 1, qN), op: tramo(t, tClank + 0.05, tClank + 0.1) });
  },
  camara: (t, { sfx, tBomba, A }) => ({
    zoom: [1.05, 1.01], rot: [-0.4, 0.5],
    punch: [{ t: tBomba, amp: 0.06 }],
    sacudidas: [[sfx('clank_metal', A.duracion - 1.0), 0.1, 7]],
  }),
});
