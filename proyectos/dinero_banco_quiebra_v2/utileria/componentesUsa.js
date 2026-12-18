// Biblioteca de props SVG de papel recortado para `dinero_banco_quiebra_v2` (Estados Unidos: FDIC, NCUA, POD, Fintech).
// Reglas: trazos tinta 5-7 px, tipografía grande (>= 20 px), cero emojis Unicode, determinismo puro.
import { C, objeto, FUENTE, FUENTE_MONO, lim, hash01 } from './quiebraV2.js';

/** Escudo oficial FDIC articulado (260×290) con grieta animada y monto actualizable. */
export function crearEscudoFDIC(padre, { etiqueta = 'FDIC', monto = '$250,000', color = C.azul } = {}) {
  const html = `<svg width="260" height="290" viewBox="0 0 260 290" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path class="esc-ext" d="M130 12 L236 52 V136 C236 206 188 252 130 278 C72 252 24 206 24 136 V52 Z"
      fill="${color}" stroke="${C.tinta}" stroke-width="7.5" stroke-linejoin="round"/>
    <path d="M130 28 L218 62 V134 C218 194 178 234 130 256 C82 234 42 194 42 134 V62 Z"
      fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
    <rect x="64" y="68" width="132" height="44" rx="12" fill="${color}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text class="esc-etq" x="130" y="99" text-anchor="middle" font-weight="900" font-size="28" fill="${C.blanco}">${etiqueta}</text>
    <text class="esc-monto" x="130" y="156" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${C.tinta}">${monto}</text>
    <text class="esc-sub" x="130" y="190" text-anchor="middle" font-weight="900" font-size="20" fill="${C.gris}">SEGURO FEDERAL</text>
    <!-- Estrella / check inferior -->
    <circle class="esc-badge" cx="130" cy="224" r="20" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
    <path class="esc-check" d="M121 224 L128 231 L141 216" fill="none" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Grieta roja animable -->
    <g class="esc-grieta" opacity="0">
      <path d="M132 16 L112 78 L148 118 L106 176 L142 222 L126 274" fill="none" stroke="${C.tinta}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M132 16 L112 78 L148 118 L106 176 L142 222 L126 274" fill="none" stroke="${C.rojo}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 260, 290, { sombra: 10 });
  const grieta = obj.el.querySelector('.esc-grieta');
  const txtMonto = obj.el.querySelector('.esc-monto');
  const txtSub = obj.el.querySelector('.esc-sub');
  const badge = obj.el.querySelector('.esc-badge');
  obj.ponerGrieta = (q) => {
    if (grieta) grieta.setAttribute('opacity', lim(q).toFixed(3));
    if (badge) badge.setAttribute('fill', q > 0.3 ? C.rojo : C.verde);
  };
  obj.ponerMonto = (txt) => { if (txtMonto) txtMonto.textContent = txt; };
  obj.ponerSub = (txt) => { if (txtSub) txtSub.textContent = txt; };
  return obj;
}

/** Escudo oficial NCUA para Credit Unions (270×295). */
export function crearEscudoNCUA(padre) {
  const html = `<svg width="270" height="295" viewBox="0 0 270 295" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M135 12 L244 52 V138 C244 210 194 256 135 282 C76 256 26 210 26 138 V52 Z"
      fill="${C.verde}" stroke="${C.tinta}" stroke-width="7.5" stroke-linejoin="round"/>
    <path d="M135 28 L226 62 V136 C226 196 184 238 135 260 C86 238 44 196 44 136 V62 Z"
      fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect x="64" y="64" width="142" height="46" rx="12" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="135" y="96" text-anchor="middle" font-weight="900" font-size="30" fill="${C.tinta}">NCUA</text>
    <text x="135" y="148" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${C.verde}">$250,000</text>
    <text x="135" y="182" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">CREDIT UNION</text>
    <rect x="76" y="200" width="118" height="36" rx="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="135" y="225" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">OFICIAL OK</text>
  </svg>`;
  return objeto(padre, html, 270, 295, { sombra: 10 });
}

/** Insignia limpia EE. UU. (150×72) sin emojis Unicode. */
export function crearInsigniaUSA(padre, { etiqueta = 'EE. UU.' } = {}) {
  const html = `<svg width="168" height="62" viewBox="0 0 168 62" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="4" y="4" width="160" height="54" rx="16" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Mini bandera estilizada izquierda -->
    <g transform="translate(16 14)">
      <rect x="0" y="0" width="46" height="34" rx="6" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3"/>
      <rect x="2" y="4" width="42" height="5" fill="${C.rojo}"/>
      <rect x="2" y="14" width="42" height="5" fill="${C.rojo}"/>
      <rect x="2" y="24" width="42" height="6" rx="2" fill="${C.rojo}"/>
      <rect x="0" y="0" width="22" height="19" rx="4" fill="${C.azul}" stroke="${C.tinta}" stroke-width="2.5"/>
      <circle cx="7" cy="7" r="2.2" fill="${C.blanco}"/>
      <circle cx="15" cy="7" r="2.2" fill="${C.blanco}"/>
      <circle cx="11" cy="13" r="2.2" fill="${C.blanco}"/>
    </g>
    <text x="112" y="39" text-anchor="middle" font-weight="900" font-size="24" fill="${C.azul}">${etiqueta}</text>
  </svg>`;
  return objeto(padre, html, 168, 62, { sombra: 5 });
}

/** Smartphone articulado con app financiera, sello FDIC, estado congelado y botón bloqueado (250×410). */
export function crearTelefonoApp(padre, { titulo = 'MI APP', saldo = '$18,500', badge = 'FDIC' } = {}) {
  const html = `<svg width="250" height="410" viewBox="0 0 250 410" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Carcasa -->
    <rect x="12" y="8" width="226" height="394" rx="34" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="24" y="26" width="202" height="358" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
    <!-- Notch -->
    <rect x="86" y="16" width="78" height="16" rx="8" fill="${C.tinta}"/>
    <!-- Cabecera app -->
    <rect x="24" y="26" width="202" height="68" rx="20" fill="${C.azul}"/>
    <rect x="24" y="72" width="202" height="22" fill="${C.azul}"/>
    <line x1="24" y1="94" x2="226" y2="94" stroke="${C.tinta}" stroke-width="4"/>
    <text x="125" y="72" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">${titulo}</text>
    <!-- Sello FDIC en pantalla -->
    <g class="tel-sello">
      <rect x="46" y="110" width="158" height="44" rx="12" fill="${C.azulClaro}" stroke="${C.azul}" stroke-width="4"/>
      <text x="125" y="140" text-anchor="middle" font-weight="900" font-size="23" fill="${C.azul}">${badge}</text>
    </g>
    <!-- Saldo -->
    <text class="tel-saldo" x="125" y="206" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${C.tinta}">${saldo}</text>
    <text class="tel-estado" x="125" y="236" text-anchor="middle" font-weight="800" font-size="20" fill="${C.verde}">DISPONIBLE</text>
    <!-- Botón RETIRAR -->
    <g class="tel-btn">
      <rect class="tel-btn-bg" x="44" y="264" width="162" height="58" rx="16" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
      <text class="tel-btn-txt" x="125" y="302" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">RETIRAR</text>
    </g>
    <!-- Capa hielo congelado -->
    <g class="tel-hielo" opacity="0">
      <rect x="24" y="94" width="202" height="290" rx="18" fill="${C.hielo}" fill-opacity="0.72" stroke="${C.hieloOsc}" stroke-width="5"/>
      <path d="M40 120 L110 175 L64 250 L185 300" fill="none" stroke="${C.blanco}" stroke-width="6" stroke-linecap="round"/>
      <path d="M210 130 L145 200 L205 268" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round"/>
      <rect x="36" y="176" width="178" height="56" rx="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="125" y="213" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">CONGELADA</text>
    </g>
    <!-- Candado rojo sobre botón -->
    <g class="tel-candado" transform="translate(125 294)" opacity="0">
      <path d="M-18 -8 V-24 A18 18 0 0 1 18 -24 V-8" fill="none" stroke="${C.tinta}" stroke-width="11" stroke-linecap="round"/>
      <path d="M-18 -8 V-24 A18 18 0 0 1 18 -24 V-8" fill="none" stroke="${C.oro}" stroke-width="5.5" stroke-linecap="round"/>
      <rect x="-28" y="-10" width="56" height="44" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <circle cx="0" cy="10" r="6" fill="${C.blanco}"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 250, 410, { sombra: 10 });
  const hielo = obj.el.querySelector('.tel-hielo');
  const candado = obj.el.querySelector('.tel-candado');
  const btnBg = obj.el.querySelector('.tel-btn-bg');
  const btnTxt = obj.el.querySelector('.tel-btn-txt');
  const est = obj.el.querySelector('.tel-estado');
  const txtSaldo = obj.el.querySelector('.tel-saldo');
  obj.ponerCongelado = (q) => {
    const v = lim(q);
    if (hielo) hielo.setAttribute('opacity', v.toFixed(3));
    if (est) {
      est.textContent = v > 0.35 ? 'SIN ACCESO' : 'DISPONIBLE';
      est.setAttribute('fill', v > 0.35 ? C.rojo : C.verde);
    }
  };
  obj.ponerBloqueo = (q) => {
    const v = lim(q);
    if (candado) candado.setAttribute('opacity', v.toFixed(3));
    if (btnBg) btnBg.setAttribute('fill', v > 0.35 ? C.gris : C.verde);
    if (btnTxt) btnTxt.textContent = v > 0.35 ? 'BLOQUEADO' : 'RETIRAR';
  };
  obj.ponerSaldo = (txt) => { if (txtSaldo) txtSaldo.textContent = txt; };
  return obj;
}

