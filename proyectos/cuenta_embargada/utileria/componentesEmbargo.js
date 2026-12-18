// Catálogo SVG editorial Papel 2D para `cuenta_embargada` (Metáfora EL SELLO · 16 beats).
// Trazos gruesos 4–6.5 px en #1A1A1A, paleta cerrada `C` (sin C.violeta), cero emojis Unicode, determinismo puro (hash01).
import { objeto, C, FUENTE, FUENTE_MONO, lim, mezcla, hash01, SVG_MONEDA, SVG_CHECK, SVG_X } from './embargo.js';

/** Banner ancho de notificación bancaria (600×210). */
export function crearBannerNotificacion(padre, {
  titulo = 'BANCO · DEPÓSITO RECIBIDO',
  monto = '+$1.200',
  etiqueta = 'SUELDO',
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
    <text class="bn-monto" x="205" y="152" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="64" fill="${acento}">${monto}</text>
    <rect x="386" y="84" width="182" height="44" rx="12" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="477" y="114" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">${etiqueta}</text>
    <rect x="386" y="138" width="182" height="40" rx="12" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="477" y="166" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">${subtitulo}</text>
  </svg>`;
  const obj = objeto(padre, html, 600, 210, { sombra: 8 });
  const montoEl = obj.el.querySelector('.bn-monto');
  obj.fijarMonto = (txt) => { if (montoEl) montoEl.textContent = txt; };
  obj.vibrar = (t, amp = 5) => Math.sin(t * 42) * amp;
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
export function crearBocadilloNota(padre, { texto = 'DATO', fondo = C.azul, color = C.blanco, ancho = 250, tachado = false, campana = false } = {}) {
  const w = Math.max(200, ancho);
  const icono = campana
    ? `<g transform="translate(34 39)">
        <path d="M-9 6 H9 L7 -4 C7 -10 -7 -10 -7 -4 Z" fill="${color}" stroke="${C.tinta}" stroke-width="2.5"/>
        <circle cx="0" cy="9" r="3" fill="${color}"/>
        <line x1="-13" y1="-10" x2="13" y2="12" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
      </g>`
    : '';
  const xTxt = campana ? Math.round(w / 2) + 12 : Math.round(w / 2);
  const tachaSvg = tachado
    ? `<line x1="22" y1="54" x2="${w - 22}" y2="24" stroke="${C.rojo}" stroke-width="7" stroke-linecap="round"/>`
    : '';
  const html = `<svg width="${w}" height="78" viewBox="0 0 ${w} 78" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="8" width="${w - 12}" height="62" rx="31" fill="${fondo}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect x="14" y="15" width="${w - 28}" height="48" rx="24" fill="none" stroke="${color}" stroke-width="2.5" opacity="0.55"/>
    ${icono}
    <text x="${xTxt}" y="47" text-anchor="middle" font-weight="900" font-size="22" fill="${color}">${texto}</text>
    ${tachaSvg}
  </svg>`;
  return objeto(padre, html, w, 78, { sombra: 5 });
}

/** Partículas deterministas de acento para capas.frente (ignoradas en anti-monotonía de lint_beats). */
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

// ---------------------------------------------------------------- Componentes propios de `cuenta_embargada`

/** Tarjeta bancaria genérica «TU BANCO» (520×330): chip, saldo $1.200 + EJEMPLO, cadena, candado y sello EMBARGO (B1, B3). */
export function crearTarjetaBanco(padre, { saldoInicial = '$1.200', colorCabecera = C.azul } = {}) {
  // Cadenas diagonales en extremos/bordes para mantener legible el saldo $1.200 a 120 px
  const eslabones1 = Array.from({ length: 9 }, (_, i) => {
    const cx = 42 + i * 54;
    const cy = 290 - i * 24;
    return `<ellipse cx="${cx}" cy="${cy}" rx="20" ry="10" transform="rotate(-24 ${cx} ${cy})" fill="${i % 2 ? C.crema : C.gris}" stroke="${C.tinta}" stroke-width="4.2"/>`;
  }).join('');
  const eslabones2 = Array.from({ length: 6 }, (_, i) => {
    const cx = 230 + i * 48;
    const cy = 96 + i * 32;
    return `<ellipse cx="${cx}" cy="${cy}" rx="18" ry="9" transform="rotate(32 ${cx} ${cy})" fill="${i % 2 ? C.gris : C.crema}" stroke="${C.tinta}" stroke-width="4"/>`;
  }).join('');

  const html = `<svg width="520" height="330" viewBox="0 0 520 330" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Cuerpo tarjeta -->
    <rect x="12" y="14" width="496" height="302" rx="28" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <!-- Cabecera azul -->
    <rect x="12" y="14" width="496" height="68" rx="24" fill="${colorCabecera}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="12" y="56" width="496" height="26" fill="${colorCabecera}"/>
    <line x1="12" y1="82" x2="508" y2="82" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="42" y="58" text-anchor="start" font-weight="900" font-size="28" fill="${C.blanco}">TU BANCO</text>
    <!-- Sello EJEMPLO -->
    <rect x="336" y="28" width="146" height="38" rx="11" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="409" y="55" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">EJEMPLO</text>

    <!-- Chip dorado -->
    <rect x="44" y="114" width="76" height="56" rx="12" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5"/>
    <line x1="44" y1="142" x2="120" y2="142" stroke="${C.tinta}" stroke-width="3.5"/>
    <line x1="82" y1="114" x2="82" y2="170" stroke="${C.tinta}" stroke-width="3.5"/>

    <!-- Saldo gigante -->
    <text x="150" y="128" text-anchor="start" font-weight="900" font-size="22" fill="${C.gris}">SALDO DISPONIBLE</text>
    <text class="tb-saldo" x="148" y="206" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="72" fill="${C.tinta}">${saldoInicial}</text>
    <text x="44" y="278" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.gris}">•••• •••• •••• 4820</text>

    <!-- Cadenas cruzadas encima -->
    <g class="tb-cadena" opacity="0">
      ${eslabones1}
      ${eslabones2}
    </g>

    <!-- Candado dorado al centro-derecha -->
    <g class="tb-candado" opacity="0" transform="translate(418 228)">
      <path class="tb-cand-arco" d="M-24 -12 V-36 C-24 -62 24 -62 24 -36 V-12" fill="none" stroke="${C.tinta}" stroke-width="11" stroke-linecap="round"/>
      <path class="tb-cand-arco2" d="M-24 -12 V-36 C-24 -62 24 -62 24 -36 V-12" fill="none" stroke="${C.crema}" stroke-width="5" stroke-linecap="round"/>
      <rect x="-38" y="-12" width="76" height="62" rx="15" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
      <circle cx="0" cy="14" r="9" fill="${C.tinta}"/>
      <rect x="-4" y="18" width="8" height="16" rx="3" fill="${C.tinta}"/>
    </g>

    <!-- Sello rojo EMBARGO gigante -->
    <g class="tb-sello" opacity="0" transform="translate(260 174) rotate(-9)">
      <rect x="-188" y="-54" width="376" height="108" rx="22" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="7"/>
      <rect x="-176" y="-42" width="352" height="84" rx="14" fill="none" stroke="${C.blanco}" stroke-width="4" stroke-dasharray="14 8"/>
      <text x="0" y="19" text-anchor="middle" font-weight="900" font-size="56" fill="${C.blanco}">EMBARGO</text>
    </g>
  </svg>`;

  const obj = objeto(padre, html, 520, 330, { sombra: 9 });
  const saldoEl = obj.el.querySelector('.tb-saldo');
  const cadenaEl = obj.el.querySelector('.tb-cadena');
  const candEl = obj.el.querySelector('.tb-candado');
  const arco1 = obj.el.querySelector('.tb-cand-arco');
  const arco2 = obj.el.querySelector('.tb-cand-arco2');
  const selloEl = obj.el.querySelector('.tb-sello');

  obj.actualizar = ({ qCadena = 0, qSello = 0, qCandado = 0, saldo = null, t = 0 } = {}) => {
    if (saldoEl && saldo !== null) saldoEl.textContent = saldo;
    const fc = lim(qCadena);
    if (cadenaEl) {
      cadenaEl.setAttribute('opacity', fc.toFixed(3));
      const scC = mezcla(1.28, 1.0, fc);
      cadenaEl.setAttribute('transform', `translate(260 165) scale(${scC.toFixed(3)}) translate(-260 -165)`);
    }
    const fk = lim(qCandado);
    if (candEl) {
      candEl.setAttribute('opacity', fk > 0.02 ? '1' : '0');
      const dyArc = (1 - fk) * -18;
      if (arco1) arco1.setAttribute('transform', `translate(0 ${dyArc.toFixed(1)})`);
      if (arco2) arco2.setAttribute('transform', `translate(0 ${dyArc.toFixed(1)})`);
      const pul = fk > 0.9 ? 1 + 0.03 * Math.sin(t * 5) : mezcla(0.7, 1.0, fk);
      candEl.setAttribute('transform', `translate(418 228) scale(${pul.toFixed(3)})`);
    }
    const fs = lim(qSello);
    if (selloEl) {
      const scS = mezcla(1.65, 1.0, fs);
      selloEl.setAttribute('opacity', fs.toFixed(3));
      selloEl.setAttribute('transform', `translate(260 174) rotate(-9) scale(${scS.toFixed(3)})`);
    }
  };
  return obj;
}

/** Mazo de juez con base (240×260). `qGolpe` 0->1 cae y golpea con rebote (B1, B3, B5). */
export function crearMazo(padre) {
  const html = `<svg width="240" height="260" viewBox="0 0 240 260" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Base madera -->
    <rect x="34" y="194" width="172" height="38" rx="14" fill="${C.madera}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="52" y="180" width="136" height="18" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
    <!-- Brazo mazo que gira -->
    <g class="mz-brazo" transform="translate(168 176) rotate(-42)">
      <!-- Mango -->
      <rect x="-112" y="-10" width="120" height="20" rx="10" fill="${C.madera}" stroke="${C.tinta}" stroke-width="5.5"/>
      <!-- Cabeza del mazo -->
      <rect x="-132" y="-44" width="54" height="88" rx="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="-126" y="-44" width="42" height="14" rx="6" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5"/>
      <rect x="-126" y="30" width="42" height="14" rx="6" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5"/>
    </g>
    <!-- Líneas de choque -->
    <g class="mz-choque" opacity="0" transform="translate(76 176)">
      <line x1="-32" y1="-16" x2="-50" y2="-28" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round"/>
      <line x1="0" y1="-26" x2="0" y2="-46" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round"/>
      <line x1="32" y1="-16" x2="50" y2="-28" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 240, 260, { sombra: 7 });
  const brazo = obj.el.querySelector('.mz-brazo');
  const choque = obj.el.querySelector('.mz-choque');
  obj.actualizar = ({ qGolpe = 0, t = 0 } = {}) => {
    const fg = lim(qGolpe);
    const reb = fg > 0.78 ? Math.sin((fg - 0.78) * 18) * 6 : 0;
    const ang = mezcla(-48, 0, fg) + reb + Math.sin(t * 2.5) * 1.2;
    if (brazo) brazo.setAttribute('transform', `translate(168 176) rotate(${ang.toFixed(2)})`);
    if (choque) choque.setAttribute('opacity', fg > 0.78 ? (0.45 + 0.55 * Math.abs(Math.sin(t * 14))).toFixed(2) : '0');
  };
  return obj;
}

