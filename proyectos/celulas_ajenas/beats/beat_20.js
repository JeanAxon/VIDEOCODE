// beat_20 — «DONANTE DE MÉDULA» · Coartada en cárcel -> sección hueso médula ósea -> puente Donante -> Receptor
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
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
  dibujarHeliceADN,
  dibujarPersonajeKurzgesagt,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_20;

/** Sección anatómica de hueso largo (fémur) mostrando médula ósea roja liberando células madre doradas. */
function dibujarHuesoMedulaK(g, cx, cy, escala, t) {
  g.save();
  g.translate(cx, cy);
  g.scale(escala, escala);

  // Corteza ósea exterior marfil limpio
  const gHueso = g.createLinearGradient(-150, -50, 150, 50);
  gHueso.addColorStop(0, '#F8FAFC');
  gHueso.addColorStop(0.5, '#E2E8F0');
  gHueso.addColorStop(1, '#CBD5E1');
  g.fillStyle = gHueso;
  g.strokeStyle = '#94A3B8';
  g.lineWidth = 4;

  g.beginPath();
  g.moveTo(-125, -42);
  g.bezierCurveTo(-165, -72, -195, -22, -165, 0);
  g.bezierCurveTo(-195, 22, -165, 72, -125, 42);
  g.lineTo(125, 42);
  g.bezierCurveTo(165, 72, 195, 22, 165, 0);
  g.bezierCurveTo(195, -22, 165, -72, 125, -42);
  g.closePath();
  g.fill();
  g.stroke();

  // Canal medular interior (médula ósea roja esponjosa)
  const gMed = g.createLinearGradient(-120, 0, 120, 0);
  gMed.addColorStop(0, '#9F1239');
  gMed.addColorStop(0.5, '#E11D48');
  gMed.addColorStop(1, '#9F1239');
  g.fillStyle = gMed;
  g.beginPath();
  g.roundRect(-122, -24, 244, 48, 18);
  g.fill();

  // Micro-células madre doradas naciendo dentro de la médula
  for (let i = 0; i < 10; i++) {
    const mx = -95 + i * 21 + Math.sin(t * 3 + i) * 4;
    const my = Math.cos(t * 4 + i * 1.3) * 10;
    dibujarCelulaKurzgesagt(g, mx, my, 5.5, t, { tipo: 'materna', fase: i });
  }
  g.restore();
}

