// Catálogo SVG editorial Papel 2D para `rentar_vs_comprar_casa` (v4).
// Trazos gruesos 5–7 px, paleta cerrada `C`, cero emojis Unicode, cero solapes texto/icono.
import { objeto, C, FUENTE, FUENTE_MONO, lim, hash01, SVG_MONEDA } from './casa.js';

/** Casa editorial de papel recortado con techo, chimenea, ventanas y grieta/sello opcionales. 300×280. */
export function crearCasaPapel(padre, {
  etiqueta = 'CASA',
  colorTecho = C.azul,
  colorMuro = C.papel,
  colorPuerta = C.oro,
} = {}) {
  const html = `<svg width="300" height="280" viewBox="0 0 300 280" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Chimenea -->
    <rect x="206" y="42" width="32" height="58" rx="6" fill="${C.gris}" stroke="${C.tinta}" stroke-width="6"/>
    <!-- Muros -->
    <rect x="44" y="114" width="212" height="142" rx="14" fill="${colorMuro}" stroke="${C.tinta}" stroke-width="7"/>
    <!-- Techo -->
    <path d="M20 124 L150 24 L280 124 Z" fill="${colorTecho}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <!-- Ventana izquierda -->
    <rect x="66" y="142" width="54" height="50" rx="8" fill="${C.hielo}" stroke="${C.tinta}" stroke-width="5"/>
    <line x1="93" y1="142" x2="93" y2="192" stroke="${C.tinta}" stroke-width="4"/>
    <line x1="66" y1="167" x2="120" y2="167" stroke="${C.tinta}" stroke-width="4"/>
    <!-- Puerta derecha -->
    <rect x="176" y="156" width="54" height="100" rx="10" fill="${colorPuerta}" stroke="${C.tinta}" stroke-width="5.5"/>
    <circle cx="218" cy="208" r="5" fill="${C.tinta}"/>
    <!-- Etiqueta superior centrada -->
    <rect x="74" y="216" width="152" height="34" rx="10" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text class="casa-lbl" x="150" y="240" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">${etiqueta}</text>
    <!-- Grieta animable -->
    <path class="casa-grieta" d="M148 34 L132 78 L160 112 L138 158 L158 196" fill="none" stroke="${C.rojo}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
  </svg>`;
  const obj = objeto(padre, html, 300, 280, { sombra: 8 });
  const grieta = obj.el.querySelector('.casa-grieta');
  const lbl = obj.el.querySelector('.casa-lbl');
  obj.agrietar = (p) => { if (grieta) grieta.style.opacity = lim(p).toFixed(3); };
  obj.etiquetar = (txt) => { if (lbl) lbl.textContent = txt; };
  return obj;
}

