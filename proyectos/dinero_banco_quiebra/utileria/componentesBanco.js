// Repertorio visual Papel 2D Cinético — `dinero_banco_quiebra` («LA BÓVEDA Y EL COLCHÓN»).
// Todos los hex pertenecen estrictamente a la paleta cerrada C (§2.A.2) y textos a §2.A.5.
// Determinismo puro (cero Math.random / Date.now / CSS transition / emojis).
import {
  C, objeto, lim, mezcla, hash01, FUENTE, FUENTE_MONO,
  SVG_CHECK, SVG_X, SVG_MONEDA, SVG_ESCUDO,
} from './quiebra.js';

const T = C.tinta;
const SOMBRA_SUAVE = 'rgba(26,26,26,0.24)';

// ---------------------------------------------------------------- ELENCO FIJO (§2.A.6)
/** Personaje articulado en papel plano con expresión y gesto de señalar. 150×270. */
export function montarPersonaFam(padre, { color = C.ambar, bufanda = true, etiqueta = '' } = {}) {
  const buf = bufanda
    ? `<rect x="36" y="118" width="78" height="22" rx="11" fill="${C.tinta}"/>`
    : '';
  const tag = etiqueta
    ? `<rect x="18" y="232" width="114" height="32" rx="10" fill="${C.papel}" stroke="${T}" stroke-width="4"/>
       <text x="75" y="255" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${T}">${etiqueta}</text>`
    : '';
  const html = `<svg width="150" height="270" viewBox="0 0 150 270" style="display:block;overflow:visible">
    <path d="M24 256 V160 Q24 106 75 106 Q126 106 126 160 V256 Z" fill="${color}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
    <g class="brazo" transform="translate(116 146)">
      <path d="M0 0 L32 -16" stroke="${T}" stroke-width="16" stroke-linecap="round"/>
      <path d="M0 0 L32 -16" stroke="${color}" stroke-width="8" stroke-linecap="round"/>
    </g>
    <g class="cabeza" transform="translate(75 56)">
      <circle cx="0" cy="0" r="42" fill="${color}" stroke="${T}" stroke-width="6"/>
      <circle cx="-15" cy="-4" r="5.5" fill="${T}"/>
      <circle cx="15" cy="-4" r="5.5" fill="${T}"/>
      <path class="boca" d="M-14 14 Q0 22 14 14" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
    </g>
    ${buf}${tag}
  </svg>`;
  const obj = objeto(padre, html, 150, 270, { sombra: 6 });
  const elCabeza = obj.el.querySelector('.cabeza');
  const elBoca = obj.el.querySelector('.boca');
  const elBrazo = obj.el.querySelector('.brazo');
  obj.gesto = ({ giro = 0, senalar = 0, modo = 'neutral' } = {}) => {
    if (elCabeza) elCabeza.setAttribute('transform', `translate(75 56) rotate(${giro.toFixed(1)})`);
    if (elBrazo) elBrazo.setAttribute('transform', `translate(116 146) rotate(${(-senalar * 36).toFixed(1)})`);
    if (elBoca) {
      if (modo === 'alerta') elBoca.setAttribute('d', 'M-10 18 Q0 8 10 18');
      else if (modo === 'feliz') elBoca.setAttribute('d', 'M-15 11 Q0 25 15 11');
      else if (modo === 'duda') elBoca.setAttribute('d', 'M-10 16 L10 14');
      else elBoca.setAttribute('d', 'M-13 14 Q0 19 13 14');
    }
  };
  return obj;
}

/**
 * Avatar minimalista identificador del autor (estilo clásico de finanzas):
 * silueta icónica con sombrero de copa, corbatín y puntero de profesor animable. 160×295.
 */
export function montarAvatarAutor(
  padre,
  { colorTraje = C.azul, colorCorbatin = C.oro, colorCinta = C.oro, etiqueta = '' } = {}
) {
  const tag = etiqueta
    ? `<rect x="20" y="256" width="120" height="32" rx="10" fill="${C.papel}" stroke="${T}" stroke-width="4"/>
       <text x="80" y="279" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${T}">${etiqueta}</text>`
    : '';
  const html = `<svg width="160" height="295" viewBox="0 0 160 295" style="display:block;overflow:visible">
    <!-- Cuerpo silueta elegante -->
    <path d="M28 282 V186 Q28 134 80 134 Q132 134 132 186 V282 Z" fill="${colorTraje}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
    <!-- Cuello en V minimalista -->
    <path d="M62 138 L80 166 L98 138 Z" fill="${C.papel}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
    <!-- Corbatín icónico -->
    <g class="corbatin" transform="translate(80 144)">
      <path d="M-24 -10 L-4 -2 L-4 6 L-24 12 Z" fill="${colorCorbatin}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M24 -10 L4 -2 L4 6 L24 12 Z" fill="${colorCorbatin}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="0" cy="1" r="7" fill="${C.oroRealce}" stroke="${T}" stroke-width="4"/>
    </g>
    <!-- Brazo con puntero de profesor -->
    <g class="brazo" transform="translate(122 174)">
      <path d="M0 0 L34 -18" stroke="${T}" stroke-width="15" stroke-linecap="round"/>
      <path d="M0 0 L34 -18" stroke="${colorTraje}" stroke-width="7" stroke-linecap="round"/>
      <!-- Varita puntero -->
      <line x1="28" y1="-15" x2="92" y2="-52" stroke="${T}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="92" cy="-52" r="8" fill="${C.oroRealce}" stroke="${T}" stroke-width="3.5"/>
    </g>
    <!-- Cabeza + sombrero de copa -->
    <g class="cabeza" transform="translate(80 86)">
      <circle cx="0" cy="0" r="38" fill="${C.papel}" stroke="${T}" stroke-width="6"/>
      <circle cx="-13" cy="-3" r="5.2" fill="${T}"/>
      <circle cx="13" cy="-3" r="5.2" fill="${T}"/>
      <path class="boca" d="M-12 13 Q0 20 12 13" fill="none" stroke="${T}" stroke-width="4.8" stroke-linecap="round"/>
      <!-- Sombrero de copa minimalista -->
      <g class="sombrero" transform="translate(0 -34)">
        <rect x="-44" y="-4" width="88" height="12" rx="6" fill="${T}"/>
        <path d="M-28 -2 L-24 -48 Q0 -54 24 -48 L28 -2 Z" fill="${T}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
        <rect x="-26" y="-16" width="52" height="11" rx="3" fill="${colorCinta}"/>
      </g>
    </g>
    ${tag}
  </svg>`;
  const obj = objeto(padre, html, 160, 295, { sombra: 7 });
  const elCabeza = obj.el.querySelector('.cabeza');
  const elSombrero = obj.el.querySelector('.sombrero');
  const elBoca = obj.el.querySelector('.boca');
  const elBrazo = obj.el.querySelector('.brazo');
  obj.gesto = ({ giro = 0, senalar = 0, modo = 'neutral' } = {}) => {
    if (elCabeza) elCabeza.setAttribute('transform', `translate(80 86) rotate(${giro.toFixed(1)})`);
    if (elSombrero) elSombrero.setAttribute('transform', `translate(0 ${(-34 - senalar * 3).toFixed(1)}) rotate(${(giro * 0.35).toFixed(1)})`);
    if (elBrazo) elBrazo.setAttribute('transform', `translate(122 174) rotate(${(-senalar * 32).toFixed(1)})`);
    if (elBoca) {
      if (modo === 'alerta') elBoca.setAttribute('d', 'M-10 17 Q0 7 10 17');
      else if (modo === 'feliz') elBoca.setAttribute('d', 'M-14 10 Q0 24 14 10');
      else if (modo === 'duda') elBoca.setAttribute('d', 'M-10 15 L10 13');
      else elBoca.setAttribute('d', 'M-12 13 Q0 19 12 13');
    }
  };
  return obj;
}

