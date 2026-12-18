// Sistema tipográfico cinético v4: precarga de fuentes locales, 17 efectos (T1–T17),
// titular animado por letra, palabra bomba con golpe de sello y subtítulos karaoke.
// 100% determinista: cada .poner(tSeg) es función pura del tiempo.
import { C, FUENTE, FUENTE_MONO } from './papel2d.js';
import {
  lim, mezcla, ease, tramo, hash01, mezclaColor,
  crearParticulas, crearAnillo, crearRayas,
} from './fx2d.js';
import { ANCLAS } from './anclasPalabras.js';

let fuentesCargadas = false;

/** Precarga Montserrat 800/900 y JetBrains Mono 800 antes del primer fotograma. */
export async function precargarFuentes() {
  if (fuentesCargadas) return;
  const defs = [
    ['Montserrat', './assets/fuentes/montserrat-900.woff2', '900'],
    ['Montserrat', './assets/fuentes/montserrat-800.woff2', '800'],
    ['JetBrains Mono', './assets/fuentes/jetbrains-mono-800.woff2', '800'],
    ['JetBrains Mono', './assets/fuentes/jetbrains-mono-700.woff2', '700'],
  ];
  await Promise.all(
    defs.map(async ([familia, url, weight]) => {
      try {
        const ff = new FontFace(familia, `url(${url})`, { weight, style: 'normal' });
        await ff.load();
        document.fonts.add(ff);
      } catch (_) {
        // Respaldo silencioso si la fuente no carga en algún entorno.
      }
    })
  );
  try {
    await Promise.all([
      document.fonts.load('900 54px "Montserrat"'),
      document.fonts.load('800 42px "JetBrains Mono"'),
    ]);
  } catch (_) {}
  fuentesCargadas = true;
}

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9$]+/g, '');
}

/** Divide un texto en hasta 2 líneas balanceadas que quepan en `maxChars` por línea. */
function partirEnLineas(texto, maxChars = 19) {
  const limpio = String(texto || '').trim();
  if (limpio.length <= maxChars) return [limpio];
  const palabras = limpio.split(/\s+/);
  if (palabras.length <= 1) return [limpio];
  let mejorCorte = 1;
  let mejorDiff = Infinity;
  for (let i = 1; i < palabras.length; i += 1) {
    const l1 = palabras.slice(0, i).join(' ');
    const l2 = palabras.slice(i).join(' ');
    const diff = Math.abs(l1.length - l2.length) + (l1.length > maxChars ? 20 : 0) + (l2.length > maxChars ? 20 : 0);
    if (diff < mejorDiff) {
      mejorDiff = diff;
      mejorCorte = i;
    }
  }
  return [palabras.slice(0, mejorCorte).join(' '), palabras.slice(mejorCorte).join(' ')];
}

