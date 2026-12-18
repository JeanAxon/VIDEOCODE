// Motor compartido "Papel 2D Cinético" de VIDEOCODE (@libreria/papel2d/papel2d.js).
// Capa DOM/SVG determinista 720x1280 con 4 capas de parallax, grano de papel 5%, halftone y paletas de estudio.
import { lim, mezcla, ease } from './fx2d.js';

export const C = {
  durazno: '#FFC9A8',
  lila: '#CDBEFF',
  menta: '#A8EBCB',
  cielo: '#A9D8FF',
  rosa: '#FFB3C7',
  crema: '#FBF6EE',
  pizarra: '#0F172A',
  verde: '#19D46B',
  violeta: '#5B2EFF',
  rojo: '#FF3B30',
  naranja: '#FF9F1C',
  amarillo: '#FFDD00',
  azulMarca: '#0F265C',
  tinta: '#14121F',
  blanco: '#FFFFFF',
};

/** Presets de paletas listas para nuevos videos con distintos estilos visuales. */
export const PALETAS_ESTUDIO = {
  pastel_turno: { fondos: [C.durazno, C.lila, C.menta, C.cielo, C.rosa], tinta: C.tinta, halftone: 'rgba(20,18,31,0.13)' },
  editorial_crema: { fondos: ['#FBF6EE', '#F3EDE2', '#EBF3F9', '#F5EFE6'], tinta: '#1A1A1A', halftone: 'rgba(26,26,26,0.10)' },
  editorial_oscuro: { fondos: ['#0F172A', '#1E1B4B', '#111827', '#172554'], tinta: '#090D16', halftone: 'rgba(248,250,252,0.10)' },
  fintech_vivo: { fondos: ['#D9F99D', '#BAE6FD', '#DDD6FE', '#FDE68A'], tinta: C.tinta, halftone: 'rgba(20,18,31,0.12)' },
};

export const FUENTE = "'Montserrat','Futura Md BT','Bahnschrift','Segoe UI',system-ui,sans-serif";
export const FUENTE_MONO = "'JetBrains Mono','Consolas',monospace";

