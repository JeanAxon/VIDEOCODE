// La servilleta de la cuenta, la pluma que la escribe y el medidor de papel de la pediatra.
import * as THREE from 'three';
import { V3, aV3, suave, lienzo, mate, malla, caja, metal } from './malla.js';
import { trazar, hasta } from './trazos.js';

const TINTA = '#1f4fa8'; const PX = 2048;
const ovalo = (x, y, a, b) => Array.from({ length: 25 }, (_, i) => { const q = (i / 24) * Math.PI * 2; return [x + Math.sin(q) * a, y + Math.cos(q) * b]; });
/** Dibujo del papel antes de levantarse: la pediatra, el niño y la regla. Coordenadas de hoja: −0.5 a 0.5. */
export const DIBUJO = [
  ovalo(-0.17, 0.25, 0.075, 0.085), [[-0.17, 0.165], [-0.27, -0.12], [-0.07, -0.12], [-0.17, 0.165]], [[-0.20, -0.12], [-0.20, -0.34], [-0.25, -0.34]], [[-0.13, -0.12], [-0.13, -0.34], [-0.08, -0.34]], [[-0.19, 0.11], [-0.30, -0.02]], [[-0.14, 0.11], [0.02, 0.10]],
  ovalo(0.16, 0.02, 0.072, 0.072), [[0.10, -0.06], [0.10, -0.22], [0.22, -0.22], [0.22, -0.06], [0.10, -0.06]], [[0.13, -0.22], [0.13, -0.34], [0.09, -0.34]], [[0.19, -0.22], [0.19, -0.34], [0.23, -0.34]], [[0.10, -0.08], [0.04, -0.18]], [[0.22, -0.08], [0.28, -0.18]],
  [[0.34, -0.36], [0.34, 0.28]], ...Array.from({ length: 8 }, (_, i) => [[0.34, -0.30 + i * 0.075], [0.375 + (i % 2) * 0.015, -0.30 + i * 0.075]]), [[0.36, 0.105], [0.08, 0.105]],
].map((t) => t.map(([x, y]) => [x * 0.86 - 0.03, y * 0.66 + 0.19]));

/**
 * Servilleta desdoblada de `lado` metros, con sus dos dobleces marcados. La hoja se lee desde +Z local.
 *   .doblar(a)          levanta la mitad de arriba sobre el doblez central: 0 = plana, π = doblada en dos
 *   .escribir(lista)    [{ texto | trazos, x, y, alto, k, color, grueso }] en coordenadas de hoja (−0.5 a 0.5, y hacia arriba)
 *   .punto(x, y, d)     ese punto de la hoja en el mundo, `d` metros por encima del papel: ahí se apoya la pluma
 */