/** Llave dorada atada con cadena a una pesa editorial. 240×270. */
export function crearLlaveCadena(padre, { textoPesa = '30 AÑOS', colorPesa = C.rojo } = {}) {
  const html = `<svg width="240" height="270" viewBox="0 0 240 270" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Llave dorada arriba -->
    <g class="llave-g" transform="translate(120 56)">
      <circle cx="-48" cy="0" r="28" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="6.5"/>
      <circle cx="-48" cy="0" r="11" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect x="-20" y="-10" width="96" height="20" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="38" y="10" width="14" height="20" rx="4" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="58" y="10" width="14" height="26" rx="4" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    </g>
    <!-- Cadena vertical -->
    <g class="cadena-g" transform="translate(120 96)">
      <ellipse cx="0" cy="14" rx="11" ry="18" fill="none" stroke="${C.tinta}" stroke-width="7"/>
      <ellipse cx="0" cy="40" rx="11" ry="18" fill="none" stroke="${C.gris}" stroke-width="6"/>
      <ellipse cx="0" cy="66" rx="11" ry="18" fill="none" stroke="${C.tinta}" stroke-width="7"/>
    </g>
    <!-- Pesa abajo -->
    <g class="pesa-g" transform="translate(120 212)">
      <path d="M-54 44 L-38 -30 H38 L54 44 Z" fill="${colorPesa}" stroke="${C.tinta}" stroke-width="6.5" stroke-linejoin="round"/>
      <circle cx="0" cy="-36" r="14" fill="none" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="18" text-anchor="middle" font-weight="900" font-size="23" fill="${C.blanco}">${textoPesa}</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 240, 270, { sombra: 7 });
  const pesa = obj.el.querySelector('.pesa-g');
  obj.balancear = (ang) => {
    if (pesa) pesa.setAttribute('transform', `translate(120 212) rotate(${ang.toFixed(2)})`);
  };
  return obj;
}

/** Tarjeta de personaje editorial (Luis o Ana) con busto SVG limpio y placa. 230×250. */
export function crearPersonajeTarjeta(padre, {
  nombre = 'LUIS',
  rol = 'COMPRA',
  color = C.azul,
  esMujer = false,
} = {}) {
  const pelo = esMujer
    ? `<path d="M74 88 C74 44 156 44 156 88 L162 128 H68 Z" fill="${C.madera}" stroke="${C.tinta}" stroke-width="5.5" stroke-linejoin="round"/>`
    : `<path d="M78 82 C78 48 152 48 152 82 C140 66 90 66 78 82 Z" fill="${C.tinta}"/>`;
  const html = `<svg width="230" height="250" viewBox="0 0 230 250" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="214" height="234" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="8" y="8" width="214" height="44" rx="18" fill="${color}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="8" y="34" width="214" height="18" fill="${color}"/>
    <line x1="8" y1="52" x2="222" y2="52" stroke="${C.tinta}" stroke-width="5"/>
    <text x="115" y="38" text-anchor="middle" font-weight="900" font-size="23" fill="${C.blanco}">${nombre}</text>
    <!-- Busto -->
    ${pelo}
    <circle cx="115" cy="96" r="30" fill="#F8D9B8" stroke="${C.tinta}" stroke-width="5.5"/>
    <circle cx="104" cy="94" r="4" fill="${C.tinta}"/>
    <circle cx="126" cy="94" r="4" fill="${C.tinta}"/>
    <path d="M104 108 Q115 117 126 108" fill="none" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
    <path d="M70 176 C70 142 160 142 160 176 Z" fill="${color}" stroke="${C.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
    <!-- Etiqueta rol abajo -->
    <rect x="26" y="186" width="178" height="42" rx="12" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text class="pers-rol" x="115" y="214" text-anchor="middle" font-weight="900" font-size="22" fill="${color}">${rol}</text>
  </svg>`;
  const obj = objeto(padre, html, 230, 250, { sombra: 7 });
  const rolEl = obj.el.querySelector('.pers-rol');
  obj.fijarRol = (txt) => { if (rolEl) rolEl.textContent = txt; };
  return obj;
}

/** Balanza comparativa animable (izq vs der). 460×260. */
export function crearBalanzaCasa(padre, {
  izqTexto = 'COMPRA',
  derTexto = 'RENTA',
  colorIzq = C.azul,
  colorDer = C.verde,
} = {}) {
  const html = `<svg width="460" height="260" viewBox="0 0 460 260" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Base y poste -->
    <rect x="150" y="220" width="160" height="26" rx="10" fill="${C.madera}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="216" y="76" width="28" height="148" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
    <circle cx="230" cy="76" r="18" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="6"/>
    <!-- Brazo móvil -->
    <g class="bal-brazo" transform="translate(230 76) rotate(0)">
      <rect x="-175" y="-10" width="350" height="20" rx="9" fill="${C.tinta}"/>
      <!-- Platillo izq -->
      <line x1="-150" y1="10" x2="-150" y2="80" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="-218" y="76" width="136" height="58" rx="14" fill="${colorIzq}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="-150" y="113" text-anchor="middle" font-weight="900" font-size="23" fill="${C.blanco}">${izqTexto}</text>
      <!-- Platillo der -->
      <line x1="150" y1="10" x2="150" y2="80" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="82" y="76" width="136" height="58" rx="14" fill="${colorDer}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="150" y="113" text-anchor="middle" font-weight="900" font-size="23" fill="${C.blanco}">${derTexto}</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 460, 260, { sombra: 7 });
  const brazo = obj.el.querySelector('.bal-brazo');
  obj.inclinar = (ang) => {
    if (brazo) brazo.setAttribute('transform', `translate(230 76) rotate(${ang.toFixed(2)})`);
  };
  return obj;
}