// ---------------------------------------------------------------- Catálogo de efectos T1–T17
export const efectosTexto = {
  T1(i, n, t, o = {}) {
    const sobrio = Boolean(o.sobrio);
    const dlBase = Math.min(0.014, 0.18 / Math.max(1, n));
    const dl = sobrio ? dlBase * 1.5 : dlBase;
    const desfaseLinea = (o.linea || 0) * 0.08;
    const ti = i * dl + desfaseLinea;
    const q = tramo(t, ti, ti + 0.17, sobrio ? ease.out : ease.back);
    const op = tramo(t, ti, ti + 0.05, ease.lineal);
    const dy = mezcla(sobrio ? -30 : -54, 0, q);
    const r = sobrio ? 0 : mezcla((i % 2 ? 1 : -1) * 11, 0, q);
    const s = mezcla(sobrio ? 0.85 : 0.55, 1, q);
    return { dx: 0, dy, r, s, op, color: null };
  },
  T3(i, n, t, o = {}) {
    const q = tramo(t, i * 0.025, i * 0.025 + 0.12, ease.out);
    const color = mezclaColor(o.base || C.tinta, o.acento || C.verde, q);
    return { dx: 0, dy: 0, r: 0, s: 1 + Math.sin(q * Math.PI) * 0.08, op: 1, color };
  },
  T5(i, n, t, o = {}) {
    const dur = o.dur || 1.2;
    const ti = (i / Math.max(1, n)) * dur;
    return { dx: 0, dy: 0, r: 0, s: 1, op: t >= ti ? 1 : 0, color: null };
  },
  T6(i, n, t, o = {}) {
    const amp = (o.amp ?? 7) * tramo(t, 0, 0.3, ease.out);
    const fase = 2 * Math.PI * (t / 1.6 - i / 6);
    return { dx: 0, dy: amp * Math.sin(fase), r: 2.5 * Math.sin(fase + Math.PI / 2) * tramo(t, 0, 0.3, ease.out), s: 1, op: 1, color: null };
  },
  T7(i, n, t, o = {}) {
    const A = o.suave ? 1.6 : (o.amp ?? 3.2);
    const env = t < 0 ? 0 : t < 0.1 ? t / 0.1 : mezcla(1, 0.35, tramo(t, 0.1, o.dur || 0.9, ease.out));
    const k = Math.floor(Math.max(0, t) * 15);
    const dx = (hash01(i + 31 * k) - 0.5) * 2 * A * env;
    const dy = (hash01(i + 97 + 31 * k) - 0.5) * 2 * A * env;
    const r = (hash01(i + 53 + 31 * k) - 0.5) * 2 * 2.2 * env;
    return { dx, dy, r, s: 1, op: 1, color: null };
  },
  T8(i, n, t, o = {}) {
    const qCol = tramo(t, 0, 0.5, ease.out);
    const color = mezclaColor(o.base || C.tinta, '#9ED8FF', qCol);
    const tirita = t >= 0 && t < 0.3 ? Math.sin(t * 24 * Math.PI + i) * 1.1 : 0;
    return { dx: tirita, dy: 0, r: 0, s: 1, op: 1, color };
  },
  T9(i, n, t) {
    const q = tramo(t, 0, 0.18, ease.out);
    return { dx: 0, dy: mezcla(0, 6, q), r: 0, s: 1, op: mezcla(1, 0.45, q), color: null };
  },
  T14(i, n, t) {
    const qS = tramo(t, 0, 0.22, ease.back);
    return { dx: 0, dy: 0, r: 0, s: mezcla(1.6, 1, qS), op: tramo(t, 0, 0.05, ease.lineal), color: null };
  },
  T16(i, n, t, o = {}) {
    const modo = o.modo || 'dispersion';
    const ti = i * 0.02;
    const dur = o.dur || 0.65;
    const q = tramo(t, ti, ti + dur, ease.in);
    if (q <= 0) return { dx: 0, dy: 0, r: 0, s: 1, op: 1, color: null };
    if (modo === 'succion') {
      const tx = o.tx ?? 160;
      const ty = o.ty ?? 120;
      const cx = tx * 0.4 + (hash01(i * 19) - 0.5) * 80;
      const cy = ty * 0.2 - 90;
      const u = 1 - q;
      const dx = 2 * u * q * cx + q * q * tx;
      const dy = 2 * u * q * cy + q * q * ty;
      const r = (hash01(i * 7) > 0.5 ? 1 : -1) * 360 * hash01(i * 13 + 2) * q;
      const s = mezcla(1, 0.15, q);
      const op = q > 0.8 ? mezcla(1, 0, (q - 0.8) / 0.2) : 1;
      return { dx, dy, r, s, op, color: null };
    }
    const ang = (hash01(i * 17) - 0.5) * Math.PI * 1.6 - Math.PI / 2;
    const dist = mezcla(80, 220, hash01(i * 23));
    const dx = Math.cos(ang) * dist * q;
    const dy = Math.sin(ang) * dist * q + 180 * q * q;
    const r = (hash01(i * 31) - 0.5) * 520 * q;
    const s = mezcla(1, 0.25, q);
    const op = q > 0.65 ? mezcla(1, 0, (q - 0.65) / 0.35) : 1;
    return { dx, dy, r, s, op, color: null };
  },
  T17(i, n, t) {
    if (t < 0) return { dx: 0, dy: 0, r: 0, s: 1, op: 1, color: null };
    const ciclo = t % 1.0;
    const q = tramo(ciclo, i * 0.07, i * 0.07 + 0.14, ease.lineal);
    const dy = -12 * Math.sin(Math.PI * q);
    return { dx: 0, dy, r: 0, s: 1, op: 1, color: null };
  },
};

/**
 * Crea texto letra por letra (<span> por carácter) con soporte para efectos T1–T17,
 * palabra acentuada, subrayado T11, tachado T9, cortina T10 y glitch local T12.
 */
