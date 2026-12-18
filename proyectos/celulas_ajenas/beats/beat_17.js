// beat_17 — «SISTEMA EN ALARMA» · ADN distinto -> glóbulos blancos confundidos (?) -> batalla inmune con anticuerpos Y!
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
  dibujarHeliceADN,
  dibujarIconoAlerta,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_17;

/** Anticuerpo IgG en forma de Y estilo Kurzgesagt disparando hacia un objetivo. */
function dibujarAnticuerpoY(g, x, y, angulo, escala, color = PALETA_K.rojoAlerta) {
  g.save();
  g.translate(x, y);
  g.rotate(angulo);
  g.scale(escala, escala);
  g.strokeStyle = color;
  g.lineWidth = 6.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-18, 0);
  g.lineTo(4, 0);
  g.lineTo(18, -14);
  g.moveTo(4, 0);
  g.lineTo(18, 14);
  g.stroke();
  g.fillStyle = '#FFE4E6';
  g.beginPath();
  g.arc(18, -14, 4, 0, Math.PI * 2);
  g.arc(18, 14, 4, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export const beat17 = {
  id: 'beat_17',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tConfunden = 2.65; // "a veces confunden a tus defensas"
    const tAtaca = 4.95; // "tu sistema inmune entra en alarma y ataca"

    const pConf = entradaSalidaCubica(lim((tLocal - tConfunden) / 0.42));
    const pAtac = entradaSalidaCubica(lim((tLocal - tAtaca) / 0.42));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('alerta');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame(tLocal < tAtaca ? 'espacio_bio' : 'alerta_drama', tLocal, pAtac * 0.9);

    const shakeX = pAtac > 0 && tLocal < tAtaca + 0.4 ? Math.sin(tLocal * 78) * 10 * (1 - (tLocal - tAtaca) / 0.4) : 0;

    // === PLANO 1 (0.00 -> 2.85 s): DOS HÉLICES DE ADN DISTINTAS FRENTE A FRENTE ("ADN ≠") ===
    const alphaP1 = 1 - suave(lim((tLocal - tConfunden) / 0.32));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(56, 189, 248, 0.10)', 7);

      const pScan = lim(tLocal / 2.2);
      dibujarHeliceADN(g, 215, 610, 82, 320, tLocal, {
        colorA: PALETA_K.cian,
        colorB: '#93C5FD',
        pares: 12,
        velocidad: 3.1,
        progresoEscaner: pScan,
        errorEnBases: true,
      });
      dibujarHeliceADN(g, 505, 610, 82, 320, tLocal + 0.9, {
        colorA: PALETA_K.oro,
        colorB: '#FDE68A',
        pares: 12,
        velocidad: -3.1,
        progresoEscaner: pScan,
        errorEnBases: true,
      });

      // Símbolo ≠ brillante en medio
      g.fillStyle = PALETA_K.rojoAlerta;
      g.font = '900 72px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('≠', 360, 610);

      dibujarCallout(g, 215, 435, 130, 385, 'TU ADN', PALETA_K.cian, lim((tLocal - 0.25) / 0.3));
      dibujarCallout(g, 505, 435, 585, 385, 'ADN DISTINTO', PALETA_K.oro, lim((tLocal - 0.45) / 0.3));
      g.restore();
    }

    // === PLANO 2 (2.65 -> 5.15 s): GLÓBULOS BLANCOS ESCANEANDO CÉLULA DORADA CON SIGNOS "?" ===
    const alphaP2 = pConf * (1 - suave(lim((tLocal - tAtaca) / 0.3)));
    if (alphaP2 > 0.01) {
      g.save();
      g.globalAlpha = alphaP2;
      dibujarRayosLuz(g, 360, 605, 480, tLocal, 'rgba(0, 229, 255, 0.09)', 7);

      // Célula materna dorada al centro
      dibujarCelulaKurzgesagt(g, 360, 610, 68, tLocal, { tipo: 'materna', fase: 0 });

      // 4 glóbulos blancos (células defensivas azul-blanco) rodeándola con haz escáner y "?" arriba
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + 0.45 + Math.sin(tLocal * 2 + i) * 0.08;
        const gx = 360 + Math.cos(ang) * 190;
        const gy = 610 + Math.sin(ang) * 175;

        // Haz escáner apuntando a la célula dorada
        g.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        g.lineWidth = 14;
        g.beginPath();
        g.moveTo(gx, gy);
        g.lineTo(360, 610);
        g.stroke();

        dibujarCelulaKurzgesagt(g, gx, gy, 36, tLocal, { tipo: 'propia', fase: i * 1.5 });

        // Signo "?" flotando sobre cada defensa confundida
        g.fillStyle = PALETA_K.oro;
        g.font = '900 32px "Segoe UI", system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText('?', gx, gy - 50 + Math.sin(tLocal * 6 + i) * 5);
      }

      dibujarCallout(g, 515, 495, 535, 395, 'DEFENSAS CONFUNDIDAS', PALETA_K.cian, alphaP2);
      g.restore();
    }

    // === PLANO 3 (4.95 -> 8.10 s): ¡BATALLA INMUNE! ANTICUERPOS Y ATACANDO EN OLEADA CON PLANO HOLANDÉS ===
    if (pAtac > 0.01) {
      g.save();
      g.globalAlpha = pAtac;
      g.translate(360 + shakeX, 610);
      g.rotate((-2.8 * Math.PI) / 180);
      g.translate(-360, -610);

      dibujarRayosLuz(g, 360, 610, 520, tLocal, 'rgba(255, 59, 92, 0.16)', 9);

      // Onda roja de sirena pulsando continuamente
      const pSir = (tLocal * 2.4) % 1;
      g.strokeStyle = `rgba(255, 59, 92, ${(0.85 * (1 - pSir)).toFixed(3)})`;
      g.lineWidth = 6;
      g.beginPath();
      g.arc(360, 610, 48 + pSir * 240, 0, Math.PI * 2);
      g.stroke();

      // Célula dorada al centro resistiendo con squash & stretch por impactos!
      const sqHit = squashStretch(tLocal, tAtaca + 0.55, 0.4, 0.22);
      g.save();
      g.translate(360, 610);
      g.scale(sqHit.sx, sqHit.sy);
      dibujarCelulaKurzgesagt(g, 0, 0, 74, tLocal, { tipo: 'materna', fase: 0 });
      g.restore();

      // 14 anticuerpos carmesí en forma de Y atacando en oleada desde todos los ángulos!
      for (let i = 0; i < 14; i++) {
        const u = ((tLocal * 0.95 + i / 14) % 1 + 1) % 1;
        const ang = (i / 14) * Math.PI * 2 + 0.2;
        const dist = 310 - u * 215;
        const ax = 360 + Math.cos(ang) * dist;
        const ay = 610 + Math.sin(ang) * dist;
        dibujarAnticuerpoY(g, ax, ay, ang + Math.PI, 1.05, PALETA_K.rojoAlerta);
      }

      dibujarChispasImpacto(g, 360, 610, lim(((tLocal - tAtaca) * 1.4) % 1), PALETA_K.rojoAlerta, 18, 177);
      dibujarIconoAlerta(g, 360, 425, 32 * rebotePop(pAtac), PALETA_K.rojoAlerta);
      dibujarCallout(g, 435, 550, 515, 455, 'ATAQUE INMUNE', PALETA_K.rojoAlerta, pAtac);
      g.restore();
    }

    fx.flash(progreso, { inicio: tConfunden / ancla.duracion, duracion: 0.045 });
    if (pAtac > 0) {
      fx.flash(progreso, { inicio: tAtaca / ancla.duracion, duracion: 0.065 });
      editorial.mostrarBordeForense(pAtac * 0.92, tLocal);
    }

    ctx.hud.mostrarTitularPop('SISTEMA EN ALARMA', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('ALARMA Y ATAQUE', tLocal, tAtaca, {
      fondo: PALETA.rojo,
      color: '#FFFFFF',
      duracion: 2.6,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
