// beat_02 — El esmalte no se regenera: láminas de cristal desprendiéndose + barra de grosor irreversible
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarEtiqueta, dibujarOndaChoque, ease, tramo, lim, mezcla,
} from '../utileria/escenaDental.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('El esmalte nunca se regenera', 'nunca'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X1', sale: 'X2' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 202, acentoFondo: PALETA.cian });
    const fx = crearFXPantalla(null, { ctx });
    return { esc, fx };
  },
  render({ esc, fx }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: t >= tBomba ? PALETA.coral : PALETA.cian,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.04,
    });

    const pDesgaste = tramo(t, 0.35, duracion - 0.25, ease.inOut);
    const grosorPct = Math.round(mezcla(100, 34, pDesgaste));

    conCamara(ch, cam, (c) => {
      // Bloque microscópico 2.5D de capas del diente (Dentina abajo + 4 láminas de Esmalte arriba)
      const baseX = 360;
      const baseY = 670;

      // Base de dentina dorada (queda expuesta al perder esmalte)
      c.save();
      c.shadowColor = 'rgba(3,8,28,0.55)';
      c.shadowBlur = 24;
      c.shadowOffsetY = 14;
      const gDent = c.createLinearGradient(160, 620, 560, 770);
      gDent.addColorStop(0, PALETA.dentinaClara);
      gDent.addColorStop(0.5, PALETA.dentinaMedia);
      gDent.addColorStop(1, PALETA.dentinaOscura);
      c.fillStyle = gDent;
      c.strokeStyle = PALETA.tinta;
      c.lineWidth = 4.5;
      c.beginPath();
      c.roundRect(140, baseY - 30, 440, 128, 28);
      c.fill();
      c.stroke();
      c.shadowColor = 'transparent';
      c.fillStyle = '#7C2D12';
      c.font = '800 24px "Plus Jakarta Sans", sans-serif';
      c.textAlign = 'center';
      c.fillText('DENTINA SENSIBLE', baseX, baseY + 42);
      c.restore();

      // 4 láminas cristalinas de esmalte que se desprenden y flotan hacia arriba/afuera
      for (let i = 0; i < 4; i++) {
        const yCapa = baseY - 62 - i * 44;
        const tSal = 0.5 + (3 - i) * ((duracion - 1.4) / 4);
        const pSal = i === 0 ? 0 : tramo(t, tSal, tSal + 1.15, ease.inOut);
        const dx = (i % 2 === 0 ? 1 : -1) * pSal * 195;
        const dy = -pSal * 135;
        const rot = (i % 2 === 0 ? 1 : -1) * pSal * 0.24;
        const op = 1 - pSal * 0.85;

        c.save();
        c.globalAlpha = lim(op);
        c.translate(baseX + dx, yCapa + dy);
        c.rotate(rot);
        const gCap = c.createLinearGradient(-210, -18, 210, 18);
        gCap.addColorStop(0, '#FFFFFF');
        gCap.addColorStop(0.55, '#D8F3FF');
        gCap.addColorStop(1, '#8ED6F5');
        c.fillStyle = gCap;
        c.strokeStyle = PALETA.turquesa;
        c.lineWidth = 3;
        c.shadowColor = 'rgba(0, 245, 212, 0.35)';
        c.shadowBlur = 14;
        c.beginPath();
        c.roundRect(-210, -18, 420, 36, 14);
        c.fill();
        c.stroke();
        c.restore();
      }

      // Indicador vivo de grosor restante arriba-izquierda y sello en tBomba
      dibujarOndaChoque(c, { x: 360, y: 500, t, tImpacto: tBomba, color: PALETA.coral, radioMax: 210 });
      dibujarEtiqueta(c, {
        x: 200, y: 345, texto: `ESMALTE ${grosorPct}%`, ancho: 218,
        fondo: 'rgba(7,18,46,0.88)',
        borde: grosorPct < 60 ? PALETA.coral : PALETA.turquesa,
        colorTexto: grosorPct < 60 ? PALETA.dorado : '#FFFFFF',
        op: tramo(t, 0.1, 0.45, ease.out),
      });

      const pSello = tramo(t, tBomba, tBomba + 0.35, ease.back);
      dibujarEtiqueta(c, {
        x: 506, y: 345, texto: '0% REGENERA', ancho: 214,
        fondo: PALETA.coral, borde: PALETA.dorado,
        op: pSello, escala: 0.75 + pSello * 0.25,
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.22, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.15 });
  },
});
