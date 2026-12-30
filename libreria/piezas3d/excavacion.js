// Suelo que se excava: una zanja que se abre y el montón de tierra que crece al lado, al ritmo de las paladas. familia: excavación
// La forma es una sola: la usan el terreno suelto de aquí (`crearExcavacion`) y el campo de verdad (`crearCampo({ excava: true })`).
import * as THREE from 'three';
import { lim, mez, suave } from './malla.js';

const az = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const ruido = (x, y) => { const i = Math.floor(x); const j = Math.floor(y); const f = suave(x - i); const g = suave(y - j); return (az(i, j) * (1 - f) + az(i + 1, j) * f) * (1 - g) + (az(i, j + 1) * (1 - f) + az(i + 1, j + 1) * f) * g; };

/** Forma de la zanja y del montón, en las medidas de la máquina (ella en el origen, mirando a +X). */
export function formaZanja({ zanja = {}, monton = {}, lado = 1 } = {}) {
  const Z = { x: [-6.1, -3.7], ancho: 0.85, hondo: 1.05, ...zanja }; const Q = { en: [-3.25, 3.15 * lado], radio: 1.25, alto: 0.85, ...monton };
  const caja = [Math.min(Z.x[0], Q.en[0] - Q.radio) - 0.9, Math.min(-Z.ancho, Q.en[1] - Q.radio) - 0.6, Math.max(Z.x[1], Q.en[0] + Q.radio) + 0.6, Math.max(Z.ancho, Q.en[1] + Q.radio) + 0.6]; const cx = (Z.x[0] + Z.x[1]) / 2; const hx = (Z.x[1] - Z.x[0]) / 2;
  /** Lo que no cambia de un punto: se calcula una vez. */
  const medir = (x, z) => {
    const r1 = ruido(x * 2.3, z * 2.3) - 0.5; const r2 = ruido(x * 7, z * 7) - 0.5; const r3 = ruido(x * 19, z * 19) - 0.5; const borde = Math.max((Math.abs(x - cx) - hx) * 0.62, Math.abs(z) - Z.ancho / 2) + r1 * 0.10 + r2 * 0.05; // < 0: dentro
    return { r: r1 * 0.5 + r2 * 0.35 + r3 * 0.25, orilla: suave(Math.min(x - caja[0], caja[2] - x, z - caja[1], caja[3] - z) / 0.5), dentro: suave(-borde / 0.20 + 0.25), labio: Math.exp(-(((borde - 0.12) / 0.13) ** 2)), d: Math.hypot(x - Q.en[0], z - Q.en[1]) / Q.radio, cerca: lim((x - Z.x[0]) / (Z.x[1] - Z.x[0])) };
  };
  /** hoyo y monton: 0..1. pasada: [hoyo antes, hoyo después, s]: la cuchara va quitando de lejos a cerca. Devuelve lo que se quita y lo que se suma, en metros. */
  const cambio = (q, hoyo, monton, pasada = null) => {
    const h = pasada ? mez(pasada[0], pasada[1], suave((pasada[2] * 1.45 - q.cerca) / 0.45)) : hoyo; const kk = lim(monton) ** 0.45;
    const labio = q.labio * 0.07 * suave(h * 4) * (1 + q.r) * q.orilla;
    return { quita: q.dentro * Z.hondo * lim(h) * (1 + q.r * 0.16) * q.orilla, suma: (monton > 0 ? Q.alto * kk * lim(1 - q.d / (0.35 + 0.65 * kk) + q.r * 0.22) ** 0.9 * (1 + q.r * 0.25) : 0) * q.orilla + labio, labio };
  };
  return { zanja: Z, monton: Q, lado, caja, medir, cambio };
}

