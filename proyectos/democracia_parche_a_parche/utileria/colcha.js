// utileria/colcha.js — Sistema visual «Colcha de Parches» (determinista, sin Math.random).
import { objeto, hash01, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const C = {
  papelCrema: '#F8EFDD',
  kraft: '#E6D2A8',
  tinta: '#1C1B25',
  hiloRojo: '#D63B2F',
  hiloVerde: '#1F9D63',
  dorado: '#F2B632',
  azulPueblo: '#2F5BD6',
  p1: '#FFD9B8',
  p2: '#BFDDFF',
  p3: '#CDEFC4',
  p4: '#DCCBFF',
  p5: '#FFF1A6',
  p6: '#FFCBD8',
  p7: '#BCEBE4',
  p8: '#D9E8A8',
  p9: '#FFC8BA',
  blanco: '#FFFFFF',
};

const ICONOS_CELDAS = [
  'manos',
  'hilos',
  'calendario',
  'triangulo',
  'libro',
  'igual',
  'candado',
  'lupa',
  'aguja',
];

const ETIQUETAS_CELDAS = [
  'ASAMBLEA',
  'REPRESENTANTES',
  'ELECCIONES',
  'TRES PODERES',
  'CONSTITUCIÓN',
  'UN VOTO',
  'VOTO SECRETO',
  'TRANSPARENCIA',
  'PARTICIPACIÓN',
];

const COLORES_PARCHES = [C.p1, C.p2, C.p3, C.p4, C.p5, C.p6, C.p7, C.p8, C.p9];

export const CELDAS = Array.from({ length: 12 }, (_, idx) => {
  const col = idx % 3;
  const fila = Math.floor(idx / 3);
  const w = 240;
  const h = 320;
  const x = col * w;
  const y = fila * h;
  return {
    id: idx + 1,
    col,
    fila,
    x,
    y,
    w,
    h,
    cx: x + w / 2,
    cy: y + h / 2,
    colorParche: idx < 9 ? COLORES_PARCHES[idx] : C.papelCrema,
    icono: idx < 9 ? ICONOS_CELDAS[idx] : 'interrogante',
    etiqueta: idx < 9 ? ETIQUETAS_CELDAS[idx] : '?',
  };
});

// Transiciones exactas §2.4 (X5 prohibida; S→P hiloRojo, P→S hiloVerde, 19→20 dorado)
const CORTES = [
  null, // antes de 1 (entra: null en B01)
  { tipo: 'X1', color: C.hiloRojo, dir: 'der' },
  { tipo: 'X2', color: C.hiloVerde, dir: 'izq' },
  { tipo: 'X4', color: C.hiloRojo, dir: 'arriba' },
  { tipo: 'X3', color: C.hiloVerde, dir: 'abajo' },
  { tipo: 'X1', color: C.hiloRojo, dir: 'izq' },
  { tipo: 'X6', color: C.hiloVerde, foco: [360, 600] },
  { tipo: 'X2', color: C.hiloRojo, dir: 'der' },
  { tipo: 'X3', color: C.hiloVerde, dir: 'arriba' },
  { tipo: 'X1', color: C.hiloRojo, dir: 'der' },
  { tipo: 'X4', color: C.hiloVerde, dir: 'abajo' },
  { tipo: 'X2', color: C.hiloRojo, dir: 'izq' },
  { tipo: 'X1', color: C.hiloVerde, dir: 'izq' },
  { tipo: 'X3', color: C.hiloRojo, dir: 'der' },
  { tipo: 'X4', color: C.hiloVerde, dir: 'arriba' },
  { tipo: 'X1', color: C.hiloRojo, dir: 'der' },
  { tipo: 'X6', color: C.hiloVerde, foco: [360, 600] },
  { tipo: 'X2', color: C.hiloRojo, dir: 'abajo' },
  { tipo: 'X3', color: C.hiloVerde, dir: 'izq' },
  { tipo: 'X4', color: C.dorado, dir: 'arriba' },
  { tipo: 'X6', color: C.tinta, foco: [360, 600] },
];

export const TRANSICIONES = Array.from({ length: 20 }, (_, i) => ({
  entra: CORTES[i],
  sale: CORTES[i + 1],
}));

export function estadoColcha(numBeat) {
  const n = Math.max(1, Math.min(20, Math.round(numBeat)));
  if (n === 1) {
    return CELDAS.map((c) => ({
      id: c.id,
      estado: c.id <= 9 ? 'cosida' : 'interrogante',
    }));
  }
  if (n === 20) {
    return CELDAS.map((c) => ({
      id: c.id,
      estado: c.id <= 9 ? 'cosida' : 'interrogante',
    }));
  }
  const ciclo = Math.floor(n / 2); // 2,3->1 ... 18,19->9
  const esProblema = n % 2 === 0;
  return CELDAS.map((c) => {
    if (c.id < ciclo) return { id: c.id, estado: 'cosida' };
    if (c.id === ciclo) return { id: c.id, estado: esProblema ? 'activa_grieta' : 'activa_cosiendo' };
    return { id: c.id, estado: 'lisa' };
  });
}

export function bordeDentado(x, y, w, h, semilla = 1, paso = 16, amp = 4) {
  const pts = [];
  const nx = Math.max(4, Math.round(w / paso));
  const ny = Math.max(4, Math.round(h / paso));
  for (let i = 0; i < nx; i++) {
    const px = x + (i / nx) * w;
    const d = (i % 2 === 0 ? -1 : 1) * (amp * (0.65 + 0.5 * hash01(semilla * 13 + i)));
    pts.push(`${px.toFixed(1)},${(y + d).toFixed(1)}`);
  }
  for (let i = 0; i < ny; i++) {
    const py = y + (i / ny) * h;
    const d = (i % 2 === 0 ? 1 : -1) * (amp * (0.65 + 0.5 * hash01(semilla * 29 + i)));
    pts.push(`${(x + w + d).toFixed(1)},${py.toFixed(1)}`);
  }
  for (let i = nx; i > 0; i--) {
    const px = x + (i / nx) * w;
    const d = (i % 2 === 0 ? 1 : -1) * (amp * (0.65 + 0.5 * hash01(semilla * 47 + i)));
    pts.push(`${px.toFixed(1)},${(y + h + d).toFixed(1)}`);
  }
  for (let i = ny; i > 0; i--) {
    const py = y + (i / ny) * h;
    const d = (i % 2 === 0 ? -1 : 1) * (amp * (0.65 + 0.5 * hash01(semilla * 61 + i)));
    pts.push(`${(x + d).toFixed(1)},${py.toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

function iconoSvg(tipo, cx, cy, color = C.tinta) {
  const s = `stroke="${color}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.28"`;
  switch (tipo) {
    case 'manos':
      return `<path d="M${cx - 22},${cy + 14} L${cx - 22},${cy - 8} M${cx},${cy + 14} L${cx},${cy - 16} M${cx + 22},${cy + 14} L${cx + 22},${cy - 8}" ${s}/>`;
    case 'hilos':
      return `<path d="M${cx - 28},${cy + 18} Q${cx},${cy - 12} ${cx + 28},${cy + 18} M${cx},${cy - 20} L${cx},${cy + 20}" ${s}/>`;
    case 'calendario':
      return `<rect x="${cx - 22}" y="${cy - 18}" width="44" height="38" rx="4" ${s}/><circle cx="${cx + 6}" cy="${cy + 5}" r="8" stroke="${C.hiloVerde}" stroke-width="3" fill="none" opacity="0.38"/>`;
    case 'triangulo':
      return `<polygon points="${cx},${cy - 22} ${cx + 24},${cy + 18} ${cx - 24},${cy + 18}" ${s}/>`;
    case 'libro':
      return `<path d="M${cx - 24},${cy - 16} L${cx},${cy - 12} L${cx + 24},${cy - 16} L${cx + 24},${cy + 18} L${cx},${cy + 22} L${cx - 24},${cy + 18} Z M${cx},${cy - 12} L${cx},${cy + 22}" ${s}/>`;
    case 'igual':
      return `<path d="M${cx - 20},${cy - 8} L${cx + 20},${cy - 8} M${cx - 20},${cy + 8} L${cx + 20},${cy + 8}" ${s}/>`;
    case 'candado':
      return `<rect x="${cx - 18}" y="${cy - 4}" width="36" height="26" rx="4" ${s}/><path d="M${cx - 11},${cy - 4} L${cx - 11},${cy - 14} A11,11 0 0,1 ${cx + 11},${cy - 14} L${cx + 11},${cy - 4}" ${s}/>`;
    case 'lupa':
      return `<circle cx="${cx - 4}" cy="${cy - 4}" r="16" ${s}/><line x1="${cx + 8}" y1="${cy + 8}" x2="${cx + 22}" y2="${cy + 22}" ${s}/>`;
    case 'aguja':
      return `<line x1="${cx - 20}" y1="${cy + 18}" x2="${cx + 18}" y2="${cy - 20}" ${s}/><path d="M${cx + 18},${cy - 20} Q${cx + 30},${cy} ${cx + 8},${cy + 16}" ${s}/>`;
    default:
      return '';
  }
}

export function crearGrieta(cx, cy, { escala = 1, semilla = 1, id = 'grieta' } = {}) {
  const pts = [];
  const pasos = 7;
  for (let i = 0; i <= pasos; i++) {
    const q = i / pasos;
    const px = cx + (-62 + q * 124) * escala;
    const py = cy + (-48 + q * 96 + (i % 2 === 0 ? -14 : 14) * (0.6 + 0.5 * hash01(semilla * 19 + i))) * escala;
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  const d = `M${pts.join('L')}`;
  return `<g id="${id}">
    <path d="${d}" stroke="${C.blanco}" stroke-width="${12 * escala}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" stroke="${C.hiloRojo}" stroke-width="${5.5 * escala}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}

export function crearParche(x, y, w, h, color, { semilla = 1, id = '', opacidad = 0.85, colorHilo = C.hiloVerde } = {}) {
  const d = bordeDentado(x, y, w, h, semilla, 18, 3.5);
  const m = 12;
  const dCos = `M${x + m},${y + m} L${x + w - m},${y + m} L${x + w - m},${y + h - m} L${x + m},${y + h - m} Z`;
  const perim = 2 * (w - 2 * m) + 2 * (h - 2 * m);
  return `<g ${id ? `id="${id}"` : ''} opacity="${opacidad}">
    <path d="${d}" fill="rgba(28,27,37,0.14)" transform="translate(5,5)"/>
    <path d="${d}" fill="${color}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
    <path class="costura-parche" d="${dCos}" fill="none" stroke="${colorHilo}" stroke-width="3.5" stroke-dasharray="10 6" data-perim="${perim.toFixed(0)}"/>
  </g>`;
}

export function crearCostura(x1, y1, x2, y2, { color = C.hiloVerde, grosor = 4, id = '' } = {}) {
  return `<line ${id ? `id="${id}"` : ''} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${grosor}" stroke-dasharray="10 6" stroke-linecap="round"/>`;
}

export function crearAguja(cx = 0, cy = 0, { escala = 1, id = 'aguja' } = {}) {
  return `<g id="${id}" transform="translate(${cx},${cy}) scale(${escala})">
    <path d="M-4,-38 L4,-38 L1.5,38 L0,46 L-1.5,38 Z" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="0" cy="-27" rx="1.6" ry="5" fill="${C.papelCrema}" stroke="${C.tinta}" stroke-width="1.8"/>
    <path d="M0,-27 Q26,-42 38,-14 Q46,12 20,24" fill="none" stroke="${C.hiloVerde}" stroke-width="3.5" stroke-linecap="round"/>
  </g>`;
}

export function crearInterrogante(cx, cy, { id = '' } = {}) {
  return `<g ${id ? `id="${id}"` : ''}>
    <rect x="${cx - 88}" y="${cy - 122}" width="176" height="244" rx="14" fill="${C.papelCrema}" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="10 8" opacity="0.65"/>
    <text x="${cx}" y="${cy + 26}" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="78" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="3" opacity="0.88">?</text>
  </g>`;
}

export function crearColchaFondo(capaFondo, numBeat) {
  const estados = estadoColcha(numBeat);
  const lineasGrid = [240, 480].map(
    (x) => `<line x1="${x}" y1="0" x2="${x}" y2="1280" stroke="${C.tinta}" stroke-width="1.5" stroke-dasharray="8 8" opacity="0.14"/>`
  ).join('') + [320, 640, 960].map(
    (y) => `<line x1="0" y1="${y}" x2="720" y2="${y}" stroke="${C.tinta}" stroke-width="1.5" stroke-dasharray="8 8" opacity="0.14"/>`
  ).join('');

  const celdasSvg = estados.map((st, idx) => {
    const c = CELDAS[idx];
    const pad = 16;
    const px = c.x + pad;
    const py = c.y + pad;
    const pw = c.w - pad * 2;
    const ph = c.h - pad * 2;

    if (st.estado === 'lisa') {
      return `<g id="celda-${c.id}" opacity="0.35">
        <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="10" fill="none" stroke="${C.tinta}" stroke-width="2" stroke-dasharray="6 8" opacity="0.22"/>
      </g>`;
    }
    if (st.estado === 'interrogante') {
      return `<g id="celda-${c.id}" class="celda-interrogante" data-idx="${idx}">${crearInterrogante(c.cx, c.cy)}</g>`;
    }
    if (st.estado === 'cosida') {
      return `<g id="celda-${c.id}" class="celda-cosida" data-idx="${idx}" style="transform-origin:${c.cx}px ${c.cy}px">
        ${crearParche(px, py, pw, ph, c.colorParche, { semilla: c.id * 7, opacidad: 0.72 })}
        ${iconoSvg(c.icono, c.cx, c.cy)}
      </g>`;
    }
    if (st.estado === 'activa_grieta') {
      return `<g id="celda-${c.id}" class="celda-activa-grieta">
        <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="12" fill="${C.kraft}" stroke="${C.tinta}" stroke-width="3" opacity="0.72"/>
        <g id="grieta-activa" style="transform-origin:${c.cx}px ${c.cy}px">${crearGrieta(c.cx, c.cy, { escala: 1.05, semilla: numBeat * 11, id: 'grieta-svg' })}</g>
      </g>`;
    }
    // activa_cosiendo
    return `<g id="celda-${c.id}" class="celda-activa-cosiendo">
      <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="12" fill="${C.kraft}" stroke="${C.tinta}" stroke-width="3" opacity="0.65"/>
      ${crearGrieta(c.cx, c.cy, { escala: 0.95, semilla: numBeat * 11 })}
      <g id="parche-activo" style="transform-origin:${c.cx}px ${c.cy}px">
        ${crearParche(px, py, pw, ph, c.colorParche, { semilla: c.id * 7, opacidad: 0.88 })}
        ${iconoSvg(c.icono, c.cx, c.cy)}
      </g>
    </g>`;
  }).join('');

  const html = `<svg viewBox="0 0 720 1280" width="720" height="1280" xmlns="http://www.w3.org/2000/svg">
    <rect width="720" height="1280" fill="${C.papelCrema}"/>
    ${lineasGrid}
    ${celdasSvg}
  </svg>`;

  const obj = objeto(capaFondo, html, 720, 1280, { sombra: 0 });
  obj.poner({ x: 360, y: 640, s: 1, op: 1 });

  const grietaEl = obj.el.querySelector('#grieta-activa');
  const parcheEl = obj.el.querySelector('#parche-activo');
  const cosidasEls = Array.from(obj.el.querySelectorAll('.celda-cosida'));
  const intEls = Array.from(obj.el.querySelectorAll('.celda-interrogante'));

  return {
    obj,
    actualizar(t, { tBomba = 2.0, descoserDesde = null } = {}) {
      if (grietaEl) {
        const q = tramo(t, Math.max(0.05, tBomba - 0.12), tBomba + 0.18, ease.back);
        grietaEl.style.opacity = String(q);
        grietaEl.style.transform = `scale(${(0.35 + 0.65 * q).toFixed(3)})`;
      }
      if (parcheEl) {
        const q = tramo(t, Math.max(0.05, tBomba - 0.15), tBomba + 0.65, ease.out);
        parcheEl.style.opacity = String(q);
        parcheEl.style.transform = `scale(${(0.75 + 0.25 * ease.back(q)).toFixed(3)})`;
        const cos = parcheEl.querySelector('.costura-parche');
        if (cos) {
          const perim = Number(cos.getAttribute('data-perim') || 900);
          cos.style.strokeDashoffset = String((perim * (1 - q)).toFixed(1));
        }
      }
      if (descoserDesde !== null) {
        cosidasEls.forEach((el, i) => {
          const tIni = descoserDesde + i * 0.07;
          const q = tramo(t, tIni, tIni + 0.42, ease.in);
          const dx = (hash01(i * 19 + 3) - 0.5) * 320 * q;
          const dy = (-120 - 240 * hash01(i * 23 + 7)) * q;
          const rot = (hash01(i * 31 + 11) - 0.5) * 90 * q;
          el.style.opacity = String((0.78 * (1 - q)).toFixed(3));
          el.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
        });
        intEls.forEach((el, i) => {
          const q = tramo(t, descoserDesde, descoserDesde + 0.35, ease.in);
          el.style.opacity = String((1 - q).toFixed(3));
        });
      } else {
        intEls.forEach((el, i) => {
          const pul = 0.85 + 0.15 * Math.sin(t * 3.2 + i * 0.9);
          el.style.opacity = String(pul.toFixed(3));
        });
      }
    },
  };
}

export function crearSelloPERO(capaFrente) {
  return crearSelloTexto(capaFrente, 'PERO', C.hiloRojo, 101);
}

export function crearSelloENTONCES(capaFrente) {
  return crearSelloTexto(capaFrente, 'ENTONCES', C.hiloVerde, 202);
}

function crearSelloTexto(capa, texto, color, sem) {
  const w = 230;
  const h = 74;
  const d = bordeDentado(6, 6, w - 12, h - 12, sem, 14, 3);
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <path d="${d}" fill="${color}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
    <text x="${w / 2}" y="${h / 2 + 11}" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="32" fill="${C.blanco}" letter-spacing="1.5">${texto}</text>
  </svg>`;
  const obj = objeto(capa, html, w, h, { sombra: 6, colorSombra: C.tinta });
  return {
    obj,
    poner(t, tPalabra, { x = 148, y = 376, r = -7 } = {}) {
      const tP = typeof tPalabra === 'number' ? tPalabra : (tPalabra?.t0 ?? 0.25);
      if (t < tP - 0.04) {
        obj.poner({ op: 0 });
        return;
      }
      const q = tramo(t, tP - 0.04, tP + 0.18, ease.back);
      const s = mezcla(1.85, 1.0, q);
      obj.poner({ x, y, s, r: r + Math.sin(t * 1.8) * 1.2, op: Math.min(1, q * 1.4) });
    },
  };
}

export function crearPolvoPapel(capaFrente, semilla = 1, cantidad = 10) {
  const piezas = Array.from({ length: cantidad }, (_, i) => {
    const col = i % 3 === 0 ? C.hiloRojo : i % 3 === 1 ? C.hiloVerde : C.dorado;
    const esHilo = i % 2 === 0;
    const html = esHilo
      ? `<svg viewBox="0 0 28 16" width="28" height="16"><path d="M2,8 Q14,1 26,10" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/></svg>`
      : `<svg viewBox="0 0 18 18" width="18" height="18"><polygon points="2,4 16,2 14,15 4,14" fill="${col}" stroke="${C.tinta}" stroke-width="2"/></svg>`;
    const obj = objeto(capaFrente, html, esHilo ? 28 : 18, esHilo ? 16 : 18, { sombra: 0 });
    return {
      obj,
      x0: 60 + hash01(semilla * 17 + i * 7) * 600,
      y0: 340 + hash01(semilla * 31 + i * 11) * 500,
      vx: (hash01(semilla * 43 + i * 13) - 0.5) * 18,
      vy: 14 + hash01(semilla * 59 + i * 17) * 18,
      fase: hash01(semilla * 71 + i * 23) * Math.PI * 2,
      vr: (hash01(semilla * 89 + i * 29) - 0.5) * 40,
    };
  });
  return {
    actualizar(t, { intensidad = 0.75 } = {}) {
      piezas.forEach((p) => {
        const x = p.x0 + p.vx * t + Math.sin(t * 2.2 + p.fase) * 12;
        const y = 340 + ((p.y0 - 340 + p.vy * t) % 510);
        const r = p.vr * t;
        p.obj.poner({ x, y, s: 0.9, r, op: intensidad * (0.45 + 0.35 * Math.sin(t * 3 + p.fase)) });
      });
    },
  };
}
