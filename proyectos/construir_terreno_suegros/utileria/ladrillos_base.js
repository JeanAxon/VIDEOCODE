// ladrillos_base.js — base visual de «Los ladrillos sin nombre» (construir_terreno_suegros).
// Paleta oficial, tiempos reales de cada beat, fondos de obra, tabla de transiciones y utilidades
// deterministas para los 22 beats en Papel 2D Cinético (@libreria/papel2d).
// Todo depende únicamente de `t` (segundos): prohibido Math.random / Date.now / performance.now.
import {
  objeto,
  crearPegatina,
  crearParticulas,
  crearAnillo,
  crearRayas,
  hash01,
  mezclaColor,
  FUENTE,
  ease,
  tramo,
  mezcla,
  componerBeatPapel2D,
} from '@libreria/papel2d/index.js';
import guion from '../guion.json';
import { ANCLAS } from './anclasPalabras.js';

/** Paleta oficial del proyecto (PLAN_MAESTRO §3.1) + apoyos de escena. */
export const C = {
  planoOscuro: '#102033',
  cremaPlano: '#F5EFE4',
  arenaTrampa: '#FBE7DE',
  salmonAlerta: '#F7CFC5',
  grisCemento: '#E4E8EE',
  celesteMapa: '#DDF0FB',
  mentaSolucion: '#D6F5E3',
  cremaDorado: '#FFF3D1',
  terracota: '#D95338',
  rojo: '#E5372B',
  amarillo: '#FFD23F',
  verde: '#12B45C',
  azulLey: '#1D4E89',
  dorado: '#E0A43B',
  tinta: '#14161A',
  blanco: '#FFFFFF',
  cesped: '#7CC46A',
  tierra: '#C9A26B',
  techo: '#B8402A',
  cemento: '#D9DEE7',
  vidrio: '#BFE3F7',
  piel: '#F2C9A0',
  metal: '#B9C0CB',
  doradoClaro: '#F6D27A',
};

const K = C.tinta;

// ───────────────────────── Tiempos reales (deducidos del guion y las anclas; no se editan a mano) ─────────────────────────

const BEATS = guion.beats || [];
export const GUIA = Object.fromEntries(BEATS.map((b, i) => [i + 1, b]));
/** Segundo real en que se dice la palabra bomba de cada beat (faster_whisper). */
export const T_BOMBA = Object.fromEntries(
  BEATS.map((b, i) => {
    const A = ANCLAS[b.id] || {};
    const dur = Number.isFinite(A.duracion) ? A.duracion : 4;
    const tb = Number.isFinite(A.tBomba) ? A.tBomba : Number((dur * 0.4).toFixed(3));
    return [i + 1, Number.isFinite(tb) ? tb : 1.2];
  })
);
export const DURACION = Object.fromEntries(BEATS.map((b, i) => [i + 1, ANCLAS[b.id]?.duracion]));

/** Color de acento del titular y de la etiqueta bomba por acto. */
export const ACTOS = {
  Gancho: { acento: C.azulLey, bomba: C.amarillo, bombaTexto: C.tinta },
  'La Trampa': { acento: C.rojo, bomba: C.rojo, bombaTexto: C.blanco },
  'Daño Oculto': { acento: C.rojo, bomba: C.tinta, bombaTexto: C.amarillo },
  'Por País': { acento: C.azulLey, bomba: C.azulLey, bombaTexto: C.blanco },
  Solución: { acento: C.verde, bomba: C.verde, bombaTexto: C.tinta },
  'Cierre Práctico': { acento: C.dorado, bomba: C.dorado, bombaTexto: C.tinta },
  'Cierre + Loop': { acento: C.amarillo, bomba: C.amarillo, bombaTexto: C.tinta },
};

/** Palabra que se ilumina dentro del titular de cada beat (PLAN_MAESTRO §2, «Acento titular»). */
export const ACENTO_TITULAR = {
  1: 'SUEGROS', 2: 'LEY', 3: 'TRES', 4: 'FACTURAS', 5: 'ACCESIÓN', 6: 'BASTAN', 7: 'SEPARAN', 8: 'PELEAR',
  9: 'HERENCIA', 10: 'DERECHO', 11: 'DEUDAS', 12: 'PRESTADO', 13: 'PAÍS', 14: 'MÉXICO', 15: 'DEED',
  16: 'INSCRITO', 17: 'PAPEL', 18: 'SUPERFICIE', 19: 'CONSTRUISTE', 20: 'CLARAS', 21: 'FIRMA', 22: 'PLEITO',
};

