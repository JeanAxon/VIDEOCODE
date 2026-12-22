import * as THREE from 'three';

/**
 * motor/camaraPlanos.js — T6 del PLAN_TRASLADO_STICKMAN.md
 *
 * Módulo opcional de cámara por planos que convive con el micro-movimiento actual
 * (aplicarMicroMovimientoCamara). Nadie escribe coordenadas a mano: cada plano es
 * declarativo con { t, sujeto, tipo, angulo, altura, mov, entrada, llegada }.
 *
 * El sujeto devuelve { p, mira, tam, actor }. La función camaraPorPlanos(planos, t, sujetos)
 * devuelve { posicion, objetivo, zoom } para aplicar al rig de cámara.
 *
 * Todo en español. Determinista. Sin Math.random/Date.now.
 */

// Tamaño del sujeto visible en metros (FOV 40, cuadro 9:16, cabeza grande)
const TIPO_PLANO = {
  primer: 0.85,
  medio: 1.25,
  entero: 1.75,
  general: 2.9,
  detalle: 0.5,
  dron: 3.8,
};

// Ángulo de giro (radianes)
const ANGULO = {
  frente: 0,
  izq: 0.62,
  dcha: -0.62,
  perfilIzq: 1.3,
  perfilDcha: -1.3,
  espalda: Math.PI - 0.45,
};

// Elevación de la cámara
const ALTURA = {
  normal: 0.1,
  bajo: -0.22,
  alto: 0.5,
};

// Suavizado quíntico 6u⁵−15u⁴+10u³
function suaveQuintico(u) {
  return 6 * Math.pow(u, 5) - 15 * Math.pow(u, 4) + 10 * Math.pow(u, 3);
}

/**
 * Calcula la posición y objetivo de cámara para un plano dado.
 * @param {{ tipo, angulo, altura, sujeto, distancia? }} plano
 * @param {{ p: THREE.Vector3, mira: THREE.Vector3, tam: number, actor?: string }} sujeto
 * @returns {{ posicion: THREE.Vector3, objetivo: THREE.Vector3, zoom: number, tam: number }}
 */
function calcularPlano(plano, sujeto) {
  const tamSujeto = typeof sujeto.tam === 'number' ? sujeto.tam : 1.0;

  // Si el preset define distancia y zoom explícitos, los usamos tal cual.
  // Esto permite calibrar encuadres exactos para 720x1280 (FOV 40-45).
  // `tamPlano` se declara fuera del if/else para que el return no lance
  // ReferenceError cuando el preset trae zoom/distancia explicitos.
  let zoom, distancia, tamPlano = TIPO_PLANO[plano.tipo] ?? TIPO_PLANO.medio;
  if (typeof plano.zoom === 'number') {
    zoom = Math.max(0.05, plano.zoom);
  } else {
    zoom = tamPlano / Math.max(0.1, tamSujeto);
  }
  if (typeof plano.distancia === 'number') {
    distancia = Math.max(0.5, plano.distancia);
  } else {
    distancia = 2.5 * zoom; // distancia base proporcional al zoom
  }

  // Ángulo base hacia el sujeto
  const anguloGiro = ANGULO[plano.angulo] ?? ANGULO.frente;
  const elevacion = ALTURA[plano.altura] ?? ALTURA.normal;

  // Posición de la cámara: orbitar alrededor del sujeto
  const x = sujeto.p.x + distancia * Math.sin(anguloGiro);
  const y = sujeto.p.y + 1.15 + elevacion; // 1.15 es altura típica de ojos/cabeza
  const z = sujeto.p.z + distancia * Math.cos(anguloGiro);

  const posicion = new THREE.Vector3(x, y, z);
  const objetivo = new THREE.Vector3().copy(sujeto.mira ?? sujeto.p);

  // Ajustar objetivo para que el sujeto quede en el tercio superior
  objetivo.y += 0.4 * tamSujeto; // caras en tercio superior, lejos de subtítulos

  return { posicion, objetivo, zoom, tam: tamPlano };
}

/**
 * Interpola entre dos estados de cámara con suavizado quíntico.
 * @param {{ posicion, objetivo, zoom }} estadoA
 * @param {{ posicion, objetivo, zoom }} estadoB
 * @param {number} u Progreso [0..1]
 * @returns {{ posicion, objetivo, zoom }}
 */
