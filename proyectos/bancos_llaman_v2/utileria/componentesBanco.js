// Catálogo SVG editorial Papel 2D para `bancos_llaman_v2` (plan_v3 · metáfora LA LISTA + pantallas).
// Trazos gruesos 4–6.5 px en #1A1A1A, paleta cerrada `C`, cero emojis Unicode, determinismo puro (hash01).
import { objeto, C, FUENTE, FUENTE_MONO, lim, mezcla, hash01, SVG_MONEDA, SVG_CHECK, SVG_X } from './bancos.js';

/** Banner ancho de notificación bancaria (600×210). */
export function crearBannerNotificacion(padre, {
  titulo = 'BANCO · DEPÓSITO RECIBIDO',
  monto = '+$1.200 SUELDO',
  subtitulo = 'EJEMPLO',
  acento = C.verde,
} = {}) {
  const html = `<svg width="600" height="210" viewBox="0 0 600 210" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="10" width="580" height="190" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="10" y="10" width="580" height="52" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="10" y="42" width="580" height="20" fill="${C.azul}"/>
    <line x1="10" y1="62" x2="590" y2="62" stroke="${C.tinta}" stroke-width="5"/>
    <circle cx="40" cy="36" r="10" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5"/>
    <text x="64" y="43" text-anchor="start" font-weight="900" font-size="21" fill="${C.blanco}">${titulo}</text>
    <text class="bn-monto" x="205" y="152" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="68" fill="${acento}">${monto}</text>
    <rect x="386" y="84" width="182" height="44" rx="12" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="477" y="114" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">SUELDO</text>
    <rect x="386" y="138" width="182" height="40" rx="12" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="477" y="166" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">${subtitulo}</text>
  </svg>`;
  const obj = objeto(padre, html, 600, 210, { sombra: 8 });
  const montoEl = obj.el.querySelector('.bn-monto');
  obj.fijarMonto = (txt) => { if (montoEl) montoEl.textContent = txt; };
  obj.vibrar = (t, amp = 5) => Math.sin(t * 42) * amp;
  return obj;
}

