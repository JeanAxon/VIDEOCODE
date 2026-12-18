// Bóveda del Estado violeta con rueda y animación determinista (v2.1).
import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { crearTexturaPlaca } from './texturas.js';

export function crearBovedaEstado() {
  const grupo = new THREE.Group();
  grupo.name = 'boveda_estado_v2';

  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.3, 1.2), crearMaterialToon(0x5b2eff));
  cuerpo.position.y = 1.2;
  cuerpo.castShadow = true;
  agregarAristasNegras(cuerpo, { anguloUmbral: 28 });
  grupo.add(cuerpo);

  const puerta = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.2, 40), crearMaterialToon(0x7c5cff));
  puerta.rotation.x = Math.PI / 2;
  puerta.position.set(0, 1.25, 0.62);
  puerta.castShadow = true;
  agregarAristasNegras(puerta, { anguloUmbral: 26 });
  grupo.add(puerta);

  const volante = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 10, 24), crearMaterialToon(0x19d46b));
  volante.position.set(0, 1.25, 0.78);
  volante.castShadow = true;
  agregarAristasNegras(volante, { anguloUmbral: 24 });
  grupo.add(volante);
  for (let i = 0; i < 4; i++) {
    const radio = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.05), crearMaterialToon(0x19d46b));
    radio.rotation.z = (i / 4) * Math.PI;
    volante.add(radio);
  }

  const letrero = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.6),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({ ancho: 900, alto: 280, fondo: '#19D46B', borde: '#14121F', titulo: 'ESTADO', colorTitulo: '#14121F', tamTitulo: 130, radio: 24 }),
      transparent: true,
      depthWrite: false,
    })
  );
  letrero.position.set(0, 2.42, 0.7);
  letrero.userData.sinContorno = true;
  grupo.add(letrero);

  function animar(progreso, tLocal) {
    const p = Math.max(0, Math.min(1, progreso));
    volante.rotation.z = tLocal * 0.8 + p * Math.PI * 1.2;
    puerta.scale.x = 1 - p * 0.15;
  }

  return { grupo, puerta, volante, letrero, animar };
}
