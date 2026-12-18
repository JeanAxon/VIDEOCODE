// Componentes ilustrados SVG neo-brutalistas temáticos para "La trampa de pagar todo con tarjeta de débito".
// 100% deterministas (sin Math.random / Date.now); todo usa @libreria/papel2d.
import { C, FUENTE, FUENTE_MONO, objeto } from '@libreria/papel2d/index.js';
import { lim, mezcla } from '@libreria/papel2d/index.js';

/** Tarjeta de Débito con saldo dinámico y grieta opcional. */
export function crearTarjetaDebito(padre, { etiqueta = 'DÉBITO', saldo = '$1.200', color = '#FF9F1C', numero = '4532 •••• •••• 8910' } = {}) {
  const html = `<svg width="460" height="286" viewBox="0 0 460 286" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="448" height="274" rx="26" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="6" y="54" width="448" height="44" fill="${C.tinta}" opacity="0.14"/>
    <rect x="34" y="30" width="142" height="42" rx="12" fill="${C.tinta}"/>
    <text x="105" y="58" text-anchor="middle" font-size="22" font-weight="900" letter-spacing="2" fill="#FFFFFF">${etiqueta}</text>
    <rect x="36" y="102" width="64" height="48" rx="10" fill="#FFE885" stroke="${C.tinta}" stroke-width="5"/>
    <line x1="36" y1="126" x2="100" y2="126" stroke="${C.tinta}" stroke-width="4"/>
    <line x1="68" y1="102" x2="68" y2="150" stroke="${C.tinta}" stroke-width="4"/>
    <g transform="translate(382,42)" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round">
      <path d="M0 16 A12 12 0 0 1 0 0"/><path d="M12 22 A20 20 0 0 1 12 -6"/><path d="M24 28 A28 28 0 0 1 24 -12"/>
    </g>
    <rect x="206" y="96" width="220" height="62" rx="14" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <text x="220" y="116" font-size="14" font-weight="800" fill="#64748B">SALDO REAL</text>
    <text class="td-saldo" x="316" y="148" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="34" font-weight="800" fill="${C.tinta}">${saldo}</text>
    <text x="36" y="208" font-family="${FUENTE_MONO}" font-size="25" font-weight="800" letter-spacing="1.5" fill="${C.tinta}">${numero}</text>
    <text x="36" y="248" font-size="18" font-weight="900" fill="${C.tinta}" opacity="0.85">TU CUENTA DIRECTA</text>
    <path class="td-grieta" d="M238 6 L218 82 L254 134 L212 204 L242 280" fill="none" stroke="${C.tinta}" stroke-width="8" stroke-linejoin="round" stroke-dasharray="360" stroke-dashoffset="360"/>
  </svg>`;
  const obj = objeto(padre, html, 460, 286, { sombra: 10 });
  const elSaldo = obj.el.querySelector('.td-saldo');
  const elGrieta = obj.el.querySelector('.td-grieta');
  obj.ponerSaldo = (txt, col = C.tinta) => {
    if (elSaldo) { elSaldo.textContent = txt; elSaldo.setAttribute('fill', col); }
  };
  obj.ponerGrieta = (q) => {
    if (elGrieta) elGrieta.setAttribute('stroke-dashoffset', String((1 - lim(q)) * 360));
  };
  return obj;
}