/** Pantalla de llamada entrante reutilizable (B1, B9, B13). 380×420. */
export function crearPantallaLlamada(padre, {
  numero = 'NÚMERO DESCONOCIDO',
  subtitulo = 'OFERTA DE CRÉDITO',
  colorCabecera = C.ambar,
  chipTexto = 'MISMO DÍA',
} = {}) {
  const html = `<svg width="420" height="420" viewBox="0 0 420 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Ondas de timbre -->
    <g class="pl-ondas" opacity="0.7">
      <path d="M24 150 C2 185 2 235 24 270" fill="none" stroke="${C.ambar}" stroke-width="7" stroke-linecap="round"/>
      <path d="M396 150 C418 185 418 235 396 270" fill="none" stroke="${C.ambar}" stroke-width="7" stroke-linecap="round"/>
    </g>
    <!-- Carcasa teléfono -->
    <rect x="44" y="14" width="332" height="392" rx="34" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="60" y="30" width="300" height="360" rx="24" fill="${C.papel}"/>
    <rect x="60" y="30" width="300" height="64" rx="20" fill="${colorCabecera}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="210" y="70" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">LLAMADA ENTRANTE</text>
    <!-- Avatar / símbolo llamada -->
    <circle cx="210" cy="162" r="44" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5.5"/>
    <path d="M190 152 C190 176 216 184 228 174 L232 162 L218 156 L214 164 C206 162 200 156 198 148 L206 144 L200 132 L188 136 Z" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Signo ? violeta -->
    <g class="pl-interrog" opacity="0" transform="translate(286 120)">
      <circle cx="0" cy="0" r="28" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="11" text-anchor="middle" font-weight="900" font-size="34" fill="${C.blanco}">?</text>
    </g>
    <!-- Número / remitente -->
    <text x="210" y="242" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">${numero}</text>
    <text x="210" y="270" text-anchor="middle" font-weight="700" font-size="18" fill="${C.gris}">${subtitulo}</text>
    <!-- Chip ámbar -->
    <g class="pl-chip" opacity="0">
      <rect x="122" y="286" width="176" height="36" rx="11" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="210" y="311" text-anchor="middle" font-weight="900" font-size="19" fill="${C.tinta}">${chipTexto}</text>
    </g>
    <!-- Botones colgar / contestar -->
    <circle cx="142" cy="354" r="22" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
    <rect x="130" y="350" width="24" height="8" rx="4" fill="${C.blanco}"/>
    <circle cx="278" cy="354" r="22" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
    <path d="M268 352 L276 360 L288 346" fill="none" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
  const obj = objeto(padre, html, 420, 420, { sombra: 8 });
  const ondas = obj.el.querySelector('.pl-ondas');
  const interrog = obj.el.querySelector('.pl-interrog');
  const chip = obj.el.querySelector('.pl-chip');
  obj.actualizar = ({ qChip = 0, qInterrog = 0, t = 0 } = {}) => {
    if (ondas) ondas.setAttribute('opacity', (0.35 + 0.55 * Math.abs(Math.sin(t * 10))).toFixed(3));
    if (chip) chip.setAttribute('opacity', lim(qChip).toFixed(3));
    if (interrog) {
      const fi = lim(qInterrog);
      const sc = fi > 0 ? 1 + 0.14 * Math.sin(t * 9) : 0.8;
      interrog.setAttribute('opacity', fi.toFixed(3));
      interrog.setAttribute('transform', `translate(286 120) scale(${sc.toFixed(3)})`);
    }
  };
  obj.vibrar = (t, amp = 5) => Math.sin(t * 44) * amp;
  return obj;
}

/** Metáfora central LA LISTA (420×460, altura >= 440 px). Con línea TÚ resaltable/tachable/escribible. */
export function crearLista(padre, {
  titulo = 'LA LISTA',
  colorCabecera = C.azul,
  textoTu = 'TÚ · +$1.200',
  modo = 'normal',
} = {}) {
  const nombres = [
    '01 · ANA M. · •••-1029',
    '02 · CARLOS R. · •••-3310',
    '03 · TÚ · •••-8910',
    '04 · LUIS G. · •••-8841',
    '05 · MARTA P. · •••-4412',
    '06 · DIEGO S. · •••-9015',
  ];
  const filasSvg = nombres.map((nom, i) => {
    const y = 94 + i * 56;
    const esTu = i === 2;
    if (esTu) {
      return `<g class="ls-tu" transform="translate(0 ${y})">
        <rect class="ls-tu-caja" x="26" y="0" width="368" height="46" rx="12" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="5"/>
        <text class="ls-tu-txt" x="44" y="30" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.tinta}">${textoTu}</text>
        <ellipse class="ls-circ-rojo" cx="210" cy="23" rx="176" ry="22" fill="none" stroke="${C.rojo}" stroke-width="6" opacity="0"/>
      </g>`;
    }
    return `<g class="ls-fila-${i}" transform="translate(0 ${y})">
      <rect x="26" y="0" width="368" height="44" rx="11" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="44" y="29" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="800" font-size="19" fill="${C.gris}">${nom}</text>
    </g>`;
  }).join('');

  const badgeModo = modo === 'paga' ? 'PAGA A TIEMPO' : 'LISTADO ACTIVO';
  const html = `<svg width="420" height="460" viewBox="0 0 420 460" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Sombra hoja inferior -->
    <rect x="22" y="22" width="386" height="428" rx="22" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Hoja principal -->
    <rect x="12" y="10" width="396" height="436" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <!-- Cabecera -->
    <rect x="12" y="10" width="396" height="64" rx="20" fill="${colorCabecera}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="112" y="51" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">${titulo}</text>
    <rect x="224" y="24" width="166" height="36" rx="10" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3.5"/>
    <text x="307" y="49" text-anchor="middle" font-weight="900" font-size="17" fill="${C.tinta}">${badgeModo}</text>
    ${filasSvg}
  </svg>`;

  const obj = objeto(padre, html, 420, 460, { sombra: 8 });
  const tuCaja = obj.el.querySelector('.ls-tu-caja');
  const tuTxt = obj.el.querySelector('.ls-tu-txt');
  const circRojo = obj.el.querySelector('.ls-circ-rojo');
  const tuGrupo = obj.el.querySelector('.ls-tu');

  obj.resaltarTu = (qOro, qRojo = 0, txtOverride = null) => {
    const fO = lim(qOro);
    const fR = lim(qRojo);
    if (tuCaja) {
      tuCaja.setAttribute('fill', fR > 0.5 ? C.durazno : fO > 0.35 ? C.oroRealce : C.azulPapel);
      tuCaja.setAttribute('stroke', fR > 0.5 ? C.rojo : fO > 0.35 ? C.oroBorde : C.tinta);
      tuCaja.setAttribute('stroke-width', fO > 0.35 || fR > 0.5 ? '5.5' : '3.5');
    }
    if (tuTxt && txtOverride) tuTxt.textContent = txtOverride;
    if (circRojo) circRojo.setAttribute('opacity', fR.toFixed(3));
  };

  obj.escribirTu = (q) => {
    const f = lim(q);
    if (tuGrupo) tuGrupo.setAttribute('opacity', f.toFixed(3));
    if (tuCaja) tuCaja.setAttribute('fill', f > 0.4 ? C.oroRealce : C.azulPapel);
  };

  return obj;
}

/** Micrófono de papel (380×400) con ondas, X roja estampada, sello MITO y grieta que revela detrás. */
export function crearMicrofonoTachado(padre) {
  const html = `<svg width="380" height="400" viewBox="0 0 380 400" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="mc-ondas">
      <path d="M90 120 C68 150 68 190 90 220" fill="none" stroke="${C.azul}" stroke-width="9" stroke-linecap="round"/>
      <path d="M58 94 C26 142 26 198 58 246" fill="none" stroke="${C.azul}" stroke-width="8" stroke-linecap="round" opacity="0.7"/>
      <path d="M290 120 C312 150 312 190 290 220" fill="none" stroke="${C.azul}" stroke-width="9" stroke-linecap="round"/>
      <path d="M322 94 C354 142 354 198 322 246" fill="none" stroke="${C.azul}" stroke-width="8" stroke-linecap="round" opacity="0.7"/>
    </g>
    <rect class="mc-cuerpo" x="142" y="42" width="96" height="176" rx="48" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <line x1="158" y1="92" x2="222" y2="92" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
    <line x1="158" y1="120" x2="222" y2="120" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
    <line x1="158" y1="148" x2="222" y2="148" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
    <path d="M114 166 C114 236 266 236 266 166" fill="none" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
    <line x1="190" y1="226" x2="190" y2="314" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/>
    <rect x="122" y="310" width="136" height="28" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
    <!-- Grieta de quiebre -->
    <path class="mc-grieta" d="M190 42 L174 88 L204 128 L178 174 L196 218" fill="none" stroke="${C.tinta}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
    <!-- X roja -->
    <g class="mc-x" opacity="0">
      <line x1="78" y1="54" x2="302" y2="278" stroke="${C.tinta}" stroke-width="32" stroke-linecap="round"/>
      <line x1="302" y1="54" x2="78" y2="278" stroke="${C.tinta}" stroke-width="32" stroke-linecap="round"/>
      <line x1="78" y1="54" x2="302" y2="278" stroke="${C.rojo}" stroke-width="20" stroke-linecap="round"/>
      <line x1="302" y1="54" x2="78" y2="278" stroke="${C.rojo}" stroke-width="20" stroke-linecap="round"/>
    </g>
    <!-- Sello MITO -->
    <g class="mc-mito" opacity="0" transform="translate(190 330) rotate(-6)">
      <rect x="-105" y="-32" width="210" height="64" rx="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="11" text-anchor="middle" font-weight="900" font-size="32" fill="${C.blanco}">MITO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 380, 400, { sombra: 7 });
  const ondas = obj.el.querySelector('.mc-ondas');
  const cuerpo = obj.el.querySelector('.mc-cuerpo');
  const grieta = obj.el.querySelector('.mc-grieta');
  const xEl = obj.el.querySelector('.mc-x');
  const mito = obj.el.querySelector('.mc-mito');
  obj.apagar = (q) => {
    const f = lim(q);
    if (ondas) ondas.setAttribute('opacity', (1 - f).toFixed(3));
    if (cuerpo) cuerpo.setAttribute('fill', f > 0.5 ? C.gris : C.papel);
  };
  obj.estampar = (qX, qMito) => {
    const fX = lim(qX);
    const fM = lim(qMito);
    if (xEl) {
      const sX = mezcla(1.45, 1.0, fX);
      xEl.setAttribute('opacity', fX.toFixed(3));
      xEl.setAttribute('transform', `translate(190 166) scale(${sX.toFixed(3)}) translate(-190 -166)`);
    }
    if (mito) {
      const sM = mezcla(1.35, 1.0, fM);
      mito.setAttribute('opacity', fM.toFixed(3));
      mito.setAttribute('transform', `translate(190 330) rotate(-6) scale(${sM.toFixed(3)})`);
    }
  };
  obj.agrietar = (q) => {
    if (grieta) grieta.setAttribute('opacity', lim(q).toFixed(3));
  };
  return obj;
}