export function crearTexto(
  padre,
  {
    texto = '',
    fs = 54,
    fuente = 'titulo',
    peso = 900,
    relleno = C.tinta,
    trazo = 7,
    trazoColor = '#FFFFFF',
    sombra = { dx: 0, dy: 5, color: 'rgba(20,18,31,0.22)' },
    ancho = 624,
    alinear = 'center',
    mayus = true,
    maxLineas = 2,
    palabraAcento = '',
    colorAcento = C.naranja,
  } = {}
) {
  const txtFinal = mayus ? String(texto).toUpperCase() : String(texto);
  const maxCharsLinea = Math.max(10, Math.floor(ancho / (fs * 0.64)));
  const lineas = maxLineas > 1 ? partirEnLineas(txtFinal, maxCharsLinea) : [txtFinal];
  const lineaMasLarga = Math.max(...lineas.map((l) => l.length));
  let fsAjustado = fs;
  const estAncho = lineaMasLarga * fs * 0.64;
  if (estAncho > ancho) {
    fsAjustado = Math.max(Math.round(fs * 0.62), Math.floor(fs * (ancho / estAncho)));
  }

  const cont = document.createElement('div');
  Object.assign(cont.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: `${ancho}px`,
    textAlign: alinear,
    fontFamily: fuente === 'mono' ? FUENTE_MONO : FUENTE,
    fontWeight: String(peso),
    fontSize: `${fsAjustado}px`,
    lineHeight: '1.08',
    letterSpacing: '0.01em',
    color: relleno,
    transformOrigin: '50% 50%',
    pointerEvents: 'none',
    display: 'none',
    userSelect: 'none',
  });
  if (trazo > 0) {
    cont.style.webkitTextStroke = `${trazo}px ${trazoColor}`;
    cont.style.paintOrder = 'stroke fill';
  }
  if (sombra) {
    cont.style.textShadow = `${sombra.dx}px ${sombra.dy}px 0 ${sombra.color}`;
  }

  const normAcento = norm(palabraAcento);
  const letras = [];
  let idxGlobal = 0;

  lineas.forEach((lineaTxt, numLinea) => {
    const divLinea = document.createElement('div');
    divLinea.style.whiteSpace = 'nowrap';
    const palabras = lineaTxt.split(' ');
    palabras.forEach((pal, pIdx) => {
      const esAcento = normAcento && norm(pal).includes(normAcento);
      const wrapPal = document.createElement('span');
      wrapPal.style.display = 'inline-block';
      for (const ch of pal) {
        const sp = document.createElement('span');
        sp.textContent = ch;
        sp.style.display = 'inline-block';
        sp.style.willChange = 'transform';
        if (esAcento) sp.style.color = colorAcento;
        wrapPal.appendChild(sp);
        letras.push({
          el: sp,
          idx: idxGlobal,
          linea: numLinea,
          esAcento,
          colorBase: esAcento ? colorAcento : relleno,
        });
        idxGlobal += 1;
      }
      divLinea.appendChild(wrapPal);
      if (pIdx < palabras.length - 1) {
        const spEsp = document.createElement('span');
        spEsp.innerHTML = '&nbsp;';
        spEsp.style.display = 'inline-block';
        divLinea.appendChild(spEsp);
      }
    });
    cont.appendChild(divLinea);
  });

  // Capas auxiliares para T9 (tachado), T11 (subrayado) y T10 (barra marcador)
  const svgFx = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgFx.setAttribute('width', String(ancho));
  svgFx.setAttribute('height', '140');
  svgFx.setAttribute('viewBox', `0 0 ${ancho} 140`);
  Object.assign(svgFx.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    overflow: 'visible',
    pointerEvents: 'none',
    display: 'none',
  });
  const lineaFx = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  lineaFx.setAttribute('fill', 'none');
  lineaFx.setAttribute('stroke-linecap', 'round');
  svgFx.appendChild(lineaFx);
  cont.appendChild(svgFx);

  const barraT10 = document.createElement('div');
  Object.assign(barraT10.style, {
    position: 'absolute',
    top: '-4px',
    bottom: '-4px',
    width: '8px',
    background: C.tinta,
    borderRadius: '4px',
    display: 'none',
    pointerEvents: 'none',
  });
  cont.appendChild(barraT10);

  padre.appendChild(cont);

  return {
    el: cont,
    letras,
    fs: fsAjustado,
    ancho,
    poner({ x = 360, y = 140, s = 1, r = 0, op = 1, efecto = null } = {}) {
      if (op <= 0.002) {
        cont.style.display = 'none';
        return;
      }
      cont.style.display = 'block';
      cont.style.opacity = String(lim(op));
      const h = cont.offsetHeight || fsAjustado * lineas.length * 1.1;
      cont.style.transform = `translate(${(x - ancho / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`;

      // Reset auxiliares
      cont.style.clipPath = 'none';
      barraT10.style.display = 'none';
      svgFx.style.display = 'none';

      if (!efecto) {
        for (const l of letras) {
          l.el.style.transform = 'none';
          l.el.style.opacity = '1';
          l.el.style.color = l.colorBase;
        }
        return;
      }

      const { tipo, t = 0 } = efecto;
      if (tipo === 'T10') {
        const q = tramo(t, 0, efecto.dur || 0.35, ease.inOut);
        cont.style.clipPath = `inset(0 ${((1 - q) * 100).toFixed(2)}% 0 0)`;
        if (q > 0.01 && q < 0.99) {
          barraT10.style.display = 'block';
          barraT10.style.left = `${(q * ancho).toFixed(1)}px`;
        }
      } else if (tipo === 'T9') {
        const q = tramo(t, 0, 0.18, ease.out);
        if (q > 0.01) {
          svgFx.style.display = 'block';
          const yMid = h * 0.52;
          const x0 = ancho * 0.08;
          const x1 = ancho * 0.92;
          lineaFx.setAttribute('d', `M${x0} ${yMid + 4} L${x1} ${yMid - 4}`);
          lineaFx.setAttribute('stroke', C.rojo);
          lineaFx.setAttribute('stroke-width', '8');
          const len = x1 - x0;
          lineaFx.setAttribute('stroke-dasharray', String(len));
          lineaFx.setAttribute('stroke-dashoffset', String(len * (1 - q)));
        }
      } else if (tipo === 'T11') {
        const q = tramo(t, 0, 0.22, ease.out);
        if (q > 0.01) {
          svgFx.style.display = 'block';
          const ySub = h * 0.92;
          const x0 = ancho * 0.1;
          const x1 = ancho * 0.9;
          const xm = (x0 + x1) * 0.5;
          lineaFx.setAttribute('d', `M${x0} ${ySub + 4} Q${xm} ${ySub - 6} ${x1} ${ySub - 2}`);
          lineaFx.setAttribute('stroke', efecto.color || C.verde);
          lineaFx.setAttribute('stroke-width', '14');
          lineaFx.style.mixBlendMode = 'multiply';
          lineaFx.style.opacity = '0.85';
          const len = x1 - x0 + 20;
          lineaFx.setAttribute('stroke-dasharray', String(len));
          lineaFx.setAttribute('stroke-dashoffset', String(len * (1 - q)));
        }
      }

      const fn = efectosTexto[tipo];
      const total = letras.length;
      for (const l of letras) {
        if (fn) {
          const st = fn(l.idx, total, t, { ...efecto, linea: l.linea, base: l.colorBase });
          l.el.style.transform = `translate(${st.dx.toFixed(2)}px,${st.dy.toFixed(2)}px) rotate(${st.r.toFixed(2)}deg) scale(${st.s.toFixed(3)})`;
          l.el.style.opacity = String(lim(st.op));
          l.el.style.color = st.color || l.colorBase;
          if (tipo === 'T8') {
            l.el.style.textShadow = '0 -2px 0 #FFFFFF';
          }
        } else {
          l.el.style.transform = 'none';
          l.el.style.opacity = '1';
          l.el.style.color = l.colorBase;
        }
      }
    },
  };
}

