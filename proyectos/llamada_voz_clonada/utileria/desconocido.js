// El que llama: sudadera gris con capucha, cara en sombra de la nariz hacia arriba y tenis blancos de cordones verde limón.
import * as THREE from 'three';
import { V3, lim, mez, suave, gauss, mate, malla, tubo, lienzo } from './malla.js';
import { arrugar } from './ropa.js';
import { superficie } from './tela_plana.js';
import { crear } from './elenco.js';

const GRIS = '#858a90'; const azar = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
let vetas = null;
/** Felpa jaspeada de sudadera: hebras cortas claras y oscuras. Es lo que dice «algodón» y no «maniquí». */
export function felpa(color = GRIS, rx = 5, ry = 3, o = {}) {
  vetas ||= lienzo(512, 512, (c) => { c.fillStyle = '#cfcfcf'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i += 1) { const a = azar(i); const x = 512 * azar(i + 9000); const y = 512 * azar(i + 17000); const g = (azar(i + 25000) - 0.5) * 1.5; const l = 5 + 11 * a; c.strokeStyle = i % 5 < 2 ? 'rgba(255,255,255,.34)' : 'rgba(58,62,70,.25)'; c.lineWidth = 1 + 1.3 * azar(i + 31000); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l * Math.sin(g), y + l * Math.cos(g)); c.stroke(); } });
  const t = (srgb) => { const q = vetas.clone(); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.repeat.set(rx, ry); q.anisotropy = 8; q.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; q.needsUpdate = true; return q; };
  return mate(new THREE.Color(color).multiplyScalar(1.42), { roughness: 1, specularIntensity: 0.10, map: t(true), bumpMap: t(false), bumpScale: 0.5, ...o });
}
const PI = Math.PI;
/** Borde de la capucha: cae más de un lado, ondula y hace pico en la costura de arriba. a: de -PI a PI, 0 arriba. */
const borde = (a) => { const c = Math.cos(a); const s = Math.sin(a); const k = 1 + 0.026 * Math.sin(3 * a + 0.8) + 0.016 * Math.sin(5 * a - 1.1) + 0.008 * Math.sin(11 * a + 2); const pico = gauss(a, 0.20);
  return V3(0.322 * s * (1 - 0.12 * lim(-c)) * k, (c > 0 ? 0.385 : 0.525) * c * k + 0.034 * pico, (c > 0 ? mez(0.270, 0.400, suave(c)) : mez(0.270, 0.205, suave(-c))) + 0.014 * Math.sin(4 * a + 0.5) + 0.008 * Math.sin(9 * a) + 0.018 * pico); };
const silueta = (a) => { const c = Math.cos(a); const s = Math.sin(a); const k = 1 + 0.018 * Math.sin(2 * a + 0.6) + 0.012 * Math.sin(5 * a + 1); return V3(0.470 * s * k, (c > 0 ? 0.530 : 0.590) * c * k + 0.040 * gauss(a, 0.30), 0.02 + 0.05 * c); };
/** Tela de la capucha. u: 0 vuelta de adentro, 1 borde, 2 frente, 3 silueta, 4 atrás, 5 nuca. */
const guia = (a) => { const b = borde(a); const f = silueta(a); const m = b.clone().lerp(f, 0.52); m.z = mez(b.z, f.z, 0.36); const at = f.clone().multiplyScalar(0.84); at.z = -0.30; return new THREE.CatmullRomCurve3([V3(b.x * 1.05, b.y * 1.04, b.z - 0.055), b, m, f, at, V3(0, -0.06, -0.47)], false, 'catmullrom', 0.5); };
/** Pliegues: cortinas que bajan por los lados hasta el cuello, frunces cortos junto al borde y la costura hundida de arriba. */
const pliegues = (a, u) => { const c = Math.cos(a); const s = Math.sin(a); const bajo = suave((0.62 - c) / 1.1); const zona = (1 - 0.7 * suave((-c - 0.62) / 0.30)) * suave((u - 1.42) / 0.30) * (1 - suave((u - 3.9) / 0.9)); const f = u * 6.6 + 1.3 * Math.sin(2 * a + 0.5) + 0.9 * s + 0.5 * Math.sin(5 * a); const lomo = (0.5 + 0.5 * Math.sin(f)) ** 1.5 - 0.42;
  return zona * (0.052 * bajo * lomo + 0.020 * (1 - bajo) * Math.sin(u * 4.2 + 5.5 * Math.abs(a) + 0.8 * s)) + 0.007 * Math.sin(a * 19 + 2 * Math.sin(a * 4)) * gauss(u - 1.55, 0.30) - 0.012 * gauss(u - 1.40, 0.055) - 0.013 * gauss(a, 0.028) * suave((u - 1.4) / 0.2) * (1 - suave((u - 4.4) / 0.5)); };