/** Terminal de cobro con tarjeta insertándose y pantalla FONDOS NO DISPONIBLES (440×520, B2). */
export function crearTerminalPago(padre) {
  const html = `<svg width="440" height="520" viewBox="0 0 440 520" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Ranura inferior + Tarjeta que se inserta -->
    <g class="tp-tarjeta" transform="translate(220 430)">
      <rect x="-112" y="-10" width="224" height="136" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="-112" y="-10" width="224" height="36" rx="14" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="16" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">TU BANCO</text>
      <rect x="-86" y="42" width="44" height="32" rx="7" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="90" y="66" text-anchor="end" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.tinta}">$1.200</text>
      <text x="0" y="104" text-anchor="middle" font-weight="900" font-size="18" fill="${C.gris}">EJEMPLO</text>
    </g>

    <!-- Carcasa terminal -->
    <rect x="64" y="14" width="312" height="388" rx="34" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="82" y="34" width="276" height="184" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
    <!-- Pantalla estado -->
    <rect class="tp-pant" x="88" y="40" width="264" height="172" rx="16" fill="${C.blanco}"/>
    <text class="tp-tit" x="220" y="88" text-anchor="middle" font-weight="900" font-size="24" fill="${C.azul}">SÚPER · COBRO</text>
    <text class="tp-sub" x="220" y="138" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="44" fill="${C.tinta}">$140</text>
    <text class="tp-pie" x="220" y="182" text-anchor="middle" font-weight="900" font-size="20" fill="${C.gris}">EJEMPLO · INSERTA</text>

    <!-- Teclado 3x3 -->
    <g transform="translate(106 238)">
      ${[0, 1, 2].map((r) => [0, 1, 2].map((c) =>
        `<rect x="${c * 82}" y="${r * 38}" width="64" height="28" rx="8" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>`
      ).join('')).join('')}
      <rect x="0" y="114" width="64" height="28" rx="8" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="3.5"/>
      <rect x="82" y="114" width="64" height="28" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3.5"/>
      <rect x="164" y="114" width="64" height="28" rx="8" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5"/>
    </g>
    <!-- Boca de ranura -->
    <rect x="100" y="388" width="240" height="18" rx="9" fill="${C.tinta}"/>
  </svg>`;

  const obj = objeto(padre, html, 440, 520, { sombra: 9 });
  const tar = obj.el.querySelector('.tp-tarjeta');
  const pant = obj.el.querySelector('.tp-pant');
  const tit = obj.el.querySelector('.tp-tit');
  const sub = obj.el.querySelector('.tp-sub');
  const pie = obj.el.querySelector('.tp-pie');

  obj.actualizar = ({ qInsertar = 0, qRechazo = 0, t = 0 } = {}) => {
    const fi = lim(qInsertar);
    if (tar) {
      const yT = mezcla(458, 366, fi);
      tar.setAttribute('transform', `translate(220 ${yT.toFixed(1)})`);
    }
    const fr = lim(qRechazo);
    const parp = fr > 0.25 && Math.sin(t * 14) > -0.2;
    if (pant) pant.setAttribute('fill', fr > 0.25 ? (parp ? C.rojo : C.durazno) : C.blanco);
    if (tit) {
      tit.textContent = fr > 0.25 ? 'FONDOS NO' : 'SÚPER · COBRO';
      tit.setAttribute('fill', fr > 0.25 ? (parp ? C.blanco : C.rojo) : C.azul);
      tit.setAttribute('font-size', fr > 0.25 ? '30' : '24');
    }
    if (sub) {
      sub.textContent = fr > 0.25 ? 'DISPONIBLES' : '$140';
      sub.setAttribute('fill', fr > 0.25 ? (parp ? C.blanco : C.tinta) : C.tinta);
      sub.setAttribute('font-size', fr > 0.25 ? '30' : '44');
    }
    if (pie) {
      pie.textContent = fr > 0.25 ? 'PAGO RECHAZADO' : 'EJEMPLO · INSERTA';
      pie.setAttribute('fill', fr > 0.25 ? (parp ? C.oroRealce : C.tinta) : C.gris);
    }
  };
  return obj;
}

