// Utilería visual determinista en Papel 2D Cinético para "despertar_3am_todas_las_noches".
// Props SVG articulados y fondos de 4 capas con movimiento continuo (0 Math.random).
import {
  asegurarSVG,
  svgEl,
  crearGrupoPapel,
  posicionarGrupo,
  textoSvg,
  hash01,
  lim,
  mezcla,
  FUENTE,
  FUENTE_MONO,
} from '@libreria/papel2d/index.js';

export const PALETA_SUENO = {
  noche: '#171E38',
  nocheClaro: '#232E54',
  crema: '#F5EFE6',
  cremaBorde: '#E2D6C3',
  tinta: '#14121F',
  papel: '#FFFDF8',
  ambar: '#FFB703',
  naranja: '#FF6B35',
  rojo: '#E63946',
  rojoClaro: '#FF8A92',
  teal: '#1B9AAA',
  verde: '#19A974',
  azulLuz: '#3A86FF',
  azulClaro: '#90E0EF',
  violeta: '#5B4BFF',
  gris: '#6B7280',
  grisClaro: '#E5E7EB',
};

// Garantiza que cualquier contenedor HTML (capas.heroe / capas.medio) reciba un <svg> 720x1280 reutilizable.
function svgDe(padre) {
  if (!padre) return padre;
  const tag = String(padre.tagName || '').toLowerCase();
  if (tag === 'svg' || tag === 'g') return padre;
  return asegurarSVG(padre, 'vc-sueno-layer-svg');
}

