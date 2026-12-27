// Comedor familiar de domingo: ventana con sol, fotos, lámpara y mesa servida. Tablero en y = MESA.
import * as THREE from 'three';
import { pan as hacerPan, pure, pollo as hacerPollo, chicharos, porcionNina } from './comida.js';
import { V3, malla, caja, bola, cilindro, tubo, mate, metal, madera, grano, lienzo, paño, mez, suave } from './malla.js';
export const MESA = 1.13;
const torno = (pts, mat, x, y, z) => malla(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 48), mat, x, y, z);

export function comedor() {
  const g = new THREE.Group(); const papel = lienzo(256, 256, (c) => { c.fillStyle = '#5f9187'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#6b9d92'; for (let i = 0; i < 4; i += 1) c.fillRect(i * 64, 0, 30, 256); }); papel.wrapS = papel.wrapT = THREE.RepeatWrapping; papel.repeat.set(5, 2);
  const m = madera('#7a4a2a'); const blanco = mate('#f3ead9', { roughness: 0.7 });
  g.add(caja(14, 7, 0.2, mate('#ffffff', { map: papel, roughness: 0.95 }), 0, 3.5, -2.9, 0.02), caja(14, 1.5, 0.16, blanco, 0, 0.75, -2.78, 0.03), caja(14, 0.1, 0.24, blanco, 0, 1.54, -2.76, 0.03));
  const piso = malla(new THREE.PlaneGeometry(16, 12), madera('#8a5a36', 6, 6)); piso.rotation.x = -Math.PI / 2; g.add(piso);
  // ventana a la derecha
  const cielo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({ map: lienzo(64, 128, (c) => { const f = c.createLinearGradient(0, 0, 0, 128); f.addColorStop(0, '#a9d8ea'); f.addColorStop(0.65, '#f6ecc4'); f.addColorStop(0.68, '#8fb26a'); f.addColorStop(1, '#6d9450'); c.fillStyle = f; c.fillRect(0, 0, 64, 128); }) })); cielo.position.set(1.75, 3.2, -2.76); g.add(cielo);
  for (const [w, h, x, y] of [[1.74, 0.12, 1.75, 4.18], [1.84, 0.14, 1.75, 2.22], [0.12, 2, 0.95, 3.2], [0.12, 2, 2.55, 3.2], [0.06, 1.9, 1.75, 3.2], [1.5, 0.06, 1.75, 3.2]]) g.add(caja(w, h, 0.14, blanco, x, y, -2.7, 0.02));
  // fotos de familia: siluetas de distinta altura (grupo `fotos`, para esconderlas o cambiarlas)
  const fotos = new THREE.Group(); g.add(fotos); g.userData.fotos = fotos;
  const foto = (x, y, w, h, tono, altos) => fotos.add(caja(w + 0.12, h + 0.12, 0.07, m, x, y, -2.74, 0.02), (() => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mate('#ffffff', { map: lienzo(256, Math.round((256 * h) / w), (c, W, H) => { c.fillStyle = tono; c.fillRect(0, 0, W, H); altos.forEach((a, i) => { const X = (W * (i + 0.7)) / (altos.length + 0.4); const r = W * 0.075; const Y = H * (1 - a); c.fillStyle = ['#5b3a52', '#a0452f', '#2f6d66', '#c98a2c'][i % 4]; c.beginPath(); c.roundRect(X - r * 1.35, Y + r * 1.1, r * 2.7, H, r); c.fill(); c.fillStyle = '#c48a63'; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.fillStyle = '#33201a'; c.beginPath(); c.arc(X, Y - r * 0.15, r, Math.PI, 0); c.fill(); }); }) })); p.position.set(x, y, -2.70); return p; })());
  foto(-1.75, 3.55, 0.95, 0.72, '#ead9b5', [0.55, 0.5, 0.78, 0.48]); foto(-0.62, 3.78, 0.6, 0.78, '#d9e2d0', [0.55, 0.52]); // el tercer marco es el retrato del señor de sombrero: lo cuelga mundo.js
  // lámpara de techo
  const cable = tubo([V3(0, 9, -0.25), V3(0, 4.35, -0.25)], [0.012, 0.012], mate('#2b1d18'), 6, 8); cable.castShadow = false; /* el mapa de sombras no llega al techo: su sombra se cortaba en el aire */
  g.add(cable, torno([[0.06, 0.38], [0.12, 0.36], [0.30, 0.16], [0.40, 0.0], [0.38, 0.0], [0.28, 0.15], [0.05, 0.34]], mate('#e8b23a', { roughness: 0.4, side: THREE.DoubleSide, clearcoat: 0.4 }), 0, 3.98, -0.25), (() => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 18), new THREE.MeshBasicMaterial({ color: '#fff0c2' })); b.position.set(0, 4.03, -0.25); return b; })());
  const me = mesa(); g.add(me); Object.assign(g.userData, me.userData, { mesa: me }); return g;
}

