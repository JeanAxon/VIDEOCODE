// beat_09 v2 — Oficina 2:00 PM (PG) → Presa de adenosina colapsando (PD) → Batería cayendo (PM)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarTrampaAdenosina, dibujarBateriaEnergia, dibujarRelojEditorial,
  dibujarOndaChoque, dibujarEtiqueta, ease, tramo,
} from '../utileria/escenaCafe.js';
import {
  resolverPlano, aplicarEncuadre, dibujarEscenarioOficina,
  dibujarEscenarioLaminaMedica, flashCorteSeco,
} from '../utileria/escenariosCafe.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('El bajón llega a las dos', 'a las dos'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X4', sale: 'X1' },
  construir({ capas, ctx }) {
    return {
      esc: montarEscenarioCafe(capas, { semilla: 109, acentoFondo: PALETA.coral }),
      fx: crearFXPantalla(null, { ctx }),
    };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.36;
    const tC2 = duracion * 0.68;
    const plano = resolverPlano(t, [[0, tC1], [tC1, tC2], [tC2, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.coral, intensidadCam: 0.72 });

    conCamara(ch, cam, (c) => {
      if (plano.indice === 0) {
        aplicarEncuadre(c, { x: 360, y: 585, zoom: 1.0 + plano.pPlano * 0.08 }, (cc) => {
          dibujarEscenarioOficina(cc, { t, cansancio: plano.pPlano * 0.6 });
          dibujarRelojEditorial(cc, {
            x: 340, y: 455, r: 78, hora: 2, minuto: 0,
            textoDigital: '2:00 PM', colorAcento: PALETA.coral,
            progresoAnillo: 0.35 + plano.pPlano * 0.45,
          });
          dibujarBateriaEnergia(cc, {
            x: 525, y: 655, ancho: 118, alto: 165,
            nivel: 0.75 - plano.pPlano * 0.25, t, etiqueta: 'TARDE',
          });
        });
      } else if (plano.indice === 1) {
        dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.coral });
        const pRot = tramo(plano.tPlano, 0.08, plano.durPlano * 0.85, ease.out);
        dibujarOndaChoque(c, { x: 360, y: 585, t, tImpacto: tC1 + 0.1, color: PALETA.coral, radioMax: 215 });
        dibujarTrampaAdenosina(c, { x: 360, y: 585, ancho: 540, alto: 310, t, acumulado: 1, rotura: pRot });
        dibujarEtiqueta(c, {
          x: 360, y: 365, texto: 'COLAPSO DEL MURO', ancho: 258,
          fondo: 'rgba(130,18,32,0.92)', borde: PALETA.coral,
          op: tramo(plano.tPlano, 0.06, 0.32, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.coral);
      } else {
        aplicarEncuadre(c, { x: 360, y: 585, zoom: 1.06 + plano.pPlano * 0.06 }, (cc) => {
          dibujarEscenarioOficina(cc, { t, cansancio: 0.9 });
          dibujarBateriaEnergia(cc, {
            x: 360, y: 565, ancho: 195, alto: 285,
            nivel: 0.48 - plano.pPlano * 0.34, t, etiqueta: '2:00 PM',
          });
        });
        dibujarEtiqueta(c, {
          x: 360, y: 330, texto: 'GOLPE DE FATIGA', ancho: 245,
          fondo: 'rgba(130,18,32,0.94)', borde: PALETA.coral,
          op: tramo(plano.tPlano, 0.06, 0.32, ease.back),
        });
        flashCorteSeco(c, plano.tPlano);
      }
    });

    if (tBomba < duracion * 0.85) {
      const pf = tramo(t, tBomba, tBomba + 0.2, ease.out);
      if (pf > 0 && pf < 1) fx.flash(pf, { inicio: 0, duracion: 1, intensidad: 0.13 });
    }
  },
});
