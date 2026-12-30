// Física 3D determinista y anti-traspaso unificada (@libreria/fisica3d.js).
// Combina dos capas complementarias en metros (Y arriba, gravedad -9.8 m/s²):
//   1. Colocación estática síncrona (0 ms): cajas compuestas, asentarSobre(), separarSinTraspasar() y auditarTraspasos().
//   2. Motor rígido determinista pre-simulado (Rapier3D WASM con CCD): crearMundoFisico() y simularEscenaFisica().
//      Simula una sola vez a paso fijo y reproduce cualquier instante con poner(t) en O(1),
//      garantizando 0 traspasos entre objetos dinámicos, muebles, mesas y paredes en renders paralelos.
import * as THREE from 'three';

export const GRAVEDAD_DEFECTO = [0, -9.8, 0];

/** Propiedades físicas por defecto por material (densidad kg/m³, fricción, rebote). */
export const MATERIALES_FISICA = {
  madera: { densidad: 650, friccion: 0.55, rebote: 0.25 },
  metal: { densidad: 7800, friccion: 0.35, rebote: 0.35 },
  vidrio: { densidad: 2500, friccion: 0.25, rebote: 0.2 },
  plastico: { densidad: 1100, friccion: 0.45, rebote: 0.4 },
  goma: { densidad: 1200, friccion: 0.85, rebote: 0.72 },
  piedra: { densidad: 2400, friccion: 0.65, rebote: 0.15 },
  ceramica: { densidad: 2300, friccion: 0.4, rebote: 0.18 },
  carton: { densidad: 350, friccion: 0.6, rebote: 0.12 },
  tela: { densidad: 300, friccion: 0.75, rebote: 0.08 },
  hielo: { densidad: 917, friccion: 0.06, rebote: 0.2 },
};

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _m1 = new THREE.Matrix4();
const _m2 = new THREE.Matrix4();
const _b1 = new THREE.Box3();
const _b2 = new THREE.Box3();

let _promesaRapier = null;
let _rapierListo = null;
let _contadorMundos = 0;

/** Devuelve el Object3D raíz de una pieza o envoltorio ({ marco, grupo, g }). */
export function raizDe(obj) {
  return obj?.marco || obj?.grupo || obj?.g || obj || null;
}

function esAncestro(posibleAncestro, nodo) {
  for (let p = nodo; p; p = p.parent) {
    if (p === posibleAncestro) return true;
  }
  return false;
}

function esMallaColisionable(malla) {
  if (!malla || !malla.isMesh) return false;
  if (malla.userData?.sinColision) return false;
  const pos = malla.geometry?.attributes?.position;
  if (!pos || !pos.count) return false;
  const mat = Array.isArray(malla.material) ? malla.material[0] : malla.material;
  if (mat) {
    if (mat.visible === false) return false;
    if (mat.depthWrite === false) return false;
    if (mat.transparent && mat.opacity < 0.15) return false;
  }
  return true;
}

function propiedadesMaterial(material = 'madera', { friccion, rebote, densidad } = {}) {
  const base = MATERIALES_FISICA[material] || MATERIALES_FISICA.madera;
  return {
    nombre: MATERIALES_FISICA[material] ? material : 'madera',
    densidad: densidad ?? base.densidad,
    friccion: friccion ?? base.friccion,
    rebote: rebote ?? base.rebote,
  };
}

/**
 * Extrae cajas compuestas (Box3) de las mallas visibles de un objeto 3D.
 * Si el objeto define `userData.colisionadores` (`[{ min: [x,y,z], max: [x,y,z] }]` en espacio local),
 * los usa directamente; si no, extrae las cajas de sus mallas hijas (conservando patas de mesas, repisas, etc.).
 */
