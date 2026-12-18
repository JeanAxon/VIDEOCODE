// Prop 1: Árbol bonsai geométrico con reloj de péndulo de latón que respira
import * as THREE from 'three';
import { PALETA_BUFFETT, crearPiezaToon, sujetar } from './paleta.js';

export function crearArbolReloj() {
  const grupo = new THREE.Group();
  grupo.name = 'prop_arbol_reloj';

  // 1. Maceta trapezoidal en terracota (#D45542), apoyada exactamente en y = 0
  const maceta = crearPiezaToon(
    new THREE.CylinderGeometry(0.95, 0.72, 0.75, 24),
    PALETA_BUFFETT.terracota,
    { nombre: 'maceta_terracota' }
  );
  maceta.position.y = 0.375;
  grupo.add(maceta);

  // Borde superior grueso de la maceta
  const bordeMaceta = crearPiezaToon(
    new THREE.CylinderGeometry(1.03, 0.99, 0.14, 24),
    PALETA_BUFFETT.terracotaLuz,
    { nombre: 'borde_maceta' }
  );
  bordeMaceta.position.y = 0.72;
  grupo.add(bordeMaceta);

  // Tierra oscura interior (sólida opaca)
  const tierra = crearPiezaToon(
    new THREE.CylinderGeometry(0.88, 0.85, 0.08, 20),
    PALETA_BUFFETT.tierra,
    { conAristas: false, nombre: 'tierra_maceta' }
  );
  tierra.position.y = 0.76;
  grupo.add(tierra);

  // Semilla dorada opcional para Beat 07
  const semillaDorada = crearPiezaToon(
    new THREE.SphereGeometry(0.14, 14, 12),
    PALETA_BUFFETT.mostazaLuz,
    { nombre: 'semilla_dorada' }
  );
  semillaDorada.scale.set(0.85, 1.25, 0.85);
  semillaDorada.position.set(0, 1.8, 0);
  semillaDorada.visible = false;
  grupo.add(semillaDorada);

  // Grupo de crecimiento (tronco + reloj + copa) con origen en la superficie de la tierra (y = 0.78)
  const grupoArbol = new THREE.Group();
  grupoArbol.position.y = 0.76;
  grupo.add(grupoArbol);

  // 2. Tronco cilíndrico levemente curvo en madera artesanal (#B87D4B)
  const troncoBase = crearPiezaToon(
    new THREE.CylinderGeometry(0.28, 0.36, 0.95, 12),
    PALETA_BUFFETT.madera,
    { nombre: 'tronco_inferior' }
  );
  troncoBase.position.y = 0.475;
  grupoArbol.add(troncoBase);

  const troncoAlto = crearPiezaToon(
    new THREE.CylinderGeometry(0.22, 0.28, 0.75, 12),
    PALETA_BUFFETT.madera,
    { nombre: 'tronco_superior' }
  );
  troncoAlto.position.set(0.05, 1.22, 0);
  troncoAlto.rotation.z = -0.09;
  grupoArbol.add(troncoAlto);

  // Ramas laterales de apoyo
  const ramaIzq = crearPiezaToon(
    new THREE.CylinderGeometry(0.09, 0.14, 0.65, 8),
    PALETA_BUFFETT.maderaOscura
  );
  ramaIzq.position.set(-0.32, 1.38, 0.04);
  ramaIzq.rotation.z = 0.68;
  grupoArbol.add(ramaIzq);

  const ramaDer = crearPiezaToon(
    new THREE.CylinderGeometry(0.09, 0.14, 0.65, 8),
    PALETA_BUFFETT.maderaOscura
  );
  ramaDer.position.set(0.36, 1.44, -0.04);
  ramaDer.rotation.z = -0.64;
  grupoArbol.add(ramaDer);

  // 3. Reloj de péndulo de latón incrustado en el tronco
  const grupoReloj = new THREE.Group();
  grupoReloj.position.set(0, 0.82, 0.27);
  grupoArbol.add(grupoReloj);

  const aroReloj = crearPiezaToon(
    new THREE.CylinderGeometry(0.34, 0.34, 0.12, 24),
    PALETA_BUFFETT.mostaza,
    { nombre: 'aro_reloj_laton' }
  );
  aroReloj.rotation.x = Math.PI / 2;
  grupoReloj.add(aroReloj);

  const esferaReloj = crearPiezaToon(
    new THREE.CylinderGeometry(0.27, 0.27, 0.14, 24),
    PALETA_BUFFETT.papelLuz,
    { conAristas: false, nombre: 'esfera_reloj' }
  );
  esferaReloj.rotation.x = Math.PI / 2;
  grupoReloj.add(esferaReloj);

  // Manecillas del reloj
  const manecillaHora = crearPiezaToon(
    new THREE.BoxGeometry(0.035, 0.14, 0.02),
    PALETA_BUFFETT.tinta,
    { conAristas: false }
  );
  manecillaHora.position.set(0.04, 0.04, 0.085);
  manecillaHora.rotation.z = -0.7;
  grupoReloj.add(manecillaHora);

  const manecillaMinuto = crearPiezaToon(
    new THREE.BoxGeometry(0.025, 0.19, 0.02),
    PALETA_BUFFETT.terracota,
    { conAristas: false }
  );
  manecillaMinuto.position.set(-0.02, 0.07, 0.09);
  manecillaMinuto.rotation.z = 0.35;
  grupoReloj.add(manecillaMinuto);

  // Péndulo colgante con pivote bajo la esfera
  const grupoPendulo = new THREE.Group();
  grupoPendulo.position.set(0, -0.22, 0.05);
  grupoReloj.add(grupoPendulo);

  const varillaPendulo = crearPiezaToon(
    new THREE.CylinderGeometry(0.022, 0.022, 0.44, 8),
    PALETA_BUFFETT.mostazaOscuro,
    { conAristas: false }
  );
  varillaPendulo.position.y = -0.22;
  grupoPendulo.add(varillaPendulo);

  const pesaPendulo = crearPiezaToon(
    new THREE.CylinderGeometry(0.11, 0.11, 0.06, 18),
    PALETA_BUFFETT.mostazaLuz,
    { nombre: 'pesa_pendulo' }
  );
  pesaPendulo.rotation.x = Math.PI / 2;
  pesaPendulo.position.y = -0.44;
  grupoPendulo.add(pesaPendulo);

  // 4. Copa formada por 5 esferas facetadas agrupadas (IcosahedronGeometry detalle 1)
  const grupoCopa = new THREE.Group();
  grupoCopa.position.set(0.04, 1.98, 0);
  grupoArbol.add(grupoCopa);

  const especificacionesCopa = [
    { pos: [0, 0.22, 0], r: 0.85, color: PALETA_BUFFETT.verdeArbol },
    { pos: [-0.66, -0.08, 0.14], r: 0.62, color: PALETA_BUFFETT.verdeClaro },
    { pos: [0.68, -0.05, 0.08], r: 0.64, color: PALETA_BUFFETT.verdeArbol },
    { pos: [-0.22, 0.05, -0.45], r: 0.58, color: PALETA_BUFFETT.verdeOscuro },
    { pos: [0.25, 0.52, 0.12], r: 0.55, color: PALETA_BUFFETT.verdeClaro },
  ];

  const mallasCopa = [];
  for (const esp of especificacionesCopa) {
    const hoja = crearPiezaToon(
      new THREE.IcosahedronGeometry(esp.r, 1),
      esp.color
    );
    hoja.position.set(esp.pos[0], esp.pos[1], esp.pos[2]);
    grupoCopa.add(hoja);
    mallasCopa.push(hoja);
  }

  /**
   * Actualización 100% determinista del árbol-reloj.
   */
  function actualizar(t, estado = {}) {
    const {
      ritmoRespiracion = 0.45,
      crecimiento = 1.0,
      lluviaActiva = false,
      anguloPenduloForzado = null,
      progresoSemilla = null,
    } = estado;

    const c = sujetar(crecimiento, 0.001, 1.0);
    grupoArbol.scale.set(c, c, c);
    grupoArbol.visible = crecimiento > 0.01;

    // Oscilación del péndulo y respiración sincronizada de la copa
    const fase = t * ritmoRespiracion * Math.PI * 2;
    const angPendulo = anguloPenduloForzado !== null ? anguloPenduloForzado : 0.35 * Math.sin(fase);
    grupoPendulo.rotation.z = angPendulo;

    const respiro = 1.0 + 0.075 * Math.sin(fase);
    const vaivenLluvia = lluviaActiva ? Math.sin(t * 9.0) * 0.065 : 0;
    grupoCopa.scale.set(respiro, 1.0 + 0.06 * Math.sin(fase), respiro);
    grupoCopa.rotation.z = vaivenLluvia;

    // Manecillas girando suavemente con el tiempo
    manecillaMinuto.rotation.z = -t * 0.5;
    manecillaHora.rotation.z = -t * 0.08;

    // Semilla cayendo en Beat 07
    if (progresoSemilla !== null && progresoSemilla >= 0 && progresoSemilla < 1) {
      semillaDorada.visible = true;
      semillaDorada.position.y = 2.6 - progresoSemilla * progresoSemilla * 1.85;
      semillaDorada.scale.setScalar(1 - Math.max(0, (progresoSemilla - 0.85) / 0.15));
    } else {
      semillaDorada.visible = false;
    }
  }

  return { grupo, grupoPendulo, grupoCopa, actualizar };
}
