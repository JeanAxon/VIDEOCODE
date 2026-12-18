// Catálogo SVG editorial Papel 2D para `bancos_llaman_original` (v4).
// Trazos gruesos 4–6 px en #1A1A1A, paleta cerrada `C`, cero emojis Unicode, fuentes >= 22 px.
import { objeto, C, FUENTE, FUENTE_MONO, lim, mezcla, hash01, SVG_MONEDA } from './casa.js';

/** Banner ancho de notificación bancaria (600×210). */
export function crearBannerNotificacion(padre, {
  titulo = 'BANCO · DEPÓSITO RECIBIDO',
  monto = '+$1.200',
  subtitulo = 'EJEMPLO',
  acento = C.verde,
} = {}) {
  const html = `<svg width="600" height="210" viewBox="0 0 600 210" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="10" width="580" height="190" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="10" y="10" width="580" height="52" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="10" y="42" width="580" height="20" fill="${C.azul}"/>
    <line x1="10" y1="62" x2="590" y2="62" stroke="${C.tinta}" stroke-width="5"/>
    <circle cx="44" cy="36" r="11" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5"/>
    <text x="70" y="44" text-anchor="start" font-weight="900" font-size="22" fill="${C.blanco}">${titulo}</text>
    <text class="bn-monto" x="250" y="148" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="74" fill="${acento}">${monto}</text>
    <rect x="442" y="102" width="124" height="44" rx="12" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="504" y="132" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">${subtitulo}</text>
  </svg>`;
  const obj = objeto(padre, html, 600, 210, { sombra: 8 });
  const montoEl = obj.el.querySelector('.bn-monto');
  obj.fijarMonto = (txt) => { if (montoEl) montoEl.textContent = txt; };
  obj.vibrar = (t, amp = 5) => Math.sin(t * 42) * amp;
  return obj;
}

/** Caricatura propia del meme en estilo papel (vigía genérico + hoguera de billetes + pie de viñeta). 560×410. */
export function crearCaricaturaMeme(padre, {
  pie = 'AHORA TODOS SABEN QUE ESTÁS AQUÍ',
} = {}) {
  const html = `<svg width="560" height="410" viewBox="0 0 560 410" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Marco viñeta papel -->
    <rect x="10" y="10" width="540" height="390" rx="26" fill="${C.arena}" stroke="${C.tinta}" stroke-width="6.5"/>
    <!-- Resplandor hoguera -->
    <ellipse class="cm-halo" cx="155" cy="238" rx="115" ry="92" fill="${C.oroRealce}" opacity="0.45"/>
    <!-- Hoguera de billetes y monedas (izq) -->
    <g transform="translate(155 270)">
      <rect x="-70" y="14" width="140" height="32" rx="8" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="5" transform="rotate(-8)"/>
      <rect x="-64" y="20" width="128" height="30" rx="8" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5" transform="rotate(9)"/>
      <circle cx="-38" cy="18" r="15" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
      <circle cx="42" cy="20" r="15" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4"/>
      <g class="cm-flama">
        <path d="M-42 12 C-48 -34 -16 -64 0 -106 C18 -62 48 -36 42 12 Z" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M-22 12 C-24 -18 -8 -40 0 -64 C10 -38 24 -18 22 12 Z" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
      </g>
    </g>
    <!-- Vigía genérico de papel (der) -->
    <g transform="translate(365 190)">
      <!-- Capa -->
      <path d="M-45 20 L-76 128 H76 L45 20 Z" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
      <!-- Torso -->
      <rect x="-42" y="12" width="84" height="94" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
      <!-- Cabeza exagerada de caricatura -->
      <circle cx="0" cy="-38" r="50" fill="${C.durazno}" stroke="${C.tinta}" stroke-width="6"/>
      <!-- Casco de papel genérico -->
      <path d="M-56 -44 C-54 -96 54 -96 56 -44 Z" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
      <rect x="-62" y="-50" width="124" height="16" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <!-- Expresión alerta (ojos abiertos + ceño) -->
      <circle cx="-18" cy="-32" r="9" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>
      <circle cx="-16" cy="-32" r="4" fill="${C.tinta}"/>
      <circle cx="18" cy="-32" r="9" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>
      <circle cx="16" cy="-32" r="4" fill="${C.tinta}"/>
      <path d="M-28 -44 L-8 -38 M28 -44 L8 -38" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="0" cy="-10" rx="12" ry="9" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
      <!-- Brazo señalando -->
      <g class="cm-brazo" transform="translate(-38 30) rotate(0)">
        <rect x="-86" y="-12" width="86" height="24" rx="12" fill="${C.durazno}" stroke="${C.tinta}" stroke-width="5.5"/>
        <circle cx="-88" cy="0" r="14" fill="${C.durazno}" stroke="${C.tinta}" stroke-width="5"/>
      </g>
    </g>
    <!-- Pie de viñeta -->
    <rect x="24" y="330" width="512" height="56" rx="14" fill="${C.tinta}"/>
    <text x="280" y="366" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">${pie}</text>
  </svg>`;
  const obj = objeto(padre, html, 560, 410, { sombra: 8 });
  const brazo = obj.el.querySelector('.cm-brazo');
  const flama = obj.el.querySelector('.cm-flama');
  const halo = obj.el.querySelector('.cm-halo');
  obj.senalar = (q) => {
    const ang = mezcla(18, -14, lim(q));
    if (brazo) brazo.setAttribute('transform', `translate(-38 30) rotate(${ang.toFixed(1)})`);
  };
  obj.arder = (t) => {
    const sc = 1 + Math.sin(t * 14) * 0.08;
    const sk = Math.cos(t * 11) * 4;
    if (flama) flama.setAttribute('transform', `skewX(${sk.toFixed(1)}) scale(1 ${sc.toFixed(3)})`);
    if (halo) halo.setAttribute('opacity', (0.36 + 0.20 * Math.abs(Math.sin(t * 9))).toFixed(3));
  };
  return obj;
}

