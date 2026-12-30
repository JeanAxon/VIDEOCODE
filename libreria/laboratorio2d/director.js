// Director de plano secuencia del Laboratorio 2D (@libreria/laboratorio2d/director.js).
//
// Un solo MUNDO para todo el video (como los videos 2D de Stupy Doo, que no tienen cortes):
//   - Los actores (objetos, cifras, puntos, líneas de tiempo, barras...) viven en coordenadas de
//     mundo y persisten entre beats: la escena anterior sigue ahí, la cámara solo se mueve.
//   - Cada acción está atada a una palabra de la voz (`en`): lo que se dice, pasa.
//   - La cámara nunca corta: encuadra lo que importa en cada momento y viaja hasta ahí
//     (seguir, acercar, alejar). Si pasan ~2,4 s sin movimiento, empuja suavemente sola.
//   - Legibilidad automática: un texto que quedaría por debajo de 28 px reales o cortado por el
//     borde se desvanece (nunca se muestra ilegible).
//
// El modelo de producción NO da coordenadas: solo actores, relaciones (junto_a, debajo_de...)
// y verbos. Ver reglas/API_LIBRERIA.md («Director de plano secuencia»).
import {
  LAB,
  svgEl,
  lim,
  ease,
  mezcla,
  hash01,
  acento,
  FUENTE_TITULO,
  FUENTE_MONO,
  ZONAS_LAB,
  formatearNumero,
  normalizar,
  nuevoId,
  crearSombraHalftone,
  crearChispasStupy,
} from './estilo.js';
import { crearObjetoLab } from './objetos.js';
import { actorPantalla, actorCajero, actorDocumento, VERBOS_FILA } from './escena.js';
import { actorCosa, actorLugar, actorPersonaje } from './biblioteca2d.js';
import { crearFondoLab } from './fondos.js';
import { crearSubtitulosLab } from './subtitulos.js';
import {
  ACTORES_DIRECTOR,
  VERBOS_DIRECTOR,
  RELACIONES_DIRECTOR,
  FORMAS_PUNTOS,
  TAMANOS_DIRECTOR,
  CAMARAS_DIRECTOR,
} from './catalogo.js';

export const VERSION_DIRECTOR = 'director-1.0.0';

const MIN_PX = 28; // rótulo mínimo real (reglas/limites_duros: auditoria visual)
const HUECO_BASE = 70; // separación entre actores relacionados (unidades de mundo)
const VEL_PAN = 1800; // px/s de pantalla: paneo ágil sincronizado con la voz
const VEL_ZOOM = 1.8; // log(escala)/s: zoom firme para llegar a tiempo a la palabra
const LECTURA = 0.18; // s mínimos de lectura tras cada toma
const RETRASO_MAX = 0.06; // s máximos de espera (nunca desfasar la cámara de la palabra hablada)
const VEL_PAN_MAX = 1050; // tope duro de la trayectoria (px/s de pantalla)
const VEL_ZOOM_MAX = 1.05; // tope duro (log escala/s)
const ACEL_PAN_MAX = 2600; // px/s²: arranques y frenadas suaves
const ACEL_ZOOM_MAX = 3; // log/s²
const GANANCIA_CAM = 6; // 1/s: cuánto corrige el retraso respecto al plan
const MAX_SIN_CAMARA = 1.8; // s máximos sin un movimiento de cámara (vara de infografía: cambio cada ≤ 2 s)
const NS_SVG = 'http://www.w3.org/2000/svg';

function exigir(c, m) {
  if (!c) throw new Error(`[director] ${m}`);
}

/* ------------------------------------------------------------------ pistas de animación */

/** Pista de valores numéricos con tramos (t, dur, valores) interpolados con curva. */
function crearPista(inicial) {
  const tramos = [];
  return {
    a(t, dur, valores, curva = ease.inOut) {
      tramos.push({ t, dur: Math.max(0.001, dur), valores, curva });
      tramos.sort((p, q) => p.t - q.t);
    },
    en(t) {
      const v = { ...inicial };
      for (const tr of tramos) {
        if (t < tr.t) break;
        const p = tr.curva(lim((t - tr.t) / tr.dur));
        for (const k of Object.keys(tr.valores)) v[k] = mezcla(v[k], tr.valores[k], p);
      }
      return v;
    },
    /** Valor final tras todos los tramos que empiezan antes de t (para colocar sin animar). */
    finalEn(t) {
      const v = { ...inicial };
      for (const tr of tramos) {
        if (t < tr.t) break;
        Object.assign(v, tr.valores);
      }
      return v;
    },
  };
}

/* ------------------------------------------------------------------ textos legibles */

/** Registro de textos para el pase de legibilidad (tamaño real y bordes). */
function crearRegistroTextos() {
  const lista = [];
  return {
    add(el, fs) {
      el.setAttribute('data-vc-fs', String(fs));
      lista.push({ el, fs });
      return el;
    },
    pasar() {
      for (const { el, fs } of lista) {
        el.style.opacity = '';
        if (!el.isConnected) continue;
        const m = el.getScreenCTM();
        if (!m) continue;
        const px = fs * Math.hypot(m.a, m.b);
        let o = lim((px - (MIN_PX - 2)) / 5); // 28 px → 0,4 (no cuenta); 31 px → 1
        if (o > 0) {
          const b = el.getBoundingClientRect();
          if (b.width > 0 && (b.left < -2 || b.right > 722)) o = Math.min(o, 0.3);
          if (b.bottom < 0 || b.top > 1280) o = Math.min(o, 1);
        }
        if (o < 1) el.style.opacity = o.toFixed(3);
      }
    },
  };
}

function textoSvg(padre, registro, contenido, { x = 0, y = 0, fs = 40, color = LAB.blanco, mono = false, peso = null, ancla = 'middle', espaciado = null } = {}) {
  const el = svgEl('text', {
    x,
    y,
    'text-anchor': ancla,
    'font-family': mono ? FUENTE_MONO : FUENTE_TITULO,
    'font-size': fs,
    'font-weight': peso || (mono ? 700 : 800),
    fill: color,
    'letter-spacing': espaciado ?? (mono ? 0 : -1),
  }, padre);
  el.textContent = String(contenido ?? '');
  return registro.add(el, fs);
}

/* ------------------------------------------------------------------ actores */

/**
 * Caja de lo VISIBLE de un grupo (en sus coordenadas): ignora piezas con opacidad 0 o
 * display none (billetes que aún no vuelan, sellos, brillos), que inflarían el encuadre.
 */
function cajaDe(g) {
  const formas = g.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line, text');
  const inv = g.getCTM()?.inverse();
  let u = null;
  const visible = (el) => {
    for (let x = el; x && x !== g; x = x.parentNode) {
      if (x.getAttribute?.('display') === 'none') return false;
      const o = x.getAttribute?.('opacity');
      if (o !== null && o !== undefined && Number(o) < 0.02) return false;
      const fo = x.getAttribute?.('fill-opacity');
      if (x === el && fo !== null && Number(fo) < 0.02 && (x.getAttribute('stroke') || 'none') === 'none') return false;
    }
    return true;
  };
  for (const el of formas) {
    if (!visible(el) || el.closest('defs, clipPath, mask, pattern')) continue;
    let b;
    try {
      b = el.getBBox();
    } catch {
      continue;
    }
    if (!b || (b.width === 0 && b.height === 0)) continue;
    // Rellenos de trama recortados (rect enorme + clip-path): el clip manda, no el rect.
    if (b.width > 1500 || b.height > 1500) continue;
    const m = inv && el.getCTM() ? inv.multiply(el.getCTM()) : null;
    const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) =>
      m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y]
    );
    for (const [x, y] of pts) {
      if (!u) u = { x0: x, y0: y, x1: x, y1: y };
      u.x0 = Math.min(u.x0, x);
      u.y0 = Math.min(u.y0, y);
      u.x1 = Math.max(u.x1, x);
      u.y1 = Math.max(u.y1, y);
    }
  }
  if (!u) return { x: -150, y: -150, w: 300, h: 300 };
  return { x: u.x0, y: u.y0, w: u.x1 - u.x0, h: u.y1 - u.y0 };
}

/** Entrada con peso (objetos) o tecleo (textos). */
function progresoEntrada(t, t0, dur = 0.5) {
  return lim((t - t0) / dur);
}

function actorObjeto(g, def, R) {
  const capaSombra = svgEl('g', {}, g);
  const capaObj = svgEl('g', {}, g);
  const obj = crearObjetoLab(capaObj, def.objeto, { ...def, acento: def.acento, sinSombra: true });
  obj.actualizar(0, 0);
  for (const el of capaObj.querySelectorAll('text')) R.add(el, Number(el.getAttribute('font-size')) || 30);
  const b = cajaDe(capaObj);
  const rx = Math.max(70, Math.min(180, b.w * 0.44));
  const ySombra = b.y + b.h + 24;
  crearSombraHalftone(capaSombra, { rx, ry: Math.max(16, rx * 0.16), y: ySombra });
  const chispas = crearChispasStupy(g, { x: b.x + b.w / 2, y: b.y - 14, r: 34, color: acento(def.acento || 'lima').base });
  let pAccion = 0;
  const acciones = [];
  const entradas = [];
  return {
    obj,
    caja: b,
    estable: false, // `tamanoEstable`: al reaparecer, su acción empieza de cero (la tapa vuelve a estar puesta)
    entrar(t) {
      entradas.push(t);
    },
    accionar(t, dur) {
      acciones.push({ t, dur });
    },
    actualizar(t) {
      pAccion = 0;
      let pChispa = 0;
      const desde = this.estable ? Math.max(-Infinity, ...entradas.filter((e) => e <= t)) : -Infinity;
      for (const a of acciones) {
        if (t >= a.t && a.t >= desde) {
          pAccion = Math.max(pAccion, lim((t - a.t) / a.dur));
          const q = (t - a.t) / 0.48;
          if (q > 0 && q < 1) pChispa = Math.max(pChispa, q);
        }
      }
      chispas.actualizar(pChispa);
      obj.actualizar(pAccion, t); // firma de los objetos: (progreso de su acción, tiempo)
    },
  };
}