export function extraerCajasCompuestas(
  obj,
  { maxCajas = 32, margen = 0, enLocal = false } = {}
) {
  const raiz = raizDe(obj);
  if (!raiz) return [];

  raiz.updateMatrixWorld(true);
  const invRaiz = enLocal ? _m1.copy(raiz.matrixWorld).invert() : null;
  const cajas = [];

  if (Array.isArray(raiz.userData?.colisionadores) && raiz.userData.colisionadores.length > 0) {
    for (const col of raiz.userData.colisionadores) {
      if (!col?.min || !col?.max) continue;
      const caja = new THREE.Box3(
        new THREE.Vector3(col.min[0], col.min[1], col.min[2]),
        new THREE.Vector3(col.max[0], col.max[1], col.max[2])
      );
      if (!enLocal) caja.applyMatrix4(raiz.matrixWorld);
      if (margen !== 0) caja.expandByScalar(margen);
      if (!caja.isEmpty()) cajas.push(caja);
    }
    if (cajas.length > 0) return cajas;
  }

  raiz.traverseVisible((nodo) => {
    if (nodo.userData?.sinColision) return;
    if (!esMallaColisionable(nodo)) return;
    if (!nodo.geometry.boundingBox) nodo.geometry.computeBoundingBox();
    const bb = nodo.geometry.boundingBox;
    if (!bb || bb.isEmpty()) return;

    const agregarConMatriz = (matrizMundo) => {
      const caja = bb.clone();
      if (enLocal) {
        _m2.copy(invRaiz).multiply(matrizMundo);
        caja.applyMatrix4(_m2);
      } else {
        caja.applyMatrix4(matrizMundo);
      }
      if (margen !== 0) caja.expandByScalar(margen);
      if (!caja.isEmpty()) cajas.push(caja);
    };

    if (nodo.isInstancedMesh) {
      const limite = Math.min(nodo.count || 0, maxCajas);
      const mi = new THREE.Matrix4();
      const mw = new THREE.Matrix4();
      for (let i = 0; i < limite; i += 1) {
        nodo.getMatrixAt(i, mi);
        mw.copy(nodo.matrixWorld).multiply(mi);
        agregarConMatriz(mw);
      }
    } else {
      agregarConMatriz(nodo.matrixWorld);
    }
  });

  if (cajas.length <= maxCajas) return cajas;

  // Compacta por cercanía agrupando en bloques cuando una pieza tiene demasiadas submallas
  const paso = Math.ceil(cajas.length / maxCajas);
  const reducidas = [];
  for (let i = 0; i < cajas.length; i += paso) {
    const grupo = cajas[i].clone();
    for (let j = i + 1; j < Math.min(i + paso, cajas.length); j += 1) {
      grupo.union(cajas[j]);
    }
    reducidas.push(grupo);
  }
  return reducidas;
}

function cajasDeObjeto(obj, usarCajasCompuestas = true) {
  const raiz = raizDe(obj);
  if (!raiz) return [];
  if (usarCajasCompuestas) {
    const comp = extraerCajasCompuestas(raiz);
    if (comp.length > 0) return comp;
  }
  raiz.updateMatrixWorld(true);
  const caja = new THREE.Box3().setFromObject(raiz);
  return caja.isEmpty() ? [] : [caja];
}

/**
 * 1. Asienta `obj` sobre un nivel `sueloY` o sobre la superficie exacta de otro objeto 3D.
 * Usa las cajas compuestas bajo la huella XZ del objeto para respetar repisas, tapas y escalones.
 */
export function asentarSobre(
  obj,
  soporteOSueloY = 0,
  { holgura = 0, usarCajasCompuestas = true } = {}
) {
  const raiz = raizDe(obj);
  if (!raiz) return { movido: false, deltaY: 0, ySuperficie: 0 };

  raiz.updateMatrixWorld(true);
  const boxObj = new THREE.Box3().setFromObject(raiz);
  if (boxObj.isEmpty() || !Number.isFinite(boxObj.min.y)) {
    return { movido: false, deltaY: 0, ySuperficie: 0 };
  }

  let yDestino = Number.isFinite(Number(soporteOSueloY)) ? Number(soporteOSueloY) : 0;

  if (soporteOSueloY && typeof soporteOSueloY === 'object') {
    const cajasSoporte = cajasDeObjeto(soporteOSueloY, usarCajasCompuestas);
    let maxBajoHuella = -Infinity;
    let maxGlobal = -Infinity;

    for (const c of cajasSoporte) {
      if (c.max.y > maxGlobal) maxGlobal = c.max.y;
      const solapaX = c.max.x >= boxObj.min.x - 1e-4 && c.min.x <= boxObj.max.x + 1e-4;
      const solapaZ = c.max.z >= boxObj.min.z - 1e-4 && c.min.z <= boxObj.max.z + 1e-4;
      if (solapaX && solapaZ && c.max.y > maxBajoHuella) {
        maxBajoHuella = c.max.y;
      }
    }

    if (Number.isFinite(maxBajoHuella)) {
      yDestino = maxBajoHuella;
    } else if (Number.isFinite(maxGlobal)) {
      yDestino = maxGlobal;
    }
  }

  const deltaY = yDestino + holgura - boxObj.min.y;
  if (Math.abs(deltaY) > 1e-6) {
    raiz.position.y += deltaY;
    raiz.updateMatrixWorld(true);
  }

  return {
    movido: Math.abs(deltaY) > 1e-6,
    deltaY: Number(deltaY.toFixed(5)),
    ySuperficie: Number(yDestino.toFixed(5)),
  };
}

