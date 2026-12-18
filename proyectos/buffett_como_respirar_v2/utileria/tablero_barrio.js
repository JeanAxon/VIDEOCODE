// Tablero de maqueta de barrio en papel crema cálido (#F5EFE4) con textura sutil artesanal
import * as THREE from 'three';
import { crearMaterialToon } from '@motor/materiales.js';
import { PALETA_BUFFETT } from './paleta.js';

function crearTexturaPapelCalido() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#F5EFE4';
  ctx.fillRect(0, 0, 512, 512);

  // Cuadrícula muy sutil de tablero de maqueta artesanal
  ctx.strokeStyle = 'rgba(184, 125, 75, 0.11)';
  ctx.lineWidth = 2;
  const paso = 64;
  for (let i = 0; i <= 512; i += paso) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.needsUpdate = true;
  return tex;
}

export function crearTableroBarrio() {
  const grupo = new THREE.Group();
  grupo.name = 'tablero_barrio_maqueta';

  const textura = crearTexturaPapelCalido();
  const matSuelo = crearMaterialToon(0xffffff, textura);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(72, 72), matSuelo);
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = 0;
  suelo.receiveShadow = true;
  suelo.userData.sinContorno = true;
  grupo.add(suelo);

  // Zócalo decorativo sutil de papel ligeramente elevado en el centro de trabajo
  const discoBase = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.75, 0.04, 48),
    crearMaterialToon(PALETA_BUFFETT.papelLuz)
  );
  discoBase.position.y = -0.021;
  discoBase.receiveShadow = true;
  discoBase.userData.sinContorno = true;
  grupo.add(discoBase);

  return { grupo, suelo };
}
