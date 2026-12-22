// beat_12 — El flúor al desagüe: vaso de agua arrastrando partículas de flúor en espiral al lavabo
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarDienteEnEncia, dibujarEtiqueta, dibujarOndaChoque,
  ease, tramo, lim, mezcla,
} from '../utileria/escenaDental.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Tiras el flúor por el lavabo', 'flúor'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X1', sale: 'X2' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 1212, acentoFondo: PALETA.cian });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: PALETA.cian,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.04,
    });

    const pBarrido = tramo(t, 0.35, duracion - 0.3, ease.inOut);

    conCamara(ch, cam, (c) => {
      // Vaso inclinado arriba-izquierda vertiendo agua
      c.save();
      c.translate(185, 360);
      c.rotate(mezcla(0.15, 0.92, tramo(t, 0.1, 0.7, ease.out)));
      c.fillStyle = 'rgba(186, 230, 253, 0.28)';
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = 4;
      c.beginPath();
      c.roundRect(-38, -52, 76, 102, 12);
      c.fill();
      c.stroke();
      c.restore();

      // Chorro de agua cayendo sobre el diente y drenando al desagüe abajo
      c.save();
      const gCh = c.createLinearGradient(220, 380, 480, 790);
      gCh.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
      gCh.addColorStop(0.5, 'rgba(0, 245, 212, 0.65)');
      gCh.addColorStop(1, 'rgba(0, 119, 182, 0.85)');
      c.strokeStyle = gCh;
      c.lineWidth = 26 + Math.sin(t * 9) * 3;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(228, 385);
      c.quadraticCurveTo(360, 430, 390, 560);
      c.quadraticCurveTo(420, 690, 515, 760);
      c.stroke();
      c.restore();

      // Diente perdiendo su escudo turquesa de flúor
      dibujarDienteEnEncia(c, {
        cx: 320, cy: 585, escala: 0.72, t,
        corteRayosX: false,
        escudoFluor: Math.max(0, 1 - pBarrido * 1.15),
      });

      // Desagüe metálico abajo-derecha tragándose las partículas de flúor
      c.save();
      c.translate(520, 770);
      c.fillStyle = '#0F172A';
      c.strokeStyle = '#94A3B8';
      c.lineWidth = 5;
      c.beginPath();
      c.ellipse(0, 0, 72, 26, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      // Espiral de succión
      c.strokeStyle = PALETA.turquesa;
      c.lineWidth = 3;
      c.beginPath();
      for (let a = 0; a < 14; a++) {
        const ang = a * 0.65 + t * 6;
        const rad = 58 - a * 3.8;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * (rad * 0.34);
        if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.restore();

      // Partículas brillantes de flúor arrastradas por el agua hacia el desagüe
      for (let i = 0; i < 10; i++) {
        const pt = (t * 0.85 + i * 0.1) % 1;
        const fxX = mezcla(345, 520, pt) + Math.sin(pt * 12 + i) * 14;
        const fxY = mezcla(495, 768, Math.pow(pt, 1.3));
        c.save();
        c.globalAlpha = Math.sin(pt * Math.PI);
        c.fillStyle = PALETA.turquesa;
        c.shadowColor = PALETA.turquesa;
        c.shadowBlur = 12;
        c.beginPath();
        c.arc(fxX, fxY, 6, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      dibujarOndaChoque(c, { x: 520, y: 770, t, tImpacto: tBomba, color: PALETA.coral, radioMax: 165 });
      dibujarEtiqueta(c, {
        x: 520, y: 405, texto: 'FLÚOR PERDIDO', ancho: 220,
        fondo: PALETA.coral, borde: PALETA.dorado,
        op: tramo(t, tBomba - 0.3, tBomba + 0.1, ease.back),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.14 });
  },
});