/** Documento «ORDEN JUDICIAL» con sello azul y copia duplicable (400×480, B3, B6, B10). */
export function crearOrdenJudicial(padre, { titulo = 'ORDEN JUDICIAL', selloTexto = 'JUEZ' } = {}) {
  const html = `<svg width="400" height="480" viewBox="0 0 400 480" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Copia duplicada detrás -->
    <g class="oj-copia" opacity="0" transform="translate(20 20)">
      <rect x="34" y="24" width="316" height="420" rx="22" fill="${C.crema}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="54" y="44" width="276" height="54" rx="14" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="192" y="79" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">COPIA OFICIAL</text>
    </g>
    <!-- Documento principal -->
    <rect x="26" y="20" width="316" height="420" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="46" y="40" width="276" height="58" rx="14" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="184" y="77" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">${titulo}</text>
    <!-- Renglones -->
    <rect x="52" y="124" width="264" height="20" rx="7" fill="${C.azulPapel}"/>
    <rect x="52" y="160" width="220" height="20" rx="7" fill="${C.azulPapel}"/>
    <rect class="oj-resalta" x="48" y="196" width="272" height="54" rx="12" fill="${C.crema}" stroke="${C.azul}" stroke-width="4"/>
    <text x="184" y="231" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">CONGELAR CUENTA</text>
    <rect x="52" y="268" width="244" height="18" rx="6" fill="${C.azulPapel}"/>
    <!-- Sello circular azul -->
    <g class="oj-sello" opacity="0" transform="translate(244 358)">
      <circle cx="0" cy="0" r="52" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5.5"/>
      <circle cx="0" cy="0" r="40" fill="none" stroke="${C.blanco}" stroke-width="3" stroke-dasharray="8 6"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">${selloTexto}</text>
    </g>
    <!-- Firma -->
    <path d="M58 378 Q92 346 118 374 T170 364" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
    <line x1="54" y1="394" x2="174" y2="394" stroke="${C.tinta}" stroke-width="3.5"/>
  </svg>`;

  const obj = objeto(padre, html, 400, 480, { sombra: 8 });
  const copia = obj.el.querySelector('.oj-copia');
  const sello = obj.el.querySelector('.oj-sello');
  const resalta = obj.el.querySelector('.oj-resalta');

  obj.actualizar = ({ qSello = 0, qCopia = 0, qResaltar = 0 } = {}) => {
    const fs = lim(qSello);
    if (sello) {
      sello.setAttribute('opacity', fs.toFixed(3));
      sello.setAttribute('transform', `translate(244 358) scale(${mezcla(1.45, 1.0, fs).toFixed(3)})`);
    }
    const fc = lim(qCopia);
    if (copia) {
      copia.setAttribute('opacity', fc.toFixed(3));
      copia.setAttribute('transform', `translate(${mezcla(0, 34, fc).toFixed(1)} ${mezcla(0, 22, fc).toFixed(1)})`);
    }
    if (resalta) resalta.setAttribute('fill', lim(qResaltar) > 0.4 ? C.oroRealce : C.crema);
  };
  return obj;
}

/** Línea causal en cascada de 3 pasos: DEUDA -> DEMANDA -> SENTENCIA (600×320, B4). */
export function crearLineaCausal(padre) {
  const tarjetas = [
    { cls: 'lc-1', x: 102, num: '1', tit: 'DEUDA',     col: C.ambar, fg: C.tinta },
    { cls: 'lc-2', x: 300, num: '2', tit: 'DEMANDA',   col: C.rojo,  fg: C.blanco },
    { cls: 'lc-3', x: 498, num: '3', tit: 'SENTENCIA', col: C.azul,  fg: C.blanco },
  ];
  const cardsSvg = tarjetas.map((t) => `
    <g class="${t.cls}" opacity="0.2" transform="translate(${t.x} 166)">
      <rect x="-84" y="-110" width="168" height="220" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
      <circle cx="0" cy="-68" r="26" fill="${t.col}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="-58" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${t.fg}">${t.num}</text>
      <rect x="-68" y="-20" width="136" height="50" rx="12" fill="${t.col}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="0" y="13" text-anchor="middle" font-weight="900" font-size="20" fill="${t.fg}">${t.tit}</text>
      <rect x="-56" y="48" width="112" height="12" rx="5" fill="${C.azulPapel}"/>
      <rect x="-42" y="70" width="84" height="12" rx="5" fill="${C.azulPapel}"/>
    </g>
  `).join('');

  const html = `<svg width="600" height="320" viewBox="0 0 600 320" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Flechas entre tarjetas -->
    <path class="lc-f1" d="M188 166 H212" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round" opacity="0.2"/>
    <path class="lc-f2" d="M386 166 H410" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round" opacity="0.2"/>
    ${cardsSvg}
    <!-- Sello azul SENTENCIA -->
    <g class="lc-sello" opacity="0" transform="translate(498 258) rotate(-7)">
      <rect x="-78" y="-24" width="156" height="48" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">ORDEN LISTA</text>
    </g>
  </svg>`;

  const obj = objeto(padre, html, 600, 320, { sombra: 8 });
  const c1 = obj.el.querySelector('.lc-1');
  const c2 = obj.el.querySelector('.lc-2');
  const c3 = obj.el.querySelector('.lc-3');
  const f1 = obj.el.querySelector('.lc-f1');
  const f2 = obj.el.querySelector('.lc-f2');
  const sello = obj.el.querySelector('.lc-sello');

  obj.actualizar = ({ q1 = 0, q2 = 0, q3 = 0, qSello = 0, t = 0 } = {}) => {
    [
      [c1, q1, 102, 0],
      [c2, q2, 300, 1],
      [c3, q3, 498, 2],
    ].forEach(([el, q, x, i]) => {
      const fq = lim(q);
      if (!el) return;
      const sc = mezcla(0.84, 1.0, fq) * (fq > 0.8 ? 1 + 0.025 * Math.sin(t * 4 + i) : 1);
      el.setAttribute('opacity', mezcla(0.22, 1.0, fq).toFixed(3));
      el.setAttribute('transform', `translate(${x} ${(166 + Math.sin(t * 2 + i) * 3).toFixed(1)}) scale(${sc.toFixed(3)})`);
    });
    if (f1) f1.setAttribute('opacity', mezcla(0.2, 1, lim(q2)).toFixed(2));
    if (f2) f2.setAttribute('opacity', mezcla(0.2, 1, lim(q3)).toFixed(2));
    const fs = lim(qSello);
    if (sello) {
      sello.setAttribute('opacity', fs.toFixed(3));
      sello.setAttribute('transform', `translate(498 258) rotate(-7) scale(${mezcla(1.4, 1.0, fs).toFixed(3)})`);
    }
  };
  return obj;
}

/** Balanza de juicio: AUSENTE (gris, ?) vs PRESENTE (verde, SÍ APARECIÓ) (560×420, B5). */
export function crearBalanzaJuicio(padre) {
  const html = `<svg width="560" height="420" viewBox="0 0 560 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Pedestal -->
    <rect x="266" y="76" width="28" height="296" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="174" y="360" width="212" height="36" rx="14" fill="${C.madera}" stroke="${C.tinta}" stroke-width="6"/>
    <circle cx="280" cy="84" r="22" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>

    <!-- Viga inclinable -->
    <g class="bj-viga" transform="translate(280 96) rotate(0)">
      <rect x="-188" y="-10" width="376" height="20" rx="10" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
    </g>

    <!-- Plato izquierdo: AUSENTE (NO CONTESTÓ) -->
    <g class="bj-izq" transform="translate(116 218)">
      <line x1="-58" y1="0" x2="0" y2="-112" stroke="${C.tinta}" stroke-width="4.5"/>
      <line x1="58" y1="0" x2="0" y2="-112" stroke="${C.tinta}" stroke-width="4.5"/>
      <path d="M-84 0 H84 L68 38 H-68 Z" fill="${C.gris}" stroke="${C.tinta}" stroke-width="5.5"/>
      <rect x="-86" y="-82" width="172" height="78" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="-44" text-anchor="middle" font-weight="900" font-size="22" fill="${C.gris}">AUSENTE</text>
      <text x="0" y="-14" text-anchor="middle" font-weight="900" font-size="28" fill="${C.ambar}">?</text>
      <g class="bj-sello-no" opacity="0" transform="translate(0 72)">
        <rect x="-94" y="-24" width="188" height="48" rx="12" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">NO CONTESTÓ</text>
      </g>
    </g>

    <!-- Plato derecho: PRESENTE (SÍ APARECIÓ) -->
    <g class="bj-der" transform="translate(444 218)">
      <line x1="-58" y1="0" x2="0" y2="-112" stroke="${C.tinta}" stroke-width="4.5"/>
      <line x1="58" y1="0" x2="0" y2="-112" stroke="${C.tinta}" stroke-width="4.5"/>
      <path d="M-84 0 H84 L68 38 H-68 Z" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <rect x="-86" y="-82" width="172" height="78" rx="16" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="-44" text-anchor="middle" font-weight="900" font-size="22" fill="${C.verde}">PRESENTE</text>
      <path d="M-14 -24 L-4 -14 L16 -32" fill="none" stroke="${C.verde}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="bj-chip-si" opacity="0" transform="translate(0 72)">
        <rect x="-92" y="-24" width="184" height="48" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">SÍ APARECIÓ</text>
      </g>
    </g>

    <!-- Chip JUEZ arriba -->
    <g class="bj-juez" opacity="0" transform="translate(280 34)">
      <rect x="-96" y="-22" width="192" height="44" rx="14" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="7" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">JUEZ DECIDE</text>
    </g>
  </svg>`;

  const obj = objeto(padre, html, 560, 420, { sombra: 8 });
  const viga = obj.el.querySelector('.bj-viga');
  const izq = obj.el.querySelector('.bj-izq');
  const der = obj.el.querySelector('.bj-der');
  const selloNo = obj.el.querySelector('.bj-sello-no');
  const chipSi = obj.el.querySelector('.bj-chip-si');
  const juez = obj.el.querySelector('.bj-juez');

  obj.actualizar = ({ qAusente = 0, qJuez = 0, qInclinar = 0, qPresente = 0, t = 0 } = {}) => {
    const ang = mezcla(0, 14, lim(qInclinar)) + Math.sin(t * 2.4) * 1.4;
    const rad = (ang * Math.PI) / 180;
    const dy = Math.sin(rad) * 164;
    if (viga) viga.setAttribute('transform', `translate(280 96) rotate(${ang.toFixed(2)})`);
    if (izq) izq.setAttribute('transform', `translate(116 ${(218 - dy).toFixed(1)})`);
    if (der) der.setAttribute('transform', `translate(444 ${(218 + dy).toFixed(1)})`);
    if (selloNo) selloNo.setAttribute('opacity', lim(qAusente).toFixed(3));
    if (juez) juez.setAttribute('opacity', lim(qJuez).toFixed(3));
    if (chipSi) chipSi.setAttribute('opacity', lim(qPresente).toFixed(3));
  };
  return obj;
}