function actorCifra(g, def, R) {
  const ac = acento(def.acento || 'naranja');
  const fs = 150;
  const valorFinal = Number(def.valor) || 0;
  const pista = crearPista({ v: Number(def.desde ?? def.valor) || 0 });
  const num = textoSvg(g, R, '', { y: 40, fs, color: ac.base, espaciado: -4 });
  const et = def.etiqueta ? textoSvg(g, R, String(def.etiqueta).toUpperCase(), { y: 110, fs: 36, mono: true, color: LAB.blanco }) : null;
  const pinta = (v) => {
    num.textContent = `${def.prefijo || ''}${formatearNumero(v, def.decimales || 0)}${def.sufijo || ''}`;
  };
  pinta(Math.max(Math.abs(valorFinal), Math.abs(Number(def.desde) || 0)) * 1.0001);
  return {
    contar(t, dur, valor) {
      pista.a(t, dur, { v: Number(valor) }, ease.out);
    },
    actualizar(t) {
      pinta(pista.en(t).v);
      if (et) et.setAttribute('opacity', '1');
    },
  };
}

function actorEtiqueta(g, def, R) {
  const ac = acento(def.acento || 'naranja');
  const fs = 38;
  const txt = String(def.texto || '');
  const pasoChar = fs * 0.6;
  const ancho = txt.length * pasoChar;
  svgEl('rect', { x: -ancho / 2 - 22, y: -fs * 0.82, width: 7, height: fs * 1.1, fill: ac.base }, g);
  const el = textoSvg(g, R, txt, { x: -ancho / 2, y: 0, fs, mono: true, ancla: 'start' });
  // Cursor bloque verde lima estilo Stupy Doo (virus_2 / mosca_2)
  const cursor = svgEl('rect', { x: -ancho / 2, y: -fs * 0.8, width: 18, height: fs * 1.02, fill: LAB.lima, opacity: '0' }, g);
  let t0 = Infinity;
  return {
    entrar(t) {
      t0 = Math.min(t0, t);
    },
    actualizar(t) {
      const dur = Math.max(0.35, txt.length * 0.035);
      const prog = lim((t - t0) / dur);
      const k = Math.round(txt.length * prog);
      el.textContent = t >= t0 ? txt.slice(0, k) : txt;
      const activo = t >= t0 && t < t0 + dur + 0.9;
      const parp = prog < 1 || Math.floor((t - t0 - dur) * 5) % 2 === 0;
      cursor.setAttribute('x', (-ancho / 2 + k * pasoChar + 4).toFixed(1));
      cursor.setAttribute('opacity', activo && parp ? '1' : '0');
    },
  };
}

function actorTitular(g, def, R) {
  const ac = acento(def.acento || 'naranja');
  const fs = 76;
  const palabras = String(def.texto || '').split(/\s+/).filter(Boolean);
  const lineas = [];
  let actual = '';
  for (const p of palabras) {
    if ((actual + ' ' + p).trim().length > 15 && actual) {
      lineas.push(actual);
      actual = p;
    } else actual = (actual + ' ' + p).trim();
  }
  if (actual) lineas.push(actual);
  const resaltar = normalizar(def.resaltar || '');
  lineas.forEach((ln, i) => {
    const el = textoSvg(g, R, '', { y: i * fs * 1.0 - ((lineas.length - 1) * fs) / 2 + fs * 0.35, fs });
    for (const w of ln.split(' ')) {
      const ts = document.createElementNS(NS_SVG, 'tspan');
      ts.textContent = `${w} `;
      ts.setAttribute('fill', resaltar && normalizar(w) === resaltar ? ac.base : LAB.blanco);
      el.appendChild(ts);
    }
  });
  return { actualizar() {} };
}

function posicionesPuntos(n, forma, columnas, paso) {
  const pos = [];
  if (forma === 'circulo') {
    const r = Math.max(paso * 1.5, (n * paso) / (2 * Math.PI));
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      pos.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return pos;
  }
  if (forma === 'disperso') {
    const lado = Math.sqrt(n) * paso * 1.6;
    for (let i = 0; i < n; i += 1) pos.push([(hash01(i * 13 + 5) - 0.5) * lado, (hash01(i * 29 + 11) - 0.5) * lado]);
    return pos;
  }
  const c = forma === 'fila' ? n : forma === 'columna' ? 1 : Math.max(1, columnas || (forma === 'barra' ? 4 : Math.ceil(Math.sqrt(n))));
  const filas = Math.ceil(n / c);
  for (let i = 0; i < n; i += 1) {
    const col = i % c;
    const fila = Math.floor(i / c);
    const x = (col - (c - 1) / 2) * paso;
    // La barra crece desde abajo; la rejilla se lee de arriba a abajo.
    const y = forma === 'barra' ? ((filas - 1) / 2 - fila) * paso : (fila - (filas - 1) / 2) * paso;
    pos.push([x, y]);
  }
  return pos;
}

