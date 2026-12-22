// beat_07 — Arcada completa en primer plano con cepillo realizando barrido suave (2 veces · 2 minutos)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarArcadaCompleta, dibujarCepillo, dibujarRelojCircular, dibujarEtiqueta,
  dibujarOndaChoque, crearSplineC2, ease, tramo, lim,
} from '../utileria/escenaDental.js';

const splineBarridoSuave = crearSplineC2([
  [0.0, 240, 560],
  [0.25, 470, 550],
  [0.5, 250, 625],
  [0.75, 480, 620],
  [1.0, 355, 585],
]);

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Dos veces al día de dos minutos', 'Dos veces'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X1', sale: 'X2' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 707, acentoFondo: PALETA.turquesa });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: PALETA.turquesa,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.04,
    });

    const pCiclo = tramo(t, 0.2, duracion - 0.2, ease.lineal);
    const [cx, cy] = splineBarridoSuave(pCiclo);
    const flex = Math.sin(t * 7.5) * 6;

    conCamara(ch, cam, (c) => {
      // Boca/arcada abierta en primer plano recibiendo cepillado suave y uniforme
      dibujarArcadaCompleta(c, {
        cx: 360, cy: 610, escala: 1.04, t,
        escudoFluor: tramo(t, tBomba - 0.3, duracion - 0.3, ease.out) * 0.75,
        brillo: 0.85,
      });

      // Cepillo suave recorriendo toda la arcada
      dibujarCepillo(c, {
        x: cx, y: cy, rotDeg: -6 + Math.sin(t * 4) * 5, flexCerda: flex, escala: 0.88, colorMango: '#0EA5E9',
      });

      // Espuma limpia sutil alrededor del cabezal
      c.save();
      c.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 5; i++) {
        const bx = cx - 42 + i * 20;
        const by = cy + Math.sin(t * 6 + i) * 6;
        c.beginPath(); c.arc(bx, by, 7 + (i % 2) * 3, 0, Math.PI * 2); c.fill();
      }
      c.restore();

      dibujarOndaChoque(c, { x: 360, y: 610, t, tImpacto: tBomba, color: PALETA.turquesa, radioMax: 235 });
      dibujarEtiqueta(c, {
        x: 205, y: 365, texto: 'MAÑANA Y NOCHE', ancho: 256,
        borde: PALETA.dorado, op: tramo(t, 0.12, 0.45, ease.back),
      });
      dibujarRelojCircular(c, {
        x: 545, y: 368, r: 58, progreso: pCiclo,
        textoCentro: '2:00', subtexto: 'SUAVE',
        colorArco: PALETA.turquesa, op: tramo(t, 0.2, 0.55, ease.back),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.14 });
  },
});