/** tope: ángulo donde acaba la tela por abajo (PI: cerrada bajo la barbilla). dobla(p): deforma cada punto (la gorra que la aplasta). */
export function capucha({ tope = PI, dobla = (p) => p } = {}) {
  const g = new THREE.Group(); const NA = 280; const NU = 150; const G = Array.from({ length: NA + 1 }, (_, i) => guia(((i / NA) * 2 - 1) * tope)); const centro = V3(0, 0, -0.06);
  const P = (i, u, d = 0) => { const a = ((i / NA) * 2 - 1) * tope; const q = G[i].getPoint(lim(u / 5)); const n = q.clone().sub(centro).normalize(); return dobla(q.addScaledVector(n, pliegues(a, u) + d), u); };
  g.add(superficie(NA, NU, (q, w) => P(Math.round(q * NA), w * 5), felpa(GRIS, 15, 9, { side: THREE.DoubleSide, vertexColors: true }), (q, w) => { const a = (q * 2 - 1) * tope; const u = w * 5; return lim(mez(0.35, 1, suave(u / 0.9)) * (1 + 7 * Math.min(0, pliegues(a, u))), 0.35, 1); }));
  g.add(superficie(120, 40, (q, w) => { const c = G[Math.round(q * NA)]; return dobla(c.getPoint(lim((0.55 + w * 4.45) / 5)), 0.55 + w * 4.45).sub(centro).multiplyScalar(0.925).add(centro); }, mate('#3b3f46', { roughness: 1, specularIntensity: 0, side: THREE.DoubleSide })));
  const hilo = mate('#5f646b', { roughness: 1, specularIntensity: 0.1 }); for (let i = 3; i < NA - 3; i += 5) { const l = tubo([P(i, 1.40, 0.003), P(i + 1, 1.40, 0.005), P(i + 3, 1.40, 0.003)], [0.0028, 0.0028], hilo, 5, 5); l.castShadow = false; g.add(l); }
  return g;
}
/** La tela de la capucha amontonada en el cuello, abierta al frente, y los dos cordones que caen por su peso. */
function cuello(F) {
  const g = new THREE.Group(); const C = F.cuello; const perfil = new THREE.CatmullRomCurve3([[0.118, -0.03], [0.150, 0.030], [0.198, 0.036], [0.238, -0.006], [0.262, -0.055], [0.250, -0.100]].map(([x, y]) => V3(x, y, 0)));
  g.add(superficie(160, 50, (q, v) => { const b = q * 2 * PI - PI; const f = Math.max(0, Math.cos(b)); const p = perfil.getPoint(v); const vivo = Math.sin(PI * v); const pl = 0.020 * vivo * Math.sin(v * 13 + 1.5 * Math.sin(b + 0.4) + 0.9 * Math.sin(2 * b)); const r = p.x + pl + 0.010 * vivo * Math.sin(3 * b + 1) - 0.030 * gauss(b, 0.075) * vivo; return [Math.sin(b) * r, C + p.y - 0.050 * f ** 3 * (1 - 0.5 * v) + 0.010 * Math.sin(3 * b + 0.6) * v + 0.5 * pl, Math.cos(b) * r * mez(0.94, 0.84, v)]; }, felpa(GRIS, 12, 2, { side: THREE.DoubleSide })));
  const co = new THREE.Group(); const c = mate('#e4e3dd', { roughness: 1, specularIntensity: 0.1 }); const punta = mate('#4a4f57', { roughness: 0.5 }); const ojal = new THREE.MeshStandardMaterial({ color: '#8f969e', metalness: 0.7, roughness: 0.4 });
  for (const [s, l, d] of [[-1, 0.235, 0.010], [1, 0.175, -0.012]]) { const y = C - 0.040; const x = s * 0.074; const pts = [V3(x * 0.92, y, 0.196), V3(x, y - 0.018, 0.224), V3(x * 1.05 + d, y - l * 0.38, 0.250), V3(x * 1.02 - d, y - l * 0.75, 0.256), V3(x * 1.12, y - l, 0.254)]; co.add(tubo(pts, [0.0068, 0.0068], c, 40, 10), tubo([pts[4].clone().add(V3(0, 0.006, 0)), pts[4].clone().add(V3(s * 0.002, -0.026, 0))], [0.0078, 0.0070], punta, 8, 10)); const o = malla(new THREE.TorusGeometry(0.012, 0.0036, 8, 20), ojal, x * 0.92, y + 0.002, 0.206); o.rotation.x = -0.5; co.add(o); }
  g.add(co); g.cordones = co; return g;
}
/** Capucha para llevar bajo un saco: abierta por debajo, sus dos puntas bajan y se meten en el escote en vez de cerrar bajo la barbilla. */
export const capuchaAbierta = () => capucha({ tope: 2.58, dobla: (q) => { const k = suave((-q.y - 0.28) / 0.16); q.y -= 0.14 * k; q.z -= 0.058 * k * k * suave(q.z / 0.15); q.x *= 1 + 0.06 * k + 0.16 * k * k; return q; } });
/** Forro por detrás de la nuca: sin él se veía el fondo. Va en el torso, no en el saco: con él volaba a la vista. */
export const forroNuca = (F) => superficie(40, 4, (u, v) => { const a = mez(1.7, 2 * PI - 1.7, u); return V3(Math.sin(a) * 0.215, mez(F.cuello - 0.08, F.cuello + 0.14, v), Math.cos(a) * 0.19); }, mate('#3b3f46', { roughness: 1, specularIntensity: 0, side: THREE.DoubleSide }));
/** La misma sudadera con el cierre abierto: dos orillas grises con dobladillo que bajan de la costura de la capucha y se pierden tras las
 *  solapas. abre(y): medio ángulo por donde asoma; tapa: alto de la costura. */