/** Tarjeta de Crédito con franja escudo y estado dinámico. */
export function crearTarjetaCredito(padre, { etiqueta = 'CRÉDITO', estado = 'PROTEGIDA', color = C.violeta } = {}) {
  const html = `<svg width="460" height="286" viewBox="0 0 460 286" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="448" height="274" rx="26" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="6" y="206" width="448" height="74" rx="20" fill="${C.tinta}" opacity="0.22"/>
    <rect x="34" y="30" width="156" height="42" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="112" y="58" text-anchor="middle" font-size="22" font-weight="900" letter-spacing="2" fill="${C.tinta}">${etiqueta}</text>
    <rect x="36" y="102" width="64" height="48" rx="10" fill="#FFE885" stroke="${C.tinta}" stroke-width="5"/>
    <line x1="36" y1="126" x2="100" y2="126" stroke="${C.tinta}" stroke-width="4"/>
    <line x1="68" y1="102" x2="68" y2="150" stroke="${C.tinta}" stroke-width="4"/>
    <g transform="translate(364,26)">
      <path d="M32 4 L60 16 V42 C60 62 46 74 32 80 C18 74 4 62 4 42 V16 Z" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M19 42 L29 52 L47 32" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <rect x="122" y="104" width="234" height="50" rx="12" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <text class="tc-estado" x="239" y="136" text-anchor="middle" font-size="18" font-weight="900" fill="${C.tinta}">${estado}</text>
    <text x="36" y="204" font-family="${FUENTE_MONO}" font-size="25" font-weight="800" letter-spacing="1.5" fill="#FFFFFF">5412 •••• •••• 3094</text>
    <text x="36" y="248" font-size="18" font-weight="900" fill="#FFFFFF" opacity="0.92">DINERO DEL BANCO</text>
  </svg>`;
  const obj = objeto(padre, html, 460, 286, { sombra: 10 });
  const elEst = obj.el.querySelector('.tc-estado');
  obj.ponerEstado = (txt, col = C.tinta) => {
    if (elEst) { elEst.textContent = txt; elEst.setAttribute('fill', col); }
  };
  return obj;
}

/** Tarjeta Virtual con CVV dinámico y efecto de borrado rápido. */
export function crearTarjetaVirtual(padre, { cvv = '482', limite = 'LÍMITE $50' } = {}) {
  const html = `<svg width="430" height="270" viewBox="0 0 430 270" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="418" height="258" rx="26" fill="#0F172A" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="20" y="20" width="390" height="230" rx="18" fill="none" stroke="${C.verde}" stroke-width="4" stroke-dasharray="12 8"/>
    <rect x="34" y="36" width="166" height="40" rx="12" fill="${C.verde}"/>
    <text x="117" y="63" text-anchor="middle" font-size="20" font-weight="900" fill="${C.tinta}">VIRTUAL</text>
    <rect x="232" y="36" width="164" height="40" rx="12" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="314" y="63" text-anchor="middle" font-size="19" font-weight="900" fill="${C.tinta}">${limite}</text>
    <text x="36" y="138" font-family="${FUENTE_MONO}" font-size="24" font-weight="800" fill="#FFFFFF">4916 •••• •••• 7741</text>
    <rect x="34" y="166" width="196" height="62" rx="14" fill="#1E293B" stroke="${C.verde}" stroke-width="4"/>
    <text x="52" y="188" font-size="14" font-weight="800" fill="${C.verde}">CVV DINÁMICO</text>
    <text class="tv-cvv" x="132" y="218" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="30" font-weight="800" fill="#FFFFFF">${cvv}</text>
    <rect x="252" y="166" width="144" height="62" rx="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="324" y="205" text-anchor="middle" font-size="21" font-weight="900" fill="#FFFFFF">BORRAR ✕</text>
  </svg>`;
  const obj = objeto(padre, html, 430, 270, { sombra: 10 });
  const elCvv = obj.el.querySelector('.tv-cvv');
  obj.ponerCvv = (val) => { if (elCvv) elCvv.textContent = String(val); };
  return obj;
}

