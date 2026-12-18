// beat_16 — «EL PRECIO OCULTO» · Milagro dorado -> balanza biológica inclinándose -> plano holandés precio oculto
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import { dibujarCorazonAnatomicoK } from '../utileria/anatomiaKurzgesagt.js';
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
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_16;

export const beat16 = {
  id: 'beat_16',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tBalanza = 2.08; // "pero en biología casi nunca existe un regalo tan grande"
    const tPrecio = 5.15; // "sin un precio oculto"

    const pBal = entradaSalidaCubica(lim((tLocal - tBalanza) / 0.45));
    const pPrec = entradaSalidaCubica(lim((tLocal - tPrecio) / 0.42));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('alerta');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, pPrec * 0.92);

    const shakeX = pPrec > 0 && tLocal < tPrecio + 0.34 ? Math.sin(tLocal * 72) * 9 * (1 - (tLocal - tPrecio) / 0.34) : 0;

    // === PLANO 1 (0.00 -> 2.28 s): MILAGRO DORADO CELESTIAL ===
    const alphaP1 = 1 - suave(lim((tLocal - tBalanza) / 0.32));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 600, 520, tLocal, 'rgba(255, 209, 102, 0.16)', 10);

      dibujarCorazonAnatomicoK(g, 360, 600, 1.55 * rebotePop(lim(tLocal / 0.45)), tLocal, {
        bpm: 74,
        brilloDorado: 1,
      });

      // Estrellas doradas girando alrededor
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + tLocal * 0.9;
        dibujarCelulaKurzgesagt(g, 360 + Math.cos(ang) * 165, 600 + Math.sin(ang) * 165, 4.8 + (i % 3) * 1.4, tLocal, {
          tipo: 'materna',
          fase: i,
        });
      }
      dibujarCallout(g, 435, 555, 510, 445, '¿MILAGRO PERFECTO?', PALETA_K.oro, lim((tLocal - 0.35) / 0.35));
      g.restore();
    }

    // === PLANO 2 & 3 (2.08 -> 6.93 s): BALANZA BIOLÓGICA QUE CAE HACIA EL PRECIO OCULTO EN PLANO HOLANDÉS ===
    if (pBal > 0.01) {
      g.save();
      g.globalAlpha = pBal;
      g.translate(360 + shakeX, 620);
      // Plano holandés sutil cuando cae el precio oculto!
      g.rotate((-2.6 * pPrec * Math.PI) / 180);
      g.translate(-360, -620);

      dibujarRayosLuz(
        g,
        360,
        600,
        500,
        tLocal,
        pPrec > 0.2 ? 'rgba(255, 59, 92, 0.13)' : 'rgba(255, 209, 102, 0.10)',
        8
      );

      // Pedestal de la balanza
      g.fillStyle = '#334155';
      g.strokeStyle = '#94A3B8';
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(344, 540, 32, 240, 10);
      g.fill();
      g.stroke();
      g.beginPath();
      g.roundRect(245, 765, 230, 26, 12);
      g.fill();
      g.stroke();

      // Barra pivotante: primero inclinada a la izquierda (REGALO -14°), luego cae bruscamente a la derecha (PRECIO +18°)!
      const angBarra = (-14 + pPrec * 32 + Math.sin(tLocal * 2.5) * 1.8) * (Math.PI / 180);
      const rBrazo = 205;
      const lx = 360 - Math.cos(angBarra) * rBrazo;
      const ly = 545 - Math.sin(angBarra) * rBrazo;
      const rx = 360 + Math.cos(angBarra) * rBrazo;
      const ry = 545 + Math.sin(angBarra) * rBrazo;

      g.strokeStyle = '#E2E8F0';
      g.lineWidth = 10;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(rx, ry);
      g.stroke();

      // Pivote dorado
      g.fillStyle = PALETA_K.oro;
      g.beginPath();
      g.arc(360, 545, 16, 0, Math.PI * 2);
      g.fill();

      // Platillo izquierdo: REGALO (célula dorada luminosa)
      g.strokeStyle = 'rgba(255, 209, 102, 0.65)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(lx - 45, ly + 85);
      g.moveTo(lx, ly);
      g.lineTo(lx + 45, ly + 85);
      g.stroke();
      g.fillStyle = '#F59E0B';
      g.beginPath();
      g.roundRect(lx - 65, ly + 85, 130, 18, 9);
      g.fill();
      dibujarCelulaKurzgesagt(g, lx, ly + 52, 34, tLocal, { tipo: 'materna', fase: 0 });
      g.fillStyle = PALETA_K.oro;
      g.font = '800 18px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('REGALO', lx, ly + 128);

      // Platillo derecho: PRECIO OCULTO (peso rojo de alerta cayendo con squash & stretch!)
      g.strokeStyle = 'rgba(255, 59, 92, 0.72)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(rx, ry);
      g.lineTo(rx - 45, ry + 85);
      g.moveTo(rx, ry);
      g.lineTo(rx + 45, ry + 85);
      g.stroke();
      g.fillStyle = PALETA_K.rojoAlerta;
      g.beginPath();
      g.roundRect(rx - 65, ry + 85, 130, 18, 9);
      g.fill();

      const sqP = squashStretch(tLocal, tPrecio, 0.42, 0.2);
      g.save();
      g.translate(rx, ry + 48);
      g.scale(sqP.sx, sqP.sy);
      dibujarIconoAlerta(g, 0, 0, 38 * Math.max(0.55, pPrec), PALETA_K.rojoAlerta);
      g.restore();

      g.fillStyle = PALETA_K.rojoAlerta;
      g.font = '900 18px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('PRECIO OCULTO', rx, ry + 128);

      if (pPrec > 0.05) {
        dibujarChispasImpacto(g, rx, ry + 55, lim((tLocal - tPrecio) / 0.72), PALETA_K.rojoAlerta, 20, 166);
      }
      g.restore();
    }

    if (pPrec > 0) {
      fx.flash(progreso, { inicio: tPrecio / ancla.duracion, duracion: 0.06 });
      editorial.mostrarBordeForense(pPrec * 0.85, tLocal);
    }

    ctx.hud.mostrarTitularPop('EL PRECIO OCULTO', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('PRECIO OCULTO', tLocal, tPrecio, {
      fondo: PALETA.rojo,
      color: '#FFFFFF',
      duracion: 2.2,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
