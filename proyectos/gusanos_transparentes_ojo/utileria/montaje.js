// Preparación de renderizador, entorno IBL y presets de iluminación cinematográfica para gusanos_transparentes_ojo.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export let renderizador = null;

export function prepararBase(base) {
  renderizador = base.renderizador;
  base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
  base.renderizador.toneMappingExposure = 1.04;
  base.renderizador.shadowMap.enabled = true;
  base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  base.escena.traverse((o) => {
    if (o.isLight) {
      o.intensity = 0;
      o.castShadow = false;
    }
  });
  const pmrem = new THREE.PMREMGenerator(base.renderizador);
  base.escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  base.escena.environmentIntensity = 0.34;
}

/** Agrega iluminación 3-puntos limpia al grupo de escena/vista según el ambiente. */
export function lucesEscena(grupo, preset = 'cielo') {
  if (preset === 'clinico_oscuro') {
    const clave = new THREE.DirectionalLight('#fff1e2', 2.45);
    clave.position.set(2.4, 3.6, 5.0);
    clave.castShadow = true;
    clave.shadow.mapSize.set(1024, 1024);
    clave.shadow.bias = -0.0004;
    const cielo = new THREE.DirectionalLight('#7fdcff', 1.85);
    cielo.position.set(4.5, 1.4, 2.2);
    const contra = new THREE.DirectionalLight('#ff9a74', 1.15);
    contra.position.set(-3.2, -1.2, 2.4);
    const hemi = new THREE.HemisphereLight('#a6ddff', '#3a1e24', 0.82);
    grupo.add(clave, cielo, contra, hemi);
    return { clave, cielo, contra, hemi };
  }
  if (preset === 'retina_macro') {
    const clave = new THREE.DirectionalLight('#fff2e4', 2.35);
    clave.position.set(2.2, 2.8, 4.6);
    const calida = new THREE.PointLight('#ff9268', 1.5, 9);
    calida.position.set(-1.1, -0.4, 1.8);
    const contra = new THREE.DirectionalLight('#7fd9ff', 1.05);
    contra.position.set(3.2, -1.6, 1.2);
    const hemi = new THREE.HemisphereLight('#ffd5be', '#2b0d14', 0.78);
    grupo.add(clave, calida, contra, hemi);
    return { clave, calida, contra, hemi };
  }
  if (preset === 'consultorio') {
    const clave = new THREE.DirectionalLight('#fffaf2', 2.25);
    clave.position.set(-1.6, 3.8, 3.4);
    clave.castShadow = true;
    clave.shadow.mapSize.set(2048, 2048);
    Object.assign(clave.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.2, far: 10 });
    clave.shadow.bias = -0.0004;
    clave.shadow.normalBias = 0.012;
    const relleno = new THREE.DirectionalLight('#b7e6ff', 1.15);
    relleno.position.set(2.8, 2.0, 2.4);
    const contra = new THREE.DirectionalLight('#ffe4c4', 0.95);
    contra.position.set(0.6, 2.4, -3.2);
    const hemi = new THREE.HemisphereLight('#eef8ff', '#8ea3a8', 0.95);
    grupo.add(clave, relleno, contra, hemi);
    return { clave, relleno, contra, hemi };
  }
  if (preset === 'interior_calido') {
    const clave = new THREE.DirectionalLight('#fff3e0', 2.35);
    clave.position.set(-1.9, 3.2, 3.6);
    clave.castShadow = true;
    clave.shadow.mapSize.set(1024, 1024);
    clave.shadow.bias = -0.0004;
    const relleno = new THREE.DirectionalLight('#b6e0ff', 1.15);
    relleno.position.set(2.6, 1.5, 2.4);
    const contra = new THREE.DirectionalLight('#ffd3a8', 1.05);
    contra.position.set(0.4, 2.2, -2.5);
    const hemi = new THREE.HemisphereLight('#eef6ff', '#8c7260', 0.88);
    grupo.add(clave, relleno, contra, hemi);
    return { clave, relleno, contra, hemi };
  }
  // Preset 'cielo' (día exterior suave con rebote celeste)
  const sol = new THREE.DirectionalLight('#fff3df', 2.35);
  sol.position.set(-2.2, 3.8, 3.6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 0.2, far: 12 });
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.012;
  const contra = new THREE.DirectionalLight('#93daff', 1.35);
  contra.position.set(2.6, 2.0, -1.6);
  const rebote = new THREE.DirectionalLight('#ffd4b8', 0.65);
  rebote.position.set(0.2, -2.2, 2.2);
  const hemi = new THREE.HemisphereLight('#d4efff', '#8b7462', 0.92);
  grupo.add(sol, contra, rebote, hemi);
  return { sol, contra, rebote, hemi };
}
