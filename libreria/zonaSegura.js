// Fuente única de zona segura (720x1280), auto-ajuste tipográfico y anti-solape determinista.
// Sin dependencias de proyectos ni APIs no deterministas (prohibido Math.random / Date.now / performance.now).
import { ANCHO_BASE, ALTO_BASE } from '@motor/escenaBase.js';

const ANCHO_LIENZO = ANCHO_BASE || 720;
const ALTO_LIENZO = ALTO_BASE || 1280;

/**
 * Bandas seguras oficiales para formato vertical 9:16 (720×1280, Shorts/Reels).
 * Zona prohibida UI Shorts: x > 674 o y > 980.
 */
export const ZONA_SEGURA = Object.freeze({
  lienzo: Object.freeze({ ancho: ANCHO_LIENZO, alto: ALTO_LIENZO }),
  prohibidoShorts: Object.freeze({ xMin: 674, yMin: 980 }),
  titular: Object.freeze({ xMin: 48, xMax: 672, yMin: 64, yMax: 236, anchoMax: 624, altoMax: 172 }),
  bomba: Object.freeze({ xMin: 48, xMax: 672, yMin: 240, yMax: 340, anchoMax: 624, altoMax: 100 }),
  heroe: Object.freeze({ xMin: 36, xMax: 674, yMin: 290, yMax: 856, anchoMax: 638, altoMax: 566 }),
  etiquetas3D: Object.freeze({ xMin: 110, xMax: 560, yMin: 340, yMax: 900, anchoMax: 450, altoMax: 560 }),
  subtitulos: Object.freeze({ xMin: 48, xMax: 672, yMin: 872, yMax: 960, anchoMax: 624, altoMax: 88 }),
});

const MAX_ALERTAS_LAYOUT = 200;
const clavesAlertasRegistradas = new Set();

function numeroSeguro(valor, respaldo = 0) {
  const n = Number(valor);
  return Number.isFinite(n) ? n : respaldo;
}

function acotar(valor, minimo, maximo) {
  if (maximo < minimo) return (minimo + maximo) * 0.5;
  return Math.max(minimo, Math.min(maximo, valor));
}

function resolverBanda(banda) {
  if (banda && typeof banda === 'object' && Number.isFinite(banda.xMin) && Number.isFinite(banda.yMin)) {
    const xMax = Math.min(ZONA_SEGURA.prohibidoShorts.xMin, numeroSeguro(banda.xMax, ZONA_SEGURA.prohibidoShorts.xMin));
    const yMax = Math.min(ZONA_SEGURA.prohibidoShorts.yMin, numeroSeguro(banda.yMax, ZONA_SEGURA.prohibidoShorts.yMin));
    const xMin = Math.max(0, numeroSeguro(banda.xMin, 0));
    const yMin = Math.max(0, numeroSeguro(banda.yMin, 0));
    return {
      nombre: banda.nombre || 'personalizada',
      xMin,
      xMax,
      yMin,
      yMax,
      anchoMax: Math.max(1, xMax - xMin),
      altoMax: Math.max(1, yMax - yMin),
    };
  }
  const clave = typeof banda === 'string' && ZONA_SEGURA[banda] && ZONA_SEGURA[banda].xMin !== undefined ? banda : 'heroe';
  return { nombre: clave, ...ZONA_SEGURA[clave] };
}

function registrarAlertaLayout(alerta) {
  if (typeof window === 'undefined') return;
  if (!Array.isArray(window.__VIDEOCODE_ALERTAS_LAYOUT__)) {
    window.__VIDEOCODE_ALERTAS_LAYOUT__ = [];
    clavesAlertasRegistradas.clear();
  }
  const lista = window.__VIDEOCODE_ALERTAS_LAYOUT__;
  if (lista.length === 0 && clavesAlertasRegistradas.size > 0) {
    clavesAlertasRegistradas.clear();
  }
  if (lista.length >= MAX_ALERTAS_LAYOUT) return;
  const firma = `${alerta.banda}|${alerta.tipo}|${alerta.clave || ''}|${Math.round(alerta.originalX)}|${Math.round(alerta.originalY)}`;
  if (clavesAlertasRegistradas.has(firma)) return;
  clavesAlertasRegistradas.add(firma);
  lista.push(alerta);
}

/**
 * Valida y acota una caja 2D de forma determinista contra la banda segura indicada.
 * Nunca lanza error si `window` no existe; registra correcciones en `window.__VIDEOCODE_ALERTAS_LAYOUT__`.
 *
 * @param {object} [opciones={}]
 * @returns {{ ok: boolean, x: number, y: number, escalaSugerida: number, alertas: string[] }}
 */