function actorPuntos(g, def, R) {
  const ac = acento(def.acento || 'naranja');
  const maximo = Math.max(1, Math.min(400, Number(def.maximo ?? def.cantidad) || 1));
  // figura "billete": cada punto es un billete (dinero que se ve como dinero).
  const billete = def.figura === 'billete';
  const paso = billete ? 118 : 36;
  const r = billete ? 34 : 13;
  const eventos = []; // {t, tipo, ...}
  let forma = def.forma || 'rejilla';
  const columnas = Number(def.columnas) || null;
  // Caja estable: la de la forma inicial con el máximo de puntos.
  const base = posicionesPuntos(maximo, forma, columnas, paso);
  const xs = base.map((p) => p[0]);
  const ys = base.map((p) => p[1]);
  svgEl('rect', {
    x: Math.min(...xs) - r, y: Math.min(...ys) - r,
    width: Math.max(...xs) - Math.min(...xs) + 2 * r, height: Math.max(...ys) - Math.min(...ys) + 2 * r,
    fill: 'none', stroke: 'none',
  }, g);
  const nodos = [];
  for (let i = 0; i < maximo; i += 1) {
    const n = svgEl('g', {}, g);
    if (billete) {
      svgEl('rect', { x: -50, y: -28, width: 100, height: 56, rx: 7, fill: LAB.verde, stroke: '#1B6B45', 'stroke-width': 4 }, n);
      svgEl('rect', { x: -40, y: -18, width: 80, height: 36, rx: 4, fill: 'none', stroke: '#1B6B45', 'stroke-width': 3 }, n);
      svgEl('circle', { r: 12, fill: '#BFEBD2', stroke: '#1B6B45', 'stroke-width': 3 }, n);
      const aro = svgEl('g', {}, n);
      const lleno = svgEl('rect', { x: -57, y: -35, width: 114, height: 70, rx: 10, fill: 'none', stroke: ac.base, 'stroke-width': 5, opacity: 0 }, n);
      const brillo = svgEl('g', {}, n);
      nodos.push({ n, aro, lleno, brillo });
      continue;
    }
    const aro = svgEl('circle', { r, fill: '#2A2A36', stroke: '#6E6E82', 'stroke-width': 3 }, n);
    const lleno = svgEl('circle', { r, fill: ac.base, opacity: 0 }, n);
    const brillo = svgEl('circle', { cx: -r * 0.35, cy: -r * 0.35, r: r * 0.3, fill: '#FFFFFF', opacity: 0 }, n);
    nodos.push({ n, aro, lleno, brillo });
  }
  const visiblesEn = (t) => {
    let v = Math.min(maximo, Number(def.cantidad ?? maximo));
    let f = forma;
    for (const e of eventos) {
      if (e.t > t) break;
      if (e.tipo === 'sumar') v = Math.min(maximo, v + e.cantidad);
      else if (e.tipo === 'restar' || e.tipo === 'viajar') v = Math.max(0, v - e.cantidad);
      else if (e.tipo === 'forma') f = e.forma;
    }
    return { v, f };
  };
  return {
    /** Caja local (contenido) de los puntos que toca una acción en t: la cámara entra ahí. */
    cajaAccion(t, tipo, cantidad) {
      const { v, f } = visiblesEn(t - 1e-4);
      const ps = posicionesPuntos(maximo, f, columnas, paso);
      const [i0, i1] = tipo === 'sumar' ? [v, Math.min(maximo, v + cantidad)] : [Math.max(0, v - cantidad), v];
      const sel = ps.slice(i0, Math.max(i0 + 1, i1));
      if (!sel.length) return null;
      return {
        x0: Math.min(...sel.map((q) => q[0])) - r, y0: Math.min(...sel.map((q) => q[1])) - r,
        x1: Math.max(...sel.map((q) => q[0])) + r, y1: Math.max(...sel.map((q) => q[1])) + r,
      };
    },
    cantidadInicial: Math.min(maximo, Number(def.cantidad ?? maximo)),
    evento(e) {
      eventos.push(e);
      eventos.sort((a, b) => a.t - b.t);
    },
    /** Posición local del punto i en t (para viajes). */
    actualizar(t, ctxMundo) {
      let visibles = this.cantidadInicial;
      const marcadosSet = new Set();
      const nuevos = new Set();
      let formaAct = forma;
      let formaAnt = forma;
      let tForma = -Infinity;
      const tEntrada = new Array(maximo).fill(-Infinity);
      const tSalida = new Array(maximo).fill(Infinity);
      let viajes = [];
      for (const e of eventos) {
        if (t < e.t) break;
        if (e.tipo === 'sumar') {
          // Entrada escalonada que nunca dura más de ~1,6 s (aunque entren cientos).
          const esc = Math.min(0.06, 1.6 / Math.max(1, e.cantidad));
          const fin = Math.min(maximo, visibles + e.cantidad);
          // Un punto que vuelve a entrar es un punto nuevo: olvida viajes, salidas y marcas anteriores.
          viajes = viajes.filter((v) => v.i < visibles || v.i >= fin);
          for (let i = visibles; i < fin; i += 1) {
            tEntrada[i] = e.t + (i - visibles) * esc;
            tSalida[i] = Infinity;
            marcadosSet.delete(i);
            nuevos.add(i);
          }
          visibles = Math.min(maximo, visibles + e.cantidad);
        } else if (e.tipo === 'restar') {
          for (let i = Math.max(0, visibles - e.cantidad); i < visibles; i += 1) tSalida[i] = e.t + (visibles - 1 - i) * 0.03;
          visibles = Math.max(0, visibles - e.cantidad);
        } else if (e.tipo === 'marcar') {
          // Marca los ÚLTIMOS `cantidad` visibles: son los que después viajan o salen.
          for (let i = Math.max(0, visibles - e.cantidad); i < visibles; i += 1) marcadosSet.add(i);
        } else if (e.tipo === 'forma') {
          formaAnt = formaAct;
          formaAct = e.forma;
          tForma = e.t;
        } else if (e.tipo === 'viajar') {
          const ini = Math.max(0, visibles - e.cantidad);
          for (let i = ini; i < visibles; i += 1) viajes.push({ i, t0: e.t + (i - ini) * 0.12, dur: e.dur, destino: e.destino });
          visibles = ini;
        }
      }
      const pa = posicionesPuntos(maximo, formaAnt, columnas, paso);
      const pb = posicionesPuntos(maximo, formaAct, columnas, paso);
      nodos.forEach((nd, i) => {
        const stagger = (i / maximo) * 0.5;
        const pf = ease.inOut(lim((t - tForma - stagger) / 0.7));
        let x = mezcla(pa[i][0], pb[i][0], pf);
        let y = mezcla(pa[i][1], pb[i][1], pf);
        let o = 1;
        let s = 1;
        const viaje = viajes.find((v) => v.i === i);
        if (viaje) {
          const p = ease.inOut(lim((t - viaje.t0) / viaje.dur));
          const d = ctxMundo.aLocal(viaje.destino, t);
          const cx = mezcla(x, d[0], p);
          const cy = mezcla(y, d[1], p) - Math.sin(p * Math.PI) * 160;
          x = cx;
          y = cy;
          s = 1 - 0.5 * p;
          o = p >= 1 ? 0 : 1;
        } else if (i >= visibles && tSalida[i] === Infinity) {
          o = 0;
        }
        if (tEntrada[i] > -Infinity) {
          const p = lim((t - tEntrada[i]) / 0.25);
          s *= ease.back(p);
          o *= p;
        }
        if (tSalida[i] < Infinity) {
          const p = lim((t - tSalida[i]) / 0.3);
          s *= 1 - p;
          o *= 1 - p;
        }
        nd.n.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${Math.max(0.001, s).toFixed(3)})`);
        nd.n.setAttribute('opacity', o.toFixed(3));
        const marcado = marcadosSet.has(i) || nuevos.has(i) || Boolean(viaje);
        const marcadoVisible = billete ? marcadosSet.has(i) || Boolean(viaje) : marcado;
        nd.lleno.setAttribute('opacity', marcadoVisible ? '1' : '0');
        nd.brillo.setAttribute('opacity', marcado && !billete ? '0.55' : billete ? '1' : '0');
        nd.aro.setAttribute('opacity', marcado && !billete ? '0' : '1');
      });
    },
  };
}

function actorLineaTiempo(g, def, R) {
  const ac = acento(def.acento || 'naranja');
  const desde = Number(def.desde ?? 0);
  const hasta = Number(def.hasta ?? desde + 10);
  const paso = Math.max(1, Number(def.paso) || 1);
  const n = Math.max(1, Math.round((hasta - desde) / paso));
  const sep = 110;
  const largo = n * sep;
  const x0 = -largo / 2;
  svgEl('line', { x1: x0, y1: 0, x2: x0 + largo, y2: 0, stroke: '#2E2E3A', 'stroke-width': 4 }, g);
  const avance = svgEl('line', { x1: x0, y1: 0, x2: x0, y2: 0, stroke: ac.base, 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
  const marcas = [];
  for (let i = 0; i <= n; i += 1) {
    const x = x0 + i * sep;
    const larga = i % 5 === 0 || i === n;
    const tick = svgEl('line', { x1: x, y1: -14, x2: x, y2: larga ? 22 : 12, stroke: '#5A5A68', 'stroke-width': 3 }, g);
    const et = textoSvg(g, R, `${desde + i * paso}`, { x, y: 70, fs: 34, mono: true, color: LAB.gris });
    marcas.push({ x, tick, et });
  }
  if (def.unidad) textoSvg(g, R, String(def.unidad).toUpperCase(), { x: x0, y: -40, fs: 32, mono: true, color: LAB.blanco, ancla: 'start' });
  const punta = svgEl('g', {}, g);
  svgEl('circle', { r: 26, fill: ac.base, opacity: 0.25 }, punta);
  svgEl('circle', { r: 13, fill: ac.base }, punta);
  const pista = crearPista({ p: 0 });
  return {
    dibujar(t, dur, valor = null) {
      const destino = valor === null ? 1 : lim((Number(valor) - desde) / (hasta - desde));
      pista.a(t, dur, { p: destino }, ease.inOut);
    },
    largo,
    /** Posición local de la punta (para que la cámara la siga). */
    punta(t) {
      return [x0 + largo * pista.en(t).p, 0];
    },
    actualizar(t) {
      const p = pista.en(t).p;
      const xp = x0 + largo * p;
      avance.setAttribute('x2', xp.toFixed(1));
      punta.setAttribute('transform', `translate(${xp.toFixed(1)} 0)`);
      for (const m of marcas) {
        const pasada = m.x <= xp + 1;
        m.et.setAttribute('fill', pasada ? LAB.blanco : LAB.gris);
        m.tick.setAttribute('stroke', pasada ? ac.base : '#5A5A68');
      }
    },
  };
}

function actorBarra(g, def, R) {
  const ac = acento(def.acento || 'naranja');
  const maximo = Number(def.maximo) || Math.max(1, Number(def.valor) || 1);
  const alto = 520;
  const ancho = 150;
  svgEl('rect', { x: -ancho / 2, y: -alto / 2, width: ancho, height: alto, fill: 'none', stroke: 'none' }, g);
  svgEl('line', { x1: -ancho / 2 - 30, y1: alto / 2, x2: ancho / 2 + 30, y2: alto / 2, stroke: '#3A3A46', 'stroke-width': 3 }, g);
  // figura "billetes": un montón de billetes apilados que crece (no una barra abstracta).
  const conBilletes = def.figura === 'billetes';
  const cuerpo = svgEl('rect', { x: -ancho / 2, y: alto / 2, width: ancho, height: 0, rx: 10, fill: conBilletes ? 'none' : ac.base }, g);
  const sombra = svgEl('rect', { x: ancho / 2 - 26, y: alto / 2, width: 26, height: 0, fill: '#000000', opacity: conBilletes ? 0 : 0.22 }, g);
  let recorte = null;
  if (conBilletes) {
    const id = nuevoId('monton');
    const cp = svgEl('clipPath', { id }, svgEl('defs', {}, g));
    recorte = svgEl('rect', { x: -ancho / 2 - 20, y: alto / 2, width: ancho + 40, height: 0 }, cp);
    const pila = svgEl('g', { 'clip-path': `url(#${id})` }, g);
    for (let k = 0; (k + 1) * 15 <= alto; k += 1) {
      const dx = ((k * 37) % 11) - 5;
      svgEl('rect', { x: -ancho / 2 + dx, y: alto / 2 - (k + 1) * 15, width: ancho, height: 14, rx: 3, fill: k % 2 ? LAB.verde : '#35B57A', stroke: '#1B6B45', 'stroke-width': 2 }, pila);
    }
  }
  const num = textoSvg(g, R, '', { y: 0, fs: 64, color: LAB.blanco });
  if (def.etiqueta) textoSvg(g, R, String(def.etiqueta).toUpperCase(), { y: alto / 2 + 56, fs: 32, mono: true, color: LAB.blanco });
  const pista = crearPista({ v: 0 });
  return {
    contar(t, dur, valor) {
      pista.a(t, dur, { v: Number(valor) }, ease.out);
    },
    actualizar(t) {
      const v = pista.en(t).v;
      const h = (alto - 90) * lim(v / maximo);
      cuerpo.setAttribute('y', (alto / 2 - h).toFixed(1));
      cuerpo.setAttribute('height', h.toFixed(1));
      sombra.setAttribute('y', (alto / 2 - h).toFixed(1));
      sombra.setAttribute('height', h.toFixed(1));
      if (recorte) {
        recorte.setAttribute('y', (alto / 2 - h).toFixed(1));
        recorte.setAttribute('height', h.toFixed(1));
      }
      num.setAttribute('y', (alto / 2 - h - 22).toFixed(1));
      num.textContent = `${def.prefijo || ''}${formatearNumero(v)}${def.sufijo || ''}`;
    },
  };
}

function actorDeslizador(g, def, R) {
  const ac = acento(def.acento || 'verde');
  const largo = 520;
  svgEl('line', { x1: -largo / 2, y1: 0, x2: largo / 2, y2: 0, stroke: '#2E2E3A', 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
  const lleno = svgEl('line', { x1: -largo / 2, y1: 0, x2: -largo / 2, y2: 0, stroke: ac.base, 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
  const perilla = svgEl('g', {}, g);
  svgEl('circle', { r: 34, fill: LAB.blanco }, perilla);
  svgEl('circle', { r: 12, fill: ac.base }, perilla);
  if (def.izquierda) textoSvg(g, R, String(def.izquierda).toUpperCase(), { x: -largo / 2, y: 80, fs: 32, mono: true, color: LAB.gris, ancla: 'start' });
  if (def.derecha) textoSvg(g, R, String(def.derecha).toUpperCase(), { x: largo / 2, y: 80, fs: 32, mono: true, color: LAB.gris, ancla: 'end' });
  if (def.etiqueta) textoSvg(g, R, String(def.etiqueta), { y: -70, fs: 40, color: LAB.blanco });
  const pista = crearPista({ v: lim(Number(def.valor) || 0) });
  return {
    contar(t, dur, valor) {
      pista.a(t, dur, { v: lim(Number(valor)) }, ease.inOut);
    },
    actualizar(t) {
      const x = -largo / 2 + largo * pista.en(t).v;
      lleno.setAttribute('x2', x.toFixed(1));
      perilla.setAttribute('transform', `translate(${x.toFixed(1)} 0)`);
    },
  };
}

const CONSTRUCTORES = {
  objeto: actorObjeto,
  cifra: actorCifra,
  etiqueta: actorEtiqueta,
  titular: actorTitular,
  puntos: actorPuntos,
  linea_tiempo: actorLineaTiempo,
  barra: actorBarra,
  deslizador: actorDeslizador,
  pantalla: (g, def, R) => actorPantalla(g, def, R, { textoSvg, crearPista }),
  cajero: (g, def, R) => actorCajero(g, def, R, { textoSvg, crearPista }),
  documento: (g, def, R) => actorDocumento(g, def, R, { textoSvg, crearPista }),
  personaje: actorPersonaje,
  lugar: actorLugar,
  cosa: actorCosa,
};

/* ------------------------------------------------------------------ tiempos de palabras */

/** `palabra` o `palabra#2` (n-ésima aparición) → segundos dentro del beat. */
function tiempoPalabra(anclasBeat, clave) {
  if (!anclasBeat || !Array.isArray(anclasBeat.palabras)) return null;
  const s = String(clave ?? '').trim();
  if (!s) return null;
  if (s === 'inicio') return 0.05;
  const [w, nStr] = s.split('#');
  const n = Math.max(1, Number(nStr) || 1);
  const buscada = normalizar(w);
  let vistos = 0;
  for (const p of anclasBeat.palabras) {
    if (normalizar(p.txt) === buscada) {
      vistos += 1;
      if (vistos === n) return Number(p.t0);
    }
  }
  return null;
}

/* ------------------------------------------------------------------ mundo */

function crearMundo(escenas, anclas, beatsInfo) {
  const app = document.getElementById('app') || document.body;
  const raiz = document.createElement('div');
  raiz.id = 'laboratorio-director';
  Object.assign(raiz.style, {
    position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px',
    overflow: 'hidden', zIndex: '5000', pointerEvents: 'none', background: LAB.noche,
  });
  app.appendChild(raiz);
  const capaFondo = document.createElement('div');
  const capaMundo = document.createElement('div');
  const capaUI = document.createElement('div');
  capaUI.setAttribute('data-vc-subtitulos', '1');
  for (const c of [capaFondo, capaMundo, capaUI]) {
    Object.assign(c.style, { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px' });
    raiz.appendChild(c);
  }
  // Activar suelo en perspectiva en modo oscuro: ancla el tercio inferior y da profundidad real.
  const usarSuelo = escenas.suelo !== false && (escenas.fondo || 'noche') !== 'papel';
  const fondo = crearFondoLab(capaFondo, { variante: escenas.fondo || 'noche', semilla: 7, suelo: usarSuelo ? 825 : null });

  const svg = document.createElementNS(NS_SVG, 'svg');
  for (const [k, v] of Object.entries({ width: 720, height: 1280, viewBox: '0 0 720 1280' })) svg.setAttribute(k, String(v));
  Object.assign(svg.style, { position: 'absolute', left: '0px', top: '0px', overflow: 'hidden', display: 'block' });
  svg.setAttribute('data-vc-lab', 'mundo');
  capaMundo.appendChild(svg);
  const camaraG = svgEl('g', { 'data-vc-camara': '1' }, svg);
  // Campo de referencia en el mundo: hace legible el movimiento de cámara (profundidad).
  const campo = svgEl('g', { 'data-vc-ambiente': 'campo' }, camaraG);
  const capaFondos = svgEl('g', {}, camaraG);
  const capaConexiones = svgEl('g', {}, camaraG);
  const R = crearRegistroTextos();

  const conSubtitulos = (escenas.subtitulos || 'completos') !== 'ninguno';
  const zona = conSubtitulos
    ? { cx: 360, cy: 448, w: 640, h: 720 }
    : { cx: 360, cy: 620, w: 640, h: 1040 };

  // ---------- actores
  const defs = escenas.actores || {};
  const actores = {};
  let idxActor = 0;
  for (const [nombre, def] of Object.entries(defs)) {
    idxActor += 1;
    exigir(CONSTRUCTORES[def.tipo], `actor "${nombre}": tipo "${def.tipo}" desconocido. Usa: ${Object.keys(CONSTRUCTORES).join(', ')}.`);
    const g = svgEl('g', { 'data-vc-actor': nombre }, camaraG);
    const interno = svgEl('g', {}, g);
    const api = CONSTRUCTORES[def.tipo](interno, def, R);
    if (escenas.tamanoEstable && def.tipo === 'objeto') api.estable = true;
    if (api.actualizar) api.actualizar(0, { aLocal: () => [0, 0] });
    if (api.alFondo) capaFondos.appendChild(g); // los lugares van detrás de los personajes, pero cada lugar nuevo pinta encima del anterior
    const caja = api.caja || cajaDe(interno);
    // Centrar el contenido en el origen del actor.
    const ox = -(caja.x + caja.w / 2);
    const oy = -(caja.y + caja.h / 2);
    interno.setAttribute('transform', `translate(${ox.toFixed(1)} ${oy.toFixed(1)})`);
    const s0 = TAMANOS_DIRECTOR[def.tamano] || 1;
    actores[nombre] = {
      nombre, def, g, interno, api, w: caja.w, h: caja.h, ox, oy,
      pista: crearPista({ x: 0, y: 0, s: s0, o: 0 }),
      s0,
      fase: idxActor * 1.7,
      tAparece: Infinity,
      pulsos: [],
      tachas: [],
      impactos: [],
      sacudidas: [],
    };
    g.setAttribute('display', 'none');
  }

  // ---------- eventos: palabras → tiempo global
  const eventos = [];
  let orden = 0;
  for (const b of escenas.beats || []) {
    const info = beatsInfo.find((x) => x.id === b.id);
    if (!info) continue;
    const acc = Array.isArray(b.acciones) ? b.acciones : [];
    acc.forEach((a, i) => {
      let tl = tiempoPalabra(anclas?.[b.id], a.en);
      if (tl === null) tl = 0.1 + (i / Math.max(1, acc.length)) * Math.max(0.5, info.duracion - 0.6);
      eventos.push({ ...a, t: info.inicio + tl, beat: b.id, orden: orden++ });
    });
  }
  eventos.sort((p, q) => p.t - q.t || p.orden - q.orden);
  const tFinal = beatsInfo.reduce((m, b) => Math.max(m, b.inicio + b.duracion), 0);

  // ---------- colocación (simulada en orden) + plan de cámara
  const pos = (nombre, t) => {
    const a = actores[nombre];
    return a.pista.finalEn(t);
  };
  const cajaMundo = (nombre, t) => {
    const a = actores[nombre];
    const p = pos(nombre, t);
    return { x0: p.x - (a.w * p.s) / 2, y0: p.y - (a.h * p.s) / 2, x1: p.x + (a.w * p.s) / 2, y1: p.y + (a.h * p.s) / 2 };
  };
  const unir = (cs) => cs.reduce((u, c) => ({ x0: Math.min(u.x0, c.x0), y0: Math.min(u.y0, c.y0), x1: Math.max(u.x1, c.x1), y1: Math.max(u.y1, c.y1) }));
  const visiblesEn = (t) => Object.values(actores).filter((a) => a.tAparece <= t && pos(a.nombre, t).o > 0.5);
  let ultimoColocado = null;

  function colocar(a, ev, t) {
    const s = a.pista.finalEn(t).s;
    const rel = RELACIONES_DIRECTOR.find((r) => ev[r]);
    let x = 0;
    let y = 0;
    let refNombre = rel ? ev[rel] : ultimoColocado;
    if (refNombre && actores[refNombre] && actores[refNombre].tAparece <= t) {
      const ref = actores[refNombre];
      const pr = pos(refNombre, t);
      const rw = (ref.w * pr.s) / 2;
      const rh = (ref.h * pr.s) / 2;
      const w = (a.w * s) / 2;
      const h = (a.h * s) / 2;
      const HUECO = ev.pegado ? 6 : (a.api.alFondo && ref.api.alFondo ? 420 : HUECO_BASE); // `pegado`: se tocan; dos lugares a pantalla completa se separan sin solaparse
      const r = rel || 'debajo_de';
      if (r === 'junto_a') [x, y] = [pr.x + rw + HUECO + w, pr.y];
      else if (r === 'a_la_izquierda_de') [x, y] = [pr.x - rw - HUECO - w, pr.y];
      else if (r === 'debajo_de') [x, y] = [pr.x, pr.y + rh + HUECO + h];
      else if (r === 'encima_de') [x, y] = [pr.x, pr.y - rh - HUECO - h];
      else if (r === 'sobre' || r === 'en_lugar_de') [x, y] = [pr.x, pr.y];
      // `sobre` + `fila`: encima de una fila concreta (la tapa sobre la ranura del cajero).
      const cf = r === 'sobre' && ev.fila && ref.api.cajaFila ? ref.api.cajaFila(ev.fila) : null;
      if (cf) [x, y] = [pr.x + ((cf.x0 + cf.x1) / 2 + ref.ox) * pr.s, pr.y + ((cf.y0 + cf.y1) / 2 + ref.oy) * pr.s];
      // Sobre un lugar: pies en su suelo y cada quien en su sitio (centro, derecha, izquierda).
      if (r === 'sobre' && ref.api.alFondo) {
        ref.sitios = (ref.sitios || []).filter((n) => n && n !== a.nombre && pos(n, t).o > 0.5);
        const libre = [0, 210, -210].find((d) => !ref.sitios.some((n) => Math.abs(pos(n, t).x - pr.x - d * pr.s) < 100 * pr.s)) ?? 0;
        [x, y] = [pr.x + libre * pr.s, pr.y + 255 * pr.s - h];
        ref.sitios.push(a.nombre);
      }
    } else refNombre = null;
    return { x, y, ref: refNombre };
  }

  const tomas = []; // {t, dur, tipo:'caja'|'seguir', caja|actor, margen}
  const inclinaciones = crearPista({ ang: 0 });
  let nIncl = 0;
  const conexiones = []; // flechas con flujo entre actores (verbo conectar)
  const tomaCaja = (t, caja, dur = 0.65, margen = 1.08, sMin = 0.55) => tomas.push({ t: Math.max(0, t), dur, tipo: 'caja', caja, margen, sMin });

  for (const ev of eventos) {
    const t = ev.t;
    const verbo = ev.hacer;
    exigir(VERBOS_DIRECTOR.includes(verbo), `acción "${verbo}" desconocida (${ev.beat}). Usa: ${VERBOS_DIRECTOR.join(', ')}.`);
    const a = actores[ev.actor];
    exigir(a, `${ev.beat}: la acción "${verbo}" usa el actor "${ev.actor}", que no está en "actores".`);
    const dur = Number(ev.dur) || null;
    const cam = CAMARAS_DIRECTOR.includes(ev.camara) ? ev.camara : 'auto';
    let foco = [ev.actor];

    if (verbo === 'aparecer') {
      // `tamanoEstable`: quien reaparece vuelve a su tamaño (salir y en_lugar_de lo dejan encogido).
      if (escenas.tamanoEstable && a.tAparece < t && pos(ev.actor, t).o < 0.01) a.pista.a(t - 0.002, 0.001, { s: a.s0 }, (p) => p);
      const { x, y, ref } = colocar(a, ev, t);
      a.pista.a(t - 0.001, 0.001, { x, y }, ease.lineal || ((p) => p));
      a.pista.a(t, 0.45, { o: 1 }, ease.out);
      a.tAparece = Math.min(a.tAparece, t);
      if (a.api.entrar) a.api.entrar(t);
      if (ev.sobre || ev.en_lugar_de) a.g.parentNode.appendChild(a.g); // encima en orden de pintado
      if (ref) foco.push(ref);
      if (ev.en_lugar_de && actores[ev.en_lugar_de]) {
        const viejo = actores[ev.en_lugar_de];
        viejo.pista.a(t, 0.35, { o: 0, s: viejo.pista.finalEn(t).s * 0.85 }, ease.out);
        foco = [ev.actor];
      }
      ultimoColocado = ev.actor;
      a.entradaT = t;
      (a.entradas = a.entradas || []).push(t);
      // `portada`: lo que abre el video ya está en el fotograma 0 (miniatura con el héroe visible).
      if (escenas.portada && t < 0.1) {
        a.pista.a(-2, 0.001, { x, y, o: 1 }, (p) => p);
        a.tAparece = -1;
        a.entradaT = -1;
        a.entradas[0] = -1;
      }
    } else if (verbo === 'salir') {
      a.pista.a(t, 0.4, { o: 0, s: a.pista.finalEn(t).s * 0.8 }, ease.inOut);
      foco = visiblesEn(t + 0.5).map((v) => v.nombre).filter((n) => n !== ev.actor);
      if (!foco.length) foco = [ev.actor];
    } else if (verbo === 'mover') {
      const { x, y, ref } = colocar(a, ev, t);
      a.pista.a(t, dur || 0.9, { x, y }, ease.inOut);
      if (ref) foco.push(ref);
    } else if (verbo === 'transformar') {
      const b = actores[ev.a];
      exigir(b, `${ev.beat}: "transformar" necesita "a" con un actor existente.`);
      const pa = pos(ev.actor, t);
      // Coincidencia de forma: el nuevo nace del tamaño del viejo y crece a su tamaño propio.
      const sMatch = Math.max(0.2, Math.min(3, ((a.w * pa.s) / Math.max(1, b.w))));
      b.pista.a(t - 0.001, 0.001, { x: pa.x, y: pa.y, s: sMatch }, (p) => p);
      b.pista.a(t, 0.7, { o: 1, s: b.s0 }, ease.inOut);
      b.tAparece = Math.min(b.tAparece, t);
      if (b.api.entrar) b.api.entrar(t);
      a.pista.a(t, 0.45, { o: 0, s: pa.s * (b.s0 / Math.max(0.01, sMatch)) * 0.9 }, ease.inOut);
      foco = [ev.a];
      ultimoColocado = ev.a;
    } else if (verbo === 'contar' || verbo === 'valor') {
      exigir(a.api.contar, `${ev.beat}: "${verbo}" solo vale para cifra, barra o deslizador.`);
      a.api.contar(t, dur || 1.2, ev.valor);
    } else if (verbo === 'marcar' || verbo === 'sumar' || verbo === 'restar' || verbo === 'reorganizar' || verbo === 'viajar') {
      exigir(a.api.evento, `${ev.beat}: "${verbo}" solo vale para actores de tipo puntos.`);
      if (verbo === 'reorganizar') a.api.evento({ t, tipo: 'forma', forma: ev.forma });
      else if (verbo === 'viajar') {
        exigir(actores[ev.a], `${ev.beat}: "viajar" necesita "a" con un actor existente.`);
        const cl = a.api.cajaAccion(t, 'restar', Number(ev.cantidad) || 1);
        a.api.evento({ t, tipo: 'viajar', cantidad: Number(ev.cantidad) || 1, dur: dur || 1.1, destino: ev.a });
        actores[ev.a].pulsos.push(t + (dur || 1.1));
        foco = [ev.actor, ev.a];
        if (cl && cam !== 'fija') {
          // Encuadra solo lo que viaja + su destino (no toda la matriz de origen).
          const pa = pos(ev.actor, t);
          const sub = { x0: pa.x + (cl.x0 + a.ox) * pa.s, y0: pa.y + (cl.y0 + a.oy) * pa.s, x1: pa.x + (cl.x1 + a.ox) * pa.s, y1: pa.y + (cl.y1 + a.oy) * pa.s };
          tomaCaja(t - 0.1, unir([sub, cajaMundo(ev.a, t + 1)]), dur || 1.1, 1.25);
          continue;
        }
      } else {
        a.api.evento({ t, tipo: verbo, cantidad: Number(ev.cantidad) || 1 });
        // Dirección: la cámara entra al detalle de los puntos que cambian (lo que se está diciendo).
        if ((verbo === 'marcar' || verbo === 'sumar' || verbo === 'restar') && cam !== 'fija') {
          const cl = a.api.cajaAccion(t, verbo, Number(ev.cantidad) || 1);
          if (cl) {
            const pa = pos(ev.actor, t);
            const w0 = { x0: pa.x + (cl.x0 + a.ox) * pa.s, y0: pa.y + (cl.y0 + a.oy) * pa.s, x1: pa.x + (cl.x1 + a.ox) * pa.s, y1: pa.y + (cl.y1 + a.oy) * pa.s };
            const cx = (w0.x0 + w0.x1) / 2;
            const cy = (w0.y0 + w0.y1) / 2;
            const hw = Math.max(170, (w0.x1 - w0.x0) / 2);
            const hh = Math.max(170, (w0.y1 - w0.y0) / 2);
            tomaCaja(t - 0.05, { x0: cx - hw, y0: cy - hh, x1: cx + hw, y1: cy + hh }, 0.65, 1.2);
            continue;
          }
        }
      }
    } else if (VERBOS_FILA.includes(verbo)) {
      exigir(a.api.cajaFila && a.api.cajaFila(ev.fila), `${ev.beat}: "${verbo}" necesita "fila" (id de una fila de la pantalla o documento "${ev.actor}").`);
      if (verbo === 'tocar') a.api.tocar(t, ev.fila);
      else if (verbo === 'cambiar') a.api.cambiar(t, dur || 1.0, ev.fila, ev.valor);
      else if (verbo === 'subrayar') a.api.subrayar(t, ev.fila);
      else a.api.mostrar(t, ev.fila);
      if (cam !== 'fija' && cam !== 'alejar') {
        // Dirección: la cámara se acerca a leer la fila (con el ancho completo de la pantalla).
        const cf = a.api.cajaFila(ev.fila);
        const pa = pos(ev.actor, t);
        const w0 = { x0: pa.x + (-a.w / 2) * pa.s, x1: pa.x + (a.w / 2) * pa.s, y0: pa.y + (cf.y0 + a.oy) * pa.s, y1: pa.y + (cf.y1 + a.oy) * pa.s };
        const cy = (w0.y0 + w0.y1) / 2;
        const hh = Math.max((w0.y1 - w0.y0) / 2, 210 * pa.s);
        tomaCaja(t - (verbo === 'tocar' ? 0.7 : 0.1), { x0: w0.x0, x1: w0.x1, y0: cy - hh, y1: cy + hh }, 0.8, 1.06, 0.55);
        continue;
      }
    } else if (verbo === 'crecer' || verbo === 'encoger') {
      const f = Number(ev.factor) || (verbo === 'crecer' ? 1.4 : 0.7);
      a.pista.a(t, dur || 0.8, { s: a.pista.finalEn(t).s * f }, ease.out);
    } else if (verbo === 'sacudir') {
      a.sacudidas.push(t);
    } else if (verbo === 'conectar') {
      exigir(actores[ev.a], `${ev.beat}: "conectar" necesita "a" con un actor existente.`);
      conexiones.push({ de: ev.actor, a: ev.a, t, texto: ev.texto || '', acento: ev.acento || 'lima', dur: dur || 0.7 });
      foco = [ev.actor, ev.a];
    } else if (verbo === 'resaltar') {
      a.pulsos.push(t);
    } else if (verbo === 'tachar') {
      if (ev.fila) {
        exigir(a.api.tacharFila && a.api.cajaFila(ev.fila), `${ev.beat}: "tachar" con "fila" necesita una fila existente de "${ev.actor}".`);
        a.api.tacharFila(t, ev.fila);
        continue;
      }
      a.tachas.push(t);
    } else if (verbo === 'accionar') {
      exigir(a.api.accionar, `${ev.beat}: "accionar" solo vale para objetos y personajes.`);
      a.api.accionar(t, dur || 1.2, ev);
      a.impactos.push(t);
    } else if (verbo === 'dibujar') {
      exigir(a.api.dibujar, `${ev.beat}: "dibujar" solo vale para linea_tiempo.`);
      // La punta nunca corre más rápido de lo que el ojo sigue (≤ VEL_PAN px/s en pantalla).
      const d = Math.max(dur || 2.4, Math.min(6, (a.api.largo * 0.95) / VEL_PAN));
      a.api.dibujar(t, d, ev.valor ?? null);
      if (cam !== 'fija') {
        tomas.push({ t, dur: 0.7, tipo: 'seguir', actor: ev.actor, hasta: t + d, escala: 1.25 });
        continue;
      }
    }

    // ---- cámara (anticipa la palabra para aterrizar EN la acción, nunca después)
    if (cam === 'fija') continue;
    const tc = Math.max(0, t - (verbo === 'aparecer' || verbo === 'transformar' ? 0.28 : 0.34));
    if (cam === 'alejar') {
      const vis = visiblesEn(t + 0.8).map((v) => v.nombre);
      tomaCaja(tc, unir(vis.map((n) => cajaMundo(n, t + 1))), dur || 0.85, 1.06, 0.18);
      inclinaciones.a(tc, dur || 0.7, { ang: 0 }, ease.inOut);
    } else if (cam === 'macro') {
      tomaCaja(tc, cajaMundo(ev.actor, t + 1), dur || 0.55, 0.62);
      inclinaciones.a(tc, dur || 0.55, { ang: 0 }, ease.inOut);
    } else if (cam === 'inclinada') {
      tomaCaja(tc, cajaMundo(ev.actor, t + 1), dur || 0.6, 0.92);
      nIncl += 1;
      inclinaciones.a(tc, dur || 0.6, { ang: nIncl % 2 ? -4.2 : 4.2 }, ease.inOut);
    } else if (cam === 'acercar') {
      tomaCaja(tc, cajaMundo(ev.actor, t + 1), dur || 0.65, 0.8);
      inclinaciones.a(tc, dur || 0.6, { ang: 0 }, ease.inOut);
    } else if (cam === 'seguir' && (verbo === 'mover' || verbo === 'viajar')) {
      tomaCaja(tc, unir(foco.filter((n) => actores[n]).map((n) => cajaMundo(n, t + (dur || 1)))), dur || 0.8, 1.1);
      inclinaciones.a(tc, dur || 0.7, { ang: 0 }, ease.inOut);
    } else {
      // auto: encuadra el foco. Acciones internas (contar, marcar...) no mueven la cámara si
      // el actor ya está cómodo en cuadro.
      const internas = ['contar', 'valor', 'marcar', 'sumar', 'restar', 'resaltar', 'tachar', 'accionar', 'reorganizar', 'sacudir', 'crecer', 'encoger'];
      const caja = unir(foco.filter((n) => actores[n] && actores[n].tAparece <= t + 0.01).map((n) => cajaMundo(n, t + 1)));
      if (internas.includes(verbo) && tomas.length) {
        const ult = tomas[tomas.length - 1];
        if (ult.tipo === 'caja' && ult.caja.x0 <= caja.x0 && ult.caja.x1 >= caja.x1 && ult.caja.y0 <= caja.y0 && ult.caja.y1 >= caja.y1) continue;
      }
      tomaCaja(tc, caja, verbo === 'aparecer' || verbo === 'transformar' ? 0.58 : 0.65, 1.08);
      inclinaciones.a(tc, 0.6, { ang: 0 }, ease.inOut);
    }
  }
  tomas.sort((p, q) => p.t - q.t);
  // Lo que se coloca `sobre` otro actor se pinta siempre encima (la tapa sobre la ranura).
  for (const n of new Set(eventos.filter((e) => e.hacer === 'aparecer' && e.sobre).map((e) => e.actor))) camaraG.appendChild(actores[n].g);

  // ---------- encuadre de una caja en la zona útil
  const encuadrar = (caja, margen, sMin = 0.18) => {
    const bw = Math.max(80, caja.x1 - caja.x0) * margen;
    const bh = Math.max(80, caja.y1 - caja.y0) * margen;
    // sMin: un actor muy largo (línea de tiempo) no obliga a alejarse hasta volverlo ilegible.
    const s = Math.max(sMin, Math.min(2.4, Math.min(zona.w / bw, zona.h / bh)));
    return { x: (caja.x0 + caja.x1) / 2, y: (caja.y0 + caja.y1) / 2, s };
  };

  // ---------- ritmo de cámara: velocidad legible + tiempo de lectura entre movimientos
  const destinoSeguir = (tm, t) => {
    const a = actores[tm.actor];
    const p = a.pista.finalEn(t);
    const lp = a.api.punta ? a.api.punta(Math.min(t, tm.hasta)) : [0, 0];
    return { x: p.x + (lp[0] + a.ox) * p.s + 120, y: p.y + (lp[1] + a.oy) * p.s, s: 0.95 * (tm.escala || 1) };
  };
  {
    const ritmadas = [];
    let previo = null;
    for (const tm of tomas) {
      if (previo && tm.t < previo.fin + LECTURA) {
        // Espera un poco para dejar leer; si la espera sería larga, la nueva toma redirige la
        // cámara desde donde va (continua, sin salto) y se queda en su palabra.
        const retraso = Math.min(previo.fin + LECTURA - tm.t, RETRASO_MAX);
        tm.t += retraso;
        if (tm.tipo === 'seguir') tm.hasta += retraso;
      }
      const dest = tm.tipo === 'caja' ? encuadrar(tm.caja, tm.margen, tm.sMin ?? 0.18) : destinoSeguir(tm, tm.t + tm.dur);
      if (previo) {
        const pan = Math.hypot(dest.x - previo.x, dest.y - previo.y) * Math.sqrt(dest.s * previo.s);
        const dz = Math.abs(Math.log(dest.s / previo.s));
        // La curva entrada/salida llega a ~1,9× la velocidad media en su centro: el límite es para el pico.
        tm.dur = Math.min(1.4, Math.max(tm.dur, (1.9 * pan) / VEL_PAN, (1.9 * dz) / VEL_ZOOM, 0.45));
      }
      ritmadas.push(tm);
      const fin = tm.tipo === 'seguir' ? Math.max(tm.t + tm.dur, tm.hasta) : tm.t + tm.dur;
      previo = { tm, ...(tm.tipo === 'seguir' ? destinoSeguir(tm, tm.hasta) : dest), fin };
    }
    tomas.length = 0;
    tomas.push(...ritmadas);
  }

  // ---------- respiración mínima: solo tapa huecos de cámara (la dirección debe llenarlos con
  // acciones; la partitura avisa). Es lenta y suave para no fingir contenido.
  const extra = [];
  for (let i = 0; i <= tomas.length; i += 1) {
    const prev = tomas[i - 1];
    let t0 = prev ? (prev.tipo === 'seguir' ? Math.max(prev.t + prev.dur, prev.hasta) : prev.t + prev.dur) : 0;
    const t1 = i < tomas.length ? tomas[i].t : tFinal;
    let paso = 0;
    while (t1 - t0 > MAX_SIN_CAMARA + 0.4) {
      t0 += Math.min(MAX_SIN_CAMARA - 0.2, (t1 - t0) / 2);
      extra.push({ t: t0, dur: 1.8, tipo: 'empuje', factor: paso % 2 === 0 ? 1.15 : 1 / 1.15 });
      paso += 1;
    }
  }
  tomas.push(...extra);
  tomas.sort((p, q) => p.t - q.t);

  // Estado de cámara: cada toma parte del estado real en su inicio (continuidad sin saltos).
  const memo = new Map();
  const objetivo = (k, t) => {
    const tm = tomas[k];
    if (tm.tipo === 'caja') return encuadrar(tm.caja, tm.margen, tm.sMin ?? 0.18);
    if (tm.tipo === 'seguir') {
      const a = actores[tm.actor];
      const p = a.pista.en(t);
      const lp = a.api.punta ? a.api.punta(Math.min(t, tm.hasta)) : [0, 0];
      // La punta en coordenadas de mundo; la cámara va un poco por delante (aire hacia donde avanza).
      const x = p.x + (lp[0] + a.ox) * p.s + 120;
      const y = p.y + (lp[1] + a.oy) * p.s;
      return { x, y, s: 0.95 * (tm.escala || 1) };
    }
    const prev = inicioToma(k);
    return { x: prev.x, y: prev.y, s: prev.s * tm.factor };
  };
  function camaraBruta(t) {
    let k = -1;
    for (let i = 0; i < tomas.length; i += 1) if (tomas[i].t <= t) k = i;
    if (k < 0) {
      const primera = tomas[0];
      return primera ? objetivo(0, t) : { x: 0, y: 0, s: 1 };
    }
    const ini = inicioToma(k);
    const fin = objetivo(k, t);
    const p = ease.inOut(lim((t - tomas[k].t) / tomas[k].dur));
    return { x: mezcla(ini.x, fin.x, p), y: mezcla(ini.y, fin.y, p), s: Math.exp(mezcla(Math.log(ini.s), Math.log(fin.s), p)) };
  }
  function inicioToma(k) {
    if (memo.has(k)) return memo.get(k);
    const v = k === 0 ? objetivo(0, tomas[0].t) : camaraBruta(tomas[k].t - 1e-4);
    memo.set(k, v);
    return v;
  }

  // ---------- trayectoria física: la cámara sigue el plan de tomas sin pasar nunca la
  // velocidad ni la aceleración que el ojo puede seguir (determinista: se integra una vez).
  const DT_CAM = 1 / 60;
  const tray = [];
  {
    let c = camaraBruta(0);
    let vx = 0;
    let vy = 0;
    let vz = 0;
    let prev = c;
    for (let i = 0; i * DT_CAM <= tFinal + 0.5; i += 1) {
      const t = i * DT_CAM;
      const g = camaraBruta(t + DT_CAM);
      const s0 = c.s;
      // Velocidad deseada (px de pantalla/s): la del plan + corrección del error acumulado.
      let wx = ((g.x - prev.x) / DT_CAM) * s0 + (g.x - c.x) * s0 * GANANCIA_CAM;
      let wy = ((g.y - prev.y) / DT_CAM) * s0 + (g.y - c.y) * s0 * GANANCIA_CAM;
      let wz = Math.log(g.s / prev.s) / DT_CAM + Math.log(g.s / c.s) * GANANCIA_CAM;
      prev = g;
      const m = Math.hypot(wx, wy);
      if (m > VEL_PAN_MAX) { wx *= VEL_PAN_MAX / m; wy *= VEL_PAN_MAX / m; }
      wz = Math.max(-VEL_ZOOM_MAX, Math.min(VEL_ZOOM_MAX, wz));
      const ax = wx - vx;
      const ay = wy - vy;
      const am = Math.hypot(ax, ay);
      const amax = ACEL_PAN_MAX * DT_CAM;
      if (am > amax) { vx += (ax * amax) / am; vy += (ay * amax) / am; } else { vx = wx; vy = wy; }
      vz += Math.max(-ACEL_ZOOM_MAX * DT_CAM, Math.min(ACEL_ZOOM_MAX * DT_CAM, wz - vz));
      c = { x: c.x + (vx * DT_CAM) / s0, y: c.y + (vy * DT_CAM) / s0, s: c.s * Math.exp(vz * DT_CAM) };
      tray.push(c);
    }
  }
  function camaraEn(t) {
    const f = Math.max(0, Math.min(tray.length - 1.001, t / DT_CAM));
    const i = Math.floor(f);
    const q = f - i;
    const a = tray[i];
    const b = tray[i + 1] || a;
    return { x: mezcla(a.x, b.x, q), y: mezcla(a.y, b.y, q), s: Math.exp(mezcla(Math.log(a.s), Math.log(b.s), q)) };
  }

  // ---------- campo de referencia (rejilla de puntos tenues en el mundo)
  const cajas = Object.values(actores).filter((a) => a.tAparece < Infinity).map((a) => cajaMundo(a.nombre, tFinal));
  const total = cajas.length ? unir(cajas) : { x0: -400, y0: -600, x1: 400, y1: 600 };
  const pasoCampo = 90;
  for (let x = Math.floor((total.x0 - 900) / pasoCampo) * pasoCampo; x <= total.x1 + 900; x += pasoCampo) {
    for (let y = Math.floor((total.y0 - 1400) / pasoCampo) * pasoCampo; y <= total.y1 + 1400; y += pasoCampo) {
      svgEl('circle', { cx: x, cy: y, r: 3.4, fill: '#3C4260' }, campo);
    }
  }

  // ---------- anillos de pulso y tachas (capa de efectos por actor)
  for (const a of Object.values(actores)) {
    a.fx = svgEl('g', {}, a.g);
    a.anillos = a.pulsos.map(() => {
      const gr = svgEl('g', { opacity: 0 }, a.fx);
      svgEl('circle', { cx: 0, cy: 0, r: 90, fill: 'none', stroke: LAB.tinta, 'stroke-width': 13 }, gr);
      svgEl('circle', { cx: 0, cy: 0, r: 90, fill: 'none', stroke: LAB.lima, 'stroke-width': 7 }, gr);
      return gr;
    });
    a.rayas = a.tachas.map(() => svgEl('line', { stroke: LAB.naranja, 'stroke-width': 12, 'stroke-linecap': 'round' }, a.fx));
  }

  // ---------- flechas de conexión (línea técnica + aro señalador blanco estilo mosca_2 / pez_2)
  for (const c of conexiones) {
    const col = acento(c.acento).base;
    c.g = svgEl('g', {}, capaConexiones);
    c.base = svgEl('path', { fill: 'none', stroke: col, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.35 }, c.g);
    c.flujo = svgEl('path', { fill: 'none', stroke: col, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '16 18' }, c.g);
    c.aroOrigen = svgEl('circle', { cx: 0, cy: 0, r: 16, fill: 'none', stroke: LAB.blanco, 'stroke-width': 4.5 }, c.g);
    c.punta = svgEl('path', { d: 'M 0 0 L -28 -14 L -28 14 Z', fill: col }, c.g);
    if (c.texto) {
      c.et = svgEl('g', {}, c.g);
      const fs = 34;
      const w = c.texto.length * fs * 0.6 + 36;
      svgEl('rect', { x: -w / 2, y: -fs, width: w, height: fs * 1.5, rx: 10, fill: LAB.noche, stroke: col, 'stroke-width': 3 }, c.et);
      textoSvg(c.et, R, c.texto, { y: fs * 0.2, fs, mono: true, color: LAB.blanco });
    }
  }
  /** Punto del borde de la caja del actor en la dirección (dx, dy). */
  const borde = (a, p, dx, dy) => {
    const hw = (a.w * p.s) / 2 + 26;
    const hh = (a.h * p.s) / 2 + 26;
    const k = Math.min(hw / Math.max(1e-6, Math.abs(dx)), hh / Math.max(1e-6, Math.abs(dy)));
    return [p.x + dx * k, p.y + dy * k];
  };

  // ---------- subtítulos por beat (capa de pantalla)
  const subs = {};
  if (conSubtitulos) {
    // Sombra de lectura detrás de la franja de subtítulos (el mundo sigue pasando por debajo).
    const sombraSvg = document.createElementNS(NS_SVG, 'svg');
    for (const [k, v] of Object.entries({ width: 720, height: 1280, viewBox: '0 0 720 1280' })) sombraSvg.setAttribute(k, String(v));
    Object.assign(sombraSvg.style, { position: 'absolute', left: '0px', top: '0px' });
    capaUI.appendChild(sombraSvg);
    const idSombra = nuevoId('sombrasub');
    const gr = svgEl('linearGradient', { id: idSombra, x1: 0, y1: 0, x2: 0, y2: 1 }, svgEl('defs', {}, sombraSvg));
    [[0, 0], [0.3, 0.56], [0.7, 0.56], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': LAB.noche, 'stop-opacity': a }, gr));
    const yMin = ZONAS_LAB.franjaSubtitulo.yMin - 32;
    const yMax = ZONAS_LAB.franjaSubtitulo.yMax + 32;
    svgEl('rect', { x: 0, y: yMin, width: 720, height: yMax - yMin, fill: `url(#${idSombra})` }, sombraSvg);
    for (const b of beatsInfo) {
      const capa = document.createElement('div');
      Object.assign(capa.style, { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', display: 'none' });
      capaUI.appendChild(capa);
      const eb = (escenas.beats || []).find((x) => x.id === b.id) || {};
      subs[b.id] = { capa, s: crearSubtitulosLab(capa, anclas?.[b.id], { enfasis: eb.enfasis || [] }) };
    }
  }

  return {
    raiz,
    render(tg, idBeat, tLocal) {
      raiz.style.display = 'block';
      fondo.actualizar?.(tg);
      const c = camaraEn(tg);
      // Adorno: respiración mínima + ángulo holandés suave si el plano usa `camara: "inclinada"`.
      const sR = c.s * (1 + 0.006 * Math.sin(tg * 0.9));
      const angCam = inclinaciones.en(tg).ang;
      camaraG.setAttribute('transform', `translate(${zona.cx} ${zona.cy}) rotate(${angCam.toFixed(2)}) scale(${sR.toFixed(4)}) translate(${(-c.x).toFixed(2)} ${(-c.y).toFixed(2)})`);
      // Parallax del campo: se mueve un poco menos que el mundo.
      campo.setAttribute('transform', `translate(${(c.x * 0.25).toFixed(1)} ${(c.y * 0.25).toFixed(1)})`);

      for (const a of Object.values(actores)) {
        if (tg < a.tAparece) {
          a.g.setAttribute('display', 'none');
          continue;
        }
        const p = a.pista.en(tg);
        if (p.o <= 0.003) {
          a.g.setAttribute('display', 'none');
          continue;
        }
        a.g.setAttribute('display', 'inline');
        // Entrada con peso: pequeño sobrepaso de escala.
        // `tamanoEstable`: cuenta la entrada vigente, no la última del video.
        if (escenas.tamanoEstable && a.entradas) a.entradaT = a.entradas.filter((x) => x <= tg).pop();
        const pe = a.entradaT !== undefined ? progresoEntrada(tg, a.entradaT, 0.45) : 1;
        const sEnt = a.entradaT !== undefined && pe < 1 ? 0.82 + 0.18 * ease.back(pe) : 1;
        const esObj = a.def.tipo === 'objeto';
        const sqEnt = a.entradaT !== undefined && pe < 1 && esObj ? Math.sin(pe * Math.PI) : 0;
        let sx = 0, dyFlota = 0, rot = 0, popImp = 1;
        if (esObj) {
          dyFlota = Math.sin(tg * 2.1 + a.fase) * 5.5;
          rot = Math.sin(tg * 1.35 + a.fase) * 2.6 + (1 - ease.out(pe)) * (a.fase % 2 > 1 ? 7 : -7);
        }
        for (const ti of a.impactos) {
          const q = (tg - ti) / 0.36;
          if (q > 0 && q < 1) {
            popImp += Math.sin(q * Math.PI) * 0.085;
            rot += Math.sin(q * Math.PI * 3) * 3.4 * (1 - q);
          }
        }
        for (const ts of a.sacudidas) {
          const q = (tg - ts) / 0.55;
          if (q >= 0 && q < 1) sx += Math.sin(q * Math.PI * 9) * 14 * (1 - q) * p.s;
        }
        const escX = p.s * sEnt * popImp * (1 + sqEnt * 0.08);
        const escY = p.s * sEnt * popImp * (1 - sqEnt * 0.06);
        a.g.setAttribute('transform', `translate(${(p.x + sx).toFixed(2)} ${(p.y + dyFlota).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${escX.toFixed(4)} ${escY.toFixed(4)})`);
        a.g.setAttribute('opacity', lim(p.o).toFixed(3));
        if (a.api.actualizar) {
          a.api.actualizar(tg, {
            anclas,
            idBeat,
            tLocal,
            aLocal: (dest) => {
              // Destino en coordenadas locales del contenido de `a` (incluye el centrado interno).
              const pd = actores[dest].pista.en(tg);
              return [(pd.x - p.x) / Math.max(0.01, p.s) - a.ox, (pd.y - p.y) / Math.max(0.01, p.s) - a.oy];
            },
          });
        }
        // Pulsos: aro de enfoque circular verde lima estilo Stupy Doo (pez_1)
        a.pulsos.forEach((tp, i) => {
          const q = lim((tg - tp) / 0.85);
          const an = a.anillos[i];
          if (tg < tp || q >= 1) {
            an.setAttribute('opacity', '0');
            return;
          }
          const rBase = Math.max(60, Math.min(a.w, a.h) * 0.42);
          const k = (rBase / 90) * (1.28 - 0.28 * ease.back(Math.min(1, q * 2.2)) + 0.14 * ease.out(q));
          const op = q < 0.18 ? q / 0.18 : 1 - (q - 0.18) / 0.82;
          an.setAttribute('transform', `scale(${k.toFixed(3)})`);
          an.setAttribute('opacity', lim(op).toFixed(3));
        });
        a.tachas.forEach((tt, i) => {
          const q = ease.out(lim((tg - tt) / 0.35));
          const ln = a.rayas[i];
          ln.setAttribute('x1', (-a.w / 2 - 20).toFixed(1));
          ln.setAttribute('y1', (a.h * 0.12).toFixed(1));
          ln.setAttribute('x2', (-a.w / 2 - 20 + (a.w + 40) * q).toFixed(1));
          ln.setAttribute('y2', (a.h * 0.12 - (a.h * 0.24) * q).toFixed(1));
          ln.setAttribute('opacity', tg >= tt ? '1' : '0');
        });
      }
      for (const c of conexiones) {
        const A = actores[c.de];
        const B = actores[c.a];
        const pa = A.pista.en(tg);
        const pb = B.pista.en(tg);
        const vivo = tg >= c.t && tg >= A.tAparece && tg >= B.tAparece && pa.o > 0.5 && pb.o > 0.5;
        c.g.setAttribute('display', vivo ? 'inline' : 'none');
        if (!vivo) continue;
        const L = Math.hypot(pb.x - pa.x, pb.y - pa.y) || 1;
        const dx = (pb.x - pa.x) / L;
        const dy = (pb.y - pa.y) / L;
        const [x0, y0] = borde(A, pa, dx, dy);
        const [x1, y1] = borde(B, pb, -dx, -dy);
        const q = ease.out(lim((tg - c.t) / c.dur));
        const xe = mezcla(x0, x1, q);
        const ye = mezcla(y0, y1, q);
        // Curva suave (no recta de diagrama técnico).
        const mx = (x0 + xe) / 2 - dy * 40;
        const my = (y0 + ye) / 2 + dx * 40;
        const d = `M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${xe.toFixed(1)} ${ye.toFixed(1)}`;
        c.base.setAttribute('d', d);
        c.flujo.setAttribute('d', d);
        c.flujo.setAttribute('stroke-dashoffset', (-(tg - c.t) * 90).toFixed(1));
        c.aroOrigen.setAttribute('cx', x0.toFixed(1));
        c.aroOrigen.setAttribute('cy', y0.toFixed(1));
        const ang = (Math.atan2(ye - my, xe - mx) * 180) / Math.PI;
        c.punta.setAttribute('transform', `translate(${xe.toFixed(1)} ${ye.toFixed(1)}) rotate(${ang.toFixed(1)})`);
        if (c.et) {
          // Etiqueta por encima de la flecha (no sobre los actores que une).
          c.et.setAttribute('transform', `translate(${((x0 + x1) / 2).toFixed(1)} ${(Math.min(y0, y1) - 70).toFixed(1)})`);
          c.et.setAttribute('opacity', lim((tg - c.t - c.dur * 0.6) / 0.3).toFixed(2));
        }
      }
      for (const [id, sb] of Object.entries(subs)) {
        const activo = id === idBeat;
        sb.capa.style.display = activo ? 'block' : 'none';
        if (activo) sb.s.poner(tLocal);
      }
      R.pasar();
    },
    _tomas: tomas,
    _eventos: eventos,
  };
}

/* ------------------------------------------------------------------ beats */

/**
 * Construye los beats de un escenas.json versión "escenas/2" (plano secuencia).
 * Todos los beats comparten un único mundo: cada beat solo le pasa su tiempo global.
 */
/** `foto` de escenas.json (motor/fotografias.js): arriba del todo vale para el video; en un beat, desde ahí. */
export function fotoDeEscenas(escenas, id) {
  const foto = escenas.beats.find((b) => b.id === id)?.foto ?? (escenas.beats[0].id === id ? escenas.foto : undefined);
  return foto === undefined ? {} : { foto };
}

export function construirBeatsDirector(escenas, anclas = null) {
  exigir(escenas && escenas.motor === 'laboratorio2d', 'el motor debe ser "laboratorio2d".');
  exigir(Array.isArray(escenas.beats) && escenas.beats.length, 'escenas.beats vacío.');
  exigir(escenas.actores && typeof escenas.actores === 'object', 'falta "actores".');
  for (const [n, d] of Object.entries(escenas.actores)) exigir(ACTORES_DIRECTOR[d?.tipo], `actor "${n}" con tipo inválido.`);
  let inicio = 0;
  const beatsInfo = escenas.beats.map((b) => {
    const dur = Number(anclas?.[b.id]?.duracion) || Number(b.duracion) || 6;
    const info = { id: b.id, inicio, duracion: dur };
    inicio += dur;
    return info;
  });
  let mundo = null;
  return beatsInfo.map((info) => ({
    id: info.id,
    duracion: info.duracion,
    papel2d: true,
    _declarativo: true,
    _versionLab: VERSION_DIRECTOR,
    _planoSecuencia: true,
    ...fotoDeEscenas(escenas, info.id),
    actualizar(ctx, tLocal) {
      if (!mundo) mundo = crearMundo(escenas, anclas, beatsInfo);
      // Tiempo global coherente con el audio aunque el beat se sincronice con tiempos reales.
      const tg = info.inicio + tLocal;
      mundo.render(tg, info.id, tLocal);
    },
  }));
}

export { FORMAS_PUNTOS };
