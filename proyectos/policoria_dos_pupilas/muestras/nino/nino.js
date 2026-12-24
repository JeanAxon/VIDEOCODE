// Niño de 9 años estilizado (cabeza grande, ojos de vidrio con el iris compartido) y piezas del consultorio.
import * as THREE from 'three';
import { crearGlobo } from '../comun/ojo.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const gauss = (d, s) => Math.exp(-((d / s) ** 2));
export const mate = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.62, ...o });

function malla(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
export function tubo(puntos, radios, mat, seg = 40) {
  const c = new THREE.CatmullRomCurve3(puntos); const geo = new THREE.TubeGeometry(c, seg, 1, 18, false); const p = geo.attributes.position; const n = geo.attributes.normal;
  for (let i = 0; i <= seg; i += 1) { const u = i / seg; const k = u * (radios.length - 1); const a = Math.min(radios.length - 2, Math.floor(k)); const r = radios[a] + (radios[a + 1] - radios[a]) * (k - a); for (let j = 0; j <= 18; j += 1) { const q = i * 19 + j; p.setXYZ(q, p.getX(q) + n.getX(q) * (r - 1), p.getY(q) + n.getY(q) * (r - 1), p.getZ(q) + n.getZ(q) * (r - 1)); } }
  geo.computeVertexNormals(); const g = new THREE.Group(); g.add(malla(geo, mat));
  g.add(malla(new THREE.SphereGeometry(radios[0], 20, 16), mat, ...puntos[0].toArray()), malla(new THREE.SphereGeometry(radios[radios.length - 1], 20, 16), mat, ...puntos[puntos.length - 1].toArray()));
  return g;
}

export function crearMano(mat, puño = false) {
  const g = new THREE.Group(); const palma = malla(new THREE.SphereGeometry(0.062, 24, 18), mat); palma.scale.set(1, 0.55, 1.05); g.add(palma);
  for (let i = 0; i < 4; i += 1) { const x = -0.042 + i * 0.028; const l = [0.075, 0.09, 0.086, 0.066][i]; g.add(tubo(puño ? [V3(x, 0.01, 0.045), V3(x, 0.012, 0.085), V3(x, -0.03, 0.095), V3(x, -0.05, 0.06)] : [V3(x, 0.004, 0.04), V3(x * 1.12, 0.004, 0.04 + l * 0.6), V3(x * 1.16, -0.014, 0.04 + l)], [0.0165, 0.0155, 0.0135], mat, 14)); }
  g.add(tubo([V3(0.05, 0, 0.0), V3(0.078, -0.004, 0.035), V3(0.076, -0.012, 0.068)], [0.019, 0.017, 0.014], mat, 12));
  return g;
}

export function crearNino() {
  const raiz = new THREE.Group(); const cabeza = new THREE.Group(); cabeza.position.set(0, 1.62, 0.02); raiz.add(cabeza);
  const piel = mate('#df9670', { roughness: 0.55, sheenColor: new THREE.Color('#ff7a55'), sheen: 0.22, vertexColors: true });
  const pielLisa = mate('#df9670', { roughness: 0.55, sheenColor: new THREE.Color('#ff7a55'), sheen: 0.22 });
  const pelo = mate('#3a2114', { roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const R = 0.4; const OX = 0.158; const OY = 0.0; const RO = 0.128;
  const zCabeza = (x, y) => R * 0.95 * Math.sqrt(Math.max(0.02, 1 - (x / (R * 1.02)) ** 2 - (y / (R * 1.05)) ** 2));

  // cráneo con mejillas, mentón y cuencas
  const geo = new THREE.SphereGeometry(1, 128, 96); const p = geo.attributes.position; const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i += 1) {
    let x = p.getX(i) * R * 1.02; let y = p.getY(i) * R * 1.05; let z = p.getZ(i) * R * 0.95; const f = Math.max(0, p.getZ(i));
    const abajo = Math.max(0, -p.getY(i)); x *= 1 - 0.20 * abajo ** 2.2; z *= 1 - 0.05 * abajo;
    const mej = f * (gauss(Math.abs(x) - 0.215, 0.10) * gauss(y + 0.165, 0.095)); x += Math.sign(x) * 0.03 * mej; z += 0.035 * mej;
    z += 0.03 * f * gauss(x, 0.09) * gauss(y + 0.34, 0.06);
    const cu = f * gauss(Math.hypot(Math.abs(x) - OX, (y - OY) * 0.95), 0.115); z -= 0.045 * cu;
    p.setXYZ(i, x, y, z);
    const rub = f * gauss(Math.hypot(Math.abs(x) - 0.235, (y + 0.155) * 1.25), 0.085); const nar = f * gauss(Math.hypot(x, y + 0.095), 0.06) * 0.6; const k = Math.min(1, rub * 0.75 + nar);
    c[i * 3] = 1; c[i * 3 + 1] = 1 - 0.30 * k; c[i * 3 + 2] = 1 - 0.30 * k;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.computeVertexNormals(); cabeza.add(malla(geo, piel));
  const nariz = malla(new THREE.SphereGeometry(0.046, 32, 24), mate('#dc8a66', { roughness: 0.45, sheen: 0.22, sheenColor: new THREE.Color('#ff7f5b') }), 0, -0.098, 0.385); nariz.scale.set(1.08, 0.86, 0.9); cabeza.add(nariz);
  for (const s of [-1, 1]) {
    const o = malla(new THREE.SphereGeometry(0.082, 28, 20), pielLisa, s * 0.408, -0.035, -0.02); o.scale.set(0.42, 1, 0.78); o.rotation.z = -s * 0.16; cabeza.add(o);
    const i = malla(new THREE.SphereGeometry(0.05, 20, 16), mate('#cf7f62'), s * 0.434, -0.035, 0.008); i.scale.set(0.3, 1, 0.75); cabeza.add(i);
  }

  // pelo: casquete + mechones gruesos
  const cas = new THREE.SphereGeometry(1, 96, 64); const q = cas.attributes.position;
  for (let i = 0; i < q.count; i += 1) { const x = q.getX(i); const y = q.getY(i); const z = q.getZ(i); const linea = z > 0 ? 0.50 + 0.16 * z - 0.55 * Math.max(0, Math.abs(x) - 0.62) * 2 : -0.55; const k = y > linea ? 1.085 : 0.9; const on = 1 + 0.018 * Math.sin(Math.atan2(x, z) * 16); q.setXYZ(i, x * R * 1.02 * k * on, y * R * 1.07 * k, z * R * 0.95 * k * on); }
  cas.computeVertexNormals(); cabeza.add(malla(cas, pelo));
  const mech = [[-0.27, 0.235, 0.24, -0.33, 0.12, 0.27], [-0.18, 0.29, 0.29, -0.22, 0.165, 0.365], [-0.08, 0.32, 0.31, -0.10, 0.19, 0.40], [0.03, 0.325, 0.31, 0.0, 0.205, 0.405], [0.13, 0.31, 0.30, 0.12, 0.185, 0.395], [0.22, 0.27, 0.27, 0.25, 0.155, 0.335], [0.29, 0.21, 0.22, 0.345, 0.10, 0.235]];
  mech.forEach(([x, y, z, a, b, d], i) => cabeza.add(tubo([V3(x * 0.6, y + 0.12, z - 0.12), V3(x, y + 0.03, z + 0.03), V3((x + a) / 2 + 0.02, (y + b) / 2 + 0.01, (z + d) / 2 + 0.025), V3(a + 0.03, b, d)], [0.05, 0.066, 0.05, 0.007 + 0.002 * (i % 2)], pelo, 24)));
  for (const [x, a] of [[-0.05, -0.10], [0.03, 0.05], [0.09, 0.19]]) cabeza.add(tubo([V3(x, 0.40, -0.02), V3(x + a * 0.4, 0.485, -0.01), V3(x + a, 0.525, 0.03)], [0.055, 0.036, 0.006], pelo, 20));

  // ojos
  const ojos = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * OX, OY, zCabeza(OX, OY) - 0.104); cabeza.add(g);
    const globo = crearGlobo({ radio: RO, rIris: 0.66, venas: 0, suave: 0.55, esclera: '#f4f1ee', ext: '#1f6f86', med: '#5fc0c4', int: '#d49a4a', anillo: '#d9954e', anchoAnillo: 0.075, fuerzaAnillo: 0.75 });
    g.add(globo.malla);
    if (s < 0) { globo.u.uP1.value.set(0, 0, 0.36, 0); globo.u.uP2.value.set(0, 0, 0.36, 0); globo.pupilas = (k) => { globo.u.uP1.value.z = 0.4 * (1 - 0.42 * k); globo.u.uP2.value.z = globo.u.uP1.value.z; }; }
    const med = (ini, lar) => new THREE.SphereGeometry(RO * 1.085, 48, 24, 0, Math.PI * 2, ini, lar);
    const sup = new THREE.Group(); const inf = new THREE.Group(); sup.add(malla(med(0, Math.PI / 2), pielLisa)); inf.add(malla(med(Math.PI / 2, Math.PI / 2), pielLisa));
    pielLisa.side = THREE.DoubleSide;
    const pest = malla(new THREE.TorusGeometry(RO * 1.09, 0.0062, 10, 60, Math.PI * 0.86), mate('#24140c')); pest.rotation.set(Math.PI / 2, 0, Math.PI * 0.07); sup.add(pest);
    g.add(sup, inf);
    const ceja = tubo([V3(-0.085, -0.012, 0), V3(-0.03, 0.014, 0.012), V3(0.035, 0.012, 0.01), V3(0.09, -0.014, -0.012)], [0.013, 0.021, 0.019, 0.007], pelo, 24); ceja.position.set(s * OX, 0.175, 0.345); ceja.rotation.y = s * 0.32; if (s < 0) ceja.scale.x = -1; cabeza.add(ceja);
    return { s, g, globo, sup, inf, ceja };
  });

  const oscuro = new THREE.MeshStandardMaterial({ color: '#5a1f1c', roughness: 0.6 });
  const bocaDolor = tubo([V3(-0.062, -0.255, 0.335), V3(-0.03, -0.232, 0.362), V3(0.0, -0.238, 0.368), V3(0.032, -0.23, 0.361), V3(0.064, -0.258, 0.334)], [0.006, 0.01, 0.0095, 0.01, 0.006], oscuro, 30);
  const bocaO = malla(new THREE.SphereGeometry(0.036, 32, 20), oscuro, 0, -0.243, 0.349); bocaO.scale.set(0.95, 1.05, 0.45); const labio = malla(new THREE.TorusGeometry(0.036, 0.0085, 12, 40), mate('#c9705a')); labio.scale.set(0.98, 1.08, 1); labio.position.set(0, -0.243, 0.36); labio.rotation.x = 0.18; const bO = new THREE.Group(); bO.add(bocaO, labio);
  cabeza.add(bocaDolor, bO);

  // cuerpo: bata de hospital, brazos sobre el costado, piernas colgando
  const tela = document.createElement('canvas'); tela.width = 256; tela.height = 256; const g2 = tela.getContext('2d'); g2.fillStyle = '#9fd3da'; g2.fillRect(0, 0, 256, 256); g2.fillStyle = '#2f8496'; for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) { g2.beginPath(); g2.arc(32 + i * 64 + (j % 2) * 32, 32 + j * 64, 7, 0, 7); g2.fill(); }
  const tx = new THREE.CanvasTexture(tela); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(5, 3);
  const bata = mate('#ffffff', { map: tx, roughness: 0.8 }); const bataTubo = mate('#9fd3da', { roughness: 0.8 });
  const torso = malla(new THREE.LatheGeometry([[0, 0.60], [0.25, 0.60], [0.272, 0.68], [0.25, 0.82], [0.225, 0.98], [0.215, 1.10], [0.18, 1.19], [0.11, 1.245], [0.085, 1.26]].map(([x, y]) => new THREE.Vector2(x, y)), 64), bata); torso.scale.z = 0.8; raiz.add(torso);
  const cuello = malla(new THREE.CylinderGeometry(0.075, 0.09, 0.14, 32), pielLisa, 0, 1.265, 0); raiz.add(cuello);
  raiz.add(tubo([V3(-0.19, 1.15, 0), V3(-0.285, 1.0, 0.05), V3(-0.29, 0.93, 0.09)], [0.082, 0.088, 0.092], bataTubo), tubo([V3(-0.29, 0.95, 0.08), V3(-0.27, 0.82, 0.17), V3(-0.12, 0.815, 0.26), V3(0.04, 0.83, 0.27)], [0.05, 0.048, 0.042, 0.036], pielLisa));
  raiz.add(tubo([V3(0.19, 1.15, 0), V3(0.29, 1.0, 0.04), V3(0.31, 0.92, 0.07)], [0.082, 0.088, 0.092], bataTubo), tubo([V3(0.31, 0.94, 0.06), V3(0.325, 0.81, 0.14), V3(0.26, 0.78, 0.23), V3(0.18, 0.80, 0.265)], [0.05, 0.048, 0.042, 0.036], pielLisa));
  const mI = crearMano(pielLisa); mI.position.set(0.085, 0.835, 0.262); mI.rotation.set(-0.25, Math.PI / 2, 1.45, 'YXZ'); raiz.add(mI);
  const mD = crearMano(pielLisa); mD.position.set(0.15, 0.775, 0.262); mD.rotation.set(-0.25, -Math.PI / 2, -1.45, 'YXZ'); raiz.add(mD);
  for (const s of [-1, 1]) {
    raiz.add(tubo([V3(s * 0.12, 0.66, 0.05), V3(s * 0.135, 0.67, 0.28), V3(s * 0.14, 0.645, 0.42)], [0.115, 0.108, 0.10], bata), tubo([V3(s * 0.14, 0.635, 0.42), V3(s * 0.14, 0.52, 0.485), V3(s * 0.14, 0.24, 0.45)], [0.066, 0.06, 0.047], pielLisa));
    raiz.add(tubo([V3(s * 0.14, 0.30, 0.455), V3(s * 0.14, 0.2, 0.45), V3(s * 0.145, 0.15, 0.50), V3(s * 0.15, 0.135, 0.59)], [0.055, 0.056, 0.058, 0.046], mate('#e8542f', { roughness: 0.85 })));
  }

  return { grupo: raiz, cabeza, ojos, OX, OY,
    /** dolor 0..1, asombro 0..1, apertura de párpados 0..1, mirada [x,y] */
    actuar({ dolor = 0, asombro = 0, abre = 1, contraccion = 0.2, mira = [0, 0] }) {
      for (const o of ojos) {
        o.sup.rotation.x = THREE.MathUtils.lerp(0.22, -0.80, abre); o.inf.rotation.x = THREE.MathUtils.lerp(0.16, 0.76, abre) ;
        o.globo.malla.rotation.set(-mira[1], mira[0], 0); o.globo.pupilas(contraccion);
        o.ceja.position.y = 0.168 + 0.055 * asombro - 0.022 * dolor; o.ceja.rotation.z = -o.s * (0.40 * dolor + 0.10 * asombro);
        const ys = Math.sin(THREE.MathUtils.lerp(-0.22, 0.80, abre)); o.globo.u.uParpado.value.set(ys + 0.05, -0.7, 0.3, 0.6);
      }
      bocaDolor.visible = asombro < 0.5; bO.visible = asombro >= 0.5; bO.scale.setScalar(1); 
    } };
}
