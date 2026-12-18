// Catálogo SVG editorial Papel 2D para `cuenta_olvidada` (metáfora EL CAJÓN DEL OLVIDO).
// Trazos gruesos 4–6.5 px en #1A1A1A, paleta cerrada `C`, cero emojis Unicode, determinismo puro (hash01).
import { objeto, C, FUENTE, FUENTE_MONO, lim, mezcla, hash01, SVG_MONEDA, SVG_CHECK, SVG_X } from './cajon.js';

/** Cajón de madera abierto con monedas (480×420). Métodos: abrir(q), polvo(q), sellar(txt, q). */
export function crearCajon(padre, { etiqueta = 'AHORROS', acento = C.madera, conMonedas = true } = {}) {
  const html = `<svg width="480" height="420" viewBox="0 0 480 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Tapa abierta -->
    <g class="cj-tapa">
      <rect x="70" y="58" width="340" height="54" rx="16" fill="${C.madera}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="92" y="74" width="296" height="22" rx="9" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4"/>
    </g>
    <!-- Hueco interior -->
    <ellipse class="cj-hueco" cx="240" cy="128" rx="150" ry="26" fill="${C.tinta}"/>
    <!-- Monedas visibles al abrir -->
    <g class="cj-monedas" opacity="${conMonedas ? 1 : 0}">
      <circle cx="150" cy="118" r="24" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <circle cx="208" cy="106" r="27" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5"/>
      <circle cx="272" cy="104" r="27" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <circle cx="330" cy="118" r="24" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="208" y="114" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.tinta}">$</text>
      <text x="272" y="112" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.tinta}">$</text>
    </g>
    <!-- Cuerpo del cajón -->
    <rect x="62" y="126" width="356" height="216" rx="22" fill="${acento}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="86" y="150" width="308" height="168" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Pomo -->
    <rect x="205" y="196" width="70" height="22" rx="11" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Etiqueta -->
    <rect x="158" y="244" width="164" height="44" rx="12" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="240" y="273" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">${etiqueta}</text>
    <!-- Polvo y telarañas -->
    <g class="cj-polvo" opacity="0" stroke="${C.tinta}" stroke-width="3.5" fill="none" stroke-linecap="round">
      <path d="M82 140 C150 116 210 150 286 128 C330 116 366 134 398 124"/>
      <path d="M92 176 C170 154 250 184 330 160" opacity="0.7"/>
      <path d="M70 70 L118 118 M118 70 L70 118 M94 62 L94 126 M62 94 L126 94"/>
    </g>
    <!-- Sello -->
    <g class="cj-sello" opacity="0" transform="translate(240 332)">
      <rect class="cj-sello-rect" x="-118" y="-30" width="236" height="60" rx="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text class="cj-sello-txt" x="0" y="10" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">SIN USO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 480, 420, { sombra: 8 });
  const tapa = obj.el.querySelector('.cj-tapa');
  const monedas = obj.el.querySelector('.cj-monedas');
  const hueco = obj.el.querySelector('.cj-hueco');
  const polvo = obj.el.querySelector('.cj-polvo');
  const sello = obj.el.querySelector('.cj-sello');
  const selloTxt = obj.el.querySelector('.cj-sello-txt');
  const selloRect = obj.el.querySelector('.cj-sello-rect');
  obj.abrir = (q) => {
    const f = lim(q);
    if (tapa) tapa.setAttribute('transform', `translate(70 112) rotate(${(-26 * f).toFixed(2)} 0 0) translate(-70 -112)`);
    if (monedas) monedas.setAttribute('opacity', (conMonedas ? f : 0).toFixed(3));
    if (hueco) hueco.setAttribute('opacity', mezcla(0.15, 1, f).toFixed(3));
  };
  obj.polvo = (q) => {
    if (polvo) polvo.setAttribute('opacity', lim(q).toFixed(3));
  };
  obj.sellar = (txt, q, color = C.rojo) => {
    const f = lim(q);
    if (selloTxt && txt) selloTxt.textContent = txt;
    if (selloRect && color) selloRect.setAttribute('fill', color);
    if (sello) {
      const sc = 1.25 - 0.25 * f;
      sello.setAttribute('opacity', f.toFixed(3));
      sello.setAttribute('transform', `translate(240 332) rotate(-7) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

/** Silueta de persona con variantes (360×380). Métodos: mover(q), mostrarId(q), entregarLlave(q). */
export function crearSiluetaPersona(padre, { variante = 'marta_caja', nombre = 'MARTA', colorCamisa = C.azul, conMaleta = false } = {}) {
  void conMaleta;
  const esViajero = variante === 'viajero';
  const esFamilia = variante === 'familia';
  const propHtml = esFamilia
    ? `<g class="sp-llave" opacity="0" transform="translate(252 196)">
         <circle cx="0" cy="0" r="15" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
         <circle cx="0" cy="0" r="6" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3"/>
         <rect x="12" y="-4" width="42" height="9" rx="4" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3.5"/>
         <rect x="44" y="5" width="9" height="16" rx="3" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
       </g>
       <g class="sp-nino" transform="translate(228 236)">
         <circle cx="0" cy="-52" r="24" fill="${C.durazno}" stroke="${C.tinta}" stroke-width="5"/>
         <path d="M-22 44 L-14 -26 L14 -26 L22 44 Z" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
       </g>`
    : esViajero
      ? `<g class="sp-maleta" transform="translate(274 232)">
           <rect x="-38" y="-16" width="76" height="92" rx="12" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5.5"/>
           <rect x="-16" y="-34" width="32" height="20" rx="8" fill="none" stroke="${C.tinta}" stroke-width="5"/>
           <line x1="-38" y1="28" x2="38" y2="28" stroke="${C.tinta}" stroke-width="4"/>
         </g>`
      : variante === 'marta_id'
        ? `<g class="sp-id" opacity="0" transform="translate(158 178)">
             <rect x="-66" y="-34" width="132" height="68" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
             <circle cx="-34" cy="-4" r="15" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
             <rect x="-8" y="-18" width="58" height="10" rx="5" fill="${C.papel}"/>
             <rect x="-8" y="0" width="58" height="10" rx="5" fill="${C.papel}" opacity="0.75"/>
             <text x="0" y="28" text-anchor="middle" font-weight="900" font-size="15" fill="${C.blanco}">IDENTIFICACIÓN</text>
           </g>`
        : `<g class="sp-caja" transform="translate(185 214)">
             <rect x="-56" y="-40" width="112" height="80" rx="12" fill="${C.madera}" stroke="${C.tinta}" stroke-width="5.5"/>
             <rect x="-56" y="-40" width="112" height="24" rx="10" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4"/>
             <circle cx="-22" cy="18" r="13" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
             <circle cx="14" cy="18" r="13" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4"/>
           </g>`;
  const html = `<svg width="360" height="380" viewBox="0 0 360 380" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="sp-cuerpo">
      <circle cx="180" cy="74" r="48" fill="${C.durazno}" stroke="${C.tinta}" stroke-width="6"/>
      <path d="M132 66 C138 26 222 26 230 68 C208 50 152 50 132 66 Z" fill="${C.madera}" stroke="${C.tinta}" stroke-width="4"/>
      <path d="M124 132 C124 110 236 110 236 132 L248 252 C248 268 112 268 112 252 Z" fill="${colorCamisa}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M146 266 L138 348 M214 266 L224 348" stroke="${C.tinta}" stroke-width="14" stroke-linecap="round"/>
      <rect x="160" y="144" width="40" height="26" rx="8" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="180" y="214" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">${nombre}</text>
    </g>
    ${propHtml}
  </svg>`;
  const obj = objeto(padre, html, 360, 380, { sombra: 8 });
  const cuerpo = obj.el.querySelector('.sp-cuerpo');
  const idEl = obj.el.querySelector('.sp-id');
  const llave = obj.el.querySelector('.sp-llave');
  obj.mover = (q) => {
    const f = lim(q);
    if (cuerpo) cuerpo.setAttribute('transform', `translate(${mezcla(-24, 24, f).toFixed(1)} 0) rotate(${mezcla(-2, 2, f).toFixed(2)} 180 190)`);
  };
  obj.mostrarId = (q) => {
    const f = lim(q);
    if (idEl) {
      idEl.setAttribute('opacity', f.toFixed(3));
      idEl.setAttribute('transform', `translate(${mezcla(114, 158, f).toFixed(1)} 178) scale(${mezcla(0.7, 1, f).toFixed(3)})`);
    }
  };
  obj.entregarLlave = (q) => {
    const f = lim(q);
    if (llave) {
      llave.setAttribute('opacity', f.toFixed(3));
      llave.setAttribute('transform', `translate(${mezcla(196, 252, f).toFixed(1)} ${mezcla(160, 196, f).toFixed(1)}) rotate(${mezcla(-24, 0, f).toFixed(1)})`);
    }
  };
  return obj;
}

/** Calendario de meses sin movimiento + barra de saldo (540×420). Métodos: pasarHoja(q), sacarMoneda(q, t). */
export function crearCalendarioComision(padre) {
  const hojas = [0, 1, 2].map((i) =>
    `<g class="cal-hoja-${i}" transform="translate(120 ${96 + i * 14})">
       <rect x="0" y="0" width="300" height="216" rx="18" fill="${i === 2 ? C.papel : C.crema}" stroke="${C.tinta}" stroke-width="6"/>
       <rect x="0" y="0" width="300" height="46" rx="16" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
       <text x="150" y="31" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">SIN MOVIMIENTO</text>
       <g stroke="${C.azulPapel}" stroke-width="9" stroke-linecap="round">
         <line x1="28" y1="84" x2="272" y2="84"/><line x1="28" y1="118" x2="272" y2="118"/><line x1="28" y1="152" x2="190" y2="152"/>
       </g>
       <text x="150" y="196" text-anchor="middle" font-weight="900" font-size="20" fill="${C.gris}">AÑO ${i + 1}</text>
     </g>`).join('');
  const html = `<svg width="540" height="420" viewBox="0 0 540 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    ${hojas}
    <!-- Barra de saldo -->
    <rect x="36" y="344" width="468" height="52" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="56" y="377" text-anchor="start" font-weight="900" font-size="21" fill="${C.tinta}">SALDO</text>
    <rect x="168" y="358" width="318" height="24" rx="10" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="4"/>
    <rect class="cal-saldo" x="168" y="358" width="318" height="24" rx="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
    <!-- Moneda que sale -->
    <g class="cal-moneda" transform="translate(486 330)">
      <circle cx="0" cy="0" r="23" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="7" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.tinta}">$</text>
    </g>
    <text class="cal-comision" x="270" y="52" text-anchor="middle" font-weight="900" font-size="23" fill="${C.rojo}" opacity="0">COMISIÓN</text>
  </svg>`;
  const obj = objeto(padre, html, 540, 420, { sombra: 8 });
  const saldo = obj.el.querySelector('.cal-saldo');
  const moneda = obj.el.querySelector('.cal-moneda');
  const comision = obj.el.querySelector('.cal-comision');
  const hojaEls = [0, 1, 2].map((i) => obj.el.querySelector(`.cal-hoja-${i}`));
  obj.pasarHoja = (q) => {
    const f = lim(q);
    hojaEls.forEach((el, i) => {
      if (!el) return;
      const fi = lim(f * 3 - i);
      const dy = (1 - fi) * 26;
      el.setAttribute('transform', `translate(120 ${(96 + i * 14) - dy}) rotate(${(-9 * (1 - fi)).toFixed(2)} 150 108)`);
      el.setAttribute('opacity', mezcla(0.35, 1, fi).toFixed(3));
    });
  };
  obj.sacarMoneda = (q, t = 0) => {
    const f = lim(q);
    if (saldo) saldo.setAttribute('width', mezcla(318, 96, f).toFixed(1));
    if (saldo) saldo.setAttribute('fill', f > 0.5 ? C.rojo : C.verde);
    if (moneda) {
      const x = mezcla(486, 512, f) + Math.sin(t * 7) * 3 * f;
      const y = mezcla(330, 372, f) - Math.sin(f * Math.PI) * 34;
      moneda.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(t * 60 * f).toFixed(1)})`);
      moneda.setAttribute('opacity', (1 - lim((f - 0.85) * 5) * 0.85).toFixed(3));
    }
    if (comision) comision.setAttribute('opacity', lim((f - 0.35) * 2.2).toFixed(3));
  };
  return obj;
}

/** Tres puertas de etapas (580×400). Métodos: abrirPuerta(i, q), pulsarTres(t). */
export function crearTresPuertas(padre) {
  const puerta = (i, x, color, etiqueta) =>
    `<g class="tp-puerta-${i}" transform="translate(${x} 60)">
       <rect x="0" y="0" width="168" height="280" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
       <g class="tp-hoja-${i}">
         <rect x="14" y="16" width="140" height="248" rx="14" fill="${color}" stroke="${C.tinta}" stroke-width="5.5"/>
         <circle cx="84" cy="104" r="32" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
         <text x="84" y="116" text-anchor="middle" font-weight="900" font-size="32" fill="${C.tinta}">${i + 1}</text>
         <rect x="30" y="196" width="108" height="40" rx="11" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
         <text x="84" y="223" text-anchor="middle" font-weight="900" font-size="19" fill="${C.tinta}">${etiqueta}</text>
       </g>
     </g>`;
  const html = `<svg width="580" height="400" viewBox="0 0 580 400" style="display:block;overflow:visible;font-family:${FUENTE}">
    ${puerta(0, 8, C.verde, 'DUERME')}
    ${puerta(1, 206, C.azul, 'GLOBAL')}
    <g class="tp-puerta-2" transform="translate(404 60)">
      <rect x="0" y="0" width="168" height="280" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
      <g class="tp-hoja-2">
        <rect x="14" y="16" width="140" height="248" rx="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5.5"/>
        <circle class="tp-interrog" cx="84" cy="110" r="32" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="84" y="122" text-anchor="middle" font-weight="900" font-size="36" fill="${C.rojo}">?</text>
        <text x="84" y="196" text-anchor="middle" font-weight="900" font-size="30" fill="${C.blanco}">3</text>
        <rect x="24" y="220" width="120" height="36" rx="10" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="84" y="245" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">SIN NADA</text>
      </g>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 580, 400, { sombra: 8 });
  const p3 = obj.el.querySelector('.tp-puerta-2');
  obj.abrirPuerta = (i, q) => {
    const el = obj.el.querySelector(`.tp-hoja-${i}`);
    if (!el) return;
    const f = lim(q);
    el.setAttribute('transform', `translate(${(-14 * f).toFixed(1)} 0) skewY(${(-3 * f).toFixed(2)})`);
  };
  obj.pulsarTres = (t) => {
    if (!p3) return;
    const sc = 1 + 0.055 * Math.sin(t * 6.5);
    p3.setAttribute('transform', `translate(404 60) translate(84 140) scale(${sc.toFixed(3)}) translate(-84 -140)`);
  };
  return obj;
}