/** Proxy silencioso: el Avatar Estilizado del Autor ahora vive en la capa persistente de plano secuencia (quiebra.js). */
function crearProxyAvatarPersistente() {
  return {
    el: null,
    poner() {},
    gesto() {},
  };
}

export const montarDonCarlos = (padre, opts = {}) => montarPersonaFam(padre, { color: C.ambar, bufanda: true, ...opts });
export const montarGuia = () => crearProxyAvatarPersistente();
export const montarPregunton = () => crearProxyAvatarPersistente();

// ---------------------------------------------------------------- NUEVOS COMPONENTES (+)
/** Bóveda bancaria circular con manivela giratoria y grieta animable. 420×420. */
export function crearBoveda(padre, { letrero = 'BANCO' } = {}) {
  const html = `<svg width="420" height="420" viewBox="0 0 420 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="24" y="34" width="372" height="358" rx="34" fill="${C.azul}" stroke="${T}" stroke-width="7"/>
    <rect x="44" y="54" width="332" height="318" rx="24" fill="${C.azulClaro}" stroke="${T}" stroke-width="5"/>
    <rect x="114" y="14" width="192" height="46" rx="12" fill="${C.papel}" stroke="${T}" stroke-width="6"/>
    <text x="210" y="47" text-anchor="middle" font-weight="900" font-size="28" fill="${T}">${letrero}</text>
    <!-- Puerta redonda -->
    <circle cx="210" cy="222" r="126" fill="${C.azul}" stroke="${T}" stroke-width="7"/>
    <circle cx="210" cy="222" r="102" fill="${C.azulClaro}" stroke="${T}" stroke-width="5"/>
    <!-- Bisagras -->
    <rect x="56" y="142" width="28" height="44" rx="8" fill="${C.oro}" stroke="${T}" stroke-width="5"/>
    <rect x="56" y="258" width="28" height="44" rx="8" fill="${C.oro}" stroke="${T}" stroke-width="5"/>
    <!-- Manivela -->
    <g class="manivela" transform="translate(210 222)">
      <circle cx="0" cy="0" r="54" fill="none" stroke="${T}" stroke-width="14"/>
      <circle cx="0" cy="0" r="54" fill="none" stroke="${C.oro}" stroke-width="7"/>
      <line x1="-54" y1="0" x2="54" y2="0" stroke="${T}" stroke-width="10" stroke-linecap="round"/>
      <line x1="0" y1="-54" x2="0" y2="54" stroke="${T}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="18" fill="${C.oroRealce}" stroke="${T}" stroke-width="5"/>
    </g>
    <!-- Grieta roja -->
    <path class="grieta" d="M168 88 L206 146 L184 198 L236 254 L204 316 L244 358"
      fill="none" stroke="${C.rojo}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"
      stroke-dasharray="380" stroke-dashoffset="380"/>
  </svg>`;
  const obj = objeto(padre, html, 420, 420);
  const elMan = obj.el.querySelector('.manivela');
  const elGri = obj.el.querySelector('.grieta');
  obj.girar = (deg) => {
    if (elMan) elMan.setAttribute('transform', `translate(210 222) rotate(${deg.toFixed(1)})`);
  };
  obj.agrietar = (q) => {
    const p = lim(q);
    if (elGri) {
      elGri.setAttribute('stroke-dashoffset', String(380 * (1 - p)));
      elGri.style.opacity = p > 0.02 ? '1' : '0';
    }
  };
  return obj;
}

/** Mini fachada bancaria de papel recortado. 280×260. */
export function crearMiniBanco(padre, { letrero = 'BANCO', colorTecho = C.azul } = {}) {
  const cols = [52, 122, 192].map(
    (x) => `<rect x="${x}" y="110" width="36" height="108" rx="6" fill="${C.papel}" stroke="${T}" stroke-width="5"/>`
  ).join('');
  const html = `<svg width="280" height="260" viewBox="0 0 280 260" style="display:block;overflow:visible;font-family:${FUENTE}">
    <polygon points="140,14 16,84 264,84" fill="${colorTecho}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <circle cx="140" cy="54" r="16" fill="${C.oro}" stroke="${T}" stroke-width="4"/>
    <text x="140" y="61" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${T}">$</text>
    <rect x="26" y="84" width="228" height="32" rx="6" fill="${C.papel}" stroke="${T}" stroke-width="6"/>
    <text x="140" y="108" text-anchor="middle" font-weight="900" font-size="24" fill="${T}">${letrero}</text>
    <rect x="34" y="116" width="212" height="104" fill="${C.azulClaro}" stroke="${T}" stroke-width="6"/>
    ${cols}
    <rect x="16" y="218" width="248" height="26" rx="8" fill="${colorTecho}" stroke="${T}" stroke-width="6"/>
  </svg>`;
  return objeto(padre, html, 280, 260);
}

