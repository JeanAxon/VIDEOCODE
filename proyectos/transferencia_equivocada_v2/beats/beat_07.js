// beat_07 — «NO ES SUERTE, ES DELITO» · Acto 2 (#C4F2E8).
// Sobre con billetes + etiqueta SUERTE -> tachón rojo cruza SUERTE -> cae sello DELITO.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarSobreEfectivo, dibujarSelloImpacto } from '../utileria/componentesBuzon.js';

export const beat07 = armarBeat(7, {
  fxImpacto: false,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.2, orig: [360, 560], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.rojo, x: 360, y: 560, radio: 220, semilla: 77 });
    const etiquetaSuerte = objeto(
      capas.medio,
      `<svg viewBox="0 0 320 92" width="320" height="92" style="display:block;overflow:visible">
         <rect x="8" y="8" width="304" height="76" rx="18" fill="${PAL.oroRealce}" stroke="${PAL.tinta}" stroke-width="5.5"/>
         <text x="160" y="57" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="34" fill="${PAL.tinta}">¿SUERTE?</text>
         <line class="tachon" x1="22" y1="70" x2="298" y2="22" stroke="${PAL.rojo}" stroke-width="11" stroke-linecap="round" opacity="0"/>
       </svg>`,
      320, 92, { sombra: 6, colorSombra: PAL.tinta }
    );
    const elTachon = etiquetaSuerte.el.querySelector('.tachon');
    const sobre = dibujarSobreEfectivo(capas.heroe, { monto: '$500', colorSello: PAL.verde });
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'DELITO', color: PAL.rojo, ancho: 340 });
    const anillo = crearAnillo(capas.frente, { color: PAL.rojo, grosor: 8 });
    const chispas = crearParticulas(capas.frente, 16, 'triangulo', { colores: [PAL.rojo, PAL.oroRealce, PAL.tinta] });
    return { decor, etiquetaSuerte, elTachon, sobre, sello, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tSuerte = palabra('suerte', 0, 5.59);
    const qEnt = tramo(t, 0.1, 0.65, ease.back);
    const qTachon = tramo(t, tSuerte - 0.15, tSuerte + 0.15, ease.out);
    const qDelito = tramo(t, tBomba - 0.15, tBomba + 0.2, ease.back);

    o.etiquetaSuerte.poner({
      x: 360,
      y: 440 + Math.sin(t * 2.4) * 5,
      s: 0.96 * qEnt,
      r: -2 + Math.sin(t * 2) * 1.4,
      op: qEnt,
    });
    if (o.elTachon) o.elTachon.setAttribute('opacity', qTachon.toFixed(2));

    o.sobre.actualizar({
      x: 360,
      y: 620 + Math.cos(t * 2.3) * 5,
      s: 1.05 * qEnt,
      r: Math.sin(t * 1.8) * 2,
      op: qEnt,
      billeteSal: 0.2 + 0.6 * tramo(t, 1.5, 4.2, ease.out) - qDelito * 0.25,
    });

    o.sello.poner({
      x: 360,
      y: mezcla(460, 610, qDelito) + Math.sin(t * 3.5) * 3,
      s: mezcla(1.7, 1.04, qDelito),
      r: -8 + Math.sin(t * 2.8) * 1.5,
      op: qDelito,
    });
    o.anillo.poner(t, tBomba, { x: 360, y: 610, r0: 60, r1: 250, dur: 0.42, col: PAL.rojo });
    o.chispas.poner(t, tBomba, { origen: { x: 360, y: 610 }, vel: [160, 380], ang: [0, Math.PI * 2], g: 480, vida: 0.65, giro: 360, semilla: 707 });
  },
});