/** Bóveda de Banco con rueda giratoria. */
export function crearBovedaBanco(padre, { etiqueta = 'BANCO', color = C.azulMarca } = {}) {
  const html = `<svg width="320" height="320" viewBox="0 0 320 320" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="22" width="292" height="284" rx="34" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="34" y="42" width="252" height="244" rx="22" fill="#1E3A8A" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="86" y="4" width="148" height="44" rx="12" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="160" y="34" text-anchor="middle" font-size="24" font-weight="900" fill="${C.tinta}">${etiqueta}</text>
    <g class="bov-rueda" transform="translate(160,168)">
      <circle cx="0" cy="0" r="76" fill="#CBD5E1" stroke="${C.tinta}" stroke-width="8"/>
      <circle cx="0" cy="0" r="48" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
      <line x1="0" y1="-64" x2="0" y2="64" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/>
      <line x1="-64" y1="0" x2="64" y2="0" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="18" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="6"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 320, 320, { sombra: 10 });
  const rueda = obj.el.querySelector('.bov-rueda');
  obj.girarRueda = (deg) => { if (rueda) rueda.setAttribute('transform', `translate(160,168) rotate(${deg.toFixed(1)})`); };
  return obj;
}

/** Escudo protector neo-brutalista. */
export function crearEscudo(padre, { texto = 'ESCUDO', color = C.verde } = {}) {
  const html = `<svg width="260" height="300" viewBox="0 0 260 300" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M130 12 L242 54 V146 C242 222 188 268 130 290 C72 268 18 222 18 146 V54 Z" fill="${color}" stroke="${C.tinta}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M130 34 L218 68 V144 C218 206 174 244 130 264 C86 244 42 206 42 144 V68 Z" fill="none" stroke="#FFFFFF" stroke-width="5" opacity="0.55" stroke-linejoin="round"/>
    <path class="esc-check" d="M84 146 L116 178 L180 108" fill="none" stroke="${C.tinta}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="160" stroke-dashoffset="0"/>
    <rect x="44" y="210" width="172" height="44" rx="12" fill="${C.tinta}"/>
    <text x="130" y="240" text-anchor="middle" font-size="23" font-weight="900" fill="#FFFFFF">${texto}</text>
  </svg>`;
  const obj = objeto(padre, html, 260, 300, { sombra: 10 });
  const chk = obj.el.querySelector('.esc-check');
  obj.ponerCheck = (q) => { if (chk) chk.setAttribute('stroke-dashoffset', String((1 - lim(q)) * 160)); };
  return obj;
}

/** Datáfono / terminal POS con ticket animado. */
export function crearDatafonoPOS(padre, { pantalla = 'COBRADO', colorPantalla = C.verde } = {}) {
  const html = `<svg width="280" height="360" viewBox="0 0 280 360" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="pos-ticket" transform="translate(0,40)">
      <path d="M62 8 H218 V120 L204 110 L190 120 L176 110 L162 120 L148 110 L134 120 L120 110 L106 120 L92 110 L78 120 L62 110 Z" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
      <text class="pos-monto" x="140" y="54" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="26" font-weight="800" fill="${C.rojo}">-$180</text>
      <text x="140" y="84" text-anchor="middle" font-size="16" font-weight="900" fill="${C.tinta}">CARGO x2</text>
    </g>
    <rect x="28" y="96" width="224" height="252" rx="28" fill="#334155" stroke="${C.tinta}" stroke-width="8"/>
    <rect class="pos-pant-bg" x="50" y="122" width="180" height="82" rx="14" fill="${colorPantalla}" stroke="${C.tinta}" stroke-width="5"/>
    <text class="pos-pant-txt" x="140" y="172" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="24" font-weight="800" fill="${C.tinta}">${pantalla}</text>
    <g fill="#E2E8F0" stroke="${C.tinta}" stroke-width="4">
      <rect x="54" y="222" width="46" height="28" rx="7"/><rect x="117" y="222" width="46" height="28" rx="7"/><rect x="180" y="222" width="46" height="28" rx="7"/>
      <rect x="54" y="262" width="46" height="28" rx="7"/><rect x="117" y="262" width="46" height="28" rx="7"/><rect x="180" y="262" width="46" height="28" rx="7"/>
      <rect x="54" y="302" width="46" height="28" rx="7" fill="${C.rojo}"/><rect x="117" y="302" width="46" height="28" rx="7" fill="${C.amarillo}"/><rect x="180" y="302" width="46" height="28" rx="7" fill="${C.verde}"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 280, 360, { sombra: 10 });
  const elTick = obj.el.querySelector('.pos-ticket');
  const elBg = obj.el.querySelector('.pos-pant-bg');
  const elTxt = obj.el.querySelector('.pos-pant-txt');
  obj.sacarTicket = (q) => { if (elTick) elTick.setAttribute('transform', `translate(0,${mezcla(80, -14, lim(q)).toFixed(1)})`); };
  obj.ponerPantalla = (txt, bg = C.verde, fg = C.tinta) => {
    if (elTxt) { elTxt.textContent = txt; elTxt.setAttribute('fill', fg); }
    if (elBg) elBg.setAttribute('fill', bg);
  };
  return obj;
}

