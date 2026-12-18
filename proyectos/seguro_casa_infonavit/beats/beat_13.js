// Beat 13 — «4. CANCELA LA HIPOTECA» · Acto 3 los pasos.
// Candado HIPOTECA se abre con llave, casita a color pleno, sello LIBRE DE DEUDA + confeti.
import {
  crearBeat, C, crearCasita, crearCandadoHipoteca, crearSello,
} from '../utileria/casita.js';
import { crearParticulas, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat13 = crearBeat(13, {
  construir(esc) {
    const { medio, heroe, frente } = esc.capas;
    const casita = crearCasita(medio, { rotulo: 'TU CASA' });
    const candado = crearCandadoHipoteca(heroe);
    const sello = crearSello(frente, { texto: 'LIBRE DE DEUDA', color: C.nopal, ancho: 320 });
    const confeti = crearParticulas(frente, 12, 'cuadro', { colores: [C.nopal, C.amarillo, C.turquesa, C.rosa] });
    return { casita, candado, sello, confeti };
  },
  render(o, t, { tBomba }) {
    o.casita.poner({ x: 250, y: 585, s: 0.88 });
    o.casita.animo(t >= tBomba ? 'libre' : 'calma');

    const qAbre = tramo(t, tBomba - 0.05, tBomba + 0.35, ease.out);
    o.candado.poner({
      x: 525,
      y: mezcla(580, 620, qAbre),
      s: 0.85,
      op: 1 - tramo(t, tBomba + 0.5, tBomba + 0.9, ease.out),
    });
    o.candado.abrir(qAbre);

    const qS = tramo(t, tBomba + 0.15, tBomba + 0.45, ease.back);
    o.sello.poner({ x: 470, y: 510, s: mezcla(1.3, 0.9, qS), r: -8, op: qS });
    o.confeti.poner(t, tBomba + 0.1, { x: 360, y: 540, r: 230, dur: 0.9 });
  },
  camara: (t, { tBomba }) => ({
    pullBack: true,
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
});
