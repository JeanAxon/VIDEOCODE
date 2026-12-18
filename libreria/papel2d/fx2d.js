// Utilidades deterministas compartidas de animación, color, sincronía SFX y partículas (@libreria/papel2d).
// Prohibido Math.random, Date.now y performance.now: todo depende únicamente de tSeg / p / semilla.

export const lim = (v, min = 0, max = 1) => Math.max(min, Math.min(max, Number.isFinite(v) ? v : min));
export const mezcla = (a, b, t) => a + (b - a) * t;

/** Número pseudoaleatorio determinista estable en [0, 1). */
export function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Ruido de valor 1D suave con smoothstep en [0, 1). */
export function ruido1(x) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return mezcla(hash01(i), hash01(i + 1), u);
}

/** Interpola dos colores hex #RRGGBB canal por canal y devuelve rgb(r,g,b). */
export function mezclaColor(a, b, q) {
  const t = lim(q);
  const parse = (hex) => {
    const h = String(hex || '#000000').replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(full, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  return `rgb(${Math.round(mezcla(r1, r2, t))},${Math.round(mezcla(g1, g2, t))},${Math.round(mezcla(b1, b2, t))})`;
}

/** Curvas de easing completas de estudio. */
export const ease = {
  lineal: (t) => t,
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  rebote: (t) => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) {
      const u = t - 1.5 / d1;
      return n1 * u * u + 0.75;
    }
    if (t < 2.5 / d1) {
      const u = t - 2.25 / d1;
      return n1 * u * u + 0.9375;
    }
    const u = t - 2.625 / d1;
    return n1 * u * u + 0.984375;
  },
  expoOut: (t) => (t >= 1 ? 1 : t <= 0 ? 0 : 1 - Math.pow(2, -10 * t)),
  elastico: (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
  },
  anticipar: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return c3 * t * t * t - c1 * t * t;
  },
  pasos: (n) => (t) => Math.floor(lim(t) * n) / n,
  sinInOut: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  anticiparSalida: (t, fuerza = 0.14) => anticiparSalida(t, fuerza),
  llegadaConPeso: (t, rebote = 0.12) => llegadaConPeso(t, rebote),
};

/** Curva determinista con anticipación breve (retroceso controlado) antes de acelerar [0..1]. */
export function anticiparSalida(p, fuerza = 0.14) {
  const q = lim(Number.isFinite(p) ? p : 0);
  if (q <= 0) return 0;
  if (q >= 1) return 1;
  const k = Math.max(0, Math.min(0.6, Number.isFinite(fuerza) ? fuerza : 0.14));
  const u = Math.min(1, Math.max(0, q / 0.38));
  const retroceso = -6.75 * k * u * (1 - u) * (1 - u);
  return ease.inOut(q) + retroceso;
}

/** Curva determinista de llegada con peso: rebasa brevemente y asienta suave en 1 [0..1]. */
export function llegadaConPeso(p, rebote = 0.12) {
  const q = lim(Number.isFinite(p) ? p : 0);
  if (q <= 0) return 0;
  if (q >= 1) return 1;
  const r = Math.max(0, Math.min(0.45, Number.isFinite(rebote) ? rebote : 0.12));
  const u = Math.min(1, Math.max(0, (q - 0.5) / 0.5));
  const sobrepaso = 16 * r * u * u * (1 - u) * (1 - u);
  return ease.out(q) + sobrepaso;
}

/** Oscilación senoidal continua y determinista para holds de lectura con vida secundaria. */
export function respirarSutil(t, periodo = 2.4, amplitud = 1) {
  const ts = Number.isFinite(t) ? t : 0;
  const per = Number.isFinite(periodo) && periodo > 0.05 ? periodo : 2.4;
  const amp = Number.isFinite(amplitud) ? amplitud : 1;
  return Math.sin((ts * Math.PI * 2) / per) * amp;
}

/** Progreso [0..1] dentro del tramo [a, b] de `v`, con curva `f`. */
export function tramo(v, a, b, f = ease.out) {
  if (b <= a) return v >= b ? 1 : 0;
  return f(lim((v - a) / (b - a)));
}

/** Índice de fotograma exacto de un instante en segundos. */
export function fotogramaDe(tSeg, fps = 30) {
  return Math.floor(tSeg * fps + 1e-6);
}

/** Devuelve el mapa { nombreSfx: [tSeg, ...] } del beat `n` desde un objeto ANCLAS. */
export function sfxEn(anclas, n) {
  const id = typeof n === 'string' ? n : `beat_${String(n).padStart(2, '0')}`;
  const datos = anclas && anclas[id];
  return datos && datos.sfx ? datos.sfx : {};
}