/** Fachada de banco americano clásico con grieta y cartel animable (270×230). */
export function crearBancoUSA(padre, { letrero = 'BANCO USA', colorTecho = C.azul } = {}) {
  const html = `<svg width="270" height="230" viewBox="0 0 270 230" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Techo triangular -->
    <polygon points="135,14 256,78 14,78" fill="${colorTecho}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <circle cx="135" cy="52" r="15" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="135" y="59" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.tinta}">$</text>
    <!-- Entablamento -->
    <rect x="22" y="78" width="226" height="36" rx="8" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="135" y="103" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">${letrero}</text>
    <!-- Columnas -->
    <rect x="38" y="114" width="32" height="86" rx="4" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="94" y="114" width="32" height="86" rx="4" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="144" y="114" width="32" height="86" rx="4" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="200" y="114" width="32" height="86" rx="4" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Base -->
    <rect x="16" y="198" width="238" height="22" rx="8" fill="${C.grisClaro}" stroke="${C.tinta}" stroke-width="5.5"/>
    <!-- Grieta -->
    <g class="bco-grieta" opacity="0">
      <path d="M135 20 L118 88 L152 132 L116 196" fill="none" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/>
      <path d="M135 20 L118 88 L152 132 L116 196" fill="none" stroke="${C.rojo}" stroke-width="5" stroke-linecap="round"/>
    </g>
    <!-- Cartel dinámico -->
    <g class="bco-cartel" transform="translate(135 154) rotate(-8)" opacity="0">
      <rect class="bco-cartel-bg" x="-86" y="-26" width="172" height="52" rx="12" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <text class="bco-cartel-txt" x="0" y="9" text-anchor="middle" font-weight="900" font-size="23" fill="${C.blanco}">CERRADO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 270, 230, { sombra: 9 });
  const grieta = obj.el.querySelector('.bco-grieta');
  const cartel = obj.el.querySelector('.bco-cartel');
  const cartelBg = obj.el.querySelector('.bco-cartel-bg');
  const cartelTxt = obj.el.querySelector('.bco-cartel-txt');
  obj.ponerGrieta = (q) => { if (grieta) grieta.setAttribute('opacity', lim(q).toFixed(3)); };
  obj.ponerCartel = (txt, col = C.rojo, op = 1) => {
    if (cartel) cartel.setAttribute('opacity', lim(op).toFixed(3));
    if (cartelBg) cartelBg.setAttribute('fill', col);
    if (cartelTxt) cartelTxt.textContent = txt;
  };
  return obj;
}

/** Sello de goma rotado con marco grueso (240×86). */
export function crearSelloImpacto(padre, { texto = 'NO CUBRE', color = C.rojo, textoColor = C.blanco } = {}) {
  const html = `<svg width="240" height="86" viewBox="0 0 240 86" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="224" height="70" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="18" y="18" width="204" height="50" rx="10" fill="none" stroke="${textoColor}" stroke-width="3" stroke-dasharray="10 6"/>
    <text x="120" y="53" text-anchor="middle" font-weight="900" font-size="28" fill="${textoColor}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 240, 86, { sombra: 8 });
}