export function validarCajaSegura({
  x = 360,
  y = 560,
  ancho = 0,
  alto = 0,
  banda = 'heroe',
  ancla = 'centro',
  clave = '',
} = {}) {
  const b = resolverBanda(banda);
  const xOrig = numeroSeguro(x, (b.xMin + b.xMax) * 0.5);
  const yOrig = numeroSeguro(y, (b.yMin + b.yMax) * 0.5);
  const wOrig = Math.max(0, numeroSeguro(ancho, 0));
  const hOrig = Math.max(0, numeroSeguro(alto, 0));

  const alertas = [];
  let escalaSugerida = 1;

  if (wOrig > b.anchoMax && wOrig > 0) {
    escalaSugerida = Math.min(escalaSugerida, b.anchoMax / wOrig);
    alertas.push(`ancho_excede_banda:${Math.round(wOrig)}>${b.anchoMax}`);
  }
  if (hOrig > b.altoMax && hOrig > 0) {
    escalaSugerida = Math.min(escalaSugerida, b.altoMax / hOrig);
    alertas.push(`alto_excede_banda:${Math.round(hOrig)}>${b.altoMax}`);
  }

  const wEf = wOrig * escalaSugerida;
  const hEf = hOrig * escalaSugerida;
  const esEsquina = ancla === 'esquina' || ancla === 'superior-izquierda';

  const minX = esEsquina ? b.xMin : b.xMin + wEf * 0.5;
  const maxX = esEsquina ? b.xMax - wEf : b.xMax - wEf * 0.5;
  const minY = esEsquina ? b.yMin : b.yMin + hEf * 0.5;
  const maxY = esEsquina ? b.yMax - hEf : b.yMax - hEf * 0.5;

  const xFinal = acotar(xOrig, minX, maxX);
  const yFinal = acotar(yOrig, minY, maxY);

  const bordeDerOrig = esEsquina ? xOrig + wOrig : xOrig + wOrig * 0.5;
  const bordeInfOrig = esEsquina ? yOrig + hOrig : yOrig + hOrig * 0.5;
  if (bordeDerOrig > ZONA_SEGURA.prohibidoShorts.xMin + 0.5) {
    alertas.push(`invade_ui_shorts_x:${Math.round(bordeDerOrig)}>${ZONA_SEGURA.prohibidoShorts.xMin}`);
  }
  if (bordeInfOrig > ZONA_SEGURA.prohibidoShorts.yMin + 0.5) {
    alertas.push(`invade_ui_shorts_y:${Math.round(bordeInfOrig)}>${ZONA_SEGURA.prohibidoShorts.yMin}`);
  }
  if (Math.abs(xFinal - xOrig) > 0.5) {
    alertas.push(`clamp_x:${Math.round(xOrig)}->${Math.round(xFinal)}`);
  }
  if (Math.abs(yFinal - yOrig) > 0.5) {
    alertas.push(`clamp_y:${Math.round(yOrig)}->${Math.round(yFinal)}`);
  }

  const ok = alertas.length === 0;
  if (!ok) {
    registrarAlertaLayout({
      banda: b.nombre,
      clave,
      tipo: alertas[0],
      detalles: alertas,
      originalX: xOrig,
      originalY: yOrig,
      corregidoX: Number(xFinal.toFixed(1)),
      corregidoY: Number(yFinal.toFixed(1)),
      escalaSugerida: Number(escalaSugerida.toFixed(3)),
    });
  }

  return {
    ok,
    x: Number(xFinal.toFixed(2)),
    y: Number(yFinal.toFixed(2)),
    escalaSugerida: Number(escalaSugerida.toFixed(4)),
    alertas,
  };
}

function partirPalabrasEnLineas(textoPlano, maxCharsLinea) {
  const bloques = String(textoPlano).split('\n');
  const resultado = [];
  const limite = Math.max(4, Math.floor(maxCharsLinea));

  for (const bloque of bloques) {
    const palabras = bloque.trim().split(/\s+/).filter(Boolean);
    if (!palabras.length) continue;
    let lineaActual = '';
    for (const palabra of palabras) {
      if (!lineaActual) {
        lineaActual = palabra;
      } else if (lineaActual.length + 1 + palabra.length <= limite) {
        lineaActual += ` ${palabra}`;
      } else {
        resultado.push(lineaActual);
        lineaActual = palabra;
      }
    }
    if (lineaActual) resultado.push(lineaActual);
  }
  return resultado.length ? resultado : [''];
}

