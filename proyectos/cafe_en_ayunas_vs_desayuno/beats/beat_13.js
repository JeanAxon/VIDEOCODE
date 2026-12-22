// beat_13 v2 — Lámina médica: vieja curva roja → nueva curva verde estable + energía pareja
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarCurvaCortisol, dibujarBateriaEnergia, dibujarEtiqueta, ease, tramo,
} from '../utileria/escenaCafe.js';
import { resolverPlano, aplicarEncuadre, dibujarEscenarioLaminaMedica, flashCorteSeco } from '../utileria/escenariosCafe.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('No dejes tu café favorito', 'favorito'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X4', sale: 'X1' },
  construir({ capas }) {
    return { esc: montarEscenarioCafe(capas, { semilla: 113, acentoFondo: PALETA.verdeVivo }) };
  },
  render({ esc }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.45;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.verdeVivo, intensidadCam: 0.65 });
    const pVerde = tramo(t, 0.25, duracion * 0.85, ease.out);

    conCamara(ch, cam, (c) => {
      dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.verdeVivo });
      if (plano.indice === 0) {
        aplicarEncuadre(c, { x: 360, y: 550, zoom: 1.0 + plano.pPlano * 0.06 }, (cc) => {
          dibujarCurvaCortisol(cc, {
            x: 360, y: 530, ancho: 565, alto: 300, t,
            progreso: 1, choqueCafeina: 0.85, curvaVerde: pVerde * 0.45,
          });
        });
        dibujarEtiqueta(c, {
          x: 360, y: 745, texto: 'ANTES: PICO Y BAJÓN', ancho: 270,
          fondo: 'rgba(130,22,32,0.92)', borde: PALETA.coral,
          op: tramo(plano.tPlano, 0.08, 0.35, ease.out),
        });
      } else {
        aplicarEncuadre(c, { x: 360, y: 575, zoom: 1.04 + plano.pPlano * 0.05 }, (cc) => {
          dibujarCurvaCortisol(cc, {
            x: 360, y: 505, ancho: 565, alto: 295, t,
            progreso: 1, choqueCafeina: 0.85, curvaVerde: pVerde,
          });
          dibujarBateriaEnergia(cc, {
            x: 215, y: 738, ancho: 118, alto: 128,
            nivel: 0.35 + pVerde * 0.55, t, etiqueta: 'ENERGÍA',
          });
        });
        dibujarEtiqueta(c, {
          x: 475, y: 735, texto: 'ESTABLE TODO EL DÍA', ancho: 270,
          fondo: 'rgba(18,90,78,0.92)', borde: PALETA.verdeVivo,
          op: tramo(plano.tPlano, 0.08, 0.35, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.verdeVivo);
      }
    });
  },
});
