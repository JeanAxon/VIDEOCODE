// Lugar A: orilla del río. Pinos, nubes, arbustos y matas son láminas pintadas con su propia línea: contorno limpio a cualquier distancia.
// Las láminas giran hacia la cámara y no entran en el trazo automático del motor (sinContorno).
import * as THREE from 'three';
import { crearMaterialToon as toon } from '@motor/materiales.js';
import { V3, azar, mez, bola, tubo, malla, lienzo } from '@libreria/piezas3d/index.js';
import { plano, sinTinta, TINTA } from './tinta.js';

function manchado(base1, tonos, n, ex, ey, rep) { const t = lienzo(1024, 1024, (g) => { g.fillStyle = base1; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < n; i += 1) { g.fillStyle = tonos[i % tonos.length]; const x = 1024 * azar(i + 2); const y = 1024 * azar(i + 47); for (const dx of [0, 1024, -1024]) for (const dy of [0, 1024, -1024]) { g.beginPath(); g.ellipse(x + dx, y + dy, ex * (0.4 + azar(i + 9)), ey * (0.4 + azar(i + 19)), 0.12 * (azar(i) - 0.5), 0, 7); g.fill(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t; }


const mezcla = (a, b, k) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const LEJOS = '#a9cbe6';
/** Lámina con dibujo. ancho y alto en metros; el origen queda abajo al centro. */
function lamina(textura, ancho, alto) { textura.anisotropy = 8; const q = new THREE.PlaneGeometry(ancho, alto); q.translate(0, alto / 2, 0); const m = sinTinta(new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false }))); m.userData.lamina = true; return m; }
function trazar(g, pts, relleno, grosor, linea) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (relleno) { g.fillStyle = relleno; g.fill(); } if (grosor) { g.lineWidth = grosor; g.strokeStyle = linea; g.lineJoin = 'round'; g.stroke(); } }

/** Pino: cuatro pisos anchos, puntas grandes y una sola línea por piso. lejos: 0 cerca, 1 lejos. */
function dibujarPino(sem, lejos) {
  const W = 1024; const H = 1536; return lienzo(W, H, (g) => {
    const c = (x) => mezcla(x, LEJOS, lejos * 0.62); const linea = mezcla(TINTA, '#4d7f86', lejos); const gr = lejos > 0.6 ? 0 : lejos > 0 ? 4 : 8; const cx = W / 2;
    trazar(g, [[cx - 44, H - 8], [cx - 30, H * 0.70], [cx + 30, H * 0.70], [cx + 44, H - 8]], c('#7d4c32'), gr, linea); g.fillStyle = c('#643a27'); g.fillRect(cx + 8, H * 0.70, 22, H * 0.285);
    const pisos = 4; for (let i = 0; i < pisos; i += 1) {
      const k = i / (pisos - 1); const base = mez(H * 0.835, H * 0.335, k); const alto = mez(430, 350, k); const ancho = mez(470, 215, k) * (0.96 + 0.08 * azar(sem + i)); const n = i < 2 ? 5 : 3; const ondas = [];
      for (let j = 0; j <= n * 2; j += 1) { const u = j / (n * 2); const x = mez(-1, 1, u); const punta = j % 2 === 0; ondas.push([cx + x * ancho * (punta ? 1 : 0.98), base - Math.abs(x) ** 2 * 34 * -1 + (punta ? 26 : -26) - (1 - x * x) * -20 + 12 * (azar(sem * 7 + i * 13 + j) - 0.5)]); }
      const cima = [cx, base - alto]; const hombro = (s) => [cx + s * ancho * 0.44, base - alto * 0.47];
      trazar(g, [cima, hombro(-1), ...ondas, hombro(1)], c('#1f6f45'), gr, linea);
      const dentro = ondas.map(([x, y], j) => [cx + (x - cx) * 0.93, y - (j % 2 === 0 ? 44 : 34)]); g.save(); g.beginPath(); [cima, hombro(-1), ...ondas, hombro(1)].forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
      trazar(g, [[cx, base - alto + 6], hombro(-1), ...dentro, hombro(1)], c(i % 2 ? '#3da45f' : '#379a59'), 0); trazar(g, [[cx, base - alto], [cx + 30, base - alto * 0.5], [cx + ancho * 0.22, base - 60], dentro[dentro.length - 1], hombro(1)], c(i % 2 ? '#31905a' : '#2d8752'), 0); g.restore();
      trazar(g, [cima, hombro(-1), ...ondas, hombro(1)], null, gr, linea);
    } }); }
