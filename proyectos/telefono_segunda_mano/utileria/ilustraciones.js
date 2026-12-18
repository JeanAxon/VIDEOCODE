// Fábrica de 18 props SVG vectoriales ilustrados para telefono_segunda_mano.
// Reglas: trazos 5-6 px en #111827, cero emojis Unicode, cero Math.random(),
// cada prop expone actualizar(params) puro en función del tiempo.
import { formatoMiles, lim, mezcla } from '@libreria/papel2d/index.js';
import { C, FUENTE, FUENTE_MONO, objeto } from './etiqueta.js';

const T = C.tinta;

function svgCheck(x, y, s = 1, color = C.verde) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="0" r="20" fill="${color}" stroke="${T}" stroke-width="5"/>
    <path d="M-8 1 L-2 7 L9 -6" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}

function svgEquis(x, y, s = 1, color = C.rojo) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="0" r="20" fill="${color}" stroke="${T}" stroke-width="5"/>
    <path d="M-7 -7 L7 7 M7 -7 L-7 7" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
  </g>`;
}

function svgTelefonoBase(x, y, w = 130, h = 230, pantalla = '#E2E8F0', contenido = '') {
  return `<g transform="translate(${x},${y})">
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="22" fill="${T}" stroke="${T}" stroke-width="5"/>
    <rect x="${-w / 2 + 10}" y="${-h / 2 + 16}" width="${w - 20}" height="${h - 32}" rx="14" fill="${pantalla}" stroke="${T}" stroke-width="4"/>
    <rect x="-20" y="${-h / 2 + 6}" width="40" height="6" rx="3" fill="#475569"/>
    ${contenido}
  </g>`;
}

function svgBillete(x, y, texto = '$', color = C.verde, rot = 0) {
  return `<g transform="translate(${x},${y}) rotate(${rot})">
    <rect x="-46" y="-24" width="92" height="48" rx="8" fill="${color}" stroke="${T}" stroke-width="5"/>
    <rect x="-38" y="-17" width="76" height="34" rx="5" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-opacity="0.7"/>
    <text x="0" y="7" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="#FFFFFF">${texto}</text>
  </g>`;
}

function svgCandado(x, y, abierto = 0, color = C.rojo, s = 1) {
  const lift = -14 * lim(abierto, 0, 1);
  const rot = -18 * lim(abierto, 0, 1);
  return `<g transform="translate(${x},${y}) scale(${s})">
    <g transform="translate(0,${lift}) rotate(${rot}, -18, -14)">
      <path d="M-18 -14 V-32 A18 18 0 0 1 18 -32 V-14" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/>
    </g>
    <rect x="-28" y="-16" width="56" height="46" rx="10" fill="${color}" stroke="${T}" stroke-width="5"/>
    <circle cx="0" cy="4" r="7" fill="${T}"/>
    <rect x="-3" y="6" width="6" height="12" rx="3" fill="${T}"/>
  </g>`;
}

// 1. Beat 01 — Caja sellada con cinta roja rasgándose + etiqueta -$300 + sello COSTO: $0
export function crearCajaSello(padre) {
  const caja = objeto(
    padre,
    `<svg width="340" height="380" viewBox="0 0 340 380">
      <rect x="44" y="42" width="252" height="306" rx="26" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
      <rect x="64" y="64" width="212" height="262" rx="18" fill="#F8FAFC" stroke="${T}" stroke-width="4"/>
      ${svgTelefonoBase(170, 195, 118, 206, '#DBEAFE', '<circle cx="0" cy="-12" r="24" fill="#93C5FD" stroke="#111827" stroke-width="4"/><rect x="-32" y="28" width="64" height="12" rx="6" fill="#111827"/>')}
      <text x="170" y="330" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">CAJA SELLADA</text>
    </svg>`,
    340,
    380,
    { sombra: 8 }
  );

  const cintaIzq = objeto(
    padre,
    `<svg width="170" height="72" viewBox="0 0 170 72">
      <path d="M8 18 L158 10 L146 36 L160 58 L12 64 Z" fill="${C.rojo}" stroke="${T}" stroke-width="5"/>
      <text x="78" y="45" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="#FFFFFF">SELLO</text>
    </svg>`,
    170,
    72,
    { sombra: 4 }
  );

  const cintaDer = objeto(
    padre,
    `<svg width="170" height="72" viewBox="0 0 170 72">
      <path d="M12 10 L162 18 L158 64 L10 58 L22 36 Z" fill="${C.rojo}" stroke="${T}" stroke-width="5"/>
      <text x="90" y="45" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="#FFFFFF">NUEVO</text>
    </svg>`,
    170,
    72,
    { sombra: 4 }
  );

  const etiqueta = objeto(
    padre,
    `<svg width="170" height="92" viewBox="0 0 170 92">
      <rect x="8" y="8" width="154" height="76" rx="16" fill="${C.rojo}" stroke="${T}" stroke-width="5"/>
      <text x="85" y="57" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="40" fill="#FFFFFF">-$300</text>
    </svg>`,
    170,
    92,
    { sombra: 6 }
  );

  const selloGratis = objeto(
    padre,
    `<svg width="210" height="78" viewBox="0 0 210 78">
      <rect x="6" y="6" width="198" height="66" rx="14" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
      <text x="105" y="48" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${T}">COSTO: $0</text>
    </svg>`,
    210,
    78,
    { sombra: 6 }
  );

  return {
    actualizar({ x = 360, y = 600, s = 0.94, rasgar = 0, gratis = 0, flotar = 0 }) {
      const r = lim(rasgar, 0, 1);
      const g = lim(gratis, 0, 1);
      caja.pos(x, y + flotar, s, Math.sin(flotar * 0.2) * 0.8);
      cintaIzq.pos(x - 62 - r * 70, y - 16 - r * 28, s, -12 - r * 18);
      cintaDer.pos(x + 62 + r * 70, y - 34 + r * 24, s, -12 + r * 20);
      etiqueta.pos(x + 150 + r * 35, y - 95 - r * 18, (0.4 + 0.6 * r) * s, -8 + r * 14);
      etiqueta.op(r);
      selloGratis.pos(x + 125, y + 140, (0.5 + 0.5 * g) * s, -4);
      selloGratis.op(g);
    },
  };
}

// 2. Beat 02 — Ciclo de reventa (COMPRA -> 12 MESES -> VENTA)
export function crearCicloReventa(padre) {
  const aro = objeto(
    padre,
    `<svg width="540" height="420" viewBox="0 0 540 420">
      <circle cx="270" cy="210" r="158" fill="none" stroke="${T}" stroke-width="6" stroke-dasharray="18 12"/>
      ${svgTelefonoBase(270, 210, 114, 182, '#D2F5E3', '<text x="0" y="5" text-anchor="middle" font-family="' + FUENTE + '" font-weight="900" font-size="13" fill="' + T + '">SEMINUEVO</text>')}
    </svg>`,
    540,
    420,
    { sombra: 0 }
  );

  const nodoCompra = objeto(
    padre,
    `<svg width="170" height="78" viewBox="0 0 170 78">
      <rect x="6" y="6" width="158" height="66" rx="16" fill="${C.blanco}" stroke="${T}" stroke-width="5"/>
      <text x="85" y="48" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${T}">COMPRA</text>
    </svg>`,
    170,
    78,
    { sombra: 6 }
  );

  const nodoReloj = objeto(
    padre,
    `<svg width="190" height="92" viewBox="0 0 190 92">
      <rect x="6" y="6" width="178" height="80" rx="16" fill="${C.amarillo}" stroke="${T}" stroke-width="5"/>
      <circle cx="40" cy="46" r="20" fill="${C.blanco}" stroke="${T}" stroke-width="4"/>
      <line x1="40" y1="46" x2="40" y2="33" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
      <line x1="40" y1="46" x2="51" y2="46" stroke="${C.rojo}" stroke-width="4" stroke-linecap="round"/>
      <text x="122" y="53" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="19" fill="${T}">12 MESES</text>
    </svg>`,
    190,
    92,
    { sombra: 6 }
  );

  const nodoVenta = objeto(
    padre,
    `<svg width="200" height="84" viewBox="0 0 200 84">
      <rect x="6" y="6" width="188" height="72" rx="16" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
      <text x="100" y="51" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${T}">VENTA IGUAL</text>
    </svg>`,
    200,
    84,
    { sombra: 6 }
  );

  return {
    actualizar({ x = 360, y = 605, sBase = 1, pCompra = 0, pReloj = 0, pVenta = 0, t = 0 }) {
      aro.pos(x, y + Math.sin(t * 2) * 4, sBase, Math.sin(t * 1.1) * 1.2);
      nodoCompra.pos(x - 165, y - 135, 0.7 + 0.3 * lim(pCompra, 0, 1), -4);
      nodoCompra.op(lim(pCompra, 0, 1));
      nodoReloj.pos(x + 170, y - 20, 0.7 + 0.3 * lim(pReloj, 0, 1), 3 + Math.sin(t * 4) * 2 * lim(pReloj, 0, 1));
      nodoReloj.op(lim(pReloj, 0, 1));
      nodoVenta.pos(x, y + 165, 0.7 + 0.4 * lim(pVenta, 0, 1), -2);
      nodoVenta.op(lim(pVenta, 0, 1));
    },
  };
}

// 3. Beat 03 — Grilla 2x2 de 4 filtros con candado rojo vibrando en el 3
export function crearCuadriculaFiltros(padre) {
  const tarjetas = [
    { n: '1', txt: 'IMEI', dx: -130, dy: -105 },
    { n: '2', txt: 'BATERÍA', dx: 130, dy: -105 },
    { n: '3', txt: 'FILTRO 3', dx: -130, dy: 105 },
    { n: '4', txt: 'TRATO', dx: 130, dy: 105 },
  ].map((item, idx) => {
    const es3 = idx === 2;
    const obj = objeto(
      padre,
      `<svg width="235" height="190" viewBox="0 0 235 190">
        <rect x="8" y="8" width="219" height="174" rx="22" fill="${es3 ? '#FEE2E2' : C.blanco}" stroke="${T}" stroke-width="6"/>
        <rect x="22" y="22" width="52" height="36" rx="10" fill="${es3 ? C.rojo : T}"/>
        <text x="48" y="47" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="#FFFFFF">${item.n}</text>
        ${es3 ? svgCandado(118, 108, 0, C.rojo, 1.05) : `<text x="118" y="122" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${T}">${item.txt}</text>`}
        ${es3 ? `<text x="118" y="164" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.rojo}">???</text>` : ''}
      </svg>`,
      235,
      190,
      { sombra: 7 }
    );
    return { obj, ...item, es3 };
  });

  return {
    actualizar({ x = 360, y = 600, entradas = [1, 1, 1, 1], foco3 = 0, vib = 0 }) {
      tarjetas.forEach((c, i) => {
        const e = lim(entradas[i] || 0, 0, 1);
        const op = c.es3 ? e : e * mezcla(1, 0.42, lim(foco3, 0, 1));
        const sc = c.es3 ? (0.6 + 0.4 * e) * (1 + 0.14 * lim(foco3, 0, 1)) : 0.6 + 0.4 * e;
        const rot = c.es3 ? vib : 0;
        c.obj.pos(x + c.dx, y + c.dy + (1 - e) * 40, sc, rot);
        c.obj.op(op);
      });
    },
  };
}

// 4. Beat 04 — Etiqueta colgante $1,000 -> $820 + sello goma USADO
export function crearEtiquetaPrecio(padre) {
  const tag = objeto(
    padre,
    `<svg width="380" height="410" viewBox="0 0 380 410">
      <path d="M190 12 L336 96 V378 H44 V96 Z" fill="${C.blanco}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="190" cy="68" r="16" fill="${C.coralAlerta}" stroke="${T}" stroke-width="5"/>
      <rect x="112" y="108" width="156" height="36" rx="10" fill="${C.amarillo}" stroke="${T}" stroke-width="4"/>
      <text x="190" y="133" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">EJEMPLO</text>
    </svg>`,
    380,
    410,
    { sombra: 8 }
  );

  const precioEl = objeto(
    padre,
    `<div style="font-family:${FUENTE_MONO};font-weight:800;font-size:66px;color:${T};text-align:center;">$1,000</div>`,
    280,
    82,
    { sombra: 0 }
  );

  const selloUsado = objeto(
    padre,
    `<svg width="260" height="96" viewBox="0 0 260 96">
      <rect x="8" y="8" width="244" height="80" rx="14" fill="${C.rojo}" stroke="${T}" stroke-width="6"/>
      <text x="130" y="61" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="44" fill="#FFFFFF">USADO</text>
    </svg>`,
    260,
    96,
    { sombra: 6 }
  );

  let ultimoValor = -1;
  return {
    actualizar({ x = 360, y = 605, valor = 1000, sello = 0, osc = 0 }) {
      tag.pos(x, y, 1, osc);
      const v = Math.round(valor);
      if (v !== ultimoValor) {
        ultimoValor = v;
        precioEl.el.firstElementChild.textContent = `$${formatoMiles(v)}`;
      }
      precioEl.pos(x, y + 36, 1, osc);
      const s = lim(sello, 0, 1);
      selloUsado.pos(x + 12, y + 115, 0.5 + 0.5 * s, -11);
      selloUsado.op(s);
    },
  };
}

// 5 & 6. Beats 05 y 06 — Gráfica de depreciación (Año 1 caída roja / Año 2 meseta verde)
export function crearGraficaDepreciacion(padre) {
  const base = objeto(
    padre,
    `<svg width="560" height="400" viewBox="0 0 560 400">
      <rect x="8" y="8" width="544" height="384" rx="26" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
      <rect x="34" y="28" width="124" height="32" rx="8" fill="${C.amarillo}" stroke="${T}" stroke-width="3"/>
      <text x="96" y="50" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="16" fill="${T}">EJEMPLO</text>
      <line x1="76" y1="86" x2="76" y2="322" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
      <line x1="76" y1="322" x2="508" y2="322" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
      <text x="76" y="356" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">MES 0</text>
      <text x="292" y="356" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">MES 12</text>
      <text x="488" y="356" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">MES 24</text>
      <text x="116" y="104" font-family="${FUENTE_MONO}" font-weight="800" font-size="22" fill="${T}">$1,000</text>
    </svg>`,
    560,
    400,
    { sombra: 8 }
  );

  const trazoRojo = objeto(
    padre,
    `<svg width="560" height="400" viewBox="0 0 560 400">
      <path d="M84 114 Q175 180 292 238" fill="none" stroke="${C.rojo}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="292" cy="238" r="11" fill="${C.rojo}" stroke="${T}" stroke-width="4"/>
      <text x="292" y="276" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="22" fill="${C.rojo}">$650</text>
    </svg>`,
    560,
    400,
    { sombra: 0 }
  );

  const trazoVerde = objeto(
    padre,
    `<svg width="560" height="400" viewBox="0 0 560 400">
      <rect x="292" y="220" width="206" height="82" rx="12" fill="${C.mentaGanancia}" fill-opacity="0.75" stroke="${C.verde}" stroke-width="3"/>
      <path d="M292 238 L490 258" fill="none" stroke="${C.verde}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="490" cy="258" r="11" fill="${C.verde}" stroke="${T}" stroke-width="4"/>
      <text x="466" y="210" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="22" fill="${C.verde}">$580</text>
      <text x="395" y="292" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="16" fill="${T}">ZONA INTELIGENTE</text>
    </svg>`,
    560,
    400,
    { sombra: 0 }
  );

  const billetes = [-1, 0, 1].map((idx) =>
    objeto(padre, `<svg width="110" height="64" viewBox="-55 -32 110 64">${svgBillete(0, 0, '-$350', C.rojo, idx * 8)}</svg>`, 110, 64, { sombra: 4 })
  );

  return {
    actualizar({ x = 360, y = 605, rojo = 0, verde = 0, caidaBilletes = 0 }) {
      base.pos(x, y);
      trazoRojo.pos(x, y);
      trazoRojo.op(lim(rojo, 0, 1));
      trazoVerde.pos(x, y);
      trazoVerde.op(lim(verde, 0, 1));
      const c = lim(caidaBilletes, 0, 1);
      billetes.forEach((b, i) => {
        b.pos(x - 80 + i * 75, y - 10 + c * (70 + i * 18), 0.85, (i - 1) * 10 + c * 15);
        b.op(c > 0.02 ? Math.sin(c * Math.PI) : 0);
      });
    },
  };
}

// 7. Beat 07 — Comparativa Primer Dueño vs Segundo Dueño + plástico despegándose
export function crearComparativaDuenos(padre) {
  const tarjeta = objeto(
    padre,
    `<svg width="560" height="400" viewBox="0 0 560 400">
      <rect x="8" y="8" width="262" height="384" rx="22" fill="#FEE2E2" stroke="${T}" stroke-width="6"/>
      <text x="139" y="56" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${T}">PRIMER DUEÑO</text>
      ${svgTelefonoBase(139, 195, 98, 168, C.blanco, '<text x="0" y="6" text-anchor="middle" font-family="' + FUENTE + '" font-weight="900" font-size="18" fill="' + C.rojo + '">NUEVO</text>')}
      <rect x="44" y="308" width="190" height="54" rx="12" fill="${C.rojo}" stroke="${T}" stroke-width="4"/>
      <text x="139" y="344" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="#FFFFFF">-$350</text>
      <rect x="290" y="8" width="262" height="384" rx="22" fill="${C.mentaGanancia}" stroke="${T}" stroke-width="6"/>
      <text x="421" y="56" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${T}">SEGUNDO DUEÑO</text>
      ${svgTelefonoBase(421, 195, 98, 168, C.blanco, '<text x="0" y="6" text-anchor="middle" font-family="' + FUENTE + '" font-weight="900" font-size="17" fill="' + C.verde + '">MISMO</text>')}
      <rect x="326" y="308" width="190" height="54" rx="12" fill="${C.verde}" stroke="${T}" stroke-width="4"/>
      <text x="421" y="344" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${T}">-$70</text>
    </svg>`,
    560,
    400,
    { sombra: 8 }
  );

  const lamina = objeto(
    padre,
    `<svg width="120" height="190" viewBox="0 0 120 190">
      <rect x="10" y="10" width="100" height="170" rx="16" fill="#93C5FD" fill-opacity="0.55" stroke="${C.azul}" stroke-width="4" stroke-dasharray="8 6"/>
      <text x="60" y="102" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.azul}">PLÁSTICO</text>
    </svg>`,
    120,
    190,
    { sombra: 0 }
  );

  return {
    actualizar({ x = 360, y = 605, despegar = 0, t = 0 }) {
      const d = lim(despegar, 0, 1);
      tarjeta.pos(x, y + Math.sin(t * 2) * 3);
      lamina.pos(x - 140 + d * 85, y - 5 - d * 120, 1, d * 24);
      lamina.op(1 - d * 0.85);
    },
  };
}

// 8. Beat 08 — 3 siluetas en fila + ticket 24 cuotas + teléfono encogido al 50%
export function crearSiluetasCuotas(padre) {
  const fila = objeto(
    padre,
    `<svg width="540" height="430" viewBox="0 0 540 430">
      <g transform="translate(105,155)">
        <circle cx="0" cy="-42" r="28" fill="${C.grisClaro}" stroke="${T}" stroke-width="5"/>
        <path d="M-42 52 A42 46 0 0 1 42 52 Z" fill="${C.grisClaro}" stroke="${T}" stroke-width="5"/>
      </g>
      <g transform="translate(435,155)">
        <circle cx="0" cy="-42" r="28" fill="${C.grisClaro}" stroke="${T}" stroke-width="5"/>
        <path d="M-42 52 A42 46 0 0 1 42 52 Z" fill="${C.grisClaro}" stroke="${T}" stroke-width="5"/>
      </g>
      <g transform="translate(270,145)">
        <circle cx="0" cy="-48" r="34" fill="${C.amarillo}" stroke="${T}" stroke-width="6"/>
        <path d="M-52 62 A52 56 0 0 1 52 62 Z" fill="${C.amarillo}" stroke="${T}" stroke-width="6"/>
      </g>
    </svg>`,
    540,
    430,
    { sombra: 6 }
  );

  const ticket = objeto(
    padre,
    `<svg width="210" height="190" viewBox="0 0 210 190">
      <rect x="10" y="8" width="190" height="174" rx="14" fill="${C.blanco}" stroke="${T}" stroke-width="5"/>
      <rect x="24" y="22" width="162" height="40" rx="8" fill="${C.rojo}"/>
      <text x="105" y="49" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="#FFFFFF">24 CUOTAS</text>
      <text x="105" y="96" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="18" fill="${T}">CUOTA 1... 12...</text>
      <text x="105" y="132" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="20" fill="${C.rojo}">CUOTA 24 !!!</text>
    </svg>`,
    210,
    190,
    { sombra: 6 }
  );

  const telChico = objeto(
    padre,
    `<svg width="160" height="180" viewBox="0 0 160 180">
      ${svgTelefonoBase(80, 80, 74, 126, '#FEE2E2', '<text x="0" y="6" text-anchor="middle" font-family="' + FUENTE + '" font-weight="900" font-size="18" fill="' + C.rojo + '">50%</text>')}
      <rect x="10" y="136" width="140" height="36" rx="10" fill="${C.rojo}" stroke="${T}" stroke-width="4"/>
      <text x="80" y="161" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="#FFFFFF">VALE MITAD</text>
    </svg>`,
    160,
    180,
    { sombra: 6 }
  );

  return {
    actualizar({ x = 360, y = 605, pTicket = 0, pMitad = 0, t = 0 }) {
      fila.pos(x, y - 20);
      const pt = lim(pTicket, 0, 1);
      ticket.pos(x - 75, y + 95 + (1 - pt) * 35, 0.7 + 0.3 * pt, -3);
      ticket.op(pt);
      const pm = lim(pMitad, 0, 1);
      telChico.pos(x + 155, y + 90, mezcla(1.1, 0.78, pm), Math.sin(t * 5) * 3 * pm);
      telChico.op(pm);
    },
  };
}

// 9. Beat 09 — Teléfono seminuevo $580 -> $550 -> COSTO REAL $30/AÑO
export function crearTelefonoBoomerang(padre) {
  const cuerpo = objeto(
    padre,
    `<svg width="540" height="420" viewBox="0 0 540 420">
      <rect x="24" y="24" width="492" height="372" rx="28" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
      ${svgTelefonoBase(165, 200, 124, 214, C.mentaGanancia, '<text x="0" y="-12" text-anchor="middle" font-family="' + FUENTE + '" font-weight="900" font-size="16" fill="' + T + '">EJEMPLO</text><text x="0" y="18" text-anchor="middle" font-family="' + FUENTE_MONO + '" font-weight="800" font-size="26" fill="' + T + '">$580</text>')}
      <path d="M250 130 Q360 65 445 145" fill="none" stroke="${C.verde}" stroke-width="8" stroke-linecap="round" stroke-dasharray="10 8"/>
    </svg>`,
    540,
    420,
    { sombra: 8 }
  );

  const billeteRegreso = objeto(
    padre,
    `<svg width="150" height="80" viewBox="-75 -40 150 80">${svgBillete(0, 0, '$550', C.verde, -6)}</svg>`,
    150,
    80,
    { sombra: 5 }
  );

  const placaFinal = objeto(
    padre,
    `<svg width="260" height="106" viewBox="0 0 260 106">
      <rect x="6" y="6" width="248" height="94" rx="18" fill="${C.oro}" stroke="${T}" stroke-width="6"/>
      <text x="130" y="45" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${T}">COSTO REAL</text>
      <text x="130" y="82" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="32" fill="${T}">$30 / AÑO</text>
    </svg>`,
    260,
    106,
    { sombra: 6 }
  );

  return {
    actualizar({ x = 360, y = 605, arco = 0, placa = 0, t = 0 }) {
      cuerpo.pos(x, y);
      const a = lim(arco, 0, 1);
      billeteRegreso.pos(x + mezcla(155, 65, a), y - 75 - Math.sin(a * Math.PI) * 55, 1, -8 + a * 12);
      billeteRegreso.op(a);
      const p = lim(placa, 0, 1);
      placaFinal.pos(x + 95, y + 65 + Math.sin(t * 3) * 3, 0.7 + 0.3 * p, -2);
      placaFinal.op(p);
    },
  };
}

// 10. Beat 10 — Balanza de paciencia ($520 compra vs $600 venta = +$80)
export function crearBalanzaPaciencia(padre) {
  const soporte = objeto(
    padre,
    `<svg width="560" height="400" viewBox="0 0 560 400">
      <polygon points="280,120 245,345 315,345" fill="${T}"/>
      <rect x="190" y="345" width="180" height="22" rx="10" fill="${T}"/>
    </svg>`,
    560,
    400,
    { sombra: 0 }
  );

  const barra = objeto(
    padre,
    `<svg width="460" height="220" viewBox="0 0 460 220">
      <rect x="20" y="34" width="420" height="16" rx="8" fill="${T}"/>
      <rect x="12" y="64" width="168" height="84" rx="16" fill="${C.blanco}" stroke="${T}" stroke-width="5"/>
      <text x="96" y="96" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="16" fill="${T}">COMPRA (EJ.)</text>
      <text x="96" y="130" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="28" fill="${C.azul}">$520</text>
      <rect x="280" y="64" width="168" height="84" rx="16" fill="${C.oro}" stroke="${T}" stroke-width="5"/>
      <text x="364" y="96" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="16" fill="${T}">VENTA NORMAL</text>
      <text x="364" y="130" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="28" fill="${T}">$600</text>
    </svg>`,
    460,
    220,
    { sombra: 5 }
  );

  const chispa = objeto(
    padre,
    `<svg width="240" height="84" viewBox="0 0 240 84">
      <rect x="8" y="8" width="224" height="68" rx="16" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
      <text x="120" y="52" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${T}">+$80 GANANCIA</text>
    </svg>`,
    240,
    84,
    { sombra: 6 }
  );

  return {
    actualizar({ x = 360, y = 605, inclina = 0, ganancia = 0, t = 0 }) {
      soporte.pos(x, y);
      barra.pos(x, y - 35, 1, inclina * 8);
      const g = lim(ganancia, 0, 1);
      chispa.pos(x, y - 155 + Math.sin(t * 4) * 5, 0.7 + 0.3 * g, -2);
      chispa.op(g);
    },
  };
}

// 11. Beat 11 — 3 etiquetas en escalera + sello GANAS AL COMPRAR
export function crearSelloMargen(padre) {
  const escalera = objeto(
    padre,
    `<svg width="540" height="410" viewBox="0 0 540 410">
      <rect x="30" y="42" width="290" height="86" rx="18" fill="${C.blanco}" stroke="${T}" stroke-width="5"/>
      <text x="175" y="94" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${T}">$650 MERCADO</text>
      <rect x="115" y="154" width="290" height="86" rx="18" fill="${C.blanco}" stroke="${T}" stroke-width="5"/>
      <text x="260" y="206" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${T}">$580 JUSTO</text>
      <rect x="200" y="266" width="310" height="96" rx="18" fill="${C.verde}" stroke="${T}" stroke-width="6"/>
      <text x="355" y="324" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${T}">$520 GANGA</text>
    </svg>`,
    540,
    410,
    { sombra: 8 }
  );

  const sello = objeto(
    padre,
    `<svg width="360" height="92" viewBox="0 0 360 92">
      <rect x="8" y="8" width="344" height="76" rx="16" fill="${C.oro}" stroke="${T}" stroke-width="6"/>
      <text x="180" y="57" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${T}">GANAS AL COMPRAR</text>
    </svg>`,
    360,
    92,
    { sombra: 6 }
  );

  return {
    actualizar({ x = 360, y = 605, pSello = 0, t = 0 }) {
      escalera.pos(x, y + Math.sin(t * 1.8) * 3);
      const ps = lim(pSello, 0, 1);
      sello.pos(x, y + 10, 0.5 + 0.5 * ps, -8);
      sello.op(ps);
    },
  };
}

// 12. Beat 12 — Etiqueta GANGA sobre resorte rojo comprimido + triángulo !
export function crearPuertaTrampa(padre) {
  const resorte = objeto(
    padre,
    `<svg width="460" height="410" viewBox="0 0 460 410">
      <rect x="70" y="295" width="320" height="60" rx="14" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
      <path d="M165 295 L295 255 L165 215 L295 175 L165 135" fill="none" stroke="${C.rojo}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="105" y="54" width="250" height="86" rx="20" fill="${C.amarillo}" stroke="${T}" stroke-width="6"/>
      <text x="230" y="109" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="38" fill="${T}">GANGA</text>
    </svg>`,
    460,
    410,
    { sombra: 7 }
  );

  const alerta = objeto(
    padre,
    `<svg width="110" height="100" viewBox="0 0 110 100">
      <polygon points="55,8 102,90 8,90" fill="${C.rojo}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
      <text x="55" y="76" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="44" fill="#FFFFFF">!</text>
    </svg>`,
    110,
    100,
    { sombra: 5 }
  );

  return {
    actualizar({ x = 360, y = 605, resorteAmp = 0, parpadeo = 0 }) {
      resorte.pos(x, y - resorteAmp * 16, 1, Math.sin(resorteAmp * 6) * 2);
      alerta.pos(x + 150, y - 125, 0.9 + parpadeo * 0.2, 6);
      alerta.op(lim(parpadeo, 0, 1));
    },
  };
}

// 13. Beat 13 — Teléfono con barras cayendo -> bloque de ladrillo gris BLOQUEADO
export function crearTelefonoLadrillo(padre) {
  const tel = objeto(
    padre,
    `<svg width="440" height="420" viewBox="0 0 440 420">
      ${svgTelefonoBase(220, 210, 178, 310, C.mentaGanancia, `
        <rect x="-48" y="40" width="18" height="36" rx="4" fill="${C.verde}" stroke="${T}" stroke-width="3"/>
        <rect x="-22" y="20" width="18" height="56" rx="4" fill="${C.verde}" stroke="${T}" stroke-width="3"/>
        <rect x="4" y="0" width="18" height="76" rx="4" fill="${C.verde}" stroke="${T}" stroke-width="3"/>
        <rect x="30" y="-20" width="18" height="96" rx="4" fill="${C.verde}" stroke="${T}" stroke-width="3"/>
      `)}
    </svg>`,
    440,
    420,
    { sombra: 8 }
  );

  const ladrillo = objeto(
    padre,
    `<svg width="320" height="340" viewBox="0 0 320 340">
      <rect x="52" y="26" width="216" height="288" rx="18" fill="#64748B" stroke="${T}" stroke-width="7"/>
      <line x1="52" y1="110" x2="268" y2="110" stroke="${T}" stroke-width="5"/>
      <line x1="52" y1="210" x2="268" y2="210" stroke="${T}" stroke-width="5"/>
      <line x1="160" y1="26" x2="160" y2="110" stroke="${T}" stroke-width="5"/>
      <line x1="110" y1="110" x2="110" y2="210" stroke="${T}" stroke-width="5"/>
      <line x1="210" y1="110" x2="210" y2="210" stroke="${T}" stroke-width="5"/>
      <rect x="26" y="128" width="268" height="76" rx="14" fill="${C.rojo}" stroke="${T}" stroke-width="6"/>
      <text x="160" y="178" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="34" fill="#FFFFFF">BLOQUEADO</text>
    </svg>`,
    320,
    340,
    { sombra: 8 }
  );

  return {
    actualizar({ x = 360, y = 605, pLadrillo = 0, t = 0 }) {
      const pl = lim(pLadrillo, 0, 1);
      tel.pos(x, y + Math.sin(t * 2) * 3);
      tel.op(1 - pl);
      ladrillo.pos(x, y - (1 - pl) * 40, 0.7 + 0.3 * pl, -2);
      ladrillo.op(pl);
    },
  };
}

// 14. Beat 14 — Rayos X: carcasa COMO NUEVO deslizándose para mostrar batería 12% y pantalla genérica
export function crearRayosXTelefono(padre) {
  const interior = objeto(
    padre,
    `<svg width="540" height="410" viewBox="0 0 540 410">
      <rect x="130" y="34" width="280" height="342" rx="28" fill="#1E293B" stroke="${T}" stroke-width="6"/>
      <rect x="170" y="74" width="200" height="122" rx="14" fill="${C.rojo}" stroke="${T}" stroke-width="5"/>
      <text x="270" y="132" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="38" fill="#FFFFFF">12%</text>
      <text x="270" y="172" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="#FFFFFF">BATERÍA GASTADA</text>
      <rect x="155" y="232" width="230" height="86" rx="14" fill="${C.naranja}" stroke="${T}" stroke-width="5"/>
      <text x="270" y="270" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${T}">PANTALLA</text>
      <text x="270" y="298" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${T}">GENÉRICA</text>
    </svg>`,
    540,
    410,
    { sombra: 8 }
  );

  const tapa = objeto(
    padre,
    `<svg width="300" height="360" viewBox="0 0 300 360">
      <rect x="10" y="10" width="280" height="340" rx="28" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
      <text x="150" y="175" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="32" fill="${T}">COMO NUEVO</text>
      <text x="150" y="215" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${C.verde}">POR FUERA</text>
    </svg>`,
    300,
    360,
    { sombra: 6 }
  );

  return {
    actualizar({ x = 360, y = 605, apertura = 0 }) {
      const a = lim(apertura, 0, 1);
      interior.pos(x, y);
      tapa.pos(x + a * 185, y, 1, a * 6);
      tapa.op(1 - a * 0.25);
    },
  };
}

// 15. Beat 15 — Lupa IMEI barriendo *#06# y sellos LIMPIO / REPORTADO
export function crearLupaIMEI(padre) {
  const pantalla = objeto(
    padre,
    `<svg width="540" height="420" viewBox="0 0 540 420">
      <rect x="24" y="24" width="492" height="372" rx="26" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
      <rect x="52" y="52" width="150" height="40" rx="10" fill="${C.azul}" stroke="${T}" stroke-width="4"/>
      <text x="127" y="79" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="#FFFFFF">FILTRO 1 / 4</text>
      <rect x="52" y="114" width="436" height="106" rx="18" fill="#0F172A" stroke="${T}" stroke-width="5"/>
      <text x="270" y="152" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="24" fill="${C.amarillo}">MARCA *#06#</text>
      <text x="270" y="194" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="28" fill="#FFFFFF">358291047281904</text>
      <rect x="52" y="256" width="206" height="96" rx="16" fill="${C.mentaGanancia}" stroke="${T}" stroke-width="5"/>
      ${svgCheck(94, 304, 0.85, C.verde)}
      <text x="182" y="313" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${T}">LIMPIO</text>
      <rect x="282" y="256" width="206" height="96" rx="16" fill="#FEE2E2" stroke="${T}" stroke-width="5"/>
      ${svgEquis(324, 304, 0.85, C.rojo)}
      <text x="412" y="313" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="21" fill="${C.rojo}">REPORTADO</text>
    </svg>`,
    540,
    420,
    { sombra: 8 }
  );

  const lupa = objeto(
    padre,
    `<svg width="130" height="130" viewBox="0 0 130 130">
      <circle cx="52" cy="52" r="38" fill="#93C5FD" fill-opacity="0.35" stroke="${C.azul}" stroke-width="8"/>
      <line x1="80" y1="80" x2="116" y2="116" stroke="${T}" stroke-width="12" stroke-linecap="round"/>
    </svg>`,
    130,
    130,
    { sombra: 4 }
  );

  return {
    actualizar({ x = 360, y = 605, lupaX = 0, t = 0 }) {
      pantalla.pos(x, y);
      const lx = lim(lupaX, 0, 1);
      lupa.pos(x - 160 + lx * 320, y - 35 + Math.sin(t * 4) * 6, 1, -10);
    },
  };
}

// 16. Beat 16 — Checklist de 4 pruebas (Cámara, Carga, Batería >=85%, Sin cuenta)
export function crearChecklistPruebas(padre) {
  const marco = objeto(
    padre,
    `<svg width="560" height="420" viewBox="0 0 560 420">
      <rect x="14" y="14" width="532" height="392" rx="26" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
      <rect x="38" y="34" width="160" height="38" rx="10" fill="${C.azul}" stroke="${T}" stroke-width="4"/>
      <text x="118" y="60" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="19" fill="#FFFFFF">FILTRO 2 / 4</text>
    </svg>`,
    560,
    420,
    { sombra: 8 }
  );

  const filas = ['CÁMARAS Y AUDIO', 'CARGA RÁPIDA', 'BATERÍA >= 85%', 'SIN CUENTA AJENA'].map((txt, i) =>
    objeto(
      padre,
      `<svg width="480" height="68" viewBox="0 0 480 68">
        <rect x="4" y="4" width="472" height="60" rx="14" fill="${i === 2 ? C.mentaGanancia : '#F8FAFC'}" stroke="${T}" stroke-width="4"/>
        ${svgCheck(42, 34, 0.85, C.verde)}
        <text x="82" y="43" font-family="${FUENTE}" font-weight="900" font-size="25" fill="${T}">${txt}</text>
      </svg>`,
      480,
      68,
      { sombra: 3 }
    )
  );

  return {
    actualizar({ x = 360, y = 605, checks = [1, 1, 1, 1] }) {
      marco.pos(x, y);
      filas.forEach((f, i) => {
        const c = lim(checks[i] || 0, 0, 1);
        f.pos(x + (1 - c) * 35, y - 82 + i * 76, 0.85 + 0.15 * c);
        f.op(c);
      });
    },
  };
}

// 17. Beat 17 — Pago del bucle abierto: Candado Filtro 3 abriéndose + -15% piso reventa
export function crearCandadoReventa(padre) {
  const calc = objeto(
    padre,
    `<svg width="540" height="420" viewBox="0 0 540 420">
      <rect x="20" y="20" width="500" height="380" rx="26" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
      <rect x="44" y="40" width="160" height="38" rx="10" fill="${C.oro}" stroke="${T}" stroke-width="4"/>
      <text x="124" y="66" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="19" fill="${T}">FILTRO 3 / 4</text>
      <text x="285" y="66" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">EJEMPLO</text>
      <rect x="44" y="102" width="452" height="72" rx="14" fill="#F1F5F9" stroke="${T}" stroke-width="4"/>
      <text x="270" y="148" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${T}">MERCADO HOY: $650</text>
      <rect x="44" y="194" width="452" height="72" rx="14" fill="${C.oro}" stroke="${T}" stroke-width="5"/>
      <text x="270" y="240" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${T}">-15%  ->  TU TOPE: $550</text>
    </svg>`,
    540,
    420,
    { sombra: 8 }
  );

  const candadoC = objeto(padre, `<svg width="110" height="110" viewBox="-55 -55 110 110">${svgCandado(0, 10, 0, C.rojo, 1.2)}</svg>`, 110, 110, { sombra: 4 });
  const candadoA = objeto(padre, `<svg width="110" height="110" viewBox="-55 -55 110 110">${svgCandado(0, 10, 1, C.verde, 1.2)}</svg>`, 110, 110, { sombra: 4 });

  const selloOk = objeto(
    padre,
    `<svg width="300" height="74" viewBox="0 0 300 74">
      <rect x="6" y="6" width="288" height="62" rx="14" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
      <text x="150" y="47" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${T}">COMPRA SEGURA</text>
    </svg>`,
    300,
    74,
    { sombra: 5 }
  );

  return {
    actualizar({ x = 360, y = 605, abierto = 0, sello = 0 }) {
      const ab = lim(abierto, 0, 1);
      calc.pos(x, y);
      candadoC.pos(x + 175, y - 135);
      candadoC.op(1 - ab);
      candadoA.pos(x + 175, y - 135);
      candadoA.op(ab);
      const s = lim(sello, 0, 1);
      selloOk.pos(x, y + 125, 0.7 + 0.3 * s, -2);
      selloOk.op(s);
    },
  };
}

// 18. Beat 18 — Trato seguro: transferencia tachada + lugar público + chip SIM + PAGO VERIFICADO
export function crearTratoSeguro(padre) {
  const panel = objeto(
    padre,
    `<svg width="540" height="420" viewBox="0 0 540 420">
      <rect x="20" y="20" width="500" height="380" rx="26" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
      <rect x="44" y="40" width="160" height="38" rx="10" fill="${C.azul}" stroke="${T}" stroke-width="4"/>
      <text x="124" y="66" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="19" fill="#FFFFFF">FILTRO 4 / 4</text>
      <rect x="44" y="96" width="452" height="78" rx="16" fill="#FEE2E2" stroke="${T}" stroke-width="5"/>
      ${svgEquis(92, 135, 0.9, C.rojo)}
      <text x="295" y="144" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.rojo}">CERO ADELANTOS</text>
      <rect x="44" y="194" width="452" height="96" rx="16" fill="${C.azulInspeccion}" stroke="${T}" stroke-width="5"/>
      <text x="270" y="236" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="23" fill="${T}">LUGAR PÚBLICO + TU CHIP</text>
      <text x="270" y="268" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="19" fill="${C.azul}">PRUEBA EN PERSONA</text>
    </svg>`,
    540,
    420,
    { sombra: 8 }
  );

  const selloPago = objeto(
    padre,
    `<svg width="310" height="74" viewBox="0 0 310 74">
      <rect x="6" y="6" width="298" height="62" rx="14" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
      <text x="155" y="47" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="27" fill="${T}">PAGO VERIFICADO</text>
    </svg>`,
    310,
    74,
    { sombra: 5 }
  );

  return {
    actualizar({ x = 360, y = 605, sello = 0, t = 0 }) {
      panel.pos(x, y + Math.sin(t * 1.8) * 3);
      const s = lim(sello, 0, 1);
      selloPago.pos(x, y + 132, 0.7 + 0.3 * s, -2);
      selloPago.op(s);
    },
  };
}

// 19 & 20. Beat 19 (resumen sin deudas) y Beat 20 (tarjeta guardable + 2 bandos + loop)
export function crearCierreGuardable(padre, { modo = 'final' } = {}) {
  if (modo === 'resumen') {
    const recibo = objeto(
      padre,
      `<svg width="540" height="410" viewBox="0 0 540 410">
        <rect x="24" y="24" width="492" height="362" rx="26" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
        <rect x="64" y="54" width="412" height="74" rx="14" fill="#FEE2E2" stroke="${T}" stroke-width="4"/>
        <text x="270" y="100" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${C.rojo}" text-decoration="line-through">DEUDA 24 MESES</text>
        ${svgTelefonoBase(270, 232, 108, 176, C.mentaGanancia, '<text x="0" y="6" text-anchor="middle" font-family="' + FUENTE + '" font-weight="900" font-size="18" fill="' + T + '">TUYO</text>')}
        ${svgCheck(115, 200, 0.9, C.verde)}
        ${svgCheck(425, 200, 0.9, C.verde)}
        ${svgCheck(115, 290, 0.9, C.verde)}
        ${svgCheck(425, 290, 0.9, C.verde)}
      </svg>`,
      540,
      410,
      { sombra: 8 }
    );

    const placa = objeto(
      padre,
      `<svg width="340" height="76" viewBox="0 0 340 76">
        <rect x="6" y="6" width="328" height="64" rx="14" fill="${C.oro}" stroke="${T}" stroke-width="5"/>
        <text x="170" y="47" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${T}">AHORRO REAL CADA AÑO</text>
      </svg>`,
      340,
      76,
      { sombra: 6 }
    );

    return {
      actualizar({ x = 360, y = 605, pPlaca = 0, t = 0 }) {
        recibo.pos(x, y + Math.sin(t * 2) * 3);
        const pp = lim(pPlaca, 0, 1);
        placa.pos(x, y + 148, 0.7 + 0.3 * pp, -2);
        placa.op(pp);
      },
    };
  }

  // Modo 'final' (Beat 20): Tarjeta guardable crema/tinta + debate 2 bandos
  const tarjeta = objeto(
    padre,
    `<svg width="560" height="370" viewBox="0 0 560 370">
      <rect x="8" y="8" width="544" height="354" rx="26" fill="${T}" stroke="${T}" stroke-width="6"/>
      <rect x="24" y="24" width="512" height="58" rx="14" fill="${C.amarillo}"/>
      <text x="280" y="62" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${T}">4 FILTROS ANTI-ESTAFA</text>
      <text x="44" y="130" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${C.cremaTicket}">1. IMEI LIMPIO (*#06#)</text>
      <text x="44" y="186" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${C.cremaTicket}">2. BATERÍA Y PANTALLA</text>
      <text x="44" y="242" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${C.cremaTicket}">3. -15% PISO DE REVENTA</text>
      <text x="44" y="298" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${C.cremaTicket}">4. LUGAR PÚBLICO + TU CHIP</text>
    </svg>`,
    560,
    370,
    { sombra: 8 }
  );

  const debate = objeto(
    padre,
    `<svg width="560" height="120" viewBox="0 0 560 120">
      <rect x="8" y="10" width="256" height="84" rx="18" fill="${C.rojo}" stroke="${T}" stroke-width="5"/>
      <text x="136" y="62" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="#FFFFFF">CAJA SELLADA</text>
      <rect x="296" y="10" width="256" height="84" rx="18" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
      <text x="424" y="62" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${T}">SEMINUEVO</text>
    </svg>`,
    560,
    120,
    { sombra: 6 }
  );

  return {
    actualizar({ x = 360, y = 595, mostrarTarjeta = 1, mostrarDebate = 0 }) {
      tarjeta.pos(x, y - 30);
      tarjeta.op(lim(mostrarTarjeta, 0, 1));
      const md = lim(mostrarDebate, 0, 1);
      debate.pos(x, y + 185, 0.75 + 0.25 * md);
      debate.op(md);
    },
  };
}
