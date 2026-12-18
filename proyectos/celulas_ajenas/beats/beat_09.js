// beat_09 — «DE TU ABUELA» · Corazón emocional -> Mamá iluminada -> cascada Abuela -> triángulo Hermanos Mayores
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import { dibujarCorazonAnatomicoK } from '../utileria/anatomiaKurzgesagt.js';
import {
  dibujarCallout,
  dibujarChispasImpacto,
  dibujarRayosLuz,
  squashStretch,
} from '../utileria/cineKurzgesagt.js';
import {
  PALETA_K,
  bezierCubica,
  dibujarCelulaKurzgesagt,
  dibujarPersonajeKurzgesagt,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_09;

export const beat09 = {
  id: 'beat_09',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tMama = 2.35; // "tu mamá también conserva células vivas"
    const tAbuela = 4.15; // "de tu abuela"
    const tHermanos = 5.05; // "y de tus hermanos mayores"

    const pMama = entradaSalidaCubica(lim((tLocal - tMama) / 0.45));
    const pAbuela = rebotePop(lim((tLocal - tAbuela) / 0.46));
    const pHermanos = rebotePop(lim((tLocal - tHermanos) / 0.46));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('macro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    // === PLANO 1 (0.00 -> 2.55 s): Primer plano emocional del corazón radiante con 3 órbitas de herencia ===
    const alphaP1 = 1 - suave(lim((tLocal - tMama) / 0.34));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 600, 500, tLocal, 'rgba(255, 209, 102, 0.12)', 9);

      const escZ = 1 + suave(lim(tLocal / 2.3)) * 0.16;
      g.translate(360, 600);
      g.scale(escZ, escZ);
      g.translate(-360, -600);

      // Tres anillos concéntricos girando (3 generaciones conectadas)
      const cols = [PALETA_K.oro, PALETA_K.violetaClaro, PALETA_K.menta];
      for (let k = 0; k < 3; k++) {
        g.save();
        g.translate(360, 600);
        g.rotate(tLocal * (0.45 + k * 0.22) * (k % 2 === 0 ? 1 : -1));
        g.strokeStyle = cols[k];
        g.globalAlpha = 0.48;
        g.lineWidth = 3;
        g.setLineDash([20, 14]);
        g.beginPath();
        g.arc(0, 0, 130 + k * 42, 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);
        g.restore();
      }

      dibujarCorazonAnatomicoK(g, 360, 600, 1.48, tLocal, { bpm: 74, brilloDorado: 0.95 });
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + tLocal * 0.95;
        dibujarCelulaKurzgesagt(g, 360 + Math.cos(ang) * 155, 600 + Math.sin(ang) * 155, 4.5 + (i % 3) * 1.4, tLocal, {
          tipo: i % 3 === 0 ? 'materna' : i % 3 === 1 ? 'gemela' : 'propia',
          fase: i,
        });
      }
      g.restore();
    }

    // === PLANO 2, 3 & 4 (2.35 -> 6.60 s): Red viva familiar: Mamá al centro -> Abuela arriba-izq -> Hermanos arriba-der ===
    if (pMama > 0.01) {
      g.save();
      g.globalAlpha = pMama;
      dibujarRayosLuz(g, 360, 620, 500, tLocal, 'rgba(168, 85, 247, 0.10)', 7);

      // Posiciones del árbol vivo que se expande al entrar Abuela y Hermanos
      const pZoomOut = entradaSalidaCubica(lim((tLocal - tAbuela) / 0.52));
      const yMama = 640 + pZoomOut * 115;
      const escMama = 0.95 - pZoomOut * 0.24;

      // 1. ABUELA (arriba-izquierda, cabello plateado elegante!) enviando células violeta-doradas a Mamá
      if (pAbuela > 0.01) {
        const ax = 185;
        const ay = 475;
        const sqA = squashStretch(tLocal, tAbuela, 0.42, 0.16);
        g.save();
        g.translate(ax, ay);
        g.scale(sqA.sx, sqA.sy);
        dibujarPersonajeKurzgesagt(g, {
          x: 0,
          y: 0,
          escala: 0.66 * Math.min(1.06, pAbuela),
          t: tLocal,
          tipo: 'adulta',
          colorRopa: '#9333EA',
          colorRopaSombra: '#581C87',
          colorCabello: '#E2E8F0', // cabello plateado de abuela!
          expresion: 'calida',
        });
        g.restore();

        // Río violeta-dorado Abuela -> Mamá
        g.strokeStyle = 'rgba(216, 180, 254, 0.62)';
        g.lineWidth = 4;
        g.setLineDash([8, 8]);
        g.lineDashOffset = -tLocal * 56;
        g.beginPath();
        g.moveTo(ax + 45, ay + 45);
        g.bezierCurveTo(255, 580, 290, 645, 345, yMama - 20);
        g.stroke();
        g.setLineDash([]);

        for (let i = 0; i < 10; i++) {
          const u = ((tLocal * 0.8 + i / 10) % 1 + 1) % 1;
          const pt = bezierCubica({ x: ax + 45, y: ay + 45 }, { x: 255, y: 580 }, { x: 290, y: 645 }, { x: 345, y: yMama - 20 }, u);
          dibujarCelulaKurzgesagt(g, pt.x, pt.y, 4.6, tLocal, { tipo: 'gemela', fase: i });
        }
        dibujarChispasImpacto(g, ax, ay, lim((tLocal - tAbuela) / 0.65), PALETA_K.violetaClaro, 12, 91);
        dibujarCallout(g, ax, ay - 96, ax + 55, ay - 135, 'TU ABUELA', PALETA_K.violetaClaro, lim(pAbuela, 0, 1));
      }

      // 2. HERMANOS MAYORES (arriba-derecha) enviando células turquesa-cian a Mamá
      if (pHermanos > 0.01) {
        const hx = 535;
        const hy = 485;
        const sqH = squashStretch(tLocal, tHermanos, 0.42, 0.16);
        g.save();
        g.translate(hx, hy);
        g.scale(sqH.sx, sqH.sy);
        dibujarPersonajeKurzgesagt(g, {
          x: -28,
          y: 0,
          escala: 0.62 * Math.min(1.06, pHermanos),
          t: tLocal + 0.3,
          tipo: 'nino',
          colorRopa: '#0EA5E9',
          colorRopaSombra: '#0369A1',
          expresion: 'calida',
        });
        dibujarPersonajeKurzgesagt(g, {
          x: 42,
          y: 16,
          escala: 0.56 * Math.min(1.06, pHermanos),
          t: tLocal + 0.9,
          tipo: 'nino',
          colorRopa: '#2DD4BF',
          colorRopaSombra: '#0F766E',
          expresion: 'calida',
        });
        g.restore();

        // Río cian Hermanos -> Mamá
        g.strokeStyle = 'rgba(0, 229, 255, 0.62)';
        g.lineWidth = 4;
        g.setLineDash([8, 8]);
        g.lineDashOffset = -tLocal * 56;
        g.beginPath();
        g.moveTo(hx - 48, hy + 45);
        g.bezierCurveTo(465, 580, 430, 645, 375, yMama - 20);
        g.stroke();
        g.setLineDash([]);

        for (let i = 0; i < 10; i++) {
          const u = ((tLocal * 0.8 + i / 10) % 1 + 1) % 1;
          const pt = bezierCubica({ x: hx - 48, y: hy + 45 }, { x: 465, y: 580 }, { x: 430, y: 645 }, { x: 375, y: yMama - 20 }, u);
          dibujarCelulaKurzgesagt(g, pt.x, pt.y, 4.6, tLocal, { tipo: 'propia', fase: i + 3 });
        }
        dibujarChispasImpacto(g, hx, hy, lim((tLocal - tHermanos) / 0.65), PALETA_K.cian, 12, 92);
        dibujarCallout(g, hx, hy - 86, hx - 60, hy - 128, 'HERMANOS', PALETA_K.cian, lim(pHermanos, 0, 1));
      }

      // 3. MAMÁ al centro-abajo reuniendo todas las células vivas en su pecho!
      const sqM = squashStretch(tLocal, tMama, 0.42, 0.14);
      g.save();
      g.translate(360, yMama);
      g.scale(sqM.sx, sqM.sy);
      dibujarPersonajeKurzgesagt(g, {
        x: 0,
        y: 0,
        escala: escMama * rebotePop(pMama),
        t: tLocal,
        tipo: 'adulta',
        colorRopa: '#F59E0B',
        colorRopaSombra: '#B45309',
        expresion: 'calida',
      });
      // Aura celular tricolor latiendo en el pecho de Mamá
      dibujarCelulaKurzgesagt(g, 0, -4, 15, tLocal, { tipo: 'materna', fase: 0 });
      if (pAbuela > 0.1) dibujarCelulaKurzgesagt(g, -20, 8, 9, tLocal, { tipo: 'gemela', fase: 1 });
      if (pHermanos > 0.1) dibujarCelulaKurzgesagt(g, 20, 8, 9, tLocal, { tipo: 'propia', fase: 2 });
      g.restore();

      dibujarCallout(g, 360, yMama + 95, 495, yMama + 120, 'TU MAMÁ', PALETA_K.oro, pMama);
      g.restore();
    }

    fx.flash(progreso, { inicio: tMama / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tAbuela / ancla.duracion, duracion: 0.04 });

    ctx.hud.mostrarTitularPop('DE TU ABUELA', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('HERENCIA VIVA', tLocal, tAbuela, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.4,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
