// beat_01 v2 — Cocina 7 AM (PG) → Persona tomando café (PM) → Corte médico del estómago (PD)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarPersonaCorteMedico, dibujarRelojEditorial, dibujarOndaChoque,
  dibujarEtiqueta, ease, tramo, lim,
} from '../utileria/escenaCafe.js';
import {
  resolverPlano, aplicarEncuadre, dibujarEscenarioCocina,
  dibujarEscenarioLaminaMedica, flashCorteSeco,
} from '../utileria/escenariosCafe.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Tu café en ayunas te cobra factura', 'en ayunas', { t0: 0, durEntrada: 0 }),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: null, sale: 'X1' },
  construir({ capas, ctx }) {
    return {
      esc: montarEscenarioCafe(capas, { semilla: 101, acentoFondo: PALETA.ambar }),
      fx: crearFXPantalla(null, { ctx }),
    };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const tC1 = Math.min(tBomba * 0.52, 1.55);
    const tC2 = Math.max(tC1 + 0.85, tBomba - 0.1);
    const plano = resolverPlano(t, [[0, tC1], [tC1, tC2], [tC2, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: plano.indice === 2 ? PALETA.coral : PALETA.ambar,
      intensidadCam: 0.75,
    });

    conCamara(ch, cam, (c) => {
      if (plano.indice === 0) {
        // PLANO 1 (PG): Cocina matutina 7:00 AM + persona acercándose
        const zoom = 1 + plano.pPlano * 0.08;
        aplicarEncuadre(c, { x: 360 + plano.pPlano * 18, y: 580, zoom }, (cc) => {
          dibujarEscenarioCocina(cc, { t, horaLuz: 0.15 + plano.pPlano * 0.15 });
          dibujarRelojEditorial(cc, {
            x: 168, y: 405, r: 54, hora: 7, minuto: Math.floor(t * 2),
            textoDigital: '7:00 AM', colorAcento: PALETA.dorado,
            progresoAnillo: 0.25 + plano.pPlano * 0.15,
          });
          dibujarPersonaCorteMedico(cc, {
            x: 390 - plano.pPlano * 14, y: 618, escala: 0.96, t,
            modo: 'tomando_cafe', progresoGesto: plano.pPlano * 0.6,
            nivelAcido: 0.2,
          });
        });
      } else if (plano.indice === 1) {
        // PLANO 2 (PM): Acercamiento al sorbo de café y caída por el esófago
        aplicarEncuadre(c, { x: 375, y: 560, zoom: 1.18 + plano.pPlano * 0.07 }, (cc) => {
          dibujarEscenarioCocina(cc, { t, horaLuz: 0.35, mostrarCafetera: false });
          dibujarPersonaCorteMedico(cc, {
            x: 375, y: 605, escala: 1.06, t,
            modo: 'tomando_cafe', progresoGesto: 0.6 + plano.pPlano * 0.4,
            nivelAcido: 0.22 + plano.pPlano * 0.22,
            mostrarGotas: lim(plano.pPlano * 1.15),
          });
        });
        dibujarEtiqueta(c, {
          x: 545, y: 378, texto: 'ESTÓMAGO VACÍO', ancho: 222,
          fondo: 'rgba(110,24,34,0.92)', borde: PALETA.coral,
          op: tramo(plano.tPlano, 0.08, 0.35, ease.back),
        });
        flashCorteSeco(c, plano.tPlano);
      } else {
        // PLANO 3 (PD): Lámina médica con impacto ácido y gesto de acidez
        const zoom = 1.16 + plano.pPlano * 0.06;
        dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.coral });
        aplicarEncuadre(c, { x: 360, y: 615, zoom }, (cc) => {
          dibujarOndaChoque(cc, { x: 360, y: 625, t, tImpacto: tC2 + 0.08, color: PALETA.coral, radioMax: 210 });
          dibujarPersonaCorteMedico(cc, {
            x: 360, y: 615, escala: 1.12, t,
            modo: 'acidez', progresoGesto: tramo(plano.tPlano, 0, 0.4, ease.out),
            nivelAcido: 0.44 + plano.pPlano * 0.26,
            nivelIrritacion: 0.35 + plano.pPlano * 0.65,
            mostrarReflujo: plano.pPlano * 0.75,
          });
        });
        dibujarEtiqueta(c, {
          x: 540, y: 360, texto: 'IMPACTO ÁCIDO', ancho: 215,
          fondo: 'rgba(128,22,34,0.94)', borde: PALETA.coral,
          op: tramo(plano.tPlano, 0.08, 0.32, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.coral);
      }
    });

    if (tBomba < duracion * 0.85) {
      const pf = tramo(t, tBomba, tBomba + 0.2, ease.out);
      if (pf > 0 && pf < 1) fx.flash(pf, { inicio: 0, duracion: 1, intensidad: 0.12 });
    }
  },
});