export function crearServilleta({ lado = 0.62 } = {}) {
  const grupo = new THREE.Group(); const N = 60; const geo = new THREE.PlaneGeometry(1, 1, N, N); const uv = geo.attributes.uv.array.slice(); let ang = 0; let alza = 0;
  const relieve = lienzo(512, 512, (g) => { g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); g.fillStyle = 'rgba(40,40,40,.5)'; for (let i = 0; i < 64; i += 1) for (const q of [14, 26]) for (const [x, y] of [[i * 8 + 4, q], [i * 8 + 4, 512 - q], [q, i * 8 + 4], [512 - q, i * 8 + 4]]) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); } }); relieve.colorSpace = THREE.NoColorSpace;
  const fondo = (g) => { g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, PX, PX); g.strokeStyle = '#5fa598'; g.lineWidth = 11; g.strokeRect(34, 34, PX - 68, PX - 68); g.lineWidth = 4; g.strokeRect(62, 62, PX - 124, PX - 124); for (const v of [0, 1]) { g.save(); if (v) { g.translate(PX, 0); g.rotate(Math.PI / 2); } const f = g.createLinearGradient(0, PX / 2 - 34, 0, PX / 2 + 34); f.addColorStop(0, 'rgba(96,84,62,0)'); f.addColorStop(0.46, 'rgba(96,84,62,.20)'); f.addColorStop(0.52, 'rgba(255,255,255,.9)'); f.addColorStop(1, 'rgba(96,84,62,0)'); g.fillStyle = f; g.fillRect(0, PX / 2 - 34, PX, 68); g.restore(); } };
  const mapa = lienzo(PX, PX, fondo); const papel = mate('#ffffff', { map: mapa, roughness: 1, specularIntensity: 0.12, side: THREE.DoubleSide, bumpMap: relieve, bumpScale: 1.2, emissive: new THREE.Color('#fff3df'), emissiveMap: mapa, emissiveIntensity: 0.06 });
  papel.side = THREE.FrontSide; papel.shadowSide = THREE.DoubleSide; const limpio = lienzo(PX / 2, PX / 2, (g) => { g.scale(0.5, 0.5); fondo(g); }); // el revés va en blanco: la tinta no traspasa
  const hoja = malla(geo, papel); hoja.frustumCulled = false; grupo.add(hoja); const reves = malla(geo, mate('#ffffff', { map: limpio, roughness: 1, specularIntensity: 0.12, side: THREE.BackSide, bumpMap: relieve, bumpScale: 1.2, emissive: new THREE.Color('#fff3df'), emissiveMap: limpio, emissiveIntensity: 0.06 })); reves.castShadow = false; reves.frustumCulled = false; grupo.add(reves);
  /* forma: la mitad de arriba gira sobre el doblez; el papel nunca queda del todo plano */
  const lugar = (x, y, d = 0) => { const X = x * lado; const v = y * lado; const onda = 0.0035 * Math.sin(x * 7 + y * 4) * Math.sin(y * 6 + 1) + 0.010 * alza * Math.max(0, Math.hypot(x, y) - 0.45) * 8 + 0.005 * Math.max(0, 1 - Math.abs(y) / 0.05) * (1 - ang / Math.PI) * (1 - suave((ang - 1.5) / 0.8)) + 0.005 * Math.max(0, 1 - Math.abs(x) / 0.05); const s = onda + 0.004 + d; if (v <= 0) return V3(X, s, -v); const a = ang * suave(v / 0.018); return V3(X, v * Math.sin(a) + s * Math.cos(a), -v * Math.cos(a) + s * Math.sin(a)); };
  const poner = () => { const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const q = lugar(uv[i * 2] - 0.5, uv[i * 2 + 1] - 0.5); p.setXYZ(i, q.x, q.y, q.z); } p.needsUpdate = true; geo.computeVertexNormals(); return grupo; };
  grupo.doblar = (a) => { ang = a; return poner(); }; grupo.rizar = (k) => { alza = k; return poner(); };
  grupo.colocar = (x, y, z, giro = 0, vuelco = 0) => { grupo.position.set(x, y, z); grupo.rotation.set(vuelco, giro, 0, 'YXZ'); grupo.updateMatrixWorld(true); return grupo; };
  let firma = ''; let punta = [0, 0];
  grupo.escribir = (lista) => {
    const f = JSON.stringify(lista.map((q) => [q.texto, q.trazos?.length, q.x, q.y, q.alto, q.an, q.k, q.color, q.grueso])); const hechos = lista.map((q) => ({ q, ...hasta(q.trazos || trazar(q.texto, q.x, q.y, q.alto, q.an), q.k ?? 1) })); const ult = hechos.filter(({ q }) => (q.k ?? 1) > 0).pop(); if (ult) punta = ult.punta;
    if (f !== firma) { firma = f; mapa.repintar((g) => { fondo(g); g.lineCap = g.lineJoin = 'round'; for (const { q, hechos: h } of hechos) { g.strokeStyle = q.color || TINTA; g.lineWidth = q.grueso || Math.max(11, q.alto * PX * 0.125); for (const t of h) { g.beginPath(); t.forEach(([x, y], i) => (i ? g.lineTo((x + 0.5) * PX, (0.5 - y) * PX) : g.moveTo((x + 0.5) * PX, (0.5 - y) * PX))); g.stroke(); } } }); }
    return punta;
  };
  grupo.punto = (x, y, d = 0) => { grupo.updateMatrixWorld(true); return grupo.localToWorld(lugar(x, y, d)); }; grupo.ultima = (d = 0.001) => grupo.punto(...punta, d);
  /** Hacia dónde mira la cara escrita en ese punto. */
  grupo.normal = (x, y) => { const o = grupo.punto(x, y); return grupo.punto(x + 0.02, y).sub(o).cross(grupo.punto(x, y + 0.02).sub(o)).normalize(); };
  poner(); return grupo;
}