/** Colchón de papel con monedas asomando (decolorables en inflación). 310×220. */
export function crearColchon(padre) {
  const html = `<svg width="310" height="220" viewBox="0 0 310 220" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Base madera -->
    <rect x="18" y="156" width="274" height="34" rx="10" fill="${C.madera}" stroke="${T}" stroke-width="6"/>
    <rect x="32" y="186" width="26" height="22" rx="6" fill="${T}"/>
    <rect x="252" y="186" width="26" height="22" rx="6" fill="${T}"/>
    <!-- Monedas bajo el colchón -->
    <g class="monedasColchon">
      <circle cx="88" cy="144" r="22" fill="${C.oro}" stroke="${T}" stroke-width="5"/>
      <text x="88" y="152" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${T}">$</text>
      <circle cx="155" cy="140" r="24" fill="${C.oroRealce}" stroke="${T}" stroke-width="5"/>
      <text x="155" y="148" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="26" fill="${T}">$</text>
      <circle cx="222" cy="144" r="22" fill="${C.oro}" stroke="${T}" stroke-width="5"/>
      <text x="222" y="152" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${T}">$</text>
    </g>
    <!-- Colchón arriba -->
    <g class="cuerpoColchon">
      <rect x="16" y="64" width="278" height="84" rx="28" fill="${C.papel}" stroke="${T}" stroke-width="7"/>
      <line x1="68" y1="78" x2="68" y2="134" stroke="${C.azulClaro}" stroke-width="8" stroke-linecap="round"/>
      <line x1="155" y1="78" x2="155" y2="134" stroke="${C.azulClaro}" stroke-width="8" stroke-linecap="round"/>
      <line x1="242" y1="78" x2="242" y2="134" stroke="${C.azulClaro}" stroke-width="8" stroke-linecap="round"/>
      <!-- Almohada -->
      <rect x="28" y="34" width="94" height="44" rx="18" fill="${C.azulClaro}" stroke="${T}" stroke-width="6"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 310, 220);
  const elCue = obj.el.querySelector('.cuerpoColchon');
  const elMon = obj.el.querySelector('.monedasColchon');
  obj.levantar = (q) => {
    if (elCue) elCue.setAttribute('transform', `translate(0 ${(-lim(q) * 24).toFixed(1)}) rotate(${(-lim(q) * 6).toFixed(1)} 280 120)`);
  };
  obj.decolorar = (q) => {
    if (elMon) {
      const p = lim(q);
      elMon.querySelectorAll('circle').forEach((c) => c.setAttribute('fill', p > 0.45 ? C.gris : C.oro));
    }
  };
  return obj;
}

/** Pila creciente de monedas de oro. 160×280. */
export function crearPilaMonedas(padre, { max = 7 } = {}) {
  const discos = Array.from({ length: max }, (_, i) => {
    const y = 236 - i * 28;
    return `<g class="m-${i}" opacity="1">
      <rect x="20" y="${y}" width="120" height="26" rx="12" fill="${i % 2 ? C.oro : C.oroRealce}" stroke="${T}" stroke-width="5"/>
      <line x1="42" y1="${y + 13}" x2="118" y2="${y + 13}" stroke="${C.oroBorde}" stroke-width="4" stroke-linecap="round"/>
    </g>`;
  }).join('');
  const html = `<svg width="160" height="280" viewBox="0 0 160 280" style="display:block;overflow:visible">${discos}</svg>`;
  const obj = objeto(padre, html, 160, 280);
  const items = Array.from({ length: max }, (_, i) => obj.el.querySelector(`.m-${i}`));
  obj.nivel = (q) => {
    const n = Math.max(1, Math.round(lim(q) * max));
    items.forEach((it, idx) => {
      if (it) it.style.opacity = idx < n ? '1' : '0.14';
    });
  };
  return obj;
}

/** Balanza de papel con barra inclinable y dos platillos etiquetados. 520×340. */
export function crearBalanza(padre, { izq = 'BANCO', der = 'COLCHÓN' } = {}) {
  const html = `<svg width="520" height="340" viewBox="0 0 520 340" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Pedestal -->
    <rect x="176" y="294" width="168" height="32" rx="10" fill="${C.madera}" stroke="${T}" stroke-width="6"/>
    <rect x="246" y="72" width="28" height="226" rx="10" fill="${C.azul}" stroke="${T}" stroke-width="6"/>
    <circle cx="260" cy="72" r="22" fill="${C.oro}" stroke="${T}" stroke-width="6"/>
    <!-- Brazo inclinable -->
    <g class="viga" transform="translate(260 72)">
      <rect x="-188" y="-10" width="376" height="20" rx="10" fill="${C.papel}" stroke="${T}" stroke-width="6"/>
      <g class="platoIzq" transform="translate(-164 10)">
        <line x1="0" y1="0" x2="-46" y2="110" stroke="${T}" stroke-width="5"/>
        <line x1="0" y1="0" x2="46" y2="110" stroke="${T}" stroke-width="5"/>
        <rect x="-74" y="106" width="148" height="44" rx="14" fill="${C.azulClaro}" stroke="${T}" stroke-width="6"/>
        <text x="0" y="137" text-anchor="middle" font-weight="900" font-size="24" fill="${T}">${izq}</text>
      </g>
      <g class="platoDer" transform="translate(164 10)">
        <line x1="0" y1="0" x2="-46" y2="110" stroke="${T}" stroke-width="5"/>
        <line x1="0" y1="0" x2="46" y2="110" stroke="${T}" stroke-width="5"/>
        <rect x="-74" y="106" width="148" height="44" rx="14" fill="${C.papel}" stroke="${T}" stroke-width="6"/>
        <text x="0" y="137" text-anchor="middle" font-weight="900" font-size="24" fill="${T}">${der}</text>
      </g>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 520, 340);
  const elViga = obj.el.querySelector('.viga');
  const elPI = obj.el.querySelector('.platoIzq');
  const elPD = obj.el.querySelector('.platoDer');
  obj.inclinar = (deg) => {
    if (elViga) elViga.setAttribute('transform', `translate(260 72) rotate(${deg.toFixed(2)})`);
    if (elPI) elPI.setAttribute('transform', `translate(-164 10) rotate(${(-deg).toFixed(2)})`);
    if (elPD) elPD.setAttribute('transform', `translate(164 10) rotate(${(-deg).toFixed(2)})`);
  };
  return obj;
}

/** Megáfono rojo con ondas sonoras pulsantes. 320×240. */
export function crearMegafono(padre) {
  const html = `<svg width="320" height="240" viewBox="0 0 320 240" style="display:block;overflow:visible">
    <rect x="64" y="134" width="28" height="72" rx="10" fill="${C.tinta}" transform="rotate(-14 78 170)"/>
    <polygon points="44,98 186,44 186,184 44,132" fill="${C.rojo}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <ellipse cx="186" cy="114" rx="18" ry="70" fill="${C.papel}" stroke="${T}" stroke-width="6"/>
    <rect x="24" y="92" width="32" height="46" rx="10" fill="${C.papel}" stroke="${T}" stroke-width="6"/>
    <g class="ondas">
      <path d="M222 76 Q252 114 222 152" fill="none" stroke="${C.rojo}" stroke-width="8" stroke-linecap="round"/>
      <path d="M254 52 Q296 114 254 176" fill="none" stroke="${C.ambar}" stroke-width="8" stroke-linecap="round"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 320, 240);
  const elOndas = obj.el.querySelector('.ondas');
  obj.sonar = (t, activo = 1) => {
    if (!elOndas) return;
    const pulse = 0.85 + Math.sin(t * 14) * 0.15;
    elOndas.style.opacity = String((lim(activo) * (0.55 + 0.45 * Math.sin(t * 12))).toFixed(3));
    elOndas.setAttribute('transform', `translate(215 114) scale(${pulse.toFixed(3)}) translate(-215 -114)`);
  };
  return obj;
}

/** Calendario de pared con anillas y hoja inferior abatible. 300×330. */
export function crearCalendarioHoja(padre, { encabezado = 'FERIADO', cuerpo = 'MARZO 1999', color = C.rojo } = {}) {
  const html = `<svg width="300" height="330" viewBox="0 0 300 330" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="20" y="34" width="260" height="278" rx="24" fill="${C.papel}" stroke="${T}" stroke-width="7"/>
    <rect x="20" y="34" width="260" height="72" rx="20" fill="${color}" stroke="${T}" stroke-width="7"/>
    <rect x="64" y="14" width="24" height="40" rx="8" fill="${T}"/>
    <rect x="212" y="14" width="24" height="40" rx="8" fill="${T}"/>
    <text x="150" y="80" text-anchor="middle" font-weight="900" font-size="28" fill="${C.blanco}">${encabezado}</text>
    <g class="hoja" transform="translate(150 118)">
      <rect x="-112" y="0" width="224" height="174" rx="16" fill="${C.blanco}" stroke="${T}" stroke-width="5"/>
      <text x="0" y="96" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${T}">${cuerpo}</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 300, 330);
  const elHoja = obj.el.querySelector('.hoja');
  obj.oscilar = (deg) => {
    if (elHoja) elHoja.setAttribute('transform', `translate(150 118) rotate(${deg.toFixed(2)})`);
  };
  return obj;
}

/** Marcas diagonales de fila en el suelo con pasos pulsantes. 440×110. */
export function crearFilaMarcas(padre) {
  const pasos = Array.from({ length: 5 }, (_, i) =>
    `<rect class="mk-${i}" x="${22 + i * 84}" y="${66 - i * 11}" width="58" height="22" rx="10" fill="${C.ambar}" stroke="${T}" stroke-width="4" transform="rotate(-8 ${51 + i * 84} ${77 - i * 11})"/>`
  ).join('');
  const html = `<svg width="440" height="110" viewBox="0 0 440 110" style="display:block;overflow:visible">${pasos}</svg>`;
  const obj = objeto(padre, html, 440, 110, { sombra: 0 });
  const mks = Array.from({ length: 5 }, (_, i) => obj.el.querySelector(`.mk-${i}`));
  obj.pulsar = (t) => {
    mks.forEach((m, i) => {
      if (m) m.style.opacity = String((0.45 + 0.55 * Math.abs(Math.sin(t * 3 - i * 0.65))).toFixed(3));
    });
  };
  return obj;
}

