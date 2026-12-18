// Catálogo SVG editorial Papel 2D para `cuenta_olvidada_v2` (metáfora EL RELOJ).
// Trazos gruesos 4–6.5 px en #1A1A1A, paleta cerrada `C`, cero emojis Unicode, determinismo puro (hash01).
import { objeto, C, FUENTE, FUENTE_MONO, lim, mezcla, hash01, SVG_MONEDA, SVG_CHECK, SVG_X } from './reloj.js';

/** Reloj de pared de papel gigante (440×450). Manecillas avanzan o regresan a 0 según ángulo. */
export function crearRelojGigante(padre, {
  etiqueta = 'EL RELOJ',
  colorAro = C.ambar,
  mostrarMeta = true,
} = {}) {
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const x1 = 220 + Math.sin(a) * 144;
    const y1 = 236 - Math.cos(a) * 144;
    const x2 = 220 + Math.sin(a) * (i % 3 === 0 ? 122 : 132);
    const y2 = 236 - Math.cos(a) * (i % 3 === 0 ? 122 : 132);
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${C.tinta}" stroke-width="${i % 3 === 0 ? 6 : 3.5}" stroke-linecap="round"/>`;
  }).join('');

  const html = `<svg width="440" height="450" viewBox="0 0 440 450" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Campanas superiores -->
    <path d="M92 92 A52 52 0 0 1 162 56 Z" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M348 92 A52 52 0 0 0 278 56 Z" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="206" y="34" width="28" height="24" rx="8" fill="${C.tinta}"/>
    <rect x="186" y="16" width="68" height="22" rx="11" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
    <!-- Patas inferiores -->
    <line x1="120" y1="382" x2="94" y2="428" stroke="${C.tinta}" stroke-width="11" stroke-linecap="round"/>
    <line x1="320" y1="382" x2="346" y2="428" stroke="${C.tinta}" stroke-width="11" stroke-linecap="round"/>
    <!-- Cuerpo reloj -->
    <circle class="rg-aro" cx="220" cy="236" r="184" fill="${colorAro}" stroke="${C.tinta}" stroke-width="7"/>
    <circle class="rg-cara" cx="220" cy="236" r="156" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
    ${ticks}
    <!-- Arco de tiempo recorrido -->
    <circle class="rg-arco" cx="220" cy="236" r="102" fill="none" stroke="${C.rojo}" stroke-width="20" stroke-dasharray="641" stroke-dashoffset="641" transform="rotate(-90 220 236)" opacity="0.24"/>
    <!-- CERO arriba / DINERO a las 6 -->
    <rect x="178" y="100" width="84" height="32" rx="10" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="3.5"/>
    <text x="220" y="123" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.verde}">00:00</text>
    ${mostrarMeta ? `<g class="rg-meta">
      <rect x="150" y="328" width="140" height="36" rx="12" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="220" y="353" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.tinta}">TU DINERO</text>
    </g>` : ''}
    <!-- Manecilla horaria y minutero -->
    <g class="rg-man1" transform="translate(220 236) rotate(0)">
      <line x1="0" y1="14" x2="0" y2="-92" stroke="${C.tinta}" stroke-width="11" stroke-linecap="round"/>
    </g>
    <g class="rg-man2" transform="translate(220 236) rotate(0)">
      <line x1="0" y1="18" x2="0" y2="-126" stroke="${C.rojo}" stroke-width="7" stroke-linecap="round"/>
    </g>
    <circle cx="220" cy="236" r="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Rótulo frontal -->
    <g class="rg-badge" transform="translate(220 420)">
      <rect x="-112" y="-22" width="224" height="44" rx="14" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="4"/>
      <text class="rg-badge-txt" x="0" y="8" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">${etiqueta}</text>
    </g>
  </svg>`;

  const obj = objeto(padre, html, 440, 450, { sombra: 8 });
  const aro = obj.el.querySelector('.rg-aro');
  const arco = obj.el.querySelector('.rg-arco');
  const man1 = obj.el.querySelector('.rg-man1');
  const man2 = obj.el.querySelector('.rg-man2');
  const badgeTxt = obj.el.querySelector('.rg-badge-txt');

  obj.actualizar = ({ ang1 = 0, ang2 = 0, progresoArco = 0, color = null, textoBadge = null } = {}) => {
    if (aro && color) aro.setAttribute('fill', color);
    if (man1) man1.setAttribute('transform', `translate(220 236) rotate(${ang1.toFixed(1)})`);
    if (man2) man2.setAttribute('transform', `translate(220 236) rotate(${ang2.toFixed(1)})`);
    if (arco) {
      const dash = 641 - lim(progresoArco) * 641;
      arco.setAttribute('stroke-dashoffset', dash.toFixed(1));
    }
    if (badgeTxt && textoBadge) badgeTxt.textContent = textoBadge;
  };
  return obj;
}