/** Fondo de cada beat (PLAN_MAESTRO §3.1): oscurece por acto hasta la solución menta. */
export const FONDO_BEAT = {
  1: C.planoOscuro, 2: C.cremaPlano, 3: C.cremaPlano, 4: C.cremaPlano,
  5: C.arenaTrampa, 6: C.arenaTrampa, 7: C.salmonAlerta, 8: C.salmonAlerta,
  9: C.grisCemento, 10: C.grisCemento, 11: C.grisCemento, 12: C.planoOscuro,
  13: C.celesteMapa, 14: C.celesteMapa, 15: C.celesteMapa, 16: C.celesteMapa,
  17: C.mentaSolucion, 18: C.mentaSolucion, 19: C.cremaDorado, 20: C.cremaDorado,
  21: C.cremaPlano, 22: C.planoOscuro,
};

/** Transición en la frontera `n → n+1` (PLAN_MAESTRO §3.2): sin X5 y sin repetir tipo. */
export const TRANSICIONES = {
  1: { tipo: 'X1', color: C.terracota, dir: 'der' },
  2: { tipo: 'X2', color: C.blanco },
  3: { tipo: 'X3', color: C.amarillo },
  4: { tipo: 'X4', color: C.rojo },
  5: { tipo: 'X1', color: C.tinta, dir: 'izq' },
  6: { tipo: 'X2', color: C.rojo },
  7: { tipo: 'X3', color: C.tinta },
  8: { tipo: 'X4', color: C.blanco },
  9: { tipo: 'X1', color: C.azulLey, dir: 'der' },
  10: { tipo: 'X2', color: C.rojo },
  11: { tipo: 'X3', color: C.planoOscuro },
  12: { tipo: 'X1', color: C.celesteMapa, dir: 'izq' },
  13: { tipo: 'X2', color: C.blanco },
  14: { tipo: 'X3', color: C.azulLey },
  15: { tipo: 'X4', color: C.verde },
  16: { tipo: 'X1', color: C.mentaSolucion, dir: 'der' },
  17: { tipo: 'X2', color: C.dorado },
  18: { tipo: 'X3', color: C.verde },
  19: { tipo: 'X1', color: C.cremaDorado, dir: 'izq' },
  20: { tipo: 'X4', color: C.blanco },
  21: { tipo: 'X2', color: C.planoOscuro },
};

/** Par entra/sale del beat `n`: el 1 abre con iris desde el encuadre de portada y el 22 no sale (loop). */
export function transicionDe(n) {
  return {
    entra: n === 1 ? { tipo: 'X6_INICIAL', foco: [360, 540] } : TRANSICIONES[n - 1],
    sale: TRANSICIONES[n] || null,
  };
}

// ───────────────────────── Utilidades de tiempo ─────────────────────────

export const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

/** Respiración suave: 1 + amplitud · seno de periodo en segundos. */
export const latido = (t, { amplitud = 0.025, periodo = 1.7, fase = 0 } = {}) =>
  1 + amplitud * Math.sin((t / periodo) * Math.PI * 2 + fase);

/** Temblor decreciente después de un golpe; vale 0 antes de `t0` y al terminar. */
export function temblor(t, t0, { dur = 0.34, amp = 6 } = {}) {
  if (t < t0 || t > t0 + dur) return { x: 0, y: 0, r: 0 };
  const k = (t - t0) / dur;
  const c = (1 - k) * (1 - k);
  return {
    x: Math.sin(k * 46) * amp * c,
    y: Math.cos(k * 38) * amp * 0.7 * c,
    r: Math.sin(k * 40) * amp * 0.5 * c,
  };
}

/** Posición de un punto (cx, cy) girado `theta` rad alrededor de (px, py) y desplazado (dx, dy). */
export function girarSobre(cx, cy, px, py, theta, dx = 0, dy = 0) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return {
    x: px + (cx - px) * c - (cy - py) * s + dx,
    y: py + (cx - px) * s + (cy - py) * c + dy,
  };
}

