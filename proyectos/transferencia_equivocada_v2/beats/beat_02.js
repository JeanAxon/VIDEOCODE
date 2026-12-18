// beat_02 — «OPERACIÓN YA ACREDITADA» · Acto 1.
// Celular vibrando + comprobante verde -> botón CANCELAR -> sello rojo ACREDITADA cae en tBomba.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarCelularApp, dibujarComprobante, dibujarSelloImpacto } from '../utileria/componentesBuzon.js';

export const beat02 = armarBeat(2, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.2, orig: [360, 575], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.rojo, x: 360, y: 570, radio: 215, semilla: 22 });
    const ondas = objeto(
      capas.medio,
      `<svg viewBox="0 0 420 420" width="420" height="420" style="display:block">
         <circle cx="210" cy="210" r="155" fill="none" stroke="${PAL.rojo}" stroke-width="5" stroke-dasharray="14 10" opacity="0.4"/>
         <circle cx="210" cy="210" r="195" fill="none" stroke="${PAL.ambar}" stroke-width="4" opacity="0.3"/>
       </svg>`,
      420, 420, { sombra: 0 }
    );
    const comprobante = dibujarComprobante(capas.heroe, { folio: 'FOLIO #8492', monto: '$500.00', hora: '10:42 AM' });
    const celular = dibujarCelularApp(capas.heroe, {
      titulo: 'SOPORTE BANCO', linea1: 'ENVÍO #8492', linea2: 'ESTADO: ENVIADO', boton: 'CANCELAR', colorBoton: PAL.rojo,
    });
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'ACREDITADA', color: PAL.rojo, ancho: 360 });
    const anillo = crearAnillo(capas.frente, { color: PAL.rojo, grosor: 8 });
    const chispas = crearParticulas(capas.frente, 16, 'triangulo', { colores: [PAL.rojo, PAL.ambar, PAL.tinta] });
    return { decor, ondas, comprobante, celular, sello, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tCancelar = palabra('cancelar', 0, 2.47);
    const qEnt = tramo(t, 0.08, 0.55, ease.back);
    const qCanc = tramo(t, tCancelar - 0.15, tCancelar + 0.25, ease.inOut);
    const qSello = tramo(t, tBomba - 0.14, tBomba + 0.22, ease.back);

    const vib = Math.sin(t * 28) * 3.5 * (1 - qSello * 0.4);
    o.ondas.poner({ x: 360, y: 575, s: 0.92 + 0.08 * Math.sin(t * 5) + qSello * 0.15, r: t * 14, op: 0.5 + qSello * 0.4 });

    o.comprobante.poner({
      x: mezcla(180, 225, qEnt) - qSello * 18,
      y: 575 + Math.sin(t * 2.4) * 5,
      s: 0.78 * qEnt,
      r: -5 + Math.sin(t * 2) * 1.5,
      op: qEnt,
    });
    o.celular.actualizar({
      x: mezcla(520, 480, qEnt) + vib,
      y: 575 + Math.cos(t * 2.2) * 5,
      s: 0.74 * qEnt,
      r: 3 + Math.sin(t * 3) * 1.6,
      op: qEnt,
      escalaBoton: 1 - Math.sin(qCanc * Math.PI) * 0.22,
    });

    o.sello.poner({
      x: 360,
      y: mezcla(430, 585, qSello) + Math.sin(t * 3.2) * 3,
      s: mezcla(1.75, 1.0, qSello),
      r: -8 + Math.sin(t * 2.6) * 1.5,
      op: qSello,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 585, r0: 60, r1: 250, dur: 0.42, col: PAL.rojo });
    o.chispas.poner(t, tBomba, { origen: { x: 360, y: 585 }, vel: [170, 400], ang: [0, Math.PI * 2], g: 500, vida: 0.68, giro: 360, semilla: 202 });
  },
});
