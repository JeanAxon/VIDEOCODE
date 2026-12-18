// utileria/puestaEnEscena.js
// Reglas de puesta en escena cinematográfica y física para los 18 beats:
//  - los personajes y props se apoyan en el suelo (nunca flotan),
//  - todo proyecta sombra de contacto,
//  - los personajes miran a quien le hablan,
//  - la cámara usa gramática de cine (general �  medio �  detalle, contrapicado, picado),
//  - los objetos que caen obedecen la gravedad.
// Todo es determinista: nada de Math.random ni Date.now.

import * as THREE from 'three';
import { lim, mezcla, curvas } from '@libreria/estudio3d/index.js';

/** Altura del piso de la plaza (las losas están en y = 0.08). */
export const SUELO_Y = 0.09;

/** Altura de referencia del reparto (Arkad/Algamish/Azmur). */
export const ALTURA_PERSONAJE = 2.55;

// ---------------------------------------------------------------------------
// Suelo, sombras y orientación
// ---------------------------------------------------------------------------

let texturaSombra = null;

function obtenerTexturaSombra() {
  if (texturaSombra) return texturaSombra;
  if (typeof document === 'undefined') return null;
  const lienzo = document.createElement('canvas');
  lienzo.width = 128;
  lienzo.height = 128;
  const c = lienzo.getContext('2d');
  const grad = c.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,0.72)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.34)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = grad;
  c.fillRect(0, 0, 128, 128);
  texturaSombra = new THREE.CanvasTexture(lienzo);
  return texturaSombra;
}

/**
 * Disco de sombra de contacto (falsa, barata y siempre legible).
 * Se coloca tumbado en el suelo y no proyecta ni recibe sombras reales.
 */
export function crearSombraContacto(radio = 1, opacidad = 0.5) {
  const mapa = obtenerTexturaSombra();
  const material = new THREE.MeshBasicMaterial({
    map: mapa || null,
    color: 0x2a1c0e,
    transparent: true,
    opacity: opacidad,
    depthWrite: false,
  });
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(radio * 2, radio * 2), material);
  malla.rotation.x = -Math.PI / 2;
  malla.position.y = SUELO_Y + 0.004;
  malla.renderOrder = 1;
  return malla;
}

/** Activa sombras reales en todo el subárbol (personajes y props no las traían). */
export function prepararSombreado(objeto3D, { proyectar = true, recibir = true } = {}) {
  if (!objeto3D || typeof objeto3D.traverse !== 'function') return;
  objeto3D.traverse((hijo) => {
    if (hijo && hijo.isMesh) {
      hijo.castShadow = proyectar;
      hijo.receiveShadow = recibir;
    }
  });
}

/** Apoya el objeto en el suelo midiendo su caja real (min.y = ySuelo). */
export function anclarAlSuelo(objeto3D, ySuelo = SUELO_Y) {
  if (!objeto3D) return 0;
  objeto3D.updateMatrixWorld(true);
  const caja = new THREE.Box3().setFromObject(objeto3D);
  if (!Number.isFinite(caja.min.y)) return 0;
  objeto3D.position.y += ySuelo - caja.min.y;
  return objeto3D.position.y;
}

/** Coloca un grupo en el suelo en (x, z) sin flotar. */
export function plantarEn(grupo, x, z, ySuelo = SUELO_Y) {
  if (!grupo) return;
  grupo.position.set(x, ySuelo, z);
  anclarAlSuelo(grupo, ySuelo);
}

/** Gira al personaje para que mire hacia un punto del mundo. */
export function mirarA(grupo, objetivo = [0, 0, 0]) {
  if (!grupo) return 0;
  const dx = (Number(objetivo[0]) || 0) - grupo.position.x;
  const dz = (Number(objetivo[2]) || 0) - grupo.position.z;
  if (Math.abs(dx) < 1e-4 && Math.abs(dz) < 1e-4) return grupo.rotation.y;
  const angulo = Math.atan2(dx, dz);
  grupo.rotation.y = angulo;
  return angulo;
}