/** Caja de oficina + tarjeta de sueldo que queda atrás en B01 (540×380). Legible desde frame 0. */
export function crearCajaOficina(padre) {
  const html = `<svg width="540" height="380" viewBox="0 0 540 380" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Tarjeta sueldo saliendo -->
    <g class="co-tarj" transform="translate(270 118) rotate(-4)">
      <rect x="-175" y="-92" width="350" height="184" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="-175" y="-56" width="350" height="34" fill="${C.tinta}" opacity="0.22"/>
      <rect x="-148" y="-40" width="52" height="34" rx="8" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="-82" y="-14" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="26" fill="${C.blanco}">CUENTA SUELDO</text>
      <text x="0" y="34" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="18" fill="${C.oroRealce}">SUELDO ANTIGUO · EJEMPLO</text>
    </g>
    <!-- Caja de mudanza de oficina -->
    <g transform="translate(270 258)">
      <path d="M-210 -64 L210 -64 L190 96 L-190 96 Z" fill="${C.crema}" stroke="${C.tinta}" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M-210 -64 L-160 -98 L160 -98 L210 -64 Z" fill="${C.arena}" stroke="${C.tinta}" stroke-width="6.5" stroke-linejoin="round"/>
      <!-- Etiqueta grande -->
      <rect x="-136" y="-26" width="272" height="68" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="14" text-anchor="middle" font-weight="900" font-size="26" fill="${C.tinta}">CAJA DE OFICINA</text>
      <text x="0" y="70" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.gris}">SE QUEDA AHÍ</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 540, 380, { sombra: 8 });
  const tarj = obj.el.querySelector('.co-tarj');
  obj.actualizar = ({ qSueldo = 0, t = 0 } = {}) => {
    if (tarj) {
      const y = mezcla(132, 92, qSueldo) + Math.sin(t * 2.2) * 3;
      const r = -4 + Math.sin(t * 1.5) * 1.5;
      tarj.setAttribute('transform', `translate(270 ${y.toFixed(1)}) rotate(${r.toFixed(2)})`);
    }
  };
  return obj;
}

/** Chips mito tachados para B02 (540×170). */
export function crearChipsMito(padre) {
  const html = `<svg width="540" height="170" viewBox="0 0 540 170" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="cm-a" transform="translate(144 85)">
      <rect x="-126" y="-44" width="252" height="88" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="10" text-anchor="middle" font-weight="900" font-size="25" fill="${C.tinta}">MALA SUERTE</text>
      <g class="cm-xa" opacity="0">
        <line x1="-106" y1="-26" x2="106" y2="26" stroke="${C.rojo}" stroke-width="10" stroke-linecap="round"/>
        <line x1="-106" y1="26" x2="106" y2="-26" stroke="${C.rojo}" stroke-width="10" stroke-linecap="round"/>
      </g>
    </g>
    <g class="cm-b" transform="translate(396 85)">
      <rect x="-126" y="-44" width="252" height="88" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="10" text-anchor="middle" font-weight="900" font-size="25" fill="${C.tinta}">ERROR SISTEMA</text>
      <g class="cm-xb" opacity="0">
        <line x1="-106" y1="-26" x2="106" y2="26" stroke="${C.rojo}" stroke-width="10" stroke-linecap="round"/>
        <line x1="-106" y1="26" x2="106" y2="-26" stroke="${C.rojo}" stroke-width="10" stroke-linecap="round"/>
      </g>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 540, 170, { sombra: 6 });
  const xa = obj.el.querySelector('.cm-xa');
  const xb = obj.el.querySelector('.cm-xb');
  obj.actualizar = ({ qXa = 0, qXb = 0 } = {}) => {
    if (xa) xa.setAttribute('opacity', lim(qXa).toFixed(3));
    if (xb) xb.setAttribute('opacity', lim(qXb).toFixed(3));
  };
  return obj;
}

