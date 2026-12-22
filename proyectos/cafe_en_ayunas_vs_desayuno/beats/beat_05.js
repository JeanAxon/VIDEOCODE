// beat_05 v2 — Dos bandos con escenarios divididos reales: Cocina vacía vs Mesa servida
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioCafe, conCamara,
  dibujarTazaCafe, dibujarPlatoDesayuno, dibujarEtiqueta, ease, tramo, rectRedondeado,
} from '../utileria/escenaCafe.js';
import { resolverPlano, dibujarEscenarioCocina, flashCorteSeco } from '../utileria/escenariosCafe.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Dos bandos en cada casa', 'dos bandos'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X4', sale: 'X1' },
  construir({ capas }) {
    return { esc: montarEscenarioCafe(capas, { semilla: 105, acentoFondo: PALETA.dorado }) };
  },
  render({ esc }, t, { tBomba, duracion }) {
    const tC1 = duracion * 0.45;
    const plano = resolverPlano(t, [[0, tC1], [tC1, duracion]]);
    const { ch, cam } = esc.actualizarBase(t, { tImpacto: tBomba, colorHalo: PALETA.dorado, intensidadCam: 0.65 });

    conCamara(ch, cam, (c) => {
      dibujarEscenarioCocina(c, { t, horaLuz: 0.45, mostrarCafetera: false });

      if (plano.indice === 0) {
        // PLANO 1: Entra el bando izquierdo (taza sola en ayunas)
        const eI = tramo(plano.tPlano, 0, 0.45, ease.back);
        c.save();
        rectRedondeado(c, 52, 345, 290, 445, 26);
        c.fillStyle = 'rgba(92,24,28,0.52)';
        c.fill();
        c.strokeStyle = PALETA.coral;
        c.lineWidth = 4;
        c.stroke();
        c.restore();
        dibujarTazaCafe(c, { x: 197, y: 565, escala: 0.92 * eI, t });
        dibujarEtiqueta(c, { x: 197, y: 400, texto: 'EN AYUNAS', ancho: 190, borde: PALETA.coral, op: eI });

        // Derecha todavía oscura/pendiente
        c.save();
        rectRedondeado(c, 378, 345, 290, 445, 26);
        c.fillStyle = 'rgba(20,24,22,0.45)';
        c.fill();
        c.strokeStyle = 'rgba(255,245,228,0.22)';
        c.lineWidth = 3;
        c.setLineDash([10, 10]);
        c.stroke();
        c.restore();
      } else {
        // PLANO 2: Aparece el bando derecho con desayuno sólido + VS central
        const eD = tramo(plano.tPlano, 0, 0.42, ease.back);
        c.save();
        rectRedondeado(c, 52, 345, 290, 445, 26);
        c.fillStyle = 'rgba(92,24,28,0.52)';
        c.fill();
        c.strokeStyle = PALETA.coral;
        c.lineWidth = 4;
        c.stroke();
        c.restore();

        c.save();
        rectRedondeado(c, 378, 345, 290, 445, 26);
        c.fillStyle = 'rgba(20,92,82,0.55)';
        c.fill();
        c.strokeStyle = PALETA.verdeVivo;
        c.lineWidth = 4;
        c.stroke();
        c.restore();

        dibujarTazaCafe(c, { x: 197, y: 565, escala: 0.88, t });
        dibujarEtiqueta(c, { x: 197, y: 400, texto: 'EN AYUNAS', ancho: 190, borde: PALETA.coral });

        dibujarPlatoDesayuno(c, { x: 523, y: 505, escala: 0.86 * eD, t });
        dibujarTazaCafe(c, { x: 523, y: 675, escala: 0.62 * eD, t });
        dibujarEtiqueta(c, { x: 523, y: 400, texto: 'CON COMIDA', ancho: 195, borde: PALETA.verdeVivo, op: eD });

        dibujarEtiqueta(c, {
          x: 360, y: 565, texto: 'VS', ancho: 84, alto: 58,
          fondo: PALETA.dorado, borde: PALETA.tinta, colorTexto: PALETA.tinta,
          op: eD, fs: 28,
        });
        flashCorteSeco(c, plano.tPlano);
      }
    });
  },
});