// ---------------------------------------------------------------------------
// 1. Fondo ambiental vivo de 4 capas (fondo + medio + frente)
// ---------------------------------------------------------------------------
export function poblarFondoSueno(capas, { modo = 'noche', semilla = 1 } = {}) {
  const esNoche = modo === 'noche';
  const esAlerta = modo === 'alerta';
  const esCalma = modo === 'calma';

  const colorBase = esNoche
    ? PALETA_SUENO.noche
    : esAlerta
      ? '#FFF1EB'
      : esCalma
        ? '#EBF8F5'
        : PALETA_SUENO.crema;
  const colorDetalle = esNoche
    ? '#2E3B6B'
    : esAlerta
      ? '#FFD7C4'
      : esCalma
        ? '#C6EDE4'
        : '#E8DDCC';

  const svgFondo = asegurarSVG(capas.fondo, `vc-sueno-bg-${semilla}`);
  const svgMedio = asegurarSVG(capas.medio, `vc-sueno-mid-${semilla}`);
  const svgFrente = asegurarSVG(capas.frente, `vc-sueno-fg-${semilla}`);

  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: colorBase }, svgFondo);

  // Halo radial suave detrás del área del héroe (y=580)
  svgEl(
    'circle',
    {
      cx: 360,
      cy: 590,
      r: 360,
      fill: esNoche ? '#222D54' : esAlerta ? '#FFE3D5' : esCalma ? '#D6F3EC' : '#EFE5D4',
      opacity: esNoche ? 0.72 : 0.85,
    },
    svgFondo
  );
  svgEl(
    'circle',
    {
      cx: 360,
      cy: 590,
      r: 235,
      fill: 'none',
      stroke: colorDetalle,
      'stroke-width': 3,
      'stroke-dasharray': esNoche ? '10 14' : '14 12',
      opacity: esNoche ? 0.55 : 0.7,
    },
    svgFondo
  );

  // Retícula editorial sutil o cielo estrellado
  const estrellas = [];
  if (esNoche) {
    for (let i = 0; i < 28; i++) {
      const x = 35 + hash01(semilla * 101 + i * 17) * 650;
      const y = 70 + hash01(semilla * 211 + i * 31) * 900;
      const r = 1.8 + hash01(semilla * 307 + i * 13) * 3.2;
      const el = svgEl(
        'circle',
        { cx: x, cy: y, r, fill: i % 3 === 0 ? PALETA_SUENO.ambar : '#DCE6FF', opacity: 0.65 },
        svgFondo
      );
      estrellas.push({ el, fase: i * 0.9, baseR: r });
    }
    // Luna creciente decorativa en esquina superior izquierda (fuera del titular)
    const luna = crearGrupoPapel(svgMedio, null, { x: 88, y: 268, escala: 0.72, opacidad: 0.75 });
    svgEl(
      'path',
      {
        d: 'M -18 -24 A 28 28 0 1 0 22 20 A 22 22 0 1 1 -18 -24 Z',
        fill: PALETA_SUENO.ambar,
        stroke: PALETA_SUENO.tinta,
        'stroke-width': 4,
      },
      luna
    );
  } else {
    for (let i = 0; i < 16; i++) {
      const x = 48 + hash01(semilla * 73 + i * 29) * 624;
      const y = 110 + hash01(semilla * 97 + i * 41) * 860;
      const r = 6 + hash01(semilla * 131 + i * 11) * 14;
      const el = svgEl(
        'circle',
        { cx: x, cy: y, r, fill: colorDetalle, opacity: 0.55 },
        svgFondo
      );
      estrellas.push({ el, fase: i * 0.7, baseR: r });
    }
  }

  // Capa medio: anillos orbitando lentamente y líneas guía
  const orbita = crearGrupoPapel(svgMedio, null, { x: 360, y: 590, escala: 1, opacidad: 1 });
  svgEl(
    'circle',
    {
      cx: 0,
      cy: 0,
      r: 300,
      fill: 'none',
      stroke: esNoche ? '#3F518E' : colorDetalle,
      'stroke-width': 2.5,
      'stroke-dasharray': '6 18',
      opacity: esNoche ? 0.45 : 0.7,
    },
    orbita
  );

  // Capa frente: motas flotantes suaves en los bordes (no tapan al héroe)
  const motas = [];
  for (let i = 0; i < 10; i++) {
    const ladoIzq = i % 2 === 0;
    const x = ladoIzq ? 28 + hash01(semilla * 43 + i * 19) * 90 : 602 + hash01(semilla * 59 + i * 23) * 90;
    const yBase = 320 + hash01(semilla * 67 + i * 37) * 560;
    const r = 4 + hash01(semilla * 89 + i * 7) * 5;
    const colorMota = esNoche
      ? i % 3 === 0 ? PALETA_SUENO.azulClaro : PALETA_SUENO.ambar
      : esAlerta
        ? PALETA_SUENO.naranja
        : esCalma
          ? PALETA_SUENO.teal
          : PALETA_SUENO.naranja;
    const el = svgEl('circle', { cx: x, cy: yBase, r, fill: colorMota, opacity: 0.45 }, svgFrente);
    motas.push({ el, x, yBase, vel: 14 + i * 2.5, fase: i * 1.1 });
  }

  return {
    actualizar(t) {
      estrellas.forEach((s) => {
        const o = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.1 + s.fase));
        s.el.setAttribute('opacity', o.toFixed(3));
      });
      posicionarGrupo(orbita, { x: 360, y: 590, escala: 1, rot: t * 4.5, opacidad: 1 });
      motas.forEach((m) => {
        const dy = Math.sin(t * 1.2 + m.fase) * 26;
        m.el.setAttribute('cy', (m.yBase + dy).toFixed(1));
        m.el.setAttribute('cx', (m.x + Math.cos(t * 0.8 + m.fase) * 10).toFixed(1));
      });
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Reloj digital de buró (03:00 AM) — soporta girar contra la pared
// ---------------------------------------------------------------------------
export function crearRelojDigital3AM(padre, { x = 360, y = 580, escala = 1, horaInicial = '03:00' } = {}) {
  const g = crearGrupoPapel(svgDe(padre), null, { x, y, escala });
  // Sombra editorial
  svgEl(
    'rect',
    { x: -162, y: -74, width: 340, height: 168, rx: 32, fill: PALETA_SUENO.tinta, opacity: 0.9 },
    g
  );
  // Cuerpo del reloj
  const cuerpo = svgEl(
    'rect',
    {
      x: -170,
      y: -84,
      width: 340,
      height: 168,
      rx: 32,
      fill: '#20263B',
      stroke: PALETA_SUENO.tinta,
      'stroke-width': 7,
    },
    g
  );
  // Pantalla LED
  const pantalla = svgEl(
    'rect',
    {
      x: -144,
      y: -58,
      width: 288,
      height: 116,
      rx: 18,
      fill: '#0D1221',
      stroke: '#33416B',
      'stroke-width': 4,
    },
    g
  );
  // Brillo LED detrás de los números
  const halo = svgEl(
    'rect',
    { x: -136, y: -50, width: 272, height: 100, rx: 14, fill: PALETA_SUENO.rojo, opacity: 0.16 },
    g
  );
  const txtHora = textoSvg(g, horaInicial, {
    x: -16,
    y: 26,
    fs: 82,
    peso: 900,
    color: '#FF6B57',
    fuente: FUENTE_MONO,
    ancla: 'middle',
  });
  const txtAm = textoSvg(g, 'AM', {
    x: 112,
    y: 12,
    fs: 26,
    peso: 900,
    color: PALETA_SUENO.ambar,
    fuente: FUENTE_MONO,
    ancla: 'middle',
  });
  const punto = svgEl('circle', { cx: 112, cy: -22, r: 9, fill: PALETA_SUENO.rojo }, g);
  // Tapa trasera (cuando el reloj se gira contra la pared en Beat 11)
  const trasera = svgEl(
    'g',
    { opacity: 0 },
    g
  );
  svgEl(
    'rect',
    {
      x: -170,
      y: -84,
      width: 340,
      height: 168,
      rx: 32,
      fill: '#2D3A4F',
      stroke: PALETA_SUENO.tinta,
      'stroke-width': 7,
    },
    trasera
  );
  textoSvg(trasera, 'GIRADO', {
    x: 0,
    y: 12,
    fs: 38,
    peso: 900,
    color: '#A7F3D0',
    fuente: FUENTE,
  });

  // Botón superior
  svgEl(
    'rect',
    {
      x: -44,
      y: -102,
      width: 88,
      height: 22,
      rx: 10,
      fill: PALETA_SUENO.ambar,
      stroke: PALETA_SUENO.tinta,
      'stroke-width': 5,
    },
    g
  );

  return {
    el: g,
    actualizar({ px = x, py = y, esc = escala, rot = 0, hora = horaInicial, colorHora = '#FF6B57', parpadeo = 1, volteado = 0, opacidad = 1 } = {}) {
      const sx = Math.cos(lim(volteado, 0, 1) * Math.PI);
      const mostrarTrasera = sx < 0;
      const sxAbs = Math.max(0.08, Math.abs(sx)) * esc;
      posicionarGrupo(g, { x: px, y: py, sx: sxAbs, sy: esc, rot, opacidad });
      txtHora.textContent = hora;
      txtHora.setAttribute('fill', colorHora);
      punto.setAttribute('opacity', parpadeo.toFixed(2));
      halo.setAttribute('fill', colorHora);
      halo.setAttribute('opacity', (0.1 + 0.14 * parpadeo).toFixed(3));
      trasera.setAttribute('opacity', mostrarTrasera ? '1' : '0');
      pantalla.setAttribute('opacity', mostrarTrasera ? '0' : '1');
      txtHora.setAttribute('opacity', mostrarTrasera ? '0' : '1');
      txtAm.setAttribute('opacity', mostrarTrasera ? '0' : '1');
      punto.setAttribute('opacity', mostrarTrasera ? '0' : parpadeo.toFixed(2));
      cuerpo.setAttribute('opacity', mostrarTrasera ? '0' : '1');
    },
  };
}

