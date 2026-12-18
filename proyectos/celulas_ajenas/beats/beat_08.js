// beat_08 — «HASTA TU CEREBRO» · Crecimiento 100% activas -> zoom hígado -> paneo pulmones -> barrera hematoencefálica + cerebro
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import {
  dibujarCerebroAnatomicoK,
  dibujarCorazonAnatomicoK,
  dibujarCuerpoHumanoAnatomico,
} from '../utileria/anatomiaKurzgesagt.js';
import {
  dibujarCallout,
  dibujarChispasImpacto,
  dibujarRayosLuz,
  squashStretch,
} from '../utileria/cineKurzgesagt.js';
import {
  PALETA_K,
  dibujarCelulaKurzgesagt,
  dibujarPersonajeKurzgesagt,
  entradaSalidaCubica,
  hash01,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_08;

export const beat08 = {
  id: 'beat_08',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tHigado = 2.76; // "Se instalan en el hígado"
    const tPulmones = 4.18; // "los pulmones"
    const tCerebro = 5.45; // "cruzar la barrera del cerebro"

    const pHigado = entradaSalidaCubica(lim((tLocal - tHigado) / 0.45));
    const pPulmones = entradaSalidaCubica(lim((tLocal - tPulmones) / 0.45));
    const pCerebro = entradaSalidaCubica(lim((tLocal - tCerebro) / 0.45));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('macro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    // === PLANO 1 (0.00 -> 2.95 s): Crecimiento continuo (niño -> joven -> adulto) con núcleo dorado 100% activo ===
    const alphaP1 = 1 - suave(lim((tLocal - tHigado) / 0.34));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 620, 480, tLocal, 'rgba(255, 209, 102, 0.09)', 7);

      // Silueta que crece físicamente de 0.52 a 1.10 mientras pasan los años!
      const uCrec = suave(lim(tLocal / 2.3));
      const escPers = 0.52 + uCrec * 0.56;
      const yPers = 710 - uCrec * 65;

      dibujarPersonajeKurzgesagt(g, {
        x: 360,
        y: yPers,
        escala: escPers,
        t: tLocal,
        tipo: 'silueta_bio',
      });

      // Anillo de energía celular dorada constante e indestructible
      const rAnillo = 42 + Math.sin(tLocal * 5) * 5;
      g.strokeStyle = PALETA_K.oro;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(360, yPers - 14 * escPers, rAnillo, 0, Math.PI * 2);
      g.stroke();

      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + tLocal * 1.4;
        dibujarCelulaKurzgesagt(g, 360 + Math.cos(ang) * 24, yPers - 14 * escPers + Math.sin(ang) * 24, 4.4, tLocal, {
          tipo: 'materna',
          fase: i,
        });
      }

      // Indicador de edad subiendo de 1 a 35 años
      const edad = 1 + Math.round(uCrec * 34);
      g.fillStyle = PALETA_K.oro;
      g.font = '900 32px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(`${edad} AÑOS · 100% VIVAS`, 360, 425);
      g.restore();
    }

    // === PLANO 2 (2.76 -> 4.25 s): ZOOM ANATÓMICO AL HÍGADO -> PLANO 3 (4.18 -> 5.55 s): PANEO A PULMONES ===
    const alphaOrg = pHigado * (1 - suave(lim((tLocal - tCerebro) / 0.34)));
    if (alphaOrg > 0.01) {
      g.save();
      g.globalAlpha = alphaOrg;
      dibujarRayosLuz(g, 360, 620, 480, tLocal, 'rgba(56, 189, 248, 0.08)', 7);

      // Cámara enfoca primero el HÍGADO (abajo-izq del torso, y=+90), luego panea suavemente hacia arriba a los PULMONES (y=-25)!
      const panX = 95 * (1 - pPulmones);
      const panY = -145 * (1 - pPulmones) + 45 * pPulmones;
      const escCam = 1.65 - pPulmones * 0.14;

      g.translate(360 + panX, 620 + panY);
      g.scale(escCam, escCam);
      g.translate(-360, -620);

      dibujarCuerpoHumanoAnatomico(g, 360, 620, 1.15, tLocal, {
        opacidad: 1,
        mostrarOrganos: true,
        mostrarCostillas: true,
        mostrarVasos: true,
      });
      dibujarCorazonAnatomicoK(g, 372, 616, 0.76, tLocal, { bpm: 80, brilloDorado: 0.4 });

      // Enjambre de células doradas encendiendo el HÍGADO
      for (let i = 0; i < 14; i++) {
        const ax = 315 + Math.cos(i * 1.7 + tLocal * 1.3) * 34;
        const ay = 714 + Math.sin(i * 2.1 + tLocal * 1.1) * 18;
        dibujarCelulaKurzgesagt(g, ax, ay, 4.2 + (i % 3) * 1.2, tLocal, { tipo: 'materna', fase: i });
      }
      if (tLocal >= tHigado && tLocal < tHigado + 0.7) {
        dibujarChispasImpacto(g, 315, 714, (tLocal - tHigado) / 0.7, PALETA_K.oro, 14, 81);
      }

      // Enjambre de células doradas encendiendo ambos PULMONES cuando entra tPulmones!
      if (pPulmones > 0.05) {
        for (let i = 0; i < 18; i++) {
          const lado = i % 2 === 0 ? -55 : 58;
          const ax = 360 + lado + Math.cos(i * 1.9 + tLocal * 1.4) * 24;
          const ay = 605 + Math.sin(i * 2.3 + tLocal * 1.2) * 36;
          dibujarCelulaKurzgesagt(g, ax, ay, 4.2 + (i % 3) * 1.2, tLocal, {
            tipo: 'materna',
            fase: i + 3,
            opacidad: pPulmones,
          });
        }
        if (tLocal >= tPulmones && tLocal < tPulmones + 0.7) {
          dibujarChispasImpacto(g, 305, 600, (tLocal - tPulmones) / 0.7, PALETA_K.oro, 12, 82);
          dibujarChispasImpacto(g, 420, 600, (tLocal - tPulmones) / 0.7, PALETA_K.oro, 12, 83);
        }
      }
      g.restore();

      if (tLocal < tPulmones + 0.15) {
        dibujarCallout(g, 355, 635, 485, 515, 'HÍGADO', PALETA_K.oro, pHigado * (1 - pPulmones));
      } else {
        dibujarCallout(g, 275, 585, 165, 465, 'PULMONES', PALETA_K.violetaClaro, pPulmones);
      }
    }

    // === PLANO 4 (5.45 -> 7.53 s): CORTE MACRO BARRERA HEMATOENCEFÁLICA + CEREBRO ENCENDIDO ===
    if (pCerebro > 0.01) {
      g.save();
      g.globalAlpha = pCerebro;
      dibujarRayosLuz(g, 360, 580, 500, tLocal, 'rgba(168, 85, 247, 0.12)', 8);

      // Barrera hematoencefálica protectora (escudo curvo azul-violeta alrededor del cerebro)
      const sqB = squashStretch(tLocal, tCerebro, 0.42, 0.15);
      g.save();
      g.translate(360, 590);
      g.scale(sqB.sx, sqB.sy);
      dibujarCerebroAnatomicoK(g, 0, 0, 1.56, tLocal, { mostrarSinapsis: true });

      // Arco de barrera hematoencefálica semitransparente siendo atravesado por células doradas!
      g.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      g.lineWidth = 7;
      g.setLineDash([18, 12]);
      g.lineDashOffset = -tLocal * 35;
      g.beginPath();
      g.arc(0, -4, 224, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
      g.restore();

      // 18 células doradas cruzando la barrera desde afuera hacia adentro del cerebro!
      for (let i = 0; i < 18; i++) {
        const u = ((tLocal * 0.55 + i / 18) % 1 + 1) % 1;
        const ang = (i / 18) * Math.PI * 2 + 0.3;
        const dist = 290 - u * 210;
        const cx = 360 + Math.cos(ang) * dist;
        const cy = 590 + Math.sin(ang) * dist * 0.85;
        dibujarCelulaKurzgesagt(g, cx, cy, 4.6 + hash01(i * 4.1) * 2.5, tLocal, { tipo: 'materna', fase: i });
      }

      dibujarChispasImpacto(g, 360, 590, lim((tLocal - tCerebro) / 0.75), PALETA_K.oro, 18, 88);
      dibujarCallout(g, 555, 495, 515, 385, 'BARRERA DEL CEREBRO', PALETA_K.cian, pCerebro);
      g.restore();
    }

    fx.flash(progreso, { inicio: tHigado / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tCerebro / ancla.duracion, duracion: 0.05 });

    ctx.hud.mostrarTitularPop('HASTA TU CEREBRO', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('CRUZAN AL CEREBRO', tLocal, tCerebro, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.2,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
