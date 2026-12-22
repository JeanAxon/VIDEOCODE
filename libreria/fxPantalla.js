// Efectos deterministas de pantalla 2D sobre escenas WebGL o híbridas (@libreria/fxPantalla.js).
// Jerarquía zIndex: papel2d/capas2d (5000) < fxPantalla (5600) < HUD (9999).
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { ZONA_SEGURA, validarCajaSegura } from '@libreria/zonaSegura.js';

const FUENTE_FX = '"Futura Md BT", "Bahnschrift", "Montserrat", "Segoe UI", system-ui, sans-serif';

function acotar01(valor) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function numeroSeguro(valor, respaldo = 0) {
  const n = Number(valor);
  return Number.isFinite(n) ? n : respaldo;
}

/** Verdadero cuando el render corre la variante accesible (--movimiento-reducido). */
export function movimientoReducidoActivo() {
  if (typeof window === 'undefined') return false;
  if (window.__VIDEOCODE_MOVIMIENTO_REDUCIDO__ === true) return true;
  try {
    return Boolean(document.documentElement?.classList?.contains('movimiento-reducido'));
  } catch {
    return false;
  }
}

/**
 * Crea o reutiliza de forma idempotente una capa determinista de efectos de pantalla
 * (`flash`, `vigneta`, `barrasCine`, `lineasImpacto`, `whipPan`, `desaturarCanvas`, `insigniaLateral`).
 *
 * @param {HTMLElement|null} [contenedor=null] Contenedor DOM (por defecto `#app` o `document.body`).
 * @param {object} [opciones={}]
 * @param {string} [opciones.id='fx-pantalla-videocode'] ID único del nodo DOM.
 * @param {number} [opciones.zIndex=5600] Capa Z entre `capas2d`/`papel2d` (5000) y `HUD` (9999).
 * @param {object|null} [opciones.ctx=null] Contexto de VIDEOCODE para enlazar `ctx.objetos.fxPantalla` y ubicar el canvas WebGL.
 */
