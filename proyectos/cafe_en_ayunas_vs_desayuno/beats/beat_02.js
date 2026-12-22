// beat_02 v2 — Cocina sin desayuno (PG) → Persona mirando estómago (PM) → Zoom cavidad ácida (PD)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarPersonaCorteMedico, dibujarEstomagoRayosX, dibujarGotaAcido,
  dibujarEtiqueta, dibujarOndaChoque, ease, tramo, lim,
} from '../utileria/escenaCafe.js';
import {
  resolverPlano, aplicarEncuadre, dibujarEscenarioCocina,
  dibujarEscenarioLaminaMedica, flashCorteSeco,
} from '../utileria/escenariosCafe.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Horas vacío y sin protección', 'sin protección'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X1', sale: 'X2' },
  construir({ capas }) {
    return { esc: montarEscenarioCafe(capas, { semilla: 102, acentoFondo: PALETA.naranja }) };
  },
  render({ esc }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.25;
    const tC2 = duracion * 0.45;
    const plano = resolverPlano(t, [[0, tC1], [tC1, tC2], [tC2, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.naranja, intensidadCam: 0.7 });

    conCamara(ch, cam, (c) => {
      if (plano.indice === 0) {
        // PLANO 1: Cocina temprana sin comida en mesa
        aplicarEncuadre(c, { x: 360, y: 585, zoom: 1.0 + plano.pPlano * 0.08 }, (cc) => {
          dibujarEscenarioCocina(cc, { t, horaLuz: 0.25 + plano.pPlano * 0.1 });
          dibujarPersonaCorteMedico(cc, {
            x: 375, y: 618, escala: 1.02, t,
            modo: 'curioso', progresoGesto: plano.pPlano,
            nivelAcido: 0.18 + plano.pPlano * 0.15,
          });
        });
        dibujarEtiqueta(c, {
          x: 158, y: 385, texto: '0 COMIDA', ancho: 162,
          borde: PALETA.dorado, op: tramo(plano.tPlano, 0.1, 0.38, ease.back),
        });
      } else if (plano.indice === 1) {
        // PLANO 2: Lámina médica — gota única descendiendo por el esófago interno
        dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.ambar });
        aplicarEncuadre(c, { x: 360, y: 605, zoom: 1.08 + plano.pPlano * 0.12 }, (cc) => {
          dibujarPersonaCorteMedico(cc, {
            x: 360, y: 610, escala: 1.12, t,
            modo: 'curioso', progresoGesto: 1,
            nivelAcido: 0.32 + plano.pPlano * 0.24,
            mostrarGotas: lim(plano.pPlano * 1.1),
          });
        });
        flashCorteSeco(c, plano.tPlano);
      } else {
        // PLANO 3 (PD): Close-up médico al interior del estómago subiendo de ácido
        dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.naranja });
        aplicarEncuadre(c, { x: 360, y: 615, zoom: 1.04 + plano.pPlano * 0.08 }, (cc) => {
          dibujarOndaChoque(cc, { x: 360, y: 625, t, tImpacto: tC2 + 0.1, color: PALETA.ambar, radioMax: 200 });
          dibujarEstomagoRayosX(cc, {
            x: 360, y: 620, escala: 1.32, t,
            nivelAcido: 0.45 + plano.pPlano * 0.32,
            nivelIrritacion: plano.pPlano * 0.55,
          });
          // Gota única entrando al fondo (sin bucle % 1)
          const pG = lim(plano.pPlano * 1.6);
          if (pG < 1) {
            dibujarGotaAcido(cc, { x: 338, y: 345 + Math.pow(pG, 1.5) * 235, r: 16, op: Math.sin(pG * Math.PI) });
          }
        });
        dibujarEtiqueta(c, {
          x: 545, y: 375, texto: '+ ÁCIDO ACTIVO', ancho: 215,
          fondo: 'rgba(130,52,10,0.92)', borde: PALETA.ambar,
          op: tramo(plano.tPlano, 0.06, 0.3, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.ambar);
      }
    });
  },
});