/** Busca el instante { t0, t1 } de una palabra o frase en un objeto ANCLAS. */
export function tiempoPalabra(anclas, n, buscar, ocurrencia = 0) {
  const id = typeof n === 'string' ? n : `beat_${String(n).padStart(2, '0')}`;
  const datos = anclas && anclas[id];
  if (!datos || !Array.isArray(datos.palabras)) return { t0: 1.0, t1: 1.4 };
  const norm = (s) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9$]+/g, ' ')
      .trim();
  const objetivo = norm(buscar);
  const tokens = objetivo.split(' ').filter(Boolean);
  let encontrados = 0;
  for (let i = 0; i < datos.palabras.length; i += 1) {
    if (tokens.length === 1) {
      if (norm(datos.palabras[i].txt).includes(tokens[0])) {
        if (encontrados === ocurrencia) return { t0: datos.palabras[i].t0, t1: datos.palabras[i].t1 };
        encontrados += 1;
      }
    } else if (i + tokens.length <= datos.palabras.length) {
      let ok = true;
      for (let j = 0; j < tokens.length; j += 1) {
        if (!norm(datos.palabras[i + j].txt).includes(tokens[j])) {
          ok = false;
          break;
        }
      }
      if (ok) {
        if (encontrados === ocurrencia) {
          return { t0: datos.palabras[i].t0, t1: datos.palabras[i + tokens.length - 1].t1 };
        }
        encontrados += 1;
      }
    }
  }
  return { t0: (datos.duracion || 6) * 0.45, t1: (datos.duracion || 6) * 0.55 };
}

/** Crea un sistema determinista de `n` partículas (máx. 24). Formas: 'cuadro'|'triangulo'|'moneda'|'chispa'|'papel'. */
export function crearParticulas(padre, n = 8, forma = 'cuadro', { colores = ['#14121F', '#19D46B', '#FF9F1C', '#5B2EFF', '#FF3B30'] } = {}) {
  const cant = Math.min(24, Math.max(1, n));
  const cont = document.createElement('div');
  Object.assign(cont.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: '720px',
    height: '1280px',
    pointerEvents: 'none',
    display: 'none',
  });
  padre.appendChild(cont);

  const nodos = [];
  for (let i = 0; i < cant; i += 1) {
    const el = document.createElement('div');
    const col = colores[i % colores.length];
    Object.assign(el.style, { position: 'absolute', left: '0px', top: '0px', transformOrigin: '50% 50%', display: 'none' });
    if (forma === 'moneda') {
      el.innerHTML = `<svg width="42" height="42" viewBox="0 0 42 42" style="display:block;overflow:visible"><circle cx="21" cy="21" r="18" fill="#19D46B" stroke="#14121F" stroke-width="5"/><text x="21" y="29" text-anchor="middle" font-size="22" font-weight="900" fill="#14121F" font-family="Montserrat,sans-serif">$</text></svg>`;
    } else if (forma === 'triangulo') {
      el.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20" style="display:block;overflow:visible"><polygon points="10,2 18,18 2,18" fill="${col}" stroke="#14121F" stroke-width="3" stroke-linejoin="round"/></svg>`;
    } else if (forma === 'chispa') {
      el.innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18" style="display:block;overflow:visible"><rect x="3" y="3" width="12" height="12" rx="2" fill="${col}" stroke="#14121F" stroke-width="3"/></svg>`;
    } else if (forma === 'papel') {
      el.innerHTML = `<svg width="22" height="14" viewBox="0 0 22 14" style="display:block;overflow:visible"><rect x="2" y="2" width="18" height="10" rx="2" fill="${col}" stroke="#14121F" stroke-width="2.5"/></svg>`;
    } else {
      el.innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18" style="display:block;overflow:visible"><rect x="2" y="2" width="14" height="14" rx="3" fill="${col}" stroke="#14121F" stroke-width="3"/></svg>`;
    }
    cont.appendChild(el);
    nodos.push(el);
  }

  return {
    el: cont,
    poner(tLocal, t0, { origen = { x: 360, y: 500 }, vel = [180, 420], ang = [0, Math.PI * 2], g = 620, vida = 0.45, giro = 360, semilla = 1, escala = 1 } = {}) {
      const dt = tLocal - t0;
      if (dt < 0 || dt > vida) {
        cont.style.display = 'none';
        return;
      }
      cont.style.display = 'block';
      const u = dt / vida;
      const op = u > 0.7 ? Math.max(0, 1 - (u - 0.7) / 0.3) : 1;
      for (let i = 0; i < cant; i += 1) {
        const h1 = hash01(semilla + i * 17 + 1);
        const h2 = hash01(semilla + i * 17 + 5);
        const h3 = hash01(semilla + i * 17 + 11);
        const a = mezcla(ang[0], ang[1], (i + h1 * 0.65) / cant);
        const v = mezcla(vel[0], vel[1], h2);
        const x = origen.x + Math.cos(a) * v * dt;
        const y = origen.y + Math.sin(a) * v * dt + 0.5 * g * dt * dt;
        const rot = (h3 - 0.5) * 2 * giro * dt;
        const sc = escala * mezcla(0.75, 1.15, h1) * (u > 0.75 ? mezcla(1, 0.5, (u - 0.75) / 0.25) : 1);
        const el = nodos[i];
        el.style.display = 'block';
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate(${(x - 10).toFixed(2)}px,${(y - 10).toFixed(2)}px) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      }
    },
  };
}

