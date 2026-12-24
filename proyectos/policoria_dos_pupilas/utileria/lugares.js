// Lugares del video. Todos comparten materiales con la muestra elegida: formas redondas, colores lisos con grano fino.
import * as THREE from 'three';
import { crearHalo } from './objetos_policoria.js';
import { V3, malla, caja, bola, cilindro, tubo, mate, metal, madera, paño, lienzo, grano } from './malla.js';

const pintura = (c, o = {}) => mate(c, { roughness: 0.92, bumpMap: grano('pared', 9, 5), bumpScale: 0.35, ...o });

export function luces(g, { sol = 2.3, colorSol = '#fff0d8', desde = [-2.4, 4.2, 3.6], hacia = [0, 1.1, 0], contra = 1.6, colorContra = '#8fd8ff', contraDesde = [2.6, 2.8, -1.2], relleno = 0, area = 2.6 } = {}) {
  const s = new THREE.DirectionalLight(colorSol, sol); s.position.set(...desde); s.target.position.set(...hacia); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 0.3, far: 16 }); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.015; s.shadow.radius = 5;
  const c = new THREE.DirectionalLight(colorContra, contra); c.position.set(...contraDesde); const h = new THREE.HemisphereLight('#fff4e2', '#8a7a68', relleno); g.add(s, s.target, c, h); return { sol: s, contra: c, relleno: h };
}

function radiografia() {
  return lienzo(512, 640, (g) => {
    const f = g.createRadialGradient(256, 300, 40, 256, 320, 430); f.addColorStop(0, '#2f6f96'); f.addColorStop(1, '#0c2740'); g.fillStyle = f; g.fillRect(0, 0, 512, 640); g.lineCap = 'round'; g.strokeStyle = 'rgba(205,238,255,.50)';
    for (let i = 0; i < 7; i += 1) { g.fillStyle = 'rgba(214,242,255,.62)'; g.beginPath(); g.roundRect(226, 40 + i * 82, 60, 58, 16); g.fill(); }
    for (let i = 0; i < 3; i += 1) for (const s of [-1, 1]) { g.lineWidth = 15; g.beginPath(); g.moveTo(256 + s * 38, 72 + i * 78); g.quadraticCurveTo(256 + s * 190, 50 + i * 78, 256 + s * 205, 150 + i * 78); g.stroke(); }
    for (const s of [-1, 1]) { g.save(); g.translate(256 + s * 112, 375); g.scale(s, 1); g.rotate(0.2); g.fillStyle = s > 0 ? 'rgba(255,190,130,.9)' : 'rgba(190,228,246,.62)'; g.beginPath(); g.moveTo(-6, -84); g.bezierCurveTo(70, -112, 88, 100, 0, 88); g.bezierCurveTo(-46, 80, -8, 34, -14, 2); g.bezierCurveTo(-18, -26, -48, -66, -6, -84); g.fill(); if (s > 0) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(18, 6, 15, 0, 7); g.fill(); } g.restore(); }
    g.strokeStyle = '#ff5a3c'; g.lineWidth = 10; g.beginPath(); g.arc(376, 378, 112, 0, 7); g.stroke();
  });
}
const vista = (hora) => lienzo(512, 512, (g) => { const f = g.createLinearGradient(0, 0, 0, 512); const c = hora === 'tarde' ? ['#f3a45c', '#fbd9a0'] : ['#7cc7ee', '#e4f6fb']; f.addColorStop(0, c[0]); f.addColorStop(1, c[1]); g.fillStyle = f; g.fillRect(0, 0, 512, 512); g.fillStyle = hora === 'tarde' ? '#c98a4e' : '#8cc48a'; g.beginPath(); g.ellipse(150, 540, 330, 170, 0, 0, 7); g.fill(); g.fillStyle = hora === 'tarde' ? '#a96f3f' : '#6fae78'; g.beginPath(); g.ellipse(440, 560, 280, 180, 0, 0, 7); g.fill(); if (hora !== 'tarde') { g.fillStyle = '#fff'; for (const [x, y, r] of [[120, 130, 34], [160, 118, 44], [205, 134, 32]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } } });
export function ventana(w, h, hora = 'dia') { const g = new THREE.Group(); const b = mate('#fbf8f0', { roughness: 0.5 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: vista(hora) })); g.add(p); for (const s of [-1, 1]) g.add(caja(0.08, h + 0.16, 0.1, b, s * (w / 2 + 0.03), 0, 0.02, 0.015), caja(w + 0.16, 0.08, 0.1, b, 0, s * (h / 2 + 0.03), 0.02, 0.015)); g.add(caja(0.045, h, 0.05, b, 0, 0, 0.02, 0.01), caja(w, 0.045, 0.05, b, 0, 0, 0.02, 0.01), caja(w + 0.3, 0.05, 0.2, b, 0, -h / 2 - 0.08, 0.08, 0.02)); return g; }
const planta = (e = 1) => { const g = new THREE.Group(); const m = malla(new THREE.LatheGeometry([[0, 0], [0.13, 0], [0.17, 0.26], [0.18, 0.28], [0.155, 0.28], [0.14, 0.24], [0, 0.24]].map(([x, y]) => new THREE.Vector2(x, y)), 48), mate('#e07b4f', { roughness: 0.7 })); g.add(m); for (let i = 0; i < 11; i += 1) { const a = i * 2.4; const l = 0.42 + 0.22 * ((i * 7) % 5) / 5; const ho = new THREE.SphereGeometry(1, 20, 14); const h = malla(ho, mate(i % 2 ? '#3f8f5c' : '#57a86c', { roughness: 0.55 }), Math.cos(a) * 0.17, 0.26 + l * 0.62, Math.sin(a) * 0.17); h.scale.set(0.075, l * 0.52, 0.02); h.rotation.set(Math.sin(a) * 0.5, -a + Math.PI / 2, 0, 'YXZ'); h.rotation.z = -Math.cos(a) * 0.35; g.add(h); } g.scale.setScalar(e); return g; };

