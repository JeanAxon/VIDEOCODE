// Materiales y prendas: tela de camisa, puños, cuello, tapeta, pantalón, zapatos y lazo. Nada de aquí mueve huesos ni manos.
import * as THREE from 'three';
import { V3, mez, lim, suave, gauss, mate, malla, tubo, crearTubo, grano, lienzo } from './malla.js';

const azar = (i) => { const s = Math.sin(i * 91.7 + 47.3) * 24634.6345; return s - Math.floor(s); };
let trama = null;
/** Tejido liso: hilos que pasan por encima y por debajo. Con mipmaps, de lejos queda un tono parejo (no hace muaré). */
function tramaTela() {
  if (trama) return trama; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y += 1) for (let x = 0; x < 256; x += 1) { const i = x >> 3; const j = y >> 3; const u = ((x & 7) + 0.5) / 8; const v = ((y & 7) + 0.5) / 8; const urd = (i + j) % 2 === 0; const lomo = Math.sin(Math.PI * (urd ? u : v)) ** 0.6; const punta = Math.sin(Math.PI * (urd ? v : u)) ** 0.35; const hilo = urd ? azar(i) : azar(j + 77); const n = 196 + 46 * lomo * punta + 9 * (hilo - 0.5); const k = (x + y * 256) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = n; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); trama = c; return c;
}
const repetir = (srgb, rx, ry) => { const t = new THREE.CanvasTexture(tramaTela()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const algodon = (color, k, blanco = 0.035) => new THREE.Color(color).lerp(new THREE.Color('#ffffff'), blanco).multiplyScalar(k);
/** Algodón mate: sin barniz ni borde claro, que era lo que lo hacía parecer plástico. rx, ry: repeticiones de la trama. */
export const tela = (color, { rx = 8, ry = 5, claro = 1.30, blanco = 0.035, ...o } = {}) => mate(algodon(color, claro, blanco), { roughness: 1, specularIntensity: 0.18, map: repetir(true, rx * 2, ry * 2), bumpMap: repetir(false, rx * 2, ry * 2), bumpScale: 0.6, ...o });

/** Desplaza una superficie de torno hacia fuera con fn(y, ángulo) y suaviza la costura. Ángulo 0 = frente. */
export function arrugar(geo, fn, columnas) {
  const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const r = Math.hypot(x, z); if (r < 1e-4) continue; const k = (r + fn(y, Math.atan2(x, z), r)) / r; p.setX(i, x * k); p.setZ(i, z * k); }
  geo.computeVertexNormals(); const n = geo.attributes.normal; const filas = p.count / (columnas + 1);
  for (let j = 0; j < filas; j += 1) { const a = j; const b = columnas * filas + j; const v = V3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return geo;
}
/** Arrugas del cuerpo de la camisa o del vestido: cintura y tirones desde la axila; el frente queda liso para los botones. */
export const arrugasTorso = (alto, fuerza = 1) => (y, a) => {
  const lado = Math.abs(Math.sin(a)); const frente = 1 - gauss(a, 0.42); const s = Math.sign(a) || 1;
  return fuerza * frente * (0.0060 * gauss(y - alto * 0.20, alto * 0.16) * Math.sin((y / alto) * 34 + 2.4 * Math.sin(a * 2 + 0.6)) * (0.35 + 0.65 * lado) + 0.0055 * gauss(y - alto * 0.66, alto * 0.16) * Math.sin((y / alto) * 26 - s * a * 5.2) * lado);
};

/** Banda de tela hueca con grosor. radio(k, a): k de 0 (atrás) a 1 (borde). El eje es +Y y el borde queda en y = 0. */
function banda({ largo, radio, grueso, n = 96, ry = 0.005 }) {
  const perfil = []; const col = []; for (let i = 0; i <= 8; i += 1) perfil.push([i / 8, 0, 0]); for (let i = 1; i <= 7; i += 1) { const q = (i / 7) * Math.PI; perfil.push([1, Math.sin(q) * ry, (1 - Math.cos(q)) / 2]); } for (let i = 1; i <= 4; i += 1) perfil.push([1 - i / 4 * 0.9, 0, 1]);
  const m = perfil.length; const pos = []; const uv = []; const ind = [];
  for (let j = 0; j <= n; j += 1) { const a = (j / n) * Math.PI * 2; perfil.forEach(([k, sube, d], i) => { const r = radio(k, a % (Math.PI * 2)) - grueso * d; pos.push(Math.sin(a) * r, -largo * (1 - k) + sube, Math.cos(a) * r); uv.push(j / n, k * 0.8 + sube * 0.5); const s = mez(1, 0.42, d * mez(1, 0.35, k)); col.push(s, s, s); }); }
  for (let j = 0; j < n; j += 1) for (let i = 0; i < m - 1; i += 1) { const a = j * m + i; const b = a + m; ind.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ind); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i < m; i += 1) { const b = n * m + i; const v = V3(N.getX(i) + N.getX(b), N.getY(i) + N.getY(b), N.getZ(i) + N.getZ(b)).normalize(); N.setXYZ(i, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
  return g;
}
/** Canalé: cordones largos y parejos, con el fondo del surco más oscuro. */
const canale = (geo, n) => { const p = geo.attributes.position; const c = geo.attributes.color.array; for (let i = 0; i < p.count; i += 1) { const a = Math.atan2(p.getX(i), p.getZ(i)); const v = mez(0.50, 1.04, suave(0.62 + 0.62 * Math.cos(a * n))); for (let q = 0; q < 3; q += 1) c[i * 3 + q] *= v; } return geo; };
/** Hebra del canalé: pelusa fina a lo largo del cordón. Sin puntos en V: cruzados con el surco parecían cuentas. */
let hebra = null; const hebras = (n) => { hebra ||= lienzo(128, 256, (g, W, H) => { g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, W, H); for (let i = 0; i < 420; i += 1) { const x = W * azar(i); const y = H * azar(i + 500); const l = 10 + 26 * azar(i + 900); g.strokeStyle = i % 2 ? 'rgba(255,255,255,.20)' : 'rgba(70,70,70,.13)'; g.lineWidth = 1 + azar(i + 60); for (const d of [0, -H]) { g.beginPath(); g.moveTo(x, y + d); g.lineTo(x + 5 * (azar(i + 33) - 0.5), y + l + d); g.stroke(); } } }); const q = hebra.clone(); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.repeat.set(n / 5, 1); q.anisotropy = 8; q.needsUpdate = true; return q; };
const lana = (color, n) => { const t = hebras(n); return mate(new THREE.Color(color).multiplyScalar(1.12), { roughness: 1, specularIntensity: 0.10, map: t, bumpMap: t, bumpScale: 0.5, vertexColors: true, sheen: 0.35, sheenRoughness: 0.8, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.5) }); };

export const boton = (r, color = '#7a4d1c') => { const g = new THREE.Group(); const m = mate(color, { roughness: 0.45 }); const d = malla(new THREE.CylinderGeometry(r, r, r * 0.35, 24), m); d.rotation.x = Math.PI / 2; const a = malla(new THREE.TorusGeometry(r * 0.86, r * 0.16, 8, 26), m, 0, 0, r * 0.16); g.add(d, a); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r * 0.13, 10), new THREE.MeshBasicMaterial({ color: '#2b170a' })); h.position.set(x * r * 0.27, y * r * 0.27, r * 0.182); g.add(h); } return g; };

