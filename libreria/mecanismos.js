// Primitivas mecánicas 3D cel-shaded reutilizables para videos de ingeniería cotidiana.
// 100% deterministas (sin Date.now(), timers ni Math.random()).
import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '../motor/materiales.js';

/**
 * Crea un engranaje 3D con perfil dentado extruido, orificio de eje y aristas negras.
 */
export function crearEngranaje({
  dientes = 12,
  radioPrimitivo = 0.85,
  alturaDiente = 0.16,
  grosor = 0.24,
  radioEje = 0.2,
  colorHex = 0x8f98a2,
  colorEje = 0x4b5563,
  nombre = 'engranaje_3d',
} = {}) {
  const n = Math.max(6, Math.round(dientes));
  const rBase = Math.max(0.2, radioPrimitivo - alturaDiente * 0.45);
  const rPunta = radioPrimitivo + alturaDiente * 0.55;
  const paso = (Math.PI * 2) / n;

  const forma = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const a0 = i * paso;
    const a1 = a0 + paso * 0.18;
    const a2 = a0 + paso * 0.34;
    const a3 = a0 + paso * 0.62;
    const a4 = a0 + paso * 0.78;

    const p0x = Math.cos(a0) * rBase;
    const p0y = Math.sin(a0) * rBase;
    if (i === 0) forma.moveTo(p0x, p0y);
    else forma.lineTo(p0x, p0y);

    forma.lineTo(Math.cos(a1) * rBase, Math.sin(a1) * rBase);
    forma.lineTo(Math.cos(a2) * rPunta, Math.sin(a2) * rPunta);
    forma.lineTo(Math.cos(a3) * rPunta, Math.sin(a3) * rPunta);
    forma.lineTo(Math.cos(a4) * rBase, Math.sin(a4) * rBase);
  }
  forma.closePath();

  if (radioEje > 0.02 && radioEje < rBase * 0.8) {
    const hueco = new THREE.Path();
    hueco.absarc(0, 0, radioEje, 0, Math.PI * 2, true);
    forma.holes.push(hueco);
  }

  const geo = new THREE.ExtrudeGeometry(forma, {
    depth: grosor,
    bevelEnabled: true,
    bevelThickness: Math.min(0.025, grosor * 0.12),
    bevelSize: Math.min(0.02, alturaDiente * 0.12),
    bevelSegments: 2,
  });
  geo.translate(0, 0, -grosor / 2);

  const grupo = new THREE.Group();
  grupo.name = nombre;

  const malla = new THREE.Mesh(geo, crearMaterialToon(colorHex));
  malla.castShadow = true;
  malla.receiveShadow = true;
  agregarAristasNegras(malla, { umbral: 26 });
  grupo.add(malla);

  if (radioEje > 0.02) {
    const geoEje = new THREE.CylinderGeometry(radioEje * 0.88, radioEje * 0.88, grosor * 1.4, 18);
    geoEje.rotateX(Math.PI / 2);
    const mallaEje = new THREE.Mesh(geoEje, crearMaterialToon(colorEje));
    mallaEje.castShadow = true;
    mallaEje.receiveShadow = true;
    grupo.add(mallaEje);
  }

  function fijarAngulo(radianes) {
    grupo.rotation.z = Number(radianes) || 0;
  }

  return { grupo, malla, dientes: n, radioPrimitivo, fijarAngulo };
}

/**
 * Crea un resorte helicoidal 3D anclado en y = 0, comprimible de forma determinista.
 */
export function crearResorte({
  vueltas = 7,
  radio = 0.28,
  radioAlambre = 0.045,
  longitudBase = 1.4,
  segmentosPorVuelta = 20,
  colorHex = 0x64748b,
  nombre = 'resorte_3d',
} = {}) {
  const totalPuntos = Math.max(24, Math.round(vueltas * segmentosPorVuelta));
  const puntos = [];
  for (let i = 0; i <= totalPuntos; i++) {
    const u = i / totalPuntos;
    const ang = u * vueltas * Math.PI * 2;
    puntos.push(new THREE.Vector3(Math.cos(ang) * radio, u * longitudBase, Math.sin(ang) * radio));
  }
  const curva = new THREE.CatmullRomCurve3(puntos);
  const geo = new THREE.TubeGeometry(curva, totalPuntos, radioAlambre, 10, false);

  const grupo = new THREE.Group();
  grupo.name = nombre;

  const malla = new THREE.Mesh(geo, crearMaterialToon(colorHex));
  malla.castShadow = true;
  malla.receiveShadow = true;
  grupo.add(malla);

  /**
   * Comprime o estira el resorte: 0 = longitud base, 0.5 = 50% comprimido, -0.2 = 20% estirado.
   */
  function fijarCompresion(factorCompresion = 0) {
    const escalaY = Math.max(0.22, 1 - (Number(factorCompresion) || 0));
    grupo.scale.set(1, escalaY, 1);
  }

  return { grupo, malla, longitudBase, fijarCompresion };
}

