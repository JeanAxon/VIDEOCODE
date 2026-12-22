// beat_04 — Macro extremo: esmalte como tiza húmeda + cerdas gigantes lijando superficie
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarEtiqueta, dibujarVirutas, dibujarOndaChoque,
  crearSplineC2, ease, tramo, lim, mezcla, hash01,
} from '../utileria/escenaDental.js';

const splineBarrido = crearSplineC2([
  [0.0, 180, 495],
  [0.25, 490, 502],
  [0.5, 220, 512],
  [0.75, 515, 518],
  [1.0, 250, 526],
]);

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('No limpia: lija tu superficie', 'lija'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X3', sale: 'X4' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 404, acentoFondo: PALETA.coral });
    const fx = crearFXPantalla(null, { ctx });
    const poros = Array.from({ length: 28 }, (_, i) => ({
      x: 110 + hash01(41 + i * 11) * 500,
      y: 590 + hash01(73 + i * 17) * 145,
      r: 5 + hash01(97 + i * 19) * 11,
    }));
    return { esc, fx, poros };
  },
  render({ esc, fx, poros }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: PALETA.coral,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.05,
    });

    const pLija = tramo(t, 0.4, duracion - 0.2, ease.lineal);
    const [bx, by] = splineBarrido(pLija);
    const dir = Math.cos(pLija * Math.PI * 4) >= 0 ? 1 : -1;
    const hundimiento = pLija * 46;

    conCamara(ch, cam, (c) => {
      // Superficie macro del esmalte reblandecido (se va rebajando con cada pasada)
      c.save();
      const ySup = 575 + hundimiento;
      const gSup = c.createLinearGradient(0, ySup, 0, 810);
      gSup.addColorStop(0, '#FFF5CC');
      gSup.addColorStop(0.35, '#E2F5FF');
      gSup.addColorStop(1, '#7DBCE3');
      c.fillStyle = gSup;
      c.strokeStyle = PALETA.tinta;
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(72, ySup);
      c.quadraticCurveTo(360, ySup - 28 + hundimiento * 0.4, 648, ySup);
      c.lineTo(648, 810);
      c.lineTo(72, 810);
      c.closePath();
      c.fill();
      c.stroke();

      // Poros de "tiza húmeda" visibles en el corte macro
      c.fillStyle = 'rgba(249, 115, 22, 0.34)';
      for (const p of poros) {
        if (p.y > ySup + 14) {
          c.beginPath();
          c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          c.fill();
        }
      }
      // Línea punteada de nivel original (muestra cuánto se desgastó)
      c.strokeStyle = 'rgba(255, 209, 102, 0.8)';
      c.lineWidth = 3;
      c.setLineDash([10, 8]);
      c.beginPath();
      c.moveTo(82, 560);
      c.quadraticCurveTo(360, 534, 638, 560);
      c.stroke();
      c.restore();

      // Cabezal gigante de cepillo frotando en primer plano macro
      c.save();
      c.translate(bx, by + hundimiento * 0.65);
      c.shadowColor = 'rgba(3,8,28,0.55)';
      c.shadowBlur = 20;
      c.fillStyle = '#FFFFFF';
      c.strokeStyle = PALETA.tinta;
      c.lineWidth = 5;
      c.beginPath();
      c.roundRect(-120, -68, 240, 62, 22);
      c.fill();
      c.stroke();
      c.fillStyle = PALETA.coral;
      c.beginPath();
      c.roundRect(-92, -54, 184, 18, 9);
      c.fill();
      c.shadowColor = 'transparent';

      // Cerdas gruesas inclinadas por la fricción
      c.lineWidth = 9;
      c.lineCap = 'round';
      for (let i = -5; i <= 5; i++) {
        const cx = i * 19;
        c.strokeStyle = i % 2 === 0 ? PALETA.turquesa : PALETA.cian;
        c.beginPath();
        c.moveTo(cx, -6);
        c.quadraticCurveTo(cx - dir * 18, 38, cx - dir * 30, 74);
        c.stroke();
      }
      c.restore();

      dibujarOndaChoque(c, { x: bx, y: ySup, t, tImpacto: tBomba, color: PALETA.coral, radioMax: 190 });
      dibujarVirutas(c, { x: bx, y: ySup, t, tInicio: 0.45, cantidad: 12 });

      dibujarEtiqueta(c, {
        x: 360, y: 342, texto: 'TIZA HÚMEDA · DESGASTE', ancho: 360,
        fondo: PALETA.coral, borde: PALETA.dorado,
        op: tramo(t, 0.2, 0.55, ease.back),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.16 });
  },
});
