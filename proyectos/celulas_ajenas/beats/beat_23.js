// beat_23 — «ENVÍASELO A MAMÁ» · Aviones volando -> puente sobre la distancia -> push-in clímax al corazón radiante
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
  bezierCubica,
  dibujarCelulaKurzgesagt,
  dibujarPersonajeKurzgesagt,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_23;

function dibujarAvionCompartir(g, x, y, ang, escala, color = PALETA_K.oro) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.scale(escala, escala);
  g.fillStyle = color;
  g.strokeStyle = '#FFFBEB';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(28, 0);
  g.lineTo(-22, -18);
  g.lineTo(-10, 0);
  g.lineTo(-22, 18);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

export const beat23 = {
  id: 'beat_23',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tLejos = 2.85; // "para recordarles que, aunque estén lejos"
    const tClimax = 4.75; // "los llevas vivos en tu corazón" -> push-in emocional + ondas expansivas!

    const pLejos = entradaSalidaCubica(lim((tLocal - tLejos) / 0.45));
    const pClimax = entradaSalidaCubica(lim((tLocal - tClimax) / 1.45));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('macro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    // === PLANO 1 (0.00 -> 3.05 s): AVIONES DE COMPARTIR VOLANDO HACIA MAMÁ E HIJOS ===
    const alphaP1 = 1 - suave(lim((tLocal - tLejos) / 0.32));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(255, 209, 102, 0.13)', 8);

      dibujarCorazonAnatomicoK(g, 360, 725, 0.92 * rebotePop(lim(tLocal / 0.42)), tLocal, {
        bpm: 78,
        brilloDorado: 0.95,
      });

      dibujarPersonajeKurzgesagt(g, {
        x: 165,
        y: 515,
        escala: 0.72 * rebotePop(lim((tLocal - 0.3) / 0.45)),
        t: tLocal,
        tipo: 'adulta',
        colorRopa: '#F59E0B',
        colorRopaSombra: '#B45309',
        expresion: 'calida',
      });
      dibujarPersonajeKurzgesagt(g, {
        x: 555,
        y: 525,
        escala: 0.72 * rebotePop(lim((tLocal - 0.55) / 0.45)),
        t: tLocal + 0.5,
        tipo: 'nino',
        colorRopa: '#38BDF8',
        colorRopaSombra: '#0369A1',
        expresion: 'calida',
      });

      const uAv = suave(lim((tLocal - 0.35) / 2.2));
      const pIzq = bezierCubica({ x: 340, y: 690 }, { x: 260, y: 615 }, { x: 225, y: 555 }, { x: 185, y: 515 }, uAv);
      const pDer = bezierCubica({ x: 380, y: 690 }, { x: 460, y: 615 }, { x: 495, y: 555 }, { x: 535, y: 525 }, uAv);

      g.strokeStyle = 'rgba(255, 209, 102, 0.55)';
      g.lineWidth = 3.5;
      g.setLineDash([8, 8]);
      g.lineDashOffset = -tLocal * 58;
      g.beginPath();
      g.moveTo(340, 690);
      g.quadraticCurveTo(250, 600, 185, 515);
      g.moveTo(380, 690);
      g.quadraticCurveTo(470, 600, 535, 525);
      g.stroke();
      g.setLineDash([]);

      dibujarAvionCompartir(g, pIzq.x, pIzq.y, -2.35, 1.05, PALETA_K.oro);
      dibujarAvionCompartir(g, pDer.x, pDer.y, -0.78, 1.05, PALETA_K.cian);

      dibujarCallout(g, 165, 405, 130, 355, 'TU MAMÁ', PALETA_K.oro, lim((tLocal - 0.8) / 0.35));
      dibujarCallout(g, 555, 415, 585, 365, 'TUS HIJOS', PALETA_K.cian, lim((tLocal - 1.4) / 0.35));
      g.restore();
    }

    // === PLANO 2 & 3 (2.85 -> 6.73 s): PUENTE SOBRE LA DISTANCIA -> PUSH-IN CLÍMAX AL CORAZÓN RADIANTE ===
    if (pLejos > 0.01) {
      g.save();
      g.globalAlpha = pLejos;

      // Resplandor cálido dorado que crece dramáticamente en Fase C (tClimax -> fin)
      const gWarm = g.createRadialGradient(360, 585, 20, 360, 585, 260 + pClimax * 360);
      gWarm.addColorStop(0, `rgba(255, 209, 102, ${(0.22 + pClimax * 0.38).toFixed(3)})`);
      gWarm.addColorStop(0.55, `rgba(244, 63, 94, ${(0.10 + pClimax * 0.18).toFixed(3)})`);
      gWarm.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = gWarm;
      g.fillRect(0, 0, 720, 1280);

      dibujarRayosLuz(g, 360, 585, 540, tLocal, 'rgba(255, 209, 102, 0.16)', 10);

      // Push-in real en Fase C: las personas se acercan al corazón mientras la cámara entra 1.0 -> 1.48x!
      const escCam = 1 + pClimax * 0.48;
      g.save();
      g.translate(360, 585);
      g.scale(escCam, escCam);
      g.translate(-360, -585);

      g.strokeStyle = `rgba(56, 189, 248, ${(0.4 * (1 - pClimax * 0.7)).toFixed(3)})`;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(360, 1080, 410, Math.PI * 1.18, Math.PI * 1.82);
      g.stroke();

      const acX = pClimax * 115;
      dibujarPersonajeKurzgesagt(g, {
        x: 135 + acX,
        y: 715 - pClimax * 40,
        escala: 0.56 * (1 - pClimax * 0.35),
        t: tLocal,
        tipo: 'mama_luz',
        opacidad: 1 - pClimax * 0.55,
      });
      dibujarPersonajeKurzgesagt(g, {
        x: 585 - acX,
        y: 715 - pClimax * 40,
        escala: 0.56 * (1 - pClimax * 0.35),
        t: tLocal + 0.6,
        tipo: 'silueta_bio',
        opacidad: 1 - pClimax * 0.55,
      });

      g.strokeStyle = 'rgba(255, 209, 102, 0.65)';
      g.lineWidth = 4.5;
      g.setLineDash([10, 8]);
      g.lineDashOffset = -tLocal * 62;
      g.beginPath();
      g.moveTo(165 + acX, 685);
      g.quadraticCurveTo(360, 505, 555 - acX, 685);
      g.stroke();
      g.setLineDash([]);

      for (let i = 0; i < 16; i++) {
        const u = ((tLocal * 0.75 + i / 16) % 1 + 1) % 1;
        const pt = bezierCubica({ x: 165 + acX, y: 685 }, { x: 295, y: 565 }, { x: 425, y: 565 }, { x: 555 - acX, y: 685 }, u);
        dibujarCelulaKurzgesagt(g, pt.x, pt.y, 4.5 + (i % 3) * 1.4, tLocal, { tipo: 'materna', fase: i });
      }

      // Ondas doradas expansivas en Fase C!
      if (pClimax > 0.05) {
        for (let k = 0; k < 2; k++) {
          const pO = ((tLocal * 1.4 + k * 0.5) % 1);
          g.strokeStyle = `rgba(255, 209, 102, ${(0.85 * (1 - pO)).toFixed(3)})`;
          g.lineWidth = 5;
          g.beginPath();
          g.arc(360, 575, 55 + pO * 195, 0, Math.PI * 2);
          g.stroke();
        }
      }

      const sqC = squashStretch(tLocal, tClimax, 0.45, 0.18);
      g.save();
      g.translate(360, 575);
      g.scale(sqC.sx, sqC.sy);
      dibujarCorazonAnatomicoK(g, 0, 0, 1.38 + pClimax * 0.25, tLocal, { bpm: 78, brilloDorado: 1 });
      g.restore();

      dibujarChispasImpacto(g, 360, 575, lim((tLocal - tClimax) / 0.85), PALETA_K.oro, 22, 233);
      g.restore();

      dibujarECGVivo(g, 110, 895, 500, 42, tLocal, 78, PALETA_K.oro, pLejos);
      g.restore();
    }

    fx.flash(progreso, { inicio: tLejos / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tClimax / ancla.duracion, duracion: 0.05 });

    ctx.hud.mostrarTitularPop('ENVÍASELO A MAMÁ', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('VIVOS EN TU CORAZÓN', tLocal, tLejos, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.6,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
