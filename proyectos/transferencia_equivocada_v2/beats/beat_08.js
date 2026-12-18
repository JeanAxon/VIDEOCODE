// beat_08 — «TUS RECIBOS NO ESPERAN» · Acto 2 (#C4F2E8).
// Balanza legal lenta a la izquierda vs pila de recibos (LUZ/AGUA/RENTA) + cronómetro acelerado a la derecha.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarBalanza, dibujarCronometro } from '../utileria/componentesBuzon.js';

export const beat08 = armarBeat(8, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.2, orig: [440, 580], zoom: 1.1, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.ambar, x: 360, y: 575, radio: 220, semilla: 88 });
    const hacerRecibo = (tit, col) =>
      objeto(
        capas.heroe,
        `<svg viewBox="0 0 210 86" width="210" height="86" style="display:block">
           <rect x="6" y="6" width="198" height="74" rx="12" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="5"/>
           <rect x="16" y="18" width="18" height="50" rx="5" fill="${col}"/>
           <text x="46" y="54" text-anchor="start" font-family="Montserrat, sans-serif" font-weight="900" font-size="26" fill="${PAL.tinta}">${tit}</text>
         </svg>`,
        210, 86, { sombra: 6, colorSombra: PAL.tinta }
      );
    const balanza = dibujarBalanza(capas.heroe, { color: PAL.azul });
    const crono = dibujarCronometro(capas.medio, { texto: 'SEMANAS', color: PAL.ambar });
    const rec1 = hacerRecibo('LUZ · VENCE', PAL.rojo);
    const rec2 = hacerRecibo('RENTA · HOY', PAL.ambar);
    const rec3 = hacerRecibo('AGUA · HOY', PAL.azul);
    const anillo = crearAnillo(capas.frente, { color: PAL.ambar, grosor: 7 });
    const chispas = crearParticulas(capas.frente, 14, 'papel', { colores: [PAL.ambar, PAL.rojo, PAL.papel] });
    return { decor, balanza, crono, rec1, rec2, rec3, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tRecibos = palabra('recibos', 0, 6.27);
    const qEnt = tramo(t, 0.1, 0.6, ease.back);
    const qR1 = tramo(t, 1.4, 2.0, ease.back);
    const qR2 = tramo(t, tBomba - 0.3, tBomba + 0.15, ease.back);
    const qR3 = tramo(t, tRecibos - 0.35, tRecibos + 0.1, ease.back);

    o.crono.actualizar({
      x: 485,
      y: 425 + Math.sin(t * 2.5) * 4,
      s: 0.68 * qEnt,
      anguloAguja: t * 180,
    });
    o.balanza.actualizar({
      x: 225,
      y: 590 + Math.cos(t * 2.2) * 5,
      s: 0.86 * qEnt,
      angulo: -10 + Math.sin(t * 2.2) * 4 - qR2 * 8,
    });
    o.rec1.poner({ x: 485, y: mezcla(460, 680, qR1) + Math.sin(t * 2.4) * 3, s: 0.94, r: -3, op: qR1 });
    o.rec2.poner({ x: 485, y: mezcla(430, 608, qR2) + Math.sin(t * 2.7 + 1) * 3, s: 0.94, r: 2, op: qR2 });
    o.rec3.poner({ x: 485, y: mezcla(400, 536, qR3) + Math.cos(t * 2.5) * 3, s: 0.94, r: -2, op: qR3 });

    o.anillo.poner(t, tBomba, { x: 475, y: 445, r0: 45, r1: 185, dur: 0.45, col: PAL.ambar });
    o.chispas.poner(t, tBomba, { origen: { x: 485, y: 600 }, vel: [140, 340], ang: [0, Math.PI * 2], g: 450, vida: 0.65, giro: 300, semilla: 808 });
  },
});