/** Rejilla de siluetas de papel que se giran escalonadamente. 580×120. */
export function crearMultitud(padre, { n = 9, color = C.azul } = {}) {
  const siluetas = Array.from({ length: n }, (_, i) => {
    const x = 44 + i * 61;
    return `<g class="mu-p-${i}" transform="translate(${x} 62)">
      <circle cx="0" cy="-24" r="16" fill="${color}" stroke="${C.tinta}" stroke-width="4.5"/>
      <path d="M-22 34 C-22 2 22 2 22 34 Z" fill="${color}" stroke="${C.tinta}" stroke-width="4.5"/>
      <circle class="mu-ojos-${i}" cx="0" cy="-24" r="5" fill="${C.oroRealce}" opacity="0"/>
    </g>`;
  }).join('');
  const html = `<svg width="580" height="120" viewBox="0 0 580 120" style="display:block;overflow:visible">${siluetas}</svg>`;
  const obj = objeto(padre, html, 580, 120, { sombra: 4 });
  obj.girarHacia = (q) => {
    for (let i = 0; i < n; i += 1) {
      const p = obj.el.querySelector(`.mu-p-${i}`);
      const oj = obj.el.querySelector(`.mu-ojos-${i}`);
      const ret = hash01(31 + i * 17) * 0.45;
      const qi = lim((q - ret) / 0.55);
      const sx = Math.abs(1 - 2 * qi) * 0.7 + 0.3;
      const x = 44 + i * 61;
      if (p) p.setAttribute('transform', `translate(${x} 62) scale(${sx.toFixed(2)} 1)`);
      if (oj) oj.setAttribute('opacity', qi > 0.5 ? '1' : '0');
    }
  };
  return obj;
}

/** Nodo institucional en tarjeta de papel (BANCO, GOBIERNO, BURÓ, SEGUROS, etc.). 190×156. */
export function crearNodo(padre, {
  titulo = 'BANCO',
  color = C.azul,
  icono = 'banco',
  badge = '',
} = {}) {
  const esClaro = color === C.azulPapel || color === C.hielo || color === C.papel || color === C.crema || color === C.oro || color === C.oroRealce;
  const colorTexto = esClaro ? C.tinta : C.blanco;
  const icoSvg = icono === 'nube'
    ? `<path d="M55 88 H135 C149 88 156 76 150 64 C146 56 138 54 132 55 C128 38 110 30 94 36 C82 40 76 50 75 56 C62 56 50 66 50 76 C50 84 52 88 55 88 Z" fill="${color}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>`
    : icono === 'red'
      ? `<circle cx="95" cy="60" r="24" fill="${color}" stroke="${C.tinta}" stroke-width="5"/>
         <circle cx="95" cy="60" r="10" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3"/>`
      : icono === 'persona'
        ? `<circle cx="95" cy="48" r="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
           <path d="M68 88 C68 68 122 68 122 88 Z" fill="${color}" stroke="${C.tinta}" stroke-width="4.5"/>`
        : `<path d="M52 54 L95 30 L138 54 Z" fill="${color}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
           <rect x="60" y="54" width="70" height="34" rx="4" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4.5"/>
           <line x1="78" y1="54" x2="78" y2="88" stroke="${C.tinta}" stroke-width="4"/>
           <line x1="112" y1="54" x2="112" y2="88" stroke="${C.tinta}" stroke-width="4"/>`;
  const badgeHtml = badge
    ? `<circle cx="164" cy="24" r="18" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
       <text x="164" y="31" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.tinta}">${badge}</text>`
    : '';
  const html = `<svg width="190" height="156" viewBox="0 0 190 156" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect class="nd-caja" x="10" y="14" width="170" height="130" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
    <rect class="nd-luz" x="18" y="22" width="154" height="114" rx="14" fill="${color}" opacity="0.14"/>
    ${icoSvg}
    <rect x="20" y="98" width="150" height="34" rx="10" fill="${color}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="95" y="122" text-anchor="middle" font-weight="900" font-size="20" fill="${colorTexto}">${titulo}</text>
    ${badgeHtml}
  </svg>`;
  const obj = objeto(padre, html, 190, 156, { sombra: 6 });
  const luz = obj.el.querySelector('.nd-luz');
  obj.encender = (q) => {
    if (luz) luz.setAttribute('opacity', (0.12 + 0.35 * lim(q)).toFixed(3));
  };
  return obj;
}