/** Puño de camisa: solapa que monta sobre sí misma, dos pespuntes y un botón. */
export function puñoCamisa(color, R) {
  const g = new THREE.Group(); const largo = 0.072; const monta = 0.0048; const radio = (k, a) => R * 1.44 + monta * (a / (Math.PI * 2)) - 0.0016 * Math.sin(k * Math.PI) + 0.0012 * Math.sin(a * 3 + 1);
  const mapa = lienzo(1024, 256, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.globalAlpha = 0.55; const p = c.createPattern(tramaTela(), 'repeat'); p.setTransform(new DOMMatrix().scale(0.75)); c.fillStyle = p; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.strokeStyle = 'rgba(0,30,24,.42)'; c.lineWidth = 2.6; c.setLineDash([9, 6]); for (const y of [0.13, 0.72]) { c.beginPath(); c.moveTo(0, H * (1 - y)); c.lineTo(W, H * (1 - y)); c.stroke(); } c.beginPath(); c.moveTo(W - 22, 0); c.lineTo(W - 22, H); c.stroke(); });
  g.add(malla(banda({ largo, radio, grueso: 0.0045, n: 97 }), mate(algodon(color, 1.10), { vertexColors: true, roughness: 1, specularIntensity: 0.18, map: mapa, side: THREE.DoubleSide })));
  const b = boton(0.0088, '#efe3cb'); const a = -0.30; const r = radio(0.5, Math.PI * 2 + a) + 0.0015; b.position.set(Math.sin(a) * r, -largo * 0.52, Math.cos(a) * r); b.rotation.y = a; g.add(b); return g;
}
/** Puño tejido: canalé con borde blando, algo más ceñido que la manga. */
export const puñoTejido = (color, R) => { const n = 26; const g = new THREE.Group(); g.add(malla(canale(banda({ largo: 0.085, grueso: 0.009, n: n * 8, ry: 0.0065, radio: (k, a) => R * (1.44 + 0.05 * Math.cos(k * 5.2)) + 0.0022 * Math.cos(a * n) }), n), lana(color, n))); return g; };
/** Cuello tejido: tira de canalé de pie, algo más cerrada arriba, con el borde vuelto. */
export const cuelloTejido = (color, r, alto = 0.062) => { const n = 46; const g = new THREE.Group(); const m = malla(canale(banda({ largo: alto, grueso: 0.013, n: n * 8, ry: 0.009, radio: (k, a) => r * mez(1.13, 1.0, suave(k)) + 0.005 * Math.sin(k * Math.PI) + 0.0022 * Math.cos(a * n) }), n), lana(color, n)); g.add(m); return g; };
/** Bajo del suéter (canalé) o de la camisa (recto con pespunte), con el ancho del cuerpo. */
export function bajo(tejida, color, rDe, alto) {
  const g = new THREE.Group(); if (tejida) { const n = 62; g.add(malla(canale(banda({ largo: 0.105, grueso: 0.012, n: n * 6, ry: 0.008, radio: (k, a) => mez(rDe(0.05) * 1.006, rDe(0.05) * 0.965, k) + 0.0022 * Math.cos(a * n) }), n), lana(color, n))); g.position.y = -0.052; g.rotation.x = Math.PI; return g; }
  const mapa = lienzo(1024, 128, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(0,30,24,.34)'; c.lineWidth = 3; c.setLineDash([7, 5]); c.beginPath(); c.moveTo(0, H * 0.33); c.lineTo(W, H * 0.33); c.stroke(); }); const ondas = arrugasTorso(alto);
  g.add(malla(banda({ largo: 0.13, grueso: 0.006, n: 128, ry: 0.003, radio: (k, a) => rDe(0.06) * mez(0.992, 1.025, k) + 0.005 * k * Math.sin(a * 7 + 1) + ondas(0.06, Math.PI - a) * (1 - k) }), mate(algodon(color, 0.92), { vertexColors: true, roughness: 1, specularIntensity: 0.18, map: mapa, side: THREE.DoubleSide }))); g.position.y = -0.068; g.rotation.x = Math.PI; return g;
}

/** Cuello de camisa: hoja plana doblada que descansa sobre los hombros y termina en dos puntas. */
export function cuelloCamisa(F, mat, color) {
  const T = F.torso; const alturaEn = (r) => { for (let i = T.length - 1; i > 0; i -= 1) { const [r1, y1] = T[i]; const [r0, y0] = T[i - 1]; if (r <= r0 && r >= r1) return mez(y1, y0, (r - r1) / (r0 - r1)); } return r < T.at(-1)[0] ? T.at(-1)[1] : F.cuello - 0.2; };
  const rn = F.rCuello * 1.16; const e = F.cuello / 0.86; const N = 110; const M = 18; const a0 = 0.13; const g = new THREE.Group(); const borde = [[], []];
  const P = (q, v, d) => { // q: 0 = frente izquierdo … 1 = frente derecho, dando la vuelta por la nuca
    const lejos = Math.min(q, 1 - q) * 2; const s = q < 0.5 ? 1 : -1; const punta = suave(1 - lejos / 0.36); const angA = mez(a0, Math.PI, lejos); const ang = s * mez(angA, angA + 0.24 * punta, v); const rho = mez(rn, (0.172 + 0.092 * punta) * e, v); const base = alturaEn(rho); const alto = mez(F.cuello + 0.036 * e + 0.008 * lejos, base + 0.010, suave(v ** 0.75)); const vuelta = Math.sin(Math.PI * lim(v / 0.42)); const onda = suave((v - 0.35) / 0.5) * (0.0045 * Math.sin(lejos * 15 + (q < 0.5 ? 0 : 1.1)) + 0.0050 * punta * v); /* la tela da la vuelta blanda arriba y abajo no queda tiesa */ const y = Math.max(alto, base + 0.007) + 0.010 * e * vuelta + onda; return [Math.sin(ang) * (rho + 0.006 * e * vuelta + d), y + d * 0.7, Math.cos(ang) * (rho * mez(1, F.hondo, v) + 0.006 * e * vuelta + d)];
  };
  // misma trama de la camisa, con pespunte a medio dedo del borde y la sombra de la vuelta
  const mapa = lienzo(2048, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.globalAlpha = 0.6; const p = c.createPattern(tramaTela(), 'repeat'); p.setTransform(new DOMMatrix().scale(0.7)); c.fillStyle = p; c.fillRect(0, 0, w, h); c.globalAlpha = 1; const f = c.createLinearGradient(0, h, 0, 0); f.addColorStop(0, 'rgba(0,40,32,.26)'); f.addColorStop(0.22, 'rgba(0,40,32,0)'); f.addColorStop(1, 'rgba(0,40,32,0)'); c.fillStyle = f; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,30,24,.50)'; c.lineWidth = 3; c.setLineDash([12, 8]); c.strokeRect(20, 34, w - 40, h * 2); });
  const pos = []; const uv = []; const ind = []; const W = M + 1; for (const cara of [0, 1]) for (let i = 0; i <= N; i += 1) for (let j = 0; j <= M; j += 1) { const q = P(i / N, j / M, cara ? 0.0034 : 0); pos.push(...q); uv.push(i / N, j / M); if (cara && j === M) borde[0].push(V3(...P(i / N, 1, 0.0017))); }
  const D = (N + 1) * W; for (let i = 0; i < N; i += 1) for (let j = 0; j < M; j += 1) { const a = i * W + j; const b = a + W; ind.push(D + a, D + a + 1, D + b, D + b, D + a + 1, D + b + 1, a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind); geo.computeVertexNormals(); g.add(malla(geo, mate(algodon(color, 1.22), { roughness: 1, specularIntensity: 0.18, map: mapa, bumpMap: mapa, bumpScale: 0.5, side: THREE.DoubleSide })));
  // canto cosido: cierra el borde y las dos puntas
  const frente = (q) => Array.from({ length: 7 }, (_, j) => V3(...P(q, j / 6, 0.0017))); g.add(tubo([...frente(0), ...borde[0].filter((_, i) => i % 3 === 0 && i > 0 && i < N), ...frente(1).reverse()], [0.0022, 0.0022], mat, 260, 8)); return g;
}
/** Tapeta: tira plana con pespunte a cada lado, pegada al frente. */
export function tapeta(color, zEn, y0, y1, medio = 0.021) {
  const n = 40; const xs = [[-1.02, -0.004], [-1, 0.0050], [-0.5, 0.0060], [0.5, 0.0060], [1, 0.0050], [1.02, -0.004]]; const pos = []; const uv = []; const ind = []; for (let i = 0; i <= n; i += 1) { const y = mez(y0, y1, i / n); xs.forEach(([x, d]) => { pos.push(x * medio, y, zEn(x * medio, y) + d); uv.push(x * 0.49 + 0.5, i / n); }); } for (let i = 0; i < n; i += 1) for (let j = 0; j < 5; j += 1) { const a = i * 6 + j; const b = a + 6; ind.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind); geo.computeVertexNormals();
  return malla(geo, mate(algodon(color, 0.92), { roughness: 1, specularIntensity: 0.18, side: THREE.DoubleSide, map: lienzo(64, 1024, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 1024); c.strokeStyle = 'rgba(0,30,24,.40)'; c.lineWidth = 3; c.setLineDash([11, 8]); for (const x of [10, 54]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1024); c.stroke(); } }) }));
}