/** Tarjeta editorial versátil con título, valor gigante y subtítulo (280×150). */
export function crearTarjetaDato(padre, { titulo = 'DATO', valor = '$250K', sub = '', color = C.azul, ancho = 280, alto = 152 } = {}) {
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="${ancho - 12}" height="${alto - 12}" rx="20" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="6" y="6" width="${ancho - 12}" height="44" rx="18" fill="${color}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect x="6" y="34" width="${ancho - 12}" height="16" fill="${color}"/>
    <line x1="6" y1="50" x2="${ancho - 6}" y2="50" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="${ancho / 2}" y="37" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">${titulo}</text>
    <text class="td-val" x="${ancho / 2}" y="${sub ? 102 : 112}" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="36" fill="${C.tinta}">${valor}</text>
    ${sub ? `<text class="td-sub" x="${ancho / 2}" y="${alto - 22}" text-anchor="middle" font-weight="800" font-size="20" fill="${C.gris}">${sub}</text>` : ''}
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 8 });
  const valEl = obj.el.querySelector('.td-val');
  obj.ponerValor = (v) => { if (valEl) valEl.textContent = v; };
  return obj;
}

/** Tanque graduado con línea roja de tope $250,000 y derrame animado (300×320). */
export function crearTanqueTope(padre) {
  const html = `<svg width="300" height="320" viewBox="0 0 300 320" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Contenedor -->
    <rect x="44" y="42" width="212" height="252" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <!-- Líquido dinámico (y: 288 hacia arriba) -->
    <clipPath id="clip-tanque-v2"><rect x="51" y="49" width="198" height="238" rx="18"/></clipPath>
    <g clip-path="url(#clip-tanque-v2)">
      <rect class="tq-liq" x="51" y="287" width="198" height="0" fill="${C.azul}" fill-opacity="0.72"/>
      <rect class="tq-exceso" x="51" y="49" width="198" height="0" fill="${C.rojo}" fill-opacity="0.82"/>
    </g>
    <!-- Línea roja de tope $250,000 en y=126 -->
    <line x1="26" y1="126" x2="274" y2="126" stroke="${C.rojo}" stroke-width="6" stroke-dasharray="12 8"/>
    <rect x="78" y="102" width="144" height="38" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="150" y="128" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.blanco}">TOPE $250K</text>
    <!-- Etiqueta inferior -->
    <text class="tq-txt" x="150" y="258" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="30" fill="${C.blanco}">$0</text>
    <!-- Gotas derrame cuando rebosa -->
    <g class="tq-derrame" opacity="0">
      <circle cx="34" cy="72" r="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="3.5"/>
      <circle cx="268" cy="84" r="11" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="3.5"/>
      <rect x="72" y="6" width="156" height="36" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="150" y="31" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">EXCESO $0 FDIC</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 300, 320, { sombra: 9 });
  const liq = obj.el.querySelector('.tq-liq');
  const exc = obj.el.querySelector('.tq-exceso');
  const txt = obj.el.querySelector('.tq-txt');
  const der = obj.el.querySelector('.tq-derrame');
  obj.ponerNivel = (nivel, label = '$250K') => {
    // nivel 0..1.35 (1.0 = línea $250K en y=126 → alto 161 px; 1.35 = 238 px)
    const n = lim(nivel, 0, 1.35);
    const hTotal = Math.round((n / 1.35) * 238);
    const hBase = Math.min(161, hTotal);
    const hExc = Math.max(0, hTotal - 161);
    if (liq) { liq.setAttribute('y', String(287 - hBase)); liq.setAttribute('height', String(hBase)); }
    if (exc) { exc.setAttribute('y', String(126 - hExc)); exc.setAttribute('height', String(hExc)); }
    if (txt) {
      txt.textContent = label;
      txt.setAttribute('fill', hBase > 52 ? C.blanco : C.tinta);
    }
    if (der) der.setAttribute('opacity', lim((n - 0.98) * 4).toFixed(3));
  };
  return obj;
}

/** Formulario POD articulado con 5 beneficiarios iluminables (350×330). */
export function crearFormularioPOD(padre) {
  const filas = [1, 2, 3, 4, 5].map((i) => {
    const y = 84 + (i - 1) * 44;
    return `<g class="pod-f-${i}" opacity="0.32">
      <rect x="28" y="${y}" width="294" height="36" rx="10" fill="${C.verdeClaro}" stroke="${C.tinta}" stroke-width="3.5"/>
      <circle cx="52" cy="${y + 18}" r="11" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3"/>
      <path d="M47 ${y + 18} L51 ${y + 22} L58 ${y + 14}" fill="none" stroke="${C.blanco}" stroke-width="3" stroke-linecap="round"/>
      <text x="76" y="${y + 25}" font-weight="900" font-size="19" fill="${C.tinta}">BENEFICIARIO ${i}</text>
      <text x="308" y="${y + 25}" text-anchor="end" font-family="${FUENTE_MONO}" font-weight="900" font-size="19" fill="${C.verde}">+$250K</text>
    </g>`;
  }).join('');

  const html = `<svg width="350" height="330" viewBox="0 0 350 330" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="334" height="314" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="8" y="8" width="334" height="62" rx="20" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="8" y="48" width="334" height="22" fill="${C.oro}"/>
    <line x1="8" y1="70" x2="342" y2="70" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="175" y="49" text-anchor="middle" font-weight="900" font-size="26" fill="${C.tinta}">FORMULARIO POD</text>
    ${filas}
  </svg>`;
  const obj = objeto(padre, html, 350, 330, { sombra: 10 });
  obj.ponerMarcados = (cant) => {
    for (let i = 1; i <= 5; i += 1) {
      const f = obj.el.querySelector(`.pod-f-${i}`);
      if (f) f.setAttribute('opacity', i <= cant ? '1' : '0.26');
    }
  };
  return obj;
}

/** Buscador BankFind oficial de la FDIC (460×280). */
export function crearBuscadorBankFind(padre) {
  const html = `<svg width="460" height="280" viewBox="0 0 460 280" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="444" height="264" rx="24" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6.5"/>
    <!-- Barra navegador -->
    <rect x="8" y="8" width="444" height="58" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="8" y="44" width="444" height="22" fill="${C.azul}"/>
    <line x1="8" y1="66" x2="452" y2="66" stroke="${C.tinta}" stroke-width="4.5"/>
    <circle cx="38" cy="37" r="8" fill="${C.rojo}"/>
    <circle cx="62" cy="37" r="8" fill="${C.oroRealce}"/>
    <circle cx="86" cy="37" r="8" fill="${C.verde}"/>
    <text x="256" y="45" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.blanco}">FDIC.GOV · BANKFIND</text>
    <!-- Campo búsqueda -->
    <rect x="30" y="88" width="400" height="56" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text class="bf-query" x="50" y="124" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.tinta}">MI BANCO...</text>
    <!-- Lupa derecha -->
    <circle cx="394" cy="112" r="13" fill="none" stroke="${C.azul}" stroke-width="5"/>
    <line x1="404" y1="122" x2="416" y2="134" stroke="${C.azul}" stroke-width="5" stroke-linecap="round"/>
    <!-- Resultado verificado -->
    <g class="bf-res" opacity="0">
      <rect x="30" y="164" width="400" height="84" rx="16" fill="${C.verdeClaro}" stroke="${C.verde}" stroke-width="5"/>
      <circle cx="72" cy="206" r="22" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
      <path d="M61 206 L69 214 L84 198" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="110" y="198" font-weight="900" font-size="23" fill="${C.tinta}">ASEGURADO DIRECTO</text>
      <text x="110" y="229" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.verde}">FDIC / NCUA · ACTIVO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 460, 280, { sombra: 10 });
  const qEl = obj.el.querySelector('.bf-query');
  const resEl = obj.el.querySelector('.bf-res');
  const texto = 'TU BANCO EN USA';
  obj.ponerProgreso = (qEsc, qRes) => {
    const n = Math.max(1, Math.round(lim(qEsc) * texto.length));
    if (qEl) qEl.textContent = texto.slice(0, n) + (qEsc < 0.98 ? '_' : '');
    if (resEl) resEl.setAttribute('opacity', lim(qRes).toFixed(3));
  };
  return obj;
}