/** Reloj 48 H que se voltea en pantalla de llamada entrante. 400×400. */
export function crearReloj48(padre) {
  const html = `<svg width="400" height="400" viewBox="0 0 400 400" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="rl-cara-a">
      <circle cx="200" cy="200" r="176" fill="${C.papel}" stroke="${C.tinta}" stroke-width="8"/>
      <circle cx="200" cy="200" r="148" fill="none" stroke="${C.azulPapel}" stroke-width="18"/>
      <circle class="rl-arco" cx="200" cy="200" r="148" fill="none" stroke="${C.ambar}" stroke-width="18" stroke-linecap="round" stroke-dasharray="930" stroke-dashoffset="930" transform="rotate(-90 200 200)"/>
      <g class="rl-manecilla" transform="translate(200 200) rotate(0)">
        <line x1="0" y1="12" x2="0" y2="-110" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
      </g>
      <circle cx="200" cy="200" r="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="96" y="228" width="208" height="62" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5"/>
      <text class="rl-txt" x="200" y="272" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="44" fill="${C.tinta}">48 H</text>
    </g>
    <g class="rl-cara-b" opacity="0">
      <rect x="64" y="26" width="272" height="348" rx="34" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="80" y="46" width="240" height="308" rx="24" fill="${C.papel}"/>
      <rect x="80" y="46" width="240" height="72" rx="20" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="200" y="90" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">LLAMADA ENTRANTE</text>
      <circle cx="200" cy="184" r="46" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5.5"/>
      <path d="M180 174 C180 198 206 206 218 196 L222 184 L208 178 L204 186 C196 184 190 178 188 170 L196 166 L190 154 L178 158 Z" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
      <text x="200" y="262" text-anchor="middle" font-weight="900" font-size="28" fill="${C.tinta}">BANCO</text>
      <rect x="114" y="284" width="172" height="46" rx="14" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="200" y="314" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">5 OFERTAS</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 400, 400, { sombra: 8 });
  const arco = obj.el.querySelector('.rl-arco');
  const man = obj.el.querySelector('.rl-manecilla');
  const txt = obj.el.querySelector('.rl-txt');
  const caraA = obj.el.querySelector('.rl-cara-a');
  const caraB = obj.el.querySelector('.rl-cara-b');
  obj.fijarHoras = (h, frac) => {
    const f = lim(frac);
    if (arco) arco.setAttribute('stroke-dashoffset', (930 * (1 - f)).toFixed(1));
    if (man) man.setAttribute('transform', `translate(200 200) rotate(${(f * 360).toFixed(1)})`);
    if (txt) txt.textContent = `${Math.round(h)} H`;
  };
  obj.voltear = (q) => {
    const f = lim(q);
    const sx = Math.max(0.08, Math.abs(Math.cos(f * Math.PI)));
    const enB = f >= 0.5;
    if (caraA) {
      caraA.setAttribute('opacity', enB ? '0' : '1');
      caraA.setAttribute('transform', `translate(200 0) scale(${sx.toFixed(3)} 1) translate(-200 0)`);
    }
    if (caraB) {
      caraB.setAttribute('opacity', enB ? '1' : '0');
      caraB.setAttribute('transform', `translate(200 0) scale(${sx.toFixed(3)} 1) translate(-200 0)`);
    }
  };
  return obj;
}

/** Tarjeta de crédito con sello PREAPROBADA. 250×160. */
export function crearTarjetaCredito(padre, {
  color = C.azul,
  etiqueta = 'PREAPROBADA',
  limite = '$5.000',
} = {}) {
  const html = `<svg width="250" height="160" viewBox="0 0 250 160" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="234" height="144" rx="20" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="26" y="30" width="44" height="32" rx="6" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="224" y="54" text-anchor="end" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.blanco}">${limite}</text>
    <rect x="24" y="88" width="202" height="42" rx="10" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="125" y="117" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">${etiqueta}</text>
  </svg>`;
  return objeto(padre, html, 250, 160, { sombra: 6 });
}

/** Micrófono de papel (380 px alto) con ondas, X roja estampada y sello MITO. 380×400. */
export function crearMicrofonoTachado(padre) {
  const html = `<svg width="380" height="400" viewBox="0 0 380 400" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Ondas de sonido -->
    <g class="mc-ondas">
      <path d="M90 120 C68 150 68 190 90 220" fill="none" stroke="${C.azul}" stroke-width="9" stroke-linecap="round"/>
      <path d="M58 94 C26 142 26 198 58 246" fill="none" stroke="${C.azul}" stroke-width="8" stroke-linecap="round" opacity="0.7"/>
      <path d="M290 120 C312 150 312 190 290 220" fill="none" stroke="${C.azul}" stroke-width="9" stroke-linecap="round"/>
      <path d="M322 94 C354 142 354 198 322 246" fill="none" stroke="${C.azul}" stroke-width="8" stroke-linecap="round" opacity="0.7"/>
    </g>
    <!-- Cuerpo micrófono -->
    <rect class="mc-cuerpo" x="142" y="42" width="96" height="176" rx="48" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <line x1="158" y1="92" x2="222" y2="92" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
    <line x1="158" y1="120" x2="222" y2="120" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
    <line x1="158" y1="148" x2="222" y2="148" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
    <path d="M114 166 C114 236 266 236 266 166" fill="none" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
    <line x1="190" y1="226" x2="190" y2="314" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/>
    <rect x="122" y="310" width="136" height="28" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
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
  return obj;
}

/** Radar grande de liquidez sobre tarjeta de cuenta con blips y gráfica en vivo. 460×420. */
export function crearRadar(padre) {
  const blips = [
    [155, 145], [300, 130], [320, 240], [160, 260], [230, 110],
  ];
  const blipsSvg = blips.map(([bx, by], i) =>
    `<g class="rd-blip-${i}" opacity="0.2">
      <circle cx="${bx}" cy="${by}" r="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="${bx}" y="${by + 7}" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${C.tinta}">$</text>
    </g>`
  ).join('');

  const html = `<svg width="460" height="420" viewBox="0 0 460 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Tarjeta cuenta atrás -->
    <rect x="20" y="18" width="420" height="384" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <!-- Insignia EN VIVO -->
    <rect class="rd-vivo" x="42" y="34" width="128" height="36" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
    <circle cx="62" cy="52" r="7" fill="${C.blanco}"/>
    <text x="114" y="59" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">EN VIVO</text>
    <text x="418" y="60" text-anchor="end" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.verde}">+$1.200</text>
    <!-- Discos radar -->
    <circle cx="230" cy="196" r="126" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="6"/>
    <circle cx="230" cy="196" r="84" fill="none" stroke="${C.azul}" stroke-width="3" stroke-dasharray="10 8" opacity="0.5"/>
    <circle cx="230" cy="196" r="42" fill="none" stroke="${C.azul}" stroke-width="3" opacity="0.5"/>
    <line x1="104" y1="196" x2="356" y2="196" stroke="${C.tinta}" stroke-width="2.5" opacity="0.25"/>
    <line x1="230" y1="70" x2="230" y2="322" stroke="${C.tinta}" stroke-width="2.5" opacity="0.25"/>
    <path class="rd-haz" d="M230 196 L230 70 A126 126 0 0 1 320 107 Z" fill="${C.verde}" opacity="0.38"/>
    <line class="rd-aguja" x1="230" y1="196" x2="230" y2="74" stroke="${C.verde}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="230" cy="196" r="12" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
    ${blipsSvg}
    <!-- Mini gráfica flujo -->
    <rect x="44" y="336" width="372" height="48" rx="12" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4.5"/>
    <path class="rd-flujo" d="M58 372 L120 366 L176 358 L236 364 L300 344 L398 346" fill="none" stroke="${C.verde}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="380" stroke-dashoffset="380"/>
  </svg>`;
  const obj = objeto(padre, html, 460, 420, { sombra: 8 });
  const haz = obj.el.querySelector('.rd-haz');
  const aguja = obj.el.querySelector('.rd-aguja');
  const vivo = obj.el.querySelector('.rd-vivo');
  const flujo = obj.el.querySelector('.rd-flujo');
  obj.barrer = (t, qFlujo = 1) => {
    const deg = (t * 135) % 360;
    const rad = ((deg - 90) * Math.PI) / 180;
    if (haz) haz.setAttribute('transform', `rotate(${deg.toFixed(1)} 230 196)`);
    if (aguja) {
      aguja.setAttribute('x2', (230 + Math.cos(rad) * 122).toFixed(1));
      aguja.setAttribute('y2', (196 + Math.sin(rad) * 122).toFixed(1));
    }
    if (vivo) vivo.setAttribute('opacity', Math.sin(t * 9) > -0.2 ? '1' : '0.45');
    if (flujo) flujo.setAttribute('stroke-dashoffset', (380 * (1 - lim(qFlujo))).toFixed(1));
  };
  obj.blip = (i, op) => {
    const b = obj.el.querySelector(`.rd-blip-${i}`);
    if (b) b.setAttribute('opacity', lim(op, 0.15, 1).toFixed(3));
  };
  return obj;
}

