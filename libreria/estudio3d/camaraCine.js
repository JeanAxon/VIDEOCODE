// Cámara cinematográfica determinista, planos secuenciales, puente 2D↔3D y transiciones de cine 3D.
// 100% determinista: cero estado acumulado entre frames, cero Math.random / Date.now.
import * as THREE from 'three';
import { lim, mezcla, tramo, curvas, interpolarVec3 } from './nucleo.js';

// Vectores temporales reutilizables para cálculos sin basura innecesaria
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _vFrente = new THREE.Vector3();
const _vDerecha = new THREE.Vector3();
const _vArriba = new THREE.Vector3(0, 1, 0);
const _vArribaAlt = new THREE.Vector3(0, 0, -1);
const _vLocal = new THREE.Vector3();
const _vMiraLocal = new THREE.Vector3();
const _vProy = new THREE.Vector3();
const _quatTmp = new THREE.Quaternion();

function aVec3(valor, destino = new THREE.Vector3()) {
  if (!valor) return destino.set(0, 0, 0);
  if (valor.isVector3) return destino.copy(valor);
  if (Array.isArray(valor)) {
    return destino.set(Number(valor[0]) || 0, Number(valor[1]) || 0, Number(valor[2]) || 0);
  }
  return destino.set(Number(valor.x) || 0, Number(valor.y) || 0, Number(valor.z) || 0);
}

function aArreglo3(valor) {
  if (!valor) return [0, 0, 0];
  if (Array.isArray(valor)) return [Number(valor[0]) || 0, Number(valor[1]) || 0, Number(valor[2]) || 0];
  return [Number(valor.x) || 0, Number(valor.y) || 0, Number(valor.z) || 0];
}

function evaluarCurva(curva, p) {
  const u = lim(p, 0, 1);
  if (typeof curva === 'function') return curva(u);
  if (typeof curva === 'string' && curvas && typeof curvas[curva] === 'function') {
    return curvas[curva](u);
  }
  if (curvas && typeof curvas.smootherstep === 'function') {
    return curvas.smootherstep(u);
  }
  return u * u * u * (u * (u * 6 - 15) + 10);
}

function interpolarHaciaVec3(desde, hasta, k, destino) {
  if (typeof interpolarVec3 === 'function') {
    const res = interpolarVec3(aArreglo3(desde), aArreglo3(hasta), k);
    return aVec3(res, destino);
  }
  const v0 = aVec3(desde, _vA);
  const v1 = aVec3(hasta, _vB);
  return destino.set(
    mezcla(v0.x, v1.x, k),
    mezcla(v0.y, v1.y, k),
    mezcla(v0.z, v1.z, k),
  );
}

function obtenerCamara(ctx) {
  if (!ctx) return null;
  if (ctx.isCamera) return ctx;
  return ctx.camera || ctx.camara || null;
}

/**
 * Calcula un vector determinista de sacudida de impacto `[dx, dy, roll]`
 * con inversión de signo por frame y decaimiento exponencial.
 *
 * @param {number} t Tiempo actual en segundos.
 * @param {number} tImpacto Instante exacto del impacto en segundos.
 * @param {object} [opciones]
 * @returns {[number, number, number]} Desplazamiento `[dx, dy, roll]`.
 */
export function sacudidaImpacto(
  t,
  tImpacto,
  { intensidad = 0.2, duracion = 0.24, frecuencia = 60 } = {},
) {
  const dt = Number(t) - Number(tImpacto);
  const dur = Number(duracion);
  if (!Number.isFinite(dt) || !Number.isFinite(dur) || dur <= 0 || dt < 0 || dt >= dur) {
    return [0, 0, 0];
  }

  const u = lim(dt / dur, 0, 1);
  // Envolvente exponencial que aterriza limpiamente en 0 al final de la duración
  const envolvente = Math.exp(-5.4 * u) * (1 - u);
  const freq = Math.max(1, Number(frecuencia) || 60);
  const paso = Math.floor(dt * freq);

  // Inversión de signo alternada por cuadro para sensación de golpe físico
  const signoX = paso % 2 === 0 ? 1 : -1;
  const signoY = (paso + 1) % 2 === 0 ? 1 : -1;
  const signoRoll = Math.floor(paso / 2) % 2 === 0 ? 1 : -1;

  const modX = 0.72 + 0.28 * Math.sin(dt * freq * 1.37 + 0.5);
  const modY = 0.65 + 0.35 * Math.cos(dt * freq * 1.91 + 1.1);
  const modR = 0.7 + 0.3 * Math.sin(dt * freq * 1.13 + 2.0);

  const dx = signoX * intensidad * envolvente * modX;
  const dy = signoY * intensidad * 0.78 * envolvente * modY;
  const roll = signoRoll * intensidad * 0.14 * envolvente * modR;

  return [dx, dy, roll];
}

/**
 * Calcula la distancia mínima segura en formato vertical 9:16 (720×1280) para
 * encuadrar un volumen `[anchoObjetos, altoObjetos]` sin recortes laterales ni invasión
 * de las zonas seguras de titular o subtítulos.
 */
export function encuadrarSeguro9x16({
  anchoObjetos = 2.6,
  altoObjetos = 2.4,
  fov = 42,
  margen = 0.14,
  aspecto = 9 / 16,
} = {}) {
  const fovSeguro = lim(Number(fov) || 42, 10, 90);
  const tanMedio = Math.tan(THREE.MathUtils.degToRad(fovSeguro) * 0.5);
  const factorLibre = lim(1 - (Number(margen) || 0.14) * 2, 0.35, 0.96);
  const asp = Math.max(0.25, Number(aspecto) || 9 / 16);

  const distAlto = Math.max(0.2, Number(altoObjetos) || 2.4) / (2 * tanMedio * factorLibre);
  const distAncho = Math.max(0.2, Number(anchoObjetos) || 2.6) / (2 * tanMedio * asp * factorLibre);
  const distancia = Math.max(distAlto, distAncho);

  const altoVisible = 2 * distancia * tanMedio;
  const anchoVisible = altoVisible * asp;

  return {
    distancia,
    anchoVisible,
    altoVisible,
    fov: fovSeguro,
  };
}