/** Colchón con billetes y daño visual (280×170). */
export function crearColchon(padre) {
  const html = `<svg width="280" height="170" viewBox="0 0 280 170" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Billetes debajo -->
    <rect x="52" y="118" width="176" height="40" rx="8" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="140" y="146" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.blanco}">EFECTIVO $$$</text>
    <!-- Colchón -->
    <rect x="18" y="34" width="244" height="90" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <line x1="36" y1="68" x2="244" y2="68" stroke="${C.gris}" stroke-width="3.5" stroke-dasharray="14 10"/>
    <line x1="36" y1="96" x2="244" y2="96" stroke="${C.gris}" stroke-width="3.5" stroke-dasharray="14 10"/>
    <!-- Almohada -->
    <rect x="24" y="14" width="84" height="36" rx="16" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5.5"/>
    <!-- Llama de riesgo animable -->
    <g class="col-fuego" opacity="0" transform="translate(216 42)">
      <path d="M0 -34 C16 -14 22 4 14 20 C8 30 -8 30 -14 20 C-22 4 -14 -14 0 -34 Z" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
      <path d="M0 -12 C8 0 10 10 4 16 C0 20 -6 18 -8 12 C-10 4 -6 -4 0 -12 Z" fill="${C.oroRealce}"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 280, 170, { sombra: 8 });
  const fuego = obj.el.querySelector('.col-fuego');
  obj.ponerFuego = (q) => { if (fuego) fuego.setAttribute('opacity', lim(q).toFixed(3)); };
  return obj;
}

/** Lluvia de monedas determinista (Fase C viva). */
export function crearLluviaMonedas(padre, { n = 6, semilla = 1 } = {}) {
  const monedas = Array.from({ length: n }, (_, i) => {
    const tam = 32 + Math.round(hash01(semilla * 17 + i * 7) * 14);
    const obj = objeto(
      padre,
      `<svg width="${tam}" height="${tam}" viewBox="0 0 40 40" style="display:block">
        <circle cx="20" cy="20" r="17" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
        <circle cx="20" cy="20" r="12" fill="${C.oroRealce}" stroke="${C.oroBorde}" stroke-width="2"/>
        <text x="20" y="26" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="18" fill="${C.tinta}">$</text>
      </svg>`,
      tam, tam, { sombra: 3 }
    );
    return { obj, i };
  });
  return {
    actualizar(t, { xMin = 90, xMax = 620, yMin = 360, alto = 420, vel = 115, op = 0.85 } = {}) {
      monedas.forEach(({ obj, i }) => {
        const s0 = semilla * 31 + i * 19;
        const x = xMin + hash01(s0 + 1) * (xMax - xMin) + Math.sin(t * 2.2 + i) * 16;
        const y = yMin + ((hash01(s0 + 2) * alto + t * (vel + (i % 3) * 24)) % alto);
        obj.poner({ x, y, r: t * (70 + i * 18), op });
      });
    },
  };
}

/** Cristales geométricos de hielo en caída determinista (sin emojis). */
export function crearCristalesHielo(padre, { n = 7, semilla = 2 } = {}) {
  const cristales = Array.from({ length: n }, (_, i) => {
    const tam = 28 + Math.round(hash01(semilla * 23 + i * 11) * 16);
    const obj = objeto(
      padre,
      `<svg width="${tam}" height="${tam}" viewBox="0 0 36 36" style="display:block">
        <polygon points="18,2 32,18 18,34 4,18" fill="${C.hielo}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="18,8 26,18 18,28 10,18" fill="${C.blanco}" fill-opacity="0.72"/>
      </svg>`,
      tam, tam, { sombra: 2 }
    );
    return { obj, i };
  });
  return {
    actualizar(t, { op = 0.8 } = {}) {
      cristales.forEach(({ obj, i }) => {
        const s0 = semilla * 41 + i * 13;
        const x = 80 + hash01(s0 + 1) * 550 + Math.sin(t * 1.8 + i) * 18;
        const y = 350 + ((hash01(s0 + 2) * 430 + t * (85 + i * 14)) % 430);
        obj.poner({ x, y, r: t * (40 + i * 12), op });
      });
    },
  };
}

/** Partículas temáticas de alerta geométrica (triángulos/rombos ámbar y rojo) para beats de riesgo. */
export function crearParticulasAlerta(padre, { n = 6, semilla = 5 } = {}) {
  const items = Array.from({ length: n }, (_, i) => {
    const tam = 28 + Math.round(hash01(semilla * 19 + i * 7) * 12);
    const col = i % 2 === 0 ? C.rojo : C.ambar;
    const obj = objeto(
      padre,
      `<svg width="${tam}" height="${tam}" viewBox="0 0 36 36" style="display:block">
        <polygon points="18,3 33,31 3,31" fill="${col}" fill-opacity="0.78" stroke="${C.tinta}" stroke-width="3.2" stroke-linejoin="round"/>
        <rect x="16" y="13" width="4" height="9" rx="2" fill="${C.blanco}"/>
        <circle cx="18" cy="26" r="2.2" fill="${C.blanco}"/>
      </svg>`,
      tam, tam, { sombra: 2 }
    );
    return { obj, i };
  });
  return {
    actualizar(t, { xMin = 90, xMax = 620, yMin = 360, alto = 400, vel = 90, op = 0.65 } = {}) {
      items.forEach(({ obj, i }) => {
        const s0 = semilla * 37 + i * 17;
        const x = xMin + hash01(s0 + 1) * (xMax - xMin) + Math.sin(t * 2.0 + i) * 16;
        const y = yMin + ((hash01(s0 + 2) * alto + t * (vel + (i % 3) * 18)) % alto);
        obj.poner({ x, y, r: Math.sin(t * 2.4 + i) * 16, op });
      });
    },
  };
}

/** Partículas temáticas de mini-escudos verdes y dorados para beats de protección FDIC/NCUA/POD. */
export function crearParticulasEscudo(padre, { n = 6, semilla = 9 } = {}) {
  const items = Array.from({ length: n }, (_, i) => {
    const tam = 28 + Math.round(hash01(semilla * 29 + i * 9) * 12);
    const col = i % 2 === 0 ? C.verde : C.oroRealce;
    const obj = objeto(
      padre,
      `<svg width="${tam}" height="${tam}" viewBox="0 0 36 40" style="display:block">
        <path d="M18 3 L32 9 V20 C32 29 25 34 18 37 C11 34 4 29 4 20 V9 Z" fill="${col}" fill-opacity="0.82" stroke="${C.tinta}" stroke-width="3.2" stroke-linejoin="round"/>
      </svg>`,
      tam, tam, { sombra: 2 }
    );
    return { obj, i };
  });
  return {
    actualizar(t, { xMin = 95, xMax = 620, yMin = 360, alto = 400, vel = 85, op = 0.65 } = {}) {
      items.forEach(({ obj, i }) => {
        const s0 = semilla * 43 + i * 15;
        const x = xMin + hash01(s0 + 1) * (xMax - xMin) + Math.cos(t * 1.9 + i) * 15;
        const y = yMin + ((alto - ((hash01(s0 + 2) * alto + t * (vel + (i % 3) * 16)) % alto)));
        obj.poner({ x, y, r: Math.sin(t * 2.0 + i) * 12, op });
      });
    },
  };
}

/** Partículas de estrellas doradas/azules estilo USA para el Acto 4 de cierre y checklist. */
export function crearParticulasEstrellas(padre, { n = 6, semilla = 13 } = {}) {
  const items = Array.from({ length: n }, (_, i) => {
    const tam = 26 + Math.round(hash01(semilla * 23 + i * 11) * 12);
    const col = i % 2 === 0 ? C.oroRealce : C.azulClaro;
    const obj = objeto(
      padre,
      `<svg width="${tam}" height="${tam}" viewBox="0 0 36 36" style="display:block">
        <polygon points="18,3 22,13 33,13 24,20 27,31 18,24 9,31 12,20 3,13 14,13" fill="${col}" stroke="${C.tinta}" stroke-width="2.8" stroke-linejoin="round"/>
      </svg>`,
      tam, tam, { sombra: 2 }
    );
    return { obj, i };
  });
  return {
    actualizar(t, { xMin = 100, xMax = 620, yMin = 360, alto = 390, vel = 80, op = 0.65 } = {}) {
      items.forEach(({ obj, i }) => {
        const s0 = semilla * 47 + i * 13;
        const x = xMin + hash01(s0 + 1) * (xMax - xMin) + Math.sin(t * 1.7 + i) * 16;
        const y = yMin + ((hash01(s0 + 2) * alto + t * (vel + (i % 3) * 15)) % alto);
        obj.poner({ x, y, r: t * (35 + i * 10), op });
      });
    },
  };
}

/** Odómetro de cobertura con barra medidora animada para beats 11 ($500K) y 12 ($1.25M). */
export function crearOdometroCobertura(padre, { titulo = 'COBERTURA TOTAL', valor = '$250,000', sub = 'FDIC VIGENTE', color = C.verde, ancho = 440, alto = 166 } = {}) {
  const bw = ancho - 64;
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="${ancho - 12}" height="${alto - 12}" rx="22" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="6" y="6" width="${ancho - 12}" height="44" rx="20" fill="${color}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect x="6" y="34" width="${ancho - 12}" height="16" fill="${color}"/>
    <line x1="6" y1="50" x2="${ancho - 6}" y2="50" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="${ancho / 2}" y="36" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">${titulo}</text>
    <text class="odo-val" x="${ancho / 2}" y="102" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="40" fill="${C.tinta}">${valor}</text>
    <rect x="32" y="118" width="${bw}" height="18" rx="9" fill="${C.grisClaro}" stroke="${C.tinta}" stroke-width="3.5"/>
    <rect class="odo-fill" x="34" y="120" width="20" height="14" rx="7" fill="${color}"/>
    <text x="${ancho / 2}" y="154" text-anchor="middle" font-weight="800" font-size="16" fill="${C.gris}">${sub}</text>
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 9 });
  const valEl = obj.el.querySelector('.odo-val');
  const fillEl = obj.el.querySelector('.odo-fill');
  obj.ponerLectura = (txt, pct = 1) => {
    if (valEl) valEl.textContent = txt;
    if (fillEl) fillEl.setAttribute('width', String(Math.max(12, Math.round(lim(pct) * (bw - 4)))));
  };
  return obj;
}
