// Mapa de puntos LatAm/EE.UU. con pines que caen (v2.1).
import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { crearTexturaLienzo } from './texturas.js';

export function crearMapaPuntos({ ancho = 4.2, alto = 2.4 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'mapa_puntos';

  const textura = crearTexturaLienzo(1024, 600, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#FFFFFF';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#14121F';
    c.lineWidth = 8;
    c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#C7D2FE';
    const puntos = [
      [220,150],[260,170],[300,190],[340,210],[360,250],[380,290],[400,330],[420,370],[440,410],[470,440],[500,470],
      [520,420],[540,380],[560,340],[180,200],[160,230],[520,250],[560,270],[600,290]
    ];
    puntos.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill(); });
  });

  const base = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false })
  );
  base.userData.sinContorno = true;
  grupo.add(base);

  const pines = [];
  function agregarPin(x, y, color = 0xff3b30) {
    const pin = new THREE.Group();
    const punta = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 10), crearMaterialToon(color));
    punta.rotation.x = Math.PI;
    punta.position.y = 0.1;
    agregarAristasNegras(punta, { anguloUmbral: 24 });
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), crearMaterialToon(color));
    bola.position.y = 0.28;
    agregarAristasNegras(bola, { anguloUmbral: 24 });
    pin.add(punta, bola);
    pin.position.set(x, y, 0.05);
    grupo.add(pin);
    pines.push(pin);
    return pin;
  }

  return { grupo, base, pines, agregarPin };
}