/** Bolsa de botín (riesgo robo del colchón). 200×230. */
export function crearBolsaBotin(padre) {
  const html = `<svg width="200" height="230" viewBox="0 0 200 230" style="display:block;overflow:visible;font-family:${FUENTE_MONO}">
    <path d="M72 34 L128 34 L114 70 L86 70 Z" fill="${C.gris}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="76" y="64" width="48" height="16" rx="8" fill="${C.rojo}" stroke="${T}" stroke-width="4"/>
    <path d="M84 78 C36 96 22 146 30 190 C36 214 164 214 170 190 C178 146 164 96 116 78 Z" fill="${C.gris}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <text x="100" y="164" text-anchor="middle" font-weight="900" font-size="60" fill="${C.oro}">$</text>
  </svg>`;
  return objeto(padre, html, 200, 230);
}

/** Huella digital de rastro bancario con arcos que se llenan. 230×270. */
export function crearHuella(padre) {
  const radios = [26, 48, 70, 92];
  const arcos = radios.map((r, i) =>
    `<circle class="arc-${i}" cx="115" cy="135" r="${r}" fill="none" stroke="${C.azul}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${Math.round(r * 5)} ${Math.round(r * 1.4)}"/>`
  ).join('');
  const html = `<svg width="230" height="270" viewBox="0 0 230 270" style="display:block;overflow:visible">
    <rect x="12" y="12" width="206" height="246" rx="36" fill="${C.papel}" stroke="${T}" stroke-width="7"/>
    ${arcos}
  </svg>`;
  const obj = objeto(padre, html, 230, 270);
  const arcs = radios.map((_, i) => obj.el.querySelector(`.arc-${i}`));
  obj.llenar = (q) => {
    const p = lim(q);
    arcs.forEach((a, i) => {
      if (a) a.style.opacity = String(lim((p * 4 - i) * 1.2, 0.18, 1).toFixed(3));
    });
  };
  return obj;
}

/** Globo de pregunta violeta/papel con símbolo "?". 220×170. */
export function crearGloboPregunta(padre, { fondo = C.violeta, color = C.blanco, texto = '?' } = {}) {
  const html = `<svg width="220" height="170" viewBox="0 0 220 170" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M26 16 H194 A18 18 0 0 1 212 34 V112 A18 18 0 0 1 194 130 H92 L54 158 L64 130 H26 A18 18 0 0 1 8 112 V34 A18 18 0 0 1 26 16 Z"
      fill="${fondo}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <text x="110" y="96" text-anchor="middle" font-weight="900" font-size="68" fill="${color}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 220, 170);
}

/** Cinta horizontal límite "$32.000 / LÍMITE" con barrera discontinua. 580×96. */
export function crearCintaLimite(padre, { texto = 'LÍMITE' } = {}) {
  const html = `<div style="width:580px;height:96px;position:relative;font-family:${FUENTE}">
    <svg width="580" height="96" viewBox="0 0 580 96" style="display:block;overflow:visible">
      <line x1="12" y1="48" x2="568" y2="48" stroke="${C.azul}" stroke-width="10" stroke-dasharray="22 14" stroke-linecap="round"/>
      <rect x="190" y="16" width="200" height="64" rx="18" fill="${C.azul}" stroke="${T}" stroke-width="6"/>
      <text x="290" y="59" text-anchor="middle" font-weight="900" font-size="30" fill="${C.blanco}">${texto}</text>
    </svg>
  </div>`;
  return objeto(padre, html, 580, 96, { sombra: 6 });
}

/** Lluvia determinista de monedas de oro (capas frontal/héroe). */
export function crearLluviaMonedas(padre, { n = 7, semilla = 1 } = {}) {
  const monedas = Array.from({ length: n }, (_, i) => {
    const tam = 38 + Math.round(hash01(semilla * 19 + i) * 14);
    const obj = objeto(padre, SVG_MONEDA(tam), tam, tam, { sombra: 4 });
    return { obj, i, sem: semilla * 43 + i * 17 };
  });
  return {
    actualizar(t, { xMin = 90, xMax = 610, yMin = 350, alto = 460, vel = 140, escudosY = null } = {}) {
      monedas.forEach(({ obj, i, sem }) => {
        const fase = hash01(sem + 1);
        const progreso = (t * (vel / alto) + fase + i / n) % 1;
        const x = mezcla(xMin, xMax, hash01(sem + 2)) + Math.sin(t * 2.4 + i) * 18;
        let y = yMin + progreso * alto;
        if (escudosY !== null && y > escudosY) {
          const reb = (y - escudosY) / 110;
          y = escudosY - Math.sin(lim(reb, 0, 1) * Math.PI) * 56;
        }
        obj.poner({ x, y, r: t * (90 + i * 25), op: Math.sin(progreso * Math.PI) * 0.95 });
      });
    },
  };
}

// ---------------------------------------------------------------- ADAPTADOS DE PROYECTOS DE REFERENCIA (↻)
/** Tarjeta ficticia con saldo $12.000 y etiqueta EJEMPLO FICTICIO (§2.A.5). 560×340. */
export function crearTarjetaFria(padre, { banco = 'BANCO EJEMPLO', saldo = '$12.000', etiqueta = 'EJEMPLO FICTICIO' } = {}) {
  const html = `<div style="width:560px;height:340px;box-sizing:border-box;border:7px solid ${T};border-radius:26px;background:${C.papel};overflow:hidden;position:relative;font-family:${FUENTE}">
    <div style="height:76px;background:${C.azul};border-bottom:6px solid ${T};display:flex;align-items:center;justify-content:space-between;padding:0 18px">
      <div style="color:${C.blanco};font-weight:900;font-size:26px;letter-spacing:.02em;white-space:nowrap">${banco}</div>
      <div style="padding:4px 10px;border-radius:10px;background:${C.violeta};border:4px solid ${T};color:${C.blanco};font-weight:900;font-size:24px;white-space:nowrap">${etiqueta}</div>
    </div>
    <div style="padding:26px 28px">
      <div style="font-size:24px;font-weight:900;letter-spacing:.08em;color:${C.azul}">BANCO</div>
      <div class="saldo" style="font-family:${FUENTE_MONO};font-size:74px;font-weight:800;line-height:1.02;color:${C.oro};-webkit-text-stroke:2px ${T};margin-top:10px">${saldo}</div>
    </div>
    <div class="hielo" style="position:absolute;inset:0;opacity:0;background:repeating-linear-gradient(120deg,rgba(191,227,242,0.58) 0 18px,rgba(127,184,212,0.42) 18px 36px)"></div>
  </div>`;
  const obj = objeto(padre, html, 560, 340);
  const elSaldo = obj.el.querySelector('.saldo');
  const elHielo = obj.el.querySelector('.hielo');
  obj.ponerSaldo = (txt) => { if (elSaldo) elSaldo.textContent = txt; };
  obj.hielar = (q) => { if (elHielo) elHielo.style.opacity = String(lim(q)); };
  return obj;
}

/** Teléfono con aviso congelado o seguro (Beat 12). 320×520. */
export function crearTelefonoNotif(padre, { notif = 'CERRADO', saldo = '$12.000' } = {}) {
  const html = `<div style="width:320px;height:520px;box-sizing:border-box;border:8px solid ${T};border-radius:42px;background:${C.tinta};padding:12px;position:relative;font-family:${FUENTE}">
    <div style="width:100%;height:100%;border-radius:30px;background:${C.papel};overflow:hidden;position:relative">
      <div style="height:68px;background:${C.azul};display:flex;align-items:center;padding:0 16px;color:${C.blanco};font-weight:900;font-size:24px">BANCO</div>
      <div style="padding:22px 18px">
        <div class="saldo" style="font-family:${FUENTE_MONO};font-size:56px;font-weight:800;color:${C.tinta};line-height:1">${saldo}</div>
      </div>
      <div class="hielo" style="position:absolute;inset:0;opacity:0;background:repeating-linear-gradient(120deg,rgba(191,227,242,0.62) 0 16px,rgba(127,184,212,0.45) 16px 32px)"></div>
      <div class="notif" style="position:absolute;left:16px;right:16px;top:186px;border:6px solid ${T};border-radius:18px;background:${C.blanco};padding:14px;box-shadow:6px 6px 0 ${SOMBRA_SUAVE};opacity:0">
        <div style="font-weight:900;font-size:28px;color:${C.rojo};text-align:center">${notif}</div>
      </div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 320, 520);
  const elHielo = obj.el.querySelector('.hielo');
  const elNotif = obj.el.querySelector('.notif');
  obj.hielar = (q) => { if (elHielo) elHielo.style.opacity = String(lim(q)); };
  obj.notif = (q) => {
    const p = lim(q);
    if (elNotif) {
      elNotif.style.opacity = String(p);
      elNotif.style.transform = `scale(${mezcla(0.65, 1, p).toFixed(3)})`;
    }
  };
  return obj;
}