/** Barra comparativa horizontal apilada (ej. Interés vs Deuda, o 30% vs 100%). 520×170. */
export function crearBarraApilada(padre, {
  titulo = 'TU CUOTA MENSUAL',
  izqLabel = 'INTERÉS',
  derLabel = 'DEUDA',
  colorIzq = C.rojo,
  colorDer = C.verde,
} = {}) {
  const html = `<svg width="520" height="170" viewBox="0 0 520 170" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="504" height="154" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="260" y="46" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">${titulo}</text>
    <rect x="30" y="64" width="460" height="52" rx="14" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <rect class="bar-izq" x="30" y="64" width="360" height="52" rx="12" fill="${colorIzq}" stroke="${C.tinta}" stroke-width="5"/>
    <rect class="bar-der" x="390" y="64" width="100" height="52" rx="12" fill="${colorDer}" stroke="${C.tinta}" stroke-width="5"/>
    <text class="lbl-izq" x="48" y="144" text-anchor="start" font-weight="900" font-size="21" fill="${colorIzq}">${izqLabel}</text>
    <text class="lbl-der" x="472" y="144" text-anchor="end" font-weight="900" font-size="21" fill="${colorDer}">${derLabel}</text>
  </svg>`;
  const obj = objeto(padre, html, 520, 170, { sombra: 7 });
  const barIzq = obj.el.querySelector('.bar-izq');
  const barDer = obj.el.querySelector('.bar-der');
  obj.proporcion = (fracIzq) => {
    const f = lim(fracIzq, 0.05, 0.95);
    const wI = Math.round(460 * f);
    const wD = 460 - wI;
    if (barIzq) barIzq.setAttribute('width', String(wI));
    if (barDer) {
      barDer.setAttribute('x', String(30 + wI));
      barDer.setAttribute('width', String(wD));
    }
  };
  return obj;
}

/** Tarjeta de gasto sorpresa / icono grande separado del texto. 200×190. */
export function crearGastoTarjeta(padre, {
  titulo = 'IMPUESTOS',
  tipo = 'impuesto',
  color = C.rojo,
} = {}) {
  const ico = tipo === 'seguro'
    ? `<path d="M100 28 L138 42 V72 C138 96 118 112 100 120 C82 112 62 96 62 72 V42 Z" fill="${color}" stroke="${C.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
       <path d="M84 74 L96 86 L118 60" fill="none" stroke="${C.blanco}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`
    : tipo === 'techo'
      ? `<path d="M56 82 L100 38 L144 82" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M100 78 C90 96 90 112 100 116 C110 112 110 96 100 78 Z" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>`
      : `<rect x="64" y="34" width="72" height="82" rx="10" fill="${color}" stroke="${C.tinta}" stroke-width="5.5"/>
         <text x="100" y="88" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="40" fill="${C.blanco}">%</text>`;
  const html = `<svg width="200" height="190" viewBox="0 0 200 190" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="184" height="174" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
    ${ico}
    <text x="100" y="158" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">${titulo}</text>
  </svg>`;
  return objeto(padre, html, 200, 190, { sombra: 6 });
}

