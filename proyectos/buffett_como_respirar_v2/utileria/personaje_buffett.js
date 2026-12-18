// Avatar 2.5D ilustrado cel-shaded de Warren Buffett con oclusor de silueta exacto
import * as THREE from 'three';
import { crearMaterialToon } from '@motor/materiales.js';
import { crearGeometriaSiluetaPNG } from '@libreria/graficosDatos.js';

export function precargarRetratoBuffett(ruta = './utileria/buffett_caricatura.png') {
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

/**
 * Construye el personaje caricatura de Warren Buffett apoyado en y = 0,
 * con oclusor poligonal exacto (sin círculos detrás ni sangrado Sobel).
 */
export function crearPersonajeBuffett({ texturaRetrato = null, escala = 1.0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'avatar_warren_buffett_25d';

  const pivote = new THREE.Group();
  grupo.add(pivote);

  // Sombra suave bajo los zapatos
  const sombra = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 24),
    new THREE.MeshBasicMaterial({
      color: 0x1a1b1e,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
    })
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = 0.015;
  sombra.userData.sinContorno = true;
  grupo.add(sombra);

  if (texturaRetrato) {
    const tam = 2.55;
    const mat = new THREE.MeshBasicMaterial({
      map: texturaRetrato,
      transparent: true,
      alphaTest: 0.18,
      side: THREE.DoubleSide,
    });
    const plano = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), mat);
    plano.position.y = tam * 0.5;
    plano.userData.sinContorno = true;
    pivote.add(plano);

    const geoSilueta = crearGeometriaSiluetaPNG(texturaRetrato, tam, {
      rayos: 96,
      margenInternoPx: 2.5,
    });
    if (geoSilueta) {
      const oclusor = new THREE.Mesh(geoSilueta, crearMaterialToon(0x1a1b1e));
      oclusor.position.set(0, tam * 0.5, -0.008);
      oclusor.castShadow = true;
      pivote.add(oclusor);
    }
  }

  grupo.scale.setScalar(escala);

  function actualizar(tLocal, { animado = true, intensidad = 1.0, voltearX = false } = {}) {
    pivote.scale.x = voltearX ? -1 : 1;
    if (!animado) {
      pivote.scale.y = 1;
      pivote.rotation.z = 0;
      return;
    }
    const pulso = Math.sin(tLocal * 2.8);
    const sy = 1.0 + pulso * 0.022 * intensidad;
    const sx = (voltearX ? -1 : 1) * (1.0 - pulso * 0.014 * intensidad);
    pivote.scale.set(sx, sy, 1.0);
    pivote.rotation.z = Math.sin(tLocal * 1.9) * 0.025 * intensidad;
    sombra.scale.setScalar(1.0 - pulso * 0.03 * intensidad);
  }

  return { grupo, actualizar };
}
