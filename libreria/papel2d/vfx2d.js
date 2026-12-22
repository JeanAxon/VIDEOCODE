// VFX expresivos 2D deterministas para Papel 2D y Cine 2D (@libreria/papel2d/vfx2d.js).
// Trazos dibujados en vivo, clima 2D (lluvia/nieve/chispas), líneas de velocidad, ondas de choque y globos diegéticos.
import { C, FUENTE } from './papel2d.js';
import { lim, mezcla, ease, hash01, tramo } from './fx2d.js';
import { asegurarSVG, crearGrupoPapel, posicionarGrupo, svgEl, textoSvg } from './svgPapel.js';

/**
 * 1. Trazo SVG animado (`stroke-dashoffset`) que se dibuja en vivo según progreso `p` [0..1].
 * Tipos: `'subrayado' | 'circulo' | 'flechaCurva' | 'tachon' | 'ruta'`.
 */
export function crearTrazoAnimado(
  capa,
  {
    tipo = 'subrayado',
    x = 360,
    y = 560,
    ancho = 260,
    alto = 80,
    color = C.naranja,
    grosor = 8,
    punteado = false,
    id = 'vc-trazo',
  } = {}
) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x, y });
  const mw = ancho / 2;
  const mh = alto / 2;

  let d = `M ${-mw} 0 Q 0 ${-mh * 0.25} ${mw} 0`;
  let longitud = ancho * 1.25;

  if (tipo === 'circulo') {
    d = `M ${-mw * 0.85} ${-mh * 0.4} C ${-mw} ${-mh * 1.1} ${mw} ${-mh * 1.1} ${mw * 0.92} 0 C ${mw * 0.95} ${mh * 1.05} ${-mw * 0.95} ${mh * 1.05} ${-mw * 0.78} ${-mh * 0.25}`;
    longitud = (ancho + alto) * 2.4;
  } else if (tipo === 'flechaCurva') {
    d = `M ${-mw} ${mh * 0.6} Q 0 ${-mh} ${mw} ${-mh * 0.15} M ${mw - 24} ${-mh * 0.15 - 18} L ${mw} ${-mh * 0.15} L ${mw - 22} ${-mh * 0.15 + 22}`;
    longitud = ancho * 1.65 + 70;
  } else if (tipo === 'tachon') {
    d = `M ${-mw} ${-mh * 0.55} L ${mw} ${mh * 0.55} M ${mw} ${-mh * 0.55} L ${-mw} ${mh * 0.55}`;
    longitud = Math.hypot(ancho, alto) * 2.2;
  } else if (tipo === 'ruta') {
    d = `M ${-mw} ${mh * 0.5} C ${-mw * 0.35} ${-mh * 0.9} ${mw * 0.35} ${mh * 0.9} ${mw} ${-mh * 0.5}`;
    longitud = ancho * 1.6;
  }

  const attrs = {
    d,
    fill: 'none',
    stroke: color,
    'stroke-width': grosor,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'stroke-dasharray': punteado ? `14 14` : `${longitud.toFixed(1)}`,
    'stroke-dashoffset': `${longitud.toFixed(1)}`,
  };
  const path = svgEl('path', attrs, g);

  return {
    grupo: g,
    path,
    actualizar(p = 1, { x: nx = x, y: ny = y, op = 1 } = {}) {
      const q = lim(p, 0, 1);
      posicionarGrupo(g, { x: nx, y: ny, opacidad: q <= 0.002 ? 0 : op });
      if (!punteado) {
        path.setAttribute('stroke-dashoffset', (longitud * (1 - ease.out(q))).toFixed(1));
      } else {
        path.setAttribute('stroke-dashoffset', ((1 - q) * 180).toFixed(1));
      }
    },
  };
}

/**
 * 2. Clima y partículas ambientales 2D en capa `frente` o `medio`.
 * Tipos: `'lluvia' | 'nieve' | 'chispas' | 'bruma'`.
 */