// ---------------------------------------------------------------------------
// 3. Persona en cama nocturna (ojos se abren solos, inquietud, brillo móvil)
// ---------------------------------------------------------------------------
export function crearPersonaCamaNocturna(padre, { x = 360, y = 660, escala = 1 } = {}) {
  const g = crearGrupoPapel(svgDe(padre), null, { x, y, escala });
  // Sombra bajo cama
  svgEl('ellipse', { cx: 0, cy: 132, rx: 245, ry: 22, fill: PALETA_SUENO.tinta, opacity: 0.28 }, g);
  // Cabecera
  svgEl(
    'rect',
    {
      x: -230,
      y: -90,
      width: 44,
      height: 210,
      rx: 14,
      fill: '#5B3E2B',
      stroke: PALETA_SUENO.tinta,
      'stroke-width': 6,
    },
    g
  );
  // Colchón y base
  svgEl(
    'rect',
    {
      x: -200,
      y: 26,
      width: 425,
      height: 92,
      rx: 20,
      fill: '#FFFDF8',
      stroke: PALETA_SUENO.tinta,
      'stroke-width': 6,
    },
    g
  );
  // Almohada
  svgEl(
    'rect',
    {
      x: -186,
      y: -26,
      width: 118,
      height: 60,
      rx: 26,
      fill: '#E9EEF9',
      stroke: PALETA_SUENO.tinta,
      'stroke-width': 5,
    },
    g
  );
  // Cabeza
  const cabeza = crearGrupoPapel(g, null, { x: -116, y: -38, escala: 1 });
  svgEl(
    'circle',
    { cx: 0, cy: 0, r: 44, fill: '#F3C6A5', stroke: PALETA_SUENO.tinta, 'stroke-width': 6 },
    cabeza
  );
  // Pelo
  svgEl(
    'path',
    {
      d: 'M -42 -8 C -46 -44, -8 -54, 24 -42 C 36 -38, 42 -26, 40 -14 C 16 -24, -14 -22, -42 -8 Z',
      fill: '#23202E',
      stroke: PALETA_SUENO.tinta,
      'stroke-width': 4,
    },
    cabeza
  );
  // Ojos cerrados (dormido)
  const ojoCerrado = svgEl(
    'path',
    { d: 'M 8 -2 Q 18 7 28 -2', fill: 'none', stroke: PALETA_SUENO.tinta, 'stroke-width': 5, 'stroke-linecap': 'round' },
    cabeza
  );
  // Ojos abiertos (despierto 3 AM)
  const ojoAbierto = svgEl('g', { opacity: 0 }, cabeza);
  svgEl('ellipse', { cx: 18, cy: -4, rx: 11, ry: 12, fill: '#FFFFFF', stroke: PALETA_SUENO.tinta, 'stroke-width': 4 }, ojoAbierto);
  svgEl('circle', { cx: 20, cy: -6, r: 5, fill: PALETA_SUENO.tinta }, ojoAbierto);
  // Luz azul del celular sobre la cara
  const brilloCara = svgEl('circle', { cx: 22, cy: -4, r: 42, fill: PALETA_SUENO.azulLuz, opacity: 0 }, cabeza);
  // Cobija / manta
  const manta = svgEl(
    'path',
    {
      d: 'M -70 -10 Q 50 -36 196 4 Q 222 12 225 46 L 225 84 L -70 84 Z',
      fill: '#3A508B',
      stroke: PALETA_SUENO.tinta,
      'stroke-width': 6,
      'stroke-linejoin': 'round',
    },
    g
  );
  // Franja decorativa de la manta
  svgEl('path', { d: 'M -64 6 Q 55 -16 218 22', fill: 'none', stroke: '#90E0EF', 'stroke-width': 7 }, g);
  // Zzz flotantes (cuando duerme)
  const zzz = textoSvg(g, 'Z z', {
    x: -70,
    y: -112,
    fs: 36,
    peso: 900,
    color: PALETA_SUENO.azulClaro,
    fuente: FUENTE,
  });
  // Signos de alerta (cuando despierta)
  const alerta = textoSvg(g, '!', {
    x: -66,
    y: -102,
    fs: 58,
    peso: 900,
    color: PALETA_SUENO.naranja,
    fuente: FUENTE,
  });

  return {
    el: g,
    actualizar({
      px = x,
      py = y,
      esc = escala,
      despierto = 1,
      brilloAzul = 0,
      inquietud = 0,
      colorManta = '#3A508B',
      opacidad = 1,
      tSeg = 0,
    } = {}) {
      const m = Math.sin(tSeg * 9) * inquietud * 10;
      const tilt = Math.sin(tSeg * 6.5) * inquietud * 5;
      posicionarGrupo(g, { x: px + m, y: py, escala: esc, rot: tilt * 0.25, opacidad });
      posicionarGrupo(cabeza, { x: -116, y: -38 + Math.sin(tSeg * 2.2) * 3, escala: 1, rot: -despierto * 6 + tilt });
      ojoAbierto.setAttribute('opacity', lim(despierto, 0, 1).toFixed(2));
      ojoCerrado.setAttribute('opacity', lim(1 - despierto, 0, 1).toFixed(2));
      brilloCara.setAttribute('opacity', (lim(brilloAzul, 0, 1) * 0.28).toFixed(3));
      manta.setAttribute('fill', colorManta);
      zzz.setAttribute('opacity', (lim(1 - despierto, 0, 1) * 0.85).toFixed(2));
      alerta.setAttribute('opacity', (lim(despierto, 0, 1) * 0.95).toFixed(2));
      alerta.setAttribute('y', (-102 - Math.abs(Math.sin(tSeg * 4)) * 10).toFixed(1));
    },
  };
}