/** PLANO HÉROE (B6): Red zigzag 2×2 SENTENCIA -> ACREEDOR -> BANCO -> TU CUENTA + orden viajando (600×460). */
export function crearCadenaOrden(padre) {
  const html = `<svg width="600" height="460" viewBox="0 0 600 460" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Rutas entre nodos -->
    <path d="M236 108 H344" stroke="${C.tinta}" stroke-width="8" stroke-dasharray="12 10" stroke-linecap="round"/>
    <path d="M454 168 L146 278" stroke="${C.tinta}" stroke-width="8" stroke-dasharray="12 10" stroke-linecap="round"/>
    <path d="M236 338 H344" stroke="${C.tinta}" stroke-width="8" stroke-dasharray="12 10" stroke-linecap="round"/>

    <!-- Nodo 1: SENTENCIA (azul) -->
    <g class="co-n0" opacity="0.25" transform="translate(146 108)">
      <rect x="-106" y="-58" width="212" height="116" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="-6" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">1 · SENTENCIA</text>
      <text x="0" y="28" text-anchor="middle" font-weight="900" font-size="20" fill="${C.azulClaro}">DEL JUEZ</text>
    </g>

    <!-- Nodo 2: ACREEDOR (gris/papel) -->
    <g class="co-n1" opacity="0.25" transform="translate(454 108)">
      <rect x="-106" y="-58" width="212" height="116" rx="22" fill="${C.crema}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="-6" text-anchor="middle" font-weight="900" font-size="25" fill="${C.tinta}">2 · ACREEDOR</text>
      <text x="0" y="28" text-anchor="middle" font-weight="900" font-size="20" fill="${C.gris}">MANDA ORDEN</text>
    </g>

    <!-- Nodo 3: BANCO (azul) -->
    <g class="co-n2" opacity="0.25" transform="translate(146 338)">
      <rect x="-106" y="-58" width="212" height="116" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="-6" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">3 · TU BANCO</text>
      <text x="0" y="28" text-anchor="middle" font-weight="900" font-size="20" fill="${C.oroRealce}">RECIBE ORDEN</text>
    </g>

    <!-- Nodo 4: TU CUENTA (tarjeta + candado + rojo) -->
    <g class="co-n3" opacity="0.25" transform="translate(454 338)">
      <rect class="co-cta-caja" x="-112" y="-64" width="224" height="128" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="0" y="-22" text-anchor="middle" font-weight="900" font-size="23" fill="${C.rojo}">4 · TU CUENTA</text>
      <text x="-18" y="20" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="26" fill="${C.tinta}">$1.200</text>
      <!-- Candado en nodo 4 -->
      <g class="co-cand" transform="translate(68 18)">
        <path class="co-arco" d="M-12 -6 V-18 C-12 -30 12 -30 12 -18 V-6" fill="none" stroke="${C.tinta}" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="-18" y="-6" width="36" height="30" rx="7" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
        <circle cx="0" cy="8" r="4.5" fill="${C.tinta}"/>
      </g>
      <text x="0" y="50" text-anchor="middle" font-weight="900" font-size="18" fill="${C.gris}">EJEMPLO</text>
    </g>

    <!-- Documento mini ORDEN que viaja -->
    <g class="co-viaje" opacity="0" transform="translate(146 108)">
      <rect x="-36" y="-26" width="72" height="52" rx="10" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="7" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">ORDEN</text>
    </g>
  </svg>`;

  const obj = objeto(padre, html, 600, 460, { sombra: 9 });
  const nodos = [0, 1, 2, 3].map((i) => obj.el.querySelector(`.co-n${i}`));
  const viajeEl = obj.el.querySelector('.co-viaje');
  const arco = obj.el.querySelector('.co-arco');
  const ctaCaja = obj.el.querySelector('.co-cta-caja');

  const coords = [
    [146, 108],
    [454, 108],
    [146, 338],
    [454, 338],
  ];

  obj.actualizar = ({ qNodos = [0, 0, 0, 0], qViaje = 0, qCandado = 0, t = 0 } = {}) => {
    nodos.forEach((el, i) => {
      const fq = lim(qNodos[i] || 0);
      if (!el) return;
      const [cx, cy] = coords[i];
      const sc = mezcla(0.84, 1.0, fq) * (fq > 0.8 ? 1 + 0.025 * Math.sin(t * 4 + i) : 1);
      el.setAttribute('opacity', mezcla(0.25, 1.0, fq).toFixed(3));
      el.setAttribute('transform', `translate(${cx} ${cy}) scale(${sc.toFixed(3)})`);
    });
    const fv = lim(qViaje);
    if (viajeEl) {
      let vx = 146;
      let vy = 108;
      if (fv < 0.333) {
        const u = fv / 0.333;
        vx = mezcla(146, 454, u);
        vy = 108;
      } else if (fv < 0.666) {
        const u = (fv - 0.333) / 0.333;
        vx = mezcla(454, 146, u);
        vy = mezcla(108, 338, u);
      } else {
        const u = (fv - 0.666) / 0.334;
        vx = mezcla(146, 454, u);
        vy = 338;
      }
      const opV = fv > 0.02 && fv < 0.98 ? 1 : 0;
      viajeEl.setAttribute('opacity', String(opV));
      viajeEl.setAttribute('transform', `translate(${vx.toFixed(1)} ${vy.toFixed(1)}) rotate(${(Math.sin(t * 10) * 6).toFixed(1)})`);
    }
    const fk = lim(qCandado);
    if (arco) arco.setAttribute('transform', `translate(0 ${((1 - fk) * -10).toFixed(1)})`);
    if (ctaCaja) ctaCaja.setAttribute('fill', fk > 0.5 ? C.durazno : C.papel);
  };
  return obj;
}

