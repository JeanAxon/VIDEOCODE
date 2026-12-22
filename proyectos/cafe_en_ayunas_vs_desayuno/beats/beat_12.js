// beat_12 v2 — Cocina soleada (+45 MIN) → Entra taza en armonía con curva verde
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarRelojEditorial, dibujarCurvaCortisol, dibujarTazaCafe, dibujarOndaChoque,
  dibujarEtiqueta, ease, tramo,
} from '../utileria/escenaCafe.js';
import {
  resolverPlano, aplicarEncuadre, dibujarEscenarioCocina,
  dibujarEscenarioLaminaMedica, flashCorteSeco,
} from '../utileria/escenariosCafe.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Espera unos 45 minutos', '45 minutos'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X3', sale: 'X4' },
  construir({ capas, ctx }) {
    return {
      esc: montarEscenarioCafe(capas, { semilla: 112, acentoFondo: PALETA.verdeVivo }),
      fx: crearFXPantalla(null, { ctx }),
    };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.42;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.verdeVivo, intensidadCam: 0.7 });

    conCamara(ch, cam, (c) => {
      if (plano.indice === 0) {
        aplicarEncuadre(c, { x: 360, y: 570, zoom: 1.0 + plano.pPlano * 0.08 }, (cc) => {
          dibujarEscenarioCocina(cc, { t, horaLuz: 0.25 + plano.pPlano * 0.7 });
          dibujarRelojEditorial(cc, {
            x: 340, y: 530, r: 92, hora: 7, minuto: Math.round(plano.pPlano * 45),
            textoDigital: `+${Math.round(plano.pPlano * 45)} MIN`,
            colorAcento: PALETA.verdeVivo, progresoAnillo: plano.pPlano * 0.75,
          });
        });
      } else {
        dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.verdeVivo });
        const pTaza = tramo(plano.tPlano, 0.05, 0.45, ease.back);
        dibujarOndaChoque(c, { x: 485, y: 405, t, tImpacto: tC1 + 0.12, color: PALETA.verdeVivo, radioMax: 175 });
        dibujarRelojEditorial(c, {
          x: 205, y: 400, r: 64, hora: 7, minuto: 45,
          textoDigital: '+45 MIN', colorAcento: PALETA.verdeVivo, progresoAnillo: 0.75,
        });
        dibujarTazaCafe(c, { x: 495, y: 405, escala: 0.74 * pTaza, t, op: pTaza });
        dibujarCurvaCortisol(c, {
          x: 360, y: 675, ancho: 565, alto: 270, t,
          progreso: 1, curvaVerde: tramo(plano.tPlano, 0.08, plano.durPlano * 0.85, ease.out),
        });
        dibujarEtiqueta(c, {
          x: 360, y: 515, texto: 'HORA IDEAL', ancho: 195,
          fondo: 'rgba(18,90,78,0.92)', borde: PALETA.verdeVivo, op: pTaza,
        });
        flashCorteSeco(c, plano.tPlano, PALETA.verdeVivo);
      }
    });

    if (tBomba < duracion * 0.85) {
      const pf = tramo(t, tBomba, tBomba + 0.18, ease.out);
      if (pf > 0 && pf < 1) fx.flash(pf, { inicio: 0, duracion: 1, intensidad: 0.1 });
    }
  },
});
