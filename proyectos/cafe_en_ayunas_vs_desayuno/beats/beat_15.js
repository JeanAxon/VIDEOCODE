// beat_15 v2 — Encimera real de cocina: ritual 1. AGUA → 2. COMIDA → 3. CAFÉ en secuencia
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarVasoAgua, dibujarPlatoDesayuno, dibujarTazaCafe, dibujarEtiqueta,
  dibujarOndaChoque, ease, tramo,
} from '../utileria/escenaCafe.js';
import { resolverPlano, aplicarEncuadre, dibujarEscenarioCocina, flashCorteSeco } from '../utileria/escenariosCafe.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('El orden lo cambia todo', 'el orden'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X2', sale: 'X3' },
  construir({ capas, ctx }) {
    return {
      esc: montarEscenarioCafe(capas, { semilla: 115, acentoFondo: PALETA.verdeVivo }),
      fx: crearFXPantalla(null, { ctx }),
    };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.5;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.verdeVivo, intensidadCam: 0.65 });

    conCamara(ch, cam, (c) => {
      dibujarEscenarioCocina(c, { t, horaLuz: 0.85, mostrarCafetera: false });
      const p1 = tramo(t, 0.05, 0.48, ease.back);
      const p2 = tramo(t, 0.55, 1.05, ease.back);
      const p3 = tramo(t, 1.25, 1.85, ease.back);

      if (plano.indice === 0) {
        aplicarEncuadre(c, { x: 360, y: 590, zoom: 1.0 + plano.pPlano * 0.05 }, (cc) => {
          dibujarVasoAgua(cc, { x: 155, y: 615, escala: 0.9 * p1, t, op: p1 });
          dibujarEtiqueta(cc, { x: 155, y: 445, texto: '1. AGUA', ancho: 138, borde: PALETA.cian, op: p1 });
          dibujarPlatoDesayuno(cc, { x: 360, y: 625, escala: 0.78 * p2, t, op: p2 });
          dibujarEtiqueta(cc, { x: 360, y: 445, texto: '2. COMIDA', ancho: 158, borde: PALETA.verdeVivo, op: p2 });
          dibujarTazaCafe(cc, { x: 565, y: 615, escala: 0.72 * p3, t, op: p3 });
          dibujarEtiqueta(cc, { x: 565, y: 445, texto: '3. CAFÉ', ancho: 138, borde: PALETA.dorado, op: p3 });
        });
      } else {
        aplicarEncuadre(c, { x: 360, y: 595, zoom: 1.08 + plano.pPlano * 0.04 }, (cc) => {
          dibujarOndaChoque(cc, { x: 565, y: 615, t, tImpacto: tC1 + 0.1, color: PALETA.dorado, radioMax: 160 });
          cc.save();
          cc.strokeStyle = PALETA.dorado;
          cc.lineWidth = 4;
          cc.beginPath();
          cc.moveTo(235, 615); cc.lineTo(285, 615);
          cc.moveTo(435, 615); cc.lineTo(485, 615);
          cc.stroke();
          cc.restore();
          dibujarVasoAgua(cc, { x: 155, y: 615, escala: 0.9, t });
          dibujarEtiqueta(cc, { x: 155, y: 445, texto: '1. AGUA', ancho: 138, borde: PALETA.cian });
          dibujarPlatoDesayuno(cc, { x: 360, y: 625, escala: 0.78, t });
          dibujarEtiqueta(cc, { x: 360, y: 445, texto: '2. COMIDA', ancho: 158, borde: PALETA.verdeVivo });
          dibujarTazaCafe(cc, { x: 565, y: 615, escala: 0.72, t });
          dibujarEtiqueta(cc, { x: 565, y: 445, texto: '3. CAFÉ', ancho: 138, borde: PALETA.dorado });
        });
        dibujarEtiqueta(c, {
          x: 360, y: 780, texto: 'MISMO CAFÉ · OTRO RESULTADO', ancho: 360,
          fondo: 'rgba(18,90,78,0.92)', borde: PALETA.verdeVivo,
          op: tramo(plano.tPlano, 0.08, 0.35, ease.back),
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
