import * as THREE from 'three';
import { V3, bola, cilindro, gauss, malla, mate, mez, paño, paso, tubo } from '../../material/malla.js';
import { crearMano } from '../../material/mano.js';
import { crearGlobo } from '../../material/ojo.js';

export function crear() {
  const grupo = new THREE.Group();
  const matPiel = mate('#e2ae8c', { roughness: 0.62 });
  const matLabio = mate('#b86d6a', { roughness: 0.52 });
  const matBocaInt = mate('#5c2d2e', { roughness: 0.78 });
  const matPelo = mate('#c5c9d1', { roughness: 0.54, sheen: 0.28, sheenColor: new THREE.Color('#eef1f6') });
  const matPeloOsc = mate('#adb2bc', { roughness: 0.58, sheen: 0.22 });
  const matCeja = mate('#767b84', { roughness: 0.68 });
  const matPest = mate('#2d2726', { roughness: 0.65 });
  const matBlusa = paño('#7b4558', { rx: 14, ry: 14 });
  const matCrema = paño('#efe7da', { rx: 14, ry: 14 });
  const matPerla = mate('#f5f0e6', { roughness: 0.24, clearcoat: 0.45 });

  // Torso continuo de la cadera (corte plano en y = 0) a hombros y cuello
  const altoTorso = 0.585;
  const geoTorso = new THREE.CylinderGeometry(1, 1, altoTorso, 48, 36, false);
  const pT = geoTorso.attributes.position;
  for (let i = 0; i < pT.count; i += 1) {
    const x = pT.getX(i), y = pT.getY(i) + altoTorso / 2, z = pT.getZ(i), t = y / altoTorso;
    const rx = mez(0.136, 0.105, paso(t, 0, 0.34)) + 0.028 * paso(t, 0.34, 0.68) + 0.028 * paso(t, 0.68, 0.85) - 0.106 * paso(t, 0.85, 1);
    const rz = mez(0.094, 0.078, paso(t, 0, 0.34)) + 0.022 * paso(t, 0.34, 0.66) - 0.014 * paso(t, 0.68, 0.88) - 0.036 * paso(t, 0.88, 1);
    const busto = z > 0 ? 0.024 * gauss(t - 0.63, 0.13) * Math.pow(z, 0.7) * (1 - 0.35 * gauss(x, 0.24)) : 0;
    const espalda = z < 0 ? 0.008 * gauss(t - 0.72, 0.18) * (-z) : 0;
    pT.setXYZ(i, x * rx, y, z * rz + busto - espalda);
  }
  geoTorso.computeVertexNormals();
  grupo.add(malla(geoTorso, matBlusa));

  // Blusa crema continua en V por delante del pecho morado, del borde del cuello al cruce de solapas
  const geoInt = new THREE.PlaneGeometry(1, 1, 24, 24);
  const pI = geoInt.attributes.position;
  for (let i = 0; i < pI.count; i += 1) {
    const u = pI.getX(i) * 2, s = pI.getY(i) + 0.5;
    const y = mez(0.428, 0.592, s);
    const wV = 0.003 + 0.066 * Math.sin(Math.min(1, s / 0.78) * Math.PI / 2) - 0.022 * paso(s, 0.76, 1);
    const x = u * wV;
    const t = Math.min(1, y / altoTorso);
    const rxT = mez(0.136, 0.105, paso(t, 0, 0.34)) + 0.028 * paso(t, 0.34, 0.68) + 0.028 * paso(t, 0.68, 0.85) - 0.106 * paso(t, 0.85, 1);
    const rzT = mez(0.094, 0.078, paso(t, 0, 0.34)) + 0.022 * paso(t, 0.34, 0.66) - 0.014 * paso(t, 0.68, 0.88) - 0.036 * paso(t, 0.88, 1);
    const nx = Math.max(-0.98, Math.min(0.98, x / Math.max(0.04, rxT)));
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
    const busto = 0.024 * gauss(t - 0.63, 0.13) * Math.pow(nz, 0.7) * (1 - 0.35 * gauss(nx, 0.24));
    const zTorso = nz * rzT + busto;
    const zCuello = 0.004 + Math.sqrt(Math.max(0, 0.0475 * 0.0475 - Math.min(0.047, Math.abs(x)) ** 2));
    const z = mez(zTorso + 0.0045, zCuello, paso(s, 0.92, 1)) - 0.003 * paso(Math.abs(u), 0.84, 1) * (1 - paso(s, 0.92, 1));
    pI.setXYZ(i, x, y, z);
  }
  geoInt.computeVertexNormals();
  grupo.add(malla(geoInt, matCrema));
  const bordeCuello = malla(new THREE.TorusGeometry(0.047, 0.0055, 14, 40), matCrema, 0, 0.592, 0.004);
  bordeCuello.rotation.x = Math.PI / 2 + 0.08;
  grupo.add(bordeCuello);

  // Cuello de la chaqueta y solapas en UNA sola pieza ancha y plana (rodea la nuca sin corte)
  const curvaSol = new THREE.CatmullRomCurve3([
    V3(-0.002, 0.425, 0.111), V3(-0.036, 0.482, 0.098), V3(-0.058, 0.542, 0.068),
    V3(-0.062, 0.584, 0.008), V3(-0.044, 0.594, -0.042), V3(0, 0.596, -0.056),
    V3(0.044, 0.594, -0.042), V3(0.062, 0.584, 0.008), V3(0.058, 0.542, 0.068),
    V3(0.036, 0.482, 0.098), V3(0.002, 0.425, 0.111),
  ], false, 'centripetal');
  const segS = 56, ladS = 14, gSol = new THREE.BufferGeometry(), posS = [], uvS = [], indS = [];
  for (let i = 0; i <= segS; i += 1) {
    const u = i / segS, P = curvaSol.getPoint(u), T = curvaSol.getTangent(u);
    const dExt = Math.min(u, 1 - u);
    const ancho = 0.005 + 0.034 * paso(dExt, 0, 0.24) - 0.01 * gauss(u - 0.5, 0.14);
    const gros = 0.0045 + 0.003 * paso(dExt, 0, 0.12);
    const nSup = V3(P.x, 0.025 * paso(P.y, 0.54, 0.6), P.z - 0.004).normalize();
    const W = nSup.clone().cross(T).normalize(), N = T.clone().cross(W).normalize();
    for (let j = 0; j <= ladS; j += 1) {
      const a = (j / ladS) * Math.PI * 2;
      const q = P.clone().addScaledVector(W, (0.5 + 0.5 * Math.cos(a)) * ancho).addScaledVector(N, Math.sin(a) * gros);
      posS.push(q.x, q.y, q.z);
      uvS.push(u * 4, j / ladS);
    }
    if (i < segS) for (let j = 0; j < ladS; j += 1) { const a = i * (ladS + 1) + j, b = a + ladS + 1; indS.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  gSol.setAttribute('position', new THREE.Float32BufferAttribute(posS, 3));
  gSol.setAttribute('uv', new THREE.Float32BufferAttribute(uvS, 2));
  gSol.setIndex(indS);
  gSol.computeVertexNormals();
  grupo.add(malla(gSol, matBlusa));
  for (const [by, bz] of [[0.355, 0.108], [0.245, 0.09], [0.135, 0.088]]) grupo.add(bola(0.0075, matPerla, 0, by, bz, 1, 1, 0.55));
  grupo.add(cilindro(0.039, 0.045, 0.12, matPiel, 0, 0.61, 0.004));

  // Brazos relajados con nacimiento continuo desde el hombro, mangas y manos
  for (const s of [-1, 1]) {
    grupo.add(tubo([[s * 0.102, 0.498, -0.006], [s * 0.156, 0.488, -0.006], [s * 0.198, 0.428, -0.01], [s * 0.214, 0.305, -0.006], [s * 0.22, 0.225, 0.012]], [0.052, 0.048, 0.041, 0.035, 0.033], matBlusa, 28, 18));
    grupo.add(tubo([[s * 0.219, 0.235, 0.009], [s * 0.221, 0.214, 0.015]], [0.036, 0.035], matBlusa, 10, 18));
    grupo.add(tubo([[s * 0.217, 0.255, 0.003], [s * 0.221, 0.205, 0.017], [s * 0.219, 0.178, 0.024]], [0.025, 0.022, 0.02], matPiel, 16, 16));
    const mano = crearMano(matPiel, { lado: -s, escala: 0.66, uñas: true });
    mano.poner('relajada');
    mano.position.set(s * 0.219, 0.185, 0.022);
    mano.orientar(V3(-s * 0.06, -1, 0.14), V3(-s, 0, 0.18));
    grupo.add(mano);
  }

  // Cabeza esculpida (cráneo que se estrecha en la barbilla, puente nasal, mejillas llenas y pliegue suave)
  const cabeza = new THREE.Group();
  cabeza.position.set(0, 0.768, 0.008);
  grupo.add(cabeza);
  const geoCab = new THREE.SphereGeometry(1, 64, 48);
  const pC = geoCab.attributes.position;
  for (let i = 0; i < pC.count; i += 1) {
    const nx = pC.getX(i), ny = pC.getY(i), nz = pC.getZ(i);
    const barb = 1 - 0.31 * paso(-ny, 0.14, 0.95), mandZ = 1 - 0.15 * paso(-ny, 0.22, 0.96);
    const pomulo = 0.011 * gauss(ny + 0.14, 0.28) * gauss(Math.abs(nx) - 0.47, 0.28) * paso(nz, 0.14, 0.78);
    const cuenca = -0.009 * gauss(ny - 0.11, 0.21) * gauss(Math.abs(nx) - 0.35, 0.2) * paso(nz, 0.45, 0.88);
    const menton = 0.009 * gauss(ny + 0.8, 0.24) * gauss(nx, 0.36) * paso(nz, 0.2, 0.78);
    const puente = 0.0075 * gauss(nx, 0.11) * gauss(ny + 0.01, 0.19) * paso(nz, 0.65, 0.96);
    const zonaPliegue = gauss(ny + 0.29, 0.21) * paso(nz, 0.5, 0.88);
    const dPliegue = Math.abs(nx) - (0.14 + 0.44 * Math.max(0, -ny - 0.08));
    const pliegue = (-0.0052 * gauss(dPliegue, 0.055) + 0.0058 * gauss(dPliegue - 0.095, 0.09)) * zonaPliegue;
    pC.setXYZ(i, nx * 0.138 * barb + Math.sign(nx) * pomulo, ny * 0.154, nz * 0.142 * mandZ + cuenca + menton + puente + pliegue + pomulo * 0.45);
  }
  geoCab.computeVertexNormals();
  cabeza.add(malla(geoCab, matPiel));

  // Ojos amables con párpado curvo abrazando el globo, cejas finas arqueadas y orejas
  const rOjo = 0.033, thSup = Math.PI * 0.5, rotSup = -0.78, rl = rOjo * 1.075;
  const pBorde = (a) => {
    const rx = Math.sin(a) * rl, rz = Math.cos(a) * rl;
    return [rx, -rz * Math.sin(rotSup), rz * Math.cos(rotSup)];
  };
  for (const s of [-1, 1]) {
    const gOjo = new THREE.Group();
    gOjo.position.set(s * 0.049, 0.018, 0.109);
    cabeza.add(gOjo);
    const ojo = crearGlobo({ radio: rOjo, rIris: 0.56, venas: 0, suave: 0.5, esclera: '#f4f1ee', ext: '#3b2414', med: '#8a5a2b', int: '#c98f3c', anchoAnillo: 0.075, fuerzaAnillo: 0.45 });
    ojo.u.uP1.value.set(0, 0, 0.36, 0);
    ojo.u.uP2.value.set(0, 0, 0.36, 0);
    gOjo.add(ojo.malla);
    const parpSup = malla(new THREE.SphereGeometry(rOjo * 1.07, 32, 18, 0, Math.PI * 2, 0, thSup), matPiel);
    parpSup.rotation.set(rotSup, 0, -s * 0.03);
    gOjo.add(parpSup);
    const parpInf = malla(new THREE.SphereGeometry(rOjo * 1.06, 32, 14, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28), matPiel);
    parpInf.rotation.set(0.3, 0, s * 0.03);
    gOjo.add(parpInf);
    const ptsPest = [];
    for (let k = 0; k <= 14; k += 1) ptsPest.push(pBorde(-1.26 + (k / 14) * 2.52));
    gOjo.add(tubo(ptsPest, [0.0014, 0.0024, 0.0022], matPest, 20, 10));
    for (const [ang, largo, sub] of [[s * 1.18, 0.0085, 0.004], [s * 1.02, 0.0075, 0.006]]) {
      const [px, py, pz] = pBorde(ang);
      gOjo.add(tubo([[px, py, pz], [px + s * largo, py + sub, pz - 0.002]], [0.0014, 0.0005], matPest, 6, 8));
    }
    cabeza.add(tubo([[s * 0.022, 0.07, 0.125], [s * 0.047, 0.076, 0.121], [s * 0.072, 0.07, 0.106], [s * 0.088, 0.06, 0.09]], [0.0032, 0.0036, 0.0028, 0.0016], matCeja, 18, 12));
    const geoOr = new THREE.SphereGeometry(1, 32, 24);
    const pO = geoOr.attributes.position;
    for (let i = 0; i < pO.count; i += 1) {
      const ox = pO.getX(i), oy = pO.getY(i), oz = pO.getZ(i);
      const hueco = oz > 0 ? -0.0055 * gauss(oy + 0.05, 0.45) * gauss(ox - s * 0.15, 0.45) : 0;
      pO.setXYZ(i, ox * 0.016, oy * 0.032, oz * 0.022 + hueco);
    }
    geoOr.computeVertexNormals();
    const oreja = malla(geoOr, matPiel, s * 0.132, -0.008, -0.006);
    oreja.rotation.set(0.08, -s * 0.28, s * 0.12);
    cabeza.add(oreja);
    cabeza.add(bola(0.0072, matPerla, s * 0.138, -0.035, 0.004));
  }

  // Nariz de un solo volumen suave (punta redonda bien unida al puente esculpido) y media sonrisa
  cabeza.add(bola(0.0175, matPiel, 0, -0.02, 0.139, 1.12, 0.88, 0.96));
  const arcoBoca = (dy, rZ) => [[-0.035, -0.062 + dy, rZ - 0.014], [-0.018, -0.071 + dy, rZ - 0.003], [0, -0.073 + dy, rZ], [0.018, -0.071 + dy, rZ - 0.003], [0.035, -0.062 + dy, rZ - 0.014]];
  cabeza.add(tubo(arcoBoca(0.004, 0.127), [0.003, 0.0055, 0.005, 0.0055, 0.003], matLabio, 24, 14));
  cabeza.add(tubo(arcoBoca(-0.004, 0.126), [0.0028, 0.0058, 0.0066, 0.0058, 0.0028], matLabio, 24, 14));
  cabeza.add(tubo(arcoBoca(0, 0.125), [0.0018, 0.0026, 0.0028, 0.0026, 0.0018], matBocaInt, 20, 10));

  // Pelo plateado: casquete oculto bajo ondas frontales, abanico trasero y moño bajo
  const geoPelo = new THREE.SphereGeometry(1, 48, 36);
  const pP = geoPelo.attributes.position;
  for (let i = 0; i < pP.count; i += 1) {
    const nx = pP.getX(i), ny = pP.getY(i), nz = pP.getZ(i);
    const recorte = paso(nz, -0.05, 0.45) * paso(0.58 - ny, -0.05, 0.25);
    const atras = paso(-nz, -0.1, 0.5) * paso(-ny, 0.1, 0.85);
    pP.setXYZ(i, nx * 0.145 * (1 - 0.24 * recorte) * (1 - 0.15 * atras), Math.max(-0.088, ny * 0.158 * (1 - 0.12 * recorte) + 0.01), nz * 0.148 * (1 - 0.24 * recorte) - 0.01);
  }
  geoPelo.computeVertexNormals();
  cabeza.add(malla(geoPelo, matPeloOsc));
  const mechones = [
    [[-0.042, 0.132, 0.072], [0.008, 0.116, 0.118], [0.072, 0.088, 0.114], [0.128, 0.032, 0.058], [0.112, -0.046, -0.088]],
    [[-0.045, 0.14, 0.058], [0.022, 0.13, 0.106], [0.092, 0.098, 0.095], [0.14, 0.028, 0.025], [0.102, -0.048, -0.112]],
    [[-0.04, 0.146, 0.038], [0.042, 0.144, 0.084], [0.115, 0.102, 0.062], [0.144, 0.018, -0.018], [0.088, -0.048, -0.132]],
    [[-0.03, 0.148, 0.012], [0.064, 0.146, 0.05], [0.132, 0.092, 0.016], [0.136, 0.004, -0.062], [0.068, -0.05, -0.144]],
    [[-0.044, 0.132, 0.072], [-0.078, 0.108, 0.112], [-0.124, 0.062, 0.082], [-0.136, 0.008, 0.012], [-0.105, -0.046, -0.098]],
    [[-0.046, 0.14, 0.054], [-0.094, 0.122, 0.09], [-0.138, 0.065, 0.044], [-0.14, 0.002, -0.032], [-0.088, -0.048, -0.124]],
    [[-0.042, 0.146, 0.028], [-0.108, 0.13, 0.052], [-0.144, 0.06, -0.004], [-0.132, -0.008, -0.075], [-0.068, -0.05, -0.142]],
  ];
  mechones.forEach((pts, idx) => cabeza.add(tubo(pts, [0.012, 0.025, 0.027, 0.023, 0.015], idx % 2 ? matPeloOsc : matPelo, 24, 16)));
  for (let i = -3; i <= 3; i += 1) {
    const f = i / 3;
    cabeza.add(tubo([[f * 0.042, 0.14, 0.005 - Math.abs(f) * 0.022], [f * 0.098, 0.118 - Math.abs(f) * 0.016, -0.098 + Math.abs(f) * 0.022], [f * 0.108, 0.032 - Math.abs(f) * 0.014, -0.142 + Math.abs(f) * 0.03], [f * 0.042, -0.048, -0.144 + Math.abs(f) * 0.012]], [0.012, 0.028, 0.029, 0.02], Math.abs(i) % 2 ? matPeloOsc : matPelo, 20, 14));
  }
  cabeza.add(bola(0.062, matPeloOsc, 0, -0.048, -0.148, 1.18, 0.96, 0.8));
  for (const f of [0, Math.PI]) {
    const ptsM = [];
    for (let k = 0; k <= 12; k += 1) {
      const a = f + (k / 12) * Math.PI * 1.85;
      ptsM.push([Math.cos(a) * 0.046, -0.048 + Math.sin(a) * 0.038, -0.156 - 0.022 * Math.sin((k / 12) * Math.PI)]);
    }
    cabeza.add(tubo(ptsM, [0.016, 0.024, 0.022, 0.016], f ? matPeloOsc : matPelo, 20, 14));
  }

  grupo.userData.foco = { centro: [0, 0.76, 0.01], radio: 0.21 };
  return grupo;
}