/** Filo del cucharón delantero con la máquina en el origen, y metros que avanza de más para vaciar sobre el montón. */
const FILO = 3.8; const VACIA = 3.55;
/** Forma de la franja que raspa el cucharón delantero, delante de la máquina, y del montón que deja al final. */
export function formaRaspado({ largo = 4, hondo = 0.16, ancho = 2.24, monton = {} } = {}) {
  const Q = { en: [FILO + largo + 1.65, 0], radio: 1.4, alto: 0.85, ...monton }; const hz = Math.max(ancho / 2, Math.abs(Q.en[1]) + Q.radio) + 0.6; const caja = [FILO - 0.8, -hz, Q.en[0] + Q.radio + 0.6, hz];
  const medir = (x, z) => {
    const r1 = ruido(x * 2.3 + 40, z * 2.3) - 0.5; const r2 = ruido(x * 7 + 40, z * 7) - 0.5; const r3 = ruido(x * 19 + 40, z * 19) - 0.5; const u = x - FILO; const v = Math.abs(z) - ancho / 2; const punta = suave(u / 0.5) * suave((largo - u) / 0.4 + 0.2); const diente = (((z + ancho / 2 - 0.05) / ((ancho - 0.1) / 7)) % 1 + 1.5) % 1 - 0.5;
    return { r: r1 * 0.5 + r2 * 0.35 + r3 * 0.25, u, dentro: suave(-(v + r2 * 0.04) / 0.10 + 0.5) * punta, cruza: suave(-v / 0.12), labio: Math.exp(-(((v - 0.13 + r1 * 0.08) / 0.11) ** 2)) * punta, surco: Math.exp(-((diente / 0.16) ** 2)), orilla: suave(Math.min(x - caja[0], caja[2] - x, z - caja[1], caja[3] - z) / 0.5), d: Math.hypot(x - Q.en[0], z - Q.en[1]) / Q.radio };
  };
  /** hechas: pasadas terminadas, de `total`. filo: metros raspados en la pasada en curso (null = ninguna). empuja: tierra que rueda delante del filo. */
  const cambio = (q, hechas, total, filo, monton, empuja = 0) => {
    const w = filo === null ? 0 : suave((filo - q.u) / 0.10 + 0.5); const p = hechas + w; const alisa = q.dentro * lim(p); const kk = lim(monton) ** 0.45;
    const labio = q.labio * 0.075 * lim(p / total + 0.25 * lim(p)) * (1 + q.r) * q.orilla; const rueda = empuja > 0 && filo !== null ? 0.17 * empuja * q.cruza * Math.exp(-(((q.u - filo - 0.16) / 0.15) ** 2)) * (1 + q.r) : 0;
    return { quita: alisa * (hondo * p / total * (1 + q.r * 0.10) + q.surco * 0.014), suma: (monton > 0 ? Q.alto * kk * lim(1 - q.d / (0.35 + 0.65 * kk) + q.r * 0.22) ** 0.9 * (1 + q.r * 0.25) : 0) * q.orilla + labio + rueda, labio, alisa };
  };
  return { franja: { largo, hondo, ancho, filo: FILO }, monton: Q, vacia: Q.en[0] - VACIA, caja, medir, cambio };
}

/** Terrones que caen de la cuchara al vaciar. */
function crearCaida(material, n = 90) { // f: momento de la palada; empieza a caer en 0.685
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), material, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; const M = new THREE.Matrix4(); const p = new THREE.Vector3(); const q = new THREE.Quaternion(); const e = new THREE.Euler(); const s = new THREE.Vector3(); let sitios = null; let clave = '';
  const nada = () => { m.visible = false; }; nada();
  return { m, nada, preparar(c, fn) { if (c !== clave) { clave = c; sitios = fn(); } }, poner(f, segundos, suelo) {
    m.visible = f > 0.67 && f < 0.90; if (!m.visible) return;
    for (let i = 0; i < n; i += 1) { const k = az(i, 3) ** 1.2; const nace = 0.685 + 0.065 * k; const edad = (f - nace) * segundos; const o = sitios[Math.min(sitios.length - 1, Math.floor(k * sitios.length))]; const a = az(i, 7) * 6.283; const abre = 0.10 + 0.22 * az(i, 9); p.set(o.x + Math.cos(a) * abre * (0.8 + edad), o.y - 0.25 * edad - 4.9 * edad * edad + 0.18 * az(i, 5), o.z + Math.sin(a) * abre * (0.8 + edad)); const r = 0.018 + 0.055 * az(i, 11) ** 2; const vive = edad > 0 && p.y > suelo(p.x, p.z) - r; e.set(edad * 7 * az(i, 1), edad * 5, i); m.setMatrixAt(i, M.compose(p, q.setFromEuler(e), s.setScalar(vive ? r : 1e-5))); } m.instanceMatrix.needsUpdate = true;
  } };
}

/**
 * Une máquina y suelo: con `ciclo` (paladas ya dadas, con decimales) mueve el brazo, ahonda la zanja por donde pasa la cuchara, hace caer la tierra y levanta el montón.
 * suelo: { forma, aplicar(hoyo, monton, pasada), alturaMundo(x, z) }.
 */
