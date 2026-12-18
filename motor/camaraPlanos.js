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

export { TIPO_PLANO, ANGULO, ALTURA, suaveQuintico };
