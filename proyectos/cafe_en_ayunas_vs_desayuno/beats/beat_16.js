// beat_16 v2 — Cocina luminosa: teléfono compartiendo + UN SOLO envío dorado (sin loop % 1)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarTelefonoCompartir, dibujarEtiqueta, ease, tramo, lim,
} from '../utileria/escenaCafe.js';
import { resolverPlano, aplicarEncuadre, dibujarEscenarioCocina, flashCorteSeco } from '../utileria/escenariosCafe.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Compártelo antes de mañana', 'antes de mañana'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X3', sale: null },
  construir({ capas }) {
    return { esc: montarEscenarioCafe(capas, { semilla: 116, acentoFondo: PALETA.dorado }) };
  },
  render({ esc }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.48;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.dorado, intensidadCam: 0.65 });

    conCamara(ch, cam, (c) => {
      dibujarEscenarioCocina(c, { t, horaLuz: 0.9, mostrarCafetera: true });
      if (plano.indice === 0) {
        const eTel = tramo(plano.tPlano, 0, 0.55, ease.back);
        aplicarEncuadre(c, { x: 360, y: 585, zoom: 1.0 + plano.pPlano * 0.06 }, (cc) => {
          dibujarTelefonoCompartir(cc, { x: 345, y: 595, escala: 0.96 * eTel, t, progresoEnvio: 0.05 });
        });
        dibujarEtiqueta(c, {
          x: 360, y: 330, texto: 'AHORRA ACIDEZ Y BAJÓN', ancho: 295,
          fondo: 'rgba(18,90,78,0.92)', borde: PALETA.verdeVivo,
          op: tramo(plano.tPlano, 0.15, 0.48, ease.back),
        });
      } else {
        // Acción única de envío (sin loop % 1)
        const pEnvio = lim(plano.pPlano * 1.1);
        aplicarEncuadre(c, { x: 365, y: 585, zoom: 1.06 + plano.pPlano * 0.05 }, (cc) => {
          dibujarTelefonoCompartir(cc, { x: 345, y: 595, escala: 0.96, t, progresoEnvio: pEnvio });
        });
        dibujarEtiqueta(c, {
          x: 360, y: 330, texto: 'ENVÍALO ANTES DE MAÑANA', ancho: 305,
          fondo: 'rgba(18,90,78,0.94)', borde: PALETA.dorado,
          op: tramo(plano.tPlano, 0.06, 0.3, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.dorado);
      }
    });
  },
});
