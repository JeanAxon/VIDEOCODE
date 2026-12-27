// Escenarios reutilizables para Tanda 1 de gusanos_transparentes_ojo:
// - escenario_cielo_exterior (Beat 01)
// - escenario_pared_blanca (Beats 02 y 04)
// - escenario_estudio_ojo (fondo limpio de alto contraste para globo_ocular_translucido)
import * as THREE from 'three';
import { mate, malla, lienzo } from '@libreria/piezas3d/index.js';

export function crearTexturaCielo() {
  return lienzo(512, 1024, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0.0, '#185eb5');
    grad.addColorStop(0.38, '#3f8de0');
    grad.addColorStop(0.75, '#8bc5f5');
    grad.addColorStop(1.0, '#d8eeff');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 1024);

    // Halo solar cálido arriba-izquierda
    const sol = g.createRadialGradient(95, 195, 10, 95, 195, 250);
    sol.addColorStop(0.0, 'rgba(255, 252, 232, 0.92)');
    sol.addColorStop(0.24, 'rgba(255, 245, 204, 0.42)');
    sol.addColorStop(0.65, 'rgba(255, 242, 195, 0.08)');
    sol.addColorStop(1.0, 'rgba(255, 242, 195, 0)');
    g.fillStyle = sol;
    g.fillRect(0, 0, 512, 1024);

    // Nubes suaves solo en esquinas/franja baja para mantener centro limpio
    const nubes = [
      [420, 260, 145, 42, 0.24],
      [85, 810, 210, 56, 0.34],
      [395, 865, 225, 62, 0.38],
      [230, 945, 260, 72, 0.45],
    ];
    for (const [cx, cy, rx, ry, op] of nubes) {
      g.save();
      g.translate(cx, cy);
      g.scale(1, ry / rx);
      const ng = g.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      ng.addColorStop(0, `rgba(255,255,255,${op})`);
      ng.addColorStop(0.55, `rgba(244,250,255,${op * 0.6})`);
      ng.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = ng;
      g.beginPath();
      g.arc(0, 0, rx, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  });
}

export function crearTexturaEstudioOjo() {
  return lienzo(512, 1024, (g) => {
    const grad = g.createRadialGradient(256, 560, 40, 256, 560, 680);
    grad.addColorStop(0.0, '#2a4c74');
    grad.addColorStop(0.45, '#193152');
    grad.addColorStop(0.82, '#102038');
    grad.addColorStop(1.0, '#091424');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 1024);
  });
}

export function crearTexturaParedBlanca() {
  return lienzo(512, 1024, (g) => {
    const grad = g.createRadialGradient(240, 460, 30, 260, 560, 760);
    grad.addColorStop(0.0, '#ffffff');
    grad.addColorStop(0.55, '#f2f5f9');
    grad.addColorStop(1.0, '#dde5ef');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 1024);

    // Suave haz de ventana diagonal para dar profundidad habitable
    const luz = g.createLinearGradient(0, 120, 512, 680);
    luz.addColorStop(0.0, 'rgba(255, 252, 240, 0.32)');
    luz.addColorStop(0.5, 'rgba(255, 252, 240, 0.08)');
    luz.addColorStop(1.0, 'rgba(220, 232, 248, 0.0)');
    g.fillStyle = luz;
    g.fillRect(0, 0, 512, 1024);
  });
}

export function crearEscenarioCieloExterior() {
  const grupo = new THREE.Group();
  const texCielo = crearTexturaCielo();
  const matCielo = new THREE.MeshBasicMaterial({ map: texCielo, side: THREE.DoubleSide });

  const fondoExt = new THREE.Mesh(new THREE.PlaneGeometry(18, 22), matCielo);
  fondoExt.position.set(0, 3.2, -6.5);
  grupo.add(fondoExt);

  const suelo = malla(new THREE.PlaneGeometry(18, 18), mate('#73a86b', { roughness: 0.92 }), 0, 0, 0);
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  grupo.add(suelo);

  const colina = malla(new THREE.SphereGeometry(6.5, 32, 20), mate('#5d9658', { roughness: 0.95 }), 0, -4.6, -4.2);
  colina.scale.set(1.6, 0.85, 0.7);
  grupo.add(colina);

  const arboles = [[-2.2, -3.6, 1.15], [2.4, -3.9, 1.25], [-0.9, -4.8, 0.95], [1.2, -4.6, 1.0]];
  const matTronco = mate('#6e4e37', { roughness: 0.9 });
  const matCopa = mate('#498249', { roughness: 0.88 });
  for (const [ax, az, sc] of arboles) {
    const tr = malla(new THREE.CylinderGeometry(0.12 * sc, 0.18 * sc, 1.6 * sc, 12), matTronco, ax, 0.8 * sc, az);
    const cp = malla(new THREE.SphereGeometry(0.95 * sc, 18, 14), matCopa, ax, 2.0 * sc, az);
    cp.scale.set(1.15, 0.9, 0.95);
    grupo.add(tr, cp);
  }
  return { grupo, matCielo };
}

export function crearEscenarioParedBlanca() {
  const grupo = new THREE.Group();
  const texPared = crearTexturaParedBlanca();

  const pared = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 10),
    new THREE.MeshStandardMaterial({ map: texPared, roughness: 0.86, metalness: 0.0 }),
  );
  pared.position.set(0, 3.0, -2.2);
  pared.receiveShadow = true;
  grupo.add(pared);

  // Suelo de madera clara cálida
  const suelo = malla(new THREE.PlaneGeometry(12, 10), mate('#c6a47e', { roughness: 0.78 }), 0, 0, 1.2);
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  grupo.add(suelo);

  // Zoclo limpio al pie de la pared
  const zoclo = malla(new THREE.BoxGeometry(12, 0.14, 0.06), mate('#e6ebf2', { roughness: 0.65 }), 0, 0.07, -2.16);
  grupo.add(zoclo);

  // Marco de ventana lateral izquierda para dar contexto de habitación real
  const marco = malla(new THREE.BoxGeometry(0.12, 2.2, 1.4), mate('#eef2f7', { roughness: 0.55 }), -2.35, 1.75, -0.7);
  const cristal = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25, 2.0),
    new THREE.MeshBasicMaterial({ color: '#e8f5ff' }),
  );
  cristal.rotation.y = Math.PI / 2;
  cristal.position.set(-2.28, 1.75, -0.7);
  grupo.add(marco, cristal);

  return { grupo };
}

export function crearEscenarioEstudioOjo() {
  const grupo = new THREE.Group();
  const tex = crearTexturaEstudioOjo();
  const fondo = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 28),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }),
  );
  fondo.position.set(0, 0, -5.5);
  grupo.add(fondo);
  return { grupo, fondo };
}
