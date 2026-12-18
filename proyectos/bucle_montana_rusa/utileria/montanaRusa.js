// utileria/montanaRusa.js
// Montaña rusa 3D paramétrica capaz de transformar su bucle entre:
//   - 'circulo'  (círculo perfecto peligroso del rival / diseño inicial)
//   - 'suave'    (base aplanada a martillazos por el constructor)
//   - 'clotoide' (gota/lágrima alta y fina: base suave, curva cerrada arriba)
// Incluye rieles gemelos, traviesas, columnas de soporte, cinta luminosa de zonas
// de fuerza G y carrito rojo "GIRO TOTAL" con maniquí intacto o aplastado.

import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';

function crearMatToon(color, extras = {}) {
  return new THREE.MeshToonMaterial({ color, ...extras });
}

function agregarContorno(malla, color = 0x141218) {
  const edges = new THREE.EdgesGeometry(malla.geometry, 28);
  malla.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color })));
}

/**
 * Calcula un punto (x, y, z) del recorrido completo con bucle en el centro.
 * @param {number} u - progreso normalizado [0..1]
 * @param {object} params
 * @param {number} [params.anchoX=4.6] - semiancho horizontal del bucle
 * @param {number} [params.altoY=9.4]  - altura total del bucle
 * @param {number} [params.aplanarBase=0] - 0..1 suavizado inferior (martillo)
 * @param {number} [params.estrecharLados=0] - 0..1 apretón lateral (clotoide)
 */
export function evaluarPuntoPista(u, {
  anchoX = 4.6,
  altoY = 9.4,
  aplanarBase = 0,
  estrecharLados = 0,
} = {}) {
  const largoTramo = 15;
  const rBase = altoY * 0.5;

  // Tramo de entrada: u in [0, 0.22]
  if (u < 0.22) {
    const s = u / 0.22;
    const x = -largoTramo + s * largoTramo;
    const y = 0.7 + Math.max(0, 1 - s * 2.2) * 2.6; // pequeña colina inicial
    return new THREE.Vector3(x, y, -0.55);
  }

  // Tramo de salida: u in [0.78, 1.0]
  if (u > 0.78) {
    const s = (u - 0.78) / 0.22;
    const x = s * largoTramo;
    const y = 0.7;
    return new THREE.Vector3(x, y, 0.55);
  }

  // Bucle central: u in [0.22, 0.78] -> theta in [-PI/2, 3*PI/2]
  const t = (u - 0.22) / 0.56;
  const theta = -Math.PI / 2 + t * Math.PI * 2;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  // Altura normalizada 0 abajo, 1 arriba
  const hNorm = (sinT + 1) * 0.5;

  // Factor de forma clotoide / gota: más ancho abajo si aplanarBase, más estrecho arriba si estrecharLados
  const anchoEfectivo = anchoX * (1 + aplanarBase * 0.28 * (1 - hNorm) - estrecharLados * 0.44 * (0.35 + 0.65 * hNorm));
  const altoEfectivo = rBase * (1 + estrecharLados * 0.28);

  const x = cosT * anchoEfectivo;
  let y = 0.7 + (1 + sinT) * altoEfectivo;

  // Suavizar la transición inferior con el martillo
  if (aplanarBase > 0) {
    const factorAbajo = Math.pow(1 - hNorm, 2);
    y -= aplanarBase * 0.35 * factorAbajo;
  }

  const z = -0.55 + t * 1.1; // ligero desplazamiento en Z para que no choque al entrar/salir
  return new THREE.Vector3(x, Math.max(0.65, y), z);
}

/**
 * Construye una montaña rusa completa para una configuración de bucle.
 */