/** Cajón de banco que se entreabre despacio en B03 (540×450). */
export function crearCajonBanco(padre) {
  const html = `<svg width="540" height="450" viewBox="0 0 540 450" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Gabinete trasero -->
    <rect x="40" y="24" width="460" height="348" rx="26" fill="${C.azul}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="64" y="46" width="412" height="64" rx="14" fill="${C.tinta}" opacity="0.22"/>
    <text x="270" y="87" text-anchor="middle" font-weight="900" font-size="27" fill="${C.blanco}">ARCHIVO DEL BANCO</text>
    <!-- Interior oscuro cuando se abre -->
    <rect x="66" y="122" width="408" height="236" rx="18" fill="${C.tinta}"/>
    <!-- Expediente interior -->
    <g class="cb-exp" transform="translate(270 174)">
      <rect x="-158" y="-42" width="316" height="84" rx="14" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="-6" text-anchor="middle" font-weight="900" font-size="22" fill="${C.rojo}">EXPLICACIÓN LENTA</text>
      <text x="0" y="24" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.tinta}">PLAZO QUE CORRE</text>
    </g>
    <!-- Frente del cajón deslizable -->
    <g class="cb-frente" transform="translate(0 0)">
      <rect x="52" y="126" width="436" height="154" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="122" y="150" width="296" height="46" rx="12" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="270" y="182" text-anchor="middle" font-weight="900" font-size="23" fill="${C.tinta}">CUENTA BANCARIA</text>
      <!-- Manija -->
      <rect x="206" y="218" width="128" height="26" rx="13" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    </g>
    <!-- Sello inferior fuera del recorrido del cajón -->
    <g class="cb-sello" opacity="0" transform="translate(270 416)">
      <rect x="-176" y="-26" width="352" height="52" rx="15" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">NO ES DE UN DÍA A OTRO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 540, 450, { sombra: 8 });
  const frente = obj.el.querySelector('.cb-frente');
  const exp = obj.el.querySelector('.cb-exp');
  const sello = obj.el.querySelector('.cb-sello');
  obj.actualizar = ({ qAbrir = 0, qSello = 0 } = {}) => {
    const f = lim(qAbrir);
    if (frente) frente.setAttribute('transform', `translate(0 ${(f * 96).toFixed(1)})`);
    if (exp) exp.setAttribute('transform', `translate(270 ${(182 - f * 12).toFixed(1)})`);
    if (sello) sello.setAttribute('opacity', lim(qSello).toFixed(3));
  };
  return obj;
}

/** Moneda de comisión rechazada + chip movimiento tuyo en B04 (560×160). */
export function crearMonedaComision(padre) {
  const html = `<svg width="560" height="160" viewBox="0 0 560 160" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Chip movimiento tuyo -->
    <g class="mc-ok" transform="translate(142 80)">
      <rect x="-128" y="-52" width="256" height="104" rx="20" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="5.5"/>
      <g transform="translate(-88 -15)">${SVG_CHECK(C.verde, 30)}</g>
      <text x="18" y="-4" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">MOVIMIENTO</text>
      <text x="18" y="24" text-anchor="middle" font-weight="900" font-size="21" fill="${C.verde}">VUELVE A 0</text>
    </g>
    <!-- Moneda comisión rechazada -->
    <g class="mc-com" transform="translate(418 80)">
      <rect x="-128" y="-52" width="256" height="104" rx="20" fill="${C.durazno}" stroke="${C.tinta}" stroke-width="5.5"/>
      <g transform="translate(-108 -18)">${SVG_MONEDA(36)}</g>
      <text x="20" y="-4" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">COMISIÓN</text>
      <text x="20" y="24" text-anchor="middle" font-weight="900" font-size="21" fill="${C.rojo}">NO CUENTA</text>
      <g class="mc-x" opacity="0" transform="translate(-104 -18)">${SVG_X(C.rojo, 38)}</g>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 560, 160, { sombra: 6 });
  const xEl = obj.el.querySelector('.mc-x');
  const com = obj.el.querySelector('.mc-com');
  obj.actualizar = ({ qX = 0, rebote = 0 } = {}) => {
    if (xEl) xEl.setAttribute('opacity', lim(qX).toFixed(3));
    if (com) com.setAttribute('transform', `translate(${(418 + rebote).toFixed(1)} 80)`);
  };
  return obj;
}

