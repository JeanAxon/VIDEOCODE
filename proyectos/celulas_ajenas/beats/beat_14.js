// beat_14 — «RESCATISTAS VIVOS» · Patrulla médica silenciosa -> radar SOS de órgano fallando -> escuadrón estabilizando ECG
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import { dibujarCorazonAnatomicoK, dibujarCuerpoHumanoAnatomico } from '../utileria/anatomiaKurzgesagt.js';
import {
  dibujarCallout,
  dibujarChispasImpacto,
  dibujarECGVivo,
  dibujarRayosLuz,
  squashStretch,
} from '../utileria/cineKurzgesagt.js';
import {
  PALETA_K,
  dibujarCelulaKurzgesagt,
  dibujarIconoAlerta,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_14;

export const beat14 = {
  id: 'beat_14',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tDespiertan = 3.45; // "Despiertan justo cuando un órgano tuyo"
    const tFallar = 5.1; // "empieza a fallar" -> rescate activo!

    const pDesp = entradaSalidaCubica(lim((tLocal - tDespiertan) / 0.42));
    const pFall = entradaSalidaCubica(lim((tLocal - tFallar) / 0.45));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('micro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame(tLocal < tDespiertan ? 'espacio_bio' : 'alerta_drama', tLocal, 0);

    // === PLANO 1 (0.00 -> 3.65 s): CÉLULA RESCATISTA HÉROE CON CRUZ MÉDICA + PATRULLA SILENCIOSA ===
    const alphaP1 = 1 - suave(lim((tLocal - tDespiertan) / 0.34));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(45, 212, 191, 0.10)', 8);

      // Barrido de radar médico circular
      g.save();
      g.translate(360, 600);
      g.rotate(tLocal * 1.8);
      const gRad = g.createLinearGradient(0, 0, 210, 0);
      gRad.addColorStop(0, 'rgba(45, 212, 191, 0.32)');
      gRad.addColorStop(1, 'rgba(45, 212, 191, 0)');
      g.fillStyle = gRad;
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, 225, 0, 0.65);
      g.closePath();
      g.fill();
      g.restore();

      const sqH = squashStretch(tLocal, 0.1, 0.45, 0.15);
      g.save();
      g.translate(360, 600);
      g.scale(sqH.sx * rebotePop(lim(tLocal / 0.45)), sqH.sy * rebotePop(lim(tLocal / 0.45)));
      dibujarCelulaKurzgesagt(g, 0, 0, 88, tLocal, { tipo: 'materna', fase: 0 });
      // Cruz médica blanca limpia en el centro de la célula rescatista
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.roundRect(-12, -36, 24, 72, 6);
      g.roundRect(-36, -12, 72, 24, 6);
      g.fill();
      g.restore();

      // 6 células patrulleras orbitando en silencio alrededor
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tLocal * 0.9;
        const px = 360 + Math.cos(ang) * 175;
        const py = 600 + Math.sin(ang) * 175;
        dibujarCelulaKurzgesagt(g, px, py, 16, tLocal, { tipo: 'materna', fase: i * 1.4 });
      }

      dibujarCallout(g, 445, 540, 515, 435, 'EQUIPO RESCATISTA', PALETA_K.oro, lim((tLocal - 0.5) / 0.35));
      g.restore();
    }

    // === PLANO 2 & 3 (3.45 -> 6.83 s): ALARMA SOS EN ÓRGANO -> ESCUADRÓN DESCIENDE Y ESTABILIZA ===
    if (pDesp > 0.01) {
      g.save();
      g.globalAlpha = pDesp;
      dibujarRayosLuz(
        g,
        360,
        620,
        500,
        tLocal,
        pFall > 0.3 ? 'rgba(255, 209, 102, 0.13)' : 'rgba(255, 59, 92, 0.12)',
        8
      );

      const escZ = 1.05 + pFall * 0.25;
      g.save();
      g.translate(360, 625);
      g.scale(escZ, escZ);
      g.translate(-360, -625);

      dibujarCuerpoHumanoAnatomico(g, 360, 635, 1.12, tLocal, {
        opacidad: 0.95,
        mostrarOrganos: true,
        mostrarCostillas: true,
        mostrarVasos: true,
      });

      // Corazón primero en alerta roja (bpm lento/débil), luego rescatado en oro vibrante!
      dibujarCorazonAnatomicoK(g, 372, 632, 0.78, tLocal, {
        bpm: pFall > 0.35 ? 82 : 48,
        brilloDorado: 0.2 + pFall * 0.8,
      });

      // Onda roja SOS antes del rescate
      if (pFall < 0.85) {
        const pSos = (tLocal * 2.2) % 1;
        g.strokeStyle = `rgba(255, 59, 92, ${(0.85 * (1 - pSos) * (1 - pFall)).toFixed(3)})`;
        g.lineWidth = 4;
        g.beginPath();
        g.arc(372, 632, 24 + pSos * 120, 0, Math.PI * 2);
        g.stroke();
        dibujarIconoAlerta(g, 372, 545, 24 * (1 - pFall), PALETA_K.rojoAlerta);
      }

      // Escuadrón de 16 células doradas descendiendo en picada hacia el corazón cuando falla!
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const dist = 250 * (1 - pFall * 0.82) + Math.sin(tLocal * 4 + i) * 10;
        const cx = 372 + Math.cos(ang) * dist;
        const cy = 632 + Math.sin(ang) * dist * 0.85;
        dibujarCelulaKurzgesagt(g, cx, cy, 5 + (i % 3) * 1.8, tLocal, { tipo: 'materna', fase: i });
      }

      if (pFall > 0.2) {
        dibujarChispasImpacto(g, 372, 632, lim((tLocal - (tFallar + 0.15)) / 0.75), PALETA_K.oro, 18, 144);
      }
      g.restore();

      dibujarECGVivo(
        g,
        105,
        905,
        510,
        42,
        tLocal,
        pFall > 0.35 ? 82 : 46,
        pFall > 0.35 ? PALETA_K.oro : PALETA_K.rojoAlerta,
        pDesp
      );
      dibujarCallout(
        g,
        418,
        610,
        515,
        495,
        pFall > 0.35 ? 'RESCATE ACTIVO' : 'ÓRGANO EN ALERTA',
        pFall > 0.35 ? PALETA_K.oro : PALETA_K.rojoAlerta,
        pDesp
      );
      g.restore();
    }

    fx.flash(progreso, { inicio: tDespiertan / ancla.duracion, duracion: 0.05 });
    fx.flash(progreso, { inicio: tFallar / ancla.duracion, duracion: 0.05 });

    ctx.hud.mostrarTitularPop('RESCATISTAS VIVOS', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('DESPIERTAN AL FALLAR', tLocal, tDespiertan, {
      fondo: PALETA.coral,
      color: '#FFFFFF',
      duracion: 2.6,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