// ---------------------------------------------------------------------------
// 4. Curva de ciclos de sueño de 90 minutos (23:00 → 06:00)
// ---------------------------------------------------------------------------
export function crearCurvaCiclosSueno(padre, { x = 360, y = 585, escala = 1 } = {}) {
  const g = crearGrupoPapel(svgDe(padre), null, { x, y, escala });
  // Tarjeta base
  svgEl('rect', { x: -292, y: -182, width: 592, height: 376, rx: 28, fill: PALETA_SUENO.tinta, opacity: 0.9 }, g);
  svgEl(
    'rect',
    {
      x: -300,
      y: -190,
      width: 592,
      height: 376,
      rx: 28,
      fill: PALETA_SUENO.papel,
      stroke: PALETA_SUENO.tinta,
      'stroke-width': 6,
    },
    g
  );
  // Banda de peligro 2:00 - 4:00 AM
  svgEl('rect', { x: 14, y: -145, width: 150, height: 266, rx: 14, fill: PALETA_SUENO.naranja, opacity: 0.22 }, g);
  svgEl('rect', { x: 14, y: -145, width: 150, height: 266, rx: 14, fill: 'none', stroke: PALETA_SUENO.naranja, 'stroke-width': 3, 'stroke-dasharray': '8 8' }, g);
  textoSvg(g, '2–4 AM', { x: 89, y: -116, fs: 22, peso: 900, color: PALETA_SUENO.naranja, fuente: FUENTE });
  textoSvg(g, 'LIGERO', { x: -222, y: -120, fs: 20, peso: 800, color: PALETA_SUENO.gris, fuente: FUENTE, ancla: 'start' });
  textoSvg(g, 'PROFUNDO', { x: -222, y: 108, fs: 20, peso: 800, color: PALETA_SUENO.teal, fuente: FUENTE, ancla: 'start' });

  // Línea base
  const pathD = 'M -255 -65 C -205 110, -155 110, -110 -50 C -60 95, -20 90, 22 -70 C 65 -10, 100 -5, 145 -80 C 190 -25, 225 -35, 255 -90';
  svgEl('path', { d: pathD, fill: 'none', stroke: '#CBD5E1', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
  const trazo = svgEl(
    'path',
    {
      d: pathD,
      fill: 'none',
      stroke: PALETA_SUENO.teal,
      'stroke-width': 10,
      'stroke-linecap': 'round',
      'stroke-dasharray': '900',
      'stroke-dashoffset': '900',
    },
    g
  );
  const cursor = svgEl('circle', { cx: -255, cy: -65, r: 16, fill: PALETA_SUENO.naranja, stroke: PALETA_SUENO.tinta, 'stroke-width': 5 }, g);
  // Etiquetas de horas
  ['11 PM', '1 AM', '3 AM', '5 AM'].forEach((h, i) => {
    textoSvg(g, h, {
      x: -245 + i * 162,
      y: 158,
      fs: 22,
      peso: 900,
      color: i === 2 ? PALETA_SUENO.rojo : PALETA_SUENO.tinta,
      fuente: FUENTE_MONO,
    });
  });

  const puntos = [
    [-255, -65], [-185, 86], [-110, -50], [-42, 74], [22, -70], [88, -18], [145, -80], [202, -32], [255, -90],
  ];

  return {
    el: g,
    actualizar({ p = 1, px = x, py = y, esc = escala, opacidad = 1 } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, opacidad });
      const u = lim(p, 0, 1);
      trazo.setAttribute('stroke-dashoffset', (900 * (1 - u)).toFixed(1));
      const idx = u * (puntos.length - 1);
      const i0 = Math.floor(idx);
      const i1 = Math.min(puntos.length - 1, i0 + 1);
      const f = idx - i0;
      cursor.setAttribute('cx', mezcla(puntos[i0][0], puntos[i1][0], f).toFixed(1));
      cursor.setAttribute('cy', mezcla(puntos[i0][1], puntos[i1][1], f).toFixed(1));
      trazo.setAttribute('stroke', u >= 0.52 ? PALETA_SUENO.naranja : PALETA_SUENO.teal);
    },
  };
}

