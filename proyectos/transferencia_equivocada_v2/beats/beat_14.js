// beat_14 — «1. GUARDA LA EVIDENCIA» · Acto 4 (#C8F5DC).
// Medallón 1 + comprobante grande con lupa recorriendo folio, fecha, hora y monto + flash de cámara.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarMedallonPaso, dibujarComprobante, dibujarSelloImpacto } from '../utileria/componentesBuzon.js';

export const beat14 = armarBeat(14, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.12, tFin: duracion - 0.25, orig: [360, 565], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.azul, x: 360, y: 565, radio: 225, semilla: 141 });
    const marcoFoto = objeto(
      capas.medio,
      `<svg viewBox="0 0 420 420" width="420" height="420" style="display:block">
         <path d="M18 84 L18 18 L84 18 M336 18 L402 18 L402 84 M18 336 L18 402 L84 402 M336 402 L402 402 L402 336"
               fill="none" stroke="${PAL.azul}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
       </svg>`,
      420, 420, { sombra: 0 }
    );
    const medallon = dibujarMedallonPaso(capas.heroe, { numero: '1', etiqueta: 'PASO 1', color: PAL.azul });
    const comprobante = dibujarComprobante(capas.heroe, { folio: 'FOLIO #8492', monto: '$500.00', hora: '10:42 AM' });
    const lupa = objeto(
      capas.frente,
      `<svg viewBox="0 0 150 150" width="150" height="150" style="display:block;overflow:visible">
         <circle cx="62" cy="62" r="44" fill="rgba(59,130,246,0.22)" stroke="${PAL.tinta}" stroke-width="7"/>
         <line x1="94" y1="94" x2="136" y2="136" stroke="${PAL.tinta}" stroke-width="14" stroke-linecap="round"/>
       </svg>`,
      150, 150, { sombra: 6, colorSombra: PAL.tinta }
    );
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'GUARDADO', color: PAL.verde, ancho: 330 });
    const anillo = crearAnillo(capas.frente, { color: PAL.azul, grosor: 7 });
    const chispas = crearParticulas(capas.frente, 14, 'chispa', { colores: [PAL.verde, PAL.azul, PAL.oroRealce] });
    return { decor, marcoFoto, medallon, comprobante, lupa, sello, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tFolio = palabra('folio', 0, 4.02);
    const tMonto = palabra('monto', 0, 6.45);
    const qEnt = tramo(t, 0.08, 0.55, ease.back);
    const qLupa1 = tramo(t, tFolio - 0.2, tFolio + 0.6, ease.inOut);
    const qLupa2 = tramo(t, tFolio + 0.6, tMonto, ease.inOut);
    const qSello = tramo(t, tBomba + 1.8, tBomba + 2.4, ease.back);

    o.marcoFoto.poner({ x: 380, y: 575, s: 0.94 + Math.sin(t * 2.6) * 0.03, op: qEnt });
    o.medallon.poner({ x: 175, y: 465 + Math.sin(t * 2.5) * 5, s: 0.85 * qEnt, r: -5, op: qEnt });
    o.comprobante.poner({ x: 390, y: 580 + Math.cos(t * 2.2) * 5, s: 0.98 * qEnt, r: 2, op: qEnt });
    o.lupa.poner({
      x: mezcla(350, 415, qLupa1) - qLupa2 * 25,
      y: mezcla(510, 625, qLupa2) + Math.sin(t * 3.5) * 4,
      s: 0.92 * qEnt,
      r: Math.sin(t * 2.5) * 6,
      op: qEnt,
    });
    o.sello.poner({
      x: 385,
      y: 710 + Math.sin(t * 3) * 3,
      s: mezcla(1.4, 0.92, qSello),
      r: -6,
      op: qSello,
    });
    o.anillo.poner(t, tBomba, { x: 385, y: 575, r0: 55, r1: 240, dur: 0.44, col: PAL.azul });
    o.chispas.poner(t, tBomba, { origen: { x: 385, y: 575 }, vel: [150, 360], ang: [0, Math.PI * 2], g: 450, vida: 0.65, giro: 320, semilla: 1414 });
  },
});