/** Tarjeta con candado y telaraña (520×340). Métodos: telarana(q), cerrarCandado(q). */
export function crearTarjetaCandado(padre) {
  const html = `<svg width="520" height="340" viewBox="0 0 520 340" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="24" y="52" width="472" height="230" rx="28" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="48" y="76" width="424" height="182" rx="20" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="76" y="118" text-anchor="start" font-weight="900" font-size="26" fill="${C.tinta}">TU TARJETA</text>
    <rect x="76" y="140" width="72" height="52" rx="10" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4.5"/>
    <line x1="76" y1="166" x2="148" y2="166" stroke="${C.tinta}" stroke-width="3.5"/>
    <text x="76" y="232" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="25" fill="${C.tinta}">•••• 4821</text>
    <text class="tc-limitada" x="400" y="232" text-anchor="middle" font-weight="900" font-size="20" fill="${C.rojo}" opacity="0">LIMITADA</text>
    <!-- Telaraña esquina -->
    <g class="tc-tela" opacity="0" stroke="${C.tinta}" stroke-width="3.5" fill="none" stroke-linecap="round">
      <path d="M496 52 L400 148 M496 52 L436 52 M496 52 L496 108"/>
      <path d="M462 86 C450 98 438 104 424 108 M478 118 C462 128 446 134 430 136" opacity="0.8"/>
      <path d="M496 84 C476 92 460 100 446 110 M468 52 C462 72 452 88 440 102" opacity="0.65"/>
    </g>
    <!-- Candado -->
    <g class="tc-candado" transform="translate(260 196)">
      <path class="tc-grillete" d="M-34 6 L-34 -28 C-34 -56 34 -56 34 -28 L34 6" fill="none" stroke="${C.tinta}" stroke-width="13" stroke-linecap="round"/>
      <rect x="-52" y="0" width="104" height="84" rx="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
      <circle cx="0" cy="36" r="13" fill="${C.tinta}"/>
      <rect x="-6" y="44" width="12" height="22" rx="5" fill="${C.tinta}"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 520, 340, { sombra: 8 });
  const tela = obj.el.querySelector('.tc-tela');
  const candado = obj.el.querySelector('.tc-candado');
  const grillete = obj.el.querySelector('.tc-grillete');
  const limitada = obj.el.querySelector('.tc-limitada');
  obj.telarana = (q) => {
    const f = lim(q);
    if (tela) {
      tela.setAttribute('opacity', f.toFixed(3));
      tela.setAttribute('transform', `translate(496 52) scale(${mezcla(0.4, 1, f).toFixed(3)}) translate(-496 -52)`);
    }
  };
  obj.cerrarCandado = (q) => {
    const f = lim(q);
    if (candado) candado.setAttribute('transform', `translate(260 ${mezcla(168, 196, f).toFixed(1)}) scale(${mezcla(0.8, 1, f).toFixed(3)})`);
    if (grillete) grillete.setAttribute('transform', `rotate(${(-16 * (1 - f)).toFixed(2)} -34 6)`);
    if (limitada) limitada.setAttribute('opacity', lim((f - 0.45) * 2).toFixed(3));
  };
  return obj;
}

/** Cinta hacia la caja CUENTA GLOBAL (580×420). Métodos: rodarCinta(t, q), apilarAlto(q). */
export function crearCintaCuentaGlobal(padre) {
  const monedas = Array.from({ length: 5 }, (_, i) =>
    `<g class="cg-moneda-${i}">
       <circle cx="0" cy="0" r="17" fill="${i % 2 ? C.oroRealce : C.oro}" stroke="${C.tinta}" stroke-width="4"/>
       <text x="0" y="6" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="16" fill="${C.tinta}">$</text>
     </g>`).join('');
  const pila = Array.from({ length: 4 }, (_, i) =>
    `<circle class="cg-pila-${i}" cx="${464 + (i % 2) * 26}" cy="${138 - i * 22}" r="15" fill="${i % 2 ? C.oro : C.oroRealce}" stroke="${C.tinta}" stroke-width="4" opacity="0"/>`).join('');
  const html = `<svg width="580" height="420" viewBox="0 0 580 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Guías cinta -->
    <rect x="22" y="176" width="330" height="46" rx="14" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="32" y="186" width="310" height="26" rx="10" fill="${C.azulPapel}"/>
    <g class="cg-rodillos" stroke="${C.tinta}" stroke-width="4">
      <circle cx="70" cy="199" r="10" fill="${C.papel}"/><circle cx="150" cy="199" r="10" fill="${C.papel}"/>
      <circle cx="230" cy="199" r="10" fill="${C.papel}"/><circle cx="310" cy="199" r="10" fill="${C.papel}"/>
    </g>
    ${monedas}
    <!-- Caja destino -->
    <rect x="392" y="150" width="168" height="170" rx="18" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="392" y="150" width="168" height="50" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="476" y="183" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">CUENTA</text>
    <text x="476" y="238" text-anchor="middle" font-weight="900" font-size="26" fill="${C.tinta}">GLOBAL</text>
    ${pila}
    <!-- Línea TOPE -->
    <g class="cg-tope" opacity="0">
      <line x1="36" y1="96" x2="544" y2="96" stroke="${C.rojo}" stroke-width="5" stroke-dasharray="16 10"/>
      <rect x="36" y="54" width="96" height="36" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="84" y="79" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">TOPE</text>
    </g>
    <text x="187" y="268" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">SALE DE TU CUENTA</text>
    <text class="cg-aviso" x="290" y="42" text-anchor="middle" font-weight="900" font-size="23" fill="${C.azul}" opacity="0">PASA A OTRA CUENTA DEL BANCO</text>
  </svg>`;
  const obj = objeto(padre, html, 580, 420, { sombra: 8 });
  const monedaEls = [0, 1, 2, 3, 4].map((i) => obj.el.querySelector(`.cg-moneda-${i}`));
  const pilaEls = [0, 1, 2, 3].map((i) => obj.el.querySelector(`.cg-pila-${i}`));
  const tope = obj.el.querySelector('.cg-tope');
  const aviso = obj.el.querySelector('.cg-aviso');
  obj.rodarCinta = (t, q = 1) => {
    const f = lim(q);
    monedaEls.forEach((el, i) => {
      if (!el) return;
      const avance = ((hash01(31 + i * 13) * 300 + t * 55 + f * 120) % 300);
      const x = 52 + avance;
      const y = 172 - Math.sin((avance / 300) * Math.PI) * 6;
      el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      el.setAttribute('opacity', (0.35 + 0.65 * f).toFixed(3));
    });
    if (aviso) aviso.setAttribute('opacity', lim((f - 0.55) * 2).toFixed(3));
  };
  obj.apilarAlto = (q) => {
    const f = lim(q);
    pilaEls.forEach((el, i) => {
      if (!el) return;
      el.setAttribute('opacity', lim(f * 4 - i).toFixed(3));
    });
  };
  obj.mostrarTope = (q) => {
    if (tope) tope.setAttribute('opacity', lim(q).toFixed(3));
  };
  return obj;
}

/** Sobre de aviso hacia casa registrada (560×420). Métodos: viajar(q), redireccionar(q), contar90(q). */
export function crearSobreAviso(padre) {
  const html = `<svg width="560" height="420" viewBox="0 0 560 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Banco origen -->
    <rect x="18" y="150" width="110" height="104" rx="14" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="73" y="192" text-anchor="middle" font-weight="900" font-size="19" fill="${C.blanco}">BANCO</text>
    <rect x="48" y="210" width="50" height="26" rx="7" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3.5"/>
    <!-- Ruta punteada -->
    <path d="M140 196 C230 120 330 120 420 196" fill="none" stroke="${C.tinta}" stroke-width="4" stroke-dasharray="12 10" stroke-linecap="round"/>
    <!-- Casa destino -->
    <g transform="translate(466 168)">
      <path d="M-58 30 L0 -34 L58 30 L44 30 L44 86 L-44 86 L-44 30 Z" fill="${C.durazno}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
      <rect x="-16" y="48" width="32" height="38" rx="7" fill="${C.madera}" stroke="${C.tinta}" stroke-width="4.5"/>
    </g>
    <text x="466" y="306" text-anchor="middle" font-weight="900" font-size="19" fill="${C.tinta}">CASA VIEJA</text>
    <!-- Sobre viajero -->
    <g class="sa-sobre" transform="translate(150 196)">
      <rect x="-62" y="-42" width="124" height="84" rx="12" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
      <path d="M-62 -30 L0 16 L62 -30" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="36" cy="22" r="13" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="36" y="30" text-anchor="middle" font-weight="900" font-size="17" fill="${C.blanco}">!</text>
    </g>
    <!-- Contador 90 días -->
    <g class="sa-contador" opacity="0" transform="translate(280 54)">
      <rect x="-112" y="-34" width="224" height="68" rx="18" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="14" text-anchor="middle" font-weight="900" font-size="34" fill="${C.blanco}">90 DÍAS</text>
    </g>
    <g class="sa-interrog" opacity="0" transform="translate(466 96)">
      <circle cx="0" cy="0" r="27" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="11" text-anchor="middle" font-weight="900" font-size="32" fill="${C.blanco}">?</text>
    </g>
    <text class="sa-leyenda" x="280" y="368" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}" opacity="0">AVISO A DATOS REGISTRADOS</text>
  </svg>`;
  const obj = objeto(padre, html, 560, 420, { sombra: 8 });
  const sobre = obj.el.querySelector('.sa-sobre');
  const contador = obj.el.querySelector('.sa-contador');
  const interrog = obj.el.querySelector('.sa-interrog');
  const leyenda = obj.el.querySelector('.sa-leyenda');
  const posicionRuta = (f) => {
    const x = mezcla(150, 442, f);
    const y = mezcla(196, 220, f) - Math.sin(f * Math.PI) * 74;
    return { x, y };
  };
  obj.viajar = (q) => {
    const f = lim(q);
    const { x, y } = posicionRuta(f);
    if (sobre) sobre.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${mezcla(-10, 8, f).toFixed(1)})`);
  };
  obj.redireccionar = (q) => {
    const f = lim(q);
    const { x, y } = posicionRuta(1 - f * 0.55);
    if (sobre) sobre.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${mezcla(8, -18, f).toFixed(1)})`);
    if (interrog) {
      const sc = 1 + 0.16 * Math.sin(f * Math.PI * 2);
      interrog.setAttribute('opacity', lim(f * 1.6).toFixed(3));
      interrog.setAttribute('transform', `translate(466 96) scale(${sc.toFixed(3)})`);
    }
  };
  obj.contar90 = (q) => {
    const f = lim(q);
    if (contador) {
      const sc = mezcla(0.6, 1, f);
      contador.setAttribute('opacity', f.toFixed(3));
      contador.setAttribute('transform', `translate(280 54) scale(${sc.toFixed(3)})`);
    }
    if (leyenda) leyenda.setAttribute('opacity', lim((f - 0.4) * 1.8).toFixed(3));
  };
  return obj;
}

/** Reloj de arena (260×340). Método: caerArena(t). */
export function crearRelojArena(padre) {
  const granos = Array.from({ length: 5 }, (_, i) =>
    `<circle class="ra-grano-${i}" cx="130" cy="190" r="5" fill="${C.oroBorde}"/>`).join('');
  const html = `<svg width="260" height="340" viewBox="0 0 260 340" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="52" y="18" width="156" height="20" rx="9" fill="${C.madera}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="52" y="302" width="156" height="20" rx="9" fill="${C.madera}" stroke="${C.tinta}" stroke-width="5"/>
    <path d="M68 42 L192 42 L158 158 L102 158 Z" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M102 182 L158 182 L196 298 L64 298 Z" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
    <path class="ra-arena-sup" d="M84 66 L176 66 L156 140 L104 140 Z" fill="${C.oro}"/>
    <path class="ra-arena-inf" d="M112 262 L148 262 L176 298 L84 298 Z" fill="${C.oroRealce}"/>
    <line class="ra-chorro" x1="130" y1="164" x2="130" y2="258" stroke="${C.oroBorde}" stroke-width="6" stroke-linecap="round"/>
    ${granos}
    <text x="130" y="336" text-anchor="middle" font-weight="900" font-size="19" fill="${C.tinta}">EL RELOJ SIGUE</text>
  </svg>`;
  const obj = objeto(padre, html, 260, 340, { sombra: 6 });
  const chorro = obj.el.querySelector('.ra-chorro');
  const sup = obj.el.querySelector('.ra-arena-sup');
  const inf = obj.el.querySelector('.ra-arena-inf');
  const granoEls = [0, 1, 2, 3, 4].map((i) => obj.el.querySelector(`.ra-grano-${i}`));
  obj.caerArena = (t) => {
    const ciclo = (t * 0.35) % 1;
    if (chorro) chorro.setAttribute('stroke-width', (5 + 1.6 * Math.sin(t * 9)).toFixed(2));
    if (sup) sup.setAttribute('opacity', (0.75 + 0.25 * Math.sin(t * 3)).toFixed(3));
    if (inf) inf.setAttribute('transform', `translate(130 282) scale(${1 + 0.05 * Math.sin(t * 5)}) translate(-130 -282)`);
    granoEls.forEach((el, i) => {
      if (!el) return;
      const f = ((t * 0.55 + i * 0.2) % 1);
      el.setAttribute('cy', (168 + f * 88).toFixed(1));
      el.setAttribute('opacity', (1 - f * 0.6).toFixed(3));
    });
    void ciclo;
  };
  return obj;
}

/** Puerta de la beneficencia (500×420). Métodos: cerrarPuerta(q), estampar(q). */
export function crearPuertaBeneficencia(padre) {
  const html = `<svg width="500" height="420" viewBox="0 0 500 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Marco -->
    <path d="M96 372 L96 150 C96 84 154 44 250 44 C346 44 404 84 404 150 L404 372" fill="none" stroke="${C.tinta}" stroke-width="14" stroke-linecap="round"/>
    <!-- Hueco oscuro -->
    <rect class="pb-hueco" x="118" y="86" width="264" height="286" rx="20" fill="${C.tinta}"/>
    <!-- Hoja -->
    <g class="pb-hoja">
      <rect x="126" y="94" width="248" height="278" rx="18" fill="${C.madera}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="150" y="120" width="200" height="96" rx="14" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="150" y="238" width="200" height="104" rx="14" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5"/>
      <circle cx="336" cy="242" r="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    </g>
    <!-- Rótulo -->
    <rect x="118" y="10" width="264" height="46" rx="13" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="250" y="41" text-anchor="middle" font-weight="900" font-size="23" fill="${C.blanco}">BENEFICENCIA</text>
    <!-- Sello -->
    <g class="pb-sello" opacity="0" transform="translate(250 240) rotate(-8)">
      <rect x="-138" y="-36" width="276" height="72" rx="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="12" text-anchor="middle" font-weight="900" font-size="31" fill="${C.blanco}">NO REGRESA</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 500, 420, { sombra: 8 });
  const hoja = obj.el.querySelector('.pb-hoja');
  const hueco = obj.el.querySelector('.pb-hueco');
  const sello = obj.el.querySelector('.pb-sello');
  obj.cerrarPuerta = (q) => {
    const f = lim(q);
    if (hoja) hoja.setAttribute('transform', `translate(${mezcla(-58, 0, f).toFixed(1)} 0) skewY(${mezcla(2.4, 0, f).toFixed(2)})`);
    if (hueco) hueco.setAttribute('opacity', mezcla(1, 0.25, f).toFixed(3));
  };
  obj.estampar = (q) => {
    const f = lim(q);
    if (sello) {
      const sc = mezcla(1.35, 1, f);
      sello.setAttribute('opacity', f.toFixed(3));
      sello.setAttribute('transform', `translate(250 240) rotate(-8) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

/** Teléfono que comparte el video (460×420). Método: enviar(q, t). */
export function crearTelefonoCompartir(padre) {
  const html = `<svg width="460" height="420" viewBox="0 0 460 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="52" y="18" width="238" height="384" rx="32" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="68" y="52" width="206" height="316" rx="22" fill="${C.papel}"/>
    <rect x="68" y="52" width="206" height="54" rx="20" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="171" y="87" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">EL CAJÓN</text>
    <rect x="92" y="134" width="158" height="128" rx="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="171" y="192" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">¿CUENTA</text>
    <text x="171" y="220" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">OLVIDADA?</text>
    <circle cx="171" cy="312" r="26" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
    <path d="M158 304 L186 318 L158 332 Z" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Tarjeta que vuela -->
    <g class="tc-carta" opacity="0" transform="translate(290 200)">
      <rect x="-52" y="-38" width="104" height="76" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
      <rect x="-52" y="-38" width="104" height="26" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="0" y="18" text-anchor="middle" font-weight="900" font-size="17" fill="${C.tinta}">MÍRALO</text>
      <path d="M52 -6 L84 6 L52 20 Z" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
    </g>
    <text x="171" y="396" text-anchor="middle" font-weight="900" font-size="19" fill="${C.tinta}">ENVÍALO HOY</text>
  </svg>`;
  const obj = objeto(padre, html, 460, 420, { sombra: 8 });
  const carta = obj.el.querySelector('.tc-carta');
  obj.enviar = (q, t = 0) => {
    const f = lim(q);
    if (carta) {
      const x = mezcla(290, 398, f);
      const y = mezcla(200, 128, f) - Math.sin(f * Math.PI) * 26 + Math.sin(t * 6) * 3 * f;
      carta.setAttribute('opacity', lim(f * 2.4).toFixed(3));
      carta.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${mezcla(-8, 14, f).toFixed(1)})`);
    }
  };
  obj.vibrar = (t, amp = 4) => Math.sin(t * 42) * amp;
  return obj;
}