function interpolarCamara(estadoA, estadoB, u) {
  const s = suaveQuintico(u);
  return {
    posicion: new THREE.Vector3().lerpVectors(estadoA.posicion, estadoB.posicion, s),
    objetivo: new THREE.Vector3().lerpVectors(estadoA.objetivo, estadoB.objetivo, s),
    zoom: estadoA.zoom + (estadoB.zoom - estadoA.zoom) * s,
  };
}

/**
 * Resuelve el plano activo para un tiempo t dado una lista de planos.
 * Cada plano: { t, sujeto, tipo, angulo, altura, mov, entrada, llegada }
 * @param {Array<{ t, sujeto, tipo, angulo, altura, mov, entrada, llegada }>} planos
 * @param {number} t Tiempo global en segundos
 * @param {Map<string, {p, mira, tam, actor}>} sujetos Mapa id -> sujeto
 * @returns {{ posicion, objetivo, zoom, plano: string|null }}
 */
export function camaraPorPlanos(planos, t, sujetos) {
  if (!planos || planos.length === 0) {
    return { posicion: new THREE.Vector3(0, 3, 10), objetivo: new THREE.Vector3(0, 1.15, 0), zoom: 1, plano: null };
  }

  // Ordenar planos por tiempo de inicio
    const ordenados = [...planos].sort((a, b) => (a.t || 0) - (b.t || 0));

  // Encontrar el plano activo y el siguiente para transición
  let activo = null;
  let siguiente = null;

  for (let i = 0; i < ordenados.length; i++) {
    const p = ordenados[i];
    const tInicio = p.t || 0;
    const tFin = p.llegada !== undefined ? p.llegada : tInicio + 0.8; // mínimo 0.8s entre planos

    if (t >= tInicio && t < tFin) {
      activo = p;
      siguiente = ordenados[i + 1] || null;
      break;
    }
    if (t < tInicio && !activo) {
      // t está antes del primer plano: usar el primero
      activo = p;
      siguiente = ordenados[i + 1] || null;
      break;
    }
  }

  if (!activo) {
    // t está después del último plano: usar el último
    activo = ordenados[ordenados.length - 1];
    siguiente = null;
  }

  const sujeto = sujetos instanceof Map ? sujetos.get(activo.sujeto) : sujetos[activo.sujeto];
  if (!sujeto) {
    return {
      posicion: new THREE.Vector3(0, 3, 10),
      objetivo: new THREE.Vector3(0, 1.15, 0),
      zoom: 1,
      plano: activo.id || activo.sujeto || 'sin_sujeto',
    };
  }

  const estadoActual = calcularPlano(activo, sujeto);

  // Si hay siguiente plano y estamos en zona de transición, interpolar
  if (siguiente && activo.llegada !== undefined) {
    const tInicio = activo.t || 0;
    const tFin = activo.llegada;
    const u = t < tInicio ? 0 : (t - tInicio) / Math.max(0.001, tFin - tInicio);
    const uClamped = Math.max(0, Math.min(1, u));
    const sujetoSiguiente = sujetos instanceof Map ? sujetos.get(siguiente.sujeto) : sujetos[siguiente.sujeto];
    if (sujetoSiguiente) {
      const estadoSiguiente = calcularPlano(siguiente, sujetoSiguiente);
      return {
        posicion: estadoActual.posicion.clone().lerp(estadoSiguiente.posicion, suaveQuintico(uClamped)),
        objetivo: estadoActual.objetivo.clone().lerp(estadoSiguiente.objetivo, suaveQuintico(uClamped)),
        zoom: estadoActual.zoom + (estadoSiguiente.zoom - estadoActual.zoom) * suaveQuintico(uClamped),
        plano: activo.id || activo.sujeto || 'transicion',
      };
    }
  }

  return {
    posicion: estadoActual.posicion,
    objetivo: estadoActual.objetivo,
    zoom: estadoActual.zoom,
    plano: activo.id || activo.sujeto || 'plano',
  };
}

