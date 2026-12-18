import * as THREE from 'three';
import { PALETA, crearAleatorio, crearMaterialToon } from '../motor/materiales.js';

/**
 * Crea un plano de césped cel-shaded con manchas tonales muy sutiles
 * y briznas instanciadas (InstancedMesh) distribuidas con semilla determinista.
 *
 * @param {object} [opciones={}]
 * @param {number} [opciones.tamano=48] Tamaño del plano en unidades 3D.
 * @param {number} [opciones.cantidadBriznas=420] Número de briznas instanciadas.
 * @param {number} [opciones.radioDispersion=14] Radio de distribución de briznas.
 * @param {number} [opciones.semilla=2026] Semilla fija para determinismo total.
 * @returns {THREE.Group}
 */
export function crearCesped(opciones = {}) {
  const {
    tamano = 48,
    cantidadBriznas = 420,
    radioDispersion = 14,
    semilla = 2026,
  } = opciones;

  const grupo = new THREE.Group();
  grupo.name = 'grupo_cesped';
  const azar = crearAleatorio(semilla);

  // Textura sutil del plano para romper la uniformidad sin perder el estilo cel-shaded
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#A1C76F';
  ctx.fillRect(0, 0, 512, 512);

  // Franjas suaves de césped ligeramente más oscuras/claras como en ref3_hd_02 / ref3_hd_10
  for (let i = 0; i < 16; i++) {
    const x = azar() * 512;
    const y = azar() * 512;
    const rx = 50 + azar() * 90;
    const ry = 8 + azar() * 16;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 178, 82, 0.22)' : 'rgba(176, 212, 122, 0.18)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (azar() - 0.5) * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const texturaCesped = new THREE.CanvasTexture(canvas);
  texturaCesped.colorSpace = THREE.SRGBColorSpace;
  texturaCesped.wrapS = THREE.RepeatWrapping;
  texturaCesped.wrapT = THREE.RepeatWrapping;
  texturaCesped.repeat.set(3, 3);

  // Plano principal receptor de sombras duras
  const geoPlano = new THREE.PlaneGeometry(tamano, tamano);
  geoPlano.rotateX(-Math.PI / 2);

  const matPlano = crearMaterialToon(0xffffff, texturaCesped);
  const plano = new THREE.Mesh(geoPlano, matPlano);
  plano.name = 'plano_cesped';
  plano.receiveShadow = true;
  plano.castShadow = false;
  plano.userData.sinContorno = true;
  grupo.add(plano);

  // Geometría ilustrada de racimo (cluster de 3 hojitas más cortas y gruesas)
  const geoRacimo = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    // Hoja central (inclinada suavemente a la derecha)
    -0.055, 0.0,  0.0,
     0.055, 0.0,  0.0,
     0.020, 0.21, 0.02,
    // Hoja izquierda (más corta, abierta hacia afuera)
    -0.095, 0.0,  0.015,
    -0.005, 0.0,  0.015,
    -0.115, 0.15, 0.035,
    // Hoja derecha (más corta, abierta al lado opuesto)
     0.005, 0.0, -0.015,
     0.095, 0.0, -0.015,
     0.125, 0.16, -0.03,
  ]);
  geoRacimo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geoRacimo.computeVertexNormals();

  const matRacimo = crearMaterialToon(PALETA.cespedBrizna, null, {
    side: THREE.DoubleSide,
  });

  const briznas = new THREE.InstancedMesh(geoRacimo, matRacimo, cantidadBriznas);
  briznas.name = 'racimos_cesped';
  briznas.receiveShadow = true;
  briznas.castShadow = false;
  briznas.userData.sinContorno = true;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < cantidadBriznas; i++) {
    const x = (azar() * 2 - 1) * radioDispersion;
    const z = (azar() * 2 - 1) * radioDispersion;
    const escala = 0.72 + azar() * 0.68;

    dummy.position.set(x, 0.002, z);
    dummy.rotation.set(
      (azar() - 0.5) * 0.22,
      azar() * Math.PI * 2,
      (azar() - 0.5) * 0.22
    );
    dummy.scale.set(escala, escala * (0.8 + azar() * 0.45), escala);
    dummy.updateMatrix();
    briznas.setMatrixAt(i, dummy.matrix);
  }
  briznas.instanceMatrix.needsUpdate = true;
  grupo.add(briznas);

  return grupo;
}
