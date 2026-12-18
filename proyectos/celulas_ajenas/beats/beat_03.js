// beat_03 — «ADN DE SU GEMELA» · Mazo judicial con anticipación -> zoom a ovarios -> lupa en arco -> fusión gemelar
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import { dibujarSistemaReproductorK } from '../utileria/anatomiaKurzgesagt.js';
import {
  dibujarCallout,
  dibujarChispasImpacto,
  dibujarMazoJudicial,
  dibujarRayosLuz,
  squashStretch,
} from '../utileria/cineKurzgesagt.js';
import {
  PALETA_K,
  dibujarCelulaKurzgesagt,
  dibujarHeliceADN,
  dibujarIconoAlerta,
  dibujarLupaKurzgesagt,
  dibujarPersonajeKurzgesagt,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_03;

export const beat03 = {
  id: 'beat_03',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tGolpeMazo = 0.85; // "acusaron"
    const tZoomUtero = 2.05; // "pero la verdad era increíble"
    const tLupa = 3.85; // "sus ovarios tenían el ADN"
    const tGemela = 5.35; // "de una gemela no nacida"

    const pAcusa = 1 - suave(lim((tLocal - tZoomUtero) / 0.5));
    const pUtero = entradaSalidaCubica(lim((tLocal - tZoomUtero) / 0.78));
    const pLupa = rebotePop(lim((tLocal - tLupa) / 0.56));
    const pGemela = entradaSalidaCubica(lim((tLocal - tGemela) / 0.82));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('micro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame(tLocal < tZoomUtero ? 'alerta_drama' : 'espacio_bio', tLocal, pAcusa * 0.55);

    // Micro-temblor al golpear el mazo judicial
    const shakeMazo =
      tLocal >= tGolpeMazo && tLocal < tGolpeMazo + 0.28
        ? Math.sin(tLocal * 75) * 7 * (1 - (tLocal - tGolpeMazo) / 0.28)
        : 0;

    // === PLANO 1 (0.00 -> 2.35 s): Sala judicial con foco volumétrico + mazo golpeando con anticipación ===
    if (pAcusa > 0.01) {
      g.save();
      g.globalAlpha = pAcusa;
      g.translate(shakeMazo, 0);

      // Foco cónico dramático desde arriba
      const gFoco = g.createLinearGradient(360, 240, 360, 930);
      gFoco.addColorStop(0, 'rgba(255, 94, 126, 0.36)');
      gFoco.addColorStop(1, 'rgba(255, 94, 126, 0)');
      g.fillStyle = gFoco;
      g.beginPath();
      g.moveTo(285, 240);
      g.lineTo(435, 240);
      g.lineTo(620, 930);
      g.lineTo(100, 930);
      g.closePath();
      g.fill();

      const sqLydia = squashStretch(tLocal, tGolpeMazo, 0.38, 0.14);
      g.save();
      g.translate(360, 680);
      g.scale(sqLydia.sx, sqLydia.sy);
      dibujarPersonajeKurzgesagt(g, {
        x: 0,
        y: 0,
        escala: 1.02 * rebotePop(lim(tLocal / 0.45)),
        t: tLocal,
        tipo: 'adulta',
        colorRopa: '#14B8A6',
        colorRopaSombra: '#0F766E',
        expresion: 'preocupada',
      });
      g.restore();

      // Mazo judicial animado a la derecha con anticipación y golpe real al decir "acusaron"
      dibujarMazoJudicial(g, 555, 510, 0.92, tLocal, tGolpeMazo);

      // Insignias de alerta orbitales a la izquierda
      for (let i = 0; i < 2; i++) {
        const ax = 155 + i * 38;
        const ay = 490 + i * 95 + Math.sin(tLocal * 3.5 + i) * 6;
        const escI = rebotePop(lim((tLocal - (0.35 + i * 0.25)) / 0.35));
        if (escI > 0.01) {
          g.save();
          g.translate(ax, ay);
          g.scale(escI, escI);
          dibujarIconoAlerta(g, 0, 0, 25, PALETA_K.rojoAlerta);
          g.restore();
        }
      }
      g.restore();
    }

    // === PLANO 2 (2.05 -> 6.93 s): Zoom cinematográfico al sistema reproductor + lupa en arco + ADN ===
    if (pUtero > 0.01) {
      g.save();
      g.globalAlpha = pUtero;

      dibujarRayosLuz(g, 360, 620, 480, tLocal, 'rgba(168, 85, 247, 0.09)', 7);

      const pZoomOvario = entradaSalidaCubica(lim((tLocal - tLupa) / 0.72));
      const escOrg = 0.74 + 0.56 * pUtero + pZoomOvario * 0.24;
      const orgX = 360 - pZoomOvario * 112;
      const orgY = 632 - pZoomOvario * 34;

      dibujarSistemaReproductorK(g, orgX, orgY, escOrg, tLocal, {
        opacidad: 1,
        resaltarOvarioDer: pZoomOvario,
      });

      // Callout anatómico antes de que entre la lupa
      if (tLocal > 2.45 && tLocal < tLupa + 0.3) {
        dibujarCallout(
          g,
          orgX + 114 * escOrg,
          orgY + 18 * escOrg,
          orgX + 145,
          orgY - 95,
          'OVARIO',
          PALETA_K.oro,
          1 - pZoomOvario
        );
      }

      // Micro-células doradas y violetas brillando alrededor del ovario derecho
      const ox = orgX + 114 * escOrg;
      const oy = orgY + 18 * escOrg;
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + tLocal * 0.95;
        const dist = 38 + (i % 4) * 16;
        dibujarCelulaKurzgesagt(g, ox + Math.cos(ang) * dist, oy + Math.sin(ang) * dist, 3.8 + (i % 3) * 1.3, tLocal, {
          tipo: i % 3 === 0 ? 'gemela' : 'materna',
          fase: i,
          opacidad: 0.45 + pZoomOvario * 0.5,
        });
      }

      // === LUPA VECTORIAL entrando en movimiento de ARCO (Principio de Arcos!) ===
      if (pLupa > 0.01) {
        const uArc = lim((tLocal - tLupa) / 0.56, 0, 1);
        const arcoY = -Math.sin(uArc * Math.PI) * 75; // trayectoria en arco elegante
        const lx = 438 - (1 - lim(pLupa, 0, 1)) * 135;
        const ly = 640 + (1 - lim(pLupa, 0, 1)) * 80 + arcoY;
        const radLupa = 148 * Math.min(1.06, pLupa);

        const pOnda = lim((tLocal - tLupa) / 0.68);
        if (pOnda < 1) {
          g.strokeStyle = `rgba(255, 209, 102, ${(1 - pOnda).toFixed(3)})`;
          g.lineWidth = 5;
          g.beginPath();
          g.arc(lx, ly, radLupa + pOnda * 95, 0, Math.PI * 2);
          g.stroke();
          dibujarChispasImpacto(g, lx, ly, pOnda, PALETA_K.oro, 14, 33);
        }

        dibujarLupaKurzgesagt(
          g,
          lx,
          ly,
          radLupa,
          tLocal,
          (gl, cx, cy, r) => {
            const gInt = gl.createRadialGradient(cx, cy, 10, cx, cy, r);
            gInt.addColorStop(0, '#3B185F');
            gInt.addColorStop(1, '#0F0A24');
            gl.fillStyle = gInt;
            gl.fillRect(cx - r, cy - r, r * 2, r * 2);

            for (let k = 0; k < 10; k++) {
              const ax = cx + Math.cos(tLocal * 1.3 + k * 1.7) * (r * 0.72);
              const ay = cy + Math.sin(tLocal * 0.95 + k * 2.1) * (r * 0.72);
              dibujarCelulaKurzgesagt(gl, ax, ay, 5 + (k % 3) * 1.6, tLocal, {
                tipo: k % 2 === 0 ? 'materna' : 'gemela',
                fase: k,
                opacidad: 0.75,
              });
            }

            dibujarHeliceADN(gl, cx, cy, 86, r * 1.56, tLocal, {
              colorA: PALETA_K.oro,
              colorB: PALETA_K.violetaClaro,
              pares: 12,
              velocidad: 3.6,
            });
          },
          { opacidad: lim(pLupa, 0, 1), anguloMango: 0.76 }
        );
      }

      // === FASE C: Fusión orbital de las dos gemelas (arriba-izquierda) con destello ===
      if (pGemela > 0.01) {
        g.save();
        g.globalAlpha = pGemela;
        const gx = 185;
        const gy = 398;
        const separacion = (1 - pGemela * 0.74) * 56;

        const aura = g.createRadialGradient(gx, gy, 10, gx, gy, 108);
        aura.addColorStop(0, 'rgba(255, 209, 102, 0.5)');
        aura.addColorStop(0.55, 'rgba(168, 85, 247, 0.25)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = aura;
        g.beginPath();
        g.arc(gx, gy, 108, 0, Math.PI * 2);
        g.fill();

        dibujarPersonajeKurzgesagt(g, {
          x: gx - separacion,
          y: gy + 18,
          escala: 0.36,
          t: tLocal,
          tipo: 'silueta_bio',
          opacidad: 0.92,
        });
        dibujarPersonajeKurzgesagt(g, {
          x: gx + separacion,
          y: gy + 18,
          escala: 0.36,
          t: tLocal + 0.6,
          tipo: 'mama_luz',
          opacidad: 0.94,
        });

        g.fillStyle = 'rgba(15, 23, 42, 0.88)';
        g.strokeStyle = PALETA_K.oro;
        g.lineWidth = 1.6;
        g.beginPath();
        g.roundRect(gx - 92, gy + 88, 184, 30, 10);
        g.fill();
        g.stroke();
        g.fillStyle = PALETA_K.oro;
        g.font = '800 13px "Segoe UI", system-ui, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('2 GEMELAS EN 1', gx, gy + 103);

        g.restore();
      }

      g.restore();
    }

    if (pLupa > 0) {
      fx.flash(progreso, { inicio: tLupa / ancla.duracion, duracion: 0.06 });
    }

    ctx.hud.mostrarTitularPop('ADN DE SU GEMELA', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('QUIMERA HUMANA', tLocal, tLupa, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.6,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