/**
 * Aplica movimiento adicional (acercar, alejar, rodear, subir, bajar, quieto)
 * sobre el estado base de cámara.
 * @param {{ posicion, objetivo, zoom }} estado
 * @param {string} mov Tipo de movimiento
 * @param {number} progreso Progreso [0..1] dentro del beat
 * @param {number} intensidad Intensidad del movimiento
 * @returns {{ posicion, objetivo, zoom }}
 */
export function aplicarMovimientoCamara(estado, mov, progreso, intensidad = 1) {
  const p = Math.max(0, Math.min(1, progreso));
  const resultado = {
    posicion: estado.posicion.clone(),
    objetivo: estado.objetivo.clone(),
    zoom: estado.zoom,
  };

  if (!mov || mov === 'quieto') return resultado;

  const dir = new THREE.Vector3().subVectors(estado.objetivo, estado.posicion).normalize();
  const arriba = new THREE.Vector3(0, 1, 0);
  const lado = new THREE.Vector3().crossVectors(dir, arriba).normalize();

  const factor = 0.15 * intensidad;

  switch (mov) {
    case 'acercar':
      resultado.posicion.addScaledVector(dir, -factor * p);
      resultado.zoom += 0.08 * p;
      break;
    case 'alejar':
      resultado.posicion.addScaledVector(dir, factor * p);
      resultado.zoom -= 0.06 * p;
      break;
    case 'rodearIzq':
      resultado.posicion.addScaledVector(lado, factor * p);
      resultado.objetivo.addScaledVector(lado, factor * p * 0.5);
      break;
    case 'rodearDcha':
      resultado.posicion.addScaledVector(lado, -factor * p);
      resultado.objetivo.addScaledVector(lado, -factor * p * 0.5);
      break;
    case 'subir':
      resultado.posicion.addScaledVector(arriba, factor * p);
      resultado.objetivo.addScaledVector(arriba, factor * p * 0.3);
      break;
    case 'bajar':
      resultado.posicion.addScaledVector(arriba, -factor * p);
      resultado.objetivo.addScaledVector(arriba, -factor * p * 0.3);
      break;
    default:
      break;
  }

  return resultado;
}

/**
 * Helper para crear un sujeto desde un objeto 3D.
 * @param {THREE.Object3D} objeto3D
 * @param {{ tam?: number, offset?: {x,y,z} }} opts
 * @returns {{ p: THREE.Vector3, mira: THREE.Vector3, tam: number, objeto3D: THREE.Object3D }}
 */
export function sujetoDesdeObjeto(objeto3D, opts = {}) {
  const p = objeto3D.position.clone();
  if (opts.offset) p.add(new THREE.Vector3(opts.offset.x || 0, opts.offset.y || 0, opts.offset.z || 0));
  const mira = p.clone();
  return {
    p,
    mira,
    tam: opts.tam || 1.0,
    objeto3D,
  };
}

/**
 * Evalúa un reloj de velocidad (time-remapping quíntico C2) a partir de nodos
 * `[tiempoSalida, desfase, velocidadRelativa]`.
 * Útil para rampas de velocidad cinematográficas sin saltos bruscos de aceleración.
 *
 * @param {Array<[number, number, number]>} nodos Lista ordenada por `tiempoSalida`
 * @param {number} t Tiempo de salida (en segundos o cuadros, en la misma unidad que los nodos)
 * @returns {{ tiempo: number, velocidad: number }}
 */
export function evaluarRelojVelocidad(nodos, t) {
  if (!Array.isArray(nodos) || nodos.length === 0) {
    return { tiempo: t, velocidad: 1 };
  }
  if (nodos.length === 1 || t <= nodos[0][0]) {
    const [a, ia = 0, va = 1] = nodos[0];
    return { tiempo: a + ia + (t - a) * va, velocidad: va };
  }
  const ultimo = nodos[nodos.length - 1];
  if (t >= ultimo[0]) {
    const [b, ib = 0, vb = 1] = ultimo;
    return { tiempo: b + ib + (t - b) * vb, velocidad: vb };
  }

  let izq = 0;
  let der = nodos.length - 1;
  while (der - izq > 1) {
    const mid = (izq + der) >> 1;
    if (nodos[mid][0] <= t) izq = mid;
    else der = mid;
  }

  const [a, ia = 0, va = 1] = nodos[izq];
  const [b, ib = 0, vb = 1] = nodos[der];
  const h = Math.max(1e-6, b - a);
  const u = (t - a) / h;
  const p = (ib - ia) / h + 1;
  const c = 10 * p - 6 * va - 4 * vb;
  const d = -15 * p + 8 * va + 7 * vb;
  const e = 6 * p - 3 * (va + vb);

  const tiempo = a + ia + h * u * (va + u * u * (c + u * (d + u * e)));
  const velocidad = va + u * u * (3 * c + u * (4 * d + 5 * u * e));
  return { tiempo, velocidad };
}