/** Consultorio de la muestra. lado 'camilla' (radiografía) o 'ventana' (el lado contrario de la misma sala). */
export function consultorio({ lado = 'camilla', camilla = true } = {}) {
  const g = new THREE.Group(); const pared = pintura('#a9d6d5'); const blanco = mate('#f3f1ec', { roughness: 0.5 }); const me = metal();
  g.add(caja(9, 4.4, 0.1, pared, 0, 2.2, -1.5, 0.01), caja(9, 0.9, 0.06, mate('#4f9aa3', { roughness: 0.8 }), 0, 0.45, -1.44, 0.01), caja(9, 0.05, 0.09, blanco, 0, 0.92, -1.43, 0.01), caja(9, 0.1, 9, mate('#d8cdbb', { roughness: 0.45 }), 0, -0.05, 2.5, 0.01));
  if (camilla) {
    g.add(caja(2.3, 0.16, 0.86, mate('#2f7f93', { roughness: 0.42 }), 0, 0.49, 0, 0.06), caja(0.7, 0.012, 0.88, blanco, 0, 0.576, 0, 0.004), caja(2.2, 0.07, 0.76, me, 0, 0.375, 0, 0.02)); for (const x of [-1, 1]) for (const z of [-0.3, 0.3]) g.add(caja(0.05, 0.36, 0.05, me, x, 0.18, z, 0.015));
  }
  if (lado === 'camilla') {
    g.add(caja(0.86, 1.04, 0.09, blanco, 0.66, 2.2, -1.4, 0.03)); const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.94), new THREE.MeshBasicMaterial({ map: radiografia() })); pl.position.set(0.66, 2.2, -1.347); g.add(pl); const n = new THREE.PointLight('#9fd8ff', 0.7, 2.6); n.position.set(0.66, 2.1, -1.0); g.add(n); g.placa = pl; const br = new THREE.Sprite(crearHalo()); br.position.set(0.838, 2.115, -1.30); br.scale.setScalar(0.001); g.add(br); g.rinon = (k) => { br.scale.setScalar(0.25 + 0.75 * k); br.material.opacity = k; br.visible = k > 0.01; }; g.rinon(0);
    for (let i = 0; i < 9; i += 1) g.add(cilindro(0.09, 0.1, 2.7, paño(i % 2 ? '#f4c66a' : '#f7d48a'), -1.95 + i * 0.12, 1.5, -1.2 + 0.05 * (i % 2))); g.add(caja(1.9, 0.04, 0.04, me, -1.55, 2.87, -1.18, 0.015));
    const s = new THREE.Group(); s.add(caja(0.03, 2.2, 0.03, me, 0, 1.1, 0, 0.012), caja(0.3, 0.025, 0.025, me, 0, 2.2, 0, 0.01), caja(0.19, 0.30, 0.07, new THREE.MeshPhysicalMaterial({ color: '#dff5ff', roughness: 0.12, transparent: true, opacity: 0.72, clearcoat: 1 }), 0.1, 2.0, 0, 0.035), caja(0.36, 0.03, 0.05, me, 0, 0.02, 0, 0.012)); s.position.set(-0.78, 0, -0.78); g.add(s); g.suero = s;
  } else {
    const v = ventana(1.15, 1.25); v.position.set(-0.62, 2.28, -1.43); g.add(v); const pl = planta(1.25); pl.position.set(-1.15, 0, -1.05); g.add(pl); const re = caja(1.1, 0.05, 0.26, madera('#c98f52', 1, 1), 0.85, 2.0, -1.31, 0.015); g.add(re); [['#e8a53a', 0.26], ['#4f9aa3', 0.32], ['#f3f1ec', 0.22], ['#c9705a', 0.29]].forEach(([c, h], i) => g.add(caja(0.09, h, 0.2, mate(c), 0.5 + i * 0.11, 2.025 + h / 2, -1.31, 0.012))); const fr = cilindro(0.07, 0.07, 0.2, new THREE.MeshPhysicalMaterial({ color: '#e6f7fb', roughness: 0.1, transparent: true, opacity: 0.6 }), 1.15, 2.125, -1.3); g.add(fr, cilindro(0.074, 0.074, 0.04, me, 1.15, 2.245, -1.3));
  }
  return g;
}
export function banqueta(alto = 0.6) { const g = new THREE.Group(); const me = metal(); g.add(cilindro(0.24, 0.22, 0.09, mate('#2f7f93', { roughness: 0.42 }), 0, alto - 0.045, 0), cilindro(0.028, 0.028, alto - 0.1, me, 0, alto / 2 - 0.02, 0)); for (let i = 0; i < 5; i += 1) { const a = i * Math.PI * 0.4; g.add(tubo([V3(0, 0.09, 0), V3(Math.cos(a) * 0.24, 0.055, Math.sin(a) * 0.24)], [0.018, 0.014], me, 6), bola(0.03, mate('#23262e'), Math.cos(a) * 0.25, 0.03, Math.sin(a) * 0.25)); } return g; }

