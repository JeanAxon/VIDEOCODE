// beat_08 — «EL AMIGO DE 24 CUOTAS» · Tanda 2 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FUENTE, FONDO_BEAT, BOMBAS, transicionDeBeat, objeto,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearSiluetasCuotas } from '../utileria/ilustraciones.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[8],
  titular: { texto: 'EL AMIGO DE 24 CUOTAS', palabraAcento: '24 CUOTAS', colorAcento: C.rojo },
  bomba: BOMBAS[8],
  transicion: transicionDeBeat(8),
  camara: (t, dur, tBomba) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.12, 7]],
  }),
  construir({ capas, ctx }) {
    const pestana = objeto(
      capas.frente,
      `<div style="font-family:${FUENTE};font-weight:900;font-size:17px;color:${C.tinta};background:${C.amarillo};border:4px solid ${C.tinta};border-radius:12px;padding:6px 14px;white-space:nowrap;text-align:center;">¿QUIÉN ACABA DE SACAR UNO A CUOTAS?</div>`,
      470,
      42,
      { sombra: 4 }
    );
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 88 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.rojo, semilla: 88 }),
      siluetas: crearSiluetasCuotas(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.rojo, semilla: 88 }),
      pestana,
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    const qp = tramo(t, 0.4, 1.0, ease.back);
    o.pestana.poner({ x: 360, y: 818, s: 0.8 + 0.2 * qp, op: qp });
    o.siluetas.actualizar({
      x: 360,
      y: 580,
      pTicket: tramo(t, tBomba - 0.15, tBomba + 0.5, ease.back),
      pMitad: tramo(t, tBomba + 0.8, duracion - 0.35, ease.back),
      t,
    });
  },
});