/** Billetera personal con etiquetas de gastos esenciales. */
export function crearBilletera(padre, { etiqueta = 'TU CUENTA' } = {}) {
  const html = `<svg width="280" height="220" viewBox="0 0 280 220" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="30" width="244" height="176" rx="26" fill="#92400E" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="30" y="48" width="212" height="140" rx="18" fill="none" stroke="#FDE68A" stroke-width="3" stroke-dasharray="9 7" opacity="0.7"/>
    <rect x="174" y="88" width="94" height="60" rx="16" fill="#B45309" stroke="${C.tinta}" stroke-width="7"/>
    <circle cx="204" cy="118" r="11" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4"/>
    <rect x="36" y="10" width="160" height="40" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="116" y="37" text-anchor="middle" font-size="19" font-weight="900" fill="${C.tinta}">${etiqueta}</text>
  </svg>`;
  return objeto(padre, html, 280, 220, { sombra: 9 });
}

/** Celular con toggles interactivos (Regla 3: Apaga y Alerta). */
export function crearAppMovil(padre, { titulo = 'MI BANCO APP' } = {}) {
  const html = `<svg width="310" height="470" viewBox="0 0 310 470" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="8" width="290" height="454" rx="38" fill="#1E293B" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="26" y="34" width="258" height="402" rx="22" fill="#F8FAFC" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="112" y="18" width="86" height="10" rx="5" fill="#475569"/>
    <rect x="26" y="34" width="258" height="58" rx="18" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="155" y="71" text-anchor="middle" font-size="21" font-weight="900" fill="#FFFFFF">${titulo}</text>
    <g transform="translate(42,112)">
      <rect x="0" y="0" width="226" height="72" rx="16" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
      <text x="14" y="30" font-size="16" font-weight="900" fill="${C.tinta}">COMPRAS</text>
      <text x="14" y="52" font-size="15" font-weight="800" fill="#64748B">ONLINE</text>
      <rect class="tg-bg-0" x="146" y="18" width="66" height="36" rx="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
      <circle class="tg-knob-0" cx="194" cy="36" r="12" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
    </g>
    <g transform="translate(42,198)">
      <rect x="0" y="0" width="226" height="72" rx="16" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
      <text x="14" y="30" font-size="16" font-weight="900" fill="${C.tinta}">PAGOS EN</text>
      <text x="14" y="52" font-size="15" font-weight="800" fill="#64748B">EXTRANJERO</text>
      <rect class="tg-bg-1" x="146" y="18" width="66" height="36" rx="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
      <circle class="tg-knob-1" cx="194" cy="36" r="12" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
    </g>
    <g transform="translate(42,284)">
      <rect x="0" y="0" width="226" height="72" rx="16" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
      <text x="14" y="30" font-size="16" font-weight="900" fill="${C.tinta}">ALERTAS</text>
      <text x="14" y="52" font-size="15" font-weight="800" fill="#64748B">CADA COBRO</text>
      <rect class="tg-bg-2" x="146" y="18" width="66" height="36" rx="18" fill="#CBD5E1" stroke="${C.tinta}" stroke-width="4"/>
      <circle class="tg-knob-2" cx="164" cy="36" r="12" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
    </g>
    <g class="app-notif" opacity="0">
      <rect x="36" y="368" width="238" height="54" rx="14" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="155" y="402" text-anchor="middle" font-size="18" font-weight="900" fill="${C.tinta}">🔔 COBRO -$12.50</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 310, 470, { sombra: 10 });
  obj.ponerToggle = (idx, qOn, colOn = C.verde, colOff = C.rojo) => {
    const bg = obj.el.querySelector(`.tg-bg-${idx}`);
    const knob = obj.el.querySelector(`.tg-knob-${idx}`);
    const q = lim(qOn);
    if (bg) bg.setAttribute('fill', q > 0.5 ? colOn : colOff);
    if (knob) knob.setAttribute('cx', mezcla(164, 194, q).toFixed(1));
  };
  obj.ponerNotif = (q) => {
    const n = obj.el.querySelector('.app-notif');
    if (n) n.setAttribute('opacity', String(lim(q)));
  };
  return obj;
}

/** Sticker temático para Hotel / Auto / Gasolinera (Retenciones). */
export function crearStickerRetencion(padre, { tipo = 'hotel', monto = '$300' } = {}) {
  const titulo = tipo === 'hotel' ? 'HOTEL' : tipo === 'auto' ? 'AUTO' : 'GASOLINA';
  const color = tipo === 'hotel' ? C.violeta : tipo === 'auto' ? C.naranja : C.rojo;
  const icono =
    tipo === 'hotel'
      ? `<rect x="52" y="34" width="76" height="62" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/><rect x="64" y="46" width="16" height="16" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="3"/><rect x="100" y="46" width="16" height="16" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="3"/><rect x="82" y="72" width="16" height="24" fill="${C.tinta}"/>`
      : tipo === 'auto'
        ? `<path d="M40 84 L54 52 H126 L140 84 Z" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/><rect x="34" y="76" width="112" height="24" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/><circle cx="58" cy="100" r="11" fill="${C.tinta}"/><circle cx="122" cy="100" r="11" fill="${C.tinta}"/>`
        : `<rect x="56" y="38" width="52" height="62" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/><rect x="66" y="48" width="32" height="20" rx="4" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3"/><path d="M108 56 H124 V92 A8 8 0 0 0 134 92 V64 L124 50" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>`;
  const html = `<svg width="180" height="210" viewBox="0 0 180 210" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="164" height="194" rx="22" fill="${color}" stroke="${C.tinta}" stroke-width="7"/>
    ${icono}
    <text x="90" y="138" text-anchor="middle" font-size="22" font-weight="900" fill="#FFFFFF">${titulo}</text>
    <rect x="26" y="150" width="128" height="38" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
    <text x="90" y="177" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="22" font-weight="800" fill="${C.tinta}">HOLD ${monto}</text>
  </svg>`;
  return objeto(padre, html, 180, 210, { sombra: 8 });
}

