// beat_10 — «DE TU TATARABUELA» · Constelación 5 generaciones -> primer plano Tatarabuela -> corazón con ECG vivo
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

const ancla = ANCLAS.beat_10;

export const beat10 = {
  id: 'beat_10',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tTatarabuela = 3.46; // "Hoy podrías llevar pedazos vivos de tu tatarabuela"
    const tLatiendo = 5.65; // "latiendo dentro de ti"

    const pTat = entradaSalidaCubica(lim((tLocal - tTatarabuela) / 0.45));
    const pLat = entradaSalidaCubica(lim((tLocal - tLatiendo) / 0.45));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('macro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    // === PLANO 1 (0.00 -> 3.68 s): CONSTELACIÓN VERTICAL DE 5 GENERACIONES SALTANDO CON CHISPAS ===
    const alphaP1 = 1 - suave(lim((tLocal - tTatarabuela) / 0.34));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 580, 520, tLocal, 'rgba(255, 209, 102, 0.11)', 8);

      // 5 nodos generacionales en zigzag ascendente (TÚ -> MAMÁ -> ABUELA -> BISABUELA -> TATARABUELA)
      const gens = [
        { x: 145, y: 820, label: 'TÚ', anio: 'HOY', tIni: 0.1, col: PALETA_K.cian },
        { x: 545, y: 715, label: 'MAMÁ', anio: 'GEN 2', tIni: 0.55, col: PALETA_K.oro },
        { x: 175, y: 605, label: 'ABUELA', anio: 'GEN 3', tIni: 1.0, col: PALETA_K.violetaClaro },
        { x: 535, y: 495, label: 'BISABUELA', anio: 'GEN 4', tIni: 1.45, col: PALETA_K.menta },
        { x: 360, y: 375, label: 'TATARABUELA', anio: 'GEN 5', tIni: 1.9, col: PALETA_K.oro },
      ];

      // Arcos dorados conectando cada generación en secuencia
      for (let i = 0; i < gens.length - 1; i++) {
        const a = gens[i];
        const b = gens[i + 1];
        const pArc = suave(lim((tLocal - a.tIni) / 0.52));
        if (pArc <= 0.01) continue;
        g.strokeStyle = 'rgba(255, 209, 102, 0.55)';
        g.lineWidth = 4;
        g.setLineDash([8, 8]);
        g.lineDashOffset = -tLocal * 58;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.quadraticCurveTo(360, (a.y + b.y) * 0.5 - 24, a.x + (b.x - a.x) * pArc, a.y + (b.y - a.y) * pArc);
        g.stroke();
        g.setLineDash([]);

        // Micro-célula saltando por el arco
        const u = ((tLocal * 0.9 + i * 0.25) % 1 + 1) % 1;
        const pt = bezierCubica(
          { x: a.x, y: a.y },
          { x: 360, y: (a.y + b.y) * 0.5 - 24 },
          { x: 360, y: (a.y + b.y) * 0.5 - 24 },
          { x: b.x, y: b.y },
          u
        );
        dibujarCelulaKurzgesagt(g, pt.x, pt.y, 5.2, tLocal, { tipo: 'materna', fase: i * 2 });
      }

      // Siluetas de las 5 generaciones encendiéndose en cascada
      for (let i = 0; i < gens.length; i++) {
        const gen = gens[i];
        const pg = rebotePop(lim((tLocal - gen.tIni) / 0.38));
        if (pg <= 0.01) continue;
        dibujarPersonajeKurzgesagt(g, {
          x: gen.x,
          y: gen.y,
          escala: (i === 4 ? 0.44 : 0.34) * pg,
          t: tLocal + i * 0.5,
          tipo: i === 4 ? 'mama_luz' : 'silueta_bio',
        });
        dibujarCelulaKurzgesagt(g, gen.x, gen.y - 6, 8 * pg, tLocal, { tipo: 'materna', fase: i });
        dibujarChispasImpacto(g, gen.x, gen.y, lim((tLocal - gen.tIni) / 0.55), gen.col, 8, 100 + i);

        g.fillStyle = 'rgba(11, 18, 38, 0.88)';
        g.strokeStyle = gen.col;
        g.lineWidth = 1.6;
        g.beginPath();
        g.roundRect(gen.x - 66, gen.y + 42, 132, 26, 8);
        g.fill();
        g.stroke();
        g.fillStyle = gen.col;
        g.font = '800 13px "Segoe UI", system-ui, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(gen.label, gen.x, gen.y + 55);
      }
      g.restore();
    }

    // === PLANO 2 (3.46 -> 5.85 s): PRIMER PLANO TATARABUELA + ESPIRAL DE CÉLULAS A TRAVÉS DEL SIGLO ===
    const alphaP2 = pTat * (1 - suave(lim((tLocal - tLatiendo) / 0.32)));
    if (alphaP2 > 0.01) {
      g.save();
      g.globalAlpha = alphaP2;
      dibujarRayosLuz(g, 360, 515, 500, tLocal, 'rgba(255, 209, 102, 0.14)', 10);

      const sqT = squashStretch(tLocal, tTatarabuela, 0.45, 0.14);
      g.save();
      g.translate(360, 540);
      g.scale(sqT.sx, sqT.sy);
      dibujarPersonajeKurzgesagt(g, {
        x: 0,
        y: 0,
        escala: 0.96 * rebotePop(pTat),
        t: tLocal,
        tipo: 'adulta',
        colorRopa: '#D97706',
        colorRopaSombra: '#92400E',
        colorCabello: '#F1F5F9',
        expresion: 'calida',
      });
      g.restore();

      // Espiral luminosa de 24 micro-células ancestrales descendiendo a través de las décadas (1900 -> HOY)
      for (let i = 0; i < 24; i++) {
        const u = ((tLocal * 0.45 + i / 24) % 1 + 1) % 1;
        const ang = u * Math.PI * 4 + tLocal * 1.2;
        const rad = 60 + u * 165;
        const cx = 360 + Math.cos(ang) * rad;
        const cy = 480 + u * 390;
        dibujarCelulaKurzgesagt(g, cx, cy, 4.2 + (i % 3) * 1.8, tLocal, {
          tipo: i % 4 === 0 ? 'gemela' : 'materna',
          fase: i,
        });
      }

      // Años flotando a los lados (1900 -> 1950 -> HOY)
      const anios = ['1900', '1940', '1980', 'HOY'];
      for (let i = 0; i < anios.length; i++) {
        g.fillStyle = i === 3 ? PALETA_K.oro : 'rgba(226, 232, 240, 0.42)';
        g.font = '800 18px "Segoe UI", system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText(anios[i], 115 + i * 163, 868);
      }
      dibujarCallout(g, 420, 445, 515, 375, 'TU TATARABUELA', PALETA_K.oro, pTat);
      g.restore();
    }

    // === PLANO 3 (5.65 -> 7.53 s): CORAZÓN EN PRIMER PLANO LATIENDO CON ECG + CÉLULAS ANCESTRALES ===
    if (pLat > 0.01) {
      g.save();
      g.globalAlpha = pLat;
      dibujarRayosLuz(g, 360, 595, 520, tLocal, 'rgba(255, 209, 102, 0.14)', 9);

      const sqL = squashStretch(tLocal, tLatiendo, 0.42, 0.16);
      g.save();
      g.translate(360, 595);
      g.scale(sqL.sx, sqL.sy);
      dibujarCorazonAnatomicoK(g, 0, 0, 1.65, tLocal, { bpm: 84, brilloDorado: 1 });
      g.restore();

      for (let i = 0; i < 26; i++) {
        const ang = (i / 26) * Math.PI * 2 + tLocal * 0.9;
        const rad = 58 + (i % 4) * 34;
        dibujarCelulaKurzgesagt(g, 360 + Math.cos(ang) * rad, 595 + Math.sin(ang) * rad * 0.85, 4.5 + (i % 3) * 1.5, tLocal, {
          tipo: i % 3 === 0 ? 'gemela' : 'materna',
          fase: i,
        });
      }

      dibujarChispasImpacto(g, 360, 595, lim((tLocal - tLatiendo) / 0.72), PALETA_K.oro, 18, 108);
      dibujarECGVivo(g, 105, 895, 510, 46, tLocal, 84, PALETA_K.oro, pLat);
      dibujarCallout(g, 440, 555, 515, 455, '5 GENERACIONES', PALETA_K.oro, pLat);
      g.restore();
    }

    fx.flash(progreso, { inicio: tTatarabuela / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tLatiendo / ancla.duracion, duracion: 0.05 });

    ctx.hud.mostrarTitularPop('DE TU TATARABUELA', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('LATIENDO EN TI', tLocal, tLatiendo, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.0,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
