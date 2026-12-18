// beat_18 — «AUTOINMUNIDAD» · Lupa hipótesis científica -> dominó celular autoinmune -> cuerpo bajo fuego amigo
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
  dibujarLupaKurzgesagt,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_18;

export const beat18 = {
  id: 'beat_18',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tDisparar = 3.05; // "estas células podrían disparar enfermedades autoinmunes"
    const tSabotea = 5.55; // "donde el cuerpo se sabotea"

    const pDisp = entradaSalidaCubica(lim((tLocal - tDisparar) / 0.42));
    const pSab = entradaSalidaCubica(lim((tLocal - tSabotea) / 0.42));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('alerta');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame(tLocal < tDisparar ? 'laboratorio' : 'alerta_drama', tLocal, pSab * 0.85);

    // === PLANO 1 (0.00 -> 3.25 s): LUPA CIENTÍFICA INVESTIGANDO SOSPECHA SERIA ===
    const alphaP1 = 1 - suave(lim((tLocal - tDisparar) / 0.32));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 600, 480, tLocal, 'rgba(168, 85, 247, 0.11)', 7);

      const lx = 360 + Math.sin(tLocal * 1.4) * 28;
      const ly = 595 + Math.cos(tLocal * 1.2) * 18;
      dibujarLupaKurzgesagt(
        g,
        lx,
        ly,
        152 * rebotePop(lim(tLocal / 0.45)),
        tLocal,
        (gl, cx, cy, r) => {
          const gInt = gl.createRadialGradient(cx, cy, 10, cx, cy, r);
          gInt.addColorStop(0, '#3B0726');
          gInt.addColorStop(1, '#0F0A24');
          gl.fillStyle = gInt;
          gl.fillRect(cx - r, cy - r, r * 2, r * 2);

          dibujarCelulaKurzgesagt(gl, cx, cy, 46, tLocal, { tipo: 'materna', fase: 0 });
          for (let i = 0; i < 6; i++) {
            const ang = (i / 6) * Math.PI * 2 + tLocal * 1.1;
            dibujarCelulaKurzgesagt(gl, cx + Math.cos(ang) * 92, cy + Math.sin(ang) * 92, 16, tLocal, {
              tipo: 'eritrocito',
              fase: i,
            });
          }
        },
        { opacidad: 1, anguloMango: 0.78 }
      );

      dibujarCallout(g, lx + 115, ly - 105, 535, 405, 'EN INVESTIGACIÓN', PALETA_K.violetaClaro, lim((tLocal - 0.4) / 0.35));
      g.restore();
    }

    // === PLANO 2 (3.05 -> 5.75 s): REACCIÓN EN CADENA AUTOINMUNE ===
    const alphaP2 = pDisp * (1 - suave(lim((tLocal - tSabotea) / 0.32)));
    if (alphaP2 > 0.01) {
      g.save();
      g.globalAlpha = alphaP2;
      dibujarRayosLuz(g, 360, 605, 480, tLocal, 'rgba(255, 59, 92, 0.12)', 8);

      // Onda roja expansiva desde la célula disparadora central
      const uCad = suave(lim((tLocal - tDisparar) / 1.9));
      g.strokeStyle = 'rgba(255, 59, 92, 0.65)';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(360, 605, 36 + uCad * 215, 0, Math.PI * 2);
      g.stroke();

      dibujarCelulaKurzgesagt(g, 360, 605, 52, tLocal, { tipo: 'materna', fase: 0 });

      // 12 células inmunes encendiéndose en rojo en cadena alrededor
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const px = 360 + Math.cos(ang) * 185;
        const py = 605 + Math.sin(ang) * 185;
        const activa = uCad > i / 14;
        if (activa) {
          g.strokeStyle = 'rgba(255, 59, 92, 0.45)';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(360, 605);
          g.lineTo(px, py);
          g.stroke();
        }
        dibujarCelulaKurzgesagt(g, px, py, activa ? 22 : 14, tLocal, {
          tipo: activa ? 'eritrocito' : 'propia',
          fase: i,
        });
      }

      dibujarChispasImpacto(g, 360, 605, lim((tLocal - (tDisparar + 0.5)) / 0.8), PALETA_K.rojoAlerta, 18, 181);
      dibujarCallout(g, 465, 485, 530, 415, 'REACCIÓN EN CADENA', PALETA_K.rojoAlerta, alphaP2);
      g.restore();
    }

    // === PLANO 3 (5.55 -> 7.43 s): CUERPO ANATÓMICO BAJO "FUEGO AMIGO" INTERNO ===
    if (pSab > 0.01) {
      g.save();
      g.globalAlpha = pSab;
      const shake = Math.sin(tLocal * 54) * 5;
      g.translate(shake, 0);

      dibujarRayosLuz(g, 360, 620, 500, tLocal, 'rgba(255, 59, 92, 0.14)', 7);

      const sqS = squashStretch(tLocal, tSabotea, 0.4, 0.14);
      g.save();
      g.translate(360, 625);
      g.scale(sqS.sx, sqS.sy);
      dibujarCuerpoHumanoAnatomico(g, 0, 0, 1.12, tLocal, {
        opacidad: 0.95,
        mostrarOrganos: true,
        mostrarCostillas: true,
        mostrarVasos: true,
      });
      dibujarCorazonAnatomicoK(g, 12, -4, 0.76, tLocal, { bpm: 112, brilloDorado: 0.3 });
      g.restore();

      // Focos rojos parpadeando en varios órganos (fuego amigo!)
      const blancos = [[360, 415], [315, 610], [372, 625], [328, 725]];
      for (let i = 0; i < blancos.length; i++) {
        const [bx, by] = blancos[i];
        const pO = ((tLocal * 2.2 + i * 0.25) % 1);
        g.strokeStyle = `rgba(255, 59, 92, ${(1 - pO).toFixed(3)})`;
        g.lineWidth = 3.5;
        g.beginPath();
        g.arc(bx, by, 10 + pO * 44, 0, Math.PI * 2);
        g.stroke();
        dibujarIconoAlerta(g, bx, by, 16, PALETA_K.rojoAlerta);
      }

      dibujarECGVivo(g, 105, 905, 510, 44, tLocal, 112, PALETA_K.rojoAlerta, pSab);
      dibujarCallout(g, 415, 615, 520, 505, 'FUEGO AMIGO', PALETA_K.rojoAlerta, pSab);
      g.restore();
    }

    fx.flash(progreso, { inicio: tDisparar / ancla.duracion, duracion: 0.045 });
    if (pSab > 0) {
      fx.flash(progreso, { inicio: tSabotea / ancla.duracion, duracion: 0.055 });
      editorial.mostrarBordeForense(pSab * 0.88, tLocal);
    }

    ctx.hud.mostrarTitularPop('AUTOINMUNIDAD', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('FUEGO AMIGO', tLocal, tSabotea, {
      fondo: PALETA.rojo,
      color: '#FFFFFF',
      duracion: 2.0,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