/** Cajero automático con pantalla SIN RED y alarma roja (Beat 05). 460×540. */
export function crearCajero(padre, { mensaje = 'SIN RED' } = {}) {
  const teclas = Array.from({ length: 9 }, (_, i) =>
    `<div style="height:36px;border:4px solid ${T};border-radius:8px;background:${C.blanco};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:24px;color:${T}">${i + 1}</div>`
  ).join('');
  const html = `<div style="width:460px;height:540px;box-sizing:border-box;border:7px solid ${T};border-radius:28px;background:${C.azulClaro};position:relative;overflow:hidden;font-family:${FUENTE}">
    <div style="height:88px;background:${C.azul};border-bottom:7px solid ${T};display:flex;align-items:center;justify-content:center;color:${C.blanco};font-weight:900;font-size:30px">BANCO</div>
    <div style="margin:24px 32px 0;height:160px;border:6px solid ${T};border-radius:18px;background:${C.tinta};display:flex;align-items:center;justify-content:center">
      <div class="msg" style="font-family:${FUENTE_MONO};font-weight:800;font-size:44px;color:${C.rojo};text-align:center">${mensaje}</div>
    </div>
    <div style="margin:26px 32px 0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${teclas}</div>
    <div class="alarma" style="position:absolute;inset:0;opacity:0;background:repeating-linear-gradient(45deg,rgba(196,59,46,0.28) 0 22px,rgba(196,59,46,0.04) 22px 44px)"></div>
  </div>`;
  const obj = objeto(padre, html, 460, 540);
  const elAlarma = obj.el.querySelector('.alarma');
  const elMsg = obj.el.querySelector('.msg');
  obj.alarma = (q) => { if (elAlarma) elAlarma.style.opacity = String(lim(q)); };
  obj.ponerMensaje = (txt, col = C.rojo) => {
    if (elMsg) { elMsg.textContent = txt; elMsg.style.color = col; }
  };
  return obj;
}

/** Bloque de hielo con moneda de oro dentro (intacto o roto en gris). 330×300. */
export function crearBloqueHielo(padre, { roto = false } = {}) {
  const colMon = roto ? C.gris : C.oro;
  const grieta = roto
    ? `<path d="M120 20 L156 120 L134 185 L186 270" fill="none" stroke="${C.rojo}" stroke-width="9" stroke-linecap="round"/>`
    : `<path d="M36 68 Q64 32 112 28" fill="none" stroke="${C.blanco}" stroke-width="10" stroke-linecap="round"/>`;
  const html = `<svg width="330" height="300" viewBox="0 0 330 300" style="display:block;overflow:visible">
    <rect x="10" y="10" width="310" height="280" rx="44" fill="${roto ? C.gris : C.hielo}" fill-opacity="0.88" stroke="${T}" stroke-width="7"/>
    <path d="M36 244 L126 42 L176 230 Z" fill="${C.hieloOsc}" opacity="0.45"/>
    <g transform="translate(105 90)">
      <circle cx="60" cy="60" r="54" fill="${colMon}" stroke="${T}" stroke-width="6"/>
      <text x="60" y="80" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="60" fill="${T}">$</text>
    </g>
    ${grieta}
  </svg>`;
  return objeto(padre, html, 330, 300);
}

/** Termómetro vertical con nivel animable. 150×380. */
export function crearTermometro(padre) {
  const html = `<svg width="150" height="380" viewBox="0 0 150 380" style="display:block;overflow:visible">
    <rect x="44" y="14" width="58" height="280" rx="29" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
    <circle cx="73" cy="326" r="46" fill="${C.blanco}" stroke="${T}" stroke-width="6"/>
    <rect class="tubo" x="52" y="24" width="42" height="260" rx="21" fill="${C.hieloOsc}"/>
    <circle class="bola" cx="73" cy="326" r="34" fill="${C.hieloOsc}"/>
  </svg>`;
  const obj = objeto(padre, html, 150, 380, { sombra: 6 });
  const tubo = obj.el.querySelector('.tubo');
  const bola = obj.el.querySelector('.bola');
  obj.nivel = (q, color = C.hieloOsc) => {
    const t = lim(q);
    if (tubo) {
      tubo.setAttribute('y', mezcla(284, 24, t).toFixed(1));
      tubo.setAttribute('height', Math.max(2, mezcla(0, 260, t)).toFixed(1));
      tubo.setAttribute('fill', color);
    }
    if (bola) bola.setAttribute('fill', color);
  };
  return obj;
}

