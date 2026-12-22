// beat_10 — Tras el almuerzo: buche de agua pura neutralizando pH + espera de 30 min
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarDienteEnEncia, dibujarGota, dibujarRelojCircular, dibujarEtiqueta,
  dibujarOndaChoque, ease, tramo, lim, mezcla,
} from '../utileria/escenaDental.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Agua simple tras el almuerzo', 'Agua simple'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X4', sale: 'X6' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 1010, acentoFondo: PALETA.cian });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: PALETA.cian,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.04,
    });

    const pAgua = tramo(t, 0.45, tBomba + 1.2, ease.out);
    const phVal = mezcla(4.5, 7.0, pAgua).toFixed(1);

    conCamara(ch, cam, (c) => {
      dibujarDienteEnEncia(c, {
        cx: 360, cy: 625, escala: 0.86, t,
        corteRayosX: false,
        nivelAcido: 1 - pAgua,
        escudoFluor: pAgua * 0.55,
      });

      // Ola cristalina de agua envolviendo y lavando el ácido
      c.save();
      c.globalAlpha = 0.38 + Math.sin(t * 3.5) * 0.1;
      const gOla = c.createLinearGradient(120, 440, 600, 640);
      gOla.addColorStop(0, PALETA.turquesa);
      gOla.addColorStop(1, PALETA.cian);
      c.strokeStyle = gOla;
      c.lineWidth = 14;
      c.lineCap = 'round';
      c.beginPath();
      for (let x = 130; x <= 590; x += 18) {
        const y = 515 + Math.sin(x * 0.028 - t * 6.5) * 18;
        if (x === 130) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
      c.restore();

      // Gotas cristalinas de agua pura cayendo
      for (let i = 0; i < 4; i++) {
        const gt = (t * 0.9 + i * 0.25) % 1;
        dibujarGota(c, {
          x: 240 + i * 80,
          y: 340 + gt * 190,
          r: 14,
          stretch: 1.22,
          color1: '#FFFFFF',
          color2: PALETA.turquesa,
          color3: PALETA.cian,
          op: Math.sin(gt * Math.PI),
        });
      }

      dibujarOndaChoque(c, { x: 360, y: 520, t, tImpacto: tBomba, color: PALETA.turquesa, radioMax: 195 });

      dibujarEtiqueta(c, {
        x: 155, y: 400, texto: `pH ${phVal}`, ancho: 152,
        borde: pAgua > 0.6 ? PALETA.turquesa : PALETA.naranja,
        colorTexto: pAgua > 0.6 ? PALETA.turquesa : PALETA.dorado,
        op: tramo(t, 0.15, 0.5, ease.out),
      });
      dibujarRelojCircular(c, {
        x: 560, y: 405, r: 62, progreso: tramo(t, tBomba - 0.2, duracion - 0.2, ease.lineal),
        textoCentro: '30m', subtexto: 'ESPERA',
        colorArco: PALETA.turquesa, op: tramo(t, tBomba - 0.4, tBomba + 0.1, ease.back),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.14 });
  },
});