/** Tarjeta bancaria marcada como INACTIVA + aviso sucursal en B05 (540×390). */
export function crearTarjetaInactiva(padre) {
  const html = `<svg width="540" height="390" viewBox="0 0 540 390" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Tarjeta -->
    <rect class="ti-card" x="45" y="20" width="450" height="252" rx="28" fill="${C.azul}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="45" y="72" width="450" height="44" fill="${C.tinta}" opacity="0.25"/>
    <rect x="82" y="142" width="66" height="46" rx="10" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="172" y="168" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.blanco}">TU BANCO</text>
    <text x="172" y="204" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.azulClaro}">•••• •••• 4820</text>
    <!-- Sello INACTIVA -->
    <g class="ti-sello" opacity="0" transform="translate(270 146) rotate(-8)">
      <rect x="-150" y="-44" width="300" height="88" rx="18" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="0" y="13" text-anchor="middle" font-weight="900" font-size="40" fill="${C.blanco}">INACTIVA</text>
    </g>
    <!-- Candado y chip sucursal -->
    <g class="ti-suc" opacity="0" transform="translate(270 330)">
      <rect x="-200" y="-36" width="400" height="72" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
      <rect x="-184" y="-12" width="32" height="28" rx="6" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="3.5"/>
      <path d="M-178 -12 V-22 A10 10 0 0 1 -158 -22 V-12" fill="none" stroke="${C.tinta}" stroke-width="4"/>
      <text x="24" y="8" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">LIMITADA · IR A SUCURSAL</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 540, 390, { sombra: 8 });
  const card = obj.el.querySelector('.ti-card');
  const sello = obj.el.querySelector('.ti-sello');
  const suc = obj.el.querySelector('.ti-suc');
  obj.actualizar = ({ qSello = 0, qSuc = 0 } = {}) => {
    const fs = lim(qSello);
    if (card) card.setAttribute('fill', fs > 0.45 ? C.gris : C.azul);
    if (sello) {
      const sc = mezcla(1.32, 1.0, fs);
      sello.setAttribute('opacity', fs.toFixed(3));
      sello.setAttribute('transform', `translate(270 146) rotate(-8) scale(${sc.toFixed(3)})`);
    }
    if (suc) suc.setAttribute('opacity', lim(qSuc).toFixed(3));
  };
  return obj;
}

/** Saldo saliendo de tu cuenta hacia CUENTA GLOBAL del banco en B06 (580×410). */
export function crearFlujoCuentaGlobal(padre) {
  const html = `<svg width="580" height="410" viewBox="0 0 580 410" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Tu cuenta (izq) -->
    <rect x="20" y="64" width="206" height="218" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="20" y="64" width="206" height="52" rx="18" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="123" y="98" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">TU CUENTA</text>
    <text x="123" y="164" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${C.tinta}">3 AÑOS</text>
    <text class="fg-saldo" x="123" y="216" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.verde}">TU SALDO</text>
    <!-- Flecha -->
    <path d="M236 174 H318" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round"/>
    <path d="M302 154 L328 174 L302 194" fill="none" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Moneda viajando -->
    <g class="fg-moneda" transform="translate(123 174)">${SVG_MONEDA(48)}</g>
    <!-- Cuenta global (der) -->
    <rect x="336" y="48" width="224" height="248" rx="24" fill="${C.crema}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="336" y="48" width="224" height="60" rx="20" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="448" y="86" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">CUENTA GLOBAL</text>
    <rect x="366" y="132" width="164" height="84" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="448" y="168" text-anchor="middle" font-weight="900" font-size="22" fill="${C.azul}">DEL BANCO</text>
    <text class="fg-recibido" x="448" y="198" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.rojo}">SALDO AQUÍ</text>
    <!-- Sello abajo -->
    <g class="fg-tuyo" opacity="0" transform="translate(290 354)">
      <rect x="-220" y="-32" width="440" height="64" rx="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">SIGUE SIENDO TUYO · OTRA CAJA</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 580, 410, { sombra: 8 });
  const moneda = obj.el.querySelector('.fg-moneda');
  const saldo = obj.el.querySelector('.fg-saldo');
  const tuyo = obj.el.querySelector('.fg-tuyo');
  obj.actualizar = ({ qViaje = 0, qTuyo = 0 } = {}) => {
    const f = lim(qViaje);
    if (moneda) {
      const mx = mezcla(102, 424, f);
      const my = 150 - Math.sin(f * Math.PI) * 58;
      moneda.setAttribute('transform', `translate(${mx.toFixed(1)} ${my.toFixed(1)})`);
      moneda.setAttribute('opacity', f > 0.02 && f < 0.98 ? '1' : '0.25');
    }
    if (saldo) saldo.textContent = f > 0.65 ? '$0 AQUÍ' : 'TU SALDO';
    if (tuyo) tuyo.setAttribute('opacity', lim(qTuyo).toFixed(3));
  };
  return obj;
}

/** Sobre de aviso 90 días que llega a casa vacía / domicilio registrado en B07 (560×436). */
export function crearAvisoDomicilio(padre) {
  const html = `<svg width="560" height="436" viewBox="0 0 560 436" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Casa vacía (der) -->
    <g transform="translate(396 184)">
      <polygon points="-118,-28 0,-114 118,-28" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6.5" stroke-linejoin="round"/>
      <rect x="-98" y="-28" width="196" height="144" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="-32" y="30" width="64" height="86" rx="8" fill="${C.gris}" stroke="${C.tinta}" stroke-width="5"/>
      <!-- Telaraña en esquina -->
      <path d="M-98 -28 L-44 -28 M-98 -28 L-58 8 M-98 -28 L-98 24" stroke="${C.gris}" stroke-width="3" opacity="0.7"/>
      <rect x="-134" y="128" width="268" height="36" rx="10" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="0" y="152" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">DOMICILIO REGISTRADO</text>
    </g>
    <!-- Contador 90 DÍAS -->
    <g class="ad-cont" transform="translate(154 94)">
      <rect x="-126" y="-44" width="252" height="88" rx="20" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="6"/>
      <text class="ad-num" x="0" y="14" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="44" fill="${C.rojo}">90 DÍAS</text>
    </g>
    <!-- Sobre viajero -->
    <g class="ad-sobre" transform="translate(154 236)">
      <rect x="-108" y="-64" width="216" height="128" rx="18" fill="${C.crema}" stroke="${C.tinta}" stroke-width="6"/>
      <polyline points="-104,-58 0,12 104,-58" fill="none" stroke="${C.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
      <rect x="-76" y="18" width="152" height="30" rx="8" fill="${C.rojo}"/>
      <text x="0" y="40" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">AVISO PREVIO</text>
    </g>
    <!-- Sello abajo -->
    <g class="ad-sello" opacity="0" transform="translate(280 398)">
      <rect x="-184" y="-26" width="368" height="52" rx="15" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">SI TE MUDASTE, NO LO VES</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 560, 436, { sombra: 8 });
  const sobre = obj.el.querySelector('.ad-sobre');
  const num = obj.el.querySelector('.ad-num');
  const sello = obj.el.querySelector('.ad-sello');
  obj.actualizar = ({ qAviso = 0, qSello = 0, dias = 90 } = {}) => {
    const f = lim(qAviso);
    if (sobre) {
      const sx = mezcla(154, 290, f);
      const sy = 242 - Math.sin(f * Math.PI) * 28;
      sobre.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${mezcla(-6, 4, f).toFixed(1)})`);
    }
    if (num) num.textContent = `${Math.max(0, Math.round(dias))} DÍAS`;
    if (sello) sello.setAttribute('opacity', lim(qSello).toFixed(3));
  };
  return obj;
}