/** Edificio-banco con ojo gigante en la fachada y barra de saldo lateral. 460×480. */
export function crearBancoOjo(padre) {
  const html = `<svg width="460" height="480" viewBox="0 0 460 480" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Edificio banco (izq) -->
    <path d="M26 128 L175 30 L324 128 Z" fill="${C.azul}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="44" y="128" width="262" height="316" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="64" y="144" width="222" height="40" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="175" y="172" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">TU BANCO</text>
    <!-- Columnas -->
    <rect x="62" y="324" width="32" height="114" rx="6" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="159" y="324" width="32" height="114" rx="6" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="256" y="324" width="32" height="114" rx="6" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Ojo gigante en fachada -->
    <g transform="translate(175 256)">
      <path d="M-98 0 Q0 -68 98 0 Q0 68 -98 0 Z" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6.5"/>
      <circle class="bo-iris" cx="0" cy="0" r="34" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
      <circle class="bo-pupila" cx="0" cy="0" r="15" fill="${C.tinta}"/>
      <circle cx="-10" cy="-10" r="6" fill="${C.blanco}"/>
    </g>
    <!-- Barra de saldo lateral (der) -->
    <rect x="348" y="76" width="84" height="368" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect class="bo-saldo" x="360" y="344" width="60" height="86" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="390" y="58" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.verde}">SALDO</text>
  </svg>`;
  const obj = objeto(padre, html, 460, 480, { sombra: 8 });
  const iris = obj.el.querySelector('.bo-iris');
  const pup = obj.el.querySelector('.bo-pupila');
  const saldo = obj.el.querySelector('.bo-saldo');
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
  return obj;
}

/** Tarjeta de perfil evolutiva (B7 barras + insignia; B8 escalera ANTES/DESPUÉS + límite $5.000). 540×380. */
export function crearPerfil(padre, { modo = 'barras' } = {}) {
  const extra = modo === 'duelo'
    ? `<!-- Escalera ANTES -> DESPUÉS -->
       <rect x="28" y="218" width="220" height="128" rx="18" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="5"/>
       <text x="138" y="252" text-anchor="middle" font-weight="900" font-size="22" fill="${C.gris}">ANTES: COMÚN</text>
       <rect x="272" y="148" width="240" height="198" rx="18" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="5.5"/>
       <text x="392" y="182" text-anchor="middle" font-weight="900" font-size="22" fill="${C.verde}">PRESTABLE</text>
       <rect x="292" y="202" width="200" height="36" rx="10" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4"/>
       <rect class="pf-lim" x="292" y="202" width="20" height="36" rx="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
       <text x="392" y="274" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.tinta}">$5.000</text>
       <text x="392" y="302" text-anchor="middle" font-weight="900" font-size="18" fill="${C.gris}">EJEMPLO</text>
       <g class="pf-chip-pct" transform="translate(476 128)" opacity="0">
         <circle cx="0" cy="0" r="32" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
         <text x="0" y="11" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="32" fill="${C.tinta}">%</text>
       </g>`
    : `<!-- 4 barras de depósito -->
       <rect x="36" y="160" width="468" height="186" rx="18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
       <rect class="pf-b0" x="72"  y="270" width="66" height="54" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
       <rect class="pf-b1" x="164" y="270" width="66" height="54" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
       <rect class="pf-b2" x="256" y="270" width="66" height="54" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
       <rect class="pf-b3" x="348" y="182" width="120" height="142" rx="12" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
       <text x="196" y="246" text-anchor="middle" font-weight="900" font-size="21" fill="${C.azul}">REGULAR</text>
       <text class="pf-atip" x="408" y="264" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}" opacity="0">ATÍPICO</text>`;

  const html = `<svg width="540" height="380" viewBox="0 0 540 380" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="10" width="520" height="360" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <!-- Cabecera perfil -->
    <circle cx="68" cy="72" r="34" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="5"/>
    <circle cx="68" cy="64" r="12" fill="${C.azul}"/>
    <path d="M46 92 C46 76 90 76 90 92 Z" fill="${C.azul}"/>
    <!-- Insignia estado -->
    <rect class="pf-badge" x="122" y="40" width="376" height="62" rx="16" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="5"/>
    <text class="pf-estado" x="310" y="80" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">CLIENTE COMÚN</text>
    ${extra}
  </svg>`;
  const obj = objeto(padre, html, 540, 380, { sombra: 8 });
  const badge = obj.el.querySelector('.pf-badge');
  const estadoEl = obj.el.querySelector('.pf-estado');
  const atip = obj.el.querySelector('.pf-atip');
  const limBar = obj.el.querySelector('.pf-lim');
  const chipPct = obj.el.querySelector('.pf-chip-pct');

  obj.estado = (qVerde) => {
    const activo = lim(qVerde) > 0.5;
    if (badge) badge.setAttribute('fill', activo ? C.verde : C.azulPapel);
    if (estadoEl) {
      estadoEl.setAttribute('fill', activo ? C.blanco : C.tinta);
      estadoEl.textContent = activo ? 'APROBADO · PRESTABLE' : 'CLIENTE COMÚN';
    }
  };
  obj.barras = (qReg, qAlto) => {
    for (let i = 0; i < 3; i += 1) {
      const b = obj.el.querySelector(`.pf-b${i}`);
      const qi = lim((qReg - i * 0.16) / 0.52);
      const h = mezcla(10, 58, qi);
      if (b) {
        b.setAttribute('y', (324 - h).toFixed(1));
        b.setAttribute('height', h.toFixed(1));
      }
    }
    const b3 = obj.el.querySelector('.pf-b3');
    const qa = lim(qAlto);
    const h3 = mezcla(12, 146, qa);
    if (b3) {
      b3.setAttribute('y', (324 - h3).toFixed(1));
      b3.setAttribute('height', h3.toFixed(1));
    }
    if (atip) atip.setAttribute('opacity', qa > 0.65 ? '1' : '0');
  };
  obj.barraLimite = (qLim, qPct = 0) => {
    const w = mezcla(20, 200, lim(qLim));
    if (limBar) limBar.setAttribute('width', w.toFixed(1));
    if (chipPct) chipPct.setAttribute('opacity', lim(qPct).toFixed(3));
  };
  return obj;
}