/** Edificio-banco con ojo gigante, barra de saldo y hoja +$1.200 (B4). 480×470. */
export function crearBancoOjo(padre) {
  const html = `<svg width="480" height="470" viewBox="0 0 480 470" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Edificio banco -->
    <path d="M26 128 L175 30 L324 128 Z" fill="${C.azul}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="44" y="128" width="262" height="316" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="64" y="144" width="222" height="40" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="175" y="172" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">TU BANCO</text>
    <rect x="62" y="324" width="32" height="114" rx="6" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="159" y="324" width="32" height="114" rx="6" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="256" y="324" width="32" height="114" rx="6" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Ojo gigante -->
    <g transform="translate(175 256)">
      <path d="M-98 0 Q0 -68 98 0 Q0 68 -98 0 Z" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6.5"/>
      <circle class="bo-iris" cx="0" cy="0" r="34" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
      <circle class="bo-pupila" cx="0" cy="0" r="15" fill="${C.tinta}"/>
      <circle cx="-10" cy="-10" r="6" fill="${C.blanco}"/>
    </g>
    <!-- Hoja depósito +$1.200 que entra -->
    <g class="bo-hoja" opacity="0" transform="translate(175 384)">
      <rect x="-112" y="-32" width="224" height="64" rx="14" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="11" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.blanco}">+$1.200</text>
    </g>
    <!-- Barra de saldo lateral -->
    <rect x="358" y="88" width="88" height="356" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect class="bo-saldo" x="370" y="344" width="64" height="86" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect x="358" y="42" width="88" height="36" rx="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="402" y="68" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.blanco}">SALDO</text>
  </svg>`;
  const obj = objeto(padre, html, 480, 470, { sombra: 8 });
  const iris = obj.el.querySelector('.bo-iris');
  const pup = obj.el.querySelector('.bo-pupila');
  const saldo = obj.el.querySelector('.bo-saldo');
  const hoja = obj.el.querySelector('.bo-hoja');
  obj.dilatar = (qPup, miraX = 0) => {
    const mx = lim(miraX, -1, 1) * 26;
    const rPup = mezcla(14, 24, lim(qPup));
    if (iris) iris.setAttribute('cx', mx.toFixed(1));
    if (pup) {
      pup.setAttribute('cx', mx.toFixed(1));
      pup.setAttribute('r', rPup.toFixed(1));
    }
  };
  obj.saltarSaldo = (q) => {
    const h = mezcla(86, 326, lim(q));
    if (saldo) {
      saldo.setAttribute('y', (430 - h).toFixed(1));
      saldo.setAttribute('height', h.toFixed(1));
    }
  };
  obj.entrarHoja = (q) => {
    const f = lim(q);
    if (hoja) {
      const y = mezcla(430, 384, f);
      hoja.setAttribute('opacity', f.toFixed(3));
      hoja.setAttribute('transform', `translate(175 ${y.toFixed(1)})`);
    }
  };
  return obj;
}

/** Dos bandejas CLIENTE -> SE LE PUEDE PRESTAR + barra de ingresos y límite $5.000 (B5). 590×420. */
export function crearBandejasGrupo(padre) {
  const html = `<svg width="590" height="420" viewBox="0 0 590 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Barra de ingresos arriba -->
    <rect x="24" y="14" width="542" height="62" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="44" y="53" text-anchor="start" font-weight="900" font-size="22" fill="${C.tinta}">INGRESOS</text>
    <rect x="190" y="28" width="352" height="34" rx="10" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="4"/>
    <rect class="bg-ing" x="190" y="28" width="44" height="34" rx="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>

    <!-- Bandeja izquierda: CLIENTE (gris) -->
    <rect x="24" y="128" width="222" height="260" rx="22" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="38" y="142" width="194" height="44" rx="12" fill="${C.gris}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="135" y="172" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">CLIENTE</text>

    <!-- Bandeja derecha: SE LE PUEDE PRESTAR (oro, grande) -->
    <rect x="274" y="102" width="292" height="300" rx="24" fill="${C.crema}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="290" y="116" width="260" height="60" rx="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="420" y="143" text-anchor="middle" font-weight="900" font-size="19" fill="${C.tinta}">SE LE PUEDE</text>
    <text x="420" y="167" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">PRESTAR</text>

    <!-- Barra límite $5.000 · EJEMPLO -->
    <rect x="296" y="302" width="248" height="36" rx="10" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4"/>
    <rect class="bg-lim" x="296" y="302" width="24" height="36" rx="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="420" y="366" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.verde}">$5.000</text>
    <text x="420" y="390" text-anchor="middle" font-weight="900" font-size="18" fill="${C.gris}">EJEMPLO</text>

    <!-- Tarjeta móvil de TU LÍNEA -->
    <g class="bg-tu" transform="translate(135 268)">
      <rect x="-86" y="-34" width="172" height="68" rx="14" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="-2" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.tinta}">TÚ</text>
      <text class="bg-tu-sub" x="0" y="22" text-anchor="middle" font-weight="900" font-size="17" fill="${C.gris}">COMÚN</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 590, 420, { sombra: 8 });
  const ing = obj.el.querySelector('.bg-ing');
  const limBar = obj.el.querySelector('.bg-lim');
  const tu = obj.el.querySelector('.bg-tu');
  const tuSub = obj.el.querySelector('.bg-tu-sub');
  obj.actualizar = ({ qSuben = 0, qMover = 0, qLim = 0 } = {}) => {
    if (ing) ing.setAttribute('width', mezcla(44, 352, lim(qSuben)).toFixed(1));
    if (limBar) limBar.setAttribute('width', mezcla(24, 248, lim(qLim)).toFixed(1));
    const fm = lim(qMover);
    if (tu) {
      const tx = mezcla(135, 420, fm);
      const ty = mezcla(268, 238, fm) - Math.sin(fm * Math.PI) * 58;
      const sc = 1 + Math.sin(fm * Math.PI) * 0.14;
      tu.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${sc.toFixed(3)})`);
    }
    if (tuSub) {
      tuSub.textContent = fm > 0.55 ? 'PRESTABLE' : 'COMÚN';
      tuSub.setAttribute('fill', fm > 0.55 ? C.verde : C.gris);
    }
  };
  return obj;
}

