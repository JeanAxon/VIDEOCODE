// beat_01 — Portada gancho 100 % limpia en Frame 0: diente en encía + ataque ácido + cepillo en spline C2
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarDienteEnEncia, dibujarCepillo, dibujarGota, dibujarEtiqueta,
  dibujarOndaChoque, dibujarVirutas,
  evaluarRelojVelocidad, crearSplineC2, ease, tramo, lim,
} from '../utileria/escenaDental.js';

const splineCepillo = crearSplineC2([
  [0.0, 770, 300],
  [0.25, 560, 355],
  [0.5, 472, 405],
  [0.75, 444, 415],
  [1.0, 488, 402],
]);

const nodosVel = [
  [0.0, 0.0, 1.25],
  [1.2, 0.2, 0.55],
  [2.4, 0.0, 0.5],
  [3.6, 0.15, 1.2],
  [6.0, 0.0, 1.0],
];

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('Después de los 40 años tus dientes cambian', '40 años', { t0: 0.0 }),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: null, sale: 'X1' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 101, acentoFondo: PALETA.turquesa });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const tImpGota = Math.min(1.1, tBomba * 0.45);
    const tCep = Math.max(tImpGota + 0.55, tBomba - 0.15);
    const reloj = evaluarRelojVelocidad(nodosVel, t);
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: t >= tCep ? tCep : tImpGota,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.045,
    });

    const pGota = lim((t - 0.2) / Math.max(0.4, tImpGota - 0.2));
    const gotaY = 235 + Math.pow(pGota, 2.0) * 165;
    const gotaOp = t < tImpGota + 0.04 ? lim(pGota * 4) : lim(1 - (t - tImpGota) / 0.12);
    const pAcido = tramo(t, tImpGota - 0.05, tImpGota + 0.6, ease.out);

    const pEntCep = tramo(t, tCep - 0.55, tCep + 0.15, ease.out);
    const faseBarrido = t > tCep ? Math.sin((t - tCep) * 6.8) : 0;
    const uSp = lim(pEntCep * 0.55 + (t > tCep ? (faseBarrido * 0.22 + 0.22) : 0), 0, 1);
    const [cepX, cepY] = splineCepillo(uSp);
    const rotCep = -26 + pEntCep * 10 + (t > tCep ? faseBarrido * 4.5 : 0);
    const flexCerda = t > tCep ? Math.cos((t - tCep) * 6.8) * 11 : -5;
    const pLija = tramo(t, tCep, duracion, ease.lineal);

    conCamara(ch, cam, (c) => {
      dibujarOndaChoque(c, { x: 442, y: 402, t, tImpacto: tImpGota, color: PALETA.dorado, radioMax: 175 });
      dibujarDienteEnEncia(c, {
        cx: 360, cy: 590, escala: 1, t: reloj.tiempo,
        corteRayosX: true,
        nivelAcido: pAcido,
        nivelGrietas: pLija,
        retraccionEncia: pLija * 14,
      });
      dibujarGota(c, { x: 436, y: gotaY, r: 21, stretch: 1 + pGota * 0.35, op: gotaOp });
      dibujarGota(c, { x: 390, y: gotaY + 26, r: 13, stretch: 1.18, op: gotaOp * 0.85 });

      if (pEntCep > 0.02) {
        dibujarCepillo(c, { x: cepX, y: cepY, rotDeg: rotCep, flexCerda });
      }
      dibujarVirutas(c, { x: 455, y: 396, t, tInicio: tCep, cantidad: 9 });

      // Etiquetas editoriales limpias
      const opEsm = tramo(t, 0.08, 0.45, ease.out);
      dibujarEtiqueta(c, { x: 122, y: 410, texto: 'ESMALTE', ancho: 154, op: opEsm, borde: PALETA.turquesa });
      const opAc = tramo(t, tImpGota, tImpGota + 0.35, ease.back);
      dibujarEtiqueta(c, {
        x: 580, y: 315, texto: 'ÁCIDO 30m', ancho: 172,
        fondo: PALETA.coral, borde: PALETA.dorado, op: opAc, escala: 0.85 + opAc * 0.15,
      });
    });

    const pFlash = tramo(t, tCep, tCep + 0.25, ease.out);
    if (pFlash > 0 && pFlash < 1) fx.flash(pFlash, { inicio: 0, duracion: 1, intensidad: 0.16 });
  },
});
