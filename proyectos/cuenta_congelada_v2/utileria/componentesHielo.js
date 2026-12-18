// Componentes SVG temáticos articulados para `cuenta_congelada_v2` (Papel 2D Cinético).
// Cada componente tiene partes SVG mutables (grietas, candado, sellos, llaves, etc.) y cero emojis Unicode.
import { C, objeto, FUENTE, FUENTE_MONO, lim, hash01, mezcla } from './congelada.js';

export const SVG_CHECK = (color = C.verde, tam = 30) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 30 30" style="display:block">
    <path d="M5 16L12 23L26 7" fill="none" stroke="${C.tinta}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5 16L12 23L26 7" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

export const SVG_X = (color = C.rojo, tam = 30) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 30 30" style="display:block">
    <path d="M7 7L23 23M23 7L7 23" fill="none" stroke="${C.tinta}" stroke-width="8.5" stroke-linecap="round"/>
    <path d="M7 7L23 23M23 7L7 23" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>
  </svg>`;

export const SVG_MONEDA = (tam = 36) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 40 40" style="display:block;overflow:visible">
    <circle cx="20" cy="20" r="17" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
    <circle cx="20" cy="20" r="12" fill="${C.oroRealce}" stroke="${C.oroBorde}" stroke-width="2"/>
    <text x="20" y="26" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="18" fill="${C.tinta}">$</text>
  </svg>`;

