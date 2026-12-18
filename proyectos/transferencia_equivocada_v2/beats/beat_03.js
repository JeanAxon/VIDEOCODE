// beat_03 — «EL BUZÓN DE OTRO EDIFICIO» · Acto 1.
// Fachada de edificio postal ajeno + buzón metálico; sobre con efectivo entra y queda encerrado.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarBuzonMetalico, dibujarSobreEfectivo } from '../utileria/componentesBuzon.js';

export const beat03 = armarBeat(3, {
  fxImpacto: false,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.15, tFin: duracion - 0.25, orig: [360, 580], zoom: 1.1, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.ambar, x: 360, y: 560, radio: 225, semilla: 33 });
    const edificio = objeto(
      capas.medio,
      `<svg viewBox="0 0 380 340" width="380" height="340" style="display:block;overflow:visible">
         <rect x="24" y="34" width="332" height="286" rx="16" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="6"/>
         <rect x="44" y="54" width="292" height="44" rx="10" fill="${PAL.ambar}" stroke="${PAL.tinta}" stroke-width="4"/>
         <text x="190" y="84" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PAL.tinta}">OTRO EDIFICIO</text>
         <rect x="64" y="118" width="66" height="58" rx="8" fill="${PAL.azulClaro}" stroke="${PAL.tinta}" stroke-width="4"/>
         <rect x="157" y="118" width="66" height="58" rx="8" fill="${PAL.azulClaro}" stroke="${PAL.tinta}" stroke-width="4"/>
         <rect x="250" y="118" width="66" height="58" rx="8" fill="${PAL.azulClaro}" stroke="${PAL.tinta}" stroke-width="4"/>
       </svg>`,
      380, 340, { sombra: 6, colorSombra: PAL.tinta }
    );
    const buzon = dibujarBuzonMetalico(capas.heroe, { colorCuerpo: PAL.azul, colorPuerta: '#2563EB', etiqueta: 'AJENO' });
    const sobre = dibujarSobreEfectivo(capas.heroe, { monto: '$500', colorSello: PAL.ambar });
    const anillo = crearAnillo(capas.frente, { color: PAL.ambar, grosor: 7 });
    const chispas = crearParticulas(capas.frente, 14, 'papel', { colores: [PAL.ambar, PAL.verde, PAL.papel] });
    return { decor, edificio, buzon, sobre, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tSobre = palabra('sobre', 0, 5.09);
    const qEd = tramo(t, 0.1, 0.65, ease.out);
    const qVuelo = tramo(t, Math.max(0.8, tSobre - 1.2), tBomba - 0.05, ease.inOut);
    const qCierre = tramo(t, tBomba - 0.05, tBomba + 0.35, ease.back);

    o.edificio.poner({ x: 360, y: 500 + Math.sin(t * 1.8) * 4, s: 0.94 * qEd, r: Math.sin(t * 1.5) * 0.8, op: qEd });
    o.buzon.actualizar({
      x: 360,
      y: 635 + Math.cos(t * 2.3) * 4 + Math.exp(-Math.pow((t - tBomba) / 0.15, 2)) * 10,
      s: 0.82 * qEd + qCierre * 0.04,
      r: Math.sin(t * 2.1) * 1.5,
      candado: qCierre,
      bandera: qCierre,
    });
    const qEntra = tramo(t, tBomba - 0.25, tBomba + 0.05, ease.in);
    o.sobre.actualizar({
      x: mezcla(155, 360, qVuelo),
      y: mezcla(520, 610, qVuelo) - Math.sin(qVuelo * Math.PI) * 110 + qEntra * 20,
      s: mezcla(0.68, 0.22, qEntra),
      r: mezcla(-14, 6, qVuelo),
      op: t < tBomba + 0.12 ? 1 - qEntra * 0.92 : 0,
      billeteSal: 0.35 + 0.45 * Math.sin(qVuelo * Math.PI),
    });
    o.anillo.poner(t, tBomba, { x: 360, y: 620, r0: 55, r1: 230, dur: 0.45, col: PAL.ambar });
    o.chispas.poner(t, tBomba, { origen: { x: 360, y: 610 }, vel: [140, 340], ang: [0, Math.PI * 2], g: 460, vida: 0.72, giro: 300, semilla: 303 });
  },
});
