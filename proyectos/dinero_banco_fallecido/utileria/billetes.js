// Fajos/billetes verdes de dólar con rebote determinista (v2.1).
import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { crearTexturaLienzo, rectRedondeado, FUENTE } from './texturas.js';

function texturaBillete() {
  return crearTexturaLienzo(512, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    rectRedondeado(c, 8, 8, w - 16, h - 16, 20);
    c.fillStyle = '#19D46B';
    c.fill();
    c.lineWidth = 10;
    c.strokeStyle = '#14121F';
    c.stroke();
    c.fillStyle = '#14121F';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `900 120px ${FUENTE}`;
    c.fillText('$', w / 2, h / 2 + 6);
  });
}

export function crearBilletes({ cantidad = 5 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'billetes_verdes';
  const tex = texturaBillete();
  const items = [];
  for (let i = 0; i < cantidad; i++) {
    const malla = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.08, 0.45),
      crearMaterialToon(0x19d46b)
    );
    malla.position.set((i - (cantidad - 1) / 2) * 0.35, 0.06 + i * 0.09, 0);
    malla.castShadow = true;
    agregarAristasNegras(malla, { anguloUmbral: 24 });
    const cara = new THREE.Mesh(
      new THREE.PlaneGeometry(0.84, 0.4),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    cara.rotation.x = -Math.PI / 2;
    cara.position.y = 0.041;
    cara.userData.sinContorno = true;
    malla.add(cara);
    malla.userData.baseY = malla.position.y;
    grupo.add(malla);
    items.push(malla);
  }

  function animar(tLocal, amplitud = 0.04) {
    items.forEach((m, i) => {
      m.position.y = m.userData.baseY + Math.sin(tLocal * 2.4 + i * 0.7) * amplitud;
    });
  }

  return { grupo, items, animar };
}