export function crearMontanaRusa({
  modo = 'circulo', // 'circulo' | 'suave' | 'clotoide' | 'custom'
  aplanarBase = null,
  estrecharLados = null,
  colorRiel = 0x3b4452,
  colorSoportes = 0x9c6b43,
  brilloZona = null, // null | 'base' | 'cima' | 'todo'
  colorBrillo = 0xffae2b,
} = {}) {
  let aBase = aplanarBase;
  let eLados = estrecharLados;
  if (aBase === null || eLados === null) {
    if (modo === 'suave') {
      aBase = 0.9;
      eLados = 0.0;
    } else if (modo === 'clotoide') {
      aBase = 0.95;
      eLados = 0.95;
    } else {
      aBase = 0.0;
      eLados = 0.0;
    }
  }

  const params = { anchoX: 4.5, altoY: 9.2, aplanarBase: aBase, estrecharLados: eLados };
  const grupo = new THREE.Group();

  // Muestrear puntos de la curva central
  const nMuestras = 110;
  const ptsCentro = [];
  for (let i = 0; i <= nMuestras; i++) {
    ptsCentro.push(evaluarPuntoPista(i / nMuestras, params));
  }
  const curvaCentro = new THREE.CatmullRomCurve3(ptsCentro);

  // Rieles gemelos desplazados en Z (+0.42 / -0.42)
  const matRiel = crearMatToon(colorRiel);
  for (const dz of [-0.42, 0.42]) {
    const ptsRiel = ptsCentro.map((p) => new THREE.Vector3(p.x, p.y, p.z + dz));
    const curvaRiel = new THREE.CatmullRomCurve3(ptsRiel);
    const geoRiel = new THREE.TubeGeometry(curvaRiel, 110, 0.11, 7, false);
    const mallaRiel = new THREE.Mesh(geoRiel, matRiel);
    grupo.add(mallaRiel);
  }

  // Traviesas cada 2 muestras
  const matTraviesa = crearMatToon(colorSoportes);
  const geoTraviesa = new THREE.BoxGeometry(0.18, 0.12, 1.05);
  for (let i = 0; i <= nMuestras; i += 2) {
    const u = i / nMuestras;
    const p = curvaCentro.getPointAt(u);
    const tan = curvaCentro.getTangentAt(u).normalize();
    const tr = new THREE.Mesh(geoTraviesa, matTraviesa);
    tr.position.copy(p);
    tr.rotation.z = Math.atan2(tan.y, tan.x);
    grupo.add(tr);
  }

  // Columnas de soporte en el bucle y entradas
  const matPilar = crearMatToon(colorSoportes);
  const usPilares = [0.06, 0.14, 0.24, 0.34, 0.66, 0.76, 0.86, 0.94];
  for (const u of usPilares) {
    const p = curvaCentro.getPointAt(u);
    if (p.y > 0.4) {
      const pilar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, p.y, 7), matPilar);
      pilar.position.set(p.x, p.y * 0.5, p.z);
      grupo.add(pilar);
    }
  }

  // Cinta luminosa opcional (para resaltar base martillada, peligro del círculo o cima clotoide)
  let mallaBrillo = null;
  if (brilloZona) {
    let uIni = 0.22;
    let uFin = 0.78;
    if (brilloZona === 'base') {
      uIni = 0.20;
      uFin = 0.36;
    } else if (brilloZona === 'cima') {
      uIni = 0.42;
      uFin = 0.58;
    }
    const ptsB = [];
    for (let i = 0; i <= 32; i++) {
      const uu = uIni + (uFin - uIni) * (i / 32);
      ptsB.push(curvaCentro.getPointAt(uu));
    }
    const curvaB = new THREE.CatmullRomCurve3(ptsB);
    const matBrillo = new THREE.MeshBasicMaterial({
      color: colorBrillo,
      transparent: true,
      opacity: 0.85,
    });
    mallaBrillo = new THREE.Mesh(new THREE.TubeGeometry(curvaB, 36, 0.28, 8, false), matBrillo);
    grupo.add(mallaBrillo);
  }

  function posicionarEnPista(obj3D, u, desfaseNormal = 0.58) {
    const uc = Math.max(0.002, Math.min(0.998, u));
    const pos = curvaCentro.getPointAt(uc);
    const tan = curvaCentro.getTangentAt(uc).normalize();
    // Normal hacia el interior del bucle (plano XY)
    const norm = new THREE.Vector3(-tan.y, tan.x, 0).normalize();
    obj3D.position.copy(pos).addScaledVector(norm, desfaseNormal);
    obj3D.rotation.set(0, 0, Math.atan2(tan.y, tan.x));
  }

  return { grupo, curvaCentro, mallaBrillo, posicionarEnPista };
}