/**
 * 2. Empuja `objMovil` fuera de cualquier obstáculo usando cajas compuestas y vector de mínima penetración.
 * Soporta resolución en plano horizontal (`ejes: 'xz'`) o en 3D completo (`ejes: 'xyz'`).
 */
export function separarSinTraspasar(
  objMovil,
  obstaculos = [],
  { margen = 0.015, ejes = 'xz', iteraciones = 8, usarCajasCompuestas = true } = {}
) {
  const raiz = raizDe(objMovil);
  if (!raiz) {
    return { movido: false, dx: 0, dy: 0, dz: 0, iteracionesUsadas: 0, sinTraspasos: true };
  }

  const lista = (Array.isArray(obstaculos) ? obstaculos : [obstaculos])
    .map(raizDe)
    .filter((obs) => obs && obs !== raiz && !esAncestro(obs, raiz) && !esAncestro(raiz, obs));

  let totalDx = 0;
  let totalDy = 0;
  let totalDz = 0;
  let iteracionesUsadas = 0;
  let huboSolape = false;

  const cajasObstaculos = lista.map((obs) => cajasDeObjeto(obs, usarCajasCompuestas));

  for (let it = 0; it < iteraciones; it += 1) {
    huboSolape = false;
    iteracionesUsadas = it + 1;
    const cajasMovil = cajasDeObjeto(raiz, usarCajasCompuestas);

    for (let i = 0; i < cajasObstaculos.length; i += 1) {
      const obsCajas = cajasObstaculos[i];
      for (const bm of cajasMovil) {
        for (const bo of obsCajas) {
          if (!bm.intersectsBox(bo)) continue;

          const solX = Math.min(bm.max.x, bo.max.x) - Math.max(bm.min.x, bo.min.x);
          const solY = Math.min(bm.max.y, bo.max.y) - Math.max(bm.min.y, bo.min.y);
          const solZ = Math.min(bm.max.z, bo.max.z) - Math.max(bm.min.z, bo.min.z);

          if (solX <= 1e-4 || solY <= 1e-4 || solZ <= 1e-4) continue;
          huboSolape = true;

          bm.getCenter(_v1);
          bo.getCenter(_v2);

          const opciones = [
            { eje: 'x', sol: solX, dir: _v1.x >= _v2.x ? 1 : -1 },
            { eje: 'z', sol: solZ, dir: _v1.z >= _v2.z ? 1 : -1 },
          ];
          if (ejes === 'xyz') {
            opciones.push({ eje: 'y', sol: solY, dir: _v1.y >= _v2.y ? 1 : -1 });
          }
          opciones.sort((a, b) => a.sol - b.sol);

          const mejor = opciones[0];
          const empuje = (mejor.sol + margen) * mejor.dir;
          raiz.position[mejor.eje] += empuje;
          if (mejor.eje === 'x') totalDx += empuje;
          else if (mejor.eje === 'y') totalDy += empuje;
          else totalDz += empuje;

          raiz.updateMatrixWorld(true);
          // Actualiza la caja local desplazada para el resto de la pasada
          bm.translate(
            new THREE.Vector3(
              mejor.eje === 'x' ? empuje : 0,
              mejor.eje === 'y' ? empuje : 0,
              mejor.eje === 'z' ? empuje : 0
            )
          );
        }
      }
    }

    if (!huboSolape) break;
  }

  return {
    movido: Math.abs(totalDx) > 1e-6 || Math.abs(totalDy) > 1e-6 || Math.abs(totalDz) > 1e-6,
    dx: Number(totalDx.toFixed(5)),
    dy: Number(totalDy.toFixed(5)),
    dz: Number(totalDz.toFixed(5)),
    iteracionesUsadas,
    sinTraspasos: !huboSolape,
  };
}

/**
 * 3. Audita traspasos (interpenetraciones) entre pares explícitos `[[a, b, etiqueta?]]`
 * o entre todos los objetos de una lista plana `[a, b, c, ...]`, usando cajas compuestas.
 */