export function crearTrabajo(suelo, material) {
  const caida = crearCaida(material); const F = suelo.forma;
  const trabajo = (r, ciclo, { paladas = 4, segundos = 9, ...estado } = {}) => {
    const c = lim(ciclo, 0, paladas); const i = Math.min(paladas - 1, Math.floor(c)); const f = c - i; const o = { lado: F.lado, lejos: 3.9 }; const brazo = (k, n) => r.excavar(Math.min(k, 0.99999), { ...o, hondo: Math.max(0.16, F.zanja.hondo * (n + 1) / paladas * 0.94) }); const base = { apoyos: 1, asiento: 1, cargador: { alto: 0.05, vuelca: 0 }, ...estado };
    r.grupo.updateMatrixWorld(true); const g = r.grupo.matrixWorld.elements;
    caida.preparar([...g].map((x) => x.toFixed(3)).join(), () => Array.from({ length: 8 }, (_, j) => { r.poner({ ...base, brazo: brazo(0.685 + 0.065 * (j / 7), i) }); return r.punto('dientes'); }));
    r.poner({ ...base, brazo: c >= paladas ? { ...brazo(0, i), llena: 0 } : brazo(f, i) }); const s = c >= paladas ? 1 : lim((f - 0.08) / 0.27); const sube = c >= paladas ? 1 : suave((f - 0.71) / 0.12);
    suelo.aplicar(null, (i + sube) / paladas, [i / paladas, (i + 1) / paladas, s]); if (c < paladas) caida.poner(f, segundos, suelo.alturaMundo); else caida.nada(); return r.estado;
  };
  return { trabajo, malla: caida.m, nada: caida.nada };
}

/**
 * Cucharón delantero: raspa una franja, sube, vacía en el montón y vuelve; `ciclo` = pasadas ya dadas, con decimales.
 * suelo: { forma, aplicar(...cambio), alturaMundo(x, z), colocar(maquina, metros), enFranja(a, b) → [x, z], marcar(hasta, filo, tope) }. Mueve también la máquina.
 */
export function crearTrabajoRaspado(suelo, material) {
  const caida = crearCaida(material, 260); const F = suelo.forma; const { largo, filo: f0 } = F.franja; const fin = F.vacia; const v = new THREE.Vector3();
  // [momento, metros, alto, vuelca, filo a ras del suelo, carga]
  const K = [[0, 0, 0.08, 0, 0, 0], [0.07, 0, 0, 0, 1, 0], [0.40, largo, 0, 0, 1, 1], [0.46, largo, 0.10, -1, 0, 1], [0.56, largo - 0.8, 0.62, -0.9, 0, 1], [0.68, fin, 0.62, -0.8, 0, 1], [0.76, fin, 0.62, 1, 0, 0], [0.79, fin, 0.64, 1, 0, 0], [1, 0, 0.08, 0, 0, 0]];
  const en = (f) => { let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i += 1; const [a, b] = [K[i], K[i + 1]]; const x = lim((f - a[0]) / (b[0] - a[0])); const q = suave(x); return a.map((y, j) => mez(y, b[j], j === 5 && i === 1 ? x ** 0.7 : q)); };
  const trabajo = (r, ciclo, { pasadas = 3, segundos = 16, ...estado } = {}) => {
    const c = lim(ciclo, 0, pasadas); const i = Math.min(pasadas - 1, Math.floor(c)); const f = c >= pasadas ? 1 : c - i; const [, m, alto, vuelca, ras, llena] = en(f); const raspa = f >= 0.07 && f < 0.40;
    const poner = (o) => r.poner({ avance: m, ...estado, cargador: { alto: o.alto, vuelca: o.vuelca, llena: o.llena }, brazo: { ...estado.brazo } });
    // Dónde cae la tierra: el filo mientras se vuelca, repartido a lo ancho.
    caida.preparar(`${pasadas}`, () => { suelo.aplicar(0, pasadas, null, 0, 0); return Array.from({ length: 48 }, (_, j) => { const [, a, b, d] = en(0.70 + 0.05 * (j / 47)); suelo.colocar(r, a); r.poner({ cargador: { alto: b, vuelca: d } }); const p = r.punto('cuchilla'); const [x, z] = suelo.enFranja(0, (az(j, 21) - 0.5) * (F.franja.ancho - 0.25)); const [x0, z0] = suelo.enFranja(0, 0); return p.add(v.set(x - x0, 0, z - z0)); }); });
    const sube = suave((f - 0.71) / 0.10); suelo.aplicar(f < 0.07 || f >= 0.40 ? i + (f >= 0.40 ? 1 : 0) : i, pasadas, raspa ? m : null, (i + sube) / pasadas, raspa ? llena * suave((largo - m) / 0.3 + 0.3) : 0);
    suelo.marcar(f < 0.40 ? m : f < 0.56 ? largo : f < 0.68 ? Math.max(largo, m) : fin, i > 0 ? (f < 0.07 ? -1e6 : f0 + (raspa ? m : largo)) : 1e6, fin); suelo.colocar(r, m);
    let q = vuelca; if (ras > 0) { const [x, z] = suelo.enFranja(f0 + m, 0); const [xa, za] = suelo.enFranja(f0 + m - 0.12, 0); r.grupo.updateMatrixWorld(true); v.set(x, suelo.alturaMundo(xa, za) + 0.01, z); r.grupo.worldToLocal(v); q = mez(vuelca, r.rasar(v.y), ras); }
    poner({ alto, vuelca: q, llena }); if (c < pasadas) caida.poner(f - 0.70 + 0.685, segundos, suelo.alturaMundo); else caida.nada(); return r.estado;
  };
  return { trabajo, malla: caida.m, nada: caida.nada };
}

