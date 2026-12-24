import * as THREE from 'three';
import { V3, bola, cilindro, crearTubo, gauss, malla, mate, mez, paño, paso, tubo } from '../../material/malla.js';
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

  // Brazos articulados (hombro → codo → puño → mano) con nacimiento continuo desde el hombro
  const brazos = [-1, 1].map((s) => {
    const manga = crearTubo(matBlusa, { seg: 28, lados: 18 });
    const puno = crearTubo(matBlusa, { seg: 10, lados: 18 });
    const muneca = crearTubo(matPiel, { seg: 16, lados: 16 });
    const mano = crearMano(matPiel, { lado: -s, escala: 0.66, uñas: true });
    grupo.add(manga, puno, muneca, mano);
    return { s, manga, puno, muneca, mano };
  });

  // Cabeza esculpida (pivote en la base del cráneo para girar sin despegarse del cuello)
  const pivCabeza = new THREE.Group();
  pivCabeza.position.set(0, 0.648, 0.004);
  pivCabeza.rotation.order = 'YXZ';
  grupo.add(pivCabeza);
  const cabeza = new THREE.Group();
  cabeza.position.set(0, 0.12, 0.004);
  pivCabeza.add(cabeza);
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
  const rOjo = 0.033, thSup = Math.PI * 0.5, rotSup0 = -0.78, rl = rOjo * 1.075;
  const pBorde = (a, rot) => {
    const rx = Math.sin(a) * rl, rz = Math.cos(a) * rl;
    return [rx, -rz * Math.sin(rot), rz * Math.cos(rot)];
  };
  const ojos = [];
  for (const s of [-1, 1]) {
    const gOjo = new THREE.Group();
    gOjo.position.set(s * 0.049, 0.018, 0.109);
    cabeza.add(gOjo);
    const ojo = crearGlobo({ radio: rOjo, rIris: 0.56, venas: 0, suave: 0.5, esclera: '#f4f1ee', ext: '#3b2414', med: '#8a5a2b', int: '#c98f3c', anchoAnillo: 0.075, fuerzaAnillo: 0.45 });
    ojo.u.uP1.value.set(0, 0, 0.36, 0);
    ojo.u.uP2.value.set(0, 0, 0.36, 0);
    gOjo.add(ojo.malla);
    const parpSup = malla(new THREE.SphereGeometry(rOjo * 1.07, 32, 18, 0, Math.PI * 2, 0, thSup), matPiel);
    parpSup.rotation.set(rotSup0, 0, -s * 0.03);
    gOjo.add(parpSup);
    const parpInf = malla(new THREE.SphereGeometry(rOjo * 1.06, 32, 14, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28), matPiel);
    parpInf.rotation.set(0.3, 0, s * 0.03);
    gOjo.add(parpInf);
    const pest = crearTubo(matPest, { seg: 20, lados: 10 });
    const pestExt = [crearTubo(matPest, { seg: 6, lados: 8 }), crearTubo(matPest, { seg: 6, lados: 8 })];
    gOjo.add(pest, ...pestExt);
    const ceja = crearTubo(matCeja, { seg: 18, lados: 12 });
    cabeza.add(ceja);
    ojos.push({ s, ojo, parpSup, parpInf, pest, pestExt, ceja });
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

  // Nariz de un solo volumen suave y boca articulada (labios, línea, cavidad oscura y dientes de arriba)
  cabeza.add(bola(0.0175, matPiel, 0, -0.02, 0.139, 1.12, 0.88, 0.96));
  const labSup = crearTubo(matLabio, { seg: 24, lados: 14 });
  const labInf = crearTubo(matLabio, { seg: 24, lados: 14 });
  const bocaLinea = crearTubo(matBocaInt, { seg: 20, lados: 10 });
  const cavidad = malla(new THREE.PlaneGeometry(1, 1, 12, 6), mate('#3a1518', { roughness: 0.9 }));
  const dientes = malla(new THREE.PlaneGeometry(1, 1, 12, 2), mate('#f4f1ec', { roughness: 0.35 }));
  cavidad.castShadow = dientes.castShadow = false;
  cabeza.add(labSup, labInf, bocaLinea, cavidad, dientes);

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

  // Poses y controles de actuación (sin crear mallas nuevas)
  const reposo = {
    parpado: 0, mirada: [0, 0], ceja: [0, 0], boca: [0, 0], cabeza: [0, 0, 0],
    brazoI: [0, 0, 0, 0, 0, 0], brazoD: [0, 0, 0, 0, 0, 0], manoI: 'relajada', manoD: 'relajada',
  };
  const poses = {
    reposo,
    parpadeo: { parpado: 1 },
    habla: { ceja: [0.24, 0], boca: [0.88, 0.15], cabeza: [0.05, -0.03, 0.04] },
    preocupada: { parpado: 0, mirada: [0.18, 0.08], ceja: [-0.4, 1], boca: [0, -0.65], cabeza: [0.1, 0.05, -0.1], brazoD: [0.1, 0.55, 0, 1.65, 0.95, 0], manoD: 'relajada' },
    señala: { mirada: [-0.85, 0.05], ceja: [0.2, 0], boca: [0, 0.1], cabeza: [-0.35, -0.03, 0.04], brazoD: [1.3, 0.18, 0, -0.05, 0, -0.25], manoD: 'uno' },
  };
  const norm = (p = {}) => ({ ...reposo, ...p });
  const mezArr = (a, b, t) => a.map((v, i) => mez(v, b[i], t));

  const posarParche = (mesh, cS, cI, u0, u1, v0, v1, dz) => {
    const pos = mesh.geometry.attributes.position, { widthSegments: nx, heightSegments: ny } = mesh.geometry.parameters;
    for (let j = 0; j <= ny; j += 1) for (let i = 0; i <= nx; i += 1) {
      const fu = mez(u0, u1, i / nx), fv = mez(v0, v1, j / ny), s = cS.getPoint(fu), b = cI.getPoint(fu);
      pos.setXYZ(j * (nx + 1) + i, mez(s.x, b.x, fv), mez(s.y, b.y, fv), mez(s.z, b.z, fv) + dz);
    }
    pos.needsUpdate = true; mesh.geometry.computeVertexNormals();
  };

  const posarBrazo = ({ s, manga, puno, muneca, mano }, [lat, ade, giroH, codo, codoIn, giroM], mA, mB, t) => {
    const qH = new THREE.Quaternion().setFromEuler(new THREE.Euler(-ade, s * giroH, s * lat, 'YXZ'));
    const qF = qH.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-codo, -s * codoIn, 0, 'YXZ')));
    const kLat = Math.max(0, Math.min(1, lat / 1.3));
    const H = V3(s * 0.156, 0.488 + 0.014 * kLat, -0.006), P0 = V3(s * 0.102, 0.498, -0.006);
    const P2 = H.clone().add(V3(s * mez(0.042, 0.02, kLat), -0.06, -0.004).applyQuaternion(qH));
    const P3 = H.clone().add(V3(s * 0.058, -0.183, 0).applyQuaternion(qH));
    const P4 = P3.clone().add(V3(s * 0.006, -0.08, 0.018).applyQuaternion(qF));
    const dir = P4.clone().sub(P3).normalize();
    manga.poner([P0, H, P2, P3, P4], [0.052, 0.048, 0.041, 0.035, 0.033]);
    puno.poner([P4.clone().addScaledVector(dir, -0.01), P4.clone().addScaledVector(dir, 0.011)], [0.036, 0.035]);
    muneca.poner([P4.clone().addScaledVector(dir, -0.03), P4.clone().addScaledVector(dir, 0.02), P4.clone().addScaledVector(dir, 0.048)], [0.025, 0.022, 0.02]);
    const dedosH = V3(-s * 0.06, -1, 0.14).applyQuaternion(qF);
    const palmaH = V3(-s, 0, 0.18).applyQuaternion(qF).applyAxisAngle(dedosH.clone().normalize(), s * giroM);
    mano.position.copy(P4).addScaledVector(dir, 0.041); mano.orientar(dedosH, palmaH); mano.poner(mA, mB, t);
  };

  grupo.userData.poner = (a, b = null, k = 0) => {
    const A = norm(a), B = b ? norm(b) : A, t = b ? k : 0, parp = mez(A.parpado, B.parpado, t);
    const [mx, my] = mezArr(A.mirada, B.mirada, t), [cAlt, cPena] = mezArr(A.ceja, B.ceja, t);
    const [abre, animo] = mezArr(A.boca, B.boca, t), [cGir, cAse, cLad] = mezArr(A.cabeza, B.cabeza, t);
    pivCabeza.rotation.set(cAse, cGir, cLad);

    const rotP = mez(rotSup0, 0.52, parp), penaW = [0.015, 0.004, -0.008, -0.014];
    for (const o of ojos) {
      const s = o.s;
      o.ojo.malla.rotation.set(-my * 0.28, mx * 0.38, 0);
      o.parpSup.rotation.set(rotP, 0, -s * 0.03); o.parpInf.rotation.set(mez(0.3, -0.55, parp), 0, s * 0.03);
      o.pest.poner(Array.from({ length: 15 }, (_, i) => pBorde(-1.26 + (i / 14) * 2.52, rotP)), [0.0014, 0.0024, 0.0022]);
      [[s * 1.18, 0.0085, 0.004], [s * 1.02, 0.0075, 0.006]].forEach(([ang, largo, sub], idx) => {
        const [px, py, pz] = pBorde(ang, rotP);
        o.pestExt[idx].poner([[px, py, pz], [px + s * largo, py + sub * (1 - parp * 1.15), pz - 0.002]], [0.0014, 0.0005]);
      });
      const baseC = [[s * 0.022, 0.07, 0.125], [s * 0.047, 0.076, 0.121], [s * 0.072, 0.07, 0.106], [s * 0.088, 0.06, 0.09]];
      o.ceja.poner(baseC.map(([x, y, z], i) => { const dy = cAlt * 0.01 + cPena * penaW[i]; return [x - (i < 2 ? s * cPena * (i ? 0.003 : 0.007) : 0), y + dy, z - dy * 0.36 + (i === 0 ? cPena * 0.002 : 0)]; }), [0.0032, 0.0036, 0.0028, 0.0016]);
    }

    const kAb = Math.min(1, abre * 2), xEsc = 1 - 0.08 * abre + 0.12 * Math.min(0, animo);
    const dyAn = [0.017 * animo, -0.001 * animo, -0.005 * animo, -0.001 * animo, 0.017 * animo];
    const dzAn = [-0.003 * Math.min(0, animo), 0, 0, 0, -0.003 * Math.min(0, animo)];
    const baseB = [[-0.035, -0.062, -0.014], [-0.018, -0.071, -0.003], [0, -0.073, 0], [0.018, -0.071, -0.003], [0.035, -0.062, -0.014]];
    const supAb = [0, 0.0008, 0.0012, 0.0008, 0], infAb = [0, -0.017, -0.025, -0.017, 0];
    const pSup = baseB.map(([x, y, z], i) => {
      const esq = i === 0 || i === 4;
      const zS = esq ? mez(0.127 + z, 0.124, kAb) : 0.127 + z + (i === 2 ? 0.002 : 0.004) * kAb;
      return [x * xEsc, y + dyAn[i] + 0.004 * (esq ? 1 - kAb : 1) + supAb[i] * abre, zS + dzAn[i]];
    });
    const pInf = baseB.map(([x, y, z], i) => {
      const esq = i === 0 || i === 4;
      const zI = esq ? mez(0.126 + z, 0.124, kAb) : 0.126 + z - (i === 2 ? 0.009 : 0.004) * abre;
      return [x * xEsc, y + dyAn[i] - 0.004 * (esq ? 1 - kAb : 1) + infAb[i] * abre, zI + dzAn[i]];
    });
    const rEsq = mez(0.003, 0.0036, kAb);
    labSup.poner(pSup, [rEsq, 0.0055, 0.005, 0.0055, rEsq]); labInf.poner(pInf, [mez(0.0028, 0.0036, kAb), 0.0058, 0.0066, 0.0058, mez(0.0028, 0.0036, kAb)]);
    bocaLinea.visible = abre <= 0.08;
    if (bocaLinea.visible) bocaLinea.poner(baseB.map(([x, y, z], i) => [x * xEsc, y + dyAn[i], 0.125 + z + dzAn[i]]), [0.0018, 0.0026, 0.0028, 0.0026, 0.0018]);
    cavidad.visible = dientes.visible = abre > 0.05;
    if (cavidad.visible) {
      const cS = new THREE.CatmullRomCurve3(pSup.map((p) => V3(...p)), false, 'centripetal');
      const cI = new THREE.CatmullRomCurve3(pInf.map((p) => V3(...p)), false, 'centripetal');
      posarParche(cavidad, cS, cI, 0, 1, 0, 1, -0.0008);
      posarParche(dientes, cS, cI, 0.06, 0.94, 0, 0.34, -0.0002);
    }
    posarBrazo(brazos[0], mezArr(A.brazoD, B.brazoD, t), A.manoD, B.manoD, t);
    posarBrazo(brazos[1], mezArr(A.brazoI, B.brazoI, t), A.manoI, B.manoI, t);
  };

  grupo.userData.poses = poses;
  grupo.userData.poner(reposo);
  grupo.userData.foco = { centro: [0, 0.76, 0.01], radio: 0.21 };
  return grupo;
}
