// Física determinista, anti-interpenetración y fractura de objetos 3D (@libreria/estudio3d/fisicaEstudio3d.js).
// Evita que objetos se traspasen (Box3 AABB), clava apoyos exactos en suelo/mesas, simula choques y rompe objetos con escombros persistentes.
import * as THREE from 'three';
import { crearRng } from './nucleo.js';

/**
 * 1. Audita interpenetración (traspaso) entre pares de objetos 3D usando AABB en espacio mundo.
 * `pares`: `[[objA, objB, 'etiqueta?'], ...]`.
 */
export function auditarColisiones3D(pares = [], { tolerancia = 0.03 } = {}) {
  const colisiones = [];
  const boxA = new THREE.Box3();
  const boxB = new THREE.Box3();
  const inter = new THREE.Box3();
  const tam = new THREE.Vector3();

  for (let i = 0; i < pares.length; i += 1) {
    const par = pares[i];
    if (!Array.isArray(par) || par.length < 2) continue;
    const objA = par[0]?.grupo || par[0];
    const objB = par[1]?.grupo || par[1];
    if (!objA || !objB) continue;

    objA.updateMatrixWorld(true);
    objB.updateMatrixWorld(true);
    boxA.setFromObject(objA);
    boxB.setFromObject(objB);

    if (!boxA.intersectsBox(boxB)) continue;
    inter.copy(boxA).intersect(boxB);
    inter.getSize(tam);

    if (tam.x > tolerancia && tam.y > tolerancia && tam.z > tolerancia) {
      colisiones.push({
        etiqueta: par[2] || `${objA.name || 'A'}↔${objB.name || 'B'}`,
        penetracionX: Number(tam.x.toFixed(4)),
        penetracionY: Number(tam.y.toFixed(4)),
        penetracionZ: Number(tam.z.toFixed(4)),
        volumen: Number((tam.x * tam.y * tam.z).toFixed(5)),
      });
    }
  }

  return { ok: colisiones.length === 0, total: colisiones.length, colisiones };
}

/**
 * 2. Empuja `objMovil` fuera de cualquier obstáculo en el plano XZ para garantizar 0 atravesamientos.
 */
export function separarSinTraspasar3D(objMovil, obstaculos = [], { margen = 0.04 } = {}) {
  const raiz = objMovil?.grupo || objMovil;
  if (!raiz) return { movido: false, dx: 0, dz: 0 };

  const lista = Array.isArray(obstaculos) ? obstaculos : [obstaculos];
  const boxM = new THREE.Box3();
  const boxO = new THREE.Box3();
  const cenM = new THREE.Vector3();
  const cenO = new THREE.Vector3();
  let totalDx = 0;
  let totalDz = 0;

  for (const item of lista) {
    const obs = item?.grupo || item;
    if (!obs || obs === raiz) continue;
    raiz.updateMatrixWorld(true);
    obs.updateMatrixWorld(true);
    boxM.setFromObject(raiz);
    boxO.setFromObject(obs);

    // Ignorar si no se solapan en Y
    if (boxM.max.y <= boxO.min.y + 0.01 || boxM.min.y >= boxO.max.y - 0.01) continue;

    const solX = Math.min(boxM.max.x, boxO.max.x) - Math.max(boxM.min.x, boxO.min.x);
    const solZ = Math.min(boxM.max.z, boxO.max.z) - Math.max(boxM.min.z, boxO.min.z);
    if (solX <= 0 || solZ <= 0) continue;

    boxM.getCenter(cenM);
    boxO.getCenter(cenO);
    if (solX < solZ) {
      const dir = cenM.x >= cenO.x ? 1 : -1;
      const push = (solX + margen) * dir;
      raiz.position.x += push;
      totalDx += push;
    } else {
      const dir = cenM.z >= cenO.z ? 1 : -1;
      const push = (solZ + margen) * dir;
      raiz.position.z += push;
      totalDz += push;
    }
  }

  return { movido: totalDx !== 0 || totalDz !== 0, dx: totalDx, dz: totalDz };
}