/** Engranaje de algoritmo animable. 140×140. */
export function crearEngranaje(padre, { color = C.violeta, etiqueta = 'ALGORITMO' } = {}) {
  const dientes = Array.from({ length: 8 }, (_, i) =>
    `<rect x="-11" y="-58" width="22" height="22" rx="5" fill="${color}" stroke="${C.tinta}" stroke-width="4.5" transform="rotate(${i * 45})"/>`
  ).join('');
  const html = `<svg width="140" height="140" viewBox="0 0 140 140" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="eg-roto" transform="translate(70 70)">
      ${dientes}
      <circle cx="0" cy="0" r="40" fill="${color}" stroke="${C.tinta}" stroke-width="5.5"/>
      <circle cx="0" cy="0" r="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
    </g>
    <rect x="10" y="108" width="120" height="26" rx="8" fill="${C.tinta}"/>
    <text x="70" y="127" text-anchor="middle" font-weight="900" font-size="16" fill="${C.blanco}">${etiqueta}</text>
  </svg>`;
  const obj = objeto(padre, html, 140, 140, { sombra: 5 });
  const roto = obj.el.querySelector('.eg-roto');
  obj.girar = (t, vel = 95) => {
    if (roto) roto.setAttribute('transform', `translate(70 70) rotate(${(t * vel).toFixed(1)})`);
  };
  return obj;
}

/** Recibo digital largo con líneas móviles, rastro al fisco y sello VERIFICADO. 460×440. */
export function crearReciboFiscal(padre) {
  const html = `<svg width="460" height="440" viewBox="0 0 460 440" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Recibo (izq) -->
    <path d="M26 24 H276 V396 L256 380 L236 396 L216 380 L196 396 L176 380 L156 396 L136 380 L116 396 L96 380 L76 396 L56 380 L26 396 Z" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5" stroke-linejoin="round"/>
    <rect x="44" y="44" width="214" height="44" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="151" y="74" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">MOVIMIENTOS</text>
    <g class="rf-lineas">
      <rect x="48" y="114" width="206" height="38" rx="8" fill="${C.crema}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="151" y="140" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.verde}">+$1.200 NOMINA</text>
      <rect x="48" y="166" width="206" height="38" rx="8" fill="${C.crema}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="151" y="192" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.verde}">+$450 DEPOSITO</text>
      <rect x="48" y="218" width="206" height="38" rx="8" fill="${C.crema}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="151" y="244" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.tinta}">RASTRO FISCAL</text>
    </g>
    <!-- Rastro huellas hacia FISCO -->
    <g class="rf-huellas" opacity="0">
      <circle cx="292" cy="180" r="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
      <circle cx="318" cy="166" r="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
      <circle cx="344" cy="180" r="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
    </g>
    <!-- Edificio FISCO (der) -->
    <g class="rf-fisco" opacity="0" transform="translate(390 165)">
      <path d="M-48 -24 L0 -54 L48 -24 Z" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="-42" y="-24" width="84" height="72" rx="8" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="22" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">FISCO</text>
    </g>
    <!-- Sello VERIFICADO -->
    <g class="rf-sello" opacity="0" transform="translate(220 318) rotate(-6)">
      <rect x="-120" y="-34" width="240" height="68" rx="16" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="12" text-anchor="middle" font-weight="900" font-size="30" fill="${C.blanco}">VERIFICADO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 460, 440, { sombra: 8 });
  const lineas = obj.el.querySelector('.rf-lineas');
  const huellas = obj.el.querySelector('.rf-huellas');
  const fisco = obj.el.querySelector('.rf-fisco');
  const sello = obj.el.querySelector('.rf-sello');
  obj.moverLineas = (t) => {
    const dy = Math.sin(t * 2.2) * 5;
    if (lineas) lineas.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
  };
  obj.rastro = (q) => {
    const f = lim(q);
    if (huellas) huellas.setAttribute('opacity', f.toFixed(3));
    if (fisco) fisco.setAttribute('opacity', f.toFixed(3));
  };
  obj.estampar = (q) => {
    const f = lim(q);
    const sc = mezcla(1.36, 1.0, f);
    if (sello) {
      sello.setAttribute('opacity', f.toFixed(3));
      sello.setAttribute('transform', `translate(220 318) rotate(-6) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

/** Contrato largo con línea microscópica ilegible a propósito y lupa de zoom. 500×420. */
export function crearContrato(padre) {
  const html = `<svg width="500" height="420" viewBox="0 0 500 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Parte superior pregunta BANCO X -->
    <g class="ct-arriba">
      <rect x="26" y="14" width="204" height="84" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="128" y="48" text-anchor="middle" font-weight="900" font-size="22" fill="${C.azul}">BANCO X</text>
      <rect x="44" y="58" width="168" height="28" rx="8" fill="${C.rojo}"/>
      <text x="128" y="79" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">SIN CUENTA</text>
      <line x1="234" y1="56" x2="320" y2="56" stroke="${C.violeta}" stroke-width="6" stroke-dasharray="10 8"/>
      <circle cx="358" cy="56" r="34" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="358" y="70" text-anchor="middle" font-weight="900" font-size="42" fill="${C.blanco}">?</text>
    </g>
    <!-- Documento contrato largo -->
    <g class="ct-doc" opacity="0">
      <rect x="70" y="114" width="360" height="292" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
      <rect x="96" y="136" width="308" height="36" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="250" y="162" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">CONTRATO</text>
      <rect x="102" y="190" width="296" height="16" rx="6" fill="${C.azulPapel}"/>
      <rect x="102" y="218" width="260" height="16" rx="6" fill="${C.azulPapel}"/>
      <rect x="102" y="246" width="284" height="16" rx="6" fill="${C.azulPapel}"/>
      <!-- Franja de letra pequeña (ilegible a propósito como indica Biblia §3.4) -->
      <rect class="ct-franja" x="92" y="294" width="316" height="58" rx="10" fill="${C.crema}" stroke="${C.violeta}" stroke-width="4.5"/>
      <text x="250" y="318" text-anchor="middle" font-weight="700" font-size="8" fill="${C.gris}">AUTORIZAS COMPARTIR TUS DATOS CON ALIADOS Y REDES COMERCIALES</text>
      <text x="250" y="334" text-anchor="middle" font-weight="700" font-size="8" fill="${C.gris}">CLAUSULA 94B CESION AUTOMATICA DE TELEFONO Y CONTACTO</text>
    </g>
    <!-- Lupa violeta -->
    <g class="ct-lupa" opacity="0" transform="translate(362 322)">
      <circle cx="0" cy="0" r="46" fill="${C.blanco}" fill-opacity="0.35" stroke="${C.violeta}" stroke-width="9"/>
      <circle cx="0" cy="0" r="46" fill="none" stroke="${C.tinta}" stroke-width="4"/>
      <line x1="34" y1="34" x2="72" y2="72" stroke="${C.tinta}" stroke-width="14" stroke-linecap="round"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 500, 420, { sombra: 7 });
  const doc = obj.el.querySelector('.ct-doc');
  const lupa = obj.el.querySelector('.ct-lupa');
  const franja = obj.el.querySelector('.ct-franja');
  obj.mostrarDoc = (q) => {
    if (doc) doc.setAttribute('opacity', lim(q).toFixed(3));
  };
  obj.zoomLinea = (q, t = 0) => {
    const f = lim(q);
    if (lupa) {
      const lx = mezcla(420, 260, f) + Math.sin(t * 2.5) * 6;
      const ly = mezcla(230, 322, f);
      lupa.setAttribute('opacity', f.toFixed(3));
      lupa.setAttribute('transform', `translate(${lx.toFixed(1)} ${ly.toFixed(1)}) scale(${mezcla(0.7, 1.15, f).toFixed(2)})`);
    }
    if (franja) franja.setAttribute('fill', f > 0.5 ? C.oroRealce : C.crema);
  };
  return obj;
}

/** Botón gigante ACEPTAR + dedo + chips + 4 tarjetas saliendo hacia aliados. 540×360. */
export function crearBotonAceptar(padre) {
  const aliados = [
    [-195, -90], [195, -90], [-195, 110], [195, 110],
  ].map(([ax, ay], i) =>
    `<g class="ba-aliado-${i}" opacity="0" transform="translate(${270 + ax} ${180 + ay})">
      <rect x="-56" y="-24" width="112" height="48" rx="12" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="7" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">ALIADO ${i + 1}</text>
    </g>`
  ).join('');

  const html = `<svg width="540" height="360" viewBox="0 0 540 360" style="display:block;overflow:visible;font-family:${FUENTE}">
    ${aliados}
    <!-- 3 chips arriba -->
    <g class="ba-ch0" opacity="0.25"><rect x="44" y="22" width="136" height="44" rx="12" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/><text x="112" y="51" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">CUENTA</text></g>
    <g class="ba-ch1" opacity="0.25"><rect x="202" y="22" width="136" height="44" rx="12" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/><text x="270" y="51" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">SERVICIO</text></g>
    <g class="ba-ch2" opacity="0.25"><rect x="360" y="22" width="136" height="44" rx="12" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/><text x="428" y="51" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">TÉRMINOS</text></g>
    <!-- Botón ACEPTAR gigante -->
    <g class="ba-btn" transform="translate(270 185)">
      <rect x="-150" y="-44" width="300" height="88" rx="22" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6.5"/>
      <text x="0" y="13" text-anchor="middle" font-weight="900" font-size="36" fill="${C.tinta}">ACEPTAR</text>
    </g>
    <!-- Dedo que toca -->
    <g class="ba-dedo" transform="translate(310 285)">
      <path d="M-22 62 V-28 C-22 -42 2 -42 2 -28 V4 H18 C30 4 36 14 36 28 V62 Z" fill="${C.durazno}" stroke="${C.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
    </g>
    <!-- Badge +4 SOCIOS -->
    <g class="ba-socios" opacity="0" transform="translate(270 322)">
      <rect x="-106" y="-24" width="212" height="48" rx="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">+4 SOCIOS</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 540, 360, { sombra: 7 });
  const btn = obj.el.querySelector('.ba-btn');
  const dedo = obj.el.querySelector('.ba-dedo');
  const socios = obj.el.querySelector('.ba-socios');
  obj.activarChip = (i, on) => {
    const ch = obj.el.querySelector(`.ba-ch${i}`);
    if (ch) ch.setAttribute('opacity', on ? '1' : '0.25');
  };
  obj.tocar = (q) => {
    const f = lim(q);
    const hund = Math.sin(lim(f * 2) * Math.PI) * 0.08;
    if (btn) btn.setAttribute('transform', `translate(270 185) scale(${(1 - hund).toFixed(3)})`);
    if (dedo) dedo.setAttribute('transform', `translate(310 ${mezcla(295, 224, lim(f * 1.4)).toFixed(1)})`);
    for (let i = 0; i < 4; i += 1) {
      const al = obj.el.querySelector(`.ba-aliado-${i}`);
      if (al) al.setAttribute('opacity', lim((f - 0.15 - i * 0.12) * 3).toFixed(3));
    }
    if (socios) socios.setAttribute('opacity', lim((f - 0.45) * 3).toFixed(3));
  };
  return obj;
}