/** Escritorio donde se explica todo con la tela. La superficie está en y = 0. */
export function escritorio({ fondo = '#3f8790', noche = 0 } = {}) {
  const g = new THREE.Group(); g.add(caja(8, 0.12, 6, madera('#b67b45', 3, 3), 0, -0.06, 1.9, 0.03)); const p = caja(12, 7, 0.1, pintura(fondo), 0, 2, -1.9, 0.01); g.add(p); g.add(caja(12, 0.07, 0.08, mate('#f3f1ec'), 0, 0.12, -1.84, 0.01)); void noche; return g;
}

/** Baño: la cámara es el espejo. El marco rodea el cuadro. */
export function bano({ marco = true } = {}) {
  const g = new THREE.Group(); const az = lienzo(512, 512, (c) => { c.fillStyle = '#e9e4d6'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) { c.fillStyle = ['#8fc7c4', '#83bdbb', '#98cfcb', '#8ac3c4'][(i * 3 + j * 5) % 4]; c.beginPath(); c.roundRect(i * 128 + 4, j * 128 + 4, 120, 120, 9); c.fill(); } }); az.wrapS = az.wrapT = THREE.RepeatWrapping; az.repeat.set(5, 4);
  const p = malla(new THREE.PlaneGeometry(6, 4.8), mate('#ffffff', { map: az, roughness: 0.25, clearcoat: 0.5 }), 0, 2.4, -1.9); g.add(p, caja(6, 0.1, 5, mate('#d9cfbd', { roughness: 0.5 }), 0, -0.05, 0.4, 0.01));
  // puerta, toalla y repisa al fondo
  g.add(caja(1.15, 3.2, 0.1, mate('#f3efe4', { roughness: 0.55 }), -1.05, 1.6, -1.85, 0.02), caja(0.75, 1.15, 0.03, mate('#e6e0d1'), -1.05, 2.3, -1.79, 0.02), caja(0.75, 1.0, 0.03, mate('#e6e0d1'), -1.05, 0.85, -1.79, 0.02), bola(0.05, new THREE.MeshStandardMaterial({ color: '#d9a83f', metalness: 0.9, roughness: 0.3 }), -0.62, 1.55, -1.75));
  const me = metal(); g.add(caja(1.0, 0.035, 0.035, me, 1.0, 2.45, -1.75, 0.015)); for (const [x, c, l] of [[0.78, '#e8866a', 0.95], [1.2, '#f4d58a', 0.75]]) { const t = caja(0.36, l, 0.07, paño(c), x, 2.46 - l / 2, -1.73, 0.03); g.add(t); }
  if (marco) { const m = new THREE.Group(); const ma = madera('#a9713a', 1, 1); g.add(m); g.marco = m; m.material = ma; }
  return g;
}

