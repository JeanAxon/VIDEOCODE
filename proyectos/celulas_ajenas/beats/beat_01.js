// beat_01 — «TU MAMÁ EN TU CORAZÓN» · Cinematografía Kurzgesagt (4 planos + ECG + macro miocardio + Dutch angle)
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import {
  dibujarCorazonAnatomicoK,
  dibujarCuerpoHumanoAnatomico,
} from '../utileria/anatomiaKurzgesagt.js';
import {
  dibujarCallout,
  dibujarChispasImpacto,
  dibujarECGVivo,
  dibujarMacroMiocardio,
  dibujarRayosLuz,
  squashStretch,
} from '../utileria/cineKurzgesagt.js';
import {
  PALETA_K,
  bezierCubica,
  dibujarCelulaKurzgesagt,
  dibujarIconoAlerta,
  dibujarPersonajeKurzgesagt,
  entradaSalidaCubica,
  hash01,
  lim,
  obtenerMotorKurzgesagt,
  pulsoCardiaco,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_01;

export const beat01 = {
  id: 'beat_01',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tMacro = 1.15; // "células vivas" -> corte a plano macro del interior del corazón!
    const tMama = 2.34; // "de tu mamá" -> plano regla de tercios (mamá -> corazón)
    const tGiro = 3.88; // "pero por ese secreto..." -> plano holandés dramático!

    const pEntrada = rebotePop(lim(tLocal / 0.52));
    const pMacroIn = entradaSalidaCubica(lim((tLocal - tMacro) / 0.34));
    const pMacroOut = entradaSalidaCubica(lim((tLocal - tMama) / 0.34));
    const alphaMacro = pMacroIn * (1 - pMacroOut);
    const pMama = entradaSalidaCubica(lim((tLocal - tMama) / 0.45));
    const pGiro = entradaSalidaCubica(lim((tLocal - tGiro) / 0.48));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('macro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, pGiro * 0.92);

    const shakeX = pGiro > 0 && tLocal < tGiro + 0.36 ? Math.sin(tLocal * 68) * 9 * (1 - (tLocal - tGiro) / 0.36) : 0;

    // === PLANO 1 (0.00 -> 1.35 s) & PLANO 3 (2.34 -> 3.88 s): Cuerpo anatómico + ECG + puente de Mamá ===
    const alphaCuerpo = (1 - alphaMacro) * (1 - suave(lim((tLocal - tGiro) / 0.32)));
    if (alphaCuerpo > 0.01) {
      g.save();
      g.globalAlpha = alphaCuerpo;

      dibujarRayosLuz(g, 360, 620, 460, tLocal, 'rgba(56, 189, 248, 0.08)', 7);

      // Push-in cinematográfico en Plano 1; encuadre regla de tercios en Plano 3 (desplaza cuerpo a la izquierda para dar aire a Mamá)
      const escCam = tLocal < tMama ? 1.0 + suave(lim(tLocal / 1.15)) * 0.28 : 1.16 + pMama * 0.14;
      const offsetX = pMama * -78;
      g.translate(360 + offsetX + shakeX, 640);
      g.scale(escCam, escCam);
      g.translate(-360, -640);

      const escCuerpo = 1.16 * (0.86 + 0.14 * pEntrada);
      dibujarCuerpoHumanoAnatomico(g, 360, 650, escCuerpo, tLocal, {
        opacidad: 1,
        mostrarOrganos: true,
        mostrarCostillas: true,
        mostrarVasos: true,
      });

      // Glóbulos rojos viajando por carótidas, subclavias y aorta
      for (let i = 0; i < 18; i++) {
        const u = ((tLocal * 0.5 + i / 18) % 1 + 1) % 1;
        const pt =
          i % 3 === 0
            ? bezierCubica({ x: 370, y: 600 }, { x: 374, y: 546 }, { x: 376, y: 500 }, { x: 374, y: 454 }, u)
            : i % 3 === 1
              ? bezierCubica({ x: 356, y: 562 }, { x: 296, y: 558 }, { x: 238, y: 580 }, { x: 210, y: 690 }, u)
              : bezierCubica({ x: 365, y: 678 }, { x: 365, y: 755 }, { x: 365, y: 825 }, { x: 370, y: 910 }, u);
        dibujarCelulaKurzgesagt(g, pt.x + Math.sin(tLocal * 4 + i) * 2.5, pt.y, 3.3 + (i % 3) * 0.9, tLocal, {
          tipo: 'eritrocito',
          fase: i,
          opacidad: 0.85,
        });
      }

      dibujarCorazonAnatomicoK(g, 372, 646, 0.78 * (0.75 + 0.25 * pEntrada), tLocal, {
        bpm: 78,
        brilloDorado: 0.45 + pMama * 0.55,
      });

      // Micro-células doradas orbitando en el miocardio
      for (let i = 0; i < 28; i++) {
        const ang = (i / 28) * Math.PI * 2 + tLocal * (0.7 + (i % 4) * 0.14);
        const rad = 16 + hash01(i * 7.1) * 62;
        dibujarCelulaKurzgesagt(g, 372 + Math.cos(ang) * rad, 646 + Math.sin(ang) * rad * 0.85, 2.8 + hash01(i * 3.9) * 3.2, tLocal, {
          tipo: 'materna',
          fase: i * 1.3,
          opacidad: 0.9,
        });
      }
      g.restore();

      // Trazo ECG vivo abajo-centro (sincronizado al latido real del corazón!)
      dibujarECGVivo(g, 110, 912, 500, 44, tLocal, 78, PALETA_K.oro, alphaCuerpo * 0.85);

      // Callout científico en Plano 1
      if (tLocal < tMama) {
        dibujarCallout(g, 415, 628, 515, 530, 'MIOCARDIO', PALETA_K.oro, lim((tLocal - 0.32) / 0.35));
      }

      // Plano 3 (2.34 s): Mamá luminosa en regla de tercios enviando río de células doradas al corazón
      if (pMama > 0.01) {
        g.save();
        g.globalAlpha = alphaCuerpo * pMama;
        const mx = 568 - pMama * 22;
        const my = 480;
        const sq = squashStretch(tLocal, tMama, 0.45, 0.18);
        g.save();
        g.translate(mx, my);
        g.scale(sq.sx, sq.sy);
        dibujarPersonajeKurzgesagt(g, {
          x: 0,
          y: 0,
          escala: 0.58 * rebotePop(pMama),
          t: tLocal,
          tipo: 'mama_luz',
        });
        g.restore();

        // Etiqueta limpia bajo Mamá
        dibujarCallout(g, mx - 18, my + 78, mx - 96, my + 128, 'TU MAMÁ', PALETA_K.oro, pMama);

        // Río luminoso diagonal de micro-células de Mamá hacia tu corazón
        g.strokeStyle = 'rgba(255, 209, 102, 0.52)';
        g.lineWidth = 3.5;
        g.setLineDash([9, 8]);
        g.lineDashOffset = -tLocal * 64;
        g.beginPath();
        g.moveTo(mx - 44, my + 12);
        g.bezierCurveTo(455, 510, 395, 565, 315, 635);
        g.stroke();
        g.setLineDash([]);

        for (let k = 0; k < 14; k++) {
          const u = ((tLocal * 0.92 + k / 14) % 1 + 1) % 1;
          const pt = bezierCubica({ x: mx - 44, y: my + 12 }, { x: 455, y: 510 }, { x: 395, y: 565 }, { x: 315, y: 635 }, u);
          dibujarCelulaKurzgesagt(g, pt.x + Math.sin(tLocal * 6 + k) * 6, pt.y, 4.2 + (k % 3) * 1.4, tLocal, {
            tipo: 'materna',
            fase: k * 2,
          });
        }
        g.restore();
      }
    }

    // === PLANO 2 (1.15 -> 2.45 s): CORTE MACRO EXTREMO dentro del miocardio ("células vivas") ===
    if (alphaMacro > 0.01) {
      dibujarMacroMiocardio(g, tLocal, alphaMacro);
      dibujarCallout(g, 425, 550, 505, 445, 'CÉLULA MATERNA VIVA', PALETA_K.oro, alphaMacro);
      dibujarECGVivo(g, 110, 912, 500, 44, tLocal, 78, PALETA_K.oro, alphaMacro * 0.9);
    }

    // === PLANO 4 (3.88 -> 6.87 s): CORTE DRAMÁTICO CON PLANO HOLANDÉS ("una madre casi pierde a sus hijos") ===
    if (pGiro > 0.01) {
      g.save();
      g.globalAlpha = pGiro;
      // Plano holandés sutil (-2.4°) para tensión cinematográfica
      g.translate(360 + shakeX, 620);
      g.rotate((-2.4 * Math.PI) / 180);
      g.translate(-360, -620);

      dibujarRayosLuz(g, 360, 600, 520, tLocal, 'rgba(255, 59, 92, 0.11)', 6);

      // Onda de choque + chispas balísticas al detonar el giro
      const pOnda = lim((tLocal - tGiro) / 0.72);
      if (pOnda < 1) {
        g.strokeStyle = `rgba(255, 59, 92, ${(1 - pOnda).toFixed(3)})`;
        g.lineWidth = 7 * (1 - pOnda * 0.5);
        g.beginPath();
        g.arc(360, 610, 42 + pOnda * 275, 0, Math.PI * 2);
        g.stroke();
        dibujarChispasImpacto(g, 360, 610, pOnda, PALETA_K.rojoAlerta, 20, 11);
      }

      const sep = 16 + suave(lim((tLocal - (tGiro + 0.3)) / 1.4)) * 56;
      const sqM = squashStretch(tLocal, tGiro, 0.45, 0.2);

      // Madre a la izquierda con squash & stretch de impacto
      g.save();
      g.translate(198 - sep * 0.55, 675);
      g.scale(sqM.sx, sqM.sy);
      dibujarPersonajeKurzgesagt(g, {
        x: 0,
        y: 0,
        escala: 0.88 * rebotePop(pGiro),
        t: tLocal,
        tipo: 'adulta',
        colorRopa: '#0D9488',
        colorRopaSombra: '#115E59',
        expresion: 'preocupada',
      });
      g.restore();

      // Dos niños a la derecha alejándose
      dibujarPersonajeKurzgesagt(g, {
        x: 495 + sep * 0.45,
        y: 660,
        escala: 0.78 * rebotePop(pGiro),
        t: tLocal + 0.4,
        tipo: 'nino',
        colorRopa: '#38BDF8',
        colorRopaSombra: '#0369A1',
        expresion: 'preocupada',
      });
      dibujarPersonajeKurzgesagt(g, {
        x: 575 + sep * 0.55,
        y: 725,
        escala: 0.68 * rebotePop(pGiro),
        t: tLocal + 1.1,
        tipo: 'nino',
        colorRopa: '#A855F7',
        colorRopaSombra: '#6B21A8',
        expresion: 'preocupada',
      });

      // Grieta roja luminosa con relámpagos secundarios
      const altoGrieta = 350 * suave(lim((tLocal - tGiro) / 0.45));
      g.strokeStyle = PALETA_K.rojoAlerta;
      g.lineWidth = 5.5;
      g.shadowColor = 'rgba(255, 59, 92, 0.8)';
      g.shadowBlur = 18;
      g.beginPath();
      g.moveTo(355, 445);
      g.lineTo(370, 445 + altoGrieta * 0.28);
      g.lineTo(344, 445 + altoGrieta * 0.56);
      g.lineTo(372, 445 + altoGrieta * 0.82);
      g.lineTo(356, 445 + altoGrieta);
      g.stroke();
      g.shadowBlur = 0;

      const pulsoA = 1 + pulsoCardiaco(tLocal, 114).total * 0.1;
      g.save();
      g.translate(358, 600);
      g.scale(pulsoA, pulsoA);
      dibujarIconoAlerta(g, 0, 0, 34, PALETA_K.rojoAlerta);
      g.restore();

      g.restore();
    }

    // Flashes suaves en cambios de plano cinematográficos
    fx.flash(progreso, { inicio: tMacro / ancla.duracion, duracion: 0.04 });
    if (pGiro > 0) {
      fx.flash(progreso, { inicio: tGiro / ancla.duracion, duracion: 0.065 });
      editorial.mostrarBordeForense(pGiro * 0.84, tLocal);
    }

    ctx.hud.mostrarTitularPop('TU MAMÁ EN TU CORAZÓN', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('¿OTRO ADN EN TI?', tLocal, tGiro, {
      fondo: PALETA.coral,
      color: '#FFFFFF',
      duracion: 2.5,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
