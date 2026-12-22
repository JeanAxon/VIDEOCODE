// beat_06 — Disparador #1: Dos rostros 40+ divididos (izq cepillando apurado 3x con encía roja vs der sonrisa sana 2x)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarRostro40, dibujarCepillo, dibujarEtiqueta, dibujarOndaChoque,
  ease, tramo, lim,
} from '../utileria/escenaDental.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('En cada casa hay dos bandos', 'dos bandos'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X6', sale: 'X1' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 606, acentoFondo: PALETA.dorado });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: PALETA.dorado,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.04,
    });

    const pIzq = tramo(t, 0.1, 0.55, ease.back);
    const pDer = tramo(t, tBomba - 0.55, tBomba, ease.back);
    const frotar = Math.sin(t * 14);

    conCamara(ch, cam, (c) => {
      // Lado izquierdo: rostro 40+ cepillándose apresurado tras cada comida (3x)
      c.save();
      c.beginPath(); c.rect(48, 345, 306, 470); c.clip();
      c.fillStyle = 'rgba(255, 89, 94, 0.12)';
      c.fillRect(48, 345, 306, 470);
      c.globalAlpha = lim(pIzq);
      dibujarRostro40(c, {
        x: 202, y: 600, escala: 0.92, t,
        expresion: 'tenso', espejo: false, enrojecerEncia: true, conEspuma: 0.85, colorCamisa: '#5C2434',
      });
      dibujarCepillo(c, {
        x: 228 + frotar * 16, y: 618, rotDeg: -10 + frotar * 4, flexCerda: -frotar * 10, escala: 0.68,
      });
      c.restore();

      // Lado derecho: rostro 40+ tranquilo con sonrisa sana (2x)
      c.save();
      c.beginPath(); c.rect(366, 345, 306, 470); c.clip();
      c.fillStyle = 'rgba(0, 245, 212, 0.10)';
      c.fillRect(366, 345, 306, 470);
      c.globalAlpha = lim(pDer);
      dibujarRostro40(c, {
        x: 518, y: 600, escala: 0.92, t,
        expresion: 'sonrisa', espejo: false, brilloDientes: 0.9, colorCamisa: '#145369',
      });
      c.restore();

      // Marco dividido limpio
      c.save();
      c.strokeStyle = 'rgba(255, 209, 102, 0.55)';
      c.lineWidth = 4;
      c.beginPath(); c.roundRect(48, 345, 624, 470, 28); c.stroke();
      c.beginPath(); c.moveTo(360, 345); c.lineTo(360, 815); c.stroke();
      c.restore();

      dibujarOndaChoque(c, { x: 360, y: 580, t, tImpacto: tBomba, color: PALETA.dorado, radioMax: 190 });
      dibujarEtiqueta(c, {
        x: 202, y: 382, texto: '3× TRAS COMER', ancho: 230, alto: 46, fs: 21,
        fondo: PALETA.coral, borde: PALETA.dorado, op: pIzq,
      });
      dibujarEtiqueta(c, {
        x: 518, y: 382, texto: '2× AL DÍA', ancho: 200, alto: 46, fs: 21,
        fondo: 'rgba(7,18,46,0.92)', borde: PALETA.turquesa, colorTexto: PALETA.turquesa, op: pDer,
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.15 });
  },
});