/** 3 folletos de oferta + calendario DÍA DE PAGO + botón SÍ gigante (B6). 590×440. */
export function crearFolletosOferta(padre) {
  const html = `<svg width="590" height="440" viewBox="0 0 590 440" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Folleto 1 -->
    <g class="fo-f0" opacity="0" transform="translate(106 105) rotate(-5)">
      <rect x="-86" y="-76" width="172" height="152" rx="18" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5.5"/>
      <rect x="-66" y="-52" width="44" height="30" rx="6" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="0" y="18" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">TARJETA</text>
      <rect x="-70" y="30" width="140" height="32" rx="9" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="0" y="52" text-anchor="middle" font-weight="900" font-size="16" fill="${C.tinta}">PREAPROBADA</text>
    </g>
    <!-- Folleto 2 -->
    <g class="fo-f1" opacity="0" transform="translate(295 96)">
      <rect x="-86" y="-76" width="172" height="152" rx="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="-12" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">PRÉSTAMO</text>
      <rect x="-70" y="14" width="140" height="44" rx="10" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="0" y="43" text-anchor="middle" font-weight="900" font-size="19" fill="${C.tinta}">A TU MEDIDA</text>
    </g>
    <!-- Folleto 3 -->
    <g class="fo-f2" opacity="0" transform="translate(484 105) rotate(5)">
      <rect x="-86" y="-76" width="172" height="152" rx="18" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="-22" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.tinta}">0 %</text>
      <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">PRIMER MES</text>
      <rect x="-56" y="24" width="112" height="30" rx="8" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="0" y="45" text-anchor="middle" font-weight="900" font-size="16" fill="${C.gris}">EJEMPLO</text>
    </g>
    <!-- Calendario DÍA DE PAGO (izq abajo) -->
    <g class="fo-cal" opacity="0" transform="translate(160 318)">
      <rect x="-120" y="-86" width="240" height="172" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="-120" y="-86" width="240" height="48" rx="18" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="-54" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">DÍA DE PAGO</text>
      <text x="0" y="18" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="48" fill="${C.tinta}">HOY</text>
      <text x="0" y="56" text-anchor="middle" font-weight="900" font-size="18" fill="${C.verde}">MÁS PROPENSOS</text>
    </g>
    <!-- Botón SÍ gigante (der abajo) -->
    <g class="fo-si" opacity="0" transform="translate(432 318)">
      <rect x="-124" y="-74" width="248" height="148" rx="28" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="0" y="20" text-anchor="middle" font-weight="900" font-size="62" fill="${C.blanco}">SÍ</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 590, 440, { sombra: 8 });
  const f0 = obj.el.querySelector('.fo-f0');
  const f1 = obj.el.querySelector('.fo-f1');
  const f2 = obj.el.querySelector('.fo-f2');
  const cal = obj.el.querySelector('.fo-cal');
  const si = obj.el.querySelector('.fo-si');
  obj.actualizar = ({ q1 = 0, q2 = 0, q3 = 0, qCal = 0, qSi = 0, t = 0 } = {}) => {
    if (f0) f0.setAttribute('opacity', lim(q1).toFixed(3));
    if (f1) f1.setAttribute('opacity', lim(q2).toFixed(3));
    if (f2) f2.setAttribute('opacity', lim(q3).toFixed(3));
    if (cal) cal.setAttribute('opacity', lim(qCal).toFixed(3));
    if (si) {
      const fs = lim(qSi);
      const lat = fs > 0.3 ? 1 + 0.08 * Math.sin(t * 9) : 0.85;
      si.setAttribute('opacity', fs.toFixed(3));
      si.setAttribute('transform', `translate(432 318) scale(${lat.toFixed(3)})`);
    }
  };
  return obj;
}

/** Pantalla dividida buró de crédito: TIENE (verde) vs NO TIENE (rojo) (B7). 604×420. */
export function crearDueloBuro(padre) {
  const html = `<svg width="604" height="420" viewBox="0 0 604 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Chip superior ALGO QUE NADIE CONOCE -->
    <g class="db-chip" opacity="0">
      <rect x="112" y="8" width="380" height="44" rx="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="302" y="37" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">ALGO QUE NADIE CONOCE</text>
    </g>
    <!-- Mitad izquierda verde: TIENE -->
    <g class="db-izq" transform="translate(14 70)">
      <rect class="db-tiene-caja" x="0" y="0" width="280" height="334" rx="22" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="0" y="0" width="280" height="58" rx="20" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="140" y="38" text-anchor="middle" font-weight="900" font-size="26" fill="${C.blanco}">TIENE</text>
      <!-- Fila DEUDAS -->
      <g class="db-debes" opacity="0.25" transform="translate(18 86)">
        <rect x="0" y="0" width="244" height="92" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
        <circle cx="34" cy="46" r="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5"/>
        <path d="M24 46 L31 53 L45 38" fill="none" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="142" y="54" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">DEUDAS</text>
      </g>
      <!-- Fila PAGOS A TIEMPO -->
      <g class="db-pagas" opacity="0.25" transform="translate(18 202)">
        <rect x="0" y="0" width="244" height="92" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
        <circle cx="34" cy="46" r="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5"/>
        <path d="M24 46 L31 53 L45 38" fill="none" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="144" y="42" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">PAGOS</text>
        <text x="144" y="68" text-anchor="middle" font-weight="900" font-size="21" fill="${C.verde}">A TIEMPO</text>
      </g>
    </g>
    <!-- Mitad derecha roja: NO TIENE -->
    <g class="db-der" transform="translate(310 70)">
      <rect x="0" y="0" width="280" height="334" rx="22" fill="${C.durazno}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="0" y="0" width="280" height="58" rx="20" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="140" y="38" text-anchor="middle" font-weight="900" font-size="26" fill="${C.blanco}">NO TIENE</text>
      <!-- Fila SUELDO -->
      <g transform="translate(18 86)">
        <rect x="0" y="0" width="244" height="92" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="122" y="55" text-anchor="middle" font-weight="900" font-size="28" fill="${C.tinta}">SUELDO</text>
        <line class="db-x-sueldo" x1="22" y1="70" x2="222" y2="22" stroke="${C.rojo}" stroke-width="10" stroke-linecap="round" opacity="0"/>
      </g>
      <!-- Fila SALDO -->
      <g transform="translate(18 202)">
        <rect x="0" y="0" width="244" height="92" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="122" y="55" text-anchor="middle" font-weight="900" font-size="28" fill="${C.tinta}">SALDO</text>
        <line class="db-x-saldo" x1="22" y1="70" x2="222" y2="22" stroke="${C.rojo}" stroke-width="10" stroke-linecap="round" opacity="0"/>
      </g>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 604, 420, { sombra: 8 });
  const chip = obj.el.querySelector('.db-chip');
  const xSueldo = obj.el.querySelector('.db-x-sueldo');
  const xSaldo = obj.el.querySelector('.db-x-saldo');
  const tieneCaja = obj.el.querySelector('.db-tiene-caja');
  const debes = obj.el.querySelector('.db-debes');
  const pagas = obj.el.querySelector('.db-pagas');
  obj.actualizar = ({ qChip = 0, qSueldo = 0, qSaldo = 0, qTiene = 0, qDebes = 0, qPagas = 0, t = 0 } = {}) => {
    const blink = Math.sin(t * 8) > -0.2 ? 1 : 0.45;
    if (chip) chip.setAttribute('opacity', (lim(qChip) * blink).toFixed(3));
    if (xSueldo) xSueldo.setAttribute('opacity', lim(qSueldo).toFixed(3));
    if (xSaldo) xSaldo.setAttribute('opacity', lim(qSaldo).toFixed(3));
    if (tieneCaja) tieneCaja.setAttribute('stroke', lim(qTiene) > 0.5 ? C.verde : C.tinta);
    if (debes) debes.setAttribute('opacity', mezcla(0.25, 1, lim(qDebes)).toFixed(3));
    if (pagas) pagas.setAttribute('opacity', mezcla(0.25, 1, lim(qPagas)).toFixed(3));
  };
  return obj;
}

