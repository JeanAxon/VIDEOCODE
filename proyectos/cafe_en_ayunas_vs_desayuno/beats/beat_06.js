// beat_06 v2 — Sol subiendo en cocina (PG) → Gráfica viva de cortisol en lámina (PD)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarCurvaCortisol, dibujarRelojEditorial, dibujarEtiqueta, ease, tramo,
} from '../utileria/escenaCafe.js';
import {
  resolverPlano, aplicarEncuadre, dibujarEscenarioCocina,
  dibujarEscenarioLaminaMedica, flashCorteSeco,
} from '../utileria/escenariosCafe.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Tu despertador natural de cortisol', 'cortisol'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X1', sale: 'X2' },
  construir({ capas }) {
    return { esc: montarEscenarioCafe(capas, { semilla: 106, acentoFondo: PALETA.dorado }) };
  },
  render({ esc }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.36;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.dorado, intensidadCam: 0.7 });

    conCamara(ch, cam, (c) => {
      if (plano.indice === 0) {
        aplicarEncuadre(c, { x: 360, y: 560, zoom: 1.0 + plano.pPlano * 0.1 }, (cc) => {
          dibujarEscenarioCocina(cc, { t, horaLuz: 0.1 + plano.pPlano * 0.65, mostrarCafetera: true });
          dibujarRelojEditorial(cc, {
            x: 340, y: 530, r: 96, hora: 7, minuto: Math.round(plano.pPlano * 45),
            textoDigital: `+${Math.round(plano.pPlano * 45)} MIN`,
            colorAcento: PALETA.dorado, progresoAnillo: plano.pPlano * 0.75,
          });
        });
      } else {
        dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.dorado });
        const pCurva = tramo(plano.tPlano, 0.02, plano.durPlano * 0.85, ease.out);
        dibujarRelojEditorial(c, {
          x: 360, y: 382, r: 58, hora: 7, minuto: Math.round(pCurva * 45),
          textoDigital: `+${Math.round(pCurva * 45)} MIN`,
          colorAcento: PALETA.dorado, progresoAnillo: pCurva * 0.75,
        });
        dibujarCurvaCortisol(c, {
          x: 360, y: 655, ancho: 580, alto: 300, t, progreso: pCurva,
        });
        dibujarEtiqueta(c, {
          x: 265, y: 495, texto: 'PICO DE CORTISOL', ancho: 235,
          fondo: 'rgba(130,86,10,0.92)', borde: PALETA.dorado,
          op: tramo(plano.tPlano, 0.25, 0.55, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.dorado);
      }
    });
  },
});