/**
 * Inicios reales de frases del beat leídos de las anclas de faster_whisper, para sincronizar
 * eventos a mitad de beat con la voz. `mapa = { clave: [frase, respaldoEnSegundos] }`.
 */
export function tiemposDe(sincro, mapa) {
  const out = {};
  for (const [clave, [frase, respaldo]] of Object.entries(mapa)) {
    const hallada = sincro.palabra(frase);
    out[clave] = hallada && hallada.encontrada ? hallada.t0 : respaldo;
  }
  return out;
}

// ───────────────────────── Piezas SVG ─────────────────────────

/** Envuelve un nodo SVG para moverlo por su centro local (cx, cy) con la firma de `objeto`. */
export function pieza(nodo, cx, cy) {
  if (!nodo) throw new Error(`pieza(): nodo SVG inexistente (cx=${cx}, cy=${cy})`);
  return {
    nodo,
    cx,
    cy,
    poner({ x = cx, y = cy, s = 1, sx = null, sy = null, r = 0, op = 1 } = {}) {
      const ex = sx === null ? s : sx;
      const ey = sy === null ? s : sy;
      nodo.setAttribute('opacity', clamp01(op).toFixed(3));
      nodo.setAttribute(
        'transform',
        `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${ex.toFixed(4)} ${ey.toFixed(4)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`
      );
    },
  };
}

const g = (p, inner, attrs = '') => `<g data-p="${p}" ${attrs}>${inner}</g>`;
const attrsDe = ({ trazo = 4, stroke = K, p = '', extra = '' }) =>
  `${p ? `data-p="${p}" ` : ''}stroke="${stroke}" stroke-width="${trazo}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

export const rect = (x, y, w, h, fill, o = {}) =>
  `<rect ${attrsDe(o)} x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 6}" fill="${fill}"/>`;
export const circ = (cx, cy, r, fill, o = {}) => `<circle ${attrsDe(o)} cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
export const elipse = (cx, cy, rx, ry, fill, o = {}) =>
  `<ellipse ${attrsDe(o)} cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
export const path = (d, fill, o = {}) => `<path ${attrsDe(o)} d="${d}" fill="${fill}"/>`;
export const poligono = (puntos, fill, o = {}) =>
  path(`M${puntos.map((pt) => pt.join(' ')).join(' L')} Z`, fill, o);
export const linea = (x1, y1, x2, y2, color = K, { ancho = 4, p = '', extra = '' } = {}) =>
  `<line ${p ? `data-p="${p}" ` : ''}x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" fill="none" ${extra}/>`;
export const texto = (x, y, t, { fs = 22, color = K, ancla = 'middle', peso = 900, p = '', extra = '' } = {}) =>
  `<text ${p ? `data-p="${p}" ` : ''}x="${x}" y="${y}" text-anchor="${ancla}" font-family='${FUENTE}' font-weight="${peso}" font-size="${fs}" fill="${color}" letter-spacing="0.4" ${extra}>${t}</text>`;
export { g as grupo };

/** Objeto-SVG posicionable por su centro en una capa (igual que `objeto` de la librería). */
export function svgObj(padre, w, h, interior, { sombra = 8, colorSombra = K } = {}) {
  const base = objeto(
    padre,
    `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible">${interior}</svg>`,
    w,
    h,
    { sombra, colorSombra }
  );
  base.svg = base.el.querySelector('svg');
  base.q = (sel) => base.svg.querySelector(sel);
  base.qa = (sel) => [...base.svg.querySelectorAll(sel)];
  return base;
}

/** Toma como piezas los grupos `[data-p]` de un SVG usando el centro de cada uno. */
export function piezas(svg, mapa) {
  const out = {};
  for (const [nombre, [cx, cy]] of Object.entries(mapa)) out[nombre] = pieza(svg.q(`[data-p="${nombre}"]`), cx, cy);
  return out;
}

let contadorId = 0;
/** Identificador único y determinista para `<defs>` (evita colisiones entre instancias de un prop). */
export const nuevoId = (prefijo) => `${prefijo}${(contadorId += 1)}`;

// ───────────────────────── Efectos de impacto y ambiente ─────────────────────────

