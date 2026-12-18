// beat_11 — «¿TE PROTEGEN?» · Signo ? gigante -> dial cronológico décadas -> split pasajeras vs escudo hexagonal activo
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
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_11;

function dibujarEscudoHexagonal(g, cx, cy, radio, t, color = PALETA_K.oro) {
  g.save();
  g.translate(cx, cy);
  const gEsc = g.createRadialGradient(0, 0, radio * 0.2, 0, 0, radio);
  gEsc.addColorStop(0, 'rgba(255, 209, 102, 0.22)');
  gEsc.addColorStop(0.7, 'rgba(255, 159, 28, 0.34)');
  gEsc.addColorStop(1, 'rgba(255, 209, 102, 0.85)');
  g.fillStyle = gEsc;
  g.strokeStyle = color;
  g.lineWidth = 6;
  g.shadowColor = color;
  g.shadowBlur = 18;
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 - Math.PI / 2 + Math.sin(t * 2) * 0.04;
    const px = Math.cos(ang) * radio;
    const py = Math.sin(ang) * radio;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
  g.fill();
  g.stroke();
  g.shadowBlur = 0;
  g.restore();
}

export const beat11 = {
  id: 'beat_11',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tDial = 2.55; // "si esas células de tu familia llevan décadas ahí dentro"
    const tSplit = 5.55; // "¿solo acompañan"
    const tEscudo = 6.75; // "o te están protegiendo?"

    const pDial = entradaSalidaCubica(lim((tLocal - tDial) / 0.45));
    const pSplit = entradaSalidaCubica(lim((tLocal - tSplit) / 0.42));
    const pEscudo = rebotePop(lim((tLocal - tEscudo) / 0.46));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('micro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    // === PLANO 1 (0.00 -> 2.75 s): SIGNO "?" GIGANTE KURZGESAGT CON ÓRBITAS CELULARES ===
    const alphaP1 = 1 - suave(lim((tLocal - tDial) / 0.32));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 600, 500, tLocal, 'rgba(0, 229, 255, 0.11)', 8);

      const sqQ = squashStretch(tLocal, 0.1, 0.5, 0.22);
      g.save();
      g.translate(360, 610 + Math.sin(tLocal * 3) * 8);
      g.scale(sqQ.sx * rebotePop(lim(tLocal / 0.45)), sqQ.sy * rebotePop(lim(tLocal / 0.45)));

      // Placa circular detrás del "?"
      const gCirc = g.createRadialGradient(-30, -40, 20, 0, 0, 155);
      gCirc.addColorStop(0, '#38BDF8');
      gCirc.addColorStop(0.6, '#1D4ED8');
      gCirc.addColorStop(1, '#1E1B4B');
      g.fillStyle = gCirc;
      g.strokeStyle = PALETA_K.oro;
      g.lineWidth = 6;
      g.beginPath();
      g.arc(0, 0, 145, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      g.fillStyle = PALETA_K.oro;
      g.font = '900 185px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('?', 0, 12);
      g.restore();

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + tLocal * 1.1;
        dibujarCelulaKurzgesagt(g, 360 + Math.cos(ang) * 205, 610 + Math.sin(ang) * 205, 5 + (i % 3) * 1.6, tLocal, {
          tipo: i % 2 === 0 ? 'materna' : 'propia',
          fase: i,
        });
      }
      g.restore();
    }

    // === PLANO 2 (2.55 -> 5.75 s): DIAL CRONOLÓGICO DE DÉCADAS GIRANDO ALREDEDOR DE CÉLULA ACTIVA ===
    const alphaP2 = pDial * (1 - suave(lim((tLocal - tSplit) / 0.32)));
    if (alphaP2 > 0.01) {
      g.save();
      g.globalAlpha = alphaP2;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(255, 209, 102, 0.10)', 8);

      const uDec = suave(lim((tLocal - tDial) / 2.6));
      const anios = Math.round(uDec * 50);

      // Dial cronológico circular con marcas de años
      g.save();
      g.translate(360, 605);
      g.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      g.lineWidth = 10;
      g.beginPath();
      g.arc(0, 0, 188, 0, Math.PI * 2);
      g.stroke();

      // Arco dorado llenándose con las décadas
      g.strokeStyle = PALETA_K.oro;
      g.lineWidth = 10;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(0, 0, 188, -Math.PI / 2, -Math.PI / 2 + uDec * Math.PI * 2);
      g.stroke();

      // Aguja rotando rápido
      g.rotate(tLocal * 4.5);
      g.strokeStyle = 'rgba(255, 243, 196, 0.65)';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -162);
      g.stroke();
      g.restore();

      // Célula familiar héroe en el centro intacta y alerta
      dibujarCelulaKurzgesagt(g, 360, 605, 76, tLocal, { tipo: 'materna', fase: 0 });
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 - tLocal * 0.7;
        dibujarCelulaKurzgesagt(g, 360 + Math.cos(ang) * 135, 605 + Math.sin(ang) * 135, 4.5, tLocal, {
          tipo: 'propia',
          fase: i,
        });
      }

      g.fillStyle = PALETA_K.oro;
      g.font = '900 38px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(`${anios} AÑOS ACTIVAS`, 360, 855);
      g.restore();
    }

    // === PLANO 3 & 4 (5.55 -> 8.30 s): SPLIT "¿SOLO ACOMPAÑAN" vs "O TE ESTÁN PROTEGIENDO?" (ESCUDO HEXAGONAL!) ===
    if (pSplit > 0.01) {
      g.save();
      g.globalAlpha = pSplit;

      // Cuando entra tEscudo (6.75 s), el lado derecho (ESCUDO) domina y explota al centro!
      const pDom = entradaSalidaCubica(lim((tLocal - tEscudo) / 0.45));

      // Mitad izquierda pasiva (se apaga y se corre cuando explota el escudo!)
      if (pDom < 0.95) {
        g.save();
        g.globalAlpha = 1 - pDom;
        g.fillStyle = 'rgba(15, 23, 42, 0.55)';
        g.fillRect(40, 380, 305, 470);
        dibujarCelulaKurzgesagt(g, 192, 590 + Math.sin(tLocal * 2) * 14, 52, tLocal, { tipo: 'propia', fase: 1 });
        g.fillStyle = '#94A3B8';
        g.font = '800 22px "Segoe UI", system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText('¿SOLO PASAJERAS?', 192, 745);
        g.restore();
      }

      // Lado derecho / Centro héroe: CÉLULA CON ESCUDO HEXAGONAL DORADO ACTIVO!
      const ex = 528 - pDom * 168;
      const ey = 605;
      const escEscudo = 0.72 + pDom * 0.52;

      dibujarRayosLuz(g, ex, ey, 480, tLocal, 'rgba(255, 209, 102, 0.15)', 8);

      const sqE = squashStretch(tLocal, tEscudo, 0.45, 0.2);
      g.save();
      g.translate(ex, ey);
      g.scale(escEscudo * sqE.sx, escEscudo * sqE.sy);
      dibujarEscudoHexagonal(g, 0, 0, 142 * Math.max(0.4, pEscudo), tLocal, PALETA_K.oro);
      dibujarCelulaKurzgesagt(g, 0, 0, 62, tLocal, { tipo: 'materna', fase: 0 });
      g.restore();

      if (pEscudo > 0.05) {
        dibujarChispasImpacto(g, ex, ey, lim((tLocal - tEscudo) / 0.72), PALETA_K.oro, 22, 118);
        dibujarCallout(g, ex + 95, ey - 95, ex + 130, ey - 165, 'ESCUDO ACTIVO', PALETA_K.oro, lim(pEscudo, 0, 1));
      }
      g.restore();
    }

    fx.flash(progreso, { inicio: tDial / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tEscudo / ancla.duracion, duracion: 0.06 });

    ctx.hud.mostrarTitularPop('¿TE PROTEGEN?', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('¿ESCUDO ACTIVO?', tLocal, tEscudo, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.0,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
