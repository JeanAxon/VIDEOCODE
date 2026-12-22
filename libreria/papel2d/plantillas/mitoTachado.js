// Plantilla 4: `mito_tachado` (@libreria/papel2d/plantillas/mitoTachado.js).
// Prop o tarjeta central con afirmación corta + overlay `tachon_x` o `cortina_bloqueo` sincronizado a `dispararEn`.
import { ease, tramo, mezcla, llegadaConPeso, respirarSutil, crearAnillo } from '../fx2d.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { asegurarSVG, crearGrupoPapel, posicionarGrupo, svgEl, textoSvg } from '../svgPapel.js';
import {
  crearPropFabrica,
  crearEtiquetaCapsula,
  aplicarEntradaDeclarativa,
  resolverTiempoEvento,
} from './utilesPlantilla.js';

export function plantillaMitoTachado({ capas, ctx, beat, paleta, sincro }) {
  const cfg = beat.datos || {};
  const modo = cfg.modo === 'cortina_bloqueo' ? 'cortina_bloqueo' : 'tachon_x';
  const prop = crearPropFabrica(capas.heroe, cfg.prop || 'billete', cfg.propOpciones || {}, paleta);
  const afirmacion = cfg.afirmacion
    ? crearEtiquetaCapsula(capas.heroe, cfg.afirmacion, {
        fondo: paleta.papel,
        color: paleta.tinta,
        borde: paleta.borde,
        fs: 24,
        anchoMax: 520,
      })
    : null;

  const svgFrente = asegurarSVG(capas.frente, 'vc-mito-overlay');
  const colorTache = cfg.colorOverlay || paleta.alerta;

  // Overlay A: trazos cruzados X rojos
  const gTachon = crearGrupoPapel(svgFrente, null, { x: 360, y: 560, opacidad: 0 });
  const trazo1 = svgEl(
    'line',
    {
      x1: -145,
      y1: -145,
      x2: 145,
      y2: 145,
      stroke: colorTache,
      'stroke-width': 26,
      'stroke-linecap': 'round',
      'stroke-dasharray': 420,
      'stroke-dashoffset': 420,
    },
    gTachon
  );
  const trazo2 = svgEl(
    'line',
    {
      x1: 145,
      y1: -145,
      x2: -145,
      y2: 145,
      stroke: colorTache,
      'stroke-width': 26,
      'stroke-linecap': 'round',
      'stroke-dasharray': 420,
      'stroke-dashoffset': 420,
    },
    gTachon
  );

  // Overlay B: cortina metálica descendiendo con rebote
  const gCortina = crearGrupoPapel(svgFrente, null, { x: 360, y: 290, opacidad: 0 });
  svgEl(
    'rect',
    {
      x: -220,
      y: -140,
      width: 440,
      height: 280,
      rx: 18,
      fill: colorTache,
      stroke: paleta.borde,
      'stroke-width': 8,
    },
    gCortina
  );
  for (let y = -96; y <= 96; y += 38) {
    svgEl('line', { x1: -206, y1: y, x2: 206, y2: y, stroke: 'rgba(20,18,31,0.28)', 'stroke-width': 5 }, gCortina);
  }
  textoSvg(gCortina, cfg.textoCortina || 'BLOQUEADO', {
    x: 0,
    y: 14,
    fs: 42,
    color: '#FFFFFF',
    trazo: paleta.borde,
    grosorTrazo: 5,
  });

  const anillo = crearAnillo(capas.medio, { color: colorTache, grosor: 7 });
  const fx = crearFXPantalla(null, { ctx });

  const tDisparo = resolverTiempoEvento(cfg.dispararEn || { en: 'bomba' }, {
    sincro,
    duracion: sincro.duracion,
    tBomba: sincro.tBomba,
    respaldoFraccion: 0.54,
  });

  return {
    actualizar(t, { duracion }) {
      const atenuado = t >= tDisparo ? 0.58 : 1;
      aplicarEntradaDeclarativa(prop, t, 0.08, {
        animacion: cfg.animacion || 'peso',
        x: 360,
        y: afirmacion ? 520 : 565,
        escala: 1.24,
        rot: t > tDisparo ? -4 : respirarSutil(t, 2.8, 1.8),
        ampRespirar: 5,
      });
      if (prop.el) prop.el.style.filter = t >= tDisparo ? `grayscale(0.55) opacity(${atenuado}) drop-shadow(6px 6px 0 ${paleta.borde})` : '';

      if (afirmacion) {
        aplicarEntradaDeclarativa(afirmacion, t, 0.28, {
          animacion: 'subir',
          x: 360,
          y: 745,
          escala: 1,
          ampRespirar: 2.5,
        });
      }

      if (modo === 'tachon_x') {
        posicionarGrupo(gCortina, { x: 360, y: 290, opacidad: 0 });
        const q1 = tramo(t, tDisparo - 0.1, tDisparo + 0.14, ease.out);
        const q2 = tramo(t, tDisparo + 0.08, tDisparo + 0.30, ease.out);
        const opX = tramo(t, tDisparo - 0.12, tDisparo - 0.02, ease.out);
        const vibr = t > tDisparo + 0.3 ? Math.sin(t * 4.2) * 2.2 : 0;
        posicionarGrupo(gTachon, {
          x: 360,
          y: afirmacion ? 545 : 565,
          escala: 1 + (t > tDisparo ? 0.03 * Math.sin(t * 5) : 0),
          rot: vibr,
          opacidad: opX,
        });
        trazo1.setAttribute('stroke-dashoffset', ((1 - q1) * 420).toFixed(1));
        trazo2.setAttribute('stroke-dashoffset', ((1 - q2) * 420).toFixed(1));
      } else {
        posicionarGrupo(gTachon, { x: 360, y: 560, opacidad: 0 });
        const qC = llegadaConPeso(tramo(t, tDisparo - 0.12, tDisparo + 0.34, ease.lineal), 0.16);
        const opC = tramo(t, tDisparo - 0.12, tDisparo - 0.02, ease.out);
        posicionarGrupo(gCortina, {
          x: 360,
          y: mezcla(320, 565, qC) + (t > tDisparo + 0.35 ? respirarSutil(t, 2.4, 3) : 0),
          escala: 1,
          rot: -2 + (t > tDisparo ? Math.sin(t * 3.1) * 1.1 : 0),
          opacidad: opC,
        });
      }

      anillo.poner(t, tDisparo, { x: 360, y: 560, r0: 60, r1: 265, dur: 0.45, col: colorTache });
      fx.flash(t / Math.max(0.1, duracion), {
        inicio: Math.max(0, (tDisparo - 0.03) / Math.max(0.1, duracion)),
        duracion: 0.05,
      });
    },
  };
}