/** Duelo dividido (600×420, B7): AL LLEGAR LA ORDEN ($1.200 + cadena) vs DESPUÉS (? + DEPENDE DE TU CASO). */
export function crearDueloCuenta(padre) {
  const html = `<svg width="600" height="420" viewBox="0 0 600 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Mitad izquierda: AL LLEGAR LA ORDEN -->
    <g class="dc-izq" transform="translate(152 210)">
      <rect x="-138" y="-176" width="276" height="352" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="-138" y="-176" width="276" height="64" rx="22" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="0" y="-146" text-anchor="middle" font-weight="900" font-size="19" fill="${C.blanco}">AL LLEGAR</text>
      <text x="0" y="-124" text-anchor="middle" font-weight="900" font-size="19" fill="${C.oroRealce}">LA ORDEN</text>
      <!-- Saldo arriba de la cadena -->
      <text class="dc-saldo" x="0" y="-36" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="56" fill="${C.tinta}">$1.200</text>
      <text x="0" y="-2" text-anchor="middle" font-weight="900" font-size="19" fill="${C.gris}">EJEMPLO</text>
      <!-- Cadena debajo del saldo -->
      <line x1="-112" y1="68" x2="112" y2="24" stroke="${C.tinta}" stroke-width="11" stroke-linecap="round"/>
      <line x1="-112" y1="68" x2="112" y2="24" stroke="${C.gris}" stroke-width="6" stroke-dasharray="14 10" stroke-linecap="round"/>
      <!-- Sello CONGELADO -->
      <rect x="-108" y="88" width="216" height="54" rx="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="123" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">CONGELADO</text>
    </g>

    <!-- Mitad derecha: DESPUÉS -->
    <g class="dc-der" opacity="0" transform="translate(448 210)">
      <rect x="-138" y="-176" width="276" height="352" rx="24" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="-138" y="-176" width="276" height="64" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="0" y="-134" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">DESPUÉS</text>
      <!-- Signo ? grande -->
      <circle cx="0" cy="-24" r="56" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="2" text-anchor="middle" font-weight="900" font-size="76" fill="${C.ambar}">?</text>
      <!-- Chip DEPENDE DE TU CASO -->
      <g class="dc-chip" opacity="0" transform="translate(0 112)">
        <rect x="-118" y="-34" width="236" height="68" rx="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="0" y="-4" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">DEPENDE</text>
        <text x="0" y="22" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">DE TU LEY LOCAL</text>
      </g>
    </g>
  </svg>`;

  const obj = objeto(padre, html, 600, 420, { sombra: 8 });
  const izq = obj.el.querySelector('.dc-izq');
  const der = obj.el.querySelector('.dc-der');
  const chip = obj.el.querySelector('.dc-chip');
  const saldo = obj.el.querySelector('.dc-saldo');

  obj.actualizar = ({ qIzq = 0, qDer = 0, qChip = 0, t = 0 } = {}) => {
    const fi = lim(qIzq);
    if (izq) {
      const scI = mezcla(0.85, 1.0, fi) * (fi > 0.7 ? 1 + 0.025 * Math.sin(t * 4) : 1);
      izq.setAttribute('opacity', fi.toFixed(3));
      izq.setAttribute('transform', `translate(152 210) scale(${scI.toFixed(3)})`);
    }
    if (saldo && fi > 0.4) {
      const sTxt = Math.sin(t * 6) > 0 ? 60 : 57;
      saldo.setAttribute('font-size', String(sTxt));
    }
    const fd = lim(qDer);
    if (der) {
      der.setAttribute('opacity', fd.toFixed(3));
      der.setAttribute('transform', `translate(${mezcla(490, 448, fd).toFixed(1)} 210) scale(${mezcla(0.86, 1.0, fd).toFixed(3)})`);
    }
    if (chip) chip.setAttribute('opacity', lim(qChip).toFixed(3));
  };
  return obj;
}

/** Cuenta conjunta (600×420, B8): 2 tarjetas TÚ + PAREJA y silueta FAMILIAR sobre saldo compartido. */
export function crearCuentaConjunta(padre) {
  const html = `<svg width="600" height="420" viewBox="0 0 600 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Tarjeta 1: TÚ -->
    <g class="cj-tu" transform="translate(156 128) rotate(-4)">
      <rect x="-118" y="-76" width="236" height="152" rx="20" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="-118" y="-76" width="236" height="44" rx="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="-45" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">TÚ</text>
      <circle cx="0" cy="22" r="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
      <circle cx="0" cy="14" r="10" fill="${C.tinta}"/>
      <path d="M-16 38 C-16 26 16 26 16 38" fill="${C.tinta}"/>
    </g>

    <!-- Tarjeta 2: PAREJA -->
    <g class="cj-par" opacity="0" transform="translate(444 128) rotate(4)">
      <rect x="-118" y="-76" width="236" height="152" rx="20" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="-118" y="-76" width="236" height="44" rx="16" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="-45" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">TU PAREJA</text>
      <circle cx="0" cy="22" r="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
      <circle cx="0" cy="14" r="10" fill="${C.azul}"/>
      <path d="M-16 38 C-16 26 16 26 16 38" fill="${C.azul}"/>
    </g>

    <!-- Silueta 3: FAMILIAR (separada sin solapar saldo) -->
    <g class="cj-fam" opacity="0" transform="translate(474 322)">
      <rect x="-98" y="-58" width="196" height="116" rx="20" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="-12" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">FAMILIAR</text>
      <text x="0" y="24" text-anchor="middle" font-weight="900" font-size="20" fill="${C.rojo}">EN LA CUENTA</text>
    </g>

    <!-- Saldo compartido al centro-izquierda -->
    <g class="cj-din" opacity="0" transform="translate(194 322)">
      <rect x="-156" y="-64" width="312" height="128" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="0" y="-22" text-anchor="middle" font-weight="900" font-size="20" fill="${C.gris}">SALDO COMPARTIDO</text>
      <text x="-28" y="34" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="46" fill="${C.tinta}">$1.200</text>
      <text x="96" y="32" text-anchor="middle" font-weight="900" font-size="16" fill="${C.oroBorde}">EJEMPLO</text>
    </g>

    <!-- Cadena roja ATRAPADO -->
    <g class="cj-cad" opacity="0">
      <line x1="36" y1="88" x2="564" y2="352" stroke="${C.tinta}" stroke-width="14" stroke-linecap="round"/>
      <line x1="36" y1="88" x2="564" y2="352" stroke="${C.rojo}" stroke-width="7" stroke-dasharray="18 12" stroke-linecap="round"/>
      <g transform="translate(300 220) rotate(-6)">
        <rect x="-126" y="-34" width="252" height="68" rx="18" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="0" y="12" text-anchor="middle" font-weight="900" font-size="30" fill="${C.blanco}">ATRAPADO</text>
      </g>
    </g>
  </svg>`;

  const obj = objeto(padre, html, 600, 420, { sombra: 8 });
  const tu = obj.el.querySelector('.cj-tu');
  const par = obj.el.querySelector('.cj-par');
  const fam = obj.el.querySelector('.cj-fam');
  const din = obj.el.querySelector('.cj-din');
  const cad = obj.el.querySelector('.cj-cad');

  obj.actualizar = ({ qDinero = 0, qPareja = 0, qFamiliar = 0, qCadena = 0, t = 0 } = {}) => {
    const fp = lim(qPareja);
    const ff = lim(qFamiliar);
    const fd = lim(qDinero);
    const fc = lim(qCadena);
    if (tu) tu.setAttribute('transform', `translate(${mezcla(146, 174, fp).toFixed(1)} ${(128 + Math.sin(t * 2) * 3).toFixed(1)}) rotate(${mezcla(-5, -2, fp).toFixed(1)})`);
    if (par) {
      par.setAttribute('opacity', fp.toFixed(3));
      par.setAttribute('transform', `translate(${mezcla(454, 426, fp).toFixed(1)} ${(128 + Math.cos(t * 2) * 3).toFixed(1)}) rotate(${mezcla(5, 2, fp).toFixed(1)})`);
    }
    if (fam) fam.setAttribute('opacity', ff.toFixed(3));
    if (din) din.setAttribute('opacity', fd.toFixed(3));
    if (cad) {
      cad.setAttribute('opacity', fc.toFixed(3));
      cad.setAttribute('transform', `translate(300 220) scale(${mezcla(1.35, 1.0, fc).toFixed(3)}) translate(-300 -220)`);
    }
  };
  return obj;
}

/** Documento INGRESO · EJEMPLO bajo un escudo verde protector (520×440, B9). */
export function crearEscudoProtegido(padre) {
  const html = `<svg width="520" height="440" viewBox="0 0 520 440" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Documento ingreso -->
    <g class="ep-doc" transform="translate(260 206)">
      <rect x="-174" y="-142" width="348" height="270" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="-148" y="-118" width="296" height="48" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="-85" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">INGRESO · EJEMPLO</text>
      <!-- Icono edificio gobierno azul -->
      <g class="ep-gob" opacity="0" transform="translate(-88 -6)">
        <path d="M-46 8 L0 -26 L46 8 Z" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
        <rect x="-38" y="8" width="76" height="44" rx="6" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="0" y="38" text-anchor="middle" font-weight="900" font-size="17" fill="${C.azul}">GOB.</text>
      </g>
      <!-- Etiqueta BENEFICIO -->
      <g class="ep-ben" opacity="0" transform="translate(56 8)">
        <rect x="-86" y="-32" width="172" height="64" rx="14" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">BENEFICIO</text>
      </g>
      <text x="0" y="96" text-anchor="middle" font-weight="900" font-size="20" fill="${C.gris}">PROTECCIÓN ESPECIAL</text>
    </g>

    <!-- Escudo verde protector -->
    <g class="ep-esc" opacity="0" transform="translate(260 204)">
      <path d="M0 -130 L122 -84 V14 C122 96 62 146 0 166 C-62 146 -122 96 -122 14 V-84 Z"
        fill="${C.verde}" fill-opacity="0.88" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M-38 14 L-8 46 L48 -24" fill="none" stroke="${C.blanco}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- Chip ámbar TÚ LO RECLAMAS -->
    <g class="ep-chip" opacity="0" transform="translate(260 392)">
      <rect x="-184" y="-32" width="368" height="64" rx="18" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="10" text-anchor="middle" font-weight="900" font-size="26" fill="${C.tinta}">TÚ LO RECLAMAS</text>
    </g>
  </svg>`;

  const obj = objeto(padre, html, 520, 440, { sombra: 8 });
  const gob = obj.el.querySelector('.ep-gob');
  const ben = obj.el.querySelector('.ep-ben');
  const esc = obj.el.querySelector('.ep-esc');
  const chip = obj.el.querySelector('.ep-chip');

  obj.actualizar = ({ qIngreso = 0, qBeneficio = 0, qGobierno = 0, qEscudo = 0, qChip = 0, t = 0 } = {}) => {
    if (ben) ben.setAttribute('opacity', lim(qBeneficio).toFixed(3));
    if (gob) gob.setAttribute('opacity', lim(qGobierno).toFixed(3));
    const fe = lim(qEscudo);
    if (esc) {
      const sc = mezcla(1.38, 1.0, fe) * (fe > 0.8 ? 1 + 0.025 * Math.sin(t * 4.5) : 1);
      esc.setAttribute('opacity', fe.toFixed(3));
      esc.setAttribute('transform', `translate(260 204) scale(${sc.toFixed(3)})`);
    }
    const fc = lim(qChip);
    if (chip) {
      const pul = fc > 0.8 ? 1 + 0.03 * Math.sin(t * 6) : 1;
      chip.setAttribute('opacity', fc.toFixed(3));
      chip.setAttribute('transform', `translate(260 392) scale(${pul.toFixed(3)})`);
    }
    void qIngreso;
  };
  return obj;
}