function repartirEquilibrado(textoPlano, maxLineas) {
  const palabras = String(textoPlano).replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (palabras.length <= 1 || maxLineas <= 1) return [palabras.join(' ')];
  const objetivo = Math.ceil(palabras.join(' ').length / maxLineas);
  const lineas = [];
  let actual = '';
  for (let i = 0; i < palabras.length; i += 1) {
    const p = palabras[i];
    const quedanLineas = maxLineas - lineas.length - 1;
    if (!actual) {
      actual = p;
    } else if (quedanLineas > 0 && actual.length + 1 + p.length > objetivo && actual.length >= Math.floor(objetivo * 0.6)) {
      lineas.push(actual);
      actual = p;
    } else {
      actual += ` ${p}`;
    }
  }
  if (actual) lineas.push(actual);
  return lineas;
}

/**
 * Calcula salto de líneas determinista y reduce `fs` si el texto excede `anchoMax`, `altoMax` o `maxLineas`.
 *
 * @param {object} [opciones={}]
 * @returns {{ lineas: string[], fs: number, anchoEstimado: number, altoEstimado: number, ajustado: boolean }}
 */
export function ajustarTextoZona({
  texto = '',
  fs = 52,
  anchoMax = 624,
  altoMax = 160,
  maxLineas = 2,
  factorAncho = 0.64,
  interlineado = 1.1,
  fsMin = 18,
} = {}) {
  const limpio = String(texto ?? '').replace(/\r\n?/g, '\n').trim();
  const fsBase = Math.max(fsMin, numeroSeguro(fs, 52));
  const wMax = Math.max(40, numeroSeguro(anchoMax, 624));
  const hMax = Math.max(24, numeroSeguro(altoMax, 160));
  const nMax = Math.max(1, Math.floor(numeroSeguro(maxLineas, 2)));
  const fAncho = Math.max(0.35, numeroSeguro(factorAncho, 0.64));
  const inter = Math.max(0.95, numeroSeguro(interlineado, 1.1));

  if (!limpio) {
    return { lineas: [''], fs: fsBase, anchoEstimado: 0, altoEstimado: Math.round(fsBase * inter), ajustado: false };
  }

  let fsActual = fsBase;
  let lineas = [limpio];

  const evaluar = (tam) => {
    const maxChars = Math.max(4, Math.floor(wMax / (tam * fAncho)));
    const candidatas = nMax === 1 ? [limpio.replace(/\n+/g, ' ')] : partirPalabrasEnLineas(limpio, maxChars);
    const maxLen = Math.max(...candidatas.map((l) => l.length));
    const anchoEst = maxLen * tam * fAncho;
    const altoEst = candidatas.length * tam * inter;
    return { candidatas, anchoEst, altoEst };
  };

  let estado = evaluar(fsActual);
  let iteraciones = 0;

  while (
    iteraciones < 36 &&
    fsActual > fsMin &&
    (estado.candidatas.length > nMax || estado.anchoEst > wMax || estado.altoEst > hMax)
  ) {
    const ratioW = estado.anchoEst > wMax ? wMax / estado.anchoEst : 1;
    const ratioH = estado.altoEst > hMax ? hMax / estado.altoEst : 1;
    const ratioL = estado.candidatas.length > nMax ? Math.sqrt(nMax / estado.candidatas.length) : 1;
    const factor = Math.min(ratioW, ratioH, ratioL, 0.94);
    const siguiente = Math.max(fsMin, Math.floor(fsActual * factor));
    fsActual = siguiente < fsActual ? siguiente : Math.max(fsMin, fsActual - 1);
    estado = evaluar(fsActual);
    iteraciones += 1;
  }

  lineas = estado.candidatas;
  if (lineas.length > nMax) {
    lineas = repartirEquilibrado(limpio.replace(/\n+/g, ' '), nMax);
    const maxLen = Math.max(...lineas.map((l) => l.length));
    const fsPorAncho = maxLen > 0 ? Math.floor(wMax / (maxLen * fAncho)) : fsActual;
    const fsPorAlto = Math.floor(hMax / (lineas.length * inter));
    fsActual = Math.max(fsMin, Math.min(fsActual, fsPorAncho, fsPorAlto));
  }

  const maxLenFinal = Math.max(...lineas.map((l) => l.length));
  const anchoEstimado = Number((maxLenFinal * fsActual * fAncho).toFixed(1));
  const altoEstimado = Number((lineas.length * fsActual * inter).toFixed(1));

  return {
    lineas,
    fs: fsActual,
    anchoEstimado,
    altoEstimado,
    ajustado: fsActual < fsBase || lineas.length > 1,
  };
}

