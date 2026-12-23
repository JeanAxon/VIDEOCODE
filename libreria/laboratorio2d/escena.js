// =============================================================================
// Actores de escena concreta (director escenas/2): lo que el espectador YA conoce.
// En vez de una abstracción (puntos, barras), la frase se cuenta en su sitio real:
//   - pantalla: un celular con una app (saldo, botones, fechas, chat).
//   - documento: un papel con líneas (estado de cuenta, contrato, recibo, receta).
// Ambos se arman con `filas` declarativas; los verbos tocar / cambiar / subrayar /
// mostrar actúan sobre una fila y la cámara entra a leerla.
// =============================================================================
import { LAB, acento, svgEl, lim, ease, mezcla, formatearNumero, nuevoId } from './estilo.js';

export const TIPOS_FILA = Object.freeze(['dato', 'texto', 'boton', 'mensaje', 'video', 'linea']);
export const VERBOS_FILA = Object.freeze(['tocar', 'cambiar', 'subrayar', 'mostrar']);

const PANTALLA = { w: 400, h: 820, margen: 30, cabecera: 112 };
const DOC = { w: 560, margen: 34, cabecera: 120 };
const ALTO = { dato: 128, texto: 64, boton: 104, mensaje: 108, video: 212, linea: 80 };
const TINTA_SUAVE = '#6B6E7E';
// Temas: ambos en modo oscuro editorial para que no haya bloques claros que revienten
// el contraste sobre fondos oscuros y toda la interfaz parezca una app/PDF real de gama alta.
const TEMAS = {
  pantalla: { fondo: '#1E2233', tinta: '#F4F1EA', suave: '#AEB3C9', linea: '#323750', burbuja: '#323750', claro: '#2B3046' },
  documento: { fondo: '#23283B', tinta: '#F4F1EA', suave: '#AEB3C9', linea: '#3C4360', burbuja: '#2E344C', claro: '#2B3147' },
};
const PIEL = '#E9C9A8';

function formato(f, v) {
  if (typeof v !== 'number') return `${f.prefijo || ''}${v ?? ''}${f.sufijo || ''}`;
  const n = f.formato === 'año' ? String(Math.round(v)) : formatearNumero(v, f.decimales || 0);
  return `${f.prefijo || ''}${n}${f.sufijo || ''}`;
}

