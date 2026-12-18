// beat_05 — «MICROQUIMERISMO» · Emblema vivo -> túnel sanguíneo macro con células cruzando -> 3 órganos encendidos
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
  dibujarRayosLuz,
  squashStretch,
} from '../utileria/cineKurzgesagt.js';
import {
  PALETA_K,
  dibujarCelulaKurzgesagt,
  entradaSalidaCubica,
  hash01,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_05;

export const beat05 = {
  id: 'beat_05',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tSangre = 2.64; // "Ocurre cuando células de otra persona cruzan tu sangre"
    const tOrganos = 5.25; // "y se quedan a vivir en tus órganos"

    const pSangre = entradaSalidaCubica(lim((tLocal - tSangre) / 0.45));
    const pOrganos = entradaSalidaCubica(lim((tLocal - tOrganos) / 0.48));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('micro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const tema = tLocal < tSangre ? 'espacio_bio' : tLocal < tOrganos ? 'sangre_micro' : 'espacio_bio';
    const g = motor.iniciarFrame(tema, tLocal, 0);

    // === PLANO 1 (0.00 -> 2.85 s): Dos mundos celulares (TÚ + OTRA PERSONA) orbitando y encajando ===
    const alphaP1 = 1 - suave(lim((tLocal - tSangre) / 0.35));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(255, 209, 102, 0.09)', 8);

      const uOrb = entradaSalidaCubica(lim(tLocal / 1.55));
      const sep = 175 * (1 - uOrb * 0.56);
      const ang = tLocal * 0.9;

      // Órbita cian (TÚ) y órbita dorada (OTRA PERSONA)
      const xA = 360 - Math.cos(ang * 0.35) * sep;
      const yA = 595 + Math.sin(ang * 0.35) * 38;
      const xB = 360 + Math.cos(ang * 0.35) * sep;
      const yB = 595 - Math.sin(ang * 0.35) * 38;

      const sq1 = squashStretch(tLocal, 0.08, 0.45, 0.16);
      g.save();
      g.translate(xA, yA);
      g.scale(sq1.sx, sq1.sy);
      dibujarCelulaKurzgesagt(g, 0, 0, 68 * rebotePop(lim(tLocal / 0.45)), tLocal, { tipo: 'propia', fase: 0 });
      g.restore();

      g.save();
      g.translate(xB, yB);
      g.scale(sq1.sx, sq1.sy);
      dibujarCelulaKurzgesagt(g, 0, 0, 68 * rebotePop(lim((tLocal - 0.12) / 0.45)), tLocal, { tipo: 'materna', fase: 2 });
      g.restore();

      // 24 micro-células orbitando alrededor
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + tLocal * 0.8;
        const r = 140 + (i % 4) * 34;
        dibujarCelulaKurzgesagt(g, 360 + Math.cos(a) * r, 595 + Math.sin(a) * r * 0.65, 3.8 + (i % 3) * 1.4, tLocal, {
          tipo: i % 2 === 0 ? 'materna' : 'propia',
          fase: i,
        });
      }

      // Etiquetas claras
      dibujarCallout(g, xA, yA - 74, xA - 20, yA - 140, 'TU ADN', PALETA_K.cian, lim((tLocal - 0.35) / 0.35));
      dibujarCallout(g, xB, yB - 74, xB + 20, yB - 140, 'CÉLULA AJENA', PALETA_K.oro, lim((tLocal - 0.5) / 0.35));

      // Placa limpia del término científico al decir "microquimerismo" (1.58 s)
      const pTerm = rebotePop(lim((tLocal - 1.35) / 0.42));
      if (pTerm > 0.01) {
        g.save();
        g.translate(360, 810);
        g.scale(pTerm, pTerm);
        g.fillStyle = 'rgba(15, 23, 42, 0.9)';
        g.strokeStyle = PALETA_K.oro;
        g.lineWidth = 3;
        g.beginPath();
        g.roundRect(-215, -34, 430, 68, 18);
        g.fill();
        g.stroke();
        g.fillStyle = PALETA_K.oro;
        g.font = '900 28px "Segoe UI", system-ui, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('MICROQUIMERISMO', 0, 0);
        g.restore();
      }
      g.restore();
    }

    // === PLANO 2 (2.64 -> 5.45 s): TÚNEL SANGUÍNEO MACRO CON CÉLULAS DORADAS CRUZANDO ===
    const alphaP2 = pSangre * (1 - suave(lim((tLocal - tOrganos) / 0.32)));
    if (alphaP2 > 0.01) {
      g.save();
      g.globalAlpha = alphaP2;

      // Paredes curvas del vaso sanguíneo (arriba y abajo) con pulso arterial
      const pulsoV = Math.sin(tLocal * 5.2) * 8;
      g.fillStyle = 'rgba(136, 19, 55, 0.72)';
      g.strokeStyle = '#FB7185';
      g.lineWidth = 6;
      // Pared superior
      g.beginPath();
      g.moveTo(-20, 260);
      g.lineTo(740, 260);
      g.lineTo(740, 415 + pulsoV);
      g.bezierCurveTo(490, 385 - pulsoV, 230, 445 + pulsoV, -20, 405);
      g.closePath();
      g.fill();
      g.stroke();
      // Pared inferior
      g.beginPath();
      g.moveTo(-20, 960);
      g.lineTo(740, 960);
      g.lineTo(740, 805 - pulsoV);
      g.bezierCurveTo(490, 835 + pulsoV, 230, 775 - pulsoV, -20, 815);
      g.closePath();
      g.fill();
      g.stroke();

      // 26 glóbulos rojos viajando rápido de izquierda a derecha en 3 planos de paralaje
      for (let i = 0; i < 26; i++) {
        const vel = 120 + hash01(i * 4.3) * 140;
        const rx = (((hash01(i * 9.7) * 860 + tLocal * vel) % 860) - 70);
        const ry = 450 + hash01(i * 15.1) * 320 + Math.sin(tLocal * 3 + i) * 14;
        const rad = 5.5 + hash01(i * 6.7) * 9;
        dibujarCelulaKurzgesagt(g, rx, ry, rad, tLocal, {
          tipo: 'eritrocito',
          fase: i,
          opacidad: 0.45 + hash01(i * 2.3) * 0.45,
        });
      }

      // Escuadrón de 14 células doradas entrando desde la pared superior y cruzando la corriente sanguínea!
      for (let i = 0; i < 14; i++) {
        const u = ((tLocal * 0.55 + i / 14) % 1 + 1) % 1;
        const cx = -40 + u * 800;
        const cy = 435 + Math.sin(u * Math.PI * 2 + i) * 95 + u * 180;
        const r = 7 + (i % 3) * 3.2;
        // Estela luminosa dorada
        g.strokeStyle = 'rgba(255, 209, 102, 0.34)';
        g.lineWidth = r * 0.7;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx - 38, cy - 10);
        g.lineTo(cx, cy);
        g.stroke();
        dibujarCelulaKurzgesagt(g, cx, cy, r, tLocal, { tipo: 'materna', fase: i * 1.4 });
      }

      dibujarCallout(g, 360, 565, 485, 465, 'TORRENTE SANGUÍNEO', PALETA_K.oro, alphaP2);
      g.restore();
    }

    // === PLANO 3 (5.25 -> 7.17 s): Silueta humana anatómica con 3 órganos iluminándose en cascada ===
    if (pOrganos > 0.01) {
      g.save();
      g.globalAlpha = pOrganos;
      dibujarRayosLuz(g, 360, 620, 460, tLocal, 'rgba(255, 209, 102, 0.09)', 7);

      dibujarCuerpoHumanoAnatomico(g, 360, 650, 1.15 * (0.9 + 0.1 * pOrganos), tLocal, {
        opacidad: 1,
        mostrarOrganos: true,
        mostrarCostillas: true,
        mostrarVasos: true,
      });
      dibujarCorazonAnatomicoK(g, 372, 646, 0.76, tLocal, { bpm: 80, brilloDorado: 0.85 });

      // 3 focos dorados encendiéndose en cascada: CEREBRO -> CORAZÓN -> HÍGADO
      const focos = [
        { x: 360, y: 418, label: 'CEREBRO', tx: 515, ty: 380, tIni: tOrganos + 0.12 },
        { x: 372, y: 646, label: 'CORAZÓN', tx: 520, ty: 605, tIni: tOrganos + 0.42 },
        { x: 328, y: 742, label: 'HÍGADO', tx: 195, ty: 785, tIni: tOrganos + 0.72 },
      ];
      for (let i = 0; i < focos.length; i++) {
        const f = focos[i];
        const pf = lim((tLocal - f.tIni) / 0.45);
        if (pf <= 0.01) continue;
        // Onda expansiva dorada
        g.strokeStyle = `rgba(255, 209, 102, ${(0.85 * (1 - pf * 0.4)).toFixed(3)})`;
        g.lineWidth = 3.5;
        g.beginPath();
        g.arc(f.x, f.y, 12 + pf * 42, 0, Math.PI * 2);
        g.stroke();
        dibujarCelulaKurzgesagt(g, f.x, f.y, 9.5, tLocal, { tipo: 'materna', fase: i * 2 });
        dibujarChispasImpacto(g, f.x, f.y, lim((tLocal - f.tIni) / 0.65), PALETA_K.oro, 10, 50 + i);
        dibujarCallout(g, f.x, f.y, f.tx, f.ty, f.label, PALETA_K.oro, pf);
      }
      g.restore();
    }

    fx.flash(progreso, { inicio: tSangre / ancla.duracion, duracion: 0.05 });
    fx.flash(progreso, { inicio: tOrganos / ancla.duracion, duracion: 0.05 });

    ctx.hud.mostrarTitularPop('MICROQUIMERISMO', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('VIVEN EN TUS ÓRGANOS', tLocal, tOrganos, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.2,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
