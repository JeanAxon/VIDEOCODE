// Piezas gráficas del Laboratorio 2D (@libreria/laboratorio2d/piezas.js).
// Ficha de persona/estudio, etiqueta monoespaciada con cursor, llamada con línea guía,
// número grande, matriz de puntos, trazo de pulso, columnas comparativas y nube de partículas.
// Toda pieza devuelve `{ g, actualizar(t) }` y recibe sus tiempos (s) al construirse.
import {
  LAB,
  acento,
  svgEl,
  texto,
  anchoTexto,
  lim,
  ease,
  tramo,
  hash01,
  formatearNumero,
  poner,
  nuevoId,
} from './estilo.js';

/* ------------------------------------------------------------ esferas */

/** Relleno de esfera (degradado radial con brillo arriba-izquierda), cacheado por color en el <svg>. */
function rellenoEsfera(nodo, ac) {
  let svg = nodo;
  while (svg && svg.tagName && svg.tagName.toLowerCase() !== 'svg') svg = svg.parentNode;
  if (!svg || !svg.querySelector) return ac.base;
  // Id único por lienzo: un id repetido en otro beat (oculto) dejaría la esfera invisible.
  svg.__esferas = svg.__esferas || {};
  if (svg.__esferas[ac.base]) return svg.__esferas[ac.base];
  const id = nuevoId('esfera');
  {
    let defs = svg.querySelector(':scope > defs');
    if (!defs) defs = svgEl('defs', {}, svg);
    const rg = svgEl('radialGradient', { id, cx: '36%', cy: '32%', r: '70%' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': '#FFFFFF', 'stop-opacity': 0.85 }, rg);
    svgEl('stop', { offset: '18%', 'stop-color': ac.base }, rg);
    svgEl('stop', { offset: '78%', 'stop-color': ac.base }, rg);
    svgEl('stop', { offset: '100%', 'stop-color': ac.oscuro }, rg);
  }
  svg.__esferas[ac.base] = `url(#${id})`;
  return svg.__esferas[ac.base];
}

/* ----------------------------------------------------------- etiqueta mono */

/**
 * Etiqueta monoespaciada con barra de color y escritura tipo máquina.
 * @param {object} op `{ x, y, texto, acento, fs, tEntra, ancla: 'start'|'end', fondo: bool, cursor: bool }`
 */
export function crearEtiquetaLab(padre, op = {}) {
  const {
    x = 60,
    y = 200,
    texto: contenido = '',
    fs = 30,
    tEntra = 0.2,
    ancla = 'start',
    fondo = false,
    cursor = true,
    color = LAB.blanco,
  } = op;
  const ac = acento(op.acento || 'naranja');
  const g = svgEl('g', {}, padre);
  const ancho = anchoTexto(contenido, fs, true);
  const x0 = ancla === 'end' ? x - ancho : x;
  if (fondo) svgEl('rect', { x: x0 - 18, y: y - fs - 10, width: ancho + 40, height: fs + 26, rx: 6, fill: LAB.papel }, g);
  const barra = svgEl('rect', { x: x0 - 14, y: y - fs + 2, width: 5, height: fs + 4, fill: ac.base }, g);
  const t = texto(g, '', { x: x0, y, fs, mono: true, color: fondo ? LAB.tinta : color, ancla: 'start' });
  const cur = svgEl('rect', { x: x0, y: y - fs + 4, width: fs * 0.55, height: fs, fill: LAB.lima }, g);
  const n = String(contenido).length;
  const durEscritura = Math.min(1.1, 0.035 * n + 0.15);
  return {
    g,
    actualizar(tt) {
      const p = lim((tt - tEntra) / durEscritura);
      const k = Math.round(n * p);
      t.textContent = String(contenido).slice(0, k);
      g.setAttribute('opacity', tt >= tEntra ? '1' : '0');
      barra.setAttribute('height', ((fs + 4) * ease.out(lim((tt - tEntra) / 0.2))).toFixed(1));
      const xc = x0 + anchoTexto(String(contenido).slice(0, k), fs, true) + 4;
      cur.setAttribute('x', xc.toFixed(1));
      const parpadeo = Math.floor((tt - tEntra) * 2.5) % 2 === 0;
      cur.setAttribute('opacity', cursor && tt >= tEntra && (p < 1 || parpadeo) && tt < tEntra + durEscritura + 1.6 ? '1' : '0');
    },
  };
}

/* ------------------------------------------------------------------ llamada */

/**
 * Llamada: punto pulsante sobre una parte del objeto + línea guía en codo + etiqueta mono.
 * `punto` en coordenadas de lienzo; `etiqueta` también.
 */
export function crearLlamadaLab(padre, op = {}) {
  const { punto = [360, 560], etiqueta = [80, 300], texto: contenido = '', tEntra = 0.6, fs = 28 } = op;
  const ac = acento(op.acento || 'lima');
  const g = svgEl('g', {}, padre);
  const [px, py] = punto;
  const [ex, ey] = etiqueta;
  const codoX = px;
  const d = `M ${px} ${py} L ${codoX} ${ey - 10} L ${ex + (ex < px ? anchoTexto(contenido, fs, true) + 10 : -14)} ${ey - 10}`;
  const linea = svgEl('path', { d, fill: 'none', stroke: ac.base, 'stroke-width': 2.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g);
  const halo = svgEl('circle', { cx: px, cy: py, r: 16, fill: ac.base, 'fill-opacity': 0.25 }, g);
  const dot = svgEl('circle', { cx: px, cy: py, r: 7, fill: ac.base }, g);
  const et = crearEtiquetaLab(g, {
    x: ex,
    y: ey,
    texto: contenido,
    fs,
    tEntra: tEntra + 0.35,
    acento: op.acento || 'lima',
    cursor: false,
  });
  return {
    g,
    actualizar(t) {
      const vis = t >= tEntra;
      dot.setAttribute('opacity', vis ? '1' : '0');
      const pulso = vis ? 1 + 0.5 * ((t - tEntra) % 1.2) / 1.2 : 0;
      halo.setAttribute('r', (16 * pulso).toFixed(1));
      halo.setAttribute('fill-opacity', vis ? (0.35 * (1 - ((t - tEntra) % 1.2) / 1.2)).toFixed(2) : '0');
      linea.setAttribute('stroke-dashoffset', (1200 * (1 - ease.out(lim((t - tEntra) / 0.45)))).toFixed(1));
      et.actualizar(t);
    },
  };
}

/* -------------------------------------------------------------------- ficha */

/**
 * Ficha crema de persona, institución o estudio (nombre grande, rol mono, año en acento).
 */
export function crearFichaLab(padre, op = {}) {
  const { x = 360, y = 320, nombre = '', rol = '', anio = '', tEntra = 0.2, ancho = 600 } = op;
  const ac = acento(op.acento || 'azul');
  const g = svgEl('g', {}, padre);
  const cuerpo = svgEl('g', {}, g);
  // Nombre en 1–2 líneas de grotesca pesada (nunca < 36 px).
  const palabras = String(nombre).toUpperCase().split(/\s+/).filter(Boolean);
  const maxCar = 16;
  const lineas = [];
  let actual = '';
  for (const w of palabras) {
    if ((actual + ' ' + w).trim().length > maxCar && actual) {
      lineas.push(actual);
      actual = w;
    } else actual = (actual + ' ' + w).trim();
  }
  if (actual) lineas.push(actual);
  const lineasN = lineas.slice(0, 2);
  const largo = Math.max(...lineasN.map((l) => l.length), 4);
  const fsNombre = Math.max(36, Math.min(52, Math.floor((ancho - 70) / (largo * 0.6))));
  const h = 74 + lineasN.length * fsNombre * 1.05 + 40;
  svgEl('rect', { x: -ancho / 2 + 8, y: -h / 2 + 10, width: ancho, height: h, rx: 10, fill: '#000000', 'fill-opacity': 0.45 }, cuerpo);
  svgEl('rect', { x: -ancho / 2, y: -h / 2, width: ancho, height: h, rx: 10, fill: LAB.papel }, cuerpo);
  svgEl('rect', { x: -ancho / 2, y: -h / 2, width: 10, height: h, rx: 3, fill: ac.base }, cuerpo);
  lineasN.forEach((l, i) => texto(cuerpo, l, { x: -ancho / 2 + 34, y: -h / 2 + 24 + fsNombre * (i + 1) * 1.02, fs: fsNombre, color: LAB.tinta, ancla: 'start' }));
  const yLinea = -h / 2 + 40 + fsNombre * lineasN.length * 1.05;
  svgEl('rect', { x: -ancho / 2 + 34, y: yLinea, width: ancho - 68, height: 2, fill: '#C9C3B5' }, cuerpo);
  texto(cuerpo, rol, { x: -ancho / 2 + 34, y: h / 2 - 22, fs: 28, mono: true, color: ac.oscuro, ancla: 'start', mayusculas: true });
  if (anio) texto(cuerpo, String(anio), { x: ancho / 2 - 30, y: h / 2 - 20, fs: 40, mono: true, color: ac.base, ancla: 'end' });
  return {
    g,
    actualizar(t) {
      const p = ease.out(lim((t - tEntra) / 0.45));
      const rot = (1 - p) * -6 + Math.sin(t * 0.7) * 0.4;
      poner(g, { x: x + (1 - p) * -40, y: y + (1 - p) * 30, rot, escala: 0.92 + 0.08 * p, opacidad: t >= tEntra ? 1 : 0 });
    },
  };
}

/* ------------------------------------------------------------ número grande */

/**
 * Cifra grande que cuenta hasta `valor`, con prefijo/sufijo y una línea de contexto mono.
 */
export function crearNumeroLab(padre, op = {}) {
  const {
    x = 360,
    y = 330,
    valor = 0,
    prefijo = '',
    sufijo = '',
    decimales = 0,
    contexto = '',
    tEntra = 0.2,
    durConteo = 1.2,
    fs = 150,
  } = op;
  const ac = acento(op.acento || 'naranja');
  const g = svgEl('g', {}, padre);
  const num = texto(g, '', { x, y, fs, color: ac.base, espaciado: -4 });
  const ctx = contexto ? texto(g, contexto, { x, y: y + 64, fs: 34, mono: true, color: LAB.blanco, mayusculas: true }) : null;
  return {
    g,
    actualizar(t) {
      const p = ease.out(lim((t - tEntra) / durConteo));
      num.textContent = `${prefijo}${formatearNumero(valor * p, decimales)}${sufijo}`;
      g.setAttribute('opacity', t >= tEntra ? '1' : '0');
      const s = 0.9 + 0.1 * ease.back(lim((t - tEntra) / 0.4));
      g.setAttribute('transform', `translate(${x} ${y}) scale(${s.toFixed(3)}) translate(${-x} ${-y})`);
      if (ctx) ctx.setAttribute('opacity', lim((t - tEntra - 0.4) / 0.3).toFixed(2));
    },
  };
}

/* ---------------------------------------------------------- matriz de puntos */

/**
 * Matriz de `total` puntos donde `marcados` se encienden en acento (de 1 en 1, rápido).
 * Lectura inmediata de proporciones ("7 de cada 10").
 */
export function crearMatrizLab(padre, op = {}) {
  const { x = 360, y = 620, total = 100, marcados = 30, columnas = 10, paso = 46, tEntra = 0.4, durLlenado = 1.6 } = op;
  const ac = acento(op.acento || 'naranja');
  const g = svgEl('g', {}, padre);
  const filas = Math.ceil(total / columnas);
  let esfera = null;
  const x0 = x - ((columnas - 1) * paso) / 2;
  const y0 = y - ((filas - 1) * paso) / 2;
  const puntos = [];
  for (let i = 0; i < total; i += 1) {
    const cx = x0 + (i % columnas) * paso;
    const cy = y0 + Math.floor(i / columnas) * paso;
    const c = svgEl('circle', { cx, cy, r: paso * 0.43, fill: 'none', stroke: '#4A4858', 'stroke-width': Math.max(2, paso * 0.05) }, g);
    puntos.push({ c, cx, cy });
  }
  return {
    g,
    actualizar(t) {
      // Corte seco: la rejilla aparece completa y el llenado arranca en el acto.
      g.setAttribute('opacity', t >= tEntra ? '1' : '0');
      const nOn = Math.ceil(marcados * ease.out(lim((t - tEntra) / durLlenado)));
      const tFin = tEntra + durLlenado;
      if (!esfera) esfera = rellenoEsfera(g, ac);
      puntos.forEach(({ c, cx, cy }, i) => {
        const on = i < nOn;
        c.setAttribute('fill', on ? esfera : 'none');
        c.setAttribute('stroke', on ? ac.oscuro : '#4A4858');
        // Ola continua tras el llenado: los puntos marcados respiran en secuencia.
        const ola = on && t > tFin ? 1 + 0.12 * Math.max(0, Math.sin((t - tFin) * 3 - i * 0.5)) : 1;
        c.setAttribute('transform', `translate(${cx} ${cy}) scale(${ola.toFixed(3)}) translate(${-cx} ${-cy})`);
      });
    },
  };
}

/* ------------------------------------------------------------- trazo pulso */

/**
 * Trazo que se dibuja solo (pulso tipo electrocardiograma o línea de tendencia) con punto guía.
 * `forma`: 'pulso' | 'sube' | 'baja' | 'plano'.
 */
export function crearTrazoLab(padre, op = {}) {
  const { x = 60, y = 560, ancho = 600, alto = 160, forma: tipo = 'pulso', tEntra = 0.2, dur = 1.6 } = op;
  const ac = acento(op.acento || 'lima');
  const g = svgEl('g', {}, padre);
  const n = 60;
  const pts = [];
  for (let i = 0; i <= n; i += 1) {
    const u = i / n;
    let v = 0;
    if (tipo === 'pulso') {
      const fase = (u * 4) % 1;
      v = fase > 0.42 && fase < 0.5 ? -1 : fase >= 0.5 && fase < 0.56 ? 0.55 : 0;
    } else if (tipo === 'sube') v = -u * u;
    else if (tipo === 'baja') v = -(1 - u) * (1 - u) + 0.0;
    pts.push([x + u * ancho, y + v * alto]);
  }
  svgEl('line', { x1: x, y1: y + 2, x2: x + ancho, y2: y + 2, stroke: '#2A2A34', 'stroke-width': 2, 'stroke-dasharray': '6 8' }, g);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const largo = ancho * 2.2 + alto * 6;
  const linea = svgEl('path', { d, fill: 'none', stroke: ac.base, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-dasharray': largo, 'stroke-dashoffset': largo }, g);
  const guia = svgEl('circle', { r: 8, fill: ac.base }, g);
  const halo = svgEl('circle', { r: 18, fill: ac.base, 'fill-opacity': 0.25 }, g);
  return {
    g,
    actualizar(t) {
      const p = ease.inOut(lim((t - tEntra) / dur));
      linea.setAttribute('stroke-dashoffset', (largo * (1 - p)).toFixed(1));
      const idx = Math.min(n, Math.round(p * n));
      const [gx, gy] = pts[idx];
      for (const c of [guia, halo]) {
        c.setAttribute('cx', gx.toFixed(1));
        c.setAttribute('cy', gy.toFixed(1));
      }
      g.setAttribute('opacity', t >= tEntra ? '1' : '0');
    },
  };
}

/* ---------------------------------------------------------- comparación */

/**
 * Dos hileras de puntos enfrentadas con su cifra (A vs B) y eje central con nodos.
 */
export function crearComparacionLab(padre, op = {}) {
  const {
    y = 560,
    izquierda = { etiqueta: 'A', valor: 10, acento: 'naranja' },
    derecha = { etiqueta: 'B', valor: 5, acento: 'lila' },
    tEntra = 0.3,
    dur = 1.4,
  } = op;
  const g = svgEl('g', {}, padre);
  svgEl('line', { x1: 360, y1: y - 230, x2: 360, y2: y + 230, stroke: '#3A3A46', 'stroke-width': 2 }, g);
  const maxV = Math.max(1, Number(izquierda.valor) || 0, Number(derecha.valor) || 0);
  const lados = [];
  for (const [lado, signo] of [[izquierda, -1], [derecha, 1]]) {
    const ac = acento(lado.acento || (signo < 0 ? 'naranja' : 'lila'));
    const n = Math.max(1, Math.round((Number(lado.valor) / maxV) * 40));
    const puntos = [];
    for (let i = 0; i < n; i += 1) {
      const col = i % 8;
      const fila = Math.floor(i / 8);
      const px = 360 + signo * (40 + col * 36);
      const py = y - 40 + fila * 36;
      puntos.push(svgEl('circle', { cx: px, cy: py, r: 14, fill: rellenoEsfera(padre, ac) }, g));
    }
    const cx = 360 + signo * 180;
    const cifra = texto(g, '', { x: cx, y: y - 150, fs: 104, color: ac.base, espaciado: -3 });
    const suf = texto(g, String(lado.sufijo || '').trim(), { x: cx, y: y - 104, fs: 30, mono: true, color: ac.base, mayusculas: true });
    const et = texto(g, lado.etiqueta || '', { x: cx, y: y - 280, fs: 30, mono: true, color: LAB.blanco, mayusculas: true });
    lados.push({ signo, puntos, cifra, suf, et, valor: Number(lado.valor) || 0, dec: lado.decimales || 0, prefijo: lado.prefijo || '' });
  }
  const nodo = svgEl('circle', { cx: 360, cy: y, r: 18, fill: LAB.noche, stroke: LAB.blanco, 'stroke-width': 3 }, g);
  return {
    g,
    /** `enfasis` = -1 izquierda, 1 derecha, 0 ninguno: el otro lado se apaga. */
    actualizar(t, enfasis = 0) {
      g.setAttribute('opacity', t >= tEntra ? '1' : '0');
      lados.forEach((L, k) => {
        const apagado = enfasis !== 0 && L.signo !== enfasis;
        for (const el of [L.cifra, L.suf, L.et]) el.setAttribute('display', apagado ? 'none' : 'inline');
        const tk = tEntra + k * 0.35;
        const p = ease.out(lim((t - tk) / dur));
        const on = Math.round(L.puntos.length * p);
        L.puntos.forEach((c, i) => {
          const brillo = 0.75 + 0.25 * Math.sin(t * 2.2 - i * 0.35);
          c.setAttribute('opacity', i < on ? (apagado ? 0.18 : brillo).toFixed(2) : '0');
        });
        L.cifra.textContent = `${L.prefijo}${formatearNumero(L.valor * p, L.dec)}`;
        L.et.setAttribute('opacity', lim((t - tk) / 0.3).toFixed(2));
        L.suf.setAttribute('opacity', lim((t - tk - 0.2) / 0.3).toFixed(2));
      });
      nodo.setAttribute('r', (18 + Math.sin(t * 3) * 2).toFixed(1));
    },
  };
}

/* ------------------------------------------------------ nube de partículas */

/** Puntos objetivo de figuras simples (coordenadas relativas, radio ~1). */
function figuraObjetivo(figura, n) {
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    const u = i / n;
    const h1 = hash01(i * 12.9898 + 4.1);
    const h2 = hash01(i * 78.233 + 1.7);
    if (figura === 'casa') {
      if (u < 0.3) {
        const k = u / 0.3;
        pts.push(k < 0.5 ? [-1 + k * 2, -0.2 - k * 2 * 0.8] : [(k - 0.5) * 2, -1 + (k - 0.5) * 2 * 0.8]);
      } else pts.push([-0.75 + h1 * 1.5, -0.15 + h2 * 1.1]);
    } else if (figura === 'flecha_baja') {
      if (u < 0.55) pts.push([-0.18 + h1 * 0.36, -1 + h2 * 1.2]);
      else {
        const k = h1;
        const ancho = (1 - h2) * 0.8;
        pts.push([(k - 0.5) * 2 * ancho, 0.2 + h2 * 0.8]);
      }
    } else if (figura === 'dolar') {
      const a = u * Math.PI * 4;
      const s = Math.sin(a / 2);
      pts.push([0.55 * Math.sin(a) * (u < 0.5 ? 1 : -1), -0.9 + u * 1.8 + 0.05 * s]);
    } else if (figura === 'corazon') {
      const a = u * Math.PI * 2;
      const xx = 16 * Math.pow(Math.sin(a), 3);
      const yy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      const r = 0.7 + 0.3 * h1;
      pts.push([(xx / 17) * r, (yy / 17) * r]);
    } else {
      // círculo lleno
      const a = h1 * Math.PI * 2;
      const r = Math.sqrt(h2);
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }
  return pts;
}

/**
 * Partículas dispersas que se ensamblan en una figura (`circulo`, `casa`, `dolar`,
 * `corazon`, `flecha_baja`) y luego respiran.
 */
export function crearNubeLab(padre, op = {}) {
  const { x = 360, y = 520, radio = 250, figura = 'circulo', n = 340, tEntra = 0.2, dur = 1.6, semilla = 7 } = op;
  const ac = acento(op.acento || 'naranja');
  const ac2 = acento(op.acento2 || 'lila');
  const g = svgEl('g', {}, padre);
  const objetivo = figuraObjetivo(figura, n);
  const parts = [];
  for (let i = 0; i < n; i += 1) {
    const a = hash01(semilla * 3 + i * 1.31) * Math.PI * 2;
    const d = 380 + hash01(semilla + i * 2.7) * 420;
    const c = svgEl('circle', { r: 4 + hash01(i * 5.1) * 3.5, fill: i % 3 === 0 ? ac2.base : ac.base }, g);
    parts.push({ c, sx: x + Math.cos(a) * d, sy: y + Math.sin(a) * d, tx: x + objetivo[i][0] * radio, ty: y + objetivo[i][1] * radio, retraso: hash01(i * 9.7) * 0.45 });
  }
  return {
    g,
    actualizar(t) {
      for (const P of parts) {
        const p = ease.inOut(lim((t - tEntra - P.retraso) / dur));
        const resp = Math.sin(t * 1.6 + P.retraso * 20) * 3 * p;
        P.c.setAttribute('cx', (P.sx + (P.tx - P.sx) * p + resp).toFixed(1));
        P.c.setAttribute('cy', (P.sy + (P.ty - P.sy) * p).toFixed(1));
      }
      g.setAttribute('opacity', t >= tEntra ? '1' : '0');
    },
  };
}

/* ------------------------------------------------------------- titular */

/**
 * Palabra/frase titular grande (la que "golpea"), con resaltado opcional en acento.
 * `resaltar`: palabra del titular que va en color.
 */
export function crearTitularLab(padre, op = {}) {
  const { x = 360, y = 210, texto: contenido = '', resaltar = '', fs = 76, tEntra = 0.15, color = LAB.blanco } = op;
  const ac = acento(op.acento || 'naranja');
  const g = svgEl('g', {}, padre);
  const palabras = String(contenido).split(/\s+/).filter(Boolean);
  // Reparto en hasta 2 líneas de ~14 caracteres.
  const lineas = [];
  let actual = '';
  for (const p of palabras) {
    if ((actual + ' ' + p).trim().length > 14 && actual) {
      lineas.push(actual);
      actual = p;
    } else actual = (actual + ' ' + p).trim();
  }
  if (actual) lineas.push(actual);
  const fsEf = Math.min(fs, Math.floor(640 / Math.max(6, Math.max(...lineas.map((l) => l.length)) * 0.6)));
  const elems = lineas.map((linea, i) => {
    const el = svgEl('text', {
      x,
      y: y + i * fsEf * 1.02,
      'text-anchor': 'middle',
      'font-family': "'Bricolage Grotesque', 'Montserrat', sans-serif",
      'font-size': fsEf,
      'font-weight': 800,
      'letter-spacing': -1,
      fill: color,
    }, g);
    for (const w of linea.split(' ')) {
      const ts = svgEl('tspan', { fill: resaltar && w.toLowerCase().includes(String(resaltar).toLowerCase()) ? ac.base : color }, el);
      ts.textContent = `${w} `;
    }
    return el;
  });
  return {
    g,
    actualizar(t) {
      elems.forEach((el, i) => {
        const p = tramo(t, tEntra + i * 0.12, tEntra + i * 0.12 + 0.28, ease.out);
        el.setAttribute('opacity', p.toFixed(3));
        el.setAttribute('transform', `translate(0 ${((1 - p) * 26).toFixed(1)})`);
      });
    },
  };
}
