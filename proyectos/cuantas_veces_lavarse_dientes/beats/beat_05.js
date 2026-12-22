// beat_05 — Retracción gingival panorámica: arcada de 3 dientes + línea de encía descendiendo + regla mm
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarEtiqueta, dibujarOndaChoque, ease, tramo, lim, mezcla,
} from '../utileria/escenaDental.js';

function dibujarDienteArcada(ctx, { x, y, ancho = 112, alto = 210, cuelloExpuesto = 0 }) {
  ctx.save();
  ctx.translate(x, y);
  // Raíz/cuello amarillento sensible que aparece cuando baja la encía
  if (cuelloExpuesto > 1) {
    const gCuello = ctx.createLinearGradient(0, alto * 0.4, 0, alto);
    gCuello.addColorStop(0, '#FDE68A');
    gCuello.addColorStop(1, '#F59E0B');
    ctx.fillStyle = gCuello;
    ctx.strokeStyle = PALETA.tinta;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-ancho * 0.42, alto * 0.3, ancho * 0.84, alto * 0.72, 24);
    ctx.fill();
    ctx.stroke();
  }
  // Corona blanca perlada
  const gCor = ctx.createLinearGradient(-ancho / 2, 0, ancho / 2, alto * 0.72);
  gCor.addColorStop(0, '#FFFFFF');
  gCor.addColorStop(0.55, '#E6F8FF');
  gCor.addColorStop(1, '#9DD5F2');
  ctx.fillStyle = gCor;
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.roundRect(-ancho / 2, 0, ancho, alto * 0.72, [28, 28, 22, 22]);
  ctx.fill();
  ctx.stroke();
  // Brillo especular vertical
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ancho * 0.24, 24);
  ctx.lineTo(ancho * 0.2, alto * 0.52);
  ctx.stroke();
  ctx.restore();
}

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Empuja tus encías hacia atrás', 'encías'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X4', sale: 'X6' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 505, acentoFondo: PALETA.coral });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: PALETA.coral,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.04,
    });

    const pRet = tramo(t, 0.35, duracion - 0.35, ease.inOut);
    const mmRet = (pRet * 3.2).toFixed(1);
    const bajaDer = pRet * 58;

    conCamara(ch, cam, (c) => {
      // Marco clínico horizontal tipo escáner dental (muy distinto a beat_01)
      c.save();
      c.fillStyle = 'rgba(7, 18, 46, 0.72)';
      c.strokeStyle = 'rgba(255, 117, 143, 0.45)';
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(62, 385, 596, 420, 32);
      c.fill();
      c.stroke();

      // Clip interior del escáner
      c.beginPath();
      c.roundRect(66, 389, 588, 412, 28);
      c.clip();

      // 3 dientes en fila (izq sano, centro retrayéndose, der muy retraído)
      dibujarDienteArcada(c, { x: 185, y: 455, ancho: 112, alto: 220, cuelloExpuesto: 0 });
      dibujarDienteArcada(c, { x: 335, y: 455, ancho: 116, alto: 220, cuelloExpuesto: bajaDer * 0.65 });
      dibujarDienteArcada(c, { x: 488, y: 455, ancho: 112, alto: 220, cuelloExpuesto: bajaDer });

      // Línea punteada de nivel sano original de encía
      c.strokeStyle = PALETA.turquesa;
      c.lineWidth = 3;
      c.setLineDash([8, 7]);
      c.beginPath();
      c.moveTo(80, 610);
      c.lineTo(640, 610);
      c.stroke();
      c.setLineDash([]);

      // Encía panorámica con caída progresiva de izquierda (sana) a derecha (retraída)
      const gEnc = c.createLinearGradient(0, 600, 0, 815);
      gEnc.addColorStop(0, '#FF758F');
      gEnc.addColorStop(0.45, '#E63962');
      gEnc.addColorStop(1, '#7A1536');
      c.fillStyle = gEnc;
      c.strokeStyle = '#590D22';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(62, 620);
      c.quadraticCurveTo(185, 596, 256, 612);
      c.quadraticCurveTo(335, 608 + bajaDer * 0.65, 410, 618 + bajaDer * 0.78);
      c.quadraticCurveTo(488, 612 + bajaDer, 658, 636 + bajaDer * 0.85);
      c.lineTo(658, 820);
      c.lineTo(62, 820);
      c.closePath();
      c.fill();
      c.stroke();

      // Brillo húmedo sobre borde gingival
      c.strokeStyle = 'rgba(255, 194, 209, 0.72)';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(76, 630);
      c.quadraticCurveTo(185, 608, 256, 624);
      c.quadraticCurveTo(335, 620 + bajaDer * 0.65, 410, 630 + bajaDer * 0.78);
      c.quadraticCurveTo(488, 624 + bajaDer, 640, 646 + bajaDer * 0.85);
      c.stroke();

      // Regla vertical de medición a la derecha (0 mm -> -3.2 mm)
      c.strokeStyle = PALETA.dorado;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(585, 610);
      c.lineTo(585, 610 + bajaDer);
      c.stroke();
      c.fillStyle = PALETA.dorado;
      c.beginPath();
      c.arc(585, 610, 5, 0, Math.PI * 2);
      c.arc(585, 610 + bajaDer, 6, 0, Math.PI * 2);
      c.fill();
      c.font = '800 22px "Plus Jakarta Sans", sans-serif';
      c.textAlign = 'center';
      c.fillText(`-${mmRet}mm`, 585, 588);
      c.restore();

      dibujarOndaChoque(c, { x: 488, y: 615 + bajaDer, t, tImpacto: tBomba, color: PALETA.coral, radioMax: 185 });
      dibujarEtiqueta(c, {
        x: 205, y: 342, texto: 'ENCÍA SANA', ancho: 196,
        borde: PALETA.turquesa, op: tramo(t, 0.1, 0.45, ease.out),
      });
      dibujarEtiqueta(c, {
        x: 495, y: 342, texto: `RETRAÍDA -${mmRet}mm`, ancho: 256,
        fondo: PALETA.coral, borde: PALETA.dorado,
        op: tramo(t, tBomba - 0.35, tBomba + 0.1, ease.back),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.15 });
  },
});