/** Sala de la casa: ventana, sofá, alfombra, estante y cuadro. hora 'tarde' (escena 3) o 'dia' (13 y 14). */
export function sala({ hora = 'dia' } = {}) {
  const g = new THREE.Group(); const tarde = hora === 'tarde'; const pared = pintura(tarde ? '#e9c79a' : '#f3dfb6');
  g.add(caja(11, 5.2, 0.1, pared, 0, 2.6, -2.6, 0.01), caja(11, 0.16, 0.06, mate('#fbf8f0'), 0, 0.08, -2.53, 0.02), caja(11, 0.1, 10, madera('#b98552', 4, 4), 0, -0.05, 2.3, 0.01));
  const v = ventana(1.5, 1.7, hora); v.position.set(-1.05, 2.45, -2.53); g.add(v); for (const s of [-1, 1]) for (let i = 0; i < 4; i += 1) g.add(cilindro(0.075, 0.095, 2.75, paño(i % 2 ? '#4f9aa3' : '#5fabb2'), -1.05 + s * (0.92 + i * 0.11), 1.95, -2.36 + 0.04 * (i % 2))); g.add(caja(2.9, 0.045, 0.045, madera('#8a5a30'), -1.05, 3.36, -2.36, 0.02));
  // sofá
  const so = paño('#cf6a45', { rx: 14, ry: 8 }); const s = new THREE.Group(); s.add(caja(2.5, 0.40, 0.95, so, 0, 0.32, 0, 0.1), caja(2.5, 0.85, 0.3, so, 0, 0.88, -0.4, 0.13)); for (const x of [-1, 1]) s.add(caja(0.32, 0.74, 0.98, so, x * 1.33, 0.42, 0.0, 0.13)); for (const x of [-0.6, 0.6]) s.add(caja(1.17, 0.18, 0.86, so, x, 0.60, 0.06, 0.08)); for (const [x, c, r] of [[-0.95, '#f4c66a', 0.2], [0.95, '#4f9aa3', -0.2]]) { const q = caja(0.46, 0.44, 0.17, paño(c), x, 0.92, -0.13, 0.08); q.rotation.set(-0.25, 0, r); s.add(q); } for (const x of [-1.25, 1.25]) for (const z of [-0.35, 0.35]) s.add(cilindro(0.035, 0.028, 0.13, madera('#8a5a30'), x, 0.065, z)); s.position.set(1.15, 0, -1.85); g.add(s); g.sofa = s;
  const al = new THREE.Group(); al.add((() => { const m = cilindro(1.55, 1.55, 0.03, paño('#4f9aa3', { rx: 26, ry: 26 }), 0, 0.015, 0); return m; })(), (() => { const m = cilindro(1.28, 1.28, 0.034, paño('#f3e6c8', { rx: 26, ry: 26 }), 0, 0.017, 0); return m; })(), (() => { const m = cilindro(0.95, 0.95, 0.038, paño('#e8a55e', { rx: 26, ry: 26 }), 0, 0.019, 0); return m; })()); al.position.set(0.1, 0, 0.1); g.add(al);
  g.add(caja(0.95, 0.72, 0.06, madera('#a9713a'), 1.35, 2.45, -2.52, 0.015)); const cu = new THREE.Mesh(new THREE.PlaneGeometry(0.83, 0.6), new THREE.MeshStandardMaterial({ map: lienzo(512, 370, (c) => { c.fillStyle = '#bfe3ea'; c.fillRect(0, 0, 512, 370); c.fillStyle = '#f4b92f'; c.beginPath(); c.arc(380, 100, 46, 0, 7); c.fill(); c.fillStyle = '#5aa77a'; c.beginPath(); c.ellipse(140, 380, 300, 150, 0, 0, 7); c.fill(); c.fillStyle = '#3f8a68'; c.beginPath(); c.ellipse(430, 400, 250, 150, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(150, 130); c.lineTo(260, 165); c.lineTo(185, 190); c.fill(); }) })); cu.position.set(1.35, 2.45, -2.485); g.add(cu);
  const pl = planta(1.7); pl.position.set(-2.55, 0, -1.9); g.add(pl); return g;
}

/** Pasillo con la puerta del oculista, al fondo (z = -2). */
export function pasilloOculista() {
  const g = new THREE.Group(); const bl = mate('#f7f3ea', { roughness: 0.5 }); g.add(caja(9, 5.4, 0.1, pintura('#a9d6d5'), 0, 2.7, -2.05, 0.01), caja(9, 0.9, 0.06, mate('#4f9aa3', { roughness: 0.8 }), 0, 0.45, -1.99, 0.01), caja(9, 0.05, 0.09, bl, 0, 0.92, -1.98, 0.01), caja(9, 0.1, 12, mate('#d8cdbb', { roughness: 0.45 }), 0, -0.05, 3.5, 0.01));
  for (const s of [-1, 1]) g.add(caja(0.12, 2.95, 0.16, bl, s * 0.77, 1.475, -1.97, 0.02)); g.add(caja(1.66, 0.12, 0.16, bl, 0, 2.95, -1.97, 0.02), caja(1.42, 2.88, 0.08, madera('#c98f52', 1, 2), 0, 1.44, -1.95, 0.02)); const cr = new THREE.MeshPhysicalMaterial({ color: '#dff3f5', roughness: 0.15, clearcoat: 1, emissive: new THREE.Color('#ffe9b8'), emissiveIntensity: 0.35 }); g.add(caja(0.62, 0.9, 0.04, bl, 0, 2.05, -1.90, 0.03), caja(0.52, 0.8, 0.05, cr, 0, 2.05, -1.89, 0.02), bola(0.055, metal(), 0.55, 1.35, -1.85), caja(0.9, 0.02, 0.5, paño('#cf6a45'), 0, 0.012, -1.55, 0.005));
  const le = new THREE.Group(); le.add(caja(1.86, 0.50, 0.08, mate('#17555f', { roughness: 0.45 }), 0, 0, 0, 0.04)); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 0.42), new THREE.MeshBasicMaterial({ map: lienzo(1056, 252, (c) => { c.fillStyle = '#17555f'; c.fillRect(0, 0, 1056, 252); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 168px SoraVideo, sans-serif'; c.fillText('OCULISTA', 528, 134); }) })); p.position.z = 0.045; le.add(p); le.position.set(0, 3.36, -1.93); g.add(le); const pl = planta(1.5); pl.position.set(-1.45, 0, -1.5); g.add(pl); return g;
}

/** Dentro del ojo: cuarto redondo y suave, a oscuras, con un único hueco redondo hacia afuera. */
export function interiorOjo({ radio = 3, hueco = 0.62 } = {}) {
  const g = new THREE.Group(); const ang = Math.asin(hueco / radio); const geo = new THREE.SphereGeometry(radio, 128, 96, 0, Math.PI * 2, ang, Math.PI - ang); const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const th = Math.acos(Math.max(-1, Math.min(1, y / radio))); const a = Math.atan2(z, x); const k = 1 - 0.022 * Math.sin(a * 22) * Math.exp(-(((th - ang * 2.2) / 0.32) ** 2)) - 0.008 * Math.sin(th * 26); p.setXYZ(i, x * k, y * (th < ang * 1.05 ? 1 : k), z * k); } geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, paño('#4a3a78', { side: THREE.BackSide, rx: 60, ry: 40, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color('#a98cff') })); m.rotation.x = Math.PI / 2; m.receiveShadow = true; g.add(m); // el hueco mira a +Z
  const aro = malla(new THREE.TorusGeometry(hueco * 1.13, 0.115, 24, 120), paño('#6a4a3a', { rx: 40, ry: 3 }), 0, 0, Math.sqrt(radio * radio - hueco * hueco)); g.add(aro); g.zHueco = aro.position.z; g.hueco = hueco; return g;
}
