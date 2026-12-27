// Zapatos de puntillas (beat 20): copia de los de la suegra que se dobla por la bola del pie; la punta queda plana en el suelo y el talón sube.
import * as THREE from 'three';
import { V3, lienzo, malla, mate } from './malla.js';

const suave = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
function copiar(pie) {
  const g = new THREE.Group(); pie.updateMatrixWorld(true); const inv = pie.matrixWorld.clone().invert(); const mallas = [];
  pie.traverse((o) => { if (!o.isMesh) return; const m = new THREE.Mesh(o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)), o.material); m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.frustumCulled = false; m.userData.quieta = m.geometry.attributes.position.array.slice(); g.add(m); mallas.push(m); });
  const caja = new THREE.Box3().setFromObject(g); const zb = caja.min.z + 0.66 * (caja.max.z - caja.min.z); let yb = Infinity; for (const { userData: { quieta: q } } of mallas) for (let i = 0; i < q.length; i += 3) if (Math.abs(q[i + 2] - zb) < 0.03) yb = Math.min(yb, q[i + 1]);
  /** Dobla la punta `a` radianes y devuelve cuánto queda el tobillo sobre lo más bajo del zapato, ya inclinado `a`. */
  g.doblar = (a) => { let bajo = Infinity; for (const m of mallas) { const q = m.userData.quieta; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 1) { const y = q[3 * i + 1] - yb; const z = q[3 * i + 2] - zb; const b = a * suave(-0.030, 0.030, z); const Y = yb + y * Math.cos(b) + z * Math.sin(b); const Z = zb + z * Math.cos(b) - y * Math.sin(b); p.setXYZ(i, q[3 * i], Y, Z); bajo = Math.min(bajo, Y * Math.cos(a) - Z * Math.sin(a)); } p.needsUpdate = true; m.geometry.computeVertexNormals(); } return -bajo; };
  g.bola = V3(0, yb, zb + 0.045); return g;
}
/** `.doblar(a)` devuelve la altura del tobillo sobre el suelo, en metros. `.calzar(piso)`, después de posar, cambia los zapatos y pone la sombra bajo cada punta. */
export function crearPuntillas(persona) {
  const g = new THREE.Group(); const pares = persona.piernas.map((m) => ({ m, z: copiar(m.pie) })); g.add(...pares.map((q) => q.z));
  g.doblar = (a) => Math.max(...pares.map(({ z }) => z.doblar(a))) * persona.grupo.scale.y;
  g.calzar = (piso = 0.004) => { for (const { m, z } of pares) {
    m.pie.updateWorldMatrix(true, false); m.pie.matrixWorld.decompose(z.position, z.quaternion, z.scale); z.updateMatrixWorld(true); const p = persona.grupo.worldToLocal(z.localToWorld(z.bola.clone()).setY(piso));
    m.sombra.visible = true; m.sombra.position.copy(p); m.sombra.scale.set(0.30, 0.27, 1); m.sombra.updateMatrixWorld(true); m.pie.position.y -= 60; m.pie.updateMatrixWorld(true); /* `posar` lo devuelve a su sitio en el siguiente fotograma */
  } return g; };
  return g;
}

/* ── cinta de costura clavada en la pared ───────────────── */
const ROJO = '#d8322b';
/** El cero está en el piso y hay un número cada 10 cm. `.caer(k)`: 0 = enrollada en la chincheta, 1 = colgada hasta el piso. `.pegar(cuarto, x)`: la arrima a la pared. */
export function crearCintaPared({ alto = 3.05, ancho = 0.17, U = 0.01688 } = {}) {
  const cm = alto / U; const mapa = lienzo(256, 4096, (g, w, h) => {
    const k = h / cm; g.fillStyle = '#f2c53d'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2412';
    for (let i = 1; i < cm; i += 1) { if (i % 10 === 0) continue; const l = i % 5 === 0 ? 92 : 40; const y = h - i * k; if (i % 10 === 1 || i % 10 === 9) continue; g.fillRect(0, y - 4, l, 8); g.fillRect(w - l, y - 4, l, 8); }
    g.font = '900 168px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 10; i < cm - 5; i += 10) g.fillText(String(i), w / 2, h - i * k + 8, w - 26);
  }); mapa.anisotropy = 16;
  const g = new THREE.Group(); const F = 160; const geo = new THREE.PlaneGeometry(ancho, alto, 2, F); const p = geo.attributes.position; const cinta = malla(geo, mate('#ffffff', { map: mapa, roughness: 0.6, side: THREE.DoubleSide })); cinta.frustumCulled = false;
  const chincheta = new THREE.Group(); const plastico = mate(ROJO, { roughness: 0.35 }); const disco = malla(new THREE.CylinderGeometry(0.046, 0.046, 0.016, 32), plastico); const boton = malla(new THREE.SphereGeometry(0.034, 24, 16), plastico, 0, 0, 0.026); disco.rotation.x = Math.PI / 2; disco.position.z = 0.012; chincheta.add(disco, boton); chincheta.position.set(0, alto - 0.055, 0.004); g.add(cinta, chincheta);
  let sale = 0; /* cuánto sobresale la moldura: la cinta cuelga por delante de ella */
  g.caer = (k) => {
    const L = Math.max(0.12, alto * k); const resto = alto - L; const r = 0.022 + 0.050 * Math.sqrt(resto / alto);
    for (let i = 0; i < p.count; i += 1) { const s = Math.floor(i / 3) * (alto / F); if (s <= L) { p.setY(i, alto - s); p.setZ(i, 0.004 * Math.sin(s * 4.2) ** 2 + sale * Math.min(1, s / 1.35)); } else { const a = (s - L) / r; const q = r * (1 - 0.35 * (s - L) / resto); p.setY(i, alto - L - q * Math.sin(a)); p.setZ(i, r - q * Math.cos(a) + 0.002 + sale * Math.min(1, L / 1.35)); } }
    p.needsUpdate = true; geo.computeVertexNormals(); return g;
  };
  let z = null; g.pegar = (cuarto, x) => {
    if (z === null) { cuarto.updateWorldMatrix(true, true); const seVe = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }; const golpes = [3.0, ...Array.from({ length: 60 }, (_, i) => 0.1 + i * 0.03)].map((y) => new THREE.Raycaster(V3(x, y, -2.34), V3(0, 0, -1), 0, 2).intersectObject(cuarto, true).find((h) => h.object.isMesh && seVe(h.object))?.point.z).filter((v) => v !== undefined); z = golpes.length ? golpes[0] + 0.006 : -2.56; sale = golpes.length ? Math.max(...golpes) - golpes[0] : 0; }
    g.position.set(x, 0, z); return z + 0.4 * sale;
  };
  return g.caer(1);
}
