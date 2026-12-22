// beat_11 v2 — Cocina luminosa: entra agua y plato (PG) → Persona sonriendo con colchón protector (PM)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarVasoAgua, dibujarPlatoDesayuno, dibujarPersonaCorteMedico, dibujarEtiqueta, ease, tramo,
} from '../utileria/escenaCafe.js';
import { resolverPlano, aplicarEncuadre, dibujarEscenarioCocina, flashCorteSeco } from '../utileria/escenariosCafe.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Primero agua y comida sólida', 'comida sólida'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X2', sale: 'X3' },
  construir({ capas }) {
    return { esc: montarEscenarioCafe(capas, { semilla: 111, acentoFondo: PALETA.cian }) };
  },
  render({ esc }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.42;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.cian, intensidadCam: 0.7 });

    conCamara(ch, cam, (c) => {
      dibujarEscenarioCocina(c, { t, horaLuz: 0.65, mostrarCafetera: false });
      if (plano.indice === 0) {
        aplicarEncuadre(c, { x: 360, y: 615, zoom: 1.0 + plano.pPlano * 0.08 }, (cc) => {
          const eA = tramo(plano.tPlano, 0, 0.45, ease.back);
          const eP = tramo(plano.tPlano, 0.28, 0.78, ease.back);
          dibujarVasoAgua(cc, { x: 225, y: 615, escala: 1.08 * eA, t, nivel: 0.45 + plano.pPlano * 0.42 });
          dibujarPlatoDesayuno(cc, { x: 485, y: 665, escala: 1.0 * eP, t });
        });
        dibujarEtiqueta(c, {
          x: 225, y: 425, texto: '1. AGUA', ancho: 150, borde: PALETA.cian,
          op: tramo(plano.tPlano, 0.08, 0.35, ease.back),
        });
        dibujarEtiqueta(c, {
          x: 485, y: 425, texto: '2. COMIDA', ancho: 170, borde: PALETA.verdeVivo,
          op: tramo(plano.tPlano, 0.35, 0.65, ease.back),
        });
      } else {
        const pComida = tramo(plano.tPlano, 0.05, plano.durPlano * 0.8, ease.out);
        aplicarEncuadre(c, { x: 360, y: 605, zoom: 1.04 + plano.pPlano * 0.06 }, (cc) => {
          dibujarVasoAgua(cc, { x: 145, y: 505, escala: 0.86, t, nivel: 0.86 });
          dibujarPlatoDesayuno(cc, { x: 152, y: 710, escala: 0.78, t });
          dibujarPersonaCorteMedico(cc, {
            x: 455, y: 612, escala: 1.06, t,
            modo: 'calma', progresoGesto: tramo(plano.tPlano, 0, 0.45, ease.out),
            nivelAcido: 0.22, nivelComida: pComida * 0.9, nivelIrritacion: 0,
          });
        });
        dibujarEtiqueta(c, {
          x: 475, y: 356, texto: 'COLCHÓN PROTECTOR', ancho: 255,
          fondo: 'rgba(18,90,78,0.94)', borde: PALETA.verdeVivo,
          op: tramo(plano.tPlano, 0.08, 0.36, ease.back),
        });
        flashCorteSeco(c, plano.tPlano, PALETA.verdeVivo);
      }
    });
  },
});