// ---------------------------------------------------------------------------
// Gramática de cámara. Todas devuelven un plano listo para `secuenciaPlanos`.
// `centro` es el punto de interés [x, y, z] del beat.
// ---------------------------------------------------------------------------

function redondear(v) {
  return Math.round((Number(v) || 0) * 100) / 100;
}

/** Plano general de contexto: se ve la arquitectura y los personajes completos. */
export function planoGeneral(centro = [0, 1.6, 0], { dist = 17, fov = 40, alto = 4.4, empujeHold = 0.018 } = {}) {
  return {
    tipo: 'fijo',
    pos: [redondear(centro[0] * 0.35), redondear(alto), redondear(centro[2] + dist)],
    objetivo: [redondear(centro[0]), redondear(centro[1]), redondear(centro[2])],
    fov,
    empujeHold,
  };
}

/** Plano medio: de la cintura a la cabeza, el estándar para diálogo. */
export function planoMedio(centro = [0, 1.7, 0], { dist = 6.8, fov = 42, alto = 1.7, empujeHold = 0.012 } = {}) {
  return {
    tipo: 'fijo',
    pos: [redondear(centro[0] * 0.5 + 0.6), redondear(alto), redondear(centro[2] + dist)],
    objetivo: [redondear(centro[0]), redondear(centro[1]), redondear(centro[2])],
    fov,
    empujeHold,
  };
}

/** Plano detalle / inserto: el objeto que importa llena el cuadro. */
export function planoDetalle(centro = [0, 1, 0], { dist = 4.4, fov = 36, alto = 1.0, empujeHold = 0.008 } = {}) {
  // Distancia mínima: por debajo de 3.8 u los props grandes se salen del cuadro.
  const distancia = Math.max(Number(dist) || 5.2, 5.2);
  const angular = Math.max(Number(fov) || 40, 40);
  // El objetivo se apunta un poco POR DEBAJO del objeto: as� el prop queda en el
  // tercio superior y no lo tapan los subt�tulos del tercio inferior.
  return {
    tipo: 'fijo',
    pos: [redondear(centro[0] + 0.35), redondear(alto + 0.35), redondear(centro[2] + distancia)],
    objetivo: [redondear(centro[0]), redondear(centro[1] - 0.32), redondear(centro[2])],
    fov: angular,
    empujeHold,
  };
}

/** Contrapicado: cámara baja mirando hacia arriba (poder, amenaza, héroe). */
export function contrapicado(centro = [0, 1.3, 0], { dist = 6.2, fov = 50, alto = 0.45, empujeHold = 0.014 } = {}) {
  return {
    tipo: 'fijo',
    pos: [redondear(centro[0] * 0.4 + 0.4), redondear(alto), redondear(centro[2] + dist)],
    objetivo: [redondear(centro[0]), redondear(centro[1] + 0.35), redondear(centro[2])],
    fov,
    empujeHold,
  };
}

/** Picado: cámara alta mirando hacia abajo (derrota, soledad, mapa de situación). */
export function picado(centro = [0, 0.9, 0], { dist = 9, fov = 44, alto = 7.6, empujeHold = 0.012 } = {}) {
  return {
    tipo: 'fijo',
    pos: [redondear(centro[0] * 0.3), redondear(alto), redondear(centro[2] + dist)],
    objetivo: [redondear(centro[0]), redondear(centro[1]), redondear(centro[2])],
    fov,
    empujeHold,
  };
}

/** Plano de perfil: dos personajes enfrentados vistos de lado. */
export function perfil(centro = [0, 1.7, 0], { dist = 7, lado = 1, fov = 42, alto = 1.75, empujeHold = 0.012 } = {}) {
  return {
    tipo: 'fijo',
    pos: [redondear(centro[0] + dist * lado), redondear(alto), redondear(centro[2] + 1.2)],
    objetivo: [redondear(centro[0]), redondear(centro[1]), redondear(centro[2])],
    fov,
    empujeHold,
  };
}