/** Titular superior cinético (y 64–236, x 48–672), asentado en ≤ 0.35 s y luego quieto. */
export function crearTitular(
  padre,
  { texto, palabraAcento = '', colorAcento = C.naranja, sobrio = false, efecto = 'T1', t0 = 0.04, y = 136 } = {}
) {
  const txt = crearTexto(padre, {
    texto,
    fs: 52,
    peso: 900,
    relleno: C.tinta,
    trazo: 8,
    trazoColor: '#FFFFFF',
    sombra: { dx: 0, dy: 5, color: 'rgba(20,18,31,0.22)' },
    ancho: 624,
    maxLineas: 2,
    palabraAcento,
    colorAcento,
  });

  // Carámbanos opcionales para T8 (beat 05)
  let carambanos = null;
  if (efecto === 'T8') {
    carambanos = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    carambanos.setAttribute('width', '580');
    carambanos.setAttribute('height', '40');
    carambanos.setAttribute('viewBox', '0 0 580 40');
    Object.assign(carambanos.style, {
      position: 'absolute',
      left: '70px',
      top: `${y + 42}px`,
      pointerEvents: 'none',
      display: 'none',
    });
    for (let i = 0; i < 14; i += 1) {
      const cx = 20 + i * 40;
      const alto = 12 + hash01(i * 13 + 5) * 18;
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      p.setAttribute('points', `${cx - 7},0 ${cx + 7},0 ${cx},${alto.toFixed(1)}`);
      p.setAttribute('fill', '#BFE6FF');
      p.setAttribute('stroke', C.tinta);
      p.setAttribute('stroke-width', '2.5');
      p.setAttribute('stroke-linejoin', 'round');
      carambanos.appendChild(p);
    }
    padre.appendChild(carambanos);
  }

  return {
    el: txt.el,
    poner(tSeg, { tCongelar = 1.0 } = {}) {
      const tRel = tSeg - t0;
      if (tRel < -0.02) {
        txt.poner({ op: 0 });
        if (carambanos) carambanos.style.display = 'none';
        return;
      }
      if (efecto === 'T8' && tSeg >= tCongelar) {
        txt.poner({ x: 360, y, op: 1, efecto: { tipo: 'T8', t: tSeg - tCongelar } });
        if (carambanos) {
          const qH = tramo(tSeg, tCongelar, tCongelar + 0.4, ease.out);
          carambanos.style.display = 'block';
          carambanos.style.opacity = qH.toFixed(3);
          carambanos.style.clipPath = `inset(0 ${((1 - qH) * 100).toFixed(1)}% 0 0)`;
        }
      } else {
        txt.poner({ x: 360, y, op: 1, efecto: { tipo: 'T1', t: Math.max(0, tRel), sobrio } });
        if (carambanos) carambanos.style.display = 'none';
      }
    },
  };
}

/**
 * Palabra bomba con anticipación (4 rayas convergentes), golpe de 8 llaves (T2),
 * anillo de choque, 8 rayas radiales, 6 chispas y soporte opcional para T15/T7/T6/T14/T16/T17.
 */
