// beat_09 — El punto ciego entre dientes: cerdas bloqueadas afuera -> hilo dental nocturno entra en spline C2
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarDienteEnEncia, dibujarCepillo, dibujarEtiqueta, dibujarOndaChoque,
  crearSplineC2, ease, tramo, lim, mezcla,
} from '../utileria/escenaDental.js';

const splineHilo = crearSplineC2([
  [0.0, 360, 320],
  [0.35, 360, 465],
  [0.65, 360, 620],
  [1.0, 360, 520],
]);

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('El punto ciego entre tus dientes', 'punto ciego'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X3', sale: 'X4' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 909, acentoFondo: PALETA.turquesa });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: t >= tBomba ? PALETA.turquesa : PALETA.coral,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.04,
    });

    const pHilo = tramo(t, tBomba - 0.15, duracion - 0.35, ease.inOut);
    const pLimpio = tramo(t, tBomba + 0.3, duracion - 0.4, ease.out);
    const [hx, hy] = splineHilo(pHilo);

    conCamara(ch, cam, (c) => {
      // Dos dientes vecinos encajados en encía dejando un canal estrecho en x = 360
      dibujarDienteEnEncia(c, { cx: 230, cy: 610, escala: 0.72, t, corteRayosX: false, escudoFluor: pLimpio * 0.65 });
      dibujarDienteEnEncia(c, { cx: 490, cy: 610, escala: 0.72, t, corteRayosX: false, escudoFluor: pLimpio * 0.65 });

      // Placa oculta justo entre ambos dientes (se desvanece cuando pasa el hilo)
      const opSucio = 1 - pLimpio;
      if (opSucio > 0.04) {
        c.save();
        c.globalAlpha = opSucio * 0.92;
        c.fillStyle = PALETA.coral;
        c.shadowColor = PALETA.coral;
        c.shadowBlur = 16;
        c.beginPath();
        c.roundRect(344, 480, 32, 165, 14);
        c.fill();
        c.restore();
      }

      // Fase A: cepillo intentando entrar arriba sin poder pasar
      const opCep = 1 - tramo(t, tBomba - 0.35, tBomba, ease.out);
      if (opCep > 0.02) {
        c.save();
        c.globalAlpha = opCep;
        dibujarCepillo(c, {
          x: 360 + Math.sin(t * 9) * 18,
          y: 415,
          rotDeg: -12,
          flexCerda: Math.cos(t * 9) * 10,
          escala: 0.84,
        });
        c.restore();
      }

      // Fase B/C: Hilo dental luminoso turquesa descendiendo exactamente por el espacio interdental
      if (pHilo > 0.02) {
        c.save();
        const wob = Math.sin(t * 14) * 5;
        c.strokeStyle = PALETA.turquesa;
        c.lineWidth = 6;
        c.shadowColor = PALETA.turquesa;
        c.shadowBlur = 18;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(140, hy - 35);
        c.quadraticCurveTo(hx + wob, hy, 580, hy - 35);
        c.stroke();

        // Destellos de limpieza saliendo del canal
        for (let i = 0; i < 4; i++) {
          const sx = 360 + (i % 2 ? 1 : -1) * (16 + i * 10);
          const sy = hy - 20 + i * 16;
          c.fillStyle = '#FFFFFF';
          c.beginPath();
          c.arc(sx, sy, 4, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }

      dibujarOndaChoque(c, { x: 360, y: 550, t, tImpacto: tBomba, color: PALETA.turquesa, radioMax: 200 });
      dibujarEtiqueta(c, {
        x: 360, y: 332,
        texto: t < tBomba ? 'EL CEPILLO NO ENTRA' : 'HILO EN LA NOCHE',
        ancho: 320,
        fondo: t < tBomba ? PALETA.coral : 'rgba(7,18,46,0.9)',
        borde: t < tBomba ? PALETA.dorado : PALETA.turquesa,
        colorTexto: '#FFFFFF',
        op: tramo(t, 0.12, 0.45, ease.out),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.15 });
  },
});
