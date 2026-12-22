// beat_13 — Creencia vs escudo: moléculas hexagonales de flúor sellando y endureciendo el cristal del diente
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarDienteEnEncia, dibujarEtiqueta, dibujarOndaChoque,
  ease, tramo, lim, mezcla,
} from '../utileria/escenaDental.js';

function dibujarHexagono(ctx, x, y, r, color, op) {
  if (op <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = lim(op);
  ctx.translate(x, y);
  ctx.fillStyle = `${color}33`;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('El flúor necesita quedarse', 'quedarse'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X2', sale: 'X3' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 1313, acentoFondo: PALETA.turquesa });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: PALETA.turquesa,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.045,
    });

    const pSello = tramo(t, tBomba - 0.4, duracion - 0.3, ease.out);

    conCamara(ch, cam, (c) => {
      dibujarDienteEnEncia(c, {
        cx: 360, cy: 600, escala: 0.94, t,
        corteRayosX: false,
        escudoFluor: pSello,
      });

      // Malla hexagonal de flúor acoplándose sobre la corona del diente
      const hexPuntos = [
        [300, 440], [360, 440], [420, 440],
        [270, 492], [330, 492], [390, 492], [450, 492],
        [300, 544], [360, 544], [420, 544],
      ];
      hexPuntos.forEach(([hx, hy], i) => {
        const pH = tramo(t, 0.35 + i * 0.16, 0.95 + i * 0.16, ease.back);
        const startY = hy - (1 - pH) * 110;
        dibujarHexagono(c, hx, startY, 26, i % 3 === 0 ? PALETA.dorado : PALETA.turquesa, pH);
      });

      dibujarOndaChoque(c, { x: 360, y: 495, t, tImpacto: tBomba, color: PALETA.turquesa, radioMax: 215 });

      dibujarEtiqueta(c, {
        x: 360, y: 336,
        texto: t < tBomba ? 'SIN ENJUAGUE = ESCUDO' : 'ESMALTE ENDURECIDO',
        ancho: 356,
        fondo: 'rgba(7,18,46,0.9)',
        borde: PALETA.turquesa,
        colorTexto: PALETA.dorado,
        op: tramo(t, 0.15, 0.5, ease.out),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.15 });
  },
});