/** Lista de contactos actualizada que se marca y sube TU NÚMERO al primer lugar. 520×320. */
export function crearListaContactos(padre) {
  const filas = [
    ['FILA 1 · 55-1829-001', 'lc-r0'],
    ['FILA 2 · 55-4902-318', 'lc-r1'],
    ['FILA 3 · 55-7741-920', 'lc-r2'],
    ['TU NÚMERO · HOY', 'lc-tu'],
  ].map(([txt, cls], i) => {
    const y = 84 + i * 54;
    const esTu = i === 3;
    return `<g class="${cls}" transform="translate(0 ${y})">
      <rect x="26" y="0" width="468" height="44" rx="12" fill="${esTu ? C.oroRealce : C.blanco}" stroke="${C.tinta}" stroke-width="${esTu ? 5.5 : 4}"/>
      <text x="48" y="29" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.tinta}">${txt}</text>
      <circle class="lc-chk-${i}" cx="464" cy="22" r="13" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5" opacity="0"/>
    </g>`;
  }).join('');

  const html = `<svg width="520" height="320" viewBox="0 0 520 320" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="10" width="500" height="300" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="10" y="10" width="500" height="56" rx="20" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="150" y="46" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">LISTA DE CALL CENTER</text>
    <rect x="330" y="21" width="160" height="34" rx="10" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="3.5"/>
    <text x="410" y="45" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">ACTUALIZADA</text>
    ${filas}
  </svg>`;
  const obj = objeto(padre, html, 520, 320, { sombra: 8 });
  const tu = obj.el.querySelector('.lc-tu');
  obj.marcar = (frac, qSube = 0) => {
    const f = lim(frac);
    for (let i = 0; i < 4; i += 1) {
      const c = obj.el.querySelector(`.lc-chk-${i}`);
      if (c) c.setAttribute('opacity', f >= (i + 1) * 0.22 ? '1' : '0');
    }
    if (tu) {
      const yTu = mezcla(246, 84, lim(qSube));
      tu.setAttribute('transform', `translate(0 ${yTu.toFixed(1)})`);
    }
  };
  return obj;
}

