// beat_22 — «ERES UN MOSAICO VIVO» · Silueta aislada rompiéndose -> mosaico celular multicolor (mamá/hijos/ancestros) -> escudo cálido
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import { dibujarCorazonAnatomicoK, dibujarCuerpoHumanoAnatomico } from '../utileria/anatomiaKurzgesagt.js';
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

const ancla = ANCLAS.beat_22;

export const beat22 = {
  id: 'beat_22',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tMosaico = 1.95; // "Eres un mosaico vivo de tu madre, tus hijos y tus ancestros"
    const tEscudo = 4.95; // "cuidándote en silencio"

    const pMos = entradaSalidaCubica(lim((tLocal - tMosaico) / 0.48));
    const pEsc = entradaSalidaCubica(lim((tLocal - tEscudo) / 0.45));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('macro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    dibujarRayosLuz(g, 360, 610, 520, tLocal, 'rgba(255, 209, 102, 0.14)', 10);

    const sq = squashStretch(tLocal, tMosaico, 0.45, 0.16);
    g.save();
    g.translate(360, 625);
    g.scale(sq.sx, sq.sy);
    g.translate(-360, -625);

    // Silueta humana anatómica central
    dibujarCuerpoHumanoAnatomico(g, 360, 625, 1.15 * rebotePop(lim(tLocal / 0.42)), tLocal, {
      opacidad: 1,
      mostrarOrganos: true,
      mostrarCostillas: true,
      mostrarVasos: true,
    });
    dibujarCorazonAnatomicoK(g, 372, 620, 0.78, tLocal, { bpm: 76, brilloDorado: 0.35 + pMos * 0.65 });

    // Antes de tMosaico: caja punteada fría "AISLADO" que explota en chispas al llegar tMosaico!
    if (pMos < 0.85) {
      g.save();
      g.globalAlpha = 1 - pMos;
      g.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      g.lineWidth = 3.5;
      g.setLineDash([12, 10]);
      g.beginPath();
      g.roundRect(165, 365, 390, 520, 28);
      g.stroke();
      g.setLineDash([]);
      g.restore();
    }

    // Mosaico hexagonal/celular vivo multicolor encajando sobre el cuerpo (oro=mamá, cian=hijos, violeta=ancestros)!
    if (pMos > 0.01) {
      const hexes = [];
      for (let i = 0; i < 36; i++) {
        const ang = (i / 36) * Math.PI * 2 + hash01(i * 5.3);
        const rad = 22 + hash01(i * 11.7) * 145;
        const hx = 360 + Math.cos(ang) * rad * 0.78;
        const hy = 615 + Math.sin(ang) * rad * 1.18;
        const tipo = i % 3 === 0 ? 'materna' : i % 3 === 1 ? 'propia' : 'gemela';
        hexes.push({ hx, hy, tipo, delay: (i % 6) * 0.08 });
      }

      for (let i = 0; i < hexes.length; i++) {
        const h = hexes[i];
        const ph = rebotePop(lim((tLocal - (tMosaico + h.delay)) / 0.42));
        if (ph <= 0.01) continue;
        // Tesela hexagonal brillante
        g.save();
        g.translate(h.hx, h.hy);
        g.scale(ph, ph);
        g.fillStyle =
          h.tipo === 'materna'
            ? 'rgba(255, 209, 102, 0.32)'
            : h.tipo === 'propia'
              ? 'rgba(0, 229, 255, 0.28)'
              : 'rgba(168, 85, 247, 0.30)';
        g.strokeStyle =
          h.tipo === 'materna' ? PALETA_K.oro : h.tipo === 'propia' ? PALETA_K.cian : PALETA_K.violetaClaro;
        g.lineWidth = 2;
        g.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = Math.cos(a) * 16;
          const py = Math.sin(a) * 16;
          if (k === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();

        dibujarCelulaKurzgesagt(g, h.hx, h.hy, 4.5 * ph, tLocal, { tipo: h.tipo, fase: i });
      }

      dibujarChispasImpacto(g, 360, 615, lim((tLocal - tMosaico) / 0.78), PALETA_K.oro, 22, 222);

      // Callouts sincronizados a cada miembro mencionado!
      dibujarCallout(g, 430, 500, 520, 410, 'TU MADRE', PALETA_K.oro, lim((tLocal - 2.65) / 0.35));
      dibujarCallout(g, 285, 615, 185, 520, 'TUS HIJOS', PALETA_K.cian, lim((tLocal - 3.5) / 0.35));
      dibujarCallout(g, 435, 725, 525, 795, 'TUS ANCESTROS', PALETA_K.violetaClaro, lim((tLocal - 4.35) / 0.35));
    }

    // Escudo cálido envolviendo el mosaico en tEscudo (4.95 s)
    if (pEsc > 0.01) {
      g.strokeStyle = PALETA_K.oro;
      g.lineWidth = 5;
      g.shadowColor = 'rgba(255, 209, 102, 0.75)';
      g.shadowBlur = 18;
      g.beginPath();
      g.arc(360, 620, 235 + Math.sin(tLocal * 4) * 5, 0, Math.PI * 2 * pEsc);
      g.stroke();
      g.shadowBlur = 0;
    }

    g.restore();

    fx.flash(progreso, { inicio: tMosaico / ancla.duracion, duracion: 0.05 });

    ctx.hud.mostrarTitularPop('ERES UN MOSAICO VIVO', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('MOSAICO VIVO', tLocal, tMosaico, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.8,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
