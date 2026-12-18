// beat_21 — «NUNCA ESTUVISTE SOLO» · Espejo galáctico -> universo de siluetas familiares orbitando tu corazón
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
  dibujarCelulaKurzgesagt,
  dibujarPersonajeKurzgesagt,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_21;

export const beat21 = {
  id: 'beat_21',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tSolo = 3.1; // "nunca estuviste realmente solo ni por un segundo"

    const pSolo = entradaSalidaCubica(lim((tLocal - tSolo) / 0.52));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('macro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('laboratorio', tLocal, 0);

    // Fondo nebulosa cálida dorada-violeta que se abre al llegar "nunca estuviste solo"
    const gNeb = g.createRadialGradient(360, 600, 30, 360, 600, 520);
    gNeb.addColorStop(0, `rgba(255, 209, 102, ${(0.18 + pSolo * 0.24).toFixed(3)})`);
    gNeb.addColorStop(0.5, `rgba(139, 92, 246, ${(0.14 + pSolo * 0.16).toFixed(3)})`);
    gNeb.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = gNeb;
    g.fillRect(0, 0, 720, 1280);

    dibujarRayosLuz(g, 360, 600, 540, tLocal, 'rgba(255, 209, 102, 0.14)', 10);

    // === PLANO 1 (0.00 -> 3.30 s): ESPEJO LUMINOSO (TÚ mirándote en el reflejo y descubriendo luz interior) ===
    const alphaP1 = 1 - suave(lim((tLocal - tSolo) / 0.34));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;

      // Marco de espejo ovalado brillante
      g.fillStyle = 'rgba(15, 23, 42, 0.72)';
      g.strokeStyle = PALETA_K.oro;
      g.lineWidth = 8;
      g.beginPath();
      g.ellipse(360, 605, 195, 265, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // Personaje central reflejado con pecho iluminándose progresivamente
      dibujarPersonajeKurzgesagt(g, {
        x: 360,
        y: 650,
        escala: 0.96 * rebotePop(lim(tLocal / 0.45)),
        t: tLocal,
        tipo: 'adulta',
        colorRopa: '#0EA5E9',
        colorRopaSombra: '#0369A1',
        expresion: 'calida',
      });

      const rBrillo = 18 + suave(lim(tLocal / 2.8)) * 45;
      dibujarCelulaKurzgesagt(g, 360, 635, rBrillo, tLocal, { tipo: 'materna', fase: 0 });
      dibujarCallout(g, 425, 625, 520, 485, 'TU REFLEJO REAL', PALETA_K.oro, lim((tLocal - 0.5) / 0.35));
      g.restore();
    }

    // === PLANO 2 (3.10 -> 6.23 s): GALAXIA FAMILIAR — 6 SILUETAS LUMINOSAS ORBITANDO EN CÍRCULO ALREDEDOR DE TI ===
    if (pSolo > 0.01) {
      g.save();
      g.globalAlpha = pSolo;

      const sq = squashStretch(tLocal, tSolo, 0.45, 0.16);
      g.translate(360, 605);
      g.scale(sq.sx, sq.sy);
      g.translate(-360, -605);

      // Órbita luminosa dorada conectando a toda la familia
      g.strokeStyle = 'rgba(255, 209, 102, 0.55)';
      g.lineWidth = 4;
      g.setLineDash([12, 10]);
      g.lineDashOffset = -tLocal * 45;
      g.beginPath();
      g.arc(360, 605, 215, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);

      // 6 siluetas familiares orbitando suavemente alrededor de ti!
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tLocal * 0.42;
        const ox = 360 + Math.cos(ang) * 215;
        const oy = 605 + Math.sin(ang) * 215;
        dibujarPersonajeKurzgesagt(g, {
          x: ox,
          y: oy,
          escala: 0.38 * rebotePop(pSolo),
          t: tLocal + i * 0.4,
          tipo: i % 2 === 0 ? 'mama_luz' : 'silueta_bio',
        });
        dibujarCelulaKurzgesagt(g, ox, oy - 6, 7.5, tLocal, {
          tipo: i % 3 === 0 ? 'materna' : i % 3 === 1 ? 'propia' : 'gemela',
          fase: i,
        });
      }

      // Tú en el centro irradiando luz cálida
      dibujarPersonajeKurzgesagt(g, {
        x: 360,
        y: 620,
        escala: 0.72 * rebotePop(pSolo),
        t: tLocal,
        tipo: 'adulta',
        colorRopa: '#F59E0B',
        colorRopaSombra: '#B45309',
        expresion: 'calida',
      });
      dibujarCelulaKurzgesagt(g, 360, 615, 22, tLocal, { tipo: 'materna', fase: 0 });
      dibujarChispasImpacto(g, 360, 605, lim((tLocal - tSolo) / 0.8), PALETA_K.oro, 22, 211);
      g.restore();
    }

    fx.flash(progreso, { inicio: tSolo / ancla.duracion, duracion: 0.055 });

    ctx.hud.mostrarTitularPop('NUNCA ESTUVISTE SOLO', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('NI UN SEGUNDO', tLocal, tSolo, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.5,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
