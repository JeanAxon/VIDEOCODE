// beat_14 v2 — Persona en cocina con gastritis (PM) → Enlace directo al reloj 7:00 AM (PG/PD)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarPersonaCorteMedico, dibujarRelojEditorial, dibujarEtiqueta, ease, tramo,
} from '../utileria/escenaCafe.js';
import {
  resolverPlano, aplicarEncuadre, dibujarEscenarioCocina,
  dibujarEscenarioLaminaMedica, flashCorteSeco,
} from '../utileria/escenariosCafe.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Si tienes gastritis o reflujo', 'gastritis'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X1', sale: 'X2' },
  construir({ capas }) {
    return { esc: montarEscenarioCafe(capas, { semilla: 114, acentoFondo: PALETA.coral }) };
  },
  render({ esc }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.42;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.coral, intensidadCam: 0.7 });
    const pAlerta = tramo(t, 0.15, duracion * 0.75, ease.out);

    conCamara(ch, cam, (c) => {
      if (plano.indice === 0) {
        aplicarEncuadre(c, { x: 360, y: 590, zoom: 1.02 + plano.pPlano * 0.08 }, (cc) => {
          dibujarEscenarioCocina(cc, { t, horaLuz: 0.3, tonoTarde: 0.4 });
          dibujarPersonaCorteMedico(cc, {
            x: 345, y: 615, escala: 1.06, t,
            modo: 'acidez', progresoGesto: tramo(plano.tPlano, 0, 0.45, ease.out),
            nivelAcido: 0.54, nivelIrritacion: 0.4 + pAlerta * 0.55,
            mostrarReflujo: pAlerta * 0.9,
          });
        });
      } else {
        dibujarEscenarioLaminaMedica(c, { t, colorAcento: PALETA.coral });
        const pReloj = tramo(plano.tPlano, 0.05, 0.4, ease.back);
        dibujarPersonaCorteMedico(c, {
          x: 245, y: 625, escala: 1.0, t,
          modo: 'acidez', progresoGesto: 1,
          nivelAcido: 0.58, nivelIrritacion: 0.95, mostrarReflujo: 0.95,
        });
        c.save();
        c.globalAlpha = pReloj;
        c.strokeStyle = PALETA.coral;
        c.lineWidth = 4;
        c.setLineDash([10, 8]);
        c.beginPath();
        c.moveTo(335, 640);
        c.lineTo(468, 560);
        c.stroke();
        c.restore();
        dibujarRelojEditorial(c, {
          x: 545, y: 545, r: 74, hora: 7, minuto: Math.floor(t * 2),
          textoDigital: '7:00 AM', colorAcento: PALETA.coral,
          progresoAnillo: 0.35 + plano.pPlano * 0.45, op: pReloj,
        });
        dibujarEtiqueta(c, {
          x: 545, y: 408, texto: 'HORA EXACTA', ancho: 192,
          fondo: 'rgba(128,22,34,0.92)', borde: PALETA.coral, op: pReloj,
        });
        dibujarEtiqueta(c, {
          x: 245, y: 360, texto: 'ARDOR TEMPRANO', ancho: 235,
          fondo: 'rgba(128,22,34,0.92)', borde: PALETA.coral, op: pReloj,
        });
        flashCorteSeco(c, plano.tPlano, PALETA.coral);
      }
    });
  },
});
