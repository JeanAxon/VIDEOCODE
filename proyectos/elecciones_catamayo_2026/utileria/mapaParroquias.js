import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
} from '@motor/materiales.js';

/**
 * Crea el diorama 3D territorial de las 4 parroquias rurales de Catamayo:
 * - El Tambo (noroeste)
 * - San Pedro de la Bendita (suroeste)
 * - Guayquichuma (noreste)
 * - Zambi (sureste)
 * rodeando la plataforma central del cantón Catamayo con sobres/papeletas electorales 3D
 * volando limpiamente en arco parabólico hacia la ranura de la urna central (sin tubos tipo serpiente).
 */
export function crearMapaParroquias() {
  const grupo = new THREE.Group();
  grupo.name = 'diorama_parroquias_catamayo';

  // Base territorial verde-valle (valle del eterno sol)
  const baseValle = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.65, 0.32, 32),
    crearMaterialToon(0x8bb55c)
  );
  baseValle.position.set(0, -0.16, 0);
  baseValle.receiveShadow = true;
  agregarAristasNegras(baseValle, { anguloUmbral: 32, opacidad: 0.75 });
  grupo.add(baseValle);

  // Plataforma central urbana (Catamayo)
  const centroCantonal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.25, 0.16, 24),
    crearMaterialToon(0xdcc7a1)
  );
  centroCantonal.position.set(0, 0.08, 0);
  centroCantonal.receiveShadow = true;
  centroCantonal.castShadow = true;
  agregarAristasNegras(centroCantonal, { anguloUmbral: 28 });
  grupo.add(centroCantonal);

  const definiciones = [
    { id: 'el_tambo', nombre: 'EL TAMBO', x: -2.25, z: -1.45, color: 0xf2b705 },
    { id: 'san_pedro', nombre: 'SAN PEDRO DE LA BENDITA', x: -2.15, z: 1.55, color: 0x3b82f6 },
    { id: 'guayquichuma', nombre: 'GUAYQUICHUMA', x: 2.25, z: -1.45, color: 0x16a34a },
    { id: 'zambi', nombre: 'ZAMBI', x: 2.15, z: 1.55, color: 0xe5392e },
  ];

  const islas = {};
  const gruposVotos = [];

  for (const def of definiciones) {
    const isla = new THREE.Group();
    isla.name = `parroquia_${def.id}`;
    isla.position.set(def.x, 0, def.z);

    // Pedestal hexagonal de la parroquia
    const baseIsla = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.86, 0.24, 6),
      crearMaterialToon(def.color)
    );
    baseIsla.position.y = 0.12;
    baseIsla.castShadow = true;
    baseIsla.receiveShadow = true;
    agregarAristasNegras(baseIsla, { anguloUmbral: 26 });
    isla.add(baseIsla);

    // Casita / capilla rural estilizada cel-shaded
    const casa = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.34, 0.36),
      crearMaterialToon(0xf5efe6)
    );
    casa.position.set(-0.08, 0.41, 0);
    casa.castShadow = true;
    agregarAristasNegras(casa, { anguloUmbral: 26 });
    isla.add(casa);

    const techo = new THREE.Mesh(
      new THREE.ConeGeometry(0.36, 0.26, 4),
      crearMaterialToon(0xc85a32)
    );
    techo.rotation.y = Math.PI / 4;
    techo.position.set(-0.08, 0.71, 0);
    techo.castShadow = true;
    agregarAristasNegras(techo, { anguloUmbral: 26 });
    isla.add(techo);

    const tronco = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.05, 0.24, 8),
      crearMaterialToon(0x78482f)
    );
    tronco.position.set(0.28, 0.36, 0.12);
    isla.add(tronco);

    const copa = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 8),
      crearMaterialToon(0x5ea35c)
    );
    copa.position.set(0.28, 0.56, 0.12);
    copa.castShadow = true;
    isla.add(copa);

    grupo.add(isla);
    islas[def.id] = { grupo: isla, def };

    // Sobres / papeletas electorales 3D limpias volando en arco hacia la urna central
    const grupoSobres = new THREE.Group();
    grupoSobres.visible = false;
    const sobres = [];
    const curva = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(def.x, 0.65, def.z),
      new THREE.Vector3(def.x * 0.45, 2.05, def.z * 0.45),
      new THREE.Vector3(0, 1.02, 0)
    );

    const matSobre = crearMaterialToon(0xfdfbf7);
    const matSello = crearMaterialToon(def.color);
    const numSobres = 5;

    for (let i = 0; i < numSobres; i++) {
      const sobre = new THREE.Group();
      const hoja = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.24), matSobre);
      hoja.castShadow = true;
      agregarAristasNegras(hoja, { anguloUmbral: 26 });
      sobre.add(hoja);

      // Franja de color de la parroquia sobre el voto
      const banda = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.036, 0.065), matSello);
      banda.position.z = -0.04;
      sobre.add(banda);

      grupoSobres.add(sobre);
      sobres.push({ malla: sobre, fase: i / numSobres });
    }

    grupo.add(grupoSobres);
    gruposVotos.push({ grupoSobres, sobres, curva });
  }

  function actualizarFlujos(tGlobal, visibles = false) {
    for (const gv of gruposVotos) {
      gv.grupoSobres.visible = visibles;
      if (!visibles) continue;
      for (const s of gv.sobres) {
        const u = (tGlobal * 0.42 + s.fase) % 1.0;
        const pos = gv.curva.getPoint(u);
        const tang = gv.curva.getTangent(u);
        s.malla.position.copy(pos);
        // Orientación suave del sobre volando hacia la urna
        s.malla.rotation.set(
          Math.sin(u * Math.PI) * 0.35,
          Math.atan2(tang.x, tang.z),
          Math.sin(tGlobal * 3.0 + s.fase * 6.28) * 0.14
        );
        // Escala limpia al salir de la parroquia y al entrar en la ranura
        const esc = u < 0.12 ? u / 0.12 : u > 0.88 ? (1 - u) / 0.12 : 1.0;
        s.malla.scale.setScalar(Math.max(0.05, esc));
      }
    }
  }

  return {
    grupo,
    islas,
    definiciones,
    actualizarFlujos,
  };
}