/** Pliegues de una manga: se juntan en la cara interior del codo según cuánto se dobla. `dentro`: hacia dónde mira ese pliegue. */
export const pliegueManga = (dentro, dobla, fuerza = 1) => (u, d) => { const c = d.x * dentro.x + d.y * dentro.y + d.z * dentro.z; return fuerza * (gauss(u - 0.6, 0.15) * (0.0015 + 0.0085 * dobla) * Math.sin((u - 0.6) * 62 + 1.5 * d.x) * lim(0.45 + 0.55 * c) + 0.0030 * gauss(u - 0.30, 0.2) * Math.sin(u * 30 + 3.2 * d.x + 2.4 * d.y) + 0.0030 * gauss(u - 0.93, 0.07) * Math.sin(u * 74 + 2.2 * d.z + 1.4 * d.x)); };
/** Caída del pantalón: raya planchada, rodilla, corva arrugada y quiebre del bajo sobre el zapato. */
export const caidaPantalon = (frente) => (u, d) => { const c = d.x * frente.x + d.y * frente.y + d.z * frente.z; const f = Math.max(0, c); const b = Math.max(0, -c); return 0.0065 * f ** 26 * lim((u - 0.10) / 0.1) + 0.0120 * gauss(u - 0.49, 0.06) * f + 0.0042 * (gauss(u - 0.42, 0.045) + gauss(u - 0.57, 0.045)) * Math.sin(u * 96 + 5 * Math.abs(d.x)) * lim(f + 0.2) + 0.005 * gauss(u - 0.24, 0.12) * f - 0.004 * gauss(u - 0.62, 0.08) * f + 0.0060 * gauss(u - 0.52, 0.075) * Math.sin(u * 88 + 2.6 * d.x) * lim(b + 0.12) + 0.0080 * gauss(u - 0.92, 0.055) * Math.sin(u * 82 + 2.4 * d.x) + 0.0045 * gauss(u - 0.10, 0.08) * Math.sin(u * 64 + 3 * d.x) + 0.006 * gauss(u - 0.75, 0.12) * b; };