/** Pluma: la punta en el origen y el cuerpo hacia +Z. `poner(punta, cola)` la coloca con la punta en un sitio exacto. */
export function crearPluma({ largo = 0.30, r = 0.0125 } = {}) {
  const g = new THREE.Group(); const azul = mate('#17408f', { roughness: 0.28, clearcoat: 0.6 }); const me = metal(); const T = (pts, m) => { const o = malla(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 32), m); o.rotation.x = Math.PI / 2; g.add(o); return o; };
  T([[0, 0], [0.0016, 0.0004], [0.0022, 0.010], [r * 0.42, 0.014], [r * 0.80, 0.040], [r * 0.84, 0.044]], me); T([[r * 0.84, 0.043], [r, 0.052], [r, largo * 0.56]], azul); T([[r * 1.06, largo * 0.56], [r * 1.10, largo * 0.565], [r * 1.10, largo * 0.60], [r * 1.06, largo * 0.605]], me); T([[r, largo * 0.60], [r * 0.98, largo * 0.95], [r * 0.6, largo * 0.965], [r * 0.5, largo * 0.968]], azul); T([[r * 0.5, largo * 0.966], [r * 0.5, largo * 0.995], [r * 0.3, largo], [0, largo]], me);
  g.add(caja(0.0062, 0.003, largo * 0.27, me, 0, r * 1.45, largo * 0.80, 0.001), caja(0.0062, r * 0.7, 0.010, me, 0, r * 1.15, largo * 0.93, 0.001)); g.largo = largo;
  g.poner = (punta, cola) => { g.position.copy(aV3(punta)); const d = aV3(cola).normalize(); g.up.set(0, 1, 0); g.lookAt(aV3(punta).add(d)); g.updateMatrixWorld(true); return g; }; return g;
}

/** Medidor de papel: tira con rayas sin números y una barra que baja hasta la cabeza (`barra(m)` en metros de escena). */
export function crearMedidor({ alto = 0.50 } = {}) {
  const g = new THREE.Group(); const tex = lienzo(128, 1024, (c, W, H) => { c.fillStyle = '#f6f2e8'; c.fillRect(0, 0, W, H); c.strokeStyle = TINTA; c.lineWidth = 9; c.strokeRect(5, 5, W - 10, H - 10); for (let i = 1; i < 25; i += 1) { c.lineWidth = i % 5 ? 6 : 10; c.beginPath(); c.moveTo(8, (H * i) / 25); c.lineTo(i % 5 ? 48 : 84, (H * i) / 25); c.stroke(); } });
  const m = (map) => mate('#ffffff', { map, roughness: 1, specularIntensity: 0.12, side: THREE.DoubleSide }); const hoja = malla(new THREE.PlaneGeometry(0.060, alto), m(tex), 0, alto / 2, 0); const lom = malla(new THREE.PlaneGeometry(0.060, 0.09), m(tex), 0, 0.002, 0.045); lom.rotation.x = -Math.PI / 2;
  const tb = lienzo(256, 64, (c) => { c.fillStyle = '#f6f2e8'; c.fillRect(0, 0, 256, 64); c.strokeStyle = TINTA; c.lineWidth = 9; c.strokeRect(5, 5, 246, 54); }); const barra = malla(new THREE.BoxGeometry(0.20, 0.022, 0.034), m(tb), -0.075, 0.3, 0.018); g.add(hoja, lom, barra);
  g.barra = (y) => { barra.position.y = y + 0.011; return g; }; g.colocar = (x, y, z, giro = 0) => { g.position.set(x, y, z); g.rotation.y = giro; return g; }; return g;
}