/** Tarjeta de paso quieta PASO 1 / PASO 2 con área interactiva y chip GUÁRDALO (560×440, B10, B11). */
export function crearTarjetaPaso(padre, { n = 1, titulo = 'PIDE COPIA', colorCabecera = C.verde } = {}) {
  const cuerpo = n === 1
    ? `<!-- PASO 1: ORDEN + COPIA + LUPA + BANCO/JUZGADO -->
      <g class="tp-chip-a" opacity="0" transform="translate(152 132)">
        <rect x="-92" y="-26" width="184" height="52" rx="14" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">BANCO</text>
      </g>
      <g class="tp-chip-b" opacity="0" transform="translate(408 132)">
        <rect x="-92" y="-26" width="184" height="52" rx="14" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">JUZGADO</text>
      </g>
      <g class="tp-copia" opacity="0" transform="translate(352 214)">
        <rect x="-92" y="-54" width="184" height="108" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="-82" y="-44" width="164" height="30" rx="9" fill="${C.verde}"/>
        <text x="0" y="-23" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">COPIA #2</text>
        <text x="0" y="16" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">ORDEN</text>
      </g>
      <g transform="translate(232 254)">
        <rect x="-92" y="-54" width="184" height="108" rx="16" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5.5"/>
        <text x="0" y="-12" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">ORDEN</text>
        <text x="0" y="20" text-anchor="middle" font-weight="900" font-size="20" fill="${C.gris}">¿QUÉ DICE?</text>
      </g>
      <!-- Lupa -->
      <g class="tp-lupa" transform="translate(342 252)">
        <circle cx="0" cy="0" r="32" fill="${C.azulClaro}" fill-opacity="0.45" stroke="${C.tinta}" stroke-width="6"/>
        <line x1="22" y1="22" x2="48" y2="48" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/>
      </g>
      <!-- Sello TENGO COPIA -->
      <g class="tp-sello" opacity="0" transform="translate(280 330) rotate(-3)">
        <rect x="-132" y="-24" width="264" height="48" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">TENGO COPIA</text>
      </g>`
    : `<!-- PASO 2: 3 TARJETAS MI INGRESO -> ¿PROTEGIDO? -> POR ESCRITO -->
      <g class="tp-c1" opacity="0.25" transform="translate(114 210)">
        <rect x="-78" y="-76" width="156" height="152" rx="18" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="0" y="-14" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">MI</text>
        <text x="0" y="18" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">INGRESO</text>
      </g>
      <g class="tp-c2" opacity="0.25" transform="translate(280 210)">
        <rect x="-78" y="-76" width="156" height="152" rx="18" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="5"/>
        <path d="M0 -52 L32 -36 V-6 C32 14 14 28 0 34 C-14 28 -32 14 -32 -6 V-36 Z" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="0" y="58" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">PROTEGIDO</text>
      </g>
      <g class="tp-c3" opacity="0.25" transform="translate(446 210)">
        <rect x="-78" y="-76" width="156" height="152" rx="18" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="0" y="-16" text-anchor="middle" font-weight="900" font-size="21" fill="${C.azul}">RECLAMO</text>
        <text x="0" y="18" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">ESCRITO</text>
      </g>
      <!-- Sello POR ESCRITO -->
      <g class="tp-sello" opacity="0" transform="translate(280 326) rotate(-2)">
        <rect x="-146" y="-24" width="292" height="48" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">RECLAMO POR ESCRITO</text>
      </g>`;

  const html = `<svg width="560" height="440" viewBox="0 0 560 440" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="20" y="14" width="520" height="352" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="20" y="14" width="520" height="62" rx="22" fill="${colorCabecera}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="280" y="55" text-anchor="middle" font-weight="900" font-size="26" fill="${C.blanco}">PASO ${n} · ${titulo}</text>
    ${cuerpo}
    <!-- Chip final PASO n · GUÁRDALO -->
    <g class="tp-guarda" opacity="0" transform="translate(280 402)">
      <rect x="-200" y="-28" width="400" height="56" rx="18" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="10" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">PASO ${n} · GUÁRDALO</text>
    </g>
  </svg>`;

  const obj = objeto(padre, html, 560, 440, { sombra: 8 });
  const chipA = obj.el.querySelector('.tp-chip-a');
  const chipB = obj.el.querySelector('.tp-chip-b');
  const copia = obj.el.querySelector('.tp-copia');
  const lupa = obj.el.querySelector('.tp-lupa');
  const sello = obj.el.querySelector('.tp-sello');
  const guarda = obj.el.querySelector('.tp-guarda');
  const c1 = obj.el.querySelector('.tp-c1');
  const c2 = obj.el.querySelector('.tp-c2');
  const c3 = obj.el.querySelector('.tp-c3');

  obj.actualizar = ({ qA = 0, qB = 0, qIcono = 0, qTexto = 0, qGuarda = 0, t = 0 } = {}) => {
    if (chipA) chipA.setAttribute('opacity', lim(qA).toFixed(3));
    if (chipB) chipB.setAttribute('opacity', lim(qB).toFixed(3));
    if (copia) {
      const fi = lim(qIcono);
      copia.setAttribute('opacity', fi.toFixed(3));
      copia.setAttribute('transform', `translate(${mezcla(252, 356, fi).toFixed(1)} ${mezcla(254, 214, fi).toFixed(1)})`);
    }
    if (lupa) lupa.setAttribute('transform', `translate(${(342 + Math.sin(t * 2.5) * 8).toFixed(1)} ${(252 + Math.cos(t * 2.2) * 5).toFixed(1)})`);
    if (c1) c1.setAttribute('opacity', mezcla(0.25, 1, lim(qA)).toFixed(3));
    if (c2) c2.setAttribute('opacity', mezcla(0.25, 1, lim(qB)).toFixed(3));
    if (c3) c3.setAttribute('opacity', mezcla(0.25, 1, lim(qIcono)).toFixed(3));
    if (sello) sello.setAttribute('opacity', lim(qTexto).toFixed(3));
    if (guarda) {
      const fg = lim(qGuarda);
      const pul = fg > 0.7 ? 1 + 0.03 * Math.sin(t * 4.5) : 1;
      guarda.setAttribute('opacity', fg.toFixed(3));
      guarda.setAttribute('transform', `translate(280 402) scale(${pul.toFixed(3)})`);
    }
  };
  return obj;
}