/**
 * Convierte un encuadre de cámara 2D (`{ x, y, zoom }` en lienzo 720×1280) a su
 * equivalente geométrico exacto en cámara 3D (`{ pos, objetivo, fov, distancia }`).
 * Permite cortar o fundir entre planos 2D editoriales/tinta y escenas 3D sin saltos de escala.
 */
export function convertirCamara2Da3D({
  x = 360,
  y = 640,
  zoom = 1,
  ancho = 720,
  alto = 1280,
  altoMundo = 5.4,
  centroMundo = [0, 1.35, 0],
  fov = 42,
  ejeZ = null,
  compensarSubtitulos = 0,
} = {}) {
  const zSeg = lim(Number(zoom) || 1, 0.25, 6);
  const fovSeg = lim(Number(fov) || 42, 8, 90);
  const escalaPx = Math.max(0.0001, Number(altoMundo) || 5.4) / Math.max(1, Number(alto) || 1280);
  const desfaseX = ((Number(x) || ancho * 0.5) - ancho * 0.5) * escalaPx;
  const desfaseY = -((Number(y) || alto * 0.5) - alto * 0.5) * escalaPx;

  const altoVisible = (Number(altoMundo) || 5.4) / zSeg;
  const tanMedio = Math.tan(THREE.MathUtils.degToRad(fovSeg) * 0.5);
  const distancia = altoVisible / Math.max(1e-4, 2 * tanMedio);

  const centro = aArreglo3(centroMundo);
  const objetivo = [
    centro[0] + desfaseX,
    centro[1] + desfaseY + (Number(compensarSubtitulos) || 0),
    centro[2],
  ];
  const zCam = ejeZ !== null && Number.isFinite(Number(ejeZ)) ? Number(ejeZ) : objetivo[2] + distancia;

  return {
    pos: [objetivo[0], objetivo[1], zCam],
    objetivo,
    fov: fovSeg,
    distancia,
    altoVisible,
  };
}

/**
 * Inversa exacta de `convertirCamara2Da3D`: convierte una cámara 3D (`{ pos, objetivo, fov }`)
 * a coordenadas 2D (`{ x, y, zoom }`) en lienzo 720×1280 para transiciones 3D → 2D sin saltos.
 */
export function convertirCamara3Da2D({
  pos = [0, 1.35, 7],
  objetivo = [0, 1.35, 0],
  fov = 42,
  ancho = 720,
  alto = 1280,
  altoMundo = 5.4,
  centroMundo = [0, 1.35, 0],
} = {}) {
  const p = aArreglo3(pos);
  const o = aArreglo3(objetivo);
  const c = aArreglo3(centroMundo);
  const fovSeg = lim(Number(fov) || 42, 8, 90);

  const distancia = Math.max(0.05, Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]));
  const altoVisible = 2 * distancia * Math.tan(THREE.MathUtils.degToRad(fovSeg) * 0.5);
  const zoom = lim((Number(altoMundo) || 5.4) / Math.max(0.05, altoVisible), 0.25, 6);

  const escalaPx = Math.max(0.0001, Number(altoMundo) || 5.4) / Math.max(1, Number(alto) || 1280);
  const x = ancho * 0.5 + (o[0] - c[0]) / escalaPx;
  const y = alto * 0.5 - (o[1] - c[1]) / escalaPx;

  return {
    x,
    y,
    zoom,
    altoVisible,
    distancia,
  };
}

/**
 * Sincroniza determinísticamente una capa DOM/SVG 2D (tinta, HUD editorial o papel2d)
 * con la sacudida, el roll y la escala de la cámara 3D para que nunca se despeguen.
 */
export function sincronizarCapa2D(
  elemento,
  estadoCamara = null,
  {
    factorSacudida = 90,
    sincronizarRoll = true,
    escalaExtra = 1,
    opacidad = null,
    desfasePx = [0, 0],
  } = {},
) {
  if (!elemento || !elemento.style) return;

  const sac = Array.isArray(estadoCamara?.sacudida) ? estadoCamara.sacudida : [0, 0, 0];
  const tx = (Number(desfasePx?.[0]) || 0) + (Number(sac[0]) || 0) * factorSacudida;
  const ty = (Number(desfasePx?.[1]) || 0) - (Number(sac[1]) || 0) * factorSacudida;
  const rollRad = sincronizarRoll ? Number(estadoCamara?.roll) || 0 : 0;
  const esc = lim(Number(escalaExtra) || 1, 0.1, 6);

  const esNeutro =
    Math.abs(tx) < 0.05 &&
    Math.abs(ty) < 0.05 &&
    Math.abs(rollRad) < 1e-4 &&
    Math.abs(esc - 1) < 1e-4;

  elemento.style.transformOrigin = '50% 50%';
  elemento.style.transform = esNeutro
    ? 'none'
    : `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${(-rollRad).toFixed(5)}rad) scale(${esc.toFixed(4)})`;

  if (opacidad !== null && Number.isFinite(Number(opacidad))) {
    const op = lim(Number(opacidad), 0, 1);
    elemento.style.opacity = op.toFixed(4);
    elemento.style.display = op <= 0.001 ? 'none' : '';
  }
}

/**
 * Crea un controlador de cámara cinematográfica determinista vinculado a un contexto 3D,
 * con puente completo 2D ↔ 3D (proyección sin lag, plano 2D equivalente y dolly-zoom 2D↔3D).
 *
 * @param {object} ctx Contexto de escena con `camera` (o `camara`), o una instancia `THREE.Camera`.
 */
