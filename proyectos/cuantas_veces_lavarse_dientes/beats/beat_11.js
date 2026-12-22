// beat_11 — Giro #2: Rostro 40+ recién cepillado con espuma acercando un vaso lleno de agua a la boca (error de 3s)
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarRostro40, dibujarRelojCircular, dibujarEtiqueta, dibujarOndaChoque,
  crearSplineC2, ease, tramo, lim, mezcla,
} from '../utileria/escenaDental.js';

const splineVaso = crearSplineC2([
  [0.0, 560, 790],
  [0.4, 495, 710],
  [0.75, 425, 645],
  [1.0, 398, 622],
]);

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Destruyes todo en 3 segundos', '3 segundos'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X6', sale: 'X1' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 1111, acentoFondo: PALETA.coral });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: t >= tBomba ? PALETA.coral : PALETA.turquesa,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.05,
    });

    const pVaso = tramo(t, 0.45, duracion - 0.5, ease.inOut);
    const [vx, vy] = splineVaso(pVaso);
    const rotVaso = mezcla(0.05, -0.68, pVaso);
    const segTxt = Math.max(0, mezcla(3.0, 0.0, pVaso)).toFixed(1);

    conCamara(ch, cam, (c) => {
      // Rostro 40+ frente al espejo recién cepillado con espuma en la boca
      dibujarRostro40(c, {
        x: 345, y: 605, escala: 1.06, t,
        expresion: t >= tBomba ? 'alerta' : 'neutral',
        espejo: true,
        conEspuma: 1 - pVaso * 0.55,
        colorCamisa: '#1E3A5F',
      });

      // Mano sosteniendo vaso lleno de agua acercándose a los labios
      c.save();
      c.translate(vx, vy);
      c.rotate(rotVaso);
      c.shadowColor = 'rgba(3,8,28,0.55)';
      c.shadowBlur = 20;
      // Cuerpo del vaso cristalino
      c.fillStyle = 'rgba(186, 230, 253, 0.34)';
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = 4;
      c.beginPath(); c.roundRect(-42, -56, 84, 112, 14); c.fill(); c.stroke();
      // Agua celeste dentro del vaso
      c.fillStyle = 'rgba(56, 189, 248, 0.78)';
      c.beginPath(); c.roundRect(-36, -24, 72, 74, 10); c.fill();
      // Mano sujetando el vaso
      c.fillStyle = '#E4A882';
      c.strokeStyle = PALETA.tinta;
      c.lineWidth = 3.5;
      c.beginPath(); c.roundRect(14, -18, 42, 54, 16); c.fill(); c.stroke();
      c.restore();

      dibujarOndaChoque(c, { x: 365, y: 625, t, tImpacto: tBomba, color: PALETA.coral, radioMax: 225 });
      dibujarRelojCircular(c, {
        x: 575, y: 365, r: 58, progreso: 1 - pVaso,
        textoCentro: `${segTxt}s`, subtexto: 'ERROR',
        colorArco: PALETA.coral, op: tramo(t, 0.12, 0.45, ease.back),
      });
      dibujarEtiqueta(c, {
        x: 205, y: 365, texto: 'NO TE ENJUAGUES', ancho: 268,
        fondo: PALETA.coral, borde: PALETA.dorado,
        op: tramo(t, tBomba - 0.35, tBomba + 0.1, ease.back),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.24, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.16 });
  },
});