/**
 * Carrito rojo de montaña rusa con ruedas, barra de seguridad, texto inferior
 * "GIRO TOTAL" y maniquí de prueba (normal o aplastado como lata).
 */
export function crearCarrito({ conManiqui = false, aplastado = false, etiquetaFrente = null } = {}) {
  const grupo = new THREE.Group();
  const matRojo = crearMatToon(0xd62828);
  const matGris = crearMatToon(0x2b303a);
  const matAsiento = crearMatToon(0x4a2518);

  // Chasis principal
  const chasis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.85, 1.2), matRojo);
  chasis.position.y = 0.45;
  agregarContorno(chasis);
  grupo.add(chasis);

  // Nariz delantera ligeramente inclinada
  const nariz = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 1.15), matRojo);
  nariz.position.set(1.2, 0.32, 0);
  agregarContorno(nariz);
  grupo.add(nariz);

  // Interior asiento
  const asiento = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.96), matAsiento);
  asiento.position.set(-0.1, 0.68, 0);
  grupo.add(asiento);

  // Placa inferior "GIRO TOTAL" visible cuando va de cabeza
  const texAbajo = crearTexturaLienzo(256, 96, (g) => {
    g.fillStyle = '#a81818';
    g.fillRect(0, 0, 256, 96);
    g.fillStyle = '#fff5cc';
    g.font = '900 34px "Arial Black", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('GIRO TOTAL', 128, 48);
  });
  const placaAbajo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 0.75),
    new THREE.MeshBasicMaterial({ map: texAbajo, side: THREE.DoubleSide })
  );
  placaAbajo.rotation.x = Math.PI / 2;
  placaAbajo.position.set(0, 0.01, 0);
  grupo.add(placaAbajo);

  // Etiqueta frontal opcional ("¡PRIMERO!")
  if (etiquetaFrente) {
    const texF = crearTexturaLienzo(256, 96, (g) => {
      g.fillStyle = '#ffd43b';
      g.fillRect(0, 0, 256, 96);
      g.strokeStyle = '#1b1420';
      g.lineWidth = 8;
      g.strokeRect(4, 4, 248, 88);
      g.fillStyle = '#c92a2a';
      g.font = '900 36px "Arial Black", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(etiquetaFrente, 128, 48);
    });
    const placaF = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 0.42),
      new THREE.MeshBasicMaterial({ map: texF })
    );
    placaF.rotation.y = Math.PI / 2;
    placaF.position.set(1.52, 0.36, 0);
    grupo.add(placaF);
  }

  // 4 ruedas
  for (const rx of [-0.7, 0.75]) {
    for (const rz of [-0.62, 0.62]) {
      const rueda = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12), matGris);
      rueda.rotation.x = Math.PI / 2;
      rueda.position.set(rx, 0.1, rz);
      grupo.add(rueda);
    }
  }

  // Maniquí de prueba (amarillo con negro tipo crash-test)
  if (conManiqui) {
    const matManiqui = crearMatToon(0xf5c831);
    const maniqui = new THREE.Group();
    if (aplastado) {
      // Aplastado como lata de refresco
      const lata = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.22, 12), matManiqui);
      lata.scale.set(1.15, 0.55, 0.9);
      lata.position.set(0, 0.96, 0);
      agregarContorno(lata);
      maniqui.add(lata);
      const cabezaChata = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), matManiqui);
      cabezaChata.scale.set(1.25, 0.35, 1.1);
      cabezaChata.position.set(0.05, 1.12, 0);
      agregarContorno(cabezaChata);
      maniqui.add(cabezaChata);
    } else {
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.72, 10), matManiqui);
      torso.position.set(0, 1.18, 0);
      agregarContorno(torso);
      maniqui.add(torso);
      const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), matManiqui);
      cabeza.position.set(0, 1.72, 0);
      agregarContorno(cabeza);
      maniqui.add(cabeza);
    }
    grupo.add(maniqui);
  }

  return grupo;
}
