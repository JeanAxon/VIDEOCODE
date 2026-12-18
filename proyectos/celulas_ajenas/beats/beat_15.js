// beat_15 — «REPARAN CORAZONES» · Hígado en reparación -> Páncreas lobulado -> Corazón herido regenerándose con ECG
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import { dibujarCorazonAnatomicoK } from '../utileria/anatomiaKurzgesagt.js';
import {
  dibujarCallout,
  dibujarChispasImpacto,
  dibujarECGVivo,
  dibujarRayosLuz,
  squashStretch,
} from '../utileria/cineKurzgesagt.js';
import {
  PALETA_K,
  dibujarCelulaKurzgesagt,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_15;

function dibujarHigadoKurzgesagt(g, cx, cy, escala, t, pSana) {
  g.save();
  g.translate(cx, cy);
  g.scale(escala, escala);
  const gH = g.createRadialGradient(-30, -25, 16, 0, 10, 145);
  gH.addColorStop(0, '#FB7185');
  gH.addColorStop(0.55, '#BE123C');
  gH.addColorStop(1, '#6B0F2B');
  g.fillStyle = gH;
  g.beginPath();
  g.moveTo(-125, 42);
  g.bezierCurveTo(-132, -38, -42, -78, 56, -54);
  g.bezierCurveTo(118, -38, 138, -14, 112, 8);
  g.bezierCurveTo(64, 24, 24, 34, -22, 62);
  g.bezierCurveTo(-68, 86, -122, 82, -125, 42);
  g.closePath();
  g.fill();

  // Zona lesionada grisácea que se desvanece al sanar
  if (pSana < 0.95) {
    g.fillStyle = `rgba(71, 85, 105, ${(0.72 * (1 - pSana)).toFixed(3)})`;
    g.beginPath();
    g.ellipse(-28, 4, 48, 32, -0.2, 0, Math.PI * 2);
    g.fill();
  }
  // Brillo dorado de regeneración
  const gOro = g.createRadialGradient(-28, 4, 6, -28, 4, 65);
  gOro.addColorStop(0, `rgba(255, 209, 102, ${(0.75 * pSana).toFixed(3)})`);
  gOro.addColorStop(1, 'rgba(255, 209, 102, 0)');
  g.fillStyle = gOro;
  g.beginPath();
  g.arc(-28, 4, 65, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function dibujarPancreasKurzgesagt(g, cx, cy, escala, t, pSana) {
  g.save();
  g.translate(cx, cy);
  g.scale(escala, escala);
  // Cuerpo lobulado alargado del páncreas (cabeza a la izquierda, cola afinada a la derecha)
  const gP = g.createLinearGradient(-135, 35, 135, -35);
  gP.addColorStop(0, '#F59E0B');
  gP.addColorStop(0.55, '#D97706');
  gP.addColorStop(1, '#92400E');
  g.fillStyle = gP;
  g.beginPath();
  g.moveTo(-125, 28);
  g.bezierCurveTo(-132, -16, -86, -34, -36, -24);
  g.bezierCurveTo(28, -28, 88, -44, 132, -26);
  g.bezierCurveTo(148, -14, 132, 10, 86, 18);
  g.bezierCurveTo(28, 28, -26, 36, -68, 56);
  g.bezierCurveTo(-104, 72, -122, 54, -125, 28);
  g.closePath();
  g.fill();

  // Conducto pancreático central
  g.strokeStyle = 'rgba(254, 243, 199, 0.55)';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-98, 26);
  g.quadraticCurveTo(12, 2, 118, -14);
  g.stroke();

  // Islotes de Langerhans iluminándose en dorado
  for (let i = 0; i < 8; i++) {
    const ix = -85 + i * 28;
    const iy = 18 - i * 4 + Math.sin(i * 2) * 10;
    g.fillStyle = `rgba(255, 243, 196, ${(0.35 + pSana * 0.65).toFixed(3)})`;
    g.beginPath();
    g.arc(ix, iy, 6 + Math.sin(t * 4 + i) * 1.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export const beat15 = {
  id: 'beat_15',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tPancreas = 2.95; // "en páncreas dañados"
    const tCorazon = 4.6; // "e incluso reparando tejido vivo en corazones heridos"

    const pPanc = entradaSalidaCubica(lim((tLocal - tPancreas) / 0.4));
    const pCor = entradaSalidaCubica(lim((tLocal - tCorazon) / 0.42));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('micro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    // === PLANO 1 (0.00 -> 3.15 s): HÍGADO ENFERMO REGENERÁNDOSE CON CÉLULAS DORADAS ===
    const alphaP1 = 1 - suave(lim((tLocal - tPancreas) / 0.32));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(255, 209, 102, 0.10)', 7);

      const pSanaH = suave(lim((tLocal - 0.5) / 2.0));
      dibujarHigadoKurzgesagt(g, 360, 610, 1.38 * rebotePop(lim(tLocal / 0.45)), tLocal, pSanaH);

      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + tLocal * 0.8;
        const dist = 165 * (1 - pSanaH * 0.58) + (i % 3) * 18;
        dibujarCelulaKurzgesagt(g, 325 + Math.cos(ang) * dist, 615 + Math.sin(ang) * dist * 0.72, 4.8 + (i % 3) * 1.4, tLocal, {
          tipo: 'materna',
          fase: i,
        });
      }
      dibujarCallout(g, 325, 580, 495, 455, 'HÍGADO EN REPARACIÓN', PALETA_K.oro, lim((tLocal - 0.35) / 0.35));
      g.restore();
    }

    // === PLANO 2 (2.95 -> 4.80 s): PÁNCREAS DAÑADO ILUMINÁNDOSE ===
    const alphaP2 = pPanc * (1 - suave(lim((tLocal - tCorazon) / 0.3)));
    if (alphaP2 > 0.01) {
      g.save();
      g.globalAlpha = alphaP2;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(245, 158, 11, 0.12)', 7);

      const pSanaP = suave(lim((tLocal - tPancreas) / 1.4));
      const sqP = squashStretch(tLocal, tPancreas, 0.4, 0.15);
      g.save();
      g.translate(360, 610);
      g.scale(sqP.sx, sqP.sy);
      dibujarPancreasKurzgesagt(g, 0, 0, 1.45, tLocal, pSanaP);
      g.restore();

      for (let i = 0; i < 16; i++) {
        const cx = 190 + i * 22 + Math.sin(tLocal * 4 + i) * 12;
        const cy = 610 + Math.cos(tLocal * 3.5 + i) * 58;
        dibujarCelulaKurzgesagt(g, cx, cy, 4.5 + (i % 3) * 1.5, tLocal, { tipo: 'materna', fase: i });
      }
      dibujarCallout(g, 360, 565, 490, 445, 'PÁNCREAS', PALETA_K.oro, alphaP2);
      g.restore();
    }

    // === PLANO 3 (4.60 -> 7.47 s): CORAZÓN HERIDO CON CICATRIZ ISQUÉMICA SANANDO EN VIVO + ECG ===
    if (pCor > 0.01) {
      g.save();
      g.globalAlpha = pCor;
      dibujarRayosLuz(g, 360, 595, 500, tLocal, 'rgba(255, 209, 102, 0.14)', 9);

      const pSanaC = suave(lim((tLocal - (tCorazon + 0.35)) / 2.1));
      const sqC = squashStretch(tLocal, tCorazon, 0.42, 0.16);
      g.save();
      g.translate(360, 595);
      g.scale(sqC.sx, sqC.sy);
      dibujarCorazonAnatomicoK(g, 0, 0, 1.68, tLocal, {
        bpm: 58 + pSanaC * 24,
        brilloDorado: 0.25 + pSanaC * 0.75,
      });

      // Parche oscuro de infarto / tejido herido que se disuelve en tejido dorado vivo!
      if (pSanaC < 0.92) {
        g.fillStyle = `rgba(30, 41, 59, ${(0.75 * (1 - pSanaC)).toFixed(3)})`;
        g.beginPath();
        g.ellipse(18, 22, 34, 24, 0.35, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();

      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + tLocal * 0.9;
        const dist = 195 * (1 - pSanaC * 0.65) + (i % 3) * 14;
        dibujarCelulaKurzgesagt(g, 378 + Math.cos(ang) * dist, 617 + Math.sin(ang) * dist * 0.85, 4.6 + (i % 3) * 1.4, tLocal, {
          tipo: 'materna',
          fase: i,
        });
      }

      if (pSanaC > 0.55) {
        dibujarChispasImpacto(g, 378, 617, lim((pSanaC - 0.55) / 0.45), PALETA_K.oro, 18, 155);
      }

      dibujarECGVivo(g, 105, 895, 510, 44, tLocal, 58 + pSanaC * 24, pSanaC > 0.4 ? PALETA_K.oro : PALETA_K.coral, pCor);
      dibujarCallout(g, 435, 570, 515, 455, 'TEJIDO CARDÍACO VIVO', PALETA_K.oro, pCor);
      g.restore();
    }

    fx.flash(progreso, { inicio: tPancreas / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tCorazon / ancla.duracion, duracion: 0.05 });

    ctx.hud.mostrarTitularPop('REPARAN CORAZONES', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('TEJIDO REGENERADO', tLocal, tCorazon, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.5,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
