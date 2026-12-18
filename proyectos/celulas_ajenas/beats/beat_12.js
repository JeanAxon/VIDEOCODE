// beat_12 — «CIENCIA REAL» · Microscopio Univ. Washington -> escuadrón táctico en sangre -> rescate en herida tisular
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
  dibujarIconoAlerta,
  entradaSalidaCubica,
  hash01,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_12;

function dibujarMicroscopioKurzgesagt(g, cx, cy, escala, t) {
  g.save();
  g.translate(cx, cy);
  g.scale(escala, escala);

  // Haz de luz cian hacia la placa de Petri
  const gLuz = g.createLinearGradient(0, -10, 0, 95);
  gLuz.addColorStop(0, 'rgba(0, 229, 255, 0.55)');
  gLuz.addColorStop(1, 'rgba(0, 229, 255, 0.05)');
  g.fillStyle = gLuz;
  g.beginPath();
  g.moveTo(-18, -10);
  g.lineTo(18, -10);
  g.lineTo(54, 95);
  g.lineTo(-54, 95);
  g.closePath();
  g.fill();

  // Base del microscopio
  g.fillStyle = '#334155';
  g.strokeStyle = '#94A3B8';
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(-95, 118, 190, 28, 12);
  g.fill();
  g.stroke();

  // Brazo curvo
  g.strokeStyle = '#64748B';
  g.lineWidth = 22;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(58, 118);
  g.bezierCurveTo(105, 65, 102, -45, 22, -78);
  g.stroke();

  // Platina + placa de Petri iluminada
  g.fillStyle = '#1E293B';
  g.beginPath();
  g.roundRect(-72, 86, 132, 14, 6);
  g.fill();
  g.fillStyle = 'rgba(255, 209, 102, 0.35)';
  g.strokeStyle = PALETA_K.oro;
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(-6, 82, 46, 10, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();

  // Tubo óptico inclinado + ocular
  g.save();
  g.translate(4, -55);
  g.rotate(-0.24);
  g.fillStyle = '#E2E8F0';
  g.strokeStyle = '#475569';
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(-20, -82, 40, 124, 10);
  g.fill();
  g.stroke();
  // Ocular superior
  g.fillStyle = '#0F172A';
  g.beginPath();
  g.roundRect(-24, -102, 48, 22, 6);
  g.fill();
  // Lente objetivo inferior brillante
  g.fillStyle = PALETA_K.cian;
  g.beginPath();
  g.roundRect(-14, 42, 28, 18, 5);
  g.fill();
  g.restore();

  // Rueda de enfoque girando suavemente
  g.save();
  g.translate(72, 24);
  g.rotate(t * 2.2);
  g.fillStyle = PALETA_K.oro;
  g.beginPath();
  g.arc(0, 0, 18, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#1E293B';
  g.beginPath();
  g.arc(6, 0, 4, 0, Math.PI * 2);
  g.fill();
  g.restore();

  g.restore();
}

export const beat12 = {
  id: 'beat_12',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tEscuadron = 3.05; // "No son simples pasajeras" -> escuadrón táctico acelerando!
    const tHerida = 5.05; // "lo que hacen ante una herida parece imposible" -> herida tisular + rescate!

    const pEsc = entradaSalidaCubica(lim((tLocal - tEscuadron) / 0.42));
    const pHer = entradaSalidaCubica(lim((tLocal - tHerida) / 0.45));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('micro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const tema = tLocal < tEscuadron ? 'laboratorio' : tLocal < tHerida ? 'sangre_micro' : 'alerta_drama';
    const g = motor.iniciarFrame(tema, tLocal, 0);

    // === PLANO 1 (0.00 -> 3.25 s): MICROSCOPIO UNIV. DE WASHINGTON + VISTA AUMENTADA DE PETRI ===
    const alphaP1 = 1 - suave(lim((tLocal - tEscuadron) / 0.32));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 580, 480, tLocal, 'rgba(0, 229, 255, 0.10)', 7);

      const sqM = squashStretch(tLocal, 0.1, 0.45, 0.16);
      g.save();
      g.translate(230, 625);
      g.scale(sqM.sx, sqM.sy);
      dibujarMicroscopioKurzgesagt(g, 0, 0, 1.18 * rebotePop(lim(tLocal / 0.45)), tLocal);
      g.restore();

      // Vista circular ampliada de laboratorio a la derecha (células bajo el lente)
      const px = 525;
      const py = 545;
      g.save();
      g.beginPath();
      g.arc(px, py, 128, 0, Math.PI * 2);
      g.fillStyle = '#09142B';
      g.fill();
      g.clip();
      for (let i = 0; i < 16; i++) {
        const ax = px + Math.cos(tLocal * 1.4 + i * 1.7) * (22 + (i % 4) * 26);
        const ay = py + Math.sin(tLocal * 1.2 + i * 2.1) * (22 + (i % 4) * 26);
        dibujarCelulaKurzgesagt(g, ax, ay, 6 + (i % 3) * 2.4, tLocal, {
          tipo: i % 3 === 0 ? 'materna' : 'propia',
          fase: i,
        });
      }
      g.restore();
      g.strokeStyle = PALETA_K.cian;
      g.lineWidth = 6;
      g.beginPath();
      g.arc(px, py, 128, 0, Math.PI * 2);
      g.stroke();

      // Insignia científica limpia
      g.fillStyle = 'rgba(15, 23, 42, 0.9)';
      g.strokeStyle = PALETA_K.cian;
      g.lineWidth = 2.5;
      g.beginPath();
      g.roundRect(145, 818, 430, 48, 14);
      g.fill();
      g.stroke();
      g.fillStyle = PALETA_K.blanco;
      g.font = '800 18px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('UNIVERSIDAD DE WASHINGTON · VERIFICADO', 360, 842);
      g.restore();
    }

    // === PLANO 2 (3.05 -> 5.25 s): ESCUADRÓN TÁCTICO DE CÉLULAS DORADAS ACELERANDO EN TORRENTE ===
    const alphaP2 = pEsc * (1 - suave(lim((tLocal - tHerida) / 0.32)));
    if (alphaP2 > 0.01) {
      g.save();
      g.globalAlpha = alphaP2;

      // Líneas de velocidad cinematográficas (speed lines!)
      g.strokeStyle = 'rgba(255, 209, 102, 0.25)';
      g.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        const sy = 320 + i * 38;
        const sx = (((tLocal * 560 + i * 97) % 860) - 100);
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(sx + 85, sy);
        g.stroke();
      }

      // Escuadrón en formación V de 9 células madre doradas volando a toda velocidad hacia la derecha!
      const formacion = [
        [0, 0], [-65, -48], [-65, 48], [-130, -92], [-130, 0], [-130, 92], [-195, -52], [-195, 52], [-255, 0],
      ];
      const baseX = 240 + suave(lim((tLocal - tEscuadron) / 1.9)) * 310;
      for (let i = 0; i < formacion.length; i++) {
        const fxP = baseX + formacion[i][0];
        const fyP = 610 + formacion[i][1] + Math.sin(tLocal * 8 + i) * 7;
        // Estela dorada de propulsión
        const gEst = g.createLinearGradient(fxP - 95, fyP, fxP, fyP);
        gEst.addColorStop(0, 'rgba(255, 209, 102, 0)');
        gEst.addColorStop(1, 'rgba(255, 209, 102, 0.72)');
        g.strokeStyle = gEst;
        g.lineWidth = i === 0 ? 18 : 11;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(fxP - 95, fyP);
        g.lineTo(fxP, fyP);
        g.stroke();

        dibujarCelulaKurzgesagt(g, fxP, fyP, i === 0 ? 22 : 13, tLocal, { tipo: 'materna', fase: i });
      }

      dibujarCallout(g, baseX, 580, baseX - 30, 445, 'ESCUADRÓN DE RESCATE', PALETA_K.oro, alphaP2);
      g.restore();
    }

    // === PLANO 3 (5.05 -> 7.90 s): HERIDA TISULAR ABIERTA CON ALARMA SOS -> CONVERGENCIA DORADA ===
    if (pHer > 0.01) {
      g.save();
      g.globalAlpha = pHer;
      dibujarRayosLuz(g, 360, 610, 480, tLocal, 'rgba(255, 59, 92, 0.12)', 7);

      // Tejido celular con brecha / herida abierta al centro
      const pRep = suave(lim((tLocal - (tHerida + 0.55)) / 1.9));
      const anchoBrecha = 128 * (1 - pRep * 0.42);

      // Bloque izquierdo de tejido
      g.fillStyle = '#881337';
      g.strokeStyle = '#FB7185';
      g.lineWidth = 5;
      g.beginPath();
      g.roundRect(40, 465, 320 - anchoBrecha * 0.5, 290, 24);
      g.fill();
      g.stroke();

      // Bloque derecho de tejido
      g.beginPath();
      g.roundRect(360 + anchoBrecha * 0.5, 465, 320 - anchoBrecha * 0.5, 290, 24);
      g.fill();
      g.stroke();

      // Onda de alarma roja SOS desde la herida
      const pSos = (tLocal * 1.9) % 1;
      g.strokeStyle = `rgba(255, 59, 92, ${(0.8 * (1 - pSos)).toFixed(3)})`;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(360, 610, 26 + pSos * 165, 0, Math.PI * 2);
      g.stroke();

      // Micro-células doradas convergiendo desde todas direcciones hacia la brecha y tejiendo puentes de luz!
      for (let i = 0; i < 20; i++) {
        const ang = (i / 20) * Math.PI * 2;
        const dist = (260 - pRep * 205) + Math.sin(tLocal * 4 + i) * 14;
        const cx = 360 + Math.cos(ang) * dist;
        const cy = 610 + Math.sin(ang) * dist * 0.85;
        dibujarCelulaKurzgesagt(g, cx, cy, 5.5 + hash01(i * 3.1) * 3.5, tLocal, { tipo: 'materna', fase: i });
      }

      // Filamentos dorados cruzando la herida cuando llegan las células!
      if (pRep > 0.1) {
        g.strokeStyle = PALETA_K.oro;
        g.lineWidth = 3.5;
        for (let k = 0; k < 7; k++) {
          const yH = 495 + k * 38;
          g.beginPath();
          g.moveTo(360 - anchoBrecha * 0.5, yH);
          g.quadraticCurveTo(360, yH + Math.sin(tLocal * 5 + k) * 10, 360 + anchoBrecha * 0.5, yH);
          g.stroke();
        }
      }

      dibujarIconoAlerta(g, 360, 420, 26, PALETA_K.rojoAlerta);
      dibujarChispasImpacto(g, 360, 610, lim((tLocal - (tHerida + 0.6)) / 0.8), PALETA_K.oro, 18, 125);
      dibujarCallout(g, 360, 610, 485, 455, 'HERIDA -> RESCATE', PALETA_K.oro, pHer);
      g.restore();
    }

    fx.flash(progreso, { inicio: tEscuadron / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tHerida / ancla.duracion, duracion: 0.05 });

    ctx.hud.mostrarTitularPop('CIENCIA REAL', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('ANTE UNA HERIDA', tLocal, tHerida, {
      fondo: PALETA.coral,
      color: '#FFFFFF',
      duracion: 2.2,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