/** Sello ovalado de goma. 400×190. */
export function crearSelloOval(padre, { texto = 'FALSO', color = C.rojo } = {}) {
  const html = `<svg width="400" height="190" viewBox="0 0 400 190" style="display:block;overflow:visible;font-family:${FUENTE}">
    <ellipse cx="200" cy="95" rx="184" ry="82" fill="rgba(253,246,232,0.9)" stroke="${color}" stroke-width="11"/>
    <ellipse cx="200" cy="95" rx="164" ry="64" fill="none" stroke="${color}" stroke-width="4" stroke-dasharray="12 8"/>
    <text x="200" y="114" text-anchor="middle" font-size="52" font-weight="900" fill="${color}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 400, 190, { sombra: 0 });
}

/** Dial circular de plazo con arco animable. 290×290. */
export function crearDialPlazo(padre, { texto = 'PLAZO', color = C.ambar } = {}) {
  const html = `<svg width="290" height="290" viewBox="0 0 290 290" style="display:block;overflow:visible;font-family:${FUENTE}">
    <circle cx="145" cy="145" r="134" fill="${C.papel}" stroke="${T}" stroke-width="8"/>
    <circle cx="145" cy="145" r="102" fill="none" stroke="${C.azulClaro}" stroke-width="18"/>
    <circle class="arco" cx="145" cy="145" r="102" fill="none" stroke="${color}" stroke-width="18" stroke-linecap="round" transform="rotate(-90 145 145)" stroke-dasharray="640" stroke-dashoffset="640"/>
    <rect x="44" y="110" width="202" height="70" rx="16" fill="${color}" stroke="${T}" stroke-width="5"/>
    <text x="145" y="158" text-anchor="middle" font-size="36" font-weight="900" fill="${T}">${texto}</text>
  </svg>`;
  const obj = objeto(padre, html, 290, 290);
  const arco = obj.el.querySelector('.arco');
  obj.progreso = (q) => { if (arco) arco.setAttribute('stroke-dashoffset', String(640 * (1 - lim(q)))); };
  return obj;
}

/** Sede del seguro de depósitos (Beat 08). 480×420. */
export function crearSedeEstado(padre, { letrero = 'SEGURO' } = {}) {
  const cols = [56, 214, 372].map((x) =>
    `<rect x="${x}" y="176" width="52" height="176" rx="8" fill="${C.azulClaro}" stroke="${T}" stroke-width="6"/>`
  ).join('');
  const html = `<svg width="480" height="420" viewBox="0 0 480 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <polygon points="240,18 28,132 452,132" fill="${C.azul}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="34" y="132" width="412" height="224" rx="16" fill="${C.azul}" stroke="${T}" stroke-width="7"/>
    ${cols}
    <rect x="46" y="346" width="388" height="60" rx="14" fill="${C.papel}" stroke="${T}" stroke-width="6"/>
    <text x="240" y="388" text-anchor="middle" font-size="34" font-weight="900" fill="${T}">${letrero}</text>
  </svg>`;
  return objeto(padre, html, 480, 420);
}

/** Comprobante / documento oficial de proceso (Beat 21). 300×360. */
export function crearActaComprobante(padre, { titulo = 'PROCESO' } = {}) {
  const html = `<svg width="300" height="360" viewBox="0 0 300 360" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M22 12 H202 L278 88 V338 A14 14 0 0 1 264 352 H22 A14 14 0 0 1 8 338 V26 A14 14 0 0 1 22 12 Z"
      fill="${C.papel}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <polygon points="202,12 278,88 202,88" fill="${C.azulClaro}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="24" y="32" width="168" height="54" rx="12" fill="${C.azul}" stroke="${T}" stroke-width="5"/>
    <text x="108" y="69" text-anchor="middle" font-size="28" font-weight="900" fill="${C.blanco}">${titulo}</text>
    <rect x="32" y="118" width="210" height="14" rx="7" fill="${C.azulClaro}"/>
    <rect x="32" y="152" width="180" height="14" rx="7" fill="${C.azulClaro}"/>
    <rect x="32" y="186" width="196" height="14" rx="7" fill="${C.azulClaro}"/>
    <circle cx="222" cy="272" r="36" fill="${C.oro}" stroke="${T}" stroke-width="6"/>
    <text x="222" y="284" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${T}">$</text>
  </svg>`;
  return objeto(padre, html, 300, 360);
}

/** Lista de protección con 3 casillas marcables en verde (§2.A.3). 520×380. */
export function crearListaProteccion(padre, { titulo = 'LISTA', filas = ['SEGURO', 'BANCO', 'LÍMITE'] } = {}) {
  const html = `<div style="width:520px;height:380px;box-sizing:border-box;border:7px solid ${T};border-radius:24px;background:${C.papel};overflow:hidden;font-family:${FUENTE}">
    <div style="height:76px;background:${C.verde};border-bottom:6px solid ${T};display:flex;align-items:center;justify-content:space-between;padding:0 22px">
      <div style="font-weight:900;font-size:32px;color:${C.blanco}">${titulo}</div>
      ${SVG_ESCUDO(C.azul, 44)}
    </div>
    <div style="padding:18px 22px;display:flex;flex-direction:column;gap:14px">
      ${filas.map((f) => `<div style="height:70px;border:5px solid ${T};border-radius:14px;background:${C.blanco};display:flex;align-items:center;padding:0 16px;gap:14px">
        <div class="caja" style="width:42px;height:42px;border:5px solid ${T};border-radius:10px;background:${C.papel};display:flex;align-items:center;justify-content:center;flex-shrink:0"></div>
        <div style="font-weight:900;font-size:28px;color:${T}">${f}</div>
      </div>`).join('')}
    </div>
  </div>`;
  const obj = objeto(padre, html, 520, 380);
  const cajas = Array.from(obj.el.querySelectorAll('.caja'));
  obj.marcar = (idx, q) => {
    const c = cajas[idx];
    if (!c) return;
    const ok = lim(q) > 0.5;
    c.innerHTML = ok ? SVG_CHECK(C.verde, 28) : '';
    c.style.background = ok ? C.verdePapel : C.papel;
  };
  return obj;
}

/** Chip con check verde o insignia azul. 240×68. */
export function crearChip(padre, { texto = 'SEGURO', color = C.verde } = {}) {
  const html = `<div style="width:240px;height:68px;box-sizing:border-box;border:5px solid ${T};border-radius:34px;background:${C.papel};display:flex;align-items:center;gap:12px;padding:0 16px 0 8px;font-family:${FUENTE}">
    <div style="width:48px;height:48px;border-radius:50%;background:${color};border:4px solid ${T};display:flex;align-items:center;justify-content:center;flex-shrink:0">${SVG_CHECK(C.blanco, 26)}</div>
    <div style="font-weight:900;font-size:26px;color:${T};white-space:nowrap">${texto}</div>
  </div>`;
  return objeto(padre, html, 240, 68, { sombra: 6 });
}

/** Cuadro con X roja (no cubre). 120×120. */
export function crearTachon(padre, { tam = 120 } = {}) {
  return objeto(
    padre,
    `<div style="width:${tam}px;height:${tam}px;border:6px solid ${T};border-radius:24px;background:${C.rojo};display:flex;align-items:center;justify-content:center;box-sizing:border-box">${SVG_X(C.blanco, tam * 0.6)}</div>`,
    tam,
    tam,
    { sombra: 6 }
  );
}

/** Escudo azul protector protegiendo saldo en oro. 340×340. */
export function crearEscenaEscudo(padre, { etiqueta = 'SEGURO', cifra = '$12.000' } = {}) {
  const html = `<svg width="340" height="340" viewBox="0 0 340 340" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Caja de dinero oro -->
    <rect x="16" y="190" width="308" height="126" rx="22" fill="${C.papel}" stroke="${T}" stroke-width="7"/>
    <text x="170" y="274" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="60" fill="${C.oro}" stroke="${T}" stroke-width="2">${cifra}</text>
    <!-- Escudo azul -->
    <g class="escudo" transform="translate(170 116)">
      <path d="M0 -96 L88 -58 V12 C88 68 44 102 0 120 C-44 102 -88 68 -88 12 V-58 Z" fill="${C.azul}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M0 -72 L64 -44 V10 C64 52 32 78 0 92 C-32 78 -64 52 -64 10 V-44 Z" fill="${C.azulClaro}" stroke="${T}" stroke-width="4"/>
      <text x="0" y="14" text-anchor="middle" font-weight="900" font-size="28" fill="${T}">${etiqueta}</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 340, 340);
  const elEsc = obj.el.querySelector('.escudo');
  obj.animar = (qEsc, pulso = 1) => {
    const p = lim(qEsc);
    if (elEsc) {
      elEsc.style.opacity = p > 0.01 ? '1' : '0';
      elEsc.setAttribute('transform', `translate(170 ${mezcla(-40, 116, p).toFixed(1)}) scale(${(mezcla(1.25, 1, p) * pulso).toFixed(3)})`);
    }
  };
  return obj;
}