export function crearCamaraCine(ctx) {
  const posActual = new THREE.Vector3();
  const objActual = new THREE.Vector3();
  let ultimoEstado = {
    pos: [0, 3, 10],
    objetivo: [0, 1, 0],
    fov: 42,
    zoom: 1,
    roll: 0,
    sacudida: [0, 0, 0],
  };

  function aplicarEstado(pos, objetivo, fov = 42, roll = 0, sacudida = null, zoom = 1) {
    const cam = obtenerCamara(ctx);
    posActual.copy(pos);
    objActual.copy(objetivo);

    let rollTotal = Number(roll) || 0;
    const sacVec = Array.isArray(sacudida)
      ? [Number(sacudida[0]) || 0, Number(sacudida[1]) || 0, Number(sacudida[2]) || 0]
      : [0, 0, 0];

    if (sacVec[0] || sacVec[1] || sacVec[2]) {
      const [sx, sy, sr] = sacVec;
      _vFrente.subVectors(objActual, posActual);
      if (_vFrente.lengthSq() > 1e-6) {
        _vFrente.normalize();
        const refUp = Math.abs(_vFrente.dot(_vArriba)) > 0.992 ? _vArribaAlt : _vArriba;
        _vDerecha.crossVectors(_vFrente, refUp).normalize();
        _vC.crossVectors(_vDerecha, _vFrente).normalize();
        posActual.addScaledVector(_vDerecha, sx).addScaledVector(_vC, sy);
        objActual.addScaledVector(_vDerecha, sx * 0.65).addScaledVector(_vC, sy * 0.65);
      } else {
        posActual.x += sx;
        posActual.y += sy;
      }
      rollTotal += sr;
    }

    const fovFinal = Number.isFinite(Number(fov)) ? lim(Number(fov), 8, 120) : 42;
    const zoomFinal = Number.isFinite(Number(zoom)) ? lim(Number(zoom), 0.2, 8) : 1;

    if (cam) {
      cam.position.copy(posActual);

      let actualizarProy = false;
      if (cam.isPerspectiveCamera && Math.abs(cam.fov - fovFinal) > 1e-4) {
        cam.fov = fovFinal;
        actualizarProy = true;
      }
      if (Math.abs((cam.zoom ?? 1) - zoomFinal) > 1e-4) {
        cam.zoom = zoomFinal;
        actualizarProy = true;
      }
      if (actualizarProy && typeof cam.updateProjectionMatrix === 'function') {
        cam.updateProjectionMatrix();
      }

      // Evita gimbal flip en picados/cenitales verticales casi puros
      _vFrente.subVectors(objActual, posActual);
      if (_vFrente.lengthSq() > 1e-8) {
        _vFrente.normalize();
        if (Math.abs(_vFrente.dot(_vArriba)) > 0.992) {
          cam.up.copy(_vArribaAlt);
        } else {
          cam.up.copy(_vArriba);
        }
        cam.lookAt(objActual);
      } else {
        cam.up.copy(_vArriba);
      }

      if (Math.abs(rollTotal) > 1e-5) {
        cam.rotateZ(rollTotal);
      }

      // CRÍTICO para compatibilidad 2D↔3D: garantiza matriz mundial fresca en este mismo frame
      // para proyectar2D, billboards híbridos y capas 2D acopladas (0 frames de lag).
      if (typeof cam.updateMatrixWorld === 'function') {
        cam.updateMatrixWorld(true);
      }
    }

    ultimoEstado = {
      pos: [posActual.x, posActual.y, posActual.z],
      objetivo: [objActual.x, objActual.y, objActual.z],
      fov: fovFinal,
      zoom: zoomFinal,
      roll: rollTotal,
      sacudida: sacVec,
    };

    return ultimoEstado;
  }

  /**
   * Coloca la cámara en una posición y objetivo fijos.
   */
  function fijar({ pos = [0, 3, 10], objetivo = [0, 1, 0], fov = 42, roll = 0, sacudida = null, zoom = 1 } = {}) {
    const p = aVec3(pos, _vA);
    const o = aVec3(objetivo, _vB);
    return aplicarEstado(p, o, fov, roll, sacudida, zoom);
  }

  /**
   * Desliza la cámara entre dos posiciones y dos objetivos con curva de aceleración
   * y micro-empuje opcional para evitar planos estáticos.
   */
  function deslizar({
    desdePos = [0, 3, 10],
    hastaPos = [0, 3, 10],
    desdeObj = [0, 1, 0],
    hastaObj = [0, 1, 0],
    progreso = 0,
    curva = curvas.smootherstep,
    fovDesde = 42,
    fovHasta = 42,
    roll = 0,
    rollDesde = null,
    rollHasta = null,
    zoomDesde = 1,
    zoomHasta = 1,
    empujeHold = 0.002,
    sacudida = null,
  } = {}) {
    const p = lim(progreso, 0, 1);
    const k = evaluarCurva(curva, p);

    const pos = interpolarHaciaVec3(desdePos, hastaPos, k, new THREE.Vector3());
    const obj = interpolarHaciaVec3(desdeObj, hastaObj, k, new THREE.Vector3());

    // Micro-empuje hacia adelante para mantener respiración cinematográfica en holds
    if (Number.isFinite(empujeHold) && Math.abs(empujeHold) > 1e-6) {
      _vFrente.subVectors(obj, pos);
      const dist = _vFrente.length();
      if (dist > 1e-4) {
        _vFrente.divideScalar(dist);
        pos.addScaledVector(_vFrente, dist * empujeHold * p);
      }
    }

    const fov = mezcla(Number(fovDesde) || 42, Number(fovHasta) || 42, k);
    const zoom = mezcla(Number(zoomDesde) || 1, Number(zoomHasta) || 1, k);
    const rollActual =
      rollDesde !== null && rollHasta !== null
        ? mezcla(Number(rollDesde) || 0, Number(rollHasta) || 0, k)
        : Number(roll) || 0;

    return aplicarEstado(pos, obj, fov, rollActual, sacudida, zoom);
  }

  /**
   * Orbita la cámara alrededor de un centro en ángulo, radio y altura.
   */
  function orbita({
    centro = [0, 1, 0],
    radio = 10,
    radioFin = null,
    altura = 3.5,
    alturaFin = null,
    anguloInicio = 0,
    anguloFin = Math.PI * 0.5,
    progreso = 0,
    curva = curvas.smootherstep,
    fov = 42,
    fovFin = null,
    roll = 0,
    sacudida = null,
  } = {}) {
    const p = lim(progreso, 0, 1);
    const k = evaluarCurva(curva, p);

    const c = aVec3(centro, _vB);
    const ang = mezcla(anguloInicio, anguloFin, k);
    const r = radioFin !== null ? mezcla(radio, radioFin, k) : radio;
    const h = alturaFin !== null ? mezcla(altura, alturaFin, k) : altura;
    const fovActual = fovFin !== null ? mezcla(fov, fovFin, k) : fov;

    _vA.set(c.x + Math.sin(ang) * r, c.y + h, c.z + Math.cos(ang) * r);
    return aplicarEstado(_vA, c, fovActual, roll, sacudida, 1);
  }

  /**
   * Encuadre frontal de perspectiva teleobjetivo equivalente a cámara 2D plana (sin distorsión).
   * Ideal como punto de partida/llegada para alternar entre beats 2D y 3D.
   */
  function plano2D({
    centro = [0, 1.35, 0],
    altoVisible = 5.4,
    fov = 18,
    desfaseX = 0,
    desfaseY = 0,
    roll = 0,
    sacudida = null,
  } = {}) {
    const c = aArreglo3(centro);
    const fovSeg = lim(Number(fov) || 18, 8, 45);
    const dist = Math.max(0.5, Number(altoVisible) || 5.4) / (2 * Math.tan(THREE.MathUtils.degToRad(fovSeg) * 0.5));
    const obj = [c[0] + (Number(desfaseX) || 0), c[1] + (Number(desfaseY) || 0), c[2]];
    const pos = [obj[0], obj[1], obj[2] + dist];
    return aplicarEstado(aVec3(pos, _vA), aVec3(obj, _vB), fovSeg, roll, sacudida, 1);
  }

  /**
   * Transición cinematográfica 2D ↔ 3D por dolly-zoom compensado:
   * mantiene el tamaño aparente del sujeto mientras cambia el FOV y despliega el ángulo 3D,
   * sincronizando opcionalmente la capa 2D DOM/SVG (`elementoCapa2D`) sin saltos de escala.
   */
  function transicion2Da3D({
    progreso = 0,
    direccion = '2d_a_3d',
    curva = curvas.smootherstep,
    centro = [0, 1.35, 0],
    altoVisible = 5.4,
    fov2D = 18,
    fov3D = 44,
    pos3D = null,
    objetivo3D = null,
    desfaseAngulo = 0.28,
    desfaseAltura = 0.65,
    roll2D = 0,
    roll3D = 0,
    sacudida = null,
    elementoCapa2D = null,
    ventanaFundido2D = [0.08, 0.72],
  } = {}) {
    const p = lim(Number(progreso) || 0, 0, 1);
    const k = evaluarCurva(curva, p);
    const u = direccion === '3d_a_2d' ? 1 - k : k; // 0 = 2D plano, 1 = 3D completo

    const c = aArreglo3(centro);
    const fov2 = lim(Number(fov2D) || 18, 8, 45);
    const fov3 = lim(Number(fov3D) || 44, 15, 85);
    const fovActual = mezcla(fov2, fov3, u);

    // Distancia compensada por dolly-zoom: conserva altoVisible constante mientras cambia el FOV
    const alto = Math.max(0.5, Number(altoVisible) || 5.4);
    const distDolly = alto / (2 * Math.tan(THREE.MathUtils.degToRad(fovActual) * 0.5));

    const pos2D = new THREE.Vector3(c[0], c[1], c[2] + distDolly);
    const objDestino = objetivo3D ? aVec3(objetivo3D, new THREE.Vector3()) : new THREE.Vector3(c[0], c[1], c[2]);

    let posFinal;
    if (pos3D) {
      const p3 = aVec3(pos3D, new THREE.Vector3());
      // Interpola suavemente en dirección/altura manteniendo continuidad de escala con distDolly
      const dir3 = p3.clone().sub(objDestino);
      const dist3 = Math.max(0.2, dir3.length());
      dir3.normalize();
      const dir2 = new THREE.Vector3(0, 0, 1);
      const dirActual = dir2.lerp(dir3, u).normalize();
      const distActual = mezcla(distDolly, dist3, u * u);
      const objActualTmp = new THREE.Vector3(
        mezcla(c[0], objDestino.x, u),
        mezcla(c[1], objDestino.y, u),
        mezcla(c[2], objDestino.z, u),
      );
      posFinal = objActualTmp.clone().addScaledVector(dirActual, distActual);
      const rollActual = mezcla(Number(roll2D) || 0, Number(roll3D) || 0, u);
      const estado = aplicarEstado(posFinal, objActualTmp, fovActual, rollActual, sacudida, 1);
      if (elementoCapa2D) {
        const f0 = Number(ventanaFundido2D?.[0] ?? 0.08);
        const f1 = Math.max(f0 + 0.05, Number(ventanaFundido2D?.[1] ?? 0.72));
        const tFade = tramo(u, f0, f1, curvas.smootherstep);
        const op2D = 1 - tFade;
        const escala2D = 1 + tFade * 0.04;
        sincronizarCapa2D(elementoCapa2D, estado, {
          escalaExtra: escala2D,
          opacidad: op2D,
        });
      }
      return { ...estado, factor3D: u };
    }

    const ang = (Number(desfaseAngulo) || 0) * u;
    const alt = (Number(desfaseAltura) || 0) * u;
    posFinal = new THREE.Vector3(
      c[0] + Math.sin(ang) * distDolly,
      c[1] + alt,
      c[2] + Math.cos(ang) * distDolly,
    );
    const objActualTmp = new THREE.Vector3(
      mezcla(c[0], objDestino.x, u),
      mezcla(c[1], objDestino.y, u),
      mezcla(c[2], objDestino.z, u),
    );
    const rollActual = mezcla(Number(roll2D) || 0, Number(roll3D) || 0, u);
    const estado = aplicarEstado(posFinal, objActualTmp, fovActual, rollActual, sacudida, 1);

    if (elementoCapa2D) {
      const f0 = Number(ventanaFundido2D?.[0] ?? 0.08);
      const f1 = Math.max(f0 + 0.05, Number(ventanaFundido2D?.[1] ?? 0.72));
      const tFade = tramo(u, f0, f1, curvas.smootherstep);
      sincronizarCapa2D(elementoCapa2D, estado, {
        escalaExtra: 1 + tFade * 0.04,
        opacidad: 1 - tFade,
      });
    }

    return { ...estado, factor3D: u };
  }

  /**
   * Proyecta un punto 3D o un Object3D a coordenadas exactas de pantalla 2D (720×1280)
   * usando la matriz mundial vigente del frame actual (0 frames de desfase).
   */
  function proyectar2D(punto3D, ancho = 720, alto = 1280) {
    const cam = obtenerCamara(ctx);
    if (!cam) {
      return { x: ancho * 0.5, y: alto * 0.5, zNDC: 0, visible: false, distancia: 0, escalaPorUnidad: 100 };
    }
    if (typeof cam.updateMatrixWorld === 'function') cam.updateMatrixWorld(true);

    if (punto3D && punto3D.isObject3D && typeof punto3D.getWorldPosition === 'function') {
      punto3D.updateMatrixWorld(true);
      punto3D.getWorldPosition(_vProy);
    } else {
      aVec3(punto3D, _vProy);
    }

    const distancia = _vProy.distanceTo(cam.position);
    const dirCam = _vFrente.set(0, 0, -1).applyQuaternion(cam.quaternion);
    const alPunto = _vC.subVectors(_vProy, cam.position);
    const profundidad = alPunto.dot(dirCam);

    _vProy.project(cam);
    const x = (_vProy.x * 0.5 + 0.5) * ancho;
    const y = (-_vProy.y * 0.5 + 0.5) * alto;
    const visible = profundidad > 0 && _vProy.z >= -1 && _vProy.z <= 1;

    let escalaPorUnidad = 100;
    if (cam.isPerspectiveCamera && profundidad > 0.05) {
      const altoEnProf = 2 * profundidad * Math.tan(THREE.MathUtils.degToRad(cam.fov) * 0.5) / Math.max(0.1, cam.zoom || 1);
      escalaPorUnidad = alto / Math.max(0.01, altoEnProf);
    }

    return {
      x,
      y,
      zNDC: _vProy.z,
      visible,
      distancia,
      profundidad,
      escalaPorUnidad,
    };
  }

  /**
   * Cámara de persecución 100% determinista detrás de un Object3D usando su orientación mundial.
   * Sin estado acumulado entre frames: soporta scrubbing aleatorio idéntico al render secuencial.
   * Si se pasa `posicionEnTiempo(t)` y `suavidad > 0`, calcula una media causal pura en `t`.
   */
  function perseguir(
    objetivo3D,
    {
      distancia = 5.5,
      altura = 2.4,
      desfaseLateral = 0,
      suavidad = 0,
      t = null,
      posicionEnTiempo = null,
      fov = 46,
      mirarAdelante = 3.0,
      alturaObjetivo = 1.1,
      roll = 0,
      direccionFrontal = null,
      sacudida = null,
    } = {},
  ) {
    if (!objetivo3D && typeof posicionEnTiempo !== 'function') {
      return fijar({ fov, roll, sacudida });
    }

    const posObj = new THREE.Vector3();
    const factorSuave = lim(Number(suavidad) || 0, 0, 0.96);

    if (typeof posicionEnTiempo === 'function' && Number.isFinite(Number(t)) && factorSuave > 0) {
      // Filtro causal determinista de 5 muestras (independiente del orden de frames)
      const muestras = 5;
      const pasoDt = 0.04 + factorSuave * 0.08;
      let pesoTotal = 0;
      const acum = new THREE.Vector3();
      for (let i = 0; i < muestras; i += 1) {
        const ti = Math.max(0, Number(t) - i * pasoDt);
        const peso = Math.pow(factorSuave * 0.85 + 0.1, i);
        const pM = aVec3(posicionEnTiempo(ti), _vA);
        acum.addScaledVector(pM, peso);
        pesoTotal += peso;
      }
      posObj.copy(acum).divideScalar(Math.max(1e-6, pesoTotal));
    } else if (objetivo3D) {
      if (typeof objetivo3D.updateMatrixWorld === 'function') {
        objetivo3D.updateMatrixWorld(true);
      }
      if (typeof objetivo3D.getWorldPosition === 'function') {
        objetivo3D.getWorldPosition(posObj);
      } else {
        aVec3(objetivo3D.position, posObj);
      }
    }

    if (direccionFrontal) {
      aVec3(direccionFrontal, _vFrente);
    } else if (objetivo3D && typeof objetivo3D.getWorldQuaternion === 'function') {
      objetivo3D.getWorldQuaternion(_quatTmp);
      const ejeBase = objetivo3D.userData?.ejeFrente || [0, 0, 1];
      aVec3(ejeBase, _vFrente).applyQuaternion(_quatTmp);
    } else {
      _vFrente.set(0, 0, 1);
    }

    if (_vFrente.lengthSq() < 1e-6) _vFrente.set(0, 0, 1);
    _vFrente.normalize();

    _vDerecha.crossVectors(_vArriba, _vFrente);
    if (_vDerecha.lengthSq() < 1e-6) {
      _vDerecha.set(1, 0, 0);
    } else {
      _vDerecha.normalize();
    }

    const posDeseada = new THREE.Vector3()
      .copy(posObj)
      .addScaledVector(_vFrente, -distancia)
      .addScaledVector(_vDerecha, desfaseLateral);
    posDeseada.y += altura;

    const miraDeseada = new THREE.Vector3()
      .copy(posObj)
      .addScaledVector(_vFrente, mirarAdelante);
    miraDeseada.y += alturaObjetivo;

    return aplicarEstado(posDeseada, miraDeseada, fov, roll, sacudida, 1);
  }

  /**
   * Cámara POV montada directamente en el espacio local de un Object3D.
   */
  function povMontado(
    objetivo3D,
    {
      desfaseLocal = [0, 1.6, 0.2],
      objetivoMundo = null,
      mirarAdelante = 14,
      fov = 48,
      roll = 0,
      sacudida = null,
    } = {},
  ) {
    if (!objetivo3D) return fijar({ fov, roll, sacudida });

    if (typeof objetivo3D.updateMatrixWorld === 'function') {
      objetivo3D.updateMatrixWorld(true);
    }

    const desfase = aVec3(desfaseLocal, _vLocal);
    const posMundo = desfase.clone().applyMatrix4(objetivo3D.matrixWorld);

    let mira;
    if (objetivoMundo) {
      if (objetivoMundo.isObject3D && typeof objetivoMundo.getWorldPosition === 'function') {
        objetivoMundo.updateMatrixWorld(true);
        mira = objetivoMundo.getWorldPosition(new THREE.Vector3());
      } else {
        mira = aVec3(objetivoMundo, new THREE.Vector3());
      }
    } else {
      const ejeBase = aVec3(objetivo3D.userData?.ejeFrente || [0, 0, 1], _vFrente).normalize();
      _vMiraLocal.copy(desfase).addScaledVector(ejeBase, mirarAdelante);
      mira = _vMiraLocal.clone().applyMatrix4(objetivo3D.matrixWorld);
    }

    return aplicarEstado(posMundo, mira, fov, roll, sacudida, 1);
  }

  /**
   * Calcula el estado geométrico de un plano individual sin depender de estado previo mutable.
   */
  function evaluarPlanoSinAplicar(plano, tLocal, p, sacudida, estadoPrevioFin = null) {
    const tipo = plano.tipo || 'fijo';

    if (tipo === 'plano2d') {
      const c = aArreglo3(plano.centro || plano.objetivo || [0, 1.35, 0]);
      const fovSeg = lim(Number(plano.fov ?? 18), 8, 45);
      const altoVis = Math.max(0.5, Number(plano.altoVisible ?? 5.4));
      const dist = altoVis / (2 * Math.tan(THREE.MathUtils.degToRad(fovSeg) * 0.5));
      const dx = mezcla(Number(plano.desfaseXDesde ?? plano.desfaseX ?? 0), Number(plano.desfaseXHasta ?? plano.desfaseX ?? 0), evaluarCurva(plano.curva || curvas.smootherstep, p));
      const dy = mezcla(Number(plano.desfaseYDesde ?? plano.desfaseY ?? 0), Number(plano.desfaseYHasta ?? plano.desfaseY ?? 0), evaluarCurva(plano.curva || curvas.smootherstep, p));
      const obj = [c[0] + dx, c[1] + dy, c[2]];
      return {
        pos: [obj[0], obj[1], obj[2] + dist],
        objetivo: obj,
        fov: fovSeg,
        roll: Number(plano.roll) || 0,
        zoom: 1,
        sacudida,
      };
    }

    if (tipo === 'camara_2d') {
      const k = evaluarCurva(plano.curva || curvas.smootherstep, p);
      const d = plano.desde || {};
      const h = plano.hasta || d;
      const x = mezcla(d.x ?? 360, h.x ?? d.x ?? 360, k);
      const y = mezcla(d.y ?? 640, h.y ?? d.y ?? 640, k);
      const zoom2d = mezcla(d.zoom ?? 1, h.zoom ?? d.zoom ?? 1, k);
      const conv = convertirCamara2Da3D({
        x,
        y,
        zoom: zoom2d,
        altoMundo: plano.altoMundo ?? 5.4,
        centroMundo: plano.centroMundo ?? [0, 1.35, 0],
        fov: plano.fov ?? 22,
        compensarSubtitulos: plano.compensarSubtitulos ?? 0,
      });
      return {
        pos: conv.pos,
        objetivo: conv.objetivo,
        fov: conv.fov,
        roll: Number(plano.roll) || 0,
        zoom: 1,
        sacudida,
      };
    }

    if (tipo === 'transicion_2d_3d' || tipo === 'transicion_3d_2d') {
      return {
        __esTransicion2D3D: true,
        opciones: {
          ...plano,
          progreso: p,
          direccion: tipo === 'transicion_3d_2d' ? '3d_a_2d' : plano.direccion || '2d_a_3d',
          sacudida,
        },
      };
    }

    if (tipo === 'fijo') {
      const posBase = plano.enlazado && estadoPrevioFin ? estadoPrevioFin.pos : plano.pos || plano.desdePos || [0, 3, 10];
      const objBase = plano.enlazado && estadoPrevioFin ? estadoPrevioFin.objetivo : plano.objetivo || plano.desdeObj || [0, 1, 0];
      const empuje = plano.empujeHold !== undefined ? plano.empujeHold : 0.022;
      const fovBase = plano.fov ?? plano.fovDesde ?? (plano.enlazado && estadoPrevioFin ? estadoPrevioFin.fov : 42);
      const fovHasta = plano.fovHasta ?? fovBase - (empuje > 0 ? 0.6 : 0);
      const pos = aVec3(posBase, new THREE.Vector3());
      const obj = aVec3(objBase, new THREE.Vector3());
      if (Number.isFinite(empuje) && Math.abs(empuje) > 1e-6) {
        _vFrente.subVectors(obj, pos);
        const dist = _vFrente.length();
        if (dist > 1e-4) {
          _vFrente.divideScalar(dist);
          pos.addScaledVector(_vFrente, dist * empuje * p);
        }
      }
      return {
        pos: [pos.x, pos.y, pos.z],
        objetivo: [obj.x, obj.y, obj.z],
        fov: mezcla(fovBase, fovHasta, p),
        roll: Number(plano.roll) || 0,
        zoom: 1,
        sacudida,
      };
    }

    if (tipo === 'deslizar') {
      const k = evaluarCurva(plano.curva || curvas.smootherstep, p);
      const desdePos = plano.enlazado && estadoPrevioFin ? estadoPrevioFin.pos : plano.desdePos || [0, 3, 10];
      const hastaPos = plano.hastaPos ?? desdePos;
      const desdeObj = plano.enlazado && estadoPrevioFin ? estadoPrevioFin.objetivo : plano.desdeObj || [0, 1, 0];
      const hastaObj = plano.hastaObj ?? desdeObj;
      const pos = interpolarHaciaVec3(desdePos, hastaPos, k, new THREE.Vector3());
      const obj = interpolarHaciaVec3(desdeObj, hastaObj, k, new THREE.Vector3());
      const empuje = plano.empujeHold ?? 0.004;
      if (Number.isFinite(empuje) && Math.abs(empuje) > 1e-6) {
        _vFrente.subVectors(obj, pos);
        const dist = _vFrente.length();
        if (dist > 1e-4) {
          _vFrente.divideScalar(dist);
          pos.addScaledVector(_vFrente, dist * empuje * p);
        }
      }
      const fovDesde = plano.enlazado && estadoPrevioFin ? estadoPrevioFin.fov : plano.fovDesde ?? plano.fov ?? 42;
      const fovHasta = plano.fovHasta ?? plano.fov ?? fovDesde;
      const rollDesde = plano.rollDesde ?? (plano.enlazado && estadoPrevioFin ? estadoPrevioFin.roll : null);
      const rollHasta = plano.rollHasta ?? (rollDesde !== null ? plano.roll ?? rollDesde : null);
      return {
        pos: [pos.x, pos.y, pos.z],
        objetivo: [obj.x, obj.y, obj.z],
        fov: mezcla(fovDesde, fovHasta, k),
        roll: rollDesde !== null && rollHasta !== null ? mezcla(rollDesde, rollHasta, k) : Number(plano.roll) || 0,
        zoom: 1,
        sacudida,
      };
    }

    if (tipo === 'orbita') {
      const k = evaluarCurva(plano.curva || curvas.smootherstep, p);
      const c = aArreglo3(plano.centro || plano.objetivo || [0, 1, 0]);
      const ang = mezcla(plano.anguloInicio ?? 0, plano.anguloFin ?? Math.PI * 0.35, k);
      const r = plano.radioFin !== null && plano.radioFin !== undefined ? mezcla(plano.radio ?? 10, plano.radioFin, k) : plano.radio ?? 10;
      const h = plano.alturaFin !== null && plano.alturaFin !== undefined ? mezcla(plano.altura ?? 3.5, plano.alturaFin, k) : plano.altura ?? 3.5;
      const fov = plano.fovFin !== null && plano.fovFin !== undefined ? mezcla(plano.fov ?? plano.fovDesde ?? 42, plano.fovFin, k) : plano.fov ?? plano.fovDesde ?? 42;
      return {
        pos: [c[0] + Math.sin(ang) * r, c[1] + h, c[2] + Math.cos(ang) * r],
        objetivo: c,
        fov,
        roll: Number(plano.roll) || 0,
        zoom: 1,
        sacudida,
      };
    }

    if (tipo === 'grua') {
      const k = evaluarCurva(plano.curva || curvas.smootherstep, p);
      if (plano.desdePos && plano.hastaPos) {
        const pos = interpolarHaciaVec3(plano.desdePos, plano.hastaPos, k, new THREE.Vector3());
        const obj = interpolarHaciaVec3(plano.desdeObj || plano.objetivo || [0, 1, 0], plano.hastaObj || plano.objetivo || [0, 1, 0], k, new THREE.Vector3());
        return {
          pos: [pos.x, pos.y, pos.z],
          objetivo: [obj.x, obj.y, obj.z],
          fov: mezcla(plano.fovDesde ?? plano.fov ?? 44, plano.fovHasta ?? plano.fov ?? 40, k),
          roll: Number(plano.roll) || 0,
          zoom: 1,
          sacudida,
        };
      }
      const centro = aArreglo3(plano.centro || plano.objetivo || [0, 1, 0]);
      const ang = mezcla(plano.anguloInicio ?? plano.angulo ?? 0.25, plano.anguloFin ?? plano.angulo ?? 0.25, k);
      const r = mezcla(plano.radioInicio ?? plano.radio ?? 8, plano.radioFin ?? plano.radio ?? 14, k);
      const h = mezcla(plano.alturaInicio ?? 2, plano.alturaFin ?? 9, k);
      return {
        pos: [centro[0] + Math.sin(ang) * r, centro[1] + h, centro[2] + Math.cos(ang) * r],
        objetivo: [centro[0], mezcla(plano.objetivoYInicio ?? centro[1], plano.objetivoYFin ?? centro[1] + 0.8, k), centro[2]],
        fov: mezcla(plano.fovDesde ?? plano.fov ?? 44, plano.fovHasta ?? plano.fov ?? 40, k),
        roll: Number(plano.roll) || 0,
        zoom: 1,
        sacudida,
      };
    }

    return { __delegarTipo: tipo, sacudida };
  }

  /**
   * Ejecuta una secuencia ordenada de planos cinematográficos según `tLocal`,
   * soportando planos 3D, planos 2D equivalentes, transiciones 2D↔3D, enlazado automático
   * (`enlazado: true`) y mezcla suave entre planos (`transicionSeg`).
   */
  function secuenciaPlanos(tLocal, planos = []) {
    if (!Array.isArray(planos) || planos.length === 0) return null;

    const ordenados = [...planos].sort((a, b) => (Number(a.t0) || 0) - (Number(b.t0) || 0));
    let indice = 0;
    for (let i = 0; i < ordenados.length; i += 1) {
      const pl = ordenados[i];
      const t0 = Number(pl.t0) || 0;
      const t1 = Number(pl.t1) ?? t0;
      if (tLocal >= t0) {
        indice = i;
        if (tLocal <= t1) break;
      }
    }

    const plano = ordenados[indice];
    const t0 = Number(plano.t0) || 0;
    const t1 = Number(plano.t1) > t0 ? Number(plano.t1) : t0 + 0.001;
    const p = tramo(tLocal, t0, t1, curvas.lineal);

    // Evaluar sacudida opcional declarada en el plano
    let sacudida = null;
    if (typeof plano.sacudida === 'function') {
      sacudida = plano.sacudida(tLocal, p);
    } else if (plano.sacudida && typeof plano.sacudida === 'object') {
      sacudida = sacudidaImpacto(tLocal, plano.sacudida.tImpacto ?? t0, plano.sacudida);
    }

    // Evaluar estado final del plano anterior (100% puro) si se pidió enlace o mezcla
    let estadoPrevioFin = null;
    const durMezcla = Math.max(0, Number(plano.transicionSeg) || 0);
    if (indice > 0 && (plano.enlazado || (durMezcla > 0 && tLocal < t0 + durMezcla))) {
      const prev = ordenados[indice - 1];
      const prevRes = evaluarPlanoSinAplicar(prev, Number(prev.t1) || t0, 1, null, null);
      if (prevRes && !prevRes.__delegarTipo && !prevRes.__esTransicion2D3D) {
        estadoPrevioFin = prevRes;
      }
    }

    const evaluado = evaluarPlanoSinAplicar(plano, tLocal, p, sacudida, estadoPrevioFin);
    let estado = null;

    if (evaluado.__esTransicion2D3D) {
      estado = transicion2Da3D(evaluado.opciones);
    } else if (evaluado.__delegarTipo === 'perseguir') {
      const blanco = typeof plano.objetivo3D === 'function' ? plano.objetivo3D(tLocal, p) : plano.objetivo3D || plano.objetivo;
      estado = perseguir(blanco, { ...plano, t: tLocal, sacudida });
    } else if (evaluado.__delegarTipo === 'pov') {
      const blanco = typeof plano.objetivo3D === 'function' ? plano.objetivo3D(tLocal, p) : plano.objetivo3D || plano.objetivo;
      estado = povMontado(blanco, { ...plano, sacudida });
    } else {
      let posFinal = evaluado.pos;
      let objFinal = evaluado.objetivo;
      let fovFinal = evaluado.fov;
      let rollFinal = evaluado.roll;

      if (estadoPrevioFin && durMezcla > 0 && tLocal < t0 + durMezcla) {
        const km = evaluarCurva(curvas.smootherstep, (tLocal - t0) / durMezcla);
        posFinal = [
          mezcla(estadoPrevioFin.pos[0], posFinal[0], km),
          mezcla(estadoPrevioFin.pos[1], posFinal[1], km),
          mezcla(estadoPrevioFin.pos[2], posFinal[2], km),
        ];
        objFinal = [
          mezcla(estadoPrevioFin.objetivo[0], objFinal[0], km),
          mezcla(estadoPrevioFin.objetivo[1], objFinal[1], km),
          mezcla(estadoPrevioFin.objetivo[2], objFinal[2], km),
        ];
        fovFinal = mezcla(estadoPrevioFin.fov, fovFinal, km);
        rollFinal = mezcla(estadoPrevioFin.roll, rollFinal, km);
      }

      estado = aplicarEstado(
        aVec3(posFinal, _vA),
        aVec3(objFinal, _vB),
        fovFinal,
        rollFinal,
        sacudida,
        evaluado.zoom ?? 1,
      );
    }

    return { indice, plano, progreso: p, estado };
  }

  return {
    fijar,
    deslizar,
    orbita,
    plano2D,
    transicion2Da3D,
    proyectar2D,
    perseguir,
    povMontado,
    secuenciaPlanos,
    sincronizarCapa2D: (elemento, opts) => sincronizarCapa2D(elemento, ultimoEstado, opts),
    obtenerEstadoActual: () => ({ ...ultimoEstado }),
  };
}