export function orillasSudadera(p, abre, tapa) {
  const g = new THREE.Group(); const F = p.ficha;
  const tira = felpa(GRIS, 1, 4, { side: THREE.DoubleSide }); const rib = felpa('#777c82', 1, 8); const hilo = mate('#5f646b', { roughness: 1 });
  for (const s of [-1, 1]) {
    const B = (u, v, d = 0) => { const y = mez(0.20, tapa, v); const a0 = abre(y); const a = a0 + mez(-0.17 * suave((a0 - 0.12) / 0.40), 0.14, u) + 0.12 * suave((y - 0.79) / 0.07); const r = Math.max(p.rTorso(Math.min(y, F.cuello - 0.01)) + mez(0.016, 0.040, suave((y - 0.29) / 0.16)) /* abajo se hunde: la corbata pasa por delante */, y > 0.7 ? 0.238 : 0) + d; /* arriba sube recta y se pierde detrás de la capucha */ return V3(s * Math.sin(a) * r, y, Math.cos(a) * r * F.hondo); };
    g.add(superficie(12, 60, (u, v) => B(u, v), tira));
    const canto = [...[0.02, 0.2, 0.4, 0.6, 0.8, 0.99].map((v) => B(0, v, 0.003))]; g.add(tubo(canto, [0.0095, 0.0095], rib, 120, 12));
    for (let i = 0; i < 26; i += 1) { const v = 0.34 + i * 0.022; const l = tubo([B(0.34, v, 0.002), B(0.34, v + 0.012, 0.002)], [0.0019, 0.0019], hilo, 3, 5); l.castShadow = false; g.add(l); }
  }
  return g;
}
/** Arrugas del cuerpo: tela que se ahueca sobre el elástico y tirones desde la axila. */
const cuerpo = (y, a) => { const l = Math.abs(Math.sin(a)); return 0.010 * gauss(y - 0.11, 0.05) + 0.0085 * gauss(y - 0.20, 0.13) * Math.sin(y * 44 + 2.6 * Math.sin(a * 2 + 0.6) + 1.2 * Math.sin(a * 5)) + 0.0090 * gauss(y - 0.58, 0.16) * (0.65 - 0.45 * l) * Math.sin(y * 30 - Math.abs(a) * 5.5 + 0.7 * Math.sign(a)) + 0.0050 * gauss(y - 0.42, 0.16) * Math.sin(a * 6 + y * 9); };
/** Bolsillo de canguro: parche cosido, con las dos bocas en diagonal ribeteadas y su sombra. */
function bolsillo(p) {
  const g = new THREE.Group(); const k = p.ficha.hondo; const medio = (v) => mez(0.80, 0.50, suave((v - 0.18) / 0.72)); const P = (u, v, d = 0) => { const y = mez(0.045, 0.31, v); const a = u * medio(v); const e = Math.max(Math.abs(u) ** 14, v ** 16); const r = p.rTorso(y) + cuerpo(y, a) + mez(0.010 + 0.006 * Math.sin(PI * v) * u * u, -0.002, e) + d; return V3(Math.sin(a) * r, y, Math.cos(a) * r * k); };
  g.add(superficie(48, 24, (a, v) => P(a * 2 - 1, v), felpa(GRIS, 5, 3, { side: THREE.DoubleSide }))); const hilo = mate('#5f646b', { roughness: 1 }); const fila = (fn, n) => { for (let i = 0; i < n; i += 1) { const l = tubo([fn((i + 0.15) / n), fn((i + 0.65) / n)], [0.0022, 0.0022], hilo, 3, 5); l.castShadow = false; g.add(l); } };
  for (const s of [-1, 1]) { g.add(tubo([0.20, 0.35, 0.5, 0.65, 0.8, 0.92].map((v) => P(s * 0.99, v, 0.006)), [0.0075, 0.0075], felpa('#777c82', 2, 1), 40, 10)); fila((q) => P(s * 0.90, mez(0.20, 0.92, q), 0.002), 18); } fila((q) => P(mez(-0.92, 0.92, q), 0.94, 0.003), 26); return g;
}
export function crearDesconocido() {
  const p = crear('desconocido', 'sudadera'); p.capucha = capucha(); p.cabeza.add(p.capucha); { const cu = cuello(p.ficha); p.torso.add(cu); p.cordones = cu.cordones; p.cuelloTela = cu; }
  { const de = (m, rx, ry) => { m.material = felpa(GRIS, rx, ry); }; const lat = p.torso.children.find((m) => m.isMesh && m.geometry.type === 'LatheGeometry'); arrugar(lat.geometry, cuerpo, 72); de(lat, 11, 7); for (const b of p.brazos) de(b.manga, 6, 4); } /* los cordones se guardan bajo la camisa del disfraz */ p.bolsillo = bolsillo(p); p.torso.add(p.bolsillo);
  // sombra de la nariz hacia arriba: pintada en la piel, para que ninguna luz le descubra los ojos
  for (const o of p.ojos) { o.g.visible = false; o.ceja.visible = false; }
  p.cabeza.children.filter((m) => m.isMesh && m.geometry.attributes.color).slice(0, 1).forEach((m) => { const q = m.geometry.attributes; for (let i = 0; i < q.position.count; i += 1) { const y = q.position.getY(i); const x = Math.abs(q.position.getX(i)); const k = mez(0.085, 1, suave((0.045 - y - 0.10 * x) / 0.36) ** 1.5); q.color.setXYZ(i, q.color.getX(i) * k, q.color.getY(i) * k, q.color.getZ(i) * k); } q.color.needsUpdate = true; m.material.sheen = 0; m.material.specularIntensity = 0; m.material.roughness = 1; });
  p.cabeza.children.filter((m) => m.isMesh && m.geometry.type === 'SphereGeometry' && !m.geometry.attributes.color).forEach((m) => { m.material = mate('#4d382b', { roughness: 1, specularIntensity: 0.05 }); if (Math.abs(m.position.x) > 0.2) m.visible = false; }); // nariz en sombra; las orejas van dentro de la capucha
  return p;
}