/** Puerta BENEFICENCIA que se cierra en B08 (560×430). Plano héroe quieto >= 2 s. */
export function crearPuertaBeneficencia(padre) {
  const html = `<svg width="560" height="430" viewBox="0 0 560 430" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Marco bóveda -->
    <rect x="70" y="20" width="420" height="330" rx="28" fill="${C.azul}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="98" y="48" width="364" height="274" rx="18" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Texto interior antes de cerrar -->
    <text x="280" y="132" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="36" fill="${C.tinta}">+3 AÑOS MÁS</text>
    <text x="280" y="178" text-anchor="middle" font-weight="900" font-size="24" fill="${C.gris}">HASTA EL TOPE LEGAL</text>
    <!-- Hojas pesadas de puerta recortadas dentro del vano de la bóveda -->
    <defs>
      <clipPath id="pb-clip">
        <rect x="98" y="48" width="364" height="274" rx="18"/>
      </clipPath>
    </defs>
    <g clip-path="url(#pb-clip)">
      <g class="pb-izq" transform="translate(0 0)">
        <rect x="98" y="48" width="182" height="274" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
        <circle cx="246" cy="185" r="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
      </g>
      <g class="pb-der" transform="translate(0 0)">
        <rect x="280" y="48" width="182" height="274" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
        <circle cx="314" cy="185" r="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
      </g>
    </g>
    <!-- Rótulo frontal -->
    <g class="pb-rotulo" opacity="0" transform="translate(280 186)">
      <rect x="-196" y="-54" width="392" height="108" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="0" y="-8" text-anchor="middle" font-weight="900" font-size="25" fill="${C.rojo}">BENEFICENCIA PÚBLICA</text>
      <text x="0" y="30" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">YA NO REGRESA</text>
    </g>
    <!-- Barra inferior -->
    <rect x="110" y="366" width="340" height="46" rx="14" fill="${C.tinta}"/>
    <text x="280" y="397" text-anchor="middle" font-weight="900" font-size="21" fill="${C.oroRealce}">PLAZO TOTAL: 6 AÑOS (MÉXICO)</text>
  </svg>`;
  const obj = objeto(padre, html, 560, 430, { sombra: 8 });
  const izq = obj.el.querySelector('.pb-izq');
  const der = obj.el.querySelector('.pb-der');
  const rotulo = obj.el.querySelector('.pb-rotulo');
  obj.actualizar = ({ qCierre = 0, qRotulo = 0 } = {}) => {
    const f = lim(qCierre);
    const dx = (1 - f) * 146;
    if (izq) izq.setAttribute('transform', `translate(${(-dx).toFixed(1)} 0)`);
    if (der) der.setAttribute('transform', `translate(${dx.toFixed(1)} 0)`);
    if (rotulo) rotulo.setAttribute('opacity', lim(qRotulo).toFixed(3));
  };
  return obj;
}