/** Fila de cubículos de call center que se encienden al marcar en automático. 520×140. */
export function crearMarcadorLlamadas(padre) {
  const cabinas = Array.from({ length: 4 }, (_, i) => {
    const x = 32 + i * 124;
    return `<g class="ml-cab-${i}" transform="translate(${x} 24)">
      <rect x="0" y="0" width="96" height="94" rx="16" fill="${C.azulPapel}" stroke="${C.tinta}" stroke-width="5"/>
      <path d="M24 44 C24 20 72 20 72 44" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>
      <rect x="16" y="38" width="14" height="24" rx="6" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="3.5"/>
      <rect x="66" y="38" width="14" height="24" rx="6" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="48" y="82" text-anchor="middle" font-weight="900" font-size="17" fill="${C.tinta}">CALL ${i + 1}</text>
    </g>`;
  }).join('');
  const html = `<svg width="520" height="140" viewBox="0 0 520 140" style="display:block;overflow:visible;font-family:${FUENTE}">${cabinas}</svg>`;
  const obj = objeto(padre, html, 520, 140, { sombra: 5 });
  obj.encender = (frac, t = 0) => {
    for (let i = 0; i < 4; i += 1) {
      const c = obj.el.querySelector(`.ml-cab-${i} rect`);
      const on = lim(frac) >= i * 0.24;
      const vib = on ? Math.sin(t * 22 + i) * 2 : 0;
      const g = obj.el.querySelector(`.ml-cab-${i}`);
      if (c) c.setAttribute('fill', on ? C.oroRealce : C.azulPapel);
      if (g) g.setAttribute('transform', `translate(${32 + i * 124} ${(24 + vib).toFixed(1)})`);
    }
  };
  return obj;
}

/** Diana gigante con moneda que se clava al centro + medidor PROPENSIÓN 100%. 480×420. */
export function crearDiana(padre) {
  const html = `<svg width="480" height="420" viewBox="0 0 480 420" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Chip DÍA DE PAGO arriba -->
    <g class="dn-chip" opacity="0">
      <rect x="130" y="10" width="220" height="44" rx="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="240" y="39" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">DÍA DE PAGO</text>
    </g>
    <!-- Diana 440 px zona central -->
    <g transform="translate(240 206)">
      <circle cx="0" cy="0" r="142" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
      <circle cx="0" cy="0" r="102" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5.5"/>
      <circle cx="0" cy="0" r="64" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
      <circle cx="0" cy="0" r="28" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <!-- Moneda que cae y se clava -->
      <g class="dn-moneda" transform="translate(0 -170)" opacity="0">
        <circle cx="0" cy="0" r="32" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
        <circle cx="0" cy="0" r="22" fill="${C.oroRealce}" stroke="${C.oroBorde}" stroke-width="3"/>
        <text x="0" y="10" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="30" fill="${C.tinta}">$</text>
      </g>
    </g>
    <!-- Medidor PROPENSIÓN -->
    <rect x="44" y="360" width="392" height="50" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect class="dn-barra" x="52" y="368" width="40" height="34" rx="10" fill="${C.rojo}"/>
    <text x="240" y="393" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">PROPENSIÓN 100%</text>
  </svg>`;
  const obj = objeto(padre, html, 480, 420, { sombra: 8 });
  const chip = obj.el.querySelector('.dn-chip');
  const mon = obj.el.querySelector('.dn-moneda');
  const barra = obj.el.querySelector('.dn-barra');
  obj.clavar = (qChip, qMon, qMed) => {
    if (chip) chip.setAttribute('opacity', lim(qChip).toFixed(3));
    const fm = lim(qMon);
    if (mon) {
      const y = mezcla(-170, 0, fm);
      const sc = mezcla(1.3, 1.0, fm);
      mon.setAttribute('opacity', fm > 0.02 ? '1' : '0');
      mon.setAttribute('transform', `translate(0 ${y.toFixed(1)}) scale(${sc.toFixed(3)})`);
    }
    if (barra) barra.setAttribute('width', mezcla(40, 376, lim(qMed)).toFixed(1));
  };
  return obj;
}

