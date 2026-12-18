// beat_07 — «VIAJE DE IDA Y VUELTA» · Barrera bidireccional -> río bebé->mamá -> corazón materno -> símbolo infinito
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import {
  dibujarBarreraPlacentariaK,
  dibujarCorazonAnatomicoK,
  dibujarCuerpoHumanoAnatomico,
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
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_07;

export const beat07 = {
  id: 'beat_07',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tMadre = 2.15; // "Entonces toda madre guarda células vivas"
    const tCorazon = 3.55; // "de sus hijos en su cuerpo"
    const tSiempre = 5.05; // "para siempre"

    const pMadre = entradaSalidaCubica(lim((tLocal - tMadre) / 0.42));
    const pCorazon = entradaSalidaCubica(lim((tLocal - tCorazon) / 0.45));
    const pSiempre = entradaSalidaCubica(lim((tLocal - tSiempre) / 0.5));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('micro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    // === PLANO 1 (0.00 -> 2.35 s): BARRERA PLACENTARIA BIDIRECCIONAL (oro baja, cian sube!) ===
    const alphaP1 = 1 - suave(lim((tLocal - tMadre) / 0.32));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarBarreraPlacentariaK(g, tLocal, 1);

      // Flechas de doble dirección animadas en el centro
      const bob = Math.sin(tLocal * 5) * 10;
      g.strokeStyle = PALETA_K.oro;
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(235, 520 + bob);
      g.lineTo(235, 725 + bob);
      g.lineTo(215, 700 + bob);
      g.moveTo(235, 725 + bob);
      g.lineTo(255, 700 + bob);
      g.stroke();

      g.strokeStyle = PALETA_K.cian;
      g.beginPath();
      g.moveTo(485, 725 - bob);
      g.lineTo(485, 520 - bob);
      g.lineTo(465, 545 - bob);
      g.moveTo(485, 520 - bob);
      g.lineTo(505, 545 - bob);
      g.stroke();

      // Células doradas bajando (Mamá -> Bebé) y cian subiendo (Bebé -> Mamá)
      for (let i = 0; i < 16; i++) {
        const u = ((tLocal * 0.55 + i / 16) % 1 + 1) % 1;
        // Bajando izquierda
        dibujarCelulaKurzgesagt(g, 90 + (i * 38) % 240, 340 + u * 540, 4.8 + (i % 3) * 1.8, tLocal, {
          tipo: 'materna',
          fase: i,
        });
        // Subiendo derecha
        dibujarCelulaKurzgesagt(g, 390 + (i * 38) % 240, 880 - u * 540, 4.8 + (i % 3) * 1.8, tLocal, {
          tipo: 'propia',
          fase: i + 5,
        });
      }

      dibujarCallout(g, 235, 520, 120, 445, 'MAMÁ -> BEBÉ', PALETA_K.oro, lim((tLocal - 0.25) / 0.35));
      dibujarCallout(g, 485, 725, 585, 800, 'BEBÉ -> MAMÁ', PALETA_K.cian, lim((tLocal - 0.65) / 0.35));
      g.restore();
    }

    // === PLANO 2 (2.15 -> 3.75 s): REGLA DE TERCIOS — FETO ABAJO-DER ENVIANDO RÍO CIAN A MAMÁ ARRIBA-IZQ ===
    const alphaP2 = pMadre * (1 - suave(lim((tLocal - tCorazon) / 0.32)));
    if (alphaP2 > 0.01) {
      g.save();
      g.globalAlpha = alphaP2;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(0, 229, 255, 0.09)', 7);

      // Cuerpo anatómico de la madre arriba-izquierda
      dibujarCuerpoHumanoAnatomico(g, 225, 565, 0.85 * rebotePop(pMadre), tLocal, {
        opacidad: 1,
        mostrarOrganos: true,
        mostrarCostillas: true,
        mostrarVasos: false,
      });
      dibujarCorazonAnatomicoK(g, 234, 562, 0.56, tLocal, { bpm: 80, brilloDorado: 0.7 });

      // Feto estilizado abajo-derecha
      dibujarFetoAnatomicoK(g, 525, 745, 0.68 * rebotePop(pMadre), tLocal, { opacidad: 1 });

      // Río cian luminoso subiendo del bebé al corazón de la madre
      g.strokeStyle = 'rgba(0, 229, 255, 0.55)';
      g.lineWidth = 4;
      g.setLineDash([8, 8]);
      g.lineDashOffset = -tLocal * 60;
      g.beginPath();
      g.moveTo(455, 675);
      g.bezierCurveTo(385, 635, 315, 605, 255, 575);
      g.stroke();
      g.setLineDash([]);

      for (let i = 0; i < 12; i++) {
        const u = ((tLocal * 0.85 + i / 12) % 1 + 1) % 1;
        const pt = bezierCubica({ x: 455, y: 675 }, { x: 385, y: 635 }, { x: 315, y: 605 }, { x: 255, y: 575 }, u);
        dibujarCelulaKurzgesagt(g, pt.x + Math.sin(tLocal * 6 + i) * 6, pt.y, 4.4 + (i % 3) * 1.3, tLocal, {
          tipo: 'propia',
          fase: i,
        });
      }

      dibujarCallout(g, 250, 540, 390, 445, 'CUERPO DE MAMÁ', PALETA_K.cian, pMadre);
      g.restore();
    }

    // === PLANO 3 & 4 (3.55 -> 6.37 s): ZOOM AL CORAZÓN DE MAMÁ + CÉLULAS DE SUS HIJOS + SÍMBOLO INFINITO ===
    if (pCorazon > 0.01) {
      g.save();
      g.globalAlpha = pCorazon;
      dibujarRayosLuz(g, 360, 610, 500, tLocal, 'rgba(255, 209, 102, 0.11)', 8);

      const escZ = 1 + pSiempre * 0.16;
      const sq = squashStretch(tLocal, tCorazon, 0.42, 0.15);
      g.translate(360, 610);
      g.scale(escZ * sq.sx, escZ * sq.sy);
      g.translate(-360, -610);

      // Símbolo INFINITO (∞) luminoso trazándose detrás del corazón en tSiempre (5.05 s)
      if (pSiempre > 0.01) {
        g.save();
        g.strokeStyle = PALETA_K.oro;
        g.lineWidth = 7;
        g.shadowColor = 'rgba(255, 209, 102, 0.7)';
        g.shadowBlur = 18;
        g.beginPath();
        const pasosInf = Math.floor(80 * pSiempre);
        for (let i = 0; i <= pasosInf; i++) {
          const ang = (i / 80) * Math.PI * 2;
          const denom = 1 + Math.sin(ang) * Math.sin(ang);
          const ix = 360 + (225 * Math.cos(ang)) / denom;
          const iy = 610 + (175 * Math.sin(ang) * Math.cos(ang)) / denom;
          if (i === 0) g.moveTo(ix, iy);
          else g.lineTo(ix, iy);
        }
        g.stroke();
        g.shadowBlur = 0;
        g.restore();
      }

      // Corazón anatómico de mamá en primer plano
      dibujarCorazonAnatomicoK(g, 360, 610, 1.55, tLocal, { bpm: 78, brilloDorado: 0.85 });

      // Células de sus hijos (cian y violeta) orbitando y brillando dentro del corazón materno
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + tLocal * 0.9;
        const rad = 45 + (i % 4) * 32;
        dibujarCelulaKurzgesagt(g, 360 + Math.cos(ang) * rad, 610 + Math.sin(ang) * rad * 0.82, 4.5 + (i % 3) * 1.6, tLocal, {
          tipo: i % 2 === 0 ? 'propia' : 'gemela',
          fase: i,
        });
      }

      if (pSiempre > 0.01) {
        dibujarChispasImpacto(g, 360, 610, lim((tLocal - tSiempre) / 0.75), PALETA_K.oro, 16, 71);
      }
      g.restore();

      dibujarCallout(g, 435, 575, 510, 465, 'CÉLULAS DE SUS HIJOS', PALETA_K.cian, pCorazon);
    }

    fx.flash(progreso, { inicio: tMadre / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tCorazon / ancla.duracion, duracion: 0.045 });

    ctx.hud.mostrarTitularPop('VIAJE DE IDA Y VUELTA', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('PARA SIEMPRE', tLocal, tSiempre, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.0,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
