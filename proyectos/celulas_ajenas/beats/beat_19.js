// beat_19 — «CASO POLICIAL REAL» · Sirena policial -> inocente en Alaska con barrotes -> sello ADN 100%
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
  dibujarHeliceADN,
  dibujarPersonajeKurzgesagt,
  dibujarSelloAlerta,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_19;

function dibujarPlacaPolicial(g, cx, cy, escala) {
  g.save();
  g.translate(cx, cy);
  g.scale(escala, escala);
  const gP = g.createLinearGradient(0, -100, 0, 100);
  gP.addColorStop(0, '#FDE68A');
  gP.addColorStop(0.5, '#F59E0B');
  gP.addColorStop(1, '#B45309');
  g.fillStyle = gP;
  g.strokeStyle = '#FEF3C7';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(0, -105);
  g.lineTo(84, -66);
  g.bezierCurveTo(92, 16, 56, 76, 0, 108);
  g.bezierCurveTo(-56, 76, -92, 16, -84, -66);
  g.closePath();
  g.fill();
  g.stroke();

  // Estrella central
  g.fillStyle = '#1E293B';
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 38 : 16;
    const ang = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(ang) * r;
    const py = Math.sin(ang) * r;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
  g.fill();
  g.restore();
}

export const beat19 = {
  id: 'beat_19',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tAlaska = 2.65; // "en Alaska, un inocente casi va preso"
    const tAdn = 5.15; // "por una prueba de ADN"

    const pAla = entradaSalidaCubica(lim((tLocal - tAlaska) / 0.42));
    const pAdn = entradaSalidaCubica(lim((tLocal - tAdn) / 0.42));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('alerta');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('alerta_drama', tLocal, 0.35);

    // Destellos alternantes azul y rojo de patrulla policial en el fondo!
    const faseSirena = Math.sin(tLocal * 9);
    const gSirL = g.createRadialGradient(120, 320, 20, 120, 320, 360);
    gSirL.addColorStop(0, `rgba(59, 130, 246, ${(faseSirena > 0 ? 0.36 : 0.06).toFixed(3)})`);
    gSirL.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = gSirL;
    g.fillRect(0, 0, 720, 1280);

    const gSirR = g.createRadialGradient(600, 320, 20, 600, 320, 360);
    gSirR.addColorStop(0, `rgba(255, 59, 92, ${(faseSirena <= 0 ? 0.36 : 0.06).toFixed(3)})`);
    gSirR.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = gSirR;
    g.fillRect(0, 0, 720, 1280);

    // === PLANO 1 (0.00 -> 2.85 s): PLACA POLICIAL KURZGESAGT CON SIRENAS ===
    const alphaP1 = 1 - suave(lim((tLocal - tAlaska) / 0.32));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(59, 130, 246, 0.11)', 7);

      const sq = squashStretch(tLocal, 0.1, 0.45, 0.18);
      g.save();
      g.translate(360, 595);
      g.scale(sq.sx * rebotePop(lim(tLocal / 0.45)), sq.sy * rebotePop(lim(tLocal / 0.45)));
      dibujarPlacaPolicial(g, 0, 0, 1.38);
      g.restore();

      dibujarCallout(g, 455, 520, 520, 435, 'EXPEDIENTE POLICIAL', PALETA_K.oro, lim((tLocal - 0.5) / 0.35));
      g.restore();
    }

    // === PLANO 2 (2.65 -> 5.35 s): ALASKA · HOMBRE INOCENTE CON BARROTES DESCENDIENDO ===
    const alphaP2 = pAla * (1 - suave(lim((tLocal - tAdn) / 0.32)));
    if (alphaP2 > 0.01) {
      g.save();
      g.globalAlpha = alphaP2;

      // Insignia ALASKA arriba
      g.fillStyle = 'rgba(15, 23, 42, 0.88)';
      g.strokeStyle = PALETA_K.cian;
      g.lineWidth = 2.5;
      g.beginPath();
      g.roundRect(235, 365, 250, 44, 12);
      g.fill();
      g.stroke();
      g.fillStyle = PALETA_K.cian;
      g.font = '900 20px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('ALASKA · CASO REAL', 360, 387);

      // Hombre inocente estilo Kurzgesagt
      dibujarPersonajeKurzgesagt(g, {
        x: 360,
        y: 665,
        escala: 1.05 * rebotePop(pAla),
        t: tLocal,
        tipo: 'nino',
        colorRopa: '#3B82F6',
        colorRopaSombra: '#1E3A8A',
        expresion: 'sorpresa',
      });

      // Barrotes de prisión bajando progresivamente delante de él al decir "casi va preso" (4.15 s)
      const pBar = suave(lim((tLocal - 4.0) / 0.72));
      if (pBar > 0.01) {
        const yFin = 420 + pBar * 465;
        g.strokeStyle = 'rgba(148, 163, 184, 0.78)';
        g.lineWidth = 12;
        g.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const bx = 135 + i * 90;
          g.beginPath();
          g.moveTo(bx, 420);
          g.lineTo(bx, yFin);
          g.stroke();
        }
      }
      g.restore();
    }

    // === PLANO 3 (5.15 -> 7.17 s): PRUEBA DE ADN FORENSE CON SELLO "100% MATCH?" ===
    if (pAdn > 0.01) {
      g.save();
      g.globalAlpha = pAdn;
      dibujarRayosLuz(g, 360, 610, 480, tLocal, 'rgba(255, 59, 92, 0.14)', 8);

      dibujarHeliceADN(g, 360, 610, 125, 360, tLocal, {
        colorA: PALETA_K.rojoAlerta,
        colorB: PALETA_K.cian,
        pares: 13,
        velocidad: 3.4,
        progresoEscaner: lim((tLocal - tAdn) / 1.1),
      });

      const pSello = lim((tLocal - (tAdn + 0.55)) / 0.35);
      if (pSello > 0.01) {
        dibujarSelloAlerta(g, 360, 610, 'ADN: 100% MATCH', '¿PRUEBA IMPOSIBLE?', pSello, -7);
        dibujarChispasImpacto(g, 360, 610, lim((tLocal - (tAdn + 0.55)) / 0.75), PALETA_K.rojoAlerta, 18, 199);
      }
      g.restore();
    }

    fx.flash(progreso, { inicio: tAlaska / ancla.duracion, duracion: 0.045 });
    if (pAdn > 0) {
      fx.flash(progreso, { inicio: tAdn / ancla.duracion, duracion: 0.055 });
      editorial.mostrarBordeForense(pAdn * 0.85, tLocal);
    }

    ctx.hud.mostrarTitularPop('CASO POLICIAL REAL', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('CASO DE ALASKA', tLocal, tAlaska, {
      fondo: PALETA.rojo,
      color: '#FFFFFF',
      duracion: 2.5,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
