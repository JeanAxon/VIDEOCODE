// Mancuernas, barra con discos, colchoneta y barra de dominadas para personajes3d/ejercicios.js. En metros. familia: gimnasio
import * as THREE from 'three';
import { cromo, acero, caucho } from './metales.js';

const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** Moleteado del mango: rombos en relieve. */
let relieve = null; const moleteado = () => (relieve ||= (() => { const t = lienzo(64, 64, (g) => { g.fillStyle = '#888'; g.fillRect(0, 0, 64, 64); for (let i = -4; i < 8; i += 1) { g.lineWidth = 3; g.strokeStyle = '#222'; g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 64, 64); g.moveTo(i * 16 + 64, 0); g.lineTo(i * 16, 64); g.stroke(); } }); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })());
const mango = (rep) => { const m = acero({ entorno: 'dia' }); m.color.set('#b9bec3'); const t = moleteado().clone(); t.repeat.set(...rep); t.needsUpdate = true; m.bumpMap = t; m.bumpScale = 1.2; return m; };
/** Cuerpo de torno con el eje en x: puntos [radio, x]. */
const torno = (P, lados, mat) => { const g = new THREE.LatheGeometry(P.map(([r, x]) => new THREE.Vector2(Math.max(1e-4, r), x)), lados); g.rotateZ(-Math.PI / 2); return new THREE.Mesh(g, mat); };
const sombras = (g) => { g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; };
const numero = (kilos, color, fondo) => lienzo(256, 256, (g) => { g.fillStyle = fondo; g.fillRect(0, 0, 256, 256); g.fillStyle = color; g.font = '800 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(kilos), 128, 110); g.font = '700 44px sans-serif'; g.fillText('KG', 128, 190); });

/** Mancuerna hexagonal de goma. Origen en el centro del mango, a lo largo de x. `media`: del centro al extremo. */
export function crearMancuerna({ kilos = 5, color = '#23262b' } = {}) {
  const k = Math.cbrt(kilos / 5); const grupo = new THREE.Group(); grupo.name = 'mancuerna'; const goma = caucho({ color, roughness: 0.72, flatShading: true }); const r = 0.050 * k; const l = 0.056 * k; const x0 = 0.066;
  grupo.add(torno([[0.0125, -x0], [0.0135, -0.045], [0.0160, -0.012], [0.0165, 0], [0.0160, 0.012], [0.0135, 0.045], [0.0125, x0]], 28, mango([14, 14])));
  for (const s of [-1, 1]) { const c = torno([[0, x0], [r * 0.80, x0], [r, x0 + 0.008], [r, x0 + l - 0.010], [r * 0.80, x0 + l], [0, x0 + l]].map(([a, x]) => [a, x * s]).sort((a, b) => a[1] - b[1]), 6, goma); grupo.add(c); const aro = torno([[0.021, x0 - 0.004], [0.021, x0 + 0.002]].map(([a, x]) => [a, x * s]).sort((a, b) => a[1] - b[1]), 24, cromo()); aro.material.side = THREE.DoubleSide; grupo.add(aro);
    const tapa = new THREE.Mesh(new THREE.CircleGeometry(r * 0.60, 32), new THREE.MeshStandardMaterial({ map: numero(kilos, '#e9e6dd', color), roughness: 0.7 })); tapa.position.x = s * (x0 + l + 0.0006); tapa.rotation.y = s * Math.PI / 2; grupo.add(tapa); }
  return { grupo: sombras(grupo), kilos, radio: r, media: x0 + l };
}
/** Barra olímpica con discos. Origen en el centro, a lo largo de x. `disco`: radio del disco grande, para apoyarla en el suelo. */
export function crearBarra({ largo = 1.75, discos = [15, 5], colores = { 25: '#b3261e', 20: '#1f4f9a', 15: '#d9a514', 10: '#2f7d4a', 5: '#e9e7e1' } } = {}) {
  const grupo = new THREE.Group(); grupo.name = 'barra'; const m = largo / 2; const manga = 0.30; const x0 = m - manga; const goma = (c) => caucho({ color: c, roughness: 0.62 }); const R = { 25: 0.225, 20: 0.225, 15: 0.225, 10: 0.225, 5: 0.115 }; const A = { 25: 0.062, 20: 0.054, 15: 0.044, 10: 0.034, 5: 0.026 };
  grupo.add(torno([[0.014, -x0], [0.014, x0]], 24, mango([10, 90]))); let disco = 0;
  for (const s of [-1, 1]) { const lado = (P) => P.map(([r, x]) => [r, x * s]).sort((a, b) => a[1] - b[1] || (a[0] - b[0]) * s); grupo.add(torno(lado([[0.034, x0], [0.034, x0 + 0.018]]), 28, cromo()), torno(lado([[0.025, x0 + 0.018], [0.025, m]]), 28, cromo())); const tapa = new THREE.Mesh(new THREE.CircleGeometry(0.025, 24), cromo()); tapa.position.x = s * m; tapa.rotation.y = s * Math.PI / 2; grupo.add(tapa);
    let x = x0 + 0.020; for (const q of discos) { const r = R[q] ?? 0.225; const a = A[q] ?? 0.04; disco = Math.max(disco, r); const perfil = [[0.026, 0.004], [0.055, 0.004], [0.060, 0], [0.060, 0.007], [r * 0.80, 0.007], [r * 0.84, 0], [r - 0.006, 0], [r, 0.006], [r, a - 0.006], [r - 0.006, a], [r * 0.84, a], [r * 0.80, a - 0.007], [0.060, a - 0.007], [0.060, a], [0.055, a - 0.004], [0.026, a - 0.004]]; const d = torno(perfil.map(([k, y]) => [k, (y - a / 2)]), 72, goma(colores[q] || '#23262b')); d.position.x = s * (x + a / 2); grupo.add(d);
      const aro = new THREE.Mesh(new THREE.RingGeometry(0.0255, 0.052, 40), new THREE.MeshStandardMaterial({ color: '#c9cdd1', metalness: 0.9, roughness: 0.35 })); aro.position.x = s * (x + a - 0.0035); aro.rotation.y = s * Math.PI / 2; grupo.add(aro); x += a + 0.002; }
    grupo.add(torno(lado([[0.040, x + 0.002], [0.040, x + 0.026]]), 28, acero())); }
  return { grupo: sombras(grupo), largo, disco };
}
/** Colchoneta con relieve y bordes redondeados. Origen en el centro del suelo, a lo largo de z. Úsala con `piso: colchoneta.alto`. */
export function crearColchoneta({ largo = 1.85, ancho = 0.66, alto = 0.012, color = '#3f7f8c' } = {}) {
  const r = 0.035; const [a, b] = [ancho / 2, largo / 2]; const s = new THREE.Shape(); s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const g = new THREE.ExtrudeGeometry(s, { depth: alto - 0.004, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, 0.002, 0);
  const t = lienzo(128, 128, (c) => { c.fillStyle = '#777'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 8; i += 1) for (let j = 0; j < 8; j += 1) { c.fillStyle = (i + j) % 2 ? '#8c8c8c' : '#5e5e5e'; c.beginPath(); c.arc(i * 16 + 8, j * 16 + 8, 6, 0, 7); c.fill(); } }); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9);
  const grupo = new THREE.Group(); grupo.name = 'colchoneta'; grupo.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.93, bumpMap: t, bumpScale: 1.4 }))); return { grupo: sombras(grupo), alto, largo, ancho };
}
/** Barra de dominadas con sus postes. `alto`: el de la barra (altoDeDominada(persona) da el suyo). La barra queda en z = 0. */
export function crearBarraDominadas({ alto = 2.2, ancho = 1.15, color = '#2a2d33' } = {}) {
  const grupo = new THREE.Group(); grupo.name = 'barra_dominadas'; const pintura = new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.4, metalness: 0.2 }); const x = ancho / 2; const b = torno([[0.015, -x], [0.015, x]], 28, mango([10, 60])); b.position.y = alto; grupo.add(b);
  const caja = (w, h, d, X, Y, Z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pintura); o.position.set(X, Y, Z); grupo.add(o); return o; };
  for (const s of [-1, 1]) { caja(0.06, alto + 0.05, 0.06, s * (x + 0.03), (alto + 0.05) / 2, 0); caja(0.08, 0.05, 1.0, s * (x + 0.03), 0.025, 0); for (const z of [-1, 1]) { const o = caja(0.045, 0.52, 0.045, s * (x + 0.03), 0.22, z * 0.20); o.rotation.x = -z * 0.80; const pata = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.07), caucho()); pata.position.set(s * (x + 0.03), 0.010, z * 0.48); grupo.add(pata); } }
  caja(ancho, 0.05, 0.05, 0, 0.03, -0.47); return { grupo: sombras(grupo), alto, ancho };
}