/** Medidor de Historial Crediticio (Score). */
export function crearMedidorScore(padre) {
  const html = `<svg width="420" height="250" viewBox="0 0 420 250" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M40 210 A170 170 0 0 1 380 210" fill="none" stroke="${C.tinta}" stroke-width="40" stroke-linecap="round"/>
    <path d="M40 210 A170 170 0 0 1 140 58" fill="none" stroke="${C.rojo}" stroke-width="26" stroke-linecap="round"/>
    <path d="M150 54 A170 170 0 0 1 270 54" fill="none" stroke="${C.amarillo}" stroke-width="26"/>
    <path d="M280 58 A170 170 0 0 1 380 210" fill="none" stroke="${C.verde}" stroke-width="26" stroke-linecap="round"/>
    <g class="sc-aguja" transform="translate(210,210) rotate(-82)">
      <line x1="0" y1="0" x2="0" y2="-112" stroke="${C.tinta}" stroke-width="14" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="22" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="8"/>
    </g>
    <rect x="78" y="232" width="264" height="50" rx="14" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <text class="sc-val" x="210" y="268" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="32" font-weight="800" fill="${C.tinta}">SIN SCORE</text>
  </svg>`;
  const obj = objeto(padre, html, 420, 250, { sombra: 6 });
  const ag = obj.el.querySelector('.sc-aguja');
  const val = obj.el.querySelector('.sc-val');
  obj.ponerAguja = (q, txt = 'SIN SCORE') => {
    if (ag) ag.setAttribute('transform', `translate(210,210) rotate(${mezcla(-82, 78, lim(q)).toFixed(1)})`);
    if (val) val.textContent = txt;
  };
  return obj;
}

