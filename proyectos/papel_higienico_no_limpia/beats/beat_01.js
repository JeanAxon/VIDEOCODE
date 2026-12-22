// beat_01 — Portada gancho al 100% desde frame 0 + azulejos de baño + rollo 3D + cascada de hojas
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { FONDO_BEAT, poblarAtmosferaCine, crearEscenaRolloCine } from '../utileria/propsBano.js';

function crearPortadaFrameCero(capaFrente) {
  const cv = document.createElement('canvas');
  cv.width = 720;
  cv.height = 1280;
  cv.style.position = 'absolute';
  cv.style.inset = '0';
  cv.style.width = '720px';
  cv.style.height = '1280px';
  cv.style.pointerEvents = 'none';
  capaFrente.appendChild(cv);
  const ctx = cv.getContext('2d');

  return {
    actualizar(pBomba) {
      ctx.clearRect(0, 0, 720, 1280);
      ctx.save();
      // Velo superior sutil para contraste máximo de portada desde t = 0
      const gVelo = ctx.createLinearGradient(0, 0, 0, 320);
      gVelo.addColorStop(0, 'rgba(7, 22, 26, 0.78)');
      gVelo.addColorStop(1, 'rgba(7, 22, 26, 0)');
      ctx.fillStyle = gVelo;
      ctx.fillRect(0, 0, 720, 320);

      const esc = 1 + pBomba * 0.03;
      ctx.translate(360, 178);
      ctx.scale(esc, esc);
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 9;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(10, 22, 28, 0.94)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 5;

      // Línea 1: ¿POR QUÉ EL PAPEL (garantizado <= 600 px)
      ctx.textAlign = 'center';
      ctx.font = '900 48px Montserrat, sans-serif';
      const wL1 = ctx.measureText('¿POR QUÉ EL PAPEL').width;
      const sL1 = wL1 > 600 ? 600 / wL1 : 1;
      ctx.save();
      ctx.translate(0, -34);
      ctx.scale(sL1, sL1);
      ctx.strokeText('¿POR QUÉ EL PAPEL', 0, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('¿POR QUÉ EL PAPEL', 0, 0);
      ctx.restore();

      // Línea 2: SIGUE SALIENDO SUCIO? (garantizado <= 600 px, SUCIO? en amarillo oro)
      const p1 = 'SIGUE SALIENDO ';
      const p2 = 'SUCIO?';
      ctx.font = '900 46px Montserrat, sans-serif';
      const w1 = ctx.measureText(p1).width;
      const w2 = ctx.measureText(p2).width;
      const wTotal = w1 + w2;
      const sL2 = wTotal > 600 ? 600 / wTotal : 1;
      ctx.save();
      ctx.translate(0, 32);
      ctx.scale(sL2, sL2);
      const xIni = -wTotal / 2;
      ctx.textAlign = 'left';
      ctx.strokeText(p1, xIni, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(p1, xIni, 0);

      ctx.strokeText(p2, xIni + w1, 0);
      ctx.fillStyle = '#FDE047';
      ctx.fillText(p2, xIni + w1, 0);
      ctx.restore();
      ctx.restore();
    },
  };
}

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[1],
  titular: false,
  bomba: false,
  velos: false,
  transicion: { entra: null, sale: 'X1' },
  construir({ capas, ctx }) {
    const amb = poblarAtmosferaCine(capas, { colorParticula: '#BAE6FD', semilla: 101 });
    const escena = crearEscenaRolloCine(capas);
    const portada = crearPortadaFrameCero(capas.frente);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, escena, portada, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.62;
    o.amb.animar(t);
    const pBomba = tramo(t, tb - 0.12, tb + 0.35, ease.rebote);
    o.escena.actualizar(t, pBomba);
    o.portada.actualizar(pBomba);
    o.fx.flash(t / duracion, { inicio: (tb - 0.04) / duracion, duracion: 0.05 });
  },
});