/** Reloj de arena con hielo y moneda dorada cayendo (Beat 10). 300×360. */
export function crearRelojArenaHielo(padre) {
  const html = `<svg width="300" height="360" viewBox="0 0 300 360" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="34" y="16" width="232" height="28" rx="12" fill="${C.azul}" stroke="${T}" stroke-width="7"/>
    <rect x="34" y="316" width="232" height="28" rx="12" fill="${C.azul}" stroke="${T}" stroke-width="7"/>
    <path d="M58 44 H242 C242 120 182 164 166 180 C182 196 242 240 242 316 H58 C58 240 118 196 134 180 C118 164 58 120 58 44 Z"
      fill="${C.hielo}" fill-opacity="0.82" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <polygon class="arriba" points="82,76 218,76 150,170" fill="${C.oro}" stroke="${T}" stroke-width="4"/>
    <polygon class="abajo" points="150,310 86,310 214,310" fill="${C.oro}" stroke="${T}" stroke-width="4"/>
    <g class="moneda" transform="translate(150 220)">
      <circle cx="0" cy="0" r="18" fill="${C.oroRealce}" stroke="${T}" stroke-width="5"/>
      <text x="0" y="7" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${T}">$</text>
    </g>
    <rect x="86" y="156" width="128" height="44" rx="12" fill="${C.papel}" stroke="${T}" stroke-width="5"/>
    <text x="150" y="188" text-anchor="middle" font-weight="900" font-size="28" fill="${T}">PLAZO</text>
  </svg>`;
  const obj = objeto(padre, html, 300, 360);
  const elArr = obj.el.querySelector('.arriba');
  const elAbj = obj.el.querySelector('.abajo');
  const elMon = obj.el.querySelector('.moneda');
  obj.progreso = (p, t) => {
    const q = lim(p);
    if (elArr) elArr.setAttribute('points', `${(150 - mezcla(68, 10, q)).toFixed(1)},${mezcla(68, 152, q).toFixed(1)} ${(150 + mezcla(68, 10, q)).toFixed(1)},${mezcla(68, 152, q).toFixed(1)} 150,170`);
    if (elAbj) elAbj.setAttribute('points', `150,${mezcla(308, 232, q).toFixed(1)} ${(150 - mezcla(18, 72, q)).toFixed(1)},310 ${(150 + mezcla(18, 72, q)).toFixed(1)},310`);
    if (elMon) elMon.setAttribute('transform', `translate(150 ${(202 + ((t * 95) % 92)).toFixed(1)})`);
  };
  return obj;
}

/** Alcancía única agrietándose cuando se concentra todo (Beat 16). 360×300. */
export function crearAlcanciaConcentrar(padre) {
  const html = `<svg width="360" height="300" viewBox="0 0 360 300" style="display:block;overflow:visible">
    <rect x="96" y="228" width="34" height="38" rx="10" fill="${C.ambar}" stroke="${T}" stroke-width="6"/>
    <rect x="224" y="228" width="34" height="38" rx="10" fill="${C.ambar}" stroke="${T}" stroke-width="6"/>
    <ellipse cx="180" cy="164" rx="124" ry="88" fill="${C.ambar}" stroke="${T}" stroke-width="7"/>
    <rect x="140" y="88" width="80" height="14" rx="7" fill="${T}"/>
    <circle cx="180" cy="48" r="28" fill="${C.oro}" stroke="${T}" stroke-width="6"/>
    <text x="180" y="58" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="30" fill="${T}">$</text>
    <rect x="108" y="140" width="144" height="54" rx="14" fill="${C.papel}" stroke="${T}" stroke-width="5"/>
    <text x="180" y="178" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${T}">$12.000</text>
    <path class="grieta" d="M168 98 L194 142 L172 186 L204 242" fill="none" stroke="${C.rojo}" stroke-width="9" stroke-linecap="round" stroke-dasharray="220" stroke-dashoffset="220"/>
  </svg>`;
  const obj = objeto(padre, html, 360, 300);
  const elGri = obj.el.querySelector('.grieta');
  obj.agrietar = (q) => {
    const p = lim(q);
    if (elGri) elGri.setAttribute('stroke-dashoffset', String(220 * (1 - p)));
  };
  return obj;
}

/** Candado cerrado o de límite. 240×270. */
export function crearCandadoHipoteca(padre, { etiqueta = 'CERRADO' } = {}) {
  const html = `<svg width="240" height="270" viewBox="0 0 240 270" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="arco">
      <path d="M68 118 V74 A52 52 0 0 1 172 74 V118" fill="none" stroke="${T}" stroke-width="24" stroke-linecap="round"/>
      <path d="M68 118 V74 A52 52 0 0 1 172 74 V118" fill="none" stroke="${C.gris}" stroke-width="12" stroke-linecap="round"/>
    </g>
    <rect x="34" y="114" width="172" height="132" rx="24" fill="${C.oro}" stroke="${T}" stroke-width="7"/>
    <rect x="48" y="164" width="144" height="46" rx="12" fill="${C.rojo}" stroke="${T}" stroke-width="4"/>
    <text x="120" y="197" text-anchor="middle" font-weight="900" font-size="26" fill="${C.blanco}">${etiqueta}</text>
  </svg>`;
  const obj = objeto(padre, html, 240, 270);
  const elArco = obj.el.querySelector('.arco');
  obj.cerrar = (q) => {
    if (elArco) elArco.setAttribute('transform', `translate(0 ${mezcla(-28, 0, lim(q)).toFixed(1)})`);
  };
  return obj;
}

/** Cadena de bloqueo roja con candado. 460×130. */
export function crearCadenaBloqueo(padre) {
  const eslabones = Array.from({ length: 6 }, (_, i) =>
    `<rect x="${18 + i * 72}" y="42" width="84" height="36" rx="18" fill="none" stroke="${T}" stroke-width="12"/>
     <rect x="${18 + i * 72}" y="42" width="84" height="36" rx="18" fill="none" stroke="${C.rojo}" stroke-width="5"/>`
  ).join('');
  return objeto(padre, `<svg width="460" height="130" viewBox="0 0 460 130" style="display:block;overflow:visible">${eslabones}</svg>`, 460, 130, { sombra: 4 });
}

/** Sello rectangular rojo/azul. 340×96. */
export function crearSelloRojo(padre, { texto = 'CERRADO', color = C.rojo } = {}) {
  const html = `<div style="width:340px;height:96px;box-sizing:border-box;border:7px solid ${color};border-radius:16px;background:${C.papel};display:flex;align-items:center;justify-content:center;font-family:${FUENTE}">
    <div style="border:3px dashed ${color};border-radius:10px;padding:6px 18px;font-weight:900;font-size:36px;color:${color};line-height:1">${texto}</div>
  </div>`;
  return objeto(padre, html, 340, 96, { sombra: 6 });
}

/** Placa con cifra >= 56px en JetBrains Mono. 380×140. */
export function crearPlacaCifra(padre, { etiqueta = 'SEGURO', cifra = '$32.000', colorCifra = C.azul, fondo = C.papel } = {}) {
  const html = `<div style="width:380px;height:140px;box-sizing:border-box;background:${fondo};border:7px solid ${T};border-radius:22px;padding:12px 20px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:${FUENTE}">
    <div style="font-size:26px;font-weight:900;letter-spacing:.06em;color:${T}">${etiqueta}</div>
    <div class="cifra" style="font-family:${FUENTE_MONO};font-size:60px;font-weight:800;color:${colorCifra};line-height:1.05">${cifra}</div>
  </div>`;
  const obj = objeto(padre, html, 380, 140, { sombra: 8 });
  const elC = obj.el.querySelector('.cifra');
  obj.ponerCifra = (txt) => { if (elC) elC.textContent = txt; };
  return obj;
}

