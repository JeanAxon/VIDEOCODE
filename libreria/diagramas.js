import * as THREE from 'three';
import { crearMaterialToon } from '../motor/materiales.js';

const EJE_Y = new THREE.Vector3(0, 1, 0);

/**
 * Crea una flecha 3D estilizada con material toon y contorno negro (via shader de escena),
 * con método determinista `actualizar(origen, destino, escala)` para animar vectores
 * de fuerza, velocidad, cargas o dirección.
 *
 * @param {object} [opciones={}]
 * @returns {{ grupo: THREE.Group, actualizar: (origen: THREE.Vector3, destino: THREE.Vector3, escala?: number) => void }}
 */
export function crearFlecha3D(opciones = {}) {
  const {
    origen = new THREE.Vector3(0, 0, 0),
    destino = new THREE.Vector3(0, 1.5, 0),
    colorHex = 0xe5392e,
    grosor = 0.08,
    longitudPunta = 0.32,
    radioPunta = grosor * 2.25,
    segmentos = 16,
    nombre = 'flecha_3d',
  } = opciones;

  const grupo = new THREE.Group();
  grupo.name = nombre;

  const material = crearMaterialToon(colorHex);

  // Cuerpo cilíndrico de longitud unitaria [0..1] a lo largo de +Y
  const geoCuerpo = new THREE.CylinderGeometry(grosor, grosor, 1, segmentos);
  geoCuerpo.translate(0, 0.5, 0);
  const cuerpo = new THREE.Mesh(geoCuerpo, material);
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  grupo.add(cuerpo);

  // Punta cónica de longitud unitaria [0..1] a lo largo de +Y
  const geoPunta = new THREE.ConeGeometry(radioPunta, 1, segmentos);
  geoPunta.translate(0, 0.5, 0);
  const punta = new THREE.Mesh(geoPunta, material);
  punta.castShadow = true;
  punta.receiveShadow = true;
  grupo.add(punta);

  const vOrigen = new THREE.Vector3();
  const vDestino = new THREE.Vector3();
  const vDir = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  function actualizar(nuevoOrigen, nuevoDestino, escala = 1.0) {
    vOrigen.set(nuevoOrigen.x ?? 0, nuevoOrigen.y ?? 0, nuevoOrigen.z ?? 0);
    vDestino.set(nuevoDestino.x ?? 0, nuevoDestino.y ?? 0, nuevoDestino.z ?? 0);
    vDir.subVectors(vDestino, vOrigen);

    const longitudTotal = vDir.length() * Math.max(0, escala);
    if (longitudTotal < 1e-4) {
      grupo.visible = false;
      return;
    }

    grupo.visible = true;
    vDir.normalize();

    grupo.position.copy(vOrigen);
    quat.setFromUnitVectors(EJE_Y, vDir);
    grupo.quaternion.copy(quat);

    const largoPuntaReal = Math.min(longitudPunta, longitudTotal * 0.65);
    const largoCuerpoReal = Math.max(0.001, longitudTotal - largoPuntaReal);

    cuerpo.scale.set(1, largoCuerpoReal, 1);
    punta.position.set(0, largoCuerpoReal, 0);
    punta.scale.set(1, largoPuntaReal, 1);
  }

  actualizar(origen, destino, 1.0);
  return { grupo, actualizar };
}

/**
 * Genera esferas o cápsulas instanciadas (`InstancedMesh`) que recorren de forma continua
 * y 100% determinista en función de `t` una curva `CatmullRomCurve3`.
 * Ideal para simular corriente eléctrica en cables, agua en tuberías o flujo de calor.
 *
 * @param {Array<THREE.Vector3|{x:number,y:number,z:number}>} puntosVec3 Puntos de control de la curva.
 * @param {object} [opciones={}]
 * @returns {{ malla: THREE.InstancedMesh, curva: THREE.CatmullRomCurve3, actualizar: (tGlobal: number) => void }}
 */
export function crearFlujoCurva(puntosVec3, opciones = {}) {
  const {
    colorHex = 0x38bdf8,
    cantidad = 24,
    radio = 0.08,
    velocidad = 0.35, // vueltas/recorridos completos por segundo
    forma = 'esfera', // 'esfera' | 'capsula'
    cerrado = false,
    nombre = 'flujo_curva',
  } = opciones;

  const puntos = puntosVec3.map((p) =>
    p instanceof THREE.Vector3 ? p.clone() : new THREE.Vector3(p.x ?? 0, p.y ?? 0, p.z ?? 0)
  );
  const curva = new THREE.CatmullRomCurve3(puntos, cerrado);

  const geometria =
    forma === 'capsula'
      ? new THREE.CapsuleGeometry(radio * 0.72, radio * 1.65, 6, 10)
      : new THREE.IcosahedronGeometry(radio, 2);

  const material = crearMaterialToon(colorHex);
  const malla = new THREE.InstancedMesh(geometria, material, cantidad);
  malla.name = nombre;
  malla.castShadow = false;
  malla.receiveShadow = false;

  const pos = new THREE.Vector3();
  const tangente = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const escalaVec = new THREE.Vector3(1, 1, 1);
  const matriz = new THREE.Matrix4();

  function actualizar(tGlobal) {
    for (let i = 0; i < cantidad; i++) {
      let u = (i / cantidad + tGlobal * velocidad) % 1;
      if (u < 0) u += 1;

      curva.getPointAt(u, pos);
      curva.getTangentAt(u, tangente).normalize();
      quat.setFromUnitVectors(EJE_Y, tangente);

      matriz.compose(pos, quat, escalaVec);
      malla.setMatrixAt(i, matriz);
    }
    malla.instanceMatrix.needsUpdate = true;
  }

  actualizar(0);
  return { malla, curva, actualizar };
}