/**
 * Crea una tubería curva 3D con bridas en los extremos y modo transparente/corte opcional
 * para combinar fácilmente con `crearFlujoCurva` de `@libreria/diagramas`.
 */
export function crearTuberiaCurva({
  puntos = [
    new THREE.Vector3(-1.4, 0, 0),
    new THREE.Vector3(-0.2, 0, 0),
    new THREE.Vector3(0.4, 0.8, 0),
    new THREE.Vector3(1.4, 0.8, 0),
  ],
  radio = 0.22,
  colorHex = 0x94a3b8,
  colorBrida = 0x475569,
  opacidad = 1.0,
  conBridas = true,
  segmentos = 48,
  nombre = 'tuberia_curva_3d',
} = {}) {
  const pts = puntos.map((p) =>
    p instanceof THREE.Vector3 ? p.clone() : new THREE.Vector3(p.x ?? 0, p.y ?? 0, p.z ?? 0)
  );
  const curva = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curva, segmentos, radio, 18, false);

  const opcionesMat = opacidad < 1 ? { transparent: true, opacity: opacidad, depthWrite: false } : {};
  const material = crearMaterialToon(colorHex, null, opcionesMat);

  const grupo = new THREE.Group();
  grupo.name = nombre;

  const tubo = new THREE.Mesh(geo, material);
  tubo.castShadow = opacidad >= 0.9;
  tubo.receiveShadow = true;
  if (opacidad >= 0.9) agregarAristasNegras(tubo, { umbral: 32 });
  grupo.add(tubo);

  if (conBridas && pts.length >= 2) {
    const matBrida = crearMaterialToon(colorBrida);
    const ejeY = new THREE.Vector3(0, 1, 0);
    const extremos = [
      { u: 0.001, tangente: curva.getTangentAt(0.001).normalize(), pos: curva.getPointAt(0) },
      { u: 0.999, tangente: curva.getTangentAt(0.999).normalize(), pos: curva.getPointAt(1) },
    ];
    for (const ext of extremos) {
      const brida = new THREE.Mesh(
        new THREE.CylinderGeometry(radio * 1.38, radio * 1.38, radio * 0.45, 20),
        matBrida
      );
      brida.position.copy(ext.pos);
      brida.quaternion.setFromUnitVectors(ejeY, ext.tangente);
      brida.castShadow = true;
      brida.receiveShadow = true;
      agregarAristasNegras(brida, { umbral: 28 });
      grupo.add(brida);
    }
  }

  return { grupo, tubo, curva };
}

/**
 * Crea una válvula mecánica con palanca/manija animable determinísticamente (`fijarApertura(0..1)`).
 */
export function crearValvula({
  radioCuerpo = 0.28,
  colorCuerpo = 0x64748b,
  colorManija = 0xe5392e,
  nombre = 'valvula_3d',
} = {}) {
  const grupo = new THREE.Group();
  grupo.name = nombre;

  const matCuerpo = crearMaterialToon(colorCuerpo);
  const matManija = crearMaterialToon(colorManija);

  // Cuerpo horizontal
  const cuerpo = new THREE.Mesh(
    new THREE.CylinderGeometry(radioCuerpo, radioCuerpo, radioCuerpo * 2.6, 18),
    matCuerpo
  );
  cuerpo.rotation.z = Math.PI / 2;
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  agregarAristasNegras(cuerpo, { umbral: 28 });
  grupo.add(cuerpo);

  // Cuello vertical
  const cuello = new THREE.Mesh(
    new THREE.CylinderGeometry(radioCuerpo * 0.48, radioCuerpo * 0.62, radioCuerpo * 1.5, 16),
    matCuerpo
  );
  cuello.position.y = radioCuerpo * 1.05;
  cuello.castShadow = true;
  grupo.add(cuello);

  // Pivote de manija
  const pivoteManija = new THREE.Group();
  pivoteManija.position.y = radioCuerpo * 1.85;

  const ejeManija = new THREE.Mesh(
    new THREE.CylinderGeometry(radioCuerpo * 0.22, radioCuerpo * 0.22, radioCuerpo * 0.35, 14),
    matManija
  );
  const brazo = new THREE.Mesh(
    new THREE.BoxGeometry(radioCuerpo * 2.4, radioCuerpo * 0.22, radioCuerpo * 0.34),
    matManija
  );
  brazo.position.x = radioCuerpo * 0.9;
  brazo.castShadow = true;
  agregarAristasNegras(brazo, { umbral: 24 });

  pivoteManija.add(ejeManija, brazo);
  grupo.add(pivoteManija);

  /**
   * 0 = válvula cerrada (perpendicular al tubo), 1 = abierta (alineada al tubo).
   */
  function fijarApertura(fraccion01 = 0) {
    const f = Math.max(0, Math.min(1, Number(fraccion01) || 0));
    pivoteManija.rotation.y = (1 - f) * (Math.PI / 2);
  }

  fijarApertura(0);
  return { grupo, pivoteManija, fijarApertura };
}
