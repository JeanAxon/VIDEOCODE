// Prop 3D estilizado: gotero_oftalmico (frasco gotero blanco-azul limpio con etiqueta y gota animable).
import * as THREE from 'three';
import { lienzo } from '@libreria/piezas3d/index.js';

function crearTexturaEtiquetaGotero() {
  return lienzo(512, 256, (g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 512, 256);

    // Banda superior azul clínico limpio
    g.fillStyle = '#1f7fd4';
    g.fillRect(0, 0, 512, 74);

    // Franja inferior celeste
    g.fillStyle = '#9dd8ff';
    g.fillRect(0, 210, 512, 46);

    // Icono de gota centrado
    g.fillStyle = '#2596eb';
    g.beginPath();
    g.moveTo(256, 98);
    g.bezierCurveTo(286, 136, 294, 168, 256, 186);
    g.bezierCurveTo(218, 168, 226, 136, 256, 98);
    g.fill();

    // Brillo blanco en la gota
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.beginPath();
    g.ellipse(244, 146, 7, 14, -0.25, 0, Math.PI * 2);
    g.fill();
  });
}

export function crearGoteroOftalmico({ escala = 1.0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'gotero_oftalmico';

  // Cuerpo del frasco en LatheGeometry (suave, sin aristas toscas)
  const perfil = [
    new THREE.Vector2(0.001, -0.52),
    new THREE.Vector2(0.22, -0.52),
    new THREE.Vector2(0.25, -0.48),
    new THREE.Vector2(0.26, 0.14),
    new THREE.Vector2(0.22, 0.25),
    new THREE.Vector2(0.11, 0.34),
    new THREE.Vector2(0.11, 0.44),
    new THREE.Vector2(0.065, 0.48),
    new THREE.Vector2(0.028, 0.66),
    new THREE.Vector2(0.001, 0.68),
  ];
  const matCuerpo = new THREE.MeshPhysicalMaterial({
    color: '#f2f7fc',
    roughness: 0.24,
    metalness: 0.02,
    clearcoat: 0.55,
  });
  const cuerpo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 32), matCuerpo);
  cuerpo.castShadow = true;
  grupo.add(cuerpo);

  // Etiqueta envolvente alrededor del cilindro principal
  const matEtiq = new THREE.MeshStandardMaterial({
    map: crearTexturaEtiquetaGotero(),
    roughness: 0.36,
    metalness: 0.0,
  });
  const etiqueta = new THREE.Mesh(
    new THREE.CylinderGeometry(0.263, 0.258, 0.52, 32, 1, true),
    matEtiq,
  );
  etiqueta.position.set(0, -0.17, 0);
  grupo.add(etiqueta);

  // Collarín azul limpio en el cuello
  const matCollar = new THREE.MeshStandardMaterial({ color: '#1b76cc', roughness: 0.32 });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.132, 0.10, 24), matCollar);
  collar.position.set(0, 0.39, 0);
  grupo.add(collar);

  // Gota celeste saliendo de la punta (animable en Y local)
  const matGota = new THREE.MeshPhysicalMaterial({
    color: '#63d0ff',
    emissive: '#1e7fc2',
    emissiveIntensity: 0.22,
    roughness: 0.05,
    transparent: true,
    opacity: 0.88,
    clearcoat: 1.0,
  });
  const ptsGota = [
    new THREE.Vector2(0.001, -0.065),
    new THREE.Vector2(0.042, -0.045),
    new THREE.Vector2(0.052, -0.005),
    new THREE.Vector2(0.036, 0.042),
    new THREE.Vector2(0.001, 0.088),
  ];
  const gota = new THREE.Mesh(new THREE.LatheGeometry(ptsGota, 18), matGota);
  gota.position.set(0, 0.76, 0);
  grupo.add(gota);

  grupo.scale.setScalar(escala);
  return { grupo, gota };
}
