// Plantilla 9: `medidor_impacto` (@libreria/papel2d/plantillas/medidorImpacto.js).
// Soporta 3 visualizadores: `'odometro'`, `'velocimetro'` y `'cronometro'`, con fase de alerta en `umbralEn`.
import { C, FUENTE_MONO, formatoMiles, objeto } from '../papel2d.js';
import { ease, tramo, mezcla, respirarSutil, crearAnillo } from '../fx2d.js';
import { crearOdometro } from '../texto2d.js';
import {
  crearPropFabrica,
  crearEtiquetaCapsula,
  aplicarEntradaDeclarativa,
  resolverTiempoEvento,
} from './utilesPlantilla.js';

function formatearTiempoMMSS(segundos) {
  const s = Math.max(0, Math.round(segundos));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function plantillaMedidorImpacto({ capas, beat, paleta, sincro }) {
  const cfg = beat.datos || {};
  const tipo = cfg.tipoMedidor || 'odometro';
  const valorInicial = Number.isFinite(Number(cfg.valorInicial)) ? Number(cfg.valorInicial) : 0;
  const valorFinal = Number.isFinite(Number(cfg.valorFinal)) ? Number(cfg.valorFinal) : 1200;
  const prefijo = cfg.prefijo ?? (tipo === 'odometro' ? '$' : '');
  const sufijo = cfg.sufijo ?? '';

  const tUmbral = resolverTiempoEvento(
    cfg.umbralEn || (cfg.umbral && cfg.umbral.dispararEn) || { en: 'bomba' },
    {
      sincro,
      duracion: sincro.duracion,
      tBomba: sincro.tBomba,
      respaldoFraccion: 0.62,
    }
  );

  const etiqueta = cfg.etiqueta
    ? crearEtiquetaCapsula(capas.frente, cfg.etiqueta, {
        fondo: paleta.esOscuro ? '#1E293B' : paleta.tinta,
        color: '#FFFFFF',
        borde: paleta.borde,
        fs: 24,
      })
    : null;

  const propApoyo = cfg.prop
    ? crearPropFabrica(capas.medio, cfg.prop, cfg.propOpciones || {}, paleta)
    : null;

  const anillo = crearAnillo(capas.medio, { color: paleta.alerta, grosor: 7 });

  let visual = null;
  let lecturaVelocimetro = null;

  if (tipo === 'odometro') {
    visual = crearOdometro(capas.heroe, {
      valorFinal,
      prefijo,
      fs: 82,
      color: paleta.acento,
    });
  } else if (tipo === 'velocimetro') {
    visual = crearPropFabrica(capas.heroe, 'velocimetro', {}, paleta);
    lecturaVelocimetro = objeto(
      capas.frente,
      `<div style="width:420px;height:78px;display:flex;align-items:center;justify-content:center;font-family:${FUENTE_MONO};font-size:56px;font-weight:900;color:${paleta.tinta};text-shadow:0 4px 0 rgba(255,255,255,0.55)"><span class="vc-val"></span></div>`,
      420,
      78,
      { sombra: 0 }
    );
  } else {
    visual = crearPropFabrica(capas.heroe, 'cronometro', { color: paleta.acento }, paleta);
  }

  return {
    actualizar(t) {
      const qSubida = tramo(t, 0.12, Math.max(0.6, tUmbral), ease.inOut);
      const enAlerta = t >= tUmbral;
      const vibrX = enAlerta ? Math.sin((t - tUmbral) * 28) * 4 * Math.exp(-(t - tUmbral) * 1.6) : 0;
      const valorActual = mezcla(valorInicial, valorFinal, qSubida);

      if (propApoyo) {
        aplicarEntradaDeclarativa(propApoyo, t, 0.08, {
          animacion: 'aparecer',
          x: 360,
          y: 365,
          escala: 0.48,
          ampRespirar: 2.5,
        });
      }

      if (tipo === 'odometro') {
        visual.poner(t, 0.12, Math.max(0.6, tUmbral), {
          x: 360 + vibrX,
          y: 560 + respirarSutil(t, 2.6, 4),
          s: enAlerta ? 1.08 : 1,
          op: tramo(t, 0.04, 0.2, ease.out),
        });
        if (enAlerta && visual.el) {
          visual.el.style.color = paleta.alerta;
        }
      } else if (tipo === 'velocimetro') {
        const inicioFrac = Number.isFinite(Number(cfg.inicio)) ? Number(cfg.inicio) : 0.08;
        const finFrac = Number.isFinite(Number(cfg.fin)) ? Number(cfg.fin) : 0.92;
        const qAguja = mezcla(inicioFrac, finFrac, qSubida) + (enAlerta ? Math.sin(t * 14) * 0.03 : 0);
        visual.ponerValor(qAguja);
        aplicarEntradaDeclarativa(visual, t, 0.06, {
          animacion: 'peso',
          x: 360 + vibrX,
          y: 548,
          escala: 1.14,
          ampRespirar: 3.5,
        });
        const span = lecturaVelocimetro.el.querySelector('.vc-val');
        if (span) {
          span.textContent = `${prefijo}${formatoMiles(valorActual)}${sufijo}`;
          span.style.color = enAlerta ? paleta.alerta : paleta.tinta;
        }
        lecturaVelocimetro.poner({
          x: 360 + vibrX,
          y: 736 + respirarSutil(t, 2.6, 2.5),
          s: enAlerta ? 1.06 : 1,
          op: tramo(t, 0.1, 0.25, ease.out),
        });
      } else {
        const textoTiempo = cfg.textoFinal && enAlerta ? cfg.textoFinal : formatearTiempoMMSS(valorActual);
        visual.actualizarEstado(qSubida, textoTiempo, enAlerta ? paleta.alerta : paleta.acento);
        aplicarEntradaDeclarativa(visual, t, 0.06, {
          animacion: 'peso',
          x: 360 + vibrX,
          y: 555,
          escala: 1.26,
          rot: enAlerta ? Math.sin(t * 16) * 3.5 * Math.exp(-(t - tUmbral) * 1.8) : respirarSutil(t, 2.8, 1.5),
          ampRespirar: 4,
        });
      }

      if (etiqueta) {
        aplicarEntradaDeclarativa(etiqueta, t, 0.22, {
          animacion: 'subir',
          x: 360,
          y: 814,
          escala: enAlerta ? 1.05 : 1,
          ampRespirar: 2.5,
        });
        if (enAlerta && etiqueta.el && etiqueta.el.firstElementChild) {
          etiqueta.el.firstElementChild.style.background = paleta.alerta;
        }
      }

      anillo.poner(t, tUmbral, { x: 360, y: 555, r0: 65, r1: 270, dur: 0.48, col: paleta.alerta });
    },
  };
}