/**
 * Crea una capa DOM determinista (`zIndex: 5550`) para fundidos, destellos
 * y barras cinematográficas letterbox.
 *
 * @param {HTMLElement|null} [contenedor=null] Contenedor padre; si es `null` usa `document.body`.
 */
export function crearTransicionCine(contenedor = null) {
  if (typeof document === 'undefined') {
    return {
      elemento: null,
      fundido() {},
      destello() {},
      barrasCine() {},
      ocultar() {},
      destruir() {},
    };
  }

  const padre = contenedor || document.body;
  const raiz = document.createElement('div');
  raiz.dataset.estudio3dTransicion = 'cine';
  Object.assign(raiz.style, {
    position: contenedor ? 'absolute' : 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    overflow: 'hidden',
    zIndex: '5550',
  });

  const capaFundido = document.createElement('div');
  Object.assign(capaFundido.style, {
    position: 'absolute',
    inset: '0',
    backgroundColor: '#000000',
    opacity: '0',
  });

  const capaDestello = document.createElement('div');
  Object.assign(capaDestello.style, {
    position: 'absolute',
    inset: '0',
    backgroundColor: '#ffffff',
    mixBlendMode: 'screen',
    opacity: '0',
  });

  const barraSup = document.createElement('div');
  Object.assign(barraSup.style, {
    position: 'absolute',
    top: '0',
    left: '0',
    right: '0',
    height: '0%',
    backgroundColor: '#050608',
  });

  const barraInf = document.createElement('div');
  Object.assign(barraInf.style, {
    position: 'absolute',
    bottom: '0',
    left: '0',
    right: '0',
    height: '0%',
    backgroundColor: '#050608',
  });

  raiz.appendChild(barraSup);
  raiz.appendChild(barraInf);
  raiz.appendChild(capaFundido);
  raiz.appendChild(capaDestello);
  if (padre) padre.appendChild(raiz);

  function fundido(opacidad = 0, color = '#000000') {
    const op = lim(Number(opacidad) || 0, 0, 1);
    capaFundido.style.backgroundColor = color;
    capaFundido.style.opacity = op.toFixed(4);
  }

  function destello(intensidad = 0, color = '#ffffff') {
    const op = lim(Number(intensidad) || 0, 0, 1);
    capaDestello.style.backgroundColor = color;
    capaDestello.style.opacity = op.toFixed(4);
  }

  function barrasCine(progreso = 0, porcentajeMax = 11.5) {
    const p = lim(Number(progreso) || 0, 0, 1);
    const alto = (p * porcentajeMax).toFixed(3) + '%';
    barraSup.style.height = alto;
    barraInf.style.height = alto;
  }

  function ocultar() {
    capaFundido.style.opacity = '0';
    capaDestello.style.opacity = '0';
    barraSup.style.height = '0%';
    barraInf.style.height = '0%';
  }

  function destruir() {
    if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
  }

  return {
    elemento: raiz,
    fundido,
    destello,
    barrasCine,
    ocultar,
    destruir,
  };
}
