// Utilidades editoriales compartidas para los 5 beats Papel 2D Cinético de `_pruebas/demo_escenas_vivas`.
// 100 % determinista: cero Math.random(), Date.now(), performance.now(), requestAnimationFrame o CSS @keyframes.
// Cero <feGaussianBlur> pesados y cero backdrop-filter lento para garantizar render veloz en Chromium SwiftShader.
import {
  FUENTE,
  FUENTE_MONO,
  asegurarSVG,
  crearGrupoPapel,
  posicionarGrupo,
  svgEl,
  hash01,
  respirarSutil,
  lim,
  mezcla,
  ease,
  tramo,
  objeto,
} from '@libreria/papel2d/index.js';
import { estiloTarjetaVidrioLiquido } from '@libreria/vidrioLiquido.js';

/**
 * Construye un fondo editorial enriquecido de 3 capas (`fondo`, `medio`, `frente`)
 * con cobertura oversized (-80..800, -80..1360) para que zoom/pan nunca revelen bordes.
 */
export function construirBaseEditorial(
  capas,
  {
    colorBase = '#071022',
    colorGradienteFin = '#0E1D3B',
    colorHaloA = '#4FD1FF',
    colorHaloB = '#FF613D',
    colorLinea = 'rgba(255,255,255,0.07)',
    colorPunto = 'rgba(255,255,255,0.12)',
    modoTrama = 'rejilla', // 'rejilla' | 'editorial' | 'puntos' | 'foco_noir'
    esOscuro = true,
    semilla = 1,
    etiquetaIndice = '',
  } = {}
) {
  const sem = Number.isFinite(Number(semilla)) ? Number(semilla) : 1;
  const svgFondo = asegurarSVG(capas.fondo, 'demo-base-fondo');
  const svgMedio = asegurarSVG(capas.medio, 'demo-base-medio');
  const svgFrente = asegurarSVG(capas.frente, 'demo-base-frente');

  // Gradiente lineal de fondo + halos suaves radiales sin filter blur.
  const idGrad = `demo-bg-${sem}`;
  const defs = svgEl('defs', {}, svgFondo);
  const grad = svgEl('linearGradient', { id: idGrad, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': colorBase }, grad);
  svgEl('stop', { offset: '100%', 'stop-color': colorGradienteFin }, grad);

  const idHaloA = `demo-ha-${sem}`;
  const radA = svgEl('radialGradient', { id: idHaloA, cx: '50%', cy: '50%', r: '50%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': colorHaloA, 'stop-opacity': esOscuro ? '0.24' : '0.18' }, radA);
  svgEl('stop', { offset: '100%', 'stop-color': colorHaloA, 'stop-opacity': '0' }, radA);

  const idHaloB = `demo-hb-${sem}`;
  const radB = svgEl('radialGradient', { id: idHaloB, cx: '50%', cy: '50%', r: '50%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': colorHaloB, 'stop-opacity': esOscuro ? '0.20' : '0.14' }, radB);
  svgEl('stop', { offset: '100%', 'stop-color': colorHaloB, 'stop-opacity': '0' }, radB);

  svgEl('rect', { x: -120, y: -120, width: 960, height: 1520, fill: `url(#${idGrad})` }, svgFondo);
  const gHaloA = crearGrupoPapel(svgFondo, `demo-halo-a-${sem}`, { x: 540, y: 310 });
  svgEl('circle', { cx: 0, cy: 0, r: 420, fill: `url(#${idHaloA})` }, gHaloA);
  const gHaloB = crearGrupoPapel(svgFondo, `demo-halo-b-${sem}`, { x: 140, y: 820 });
  svgEl('circle', { cx: 0, cy: 0, r: 390, fill: `url(#${idHaloB})` }, gHaloB);

  // Banda diagonal editorial discreta para dar profundidad táctil.
  if (!esOscuro) {
    svgEl(
      'rect',
      { x: -120, y: 260, width: 980, height: 220, fill: colorHaloB, opacity: '0.07', transform: 'rotate(-6 360 370)' },
      svgFondo
    );
    svgEl(
      'rect',
      { x: -120, y: 740, width: 980, height: 250, fill: colorHaloA, opacity: '0.08', transform: 'rotate(5 360 865)' },
      svgFondo
    );
  } else {
    svgEl(
      'rect',
      { x: -120, y: 350, width: 980, height: 190, fill: colorHaloA, opacity: '0.05', transform: 'rotate(-5 360 445)' },
      svgFondo
    );
  }

  // Capa medio: trama técnica / líneas editoriales / foco cenital noir.
  const gTrama = crearGrupoPapel(svgMedio, `demo-trama-${sem}`, { x: 0, y: 0 });
  if (modoTrama === 'rejilla') {
    for (let x = -48; x <= 768; x += 64) {
      svgEl('line', { x1: x, y1: -80, x2: x, y2: 1360, stroke: colorLinea, 'stroke-width': 1.2 }, gTrama);
    }
    for (let y = -64; y <= 1344; y += 64) {
      svgEl('line', { x1: -80, y1: y, x2: 800, y2: y, stroke: colorLinea, 'stroke-width': 1.2 }, gTrama);
    }
  } else if (modoTrama === 'editorial') {
    for (let y = 140; y <= 1160; y += 72) {
      svgEl(
        'line',
        { x1: 28, y1: y, x2: 692, y2: y, stroke: colorLinea, 'stroke-width': 1.4, 'stroke-dasharray': '10 12' },
        gTrama
      );
    }
    svgEl('line', { x1: 68, y1: -40, x2: 68, y2: 1320, stroke: colorHaloB, opacity: '0.22', 'stroke-width': 2 }, gTrama);
  } else if (modoTrama === 'foco_noir') {
    svgEl('polygon', { points: '360,-40 660,1180 60,1180', fill: '#EFECE6', opacity: '0.06' }, gTrama);
    for (let y = 260; y <= 980; y += 90) {
      svgEl('line', { x1: 42, y1: y, x2: 678, y2: y, stroke: colorLinea, 'stroke-width': 1.1 }, gTrama);
    }
  } else {
    for (let y = 120; y <= 1160; y += 68) {
      for (let x = 64; x <= 656; x += 68) {
        svgEl('circle', { cx: x, cy: y, r: 2.2, fill: colorPunto }, gTrama);
      }
    }
  }

  // Anillos orbitales geométricos limpios detrás del héroe.
  const gOrbita = crearGrupoPapel(svgMedio, `demo-orb-${sem}`, { x: 360, y: 580 });
  svgEl(
    'circle',
    { cx: 0, cy: 0, r: 255, fill: 'none', stroke: colorHaloA, opacity: esOscuro ? '0.16' : '0.18', 'stroke-width': 1.8, 'stroke-dasharray': '14 14' },
    gOrbita
  );
  svgEl(
    'circle',
    { cx: 0, cy: 0, r: 325, fill: 'none', stroke: colorHaloB, opacity: esOscuro ? '0.10' : '0.14', 'stroke-width': 1.2 },
    gOrbita
  );

  // Motas arquitectónicas deterministas en capa medio (8) y frente lateral (6).
  const motasMedio = [];
  for (let i = 0; i < 8; i += 1) {
    const x0 = 58 + hash01(sem * 31 + i * 17) * 604;
    const y0 = 260 + hash01(sem * 53 + i * 23) * 600;
    const rad = 7 + hash01(sem * 71 + i * 13) * 14;
    const fase = hash01(sem * 97 + i * 29) * Math.PI * 2;
    const col = i % 2 === 0 ? colorHaloA : colorHaloB;
    const gM = crearGrupoPapel(svgMedio, null, { x: x0, y: y0, opacidad: 0.22 });
    if (i % 3 === 0) {
      svgEl('rect', { x: -rad, y: -rad, width: rad * 2, height: rad * 2, rx: 4, fill: 'none', stroke: col, 'stroke-width': 2.5 }, gM);
    } else if (i % 3 === 1) {
      svgEl('circle', { cx: 0, cy: 0, r: rad * 0.65, fill: col }, gM);
    } else {
      svgEl('polygon', { points: `0,${-rad} ${rad},${rad * 0.8} ${-rad},${rad * 0.8}`, fill: col }, gM);
    }
    motasMedio.push({ g: gM, x0, y0, fase, op: esOscuro ? 0.20 : 0.16 });
  }

  const motasFrente = [];
  for (let i = 0; i < 6; i += 1) {
    const izq = i % 2 === 0;
    const x0 = izq ? 36 + hash01(sem * 41 + i * 11) * 44 : 640 + hash01(sem * 43 + i * 11) * 44;
    const y0 = 330 + hash01(sem * 61 + i * 29) * 480;
    const rad = 4 + hash01(sem * 79 + i * 7) * 6;
    const fase = hash01(sem * 101 + i * 37) * Math.PI * 2;
    const gF = crearGrupoPapel(svgFrente, null, { x: x0, y: y0, opacidad: 0.30 });
    svgEl('circle', { cx: 0, cy: 0, r: rad, fill: i % 2 === 0 ? colorHaloA : colorHaloB }, gF);
    motasFrente.push({ g: gF, x0, y0, fase, op: esOscuro ? 0.30 : 0.22 });
  }

  // Etiqueta de capítulo omitida cuando el usuario prefiere cabecera limpia; si se pide, se ubica discreta sobre los velos.
  if (etiquetaIndice) {
    // Reservado para uso opcional sin interferir con el área limpia del titular.
  }

  return {
    actualizar(t = 0, p = 0) {
      const ts = Number.isFinite(t) ? t : 0;
      const pr = Number.isFinite(p) ? p : 0;
      posicionarGrupo(gHaloA, { x: 540 + Math.sin(ts * 0.45) * 26, y: 310 + Math.cos(ts * 0.35) * 22 });
      posicionarGrupo(gHaloB, { x: 140 - Math.sin(ts * 0.38) * 24, y: 820 + Math.cos(ts * 0.42) * 18 });
      posicionarGrupo(gTrama, { x: Math.sin(ts * 0.4 + sem) * 6, y: -pr * 18 });
      posicionarGrupo(gOrbita, { x: 360, y: 580, rot: ts * 7 * (sem % 2 ? 1 : -1) });

      for (let i = 0; i < motasMedio.length; i += 1) {
        const m = motasMedio[i];
        posicionarGrupo(m.g, {
          x: m.x0 + Math.sin(ts * 0.85 + m.fase) * 14,
          y: m.y0 + Math.cos(ts * 0.7 + m.fase) * 18,
          rot: (ts * 18 + i * 35) * (i % 2 ? 1 : -1),
          opacidad: m.op,
        });
      }
      for (let i = 0; i < motasFrente.length; i += 1) {
        const m = motasFrente[i];
        posicionarGrupo(m.g, {
          x: m.x0 + Math.cos(ts * 0.95 + m.fase) * 7,
          y: m.y0 + respirarSutil(ts + m.fase, 2.8, 12),
          opacidad: m.op,
        });
      }
    },
  };
}

/**
 * Tarjeta editorial estilo «Liquid Glass» optimizada para Chromium SwiftShader
 * (gradiente vítreo + brillo especular + borde fino, sin `backdrop-filter` pesado).
 */
export function crearTarjetaVidrio(
  padre,
  {
    ancho = 540,
    alto = 112,
    radio = 24,
    esOscuro = true,
    colorAcento = '#4FD1FF',
    colorTexto = null,
    opacidadFondo = null,
    htmlInterior = '',
    padding = '18px 24px',
  } = {}
) {
  const baseVidrio = estiloTarjetaVidrioLiquido({
    radio,
    opacidadFondo: opacidadFondo ?? (esOscuro ? 0.14 : 0.62),
    desenfoquePx: 0,
  });
  const el = document.createElement('div');
  Object.assign(el.style, baseVidrio, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: `${ancho}px`,
    height: `${alto}px`,
    boxSizing: 'border-box',
    padding,
    backdropFilter: 'none',
    WebkitBackdropFilter: 'none',
    background: esOscuro
      ? 'linear-gradient(135deg, rgba(22,42,82,0.88) 0%, rgba(10,22,48,0.92) 100%)'
      : 'linear-gradient(135deg, rgba(255,255,255,0.94) 0%, rgba(244,247,252,0.92) 100%)',
    border: esOscuro ? `2px solid ${colorAcento}66` : '3px solid #14121F',
    boxShadow: esOscuro
      ? `0 18px 42px rgba(2,8,24,0.48), inset 0 1px 0 rgba(255,255,255,0.34), inset 0 0 28px ${colorAcento}18`
      : '8px 8px 0 #14121F, inset 0 1px 0 rgba(255,255,255,0.9)',
    color: colorTexto || (esOscuro ? '#F8FAFC' : '#14121F'),
    fontFamily: FUENTE,
    overflow: 'hidden',
    transformOrigin: '50% 50%',
    display: 'none',
  });
  el.innerHTML = `${htmlInterior}<div class="vc-brillo-barrido" style="position:absolute;inset:-20% -60%;width:45%;background:linear-gradient(105deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.22) 50%,rgba(255,255,255,0) 100%);transform:translateX(-120%) skewX(-18deg);pointer-events:none"></div>`;
  padre.appendChild(el);
  const brillo = el.querySelector('.vc-brillo-barrido');
  const ponerBorde = (col) => {
    if (esOscuro) {
      el.style.borderColor = `${col}99`;
      el.style.boxShadow = `0 18px 42px rgba(2,8,24,0.52), inset 0 1px 0 rgba(255,255,255,0.36), inset 0 0 34px ${col}2A`;
    }
  };

  return {
    el,
    ponerBorde,
    ponerBarrido(q) {
      if (!brillo) return;
      const xPct = mezcla(-80, 320, lim(q));
      brillo.style.transform = `translateX(${xPct.toFixed(1)}%) skewX(-18deg)`;
    },
    poner({ x = 360, y = 600, s = 1, r = 0, op = 1 } = {}) {
      if (op <= 0.002) {
        el.style.display = 'none';
        return;
      }
      el.style.display = 'block';
      el.style.opacity = String(lim(op));
      el.style.transform = `translate(${(x - ancho / 2).toFixed(2)}px,${(y - alto / 2).toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    },
  };
}

/** Barra de peligro/progreso segmentada animable de 0 a 1. */
export function crearBarraProgresoEditorial(
  padre,
  {
    ancho = 520,
    alto = 22,
    fondoPista = 'rgba(255,255,255,0.12)',
    colorRelleno = '#22D3A6',
    borde = 'rgba(255,255,255,0.22)',
  } = {}
) {
  const el = document.createElement('div');
  Object.assign(el.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: `${ancho}px`,
    height: `${alto}px`,
    borderRadius: '999px',
    background: fondoPista,
    border: `2px solid ${borde}`,
    overflow: 'hidden',
    boxSizing: 'border-box',
    display: 'none',
  });
  const relleno = document.createElement('div');
  Object.assign(relleno.style, {
    height: '100%',
    width: '100%',
    borderRadius: '999px',
    background: colorRelleno,
    transformOrigin: '0% 50%',
  });
  el.appendChild(relleno);
  padre.appendChild(el);
  return {
    el,
    poner({ x = 360, y = 760, q = 1, color = colorRelleno, op = 1 } = {}) {
      if (op <= 0.002) {
        el.style.display = 'none';
        return;
      }
      el.style.display = 'block';
      el.style.opacity = String(lim(op));
      el.style.transform = `translate(${(x - ancho / 2).toFixed(2)}px,${(y - alto / 2).toFixed(2)}px)`;
      relleno.style.background = color;
      relleno.style.transform = `scaleX(${lim(q).toFixed(4)})`;
    },
  };
}

/** Cruz roja diagonal animable con `stroke-dashoffset` (0 → 1). */
export function crearCruzTachon(padre, { tam = 220, color = '#E11D48', grosor = 24 } = {}) {
  const l1 = Math.round(tam * 1.15);
  const html = `<svg width="${tam}" height="${tam}" viewBox="0 0 ${tam} ${tam}" style="display:block;overflow:visible">
    <line class="trazo-a" x1="22" y1="22" x2="${tam - 22}" y2="${tam - 22}" stroke="#14121F" stroke-width="${grosor + 10}" stroke-linecap="round" stroke-dasharray="${l1}" stroke-dashoffset="${l1}"/>
    <line class="trazo-b" x1="${tam - 22}" y1="22" x2="22" y2="${tam - 22}" stroke="#14121F" stroke-width="${grosor + 10}" stroke-linecap="round" stroke-dasharray="${l1}" stroke-dashoffset="${l1}"/>
    <line class="trazo-c" x1="22" y1="22" x2="${tam - 22}" y2="${tam - 22}" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-dasharray="${l1}" stroke-dashoffset="${l1}"/>
    <line class="trazo-d" x1="${tam - 22}" y1="22" x2="22" y2="${tam - 22}" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-dasharray="${l1}" stroke-dashoffset="${l1}"/>
  </svg>`;
  const obj = objeto(padre, html, tam, tam, { sombra: 0 });
  const a = obj.el.querySelector('.trazo-a');
  const b = obj.el.querySelector('.trazo-b');
  const c = obj.el.querySelector('.trazo-c');
  const d = obj.el.querySelector('.trazo-d');
  obj.progreso = (q) => {
    const q1 = tramo(q, 0, 0.52, ease.out);
    const q2 = tramo(q, 0.42, 1.0, ease.out);
    a.setAttribute('stroke-dashoffset', String(((1 - q1) * l1).toFixed(1)));
    c.setAttribute('stroke-dashoffset', String(((1 - q1) * l1).toFixed(1)));
    b.setAttribute('stroke-dashoffset', String(((1 - q2) * l1).toFixed(1)));
    d.setAttribute('stroke-dashoffset', String(((1 - q2) * l1).toFixed(1)));
  };
  return obj;
}

/** Flecha curva/recta animada con guiones que avanzan hacia el destino. */
export function crearFlujoFlechas(padre, { ancho = 260, alto = 160, color = '#E11D48' } = {}) {
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible">
    <path class="f1" d="M10 38 Q${ancho * 0.48} 8 ${ancho - 28} 54" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 10"/>
    <path class="f2" d="M10 80 L${ancho - 28} 80" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="16 10"/>
    <path class="f3" d="M10 122 Q${ancho * 0.48} 152 ${ancho - 28} 106" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 10"/>
    <polygon class="punta" points="${ancho - 36},62 ${ancho - 4},80 ${ancho - 36},98" fill="${color}" stroke="#14121F" stroke-width="4" stroke-linejoin="round"/>
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 0 });
  const f1 = obj.el.querySelector('.f1');
  const f2 = obj.el.querySelector('.f2');
  const f3 = obj.el.querySelector('.f3');
  obj.fluir = (tSeg) => {
    const off = (-(tSeg * 96) % 26).toFixed(1);
    f1.setAttribute('stroke-dashoffset', off);
    f2.setAttribute('stroke-dashoffset', off);
    f3.setAttribute('stroke-dashoffset', off);
  };
  return obj;
}

/** Pastilla compacta de estado/etiqueta editorial. */
export function crearEtiquetaEstado(
  padre,
  texto,
  { fondo = '#14121F', color = '#FFFFFF', borde = '#14121F', fs = 20, padding = '8px 18px' } = {}
) {
  const el = document.createElement('div');
  Object.assign(el.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    padding,
    borderRadius: '999px',
    background: fondo,
    color,
    border: `3px solid ${borde}`,
    fontFamily: FUENTE_MONO,
    fontSize: `${fs}px`,
    fontWeight: '800',
    letterSpacing: '0.06em',
    whiteSpace: 'nowrap',
    transformOrigin: '50% 50%',
    display: 'none',
    boxShadow: '0 8px 20px rgba(0,0,0,0.28)',
  });
  el.textContent = texto;
  padre.appendChild(el);
  return {
    el,
    ponerTexto(nuevo) {
      if (el.textContent !== nuevo) el.textContent = nuevo;
    },
    poner({ x = 360, y = 780, s = 1, r = 0, op = 1, bg = null, fg = null } = {}) {
      if (op <= 0.002) {
        el.style.display = 'none';
        return;
      }
      if (bg) el.style.background = bg;
      if (fg) el.style.color = fg;
      el.style.display = 'block';
      el.style.opacity = String(lim(op));
      const w = el.offsetWidth || 180;
      const h = el.offsetHeight || 42;
      el.style.transform = `translate(${(x - w / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    },
  };
}