export function auditarTraspasos(
  objetosOPares = [],
  { tolerancia = 0.015, usarCajasCompuestas = true } = {}
) {
  const pares = [];
  if (objetosOPares.length > 0 && Array.isArray(objetosOPares[0])) {
    for (const par of objetosOPares) {
      if (Array.isArray(par) && par.length >= 2) pares.push(par);
    }
  } else {
    for (let i = 0; i < objetosOPares.length; i += 1) {
      for (let j = i + 1; j < objetosOPares.length; j += 1) {
        pares.push([objetosOPares[i], objetosOPares[j]]);
      }
    }
  }

  const cacheCajas = new Map();
  const obtenerCajas = (o) => {
    const r = raizDe(o);
    if (!r) return [];
    if (!cacheCajas.has(r)) cacheCajas.set(r, cajasDeObjeto(r, usarCajasCompuestas));
    return cacheCajas.get(r);
  };

  const colisiones = [];
  const inter = new THREE.Box3();
  const tam = new THREE.Vector3();

  for (const par of pares) {
    const a = raizDe(par[0]);
    const b = raizDe(par[1]);
    if (!a || !b || a === b || esAncestro(a, b) || esAncestro(b, a)) continue;

    const cajasA = obtenerCajas(a);
    const cajasB = obtenerCajas(b);

    let peorVolumen = 0;
    let peorTam = null;

    for (const ca of cajasA) {
      for (const cb of cajasB) {
        if (!ca.intersectsBox(cb)) continue;
        inter.copy(ca).intersect(cb);
        inter.getSize(tam);
        if (tam.x > tolerancia && tam.y > tolerancia && tam.z > tolerancia) {
          const vol = tam.x * tam.y * tam.z;
          if (vol > peorVolumen) {
            peorVolumen = vol;
            peorTam = tam.clone();
          }
        }
      }
    }

    if (peorTam) {
      colisiones.push({
        etiqueta: par[2] || `${a.name || a.userData?.nombre || 'A'}↔${b.name || b.userData?.nombre || 'B'}`,
        penetracionX: Number(peorTam.x.toFixed(4)),
        penetracionY: Number(peorTam.y.toFixed(4)),
        penetracionZ: Number(peorTam.z.toFixed(4)),
        volumen: Number(peorVolumen.toFixed(6)),
      });
    }
  }

  return { ok: colisiones.length === 0, total: colisiones.length, colisiones };
}

/* ============================================================================
 * Capa B: Motor rígido determinista pre-simulado con Rapier3D (WASM + CCD)
 * ========================================================================== */

/** Inicializa Rapier3D una sola vez y devuelve el módulo listo. */
export async function iniciarFisica3D() {
  if (_rapierListo) return _rapierListo;
  if (!_promesaRapier) {
    _promesaRapier = import('@dimforge/rapier3d-compat').then(async (mod) => {
      const RAPIER = mod.default || mod;
      await RAPIER.init();
      _rapierListo = RAPIER;
      return RAPIER;
    });
  }
  return _promesaRapier;
}

function recolectarVerticesLocales(raiz, maxVertices = 1500) {
  raiz.updateMatrixWorld(true);
  const invRaiz = _m1.copy(raiz.matrixWorld).invert();
  const puntos = [];

  raiz.traverseVisible((nodo) => {
    if (!esMallaColisionable(nodo)) return;
    const pos = nodo.geometry.attributes.position;
    const paso = Math.max(1, Math.floor(pos.count / maxVertices));
    _m2.copy(invRaiz).multiply(nodo.matrixWorld);
    for (let i = 0; i < pos.count; i += paso) {
      _v1.fromBufferAttribute(pos, i).applyMatrix4(_m2);
      puntos.push(_v1.x, _v1.y, _v1.z);
    }
  });

  return new Float32Array(puntos);
}

function recolectarMallaLocal(raiz) {
  raiz.updateMatrixWorld(true);
  const invRaiz = _m1.copy(raiz.matrixWorld).invert();
  const vertices = [];
  const indices = [];
  let offset = 0;

  raiz.traverseVisible((nodo) => {
    if (!esMallaColisionable(nodo)) return;
    const geo = nodo.geometry;
    const pos = geo.attributes.position;
    _m2.copy(invRaiz).multiply(nodo.matrixWorld);

    for (let i = 0; i < pos.count; i += 1) {
      _v1.fromBufferAttribute(pos, i).applyMatrix4(_m2);
      vertices.push(_v1.x, _v1.y, _v1.z);
    }

    if (geo.index) {
      for (let i = 0; i < geo.index.count; i += 1) {
        indices.push(geo.index.getX(i) + offset);
      }
    } else {
      for (let i = 0; i < pos.count; i += 1) {
        indices.push(i + offset);
      }
    }
    offset += pos.count;
  });

  return { vertices: new Float32Array(vertices), indices: new Uint32Array(indices) };
}

/** Una pieza recién puesta en escena está oculta hasta que su plano la nombra: para medir su forma se mira como si se viera. */
function construirColisionadores(RAPIER, raiz, opciones) {
  const antes = raiz.visible;
  raiz.visible = true;
  try { return formaDeColision(RAPIER, raiz, opciones); } finally { raiz.visible = antes; }
}