/** Icono ABOGADO + maletín + CLÍNICA LEGAL GRATUITA (500×420, B12 primera mitad). */
export function crearIconoAbogado(padre) {
  const html = `<svg width="500" height="420" viewBox="0 0 500 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Tarjeta base -->
    <rect x="30" y="18" width="440" height="316" rx="28" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <!-- Maletín profesional -->
    <g transform="translate(250 156)">
      <path d="M-44 -56 V-74 C-44 -86 44 -86 44 -74 V-56" fill="none" stroke="${C.tinta}" stroke-width="8"/>
      <rect x="-112" y="-56" width="224" height="132" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="-112" y="-56" width="224" height="46" rx="18" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="-24" y="-22" width="48" height="28" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="44" text-anchor="middle" font-weight="900" font-size="28" fill="${C.blanco}">ABOGADO</text>
    </g>
    <!-- Chip CLÍNICA LEGAL -->
    <g class="ia-chip" opacity="0" transform="translate(178 282)">
      <rect x="-126" y="-28" width="252" height="56" rx="16" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">CLÍNICA LEGAL</text>
    </g>
    <!-- Sello GRATIS -->
    <g class="ia-gratis" opacity="0" transform="translate(384 282) rotate(-5)">
      <rect x="-74" y="-28" width="148" height="56" rx="16" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">GRATIS</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 500, 420, { sombra: 8 });
  const chip = obj.el.querySelector('.ia-chip');
  const gratis = obj.el.querySelector('.ia-gratis');
  obj.actualizar = ({ qChip = 0, qGratis = 0, t = 0 } = {}) => {
    if (chip) chip.setAttribute('opacity', lim(qChip).toFixed(3));
    const fg = lim(qGratis);
    if (gratis) {
      gratis.setAttribute('opacity', fg.toFixed(3));
      gratis.setAttribute('transform', `translate(384 282) rotate(-5) scale(${(mezcla(1.35, 1.0, fg) * (fg > 0.8 ? 1 + 0.03 * Math.sin(t * 5) : 1)).toFixed(3)})`);
    }
  };
  return obj;
}

/** Resumen quieto de 3 PASOS con checks + chip GUÁRDALO (560×440, B12 segunda mitad >= 3 s). */
export function crearResumenPasos(padre) {
  const filas = [
    ['1', 'PIDE COPIA AL BANCO Y JUZGADO'],
    ['2', 'RECLAMA POR ESCRITO'],
    ['3', 'CONSULTA ANTES DE MOVER'],
  ];
  const filasSvg = filas.map(([num, txt], i) => {
    const y = 104 + i * 82;
    return `<g class="rp-f-${i}" transform="translate(40 ${y})">
      <rect x="0" y="0" width="480" height="66" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>
      <circle cx="34" cy="33" r="20" fill="${C.azul}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="34" y="42" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.blanco}">${num}</text>
      <text x="68" y="41" text-anchor="start" font-weight="900" font-size="20" fill="${C.tinta}">${txt}</text>
      <g class="rp-chk-${i}" opacity="0" transform="translate(446 33)">
        <circle cx="0" cy="0" r="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5"/>
        <path d="M-8 0 L-2 7 L10 -7" fill="none" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>`;
  }).join('');

  const html = `<svg width="560" height="440" viewBox="0 0 560 440" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="16" y="14" width="528" height="354" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="16" y="14" width="528" height="64" rx="22" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="280" y="56" text-anchor="middle" font-weight="900" font-size="28" fill="${C.blanco}">3 PASOS · GUARDA ESTO</text>
    ${filasSvg}
    <!-- Chip final GUÁRDALO -->
    <g class="rp-guarda" opacity="0" transform="translate(280 404)">
      <rect x="-176" y="-28" width="352" height="56" rx="18" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="0" y="10" text-anchor="middle" font-weight="900" font-size="25" fill="${C.tinta}">GUÁRDALO Y MÁNDALO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 560, 440, { sombra: 9 });
  const chks = [0, 1, 2].map((i) => obj.el.querySelector(`.rp-chk-${i}`));
  const guarda = obj.el.querySelector('.rp-guarda');
  obj.actualizar = ({ q1 = 0, q2 = 0, q3 = 0, qGuarda = 0, t = 0 } = {}) => {
    [q1, q2, q3].forEach((q, i) => {
      if (chks[i]) chks[i].setAttribute('opacity', lim(q).toFixed(3));
    });
    if (guarda) {
      const fg = lim(qGuarda);
      const pul = fg > 0.7 ? 1 + 0.03 * Math.sin(t * 4.5) : 1;
      guarda.setAttribute('opacity', fg.toFixed(3));
      guarda.setAttribute('transform', `translate(280 404) scale(${pul.toFixed(3)})`);
    }
  };
  return obj;
}