function cajasSeSolapan(a, b, margen) {
  return (
    a.xMin - margen < b.xMax &&
    a.xMax + margen > b.xMin &&
    a.yMin - margen < b.yMax &&
    a.yMax + margen > b.yMin
  );
}

function limitesDeCaja(x, y, ancho, alto, ancla) {
  const esEsquina = ancla === 'esquina' || ancla === 'superior-izquierda';
  if (esEsquina) {
    return { xMin: x, xMax: x + ancho, yMin: y, yMax: y + alto };
  }
  return {
    xMin: x - ancho * 0.5,
    xMax: x + ancho * 0.5,
    yMin: y - alto * 0.5,
    yMax: y + alto * 0.5,
  };
}

/**
 * Desplaza en Y de forma determinista cajas 2D superpuestas respetando los límites de la banda.
 * No muta el arreglo de entrada y devuelve los elementos en el mismo orden de índices.
 *
 * @param {Array<{x:number, y:number, ancho:number, alto:number, ancla?:string}>} cajas
 * @param {object} [opciones={}]
 * @returns {Array<object>}
 */
export function resolverColisiones2D(cajas = [], { margen = 12, banda = 'heroe' } = {}) {
  if (!Array.isArray(cajas) || cajas.length === 0) return [];
  const b = resolverBanda(banda);
  const gap = Math.max(0, numeroSeguro(margen, 12));

  const colocadas = [];
  const salida = new Array(cajas.length);

  for (let i = 0; i < cajas.length; i += 1) {
    const c = cajas[i] || {};
    const ancla = c.ancla || 'centro';
    const w = Math.max(1, numeroSeguro(c.ancho, 120));
    const h = Math.max(1, numeroSeguro(c.alto, 40));
    const esEsquina = ancla === 'esquina' || ancla === 'superior-izquierda';

    const val = validarCajaSegura({ x: c.x, y: c.y, ancho: w, alto: h, banda: b, ancla, clave: c.id || `caja_${i}` });
    let xActual = val.x;
    let yActual = val.y;
    const minY = esEsquina ? b.yMin : b.yMin + h * 0.5;
    const maxY = esEsquina ? b.yMax - h : b.yMax - h * 0.5;
    let desplazada = !val.ok;

    for (let pasada = 0; pasada < colocadas.length + 2; pasada += 1) {
      const rect = limitesDeCaja(xActual, yActual, w, h, ancla);
      const chocada = colocadas.find((otra) => cajasSeSolapan(rect, otra, gap));
      if (!chocada) break;

      const yAbajo = esEsquina ? chocada.yMax + gap : chocada.yMax + gap + h * 0.5;
      const yArriba = esEsquina ? chocada.yMin - gap - h : chocada.yMin - gap - h * 0.5;

      const cabeAbajo = yAbajo <= maxY;
      const cabeArriba = yArriba >= minY;

      let candidata = yActual;
      if (cabeAbajo && cabeArriba) {
        candidata = Math.abs(yAbajo - val.y) <= Math.abs(yArriba - val.y) ? yAbajo : yArriba;
      } else if (cabeAbajo) {
        candidata = yAbajo;
      } else if (cabeArriba) {
        candidata = yArriba;
      } else {
        candidata = acotar(yAbajo, minY, maxY);
      }

      if (Math.abs(candidata - yActual) < 0.1) break;
      yActual = candidata;
      desplazada = true;
    }

    const rectFinal = limitesDeCaja(xActual, yActual, w, h, ancla);
    colocadas.push(rectFinal);
    salida[i] = {
      ...c,
      x: Number(xActual.toFixed(2)),
      y: Number(yActual.toFixed(2)),
      desplazada,
    };
  }

  return salida;
}

// Registro por instancia de HUD para anti-solape determinista por fotograma sin fugas entre beats ni scrub.
const estadoEtiquetasPorHud = new WeakMap();

