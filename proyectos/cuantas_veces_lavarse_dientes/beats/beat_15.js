// beat_15 — Sonrisa sana en gran primer plano (arcada brillante + encías firmes rosadas = protección por décadas)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarArcadaCompleta, dibujarEtiqueta, dibujarOndaChoque, ease, tramo, lim,
} from '../utileria/escenaDental.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Salva esmalte y encías hoy', 'hoy'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X4', sale: 'X6' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 1515, acentoFondo: PALETA.dorado });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: PALETA.dorado,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.055,
    });

    const pBrillo = tramo(t, 0.25, duracion - 0.3, ease.out);

    conCamara(ch, cam, (c) => {
      // Gran primer plano de sonrisa sana y luminosa (encías firmes + esmalte brillante)
      dibujarArcadaCompleta(c, {
        cx: 360, cy: 590, escala: 1.18, t,
        escudoFluor: 0.4 + pBrillo * 0.55,
        brillo: 1,
      });

      // Destellos de estrella dorados sobre el esmalte sano
      const estrellas = [
        [235, 535, 0], [450, 520, 1.4], [340, 650, 2.6], [485, 620, 3.8],
      ];
      for (const [sx, sy, fase] of estrellas) {
        const pul = 0.55 + Math.sin(t * 5.2 + fase) * 0.45;
        const r = 10 + pul * 10;
        c.save();
        c.translate(sx, sy);
        c.globalAlpha = pul * pBrillo;
        c.fillStyle = PALETA.dorado;
        c.shadowColor = PALETA.dorado;
        c.shadowBlur = 16;
        c.beginPath();
        c.moveTo(0, -r); c.lineTo(r * 0.28, -r * 0.28); c.lineTo(r, 0);
        c.lineTo(r * 0.28, r * 0.28); c.lineTo(0, r); c.lineTo(-r * 0.28, r * 0.28);
        c.lineTo(-r, 0); c.lineTo(-r * 0.28, -r * 0.28);
        c.closePath();
        c.fill();
        c.restore();
      }

      dibujarOndaChoque(c, { x: 360, y: 590, t, tImpacto: tBomba, color: PALETA.dorado, radioMax: 245 });
      dibujarEtiqueta(c, {
        x: 360, y: 356, texto: 'ESMALTE Y ENCÍAS SANAS', ancho: 360,
        borde: PALETA.dorado, colorTexto: PALETA.dorado,
        op: tramo(t, 0.15, 0.5, ease.back),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.14 });
  },
});
