// beat_07 v2 — Café sobre pico de cortisol: toma café (PM) → curva se dispara en rojo (PD)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarCurvaCortisol, dibujarTazaCafe, dibujarOndaChoque, dibujarEtiqueta,
  dibujarPersonaCorteMedico, ease, tramo,
} from '../utileria/escenaCafe.js';
import {
  resolverPlano, aplicarEncuadre, dibujarEscenarioCocina,
  dibujarEscenarioLaminaMedica, flashCorteSeco,
} from '../utileria/escenariosCafe.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Cafeína encima del pico nervioso', 'pico nervioso'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X2', sale: 'X3' },
  construir({ capas, ctx }) {
    return {
      esc: montarEscenarioCafe(capas, { semilla: 107, acentoFondo: PALETA.coral }),
      fx: crearFXPantalla(null, { ctx }),
    };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.36;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.coral, intensidadCam: 0.72 });

    conCamara(ch, cam, (c) => {
      if (plano.indice === 0) {
        aplicarEncuadre(c, { x: 360, y: 580, zoom: 1.0 + plano.pPlano * 0.1 }, (cc) => {
          dibujarEscenarioCocina(cc, { t, horaLuz: 0.75 });
          dibujarPersonaCorteMedico(cc, {
            x: 360, y: 612, escala: 1.05, t,
            modo: 'tomando_cafe', progresoGesto: plano.pPlano,
            nivelAcido: 0.35,
          });
        });
      } else {
        dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.coral });
        const pChoque = tramo(plano.tPlano, 0.05, plano.durPlano * 0.75, ease.out);
        dibujarOndaChoque(c, { x: 265, y: 500, t, tImpacto: tC1 + 0.1, color: PALETA.coral, radioMax: 190 });
        dibujarCurvaCortisol(c, {
          x: 360, y: 645, ancho: 575, alto: 325, t,
          progreso: 1, choqueCafeina: pChoque,
        });
        dibujarTazaCafe(c, {
          x: 260, y: 392 - (1 - pChoque) * 52,
          escala: 0.62, t, vapor: 0.85,
        });
        dibujarEtiqueta(c, {
          x: 495, y: 422, texto: 'TEMBLOR / ANSIEDAD', ancho: 248,
          fondo: 'rgba(130,22,32,0.92)', borde: PALETA.coral,
          op: tramo(plano.tPlano, 0.18, 0.48, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.coral);
      }
    });

    if (tBomba < duracion * 0.85) {
      const pf = tramo(t, tBomba, tBomba + 0.18, ease.out);
      if (pf > 0 && pf < 1) fx.flash(pf, { inicio: 0, duracion: 1, intensidad: 0.12 });
    }
  },
});