/** Gráfico de curva editorial animable (crecimiento compuesto, inflación o tasa fija). 460×280. */
export function crearGraficoLinea(padre, {
  titulo = 'INVERSIÓN',
  etiqueta = 'CRECE',
  color = C.verde,
  modo = 'sube',
} = {}) {
  const pathD = modo === 'fija'
    ? 'M62 150 L402 150'
    : modo === 'inflacion'
      ? 'M62 210 L140 190 L215 164 L295 128 L398 74'
      : 'M62 212 Q180 202 260 150 T400 66';
  const html = `<svg width="460" height="280" viewBox="0 0 460 280" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="444" height="264" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="230" y="46" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">${titulo}</text>
    <!-- Ejes -->
    <line x1="56" y1="68" x2="56" y2="226" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
    <line x1="56" y1="226" x2="412" y2="226" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
    <!-- Curva -->
    <path class="gr-linea" d="${pathD}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="460" stroke-dashoffset="460"/>
    <!-- Insignia -->
    <rect x="252" y="232" width="166" height="32" rx="10" fill="${color}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="335" y="255" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">${etiqueta}</text>
  </svg>`;
  const obj = objeto(padre, html, 460, 280, { sombra: 7 });
  const linea = obj.el.querySelector('.gr-linea');
  obj.trazar = (p) => {
    if (linea) linea.setAttribute('stroke-dashoffset', (460 * (1 - lim(p))).toFixed(1));
  };
  return obj;
}

/** Maleta de viaje editorial para libertad/mudanza. 260×220. */
export function crearMaletaViaje(padre, { etiqueta = 'LIBERTAD' } = {}) {
  const html = `<svg width="260" height="220" viewBox="0 0 260 220" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M92 58 V34 C92 24 100 18 110 18 H150 C160 18 168 24 168 34 V58" fill="none" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
    <rect x="26" y="56" width="208" height="142" rx="22" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="74" y="56" width="22" height="142" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="164" y="56" width="22" height="142" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="52" y="102" width="156" height="46" rx="12" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="130" y="133" text-anchor="middle" font-weight="900" font-size="23" fill="${C.tinta}">${etiqueta}</text>
  </svg>`;
  return objeto(padre, html, 260, 220, { sombra: 7 });
}

/** Reloj/Calendario editorial para horizontes de tiempo (7 AÑOS / 30 AÑOS). 250×240. */
export function crearCalendarioAnios(padre, { numero = '7', unidad = 'AÑOS', color = C.azul } = {}) {
  const html = `<svg width="250" height="240" viewBox="0 0 250 240" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="16" y="28" width="218" height="196" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="16" y="28" width="218" height="54" rx="18" fill="${color}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="16" y="62" width="218" height="20" fill="${color}"/>
    <line x1="16" y1="82" x2="234" y2="82" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="62" y="10" width="18" height="34" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="170" y="10" width="18" height="34" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="125" y="160" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="74" fill="${C.tinta}">${numero}</text>
    <text x="125" y="202" text-anchor="middle" font-weight="900" font-size="28" fill="${color}">${unidad}</text>
  </svg>`;
  return objeto(padre, html, 250, 240, { sombra: 7 });
}

/** Lista de los 4 filtros guardable con checks activables. 510×330. */
export function crearListaFiltros(padre, {
  titulo = 'LOS 4 FILTROS',
  items = ['1. ENTRADA 20% + 5%', '2. MÍNIMO 7 AÑOS', '3. COSTO TOTAL REAL', '4. MÁX. 30% INGRESO'],
} = {}) {
  const filas = items.map((txt, idx) => {
    const y = 92 + idx * 56;
    return `<g class="flt-row-${idx}">
      <rect x="28" y="${y}" width="454" height="44" rx="12" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect class="flt-box-${idx}" x="40" y="${y + 8}" width="28" height="28" rx="7" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
      <path class="flt-chk-${idx}" d="M46 ${y + 22} L53 ${y + 30} L64 ${y + 14}" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
      <text x="82" y="${y + 30}" text-anchor="start" font-weight="900" font-size="22" fill="${C.tinta}">${txt}</text>
    </g>`;
  }).join('');
  const html = `<svg width="510" height="330" viewBox="0 0 510 330" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="494" height="314" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="8" y="8" width="494" height="64" rx="20" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="8" y="52" width="494" height="20" fill="${C.azul}"/>
    <line x1="8" y1="72" x2="502" y2="72" stroke="${C.tinta}" stroke-width="5"/>
    <text x="255" y="50" text-anchor="middle" font-weight="900" font-size="28" fill="${C.blanco}">${titulo}</text>
    ${filas}
  </svg>`;
  const obj = objeto(padre, html, 510, 330, { sombra: 8 });
  obj.marcar = (idx, activo = true, color = C.verde) => {
    const box = obj.el.querySelector(`.flt-box-${idx}`);
    const chk = obj.el.querySelector(`.flt-chk-${idx}`);
    if (box) box.setAttribute('fill', activo ? color : C.papel);
    if (chk) chk.style.opacity = activo ? '1' : '0';
  };
  return obj;
}