/** Gráfico de caída roja (inversiones fuera de seguro / inflación). 460×290. */
export function crearGraficoCaida(padre, { etiqueta = 'LÍMITE' } = {}) {
  const html = `<div style="width:460px;height:290px;box-sizing:border-box;background:${C.papel};border:7px solid ${T};border-radius:22px;padding:16px 22px;font-family:${FUENTE}">
    <div style="font-weight:900;font-size:28px;color:${C.rojo}">${etiqueta}</div>
    <svg width="404" height="190" viewBox="0 0 404 190" style="display:block;margin-top:8px;overflow:visible">
      <line x1="16" y1="176" x2="390" y2="176" stroke="${T}" stroke-width="5"/>
      <line x1="16" y1="176" x2="16" y2="16" stroke="${T}" stroke-width="5"/>
      <path class="linea" d="M24 32 C120 40 200 78 276 128 C320 156 356 164 380 168" fill="none" stroke="${C.rojo}" stroke-width="11" stroke-linecap="round" stroke-dasharray="460" stroke-dashoffset="460"/>
      <circle class="pto" cx="380" cy="168" r="12" fill="${C.rojo}" stroke="${T}" stroke-width="4" opacity="0"/>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 460, 290);
  const elLin = obj.el.querySelector('.linea');
  const elPto = obj.el.querySelector('.pto');
  obj.caer = (q) => {
    const p = lim(q);
    if (elLin) elLin.setAttribute('stroke-dashoffset', String(460 * (1 - p)));
    if (elPto) elPto.style.opacity = p > 0.8 ? '1' : '0';
  };
  return obj;
}

/** Edificio bancario de 4 pisos con ventanas y puerta. 320×370. */
export function crearEdificioArticulado(padre, { letrero = 'BANCO EJEMPLO' } = {}) {
  const pisos = Array.from({ length: 4 }, (_, f) => {
    const y = 266 - f * 52;
    const vens = [0, 1, 2].map((col) =>
      `<rect x="${76 + col * 58}" y="${y + 10}" width="36" height="30" rx="6" fill="${C.azulClaro}" stroke="${T}" stroke-width="3"/>`
    ).join('');
    return `<g><rect x="52" y="${y}" width="216" height="52" rx="6" fill="${C.azul}" stroke="${T}" stroke-width="6"/>${vens}</g>`;
  }).join('');
  const html = `<svg width="320" height="370" viewBox="0 0 320 370" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="44" y="14" width="232" height="46" rx="10" fill="${C.papel}" stroke="${T}" stroke-width="6"/>
    <text x="160" y="47" text-anchor="middle" font-weight="900" font-size="24" fill="${T}">${letrero}</text>
    ${pisos}
    <rect x="122" y="274" width="76" height="46" rx="6" fill="${C.madera}" stroke="${T}" stroke-width="5"/>
    <rect x="30" y="318" width="260" height="28" rx="8" fill="${C.oro}" stroke="${T}" stroke-width="6"/>
  </svg>`;
  return objeto(padre, html, 320, 370);
}

/** Post-it de papel con hasta 3 puntos de la lista cerrada. 340×240. */
export function crearPostItArticulado(padre, { lineas = ['SEGURO', 'LÍMITE', 'PROCESO'] } = {}) {
  const html = `<div style="width:340px;height:240px;box-sizing:border-box;background:${C.oroRealce};border:6px solid ${T};border-radius:12px 12px 34px 12px;padding:24px 22px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;top:-14px;left:50%;transform:translateX(-50%);width:28px;height:28px;border-radius:50%;background:${C.rojo};border:4px solid ${T}"></div>
    <div style="display:flex;flex-direction:column;gap:12px">
      ${lineas.map((l, i) => `<div class="pi-${i}" style="font-weight:900;font-size:28px;color:${T};border-bottom:3px solid ${T};padding-bottom:4px;opacity:0">${l}</div>`).join('')}
    </div>
  </div>`;
  const obj = objeto(padre, html, 340, 240, { sombra: 8 });
  const filas = lineas.map((_, i) => obj.el.querySelector(`.pi-${i}`));
  obj.revelar = (i, q) => { if (filas[i]) filas[i].style.opacity = String(lim(q)); };
  return obj;
}

/** Sobre con documento de aviso bancario. 420×300. */
export function crearSobreDeuda(padre, { titulo = 'BANCO EJEMPLO', sello = 'CERRADO' } = {}) {
  const html = `<div style="width:420px;height:300px;position:relative;font-family:${FUENTE}">
    <div class="carta" style="position:absolute;left:28px;top:24px;width:364px;height:190px;background:${C.papel};border:6px solid ${T};border-radius:16px;padding:16px;box-sizing:border-box">
      <div style="font-weight:900;font-size:24px;color:${C.azul};border-bottom:4px solid ${T};padding-bottom:6px">${titulo}</div>
      <div style="margin-top:16px;font-weight:900;font-size:34px;color:${C.rojo}">${sello}</div>
    </div>
    <div style="position:absolute;left:10px;bottom:8px;width:400px;height:164px;background:${C.rojo};border:6px solid ${T};border-radius:18px;overflow:hidden">
      <svg width="400" height="164" viewBox="0 0 400 164"><path d="M0 0 L200 96 L400 0" fill="none" stroke="${T}" stroke-width="6"/></svg>
    </div>
  </div>`;
  const obj = objeto(padre, html, 420, 300);
  const carta = obj.el.querySelector('.carta');
  obj.asomar = (q) => { if (carta) carta.style.transform = `translateY(${(-lim(q) * 56).toFixed(1)}px)`; };
  return obj;
}

/** Tarjeta comparativa BANCO vs COLCHÓN / LÍMITE (Beat 22). 520×240. */
export function crearTarjetaCompara(padre, { izqTit = 'BANCO', izqVal = '$12.000', derTit = 'SEGURO', derVal = '$32.000' } = {}) {
  const html = `<div style="width:520px;height:240px;box-sizing:border-box;background:${C.papel};border:7px solid ${T};border-radius:22px;padding:18px;display:flex;gap:16px;font-family:${FUENTE}">
    <div style="flex:1;background:${C.azulClaro};border:5px solid ${T};border-radius:16px;padding:14px;text-align:center;display:flex;flex-direction:column;justify-content:center">
      <div style="font-weight:900;font-size:26px;color:${C.azul}">${izqTit}</div>
      <div style="font-family:${FUENTE_MONO};font-weight:800;font-size:44px;color:${T};margin-top:6px">${izqVal}</div>
    </div>
    <div style="flex:1;background:${C.verdePapel};border:5px solid ${T};border-radius:16px;padding:14px;text-align:center;display:flex;flex-direction:column;justify-content:center">
      <div style="font-weight:900;font-size:26px;color:${C.verde}">${derTit}</div>
      <div style="font-family:${FUENTE_MONO};font-weight:800;font-size:44px;color:${T};margin-top:6px">${derVal}</div>
    </div>
  </div>`;
  return objeto(padre, html, 520, 240);
}

/** Aviso informativo al cierre (Beat 24, §0). 540×76. */
export function crearAvisoLineas(padre, { l1 = 'INFORMATIVO', l2 = 'NO ES ASESORÍA FINANCIERA' } = {}) {
  const html = `<div style="width:540px;height:76px;box-sizing:border-box;border:5px solid ${T};border-radius:14px;background:${C.papel};display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:${FUENTE}">
    <div style="font-weight:900;font-size:24px;color:${T};line-height:1.1">${l1}</div>
    <div style="font-weight:800;font-size:24px;color:${C.azul};line-height:1.1">${l2}</div>
  </div>`;
  return objeto(padre, html, 540, 76, { sombra: 6 });
}
