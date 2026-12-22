// beat_04 v2 — Encimera real: NORMAL vs DECAF → ambas lanzan gota única de ácido (sin loop % 1)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarTazaCafe, dibujarGotaAcido, dibujarEtiqueta, dibujarOndaChoque,
  dibujarEstomagoRayosX, ease, tramo, lim,
} from '../utileria/escenaCafe.js';
import {
  resolverPlano, aplicarEncuadre, dibujarEscenarioCocina,
  dibujarEscenarioLaminaMedica, flashCorteSeco,
} from '../utileria/escenariosCafe.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('El descafeinado tampoco te salva', 'descafeinado'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X3', sale: 'X4' },
  construir({ capas, ctx }) {
    return {
      esc: montarEscenarioCafe(capas, { semilla: 104, acentoFondo: PALETA.ambar }),
      fx: crearFXPantalla(null, { ctx }),
    };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.44;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.ambar, intensidadCam: 0.7 });

    conCamara(ch, cam, (c) => {
      if (plano.indice === 0) {
        // PLANO 1: Encimera de cocina — entran dos tazas sobre la mesa de madera
        aplicarEncuadre(c, { x: 360, y: 585, zoom: 1.0 + plano.pPlano * 0.08 }, (cc) => {
          dibujarEscenarioCocina(cc, { t, horaLuz: 0.4, mostrarCafetera: false });
          const e1 = tramo(plano.tPlano, 0, 0.5, ease.back);
          const e2 = tramo(plano.tPlano, 0.25, 0.85, ease.back);
          dibujarTazaCafe(cc, { x: 205, y: 650, escala: 0.92 * e1, t, badge: 'NORMAL', badgeColor: PALETA.cafeClaro });
          dibujarTazaCafe(cc, { x: 515, y: 650, escala: 0.92 * e2, t, badge: 'DECAF', badgeColor: PALETA.coral });
        });
      } else {
        // PLANO 2: Corte médico dual — ambas tazas disparan UNA caída de ácido hacia dos estómagos
        dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.ambar });
        const pDrop = lim(plano.pPlano * 1.45);
        dibujarOndaChoque(c, { x: 205, y: 675, t, tImpacto: tC1 + 0.55, color: PALETA.ambar, radioMax: 120 });
        dibujarOndaChoque(c, { x: 515, y: 675, t, tImpacto: tC1 + 0.55, color: PALETA.coral, radioMax: 120 });

        dibujarTazaCafe(c, { x: 205, y: 455, escala: 0.72, t, badge: 'NORMAL', badgeColor: PALETA.cafeClaro });
        dibujarTazaCafe(c, { x: 515, y: 455, escala: 0.72, t, badge: 'DECAF', badgeColor: PALETA.coral });

        if (pDrop < 1) {
          const gy = 520 + Math.pow(pDrop, 1.55) * 145;
          dibujarGotaAcido(c, { x: 205, y: gy, r: 15, op: Math.sin(pDrop * Math.PI) });
          dibujarGotaAcido(c, { x: 515, y: gy, r: 15, op: Math.sin(pDrop * Math.PI) });
        }

        const irr = tramo(plano.pPlano, 0.35, 0.9, ease.out);
        dibujarEstomagoRayosX(c, { x: 205, y: 705, escala: 0.62, t, nivelAcido: 0.3 + irr * 0.38, nivelIrritacion: irr * 0.75 });
        dibujarEstomagoRayosX(c, { x: 515, y: 705, escala: 0.62, t, nivelAcido: 0.3 + irr * 0.38, nivelIrritacion: irr * 0.75 });

        dibujarEtiqueta(c, {
          x: 360, y: 345, texto: 'AMBAS ACTIVAN ÁCIDO', ancho: 300,
          fondo: 'rgba(130,28,28,0.94)', borde: PALETA.dorado,
          op: tramo(plano.tPlano, 0.12, 0.42, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.ambar);
      }
    });

    if (tBomba < duracion * 0.85) {
      const pf = tramo(t, tBomba, tBomba + 0.18, ease.out);
      if (pf > 0 && pf < 1) fx.flash(pf, { inicio: 0, duracion: 1, intensidad: 0.11 });
    }
  },
});
