// beat_08 v2 — Lámina médica de adenosina: presión acumulándose detrás del muro de cafeína
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarTrampaAdenosina, dibujarEtiqueta, ease, tramo,
} from '../utileria/escenaCafe.js';
import { resolverPlano, aplicarEncuadre, dibujarEscenarioLaminaMedica, flashCorteSeco } from '../utileria/escenariosCafe.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('La cafeína tapa el cansancio', 'tapa'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X3', sale: 'X4' },
  construir({ capas }) {
    return { esc: montarEscenarioCafe(capas, { semilla: 108, acentoFondo: PALETA.adenosina }) };
  },
  render({ esc }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.48;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.adenosina, intensidadCam: 0.65 });
    const acum = 0.28 + tramo(t, 0.1, duracion * 0.9, ease.out) * 0.72;

    conCamara(ch, cam, (c) => {
      dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.adenosina });
      if (plano.indice === 0) {
        aplicarEncuadre(c, { x: 360, y: 585, zoom: 1.0 + plano.pPlano * 0.08 }, (cc) => {
          dibujarTrampaAdenosina(cc, { x: 360, y: 585, ancho: 565, alto: 320, t, acumulado: acum, rotura: 0 });
        });
        dibujarEtiqueta(c, {
          x: 185, y: 382, texto: 'ADENOSINA (SUEÑO)', ancho: 255,
          fondo: 'rgba(62,38,140,0.92)', borde: PALETA.adenosina,
          op: tramo(plano.tPlano, 0.1, 0.4, ease.back),
        });
      } else {
        aplicarEncuadre(c, { x: 430, y: 585, zoom: 1.18 + plano.pPlano * 0.06 }, (cc) => {
          dibujarTrampaAdenosina(cc, { x: 360, y: 585, ancho: 565, alto: 320, t, acumulado: 1, rotura: 0 });
        });
        dibujarEtiqueta(c, {
          x: 360, y: 360, texto: 'SOLO BLOQUEA LA SEÑAL', ancho: 285,
          borde: PALETA.dorado, op: tramo(plano.tPlano, 0.08, 0.35, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.adenosina);
      }
    });
  },
});
