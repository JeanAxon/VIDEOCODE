// Sistema "papel 2D" — concepto TURNO v2.1 (neo-brutalismo fintech en papel recortado).
// Capa DOM/SVG a sangre sobre el canvas 3D (z-index 5000, por debajo del titular del HUD, 9999).
// Todo es determinista: solo depende de `progreso` [0..1] (sin Date.now, performance.now ni Math.random).
// Lienzo 720x1280. Zona de acción recomendada: y 300..960, x 36..674. Nada de texto bajo y=980 ni a la derecha de x=674.

export const C = {
  // Fondos pastel vivos por acto
  durazno: '#FFC9A8',
  lila: '#CDBEFF',
  menta: '#A8EBCB',
  cielo: '#A9D8FF',
  rosa: '#FFB3C7',
  // Acentos con significado fijo
  verde: '#19D46B', // DINERO
  violeta: '#5B2EFF', // ESTADO
  rojo: '#FF3B30', // PELIGRO
  naranja: '#FF9F1C', // FAMILIA
  tinta: '#14121F',
  blanco: '#FFFFFF',
  // SOLO la tarjeta de cuenta de Banco Pichincha
  pAmarillo: '#FFDD00',
  pAzul: '#0F265C',
};

export const FUENTE = '"Montserrat","Futura Md BT","Bahnschrift","Segoe UI",system-ui,sans-serif';
export const FUENTE_MONO = '"JetBrains Mono","Consolas",monospace';

export const lim = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
export const mezcla = (a, b, t) => a + (b - a) * t;

export const ease = {
  lineal: (t) => t,
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  rebote: (t) => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) {
      const u = t - 1.5 / d1;
      return n1 * u * u + 0.75;
    }
    if (t < 2.5 / d1) {
      const u = t - 2.25 / d1;
      return n1 * u * u + 0.9375;
    }
    const u = t - 2.625 / d1;
    return n1 * u * u + 0.984375;
  },
};

/** Progreso [0..1] dentro del tramo [a,b] de `p`, con la curva `f`. */
export function tramo(p, a, b, f = ease.out) {
  if (b <= a) return p >= b ? 1 : 0;
  return f(lim((p - a) / (b - a)));
}