export function crearFXPantalla(contenedor = null, { id = 'fx-pantalla-videocode', zIndex = 5600, ctx = null } = {}) {
  const raizContenedor =
    contenedor ||
    (typeof document !== 'undefined' ? document.getElementById('app') || document.body : null);

  if (ctx?.objetos?.fxPantalla && ctx.objetos.fxPantalla.__idFxPantalla === id && ctx.objetos.fxPantalla.capa?.isConnected) {
    return ctx.objetos.fxPantalla;
  }

  if (typeof document !== 'undefined') {
    const previo = document.getElementById(id);
    if (previo) previo.remove();
  }

  const capa = document.createElement('div');
  capa.id = id;
  Object.assign(capa.style, {
    position: 'absolute',
    inset: '0',
    width: `${ZONA_SEGURA.lienzo.ancho}px`,
    height: `${ZONA_SEGURA.lienzo.alto}px`,
    pointerEvents: 'none',
    overflow: 'hidden',
    userSelect: 'none',
    zIndex: String(zIndex),
    fontFamily: FUENTE_FX,
  });

  // 1. Viñeta atmosférica
  const elVigneta = document.createElement('div');
  Object.assign(elVigneta.style, {
    position: 'absolute',
    inset: '0',
    opacity: '0',
    display: 'none',
  });
  capa.appendChild(elVigneta);

  // 2. Barras cinematográficas superior e inferior
  const elBarras = document.createElement('div');
  Object.assign(elBarras.style, { position: 'absolute', inset: '0', opacity: '0', display: 'none' });
  const barraSup = document.createElement('div');
  const barraInf = document.createElement('div');
  Object.assign(barraSup.style, { position: 'absolute', left: '0', top: '0', width: '100%', height: '54px', background: 'rgba(20,20,20,0.88)' });
  Object.assign(barraInf.style, { position: 'absolute', left: '0', bottom: '0', width: '100%', height: '54px', background: 'rgba(20,20,20,0.88)' });
  elBarras.append(barraSup, barraInf);
  capa.appendChild(elBarras);

  // 3. Líneas radiales de impacto
  const elLineas = document.createElement('div');
  Object.assign(elLineas.style, { position: 'absolute', inset: '0', opacity: '0', display: 'none', transformOrigin: '50% 41%' });
  const nodosLinea = [];
  for (let i = 0; i < 16; i += 1) {
    const l = document.createElement('div');
    Object.assign(l.style, {
      position: 'absolute',
      left: '360px',
      top: '520px',
      width: '4px',
      height: '120px',
      borderRadius: '4px',
      display: 'none',
    });
    elLineas.appendChild(l);
    nodosLinea.push(l);
  }
  capa.appendChild(elLineas);

  // 4. Cortinilla whip-pan (3 franjas diagonales)
  const elWhip = document.createElement('div');
  Object.assign(elWhip.style, { position: 'absolute', inset: '0', opacity: '0', display: 'none', overflow: 'hidden' });
  const franjasWhip = [
    { top: '10%', alto: '20%', color: '#F5EFE4', borde: true },
    { top: '42%', alto: '26%', color: '#FFD23F', borde: true },
    { top: '76%', alto: '16%', color: '#14161A', borde: false },
  ].map((f) => {
    const d = document.createElement('div');
    Object.assign(d.style, {
      position: 'absolute',
      top: f.top,
      left: '-25%',
      width: '150%',
      height: f.alto,
      background: f.color,
      borderTop: f.borde ? '6px solid #14161A' : 'none',
      borderBottom: f.borde ? '6px solid #14161A' : 'none',
      transform: 'skewX(-18deg)',
    });
    elWhip.appendChild(d);
    return d;
  });
  capa.appendChild(elWhip);

  // 5. Flash de pantalla completa
  const elFlash = document.createElement('div');
  Object.assign(elFlash.style, { position: 'absolute', inset: '0', opacity: '0', display: 'none', background: '#fff7ed' });
  capa.appendChild(elFlash);

  // 6. Insignia lateral acotada a zona segura (nunca invade x > 674 ni y > 980)
  const elInsignia = document.createElement('div');
  Object.assign(elInsignia.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    padding: '10px 16px',
    borderRadius: '12px',
    background: 'rgba(20,20,20,0.88)',
    color: '#fff7ed',
    border: '2.5px solid rgba(255,255,255,0.2)',
    fontSize: '20px',
    fontWeight: '900',
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    opacity: '0',
    display: 'none',
    boxSizing: 'border-box',
  });
  capa.appendChild(elInsignia);

  if (raizContenedor) raizContenedor.appendChild(capa);

  function obtenerCanvas() {
    if (ctx?.renderizador?.domElement) return ctx.renderizador.domElement;
    if (raizContenedor && typeof raizContenedor.querySelector === 'function') {
      return raizContenedor.querySelector('canvas');
    }
    return null;
  }

  /**
   * Oculta todos los efectos y restaura obligatoriamente cualquier filtro CSS o transform del canvas WebGL.
   */
  function ocultarTodo() {
    elVigneta.style.display = 'none';
    elVigneta.style.opacity = '0';
    elBarras.style.display = 'none';
    elBarras.style.opacity = '0';
    elLineas.style.display = 'none';
    elLineas.style.opacity = '0';
    elWhip.style.display = 'none';
    elWhip.style.opacity = '0';
    elFlash.style.display = 'none';
    elFlash.style.opacity = '0';
    elInsignia.style.display = 'none';
    elInsignia.style.opacity = '0';

    const canvas = obtenerCanvas();
    if (canvas && canvas.style) {
      canvas.style.filter = '';
      canvas.style.transform = '';
    }
  }

  /** Pulso de flash limpio 0 → intensidad → 0 dentro de [inicio, inicio + duracion]. */
  function flash(p, { inicio = 0, duracion = 0.08, intensidad = 0.35, color = '#fff7ed' } = {}) {
    if (movimientoReducidoActivo()) {
      elFlash.style.display = 'none';
      elFlash.style.opacity = '0';
      return;
    }
    const q = progresoTramo(numeroSeguro(p, 0), inicio, inicio + Math.max(0.001, duracion), easing.lineal);
    if (q <= 0.001 || q >= 0.999) {
      elFlash.style.display = 'none';
      elFlash.style.opacity = '0';
      return;
    }
    const curva = q < 0.5 ? q * 2 : (1 - q) * 2;
    elFlash.style.display = 'block';
    elFlash.style.background = color;
    elFlash.style.opacity = String(acotar01(curva * intensidad));
  }

  /** Viñeta radial perimetral determinista. */
  function vigneta(intensidad = 0.45, { color = 'rgba(20,20,20,0.28)', radioInterno = 38 } = {}) {
    const op = acotar01(intensidad);
    if (op <= 0.005) {
      elVigneta.style.display = 'none';
      elVigneta.style.opacity = '0';
      return;
    }
    elVigneta.style.display = 'block';
    elVigneta.style.background = `radial-gradient(ellipse at center, rgba(0,0,0,0) ${radioInterno}%, ${color} 100%)`;
    elVigneta.style.opacity = String(op);
  }

  /** Barras cinematográficas superior/inferior con entrada y salida suaves. */
  function barrasCine(p, { inicio = 0, fin = 1, alto = 54, opacidad = 0.88, color = 'rgba(20,20,20,0.9)' } = {}) {
    const t = numeroSeguro(p, 0);
    const pIn = progresoTramo(t, inicio, Math.min(fin, inicio + 0.12), easing.easeOutCubic);
    const pOut = t > fin - 0.12 ? 1 - progresoTramo(t, fin - 0.12, fin, easing.easeInOutCubic) : 1;
    const op = acotar01(pIn * pOut * opacidad);
    if (op <= 0.005) {
      elBarras.style.display = 'none';
      elBarras.style.opacity = '0';
      return;
    }
    elBarras.style.display = 'block';
    elBarras.style.opacity = String(op);
    const hPx = `${Math.max(8, Math.round(alto))}px`;
    barraSup.style.height = hPx;
    barraInf.style.height = hPx;
    barraSup.style.background = color;
    barraInf.style.background = color;
  }

  /** Líneas radiales de impacto en expansión desde `centro`. */
  function lineasImpacto(
    p,
    { inicio = 0.1, duracion = 0.22, cantidad = 12, color = 'rgba(20,20,20,0.18)', centro = [360, 520], intensidad = 0.9 } = {}
  ) {
    if (movimientoReducidoActivo()) {
      elLineas.style.display = 'none';
      elLineas.style.opacity = '0';
      return;
    }
    const q = progresoTramo(numeroSeguro(p, 0), inicio, inicio + Math.max(0.01, duracion), easing.easeOutCubic);
    if (q <= 0.005 || q >= 0.995) {
      elLineas.style.display = 'none';
      elLineas.style.opacity = '0';
      return;
    }
    const n = Math.max(4, Math.min(nodosLinea.length, Math.floor(cantidad)));
    const cx = numeroSeguro(centro[0], 360);
    const cy = numeroSeguro(centro[1], 520);
    elLineas.style.display = 'block';
    elLineas.style.transformOrigin = `${cx}px ${cy}px`;
    elLineas.style.opacity = String(acotar01((1 - q) * intensidad));
    elLineas.style.transform = `scale(${mezclar(0.72, 1.36, q).toFixed(3)})`;
    for (let i = 0; i < nodosLinea.length; i += 1) {
      const l = nodosLinea[i];
      if (i >= n) {
        l.style.display = 'none';
        continue;
      }
      const ang = (i / n) * 360;
      l.style.display = 'block';
      l.style.left = `${cx}px`;
      l.style.top = `${cy}px`;
      l.style.background = color;
      l.style.transformOrigin = '50% 210px';
      l.style.transform = `translate(-50%, -50%) rotate(${ang.toFixed(1)}deg)`;
    }
  }

  /** Barrido rápido horizontal tipo whip-pan con franjas gráficas y desplazamiento reversible del canvas. */
  function whipPan(
    p,
    { inicio = 0.85, duracion = 0.15, direccion = 1, colores = ['#F5EFE4', '#FFD23F', '#14161A'], desplazarCanvas = true } = {}
  ) {
    const canvas = obtenerCanvas();
    if (movimientoReducidoActivo()) {
      elWhip.style.display = 'none';
      elWhip.style.opacity = '0';
      if (desplazarCanvas && canvas?.style) canvas.style.transform = '';
      return;
    }
    const q = progresoTramo(numeroSeguro(p, 0), inicio, inicio + Math.max(0.01, duracion), easing.easeInOutCubic);
    if (q <= 0.005 || q >= 0.995) {
      elWhip.style.display = 'none';
      elWhip.style.opacity = '0';
      if (desplazarCanvas && canvas?.style) canvas.style.transform = '';
      return;
    }
    const dir = numeroSeguro(direccion, 1) >= 0 ? 1 : -1;
    const curva = Math.sin(q * Math.PI);
    elWhip.style.display = 'block';
    elWhip.style.opacity = String(acotar01(curva * 1.15));
    const dxOverlay = mezclar(-820 * dir, 820 * dir, q);
    elWhip.style.transform = `translateX(${dxOverlay.toFixed(1)}px)`;
    franjasWhip.forEach((franja, idx) => {
      if (colores[idx]) franja.style.background = colores[idx];
    });
    if (desplazarCanvas && canvas?.style) {
      const dxCanvas = dir * curva * 90;
      canvas.style.transform = `translateX(${dxCanvas.toFixed(1)}px) scale(${(1 + curva * 0.04).toFixed(3)})`;
    }
  }

  /** Aplica desaturación / sepia / contraste al canvas WebGL de forma 100 % reversible. */
  function desaturarCanvas(intensidad = 0, { sepia = 0, contraste = 1, brillo = 1 } = {}) {
    const canvas = obtenerCanvas();
    if (!canvas || !canvas.style) return;
    const g = acotar01(intensidad);
    const sp = acotar01(sepia);
    const ct = Math.max(0.2, numeroSeguro(contraste, 1));
    const br = Math.max(0.2, numeroSeguro(brillo, 1));
    if (g <= 0.002 && sp <= 0.002 && Math.abs(ct - 1) <= 0.002 && Math.abs(br - 1) <= 0.002) {
      canvas.style.filter = '';
      return;
    }
    const partes = [];
    if (g > 0.002) partes.push(`grayscale(${g.toFixed(3)})`);
    if (sp > 0.002) partes.push(`sepia(${sp.toFixed(3)})`);
    if (Math.abs(ct - 1) > 0.002) partes.push(`contrast(${ct.toFixed(3)})`);
    if (Math.abs(br - 1) > 0.002) partes.push(`brightness(${br.toFixed(3)})`);
    canvas.style.filter = partes.join(' ');
  }

  /** Insignia editorial lateral estrictamente acotada a `ZONA_SEGURA` (nunca invade x > 674 ni y > 980). */
  function insigniaLateral(
    texto,
    p,
    {
      inicio = 0.08,
      fin = 0.92,
      x = 540,
      y = 184,
      colorFondo = 'rgba(20,20,20,0.88)',
      colorTexto = '#fff7ed',
      colorBorde = 'rgba(255,255,255,0.2)',
      banda = 'titular',
    } = {}
  ) {
    const t = numeroSeguro(p, 0);
    const pIn = progresoTramo(t, inicio, Math.min(fin, inicio + 0.1), easing.easeOutCubic);
    const pOut = t > fin - 0.1 ? 1 - progresoTramo(t, fin - 0.1, fin, easing.easeInOutCubic) : 1;
    const op = acotar01(pIn * pOut);
    if (op <= 0.005 || !texto) {
      elInsignia.style.display = 'none';
      elInsignia.style.opacity = '0';
      return;
    }

    const textoLimpio = String(texto).trim();
    elInsignia.textContent = textoLimpio;
    elInsignia.style.display = 'block';
    elInsignia.style.background = colorFondo;
    elInsignia.style.color = colorTexto;
    elInsignia.style.borderColor = colorBorde;

    const anchoEst = Math.min(340, elInsignia.offsetWidth || textoLimpio.length * 13 + 36);
    const altoEst = elInsignia.offsetHeight || 44;
    const bandaRef = banda === 'heroe' || banda === 'titular' || banda === 'etiquetas3D' ? banda : 'titular';
    const posSegura = validarCajaSegura({
      x,
      y,
      ancho: anchoEst,
      alto: altoEst,
      banda: bandaRef,
      ancla: 'centro',
      clave: 'fxPantalla:insigniaLateral',
    });

    const dxEntrada = mezclar(18, 0, pIn);
    elInsignia.style.left = `${(posSegura.x - anchoEst * 0.5).toFixed(1)}px`;
    elInsignia.style.top = `${(posSegura.y - altoEst * 0.5).toFixed(1)}px`;
    elInsignia.style.opacity = String(op);
    elInsignia.style.transform = `translateX(${dxEntrada.toFixed(1)}px) scale(${posSegura.escalaSugerida.toFixed(3)})`;
  }

  const api = {
    __idFxPantalla: id,
    capa,
    ocultarTodo,
    flash,
    vigneta,
    barrasCine,
    lineasImpacto,
    whipPan,
    desaturarCanvas,
    insigniaLateral,
  };

  if (ctx && typeof ctx === 'object') {
    if (!ctx.objetos || typeof ctx.objetos !== 'object') ctx.objetos = {};
    ctx.objetos.fxPantalla = api;
  }

  return api;
}