/**
 * Impulso amortiguado determinista (rebote físico breve para golpes de cámara o aterrizajes UI).
 * @param {number} t Tiempo actual en segundos
 * @param {number} t0 Instante de inicio del impulso
 * @param {number} [duracion=0.24] Duración característica en segundos
 * @returns {number}
 */
export function impulsoAmortiguado(t, t0, duracion = 0.24) {
  const u = (t - t0) / Math.max(0.01, duracion);
  if (u <= 0 || u > 2) return 0;
  const s = Math.sin(Math.PI * u * 2);
  const e = Math.exp(-4.05 * u);
  const cola = u < 1.5 ? 1 : Math.pow(1 - (u - 1.5) * 2, 2);
  return s * e * 2.43 * (1 - Math.exp(-u * 27)) * cola;
}

/**
 * Calcula una actitud orgánica determinista de cámara (respiración + balanceo sutil).
 * @param {number} t Tiempo en segundos
 * @param {{ amplitudPx?: number, profundidadRel?: number, rollGrados?: number, fase?: number }} [opciones={}]
 * @returns {{ xPx: number, yPx: number, zRel: number, rollGrados: number }}
 */
export function calcularActitudOrganica(t, opciones = {}) {
  const {
    amplitudPx = 12,
    profundidadRel = 0.014,
    rollGrados = 0.55,
    fase = 0,
  } = opciones || {};
  const tt = (Number(t) || 0) + fase;
  const xPx = amplitudPx * (0.62 * Math.sin(tt * 1.13) + 0.38 * Math.cos(tt * 2.17 + 0.7));
  const yPx = amplitudPx * 0.65 * (0.58 * Math.cos(tt * 0.91 + 0.4) + 0.42 * Math.sin(tt * 1.83));
  const zRel = profundidadRel * Math.sin(tt * 0.77 + 1.1);
  const roll = rollGrados * (0.65 * Math.sin(tt * 0.84 + 0.3) + 0.35 * Math.cos(tt * 1.61));
  return { xPx, yPx, zRel, rollGrados: roll };
}

/**
 * Aplica desplazamiento en píxeles de pantalla, empuje relativo de profundidad y roll
 * calibrados exactamente al FOV y a la distancia del plano focal de una cámara perspectiva.
 *
 * @param {THREE.PerspectiveCamera|THREE.Camera} camara
 * @param {{ xPx?: number, yPx?: number, zRel?: number, rollGrados?: number }} actitud
 * @param {number} profundidad Distancia cámara-sujeto en unidades de mundo
 * @param {number} [alturaReferencia=1280] Altura del lienzo base en píxeles
 */
export function aplicarActitudCamara(camara, actitud, profundidad, alturaReferencia = 1280) {
  if (!camara || !actitud) return;
  const prof = Math.max(0.2, Number(profundidad) || 1);
  const fov = typeof camara.fov === 'number' ? camara.fov : 40;
  const unidadPorPx = (2 * Math.tan((fov * Math.PI) / 360) * prof) / Math.max(1, alturaReferencia);
  const xPx = Number(actitud.xPx) || 0;
  const yPx = Number(actitud.yPx) || 0;
  const zRel = Number(actitud.zRel) || 0;
  const rollGrados = Number(actitud.rollGrados) || 0;

  camara.position.x -= xPx * unidadPorPx;
  camara.position.y -= yPx * unidadPorPx;
  camara.position.z -= prof * zRel;
  if (rollGrados !== 0) {
    camara.rotateZ((-rollGrados * Math.PI) / 180);
  }
  camara.updateMatrixWorld(true);
}