/** Sello estampable de goma. 260×88. */
export function crearSello(padre, { texto = 'EJEMPLO', color = C.rojo, colorTexto = C.blanco } = {}) {
  const html = `<svg width="260" height="88" viewBox="0 0 260 88" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="244" height="72" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="16" y="16" width="228" height="56" rx="10" fill="none" stroke="${colorTexto}" stroke-width="3" stroke-dasharray="10 6" opacity="0.85"/>
    <text x="130" y="54" text-anchor="middle" font-weight="900" font-size="28" fill="${colorTexto}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 260, 88, { sombra: 6 });
}

/** Globo editorial breve (1–3 palabras). */
export function crearGlobo(padre, { texto = '?', fondo = C.violeta, color = C.blanco, ancho = 180 } = {}) {
  const html = `<svg width="${ancho}" height="92" viewBox="0 0 ${ancho} 92" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="${ancho - 12}" height="64" rx="20" fill="${fondo}" stroke="${C.tinta}" stroke-width="5.5"/>
    <path d="M${Math.round(ancho * 0.42)} 70 L${Math.round(ancho * 0.35)} 86 L${Math.round(ancho * 0.56)} 70 Z" fill="${fondo}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
    <text x="${Math.round(ancho / 2)}" y="48" text-anchor="middle" font-weight="900" font-size="24" fill="${color}">${texto}</text>
  </svg>`;
  return objeto(padre, html, ancho, 92, { sombra: 5 });
}

/** Lluvia determinista de monedas doradas para capas.frente. */
export function crearLluviaMonedas(padre, { n = 6, semilla = 1 } = {}) {
  const items = Array.from({ length: n }, (_, i) => {
    const tam = 30 + Math.round(hash01(semilla * 31 + i * 17) * 14);
    const obj = objeto(padre, SVG_MONEDA(tam), tam, tam, { sombra: 3 });
    return {
      obj,
      rx: hash01(semilla * 19 + i * 23),
      ry: hash01(semilla * 29 + i * 13),
      vel: 0.75 + hash01(semilla * 37 + i * 7) * 0.65,
      rot: (i % 2 ? 1 : -1) * (40 + hash01(semilla + i * 11) * 60),
    };
  });
  return {
    actualizar(t, { xMin = 100, xMax = 620, yMin = 350, alto = 440, vel = 120, op = 0.85 } = {}) {
      items.forEach((it, idx) => {
        const y = yMin + ((it.ry * alto + t * vel * it.vel) % alto);
        const x = xMin + it.rx * (xMax - xMin) + Math.sin(t * 2.1 + idx) * 14;
        it.obj.poner({ x, y, r: t * it.rot, op });
      });
    },
  };
}

/** Fachada de vivienda de 2 pisos con techo plano/moderno (alternativa visual a crearCasaPapel). 300×280. */
export function crearCasaFachada(padre, {
  etiqueta = 'HOGAR',
  colorTecho = C.verde,
  colorMuro = C.papel,
  colorPuerta = C.oro,
} = {}) {
  const html = `<svg width="300" height="280" viewBox="0 0 300 280" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="40" y="54" width="220" height="202" rx="18" fill="${colorMuro}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="28" y="34" width="244" height="34" rx="12" fill="${colorTecho}" stroke="${C.tinta}" stroke-width="7"/>
    <!-- Piso superior: 2 ventanas -->
    <rect x="66" y="88" width="66" height="48" rx="8" fill="${C.hielo}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="168" y="88" width="66" height="48" rx="8" fill="${C.hielo}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Balcón -->
    <line x1="60" y1="146" x2="240" y2="146" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
    <!-- Puerta central -->
    <rect x="120" y="162" width="60" height="94" rx="10" fill="${colorPuerta}" stroke="${C.tinta}" stroke-width="5.5"/>
    <circle cx="166" cy="210" r="5" fill="${C.tinta}"/>
    <!-- Etiqueta -->
    <rect x="68" y="216" width="164" height="34" rx="10" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text class="casa-lbl" x="150" y="240" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">${etiqueta}</text>
    <path class="casa-grieta" d="M150 40 L134 92 L162 134 L140 182" fill="none" stroke="${C.rojo}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
  </svg>`;
  const obj = objeto(padre, html, 300, 280, { sombra: 8 });
  const grieta = obj.el.querySelector('.casa-grieta');
  const lbl = obj.el.querySelector('.casa-lbl');
  obj.agrietar = (p) => { if (grieta) grieta.style.opacity = lim(p).toFixed(3); };
  obj.etiquetar = (txt) => { if (lbl) lbl.textContent = txt; };
  return obj;
}

/** Insignia en cinta/banderín con muescas laterales (alternativa visual a crearSello). 276×86. */
export function crearInsigniaCinta(padre, { texto = 'CLAVE', color = C.azul, colorTexto = C.blanco } = {}) {
  const html = `<svg width="276" height="86" viewBox="0 0 276 86" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M10 12 H266 L248 43 L266 74 H10 L28 43 Z" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <text x="138" y="52" text-anchor="middle" font-weight="900" font-size="25" fill="${colorTexto}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 276, 86, { sombra: 6 });
}

