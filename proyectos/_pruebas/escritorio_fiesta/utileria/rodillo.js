import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
} from '@motor/materiales.js';

/**
 * Crea un rodillo de pintura estilo toon (mango ergonómico, varilla metálica
 * doblada y cilindro con pintura) con barrido determinista sobre el tablero.
 *
 * El origen local (0, 0, 0) del grupo coincide con el punto inferior de contacto
 * del cilindro, facilitando apoyarlo directamente sobre `tableroBounds.y`.
 *
 * @param {object} [opciones]
 * @param {number} [opciones.colorPintura=0x1e4d5c]
 * @returns {{ grupo: THREE.Group, cilindro: THREE.Group, actualizarBarrido: (progreso: number, tableroBounds?: object) => void }}
 */
export function crearRodilloPintura({ colorPintura = 0x1e4d5c } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'rodillo_pintura';

  const radioCilindro = 0.115;
  const largoCilindro = 0.56;

  // Pivote superior para cabeceo sutil durante la presión del barrido
  const pivoteCabeceo = new THREE.Group();
  pivoteCabeceo.position.set(0, radioCilindro, 0);
  grupo.add(pivoteCabeceo);

  // 1. Cilindro con pintura (eje longitudinal a lo largo de Z para rodar sobre X)
  const cilindro = new THREE.Group();
  cilindro.name = 'rodillo_cilindro';
  pivoteCabeceo.add(cilindro);

  const matPintura = crearMaterialToon(colorPintura);
  const cuerpoCilindro = new THREE.Mesh(
    new THREE.CylinderGeometry(radioCilindro, radioCilindro, largoCilindro, 20),
    matPintura
  );
  cuerpoCilindro.rotation.x = Math.PI / 2;
  cuerpoCilindro.castShadow = true;
  cuerpoCilindro.receiveShadow = true;
  agregarAristasNegras(cuerpoCilindro, { anguloUmbral: 28 });
  cilindro.add(cuerpoCilindro);

  // Franjas discretas de textura en el rodillo para hacer evidente el giro al rodar
  const colorFranja = new THREE.Color(colorPintura).offsetHSL(0, 0.04, 0.1);
  const matFranja = crearMaterialToon(colorFranja.getHex());
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const franja = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.012, largoCilindro - 0.04),
      matFranja
    );
    franja.position.set(
      Math.cos(ang) * (radioCilindro - 0.002),
      Math.sin(ang) * (radioCilindro - 0.002),
      0
    );
    franja.rotation.z = ang + Math.PI / 2;
    cilindro.add(franja);
  }

  // Tapas laterales del cilindro
  const matTapa = crearMaterialToon(0xdcd7ce);
  for (const signoZ of [-1, 1]) {
    const tapa = new THREE.Mesh(
      new THREE.CylinderGeometry(radioCilindro * 0.72, radioCilindro * 0.72, 0.024, 16),
      matTapa
    );
    tapa.rotation.x = Math.PI / 2;
    tapa.position.z = signoZ * (largoCilindro / 2 + 0.004);
    agregarAristasNegras(tapa, { anguloUmbral: 28 });
    cilindro.add(tapa);
  }

  // 2. Varilla doblada metálica (desde un costado del eje hacia el mango inclinado)
  const matVarilla = crearMaterialToon(0xa3adb8);
  const puntosVarilla = [
    new THREE.Vector3(0, 0, largoCilindro / 2 + 0.01),
    new THREE.Vector3(0, 0, largoCilindro / 2 + 0.085),
    new THREE.Vector3(-0.18, 0.08, largoCilindro / 2 + 0.085),
    new THREE.Vector3(-0.24, 0.14, 0.0),
    new THREE.Vector3(-0.42, 0.25, 0.0),
  ];
  const curvaVarilla = new THREE.CatmullRomCurve3(puntosVarilla, false, 'catmullrom', 0.18);
  const varilla = new THREE.Mesh(
    new THREE.TubeGeometry(curvaVarilla, 24, 0.017, 10, false),
    matVarilla
  );
  varilla.name = 'rodillo_varilla';
  varilla.castShadow = true;
  agregarAristasNegras(varilla, { anguloUmbral: 32, opacidad: 0.75 });
  pivoteCabeceo.add(varilla);

  // 3. Mango ergonómico toon
  const grupoMango = new THREE.Group();
  grupoMango.name = 'rodillo_mango';
  grupoMango.position.set(-0.42, 0.25, 0);
  grupoMango.rotation.z = Math.PI / 2 - 0.54;
  pivoteCabeceo.add(grupoMango);

  const matVirola = crearMaterialToon(0x909aa6);
  const virola = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.042, 0.075, 14),
    matVirola
  );
  virola.position.y = 0.035;
  virola.castShadow = true;
  agregarAristasNegras(virola, { anguloUmbral: 26 });
  grupoMango.add(virola);

  const matEmpunadura = crearMaterialToon(0xd9872b);
  const empunadura = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.046, 0.34, 16),
    matEmpunadura
  );
  empunadura.position.y = 0.24;
  empunadura.castShadow = true;
  agregarAristasNegras(empunadura, { anguloUmbral: 26 });
  grupoMango.add(empunadura);

  // Anillo de agarre antideslizante
  const matGrip = crearMaterialToon(0x2a2e36);
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.059, 0.055, 0.11, 16),
    matGrip
  );
  grip.position.y = 0.22;
  agregarAristasNegras(grip, { anguloUmbral: 28 });
  grupoMango.add(grip);

  // Pomo redondeado final del mango
  const pomo = new THREE.Mesh(
    new THREE.SphereGeometry(0.056, 14, 10),
    matEmpunadura
  );
  pomo.position.y = 0.41;
  pomo.castShadow = true;
  agregarAristasNegras(pomo, { anguloUmbral: 32, opacidad: 0.6 });
  grupoMango.add(pomo);

  /**
   * Anima el rodillo rodando de izquierda a derecha sobre el tablero
   * con ligera presión y giro físico determinista del cilindro.
   *
   * @param {number} progreso Valor en [0..1]
   * @param {object} [tableroBounds] Límites `{ minX, maxX, minZ, maxZ, y }`
   */
  function actualizarBarrido(progreso, tableroBounds = {}) {
    const p = Math.max(0, Math.min(1, progreso));

    const minX =
      tableroBounds.minX !== undefined
        ? tableroBounds.minX
        : -(tableroBounds.largo ?? 3.2) / 2;
    const maxX =
      tableroBounds.maxX !== undefined
        ? tableroBounds.maxX
        : (tableroBounds.largo ?? 3.2) / 2;
    const minZ =
      tableroBounds.minZ !== undefined
        ? tableroBounds.minZ
        : -(tableroBounds.ancho ?? 1.6) / 2;
    const maxZ =
      tableroBounds.maxZ !== undefined
        ? tableroBounds.maxZ
        : (tableroBounds.ancho ?? 1.6) / 2;
    const superficieY = tableroBounds.y ?? 1.35;

    const x = minX + (maxX - minX) * p;
    const centroZ = (minZ + maxZ) / 2;
    const amplitudZ = Math.max(0, (maxZ - minZ - largoCilindro) * 0.28);
    const z = centroZ + Math.sin(p * Math.PI * 2) * amplitudZ;

    // Ligera presión hacia abajo durante el trazo activo
    const presion = Math.sin(p * Math.PI) * 0.016;
    grupo.position.set(x, superficieY - presion, z);

    // Giro real del cilindro según la distancia recorrida en X
    const distancia = x - minX;
    cilindro.rotation.z = -distancia / radioCilindro;

    // Oscilación sutil de muñeca durante el barrido
    pivoteCabeceo.rotation.z = Math.sin(p * Math.PI * 4) * 0.045;
  }

  return {
    grupo,
    cilindro,
    actualizarBarrido,
  };
}