export function crearBomba(
  padre,
  {
    texto = '',
    fondo = C.verde,
    color = C.tinta,
    fs = 66,
    x = 360,
    y = 290,
    rotFinal = -3,
    sobrio = false,
    extrusion = false,
    contornoRelleno = false,
  } = {}
) {
  const rayasAnt = crearRayas(padre, { cantidad: 4, color: C.tinta, grosor: 5 });
  const anillo = crearAnillo(padre, { color: C.tinta, grosor: 6 });
  const rayasExp = crearRayas(padre, { cantidad: 8, color: C.tinta, grosor: 5 });
  const chispas = crearParticulas(padre, 6, 'chispa', { colores: [fondo, C.tinta, '#FFFFFF'] });

  const caja = document.createElement('div');
  Object.assign(caja.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    transformOrigin: '50% 50%',
    display: 'none',
    padding: contornoRelleno ? '4px 36px 6px' : '8px 28px 10px',
    border: `6px solid ${C.tinta}`,
    borderRadius: '22px',
    background: fondo,
    color,
    fontFamily: FUENTE,
    fontWeight: '900',
    fontSize: `${fs}px`,
    lineHeight: '1.02',
    letterSpacing: '0.02em',
    whiteSpace: 'nowrap',
    textAlign: 'center',
    pointerEvents: 'none',
    filter: `drop-shadow(8px 8px 0 ${C.tinta})`,
  });

  // Letras internas para efectos secundarios (T6, T7, T16, T17)
  const letras = [];
  const txtMayus = String(texto).toUpperCase();
  for (let i = 0; i < txtMayus.length; i += 1) {
    const sp = document.createElement('span');
    sp.innerHTML = txtMayus[i] === ' ' ? '&nbsp;' : txtMayus[i];
    sp.style.display = 'inline-block';
    caja.appendChild(sp);
    letras.push(sp);
  }
  padre.appendChild(caja);

  // Llaves de escala del golpe T2 (fotogramas 0..7 a 30 fps)
  function escalaGolpe(dt) {
    const f = dt * 30;
    if (f <= 0) return 1.45;
    if (f < 2) return mezcla(1.45, 1.0, ease.in(f / 2));
    if (f < 3) return mezcla(1.0, 0.92, ease.out(f - 2));
    if (f < 5) return mezcla(0.92, 1.06, ease.out((f - 3) / 2));
    if (f < 7) return mezcla(1.06, 1.0, ease.out((f - 5) / 2));
    return 1.0;
  }

  return {
    el: caja,
    poner(tSeg, tGolpe, { px = x, py = y, efectoExtra = null, durBeat = 7.0, opExtra = 1 } = {}) {
      const tv = tGolpe;
      // Ocultar al final del beat (p > 0.96) para corte limpio bajo transición
      if (tSeg > durBeat * 0.965) {
        caja.style.display = 'none';
        rayasAnt.poner(-1, 0);
        anillo.poner(-1, 0);
        rayasExp.poner(-1, 0);
        chispas.poner(-1, 0);
        return;
      }

      // 1. Anticipación [tv - 0.27, tv]
      const durAnt = Math.min(0.27, Math.max(0.1, tv));
      if (!sobrio) {
        rayasAnt.poner(tSeg, tv - durAnt, { x: px, y: py, r0: 52, r1: 170, dur: durAnt, modo: 'converger' });
      }

      // 2. Impacto visual (anillo + rayas + chispas)
      if (!sobrio) {
        anillo.poner(tSeg, tv, { x: px, y: py, r0: 40, r1: 210, dur: 9 / 30 });
        rayasExp.poner(tSeg, tv, { x: px, y: py, r0: 60, r1: 220, largo: 36, dur: 7 / 30, modo: 'explosion' });
        chispas.poner(tSeg, tv, { origen: { x: px, y: py }, vel: [220, 440], vida: 0.35, g: 520, semilla: Math.round(tv * 100) + 7 });
      }

      const dt = tSeg - tv;
      if (dt < 0 || opExtra <= 0.002) {
        caja.style.display = 'none';
        return;
      }

      caja.style.display = 'block';
      const op = Math.min(1, dt * 30) * opExtra;
      const s = sobrio ? mezcla(1.18, 1.0, tramo(dt, 0, 0.2, ease.out)) : escalaGolpe(dt);
      const rEntrada = mezcla(rotFinal - 7, rotFinal, tramo(dt, 0, 6 / 30, ease.out));
      const reposoRot = dt > 0.25 ? Math.sin((dt - 0.25) * 2.2) * 0.6 : 0;
      const sombraPx = dt < 2 / 30 ? 18 : dt < 4 / 30 ? mezcla(18, 8, (dt - 2 / 30) / (2 / 30)) : 8;
      caja.style.filter = `drop-shadow(${sombraPx.toFixed(1)}px ${sombraPx.toFixed(1)}px 0 ${C.tinta})`;

      if (extrusion) {
        const dExt = Math.round(dt < 4 / 30 ? mezcla(0, 10, ease.back(lim(dt / (4 / 30)))) : 6);
        const capas = [];
        for (let k = 1; k <= dExt; k += 2) capas.push(`${k}px ${k}px 0 ${C.tinta}`);
        caja.style.textShadow = capas.join(',');
      }

      if (contornoRelleno) {
        const qFill = tramo(dt, 0.06, 0.31, ease.out);
        caja.style.webkitTextStroke = `6px ${C.tinta}`;
        caja.style.paintOrder = 'stroke fill';
        caja.style.color = qFill < 0.05 ? 'transparent' : color;
      }

      // Efecto secundario por letra (T6, T7, T16, T17)
      const fnExtra = efectoExtra && efectosTexto[efectoExtra.tipo];
      for (let i = 0; i < letras.length; i += 1) {
        if (fnExtra) {
          const tFx = efectoExtra.t !== undefined ? efectoExtra.t : dt;
          const st = fnExtra(i, letras.length, tFx, efectoExtra);
          letras[i].style.transform = `translate(${st.dx.toFixed(2)}px,${st.dy.toFixed(2)}px) rotate(${st.r.toFixed(2)}deg) scale(${st.s.toFixed(3)})`;
          letras[i].style.opacity = String(lim(st.op));
        } else {
          letras[i].style.transform = 'none';
          letras[i].style.opacity = '1';
        }
      }

      caja.style.opacity = op.toFixed(3);
      const w = caja.offsetWidth || 260;
      const h = caja.offsetHeight || 88;
      // Autoajuste si excede ancho seguro 620 px
      const ajusteAncho = w > 610 ? 610 / w : 1;
      const sFinal = s * ajusteAncho;
      caja.style.transform = `translate(${(px - w / 2).toFixed(2)}px,${(py - h / 2).toFixed(2)}px) rotate(${(rEntrada + reposoRot).toFixed(3)}deg) scale(${sFinal.toFixed(4)})`;
    },
  };
}