/** Tarjeta bancaria + bloque de hielo envolvente articulado (con grietas y escarcha progresiva). 360x260. */
export function crearCuentaCongeladaProp(padre, { etiqueta = 'TU BANCO', saldo = '$12,450' } = {}) {
  const html = `<svg width="360" height="260" viewBox="0 0 360 260" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Tarjeta bancaria interior -->
    <g transform="translate(26 32)">
      <rect x="0" y="0" width="308" height="196" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="7"/>
      <rect x="14" y="14" width="280" height="168" rx="14" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="3"/>
      <rect x="24" y="28" width="54" height="38" rx="8" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4"/>
      <line x1="24" y1="47" x2="78" y2="47" stroke="${C.tinta}" stroke-width="2.5"/>
      <line x1="51" y1="28" x2="51" y2="66" stroke="${C.tinta}" stroke-width="2.5"/>
      <text x="280" y="54" text-anchor="end" font-weight="900" font-size="22" fill="${C.blanco}">${etiqueta}</text>
      <text x="26" y="114" font-family="${FUENTE_MONO}" font-weight="800" font-size="36" fill="${C.oroRealce}">${saldo}</text>
      <text x="26" y="152" font-family="${FUENTE_MONO}" font-weight="700" font-size="20" fill="${C.azulClaro}">CUENTA ACTIVA</text>
    </g>
    <!-- Bloque de hielo translúcido encima -->
    <g class="hielo-capa" opacity="0">
      <polygon points="10,24 64,6 296,6 350,28 344,234 282,254 58,250 14,224"
        fill="rgba(191,227,242,0.72)" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
      <polygon points="24,36 72,18 286,18 334,38 328,220 274,238 66,236 28,214"
        fill="none" stroke="${C.blanco}" stroke-width="4" stroke-linejoin="round" opacity="0.82"/>
      <!-- Reflejos diagonales del hielo -->
      <polygon points="48,26 112,26 70,232 28,232" fill="rgba(255,255,255,0.34)"/>
      <polygon points="150,24 186,24 148,234 122,234" fill="rgba(255,255,255,0.22)"/>
      <!-- Grietas de congelación -->
      <g class="hielo-grietas" stroke="${C.azul}" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.9">
        <path d="M54,44 L106,82 L94,126 L138,164"/>
        <path d="M306,46 L260,86 L280,124 L238,176"/>
        <path d="M182,18 L194,68 L170,104"/>
      </g>
      <!-- Sello congelado -->
      <g transform="translate(180 132)">
        <rect x="-112" y="-26" width="224" height="52" rx="12" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="25" fill="${C.azul}">BLOQUEADA</text>
      </g>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 360, 260, { sombra: 9 });
  const capaHielo = obj.el.querySelector('.hielo-capa');
  const grietas = obj.el.querySelector('.hielo-grietas');
  obj.congelar = (p) => {
    const q = lim(p);
    if (capaHielo) capaHielo.setAttribute('opacity', q.toFixed(3));
    if (grietas) grietas.setAttribute('opacity', lim((q - 0.25) / 0.75).toFixed(3));
  };
  return obj;
}

/** Candado metálico articulado con arco móvil y núcleo congelado. 150x180. */
export function crearCandadoHielo(padre, { color = C.oro, texto = '' } = {}) {
  const html = `<svg width="150" height="180" viewBox="0 0 150 180" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="cand-arco" transform="translate(0 0)">
      <path d="M40 82 V50 A35 35 0 0 1 110 50 V82" fill="none" stroke="${C.tinta}" stroke-width="20" stroke-linecap="round"/>
      <path d="M40 82 V50 A35 35 0 0 1 110 50 V82" fill="none" stroke="${C.hielo}" stroke-width="10" stroke-linecap="round"/>
    </g>
    <rect x="20" y="76" width="110" height="90" rx="20" fill="${color}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="30" y="86" width="90" height="70" rx="13" fill="rgba(255,255,255,0.22)"/>
    <circle cx="75" cy="114" r="13" fill="${C.tinta}"/>
    <rect x="69" y="118" width="12" height="24" rx="5" fill="${C.tinta}"/>
    ${texto ? `<text x="75" y="156" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">${texto}</text>` : ''}
  </svg>`;
  const obj = objeto(padre, html, 150, 180, { sombra: 6 });
  const arco = obj.el.querySelector('.cand-arco');
  obj.cerrar = (p) => {
    const q = lim(p);
    if (arco) arco.setAttribute('transform', `translate(0 ${(mezcla(-18, 0, q)).toFixed(1)})`);
  };
  return obj;
}

/** Llave dorada de acceso con etiqueta legal. 180x86. */
export function crearLlaveAcceso(padre, { etiqueta = 'LLAVE LEGAL', color = C.oroRealce } = {}) {
  const html = `<svg width="180" height="86" viewBox="0 0 180 86" style="display:block;overflow:visible;font-family:${FUENTE}">
    <circle cx="38" cy="43" r="28" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <circle cx="38" cy="43" r="11" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
    <rect x="64" y="34" width="98" height="18" rx="7" fill="${color}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect x="118" y="48" width="14" height="20" rx="4" fill="${color}" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect x="142" y="48" width="14" height="24" rx="4" fill="${color}" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect x="14" y="4" width="152" height="24" rx="10" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3.5"/>
    <text x="90" y="22" text-anchor="middle" font-weight="900" font-size="14" fill="${C.tinta}">${etiqueta}</text>
  </svg>`;
  return objeto(padre, html, 180, 86, { sombra: 5 });
}

/** Documento legal / acta / póliza con líneas y sello dinámico. 250x300. */
export function crearDocumentoLegal(padre, {
  titulo = 'ACTA OFICIAL',
  subtitulo = 'REGISTRO CIVIL',
  colorCabecera = C.azul,
  sello = 'VALIDADO',
  colorSello = C.rojo,
} = {}) {
  const html = `<svg width="250" height="300" viewBox="0 0 250 300" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="10" width="230" height="280" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="10" y="10" width="230" height="62" rx="16" fill="${colorCabecera}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="125" y="49" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">${titulo}</text>
    <text x="125" y="98" text-anchor="middle" font-weight="800" font-size="18" fill="${C.tinta}">${subtitulo}</text>
    <rect x="34" y="116" width="182" height="12" rx="6" fill="rgba(26,26,26,0.16)"/>
    <rect x="34" y="140" width="150" height="12" rx="6" fill="rgba(26,26,26,0.16)"/>
    <rect x="34" y="164" width="168" height="12" rx="6" fill="rgba(26,26,26,0.16)"/>
    <rect x="34" y="188" width="124" height="12" rx="6" fill="rgba(26,26,26,0.16)"/>
    <g class="doc-sello" opacity="0" transform="translate(125 244) rotate(-6)">
      <rect x="-86" y="-24" width="172" height="48" rx="12" fill="${C.blanco}" stroke="${colorSello}" stroke-width="5.5"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="22" fill="${colorSello}">${sello}</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 250, 300, { sombra: 7 });
  const elSello = obj.el.querySelector('.doc-sello');
  obj.sellar = (p) => {
    const q = lim(p);
    if (elSello) {
      elSello.setAttribute('opacity', q.toFixed(3));
      const sc = mezcla(1.45, 1.0, q);
      elSello.setAttribute('transform', `translate(125 242) rotate(-7) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

/** Lluvia de partículas deterministas (cristales de hielo o monedas) dentro del área héroe. */
export function crearLluviaHielo(padre, { n = 8, semilla = 1, tipo = 'hielo' } = {}) {
  const items = Array.from({ length: n }, (_, i) => {
    const sem = semilla * 41 + i * 23;
    const html = tipo === 'moneda'
      ? SVG_MONEDA(30)
      : `<svg width="24" height="24" viewBox="0 0 24 24" style="display:block">
          <polygon points="12,1 22,12 12,23 2,12" fill="${i % 2 === 0 ? C.hielo : C.blanco}" stroke="${C.tinta}" stroke-width="2.8"/>
        </svg>`;
    const tam = tipo === 'moneda' ? 30 : 24;
    return { obj: objeto(padre, html, tam, tam, { sombra: 2 }), sem, i };
  });
  return {
    actualizar(t, { xMin = 80, xMax = 630, yMin = 350, alto = 440, vel = 120 } = {}) {
      for (const it of items) {
        const fase = hash01(it.sem + 1);
        const x = mezcla(xMin, xMax, hash01(it.sem + 2)) + Math.sin(t * 2.2 + it.i) * 14;
        const y = yMin + ((fase * alto + t * (vel + hash01(it.sem + 3) * 50)) % alto);
        const rot = t * (35 + it.i * 9) + fase * 180;
        const op = Math.sin(((y - yMin) / alto) * Math.PI) * 0.88;
        it.obj.poner({ x: lim(x, xMin, xMax), y, r: rot, op });
      }
    },
  };
}