/** Burbuja de comentario social para el cierre viral. */
export function crearBurbujaComentario(padre, { texto = '¡A mí me pasó!', autor = '@usuario', color = '#FFFFFF' } = {}) {
  const html = `<svg width="540" height="128" viewBox="0 0 540 128" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M24 8 H516 A18 18 0 0 1 534 26 V86 A18 18 0 0 1 516 104 H116 L76 124 L86 104 H24 A18 18 0 0 1 6 86 V26 A18 18 0 0 1 24 8 Z" fill="${color}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <circle cx="48" cy="56" r="23" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="48" y="64" text-anchor="middle" font-size="22" font-weight="900" fill="#FFFFFF">?</text>
    <text x="86" y="41" font-size="16" font-weight="900" fill="${C.violeta}">${autor}</text>
    <text x="86" y="75" font-size="20" font-weight="900" fill="${C.tinta}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 540, 128, { sombra: 8 });
}

/** Mini tarjeta/chip de comercio o categoría (Café, Súper, Online, Deuda, etc.). */
export function crearChipGasto(padre, { icono = '☕', texto = 'CAFÉ', color = '#FFFFFF', colorTexto = C.tinta } = {}) {
  const html = `<svg width="184" height="128" viewBox="0 0 184 128" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="172" height="116" rx="20" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="92" y="62" text-anchor="middle" font-size="42">${icono}</text>
    <text x="92" y="102" text-anchor="middle" font-size="20" font-weight="900" fill="${colorTexto}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 184, 128, { sombra: 7 });
}

/** Silueta de atacante / skimmer con haz láser rojo animado. */
export function crearHackerRadar(padre, { etiqueta = 'SKIMMER' } = {}) {
  const html = `<svg width="240" height="230" viewBox="0 0 240 230" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M40 198 C40 132 72 104 120 104 C168 104 200 132 200 198 Z" fill="${C.tinta}" stroke="${C.rojo}" stroke-width="6"/>
    <path d="M62 110 C62 46 86 22 120 22 C154 22 178 46 178 110 Z" fill="${C.tinta}" stroke="${C.rojo}" stroke-width="6"/>
    <rect x="82" y="68" width="76" height="26" rx="10" fill="#1E293B"/>
    <circle cx="104" cy="81" r="7" fill="${C.rojo}"/><circle cx="136" cy="81" r="7" fill="${C.rojo}"/>
    <rect class="hk-haz" x="14" y="138" width="212" height="14" rx="7" fill="${C.rojo}" opacity="0.88"/>
    <rect x="44" y="182" width="152" height="38" rx="11" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="120" y="208" text-anchor="middle" font-size="20" font-weight="900" fill="#FFFFFF">${etiqueta}</text>
  </svg>`;
  const obj = objeto(padre, html, 240, 230, { sombra: 8 });
  const haz = obj.el.querySelector('.hk-haz');
  obj.ponerEscaneo = (q) => {
    if (haz) haz.setAttribute('y', mezcla(115, 168, (Math.sin(q * Math.PI * 2) + 1) * 0.5).toFixed(1));
  };
  return obj;
}

