// beat_06 — «EL ERROR QUE CIERRA TODO» · Acto 2 (#C4F2E8).
// Burbujas rojas de reclamos/gritos golpean el buzón; al decir "cierra", saltan dos cerrojos rojos blindándolo.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarBuzonMetalico, dibujarSelloImpacto } from '../utileria/componentesBuzon.js';

export const beat06 = armarBeat(6, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.2, orig: [420, 580], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.rojo, x: 410, y: 580, radio: 225, semilla: 66 });
    const globo1 = objeto(
      capas.medio,
      `<svg viewBox="0 0 220 90" width="220" height="90" style="display:block">
         <rect x="6" y="6" width="208" height="72" rx="18" fill="${PAL.rojo}" stroke="${PAL.tinta}" stroke-width="5"/>
         <text x="110" y="52" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="26" fill="${PAL.blanco}">¡RECLAMO!</text>
       </svg>`,
      220, 90, { sombra: 6, colorSombra: PAL.tinta }
    );
    const globo2 = objeto(
      capas.medio,
      `<svg viewBox="0 0 220 90" width="220" height="90" style="display:block">
         <rect x="6" y="6" width="208" height="72" rx="18" fill="${PAL.ambar}" stroke="${PAL.tinta}" stroke-width="5"/>
         <text x="110" y="52" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PAL.tinta}">¡AMENAZA!</text>
       </svg>`,
      220, 90, { sombra: 6, colorSombra: PAL.tinta }
    );
    const buzon = dibujarBuzonMetalico(capas.heroe, { colorCuerpo: PAL.acero, colorPuerta: '#334155', etiqueta: 'BLINDADO' });
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'CERRADO', color: PAL.rojo, ancho: 330 });
    const anillo = crearAnillo(capas.frente, { color: PAL.rojo, grosor: 8 });
    const chispas = crearParticulas(capas.frente, 18, 'chispa', { colores: [PAL.rojo, PAL.oroRealce, PAL.blanco] });
    return { decor, globo1, globo2, buzon, sello, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tGritos = palabra('gritos', 0, 3.87);
    const qG1 = tramo(t, 0.35, 0.9, ease.back);
    const qG2 = tramo(t, tGritos - 0.3, tGritos + 0.2, ease.back);
    const qCerrojos = tramo(t, tBomba - 0.14, tBomba + 0.25, ease.back);
    const sac = t > tBomba ? Math.sin((t - tBomba) * 42) * 6 * Math.exp(-(t - tBomba) * 3.2) : 0;

    o.globo1.poner({
      x: mezcla(110, 215, qG1) + Math.sin(t * 7) * 4 - qCerrojos * 35,
      y: 470 + Math.sin(t * 3.5) * 6,
      s: 0.92 * qG1,
      r: -6 + Math.sin(t * 5) * 3,
      op: qG1 * (1 - qCerrojos * 0.45),
    });
    o.globo2.poner({
      x: mezcla(95, 200, qG2) + Math.cos(t * 8) * 4 - qCerrojos * 35,
      y: 620 + Math.cos(t * 3.2) * 6,
      s: 0.92 * qG2,
      r: 5 + Math.cos(t * 5) * 3,
      op: qG2 * (1 - qCerrojos * 0.45),
    });

    o.buzon.actualizar({
      x: 450 + sac,
      y: 575 + Math.sin(t * 2.5) * 5,
      s: 0.88 + qCerrojos * 0.05,
      r: 2 + Math.sin(t * 2.2) * 1.4,
      cerrojos: qCerrojos,
      candado: 1,
      bandera: 1,
    });
    o.sello.poner({
      x: 445,
      y: 680 + Math.sin(t * 3) * 3,
      s: mezcla(1.5, 0.88, qCerrojos),
      r: -5,
      op: qCerrojos,
    });
    o.anillo.poner(t, tBomba, { x: 450, y: 575, r0: 60, r1: 240, dur: 0.45, col: PAL.rojo });
    o.chispas.poner(t, tBomba, { origen: { x: 450, y: 575 }, vel: [180, 410], ang: [0, Math.PI * 2], g: 500, vida: 0.72, giro: 400, semilla: 606 });
  },
});
