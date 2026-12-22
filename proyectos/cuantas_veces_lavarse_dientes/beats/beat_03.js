// beat_03 — Café, comida y fruta: caída de pH + ataque ácido durante 30 minutos
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarDienteEnEncia, dibujarGota, dibujarRelojCircular, dibujarEtiqueta,
  dibujarOndaChoque, ease, tramo, lim, mezcla,
} from '../utileria/escenaDental.js';

function dibujarTazaCafe(ctx, x, y, t, op) {
  if (op <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = lim(op);
  ctx.translate(x, y);
  ctx.shadowColor = 'rgba(3,8,28,0.5)';
  ctx.shadowBlur = 16;
  // Taza
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-42, -24, 72, 62, [8, 8, 22, 22]);
  ctx.fill();
  ctx.stroke();
  // Asa
  ctx.beginPath();
  ctx.arc(30, 6, 16, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // Café oscuro arriba
  ctx.fillStyle = '#5C3A21';
  ctx.beginPath();
  ctx.ellipse(-6, -20, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Vapor animado
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.85)';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const ox = -18 + i * 22;
    const wob = Math.sin(t * 4.5 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(ox, -34);
    ctx.quadraticCurveTo(ox + wob, -52, ox - wob * 0.6, -68);
    ctx.stroke();
  }
  ctx.restore();
}

function dibujarCitrico(ctx, x, y, t, op) {
  if (op <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = lim(op);
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 2.5) * 0.08);
  ctx.fillStyle = PALETA.naranja;
  ctx.strokeStyle = '#FFF3B0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.5;
  for (let a = 0; a < 6; a++) {
    const rad = (a * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(rad) * 34, Math.sin(rad) * 34);
    ctx.stroke();
  }
  ctx.restore();
}

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Treinta minutos de ataque ácido', 'ácido'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X2', sale: 'X3' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 303, acentoFondo: PALETA.naranja });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: PALETA.naranja,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.04,
    });

    const pAc = tramo(t, 0.55, duracion - 0.5, ease.out);
    const phVal = mezcla(7.0, 4.4, pAc).toFixed(1);
    const pReloj = tramo(t, tBomba - 0.3, duracion - 0.2, ease.lineal);

    conCamara(ch, cam, (c) => {
      // Diente más bajo para dar espacio a taza de café + fruta arriba
      dibujarDienteEnEncia(c, {
        cx: 360, cy: 655, escala: 0.78, t,
        corteRayosX: false, nivelAcido: pAc, nivelGrietas: pAc * 0.45,
      });

      // Taza de café (izq) y cítrico (der)
      const opTop = tramo(t, 0.08, 0.5, ease.back);
      dibujarTazaCafe(c, 225, 365 + Math.sin(t * 2.2) * 5, t, opTop);
      dibujarCitrico(c, 495, 365 + Math.cos(t * 2.4) * 5, t, opTop);

      // Lluvia continua de gotas ácidas cayendo hacia el diente
      for (let i = 0; i < 4; i++) {
        const gt = (t * 0.85 + i * 0.25) % 1;
        const gx = i % 2 === 0 ? mezcla(235, 345, gt) : mezcla(485, 395, gt);
        const gy = 405 + Math.pow(gt, 1.6) * 145;
        dibujarGota(c, { x: gx, y: gy, r: 13, stretch: 1.25, op: Math.sin(gt * Math.PI) });
      }

      dibujarOndaChoque(c, { x: 375, y: 525, t, tImpacto: tBomba, color: PALETA.naranja, radioMax: 185 });

      // Medidor pH (izq) y Reloj 30 MIN (der)
      dibujarEtiqueta(c, {
        x: 145, y: 540, texto: `pH ${phVal}`, ancho: 148,
        fondo: 'rgba(7,18,46,0.9)', borde: pAc > 0.45 ? PALETA.coral : PALETA.turquesa,
        colorTexto: pAc > 0.45 ? PALETA.dorado : '#FFFFFF',
        op: tramo(t, 0.25, 0.65, ease.out),
      });
      dibujarRelojCircular(c, {
        x: 565, y: 540, r: 66, progreso: pReloj,
        textoCentro: '30m', subtexto: 'BLANDO',
        colorArco: PALETA.dorado, op: tramo(t, tBomba - 0.5, tBomba + 0.1, ease.back),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.14 });
  },
});
