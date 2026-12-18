// Avatar 2.5D de cuerpo completo ilustrado cel-shaded de Martha Susana Toapanta Cuascota
// con oclusor de silueta exacto (crearGeometriaSiluetaPNG), sombra en el suelo y animación elástica.
import * as THREE from 'three';
import { crearMaterialToon } from '@motor/materiales.js';
import { crearGeometriaSiluetaPNG } from '@libreria/graficosDatos.js';

export function precargarRetratoMartha(ruta = './utileria/martha_cuerpo_completo.png') {
  return new Promise((resolver) => {
    const cargador = new THREE.TextureLoader();
    cargador.load(
      ruta,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        resolver(tex);
      },
      undefined,
      () => resolver(null)
    );
  });
}

export function precargarBustoMartha(ruta = './utileria/martha_ilustrada.png') {
  return precargarRetratoMartha(ruta);
}

/**
 * Construye el avatar ilustrado de cuerpo completo apoyado exactamente en y = 0.
 */
export function crearPersonajeMartha({ texturaRetrato = null, escala = 1.0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'avatar_martha_25d';

  const pivote = new THREE.Group();
  grupo.add(pivote);

  // Sombra suave en el piso bajo los zapatos
  const sombra = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 28),
    new THREE.MeshBasicMaterial({ color: 0x141414, transparent: true, opacity: 0.16, depthWrite: false })
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = 0.015;
  sombra.userData.sinContorno = true;
  grupo.add(sombra);

  if (texturaRetrato) {
    const tam = 2.65;
    const mat = new THREE.MeshBasicMaterial({
      map: texturaRetrato,
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide,
    });
    const plano = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), mat);
    plano.position.y = tam * 0.5;
    plano.userData.sinContorno = true;
    pivote.add(plano);

    const geoSilueta = crearGeometriaSiluetaPNG(texturaRetrato, tam, { rayos: 96, margenInternoPx: 2.5 });
    if (geoSilueta) {
      const oclusor = new THREE.Mesh(geoSilueta, crearMaterialToon(0x141414));
      oclusor.position.set(0, tam * 0.5, -0.008);
      oclusor.castShadow = true;
      pivote.add(oclusor);
    }
  }

  grupo.scale.setScalar(escala);

  function actualizar(tLocal, { animado = true, intensidad = 1.0 } = {}) {
    if (!animado) {
      pivote.scale.set(1, 1, 1);
      pivote.rotation.z = 0;
      return;
    }
    // Respiración y squash-and-stretch expresivo determinista
    const pulso = Math.sin(tLocal * 3.4);
    const sy = 1.0 + pulso * 0.024 * intensidad;
    const sx = 1.0 - pulso * 0.016 * intensidad;
    pivote.scale.set(sx, sy, 1.0);
    pivote.rotation.z = Math.sin(tLocal * 2.1) * 0.032 * intensidad;
    sombra.scale.setScalar(1.0 - pulso * 0.04 * intensidad);
  }

  return { grupo, actualizar };
}