/**
 * Terreno suelto, sin campo. Va en las mismas coordenadas que la retroexcavadora (muévelo y gíralo con ella).
 * zanja: { x: [atrás, delante], ancho, hondo }; monton: { en: [x, z], radio, alto }; terreno: radio del suelo liso que la rodea (0 = lo pones tú, con el hueco `medidas.hueco`).
 * trabajo(maquina, ciclo, { paladas, segundos }) lo hace todo; poner({ avance }) de 0 a 1 enseña solo el suelo.
 */
export function crearExcavacion({ color = '#8a6a48', fondo = '#5b3f29', zanja = {}, monton = {}, terreno = 60, lado = 1 } = {}) {
  const F = formaZanja({ zanja, monton, lado }); const [x0, z0, x1, z1] = F.caja; const paso = 0.045; const nx = Math.ceil((x1 - x0) / paso); const nz = Math.ceil((z1 - z0) / paso);
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2); const pos = geo.attributes.position; const col = new Float32Array(pos.count * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const cA = new THREE.Color(color); const cB = new THREE.Color(fondo); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const grupo = new THREE.Group(); grupo.name = 'excavacion'; grupo.add(m);
  const datos = Array.from({ length: pos.count }, (_, i) => { const x = pos.getX(i); const z = pos.getZ(i); return { ...F.medir(x, z), tono: 0.86 + 0.28 * ruido(x * 5 + 9, z * 5) * (0.6 + 0.8 * az(x * 40, z * 40)) }; });
  let ultimo = ''; const aplicar = (hoyo, mont, pasada = null) => {
    const c = [hoyo, mont, pasada].join(); if (c === ultimo) return; ultimo = c;
    datos.forEach((q, i) => { const { quita, suma } = F.cambio(q, hoyo, mont, pasada); pos.setY(i, q.r * 0.035 * q.orilla - quita + suma); const humeda = lim(Math.max(quita * 3, suma * 6)); const t = 0.94 + (q.tono * (0.94 + q.r * 0.25) - 0.94) * q.orilla; col[i * 3] = (cA.r + (cB.r - cA.r) * humeda) * t; col[i * 3 + 1] = (cA.g + (cB.g - cA.g) * humeda) * t; col[i * 3 + 2] = (cA.b + (cB.b - cA.b) * humeda) * t; });
    pos.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
  };
  const v = new THREE.Vector3(); const T = crearTrabajo({ forma: F, aplicar, alturaMundo: (x, z) => { grupo.updateMatrixWorld(); v.set(x, 0, z); grupo.worldToLocal(v); const i = Math.round((v.x - x0) / (x1 - x0) * nx); const j = Math.round((v.z - z0) / (z1 - z0) * nz); if (i < 0 || j < 0 || i > nx || j > nz) return grupo.position.y; v.set(v.x, pos.getY(j * (nx + 1) + i), v.z); return grupo.localToWorld(v).y; } }, new THREE.MeshStandardMaterial({ color: fondo, roughness: 1, flatShading: true }));
  const afuera = new THREE.Group(); afuera.add(T.malla); grupo.add(afuera); afuera.matrixAutoUpdate = false; const enMundo = () => { grupo.updateMatrixWorld(true); afuera.matrix.copy(grupo.matrixWorld).invert(); afuera.matrixWorldNeedsUpdate = true; }; // los terrones caen en medidas del mundo
  if (terreno) { const s = new THREE.Shape(); s.absarc((x0 + x1) / 2, 0, terreno, 0, Math.PI * 2); const h = new THREE.Path(); const e = 0.01; h.moveTo(x0 + e, -(z0 + e)); h.lineTo(x0 + e, -(z1 - e)); h.lineTo(x1 - e, -(z1 - e)); h.lineTo(x1 - e, -(z0 + e)); h.closePath(); s.holes.push(h); const t = new THREE.Mesh(new THREE.ShapeGeometry(s, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: cA.clone().multiplyScalar(0.94), roughness: 1 })); t.receiveShadow = true; grupo.add(t); }
  const poner = ({ avance = 0 } = {}) => { T.nada(); aplicar(avance, avance); return grupo; }; poner();
  return { grupo, poner, trabajo: (r, c, o) => { enMundo(); return T.trabajo(r, c, o); }, medidas: { hueco: F.caja, zanja: F.zanja, monton: F.monton } };
}