function check(padre, x, y, k, color) {
  return svgEl('path', {
    d: `M ${x - 14 * k} ${y} L ${x - 4 * k} ${y + 11 * k} L ${x + 16 * k} ${y - 12 * k}`,
    fill: 'none', stroke: color, 'stroke-width': 7 * k, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, padre);
}

/** Dedo que entra, presiona y se va (para `tocar`). */
function crearDedo(padre) {
  const g = svgEl('g', { opacity: 0 }, padre);
  svgEl('rect', { x: -26, y: 0, width: 52, height: 200, rx: 26, fill: PIEL, stroke: LAB.tinta, 'stroke-width': 4 }, g);
  svgEl('rect', { x: -14, y: 10, width: 28, height: 26, rx: 10, fill: '#F6DEC6' }, g);
  svgEl('path', { d: 'M -26 120 Q -60 150 -50 230 L 60 230 Q 70 150 26 120', fill: PIEL, stroke: LAB.tinta, 'stroke-width': 4 }, g);
  return g;
}

/**
 * Construye filas apiladas en `g` desde `y0`, dentro del ancho [x0, x1].
 * Devuelve el estado por fila y el alto ocupado.
 */
// Tamaño de una etiqueta monoespaciada para que quepa en `ancho` (nunca se corta por el borde).
function fsQueCabe(texto, fsMax, ancho, fsMin = 24) {
  const n = Math.max(1, String(texto || '').length);
  return Math.max(fsMin, Math.min(fsMax, Math.floor(ancho / (n * 0.62))));
}

function construirFilas(g, filas, { x0, x1, y0, ac, H, R, modo, fsEtiqueta = 32 }) {
  const T = TEMAS[modo];
  const ancho = x1 - x0;
  const est = {};
  let y = y0;
  for (const f of filas) {
    const alto = ALTO[f.tipo] || ALTO.texto;
    const gF = svgEl('g', { 'data-vc-fila': f.id }, g);
    const marcador = svgEl('rect', { x: x0 - 10, y: y + 8, width: 0, height: alto - 16, rx: 8, fill: LAB.ambar, opacity: 0.5 }, gF);
    const e = { f, g: gF, y, alto, marcador, eventos: [], caja: { x0: x0 - 10, y0: y, x1: x1 + 10, y1: y + alto } };
    const colorValor = f.acento ? acento(f.acento).base : T.tinta;
    if (f.tipo === 'dato') {
      H.textoSvg(gF, R, f.etiqueta || '', { x: x0, y: y + 38, fs: fsQueCabe(f.etiqueta, fsEtiqueta, ancho), mono: true, color: T.suave, ancla: 'start', peso: 600 });
      e.valorEl = H.textoSvg(gF, R, formato(f, f.valor), { x: x0, y: y + 106, fs: 64, color: colorValor, ancla: 'start' });
    } else if (f.tipo === 'linea') {
      H.textoSvg(gF, R, f.etiqueta || '', { x: x0, y: y + 50, fs: 34, mono: true, color: T.tinta, ancla: 'start', peso: 600 });
      e.valorEl = H.textoSvg(gF, R, formato(f, f.valor), { x: x1, y: y + 52, fs: 42, color: colorValor, ancla: 'end' });
      svgEl('line', { x1: x0, y1: y + alto - 2, x2: x1, y2: y + alto - 2, stroke: T.linea, 'stroke-width': 2, 'stroke-dasharray': '8 8' }, gF);
    } else if (f.tipo === 'texto') {
      e.valorEl = H.textoSvg(gF, R, f.texto || '', { x: x0, y: y + 42, fs: 34, color: f.acento ? colorValor : T.suave, ancla: 'start', peso: 700 });
    } else if (f.tipo === 'boton') {
      const sec = f.estilo === 'secundario';
      e.cuerpo = svgEl('g', {}, gF);
      e.fondo = svgEl('rect', { x: x0, y: y + 12, width: ancho, height: 80, rx: 40, fill: sec ? T.claro : ac.base, stroke: ac.base, 'stroke-width': 4 }, e.cuerpo);
      e.valorEl = H.textoSvg(e.cuerpo, R, f.texto || '', { x: (x0 + x1) / 2, y: y + 64, fs: 36, color: sec ? ac.base : '#FFFFFF' });
      e.ok = svgEl('g', { opacity: 0 }, e.cuerpo);
      svgEl('circle', { cx: x1 - 40, cy: y + 52, r: 26, fill: '#FFFFFF' }, e.ok);
      check(e.ok, x1 - 40, y + 52, 1, LAB.verde);
      e.centro = [(x0 + x1) / 2, y + 52];
    } else if (f.tipo === 'mensaje' || f.tipo === 'video') {
      const yo = f.lado !== 'otro';
      const txt = String(f.texto || '');
      const bw = f.tipo === 'video' ? Math.min(ancho, 290) : Math.min(ancho, txt.length * 34 * 0.56 + 48);
      const bx = yo ? x1 - bw : x0;
      const bh = alto - 18;
      svgEl('rect', { x: bx, y: y + 8, width: bw, height: bh, rx: 26, fill: yo ? ac.base : T.burbuja }, gF);
      if (f.tipo === 'video') {
        svgEl('rect', { x: bx + 14, y: y + 22, width: bw - 28, height: 120, rx: 14, fill: LAB.noche }, gF);
        svgEl('path', { d: `M ${bx + bw / 2 - 16} ${y + 58} L ${bx + bw / 2 + 22} ${y + 82} L ${bx + bw / 2 - 16} ${y + 106} Z`, fill: '#FFFFFF' }, gF);
        e.valorEl = H.textoSvg(gF, R, txt, { x: bx + 20, y: y + 180, fs: 32, color: yo ? '#FFFFFF' : T.tinta, ancla: 'start', peso: 700 });
      } else {
        e.valorEl = H.textoSvg(gF, R, txt, { x: bx + 24, y: y + 66, fs: 34, color: yo ? '#FFFFFF' : T.tinta, ancla: 'start', peso: 700 });
      }
      e.caja = { x0: bx - 10, y0: y, x1: bx + bw + 10, y1: y + alto };
    }
    if (modo === 'pantalla' && f.tipo !== 'boton' && f.tipo !== 'mensaje' && f.tipo !== 'video') {
      svgEl('line', { x1: x0, y1: y + alto, x2: x1, y2: y + alto, stroke: T.linea, 'stroke-width': 2 }, gF);
    }
    e.pista = H.crearPista({ v: typeof f.valor === 'number' ? f.valor : 0 });
    e.oculta = Boolean(f.oculta);
    est[f.id] = e;
    y += alto;
  }
  return { est, alto: y - y0 };
}

function apiFilas(est, dedo) {
  const toques = [];
  const fila = (id) => est[id];
  return {
    filas: est,
    cajaFila(id) {
      return est[id] ? { ...est[id].caja } : null;
    },
    tipoFila(id) {
      return est[id]?.f.tipo || null;
    },
    tocar(t, id) {
      const e = fila(id);
      e.eventos.push({ t, tipo: 'tocar' });
      toques.push({ t, e });
    },
    cambiar(t, dur, id, valor) {
      const e = fila(id);
      if (typeof valor === 'number' && typeof e.f.valor === 'number') e.pista.a(t, dur, { v: valor }, ease.inOut);
      else e.eventos.push({ t, tipo: 'texto', valor });
    },
    subrayar(t, id) {
      fila(id).eventos.push({ t, tipo: 'subrayar' });
    },
    tacharFila(t, id) {
      const e = fila(id);
      const y = (e.caja.y0 + e.caja.y1) / 2;
      e.raya = e.raya || svgEl('line', { x1: e.caja.x0, y1: y, x2: e.caja.x0, y2: y, stroke: LAB.naranja, 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0 }, e.g);
      e.eventos.push({ t, tipo: 'tachar' });
    },
    mostrar(t, id) {
      fila(id).eventos.push({ t, tipo: 'mostrar' });
    },
    actualizar(t) {
      for (const e of Object.values(est)) {
        let tMostrar = Infinity;
        let tSub = Infinity;
        let tToque = Infinity;
        let texto = null;
        let tTexto = -Infinity;
        for (const ev of e.eventos) {
          if (ev.tipo === 'mostrar') tMostrar = Math.min(tMostrar, ev.t);
          if (ev.tipo === 'subrayar' && t >= ev.t) tSub = ev.t;
          if (ev.tipo === 'tocar') tToque = Math.min(tToque, ev.t);
          if (ev.tipo === 'texto' && t >= ev.t) {
            texto = ev.valor;
            tTexto = ev.t;
          }
        }
        // Aparición de filas ocultas (mensajes que llegan, líneas que se revelan).
        if (e.oculta) {
          const q = ease.out(lim((t - tMostrar) / 0.4));
          e.g.setAttribute('opacity', q.toFixed(3));
          e.g.setAttribute('transform', `translate(0 ${((1 - q) * 30).toFixed(1)})`);
        }
        // Marcador fosforescente que se pinta de izquierda a derecha.
        const qs = ease.out(lim((t - tSub) / 0.45));
        e.marcador.setAttribute('width', (Math.max(0, e.caja.x1 - e.caja.x0) * qs).toFixed(1));
        // Se apaga tras ~1,8 s: subraya lo que se está diciendo, no todo lo que ya se dijo.
        e.marcador.setAttribute('opacity', (0.34 * (1 - lim((t - tSub - 1.8) / 0.5))).toFixed(3));
        const tT = e.raya ? Math.min(...e.eventos.filter((v) => v.tipo === 'tachar').map((v) => v.t)) : Infinity;
        if (e.raya) {
          e.raya.setAttribute('x2', mezcla(e.caja.x0, e.caja.x1, ease.out(lim((t - tT) / 0.4))).toFixed(1));
          e.raya.setAttribute('opacity', t >= tT ? '1' : '0');
        }
        // Valor: cuenta si es número; cambia de texto si no.
        if (e.valorEl && typeof e.f.valor === 'number') e.valorEl.textContent = formato(e.f, e.pista.en(t).v);
        else if (e.valorEl && texto !== null) e.valorEl.textContent = formato(e.f, texto);
        if (e.f.tipo === 'boton') {
          const qp = t >= tToque ? lim((t - tToque) / 0.18) : 0;
          const presion = t >= tToque && t < tToque + 0.36 ? Math.sin(Math.min(1, (t - tToque) / 0.36) * Math.PI) : 0;
          const [cx, cy] = e.centro;
          const k = 1 - 0.06 * presion;
          e.cuerpo.setAttribute('transform', `translate(${cx} ${cy}) scale(${k.toFixed(3)}) translate(${-cx} ${-cy})`);
          if (qp >= 1) {
            e.fondo.setAttribute('fill', LAB.verde);
            e.fondo.setAttribute('stroke', LAB.verde);
            e.valorEl.setAttribute('fill', '#FFFFFF');
            if (e.f.confirmacion && !(tTexto > tToque)) e.valorEl.textContent = e.f.confirmacion;
          }
          e.ok.setAttribute('opacity', lim((t - tToque - 0.15) / 0.25).toFixed(3));
        }
      }
      // Dedo: llega 0,55 s antes, presiona en t y se retira.
      let visto = false;
      for (const { t: tt, e } of toques) {
        if (t < tt - 0.6 || t > tt + 0.7) continue;
        const [cx, cy] = e.centro;
        const llegada = ease.out(lim((t - (tt - 0.6)) / 0.5));
        const salida = ease.in(lim((t - (tt + 0.25)) / 0.45));
        const dx = (1 - llegada) * 180 + salida * 180;
        const dy = (1 - llegada) * 260 + salida * 260 - (t >= tt && t < tt + 0.25 ? -6 : 0);
        dedo.setAttribute('transform', `translate(${(cx + 40 + dx).toFixed(1)} ${(cy - 6 + dy).toFixed(1)}) rotate(-12)`);
        dedo.setAttribute('opacity', (Math.min(llegada, 1 - salida)).toFixed(3));
        visto = true;
      }
      if (!visto) dedo.setAttribute('opacity', '0');
    },
  };
}

/** Celular con una app: cabecera de color + filas. */
export function actorPantalla(g, def, R, H) {
  const ac = acento(def.acento || 'azul');
  const { w, h, margen, cabecera } = PANTALLA;
  svgEl('rect', { x: -w / 2 - 18, y: -h / 2 - 18, width: w + 36, height: h + 36, rx: 58, fill: '#181A24', stroke: ac.base, 'stroke-width': 4, 'stroke-opacity': 0.7 }, g);
  svgEl('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 42, fill: TEMAS.pantalla.fondo }, g);
  const idClip = nuevoId('clippant');
  const cp = svgEl('clipPath', { id: idClip }, svgEl('defs', {}, g));
  svgEl('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 42 }, cp);
  const pantalla = svgEl('g', { 'clip-path': `url(#${idClip})` }, g);
  svgEl('rect', { x: -w / 2, y: -h / 2, width: w, height: cabecera, fill: ac.base }, pantalla);
  H.textoSvg(pantalla, R, def.app || 'Mi banco', { x: -w / 2 + margen, y: -h / 2 + 76, fs: 40, color: '#FFFFFF', ancla: 'start' });
  svgEl('rect', { x: -50, y: -h / 2 + 12, width: 100, height: 22, rx: 11, fill: '#1B1C24' }, g);
  const { est } = construirFilas(pantalla, def.filas || [], {
    x0: -w / 2 + margen, x1: w / 2 - margen, y0: -h / 2 + cabecera + 18, ac, H, R, modo: 'pantalla',
  });
  const dedo = crearDedo(g);
  return apiFilas(est, dedo);
}

const CAJERO = { w: 640, margen: 74, cabecera: 88, ranura: 150 };

/**
 * Cajero automático de frente: rótulo, pantalla con `filas` y ranura de billetes.
 * La ranura es una fila más (id reservado `ranura`): admite `subrayar` y colocar un actor encima
 * con `sobre` + `fila`.
 */
export function actorCajero(g, def, R, H) {
  const ac = acento(def.acento || 'azul');
  const { w, margen, cabecera } = CAJERO;
  const cuerpo = svgEl('rect', { x: -w / 2, y: 0, width: w, height: 600, rx: 34, fill: '#4A5575', stroke: LAB.tinta, 'stroke-width': 4 }, g);
  const canto = svgEl('rect', { x: w / 2 - 30, y: 34, width: 18, height: 500, rx: 9, fill: '#2B3350' }, g);
  svgEl('path', { d: `M ${-w / 2} ${cabecera} L ${-w / 2} 34 Q ${-w / 2} 0 ${-w / 2 + 34} 0 L ${w / 2 - 34} 0 Q ${w / 2} 0 ${w / 2} 34 L ${w / 2} ${cabecera} Z`, fill: ac.base, stroke: LAB.tinta, 'stroke-width': 4 }, g);
  H.textoSvg(g, R, def.app || 'CAJERO', { x: 0, y: 62, fs: 50, color: '#FFFFFF' });
  const marco = svgEl('rect', { x: -w / 2 + 46, y: cabecera + 20, width: w - 92, height: 100, rx: 18, fill: TEMAS.pantalla.fondo, stroke: LAB.tinta, 'stroke-width': 6 }, g);
  const { est, alto } = construirFilas(g, def.filas || [], {
    x0: -w / 2 + margen, x1: w / 2 - margen, y0: cabecera + 28, ac, H, R, modo: 'pantalla', fsEtiqueta: 38,
  });
  marco.setAttribute('height', String(alto + 20));
  // Ranura de billetes: boca oscura con labio metálico.
  const y = cabecera + alto + 58;
  const gR = svgEl('g', { 'data-vc-fila': 'ranura' }, g);
  const marcador = svgEl('rect', { x: -w / 2 + 26, y: y + 34, width: 0, height: 100, rx: 14, fill: LAB.ambar, opacity: 0 }, gR);
  H.textoSvg(gR, R, 'BILLETES', { x: 0, y: y + 26, fs: 38, mono: true, color: LAB.blanco });
  svgEl('rect', { x: -260, y: y + 44, width: 520, height: 80, rx: 16, fill: '#9AA5C6', stroke: LAB.tinta, 'stroke-width': 4 }, gR);
  svgEl('rect', { x: -226, y: y + 70, width: 452, height: 28, rx: 10, fill: '#0B0C11' }, gR);
  est.ranura = {
    f: { id: 'ranura', tipo: 'ranura' }, g: gR, y, alto: CAJERO.ranura, marcador, eventos: [], oculta: false,
    caja: { x0: -w / 2 + 26, y0: y + 36, x1: w / 2 - 26, y1: y + 132 }, pista: H.crearPista({ v: 0 }),
  };
  const total = y + CAJERO.ranura + 16;
  cuerpo.setAttribute('height', String(total));
  canto.setAttribute('height', String(total - 68));
  return apiFilas(est, crearDedo(g));
}

/** Documento en papel: título, subtítulo y líneas (estado de cuenta, recibo, contrato). */
export function actorDocumento(g, def, R, H) {
  const ac = acento(def.acento || 'azul');
  const { w, margen, cabecera } = DOC;
  const papel = svgEl('g', {}, g);
  const fondo = svgEl('rect', { x: -w / 2, y: 0, width: w, height: 100, rx: 16, fill: TEMAS.documento.fondo, stroke: ac.base, 'stroke-width': 4, 'stroke-opacity': 0.65 }, papel);
  svgEl('rect', { x: -w / 2, y: 0, width: w, height: 14, rx: 4, fill: ac.base }, papel);
  H.textoSvg(papel, R, def.titulo || 'Documento', { x: -w / 2 + margen, y: 72, fs: 42, color: TEMAS.documento.tinta, ancla: 'start' });
  if (def.subtitulo) H.textoSvg(papel, R, def.subtitulo, { x: -w / 2 + margen, y: 110, fs: 32, mono: true, color: TEMAS.documento.suave, ancla: 'start', peso: 600 });
  const { est, alto } = construirFilas(papel, def.filas || [], {
    x0: -w / 2 + margen, x1: w / 2 - margen, y0: cabecera + 10, ac, H, R, modo: 'documento',
  });
  const H0 = cabecera + alto + 40;
  fondo.setAttribute('height', String(H0));
  // Sombra suave del papel sobre la mesa oscura.
  const sombra = svgEl('rect', { x: -w / 2 + 12, y: 14, width: w, height: H0, rx: 10, fill: '#000000', opacity: 0.35 }, g);
  g.insertBefore(sombra, papel);
  papel.setAttribute('transform', 'rotate(-1.2)');
  return apiFilas(est, crearDedo(g));
}

/** Mezcla dos colores hex (para envejecer pelo, apagar tonos). */
export function mezclaColor(a, b, p) {
  const ha = a.replace('#', '');
  const hb = b.replace('#', '');
  const c = [0, 2, 4].map((i) => Math.round(mezcla(parseInt(ha.slice(i, i + 2), 16), parseInt(hb.slice(i, i + 2), 16), lim(p))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