/**
 * 3. Clava exactamente la base (`box.min.y`) de `obj` sobre `sueloY` o sobre la tapa superior de otro objeto 3D.
 * Garantiza 0 flotación y 0 hundimiento.
 */
export function apoyarSobreSuperficie3D(obj, superficieOSueloY = 0, { holgura = 0 } = {}) {
  const raiz = obj?.grupo || obj;
  if (!raiz) return 0;

  let yDestino = Number.isFinite(Number(superficieOSueloY)) ? Number(superficieOSueloY) : 0;
  if (superficieOSueloY && typeof superficieOSueloY === 'object') {
    const sup = superficieOSueloY.grupo || superficieOSueloY;
    sup.updateMatrixWorld(true);
    const boxSup = new THREE.Box3().setFromObject(sup);
    if (Number.isFinite(boxSup.max.y)) yDestino = boxSup.max.y;
  }

  raiz.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(raiz);
  if (Number.isFinite(box.min.y)) {
    const deltaY = yDestino + holgura - box.min.y;
    raiz.position.y += deltaY;
    return deltaY;
  }
  return 0;
}

/**
 * 4. Simulación analítica determinista de choque/empuje sobre un cuerpo 3D con fricción en el suelo.
 */
export function simularChoque3D(
  obj,
  t,
  {
    tImpacto = 0.5,
    posicionBase = [0, 0, 0],
    direccion = [1, 0, 0],
    velocidadInicial = 4.5,
    friccion = 5.5,
    inclinacionMax = 0.28,
  } = {}
) {
  const raiz = obj?.grupo || obj;
  if (!raiz) return;
  const dt = t - tImpacto;
  if (dt <= 0) {
    raiz.position.set(posicionBase[0], posicionBase[1], posicionBase[2]);
    raiz.rotation.z = 0;
    return;
  }
  const len = Math.hypot(direccion[0], direccion[2]) || 1;
  const dx = direccion[0] / len;
  const dz = direccion[2] / len;
  const f = Math.max(0.5, friccion);
  // Integral exacta de v0 * exp(-f * t): dist(dt) = (v0 / f) * (1 - exp(-f * dt))
  const dist = (velocidadInicial / f) * (1 - Math.exp(-f * dt));
  raiz.position.set(posicionBase[0] + dx * dist, posicionBase[1], posicionBase[2] + dz * dist);
  const oscTilt = Math.exp(-f * 0.85 * dt) * Math.sin(dt * 14) * inclinacionMax;
  raiz.rotation.z = -dx * oscTilt;
}

/**
 * 5. Objeto 3D rompible con física real (gravedad, giro 3D, rebote amortiguado en sueloY y escombros persistentes).
 * Formas: `'vidrio' | 'caja' | 'pared' | 'placa'`.
 */