/** Tablero de ganancias millonario con barras, contador $, sello tachado y teléfonos. 540×380. */
export function crearTablero(padre) {
  const html = `<svg width="540" height="380" viewBox="0 0 540 380" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="14" width="520" height="354" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="10" y="14" width="520" height="58" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="270" y="51" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">NEGOCIO DE LIQUIDEZ</text>
    <!-- Contador $ -->
    <rect x="34" y="90" width="230" height="72" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="5"/>
    <text class="tb-cnt" x="149" y="138" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="38" fill="${C.verde}">$0 M</text>
    <!-- Sello COINCIDENCIA tachado -->
    <g class="tb-coinc" transform="translate(392 126)">
      <rect x="-112" y="-32" width="224" height="64" rx="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="9" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">COINCIDENCIA</text>
      <line class="tb-tacha" x1="-102" y1="24" x2="102" y2="-24" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round" opacity="0"/>
    </g>
    <!-- Barras crecientes -->
    <rect x="36" y="180" width="468" height="166" rx="18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <rect class="tb-b0" x="64"  y="270" width="76" height="58" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect class="tb-b1" x="168" y="250" width="76" height="78" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect class="tb-b2" x="272" y="220" width="76" height="108" rx="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect class="tb-b3" x="376" y="196" width="96" height="132" rx="10" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Teléfonos sonando a los lados -->
    <g class="tb-tel0" opacity="0" transform="translate(64 218)">
      <circle cx="0" cy="0" r="24" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">RING</text>
    </g>
    <g class="tb-tel1" opacity="0" transform="translate(476 218)">
      <circle cx="0" cy="0" r="24" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="8" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">RING</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 540, 380, { sombra: 8 });
  const cnt = obj.el.querySelector('.tb-cnt');
  const tacha = obj.el.querySelector('.tb-tacha');
  const tel0 = obj.el.querySelector('.tb-tel0');
  const tel1 = obj.el.querySelector('.tb-tel1');
  obj.actualizar = ({ qTacha = 0, qBarras = 0, qTel = 0, t = 0 }) => {
    const qb = lim(qBarras);
    if (tacha) tacha.setAttribute('opacity', lim(qTacha).toFixed(3));
    if (cnt) cnt.textContent = `$${Math.round(mezcla(1, 850, qb))} M`;
    const altos = [56, 82, 112, 138];
    for (let i = 0; i < 4; i += 1) {
      const b = obj.el.querySelector(`.tb-b${i}`);
      const h = mezcla(18, altos[i], qb);
      if (b) {
        b.setAttribute('y', (328 - h).toFixed(1));
        b.setAttribute('height', h.toFixed(1));
      }
    }
    const ft = lim(qTel);
    const vib = Math.sin(t * 28) * 5;
    if (tel0) {
      tel0.setAttribute('opacity', ft.toFixed(3));
      tel0.setAttribute('transform', `translate(64 218) rotate(${vib.toFixed(1)})`);
    }
    if (tel1) {
      tel1.setAttribute('opacity', ft.toFixed(3));
      tel1.setAttribute('transform', `translate(476 218) rotate(${(-vib).toFixed(1)})`);
    }
  };
  return obj;
}

/** Caja de comentarios + encuesta votable polarizante (B16 cierre quieta >= 3 s). 560×380. */
export function crearCajaComentario(padre) {
  const html = `<svg width="560" height="380" viewBox="0 0 560 380" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="10" width="540" height="360" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="10" y="10" width="540" height="58" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="280" y="48" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">OPINA EN COMENTARIOS</text>
    <!-- Caja de texto con cursor parpadeante -->
    <rect x="34" y="88" width="492" height="92" rx="18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="58" y="128" text-anchor="start" font-weight="900" font-size="22" fill="${C.tinta}">¿PRÁCTICA ABUSIVA DEL</text>
    <text x="58" y="160" text-anchor="start" font-weight="900" font-size="22" fill="${C.azul}">SISTEMA FINANCIERO?</text>
    <rect class="cc-cursor" x="348" y="136" width="5" height="28" rx="2" fill="${C.rojo}"/>
    <!-- Chips votables + barras animadas -->
    <g class="cc-votos" opacity="0">
      <rect x="34" y="204" width="492" height="62" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect class="cc-bar-a" x="42" y="212" width="120" height="46" rx="12" fill="${C.rojo}" opacity="0.32"/>
      <text x="64" y="244" text-anchor="start" font-weight="900" font-size="22" fill="${C.tinta}">SÍ, ABUSIVA</text>
      <text class="cc-pct-a" x="506" y="244" text-anchor="end" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.rojo}">72%</text>

      <rect x="34" y="284" width="492" height="62" rx="16" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect class="cc-bar-b" x="42" y="292" width="80" height="46" rx="12" fill="${C.verde}" opacity="0.32"/>
      <text x="64" y="324" text-anchor="start" font-weight="900" font-size="22" fill="${C.tinta}">NO, ES NEGOCIO</text>
      <text class="cc-pct-b" x="506" y="324" text-anchor="end" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.verde}">28%</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 560, 380, { sombra: 8 });
  const cursor = obj.el.querySelector('.cc-cursor');
  const votos = obj.el.querySelector('.cc-votos');
  const barA = obj.el.querySelector('.cc-bar-a');
  const barB = obj.el.querySelector('.cc-bar-b');
  const pctA = obj.el.querySelector('.cc-pct-a');
  const pctB = obj.el.querySelector('.cc-pct-b');
  obj.actualizar = ({ qVotos = 0, t = 0 }) => {
    if (cursor) cursor.setAttribute('opacity', Math.sin(t * 7) >= 0 ? '1' : '0.08');
    const fv = lim(qVotos);
    if (votos) votos.setAttribute('opacity', fv.toFixed(3));
    const osc = Math.sin(t * 2.2) * 14;
    if (barA) barA.setAttribute('width', (mezcla(90, 336, fv) + osc).toFixed(1));
    if (barB) barB.setAttribute('width', (mezcla(60, 210, fv) - osc * 0.6).toFixed(1));
    if (pctA) pctA.textContent = `${Math.round(mezcla(50, 72, fv))}%`;
    if (pctB) pctB.textContent = `${Math.round(mezcla(50, 28, fv))}%`;
  };
  return obj;
}

/** Sello estampable de goma. 260×88. */
export function crearSello(padre, { texto = 'EJEMPLO', color = C.rojo, colorTexto = C.blanco } = {}) {
  const html = `<svg width="260" height="88" viewBox="0 0 260 88" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="244" height="72" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="16" y="16" width="228" height="56" rx="10" fill="none" stroke="${colorTexto}" stroke-width="3" stroke-dasharray="10 6" opacity="0.85"/>
    <text x="130" y="54" text-anchor="middle" font-weight="900" font-size="26" fill="${colorTexto}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 260, 88, { sombra: 6 });
}

/** Cápsula editorial de nota con borde doble. */
export function crearBocadilloNota(padre, { texto = 'DATO', fondo = C.azul, color = C.blanco, ancho = 220 } = {}) {
  const html = `<svg width="${ancho}" height="78" viewBox="0 0 ${ancho} 78" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="8" width="${ancho - 12}" height="62" rx="31" fill="${fondo}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect x="14" y="15" width="${ancho - 28}" height="48" rx="24" fill="none" stroke="${color}" stroke-width="2.5" opacity="0.55"/>
    <text x="${Math.round(ancho / 2)}" y="48" text-anchor="middle" font-weight="900" font-size="22" fill="${color}">${texto}</text>
  </svg>`;
  return objeto(padre, html, ancho, 78, { sombra: 5 });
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
    actualizar(t, { xMin = 90, xMax = 630, yMin = 350, alto = 440, vel = 120, op = 0.85 } = {}) {
      items.forEach((it, idx) => {
        const y = yMin + ((it.ry * alto + t * vel * it.vel) % alto);
        const x = xMin + it.rx * (xMax - xMin) + Math.sin(t * 2.1 + idx) * 14;
        it.obj.poner({ x, y, r: t * it.rot, op });
      });
    },
  };
}

/** Destellos romboidales dorados deterministas para capas.frente. */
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
