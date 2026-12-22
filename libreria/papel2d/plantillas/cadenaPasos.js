// Plantilla 3: `cadena_pasos` (@libreria/papel2d/plantillas/cadenaPasos.js).
// 2 o 3 nodos (prop + etiqueta) en vertical o diagonal dentro de ZONA_SEGURA con flechas animadas.
import { ease, tramo, respirarSutil, crearAnillo } from '../fx2d.js';
import { asegurarSVG, crearGrupoPapel, posicionarGrupo, svgEl } from '../svgPapel.js';
import {
  crearPropFabrica,
  crearEtiquetaCapsula,
  aplicarEntradaDeclarativa,
  resolverTiempoEvento,
} from './utilesPlantilla.js';

function posicionesNodos(cantidad, disposicion = 'vertical') {
  if (cantidad <= 2) {
    if (disposicion === 'diagonal') {
      return [
        { x: 225, y: 445 },
        { x: 495, y: 715 },
      ];
    }
    return [
      { x: 360, y: 440 },
      { x: 360, y: 720 },
    ];
  }
  if (disposicion === 'diagonal') {
    return [
      { x: 205, y: 405 },
      { x: 360, y: 580 },
      { x: 515, y: 745 },
    ];
  }
  return [
    { x: 360, y: 385 },
    { x: 360, y: 575 },
    { x: 360, y: 765 },
  ];
}

export function plantillaCadenaPasos({ capas, beat, paleta, sincro }) {
  const cfg = beat.datos || {};
  const pasosCrudos = Array.isArray(cfg.pasos) && cfg.pasos.length >= 2
    ? cfg.pasos.slice(0, 3)
    : [
        { prop: 'documento', etiqueta: 'PASO 1' },
        { prop: 'candado', etiqueta: 'PASO 2' },
      ];

  const disposicion = cfg.disposicion === 'diagonal' ? 'diagonal' : 'vertical';
  const coords = posicionesNodos(pasosCrudos.length, disposicion);
  const escalaBase = pasosCrudos.length === 3 ? 0.70 : 0.82;
  const svgConectores = asegurarSVG(capas.medio, 'vc-cadena-conectores');

  const nodos = pasosCrudos.map((paso, idx) => {
    const pos = coords[idx];
    const prop = crearPropFabrica(capas.heroe, paso.prop || 'documento', paso.propOpciones || {}, paleta);
    const fondoEtiqueta =
      paso.color ||
      (idx === pasosCrudos.length - 1
        ? paleta.alerta
        : paleta.esOscuro
          ? '#1E293B'
          : paleta.tinta);
    const etiqueta = paso.etiqueta
      ? crearEtiquetaCapsula(capas.frente, paso.etiqueta, {
          fondo: fondoEtiqueta,
          color: '#FFFFFF',
          borde: paleta.borde,
          fs: pasosCrudos.length === 3 ? 20 : 23,
          anchoMax: 320,
        })
      : null;

    const fraccionAuto = 0.08 + idx * (0.58 / Math.max(1, pasosCrudos.length - 1));
    const tEntrada = resolverTiempoEvento(paso.dispararEn || { fraccion: fraccionAuto }, {
      sincro,
      duracion: sincro.duracion,
      tBomba: sincro.tBomba,
      respaldoFraccion: fraccionAuto,
    });

    return { prop, etiqueta, pos, tEntrada, animacion: paso.animacion || 'peso' };
  });

  // Flechas conectoras entre nodos consecutivos
  const flechas = [];
  for (let i = 0; i < nodos.length - 1; i += 1) {
    const a = nodos[i].pos;
    const b = nodos[i + 1].pos;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.max(40, Math.hypot(dx, dy));
    const ux = dx / dist;
    const uy = dy / dist;
    const x1 = a.x + ux * 62;
    const y1 = a.y + uy * 62;
    const x2 = b.x - ux * 62;
    const y2 = b.y - uy * 62;
    const largo = Math.max(20, Math.hypot(x2 - x1, y2 - y1));

    const gFlecha = crearGrupoPapel(svgConectores, null, { x: 0, y: 0, opacidad: 0 });
    const linea = svgEl(
      'line',
      {
        x1: x1.toFixed(1),
        y1: y1.toFixed(1),
        x2: x2.toFixed(1),
        y2: y2.toFixed(1),
        stroke: paleta.acento,
        'stroke-width': 9,
        'stroke-linecap': 'round',
        'stroke-dasharray': largo.toFixed(1),
        'stroke-dashoffset': largo.toFixed(1),
      },
      gFlecha
    );
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
    const punta = crearGrupoPapel(gFlecha, null, { x: x2, y: y2, rot: ang, opacidad: 0 });
    svgEl('polygon', { points: '-18,-13 4,0 -18,13', fill: paleta.acento, stroke: paleta.borde, 'stroke-width': 3 }, punta);

    flechas.push({
      g: gFlecha,
      linea,
      punta,
      largo,
      x2,
      y2,
      ang,
      tIni: Math.max(nodos[i].tEntrada + 0.18, nodos[i + 1].tEntrada - 0.34),
      tFin: nodos[i + 1].tEntrada,
    });
  }

  const ultimo = nodos[nodos.length - 1];
  const anillo = crearAnillo(capas.medio, { color: paleta.alerta, grosor: 6 });

  return {
    actualizar(t) {
      for (let i = 0; i < nodos.length; i += 1) {
        const n = nodos[i];
        aplicarEntradaDeclarativa(n.prop, t, n.tEntrada, {
          animacion: n.animacion,
          x: n.pos.x,
          y: n.pos.y,
          escala: escalaBase,
          rot: (i % 2 ? 1 : -1) * 1.8 + respirarSutil(t + i * 0.7, 2.9, 1.4),
          ampRespirar: 4,
        });
        if (n.etiqueta) {
          aplicarEntradaDeclarativa(n.etiqueta, t, n.tEntrada + 0.12, {
            animacion: 'subir',
            x: n.pos.x,
            y: Math.min(826, n.pos.y + (nodos.length === 3 ? 66 : 88)),
            escala: 1,
            ampRespirar: 2.5,
          });
        }
      }

      for (const f of flechas) {
        const q = tramo(t, f.tIni, f.tFin, ease.inOut);
        if (q <= 0.002) {
          posicionarGrupo(f.g, { x: 0, y: 0, opacidad: 0 });
        } else {
          posicionarGrupo(f.g, { x: 0, y: 0, opacidad: 1 });
          f.linea.setAttribute('stroke-dashoffset', ((1 - q) * f.largo).toFixed(1));
          posicionarGrupo(f.punta, { x: f.x2, y: f.y2, rot: f.ang, opacidad: tramo(q, 0.72, 1, ease.out) });
        }
      }

      anillo.poner(t, ultimo.tEntrada, {
        x: ultimo.pos.x,
        y: ultimo.pos.y,
        r0: 45,
        r1: 210,
        dur: 0.45,
        col: paleta.alerta,
      });
    },
  };
}