/** Cápsula editorial de nota con borde doble (alternativa visual a crearGlobo). */
export function crearBocadilloNota(padre, { texto = 'DATO', fondo = C.azul, color = C.blanco, ancho = 200 } = {}) {
  const html = `<svg width="${ancho}" height="78" viewBox="0 0 ${ancho} 78" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="8" width="${ancho - 12}" height="62" rx="31" fill="${fondo}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect x="14" y="15" width="${ancho - 28}" height="48" rx="24" fill="none" stroke="${color}" stroke-width="2.5" opacity="0.55"/>
    <text x="${Math.round(ancho / 2)}" y="48" text-anchor="middle" font-weight="900" font-size="22" fill="${color}">${texto}</text>
  </svg>`;
  return objeto(padre, html, ancho, 78, { sombra: 5 });
}

/** Destellos romboidales dorados deterministas (alternativa visual a crearLluviaMonedas). */
export function crearDestellosOro(padre, { n = 6, semilla = 1 } = {}) {
  const items = Array.from({ length: n }, (_, i) => {
    const tam = 26 + Math.round(hash01(semilla * 41 + i * 19) * 14);
    const svg = `<svg width="${tam}" height="${tam}" viewBox="0 0 32 32" style="display:block;overflow:visible">
      <path d="M16 2 L20 12 L30 16 L20 20 L16 30 L12 20 L2 16 L12 12 Z" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.2" stroke-linejoin="round"/>
    </svg>`;
    const obj = objeto(padre, svg, tam, tam, { sombra: 2 });
    return {
      obj,
      rx: hash01(semilla * 17 + i * 29),
      ry: hash01(semilla * 23 + i * 11),
      vel: 0.7 + hash01(semilla * 31 + i * 13) * 0.6,
      rot: (i % 2 ? 1 : -1) * (35 + hash01(semilla + i * 7) * 50),
    };
  });
  return {
    actualizar(t, { xMin = 90, xMax = 630, yMin = 350, alto = 440, vel = 95, op = 0.85 } = {}) {
      items.forEach((it, idx) => {
        const y = yMin + ((it.ry * alto + t * vel * it.vel) % alto);
        const x = xMin + it.rx * (xMax - xMin) + Math.sin(t * 2.0 + idx) * 16;
        it.obj.poner({ x, y, r: t * it.rot, op });
      });
    },
  };
}