/** Destello de pantalla que nace en `t0` y se apaga solo. */
export function crearFlash(padre, color = C.blanco) {
  const o = objeto(padre, `<div style="width:100%;height:100%;background:${color}"></div>`, 720, 1280, { sombra: 0 });
  return {
    poner(t, t0, { dur = 0.24, max = 0.82 } = {}) {
      const dt = t - t0;
      o.poner({ x: 360, y: 640, op: dt < 0 || dt > dur ? 0 : max * (1 - dt / dur) ** 1.6 });
    },
  };
}

/** Velo de color a pantalla completa para oscurecer o teñir una escena de forma progresiva. */
export function crearVelo(padre, color = K) {
  const o = objeto(padre, `<div style="width:100%;height:100%;background:${color}"></div>`, 720, 1280, { sombra: 0 });
  return { poner: ({ op = 0 } = {}) => o.poner({ x: 360, y: 640, op }) };
}

/** Rayas + anillo de choque + chispas disparados juntos sobre una palabra. */
export function crearImpacto(padre, { color = K, chispas = [C.amarillo, K, C.blanco], n = 12 } = {}) {
  const rayas = crearRayas(padre, { cantidad: 10, color, grosor: 6 });
  const anillo = crearAnillo(padre, { color, grosor: 7 });
  const particulas = crearParticulas(padre, n, 'chispa', { colores: chispas });
  return {
    golpear(t, t0, { x = 360, y = 600, radio = 240, vel = [260, 640], ang = [-Math.PI, Math.PI], vida = 0.5, semilla = 1, escala = 1 } = {}) {
      rayas.poner(t, t0 - 2 / 30, { x, y, r0: radio * 0.5, r1: radio, largo: 34, dur: 8 / 30, col: color });
      anillo.poner(t, t0, { x, y, r0: 46, r1: radio * 1.1, dur: 11 / 30, col: color });
      particulas.poner(t, t0, { origen: { x, y }, vel, ang, vida, semilla, escala });
    },
  };
}

