// Iconos editoriales deterministas para dormir_lado_izquierdo_vs_derecho.
import { svgEl, crearGrupoPapel, posicionarGrupo, textoSvg } from '@libreria/papel2d/index.js';
import { PALETA_SALUD } from './anatomiaEstomago.js';

export function crearTarjetaComparativa(padre, {
  x = 360,
  y = 580,
  tituloIzq = 'LADO DERECHO',
  subIzq = 'Puerta sumergida',
  tituloDer = 'LADO IZQUIERDO',
  subDer = 'Puerta despejada',
} = {}) {
  const svg = svgEl('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    style: 'position:absolute;inset:0;width:720px;height:1280px;display:block;pointer-events:none;',
  });
  padre.appendChild(svg);

  const g = crearGrupoPapel(svg, null, { x, y });

  const gIzq = svgEl('g', { transform: 'translate(-152, 0)' }, g);
  svgEl('rect', { x: -130, y: -120, width: 260, height: 240, rx: 24, fill: PALETA_SALUD.rojoSuave, stroke: PALETA_SALUD.rojoAlerta, 'stroke-width': 5 }, gIzq);
  svgEl('circle', { cx: 0, cy: -42, r: 34, fill: PALETA_SALUD.rojoAlerta }, gIzq);
  svgEl('path', { d: 'M -12,-54 L 12,-30 M 12,-54 L -12,-30', stroke: '#FFFFFF', 'stroke-width': 6.5, 'stroke-linecap': 'round' }, gIzq);
  textoSvg(gIzq, tituloIzq, { x: 0, y: 24, fs: 22, peso: 900, color: PALETA_SALUD.rojoAlerta });
  textoSvg(gIzq, subIzq, { x: 0, y: 58, fs: 19, peso: 700, color: PALETA_SALUD.tinta });

  const gDer = svgEl('g', { transform: 'translate(152, 0)' }, g);
  svgEl('rect', { x: -130, y: -120, width: 260, height: 240, rx: 24, fill: PALETA_SALUD.verdeSuave, stroke: PALETA_SALUD.verdeOk, 'stroke-width': 5 }, gDer);
  svgEl('circle', { cx: 0, cy: -42, r: 34, fill: PALETA_SALUD.verdeOk }, gDer);
  svgEl('path', { d: 'M -14,-42 L -4,-31 L 16,-53', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 6.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gDer);
  textoSvg(gDer, tituloDer, { x: 0, y: 24, fs: 22, peso: 900, color: PALETA_SALUD.verdeOk });
  textoSvg(gDer, subDer, { x: 0, y: 58, fs: 19, peso: 700, color: PALETA_SALUD.tinta });

  return {
    svg,
    actualizar({ px = x, py = y, esc = 1, opacidad = 1, foco = 0 } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, opacidad });
      gIzq.setAttribute('opacity', foco === 2 ? '0.45' : '1');
      gDer.setAttribute('opacity', foco === 1 ? '0.45' : '1');
    },
  };
}