/** Edificio del gobierno estatal (580×400). Método: transferir(q). */
export function crearEdificioEstatal(padre) {
  const html = `<svg width="580" height="400" viewBox="0 0 580 400" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Banco mini origen -->
    <rect x="14" y="196" width="112" height="96" rx="14" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="70" y="238" text-anchor="middle" font-weight="900" font-size="19" fill="${C.tinta}">BANCO</text>
    <rect x="40" y="256" width="60" height="22" rx="7" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
    <!-- Edificio -->
    <rect x="206" y="92" width="340" height="212" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="206" y="92" width="340" height="54" rx="18" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="376" y="126" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">GOBIERNO ESTATAL</text>
    <g stroke="${C.tinta}" stroke-width="6">
      <line x1="246" y1="164" x2="246" y2="286"/><line x1="316" y1="164" x2="316" y2="286"/>
      <line x1="386" y1="164" x2="386" y2="286"/><line x1="456" y1="164" x2="456" y2="286"/><line x1="516" y1="164" x2="516" y2="286"/>
    </g>
    <rect x="226" y="286" width="320" height="18" rx="8" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>
    <!-- Bandera superior -->
    <line x1="376" y1="92" x2="376" y2="48" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>
    <rect class="ee-bandera" x="382" y="50" width="74" height="34" rx="8" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
    <!-- Caja que cruza -->
    <g class="ee-caja" transform="translate(126 250)">
      <rect x="-30" y="-28" width="60" height="56" rx="10" fill="${C.madera}" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="-30" y="-28" width="60" height="18" rx="8" fill="${C.crema}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="0" y="18" text-anchor="middle" font-weight="900" font-size="17" fill="${C.crema}">$</text>
    </g>
    <!-- Rótulo EE. UU. -->
    <g class="ee-rotulo" opacity="0" transform="translate(376 348)">
      <rect x="-104" y="-26" width="208" height="50" rx="14" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">EN EE. UU.</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 580, 400, { sombra: 8 });
  const caja = obj.el.querySelector('.ee-caja');
  const rotulo = obj.el.querySelector('.ee-rotulo');
  const bandera = obj.el.querySelector('.ee-bandera');
  obj.transferir = (q) => {
    const f = lim(q);
    if (caja) {
      const x = mezcla(126, 376, f);
      const y = mezcla(250, 262, f) - Math.sin(f * Math.PI) * 22;
      caja.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    }
    if (rotulo) rotulo.setAttribute('opacity', lim((f - 0.45) * 2).toFixed(3));
    if (bandera) bandera.setAttribute('transform', `translate(382 50) skewY(${(-4 * f).toFixed(2)}) translate(-382 -50)`);
  };
  return obj;
}

/** Buscador oficial gratuito (560×400). Métodos: escribir(txt, q), mostrarGratis(q). */
export function crearBuscadorGratis(padre, { modo = 'eeuu' } = {}) {
  const tituloBarra = modo === 'latam' ? 'cuentas inactivas' : 'propiedad no reclamada';
  const filas = [0, 1, 2].map((i) =>
    `<g class="bs-fila-${i}" opacity="0.35">
       <rect x="44" y="${168 + i * 56}" width="472" height="42" rx="11" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>
       <circle cx="72" cy="${189 + i * 56}" r="11" fill="${i === 0 ? C.verde : C.azulPapel}" stroke="${C.tinta}" stroke-width="3.5"/>
       <text x="98" y="${196 + i * 56}" text-anchor="start" font-weight="800" font-size="19" fill="${C.tinta}">${['RESULTADO OFICIAL', 'PÁGINA DE TU ESTADO', 'SIN COSTO'][i]}</text>
     </g>`).join('');
  const html = `<svg width="560" height="400" viewBox="0 0 560 400" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="18" y="24" width="524" height="352" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="18" y="24" width="524" height="56" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5.5"/>
    <circle cx="52" cy="52" r="11" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
    <circle cx="86" cy="52" r="11" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
    <circle cx="120" cy="52" r="11" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="300" y="60" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">${modo === 'latam' ? 'WEB DE TU BANCO' : 'PÁGINA OFICIAL'}</text>
    <!-- Barra de búsqueda -->
    <rect x="44" y="100" width="472" height="50" rx="25" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5.5"/>
    <g class="bs-lupa" transform="translate(78 125)">
      <circle cx="0" cy="0" r="13" fill="none" stroke="${C.azul}" stroke-width="6"/>
      <line x1="10" y1="10" x2="24" y2="24" stroke="${C.azul}" stroke-width="7" stroke-linecap="round"/>
    </g>
    <text class="bs-texto" x="116" y="134" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="800" font-size="21" fill="${C.tinta}">${tituloBarra}</text>
    ${filas}
    <!-- Sello gratis -->
    <g class="bs-gratis" opacity="0" transform="translate(412 318) rotate(-8)">
      <rect x="-96" y="-32" width="192" height="64" rx="15" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="11" text-anchor="middle" font-weight="900" font-size="28" fill="${C.blanco}">GRATIS</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 560, 400, { sombra: 8 });
  const textoEl = obj.el.querySelector('.bs-texto');
  const lupa = obj.el.querySelector('.bs-lupa');
  const gratis = obj.el.querySelector('.bs-gratis');
  const filaEls = [0, 1, 2].map((i) => obj.el.querySelector(`.bs-fila-${i}`));
  obj.escribir = (txt, q) => {
    const f = lim(q);
    const completo = String(txt || tituloBarra);
    const visible = completo.slice(0, Math.max(1, Math.round(completo.length * f)));
    if (textoEl) textoEl.textContent = f >= 0.98 ? completo : `${visible}|`;
    if (lupa) lupa.setAttribute('transform', `translate(${mezcla(64, 96, f).toFixed(1)} 125)`);
    filaEls.forEach((el, i) => {
      if (el) el.setAttribute('opacity', mezcla(0.35, 1, lim(f * 1.6 - i * 0.28)).toFixed(3));
    });
  };
  obj.mostrarGratis = (q) => {
    const f = lim(q);
    if (gratis) {
      const sc = mezcla(1.3, 1, f);
      gratis.setAttribute('opacity', f.toFixed(3));
      gratis.setAttribute('transform', `translate(412 318) rotate(-8) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

/** Tablero de 4 pasos (580×420). Métodos: activarPaso(n, q), completar(q). */
export function crearTableroPasos(padre, { titulo = '4 PASOS' } = {}) {
  const pasos = [
    { n: 1, nombre: 'LISTA', color: C.azul },
    { n: 2, nombre: 'MUEVE', color: C.verde },
    { n: 3, nombre: 'DATOS', color: C.azul },
    { n: 4, nombre: 'FAMILIA', color: C.verde },
  ];
  const casillas = pasos.map((p, i) => {
    const x = 24 + (i % 2) * 272;
    const y = 118 + Math.floor(i / 2) * 138;
    return `<g class="tp-caso-${p.n}" transform="translate(${x} ${y})">
      <rect class="tp-fondo-${p.n}" x="0" y="0" width="256" height="118" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
      <circle cx="44" cy="59" r="30" fill="${p.color}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="44" y="70" text-anchor="middle" font-weight="900" font-size="30" fill="${C.blanco}">${p.n}</text>
      <text x="92" y="52" text-anchor="start" font-weight="900" font-size="23" fill="${C.tinta}">${p.nombre}</text>
      <text class="tp-sub-${p.n}" x="92" y="84" text-anchor="start" font-weight="800" font-size="17" fill="${C.gris}">PASO ${p.n} DE 4</text>
      <g class="tp-check-${p.n}" opacity="0" transform="translate(216 30)">
        <circle cx="0" cy="0" r="17" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
        <path d="M-8 1 L-2 8 L10 -7" fill="none" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>`;
  }).join('');
  const html = `<svg width="580" height="420" viewBox="0 0 580 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="14" width="552" height="392" rx="24" fill="${C.crema}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="14" y="14" width="552" height="76" rx="22" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="290" y="63" text-anchor="middle" font-weight="900" font-size="34" fill="${C.blanco}">${titulo}</text>
    ${casillas}
    <g class="tp-final" opacity="0" transform="translate(290 384)">
      <rect x="-150" y="-22" width="300" height="42" rx="21" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="7" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">EMPIEZAN HOY</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 580, 420, { sombra: 8 });
  const finalEl = obj.el.querySelector('.tp-final');
  obj.activarPaso = (n, q) => {
    const f = lim(q);
    const fondo = obj.el.querySelector(`.tp-fondo-${n}`);
    const check = obj.el.querySelector(`.tp-check-${n}`);
    const sub = obj.el.querySelector(`.tp-sub-${n}`);
    if (fondo) fondo.setAttribute('fill', f > 0.45 ? C.oroRealce : C.papel);
    if (check) {
      const sc = mezcla(0.5, 1, f);
      check.setAttribute('opacity', f.toFixed(3));
      check.setAttribute('transform', `translate(216 30) scale(${sc.toFixed(3)})`);
    }
    if (sub) sub.setAttribute('fill', f > 0.45 ? C.verde : C.gris);
    if (sub) sub.textContent = f > 0.45 ? 'LISTO' : `PASO ${n} DE 4`;
  };
  obj.completar = (q) => {
    const f = lim(q);
    if (finalEl) {
      const sc = 1 + 0.05 * Math.sin(f * Math.PI * 6);
      finalEl.setAttribute('opacity', f.toFixed(3));
      finalEl.setAttribute('transform', `translate(290 384) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

/** Tarjeta resumen guardable del cierre (580×440). Métodos: revelar(q), latirCierre(t). */
export function crearTarjetaResumen(padre) {
  const filasEtapas = ['1 · SE DUERME', '2 · CUENTA GLOBAL', '3 · YA NO REGRESA'];
  const filasPasos = ['1 · HAZ LA LISTA', '2 · HAZ UN MOVIMIENTO', '3 · ACTUALIZA TUS DATOS', '4 · NOMBRA BENEFICIARIOS'];
  const fila = (txt, i, color) =>
    `<g class="tr-fila-${i}" opacity="0">
       <rect x="36" y="0" width="508" height="34" rx="11" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
       <circle cx="62" cy="17" r="10" fill="${color}" stroke="${C.tinta}" stroke-width="3.5"/>
       <text x="88" y="24" text-anchor="start" font-weight="900" font-size="20" fill="${C.tinta}">${txt}</text>
     </g>`;
  const etapasHtml = filasEtapas.map((txt, i) => `<g transform="translate(0 ${96 + i * 40})">${fila(txt, i, C.rojo)}</g>`).join('');
  const pasosHtml = filasPasos.map((txt, i) => `<g transform="translate(0 ${236 + i * 40})">${fila(txt, 3 + i, C.verde)}</g>`).join('');
  const html = `<svg width="580" height="440" viewBox="0 0 580 440" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="12" y="12" width="556" height="416" rx="24" fill="${C.crema}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="12" y="12" width="556" height="64" rx="22" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="290" y="54" text-anchor="middle" font-weight="900" font-size="29" fill="${C.tinta}">REVISA HOY</text>
    <text x="36" y="90" text-anchor="start" font-weight="900" font-size="18" fill="${C.rojo}">LAS 3 ETAPAS</text>
    ${etapasHtml}
    <text x="36" y="228" text-anchor="start" font-weight="900" font-size="18" fill="${C.verde}">LOS 4 PASOS</text>
    ${pasosHtml}
    <line x1="36" y1="400" x2="544" y2="400" stroke="${C.tinta}" stroke-width="3" opacity="0.5"/>
    <text x="290" y="418" text-anchor="middle" font-weight="700" font-size="16" fill="${C.gris}">Informativo, no es asesoría legal ni financiera</text>
    <g class="tr-corazon" transform="translate(290 44)">
      <circle cx="252" cy="0" r="17" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
      <path d="M244 -3 L250 4 L261 -9" fill="none" stroke="${C.blanco}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 580, 440, { sombra: 8 });
  const filaEls = [0, 1, 2, 3, 4, 5, 6].map((i) => obj.el.querySelector(`.tr-fila-${i}`));
  const corazon = obj.el.querySelector('.tr-corazon');
  obj.revelar = (q) => {
    const f = lim(q);
    filaEls.forEach((el, i) => {
      if (!el) return;
      const fi = lim(f * 7 - i * 0.9);
      el.setAttribute('opacity', fi.toFixed(3));
    });
  };
  obj.latirCierre = (t) => {
    if (corazon) corazon.setAttribute('transform', `translate(290 44) scale(${1 + 0.1 * Math.sin(t * 5)})`);
  };
  return obj;
}

/** Sello estampable de goma (260×88). Nombre sin prefijo `crear` (genérico de apoyo). */
export function etiquetaSello(padre, { texto = 'EJEMPLO', color = C.rojo, colorTexto = C.blanco } = {}) {
  const html = `<svg width="260" height="88" viewBox="0 0 260 88" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="244" height="72" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="16" y="16" width="228" height="56" rx="10" fill="none" stroke="${colorTexto}" stroke-width="3" stroke-dasharray="10 6" opacity="0.85"/>
    <text x="130" y="54" text-anchor="middle" font-weight="900" font-size="26" fill="${colorTexto}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 260, 88, { sombra: 6 });
}

/** Cápsula editorial de nota (genérico de apoyo). */
export function notaBanda(padre, { texto = 'DATO', fondo = C.azul, color = C.blanco, ancho = 240 } = {}) {
  const html = `<svg width="${ancho}" height="78" viewBox="0 0 ${ancho} 78" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="8" width="${ancho - 12}" height="62" rx="31" fill="${fondo}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect x="14" y="15" width="${ancho - 28}" height="48" rx="24" fill="none" stroke="${color}" stroke-width="2.5" opacity="0.55"/>
    <text x="${Math.round(ancho / 2)}" y="48" text-anchor="middle" font-weight="900" font-size="22" fill="${color}">${texto}</text>
  </svg>`;
  return objeto(padre, html, ancho, 78, { sombra: 5 });
}

/** Partículas deterministas de acento para capas.frente (nombre en IGNORAR_PROPS de lint_beats). */
export function crearParticulas(padre, { n = 6, semilla = 1, tipo = 'destello', color = C.oroRealce } = {}) {
  const items = Array.from({ length: n }, (_, i) => {
    const tam = 26 + Math.round(hash01(semilla * 41 + i * 19) * 14);
    const svg = tipo === 'moneda'
      ? SVG_MONEDA(tam)
      : tipo === 'check'
        ? SVG_CHECK(color, tam)
        : tipo === 'x'
          ? SVG_X(color, tam)
          : `<svg width="${tam}" height="${tam}" viewBox="0 0 32 32" style="display:block;overflow:visible">
              <path d="M16 2 L20 12 L30 16 L20 20 L16 30 L12 20 L2 16 L12 12 Z" fill="${color}" stroke="${C.tinta}" stroke-width="3.2" stroke-linejoin="round"/>
            </svg>`;
    const obj = objeto(padre, svg, tam, tam, { sombra: 2 });
    return {
      obj,
      rx: hash01(semilla * 17 + i * 29),
      ry: hash01(semilla * 23 + i * 11),
      vel: 0.72 + hash01(semilla * 31 + i * 13) * 0.65,
      rot: (i % 2 ? 1 : -1) * (35 + hash01(semilla + i * 7) * 55),
    };
  });
  return {
    actualizar(t, { xMin = 70, xMax = 650, yMin = 350, alto = 460, vel = 105, op = 0.85 } = {}) {
      items.forEach((it, idx) => {
        const y = yMin + ((it.ry * alto + t * vel * it.vel) % alto);
        const x = xMin + it.rx * (xMax - xMin) + Math.sin(t * 2.1 + idx) * 16;
        it.obj.poner({ x, y, r: t * it.rot, op });
      });
    },
  };
}