/** Anillo de choque circular (para palabra bomba y sellos). */
export function crearAnillo(padre, { color = '#14121F', grosor = 6 } = {}) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '480');
  svg.setAttribute('height', '480');
  svg.setAttribute('viewBox', '0 0 480 480');
  Object.assign(svg.style, { position: 'absolute', left: '0px', top: '0px', pointerEvents: 'none', overflow: 'visible', display: 'none' });
  const circ = document.createElementNS(ns, 'circle');
  circ.setAttribute('cx', '240');
  circ.setAttribute('cy', '240');
  circ.setAttribute('r', '40');
  circ.setAttribute('fill', 'none');
  circ.setAttribute('stroke', color);
  circ.setAttribute('stroke-width', String(grosor));
  svg.appendChild(circ);
  padre.appendChild(svg);

  return {
    el: svg,
    poner(tLocal, t0, { x = 360, y = 300, r0 = 40, r1 = 210, dur = 9 / 30, col = color } = {}) {
      const dt = tLocal - t0;
      if (dt < 0 || dt > dur) {
        svg.style.display = 'none';
        return;
      }
      const q = ease.out(lim(dt / dur));
      svg.style.display = 'block';
      svg.style.opacity = mezcla(0.9, 0, q).toFixed(3);
      svg.style.transform = `translate(${(x - 240).toFixed(2)}px,${(y - 240).toFixed(2)}px)`;
      circ.setAttribute('r', mezcla(r0, r1, q).toFixed(2));
      circ.setAttribute('stroke', col);
      circ.setAttribute('stroke-width', Math.max(2, grosor * (1 - q * 0.55)).toFixed(2));
    },
  };
}

/** Rayas radiales (anticipación convergente y explosión divergente). */
export function crearRayas(padre, { cantidad = 8, color = '#14121F', grosor = 6 } = {}) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '520');
  svg.setAttribute('height', '520');
  svg.setAttribute('viewBox', '0 0 520 520');
  Object.assign(svg.style, { position: 'absolute', left: '0px', top: '0px', pointerEvents: 'none', overflow: 'visible', display: 'none' });
  const lineas = [];
  for (let i = 0; i < cantidad; i += 1) {
    const l = document.createElementNS(ns, 'line');
    l.setAttribute('stroke', color);
    l.setAttribute('stroke-width', String(grosor));
    l.setAttribute('stroke-linecap', 'round');
    svg.appendChild(l);
    lineas.push(l);
  }
  padre.appendChild(svg);

  return {
    el: svg,
    poner(tLocal, t0, { x = 360, y = 300, r0 = 60, r1 = 220, largo = 36, dur = 7 / 30, modo = 'explosion', col = color } = {}) {
      const dt = tLocal - t0;
      if (dt < 0 || dt > dur) {
        svg.style.display = 'none';
        return;
      }
      const q = modo === 'converger' ? ease.in(lim(dt / dur)) : ease.out(lim(dt / dur));
      svg.style.display = 'block';
      svg.style.opacity = (modo === 'converger' ? mezcla(0, 0.8, q) : mezcla(0.95, 0, q)).toFixed(3);
      svg.style.transform = `translate(${(x - 260).toFixed(2)}px,${(y - 260).toFixed(2)}px)`;
      for (let i = 0; i < cantidad; i += 1) {
        const ang = (i / cantidad) * Math.PI * 2 + (modo === 'converger' ? Math.PI / 4 : 0);
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const ra = modo === 'converger' ? mezcla(r1, r0, q) : mezcla(r0, r1, q);
        const rb = modo === 'converger' ? ra + mezcla(140, 40, q) : ra + largo * (1 - q * 0.4);
        const l = lineas[i];
        l.setAttribute('stroke', col);
        l.setAttribute('x1', (260 + ca * ra).toFixed(2));
        l.setAttribute('y1', (260 + sa * ra).toFixed(2));
        l.setAttribute('x2', (260 + ca * rb).toFixed(2));
        l.setAttribute('y2', (260 + sa * rb).toFixed(2));
      }
    },
  };
}
