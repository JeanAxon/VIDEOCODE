// corazonOrganico3d.js — Corazón anatómico 3D esculpido (ventrículos asimétricos, aurículas, cayado aórtico de 3 ramas,
// vena cava superior, tronco pulmonar, arterias coronarias, latido lub-dub real y parche reparable)
import * as THREE from 'three';
import { etiquetar } from '@motor/revisor.js';
import { COLORES_3D, materialToonOrganico } from './lucesToon.js';

export function crearCorazonOrganico() {
  const grupo = new THREE.Group();
  grupo.name = 'corazon_organico';

  const matMiocardio = materialToonOrganico(0xd62839, {
    emisivo: 0x6b0f1a,
    intensidadEmisiva: 0.42,
  });
  const matAuricula = materialToonOrganico(0xb51736, {
    emisivo: 0x520a1b,
    intensidadEmisiva: 0.35,
  });
  const matAorta = materialToonOrganico(0xe63946, {
    emisivo: 0x780000,
    intensidadEmisiva: 0.32,
  });
  const matVena = materialToonOrganico(0x00b4d8, {
    emisivo: 0x0077b6,
    intensidadEmisiva: 0.35,
  });
  const matCoronaria = materialToonOrganico(0xff9f1c, {
    emisivo: COLORES_3D.dorado,
    intensidadEmisiva: 0.55,
  });

  // Cuerpo ventricular izquierdo (principal, inclinado hacia el ápex inferior derecho en pantalla)
  const ventIzq = new THREE.Mesh(new THREE.SphereGeometry(0.27, 26, 22), matMiocardio);
  ventIzq.position.set(0.05, -0.05, 0.0);
  ventIzq.scale.set(0.95, 1.28, 0.88);
  ventIzq.rotation.z = 0.24;
  grupo.add(ventIzq);

  // Ventrículo derecho (anterior-izquierdo en vista anatómica frontal)
  const ventDer = new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 18), matMiocardio);
  ventDer.position.set(-0.11, -0.03, 0.07);
  ventDer.scale.set(0.88, 1.15, 0.84);
  ventDer.rotation.z = 0.14;
  grupo.add(ventDer);

  // Ápex cardíaco pronunciado
  const apex = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.30, 20), matMiocardio);
  apex.position.set(0.11, -0.32, 0.02);
  apex.rotation.z = Math.PI + 0.34;
  apex.scale.set(0.92, 1.0, 0.78);
  grupo.add(apex);

  // Aurícula derecha e izquierda
  const aurDer = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 16), matAuricula);
  aurDer.position.set(-0.18, 0.17, 0.02);
  aurDer.scale.set(0.95, 1.05, 0.88);
  grupo.add(aurDer);

  const aurIzq = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 16), matAuricula);
  aurIzq.position.set(0.16, 0.18, -0.03);
  grupo.add(aurIzq);

  // Cayado aórtico (arco superior clásico) + 3 arterias superiores (braquiocefálica, carótida, subclavia)
  const curvaAorta = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.14, 0.02),
    new THREE.Vector3(-0.04, 0.34, 0.02),
    new THREE.Vector3(0.05, 0.45, -0.02),
    new THREE.Vector3(0.14, 0.36, -0.08),
    new THREE.Vector3(0.12, 0.12, -0.14),
  ]);
  grupo.add(new THREE.Mesh(new THREE.TubeGeometry(curvaAorta, 24, 0.068, 14, false), matAorta));

  const ramasAorta = [
    [-0.02, 0.43, 0.01, -0.15],
    [0.04, 0.46, -0.01, 0.05],
    [0.10, 0.44, -0.04, 0.22],
  ];
  for (const [rx, ry, rz, rot] of ramasAorta) {
    const rama = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.14, 10), matAorta);
    rama.position.set(rx, ry + 0.05, rz);
    rama.rotation.z = rot;
    grupo.add(rama);
  }

  // Vena cava superior (cian-azul a la izquierda anatómica)
  const venaCava = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.32, 14), matVena);
  venaCava.position.set(-0.20, 0.34, -0.02);
  venaCava.rotation.z = 0.08;
  grupo.add(venaCava);

  // Tronco arterial pulmonar (cruza al frente en diagonal)
  const curvaPulm = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.06, 0.10, 0.12),
    new THREE.Vector3(0.03, 0.24, 0.11),
    new THREE.Vector3(0.20, 0.27, 0.04),
  ]);
  grupo.add(new THREE.Mesh(new THREE.TubeGeometry(curvaPulm, 16, 0.05, 12, false), matVena));

  // Red de arterias coronarias abrazando la cara frontal del corazón
  const rutasCoronarias = [
    [new THREE.Vector3(-0.02, 0.14, 0.19), new THREE.Vector3(0.02, -0.02, 0.23), new THREE.Vector3(0.08, -0.24, 0.17)],
    [new THREE.Vector3(0.01, 0.02, 0.23), new THREE.Vector3(-0.12, -0.08, 0.22), new THREE.Vector3(-0.18, -0.19, 0.15)],
    [new THREE.Vector3(0.03, -0.04, 0.23), new THREE.Vector3(0.16, -0.08, 0.19), new THREE.Vector3(0.21, -0.18, 0.12)],
  ];
  for (const pts of rutasCoronarias) {
    const c = new THREE.CatmullRomCurve3(pts);
    grupo.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.013, 8, false), matCoronaria));
  }

  // Mancha isquémica grisácea reparable (para beat_15)
  const matDano = materialToonOrganico(COLORES_3D.tejidoGris, {
    emisivo: 0x1e1b24,
    intensidadEmisiva: 0.15,
    opacidad: 0,
  });
  const manchaDano = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), matDano);
  manchaDano.position.set(0.09, -0.10, 0.19);
  manchaDano.scale.set(1.12, 0.9, 0.36);
  grupo.add(manchaDano);

  // Células doradas microquiméricas brillando a lo largo de las coronarias
  const matBrillo = new THREE.MeshBasicMaterial({ color: COLORES_3D.dorado, transparent: true, opacity: 0.92 });
  const puntosDorados = [];
  const coords = [
    [-0.08, 0.04, 0.23], [0.06, -0.04, 0.24], [0.10, -0.20, 0.19],
    [-0.16, -0.10, 0.21], [0.16, 0.08, 0.18], [-0.01, 0.15, 0.20],
  ];
  for (let i = 0; i < coords.length; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), matBrillo);
    p.position.set(coords[i][0], coords[i][1], coords[i][2]);
    grupo.add(p);
    puntosDorados.push({ m: p, fase: i * 1.1 });
  }

  etiquetar(grupo, { nombre: 'corazon_organico', prioridad: 'alta', objeto: 'sujeto_principal' });

  return {
    grupo,
    actualizar(t, estado = {}) {
      const {
        bpm = 74,
        reparacion = 1,
        mostrarDano = false,
        intensidadDorada = 0.92,
        rotY = 0,
      } = estado;

      const ciclo = ((t * bpm) / 60) % 1;
      const lub = Math.exp(-Math.pow((ciclo - 0.14) / 0.055, 2));
      const dub = 0.65 * Math.exp(-Math.pow((ciclo - 0.32) / 0.06, 2));
      const pulso = 1 + (lub + dub) * 0.11;

      grupo.scale.set(pulso, pulso, pulso);
      grupo.rotation.y = rotY + Math.sin(t * 1.1) * 0.16;

      if (mostrarDano) {
        const r = Math.max(0, Math.min(1, reparacion));
        matDano.opacity = 1 - r * 0.92;
        matDano.color.setHex(COLORES_3D.tejidoGris).lerp(new THREE.Color(COLORES_3D.dorado), r * 0.65);
        matMiocardio.emissiveIntensity = 0.28 + r * 0.35 + lub * 0.22;
      } else {
        matDano.opacity = 0;
        matMiocardio.emissiveIntensity = 0.42 + lub * 0.26;
      }

      matCoronaria.emissiveIntensity = 0.45 + (lub + dub) * 0.55;
      matBrillo.opacity = intensidadDorada * (0.7 + 0.3 * (lub + dub));
      for (let i = 0; i < puntosDorados.length; i++) {
        const pt = puntosDorados[i];
        pt.m.scale.setScalar(0.82 + 0.45 * Math.sin(t * 4.8 + pt.fase));
      }
    },
  };
}