export const beat20 = {
  id: 'beat_20',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tMedula = 2.25; // "Pero su sangre llevaba el ADN del hombre"
    const tDonante = 4.25; // "que le donó médula ósea"

    const pMed = entradaSalidaCubica(lim((tLocal - tMedula) / 0.42));
    const pDon = entradaSalidaCubica(lim((tLocal - tDonante) / 0.42));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('micro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    // === PLANO 1 (0.00 -> 2.45 s): COARTADA EN LA CÁRCEL ("IMPOSIBLE") ===
    const alphaP1 = 1 - suave(lim((tLocal - tMedula) / 0.32));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(45, 212, 191, 0.10)', 7);

      // Tarjeta de coartada con barrotes + paloma verde de verificación
      g.fillStyle = 'rgba(15, 23, 42, 0.85)';
      g.strokeStyle = PALETA_K.menta;
      g.lineWidth = 4;
      g.beginPath();
      g.roundRect(110, 420, 500, 360, 26);
      g.fill();
      g.stroke();

      // Barrotes tenues dentro de la celda
      g.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      g.lineWidth = 8;
      for (let i = 0; i < 5; i++) {
        const bx = 170 + i * 95;
        g.beginPath();
        g.moveTo(bx, 440);
        g.lineTo(bx, 760);
        g.stroke();
      }

      dibujarPersonajeKurzgesagt(g, {
        x: 360,
        y: 635,
        escala: 0.9 * rebotePop(lim(tLocal / 0.42)),
        t: tLocal,
        tipo: 'nino',
        colorRopa: '#3B82F6',
        colorRopaSombra: '#1E3A8A',
        expresion: 'serena',
      });

      g.fillStyle = PALETA_K.menta;
      g.font = '900 24px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('COARTADA 100% CONFIRMADA', 360, 465);
      g.restore();
    }

    // === PLANO 2 (2.25 -> 4.45 s): SECCIÓN ANATÓMICA DE MÉDULA ÓSEA LIBERANDO ADN DEL DONANTE ===
    const alphaP2 = pMed * (1 - suave(lim((tLocal - tDonante) / 0.3)));
    if (alphaP2 > 0.01) {
      g.save();
      g.globalAlpha = alphaP2;
      dibujarRayosLuz(g, 360, 610, 480, tLocal, 'rgba(255, 209, 102, 0.11)', 8);

      const sqH = squashStretch(tLocal, tMedula, 0.42, 0.14);
      g.save();
      g.translate(360, 520);
      g.scale(sqH.sx, sqH.sy);
      dibujarHuesoMedulaK(g, 0, 0, 1.38, tLocal);
      g.restore();

      // Células madre doradas descendiendo del hueso hacia una hélice de ADN luminosa
      for (let i = 0; i < 12; i++) {
        const u = ((tLocal * 0.75 + i / 12) % 1 + 1) % 1;
        const cx = 240 + (i * 22) % 240;
        const cy = 550 + u * 230;
        dibujarCelulaKurzgesagt(g, cx, cy, 4.8, tLocal, { tipo: 'materna', fase: i });
      }

      dibujarHeliceADN(g, 360, 745, 92, 195, tLocal, {
        colorA: PALETA_K.oro,
        colorB: PALETA_K.cian,
        pares: 9,
        velocidad: 3.2,
      });

      dibujarCallout(g, 455, 500, 525, 405, 'MÉDULA ÓSEA', PALETA_K.oro, alphaP2);
      g.restore();
    }

    // === PLANO 3 (4.25 -> 6.03 s): DONANTE -> RECEPTOR ("2 ADN EN 1 PERSONA") ===
    if (pDon > 0.01) {
      g.save();
      g.globalAlpha = pDon;
      dibujarRayosLuz(g, 360, 610, 500, tLocal, 'rgba(255, 209, 102, 0.13)', 8);

      // Donante izquierda (dorado) -> Receptor derecha (azul con sangre dorada!)
      dibujarPersonajeKurzgesagt(g, {
        x: 185,
        y: 635,
        escala: 0.86 * rebotePop(pDon),
        t: tLocal,
        tipo: 'nino',
        colorRopa: '#F59E0B',
        colorRopaSombra: '#B45309',
        expresion: 'calida',
      });
      dibujarPersonajeKurzgesagt(g, {
        x: 535,
        y: 635,
        escala: 0.86 * rebotePop(pDon),
        t: tLocal + 0.5,
        tipo: 'nino',
        colorRopa: '#3B82F6',
        colorRopaSombra: '#1E3A8A',
        expresion: 'sorpresa',
      });

      // Puente dorado transfiriendo células madre de médula
      g.strokeStyle = 'rgba(255, 209, 102, 0.65)';
      g.lineWidth = 5;
      g.setLineDash([10, 8]);
      g.lineDashOffset = -tLocal * 65;
      g.beginPath();
      g.moveTo(245, 610);
      g.bezierCurveTo(320, 535, 400, 535, 475, 610);
      g.stroke();
      g.setLineDash([]);

      for (let i = 0; i < 10; i++) {
        const u = ((tLocal * 0.9 + i / 10) % 1 + 1) % 1;
        const pt = bezierCubica({ x: 245, y: 610 }, { x: 320, y: 535 }, { x: 400, y: 535 }, { x: 475, y: 610 }, u);
        dibujarCelulaKurzgesagt(g, pt.x, pt.y, 5.2, tLocal, { tipo: 'materna', fase: i });
      }

      dibujarChispasImpacto(g, 535, 610, lim((tLocal - tDonante) / 0.7), PALETA_K.oro, 16, 204);
      dibujarCallout(g, 185, 515, 145, 435, 'DONANTE', PALETA_K.oro, pDon);
      dibujarCallout(g, 535, 515, 575, 435, '2 ADN EN 1', PALETA_K.cian, pDon);
      g.restore();
    }

    fx.flash(progreso, { inicio: tMedula / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tDonante / ancla.duracion, duracion: 0.05 });

    ctx.hud.mostrarTitularPop('DONANTE DE MÉDULA', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('ADN DEL DONANTE', tLocal, tDonante, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.0,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