function mesa() {
  const g = new THREE.Group(); const cuadro = lienzo(256, 256, (c) => { c.fillStyle = '#fbf5ea'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(205,62,48,.55)'; for (let i = 0; i < 2; i += 1) { c.fillRect(i * 128, 0, 64, 256); c.fillRect(0, i * 128, 256, 64); } }); cuadro.wrapS = cuadro.wrapT = THREE.RepeatWrapping;
  const tela = (rx, ry) => { const t = cuadro.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return paño('#ffffff', { map: t, sheen: 0 }); };
  const CX = 0.17; const W = 2.36; const D = 1.5; const tapa = malla(new THREE.PlaneGeometry(W, D), tela(W * 2.4, D * 2.4), CX, MESA, 0); tapa.rotation.x = -Math.PI / 2; g.add(tapa, caja(W - 0.03, 0.06, D - 0.03, madera('#7a4a2a'), CX, MESA - 0.035, 0));
  g.add(caidaMantel(CX, W, D, cuadro));
  const loza = mate('#fdfbf6', { roughness: 0.2, clearcoat: 0.8 }); const borde = mate('#2d6fa3', { roughness: 0.25, clearcoat: 0.8 });
  const platos = new THREE.Group(); const vasos = new THREE.Group(); g.add(platos, vasos);
  const plato = (x, z, giro = 0) => { const p = new THREE.Group(); p.position.set(x, MESA, z); p.rotation.y = giro; p.add(torno([[0, 0.012], [0.15, 0.012], [0.235, 0.036], [0.24, 0.042], [0.232, 0.044], [0.15, 0.022], [0, 0.02]], loza, 0, 0, 0)); const a = malla(new THREE.TorusGeometry(0.222, 0.006, 8, 60), borde, 0, 0.042, 0); a.rotation.x = Math.PI / 2; p.add(a); const poner = (o, x, y, z, g = 0) => { o.position.set(x, y, z); o.rotation.y = g; p.add(o); return o; }; poner(pure(), -0.062, 0.018, -0.035); poner(hacerPollo(), 0.068, 0.060, 0.012, -0.5); poner(chicharos(), -0.012, 0.021, 0.098, 0.15); const poca = poner(porcionNina(), 0, 0.022, 0.02, -giro); poca.userData.nina = true; poca.visible = false; platos.add(p); return p; };
  plato(-0.70, -0.42); plato(0.02, -0.42, 0.4); plato(0.74, -0.42, -0.4); plato(-0.70, 0.42, 1.2);
  const agua = new THREE.MeshPhysicalMaterial({ color: '#f0a02c', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.86 }); const vidrio = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.26, side: THREE.DoubleSide });
  for (const [x, z] of [[-0.36, -0.30], [0.38, -0.30], [1.08, -0.30], [-0.36, 0.30]]) vasos.add(torno([[0, 0.01], [0.052, 0.01], [0.062, 0.15], [0, 0.15]], agua, x, MESA, z), torno([[0, 0.002], [0.057, 0.002], [0.074, 0.21]], vidrio, x, MESA, z));
  // fuente al centro y servilletas dobladas
  const fuente = new THREE.Group(); const servilletas = new THREE.Group(); g.add(fuente, servilletas); Object.assign(g.userData, { fuente, servilletas, platos, vasos });
  // cuatro bolillos con aire entre ellos: tres acostados y uno montado, cada uno con su corte a la vista
  const pan = (x, y, z, giro, vuelco = 0, ladeo = 0) => { const b = hacerPan(); b.position.set(x, y, z); b.rotation.set(vuelco, giro, ladeo, 'YXZ'); return b; };
  fuente.add(torno([[0, 0.02], [0.18, 0.02], [0.31, 0.10], [0.32, 0.12], [0.30, 0.12], [0.18, 0.05], [0, 0.05]], borde, 0.22, MESA, 0.22), pan(0.21, MESA + 0.100, 0.075, 0.10, 0.25), pan(0.10, MESA + 0.092, 0.262, 0.62, 0.35), pan(0.335, MESA + 0.094, 0.285, -0.52, 0.35), pan(0.225, MESA + 0.168, 0.185, -0.95, 0.30, 0.05));
  for (const [x, z, r] of [[0.36, 0.0, 0.25], [-0.42, 0.04, -0.2]]) { const s = caja(0.24, 0.014, 0.24, paño('#ffffff'), x, MESA + 0.008, z, 0.006); s.rotation.y = r; servilletas.add(s); }
  const cubiertos = new THREE.Group(); g.add(cubiertos); g.userData.cubiertos = cubiertos;
  for (const [x, z] of [[0.27, -0.42], [0.99, -0.42]]) { const t = tenedor(); t.position.set(x, MESA + 0.014, z); cubiertos.add(t); }
  return g;
}

