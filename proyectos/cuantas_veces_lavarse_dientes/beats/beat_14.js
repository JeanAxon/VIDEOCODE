// beat_14 — La rutina exacta en vivo sobre boca y rostro: cepillo suave -> hilo entre piezas -> escupir espuma sin agua
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarArcadaCompleta, dibujarCepillo, dibujarRostro40, dibujarEtiqueta,
  dibujarOndaChoque, ease, tramo, lim, mezcla,
} from '../utileria/escenaDental.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('La rutina exacta en tu boca', 'rutina exacta'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X3', sale: 'X4' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 1414, acentoFondo: PALETA.turquesa });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: PALETA.turquesa,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.04,
    });

    const tPaso2 = duracion * 0.36;
    const tPaso3 = duracion * 0.66;

    conCamara(ch, cam, (c) => {
      if (t < tPaso3) {
        // Fases 1 y 2 sobre la arcada abierta real
        dibujarArcadaCompleta(c, {
          cx: 360, cy: 615, escala: 1.0, t,
          escudoFluor: t >= tPaso2 ? 0.5 : 0.2,
          brillo: 0.85,
        });

        if (t < tPaso2) {
          // Paso 1: Cepillo suave barriendo la arcada
          const osc = Math.sin(t * 7);
          dibujarCepillo(c, {
            x: 360 + osc * 95, y: 580, rotDeg: -8 + osc * 5, flexCerda: -osc * 7,
            escala: 0.86, colorMango: '#0EA5E9',
          });
          dibujarEtiqueta(c, {
            x: 360, y: 365, texto: '1 · CEPILLO SUAVE · 2× DÍA', ancho: 390,
            borde: PALETA.turquesa, op: tramo(t, 0.08, 0.35, ease.back),
          });
        } else {
          // Paso 2: Hilo dental turquesa entrando entre los dientes centrales
          const pH = tramo(t, tPaso2, tPaso3 - 0.15, ease.inOut);
          const hy = mezcla(495, 625, Math.sin(pH * Math.PI));
          c.save();
          c.strokeStyle = PALETA.turquesa;
          c.lineWidth = 6.5;
          c.shadowColor = PALETA.turquesa;
          c.shadowBlur = 18;
          c.beginPath();
          c.moveTo(155, hy - 32);
          c.quadraticCurveTo(360 + Math.sin(t * 14) * 5, hy, 565, hy - 32);
          c.stroke();
          c.restore();
          dibujarEtiqueta(c, {
            x: 360, y: 365, texto: '2 · HILO EN LA NOCHE', ancho: 330,
            borde: PALETA.dorado, colorTexto: PALETA.dorado,
            op: tramo(t, tPaso2, tPaso2 + 0.3, ease.back),
          });
        }
      } else {
        // Paso 3: Rostro escupiendo solo la espuma hacia el lavabo (sin vaso de agua)
        const pEsc = tramo(t, tPaso3, duracion - 0.2, ease.out);
        dibujarRostro40(c, {
          x: 345, y: 575, escala: 0.96, t,
          expresion: 'escupir', espejo: true, conEspuma: 1 - pEsc * 0.45, colorCamisa: '#145369',
        });
        // Gotas blancas de espuma saliendo hacia abajo (sin chorro de agua)
        c.save();
        c.fillStyle = '#FFFFFF';
        for (let i = 0; i < 6; i++) {
          const gt = ((t - tPaso3) * 1.4 + i * 0.18) % 1;
          const gx = 345 + (i - 2.5) * 8;
          const gy = 620 + gt * 165;
          c.globalAlpha = Math.sin(gt * Math.PI);
          c.beginPath(); c.arc(gx, gy, 7 + (i % 3) * 2.5, 0, Math.PI * 2); c.fill();
        }
        c.restore();
        dibujarEtiqueta(c, {
          x: 360, y: 340, texto: '3 · ESCUPIR SIN ENJUAGAR', ancho: 376,
          borde: '#4ADE80', colorTexto: '#4ADE80',
          op: tramo(t, tPaso3, tPaso3 + 0.3, ease.back),
        });
      }

      dibujarOndaChoque(c, { x: 360, y: 590, t, tImpacto: tBomba, color: PALETA.turquesa, radioMax: 230 });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.14 });
  },
});