/** Pantalla de búsqueda EE. UU. con sello GRATIS en B09 (560×420). */
export function crearPantallaEstadoEEUU(padre) {
  const html = `<svg width="560" height="420" viewBox="0 0 560 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Ventana portal estatal -->
    <rect x="20" y="20" width="520" height="380" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="20" y="20" width="520" height="60" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="280" y="58" text-anchor="middle" font-weight="900" font-size="23" fill="${C.blanco}">EE. UU. · PORTAL ESTATAL</text>
    <!-- Plazo -->
    <rect x="52" y="104" width="212" height="72" rx="16" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="158" y="136" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.azul}">3–5 AÑOS</text>
    <text x="158" y="162" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">SEGÚN ESTADO</text>
    <!-- Destino -->
    <rect x="296" y="104" width="212" height="72" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="402" y="136" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">GOBIERNO</text>
    <text x="402" y="162" text-anchor="middle" font-weight="900" font-size="20" fill="${C.azul}">ESTATAL</text>
    <!-- Barra de búsqueda -->
    <rect x="52" y="204" width="456" height="64" rx="18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <circle cx="90" cy="236" r="14" fill="none" stroke="${C.azul}" stroke-width="5"/>
    <line x1="100" y1="246" x2="112" y2="258" stroke="${C.azul}" stroke-width="5" stroke-linecap="round"/>
    <text x="132" y="244" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.tinta}">PROPIEDAD NO RECLAMADA</text>
    <!-- Sello GRATIS -->
    <g class="ee-gratis" opacity="0" transform="translate(280 330)">
      <rect x="-188" y="-38" width="376" height="76" rx="20" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="11" text-anchor="middle" font-weight="900" font-size="30" fill="${C.blanco}">RECLAMAR ES GRATIS</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 560, 420, { sombra: 8 });
  const gratis = obj.el.querySelector('.ee-gratis');
  obj.actualizar = ({ qGratis = 0, t = 0 } = {}) => {
    const fg = lim(qGratis);
    if (gratis) {
      const sc = mezcla(1.22, 1.0, fg) * (fg > 0.7 ? 1 + 0.025 * Math.sin(t * 5) : 1);
      gratis.setAttribute('opacity', fg.toFixed(3));
      gratis.setAttribute('transform', `translate(280 330) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

/** Teléfono con la búsqueda `cuentas inactivas` en B10 (440×430). */
export function crearTelefonoWebBanco(padre) {
  const html = `<svg width="440" height="430" viewBox="0 0 440 430" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="46" y="14" width="348" height="402" rx="34" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="64" y="32" width="312" height="366" rx="24" fill="${C.papel}"/>
    <rect x="64" y="32" width="312" height="58" rx="20" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="220" y="68" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">WEB DE TU BANCO</text>
    <!-- Buscador -->
    <rect x="84" y="110" width="272" height="54" rx="14" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text class="tw-q" x="102" y="144" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.azul}">cuentas inactivas</text>
    <!-- Resultados -->
    <g class="tw-r1" opacity="0">
      <rect x="84" y="186" width="272" height="72" rx="14" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="220" y="216" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">PLAZO POR PAÍS</text>
      <text x="220" y="242" text-anchor="middle" font-weight="800" font-size="18" fill="${C.azul}">CONDICIONES VIGENTES</text>
    </g>
    <g class="tw-r2" opacity="0">
      <rect x="84" y="274" width="272" height="72" rx="14" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="220" y="304" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">DESTINO DEL SALDO</text>
      <text x="220" y="330" text-anchor="middle" font-weight="800" font-size="18" fill="${C.rojo}">CUENTAS INACTIVAS</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 440, 430, { sombra: 8 });
  const r1 = obj.el.querySelector('.tw-r1');
  const r2 = obj.el.querySelector('.tw-r2');
  const qEl = obj.el.querySelector('.tw-q');
  const txtFull = 'cuentas inactivas';
  obj.actualizar = ({ qTipo = 0, qRes = 0 } = {}) => {
    const nChars = Math.max(3, Math.round(lim(qTipo) * txtFull.length));
    if (qEl) qEl.textContent = txtFull.slice(0, nChars);
    if (r1) r1.setAttribute('opacity', lim(qRes * 1.4).toFixed(3));
    if (r2) r2.setAttribute('opacity', lim((qRes - 0.35) * 1.6).toFixed(3));
  };
  return obj;
}

/** Calendario pasando hojas + signo ? gigante en B11 (520×430). */
export function crearCalendarioPregunta(padre) {
  const html = `<svg width="520" height="430" viewBox="0 0 520 430" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Calendario -->
    <rect x="64" y="40" width="276" height="314" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="64" y="40" width="276" height="62" rx="20" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="202" y="80" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">SIN MOVIMIENTO</text>
    <text class="cp-anio" x="202" y="212" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="60" fill="${C.tinta}">AÑO 1</text>
    <text x="202" y="276" text-anchor="middle" font-weight="900" font-size="21" fill="${C.gris}">¿CUÁNTO LLEVA?</text>
    <!-- Signo ? gigante -->
    <g class="cp-q" transform="translate(396 196)">
      <circle cx="0" cy="0" r="88" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="7"/>
      <text x="0" y="34" text-anchor="middle" font-weight="900" font-size="108" fill="${C.blanco}">?</text>
    </g>
    <!-- Sello EL PROBLEMA -->
    <g class="cp-prob" opacity="0" transform="translate(260 376)">
      <rect x="-176" y="-28" width="352" height="56" rx="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="26" fill="${C.blanco}">AHÍ ESTÁ EL PROBLEMA</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 520, 430, { sombra: 8 });
  const anio = obj.el.querySelector('.cp-anio');
  const qEl = obj.el.querySelector('.cp-q');
  const prob = obj.el.querySelector('.cp-prob');
  obj.actualizar = ({ pasoHoja = 0, qProb = 0, t = 0 } = {}) => {
    const idx = Math.min(3, Math.floor(lim(pasoHoja) * 3.99));
    const labels = ['AÑO 1', 'AÑO 2', 'AÑO 3', '¿?'];
    if (anio) anio.textContent = labels[idx];
    if (qEl) {
      const sc = 1 + 0.08 * Math.sin(t * 7);
      qEl.setAttribute('transform', `translate(396 196) scale(${sc.toFixed(3)})`);
    }
    if (prob) prob.setAttribute('opacity', lim(qProb).toFixed(3));
  };
  return obj;
}

/** Tarjeta PASO 1 quieta >= 3 s en B12 (540×176). */
export function crearTarjetaPaso1(padre) {
  const html = `<svg width="540" height="176" viewBox="0 0 540 176" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="10" width="512" height="156" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="14" y="10" width="512" height="48" rx="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="270" y="42" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">PASO 1 · GUÁRDALO</text>
    <text x="270" y="96" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">HAZ UN DEPÓSITO O RETIRO HOY</text>
    <rect x="64" y="118" width="412" height="30" rx="10" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="3.5"/>
    <rect class="p1-bar" x="68" y="122" width="120" height="22" rx="7" fill="${C.verde}"/>
    <text x="270" y="140" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="18" fill="${C.tinta}">RELOJ DEVUELTO A CERO</text>
  </svg>`;
  const obj = objeto(padre, html, 540, 176, { sombra: 6 });
  const bar = obj.el.querySelector('.p1-bar');
  obj.actualizar = ({ qOk = 0, t = 0 } = {}) => {
    if (bar) bar.setAttribute('width', (80 + lim(qOk) * 324 + Math.sin(t * 3) * 6).toFixed(1));
  };
  return obj;
}

/** Ficha de datos que se corrige + tarjeta PASO 2 quieta >= 3 s en B13 (560×420). */
export function crearFichaDatosPaso2(padre) {
  const html = `<svg width="560" height="420" viewBox="0 0 560 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="24" y="16" width="512" height="302" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="24" y="16" width="512" height="58" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="280" y="53" text-anchor="middle" font-weight="900" font-size="23" fill="${C.blanco}">DATOS REGISTRADOS EN TU BANCO</text>
    <!-- Fila Domicilio -->
    <rect x="48" y="96" width="464" height="86" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="72" y="130" text-anchor="start" font-weight="900" font-size="20" fill="${C.gris}">DOMICILIO</text>
    <text class="fd-dom" x="72" y="164" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.rojo}">DIRECCIÓN VIEJA</text>
    <g class="fd-chk1" opacity="0" transform="translate(462 124)">${SVG_CHECK(C.verde, 34)}</g>
    <!-- Fila Teléfono -->
    <rect x="48" y="202" width="464" height="86" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="72" y="236" text-anchor="start" font-weight="900" font-size="20" fill="${C.gris}">TELÉFONO</text>
    <text class="fd-tel" x="72" y="270" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.rojo}">NÚMERO ANTIGUO</text>
    <g class="fd-chk2" opacity="0" transform="translate(462 230)">${SVG_CHECK(C.verde, 34)}</g>
    <!-- Tarjeta PASO 2 quieta >= 3 s -->
    <g class="fd-paso2" transform="translate(280 368)">
      <rect x="-236" y="-34" width="472" height="68" rx="18" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="25" fill="${C.tinta}">PASO 2 · CORRIGE HOY MISMO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 560, 420, { sombra: 8 });
  const dom = obj.el.querySelector('.fd-dom');
  const tel = obj.el.querySelector('.fd-tel');
  const chk1 = obj.el.querySelector('.fd-chk1');
  const chk2 = obj.el.querySelector('.fd-chk2');
  obj.actualizar = ({ qDom = 0, qTel = 0 } = {}) => {
    const f1 = lim(qDom);
    const f2 = lim(qTel);
    if (dom) {
      dom.textContent = f1 > 0.5 ? 'DOMICILIO ACTUALIZADO' : 'DIRECCIÓN VIEJA';
      dom.setAttribute('fill', f1 > 0.5 ? C.verde : C.rojo);
    }
    if (tel) {
      tel.textContent = f2 > 0.5 ? 'TELÉFONO ACTUALIZADO' : 'NÚMERO ANTIGUO';
      tel.setAttribute('fill', f2 > 0.5 ? C.verde : C.rojo);
    }
    if (chk1) chk1.setAttribute('opacity', f1.toFixed(3));
    if (chk2) chk2.setAttribute('opacity', f2.toFixed(3));
  };
  return obj;
}

/** Constancia estampada y saldo retirado para B14 (540×380). */
export function crearConstanciaCierre(padre) {
  const html = `<svg width="540" height="380" viewBox="0 0 540 380" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="44" y="20" width="452" height="340" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="44" y="20" width="452" height="58" rx="20" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="270" y="57" text-anchor="middle" font-weight="900" font-size="23" fill="${C.blanco}">REGLA DE CIERRE LIMPIO</text>
    <!-- Saldo retirado -->
    <rect x="76" y="102" width="388" height="72" rx="16" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="270" y="136" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">SALDO RETIRADO</text>
    <text class="cc-saldo" x="270" y="164" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.verde}">$0.00 EN CUENTA</text>
    <!-- Sello CONSTANCIA -->
    <g class="cc-sello" opacity="0" transform="translate(270 264) rotate(-5)">
      <rect x="-180" y="-50" width="360" height="100" rx="20" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="-4" text-anchor="middle" font-weight="900" font-size="29" fill="${C.tinta}">CONSTANCIA</text>
      <text x="0" y="30" text-anchor="middle" font-weight="900" font-size="22" fill="${C.azul}">EN LA MANO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 540, 380, { sombra: 8 });
  const sello = obj.el.querySelector('.cc-sello');
  obj.actualizar = ({ qSello = 0, t = 0 } = {}) => {
    const fs = lim(qSello);
    if (sello) {
      const sc = mezcla(1.30, 1.0, fs) * (fs > 0.7 ? 1 + 0.02 * Math.sin(t * 4) : 1);
      sello.setAttribute('opacity', fs.toFixed(3));
      sello.setAttribute('transform', `translate(270 264) rotate(-5) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

/** Cierre con caja de comentarios, compartir y nota legal pequeña en B15 (560×440). */
export function crearCierreComentarios(padre) {
  const html = `<svg width="560" height="440" viewBox="0 0 560 440" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Botón compartir -->
    <g class="ci-share" transform="translate(280 38)">
      <rect x="-260" y="-28" width="520" height="56" rx="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <circle cx="-230" cy="0" r="6" fill="${C.blanco}"/>
      <circle cx="-212" cy="-10" r="6" fill="${C.blanco}"/>
      <circle cx="-212" cy="10" r="6" fill="${C.blanco}"/>
      <line x1="-230" y1="0" x2="-212" y2="-10" stroke="${C.blanco}" stroke-width="3.5"/>
      <line x1="-230" y1="0" x2="-212" y2="10" stroke="${C.blanco}" stroke-width="3.5"/>
      <text x="16" y="7" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">MÁNDALO A QUIEN CAMBIÓ DE TRABAJO</text>
    </g>
    <!-- Caja de comentarios -->
    <rect x="20" y="82" width="520" height="314" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="20" y="82" width="520" height="54" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="280" y="117" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">DEMUÉSTRAME QUE ME EQUIVOCO</text>
    <!-- Input pregunta -->
    <rect x="44" y="154" width="472" height="86" rx="16" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="64" y="190" text-anchor="start" font-weight="900" font-size="21" fill="${C.tinta}">¿CUÁNTAS CUENTAS DEJASTE</text>
    <text x="64" y="220" text-anchor="start" font-weight="900" font-size="21" fill="${C.azul}">ABIERTAS EN OTRO TRABAJO?</text>
    <rect class="ci-cursor" x="396" y="197" width="5" height="26" rx="2" fill="${C.rojo}"/>
    <!-- Encuesta -->
    <g class="ci-votos" opacity="0">
      <rect x="44" y="256" width="472" height="56" rx="14" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect class="ci-bar-a" x="52" y="264" width="120" height="40" rx="10" fill="${C.oro}" opacity="0.5"/>
      <text x="72" y="292" text-anchor="start" font-weight="900" font-size="20" fill="${C.tinta}">AL MENOS UNA OLVIDADA</text>
      <text x="496" y="292" text-anchor="end" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.oroBorde}">82%</text>

      <rect x="44" y="324" width="472" height="56" rx="14" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect class="ci-bar-b" x="52" y="332" width="76" height="40" rx="10" fill="${C.azul}" opacity="0.35"/>
      <text x="72" y="360" text-anchor="start" font-weight="900" font-size="20" fill="${C.tinta}">NINGUNA · TODO CERRADO</text>
      <text x="496" y="360" text-anchor="end" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.azul}">18%</text>
    </g>
    <!-- Nota pequeña obligatoria -->
    <text x="280" y="424" text-anchor="middle" font-weight="700" font-size="16" fill="${C.gris}">Informativo, no es asesoría</text>
  </svg>`;
  const obj = objeto(padre, html, 560, 440, { sombra: 8 });
  const share = obj.el.querySelector('.ci-share');
  const cursor = obj.el.querySelector('.ci-cursor');
  const votos = obj.el.querySelector('.ci-votos');
  const barA = obj.el.querySelector('.ci-bar-a');
  const barB = obj.el.querySelector('.ci-bar-b');
  obj.actualizar = ({ qShare = 0, qVotos = 0, t = 0 } = {}) => {
    if (share) share.setAttribute('opacity', lim(qShare).toFixed(3));
    if (cursor) cursor.setAttribute('opacity', Math.sin(t * 7) >= 0 ? '1' : '0.1');
    const fv = lim(qVotos);
    if (votos) votos.setAttribute('opacity', fv.toFixed(3));
    const osc = Math.sin(t * 2.2) * 14;
    if (barA) barA.setAttribute('width', (mezcla(90, 360, fv) + osc).toFixed(1));
    if (barB) barB.setAttribute('width', (mezcla(60, 140, fv) - osc * 0.5).toFixed(1));
  };
  return obj;
}

/** Partículas deterministas para capas.frente / capas.medio. */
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