/** Caída del mantel: una sola tela que rodea la mesa, con pliegues que nacen en el canto y se abren hacia abajo; en las esquinas la tela sobrante cuelga en cono. */
function caidaMantel(CX, W, D, cuadro) {
  const LARGO = 0.60; const NK = 22; const puntos = []; const lado = (x0, z0, x1, z1, nx, nz, n) => { for (let i = 0; i <= n; i += 1) puntos.push({ x: mez(x0, x1, i / n), z: mez(z0, z1, i / n), nx, nz, esq: 0 }); }; const esquina = (x, z, a0) => { for (let i = 1; i < 26; i += 1) { const a = a0 + (i / 26) * Math.PI / 2; puntos.push({ x, z, nx: Math.sin(a), nz: Math.cos(a), esq: Math.sin((i / 26) * Math.PI) }); } };
  const X0 = CX - W / 2; const X1 = CX + W / 2; const Z = D / 2; lado(X0, Z, X1, Z, 0, 1, 260); esquina(X1, Z, 0); lado(X1, Z, X1, -Z, 1, 0, 170); esquina(X1, -Z, Math.PI / 2); lado(X1, -Z, X0, -Z, 0, -1, 200); esquina(X0, -Z, Math.PI); lado(X0, -Z, X0, Z, -1, 0, 170); esquina(X0, Z, -Math.PI / 2); puntos.push({ ...puntos[0] });
  // pliegue: lomo redondo y valle angosto, cada uno con su ancho y su hondura
  const az = (i) => { const v = Math.sin(i * 41.7 + 8.3) * 7531.1; return v - Math.floor(v); }; const pliegue = (s) => { const f = s * 5.6 + 0.35 * Math.sin(s * 2.3) + 0.22 * Math.sin(s * 5.1 + 1); const i = Math.floor(f); const u = f - i; const amp = 0.45 + 0.75 * mez(az(i), az(i + 1), suave(u)); return amp * (Math.abs(Math.sin(Math.PI * u)) ** 0.62 - 0.55); };
  const pos = []; const uv = []; const col = []; const ind = []; let s = 0; let u = 0; const A = NK + 1;
  puntos.forEach((p, i) => { if (i) { const d = Math.hypot(p.x - puntos[i - 1].x, p.z - puntos[i - 1].z); u += d; s += d + (p.esq ? 0.012 : 0); } const h = pliegue(s);
    for (let j = 0; j <= NK; j += 1) { const k = j / NK; const abre = suave(k * 1.5) * (0.4 + 0.6 * k); const canto = 0.012 * Math.sin(Math.min(1, k * 9) * Math.PI / 2); const fuera = canto + 0.020 * k + 0.058 * abre * h * (1 - 0.6 * p.esq) + 0.085 * p.esq * k + 0.006 * Math.sin(k * 9 + s * 3) * k; const tx = -p.nz; const corre = 0.016 * abre * Math.sin(s * 9.3 + 1.2 * k); const y = MESA + 0.001 - LARGO * k * (1 + 0.05 * p.esq) + (k > 0.9 ? 0.008 * h : 0) - 0.004 * (1 - Math.cos(Math.min(1, k * 9) * Math.PI / 2)); pos.push(p.x + p.nx * fuera + tx * corre * (p.esq ? 0 : 1), y, p.z + p.nz * fuera + p.nx * corre * (p.esq ? 0 : 1)); uv.push(u * 2.4, -k * LARGO * 2.4); const c = mez(1, mez(0.60, 1.05, suave((h + 0.55) / 0.85)), abre); col.push(c, c * 0.985, c * 0.97); } });
  for (let i = 0; i < puntos.length - 1; i += 1) for (let j = 0; j < NK; j += 1) { const a = i * A + j; const b = a + A; ind.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(ind); geo.computeVertexNormals();
  const t = cuadro.clone(); t.needsUpdate = true; return malla(geo, mate('#ffffff', { map: t, vertexColors: true, roughness: 1, specularIntensity: 0.10, bumpMap: grano('tela', 9, 9), bumpScale: 0.5, side: THREE.DoubleSide }));
}

/** Silla con respaldo de barrotes; el asiento queda bajo quien se sienta. */
export function silla(x, z, giro = 0) { const g = new THREE.Group(); const m = madera('#8b5430'); g.position.set(x, 0, z); g.rotation.y = giro; g.add(caja(0.62, 0.07, 0.56, m, 0, 0.66, 0)); for (const s of [-1, 1]) g.add(tubo([V3(s * 0.29, 0, -0.27), V3(s * 0.29, 0.7, -0.27), V3(s * 0.31, 1.72, -0.36)], [0.032, 0.034, 0.028], m, 20, 12), cilindro(0.028, 0.026, 0.66, m, s * 0.27, 0.33, 0.24)); g.add(caja(0.70, 0.15, 0.05, m, 0, 1.68, -0.355, 0.03)); for (const s of [-1, 0, 1]) g.add(tubo([V3(s * 0.15, 0.7, -0.28), V3(s * 0.155, 1.64, -0.35)], [0.018, 0.018], m, 10, 10)); return g; }

/** Tenedor en reposo sobre la mesa, para verlo de cerca: mango, cuello y cuatro dientes rectos e iguales hacia +Z. */
export function tenedorDeMesa() {
  const g = new THREE.Group(); const me = metal(); const mango = tubo([V3(0, 0.004, -0.25), V3(0, 0.004, -0.12), V3(0, 0.007, 0.02), V3(0, 0.006, 0.075)], [0.013, 0.010, 0.006, 0.007], me, 24, 14); g.add(mango, bola(1, me, 0, 0.006, 0.098)); g.children[1].scale.set(0.0285, 0.0045, 0.034);
  for (const x of [-0.0225, -0.0075, 0.0075, 0.0225]) g.add(tubo([V3(x, 0.006, 0.100), V3(x, 0.006, 0.150), V3(x, 0.006, 0.208), V3(x, 0.006, 0.216)], [0.0046, 0.0044, 0.0036, 0.0016], me, 14, 10)); return g;
}
/** Tenedor: el origen es donde lo sujetan los dedos; los dientes van hacia +Z. */
export function tenedor() { const g = new THREE.Group(); const me = metal(); g.add(tubo([V3(0, 0, -0.17), V3(0, 0, 0.09)], [0.010, 0.006], me, 14, 10), bola(0.02, me, 0, 0.001, 0.105, 0.95, 0.24, 1.35)); for (const x of [-0.0165, -0.0055, 0.0055, 0.0165]) g.add(tubo([V3(x * 0.75, 0.001, 0.110), V3(x, 0.0, 0.135), V3(x, 0.006, 0.215)], [0.0040, 0.0040, 0.0018], me, 10, 8)); return g; }

/** Lo que se ve al mirar hacia la cámara: pared del fondo contrario y de la izquierda, con puerta y trinchador. Solo para contraplanos. */
export function contraplano() {
  const g = new THREE.Group(); const papel = lienzo(256, 256, (c) => { c.fillStyle = '#5f9187'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#6b9d92'; for (let i = 0; i < 4; i += 1) c.fillRect(i * 64, 0, 30, 256); }); papel.wrapS = papel.wrapT = THREE.RepeatWrapping; papel.repeat.set(4, 2);
  const blanco = mate('#f3ead9', { roughness: 0.7 }); const m = madera('#7a4a2a'); const pared = (L, x, z, giro) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = giro; p.add(caja(L, 7, 0.2, mate('#ffffff', { map: papel, roughness: 0.95 }), 0, 3.5, -0.1, 0.02), caja(L, 1.5, 0.08, blanco, 0, 0.75, 0.02, 0.03), caja(L, 0.1, 0.16, blanco, 0, 1.54, 0.04, 0.03)); g.add(p); return p; };
  const f = pared(11, 0, 3.4, Math.PI); const l = pared(8, -4.6, 0.2, Math.PI / 2);
  l.add(caja(1.5, 3.5, 0.12, blanco, -0.9, 1.75, 0.10, 0.03), caja(1.24, 3.26, 0.10, m, -0.9, 1.65, 0.16, 0.02), bola(0.05, metal(), -0.42, 1.6, 0.26));
  const t = new THREE.Group(); t.position.set(-1.9, 0, 0.42); f.add(t); t.add(caja(1.9, 1.35, 0.6, m, 0, 0.72, 0, 0.03), caja(1.9, 1.7, 0.34, m, 0, 2.3, -0.1, 0.03)); for (const y of [1.75, 2.4]) for (let i = 0; i < 4; i += 1) { const p = cilindro(0.19, 0.19, 0.025, mate(i % 2 ? '#fdfbf6' : '#2d6fa3', { roughness: 0.25, clearcoat: 0.8 }), -0.66 + i * 0.44, y + 0.12, 0.10); p.rotation.x = Math.PI / 2 - 0.15; t.add(p); }
  g.traverse((o) => { o.castShadow = false; }); return g;
}
