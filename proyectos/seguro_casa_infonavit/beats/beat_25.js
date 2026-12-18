// Beat 25 — «FELICIDADES» · Acto 6 cierre.
// Casita a color pleno con ambos botones verdes, contador $0, familia, sello FELICIDADES y CTA de envío.
import {
  crearBeat, C, crearCasita, crearContadorDeuda,
  crearSiluetaFamilia, crearSello, crearPegatina,
} from '../utileria/casita.js';
import { crearParticulas, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat25 = crearBeat(25, {
  construir(esc) {
    const { medio, heroe, frente } = esc.capas;
    const contador = crearContadorDeuda(medio);
    const casita = crearCasita(heroe, { rotulo: 'PROTEGIDA' });
    const familia = crearSiluetaFamilia(medio);
    const sello = crearSello(frente, { texto: 'FELICIDADES', color: C.nopal, ancho: 320 });
    const etq = crearPegatina(frente, { fs: 24, relleno: '8px 18px', radio: 14, borde: 5 });
    const confeti = crearParticulas(frente, 14, 'cuadro', { colores: [C.nopal, C.amarillo, C.rosa, C.cobalto] });
    return { contador, casita, familia, sello, etq, confeti };
  },
  render(o, t, { A, tBomba }) {
    o.contador.poner({ x: 360, y: 414, s: 0.86 });
    o.contador.valor(0);

    const respira = 1 + 0.015 * Math.sin(t * 2.5);
    o.casita.poner({ x: 250, y: 605, s: 0.88 * respira });
    o.casita.animo('libre');
    o.familia.poner({ x: 515, y: 690, s: 0.85 });

    const qS = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.sello.poner({ x: 505, y: 530, s: mezcla(1.3, 0.88, qS), r: -8, op: qS });
    o.confeti.poner(t, tBomba, { x: 360, y: 540, r: 240, dur: 1.0 });

    const dur = A.duracion || 6.9;
    o.etq.poner({
      texto: 'MÁNDASELO A QUIEN LLEVA LOS PAPELES',
      fondo: C.rosa,
      color: '#FFFFFF',
      x: 360,
      y: 820,
      op: tramo(t, dur - 2.4, dur - 1.9, ease.back),
    });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.08],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
