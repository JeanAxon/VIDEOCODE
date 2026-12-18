// beat_06 — «CRUZAN LA PLACENTA» · 4 planos vivos (rebobinado -9 meses -> feto + latido -> zoom cordón -> barrera macro -> décadas)
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import {
  dibujarBarreraPlacentariaK,
  dibujarFetoAnatomicoK,
} from '../utileria/anatomiaKurzgesagt.js';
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

const ancla = ANCLAS.beat_06;

export const beat06 = {
  id: 'beat_06',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tVientre = 1.35; // "en el vientre" -> inmersión dentro del saco amniótico con feto!
    const tZoomCordon = 2.65; // "células de tu mamá" -> zoom cercano a placenta + río del cordón!
    const tBarrera = 3.62; // "cruzan la placenta" -> corte macro a la barrera placentaria!
    const tDecadas = 5.15; // "y se quedan contigo durante décadas" -> línea de vida 0 -> 60+ años!

    const pVientre = entradaSalidaCubica(lim((tLocal - tVientre) / 0.42));
    const pZoomCord = entradaSalidaCubica(lim((tLocal - tZoomCordon) / 0.55));
    const pBarrera = entradaSalidaCubica(lim((tLocal - tBarrera) / 0.38));
    const pDecadas = entradaSalidaCubica(lim((tLocal - tDecadas) / 0.42));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('micro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    // === PLANO 1 (0.00 -> 1.55 s): Rebobinado "-9 MESES" sobre silueta materna luminosa + push-in al vientre ===
    const alphaP1 = 1 - suave(lim((tLocal - tVientre) / 0.34));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 620, 480, tLocal, 'rgba(255, 209, 102, 0.11)', 8);

      const escPush = 1 + suave(lim(tLocal / 1.35)) * 0.55;
      g.translate(360, 650);
      g.scale(escPush, escPush);
      g.translate(-360, -650);

      dibujarPersonajeKurzgesagt(g, {
        x: 360,
        y: 620,
        escala: 1.05 * rebotePop(lim(tLocal / 0.4)),
        t: tLocal,
        tipo: 'mama_luz',
      });

      // Vientre luminoso con reloj orbital rebobinando hacia atrás!
      const gV = g.createRadialGradient(360, 710, 8, 360, 710, 86);
      gV.addColorStop(0, 'rgba(255, 243, 196, 0.92)');
      gV.addColorStop(0.5, 'rgba(251, 113, 133, 0.52)');
      gV.addColorStop(1, 'rgba(251, 113, 133, 0)');
      g.fillStyle = gV;
      g.beginPath();
      g.arc(360, 710, 86, 0, Math.PI * 2);
      g.fill();

      // Reloj vectorial girando en reversa (-9 MESES)
      g.save();
      g.translate(360, 710);
      g.strokeStyle = PALETA_K.oro;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(0, 0, 44, 0, Math.PI * 2);
      g.stroke();
      g.rotate(-tLocal * 7.5);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -28);
      g.stroke();
      g.rotate(tLocal * 5.2);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(18, 0);
      g.stroke();
      g.restore();

      g.restore();
      dibujarCallout(g, 412, 710, 500, 625, 'ANTES DE NACER', PALETA_K.oro, lim((tLocal - 0.25) / 0.3));
    }

    // === PLANO 2 (1.35 -> 3.80 s): Feto anatómico Kurzgesagt -> Zoom-pan al cordón umbilical (2.65 s) ===
    const alphaFeto = pVientre * (1 - suave(lim((tLocal - tBarrera) / 0.32)));
    if (alphaFeto > 0.01) {
      g.save();
      g.globalAlpha = alphaFeto;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(251, 113, 133, 0.11)', 7);

      // En 2.65 s la cámara hace zoom-pan directo hacia la placenta y el cordón umbilical!
      const escCam = 1 + pZoomCord * 0.62;
      const panX = -pZoomCord * 95;
      const panY = pZoomCord * 92;
      g.translate(360 + panX, 615 + panY);
      g.scale(escCam, escCam);
      g.translate(-360, -615);

      const escF = 1.24;
      const sqF = squashStretch(tLocal, tVientre, 0.45, 0.14);
      g.save();
      g.translate(360, 615);
      g.scale(sqF.sx, sqF.sy);
      dibujarFetoAnatomicoK(g, 0, 0, escF, tLocal, { opacidad: 1 });
      g.restore();

      // Anillo de pulso fetal expansivo (140 BPM)
      const pLat = (tLocal * 2.2) % 1;
      g.strokeStyle = `rgba(255, 209, 102, ${(0.55 * (1 - pLat)).toFixed(3)})`;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(352, 635, 22 + pLat * 140, 0, Math.PI * 2);
      g.stroke();

      // 18 micro-células doradas viajando desde la placenta por el cordón umbilical hacia el bebé!
      for (let i = 0; i < 18; i++) {
        const u = ((tLocal * 0.65 + i / 18) % 1 + 1) % 1;
        const pt = bezierCubica(
          { x: 360 + 16 * escF, y: 615 - 106 * escF },
          { x: 360 + 96 * escF, y: 615 - 78 * escF },
          { x: 360 + 104 * escF, y: 615 + 10 * escF },
          { x: 360 + 20 * escF, y: 615 + 38 * escF },
          u
        );
        dibujarCelulaKurzgesagt(g, pt.x + Math.sin(tLocal * 5 + i) * 5, pt.y, 4.0 + (i % 3) * 1.4, tLocal, {
          tipo: 'materna',
          fase: i * 1.3,
        });
      }

      g.restore();

      if (tLocal < tZoomCordon + 0.1) {
        dibujarCallout(g, 392, 468, 520, 405, 'PLACENTA', PALETA_K.oro, pVientre);
      } else {
        dibujarCallout(g, 415, 560, 505, 465, 'CÉLULAS DE MAMÁ', PALETA_K.oro, pZoomCord);
      }
    }

    // === PLANO 3 (3.62 -> 5.35 s): CORTE MACRO A LA BARRERA PLACENTARIA CON CÉLULAS CRUZANDO ===
    const alphaBarr = pBarrera * (1 - suave(lim((tLocal - tDecadas) / 0.3)));
    if (alphaBarr > 0.01) {
      g.save();
      g.globalAlpha = alphaBarr;
      dibujarBarreraPlacentariaK(g, tLocal, 1);

      for (let i = 0; i < 26; i++) {
        const u = ((tLocal * 0.54 + i / 26) % 1 + 1) % 1;
        const cx = 60 + (i * 27) % 600 + Math.sin(u * Math.PI * 3 + i) * 18;
        const cy = 345 + u * 545;
        const enCruce = Math.abs(cy - 635) < 42;
        if (enCruce) {
          g.strokeStyle = 'rgba(255, 209, 102, 0.58)';
          g.lineWidth = 2.6;
          g.beginPath();
          g.arc(cx, cy, 19, 0, Math.PI * 2);
          g.stroke();
        }
        dibujarCelulaKurzgesagt(g, cx, cy, 4.8 + (i % 3) * 2.2, tLocal, { tipo: 'materna', fase: i });
      }

      dibujarCallout(g, 360, 632, 470, 520, 'BARRERA PLACENTARIA', PALETA_K.oro, alphaBarr);
      g.restore();
    }

    // === PLANO 4 (5.15 -> 6.80 s): LÍNEA DE TIEMPO DE DÉCADAS (0 -> 15 -> 35 -> 60+ AÑOS VIVAS) ===
    if (pDecadas > 0.01) {
      g.save();
      g.globalAlpha = pDecadas;
      dibujarRayosLuz(g, 360, 620, 480, tLocal, 'rgba(255, 209, 102, 0.11)', 8);

      const uProg = suave(lim((tLocal - tDecadas) / 1.2));
      g.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      g.lineWidth = 8;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(85, 765);
      g.lineTo(635, 765);
      g.stroke();

      g.strokeStyle = PALETA_K.oro;
      g.beginPath();
      g.moveTo(85, 765);
      g.lineTo(85 + 550 * uProg, 765);
      g.stroke();

      const etapas = [
        { x: 115, esc: 0.34, label: '0 AÑOS', tIni: tDecadas + 0.05 },
        { x: 275, esc: 0.44, label: '15 AÑOS', tIni: tDecadas + 0.28 },
        { x: 445, esc: 0.54, label: '35 AÑOS', tIni: tDecadas + 0.52 },
        { x: 605, esc: 0.58, label: '60+ AÑOS', tIni: tDecadas + 0.76 },
      ];
      for (let i = 0; i < etapas.length; i++) {
        const e = etapas[i];
        const pe = rebotePop(lim((tLocal - e.tIni) / 0.34));
        if (pe <= 0.01) continue;
        dibujarPersonajeKurzgesagt(g, {
          x: e.x,
          y: 660 - i * 18,
          escala: e.esc * pe,
          t: tLocal + i * 0.4,
          tipo: 'silueta_bio',
        });
        dibujarCelulaKurzgesagt(g, e.x, 650 - i * 18, 8.5 * pe, tLocal, { tipo: 'materna', fase: i * 1.5 });
        dibujarChispasImpacto(g, e.x, 650 - i * 18, lim((tLocal - e.tIni) / 0.55), PALETA_K.oro, 8, 60 + i);

        g.fillStyle = PALETA_K.oro;
        g.font = '800 15px "Segoe UI", system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText(e.label, e.x, 804);
      }

      const anios = Math.round(uProg * 60);
      g.fillStyle = PALETA_K.blanco;
      g.font = '900 44px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(`+${anios} AÑOS VIVAS`, 360, 445);

      g.restore();
    }

    fx.flash(progreso, { inicio: tVientre / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tBarrera / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tDecadas / ancla.duracion, duracion: 0.045 });

    ctx.hud.mostrarTitularPop('CRUZAN LA PLACENTA', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('+60 AÑOS CONTIGO', tLocal, tDecadas, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.0,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
