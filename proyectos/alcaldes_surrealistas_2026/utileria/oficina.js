import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras, PALETA } from '@motor/materiales.js';

/**
 * Oficina del alcalde: escritorio, silla, documentos apilados y mapa de Ecuador.
 * Todo cel-shaded, sin texturas externas, determinista.
 */
export function crearOficinaAlcalde() {
  const grupo = new THREE.Group();
  grupo.name = 'oficina_alcalde';

  const materialMadera = crearMaterialToon(0xc99d6b);
  const materialPapel = crearMaterialToon(0xffffff);
  const materialTinta = crearMaterialToon(0x141414);
  const materialAzul = crearMaterialToon(0x2563eb);

  // Piso de la oficina (plano claro pero más saturado)
  const piso = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.06, 10),
    crearMaterialToon(0xcbd5e0)
  );
  piso.position.set(0, 0, 0);
  agregarAristasNegras(piso, { colorHex: 0x141414, grosor: 1.1 });
  grupo.add(piso);

  // Escritorio (caja de madera)
  const escritorio = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 2.2), materialMadera);
  escritorio.position.set(0, 0.48, 0.6);
  escritorio.castShadow = true;
  escritorio.receiveShadow = true;
  agregarAristasNegras(escritorio, { colorHex: 0x141414, grosor: 1.2 });
  grupo.add(escritorio);

  // Cajones del escritorio (frente)
  const cajon = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.28, 0.14), materialMadera);
  cajon.position.set(0, 0.34, 1.62);
  cajon.castShadow = true;
  agregarAristasNegras(cajon, { colorHex: 0x141414, grosor: 1.0 });
  grupo.add(cajon);

  // Tirador del cajón
  const tirador = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), materialTinta);
  tirador.position.set(-1.2, 0.34, 1.69);
  tirador.castShadow = true;
  grupo.add(tirador);

  // Silla (respaldo + asiento)
  const respaldo = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.14), materialMadera);
  respaldo.position.set(0, 1.0, -0.9);
  respaldo.castShadow = true;
  respaldo.receiveShadow = true;
  agregarAristasNegras(respaldo, { colorHex: 0x141414, grosor: 1.1 });
  grupo.add(respaldo);

  const asiento = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 1.0), materialMadera);
  asiento.position.set(0, 0.42, -0.3);
  asiento.castShadow = true;
  asiento.receiveShadow = true;
  agregarAristasNegras(asiento, { colorHex: 0x141414, grosor: 1.1 });
  grupo.add(asiento);

  // Documentos apilados sobre el escritorio (cajas delgadas)
  const coloresDocs = [0xfacc15, 0xfbbf24, 0xef4444, 0x3b82f6];
  for (let i = 0; i < 5; i++) {
    const doc = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.85), crearMaterialToon(coloresDocs[i % coloresDocs.length]));
    doc.position.set(-1.35 + i * 0.32, 0.98 + i * 0.045, 0.25);
    doc.rotation.z = (i % 2 === 0) ? 0.02 : -0.02;
    doc.castShadow = true;
    doc.receiveShadow = true;
    agregarAristasNegras(doc, { colorHex: 0x141414, grosor: 0.9 });
    grupo.add(doc);
  }

  // Mapa de Ecuador (plano vertical al fondo)
  const mapa = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 0.04), materialAzul);
  mapa.position.set(0, 2.2, 2.9);
  mapa.castShadow = true;
  mapa.receiveShadow = true;
  agregarAristasNegras(mapa, { colorHex: 0x141414, grosor: 1.2 });
  grupo.add(mapa);

  // Etiqueta del mapa
  const etiquetaMapa = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.02), crearMaterialToon(0xffffff));
  etiquetaMapa.position.set(0, 3.35, 2.92);
  agregarAristasNegras(etiquetaMapa, { colorHex: 0x141414, grosor: 0.9 });
  grupo.add(etiquetaMapa);

  return { grupo };
}