/** Partículas ambientales continuas (polvo, chispas, pétalos): posición pura de `t`. */
export function crearMotas(padre, n = 10, { colores = [C.dorado], forma = 'cuadro', tam = 8, zona = { x0: 60, x1: 660, y0: 350, y1: 840 }, vel = 26, dir = -1, osc = 16, semilla = 1, giro = 40 } = {}) {
  const dib = (col) => {
    if (forma === 'circulo') return `<circle r="${tam / 2}" fill="${col}"/>`;
    if (forma === 'papel') return `<rect x="${-tam * 0.7}" y="${-tam * 0.42}" width="${tam * 1.4}" height="${tam * 0.84}" rx="2" fill="${col}"/>`;
    if (forma === 'gota') return `<rect x="-2" y="${-tam}" width="4" height="${tam * 2}" rx="2" fill="${col}"/>`;
    return `<rect x="${-tam / 2}" y="${-tam / 2}" width="${tam}" height="${tam}" rx="${tam / 4}" fill="${col}"/>`;
  };
  const interior = Array.from({ length: n }, (_, i) => `<g data-m="${i}">${dib(colores[i % colores.length])}</g>`).join('');
  const o = svgObj(padre, 720, 1280, interior, { sombra: 0 });
  const nodos = o.qa('[data-m]');
  const alto = zona.y1 - zona.y0;
  return {
    poner(t, { op = 1 } = {}) {
      if (op <= 0.002) return o.poner({ op: 0 });
      nodos.forEach((nodo, i) => {
        const h1 = hash01(semilla + i * 13 + 1);
        const h2 = hash01(semilla + i * 13 + 5);
        const h3 = hash01(semilla + i * 13 + 11);
        const avance = (((h2 + (dir * t * vel) / alto) % 1) + 1) % 1;
        const y = dir < 0 ? zona.y1 - avance * alto : zona.y0 + avance * alto;
        const x = zona.x0 + h1 * (zona.x1 - zona.x0) + Math.sin(t * 1.3 + h3 * 6.283) * osc;
        const parpadeo = 0.55 + 0.45 * Math.sin(t * 2.2 * (0.6 + h3) + h1 * 20);
        nodo.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(t * giro * (h3 - 0.5)).toFixed(1)})`);
        nodo.setAttribute('opacity', (op * parpadeo).toFixed(3));
      });
      o.poner({ x: 360, y: 640, op: 1 });
    },
  };
}

// ───────────────────────── Fondos de obra (4 capas con parallax) ─────────────────────────

/**
 * Puebla las capas de fondo de un beat: cuadrícula de plano arquitectónico (`fondo`), silueta de
 * barrio y franja de suelo (`medio`) y motas de polvo (`frente`). Devuelve `{ actualizar(t) }`.
 */
export function poblarFondoObra(capas, opciones = {}) {
  const { tono = 'claro', rejilla = true, barrio = true, suelo = true, rayos = null, motas = null, ySuelo = 806 } = opciones;
  const oscuro = tono === 'oscuro';
  const paleta = oscuro
    ? { menor: 'rgba(255,255,255,0.09)', mayor: 'rgba(255,255,255,0.20)', cesped: '#2F6B4F', tierra: '#1B2C3E', piedra: '#26394D', casa: '#1A2A3B', ventana: '#F6D27A' }
    : { menor: 'rgba(29,78,137,0.12)', mayor: 'rgba(29,78,137,0.22)', cesped: C.cesped, tierra: C.tierra, piedra: '#B08C58', casa: '#D9CDBB', ventana: C.blanco };
  const api = { rejilla: null, suelo: null, barrio: null, rayos: null, motas: null };

  if (rejilla) {
    const id = nuevoId('rejilla');
    api.rejilla = svgObj(
      capas.fondo,
      820,
      1400,
      `<defs><pattern id="${id}" width="200" height="200" patternUnits="userSpaceOnUse">` +
        path('M40 0V200M80 0V200M120 0V200M160 0V200M0 40H200M0 80H200M0 120H200M0 160H200', 'none', { trazo: 1.5, stroke: paleta.menor }) +
        path('M0 0H200V200H0Z', 'none', { trazo: 2.5, stroke: paleta.mayor }) +
        `</pattern></defs><rect width="820" height="1400" fill="url(#${id})"/>`,
      { sombra: 0 }
    );
  }

  if (rayos) {
    const { color = C.blanco, cantidad = 14, alfa = 0.22 } = rayos;
    let tri = '';
    for (let i = 0; i < cantidad; i += 1) {
      const a0 = (i / cantidad) * Math.PI * 2;
      const a1 = a0 + Math.PI / cantidad;
      tri += poligono([[450, 450], [450 + Math.cos(a0) * 720, 450 + Math.sin(a0) * 720], [450 + Math.cos(a1) * 720, 450 + Math.sin(a1) * 720]], color, { trazo: 0, extra: `fill-opacity="${alfa}"` });
    }
    api.rayos = svgObj(capas.fondo, 900, 900, `<g data-p="rayos">${tri}</g>`, { sombra: 0 });
    api.P_rayos = pieza(api.rayos.q('[data-p="rayos"]'), 450, 450);
  }

  if (suelo) {
    const piedras = Array.from({ length: 9 }, (_, i) => {
      const x = 30 + hash01(i * 7 + 3) * 720;
      const y = 48 + hash01(i * 11 + 5) * 100;
      return elipse(x, y, 9 + hash01(i * 5) * 8, 6 + hash01(i * 3) * 4, paleta.piedra, { trazo: 0 });
    }).join('');
    const raices = Array.from({ length: 7 }, (_, i) => {
      const x = 70 + i * 105 + hash01(i * 9 + 2) * 30;
      return path(`M${x} 26 q-8 22 6 40 q10 16 -2 34`, 'none', { trazo: 3, stroke: paleta.tierra === C.tierra ? '#A98452' : '#0B1520' });
    }).join('');
    // Césped ondulado: un tramo de 40 px repetido a lo ancho (el último tramo sobresale y se recorta).
    const ondas = `M0 14 q20 -14 40 0${' t40 0'.repeat(19)} V26 H0 Z`;
    api.suelo = svgObj(
      capas.medio,
      780,
      170,
      path(ondas, paleta.cesped) +
        rect(0, 24, 780, 146, paleta.tierra, { rx: 0 }) +
        piedras +
        raices,
      { sombra: 0 }
    );
  }

  if (barrio) {
    const casas = [
      [-10, 60, 96, 118], [100, 96, 80, 82], [196, 44, 104, 134], [318, 84, 76, 94], [408, 58, 100, 120], [524, 100, 84, 78], [622, 50, 108, 128],
    ];
    let dib = '';
    casas.forEach(([x, y, w, h], i) => {
      dib += poligono([[x - 10, y + 10], [x + w / 2, y - 34], [x + w + 10, y + 10]], paleta.casa, { trazo: 0 });
      dib += rect(x, y + 6, w, h, paleta.casa, { rx: 0, trazo: 0 });
      for (let vx = 0; vx < 2; vx += 1) {
        dib += `<rect x="${x + 14 + vx * (w / 2)}" y="${y + 30}" width="${w / 5}" height="26" rx="3" fill="${paleta.ventana}" data-v="${i * 2 + vx}" opacity="0.35"/>`;
      }
    });
    api.barrio = svgObj(capas.medio, 780, 190, dib, { sombra: 0 });
    api.ventanas = api.barrio.qa('[data-v]');
  }

  if (motas) api.motas = crearMotas(capas.frente, motas.n ?? 10, motas);

  return {
    ...api,
    actualizar(t, { op = 1 } = {}) {
      api.rejilla?.poner({ x: 360 + 14 * Math.sin(t * 0.11), y: 640 - ((t * 4) % 40), op });
      api.suelo?.poner({ x: 360, y: ySuelo + 85, op });
      api.barrio?.poner({ x: 360, y: ySuelo - 92, op });
      if (api.rayos) {
        api.rayos.poner({ x: 360, y: 610, op });
        api.P_rayos.poner({ r: t * 5 });
      }
      // En escenas oscuras las ventanas del barrio se encienden y se apagan; de día quedan fijas.
      api.ventanas?.forEach((v, i) => {
        const parpadeo = oscuro ? 0.45 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 1.9)) : 0.3;
        v.setAttribute('opacity', (op * parpadeo).toFixed(3));
      });
      api.motas?.poner(t, { op });
    },
  };
}

// ───────────────────────── Compositor del proyecto ─────────────────────────

/**
 * Compone un beat del proyecto con la paleta, el titular, la etiqueta bomba, la transición y la
 * cámara ya resueltos a partir del guion y de los tiempos reales. El beat solo define su escena.
 * `render(o, t, ctx)` recibe `t` en SEGUNDOS (0 → duración real del beat).
 */
export function beatLadrillo(numero, { construir, render, fondo = null, titular = {}, bomba = {}, subtitulos = true, camara = {}, transicion = null, semilla = 1 } = {}) {
  const n = Number(numero);
  const guia = GUIA[n];
  if (!guia) throw new Error(`beatLadrillo(): no existe el beat ${n} en guion.json`);
  const acto = ACTOS[guia.acto] || {};
  const tBomba = T_BOMBA[n];
  const colorFondo = fondo || FONDO_BEAT[n];
  const oscuro = [C.planoOscuro].includes(colorFondo);

  return componerBeatPapel2D({
    numero: n,
    id: guia.id,
    anclas: ANCLAS,
    semilla,
    fondo: colorFondo,
    titular: {
      texto: guia.titularSugerido,
      palabraAcento: ACENTO_TITULAR[n],
      colorAcento: acto.acento,
      ...(oscuro ? { relleno: C.blanco, trazoColor: C.tinta } : {}),
      ...titular,
    },
    bomba: { texto: guia.bomba, fondo: acto.bomba, color: acto.bombaTexto, extrusion: true, ...bomba },
    subtitulos,
    // La cámara recibe `palabra(frase, respaldo)`: inicio real de una frase del beat según las anclas.
    camara: (t, ctx) => ({
      zoom: [1.0, 1.045],
      rot: [n % 2 ? -0.25 : 0.25, n % 2 ? 0.25 : -0.25],
      punch: [{ t: tBomba, amp: 0.07 }],
      ...(typeof camara === 'function'
        ? camara(t, {
            ...ctx,
            palabra: (frase, respaldo) => {
              const hallada = ctx.sincro.palabra(frase);
              return hallada && hallada.encontrada ? hallada.t0 : respaldo;
            },
          })
        : camara),
    }),
    transicion: transicion || transicionDe(n),
    construir,
    render,
  });
}

export { crearPegatina, crearParticulas, crearAnillo, crearRayas, hash01, mezclaColor, ease, tramo, mezcla };
