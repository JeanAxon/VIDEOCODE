// Beat 04 — «NO SE ACTIVA SOLO» · Acto 1 gancho.
// Casita a la izquierda, botón con candado a la derecha, familia pasa de largo; cartel SOLO en tBomba.
import {
  crearBeat, C, crearCasita, crearCajaBoton,
  crearSiluetaFamilia, crearPegatina,
} from '../utileria/casita.js';
import { crearCandado, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat04 = crearBeat(4, {
  construir(esc) {
    const { medio, heroe, frente } = esc.capas;
    const casita = crearCasita(medio, { rotulo: 'CRÉDITO' });
    const boton = crearCajaBoton(heroe, { color: C.rosa, rotulo: 'AUTOSEGURO' });
    const candado = crearCandado(frente, { color: C.rojo });
    const familia = crearSiluetaFamilia(medio);
    const etq = crearPegatina(frente, { fs: 32, relleno: '8px 22px', radio: 14, borde: 5 });
    return { casita, boton, candado, familia, etq };
  },
  render(o, t, { tBomba }) {
    o.casita.poner({ x: 195, y: 530, s: 0.68 });
    o.boton.poner({ x: 520, y: 530, s: 0.96 });
    o.boton.polvo(0.6);

    const qC = tramo(t, tBomba - 0.1, tBomba + 0.25, ease.back);
    o.candado.poner({ x: 520, y: 550, s: mezcla(0.5, 0.82, qC), r: -6 });

    // Familia pasa por abajo sin verlo
    const xFam = mezcla(130, 560, tramo(t, 0.1, 4.5, ease.inOut));
    o.familia.poner({ x: xFam, y: 760, s: 0.75 });

    o.etq.poner({
      texto: 'HAY QUE PEDIRLO',
      fondo: C.cobalto,
      color: '#FFFFFF',
      x: 360,
      y: 410,
      s: mezcla(0.85, 0.95, qC),
      op: qC,
    });
  },
  camara: (t, { tBomba }) => ({
    pan: [-18, 18],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