/** Caja con cinta enviando listado a edificio + sello VENDIDO (B8). 540×210. */
export function crearCajaEnvioLista(padre) {
  const html = `<svg width="540" height="210" viewBox="0 0 540 210" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Flecha envío -->
    <path d="M180 112 H338" stroke="${C.tinta}" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
    <path d="M326 94 L356 112 L326 130 Z" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
    <!-- Caja con cinta -->
    <g class="ce-caja" transform="translate(110 112)">
      <rect x="-74" y="-56" width="148" height="112" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="-18" y="-56" width="36" height="112" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="0" y="10" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">LISTA</text>
    </g>
    <!-- Edificio comprador -->
    <g transform="translate(432 112)">
      <path d="M-74 -30 L0 -76 L74 -30 Z" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
      <rect x="-64" y="-30" width="128" height="96" rx="10" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="26" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">EMPRESA</text>
    </g>
    <!-- Sello VENDIDO -->
    <g class="ce-sello" opacity="0" transform="translate(270 110) rotate(-8)">
      <rect x="-114" y="-34" width="228" height="68" rx="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="12" text-anchor="middle" font-weight="900" font-size="32" fill="${C.blanco}">VENDIDO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 540, 210, { sombra: 7 });
  const caja = obj.el.querySelector('.ce-caja');
  const sello = obj.el.querySelector('.ce-sello');
  obj.actualizar = ({ qViaje = 0, qSello = 0 } = {}) => {
    const fv = lim(qViaje);
    if (caja) caja.setAttribute('transform', `translate(${mezcla(110, 250, fv).toFixed(1)} 112)`);
    const fs = lim(qSello);
    if (sello) {
      const sc = mezcla(1.4, 1.0, fs);
      sello.setAttribute('opacity', fs.toFixed(3));
      sello.setAttribute('transform', `translate(270 110) rotate(-8) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

/** BANCO X con candado SIN CUENTA + línea punteada + 4 chips orbitando (B9). 560×260. */
export function crearBancoCandado(padre) {
  const chips = [
    ['FORMULARIO', C.verde, 82, 236],
    ['TIENDA', C.oro, 226, 236],
    ['APP', C.azul, 370, 236],
    ['CONTRATO', C.violeta, 514, 236],
  ];
  const chipsSvg = chips.map(([txt, col, cx, cy], i) => {
    const fg = col === C.oro ? C.tinta : C.blanco;
    return `<g class="bc-ch-${i}" opacity="0" transform="translate(${cx} ${cy})">
      <rect x="-66" y="-25" width="132" height="50" rx="14" fill="${col}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="7" text-anchor="middle" font-weight="900" font-size="18" fill="${fg}">${txt}</text>
    </g>`;
  }).join('');

  const html = `<svg width="600" height="290" viewBox="0 0 600 290" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- BANCO X edificio -->
    <g class="bc-banco" opacity="0" transform="translate(114 96)">
      <path d="M-92 -28 L0 -78 L92 -28 Z" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
      <rect x="-82" y="-28" width="164" height="100" rx="12" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="14" text-anchor="middle" font-weight="900" font-size="25" fill="${C.azul}">BANCO X</text>
      <rect x="-70" y="28" width="140" height="32" rx="8" fill="${C.rojo}"/>
      <text x="0" y="51" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">SIN CUENTA</text>
    </g>
    <!-- Candado -->
    <g class="bc-candado" opacity="0" transform="translate(274 96)">
      <path d="M-18 -14 V-32 C-18 -48 18 -48 18 -32 V-14" fill="none" stroke="${C.tinta}" stroke-width="7"/>
      <rect x="-28" y="-14" width="56" height="46" rx="10" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <circle cx="0" cy="8" r="7" fill="${C.tinta}"/>
    </g>
    <!-- Línea punteada hacia teléfono -->
    <line x1="312" y1="96" x2="390" y2="96" stroke="${C.violeta}" stroke-width="6" stroke-dasharray="10 8"/>
    ${chipsSvg}
  </svg>`;
  const obj = objeto(padre, html, 600, 290, { sombra: 6 });
  const banco = obj.el.querySelector('.bc-banco');
  const candado = obj.el.querySelector('.bc-candado');
  obj.actualizar = ({ qBanco = 0, qCandado = 0, qChips = [0, 0, 0, 0], t = 0 } = {}) => {
    if (banco) banco.setAttribute('opacity', lim(qBanco).toFixed(3));
    if (candado) candado.setAttribute('opacity', lim(qCandado).toFixed(3));
    chips.forEach(([, , cx, cy], i) => {
      const ch = obj.el.querySelector(`.bc-ch-${i}`);
      const fq = lim(qChips[i] || 0);
      if (ch) {
        const dy = Math.sin(t * 3 + i * 1.4) * 8;
        ch.setAttribute('opacity', fq.toFixed(3));
        ch.setAttribute('transform', `translate(${cx} ${(cy + dy).toFixed(1)}) scale(${mezcla(0.7, 1.0, fq).toFixed(3)})`);
      }
    });
  };
  return obj;
}

/** Contrato largo inclinado con zoom a "socios comerciales" y 3 listas cruzadas (B10). 540×430. */
export function crearContrato(padre) {
  const html = `<svg width="540" height="430" viewBox="0 0 540 430" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Documento contrato -->
    <g class="ct-doc" transform="translate(270 184) rotate(-3)">
      <rect x="-185" y="-170" width="370" height="328" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="-155" y="-146" width="310" height="44" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="-116" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">CONTRATO</text>
      <rect x="-150" y="-82" width="300" height="16" rx="6" fill="${C.azulPapel}"/>
      <rect x="-150" y="-54" width="260" height="16" rx="6" fill="${C.azulPapel}"/>
      <rect x="-150" y="-26" width="286" height="16" rx="6" fill="${C.azulPapel}"/>
      <!-- Franja de letra pequeña (el chiste intencional) -->
      <rect class="ct-franja" x="-158" y="18" width="316" height="74" rx="12" fill="${C.crema}" stroke="${C.violeta}" stroke-width="5"/>
      <text x="0" y="48" text-anchor="middle" font-weight="800" font-size="9" fill="${C.gris}">ACEPTAS COMPARTIR TODOS TUS DATOS DE CONTACTO CON</text>
      <text class="ct-socios" x="0" y="72" text-anchor="middle" font-weight="900" font-size="14" fill="${C.violeta}">SOCIOS COMERCIALES Y TERCEROS</text>
    </g>
    <!-- Lupa zoom -->
    <g class="ct-lupa" opacity="0" transform="translate(350 245)">
      <circle cx="0" cy="0" r="52" fill="${C.blanco}" fill-opacity="0.32" stroke="${C.violeta}" stroke-width="9"/>
      <circle cx="0" cy="0" r="52" fill="none" stroke="${C.tinta}" stroke-width="4"/>
      <line x1="38" y1="38" x2="80" y2="80" stroke="${C.tinta}" stroke-width="14" stroke-linecap="round"/>
    </g>
    <!-- 3 mini-listas mezclándose debajo del contrato -->
    <g class="ct-m0" opacity="0" transform="translate(110 388) rotate(-8)">
      <rect x="-72" y="-26" width="144" height="52" rx="12" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">COMPRAN</text>
    </g>
    <g class="ct-m1" opacity="0" transform="translate(270 388)">
      <rect x="-72" y="-26" width="144" height="52" rx="12" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">VENDEN</text>
    </g>
    <g class="ct-m2" opacity="0" transform="translate(430 388) rotate(8)">
      <rect x="-72" y="-26" width="144" height="52" rx="12" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">COMBINAN</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 540, 440, { sombra: 8 });
  const lupa = obj.el.querySelector('.ct-lupa');
  const franja = obj.el.querySelector('.ct-franja');
  const m0 = obj.el.querySelector('.ct-m0');
  const m1 = obj.el.querySelector('.ct-m1');
  const m2 = obj.el.querySelector('.ct-m2');
  obj.actualizar = ({ qSocios = 0, qCompran = 0, qVenden = 0, qCombinan = 0, t = 0 } = {}) => {
    const fs = lim(qSocios);
    const qC = lim(qCompran);
    const qV = lim(qVenden);
    const qM = lim(qCombinan);
    if (lupa) {
      const lx = mezcla(410, 270, fs) + Math.sin(t * 2.5) * 6;
      const ly = mezcla(140, 244, fs);
      lupa.setAttribute('opacity', (fs * (1 - qC * 0.85)).toFixed(3));
      lupa.setAttribute('transform', `translate(${lx.toFixed(1)} ${ly.toFixed(1)}) scale(${mezcla(0.75, 1.12, fs).toFixed(2)})`);
    }
    if (franja) franja.setAttribute('fill', fs > 0.45 ? C.oroRealce : C.crema);
    if (m0) {
      m0.setAttribute('opacity', qC.toFixed(3));
      m0.setAttribute('transform', `translate(${mezcla(96, 178, qM).toFixed(1)} 388) rotate(${mezcla(-8, -3, qM).toFixed(1)})`);
    }
    if (m1) m1.setAttribute('opacity', qV.toFixed(3));
    if (m2) {
      m2.setAttribute('opacity', qM.toFixed(3));
      m2.setAttribute('transform', `translate(${mezcla(444, 362, qM).toFixed(1)} 388) rotate(${mezcla(8, 3, qM).toFixed(1)})`);
    }
  };
  return obj;
}

/** PLANO HÉROE (B11): tu número en mono gigante (>= 380 px) + 4 flechas de colores + ? violeta gigante + NO TE LO DICEN. 600×460. */
export function crearFlechasFuente(padre) {
  const fuentes = [
    ['TIENDA', C.oro, C.tinta, 108, 72, 232, 180],
    ['APP', C.azul, C.blanco, 492, 72, 368, 180],
    ['BANCO', C.ambar, C.tinta, 108, 392, 232, 282],
    ['FORMULARIO', C.verde, C.blanco, 492, 392, 368, 282],
  ];
  const fuentesSvg = fuentes.map(([txt, bg, fg, x0, y0, x1, y1], i) =>
    `<g class="ff-f-${i}">
      <line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${bg}" stroke-width="10" stroke-linecap="round"/>
      <rect x="${x0 - 82}" y="${y0 - 26}" width="164" height="52" rx="14" fill="${bg}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="${x0}" y="${y0 + 8}" text-anchor="middle" font-weight="900" font-size="20" fill="${fg}">${txt}</text>
    </g>`
  ).join('');

  const html = `<svg width="600" height="460" viewBox="0 0 600 460" style="display:block;overflow:visible;font-family:${FUENTE}">
    ${fuentesSvg}
    <!-- Tu número gigante al centro (>= 420 px) -->
    <rect x="70" y="182" width="460" height="98" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <text x="300" y="246" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="44" fill="${C.tinta}">55-••••-8910</text>
    <!-- ? violeta gigante -->
    <g class="ff-q" opacity="0" transform="translate(300 228)">
      <circle cx="0" cy="0" r="144" fill="${C.violeta}" fill-opacity="0.24" stroke="${C.violeta}" stroke-width="10"/>
      <text x="0" y="76" text-anchor="middle" font-weight="900" font-size="210" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="6">?</text>
    </g>
    <!-- Sello NO TE LO DICEN -->
    <g class="ff-sello" opacity="0" transform="translate(300 326) rotate(-4)">
      <rect x="-152" y="-32" width="304" height="64" rx="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="11" text-anchor="middle" font-weight="900" font-size="28" fill="${C.blanco}">NO TE LO DICEN</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 600, 460, { sombra: 8 });
  const qEl = obj.el.querySelector('.ff-q');
  const sello = obj.el.querySelector('.ff-sello');
  obj.actualizar = ({ qCual = 0, qSello = 0, t = 0 } = {}) => {
    const fq = lim(qCual);
    if (qEl) {
      const pulso = fq > 0 ? 1 + 0.08 * Math.sin(t * 10) : 0.7;
      const op = fq * (0.72 + 0.28 * Math.sin(t * 9));
      qEl.setAttribute('opacity', lim(op, 0, 1).toFixed(3));
      qEl.setAttribute('transform', `translate(300 228) scale(${pulso.toFixed(3)})`);
    }
    const fs = lim(qSello);
    if (sello) {
      sello.setAttribute('opacity', fs.toFixed(3));
      sello.setAttribute('transform', `translate(300 326) rotate(-4) scale(${mezcla(1.35, 1.0, fs).toFixed(3)})`);
    }
  };
  return obj;
}

/** Pantalla de ajustes PASO 1 con interruptor OFF + candado + NO LLAMAR + tarjeta quieta (B12). 560×440. */
export function crearInterruptor(padre) {
  const html = `<svg width="560" height="440" viewBox="0 0 560 440" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Tarjeta ajustes -->
    <rect x="20" y="14" width="520" height="332" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="20" y="14" width="520" height="58" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="280" y="52" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">PRIVACIDAD DEL BANCO</text>
    <!-- Texto opción -->
    <text x="48" y="128" text-anchor="start" font-weight="900" font-size="23" fill="${C.tinta}">Compartir datos</text>
    <text x="48" y="158" text-anchor="start" font-weight="800" font-size="22" fill="${C.gris}">con terceros y publicidad</text>
    <!-- Interruptor gigante -->
    <g transform="translate(382 104)">
      <rect class="in-pista" x="0" y="0" width="128" height="64" rx="32" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <circle class="in-perilla" cx="96" cy="32" r="24" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    </g>
    <text class="in-estado" x="446" y="196" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.verde}">ON</text>
    <!-- Sello NO LLAMAR -->
    <g class="in-sello" opacity="0" transform="translate(186 262) rotate(-3)">
      <rect x="-148" y="-32" width="296" height="64" rx="16" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">REGISTRO NO LLAMAR</text>
    </g>
    <!-- Candado verde -->
    <g class="in-candado" opacity="0" transform="translate(446 264)">
      <path d="M-20 -12 V-34 C-20 -52 20 -52 20 -34 V-12" fill="none" stroke="${C.tinta}" stroke-width="8"/>
      <rect x="-32" y="-12" width="64" height="52" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <path d="M-12 14 L-3 23 L14 4" fill="none" stroke="${C.blanco}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <!-- Rótulo guardable abajo -->
    <g class="in-guarda" opacity="0" transform="translate(280 392)">
      <rect x="-210" y="-30" width="420" height="60" rx="18" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="10" text-anchor="middle" font-weight="900" font-size="26" fill="${C.tinta}">PASO 1 · GUÁRDALO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 560, 440, { sombra: 8 });
  const pista = obj.el.querySelector('.in-pista');
  const perilla = obj.el.querySelector('.in-perilla');
  const estadoEl = obj.el.querySelector('.in-estado');
  const sello = obj.el.querySelector('.in-sello');
  const candado = obj.el.querySelector('.in-candado');
  const guarda = obj.el.querySelector('.in-guarda');
  obj.actualizar = ({ qOff = 0, qSello = 0, qGuarda = 0, t = 0 } = {}) => {
    const fo = lim(qOff);
    if (pista) pista.setAttribute('fill', fo > 0.5 ? C.gris : C.verde);
    if (perilla) perilla.setAttribute('cx', mezcla(96, 32, fo).toFixed(1));
    if (estadoEl) {
      estadoEl.textContent = fo > 0.5 ? 'OFF' : 'ON';
      estadoEl.setAttribute('fill', fo > 0.5 ? C.rojo : C.verde);
    }
    if (candado) candado.setAttribute('opacity', fo.toFixed(3));
    if (sello) sello.setAttribute('opacity', lim(qSello).toFixed(3));
    if (guarda) {
      const fg = lim(qGuarda);
      const pul = fg > 0.8 ? 1 + 0.025 * Math.sin(t * 4.5) : 1;
      guarda.setAttribute('opacity', fg.toFixed(3));
      guarda.setAttribute('transform', `translate(280 392) scale(${pul.toFixed(3)})`);
    }
  };
  return obj;
}

/** Globo gigante >= 520 px para PASO 2 + chip EN MUCHOS PAÍSES + tarjeta PASO 2 · GUÁRDALO (B13). 560×260. */
export function crearGloboGigante(padre) {
  const html = `<svg width="560" height="270" viewBox="0 0 560 270" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Globo gigante (540 px de ancho) -->
    <g class="gg-globo" transform="translate(280 86)">
      <rect x="-268" y="-72" width="536" height="144" rx="28" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="0" y="-12" text-anchor="middle" font-weight="900" font-size="29" fill="${C.azul}">¿DE DÓNDE OBTUVIERON</text>
      <text x="0" y="34" text-anchor="middle" font-weight="900" font-size="34" fill="${C.rojo}">MI NÚMERO?</text>
    </g>
    <!-- Chip EN MUCHOS PAÍSES -->
    <g class="gg-chip" opacity="0" transform="translate(280 184)">
      <rect x="-150" y="-24" width="300" height="48" rx="14" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">EN MUCHOS PAÍSES</text>
    </g>
    <!-- Tarjeta PASO 2 · GUÁRDALO -->
    <g class="gg-guarda" opacity="0" transform="translate(280 242)">
      <rect x="-200" y="-26" width="400" height="54" rx="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="25" fill="${C.tinta}">PASO 2 · GUÁRDALO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 560, 270, { sombra: 8 });
  const globo = obj.el.querySelector('.gg-globo');
  const chip = obj.el.querySelector('.gg-chip');
  const guarda = obj.el.querySelector('.gg-guarda');
  obj.actualizar = ({ qGlobo = 0, qChip = 0, qGuarda = 0, t = 0 } = {}) => {
    const fg = lim(qGlobo);
    if (globo) {
      const sc = mezcla(0.75, 1.0, fg) * (fg > 0.7 ? 1 + 0.03 * Math.sin(t * 7) : 1);
      globo.setAttribute('opacity', fg.toFixed(3));
      globo.setAttribute('transform', `translate(280 86) scale(${sc.toFixed(3)})`);
    }
    if (chip) chip.setAttribute('opacity', lim(qChip).toFixed(3));
    if (guarda) guarda.setAttribute('opacity', lim(qGuarda).toFixed(3));
  };
  return obj;
}

/** Calendario HOY -> MAÑANA con botón ACEPTAR tachado, folleto que permanece con check y nota legal (B14). 580×440. */
export function crearCalendarioDia(padre) {
  const html = `<svg width="580" height="440" viewBox="0 0 580 440" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Calendario (izq) -->
    <g transform="translate(152 192)">
      <rect x="-126" y="-138" width="252" height="276" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect class="cd-cal-hdr" x="-126" y="-138" width="252" height="58" rx="20" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text class="cd-cal-tit" x="0" y="-100" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">HOY · DÍA DE PAGO</text>
      <text class="cd-cal-dia" x="0" y="-2" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="44" fill="${C.tinta}">HOY</text>
      <!-- Botón ACEPTAR -->
      <rect x="-98" y="42" width="196" height="58" rx="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="80" text-anchor="middle" font-weight="900" font-size="26" fill="${C.tinta}">ACEPTAR</text>
      <!-- X roja sobre ACEPTAR -->
      <g class="cd-x" opacity="0">
        <line x1="-88" y1="92" x2="88" y2="50" stroke="${C.rojo}" stroke-width="12" stroke-linecap="round"/>
        <line x1="-88" y1="50" x2="88" y2="92" stroke="${C.rojo}" stroke-width="12" stroke-linecap="round"/>
      </g>
    </g>
    <!-- Folleto oferta (der) -->
    <g class="cd-folleto" transform="translate(432 192)">
      <rect class="cd-fol-caja" x="-118" y="-118" width="236" height="236" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="-94" y="-92" width="188" height="44" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="-62" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">BUENA OFERTA</text>
      <text x="0" y="-2" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">SIGUE AHÍ</text>
      <text x="0" y="28" text-anchor="middle" font-weight="900" font-size="20" fill="${C.gris}">EJEMPLO</text>
      <!-- Check verde -->
      <g class="cd-chk" opacity="0" transform="translate(0 74)">
        <circle cx="0" cy="0" r="24" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
        <path d="M-11 0 L-3 9 L12 -9" fill="none" stroke="${C.blanco}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>
    <!-- Sello ESPERA 1 DÍA -->
    <g class="cd-sello" opacity="0" transform="translate(290 364)">
      <rect x="-152" y="-28" width="304" height="56" rx="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="26" fill="${C.tinta}">ESPERA 1 DÍA</text>
    </g>
    <!-- Nota legal pequeña obligatoria en B14 -->
    <text x="290" y="424" text-anchor="middle" font-weight="700" font-size="16" fill="${C.gris}">Informativo · no es asesoría financiera</text>
  </svg>`;
  const obj = objeto(padre, html, 580, 440, { sombra: 8 });
  const xEl = obj.el.querySelector('.cd-x');
  const calHdr = obj.el.querySelector('.cd-cal-hdr');
  const calTit = obj.el.querySelector('.cd-cal-tit');
  const calDia = obj.el.querySelector('.cd-cal-dia');
  const folCaja = obj.el.querySelector('.cd-fol-caja');
  const chk = obj.el.querySelector('.cd-chk');
  const sello = obj.el.querySelector('.cd-sello');
  obj.actualizar = ({ qNunca = 0, qBuena = 0, qManana = 0, t = 0 } = {}) => {
    if (xEl) xEl.setAttribute('opacity', lim(qNunca).toFixed(3));
    const fb = lim(qBuena);
    if (folCaja) folCaja.setAttribute('fill', fb > 0.4 ? C.crema : C.papel);
    const fm = lim(qManana);
    const cambio = fm > 0.5;
    if (calHdr) calHdr.setAttribute('fill', cambio ? C.verde : C.rojo);
    if (calTit) calTit.textContent = cambio ? 'MAÑANA · DÍA +1' : 'HOY · DÍA DE PAGO';
    if (calDia) calDia.textContent = cambio ? 'MAÑANA' : 'HOY';
    if (chk) chk.setAttribute('opacity', fm.toFixed(3));
    if (sello) {
      const sc = fm > 0.2 ? mezcla(1.3, 1.0, fm) * (1 + 0.03 * Math.sin(t * 5)) : 0.8;
      sello.setAttribute('opacity', fm.toFixed(3));
      sello.setAttribute('transform', `translate(290 364) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

/** Caja de comentarios + encuesta 2 chips (EL MISMO DÍA / CASUALIDAD) + rótulo compartir (B15 cierre quieto >= 3 s). 580×440. */
export function crearCajaComentario(padre) {
  const html = `<svg width="580" height="440" viewBox="0 0 580 440" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Rótulo compartir arriba -->
    <g class="cc-share" opacity="0" transform="translate(290 38)">
      <rect x="-272" y="-28" width="544" height="56" rx="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <!-- Ícono compartir SVG -->
      <circle cx="-246" cy="0" r="6.5" fill="${C.blanco}"/>
      <circle cx="-226" cy="-11" r="6.5" fill="${C.blanco}"/>
      <circle cx="-226" cy="11" r="6.5" fill="${C.blanco}"/>
      <line x1="-246" y1="0" x2="-226" y2="-11" stroke="${C.blanco}" stroke-width="3.5"/>
      <line x1="-246" y1="0" x2="-226" y2="11" stroke="${C.blanco}" stroke-width="3.5"/>
      <text x="20" y="7" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">MÁNDASELO A ALGUIEN QUE YA LO VIVIÓ</text>
    </g>
    <!-- Caja principal comentarios -->
    <rect x="16" y="82" width="548" height="348" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="16" y="82" width="548" height="54" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="290" y="117" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">DEMUÉSTRAME QUE ME EQUIVOCO</text>
    <!-- Input comentario con cursor parpadeando -->
    <rect x="38" y="152" width="504" height="82" rx="16" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="58" y="188" text-anchor="start" font-weight="900" font-size="21" fill="${C.tinta}">¿TE LLAMARON EL MISMO DÍA</text>
    <text x="58" y="218" text-anchor="start" font-weight="900" font-size="21" fill="${C.azul}">QUE TE DEPOSITARON?</text>
    <rect class="cc-cursor" x="358" y="195" width="5" height="26" rx="2" fill="${C.rojo}"/>
    <!-- Encuesta 2 chips -->
    <g class="cc-votos" opacity="0">
      <rect x="38" y="254" width="504" height="62" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect class="cc-bar-a" x="46" y="262" width="120" height="46" rx="12" fill="${C.oro}" opacity="0.45"/>
      <text x="68" y="294" text-anchor="start" font-weight="900" font-size="22" fill="${C.tinta}">EL MISMO DÍA</text>
      <text class="cc-pct-a" x="518" y="294" text-anchor="end" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.oroBorde}">78%</text>

      <rect x="38" y="334" width="504" height="62" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect class="cc-bar-b" x="46" y="342" width="70" height="46" rx="12" fill="${C.azul}" opacity="0.32"/>
      <text x="68" y="374" text-anchor="start" font-weight="900" font-size="22" fill="${C.tinta}">CASUALIDAD</text>
      <text class="cc-pct-b" x="518" y="374" text-anchor="end" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.azul}">22%</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 580, 440, { sombra: 8 });
  const share = obj.el.querySelector('.cc-share');
  const cursor = obj.el.querySelector('.cc-cursor');
  const votos = obj.el.querySelector('.cc-votos');
  const barA = obj.el.querySelector('.cc-bar-a');
  const barB = obj.el.querySelector('.cc-bar-b');
  const pctA = obj.el.querySelector('.cc-pct-a');
  const pctB = obj.el.querySelector('.cc-pct-b');
  obj.actualizar = ({ qShare = 0, qVotos = 0, qCursor = 0, t = 0 } = {}) => {
    if (share) share.setAttribute('opacity', lim(qShare).toFixed(3));
    const visC = qCursor > 0.1 && Math.sin(t * 7) >= 0 ? '1' : '0.08';
    if (cursor) cursor.setAttribute('opacity', visC);
    const fv = lim(qVotos);
    if (votos) votos.setAttribute('opacity', fv.toFixed(3));
    const osc = Math.sin(t * 2.2) * 14;
    if (barA) barA.setAttribute('width', (mezcla(90, 360, fv) + osc).toFixed(1));
    if (barB) barB.setAttribute('width', (mezcla(60, 176, fv) - osc * 0.6).toFixed(1));
    if (pctA) pctA.textContent = `${Math.round(mezcla(50, 78, fv))}%`;
    if (pctB) pctB.textContent = `${Math.round(mezcla(50, 22, fv))}%`;
  };
  return obj;
}

/** Sello estampable de goma (máx <= 4 beats). 260×88. */
export function crearSello(padre, { texto = 'EJEMPLO', color = C.rojo, colorTexto = C.blanco } = {}) {
  const html = `<svg width="260" height="88" viewBox="0 0 260 88" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="244" height="72" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="16" y="16" width="228" height="56" rx="10" fill="none" stroke="${colorTexto}" stroke-width="3" stroke-dasharray="10 6" opacity="0.85"/>
    <text x="130" y="54" text-anchor="middle" font-weight="900" font-size="26" fill="${colorTexto}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 260, 88, { sombra: 6 });
}

/** Cápsula editorial de nota (máx <= 4 beats). */
export function crearBocadilloNota(padre, { texto = 'DATO', fondo = C.azul, color = C.blanco, ancho = 240 } = {}) {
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
