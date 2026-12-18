// Primitivas deterministas de atmósfera, encuadre y coreografía de cámara 3D (@libreria/camara3d.js).
// Compatible defensivamente con `ctx.camaraRig`, `ctx.rigCamara` y acceso directo a `ctx.camara`.
import * as THREE from 'three';
import {
  easing,
  mezclar,
  progresoTramo,
  aplicarMicroMovimientoCamara,
} from '@motor/escenaBase.js';

const ARRIBA = new THREE.Vector3(0, 1, 0);

function acotar01(valor) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function numeroSeguro(valor, respaldo = 0) {
  const n = Number(valor);
  return Number.isFinite(n) ? n : respaldo;
}

function hashDeterminista(semilla) {
  const s = Math.sin(numeroSeguro(semilla, 1) * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function aVector3(entrada, respaldo = [0, 0, 0]) {
  if (entrada instanceof THREE.Vector3) return entrada.clone();
  if (Array.isArray(entrada)) {
    return new THREE.Vector3(
      numeroSeguro(entrada[0], respaldo[0]),
      numeroSeguro(entrada[1], respaldo[1]),
      numeroSeguro(entrada[2], respaldo[2])
    );
  }
  if (entrada && typeof entrada === 'object') {
    return new THREE.Vector3(
      numeroSeguro(entrada.x, respaldo[0]),
      numeroSeguro(entrada.y, respaldo[1]),
      numeroSeguro(entrada.z, respaldo[2])
    );
  }
  return new THREE.Vector3(respaldo[0], respaldo[1], respaldo[2]);
}

function resolverRigYCamara(ctx) {
  const rig = ctx?.camaraRig || ctx?.rigCamara || null;
  const camara = ctx?.camara || null;
  return { rig, camara };
}

function aplicarEstadoCamara(ctx, posVec3, objVec3, zoom, { deriva = 0, tDeriva = 0, micro = null, progreso = 0 } = {}) {
  const { rig, camara } = resolverRigYCamara(ctx);
  const zoomFinal = Math.max(0.05, numeroSeguro(zoom, 1));
  const intensidadDeriva = Math.max(0, numeroSeguro(deriva, 0));

  const tieneRigMotor = Boolean(rig && rig.posicion && rig.objetivo && typeof rig.posicion.set === 'function');

  if (tieneRigMotor) {
    rig.posicion.copy(posVec3);
    rig.objetivo.copy(objVec3);
    rig.zoom = zoomFinal;
    if (intensidadDeriva > 0 && typeof rig.derivaSutil === 'function') {
      rig.derivaSutil(tDeriva, intensidadDeriva);
    } else if (typeof rig.aplicar === 'function') {
      rig.aplicar();
    } else if (camara) {
      camara.position.copy(posVec3);
      camara.lookAt(objVec3);
      camara.zoom = zoomFinal;
    }
  } else {
    // Soporte defensivo para rigs Object3D (ej. proyectos antiguos) o cámara directa sin rig
    if (rig && rig.position && typeof rig.position.set === 'function') {
      rig.position.set(0, 0, 0);
      if (rig.rotation && typeof rig.rotation.set === 'function') rig.rotation.set(0, 0, 0);
    }
    if (camara && camara.position) {
      const dx = intensidadDeriva > 0 ? Math.sin(tDeriva * 1.15) * 0.065 * intensidadDeriva : 0;
      const dy = intensidadDeriva > 0 ? Math.cos(tDeriva * 0.85) * 0.045 * intensidadDeriva : 0;
      const dz = intensidadDeriva > 0 ? Math.sin(tDeriva * 0.72 + 1.1) * 0.055 * intensidadDeriva : 0;
      const dZoom = intensidadDeriva > 0 ? Math.sin(tDeriva * 0.95) * 0.008 * intensidadDeriva : 0;
      camara.position.set(posVec3.x + dx, posVec3.y + dy, posVec3.z + dz);
      camara.lookAt(objVec3);
      camara.zoom = Math.max(0.05, zoomFinal + dZoom);
    }
  }

  if (camara) {
    if (micro && typeof micro === 'object') {
      aplicarMicroMovimientoCamara(camara, progreso, {
        posBase: { x: camara.position.x, y: camara.position.y, z: camara.position.z },
        rotBase: { x: camara.rotation.x, y: camara.rotation.y, z: camara.rotation.z },
        ...micro,
      });
    }
    if (typeof camara.updateProjectionMatrix === 'function') {
      camara.updateProjectionMatrix();
    }
    if (typeof camara.updateMatrixWorld === 'function') {
      camara.updateMatrixWorld(true);
    }
  }
}

/**
 * Catálogo determinista de atmósferas 3D (iluminación, fondo y niebla).
 * Pensado para garantizar contraste legible y reversibilidad total al hacer scrub.
 */
export const ATMOSFERAS_3D = Object.freeze({
  estudio_claro: Object.freeze({
    presetMotor: 'estudio_claro',
    fondoHex: 0xedf2f6,
    luzSolIntensidad: 1.55,
    luzSolColor: 0xffffff,
    luzHemiIntensidad: 1.05,
    mostrarCesped: false,
    niebla: null,
  }),
  estudio_oscuro: Object.freeze({
    presetMotor: 'estudio_oscuro',
    fondoHex: 0x1a1e24,
    luzSolIntensidad: 1.52,
    luzSolColor: 0xeaf2ff,
    luzHemiIntensidad: 0.65,
    mostrarCesped: false,
    niebla: null,
  }),
  tecnico: Object.freeze({
    presetMotor: 'blueprint_luminoso',
    fondoHex: 0x163a6b,
    luzSolIntensidad: 1.72,
    luzSolColor: 0xe8f4ff,
    luzHemiIntensidad: 0.82,
    mostrarCesped: false,
    niebla: null,
  }),
  alerta: Object.freeze({
    presetMotor: 'estudio_oscuro',
    fondoHex: 0x2a1418,
    luzSolIntensidad: 1.45,
    luzSolColor: 0xffd2cc,
    luzHemiIntensidad: 0.58,
    mostrarCesped: false,
    niebla: Object.freeze({ colorHex: 0x2a1418, cerca: 12, lejos: 36 }),
  }),
  calido: Object.freeze({
    presetMotor: 'maqueta_diorama',
    fondoHex: 0xf4eee2,
    luzSolIntensidad: 1.52,
    luzSolColor: 0xfff6e5,
    luzHemiIntensidad: 1.06,
    mostrarCesped: false,
    niebla: null,
  }),
  verde_mate: Object.freeze({
    presetMotor: 'clay_mate',
    fondoHex: 0xe6efe9,
    luzSolIntensidad: 1.48,
    luzSolColor: 0xfffdf5,
    luzHemiIntensidad: 1.08,
    mostrarCesped: false,
    niebla: null,
  }),
  noche: Object.freeze({
    presetMotor: 'estudio_oscuro',
    fondoHex: 0x243247,
    luzSolIntensidad: 0.62,
    luzSolColor: 0xb8cce8,
    luzHemiIntensidad: 0.72,
    mostrarCesped: false,
    niebla: Object.freeze({ colorHex: 0x243247, cerca: 14, lejos: 40 }),
  }),
  exterior_sol: Object.freeze({
    presetMotor: 'exterior_sol',
    fondoHex: 0xd2e4f4,
    luzSolIntensidad: 1.72,
    luzSolColor: 0xfffdf5,
    luzHemiIntensidad: 0.9,
    mostrarCesped: true,
    niebla: null,
  }),
});

/**
 * Aplica de forma determinista y reversible una atmósfera 3D (preset o configuración parcial),
 * incluyendo fondo, niebla, intensidades de luz y color opcional de suelos.
 *
 * @param {object} ctx Contexto del beat.
 * @param {string|object} [presetOConfig='estudio_claro'] Clave de `ATMOSFERAS_3D` u objeto parcial.
 * @param {object} [opciones={}]
 */
export function aplicarAtmosfera(
  ctx,
  presetOConfig = 'estudio_claro',
  { suelos = [], intensidadSol, intensidadHemi, fondoHex, niebla, mostrarCesped, colorSol } = {}
) {
  if (!ctx) return null;

  const base =
    typeof presetOConfig === 'string'
      ? ATMOSFERAS_3D[presetOConfig] || ATMOSFERAS_3D.estudio_claro
      : {
          ...(presetOConfig?.preset && ATMOSFERAS_3D[presetOConfig.preset]
            ? ATMOSFERAS_3D[presetOConfig.preset]
            : ATMOSFERAS_3D.estudio_claro),
          ...(presetOConfig || {}),
        };

  const cfg = {
    preset: base.presetMotor || 'estudio_claro',
    fondoHex: fondoHex !== undefined ? fondoHex : base.fondoHex,
    luzSolIntensidad: intensidadSol !== undefined ? intensidadSol : base.luzSolIntensidad,
    luzSolColor: colorSol !== undefined ? colorSol : base.luzSolColor,
    luzHemiIntensidad: intensidadHemi !== undefined ? intensidadHemi : base.luzHemiIntensidad,
    mostrarCesped: mostrarCesped !== undefined ? Boolean(mostrarCesped) : Boolean(base.mostrarCesped),
    niebla: niebla !== undefined ? niebla : base.niebla,
  };

  if (typeof ctx.configurarEntorno === 'function') {
    ctx.configurarEntorno(cfg);
  } else {
    if (ctx.escena && cfg.fondoHex !== undefined) {
      ctx.escena.background = new THREE.Color(cfg.fondoHex);
    }
    if (ctx.escena) {
      ctx.escena.fog = cfg.niebla
        ? new THREE.Fog(cfg.niebla.colorHex ?? cfg.fondoHex, cfg.niebla.cerca ?? 14, cfg.niebla.lejos ?? 42)
        : null;
    }
    const luzSol = ctx.luzSol || ctx.luces?.sol || ctx.luces?.direccional;
    const luzHemi = ctx.luzHemisferica || ctx.luces?.ambiente || ctx.luces?.hemisferica;
    if (luzSol) {
      if (cfg.luzSolIntensidad !== undefined) luzSol.intensity = cfg.luzSolIntensidad;
      if (cfg.luzSolColor !== undefined && luzSol.color) luzSol.color.set(cfg.luzSolColor);
    }
    if (luzHemi && cfg.luzHemiIntensidad !== undefined) {
      luzHemi.intensity = cfg.luzHemiIntensidad;
    }
  }

  if (Array.isArray(suelos) && cfg.fondoHex !== undefined) {
    for (const item of suelos) {
      const malla = item?.suelo || item;
      const mat = malla?.material;
      if (!mat) continue;
      const lista = Array.isArray(mat) ? mat : [mat];
      for (const m of lista) {
        if (m && m.color && typeof m.color.set === 'function') {
          m.color.set(cfg.fondoHex);
        }
      }
    }
  }

  return cfg;
}

/**
 * Fija una posición, objetivo y zoom de cámara 3D con deriva determinista opcional.
 *
 * @param {object} ctx Contexto del beat.
 * @param {object} [opciones={}]
 */
export function fijarCamara3D(ctx, { pos = [0, 3, 10], objetivo = [0, 0, 0], zoom = 1, deriva = 0.45 } = {}) {
  if (!ctx) return;
  const vPos = aVector3(pos, [0, 3, 10]);
  const vObj = aVector3(objetivo, [0, 0, 0]);
  const t = numeroSeguro(ctx.tGlobal, numeroSeguro(ctx.tLocal, 0));
  aplicarEstadoCamara(ctx, vPos, vObj, zoom, { deriva, tDeriva: t });
}

/**
 * Interpola la cámara 3D entre `desde` y `hasta` (`{ pos|posicion, objetivo, zoom }`) con deriva y micro-movimiento opcional.
 *
 * @param {object} ctx Contexto del beat.
 * @param {object} [opciones={}]
 */
export function moverCamara3D(
  ctx,
  { desde = {}, hasta = {}, progreso = 0, curva = easing.easeInOutCubic, deriva = 0.5, micro = null } = {}
) {
  if (!ctx) return;
  const p = acotar01(progreso);
  const fnCurva = typeof curva === 'function' ? curva : easing.easeInOutCubic;
  const f = fnCurva(p);

  const posA = aVector3(desde.pos ?? desde.posicion, [0, 3, 10]);
  const posB = aVector3(hasta.pos ?? hasta.posicion, [posA.x, posA.y, posA.z]);
  const objA = aVector3(desde.objetivo, [0, 0, 0]);
  const objB = aVector3(hasta.objetivo, [objA.x, objA.y, objA.z]);

  const posActual = new THREE.Vector3().lerpVectors(posA, posB, f);
  const objActual = new THREE.Vector3().lerpVectors(objA, objB, f);
  const zoomActual = mezclar(numeroSeguro(desde.zoom, 1), numeroSeguro(hasta.zoom, numeroSeguro(desde.zoom, 1)), f);

  const t = numeroSeguro(ctx.tGlobal, numeroSeguro(ctx.tLocal, 0));
  aplicarEstadoCamara(ctx, posActual, objActual, zoomActual, { deriva, tDeriva: t, micro, progreso: p });
}

/**
 * Ejecuta coreografías deterministas de cámara 3D componibles para dar variedad entre beats
 * sin reescribir matemáticas de encuadre.
 *
 * Tipos soportados: `'dolly'`, `'orbita'`, `'paneo'`, `'zoomImpacto'`, `'sacudida'`, `'respiracion'`
 * (alias: `'orbita_corta'` → `'orbita'`, `'punch'` → `'zoomImpacto'`).
 *
 * @param {object} ctx Contexto del beat.
 * @param {object} [opciones={}]
 */
export function coreografiaCamara3D(
  ctx,
  {
    tipo = 'dolly',
    progreso = 0,
    tLocal = 0,
    pos = [0, 3, 10],
    objetivo = [0, 0, 0],
    zoom = 1,
    intensidad = 1,
    direccion = 1,
    tImpacto = 0.4,
    semilla = 1,
    deriva = 0.25,
  } = {}
) {
  if (!ctx) return;
  const p = acotar01(progreso);
  const t = numeroSeguro(tLocal, numeroSeguro(ctx.tLocal, 0));
  const posBase = aVector3(pos, [0, 3, 10]);
  const objBase = aVector3(objetivo, [0, 0, 0]);
  const zoomBase = Math.max(0.05, numeroSeguro(zoom, 1));
  const amp = numeroSeguro(intensidad, 1);
  const dir = numeroSeguro(direccion, 1) >= 0 ? 1 : -1;
  const sem = numeroSeguro(semilla, 1);
  const faseSem = hashDeterminista(sem) * Math.PI * 2;

  const tipoNorm = tipo === 'orbita_corta' ? 'orbita' : tipo === 'punch' ? 'zoomImpacto' : tipo;

  const posFinal = posBase.clone();
  const objFinal = objBase.clone();
  let zoomFinal = zoomBase;
  let derivaEfectiva = deriva;

  if (tipoNorm === 'dolly') {
    const f = easing.easeInOutCubic(p);
    const delta = posBase.clone().sub(objBase);
    const dist = Math.max(0.25, delta.length());
    const factorDist = 1 - dir * 0.14 * amp * f;
    posFinal.copy(objBase).add(delta.normalize().multiplyScalar(Math.max(0.5, dist * factorDist)));
    zoomFinal = zoomBase * (1 + dir * 0.08 * amp * f);
  } else if (tipoNorm === 'orbita') {
    const f = easing.easeInOutCubic(p);
    const angMax = 0.26 * amp * dir; // ~15°
    const ang = mezclar(-angMax * 0.5, angMax * 0.5, f);
    const rel = posBase.clone().sub(objBase);
    rel.applyAxisAngle(ARRIBA, ang);
    rel.y += Math.sin(p * Math.PI) * 0.22 * amp;
    posFinal.copy(objBase).add(rel);
  } else if (tipoNorm === 'paneo') {
    const f = easing.easeInOutCubic(p);
    const frente = objBase.clone().sub(posBase);
    if (frente.lengthSq() < 1e-6) frente.set(0, 0, -1);
    frente.normalize();
    const derecha = new THREE.Vector3().crossVectors(frente, ARRIBA);
    if (derecha.lengthSq() < 1e-6) derecha.set(1, 0, 0);
    derecha.normalize();
    const desplazamiento = mezclar(-0.55, 0.55, f) * amp * dir;
    posFinal.addScaledVector(derecha, desplazamiento);
    objFinal.addScaledVector(derecha, desplazamiento * 0.65);
  } else if (tipoNorm === 'zoomImpacto') {
    // Si `tImpacto <= 1` se evalúa sobre `progreso`; si `> 1`, sobre `tLocal` en segundos.
    const usarSeg = tImpacto > 1;
    const reloj = usarSeg ? t : p;
    const durVentana = usarSeg ? 0.42 : 0.24;
    const pico = tImpacto + durVentana * 0.25;
    let k = 0;
    if (reloj >= tImpacto && reloj <= tImpacto + durVentana) {
      k =
        reloj <= pico
          ? progresoTramo(reloj, tImpacto, pico, easing.easeOutCubic)
          : 1 - progresoTramo(reloj, pico, tImpacto + durVentana, easing.easeOutCubic);
    }
    zoomFinal = zoomBase * (1 + 0.12 * amp * k);
    const empuje = objBase.clone().sub(posBase).normalize();
    posFinal.addScaledVector(empuje, 0.35 * amp * k);
  } else if (tipoNorm === 'sacudida') {
    const usarSeg = tImpacto > 1;
    const reloj = usarSeg ? t : p;
    const durSac = usarSeg ? 0.35 : 0.22;
    const dt = reloj - tImpacto;
    if (dt >= 0 && dt <= durSac) {
      const u = dt / Math.max(0.01, durSac);
      const caida = (1 - u) * (1 - u);
      const sx = Math.sin(u * 42 + faseSem) * 0.16 * amp * caida * dir;
      const sy = Math.cos(u * 35 + faseSem * 0.7) * 0.11 * amp * caida;
      posFinal.x += sx;
      posFinal.y += sy;
      objFinal.x += sx * 0.45;
      objFinal.y += sy * 0.45;
    }
  } else if (tipoNorm === 'respiracion') {
    const reloj = t > 0 ? t : p * 5;
    posFinal.x += Math.sin(reloj * 1.1 + faseSem) * 0.14 * amp * dir;
    posFinal.y += Math.cos(reloj * 0.85 + faseSem * 0.5) * 0.09 * amp;
    zoomFinal = zoomBase * (1 + Math.sin(reloj * 1.3 + faseSem) * 0.025 * amp);
    derivaEfectiva = 0;
  }

  const tDeriva = numeroSeguro(ctx.tGlobal, t);
  aplicarEstadoCamara(ctx, posFinal, objFinal, zoomFinal, { deriva: derivaEfectiva, tDeriva, progreso: p });
}