export function crearClima2D(
  capa,
  { tipo = 'lluvia', cantidad = 26, color = null, intensidad = 1.0, semilla = 1, id = 'vc-clima' } = {}
) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 0, y: 0 });
  const n = Math.max(4, Math.min(48, Math.floor(cantidad)));
  const col =
    color ||
    (tipo === 'lluvia' ? '#C7E2F7' : tipo === 'nieve' ? '#F5F9FC' : tipo === 'chispas' ? '#FFD166' : '#DCE6F2');

  const items = [];
  for (let i = 0; i < n; i += 1) {
    const x0 = hash01(semilla * 19 + i * 31) * 760 - 20;
    const y0 = hash01(semilla * 29 + i * 17) * 1280;
    const vel = 0.65 + hash01(semilla * 41 + i * 13) * 0.75;
    const tam = 0.7 + hash01(semilla * 53 + i * 7) * 0.8;
    const fase = hash01(semilla * 67 + i * 23) * Math.PI * 2;

    let el;
    if (tipo === 'lluvia') {
      el = svgEl(
        'line',
        {
          x1: 0,
          y1: 0,
          x2: -8 * tam,
          y2: 38 * tam,
          stroke: col,
          'stroke-width': (2.2 * tam).toFixed(1),
          'stroke-linecap': 'round',
          opacity: (0.48 * intensidad).toFixed(2),
        },
        g
      );
    } else if (tipo === 'bruma') {
      el = svgEl('ellipse', { cx: 0, cy: 0, rx: 130 * tam, ry: 42 * tam, fill: col, opacity: (0.14 * intensidad).toFixed(2) }, g);
    } else {
      el = svgEl(
        'circle',
        { cx: 0, cy: 0, r: (tipo === 'chispas' ? 4.5 : 5.5) * tam, fill: col, opacity: (0.72 * intensidad).toFixed(2) },
        g
      );
    }
    items.push({ el, x0, y0, vel, tam, fase });
  }

  return {
    grupo: g,
    actualizar(t = 0, { opacidad = 1 } = {}) {
      posicionarGrupo(g, { x: 0, y: 0, opacidad });
      const ts = Number.isFinite(t) ? t : 0;
      for (let i = 0; i < items.length; i += 1) {
        const it = items[i];
        let x = it.x0;
        let y = it.y0;
        if (tipo === 'lluvia') {
          y = (it.y0 + ts * 920 * it.vel) % 1360 - 40;
          x = ((it.x0 - ts * 190 * it.vel) % 780 + 780) % 780 - 30;
        } else if (tipo === 'nieve') {
          y = (it.y0 + ts * 120 * it.vel) % 1340 - 30;
          x = it.x0 + Math.sin(ts * 1.8 + it.fase) * 28;
        } else if (tipo === 'chispas') {
          y = ((it.y0 - ts * 165 * it.vel) % 1340 + 1340) % 1340 - 30;
          x = it.x0 + Math.sin(ts * 3.1 + it.fase) * 24;
        } else {
          x = ((it.x0 + ts * 45 * it.vel) % 920) - 100;
          y = it.y0 + Math.sin(ts * 0.7 + it.fase) * 14;
        }
        it.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      }
    },
  };
}

/**
 * 3. Líneas radiales de velocidad / impacto tipo cómic alrededor de un punto foco.
 */
export function crearLineasVelocidad2D(
  capa,
  { x = 360, y = 560, cantidad = 18, radioInt = 220, radioExt = 520, color = '#FFFFFF', grosor = 6, semilla = 1, id = 'vc-vel' } = {}
) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x, y, opacidad: 0 });
  const lineas = [];
  for (let i = 0; i < cantidad; i += 1) {
    const ang = (i / cantidad) * Math.PI * 2 + hash01(semilla * 17 + i * 11) * 0.14;
    const r1 = radioInt * (0.85 + hash01(semilla * 23 + i * 5) * 0.3);
    const r2 = radioExt * (0.9 + hash01(semilla * 31 + i * 7) * 0.2);
    const ln = svgEl(
      'line',
      {
        x1: (Math.cos(ang) * r1).toFixed(1),
        y1: (Math.sin(ang) * r1).toFixed(1),
        x2: (Math.cos(ang) * r2).toFixed(1),
        y2: (Math.sin(ang) * r2).toFixed(1),
        stroke: color,
        'stroke-width': (grosor * (0.65 + hash01(semilla * 43 + i * 3) * 0.7)).toFixed(1),
        'stroke-linecap': 'round',
      },
      g
    );
    lineas.push(ln);
  }
  return {
    grupo: g,
    actualizar(t = 0, { intensidad = 1, x: nx = x, y: ny = y } = {}) {
      const op = lim(intensidad, 0, 1);
      const rot = Math.floor(t * 15) * 4.5;
      const esc = 1 + Math.sin(t * 28) * 0.03;
      posicionarGrupo(g, { x: nx, y: ny, escala: esc, rot, opacidad: op });
    },
  };
}

/**
 * 4. Onda de choque radial (anillo expansivo con grosor decreciente para impactos / tBomba).
 */