/* ------------------------------------------------------------------ zapatos */
const curva = (ps, t) => { let i = 1; while (i < ps.length - 1 && ps[i][0] < t) i += 1; const [a, x] = ps[i - 1]; const [b, y] = ps[i]; return mez(x, y, suave((t - a) / (b - a))); };
/**
 * Zapato con el tobillo en el origen, punta hacia +Z y suelo en y = -tobillo. tipo: 'cordones' | 'mocasin' | 'correa' (deja ver el pie).
 */
export function crearZapatoRopa({ tobillo = 0.09, L = 1.4, tipo = 'cordones', color = '#3a2c26', piel = null, suela = null, cordon = null, grueso: gordo = 1 } = {}) {
  const g = new THREE.Group(); const k = L / 1.4; const h9 = tobillo / 0.09; const cuero = mate(color, { roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.45, side: THREE.DoubleSide }); const oscuro = new THREE.Color(color).multiplyScalar(0.45); const goma = mate(suela || (tipo === 'cordones' ? '#1d1512' : oscuro), { roughness: 0.85 }); const costura = mate(new THREE.Color(color).lerp(new THREE.Color('#e9c9a0'), 0.35), { roughness: 0.8 });
  const fino = tipo === 'correa' ? 0.86 : 1; const taco = tipo === 'correa' ? 0.040 : 0.031;
  const zDe = (t) => k * mez(-0.082, 0.232, t); const redondo = (t) => (t < 0.13 ? Math.sqrt(Math.max(0, 1 - ((0.13 - t) / 0.13) ** 2)) : t > 0.76 ? Math.max(0, 1 - ((t - 0.76) / 0.24) ** 2.3) ** 0.5 : 1);
  const ancho = (t) => k * fino * redondo(t) * curva([[0, 0.046], [0.22, 0.047], [0.42, 0.045], [0.68, 0.062], [0.85, 0.058], [1, 0.05]], t); const planta = (t) => h9 * curva([[0, taco], [0.28, taco - 0.001], [0.58, 0.014], [0.85, 0.014], [1, 0.021]], t); const lomo = (t) => h9 * (curva([[0, 0.098], [0.32, 0.104], [0.50, 0.086], [0.66, 0.066], [0.80, 0.056], [1, 0.050]], t)) - planta(t);
  const S = (t, q, d = 0) => { const c = Math.cos(q); const s = Math.max(0, Math.sin(q)); const w = ancho(t); const e = t > 0.76 ? redondo(t) ** 0.75 : 1; const y = lomo(t) * e; return V3(Math.sign(c) * Math.abs(c) ** 0.72 * (w + d), -tobillo + planta(t) + s ** 0.85 * (y + d), zDe(t) + (t > 0.9 ? d : t < 0.06 ? -d : 0)); };
  const est = (n) => Array.from({ length: n + 1 }, (_, i) => (1 - Math.cos((Math.PI * i) / n)) / 2);
  const cascara = (mat, d, ts, desde, hasta, m = 26) => { const pos = []; const ind = []; ts.forEach((t) => { for (let j = 0; j <= m; j += 1) pos.push(...S(t, mez(desde(t), hasta(t), j / m), d).toArray()); }); const A = m + 1; for (let i = 0; i < ts.length - 1; i += 1) for (let j = 0; j < m; j += 1) { const a = i * A + j; const b = a + A; ind.push(a, a + 1, b, b, a + 1, b + 1); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(ind); geo.computeVertexNormals(); const o = malla(geo, mat); g.add(o); return o; };
  const bloque = (mat, ts, arriba, abajo, extra) => { const pos = []; const quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...c, ...b, ...d); const sec = ts.map((t) => { const w = ancho(t) + (redondo(t) > 0 ? extra : 0); const z = zDe(t) + (t > 0.9 ? extra * (t - 0.9) * 10 : t < 0.1 ? -extra * (0.1 - t) * 10 : 0); return [[-w, arriba(t), z], [w, arriba(t), z], [w, abajo(t), z], [-w, abajo(t), z]]; }); for (let i = 0; i < sec.length - 1; i += 1) for (let q = 0; q < 4; q += 1) quad(sec[i][q], sec[i + 1][q], sec[i][(q + 1) % 4], sec[i + 1][(q + 1) % 4]); const f = sec.at(-1); quad(f[0], f[3], f[1], f[2]); quad(sec[0][0], sec[0][1], sec[0][3], sec[0][2]); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); const m2 = mat.clone(); m2.side = THREE.DoubleSide; g.add(malla(geo, m2)); };
  const ts = est(44); const y0 = -tobillo; const grueso = 0.0135 * h9;
  bloque(goma, ts, (t) => y0 + planta(t) + 0.001, (t) => y0 + Math.max(0, planta(t) - grueso), 0.0065 * k); bloque(goma, est(44).filter((t) => t < (tipo === 'correa' ? 0.24 : 0.31)), (t) => y0 + planta(t) - grueso + 0.001, () => y0, 0.004 * k);
  const sobre = (puntos, r, mat, seg = 30, d = 0.001) => g.add(tubo(puntos.map(([t, q]) => S(t, q, d)), [r, r], mat, seg, 8)); const arco = (t, d = 0.12) => Array.from({ length: 11 }, (_, i) => [t, mez(d, Math.PI - d, i / 10)]);
  if (tipo === 'correa') {
    cascara(piel, 0, ts, () => 0, () => Math.PI); const tope = (t) => mez(Math.asin(lim(0.030 * h9 / lomo(t)) ** 1.18), Math.PI / 2, suave((t - 0.56) / 0.16)); cascara(cuero, 0.0045, ts, () => 0, tope, 14); cascara(cuero, 0.0045, ts, (t) => Math.PI - tope(t), () => Math.PI, 14);
    const b = [0.02, 0.1, 0.2, 0.32, 0.44, 0.54, 0.60, 0.65, 0.69]; sobre([...b.map((t) => [t, tope(t)]), [0.715, Math.PI / 2], ...b.slice().reverse().map((t) => [t, Math.PI - tope(t)])], 0.0032, cuero, 70, 0.0048); const co = [0.36, 0.40]; cascara(cuero, 0.006, [co[0], 0.37, 0.38, 0.39, co[1]], () => 0.25, () => Math.PI - 0.25, 24); return g;
  }
  cascara(cuero, 0, ts, () => 0, () => Math.PI);
  sobre([[0.02, 0.10], [0.2, 0.10], [0.45, 0.10], [0.7, 0.10], [0.88, 0.12], [0.96, 0.4], [0.965, Math.PI / 2], [0.96, Math.PI - 0.4], [0.88, Math.PI - 0.12], [0.7, Math.PI - 0.10], [0.45, Math.PI - 0.10], [0.2, Math.PI - 0.10], [0.02, Math.PI - 0.10]], 0.0022, costura, 90, 0.0008);
  if (tipo === 'cordones') {
    sobre(arco(0.775), 0.0022, costura); for (const s of [0, 1]) { const q = (v) => (s ? Math.PI - v : v); sobre([[0.40, q(1.12)], [0.52, q(1.06)], [0.64, q(1.02)], [0.68, q(0.7)], [0.66, q(0.3)], [0.62, q(0.1)]], 0.0021, costura); }
    const hilo = mate(cordon || new THREE.Color(color).lerp(new THREE.Color('#f3e2c4'), 0.72), { roughness: 0.95 }); for (let i = 0; i < 4; i += 1) { const t = 0.455 + 0.05 * i; for (const s of [-1, 1]) sobre([[t, Math.PI / 2 - s * 0.42], [t + 0.022, Math.PI / 2], [t + 0.044, Math.PI / 2 + s * 0.42]], 0.0034 * gordo ** 0.6, hilo, 12, 0.004); }
    // lengüeta, ojales y un moño cerrado que descansa sobre el empeine: antes los lazos eran ganchos en el aire
    cascara(mate(new THREE.Color(color).multiplyScalar(0.86), { roughness: 0.9, side: THREE.DoubleSide }), 0.0022, [0.36, 0.42, 0.48, 0.54, 0.60, 0.655], () => Math.PI / 2 - 0.34, () => Math.PI / 2 + 0.34, 14);
    const ojal = mate(oscuro, { roughness: 0.6 }); for (let i = 0; i < 4; i += 1) for (const s of [-1, 1]) { const o = malla(new THREE.SphereGeometry(0.0052 * k, 14, 10), ojal); o.position.copy(S(0.477 + 0.05 * i, Math.PI / 2 + s * 0.50, 0.0006)); o.scale.set(1, 0.6, 1); g.add(o); }
    const r = 0.0034 * gordo ** 0.6; const M = Math.PI / 2; for (const s of [-1, 1]) { sobre([[0.565, M], [0.560, M - s * 0.30], [0.590, M - s * 0.72], [0.650, M - s * 0.98], [0.695, M - s * 0.86], [0.680, M - s * 0.52], [0.620, M - s * 0.20], [0.570, M]], r, hilo, 50, 0.0085 * gordo ** 0.5); sobre([[0.570, M], [0.545, M - s * 0.40], [0.555, M - s * 0.85], [0.590, M - s * 1.22]], r, hilo, 24, 0.0062 * gordo ** 0.5); }
    const nu = malla(new THREE.SphereGeometry(0.0078 * gordo ** 0.6, 20, 16), hilo); nu.position.copy(S(0.568, M, 0.0085 * gordo ** 0.5)); nu.scale.set(1.25, 0.85, 1); g.add(nu);
  } else { sobre([[0.50, 0.95], [0.62, 0.88], [0.76, 0.85], [0.87, 1.05], [0.90, Math.PI / 2], [0.87, Math.PI - 1.05], [0.76, Math.PI - 0.85], [0.62, Math.PI - 0.88], [0.50, Math.PI - 0.95]], 0.0032, costura, 60, 0.0016); cascara(cuero, 0.005, [0.50, 0.52, 0.54, 0.56, 0.58, 0.60], () => 0.12, () => Math.PI - 0.12, 26); for (const t of [0.50, 0.60]) sobre(arco(t, 0.14), 0.002, costura, 30, 0.0052); }
  return g;
}