export function crearCorazonPulso(padre, { x = 360, y = 580, escala = 1 } = {}) {
  const svg = svgEl('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    style: 'position:absolute;inset:0;width:720px;height:1280px;display:block;pointer-events:none;',
  });
  padre.appendChild(svg);
  const g = crearGrupoPapel(svg, null, { x, y, escala });
  const anillo = svgEl('circle', { cx: 0, cy: 0, r: 92, fill: 'none', stroke: '#DC2626', 'stroke-width': 4, opacity: '0.4' }, g);
  const corazon = svgEl('path', {
    d: 'M 0,68 C -10,58 -84,8 -84,-34 C -84,-68 -56,-88 -30,-88 C -12,-88 0,-74 0,-60 C 0,-74 12,-88 30,-88 C 56,-88 84,-68 84,-34 C 84,8 10,58 0,68 Z',
    fill: '#EF4444',
    stroke: PALETA_SALUD.tinta,
    'stroke-width': 5.5,
    'stroke-linejoin': 'round',
  }, g);
  svgEl('path', {
    d: 'M -52,-8 L -28,-8 L -18,-28 L -4,14 L 10,-36 L 22,-8 L 52,-8',
    fill: 'none',
    stroke: '#FFFFFF',
    'stroke-width': 5,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  }, g);
  return {
    svg,
    actualizar({ tSeg = 0, px = x, py = y, esc = escala, opacidad = 1 } = {}) {
      const latido = 1 + 0.08 * Math.pow(Math.max(0, Math.sin(tSeg * 4.2)), 6);
      posicionarGrupo(g, { x: px, y: py, escala: esc * latido, opacidad });
      const pr = (tSeg * 0.9) % 1;
      anillo.setAttribute('r', (86 + pr * 75).toFixed(1));
      anillo.setAttribute('opacity', ((1 - pr) * 0.55).toFixed(2));
      corazon.setAttribute('opacity', '1');
    },
  };
}

export function crearPlatoCena(padre, { x = 360, y = 580, escala = 1, tachado = false } = {}) {
  const svg = svgEl('svg', {
    viewBox: '0 0 720 1280',
    width: '720',
    height: '1280',
    style: 'position:absolute;inset:0;width:720px;height:1280px;display:block;pointer-events:none;',
  });
  padre.appendChild(svg);
  const g = crearGrupoPapel(svg, null, { x, y, escala });
  svgEl('circle', { cx: 0, cy: 0, r: 108, fill: '#FFFFFF', stroke: PALETA_SALUD.tinta, 'stroke-width': 5 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 78, fill: '#FEF3C7', stroke: '#D97706', 'stroke-width': 3 }, g);
  // Comida (rebanada picante/grasosa estilizada)
  svgEl('path', { d: 'M -46,24 L 0,-54 L 46,24 Z', fill: '#F59E0B', stroke: PALETA_SALUD.tinta, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
  svgEl('circle', { cx: -8, cy: -8, r: 8, fill: '#DC2626' }, g);
  svgEl('circle', { cx: 14, cy: 6, r: 7, fill: '#DC2626' }, g);
  svgEl('circle', { cx: 0, cy: 14, r: 6, fill: '#DC2626' }, g);
  // Vapor caliente
  const vapores = [];
  for (let i = -1; i <= 1; i++) {
    const v = svgEl('path', {
      d: `M ${i * 28},-70 Q ${i * 28 - 8},-92 ${i * 28},-112`,
      fill: 'none',
      stroke: '#E85D04',
      'stroke-width': 4,
      'stroke-linecap': 'round',
      opacity: '0.6',
    }, g);
    vapores.push({ el: v, i });
  }
  const gTachon = svgEl('g', { opacity: tachado ? '1' : '0' }, g);
  svgEl('line', { x1: -88, y1: -88, x2: 88, y2: 88, stroke: PALETA_SALUD.rojoAlerta, 'stroke-width': 13, 'stroke-linecap': 'round' }, gTachon);
  svgEl('line', { x1: 88, y1: -88, x2: -88, y2: 88, stroke: PALETA_SALUD.rojoAlerta, 'stroke-width': 13, 'stroke-linecap': 'round' }, gTachon);

  return {
    svg,
    actualizar({ tSeg = 0, px = x, py = y, esc = escala, opacidad = 1, mostrarTachon = tachado } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, opacidad });
      gTachon.setAttribute('opacity', mostrarTachon ? '1' : '0');
      for (const v of vapores) {
        const dy = ((tSeg * 24 + (v.i + 2) * 14) % 24);
        v.el.setAttribute('transform', `translate(0, ${(-dy).toFixed(1)})`);
        v.el.setAttribute('opacity', (0.35 + 0.45 * Math.sin(tSeg * 2.5 + v.i)).toFixed(2));
      }
    },
  };
}