function dibujarNube(sem) { return lienzo(1024, 512, (g) => { const B = [[210, 330, 110], [360, 235, 150], [560, 190, 175], [740, 270, 135], [850, 345, 95]]; const pinta = (dy, color) => { g.fillStyle = color; g.beginPath(); for (const [x, y, r] of B) { const q = r * (0.92 + 0.16 * azar(sem + x)); g.moveTo(x + q, y + dy); g.arc(x, y + dy, q, 0, 7); } g.fill(); g.beginPath(); g.roundRect(120, 320 + dy, 800, 118, 59); g.fill(); }; pinta(0, '#dcebfa'); g.save(); g.globalCompositeOperation = 'source-atop'; pinta(-26, '#ffffff'); g.restore(); }); }
function dibujarArbusto(sem) { return lienzo(1024, 384, (g) => { const B = []; for (let i = 0; i < 7; i += 1) B.push([130 + i * 127, 250 - 60 * azar(sem + i * 3), 92 + 40 * azar(sem + i)]); const masa = (e, color) => { g.fillStyle = color; g.beginPath(); for (const [x, y, r] of B) { g.moveTo(x + r + e, y); g.arc(x, y, r + e, 0, 7); } g.rect(130 - 20, 250, 765 + 40, 134); g.fill(); }; masa(6, '#2f6f3c'); masa(0, '#5cb552'); g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#459c48'; for (const [x, y, r] of B) { g.beginPath(); g.ellipse(x + 18, y + 62, r * 0.95, r * 0.62, 0, 0, 7); g.fill(); } g.fillStyle = '#7fce63'; for (const [x, y, r] of B) { g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.52, r * 0.42, r * 0.20, -0.3, 0, 7); g.fill(); } g.restore(); }); }
function dibujarMata(sem) { return lienzo(512, 384, (g) => { const h = (a, l, w, color) => { const x = 256; const y = 376; const X = x + Math.sin(a) * l; const Y = y - Math.cos(a) * l; const nx = Math.cos(a) * w; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x + Math.sin(a) * l * 0.35 - nx, y - l * 0.62, X, Y); g.quadraticCurveTo(x + Math.sin(a) * l * 0.35 + nx, y - l * 0.55, x + w, y); g.closePath(); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#2c6a36'; g.stroke(); g.fillStyle = color; g.fill(); }; const L = [-1.0, 0.95, -0.62, 0.58, -0.28, 0.25, 0]; L.forEach((a, i) => h(a + 0.12 * (azar(sem + i) - 0.5), 235 + 95 * azar(sem + i * 5), 24, i % 2 ? '#5fbb55' : '#4aa84e')); }); }
/** Mata vista desde el cielo: calcomanía para los planos cenitales. */
function dibujarMataCenital() { return lienzo(384, 384, (g) => { for (let i = 0; i < 11; i += 1) { const a = (i / 11) * 6.283 + 0.2 * azar(i); const l = 120 + 55 * azar(i + 4); const x = 192 + Math.cos(a) * l; const y = 192 + Math.sin(a) * l; const nx = -Math.sin(a) * 20; const ny = Math.cos(a) * 20; g.beginPath(); g.moveTo(192, 192); g.quadraticCurveTo(192 + Math.cos(a) * l * 0.5 + nx, 192 + Math.sin(a) * l * 0.5 + ny, x, y); g.quadraticCurveTo(192 + Math.cos(a) * l * 0.5 - nx, 192 + Math.sin(a) * l * 0.5 - ny, 192, 192); g.closePath(); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#2c6a36'; g.stroke(); g.fillStyle = i % 2 ? '#5fbb55' : '#4aa84e'; g.fill(); } }); }

export function jabali() { // recién cazado, echado de lado: entero y limpio
  const g = new THREE.Group(); const c = toon('#6b4a36'); const o = toon('#4a3226'); const h = toon('#d98f86'); const col = toon('#f6ecd2');
  g.add(tubo([[-0.56, 0.24, 0], [-0.25, 0.29, 0], [0.12, 0.33, 0], [0.42, 0.26, 0], [0.62, 0.19, 0.02], [0.80, 0.135, 0.04], [0.90, 0.12, 0.05]], [0.17, 0.26, 0.31, 0.225, 0.165, 0.095, 0.075], c, 60, 34));
  const jeta = malla(new THREE.CylinderGeometry(0.078, 0.082, 0.05, 28), h, 0.955, 0.115, 0.055); jeta.rotation.z = Math.PI / 2; g.add(jeta, bola(0.016, o, 0.982, 0.125, 0.082), bola(0.016, o, 0.982, 0.125, 0.030));
  g.add(tubo([[0.82, 0.085, 0.115], [0.86, 0.13, 0.155], [0.845, 0.205, 0.165]], [0.022, 0.018, 0.002], col, 16, 12)); g.add(tubo([[0.605, 0.235, 0.155], [0.635, 0.225, 0.158], [0.665, 0.232, 0.145]], [0.008, 0.009, 0.008], o, 10, 8));
  for (const z of [0.12, -0.10]) { const e = bola(0.085, o, 0.44, 0.45, z, 0.55, 1.15, 0.28); e.rotation.set(z * 3, 0, 0.5); g.add(e); }
  for (const [x, a] of [[-0.40, -0.1], [-0.24, 0.06], [0.16, 0.0], [0.32, 0.12]]) g.add(tubo([[x, 0.17, 0.14], [x + a, 0.10, 0.36], [x + a * 1.6 + 0.03, 0.055, 0.52]], [0.082, 0.050, 0.040], c, 18, 16), bola(0.045, o, x + a * 1.7 + 0.035, 0.05, 0.55, 0.9, 0.8, 1.2));
  for (let i = 0; i < 20; i += 1) { const x = -0.42 + i * 0.047; const y = 0.27 + 0.31 * Math.sin(Math.PI * (0.22 + i * 0.036)); g.add(tubo([[x, y - 0.06, -0.03], [x - 0.02, y + 0.04, -0.03], [x - 0.075, y + 0.095, -0.03]], [0.026, 0.022, 0.001], o, 8, 8)); }
  g.add(tubo([[-0.70, 0.27, 0], [-0.80, 0.30, 0.02], [-0.83, 0.22, 0.05]], [0.018, 0.014, 0.020], o, 14, 8)); return g;
}


const piedra = (x, y, z, sx, sy, sz, c, sem) => { const q = new THREE.IcosahedronGeometry(1, 4); const p = q.attributes.position; for (let i = 0; i < p.count; i += 1) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); const f = 1 + 0.10 * Math.sin(v.x * 4 + sem) * Math.cos(v.y * 5 + sem) + 0.07 * Math.sin(v.z * 7 + v.y * 3); p.setXYZ(i, v.x * f, v.y * f, v.z * f); } const suelta = q; suelta.deleteAttribute('uv'); suelta.deleteAttribute('normal'); const u = unirVertices(suelta); u.computeVertexNormals(); const m = malla(u, toon(c), x, y, z); m.scale.set(sx, sy, sz); return m; };
function unirVertices(q) { const p = q.attributes.position; const mapa = new Map(); const P = []; const I = []; for (let i = 0; i < p.count; i += 1) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(4)).join(); if (!mapa.has(k)) { mapa.set(k, P.length / 3); P.push(p.getX(i), p.getY(i), p.getZ(i)); } I.push(mapa.get(k)); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setIndex(I); return o; }

export function crearBosque() {
  const g = new THREE.Group(); const laminas = []; const poner = (m, x, y, z, padre = g) => { m.position.set(x, y, z); padre.add(m); laminas.push(m); return m; };
  const cielo = malla(new THREE.SphereGeometry(75, 32, 32), plano('#ffffff', { side: THREE.BackSide, map: lienzo(8, 256, (q) => { const f = q.createLinearGradient(0, 0, 0, 256); f.addColorStop(0.2, '#3f7fe6'); f.addColorStop(0.5, '#b4d4f7'); q.fillStyle = f; q.fillRect(0, 0, 8, 256); }) })); g.add(sinTinta(cielo));
  const llano = (ancho, largo, mat, y, z) => { const m = malla(new THREE.PlaneGeometry(ancho, largo), mat, 0, y, z); m.rotation.x = -Math.PI / 2; g.add(m); return m; };
  const suelo = llano(90, 50, toon('#ffffff', manchado('#cfa673', ['#c0945f', '#dcb888', '#b98c58'], 60, 95, 20, [7, 5.6])), 0, 21.2);
  llano(90, 0.42, toon('#a87a4c'), 0.006, -3.86); llano(90, 2.6, toon('#ffffff', manchado('#3f9fd0', ['#58b4de', '#e6f6fb', '#358fc0'], 40, 130, 6, [6, 0.6])), 0.01, -5.3);
  sinTinta(llano(90, 0.55, plano('#8a6039'), 0.015, -6.85)); sinTinta(llano(90, 40, plano('#ffffff', { map: manchado('#86c75b', ['#79bb50', '#97d36b'], 50, 130, 18, [7, 4]) }), 0.02, -27.1));
  const nubes = [0, 1].map((i) => dibujarNube(i * 5)); for (const [x, y, z, s, n] of [[-7, 9.5, -44, 11, 0], [8, 13, -44, 14, 1], [-2, 17, -44, 9, 0], [17, 8.5, -44, 10, 0], [-38, 10, -16, 12, 1], [-40, 14, 4, 10, 0]]) poner(lamina(nubes[n], s, s / 2), x, y, z);
  const tex = [0, 0.55, 0.95].map((l) => [1, 4].map((s) => dibujarPino(s, l))); const pinos = new THREE.Group(); g.add(pinos); const pino = (x, z, alto, l, s) => poner(lamina(tex[l][s], alto * 0.667, alto), x, 0, z, pinos);
  for (let i = 0; i < 15; i += 1) pino(-17 + i * 2.5 + azar(i + 3), -19 - 3 * azar(i), 5.4 + 1.8 * azar(i + 21), 2, i % 2);
  [-13.5, -7.8, -2.2, 1.8, 7.7, 13.5].forEach((x, i) => pino(x, -13 - 1.5 * azar(i + 2), 5.4 + 1.8 * azar(i + 33), 1, (i + 1) % 2));
  for (const [x, z, a, s] of [[-7.4, -9.2, 5.6, 0], [-3.7, -8.6, 6.3, 1], [3.5, -9.4, 5.9, 0], [7.6, -9, 6.4, 1]]) pino(x, z, a, 0, s);
  for (let i = 0; i < 7; i += 1) pino(-13 - 4 * azar(i + 33), -10.5 + i * 2.6, 5 + 2 * azar(i + 61), i % 2, i % 2);
  const arb = [2, 9].map(dibujarArbusto); for (let i = 0; i < 9; i += 1) poner(lamina(arb[i % 2], 3.3, 1.24), -12 + i * 3.1 + azar(i), 0, -7.35 - 0.5 * azar(i + 5));
  const matas = new THREE.Group(); g.add(matas); const mt = [1, 6].map(dibujarMata); for (const [x, z, s, n] of [[-1.05, 1.55, 0.42, 0], [1.05, 1.15, 0.38, 1], [-0.35, 2.35, 0.34, 1], [0.72, 2.30, 0.30, 0], [-2.0, 0.55, 0.42, 1]]) poner(lamina(mt[n], s * 1.33, s), x, 0, z, matas);
  /* cantos y manchas del suelo: llenan la arena de cerca y desde arriba */
  const cantos = new THREE.Group(); g.add(cantos); for (const [x, z, s, n] of [[-0.62, 1.75, 0.075, 1], [0.35, 1.55, 0.055, 2], [0.95, 1.9, 0.09, 3], [-1.5, 1.1, 0.12, 4], [1.35, 0.35, 0.10, 6], [-0.25, 1.95, 0.04, 7], [0.98, -1.75, 0.10, 8], [-1.05, -2.35, 0.13, 9], [-0.72, -2.62, 0.06, 3]]) cantos.add(piedra(x, s * 0.25, z, s * 1.3, s * 0.7, s, n % 2 ? '#a99d92' : '#8f847b', n));
  const cenitales = new THREE.Group(); g.add(cenitales); const mc = dibujarMataCenital(); for (const [x, z, s] of [[-0.98, -2.05, 0.42], [1.02, 0.42, 0.46], [1.12, -2.35, 0.34], [-1.15, -0.05, 0.36]]) { const m = sinTinta(new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: mc, transparent: true, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); cenitales.add(m); }
  const peñasco = new THREE.Group(); g.add(peñasco); peñasco.add(piedra(3.2, 0.9, -3.2, 1.9, 2.5, 1.4, '#a99d92', 1), piedra(4.8, 0.5, -2.6, 1.9, 2.0, 1.4, '#978b81', 3), piedra(0.72, 0.42, -1.16, 0.44, 0.84, 0.36, '#a99d92', 2)); peñasco.children[2].receiveShadow = false; /* la última sostiene la lanza */
  const asiento = piedra(0, 0.21, -0.06, 0.40, 0.27, 0.33, '#9a8f86', 5); asiento.rotation.y = 0.4; g.add(asiento);
  const j = jabali(); g.add(j);
  const lanza = new THREE.Group(); lanza.add(tubo([[0, 0, 0], [0, 2.0, 0]], [0.022, 0.020], toon('#8a5a34'), 6, 12)); const punta = malla(new THREE.ConeGeometry(0.062, 0.24, 4), toon('#7d8794'), 0, 2.10, 0); punta.scale.z = 0.4; lanza.add(punta, malla(new THREE.CylinderGeometry(0.034, 0.034, 0.10, 14), toon('#d9c49a'), 0, 1.97, 0)); lanza.position.set(0.50, 0, -0.60); lanza.rotation.set(-0.30, 0, 0.055); g.add(lanza);
  const mosca = new THREE.Group(); const mm = toon('#3c4a5c'); mosca.add(bola(0.020, mm, -0.022, -0.003, 0, 1.45, 0.95, 1), bola(0.016, mm, 0.010, 0.003, 0), bola(0.010, toon('#d8452f'), 0.021, 0.007, 0.009), bola(0.010, toon('#d8452f'), 0.021, 0.007, -0.009)); const alas = [-1, 1].map((s) => { const eje = new THREE.Group(); eje.position.set(-0.004, 0.012, s * 0.006); eje.add(bola(0.030, plano('#e8f3ff'), -0.018, 0.004, s * 0.026, 0.72, 0.14, 1.1)); mosca.add(eje); return eje; }); mosca.scale.setScalar(1.35); g.add(mosca);
  /* arena que entra al final del beat 4 (el patio egipcio es de la tanda 2) */
  const arena = new THREE.Group(); g.add(arena); for (const [x, z, sx, sy, c] of [[-6, 20, 11, 2.3, '#e9b95c'], [7, 24, 13, 3.1, '#f0c66f'], [0, 34, 24, 4.4, '#f5d48a'], [15, 16, 8, 2.0, '#e2ad4e']]) { const duna = bola(1, plano(c), x, -0.2, z, sx, sy, 4); duna.castShadow = false; arena.add(duna); } /* con línea: tapan el canto lejano del suelo */ const alba = sinTinta(malla(new THREE.SphereGeometry(74, 32, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.BackSide, transparent: true, depthWrite: false, map: lienzo(8, 256, (q) => { const f = q.createLinearGradient(0, 0, 0, 256); f.addColorStop(0.2, '#5fa8e8'); f.addColorStop(0.42, '#ffd98c'); f.addColorStop(0.5, '#fff0c4'); q.fillStyle = f; q.fillRect(0, 0, 8, 256); }) }))); alba.renderOrder = -1; arena.add(alba); const dorado = sinTinta(malla(new THREE.PlaneGeometry(90, 40), plano('#e6b55a'), 0, 0.03, 24.5)); dorado.rotation.x = -Math.PI / 2; arena.add(dorado);
  const granos = Array.from({ length: 46 }, (_, i) => { const m = sinTinta(bola(0.0035 + 0.0035 * azar(i), plano(i % 3 ? '#e9b04a' : '#fff0c0'), 0, 0, 0, 4.5, 0.7, 0.7)); arena.add(m); return m; });

  /** plano: 'sentado' | 'cenital' | 'giro'. arenaK 0..1 mete la arena dorada. */
  const acomodar = (modo, t, camara, { arenaK = 0, moscaT = -1 } = {}) => {
    const cen = modo === 'cenital'; const giro = modo === 'giro'; matas.visible = !cen; cenitales.visible = cen; peñasco.visible = !cen && !giro; lanza.visible = !cen && !giro; j.visible = !giro; arena.visible = giro;
    asiento.position.set(0, 0.21, cen ? 0.98 : -0.06); j.position.set(cen ? -1.0 : -0.90, 0, cen ? 1.0 : -0.62); j.rotation.y = Math.PI - 0.38; j.scale.set(0.80, 0.80, -0.80);
    for (const m of laminas) { m.rotation.y = Math.atan2(camara.position.x - m.position.x, camara.position.z - m.position.z); }
    alba.material.opacity = arenaK; { const w = giro ? Math.sin(Math.PI * arenaK) : 0; cielo.material.color.setRGB(1 + 1.5 * w, 1 + 0.35 * w, 1 - 0.45 * w); } /* pasa por una claridad crema: azul + dorado daba gris */
    mosca.visible = moscaT >= 0; if (mosca.visible) { const k = moscaT; mosca.position.set(-0.55 + 0.42 * k + 0.05 * Math.sin(k * 14), 0.55 + 0.62 * k + 0.05 * Math.sin(k * 19), -0.1 + 0.5 * k); mosca.rotation.y = -0.6; alas.forEach((a, i) => { a.rotation.x = (i ? -1 : 1) * (0.75 + 0.35 * Math.sin(t * 95)); }); }
    if (giro) { const d = V3(); camara.getWorldDirection(d); const r = V3(0, 1, 0).cross(d).normalize(); granos.forEach((m, i) => { const u = (azar(i + 7) + t * (0.9 + 0.5 * azar(i + 3))) % 1; m.visible = azar(i + 50) < arenaK * 1.05; m.position.copy(camara.position).addScaledVector(d, 1.1 + 1.6 * azar(i + 13)).addScaledVector(r, mez(1.3, -1.3, u)); m.position.y += mez(-0.9, 0.9, azar(i + 23)) + 0.06 * Math.sin(u * 9 + i); m.quaternion.copy(camara.quaternion); }); }
  };
  return { g, suelo, jabali: j, asiento, lanza, pinos, acomodar };
}