function formaDeColision(RAPIER, raiz, { forma = 'compuesta', maxCajas = 24, margen = 0 } = {}) {
  const descripciones = [];

  if (forma === 'malla') {
    const { vertices, indices } = recolectarMallaLocal(raiz);
    if (vertices.length >= 9 && indices.length >= 3) {
      descripciones.push(RAPIER.ColliderDesc.trimesh(vertices, indices));
      return descripciones;
    }
  }

  if (forma === 'convexo') {
    const puntos = recolectarVerticesLocales(raiz);
    if (puntos.length >= 12) {
      const desc = RAPIER.ColliderDesc.convexHull(puntos);
      if (desc) {
        descripciones.push(desc);
        return descripciones;
      }
    }
  }

  const cajasLocales = extraerCajasCompuestas(raiz, { maxCajas, margen, enLocal: true });

  if (forma === 'esfera' && cajasLocales.length > 0) {
    const total = cajasLocales[0].clone();
    for (let i = 1; i < cajasLocales.length; i += 1) total.union(cajasLocales[i]);
    total.getSize(_v1);
    total.getCenter(_v2);
    const radio = Math.max(0.005, Math.max(_v1.x, _v1.y, _v1.z) * 0.5);
    descripciones.push(RAPIER.ColliderDesc.ball(radio).setTranslation(_v2.x, _v2.y, _v2.z));
    return descripciones;
  }

  if (forma === 'caja' && cajasLocales.length > 0) {
    const total = cajasLocales[0].clone();
    for (let i = 1; i < cajasLocales.length; i += 1) total.union(cajasLocales[i]);
    total.getSize(_v1);
    total.getCenter(_v2);
    descripciones.push(
      RAPIER.ColliderDesc.cuboid(
        Math.max(0.004, _v1.x * 0.5),
        Math.max(0.004, _v1.y * 0.5),
        Math.max(0.004, _v1.z * 0.5)
      ).setTranslation(_v2.x, _v2.y, _v2.z)
    );
    return descripciones;
  }

  for (const c of cajasLocales) {
    c.getSize(_v1);
    c.getCenter(_v2);
    if (_v1.x < 1e-4 && _v1.y < 1e-4 && _v1.z < 1e-4) continue;
    descripciones.push(
      RAPIER.ColliderDesc.cuboid(
        Math.max(0.004, _v1.x * 0.5),
        Math.max(0.004, _v1.y * 0.5),
        Math.max(0.004, _v1.z * 0.5)
      ).setTranslation(_v2.x, _v2.y, _v2.z)
    );
  }

  if (descripciones.length === 0) {
    throw new Error(`Física: «${raiz.name || raiz.userData?.nombre || 'objeto sin nombre'}» no tiene ninguna malla visible con la que chocar. Muestra sus mallas o dale userData.colisionadores.`);
  }
  return descripciones;
}

/**
 * Crea un mundo físico determinista respaldado por Rapier3D.
 * Los cuerpos dinámicos nunca atraviesan el piso, paredes, muebles ni otros cuerpos (CCD activado por defecto).
 *
 * Flujo recomendado:
 *   const mundo = await crearMundoFisico({ piso: 0 });
 *   mundo.agregarEstatico(mesa, { nombre: 'mesa' });
 *   mundo.agregarDinamico(vaso, { de: [0, 1.5, 0], material: 'vidrio', nombre: 'vaso' });
 *   mundo.simular(4);
 *   // En cada fotograma:
 *   mundo.poner(t, { desde: 1.2 });
 */