/** Banner de notificación bancaria de fraude en pantalla. */
export function crearNotifAlerta(padre, { hora = '03:14 AM', titulo = 'COMPRA APROBADA', monto = '-$1.200' } = {}) {
  const html = `<svg width="540" height="120" viewBox="0 0 540 120" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="528" height="108" rx="22" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="20" y="20" width="78" height="78" rx="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="59" y="72" text-anchor="middle" font-size="42" font-weight="900" fill="#FFFFFF">!</text>
    <text x="116" y="45" font-size="16" font-weight="800" fill="#64748B">${hora} · ALERTA BANCO</text>
    <text x="116" y="82" font-size="24" font-weight="900" fill="${C.tinta}">${titulo}</text>
    <rect x="372" y="30" width="144" height="58" rx="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="444" y="69" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="28" font-weight="800" fill="#FFFFFF">${monto}</text>
  </svg>`;
  return objeto(padre, html, 540, 120, { sombra: 9 });
}

/** Flecha direccional gruesa con flujo animado para mostrar movimiento de dinero. */
export function crearFlechaFlujo(padre, { color = C.rojo, texto = 'AL INSTANTE', ancho = 260 } = {}) {
  const html = `<svg width="${ancho}" height="74" viewBox="0 0 ${ancho} 74" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M12 22 H${ancho - 56} V8 L${ancho - 10} 37 L${ancho - 56} 66 V52 H12 Z" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <text x="${(ancho - 48) / 2 + 8}" y="44" text-anchor="middle" font-size="18" font-weight="900" fill="${color === C.amarillo || color === C.verde ? C.tinta : '#FFFFFF'}">${texto}</text>
  </svg>`;
  return objeto(padre, html, ancho, 74, { sombra: 6 });
}

/** Cable de conexión que se corta con tijera (Regla 1: Separar cuentas). */
export function crearCableCortado(padre) {
  const html = `<svg width="260" height="120" viewBox="0 0 260 120" style="display:block;overflow:visible">
    <path class="cb-izq" d="M10 60 Q65 40 126 60" fill="none" stroke="${C.rojo}" stroke-width="14" stroke-linecap="round"/>
    <path class="cb-der" d="M134 60 Q195 80 250 60" fill="none" stroke="${C.rojo}" stroke-width="14" stroke-linecap="round"/>
    <g class="cb-corte" opacity="0">
      <line x1="118" y1="30" x2="142" y2="90" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round"/>
      <line x1="142" y1="30" x2="118" y2="90" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="130" cy="60" r="14" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="5"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 260, 120, { sombra: 0 });
  const izq = obj.el.querySelector('.cb-izq');
  const der = obj.el.querySelector('.cb-der');
  const cor = obj.el.querySelector('.cb-corte');
  obj.ponerCorte = (q) => {
    const t = lim(q);
    if (izq) izq.setAttribute('transform', `translate(${(-34 * t).toFixed(1)},${(14 * t).toFixed(1)}) rotate(${(-14 * t).toFixed(1)} 10 60)`);
    if (der) der.setAttribute('transform', `translate(${(34 * t).toFixed(1)},${(14 * t).toFixed(1)}) rotate(${(14 * t).toFixed(1)} 250 60)`);
    if (cor) cor.setAttribute('opacity', String(t > 0.05 ? 1 : 0));
  };
  return obj;
}

/** Avión de papel neo-brutalista para el CTA de compartir. */
export function crearAvionPapel(padre, { color = C.amarillo } = {}) {
  const html = `<svg width="130" height="110" viewBox="0 0 130 110" style="display:block;overflow:visible">
    <polygon points="8,54 122,12 90,98 54,68" fill="${color}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <polyline points="122,12 54,68 48,96 68,78" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
  </svg>`;
  return objeto(padre, html, 130, 110, { sombra: 7 });
}