/**
 * Crea un interpolador B-Spline cúbico C2 multidimensional a partir de filas
 * `[t, v1, v2, ...]` ordenadas por `t`.
 * Garantiza continuidad de posición, velocidad y aceleración en trayectorias de cámara u objetos.
 *
 * @param {Array<Array<number>>} puntos Mínimo 2 filas `[t, ...valores]`
 * @returns {(t: number) => Array<number>} Valores interpolados `[v1, v2, ...]`
 */
export function crearSplineC2(puntos) {
  if (!Array.isArray(puntos) || puntos.length === 0) {
    return () => [];
  }
  if (puntos.length === 1) {
    const fijo = puntos[0].slice(1);
    return () => [...fijo];
  }

  const reflejar = (a, b) => a.map((v, i) => 2 * v - b[i]);
  const filas = [
    reflejar(puntos[0], puntos[1]),
    ...puntos,
    reflejar(puntos[puntos.length - 1], puntos[puntos.length - 2]),
  ];
  const ancho = filas[0].length;
  const n = puntos.length - 1;

  function evaluarEn(k, u, columnas) {
    const q = 1 - u;
    const w0 = (q * q * q) / 6;
    const w1 = (4 - 6 * u * u + 3 * u * u * u) / 6;
    const w2 = (1 + 3 * u + 3 * u * u - 3 * u * u * u) / 6;
    const w3 = (u * u * u) / 6;
    const salida = new Array(columnas).fill(0);
    for (let c = 0; c < columnas; c++) {
      salida[c] =
        w0 * filas[k][c] +
        w1 * filas[k + 1][c] +
        w2 * filas[k + 2][c] +
        w3 * filas[k + 3][c];
    }
    return salida;
  }

  return (t) => {
    let izq = 0;
    let der = n;
    for (let i = 0; i < 24; i++) {
      const mid = (izq + der) * 0.5;
      const idx = Math.min(n - 1, Math.floor(mid));
      if (evaluarEn(idx, mid - idx, 1)[0] < t) izq = mid;
      else der = mid;
    }
    const v = (izq + der) * 0.5;
    const k = Math.min(n - 1, Math.floor(v));
    return evaluarEn(k, v - k, ancho).slice(1);
  };
}

/**
 * Proyecta un punto desde el espacio de una escena origen hacia el espacio 3D de una cámara
 * destino manteniendo continuidad exacta en pantalla (match-cut entre escenas sin corte).
 *
 * @param {object} params
 * @param {THREE.Vector3} params.origenMundo Posición en mundo de la escena origen
 * @param {THREE.Camera} params.camaraOrigen Cámara de la escena origen
 * @param {THREE.Vector3} params.destinoMundo Posición objetivo en mundo de la escena destino
 * @param {THREE.Camera} params.camaraDestino Cámara de la escena destino
 * @param {number} params.progreso Progreso [0..1] de la transición
 * @returns {{ posicionMundo: THREE.Vector3, ndc: THREE.Vector3 }}
 */
export function proyectarPuenteEscena({
  origenMundo,
  camaraOrigen,
  destinoMundo,
  camaraDestino,
  progreso = 0,
}) {
  const k = suaveQuintico(Math.max(0, Math.min(1, Number(progreso) || 0)));
  const ndcOrigen = origenMundo.clone().project(camaraOrigen);
  const ndcDestino = destinoMundo.clone().project(camaraDestino);
  const ndc = ndcOrigen.lerp(ndcDestino, k);

  camaraDestino.updateMatrixWorld(true);
  const zLocalDestino = -destinoMundo.clone().applyMatrix4(camaraDestino.matrixWorldInverse).z;
  const zSeguro = Math.max(0.2, zLocalDestino);
  const escalaY = zSeguro / Math.max(1e-5, camaraDestino.projectionMatrix.elements[5]);
  const escalaX = zSeguro / Math.max(1e-5, camaraDestino.projectionMatrix.elements[0]);

  const posicionMundo = new THREE.Vector3(ndc.x * escalaX, ndc.y * escalaY, -zSeguro).applyMatrix4(
    camaraDestino.matrixWorld
  );
  return { posicionMundo, ndc };
}

export { TIPO_PLANO, ANGULO, ALTURA, suaveQuintico };