// ---------------------------------------------------------------------------
// 5. Medidor de hormona / glucosa en tubo vertical con burbujas
// ---------------------------------------------------------------------------
export function crearMedidorHormona(padre, {
  x = 360,
  y = 580,
  escala = 1,
  titulo = 'CORTISOL',
  color = PALETA_SUENO.naranja,
  etiquetaAlto = 'ALTO',
  etiquetaBajo = 'BAJO',
} = {}) {
  const g = crearGrupoPapel(svgDe(padre), null, { x, y, escala });
  svgEl('rect', { x: -76, y: -158, width: 162, height: 332, rx: 38, fill: PALETA_SUENO.tinta, opacity: 0.9 }, g);
  svgEl(
    'rect',
    {
      x: -84,
      y: -168,
      width: 162,
      height: 332,
      rx: 38,
      fill: PALETA_SUENO.papel,
      stroke: PALETA_SUENO.tinta,
      'stroke-width': 6,
    },
    g
  );
  // Tubo interior
  svgEl('rect', { x: -46, y: -108, width: 86, height: 224, rx: 24, fill: '#E5E7EB', stroke: PALETA_SUENO.tinta, 'stroke-width': 4 }, g);
  const clip = svgEl('rect', { x: -42, y: 0, width: 78, height: 112, rx: 20, fill: color }, g);
  // Línea umbral
  svgEl('line', { x1: -56, y1: -32, x2: 50, y2: -32, stroke: PALETA_SUENO.rojo, 'stroke-width': 4, 'stroke-dasharray': '7 6' }, g);
  // Burbujas
  const burbujas = [0, 1, 2].map((i) =>
    svgEl('circle', { cx: -22 + i * 20, cy: 60, r: 6 + (i % 2) * 3, fill: '#FFFFFF', opacity: 0.55 }, g)
  );
  textoSvg(g, titulo, { x: -3, y: -126, fs: titulo.length >= 10 ? 19 : 22, peso: 900, color: PALETA_SUENO.tinta, fuente: FUENTE });
  const estadoTxt = textoSvg(g, etiquetaAlto, { x: -3, y: 146, fs: etiquetaAlto.length >= 9 ? 19 : 22, peso: 900, color, fuente: FUENTE });

  return {
    el: g,
    actualizar({ nivel = 0.5, px = x, py = y, esc = escala, colorDin = color, tSeg = 0, opacidad = 1 } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, opacidad });
      const n = lim(nivel, 0.08, 0.96);
      const altoTotal = 216;
      const h = altoTotal * n;
      const yTop = 112 - h;
      clip.setAttribute('y', yTop.toFixed(1));
      clip.setAttribute('height', h.toFixed(1));
      clip.setAttribute('fill', colorDin);
      estadoTxt.textContent = n >= 0.52 ? etiquetaAlto : etiquetaBajo;
      estadoTxt.setAttribute('fill', colorDin);
      burbujas.forEach((b, i) => {
        const yB = 104 - (((tSeg * 48 + i * 54) % Math.max(24, h - 10)));
        b.setAttribute('cy', lim(yB, yTop + 10, 102).toFixed(1));
      });
    },
  };
}