export function crearObjetoRompible3D({
  forma = 'vidrio',
  ancho = 1.6,
  alto = 1.4,
  profundidad = 0.14,
  color = null,
  fragmentos = 18,
  sueloY = 0,
  gravedad = 9.8,
  restitucion = 0.36,
  semilla = 1,
} = {}) {
  const rng = crearRng(semilla * 173);
  const grupo = new THREE.Group();
  grupo.name = `objeto_rompible_${forma}`;

  const esVidrio = forma === 'vidrio';
  const col = color ?? (esVidrio ? 0x9fe3ff : forma === 'caja' ? 0xd99b66 : forma === 'pared' ? 0x94a3b8 : 0xf4a259);
  const mat = new THREE.MeshStandardMaterial({
    color: col,
    transparent: esVidrio,
    opacity: esVidrio ? 0.58 : 1,
    roughness: esVidrio ? 0.12 : 0.78,
    metalness: esVidrio ? 0.25 : 0.05,
  });

  // Pieza intacta antes de tImpacto
  const intacto = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, profundidad), mat);
  intacto.position.y = alto / 2;
  grupo.add(intacto);

  // Grupo de fragmentos físicos deterministas
  const grupoFrag = new THREE.Group();
  grupoFrag.visible = false;
  grupo.add(grupoFrag);

  const pedazos = [];
  const n = Math.max(6, Math.min(36, Math.floor(fragmentos)));
  const cols = Math.max(2, Math.round(Math.sqrt(n)));
  const filas = Math.max(2, Math.ceil(n / cols));

  for (let i = 0; i < n; i += 1) {
    const c = i % cols;
    const f = Math.floor(i / cols);
    const w = (ancho / cols) * (0.65 + rng() * 0.55);
    const h = (alto / filas) * (0.65 + rng() * 0.55);
    const d = Math.max(0.04, profundidad * (0.75 + rng() * 0.45));
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);

    const x0 = -ancho / 2 + ((c + 0.5) / cols) * ancho;
    const y0 = ((f + 0.5) / filas) * alto;
    const z0 = (rng() - 0.5) * profundidad * 0.5;
    const vx = (x0 / Math.max(0.2, ancho / 2)) * (1.4 + rng() * 2.4) + (rng() - 0.5) * 1.2;
    const vy = 1.6 + rng() * 3.4;
    const vz = 1.2 + rng() * 3.2;
    const rx = (rng() - 0.5) * 11;
    const ry = (rng() - 0.5) * 11;
    const rz = (rng() - 0.5) * 11;

    mesh.position.set(x0, y0, z0);
    grupoFrag.add(mesh);
    pedazos.push({ mesh, x0, y0, z0, vx, vy, vz, rx, ry, rz, radioY: h * 0.5 });
  }

  return {
    grupo,
    intacto,
    fragmentos: pedazos,
    actualizar(t = 0, tImpacto = 0.5, { fuerza = 1.0 } = {}) {
      const dt = t - tImpacto;
      if (dt < 0) {
        intacto.visible = true;
        grupoFrag.visible = false;
        return;
      }
      intacto.visible = false;
      grupoFrag.visible = true;

      for (let i = 0; i < pedazos.length; i += 1) {
        const p = pedazos[i];
        const ySuelo = sueloY + p.radioY;
        const v0y = p.vy * fuerza;
        // Tiempo exacto hasta primer impacto con el suelo
        const disc = v0y * v0y + 2 * gravedad * Math.max(0, p.y0 - ySuelo);
        const t1 = (v0y + Math.sqrt(Math.max(0, disc))) / gravedad;

        let y;
        let friccionX = 1;
        let factorGiro = dt;
        if (dt <= t1) {
          y = p.y0 + v0y * dt - 0.5 * gravedad * dt * dt;
        } else {
          // Primer rebote amortiguado y asentamiento definitivo en el suelo (escombros persistentes)
          const vImp = Math.sqrt(Math.max(0, disc)) * restitucion;
          const dt2 = dt - t1;
          const t2 = (2 * vImp) / gravedad;
          if (dt2 < t2) {
            y = ySuelo + vImp * dt2 - 0.5 * gravedad * dt2 * dt2;
            friccionX = 0.72;
            factorGiro = t1 + dt2 * 0.6;
          } else {
            y = ySuelo;
            friccionX = 0.55;
            factorGiro = t1 + t2 * 0.6;
          }
        }

        const tHoriz = Math.min(dt, t1 + 0.85);
        const x = p.x0 + p.vx * fuerza * tHoriz * friccionX;
        const z = p.z0 + p.vz * fuerza * tHoriz * friccionX;

        p.mesh.position.set(x, Math.max(ySuelo, y), z);
        p.mesh.rotation.set(p.rx * factorGiro, p.ry * factorGiro, p.rz * factorGiro);
      }
    },
  };
}

// Re-exporta el motor rígido determinista (Rapier3D pre-simulado con CCD) y la colocación por cajas compuestas.
export {
  MATERIALES_FISICA,
  extraerCajasCompuestas,
  asentarSobre,
  separarSinTraspasar,
  auditarTraspasos,
  iniciarFisica3D,
  crearMundoFisico,
  simularEscenaFisica,
} from '../fisica3d.js';