export function crearOndaChoque2D(
  capa,
  { color = C.amarillo, radioMax = 260, grosorBase = 16, id = 'vc-onda' } = {}
) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 360, y: 560, opacidad: 0 });
  const circ = svgEl('circle', { cx: 0, cy: 0, r: 10, fill: 'none', stroke: color, 'stroke-width': grosorBase }, g);

  return {
    grupo: g,
    actualizar(t, tImpacto = 0, { x = 360, y = 560, duracion = 0.42 } = {}) {
      const p = tramo(t, tImpacto, tImpacto + duracion, ease.expoOut);
      if (t < tImpacto || p >= 0.995) {
        posicionarGrupo(g, { x, y, opacidad: 0 });
        return;
      }
      const r = mezcla(18, radioMax, p);
      const sw = Math.max(1.5, grosorBase * (1 - p));
      circ.setAttribute('r', r.toFixed(1));
      circ.setAttribute('stroke-width', sw.toFixed(1));
      posicionarGrupo(g, { x, y, opacidad: (1 - p) * 0.92 });
    },
  };
}

/**
 * 5. Destello estrella de 4 puntas (brillo especular para monedas, ideas, revelaciones).
 */
export function crearDestelloEstrella(
  capa,
  { color = '#FFF3B0', tamano = 42, id = 'vc-destello' } = {}
) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 360, y: 560, opacidad: 0 });
  const r = tamano;
  const ri = tamano * 0.24;
  svgEl(
    'path',
    {
      d: `M 0 ${-r} Q ${ri * 0.5} ${-ri * 0.5} ${r} 0 Q ${ri * 0.5} ${ri * 0.5} 0 ${r} Q ${-ri * 0.5} ${ri * 0.5} ${-r} 0 Q ${-ri * 0.5} ${-ri * 0.5} 0 ${-r} Z`,
      fill: color,
    },
    g
  );
  return {
    grupo: g,
    actualizar(t, { x = 360, y = 560, tInicio = 0, duracion = 0.55, escala = 1 } = {}) {
      const dt = t - tInicio;
      if (dt < 0 || dt > duracion) {
        posicionarGrupo(g, { x, y, opacidad: 0 });
        return;
      }
      const u = dt / duracion;
      const curva = Math.sin(u * Math.PI);
      posicionarGrupo(g, { x, y, escala: escala * (0.3 + 0.9 * curva), rot: u * 45, opacidad: curva });
    },
  };
}

/**
 * 6. Globo de diálogo o pensamiento diegético (alternativa narrativa al letrero See-Say).
 */
export function crearGloboDialogo2D(
  capa,
  {
    texto = '¿QUÉ?',
    ladoCola = 'izq',
    tipo = 'dialogo',
    fondo = '#FFFDF7',
    colorTexto = C.tinta,
    borde = C.tinta,
    ancho = 260,
    alto = 96,
    fs = 30,
    id = 'vc-globo',
  } = {}
) {
  const svg = asegurarSVG(capa, id);
  const g = crearGrupoPapel(svg, `${id}-g`, { x: 360, y: 420, opacidad: 0 });
  const mw = ancho / 2;
  const mh = alto / 2;
  const sxCola = ladoCola === 'der' ? 1 : -1;

  if (tipo === 'pensamiento') {
    svgEl('circle', { cx: sxCola * (mw * 0.42), cy: mh + 20, r: 9, fill: fondo, stroke: borde, 'stroke-width': 4 }, g);
    svgEl('circle', { cx: sxCola * (mw * 0.56), cy: mh + 36, r: 5, fill: fondo, stroke: borde, 'stroke-width': 3 }, g);
  } else {
    svgEl(
      'polygon',
      {
        points: `${sxCola * (mw * 0.22)},${mh - 4} ${sxCola * (mw * 0.5)},${mh + 26} ${sxCola * (mw * 0.48)},${mh - 4}`,
        fill: fondo,
        stroke: borde,
        'stroke-width': 5,
        'stroke-linejoin': 'round',
      },
      g
    );
  }

  svgEl('rect', { x: -mw, y: -mh, width: ancho, height: alto, rx: 24, fill: fondo, stroke: borde, 'stroke-width': 5 }, g);
  const txtEl = textoSvg(g, texto, { x: 0, y: fs * 0.34, fs, color: colorTexto, fuente: FUENTE });

  return {
    grupo: g,
    fijarTexto(nuevo) {
      txtEl.textContent = String(nuevo ?? '');
    },
    actualizar(p = 1, { x = 360, y = 420, escala = 1, rot = 0 } = {}) {
      const q = lim(p, 0, 1);
      const s = ease.back(q) * escala;
      posicionarGrupo(g, { x, y, escala: Math.max(0.01, s), rot, opacidad: q <= 0.01 ? 0 : 1 });
    },
  };
}
