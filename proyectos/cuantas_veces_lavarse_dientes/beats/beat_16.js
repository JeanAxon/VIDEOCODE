// beat_16 — Cierre humano 40+: Retrato editorial de adulto 40+ sonriendo sano frente al espejo del baño
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarRostro40, dibujarEtiqueta, dibujarOndaChoque, ease, tramo, lim,
} from '../utileria/escenaDental.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Cada hábito diario cuenta', 'hábito diario'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X6', sale: null },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 1616, acentoFondo: PALETA.turquesa });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: PALETA.turquesa,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.045,
    });

    const pEnt = tramo(t, 0.08, 0.55, ease.back);

    conCamara(ch, cam, (c) => {
      // Retrato cálido y limpio de adulto 40+ sonriendo frente al espejo del baño
      dibujarRostro40(c, {
        x: 360, y: 590, escala: 0.96 + pEnt * 0.14, t,
        expresion: 'sonrisa', espejo: true, brilloDientes: 1, colorCamisa: '#0E4F6E',
      });

      // Estrellas de frescura alrededor de la sonrisa
      const pBr = tramo(t, 0.4, 1.0, ease.out);
      for (const [sx, sy, ph] of [[255, 615, 0], [465, 595, 1.7], [435, 665, 3.1]]) {
        const pul = 0.5 + Math.sin(t * 4.5 + ph) * 0.5;
        const r = 7 + pul * 7;
        c.save();
        c.translate(sx, sy);
        c.globalAlpha = pul * pBr;
        c.fillStyle = PALETA.dorado;
        c.beginPath();
        c.moveTo(0, -r); c.lineTo(r * 0.25, -r * 0.25); c.lineTo(r, 0);
        c.lineTo(r * 0.25, r * 0.25); c.lineTo(0, r); c.lineTo(-r * 0.25, r * 0.25);
        c.lineTo(-r, 0); c.lineTo(-r * 0.25, -r * 0.25);
        c.closePath();
        c.fill();
        c.restore();
      }

      dibujarOndaChoque(c, { x: 360, y: 590, t, tImpacto: tBomba, color: PALETA.turquesa, radioMax: 245 });
      dibujarEtiqueta(c, {
        x: 360, y: 342, texto: 'SALUD REAL · 40+', ancho: 274,
        borde: PALETA.dorado, colorTexto: PALETA.dorado,
        op: tramo(t, tBomba - 0.35, tBomba + 0.1, ease.back),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.24, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.14 });
  },
});