// ---------------------------------------------------------------------------
// 6. Celular con haz de luz azul en la oscuridad
// ---------------------------------------------------------------------------
export function crearCelularLuzAzul(padre, { x = 360, y = 590, escala = 1, textoHora = '03:02' } = {}) {
  const g = crearGrupoPapel(svgDe(padre), null, { x, y, escala });
  // Cono de luz azul hacia la izquierda/arriba
  const cono = svgEl(
    'polygon',
    { points: '-20,-130 -280,-240 -260,110 -20,100', fill: PALETA_SUENO.azulLuz, opacity: 0.28 },
    g
  );
  // Cuerpo smartphone
  svgEl('rect', { x: -78, y: -146, width: 172, height: 308, rx: 32, fill: PALETA_SUENO.tinta, opacity: 0.92 }, g);
  svgEl('rect', { x: -86, y: -156, width: 172, height: 308, rx: 32, fill: '#1E293B', stroke: PALETA_SUENO.tinta, 'stroke-width': 7 }, g);
  svgEl('rect', { x: -72, y: -132, width: 144, height: 256, rx: 20, fill: '#0F3460', stroke: PALETA_SUENO.azulClaro, 'stroke-width': 4 }, g);
  svgEl('rect', { x: -24, y: -142, width: 48, height: 8, rx: 4, fill: '#475569' }, g);
  const horaEl = textoSvg(g, textoHora, { x: 0, y: -38, fs: 42, peso: 900, color: '#FFFFFF', fuente: FUENTE_MONO });
  textoSvg(g, 'QUEDAN', { x: 0, y: 18, fs: 18, peso: 800, color: PALETA_SUENO.azulClaro, fuente: FUENTE });
  const cuentaEl = textoSvg(g, '3 H 58 M', { x: 0, y: 52, fs: 26, peso: 900, color: PALETA_SUENO.ambar, fuente: FUENTE_MONO });
  const aviso = svgEl('rect', { x: -58, y: 74, width: 116, height: 30, rx: 12, fill: PALETA_SUENO.rojo }, g);
  textoSvg(g, 'LUZ AZUL', { x: 0, y: 95, fs: 16, peso: 900, color: '#FFFFFF', fuente: FUENTE });

  return {
    el: g,
    actualizar({ px = x, py = y, esc = escala, rot = 0, hora = textoHora, cuenta = '3 H 58 M', luz = 1, opacidad = 1, tSeg = 0 } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, rot, opacidad });
      const pulso = 0.85 + 0.15 * Math.sin(tSeg * 5);
      cono.setAttribute('opacity', (lim(luz, 0, 1) * 0.34 * pulso).toFixed(3));
      aviso.setAttribute('opacity', (0.75 + 0.25 * Math.sin(tSeg * 6)).toFixed(2));
      horaEl.textContent = hora;
      cuentaEl.textContent = cuenta;
    },
  };
}

// ---------------------------------------------------------------------------
// 7. Plato de cena (dulce/vino vs proteína ligera 3h antes)
// ---------------------------------------------------------------------------
export function crearPlatoCena(padre, { x = 360, y = 590, escala = 1 } = {}) {
  const g = crearGrupoPapel(svgDe(padre), null, { x, y, escala });
  svgEl('circle', { cx: 8, cy: 12, r: 146, fill: PALETA_SUENO.tinta, opacity: 0.9 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 146, fill: PALETA_SUENO.papel, stroke: PALETA_SUENO.tinta, 'stroke-width': 7 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 112, fill: '#F8FAFC', stroke: '#CBD5E1', 'stroke-width': 4 }, g);

  const grupoDulce = svgEl('g', {}, g);
  // Pastel/dona azucarada
  svgEl('circle', { cx: -22, cy: -8, r: 58, fill: '#D97706', stroke: PALETA_SUENO.tinta, 'stroke-width': 5 }, grupoDulce);
  svgEl('path', { d: 'M -76 -12 Q -46 -58 2 -54 Q 32 -44 34 -8 Q 4 12 -30 -4 Q -54 14 -76 -12 Z', fill: '#F472B6', stroke: PALETA_SUENO.tinta, 'stroke-width': 4 }, grupoDulce);
  svgEl('circle', { cx: -22, cy: -8, r: 18, fill: '#F8FAFC', stroke: PALETA_SUENO.tinta, 'stroke-width': 4 }, grupoDulce);
  // Copa mini vino
  svgEl('path', { d: 'M 38 -52 L 82 -52 Q 82 -2 60 6 Q 38 -2 38 -52 Z', fill: '#991B1B', stroke: PALETA_SUENO.tinta, 'stroke-width': 4 }, grupoDulce);
  svgEl('line', { x1: 60, y1: 6, x2: 60, y2: 52, stroke: PALETA_SUENO.tinta, 'stroke-width': 5 }, grupoDulce);
  svgEl('line', { x1: 42, y1: 52, x2: 78, y2: 52, stroke: PALETA_SUENO.tinta, 'stroke-width': 5, 'stroke-linecap': 'round' }, grupoDulce);

  const grupoSano = svgEl('g', { opacity: 0 }, g);
  // Proteína + verduras
  svgEl('ellipse', { cx: -32, cy: 14, rx: 52, ry: 36, fill: '#E07A5F', stroke: PALETA_SUENO.tinta, 'stroke-width': 5 }, grupoSano);
  svgEl('circle', { cx: 38, cy: -22, r: 28, fill: PALETA_SUENO.verde, stroke: PALETA_SUENO.tinta, 'stroke-width': 4 }, grupoSano);
  svgEl('circle', { cx: 52, cy: 26, r: 24, fill: '#34D399', stroke: PALETA_SUENO.tinta, 'stroke-width': 4 }, grupoSano);
  svgEl('circle', { cx: -18, cy: -42, r: 22, fill: '#FBBF24', stroke: PALETA_SUENO.tinta, 'stroke-width': 4 }, grupoSano);
  svgEl('circle', { cx: -18, cy: -42, r: 9, fill: '#FFFFFF' }, grupoSano);

  return {
    el: g,
    actualizar({ px = x, py = y, esc = escala, rot = 0, modo = 'dulce', opacidad = 1 } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, rot, opacidad });
      grupoDulce.setAttribute('opacity', modo === 'dulce' ? '1' : '0');
      grupoSano.setAttribute('opacity', modo === 'dulce' ? '0' : '1');
    },
  };
}