export function formatoMiles(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// ---------------------------------------------------------------- logos de bancos
const ARCHIVO_LOGO = {
  pichincha: 'pichincha.svg',
  guayaquil: 'guayaquil.png',
  bbva: 'bbva.svg',
  banorte: 'banorte.svg',
  banamex: 'banamex.svg',
};

export function urlLogo(banco) {
  return `./assets/logos/${ARCHIVO_LOGO[banco] || ARCHIVO_LOGO.pichincha}`;
}

/** Precarga los logos para que el primer fotograma ya los tenga decodificados. */
export async function precargarLogosDOM() {
  await Promise.all(
    Object.keys(ARCHIVO_LOGO).map(async (banco) => {
      try {
        const img = new Image();
        img.src = urlLogo(banco);
        await img.decode();
      } catch (_) {
        // Sin logo: el chip mostrará el nombre en texto.
      }
    })
  );
}

// ---------------------------------------------------------------- utilidades DOM
function nuevo(tag, estilo = {}, padre = null, html = null) {
  const e = document.createElement(tag);
  Object.assign(e.style, estilo);
  if (html !== null) e.innerHTML = html;
  if (padre) padre.appendChild(e);
  return e;
}

/**
 * Objeto posicionable por su CENTRO. `poner({x,y,s,sx,sy,r,op})` aplica pose y opacidad.
 */
export function objeto(padre, html, w, h, { sombra = 8 } = {}) {
  const el = nuevo(
    'div',
    {
      position: 'absolute',
      left: '0px',
      top: '0px',
      width: `${w}px`,
      height: `${h}px`,
      transformOrigin: '50% 50%',
      display: 'none',
      fontFamily: FUENTE,
    },
    padre,
    html
  );
  if (sombra > 0) el.style.filter = `drop-shadow(${sombra}px ${sombra}px 0 ${C.tinta})`;
  const obj = {
    el,
    w,
    h,
    poner({ x = 360, y = 640, s = 1, sx = null, sy = null, r = 0, op = 1 } = {}) {
      if (op <= 0.002) {
        el.style.display = 'none';
        return;
      }
      const ex = sx === null ? s : sx;
      const ey = sy === null ? s : sy;
      el.style.display = 'block';
      el.style.opacity = String(Math.min(1, op));
      el.style.transform = `translate(${(x - w / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${ex.toFixed(4)},${ey.toFixed(4)})`;
    },
  };
  return obj;
}

// ---------------------------------------------------------------- piezas
/** Tarjeta de cuenta (única pieza en colores de marca de Banco Pichincha). */
export function crearTarjeta(padre, { saldo = '$12.000', banco = 'pichincha' } = {}) {
  const html = `<div style="width:620px;height:400px;box-sizing:border-box;border:6px solid ${C.tinta};border-radius:30px;background:#fff;overflow:hidden;position:relative;font-family:${FUENTE}">
  <div class="cuerpo" style="position:absolute;inset:0">
    <div style="height:94px;background:${C.pAzul};display:flex;align-items:center;justify-content:space-between;padding:0 22px 0 18px;box-sizing:border-box">
      <div style="background:#fff;border-radius:16px;height:58px;padding:0 16px;display:flex;align-items:center;border:4px solid ${C.tinta};box-sizing:border-box"><img src="${urlLogo(banco)}" style="height:32px;max-width:190px;display:block"></div>
      <div style="color:${C.pAmarillo};font-weight:900;font-size:21px;letter-spacing:.08em">CUENTA DE AHORROS</div>
    </div>
    <div style="display:flex;align-items:center;gap:16px;padding:18px 28px 0 28px">
      <div style="width:62px;height:62px;border-radius:50%;background:${C.pAmarillo};border:4px solid ${C.tinta};box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:24px;color:${C.tinta}">DC</div>
      <div><div style="font-size:16px;font-weight:800;letter-spacing:.1em;color:#5C6478">TITULAR</div><div style="font-size:34px;font-weight:900;color:${C.tinta};line-height:1.05">DON CARLOS</div></div>
    </div>
    <div style="padding:10px 28px 0 28px">
      <div style="font-size:16px;font-weight:800;letter-spacing:.1em;color:#5C6478">SALDO DISPONIBLE</div>
      <div class="saldo" style="font-size:104px;font-weight:900;line-height:1;color:${C.pAzul};letter-spacing:-.01em;white-space:nowrap">${saldo}</div>
    </div>
    <div style="position:absolute;left:28px;bottom:16px;display:flex;align-items:center;gap:12px">
      <div style="width:46px;height:32px;border-radius:7px;background:${C.pAmarillo};border:4px solid ${C.tinta};box-sizing:border-box"></div>
      <div style="font-size:22px;font-weight:900;letter-spacing:.2em;color:${C.tinta}">&bull;&bull;&bull;&bull; 4821</div>
    </div>
  </div>
  <div class="hielo" style="position:absolute;inset:0;opacity:0;background:repeating-linear-gradient(135deg,rgba(180,222,255,.62) 0 20px,rgba(226,243,255,.45) 20px 40px)"></div>
</div>`;
  const obj = objeto(padre, html, 620, 400);
  const elSaldo = obj.el.querySelector('.saldo');
  const elHielo = obj.el.querySelector('.hielo');
  const elCuerpo = obj.el.querySelector('.cuerpo');
  obj.ponerSaldo = (texto) => {
    if (elSaldo) elSaldo.textContent = texto;
  };
  obj.congelar = (v) => {
    if (elHielo) elHielo.style.opacity = String(lim(v));
    if (elCuerpo) elCuerpo.style.filter = `grayscale(${(lim(v) * 0.85).toFixed(3)})`;
  };
  return obj;
}

/** Ticket de turno del banco (con muescas). */
export function crearTicket(padre, { num = '1', label = 'DEUDAS', color = C.rojo, texto = '#FFFFFF', sub = 'TURNO' } = {}) {
  const html = `<svg width="520" height="150" viewBox="0 0 520 150" style="display:block;overflow:visible;font-family:${FUENTE}">
  <path d="M24 4H496A20 20 0 0 1 516 24V62A18 18 0 0 0 516 98V126A20 20 0 0 1 496 146H24A20 20 0 0 1 4 126V98A18 18 0 0 0 4 62V24A20 20 0 0 1 24 4Z" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
  <line x1="138" y1="22" x2="138" y2="128" stroke="${C.tinta}" stroke-width="4" stroke-dasharray="10 9" opacity=".5"/>
  <text x="71" y="44" text-anchor="middle" font-size="20" font-weight="800" letter-spacing="2" fill="${texto}" opacity=".9">${sub}</text>
  <text x="71" y="124" text-anchor="middle" font-size="86" font-weight="900" fill="${texto}">${num}</text>
  <text x="160" y="95" font-size="46" font-weight="900" letter-spacing="1" fill="${texto}">${label}</text>
</svg>`;
  return objeto(padre, html, 520, 150);
}

/** Billete de dólar verde. */
export function crearBillete(padre) {
  const html = `<svg width="220" height="110" viewBox="0 0 220 110" style="display:block;overflow:visible;font-family:${FUENTE}">
  <rect x="4" y="4" width="212" height="102" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6"/>
  <rect x="18" y="18" width="184" height="74" rx="8" fill="none" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="8 6" opacity=".55"/>
  <circle cx="110" cy="55" r="27" fill="#fff" stroke="${C.tinta}" stroke-width="5"/>
  <text x="110" y="68" text-anchor="middle" font-size="36" font-weight="900" fill="${C.tinta}">$</text>
  <text x="30" y="44" font-size="22" font-weight="900" fill="${C.tinta}">$</text>
  <text x="190" y="86" text-anchor="end" font-size="22" font-weight="900" fill="${C.tinta}">$</text>
</svg>`;
  return objeto(padre, html, 220, 110, { sombra: 5 });
}

/** Siluetas de papel de la familia (color ámbar), con ojos para dar emoción. */
export function crearPersona(padre, { color = C.naranja, altura = 1 } = {}) {
  const html = `<svg width="140" height="260" viewBox="0 0 140 260" style="display:block;overflow:visible">
  <path d="M20 252V152Q20 100 70 100Q120 100 120 152V252Z" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="70" cy="52" r="40" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
  <circle cx="55" cy="50" r="5.5" fill="${C.tinta}"/><circle cx="85" cy="50" r="5.5" fill="${C.tinta}"/>
  <path d="M56 70Q70 62 84 70" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
</svg>`;
  const obj = objeto(padre, html, 140, 260, { sombra: 6 });
  obj.altura = altura;
  return obj;
}

/** Candado rojo (bloqueo). */
export function crearCandado(padre) {
  const html = `<svg width="200" height="250" viewBox="0 0 200 250" style="display:block;overflow:visible">
  <path d="M50 112V72A50 50 0 0 1 150 72V112" fill="none" stroke="${C.tinta}" stroke-width="24" stroke-linecap="round"/>
  <path d="M50 112V72A50 50 0 0 1 150 72V112" fill="none" stroke="#E7E9F2" stroke-width="10" stroke-linecap="round"/>
  <rect x="14" y="104" width="172" height="136" rx="28" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="8"/>
  <circle cx="100" cy="162" r="18" fill="${C.tinta}"/><rect x="93" y="166" width="14" height="44" rx="7" fill="${C.tinta}"/>
</svg>`;
  return objeto(padre, html, 200, 250);
}

/** Bóveda violeta del ESTADO, con ranura de entrada a la izquierda y rueda animable. */
export function crearBoveda(padre) {
  const html = `<svg width="460" height="520" viewBox="0 0 460 520" style="display:block;overflow:visible;font-family:${FUENTE}">
  <rect x="6" y="44" width="448" height="470" rx="34" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="8"/>
  <rect x="70" y="6" width="320" height="78" rx="18" fill="${C.tinta}"/>
  <text x="230" y="63" text-anchor="middle" font-size="54" font-weight="900" letter-spacing="3" fill="#fff">ESTADO</text>
  <rect x="26" y="168" width="48" height="236" rx="24" fill="${C.tinta}"/>
  <rect x="38" y="182" width="24" height="208" rx="12" fill="#2A1A78"/>
  <circle cx="272" cy="286" r="120" fill="#7C5CFF" stroke="${C.tinta}" stroke-width="8"/>
  <g class="rueda">
    <circle cx="272" cy="286" r="72" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="7"/>
    <line x1="272" y1="226" x2="272" y2="346" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
    <line x1="212" y1="286" x2="332" y2="286" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
    <line x1="230" y1="244" x2="314" y2="328" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
    <line x1="314" y1="244" x2="230" y2="328" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="272" cy="286" r="17" fill="${C.tinta}"/>
  </g>
  <circle cx="46" cy="96" r="9" fill="#fff" stroke="${C.tinta}" stroke-width="3"/><circle cx="414" cy="96" r="9" fill="#fff" stroke="${C.tinta}" stroke-width="3"/>
  <circle cx="46" cy="480" r="9" fill="#fff" stroke="${C.tinta}" stroke-width="3"/><circle cx="414" cy="480" r="9" fill="#fff" stroke="${C.tinta}" stroke-width="3"/>
  <rect x="96" y="440" width="268" height="46" rx="12" fill="#fff" stroke="${C.tinta}" stroke-width="5"/>
  <text x="230" y="473" text-anchor="middle" font-size="25" font-weight="900" letter-spacing="1" fill="${C.tinta}">TESORO NACIONAL</text>
</svg>`;
  const obj = objeto(padre, html, 460, 520);
  const rueda = obj.el.querySelector('.rueda');
  obj.girarRueda = (grados) => {
    if (rueda) rueda.setAttribute('transform', `rotate(${grados.toFixed(2)} 272 286)`);
  };
  return obj;
}

/** Plancha que cierra la ranura de la bóveda. */
export function crearPuertaBoveda(padre) {
  const html = `<svg width="100" height="280" viewBox="0 0 100 280" style="display:block;overflow:visible">
  <rect x="5" y="5" width="90" height="270" rx="22" fill="#4A22D9" stroke="${C.tinta}" stroke-width="8"/>
  <circle cx="50" cy="48" r="8" fill="#fff" stroke="${C.tinta}" stroke-width="3"/><circle cx="50" cy="232" r="8" fill="#fff" stroke="${C.tinta}" stroke-width="3"/>
  <rect x="38" y="112" width="24" height="56" rx="12" fill="#fff" stroke="${C.tinta}" stroke-width="5"/>
</svg>`;
  return objeto(padre, html, 100, 280);
}

/**
 * Pegatina de texto (bloque de color con contorno y sombra dura): palabra bomba, sellos, avisos.
 * `poner({texto, fondo, color, x, y, s, r, op})`.
 */
export function crearPegatina(padre, { fs = 74, relleno = '8px 30px 10px', radio = 22, borde = 6 } = {}) {
  const el = nuevo(
    'div',
    {
      position: 'absolute',
      left: '0px',
      top: '0px',
      transformOrigin: '50% 50%',
      display: 'none',
      padding: relleno,
      border: `${borde}px solid ${C.tinta}`,
      borderRadius: `${radio}px`,
      fontWeight: '900',
      fontSize: `${fs}px`,
      lineHeight: '1.05',
      letterSpacing: '.02em',
      whiteSpace: 'nowrap',
      textAlign: 'center',
      fontFamily: FUENTE,
      filter: `drop-shadow(8px 8px 0 ${C.tinta})`,
    },
    padre
  );
  return {
    el,
    poner({ texto = '', fondo = C.verde, color = C.tinta, x = 360, y = 290, s = 1, r = -3, op = 1 } = {}) {
      if (op <= 0.002) {
        el.style.display = 'none';
        return;
      }
      if (el.textContent !== texto) el.textContent = texto;
      el.style.background = fondo;
      el.style.color = color;
      el.style.display = 'block';
      el.style.opacity = String(Math.min(1, op));
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      el.style.transform = `translate(${(x - w / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`;
    },
  };
}

// ---------------------------------------------------------------- escenario
function crearPapel(contenedor) {
  const raiz = nuevo(
    'div',
    {
      position: 'absolute',
      left: '0px',
      top: '0px',
      width: '720px',
      height: '1280px',
      overflow: 'hidden',
      zIndex: '5000',
      pointerEvents: 'none',
      display: 'none',
      fontFamily: FUENTE,
    },
    contenedor
  );
  raiz.id = 'papel-2d';
  const fondo = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', background: C.durazno }, raiz);
  const decorA = nuevo(
    'div',
    { position: 'absolute', left: '-120px', top: '-160px', width: '820px', height: '820px', borderRadius: '50%', background: 'rgba(255,255,255,0.30)' },
    raiz
  );
  const decorB = nuevo(
    'div',
    { position: 'absolute', left: '-200px', top: '860px', width: '1100px', height: '300px', background: 'rgba(20,18,31,0.07)', transform: 'rotate(-8deg)' },
    raiz
  );
  nuevo(
    'div',
    {
      position: 'absolute',
      left: '0px',
      top: '0px',
      width: '720px',
      height: '1280px',
      backgroundImage: 'radial-gradient(rgba(20,18,31,0.13) 2.2px, transparent 2.8px)',
      backgroundSize: '26px 26px',
      opacity: '0.55',
    },
    raiz
  );
  // Filtro SVG único para whip-pan (#blurH) y grano de papel estático al 5%
  const svgDefs = nuevo(
    'div',
    { position: 'absolute', left: '0px', top: '0px', width: '0px', height: '0px', overflow: 'hidden', pointerEvents: 'none' },
    raiz,
    `<svg width="0" height="0" aria-hidden="true">
      <defs>
        <filter id="blurH" x="-25%" y="-10%" width="150%" height="120%">
          <feGaussianBlur id="blurH-std" stdDeviation="0 0" />
        </filter>
        <filter id="granoPapel">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
    </svg>`
  );
  svgDefs.id = 'papel-svg-defs';
  const grano = nuevo(
    'div',
    { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', opacity: '0.05', pointerEvents: 'none', zIndex: '4' },
    raiz,
    `<svg width="720" height="1280" style="display:block"><rect width="720" height="1280" filter="url(#granoPapel)"/></svg>`
  );
  grano.id = 'papel-grano';

  const contEscenas = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', zIndex: '10' }, raiz);
  const capaCortinilla = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', zIndex: '20', pointerEvents: 'none' }, raiz);
  const capaTitular = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', zIndex: '30', pointerEvents: 'none' }, raiz);
  const capaBomba = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', zIndex: '40', pointerEvents: 'none' }, raiz);
  const capaSubtitulos = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', zIndex: '50', pointerEvents: 'none' }, raiz);
  const capasUI = {
    cortinilla: capaCortinilla,
    titular: capaTitular,
    bomba: capaBomba,
    subtitulos: capaSubtitulos,
  };
  const escenas = new Map();

  return {
    raiz,
    capasUI,
    /** Muestra la escena `n` (la construye una sola vez) con el fondo del acto y 4 capas de parallax. */
    escena(n, colorFondo, construir, p = 0) {
      raiz.style.display = 'block';
      fondo.style.background = colorFondo;
      decorA.style.transform = `translate(${mezcla(-26, 26, p).toFixed(2)}px,${mezcla(14, -18, p).toFixed(2)}px)`;
      decorB.style.transform = `translate(${mezcla(30, -30, p).toFixed(2)}px,0px) rotate(-8deg)`;
      escenas.forEach((e, k) => {
        const vis = k === n ? 'block' : 'none';
        e.raiz.style.display = vis;
        if (e.uiTitular) e.uiTitular.style.display = vis;
        if (e.uiBomba) e.uiBomba.style.display = vis;
        if (e.uiSubtitulos) e.uiSubtitulos.style.display = vis;
      });
      let esc = escenas.get(n);
      if (!esc) {
        const cont = nuevo(
          'div',
          { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', transformOrigin: '50% 45%' },
          contEscenas
        );
        const mkCapa = (z) =>
          nuevo(
            'div',
            { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', transformOrigin: '360px 560px', zIndex: String(z) },
            cont
          );
        const capas = {
          fondo: mkCapa(1),
          medio: mkCapa(2),
          heroe: mkCapa(3),
          frente: mkCapa(4),
        };
        const uiTitular = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px' }, capaTitular);
        const uiBomba = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px' }, capaBomba);
        const uiSubtitulos = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px' }, capaSubtitulos);
        cont.capas = capas;
        cont.ui = { titular: uiTitular, bomba: uiBomba, subtitulos: uiSubtitulos };
        let api = null;
        try {
          api = construir(cont);
        } catch (err) {
          console.error(`[papel2d] error al construir la escena ${n}`, err);
          api = { render() {} };
        }
        esc = { raiz: cont, capas, ui: cont.ui, uiTitular, uiBomba, uiSubtitulos, api };
        escenas.set(n, esc);
      }
      esc.raiz.style.display = 'block';
      if (esc.uiTitular) esc.uiTitular.style.display = 'block';
      if (esc.uiBomba) esc.uiBomba.style.display = 'block';
      if (esc.uiSubtitulos) esc.uiSubtitulos.style.display = 'block';
      return esc;
    },
    ocultar() {
      raiz.style.display = 'none';
    },
  };
}

export function obtenerPapel(ctx) {
  if (!ctx.objetos.papel) {
    ctx.objetos.papel = crearPapel(document.getElementById('app') || document.body);
  }
  if (ctx && ctx.hud) {
    ctx.hud.fijarTitular('', 'negro', 0);
  }
  return ctx.objetos.papel;
}

export function ocultarPapel(ctx) {
  const papel = ctx && ctx.objetos ? ctx.objetos.papel : null;
  if (papel) papel.ocultar();
}

/** Titular del guion (titularSugerido) con golpe de entrada, usando el HUD del motor. */
export function titularGuion(ctx, n, respaldo = '') {
  const lista = ctx.objetos && ctx.objetos.titulares ? ctx.objetos.titulares : null;
  const t = lista ? lista[n - 1] : null;
  return t || respaldo;
}

export function fijarTitular(ctx, texto, p) {
  if (!ctx.hud) return;
  const pop = tramo(p, 0.0, 0.05, ease.back);
  ctx.hud.fijarTitular(texto, 'negro', p < 0.004 ? 0 : 1, mezcla(14, 0, pop), mezcla(0.88, 1, pop));
}

/** Deriva suave de cámara (zoom + giro) y sacudidas puntuales; cada sacudida es [tInicio, duración, amplitud]. */
export function camaraEscena(esc, p, { zoom = [1, 1.04], rot = [-0.5, 0.5], sacudidas = [] } = {}) {
  let dx = 0;
  let dy = 0;
  for (const [t0, dur, amp] of sacudidas) {
    if (p >= t0 && p <= t0 + dur) {
      const k = (p - t0) / dur;
      const caida = 1 - k;
      dx += Math.sin(k * 46) * amp * caida;
      dy += Math.cos(k * 38) * amp * 0.7 * caida;
    }
  }
  const z = mezcla(zoom[0], zoom[1], p);
  const g = mezcla(rot[0], rot[1], p);
  esc.raiz.style.transform = `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) rotate(${g.toFixed(3)}deg) scale(${z.toFixed(4)})`;
  esc.raiz.style.opacity = String(tramo(p, 0, 0.03, ease.lineal));
}

/** Posición de un punto local (lx,ly) de un objeto de tamaño (w,h) colocado en (x,y) con escala s (sin rotación). */
export function puntoMundo(x, y, s, w, h, lx, ly) {
  return { x: x + (lx - w / 2) * s, y: y + (ly - h / 2) * s };
}

/** Vuelo en arco de un billete entre dos puntos. `q` es el progreso del vuelo [0..1]. */
export function volarBillete(b, q, desde, hasta, { arco = 90, giro = 180, s0 = 0.45, s1 = 0.28, fase = 0 } = {}) {
  if (q <= 0 || q >= 1) {
    b.poner({ op: 0 });
    return;
  }
  const e = ease.inOut(q);
  const op = q < 0.1 ? q / 0.1 : q > 0.88 ? (1 - q) / 0.12 : 1;
  b.poner({
    x: mezcla(desde.x, hasta.x, e),
    y: mezcla(desde.y, hasta.y, e) - Math.sin(Math.PI * e) * arco,
    s: mezcla(s0, s1, e),
    r: fase + q * giro,
    op,
  });
}