/** Toma en movimiento: dolly / grúa entre dos encuadres. */
export function tomaDesliz(desde, hasta, { fov = 44, fovHasta = null, curva = curvas.smootherstep, empujeHold = 0 } = {}) {
  return {
    tipo: 'deslizar',
    desdePos: desde.pos,
    hastaPos: hasta.pos,
    desdeObj: desde.objetivo,
    hastaObj: hasta.objetivo,
    fovDesde: desde.fov ?? fov,
    fovHasta: fovHasta ?? hasta.fov ?? fov,
    curva,
    empujeHold,
  };
}

/**
 * Reparte `duracion` segundos entre tomas con pesos.
 * @param {number} duracion
 * @param {Array<{plano: object, peso?: number}>} tomas
 * @returns {Array<object>} planos con t0/t1 listos para `secuenciaPlanos`.
 */
export function montarSecuencia(duracion, tomas = []) {
  const total = tomas.reduce((acc, t) => acc + (Number(t.peso) || 1), 0) || 1;
  let cursor = 0;
  return tomas.map((toma, indice) => {
    const peso = Number(toma.peso) || 1;
    const largo = (duracion * peso) / total;
    const t0 = indice === 0 ? 0 : cursor;
    cursor = indice === tomas.length - 1 ? duracion : cursor + largo;
    return { ...toma.plano, t0, t1: cursor };
  });
}

// ---------------------------------------------------------------------------
// Física simple: caídas con rebote (monedas, joyas, escombros)
// ---------------------------------------------------------------------------

/**
 * Caída parabólica determinista con dos rebotes que se apagan.
 * Devuelve la altura local y en la que debe estar el objeto.
 */
export function alturaDeCaida(t, { tInicio = 0, alturaInicial = 3.2, duracion = 0.9, rebote = 0.28, yFinal = SUELO_Y } = {}) {
  const p = lim((Number(t) - tInicio) / Math.max(0.0001, duracion), 0, 1);
  if (p <= 0) return alturaInicial;
  if (p >= 1) return yFinal;
  const gravedad = 2 * alturaInicial; // y = h - g/2 * p^2, cae justo en p = 1
  const caida = alturaInicial - (gravedad / 2) * p * p;
  const primerBote = Math.max(0, Math.sin(p * Math.PI * 2) * alturaInicial * rebote * (1 - p));
  return Math.max(yFinal, caida + primerBote);
}

/** Aplica la caída a un objeto ya plantado en (x, z). */
export function caerAlSuelo(objeto3D, t, opciones = {}) {
  if (!objeto3D) return SUELO_Y;
  const y = alturaDeCaida(t, opciones);
  objeto3D.position.y = y;
  const p = lim((Number(t) - (opciones.tInicio || 0)) / Math.max(0.0001, opciones.duracion || 0.9), 0, 1);
  const giro = Number(opciones.giro) || 0;
  objeto3D.rotation.z = giro * (1 - p);
  return y;
}

/** Sacudida de impacto reutilizable para golpes de la narración. */
export function impactoEn(t, tGolpe, { intensidad = 0.16, duracion = 0.26 } = {}) {
  const d = Math.abs(Number(t) - Number(tGolpe));
  if (!Number.isFinite(d) || d > duracion) return 0;
  const p = 1 - d / duracion;
  return Math.sin(p * Math.PI) * intensidad;
}

/** Utilidad de mezcla segura para animar escala sin romper la física de los props. */
export function escalaSegura(valor, minimo = 0.001) {
  return Math.max(minimo, Number(valor) || minimo);
}

/** Interpola dos posiciones [x,y,z] con la curva indicada. */
export function interpolarPunto(a, b, p, curva = curvas.smootherstep) {
  const k = (typeof curva === 'function' ? curva : curvas.smootherstep)(lim(p, 0, 1));
  return [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), mezcla(a[2], b[2], k)];
}