// ---------------------------------------------------------------------------
// 8. Copa de alcohol que duerme al inicio y rompe a las 3 AM
// ---------------------------------------------------------------------------
export function crearCopaAlcohol(padre, { x = 360, y = 590, escala = 1 } = {}) {
  const g = crearGrupoPapel(svgDe(padre), null, { x, y, escala });
  svgEl('path', { d: 'M -86 -140 L 86 -140 L 72 -6 Q 0 58 -72 -6 Z', fill: '#F8FAFC', stroke: PALETA_SUENO.tinta, 'stroke-width': 7 }, g);
  const vino = svgEl('path', { d: 'M -74 -58 L 74 -58 L 66 -8 Q 0 48 -66 -8 Z', fill: '#991B1B' }, g);
  svgEl('line', { x1: 0, y1: 30, x2: 0, y2: 145, stroke: PALETA_SUENO.tinta, 'stroke-width': 10 }, g);
  svgEl('rect', { x: -64, y: 142, width: 128, height: 22, rx: 10, fill: '#E2E8F0', stroke: PALETA_SUENO.tinta, 'stroke-width': 6 }, g);
  // Grieta / alerta roja al romperse el sueño
  const grieta = svgEl(
    'path',
    { d: 'M -18 -96 L 8 -48 L -14 -12 L 16 28', fill: 'none', stroke: PALETA_SUENO.ambar, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0 },
    g
  );

  return {
    el: g,
    actualizar({ px = x, py = y, esc = escala, rot = 0, rota = 0, colorVino = '#991B1B', opacidad = 1 } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, rot, opacidad });
      vino.setAttribute('fill', colorVino);
      grieta.setAttribute('opacity', lim(rota, 0, 1).toFixed(2));
    },
  };
}

// ---------------------------------------------------------------------------
// 9. Sillón con lámpara cálida y libro en papel (regla de 20 minutos)
// ---------------------------------------------------------------------------
export function crearSillaLectura(padre, { x = 360, y = 630, escala = 1 } = {}) {
  const g = crearGrupoPapel(svgDe(padre), null, { x, y, escala });
  // Lámpara de pie cálida
  svgEl('line', { x1: -165, y1: -165, x2: -165, y2: 138, stroke: PALETA_SUENO.tinta, 'stroke-width': 8 }, g);
  svgEl('ellipse', { cx: -165, cy: 140, rx: 42, ry: 12, fill: '#334155', stroke: PALETA_SUENO.tinta, 'stroke-width': 5 }, g);
  const halo = svgEl('polygon', { points: '-205,-145 -125,-145 -70,120 -250,120', fill: PALETA_SUENO.ambar, opacity: 0.24 }, g);
  svgEl('polygon', { points: '-198,-215 -132,-215 -112,-145 -218,-145', fill: '#FDE68A', stroke: PALETA_SUENO.tinta, 'stroke-width': 6 }, g);

  // Sillón
  svgEl('rect', { x: -48, y: -96, width: 196, height: 156, rx: 32, fill: '#1B9AAA', stroke: PALETA_SUENO.tinta, 'stroke-width': 7 }, g);
  svgEl('rect', { x: -72, y: 12, width: 244, height: 92, rx: 24, fill: '#147A87', stroke: PALETA_SUENO.tinta, 'stroke-width': 7 }, g);
  svgEl('line', { x1: -44, y1: 104, x2: -54, y2: 144, stroke: PALETA_SUENO.tinta, 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
  svgEl('line', { x1: 144, y1: 104, x2: 154, y2: 144, stroke: PALETA_SUENO.tinta, 'stroke-width': 9, 'stroke-linecap': 'round' }, g);

  // Libro abierto flotando con calma
  const libro = crearGrupoPapel(g, null, { x: 52, y: -24, escala: 1 });
  svgEl('path', { d: 'M -74 -34 Q -36 -54 0 -30 Q 36 -54 74 -34 L 74 34 Q 36 14 0 38 Q -36 14 -74 34 Z', fill: PALETA_SUENO.papel, stroke: PALETA_SUENO.tinta, 'stroke-width': 6 }, libro);
  svgEl('line', { x1: 0, y1: -30, x2: 0, y2: 38, stroke: PALETA_SUENO.tinta, 'stroke-width': 4 }, libro);
  for (let i = 0; i < 3; i++) {
    svgEl('line', { x1: -56, y1: -14 + i * 16, x2: -16, y2: -10 + i * 16, stroke: '#94A3B8', 'stroke-width': 4, 'stroke-linecap': 'round' }, libro);
    svgEl('line', { x1: 16, y1: -10 + i * 16, x2: 56, y2: -14 + i * 16, stroke: '#94A3B8', 'stroke-width': 4, 'stroke-linecap': 'round' }, libro);
  }

  return {
    el: g,
    actualizar({ px = x, py = y, esc = escala, tSeg = 0, opacidad = 1 } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, opacidad });
      halo.setAttribute('opacity', (0.18 + 0.08 * Math.sin(tSeg * 2.1)).toFixed(3));
      posicionarGrupo(libro, { x: 52, y: -24 + Math.sin(tSeg * 2.4) * 8, escala: 1, rot: Math.sin(tSeg * 1.4) * 3 });
    },
  };
}