export function formatoMiles(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function nuevo(tag, estilo = {}, padre = null, html = null) {
  const e = document.createElement(tag);
  Object.assign(e.style, estilo);
  if (html !== null) e.innerHTML = html;
  if (padre) padre.appendChild(e);
  return e;
}

/** Objeto posicionable por su CENTRO con sombra dura opcional. */
export function objeto(padre, html, w, h, { sombra = 8, colorSombra = C.tinta } = {}) {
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
  if (sombra > 0) el.style.filter = `drop-shadow(${sombra}px ${sombra}px 0 ${colorSombra})`;
  return {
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
}

/** Pegatina de texto con contorno y sombra dura. */
export function crearPegatina(padre, { fs = 64, relleno = '8px 28px 10px', radio = 20, borde = 6 } = {}) {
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

export function puntoMundo(x, y, s, w, h, lx, ly) {
  return { x: x + (lx - w / 2) * s, y: y + (ly - h / 2) * s };
}

/** Vuelo parabólico en arco de cualquier objeto entre dos puntos. */
export function volarEnArco(obj, q, desde, hasta, { arco = 90, giro = 180, s0 = 0.45, s1 = 0.28, fase = 0 } = {}) {
  if (q <= 0 || q >= 1) {
    obj.poner({ op: 0 });
    return;
  }
  const e = ease.inOut(q);
  const op = q < 0.1 ? q / 0.1 : q > 0.88 ? (1 - q) / 0.12 : 1;
  obj.poner({
    x: mezcla(desde.x, hasta.x, e),
    y: mezcla(desde.y, hasta.y, e) - Math.sin(Math.PI * e) * arco,
    s: mezcla(s0, s1, e),
    r: fase + q * giro,
    op,
  });
}

function crearPapel(contenedor, { paleta = PALETAS_ESTUDIO.pastel_turno } = {}) {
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
  const fondo = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', background: paleta.fondos[0] }, raiz);
  const decorA = nuevo('div', { position: 'absolute', left: '-120px', top: '-160px', width: '820px', height: '820px', borderRadius: '50%', background: 'rgba(255,255,255,0.28)' }, raiz);
  const decorB = nuevo('div', { position: 'absolute', left: '-200px', top: '860px', width: '1100px', height: '300px', background: 'rgba(20,18,31,0.07)', transform: 'rotate(-8deg)' }, raiz);
  nuevo(
    'div',
    {
      position: 'absolute',
      left: '0px',
      top: '0px',
      width: '720px',
      height: '1280px',
      backgroundImage: `radial-gradient(${paleta.halftone} 2.2px, transparent 2.8px)`,
      backgroundSize: '26px 26px',
      opacity: '0.55',
    },
    raiz
  );

  nuevo(
    'div',
    { position: 'absolute', left: '0px', top: '0px', width: '0px', height: '0px', overflow: 'hidden', pointerEvents: 'none' },
    raiz,
    `<svg width="0" height="0" aria-hidden="true"><defs>
      <filter id="blurH" x="-25%" y="-10%" width="150%" height="120%"><feGaussianBlur id="blurH-std" stdDeviation="0 0" /></filter>
      <filter id="granoPapel"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
    </defs></svg>`
  );
  nuevo(
    'div',
    { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', opacity: '0.05', pointerEvents: 'none', zIndex: '4' },
    raiz,
    `<svg width="720" height="1280" style="display:block"><rect width="720" height="1280" filter="url(#granoPapel)"/></svg>`
  );

  const contEscenas = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', zIndex: '10' }, raiz);
  const capasUI = {
    velos: nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', zIndex: '15', pointerEvents: 'none' }, raiz),
    cortinilla: nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', zIndex: '20', pointerEvents: 'none' }, raiz),
    titular: nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', zIndex: '30', pointerEvents: 'none' }, raiz),
    bomba: nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', zIndex: '40', pointerEvents: 'none' }, raiz),
    subtitulos: nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', zIndex: '50', pointerEvents: 'none' }, raiz),
  };
  const escenas = new Map();

  return {
    raiz,
    capasUI,
    escena(n, colorFondo, construir, p = 0) {
      raiz.style.display = 'block';
      fondo.style.background = colorFondo;
      decorA.style.transform = `translate(${mezcla(-26, 26, p).toFixed(2)}px,${mezcla(14, -18, p).toFixed(2)}px)`;
      decorB.style.transform = `translate(${mezcla(30, -30, p).toFixed(2)}px,0px) rotate(-8deg)`;
      escenas.forEach((e, k) => {
        const vis = k === n ? 'block' : 'none';
        e.raiz.style.display = vis;
        if (e.uiVelos) e.uiVelos.style.display = vis;
        e.uiTitular.style.display = vis;
        e.uiBomba.style.display = vis;
        e.uiSubtitulos.style.display = vis;
      });
      let esc = escenas.get(n);
      if (!esc) {
        const cont = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', transformOrigin: '50% 45%' }, contEscenas);
        const mkCapa = (z) => nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', transformOrigin: '360px 560px', zIndex: String(z) }, cont);
        const capas = { fondo: mkCapa(1), medio: mkCapa(2), heroe: mkCapa(3), frente: mkCapa(4) };
        const uiVelos = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', pointerEvents: 'none' }, capasUI.velos);
        const uiTitular = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px' }, capasUI.titular);
        const uiBomba = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px' }, capasUI.bomba);
        const uiSubtitulos = nuevo('div', { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px' }, capasUI.subtitulos);
        cont.capas = capas;
        cont.ui = { velos: uiVelos, titular: uiTitular, bomba: uiBomba, subtitulos: uiSubtitulos };
        let api = null;
        try {
          api = construir(cont);
        } catch (err) {
          console.error(`[papel2d] error al construir escena ${n}`, err);
          api = {};
        }
        esc = { raiz: cont, capas, ui: cont.ui, uiVelos, uiTitular, uiBomba, uiSubtitulos, api };
        escenas.set(n, esc);
      }
      esc.raiz.style.display = 'block';
      if (esc.uiVelos) esc.uiVelos.style.display = 'block';
      esc.uiTitular.style.display = 'block';
      esc.uiBomba.style.display = 'block';
      esc.uiSubtitulos.style.display = 'block';
      return esc;
    },
    ocultar() {
      raiz.style.display = 'none';
    },
  };
}

export function obtenerPapel(ctx, opciones = {}) {
  if (!ctx.objetos.papel) {
    ctx.objetos.papel = crearPapel(document.getElementById('app') || document.body, opciones);
  }
  if (ctx && ctx.hud) ctx.hud.fijarTitular('', 'negro', 0);
  return ctx.objetos.papel;
}

export function ocultarPapel(ctx) {
  const papel = ctx && ctx.objetos ? ctx.objetos.papel : null;
  if (papel) papel.ocultar();
}

function parsearColorRgb(color, respaldo = [12, 14, 19]) {
  if (typeof color === 'number' && Number.isFinite(color)) {
    return [(color >> 16) & 255, (color >> 8) & 255, color & 255];
  }
  const s = String(color || '').trim();
  const mHex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if (mHex) {
    let h = mHex[1];
    if (h.length === 3) h = `${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`;
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const mRgb = /^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)/i.exec(s);
  if (mRgb) {
    return [
      Math.max(0, Math.min(255, Math.round(Number(mRgb[1])))),
      Math.max(0, Math.min(255, Math.round(Number(mRgb[2])))),
      Math.max(0, Math.min(255, Math.round(Number(mRgb[3])))),
    ];
  }
  return respaldo;
}

/** Determina por luminancia relativa si un color corresponde a modo oscuro. */
export function esColorOscuro(color) {
  const [r, g, b] = parsearColorRgb(color, [247, 244, 236]);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.28;
}

/**
 * Monta los velos protectores superior (`y:0..248`) e inferior (`y:855..1030`) en la capa UI
 * dedicada encima de la escena/mundo (`zIndex: 15`) y debajo de `titular`/`bomba`/`subtitulos`.
 */
export function montarVelosProtectores(
  padre,
  {
    color = '#0C0E13',
    opacidadSup = 0.92,
    opacidadInf = 0.85,
    altoSup = 248,
    yInf = 855,
    yInfPleno = 1030,
  } = {}
) {
  if (!padre) return null;
  const cont = nuevo(
    'div',
    { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', pointerEvents: 'none' },
    padre
  );
  cont.className = 'velos-protectores';

  const veloSup = nuevo(
    'div',
    { position: 'absolute', left: '0px', top: '0px', width: '720px', height: `${altoSup}px`, pointerEvents: 'none' },
    cont
  );
  veloSup.className = 'velo-sup';

  const altoInf = Math.max(1, 1280 - yInf);
  const pctPleno = Math.max(1, Math.min(100, ((yInfPleno - yInf) / altoInf) * 100));
  const veloInf = nuevo(
    'div',
    { position: 'absolute', left: '0px', top: `${yInf}px`, width: '720px', height: `${altoInf}px`, pointerEvents: 'none' },
    cont
  );
  veloInf.className = 'velo-inf';

  let ultimoFondo = '';
  let ultimaOpSup = opacidadSup;
  let ultimaOpInf = opacidadInf;

  function aplicarEstilo(nuevoColor, opSup, opInf) {
    const rgb = parsearColorRgb(nuevoColor);
    const acotarOp = (v, def) => (Number.isFinite(Number(v)) ? Math.max(0, Math.min(1, Number(v))) : def);
    const s = acotarOp(opSup, opacidadSup);
    const inf = acotarOp(opInf, opacidadInf);
    const clave = `${rgb.join(',')}|${s}|${inf}`;
    if (clave === ultimoFondo) return;
    ultimoFondo = clave;
    ultimaOpSup = s;
    ultimaOpInf = inf;

    const base = `${rgb[0]},${rgb[1]},${rgb[2]}`;
    const sMedio = Number((s * 0.72).toFixed(3));
    const infBase = Math.min(0.96, Number((inf + 0.08).toFixed(3)));
    veloSup.style.background = `linear-gradient(180deg, rgba(${base},${s}) 0%, rgba(${base},${sMedio}) 56%, rgba(${base},0) 100%)`;
    veloInf.style.background = `linear-gradient(180deg, rgba(${base},0) 0%, rgba(${base},${inf}) ${pctPleno.toFixed(1)}%, rgba(${base},${infBase}) 100%)`;
  }

  aplicarEstilo(color, opacidadSup, opacidadInf);

  return {
    el: cont,
    veloSup,
    veloInf,
    actualizar({ color: c, opacidadSup: s, opacidadInf: i, visible = true } = {}) {
      cont.style.display = visible === false ? 'none' : 'block';
      if (visible !== false) {
        aplicarEstilo(c ?? color, s ?? ultimaOpSup, i ?? ultimaOpInf);
      }
    },
  };
}