/** Lazo de cinta plana: dos gazas, nudo y dos puntas cortadas en V. Mira a +Z; mide unos 0.2 de ancho. */
export function crearLazo(color = '#74409a') {
  const g = new THREE.Group(); const m = mate(new THREE.Color(color).multiplyScalar(1.12), { roughness: 0.62, specularIntensity: 0.4, side: THREE.DoubleSide, bumpMap: grano('tela', 1.5, 3), bumpScale: 0.35 });
  const cinta = (camino, medio, n = 44, fin = null) => { const c = new THREE.CatmullRomCurve3(camino.map((p) => V3(...p))); const pos = []; const uv = []; const ind = []; const M = 8; for (let i = 0; i <= n; i += 1) { const u = i / n; const p = c.getPoint(u); const t = c.getTangent(u); const lado = V3(0, 0, 1).cross(t).normalize(); const eje = fin ? lado : V3(0, 1, 0); for (let j = 0; j <= M; j += 1) { const v = (j / M) * 2 - 1; const w = medio(u); const q = p.clone().addScaledVector(eje, v * w); q.z += 0.0035 * Math.cos(v * 7) * (1 - (fin ? u : Math.sin(Math.PI * u))) ; if (fin) q.addScaledVector(t, fin * Math.abs(v) * lim((u - 0.8) / 0.2)); pos.push(q.x, q.y, q.z); uv.push(u, j / M); } } for (let i = 0; i < n; i += 1) for (let j = 0; j < M; j += 1) { const a = i * (M + 1) + j; const b = a + M + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind); geo.computeVertexNormals(); return malla(geo, m); };
  for (const s of [-1, 1]) { const gaza = cinta([[0, 0, 0.008], [s * 0.035, 0, 0.026], [s * 0.078, 0, 0.026], [s * 0.103, 0, 0.004], [s * 0.078, 0.004, -0.018], [s * 0.035, 0.002, -0.014], [0, 0, 0]], (u) => mez(0.012, 0.043, Math.sin(Math.PI * u) ** 0.8) * (1 - 0.30 * gauss(u - 0.5, 0.13))); gaza.rotation.set(0.20, 0, s * 0.30); g.add(gaza); g.add(cinta([[0, 0, 0.004], [s * 0.022, -0.035, 0.014], [s * 0.040, -0.075, 0.008], [s * 0.060, -0.118, 0.016]], (u) => mez(0.010, 0.023, suave(u * 1.6)), 30, 0.020)); }
  const nudo = crearTubo(m, { seg: 14, lados: 20 }).poner([V3(0, -0.017, 0.012), V3(0, 0, 0.018), V3(0, 0.017, 0.012)], [0.015, 0.018, 0.015]); g.add(nudo); return g;
}
