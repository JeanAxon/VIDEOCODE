// Monedas y billetes. Un billete = un dólar; todos miden igual (0,150 × 0,066 m y 1,1 mm de grueso, exagerado para que se cuente la pila).
// crearMoneda(): radio 13 mm, grueso 2,4 mm, acostada; origen en su centro (apoyada: y = GRUESO_MONEDA / 2). De pie: rotation.x = PI/2.
// crearBilletes(n): una sola malla con copias. .apilar({n}) los pone en pila sobre y = 0 · .colocar(i, {x,y,z,rx,ry,rz}) mueve uno · .mostrar(n) · .listo() al final.
import * as THREE from 'three';
import { MAT, PALETA, pieza, grupo, lienzo, azar, propio } from './materiales.js';

const F = 'SoraVideo, system-ui, sans-serif'; export const RADIO_MONEDA = 0.013; export const GRUESO_MONEDA = 0.0024;
let geoMoneda = null; let matMoneda = null;
export function crearMoneda() {
  if (!geoMoneda) {
    const r = RADIO_MONEDA; const h = GRUESO_MONEDA / 2; const perfil = [[0.0001, h * 0.70], [r * 0.80, h * 0.70], [r * 0.85, h * 0.98], [r * 0.95, h], [r, h * 0.72], [r, -h * 0.72], [r * 0.95, -h], [r * 0.85, -h * 0.98], [r * 0.80, -h * 0.70], [0.0001, -h * 0.70]].reverse();
    geoMoneda = new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 180); const p = geoMoneda.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const z = p.getZ(i); if (Math.hypot(x, z) > r * 0.985) { const k = 1 + 0.012 * Math.cos(Math.atan2(z, x) * 60); p.setX(i, x * k); p.setZ(i, z * k); } } geoMoneda.computeVertexNormals(); const nn = geoMoneda.attributes.normal; const np = perfil.length; for (let j = 0; j < np; j += 1) { const a = j; const b = 180 * np + j; const v = new THREE.Vector3(nn.getX(a) + nn.getX(b), nn.getY(a) + nn.getY(b), nn.getZ(a) + nn.getZ(b)).normalize(); nn.setXYZ(a, v.x, v.y, v.z); nn.setXYZ(b, v.x, v.y, v.z); }
    const relieve = lienzo(512, 512, (c) => { c.fillStyle = '#404040'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 370px ${F}`; c.fillText('¢', 256, 262); for (let i = 0; i < 28; i += 1) { const a = (i / 28) * Math.PI * 2; c.beginPath(); c.arc(256 + 228 * Math.cos(a), 256 + 228 * Math.sin(a), 9, 0, 7); c.fill(); } }, { lineal: true });
    const color = lienzo(512, 512, (c) => { c.fillStyle = '#F6C65A'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#A9701F'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 370px ${F}`; c.fillText('¢', 260, 267); c.fillStyle = '#FFE2A0'; c.fillText('¢', 256, 262); });
    matMoneda = new THREE.MeshStandardMaterial({ map: color, bumpMap: relieve, bumpScale: 1.2, roughness: 0.34, metalness: 0.35 });
  }
  const oro = propio(MAT.oro); oro.metalness = 0.42; const g = grupo(pieza(geoMoneda, oro)); for (const s of [1, -1]) { const c = pieza(new THREE.CircleGeometry(RADIO_MONEDA * 0.805, 56), matMoneda, 0, s * GRUESO_MONEDA * 0.362, 0); c.rotation.x = -s * Math.PI / 2; c.castShadow = false; g.add(c); } return g;
}

export const BILLETE = { w: 0.150, h: 0.066, grueso: 0.0011 };
let matBillete = null; let geoBillete = null;
function materiales() {
  if (matBillete) return matBillete; const T = PALETA.billeteTinta;
  const cara = lienzo(1200, 528, (c, W, H) => {
    c.fillStyle = PALETA.billete; c.fillRect(0, 0, W, H); c.strokeStyle = T; c.lineWidth = 16; c.beginPath(); c.roundRect(30, 30, W - 60, H - 60, 26); c.stroke(); c.lineWidth = 5; c.beginPath(); c.roundRect(54, 54, W - 108, H - 108, 16); c.stroke();
    c.strokeStyle = 'rgba(93,115,145,.30)'; c.lineWidth = 4; for (let i = 0; i < 9; i += 1) { c.beginPath(); for (let x = 80; x <= W - 80; x += 20) c.lineTo(x, H / 2 + 175 * Math.sin(x / 150 + i * 0.35) * Math.cos(i * 0.3)); c.stroke(); }
    c.fillStyle = '#DCE3EA'; c.beginPath(); c.ellipse(W / 2, H / 2, 178, 188, 0, 0, 7); c.fill(); c.strokeStyle = T; c.lineWidth = 12; c.stroke(); c.fillStyle = T; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 290px ${F}`; c.fillText('$', W / 2, H / 2 + 10); c.font = `800 150px ${F}`; for (const x of [170, W - 170]) c.fillText('1', x, H / 2 + 8);
  });
  const canto = new THREE.MeshStandardMaterial({ color: '#E3D6BB', roughness: 0.9 }); const papel = new THREE.MeshStandardMaterial({ map: cara, roughness: 0.82 }); matBillete = [canto, canto, papel, papel, canto, canto]; return matBillete;
}
export function crearBilletes(n = 1) {
  if (!geoBillete) { const { w, h, grueso } = BILLETE; geoBillete = new THREE.BoxGeometry(w, grueso, h, 14, 1, 1); const p = geoBillete.attributes.position; for (let i = 0; i < p.count; i += 1) { const k = p.getX(i) / (w / 2); p.setY(i, p.getY(i) + 0.0016 * k * k); } geoBillete.computeVertexNormals(); }
  const m = new THREE.InstancedMesh(geoBillete, materiales(), n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; const o = new THREE.Object3D(); const col = new THREE.Color();
  for (let i = 0; i < n; i += 1) m.setColorAt(i, col.setScalar(i % 2 ? 0.80 : 1));
  /** Sitio del billete i dentro de una pila de pie en y = 0, con un desorden fijo. */
  m.sitio = (i, desorden = 1) => ({ x: (azar(i * 3 + 1) - 0.5) * 0.006 * desorden, y: BILLETE.grueso * (i + 0.5), z: (azar(i * 3 + 2) - 0.5) * 0.005 * desorden, rx: 0, ry: (azar(i * 3 + 3) - 0.5) * 0.07 * desorden, rz: 0 });
  m.colocar = (i, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, escala = 1 } = {}) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(escala); o.updateMatrix(); m.setMatrixAt(i, o.matrix); return m; };
  m.mostrar = (k) => { m.count = Math.max(0, Math.min(n, Math.round(k))); return m; };
  m.apilar = ({ desorden = 1 } = {}) => { for (let i = 0; i < n; i += 1) m.colocar(i, m.sitio(i, desorden)); return m.listo(); };
  m.listo = () => { m.instanceMatrix.needsUpdate = true; return m; };
  return m.apilar();
}