// ---------------------------------------------------------------------------
// 10. Etiqueta cápsula simple (para badges sin saturar)
// ---------------------------------------------------------------------------
export function crearChipEditorial(padre, texto, { fondo = PALETA_SUENO.tinta, color = '#FFFFFF', ancho = 260, alto = 58, fs = 28 } = {}) {
  const g = crearGrupoPapel(svgDe(padre), null, { x: 360, y: 580, escala: 1 });
  svgEl('rect', { x: -ancho / 2 + 5, y: -alto / 2 + 6, width: ancho, height: alto, rx: alto / 2, fill: PALETA_SUENO.tinta, opacity: 0.75 }, g);
  const bg = svgEl('rect', { x: -ancho / 2, y: -alto / 2, width: ancho, height: alto, rx: alto / 2, fill: fondo, stroke: PALETA_SUENO.tinta, 'stroke-width': 5 }, g);
  const txt = textoSvg(g, texto, { x: 0, y: fs * 0.34, fs, peso: 900, color, fuente: FUENTE });
  return {
    el: g,
    actualizar({ px = 360, py = 580, esc = 1, rot = 0, opacidad = 1, textoNuevo = null, fondoNuevo = null } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, rot, opacidad });
      if (textoNuevo !== null) txt.textContent = textoNuevo;
      if (fondoNuevo !== null) bg.setAttribute('fill', fondoNuevo);
    },
  };
}

// ---------------------------------------------------------------------------
// 11. Tarjeta numerada de hábito / regla (para variedad visual en pasos y cierre)
// ---------------------------------------------------------------------------
export function crearTarjetaRegla(padre, numero, texto, { fondo = PALETA_SUENO.papel, acento = PALETA_SUENO.teal, ancho = 490, alto = 88 } = {}) {
  const g = crearGrupoPapel(svgDe(padre), null, { x: 360, y: 580, escala: 1 });
  svgEl('rect', { x: -ancho / 2 + 6, y: -alto / 2 + 7, width: ancho, height: alto, rx: 22, fill: PALETA_SUENO.tinta, opacity: 0.85 }, g);
  const bg = svgEl('rect', { x: -ancho / 2, y: -alto / 2, width: ancho, height: alto, rx: 22, fill: fondo, stroke: PALETA_SUENO.tinta, 'stroke-width': 6 }, g);
  svgEl('circle', { cx: -ancho / 2 + 48, cy: 0, r: 28, fill: acento, stroke: PALETA_SUENO.tinta, 'stroke-width': 5 }, g);
  textoSvg(g, String(numero), { x: -ancho / 2 + 48, y: 11, fs: 30, peso: 900, color: '#FFFFFF', fuente: FUENTE });
  const txt = textoSvg(g, texto, { x: -ancho / 2 + 94, y: 10, fs: 28, peso: 900, color: PALETA_SUENO.tinta, fuente: FUENTE, ancla: 'start' });
  return {
    el: g,
    actualizar({ px = 360, py = 580, esc = 1, rot = 0, opacidad = 1, textoNuevo = null, fondoNuevo = null } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, rot, opacidad });
      if (textoNuevo !== null) txt.textContent = textoNuevo;
      if (fondoNuevo !== null) bg.setAttribute('fill', fondoNuevo);
    },
  };
}

// ---------------------------------------------------------------------------
// 12. Placa de etiqueta de tiempo / contraste (rectangular, con esquina doblada)
// ---------------------------------------------------------------------------
export function crearPlacaTiempo(padre, texto, { fondo = PALETA_SUENO.naranja, color = '#FFFFFF', ancho = 320, alto = 62, fs = 26 } = {}) {
  const g = crearGrupoPapel(svgDe(padre), null, { x: 360, y: 580, escala: 1 });
  svgEl('rect', { x: -ancho / 2 + 5, y: -alto / 2 + 6, width: ancho, height: alto, rx: 14, fill: PALETA_SUENO.tinta, opacity: 0.8 }, g);
  const bg = svgEl('rect', { x: -ancho / 2, y: -alto / 2, width: ancho, height: alto, rx: 14, fill: fondo, stroke: PALETA_SUENO.tinta, 'stroke-width': 5 }, g);
  const txt = textoSvg(g, texto, { x: 0, y: fs * 0.34, fs, peso: 900, color, fuente: FUENTE_MONO });
  return {
    el: g,
    actualizar({ px = 360, py = 580, esc = 1, rot = 0, opacidad = 1, textoNuevo = null, fondoNuevo = null } = {}) {
      posicionarGrupo(g, { x: px, y: py, escala: esc, rot, opacidad });
      if (textoNuevo !== null) txt.textContent = textoNuevo;
      if (fondoNuevo !== null) bg.setAttribute('fill', fondoNuevo);
    },
  };
}
