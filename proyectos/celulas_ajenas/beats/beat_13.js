// beat_13 — «CIERRAN LA CICATRIZ» · Cesárea en torso -> río celular del bebé -> macro cremallera de colágeno cerrando herida
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import { dibujarCuerpoHumanoAnatomico } from '../utileria/anatomiaKurzgesagt.js';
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
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_13;

export const beat13 = {
  id: 'beat_13',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tViaje = 2.15; // "las células de su bebé viajan directo a la herida"
    const tCerrar = 3.95; // "para ayudar a cerrar la cicatriz"

    const pViaje = entradaSalidaCubica(lim((tLocal - tViaje) / 0.45));
    const pCerrar = entradaSalidaCubica(lim((tLocal - tCerrar) / 0.45));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('micro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame(tLocal < tCerrar ? 'espacio_bio' : 'sangre_micro', tLocal, 0);

    // === PLANO 1 & 2 (0.00 -> 4.15 s): Silueta materna con incisión de cesárea -> zoom + río celular del bebé ===
    const alphaP1 = 1 - suave(lim((tLocal - tCerrar) / 0.34));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 620, 480, tLocal, 'rgba(255, 209, 102, 0.09)', 7);

      // Zoom progresivo hacia el abdomen inferior cuando viajan las células!
      const escCam = 1.05 + pViaje * 0.52;
      const panY = -pViaje * 155;
      g.translate(360, 640 + panY);
      g.scale(escCam, escCam);
      g.translate(-360, -640);

      dibujarCuerpoHumanoAnatomico(g, 360, 595, 1.15, tLocal, {
        opacidad: 1,
        mostrarOrganos: true,
        mostrarCostillas: true,
        mostrarVasos: true,
      });

      // Línea de cesárea pulsando en el abdomen inferior
      const pulsoH = 0.5 + 0.5 * Math.sin(tLocal * 7);
      g.strokeStyle = PALETA_K.rojoAlerta;
      g.lineWidth = 5.5;
      g.lineCap = 'round';
      g.shadowColor = PALETA_K.rojoAlerta;
      g.shadowBlur = 12 + pulsoH * 10;
      g.beginPath();
      g.moveTo(312, 792);
      g.quadraticCurveTo(360, 804, 408, 792);
      g.stroke();
      g.shadowBlur = 0;

      // En tViaje (2.15 s): río veloz de micro-células cian y doradas del bebé convergiendo a la incisión!
      if (pViaje > 0.01) {
        for (let i = 0; i < 20; i++) {
          const u = ((tLocal * 0.72 + i / 20) % 1 + 1) % 1;
          const pt =
            i % 2 === 0
              ? bezierCubica({ x: 255, y: 560 }, { x: 280, y: 690 }, { x: 315, y: 760 }, { x: 356, y: 796 }, u)
              : bezierCubica({ x: 465, y: 560 }, { x: 440, y: 690 }, { x: 405, y: 760 }, { x: 364, y: 796 }, u);
          dibujarCelulaKurzgesagt(g, pt.x + Math.sin(tLocal * 6 + i) * 4, pt.y, 4.2 + (i % 3) * 1.4, tLocal, {
            tipo: i % 2 === 0 ? 'materna' : 'propia',
            fase: i,
            opacidad: pViaje,
          });
        }
      }
      g.restore();

      if (tLocal < tViaje + 0.15) {
        dibujarCallout(g, 412, 792, 515, 710, 'INCISIÓN CESÁREA', PALETA_K.rojoAlerta, lim((tLocal - 0.35) / 0.35));
      } else {
        dibujarCallout(g, 360, 745, 500, 625, 'CÉLULAS DEL BEBÉ', PALETA_K.oro, pViaje);
      }
    }

    // === PLANO 3 (3.95 -> 6.43 s): CORTE MACRO HISTOLÓGICO — CREMALLERA DE COLÁGENO CERRANDO LA CICATRIZ ===
    if (pCerrar > 0.01) {
      g.save();
      g.globalAlpha = pCerrar;
      dibujarRayosLuz(g, 360, 610, 480, tLocal, 'rgba(255, 209, 102, 0.12)', 8);

      // Progreso de cierre físico de la herida (de abierta 110px a cerrada 12px!)
      const uCierre = suave(lim((tLocal - (tCerrar + 0.25)) / 1.85));
      const brecha = 112 * (1 - uCierre * 0.88);
      const sq = squashStretch(tLocal, tCerrar + 1.9, 0.38, 0.12);

      g.save();
      g.translate(360, 610);
      g.scale(sq.sx, sq.sy);
      g.translate(-360, -610);

      // Labio superior de tejido rosado-coral
      g.fillStyle = '#9F1239';
      g.strokeStyle = '#FDA4AF';
      g.lineWidth = 5;
      g.beginPath();
      g.roundRect(50, 390, 620, 215 - brecha * 0.5, 26);
      g.fill();
      g.stroke();

      // Labio inferior de tejido
      g.beginPath();
      g.roundRect(50, 615 + brecha * 0.5, 620, 215 - brecha * 0.5, 26);
      g.fill();
      g.stroke();

      // Malla dorada de colágeno tejiéndose en zigzag de izquierda a derecha!
      const hilosVis = Math.floor(13 * Math.min(1, uCierre * 1.25));
      g.strokeStyle = PALETA_K.oro;
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.shadowColor = 'rgba(255, 209, 102, 0.75)';
      g.shadowBlur = 12;
      for (let i = 0; i < hilosVis; i++) {
        const hx = 105 + i * 42;
        g.beginPath();
        g.moveTo(hx, 602 - brecha * 0.5);
        g.lineTo(hx + 21, 618 + brecha * 0.5);
        g.stroke();
      }
      g.shadowBlur = 0;

      // Células obreras doradas y cian trabajando a lo largo de la cicatriz!
      for (let i = 0; i < 16; i++) {
        const cx = 95 + i * 35 + Math.sin(tLocal * 4 + i) * 6;
        const cy = 610 + Math.cos(tLocal * 5 + i) * (18 + brecha * 0.3);
        dibujarCelulaKurzgesagt(g, cx, cy, 5.2 + (i % 3) * 1.6, tLocal, {
          tipo: i % 2 === 0 ? 'materna' : 'propia',
          fase: i,
        });
      }

      if (uCierre > 0.75) {
        dibujarChispasImpacto(g, 360, 610, lim((uCierre - 0.75) / 0.25), PALETA_K.oro, 20, 131);
      }
      g.restore();

      const pctCierre = Math.round(uCierre * 100);
      g.fillStyle = PALETA_K.oro;
      g.font = '900 32px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(`CICATRIZ REPARADA: ${pctCierre}%`, 360, 882);
      g.restore();
    }

    fx.flash(progreso, { inicio: tCerrar / ancla.duracion, duracion: 0.05 });

    ctx.hud.mostrarTitularPop('CIERRAN LA CICATRIZ', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('COLÁGENO VIVO', tLocal, tCerrar, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.2,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
