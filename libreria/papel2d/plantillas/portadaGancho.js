// Plantilla 1: `portada_gancho` (@libreria/papel2d/plantillas/portadaGancho.js).
// Frame 0 visible al 100 % (scroll-stopper), prop héroe central + insignia/sello + flash en `tBomba`.
import { ease, tramo, llegadaConPeso, respirarSutil, crearAnillo, crearParticulas } from '../fx2d.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import {
  crearPropFabrica,
  crearEtiquetaCapsula,
  aplicarEntradaDeclarativa,
  resolverTiempoEvento,
} from './utilesPlantilla.js';

export function plantillaPortadaGancho({ capas, ctx, beat, paleta, sincro }) {
  const cfg = beat.datos || {};
  const propTipo = cfg.prop || 'candado';
  const propOpts = cfg.propOpciones || {};

  const heroe = crearPropFabrica(capas.heroe, propTipo, propOpts, paleta);
  const insignia = cfg.insignia
    ? crearEtiquetaCapsula(capas.frente, cfg.insignia, {
        fondo: cfg.colorInsignia || paleta.alerta,
        color: '#FFFFFF',
        borde: paleta.borde,
        fs: 26,
      })
    : null;

  const sello = cfg.sello
    ? crearPropFabrica(
        capas.frente,
        'sello',
        {
          texto: typeof cfg.sello === 'string' ? cfg.sello : cfg.sello.texto || 'ALERTA',
          color: (typeof cfg.sello === 'object' && cfg.sello.color) || paleta.alerta,
          ancho: 350,
        },
        paleta
      )
    : null;

  const anillo = crearAnillo(capas.medio, { color: paleta.acento, grosor: 7 });
  const particulas = crearParticulas(capas.frente, 10, 'chispa', {
    colores: [paleta.acento, paleta.alerta, paleta.exito, paleta.tinta],
  });
  const fx = crearFXPantalla(null, { ctx });

  const tImpacto = resolverTiempoEvento(
    cfg.dispararEn || (typeof cfg.sello === 'object' ? cfg.sello.dispararEn : null) || { en: 'bomba' },
    { sincro, duracion: sincro.duracion, tBomba: sincro.tBomba, respaldoFraccion: 0.55 }
  );

  const escalaHeroe = Number(cfg.escala) > 0 ? Number(cfg.escala) : 1.28;
  const yHeroe = Number.isFinite(Number(cfg.y)) ? Number(cfg.y) : 565;

  return {
    actualizar(t, { duracion }) {
      // Frame 0 completamente visible (sin esperar entrada tardía)
      const pulsoImpacto =
        t >= tImpacto
          ? 1 + 0.08 * Math.sin((t - tImpacto) * 14) * Math.exp(-(t - tImpacto) * 4.2)
          : 1;

      aplicarEntradaDeclarativa(heroe, t, 0, {
        visibleDesdeCero: true,
        x: 360,
        y: yHeroe,
        escala: escalaHeroe * pulsoImpacto,
        rot: respirarSutil(t, 3.2, 2.2),
        ampRespirar: 6,
      });

      if (insignia) {
        aplicarEntradaDeclarativa(insignia, t, 0, {
          visibleDesdeCero: true,
          x: 360,
          y: Math.max(395, yHeroe - 165),
          escala: 1,
          rot: -2 + respirarSutil(t, 2.8, 1.1),
          ampRespirar: 3,
          banda: 'heroe',
        });
      }

      if (sello) {
        const qS = llegadaConPeso(tramo(t, tImpacto - 0.16, tImpacto + 0.22, ease.lineal), 0.18);
        const opS = tramo(t, tImpacto - 0.16, tImpacto - 0.04, ease.out);
        if (opS > 0.002) {
          sello.poner({
            x: 360,
            y: Math.min(770, yHeroe + 125),
            s: 1.75 - 0.77 * qS,
            r: -9 + (t > tImpacto ? Math.sin(t * 3.1) * 1.6 : 0),
            op: opS,
          });
        } else {
          sello.poner({ op: 0 });
        }
      }

      anillo.poner(t, tImpacto, { x: 360, y: yHeroe, r0: 60, r1: 270, dur: 0.48, col: paleta.acento });
      particulas.poner(t, tImpacto, { x: 360, y: yHeroe, rMax: 240, dur: 0.65 });
      fx.flash(t / Math.max(0.1, duracion), {
        inicio: Math.max(0, (tImpacto - 0.04) / Math.max(0.1, duracion)),
        duracion: 0.06,
      });
    },
  };
}
