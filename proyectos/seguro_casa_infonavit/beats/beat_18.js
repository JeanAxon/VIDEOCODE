// Beat 18 — «EL SEGUNDO BOTÓN» · Acto 5 segundo botón (Afore).
// Casita reducida arriba a la izquierda; alcancía con monedas cayendo y botón cobalto BENEFICIARIOS.
import { crearBeat, C, crearCasita, crearAlcancia, crearCajaBoton, crearPegatina } from '../utileria/casita.js';
import { ease, tramo } from '@libreria/papel2d/index.js';

export const beat18 = crearBeat(18, {
  construir(esc) {
    const { medio, heroe, frente } = esc.capas;
    const casita = crearCasita(medio, { rotulo: 'BOTÓN 1 ✓' });
    const alcancia = crearAlcancia(heroe);
    const boton2 = crearCajaBoton(heroe, { color: C.cobalto, rotulo: 'BENEFICIARIOS' });
    const etq = crearPegatina(frente, { fs: 24, relleno: '6px 16px', radio: 12, borde: 4 });
    return { casita, alcancia, boton2, etq };
  },
  render(o, t, { tBomba }) {
    o.casita.poner({ x: 135, y: 425, s: 0.42 });
    o.casita.animo('libre');

    const qA = tramo(t, 0.1, 0.5, ease.back);
    o.alcancia.poner({ x: 245, y: 635, s: 0.90 * qA, op: qA });
    o.alcancia.animarMoneda(t);

    o.boton2.poner({ x: 525, y: 620, s: 0.94 });
    o.boton2.romperCristal(tramo(t, tBomba, tBomba + 0.35, ease.out));

    o.etq.poner({
      texto: 'TU AHORRO DE TODOS LOS AÑOS',
      fondo: C.amarillo,
      color: C.tinta,
      x: 360,
      y: 815,
      op: tramo(t, tBomba + 0.1, tBomba + 0.45, ease.out),
    });
  },
  camara: (t, { tBomba }) => ({
    pullBack: true,
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
});