export async function crearMundoFisico({
  gravedad = GRAVEDAD_DEFECTO,
  paso = 1 / 60,
  piso = 0,
  paredes = [],
  friccionPiso = 0.6,
  rebotePiso = 0.2,
} = {}) {
  const RAPIER = await iniciarFisica3D();
  const idMundo = ++_contadorMundos;
  const world = new RAPIER.World({ x: gravedad[0], y: gravedad[1], z: gravedad[2] });
  world.timestep = paso;

  const estaticos = [];
  const dinamicos = [];
  const nombresPorColisionador = new Map();
  const cuerposPorColisionador = new Map();

  let simulado = false;
  let duracionSimulada = 0;
  let totalPasos = 0;
  let golpes = [];
  let liberado = false;

  // Piso plano exacto en y = piso
  if (piso !== null && piso !== false && Number.isFinite(Number(piso))) {
    const rbPiso = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, Number(piso) - 0.5, 0));
    const colPiso = world.createCollider(
      RAPIER.ColliderDesc.cuboid(200, 0.5, 200)
        .setFriction(friccionPiso)
        .setRestitution(rebotePiso),
      rbPiso
    );
    nombresPorColisionador.set(colPiso.handle, 'el piso');
  }

  // Paredes planas opcionales: [{ x: 1.5 }, { z: -1 }]
  for (let i = 0; i < paredes.length; i += 1) {
    const w = paredes[i];
    if (!w) continue;
    const grosor = 0.5;
    let tx = 0;
    let tz = 0;
    let hx = 100;
    let hz = 100;
    if (w.x !== undefined) {
      const signo = w.lado ?? (w.x >= 0 ? 1 : -1);
      tx = w.x + signo * grosor;
      hx = grosor;
    } else if (w.z !== undefined) {
      const signo = w.lado ?? (w.z >= 0 ? 1 : -1);
      tz = w.z + signo * grosor;
      hz = grosor;
    } else {
      continue;
    }
    const rbPared = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(tx, 50, tz));
    const colPared = world.createCollider(
      RAPIER.ColliderDesc.cuboid(hx, 100, hz)
        .setFriction(w.friccion ?? friccionPiso)
        .setRestitution(w.rebote ?? rebotePiso),
      rbPared
    );
    nombresPorColisionador.set(colPared.handle, w.nombre || 'la pared');
  }

  function agregarEstatico(
    obj,
    {
      forma = 'compuesta',
      friccion = 0.6,
      rebote = 0.2,
      maxCajas = 32,
      margen = 0,
      nombre,
    } = {}
  ) {
    const raiz = raizDe(obj);
    if (!raiz) throw new Error('agregarEstatico: se requiere un objeto 3D válido.');
    raiz.updateMatrixWorld(true);

    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    raiz.getWorldPosition(pos);
    raiz.getWorldQuaternion(quat);

    const rb = world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed()
        .setTranslation(pos.x, pos.y, pos.z)
        .setRotation({ x: quat.x, y: quat.y, z: quat.z, w: quat.w })
    );

    const etiqueta = nombre || raiz.name || raiz.userData?.nombre || `obstaculo_${estaticos.length + 1}`;
    const descs = construirColisionadores(RAPIER, raiz, { forma, maxCajas, margen });
    const cols = descs.map((d) => {
      const c = world.createCollider(d.setFriction(friccion).setRestitution(rebote), rb);
      nombresPorColisionador.set(c.handle, etiqueta);
      return c;
    });

    const registro = { raiz, rb, cols, nombre: etiqueta };
    estaticos.push(registro);
    simulado = false;
    return registro;
  }

  function agregarDinamico(
    obj,
    {
      de,
      rotacion,
      velocidad = [0, 0, 0],
      velocidadAngular = [0, 0, 0],
      masa,
      material = 'madera',
      forma = 'compuesta',
      friccion,
      rebote,
      densidad,
      amortiguacion = 0.05,
      amortiguacionAngular = 0.08,
      ccd = true,
      maxCajas = 24,
      margen = 0,
      nombre,
    } = {}
  ) {
    const raiz = raizDe(obj);
    if (!raiz) throw new Error('agregarDinamico: se requiere un objeto 3D válido.');

    if (Array.isArray(de)) raiz.position.set(de[0], de[1], de[2]);
    if (Array.isArray(rotacion)) raiz.rotation.set(rotacion[0], rotacion[1], rotacion[2]);
    raiz.updateMatrixWorld(true);

    const mat = propiedadesMaterial(material, { friccion, rebote, densidad });
    const etiqueta = nombre || raiz.name || raiz.userData?.nombre || `cuerpo_${dinamicos.length + 1}`;
    raiz.userData.fisica = { nombre: etiqueta, motor: 'rapier3d' };

    const rbDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(raiz.position.x, raiz.position.y, raiz.position.z)
      .setRotation({
        x: raiz.quaternion.x,
        y: raiz.quaternion.y,
        z: raiz.quaternion.z,
        w: raiz.quaternion.w,
      })
      .setLinvel(velocidad[0] || 0, velocidad[1] || 0, velocidad[2] || 0)
      .setAngvel({
        x: velocidadAngular[0] || 0,
        y: velocidadAngular[1] || 0,
        z: velocidadAngular[2] || 0,
      })
      .setLinearDamping(amortiguacion)
      .setAngularDamping(amortiguacionAngular)
      .setCcdEnabled(Boolean(ccd));

    const rb = world.createRigidBody(rbDesc);
    const descs = construirColisionadores(RAPIER, raiz, { forma, maxCajas, margen });

    const masaPorCol = Number.isFinite(masa) && masa > 0 ? masa / descs.length : null;
    const cols = descs.map((d) => {
      d.setFriction(mat.friccion)
        .setRestitution(mat.rebote)
        .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
      if (masaPorCol !== null) d.setMass(masaPorCol);
      else d.setDensity(mat.densidad);
      const c = world.createCollider(d, rb);
      nombresPorColisionador.set(c.handle, etiqueta);
      cuerposPorColisionador.set(c.handle, etiqueta);
      return c;
    });

    const registro = {
      raiz,
      rb,
      cols,
      nombre: etiqueta,
      material: mat.nombre,
      poses: null,
      posInicial: raiz.position.clone(),
      quatInicial: raiz.quaternion.clone(),
      velInicial: [...velocidad],
      velAngInicial: [...velocidadAngular],
    };
    dinamicos.push(registro);
    simulado = false;
    return registro;
  }

  function simular(duracion = 6) {
    if (liberado) throw new Error('crearMundoFisico: el mundo ya fue liberado.');
    const pasos = Math.max(1, Math.ceil(duracion / paso));
    totalPasos = pasos;
    duracionSimulada = pasos * paso;
    golpes = [];

    // Restablece estado inicial para que simular() sea idempotente
    for (const d of dinamicos) {
      d.rb.setTranslation(
        { x: d.posInicial.x, y: d.posInicial.y, z: d.posInicial.z },
        true
      );
      d.rb.setRotation(
        { x: d.quatInicial.x, y: d.quatInicial.y, z: d.quatInicial.z, w: d.quatInicial.w },
        true
      );
      d.rb.setLinvel({ x: d.velInicial[0] || 0, y: d.velInicial[1] || 0, z: d.velInicial[2] || 0 }, true);
      d.rb.setAngvel(
        { x: d.velAngInicial[0] || 0, y: d.velAngInicial[1] || 0, z: d.velAngInicial[2] || 0 },
        true
      );
      d.poses = new Float32Array((pasos + 1) * 7);
    }

    const grabar = (idx) => {
      const base = idx * 7;
      for (const d of dinamicos) {
        const t = d.rb.translation();
        const r = d.rb.rotation();
        d.poses[base] = t.x;
        d.poses[base + 1] = t.y;
        d.poses[base + 2] = t.z;
        d.poses[base + 3] = r.x;
        d.poses[base + 4] = r.y;
        d.poses[base + 5] = r.z;
        d.poses[base + 6] = r.w;
      }
    };

    grabar(0);
    const eventQueue = new RAPIER.EventQueue(true);
    const velAnterior = dinamicos.map((d) => {
      const v = d.rb.linvel();
      return [v.x, v.y, v.z];
    });
    const ultimoGolpe = new Map();

    for (let k = 1; k <= pasos; k += 1) {
      world.step(eventQueue);
      grabar(k);

      const tActual = k * paso;
      const velocidades = dinamicos.map((d) => {
        const v = d.rb.linvel();
        return [v.x, v.y, v.z];
      });

      eventQueue.drainCollisionEvents((h1, h2, iniciado) => {
        if (!iniciado) return;
        const n1 = nombresPorColisionador.get(h1) || 'objeto';
        const n2 = nombresPorColisionador.get(h2) || 'objeto';
        const esDin1 = cuerposPorColisionador.has(h1);
        const esDin2 = cuerposPorColisionador.has(h2);
        if (!esDin1 && !esDin2) return;

        const nombre = esDin1 ? n1 : n2;
        const contra = esDin1 ? n2 : n1;
        const clave = `${nombre}|${contra}`;
        if (tActual - (ultimoGolpe.get(clave) ?? -1) < 0.08) return;

        const idxDin = dinamicos.findIndex((d) => d.nombre === nombre);
        if (idxDin < 0) return;
        const va = velAnterior[idxDin];
        const vn = velocidades[idxDin];
        const dv = Math.hypot(vn[0] - va[0], vn[1] - va[1], vn[2] - va[2]);
        if (dv < 0.35) return;

        ultimoGolpe.set(clave, tActual);
        golpes.push({
          t: Number(tActual.toFixed(4)),
          nombre,
          contra,
          velocidad: Number(dv.toFixed(3)),
          fuerza: Number(Math.min(1, dv / 5).toFixed(3)),
          material: dinamicos[idxDin].material,
        });
      });

      for (let i = 0; i < dinamicos.length; i += 1) {
        velAnterior[i] = velocidades[i];
      }
    }

    eventQueue.free();
    simulado = true;
    return { pasos, duracion: duracionSimulada, golpes };
  }

  function aplicarPose(d, u) {
    const clamped = Math.max(0, Math.min(duracionSimulada, u));
    const f = clamped / paso;
    const i0 = Math.min(totalPasos, Math.floor(f));
    const i1 = Math.min(totalPasos, i0 + 1);
    const alpha = f - i0;
    const b0 = i0 * 7;
    const b1 = i1 * 7;
    const p = d.poses;

    d.raiz.position.set(
      p[b0] + (p[b1] - p[b0]) * alpha,
      p[b0 + 1] + (p[b1 + 1] - p[b0 + 1]) * alpha,
      p[b0 + 2] + (p[b1 + 2] - p[b0 + 2]) * alpha
    );
    _q1.set(p[b0 + 3], p[b0 + 4], p[b0 + 5], p[b0 + 6]);
    _q2.set(p[b1 + 3], p[b1 + 4], p[b1 + 5], p[b1 + 6]);
    d.raiz.quaternion.copy(_q1).slerp(_q2, alpha);
    d.raiz.updateMatrixWorld(true);
  }

  function poner(t, { desde = 0, lento = 1 } = {}) {
    if (!simulado) simular(Math.max(4, (t - desde) * lento + 1));
    const u = (t - desde) * lento;
    for (const d of dinamicos) {
      aplicarPose(d, u);
    }
    if (globalThis.GOLPES_FISICA instanceof Map) {
      golpes.forEach((g, i) => {
        globalThis.GOLPES_FISICA.set(`r${idMundo}.${i}`, {
          t: desde + g.t / lento,
          v: g.velocidad,
          fuerza: g.fuerza,
          material: g.material,
          que: g.contra,
          nombre: g.nombre,
        });
      });
    }
  }

  function poseDe(objONombre, t, { desde = 0, lento = 1 } = {}) {
    if (!simulado) simular(Math.max(4, (t - desde) * lento + 1));
    const target = typeof objONombre === 'string'
      ? dinamicos.find((d) => d.nombre === objONombre)
      : dinamicos.find((d) => d.raiz === raizDe(objONombre));
    if (!target) return null;
    const u = Math.max(0, Math.min(duracionSimulada, (t - desde) * lento));
    const f = u / paso;
    const i0 = Math.min(totalPasos, Math.floor(f));
    const i1 = Math.min(totalPasos, i0 + 1);
    const alpha = f - i0;
    const b0 = i0 * 7;
    const b1 = i1 * 7;
    const p = target.poses;
    return {
      posicion: [
        p[b0] + (p[b1] - p[b0]) * alpha,
        p[b0 + 1] + (p[b1 + 1] - p[b0 + 1]) * alpha,
        p[b0 + 2] + (p[b1 + 2] - p[b0 + 2]) * alpha,
      ],
      cuaternion: [
        p[b0 + 3] + (p[b1 + 3] - p[b0 + 3]) * alpha,
        p[b0 + 4] + (p[b1 + 4] - p[b0 + 4]) * alpha,
        p[b0 + 5] + (p[b1 + 5] - p[b0 + 5]) * alpha,
        p[b0 + 6] + (p[b1 + 6] - p[b0 + 6]) * alpha,
      ],
    };
  }

  function liberar() {
    if (liberado) return;
    liberado = true;
    world.free();
  }

  return {
    agregarEstatico,
    agregarDinamico,
    simular,
    poner,
    poseDe,
    liberar,
    get golpes() {
      return golpes;
    },
    get dinamicos() {
      return dinamicos;
    },
    get estaticos() {
      return estaticos;
    },
    get duracion() {
      return duracionSimulada;
    },
  };
}

/**
 * Atajo de una sola llamada para simular una escena completa con obstáculos y cuerpos dinámicos.
 * Devuelve `{ poner(t, opts), golpes, mundo, liberar }`.
 */
export async function simularEscenaFisica({
  estaticos = [],
  dinamicos = [],
  gravedad = GRAVEDAD_DEFECTO,
  paso = 1 / 60,
  piso = 0,
  paredes = [],
  duracion = 6,
} = {}) {
  const mundo = await crearMundoFisico({ gravedad, paso, piso, paredes });
  for (const item of estaticos) {
    if (!item) continue;
    if (item.obj) mundo.agregarEstatico(item.obj, item);
    else mundo.agregarEstatico(item);
  }
  for (const item of dinamicos) {
    if (!item) continue;
    if (item.obj) mundo.agregarDinamico(item.obj, item);
    else mundo.agregarDinamico(item);
  }
  mundo.simular(duracion);
  return {
    poner: mundo.poner,
    poseDe: mundo.poseDe,
    golpes: mundo.golpes,
    mundo,
    liberar: mundo.liberar,
  };
}