function obtenerRegistroEtiquetas(ctx) {
  const hud = ctx?.hud;
  if (!hud) return null;

  let registro = estadoEtiquetasPorHud.get(hud);
  if (!registro) {
    registro = { tUltimo: NaN, generacion: 0, cajas: [], envuelto: false };
    estadoEtiquetasPorHud.set(hud, registro);
  }

  if (!registro.envuelto && typeof hud.limpiarEtiquetas3D === 'function') {
    const limpiarOriginal = hud.limpiarEtiquetas3D.bind(hud);
    hud.limpiarEtiquetas3D = (...args) => {
      registro.generacion += 1;
      registro.cajas.length = 0;
      return limpiarOriginal(...args);
    };
    registro.envuelto = true;
  }

  const tActual = Number.isFinite(ctx?.tGlobal) ? ctx.tGlobal : Number.isFinite(ctx?.tLocal) ? ctx.tLocal : 0;
  if (registro.tUltimo !== tActual) {
    registro.tUltimo = tActual;
    registro.cajas.length = 0;
  }

  return registro;
}

/**
 * Proyecta un punto 3D a pantalla 720×1280 dentro de la banda segura y evita solapamientos
 * entre múltiples etiquetas del mismo fotograma.
 *
 * @param {object} ctx Contexto del beat (`camara`, `hud`, `tGlobal`).
 * @param {{x:number,y:number,z:number,clone?:Function}} posicion3D Coordenada 3D del anclaje.
 * @param {string} texto Texto de la etiqueta.
 * @param {number} [opacidad=1] Opacidad en [0..1].
 * @param {object} [opciones={}]
 * @returns {{ x:number, y:number, xAnclaje:number, yAnclaje:number, colisionResuelta:boolean }|null}
 */
export function proyectarEtiquetaSegura(
  ctx,
  posicion3D,
  texto,
  opacidad = 1,
  { desfaseX = -60, desfaseY = 95, banda = 'etiquetas3D', evitarColision = true, margenColision = 10 } = {}
) {
  const alpha = numeroSeguro(opacidad, 0);
  if (!ctx?.camara || !ctx?.hud?.etiqueta3D || !posicion3D || alpha <= 0.01) return null;

  if (typeof ctx.camara.updateMatrixWorld === 'function') {
    ctx.camara.updateMatrixWorld();
  }

  const punto = typeof posicion3D.clone === 'function' ? posicion3D.clone() : null;
  if (!punto || typeof punto.project !== 'function') return null;
  punto.project(ctx.camara);

  const xAnclaje = (punto.x * 0.5 + 0.5) * ANCHO_LIENZO;
  const yAnclaje = (-punto.y * 0.5 + 0.5) * ALTO_LIENZO;

  const textoStr = String(texto ?? '').trim();
  const anchoEst = Math.min(360, Math.max(110, textoStr.length * 16 + 28));
  const altoEst = 42;

  const validada = validarCajaSegura({
    x: xAnclaje + numeroSeguro(desfaseX, -60),
    y: yAnclaje + numeroSeguro(desfaseY, 95),
    ancho: anchoEst,
    alto: altoEst,
    banda,
    ancla: 'centro',
    clave: `etiqueta3D:${textoStr.slice(0, 24)}`,
  });

  let xFinal = validada.x;
  let yFinal = validada.y;
  let colisionResuelta = false;

  const registro = obtenerRegistroEtiquetas(ctx);
  if (evitarColision && registro) {
    const nuevaCaja = { id: textoStr, x: xFinal, y: yFinal, ancho: anchoEst, alto: altoEst, ancla: 'centro' };
    const todas = [...registro.cajas, nuevaCaja];
    const resueltas = resolverColisiones2D(todas, { margen: margenColision, banda });
    const ultima = resueltas[resueltas.length - 1];
    if (ultima) {
      colisionResuelta = Math.abs(ultima.y - yFinal) > 0.5 || Math.abs(ultima.x - xFinal) > 0.5;
      xFinal = ultima.x;
      yFinal = ultima.y;
    }
    registro.cajas.push({ id: textoStr, x: xFinal, y: yFinal, ancho: anchoEst, alto: altoEst, ancla: 'centro' });
  }

  ctx.hud.etiqueta3D(posicion3D, textoStr, ctx.camara, {
    desfaseX: xFinal - xAnclaje,
    desfaseY: yFinal - yAnclaje,
    opacidad: alpha,
  });

  return {
    x: Number(xFinal.toFixed(2)),
    y: Number(yFinal.toFixed(2)),
    xAnclaje: Number(xAnclaje.toFixed(2)),
    yAnclaje: Number(yAnclaje.toFixed(2)),
    colisionResuelta,
  };
}