/**
 * Odómetro vertical de dígitos en JetBrains Mono 800 (T4).
 * El último dígito aterriza exactamente en `tFin`.
 */
export function crearOdometro(padre, { valorFinal = 12000, prefijo = '$', fs = 88, color = C.pAzul } = {}) {
  const textoFinal = String(Math.round(valorFinal)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const chars = (prefijo + textoFinal).split('');
  const altoDig = Math.round(fs * 1.06);

  const cont = document.createElement('div');
  Object.assign(cont.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    display: 'none',
    fontFamily: FUENTE_MONO,
    fontWeight: '800',
    fontSize: `${fs}px`,
    lineHeight: `${altoDig}px`,
    color,
    whiteSpace: 'nowrap',
    transformOrigin: '50% 50%',
  });

  const tiras = [];
  const indicesDigitos = [];
  chars.forEach((ch, idx) => {
    if (/\d/.test(ch)) indicesDigitos.push(idx);
  });

  chars.forEach((ch, idx) => {
    if (/\d/.test(ch)) {
      const ventana = document.createElement('span');
      Object.assign(ventana.style, {
        display: 'inline-block',
        height: `${altoDig}px`,
        overflow: 'hidden',
        verticalAlign: 'top',
      });
      const tira = document.createElement('span');
      Object.assign(tira.style, { display: 'inline-block', willChange: 'transform' });
      // 3 ciclos de 0..9 para hasta 2 vueltas completas
      let html = '';
      for (let k = 0; k <= 29; k += 1) {
        html += `<div style="height:${altoDig}px;line-height:${altoDig}px;text-align:center">${k % 10}</div>`;
      }
      tira.innerHTML = html;
      ventana.appendChild(tira);
      cont.appendChild(ventana);
      const posDesdeDer = indicesDigitos.length - 1 - indicesDigitos.indexOf(idx);
      tiras.push({ el: tira, digito: Number(ch), posDesdeDer });
    } else {
      const fijo = document.createElement('span');
      fijo.textContent = ch;
      Object.assign(fijo.style, { display: 'inline-block', verticalAlign: 'top' });
      cont.appendChild(fijo);
    }
  });
  padre.appendChild(cont);

  return {
    el: cont,
    poner(tSeg, { tIni = 2.31, tFin = 3.01, x = 360, y = 560, s = 1, r = 0, op = 1 } = {}) {
      if (op <= 0.002) {
        cont.style.display = 'none';
        return;
      }
      cont.style.display = 'block';
      cont.style.opacity = String(lim(op));
      for (const t of tiras) {
        const vueltas = t.posDesdeDer === 0 ? 2 : 1;
        const tStop = tFin - t.posDesdeDer * 0.06;
        const q = tramo(tSeg, tIni, Math.max(tIni + 0.12, tStop), ease.out);
        const pasos = (t.digito + 10 * vueltas) * q;
        t.el.style.transform = `translateY(${(-pasos * altoDig).toFixed(2)}px)`;
      }
      const w = cont.offsetWidth || 360;
      cont.style.transform = `translate(${(x - w / 2).toFixed(2)}px,${(y - altoDig / 2).toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    },
  };
}

/**
 * Flip tipo tablero Solari (T13): celdas oscuras con texto blanco JetBrains Mono 800.
 */
export function crearFlipSolari(padre, { texto = '1/5', fs = 54, fondo = C.tinta, color = '#FFFFFF' } = {}) {
  const chars = String(texto).toUpperCase().split('');
  const cont = document.createElement('div');
  Object.assign(cont.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    display: 'none',
    gap: '6px',
    transformOrigin: '50% 50%',
    filter: `drop-shadow(6px 6px 0 ${C.tinta})`,
  });
  const celdas = chars.map((ch) => {
    const cel = document.createElement('div');
    Object.assign(cel.style, {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: `${Math.round(fs * 0.92)}px`,
      height: `${Math.round(fs * 1.28)}px`,
      padding: '0 8px',
      background: fondo,
      color,
      border: `5px solid ${C.tinta}`,
      borderRadius: '12px',
      fontFamily: FUENTE_MONO,
      fontWeight: '800',
      fontSize: `${fs}px`,
      lineHeight: '1',
      boxSizing: 'border-box',
      position: 'relative',
    });
    cel.textContent = ch;
    cont.appendChild(cel);
    return { el: cel, final: ch };
  });
  padre.appendChild(cont);

  const ALFA = '0123456789/ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  return {
    el: cont,
    poner(tSeg, { t0 = 0.14, x = 360, y = 340, s = 1, r = 0, op = 1 } = {}) {
      if (op <= 0.002) {
        cont.style.display = 'none';
        return;
      }
      cont.style.display = 'flex';
      cont.style.opacity = String(lim(op));
      celdas.forEach((c, k) => {
        const dt = tSeg - (t0 + k * 0.07);
        if (dt <= 0) {
          c.el.textContent = c.final === '/' || c.final === ' ' ? c.final : '0';
          c.el.style.transform = 'scaleY(1)';
        } else {
          const paso = Math.floor(dt * 15); // cambia cada 2 fotogramas
          if (paso >= 6 || c.final === '/' || c.final === ' ') {
            c.el.textContent = c.final;
            c.el.style.transform = 'scaleY(1)';
          } else {
            const idx = Math.floor(hash01(k * 37 + paso * 19) * ALFA.length);
            c.el.textContent = ALFA[idx];
            const frac = (dt * 15) % 1;
            const sy = Math.abs(Math.cos(frac * Math.PI));
            c.el.style.transform = `scaleY(${Math.max(0.15, sy).toFixed(3)})`;
          }
        }
      });
      const w = cont.offsetWidth || 160;
      const h = cont.offsetHeight || 70;
      cont.style.transform = `translate(${(x - w / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    },
  };
}

// ---------------------------------------------------------------- Subtítulos karaoke (§5.5)
const NO_SEPARAR = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al', 'a', 'en', 'con', 'por', 'para', 'sin', 'tu', 'su', 'sus', 'mi', 'y', 'o', 'ni', 'no', 'si', 'es', 'son', 'se', 'le', 'lo', 'te', 'que',
]);

function agruparBloquesSubtitulos(palabras) {
  const bloques = [];
  let actual = [];
  let lenActual = 0;

  const cerrar = () => {
    if (actual.length > 0) {
      bloques.push({
        palabras: actual,
        t0: actual[0].t0,
        t1: actual[actual.length - 1].t1,
      });
      actual = [];
      lenActual = 0;
    }
  };

  for (let i = 0; i < palabras.length; i += 1) {
    const w = palabras[i];
    const txt = w.txt;
    const pausaPrev = i > 0 ? w.t0 - palabras[i - 1].t1 : 0;
    if (pausaPrev > 0.35) cerrar();

    const nuevoLen = actual.length === 0 ? txt.length : lenActual + 1 + txt.length;
    const excede = actual.length >= 3 || (actual.length >= 1 && nuevoLen > 16);

    if (excede) {
      // No dejar artículo/preposición colgando al final del bloque anterior
      if (actual.length >= 2 && NO_SEPARAR.has(norm(actual[actual.length - 1].txt))) {
        const movida = actual.pop();
        cerrar();
        actual.push(movida, w);
        lenActual = movida.txt.length + 1 + txt.length;
      } else {
        cerrar();
        actual.push(w);
        lenActual = txt.length;
      }
    } else {
      actual.push(w);
      lenActual = nuevoLen;
    }

    if (/[.?!:]$/.test(txt)) {
      cerrar();
    }
  }
  cerrar();
  return bloques;
}

const COLOR_PILDORA = {
  dinero: { bg: C.verde, fg: C.tinta },
  estado: { bg: C.violeta, fg: '#FFFFFF' },
  peligro: { bg: C.rojo, fg: '#FFFFFF' },
  familia: { bg: C.naranja, fg: C.tinta },
  bomba: { bg: C.verde, fg: C.tinta },
  normal: { bg: C.tinta, fg: '#FFFFFF' },
};

/**
 * Subtítulos karaoke palabra por palabra (§5.5).
 * Una sola línea centrada en y = 916 (x 50–670), píldora deslizante compartida,
 * texto 100% fiel al guion.
 */
export function crearSubtitulos(padre, beatId, { colorBomba = null } = {}) {
  const id = typeof beatId === 'string' ? beatId : `beat_${String(beatId).padStart(2, '0')}`;
  const datos = ANCLAS[id];
  const palabras = datos && Array.isArray(datos.palabras) ? datos.palabras : [];
  const bloques = agruparBloquesSubtitulos(palabras);

  const raiz = document.createElement('div');
  Object.assign(raiz.style, {
    position: 'absolute',
    left: '50px',
    top: '872px',
    width: '620px',
    height: '88px',
    display: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
    overflow: 'visible',
  });

  // Píldora cursor compartida detrás de la palabra activa
  const pildora = document.createElement('div');
  Object.assign(pildora.style, {
    position: 'absolute',
    left: '0px',
    top: '5px',
    height: '76px',
    borderRadius: '22px',
    border: `6px solid ${C.tinta}`,
    background: C.tinta,
    boxSizing: 'border-box',
    filter: `drop-shadow(5px 5px 0 ${C.tinta})`,
    display: 'none',
    zIndex: '1',
  });
  raiz.appendChild(pildora);

  const fila = document.createElement('div');
  Object.assign(fila.style, {
    position: 'relative',
    zIndex: '2',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '14px',
    whiteSpace: 'nowrap',
    fontFamily: FUENTE,
    fontWeight: '900',
    fontSize: '50px',
    lineHeight: '1',
    letterSpacing: '0.01em',
    color: '#FFFFFF',
    webkitTextStroke: `9px ${C.tinta}`,
    paintOrder: 'stroke fill',
    textShadow: `0 6px 0 ${C.tinta}`,
  });
  raiz.appendChild(fila);

  // Pool fijo de hasta 4 spans por bloque (sin crear nodos en render)
  const spans = [];
  for (let i = 0; i < 4; i += 1) {
    const sp = document.createElement('span');
    sp.style.display = 'none';
    sp.style.transformOrigin = '50% 50%';
    sp.style.padding = '0 4px';
    fila.appendChild(sp);
    spans.push(sp);
  }
  padre.appendChild(raiz);

  let ultimoBloqueIdx = -1;

  return {
    el: raiz,
    bloques,
    poner(tSeg) {
      // Buscar bloque activo
      let bIdx = -1;
      for (let i = 0; i < bloques.length; i += 1) {
        const b = bloques[i];
        const sig = bloques[i + 1];
        const tFinBloque = sig && sig.t0 - b.t1 <= 0.35 ? sig.t0 - 0.03 : b.t1 + 0.14;
        if (tSeg >= b.t0 - 0.02 && tSeg <= tFinBloque) {
          bIdx = i;
          break;
        }
      }

      if (bIdx === -1) {
        raiz.style.display = 'none';
        return;
      }

      const bloque = bloques[bIdx];
      raiz.style.display = 'flex';

      // Actualizar texto solo si cambió de bloque
      if (bIdx !== ultimoBloqueIdx) {
        ultimoBloqueIdx = bIdx;
        const txtCompleto = bloque.palabras.map((w) => w.txt.toUpperCase()).join(' ');
        let fs = 50;
        if (txtCompleto.length > 14) fs = Math.max(40, Math.round(50 * (14 / txtCompleto.length)));
        fila.style.fontSize = `${fs}px`;
        for (let i = 0; i < spans.length; i += 1) {
          if (i < bloque.palabras.length) {
            spans[i].textContent = bloque.palabras[i].txt.toUpperCase();
            spans[i].style.display = 'inline-block';
          } else {
            spans[i].style.display = 'none';
          }
        }
      }

      // Pop de entrada del bloque (0.06 s)
      const qEnt = tramo(tSeg, bloque.t0 - 0.02, bloque.t0 + 0.04, ease.back);
      const sBlk = mezcla(0.85, 1, qEnt);
      const dyBlk = mezcla(10, 0, qEnt);
      raiz.style.transform = `translateY(${dyBlk.toFixed(2)}px) scale(${sBlk.toFixed(4)})`;

      // Determinar palabra activa dentro del bloque
      let pAct = 0;
      for (let i = 0; i < bloque.palabras.length; i += 1) {
        if (tSeg >= bloque.palabras[i].t0) pAct = i;
      }

      const rRaiz = raiz.getBoundingClientRect();
      let pillX = 0;
      let pillW = 0;
      let estiloPill = COLOR_PILDORA.normal;

      for (let i = 0; i < bloque.palabras.length; i += 1) {
        const w = bloque.palabras[i];
        const sp = spans[i];
        const activa = i === pAct && tSeg >= w.t0 - 0.02 && tSeg <= w.t1 + 0.14;
        if (activa) {
          const clave = w.clave || 'normal';
          estiloPill =
            clave === 'bomba' && colorBomba
              ? { bg: colorBomba.bg, fg: colorBomba.fg }
              : COLOR_PILDORA[clave] || COLOR_PILDORA.normal;
          let tx = 0;
          let ty = 0;
          if (clave === 'peligro') {
            const k = Math.floor(tSeg * 15);
            tx = (hash01(k * 17 + i) - 0.5) * 2.4;
            ty = (hash01(k * 29 + i) - 0.5) * 2.4;
          }
          sp.style.color = estiloPill.fg;
          sp.style.webkitTextStroke = estiloPill.fg === C.tinta ? '0px transparent' : `8px ${C.tinta}`;
          sp.style.textShadow = estiloPill.fg === C.tinta ? 'none' : `0 5px 0 ${C.tinta}`;
          sp.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) rotate(-2deg) scale(1.12)`;

          // Interpolar píldora desde la palabra anterior en 0.05 s
          const rAct = sp.getBoundingClientRect();
          const xObj = rAct.left - rRaiz.left - 14;
          const wObj = rAct.width + 28;
          if (i > 0 && tSeg - w.t0 < 0.05) {
            const rPrev = spans[i - 1].getBoundingClientRect();
            const qSlide = ease.out(lim((tSeg - w.t0) / 0.05));
            pillX = mezcla(rPrev.left - rRaiz.left - 14, xObj, qSlide);
            pillW = mezcla(rPrev.width + 28, wObj, qSlide);
          } else {
            pillX = xObj;
            pillW = wObj;
          }
        } else {
          sp.style.color = '#FFFFFF';
          sp.style.webkitTextStroke = `9px ${C.tinta}`;
          sp.style.textShadow = `0 6px 0 ${C.tinta}`;
          sp.style.transform = 'none';
        }
      }

      if (pillW > 10) {
        pildora.style.display = 'block';
        pildora.style.background = estiloPill.bg;
        pildora.style.left = `${pillX.toFixed(1)}px`;
        pildora.style.width = `${pillW.toFixed(1)}px`;
        pildora.style.transform = 'rotate(-1.5deg)';
      } else {
        pildora.style.display = 'none';
      }
    },
  };
}
