// beat_03 v2 — Persona en acidez (PM) → Close-up reflujo subiendo por esófago (PD) → Retroceso físico (PM)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarPersonaCorteMedico, dibujarEstomagoRayosX, dibujarOndaChoque,
  dibujarEtiqueta, ease, tramo,
} from '../utileria/escenaCafe.js';
import {
  resolverPlano, aplicarEncuadre, dibujarEscenarioCocina,
  dibujarEscenarioLaminaMedica, flashCorteSeco,
} from '../utileria/escenariosCafe.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Ardor y reflujo antes del mediodía', 'reflujo'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X2', sale: 'X3' },
  construir({ capas, ctx }) {
    return {
      esc: montarEscenarioCafe(capas, { semilla: 103, acentoFondo: PALETA.coral }),
      fx: crearFXPantalla(null, { ctx }),
    };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.36;
    const tC2 = duracion * 0.72;
    const plano = resolverPlano(t, [[0, tC1], [tC1, tC2], [tC2, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.coral, intensidadCam: 0.75 });

    conCamara(ch, cam, (c) => {
      if (plano.indice === 0) {
        // PLANO 1: Cocina matutina — se lleva la mano al pecho
        aplicarEncuadre(c, { x: 360, y: 585, zoom: 1.02 + plano.pPlano * 0.08 }, (cc) => {
          dibujarEscenarioCocina(cc, { t, horaLuz: 0.55, tonoTarde: 0.25 });
          dibujarPersonaCorteMedico(cc, {
            x: 360, y: 615, escala: 1.08, t,
            modo: 'acidez', progresoGesto: tramo(plano.tPlano, 0, 0.45, ease.out),
            nivelAcido: 0.58, nivelIrritacion: 0.45 + plano.pPlano * 0.35,
            mostrarReflujo: plano.pPlano * 0.6,
          });
        });
      } else if (plano.indice === 1) {
        // PLANO 2 (PD): Corte anatómico cerrado mostrando el reflujo subiendo
        dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.coral });
        aplicarEncuadre(c, { x: 360, y: 590, zoom: 1.06 + plano.pPlano * 0.1 }, (cc) => {
          dibujarOndaChoque(cc, { x: 360, y: 595, t, tImpacto: tC1 + 0.08, color: PALETA.coral, radioMax: 220 });
          dibujarEstomagoRayosX(cc, {
            x: 360, y: 625, escala: 1.36, t,
            nivelAcido: 0.68, nivelIrritacion: 0.78 + plano.pPlano * 0.22,
            mostrarReflujo: 0.95,
          });
        });
        dibujarEtiqueta(c, {
          x: 545, y: 365, texto: 'REFLUJO ACTIVO', ancho: 215,
          fondo: 'rgba(130,18,34,0.94)', borde: PALETA.coral,
          op: tramo(plano.tPlano, 0.06, 0.3, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.coral);
      } else {
        // PLANO 3: Plano abierto en cocina — molestia persistente
        aplicarEncuadre(c, { x: 350 - plano.pPlano * 16, y: 580, zoom: 1.12 - plano.pPlano * 0.08 }, (cc) => {
          dibujarEscenarioCocina(cc, { t, horaLuz: 0.7, tonoTarde: 0.35 });
          dibujarPersonaCorteMedico(cc, {
            x: 360, y: 618, escala: 1.06, t,
            modo: 'acidez', progresoGesto: 1,
            nivelAcido: 0.65, nivelIrritacion: 0.92,
            mostrarReflujo: 0.85,
          });
        });
        dibujarEtiqueta(c, {
          x: 175, y: 780, texto: 'MUCOSA IRRITADA', ancho: 230,
          fondo: 'rgba(110,20,30,0.92)', borde: PALETA.coral,
          op: tramo(plano.tPlano, 0.06, 0.32, ease.out),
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
