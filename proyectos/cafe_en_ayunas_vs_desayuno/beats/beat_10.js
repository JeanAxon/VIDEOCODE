// beat_10 v2 — Mesa de desayuno real: calendario 3 mañanas (PG) → checks en secuencia (PD)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarCalendarioPrueba, dibujarPlatoDesayuno, dibujarEtiqueta,
  dibujarBateriaEnergia, ease, tramo,
} from '../utileria/escenaCafe.js';
import { resolverPlano, aplicarEncuadre, dibujarEscenarioCocina, flashCorteSeco } from '../utileria/escenariosCafe.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Haz la prueba tres mañanas', 'tres mañanas'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X1', sale: 'X2' },
  construir({ capas }) {
    return { esc: montarEscenarioCafe(capas, { semilla: 110, acentoFondo: PALETA.verdeVivo }) };
  },
  render({ esc }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.55;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.verdeVivo, intensidadCam: 0.65 });
    const dias = tramo(t, 0.25, duracion * 0.78, ease.lineal) * 3;

    conCamara(ch, cam, (c) => {
      dibujarEscenarioCocina(c, { t, horaLuz: 0.65, mostrarCafetera: false });
      if (plano.indice === 0) {
        aplicarEncuadre(c, { x: 360, y: 585, zoom: 1.0 + plano.pPlano * 0.06 }, (cc) => {
          dibujarCalendarioPrueba(cc, { x: 360, y: 500, ancho: 545, alto: 245, marcados: dias, t });
          dibujarPlatoDesayuno(cc, { x: 245, y: 745, escala: 0.88, t });
        });
      } else {
        aplicarEncuadre(c, { x: 360, y: 585, zoom: 1.05 + plano.pPlano * 0.05 }, (cc) => {
          dibujarCalendarioPrueba(cc, { x: 360, y: 475, ancho: 545, alto: 240, marcados: 3, t });
          dibujarBateriaEnergia(cc, {
            x: 245, y: 725, ancho: 120, alto: 140,
            nivel: 0.4 + plano.pPlano * 0.48, t, etiqueta: '3:00 PM',
          });
        });
        dibujarEtiqueta(c, {
          x: 495, y: 725, texto: 'MIDE TU ENERGÍA', ancho: 240,
          fondo: 'rgba(18,90,78,0.92)', borde: PALETA.verdeVivo,
          op: tramo(plano.tPlano, 0.08, 0.35, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.verdeVivo);
      }
    });
  },
});