/** Duelo acciones NO vs SÍ (600×420, B13). */
export function crearDueloAcciones(padre) {
  const html = `<svg width="600" height="420" viewBox="0 0 600 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Columna NO (rojo) -->
    <g transform="translate(154 210)">
      <rect x="-140" y="-176" width="280" height="352" rx="24" fill="${C.durazno}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="-140" y="-176" width="280" height="58" rx="22" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="0" y="-138" text-anchor="middle" font-weight="900" font-size="26" fill="${C.blanco}">NO HAGAS ESTO</text>

      <!-- Tarjeta NO 1: RETIRAR TODO -->
      <g class="da-no1" opacity="0.25" transform="translate(0 -52)">
        <rect x="-116" y="-40" width="232" height="80" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="-16" y="8" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">RETIRAR TODO</text>
        <circle cx="84" cy="0" r="20" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="3.5"/>
        <path d="M75 -9 L93 9 M93 -9 L75 9" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round"/>
      </g>

      <!-- Tarjeta NO 2: PASAR A FAMILIAR -->
      <g class="da-no2" opacity="0.25" transform="translate(0 54)">
        <rect x="-116" y="-42" width="232" height="84" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="-16" y="-4" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">PASARLO A</text>
        <text x="-16" y="22" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">UN FAMILIAR</text>
        <circle cx="84" cy="0" r="20" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="3.5"/>
        <path d="M75 -9 L93 9 M93 -9 L75 9" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round"/>
      </g>

      <!-- Sello ámbar PUEDE EMPEORAR -->
      <g class="da-sello" opacity="0" transform="translate(0 138)">
        <rect x="-118" y="-24" width="236" height="48" rx="12" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">PUEDE EMPEORAR</text>
      </g>
    </g>

    <!-- Columna SÍ (verde) -->
    <g class="da-si" opacity="0.25" transform="translate(450 210)">
      <rect x="-136" y="-176" width="272" height="352" rx="24" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="-136" y="-176" width="272" height="58" rx="22" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="0" y="-138" text-anchor="middle" font-weight="900" font-size="26" fill="${C.blanco}">SÍ HAZ ESTO</text>
      <circle cx="0" cy="-24" r="46" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <path d="M-22 -24 L-4 -6 L24 -40" fill="none" stroke="${C.blanco}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="0" y="64" text-anchor="middle" font-weight="900" font-size="23" fill="${C.tinta}">HABLA CON UN</text>
      <text x="0" y="96" text-anchor="middle" font-weight="900" font-size="25" fill="${C.verde}">ABOGADO</text>
      <text x="0" y="136" text-anchor="middle" font-weight="900" font-size="20" fill="${C.gris}">CLÍNICA LEGAL</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 600, 420, { sombra: 8 });
  const no1 = obj.el.querySelector('.da-no1');
  const no2 = obj.el.querySelector('.da-no2');
  const sello = obj.el.querySelector('.da-sello');
  const si = obj.el.querySelector('.da-si');
  obj.actualizar = ({ qNo1 = 0, qNo2 = 0, qSello = 0, qSi = 0, t = 0 } = {}) => {
    if (no1) no1.setAttribute('opacity', mezcla(0.25, 1, lim(qNo1)).toFixed(3));
    if (no2) no2.setAttribute('opacity', mezcla(0.25, 1, lim(qNo2)).toFixed(3));
    const fs = lim(qSello);
    if (sello) {
      sello.setAttribute('opacity', fs.toFixed(3));
      sello.setAttribute('transform', `translate(0 138) scale(${mezcla(1.3, 1.0, fs).toFixed(3)})`);
    }
    const fsi = lim(qSi);
    if (si) {
      const sc = fsi > 0.7 ? 1 + 0.025 * Math.sin(t * 4.5) : 1;
      si.setAttribute('opacity', mezcla(0.25, 1, fsi).toFixed(3));
      si.setAttribute('transform', `translate(450 210) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

/** Tarjeta por país (560×420, B14 EE. UU. / B15 MÉXICO). */
export function crearTarjetaPais(padre, {
  pais = 'EE. UU.',
  color = C.azul,
  nodos = ['ACREEDOR', 'SENTENCIA', 'EMBARGO'],
  chipTexto = 'NORMALMENTE',
  nota = 'Varía según el estado',
  modo = 'doc',
} = {}) {
  const esRed = modo === 'red';
  const coordsRed = [
    [136, 178],
    [396, 178],
    [280, 274],
  ];
  const cuerpoSvg = esRed
    ? `<!-- Red de nodos (B15 Plantilla D) -->
      <path d="M198 178 H334 M160 206 L252 258 M372 206 L308 258" stroke="${C.tinta}" stroke-width="6" stroke-dasharray="10 8" stroke-linecap="round"/>
      ${nodos.map((txt, i) => {
        const [x, y] = coordsRed[i];
        return `<g class="tp-n-${i}" opacity="0.25" transform="translate(${x} ${y})">
          <rect x="-86" y="-34" width="172" height="68" rx="20" fill="${i === 1 ? C.crema : C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
          <circle cx="-54" cy="0" r="18" fill="${color}" stroke="${C.tinta}" stroke-width="3.5"/>
          <text x="-54" y="7" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.blanco}">${i + 1}</text>
          <text x="16" y="7" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">${txt}</text>
        </g>`;
      }).join('')}
      <g class="tp-chip" opacity="0" transform="translate(280 104)">
        <rect x="-152" y="-22" width="304" height="44" rx="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="7" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">${chipTexto}</text>
      </g>`
    : `${nodos.map((txt, i) => {
        const x = 104 + i * 176;
        const flecha = i < 2
          ? `<path d="M${x + 68} 204 H${x + 108}" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>`
          : '';
        return `${flecha}
          <g class="tp-n-${i}" opacity="0.25" transform="translate(${x} 204)">
            <rect x="-66" y="-56" width="132" height="112" rx="18" fill="${i === 1 ? C.crema : C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
            <circle cx="0" cy="-24" r="17" fill="${color}" stroke="${C.tinta}" stroke-width="3.5"/>
            <text x="0" y="-17" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.blanco}">${i + 1}</text>
            <text x="0" y="24" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">${txt}</text>
          </g>`;
      }).join('')}
      <g class="tp-chip" opacity="0" transform="translate(280 118)">
        <rect x="-152" y="-24" width="304" height="48" rx="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">${chipTexto}</text>
      </g>`;

  const html = `<svg width="560" height="420" viewBox="0 0 560 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="20" y="16" width="520" height="388" rx="${esRed ? '44' : '24'}" fill="${esRed ? C.verdePapel : C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="20" y="16" width="520" height="62" rx="22" fill="${color}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="280" y="57" text-anchor="middle" font-weight="900" font-size="29" fill="${C.blanco}">${pais}</text>
    ${cuerpoSvg}
    <!-- Nota inferior >= 22 px -->
    <g class="tp-nota" opacity="0" transform="translate(280 356)">
      <rect x="-224" y="-30" width="448" height="58" rx="16" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="7" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">${nota}</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 560, 420, { sombra: 8 });
  const chip = obj.el.querySelector('.tp-chip');
  const ns = [0, 1, 2].map((i) => obj.el.querySelector(`.tp-n-${i}`));
  const notaEl = obj.el.querySelector('.tp-nota');
  obj.actualizar = ({ qChip = 0, qNodos = [0, 0, 0], qNota = 0, t = 0 } = {}) => {
    if (chip) chip.setAttribute('opacity', lim(qChip).toFixed(3));
    ns.forEach((el, i) => {
      const fq = lim(qNodos[i] || 0);
      if (!el) return;
      const [x, y] = esRed ? coordsRed[i] : [104 + i * 176, 204];
      el.setAttribute('opacity', mezcla(0.25, 1, fq).toFixed(3));
      el.setAttribute('transform', `translate(${x} ${(y + Math.sin(t * 2.5 + i) * 3).toFixed(1)})`);
    });
    if (notaEl) notaEl.setAttribute('opacity', lim(qNota).toFixed(3));
  };
  return obj;
}

/** Caja de comentarios y compartir (580×440, B16): SIN porcentajes ni barras de votos inventadas; aviso legal >= 22px. */
export function crearCajaComentario(padre) {
  const html = `<svg width="580" height="440" viewBox="0 0 580 440" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Rótulo compartir arriba -->
    <g class="cc-share" opacity="0" transform="translate(290 36)">
      <rect x="-270" y="-28" width="540" height="56" rx="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <!-- Icono compartir SVG -->
      <circle cx="-244" cy="0" r="6.5" fill="${C.blanco}"/>
      <circle cx="-224" cy="-11" r="6.5" fill="${C.blanco}"/>
      <circle cx="-224" cy="11" r="6.5" fill="${C.blanco}"/>
      <line x1="-244" y1="0" x2="-224" y2="-11" stroke="${C.blanco}" stroke-width="3.5"/>
      <line x1="-244" y1="0" x2="-224" y2="11" stroke="${C.blanco}" stroke-width="3.5"/>
      <text x="16" y="7" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">MÁNDASELO A QUIEN TENGA UNA DEUDA</text>
    </g>

    <!-- Caja principal comentarios -->
    <rect x="16" y="78" width="548" height="284" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="16" y="78" width="548" height="52" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="290" y="112" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">CUÉNTAME EN COMENTARIOS</text>

    <!-- Input pregunta con cursor parpadeando -->
    <rect x="36" y="146" width="508" height="84" rx="16" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="56" y="182" text-anchor="start" font-weight="900" font-size="22" fill="${C.tinta}">¿TE CONGELARON UNA CUENTA</text>
    <text x="56" y="214" text-anchor="start" font-weight="900" font-size="22" fill="${C.rojo}">ALGUNA VEZ?</text>
    <rect class="cc-cursor" x="218" y="190" width="5" height="28" rx="2" fill="${C.rojo}"/>
    <!-- Mini candado en input -->
    <g class="cc-cand" opacity="0" transform="translate(502 188)">
      <path d="M-10 -4 V-12 C-10 -20 10 -20 10 -12 V-4" fill="none" stroke="${C.tinta}" stroke-width="4.5" stroke-linecap="round"/>
      <rect x="-15" y="-4" width="30" height="24" rx="6" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3.5"/>
    </g>

    <!-- Dos chips SIN porcentajes ni barras de votos -->
    <g class="cc-chips" opacity="0">
      <g class="cc-ch0" transform="translate(154 294)">
        <rect x="-118" y="-32" width="236" height="64" rx="18" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">SÍ, A MÍ</text>
      </g>
      <g class="cc-ch1" transform="translate(414 294)">
        <rect x="-132" y="-32" width="264" height="64" rx="18" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="20" fill="${C.azul}">A ALGUIEN MÁS</text>
      </g>
    </g>

    <!-- Aviso legal >= 22 px sobre pastilla opaca para que no lo corte la línea de suelo -->
    <rect x="64" y="370" width="452" height="64" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3.5" opacity="0.96"/>
    <text x="290" y="397" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">Informativo · no es asesoría legal</text>
    <text x="290" y="423" text-anchor="middle" font-weight="800" font-size="21" fill="${C.gris}">Varía por país y estado</text>
  </svg>`;

  const obj = objeto(padre, html, 580, 440, { sombra: 8 });
  const share = obj.el.querySelector('.cc-share');
  const cursor = obj.el.querySelector('.cc-cursor');
  const cand = obj.el.querySelector('.cc-cand');
  const chips = obj.el.querySelector('.cc-chips');
  const ch0 = obj.el.querySelector('.cc-ch0');
  const ch1 = obj.el.querySelector('.cc-ch1');

  obj.actualizar = ({ qShare = 0, qChips = 0, qCursor = 0, qCand = 0, t = 0 } = {}) => {
    const fs = lim(qShare);
    if (share) {
      const pul = fs > 0.7 ? 1 + 0.03 * Math.sin(t * 5) : 1;
      share.setAttribute('opacity', fs.toFixed(3));
      share.setAttribute('transform', `translate(290 36) scale(${pul.toFixed(3)})`);
    }
    const visC = qCursor > 0.1 && Math.sin(t * 7) >= 0 ? '1' : '0.08';
    if (cursor) cursor.setAttribute('opacity', visC);
    if (cand) cand.setAttribute('opacity', lim(qCand).toFixed(3));
    const fc = lim(qChips);
    if (chips) chips.setAttribute('opacity', fc.toFixed(3));
    if (ch0) ch0.setAttribute('transform', `translate(154 294) scale(${(1 + 0.035 * Math.sin(t * 4)).toFixed(3)})`);
    if (ch1) ch1.setAttribute('transform', `translate(414 294) scale(${(1 + 0.035 * Math.cos(t * 4)).toFixed(3)})`);
  };
  return obj;
}
