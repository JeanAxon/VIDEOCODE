// El descanso: rejilla, tapa, temporizador, cucharón, y lo que pasa dentro del corte (gotas de humedad y vapor).
import * as THREE from 'three';
import { azar, mezclar, paso } from './ruido3d.js';
import { lathe, mate, metal, sombras } from './cocina.js';
import { crearVapor, lienzo } from './estudio.js';
import { RUG_HEROE, crearEstado, crearTrozo } from './pollo.js';
import { hondura, matSalsa } from './salsa.js';
import { crearVidrio } from './utensilios.js';

const V = (p) => new THREE.Vector3(...p);
const tubo = (pts, r, m, n = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), n, r, 12), m);

/** Rejilla de alambre con patas; los trozos se apoyan en y = `alto`. */
export function crearRejilla(w = 5, d = 4, alto = 0.85) {
  const g = new THREE.Group(), a = metal('#e3e7ec', 0.2), vara = (x0, y0, z0, x1, y1, z1, r) => { const p = V([x0, y0, z0]), q = V([x1, y1, z1]), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, p.distanceTo(q), 12), a); m.position.copy(p).lerp(q, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.sub(p).normalize()); g.add(m); };
  const n = Math.round(w / 0.29), y = alto - 0.03; for (let i = 1; i < n; i += 1) { const x = -w / 2 + (i / n) * w; vara(x, y, -d / 2, x, y, d / 2, 0.026); }
  for (const z of [-d * 0.25, d * 0.25]) vara(-w / 2, y - 0.06, z, w / 2, y - 0.06, z, 0.036);
  for (const s of [-1, 1]) { vara(-w / 2, y, (s * d) / 2, w / 2, y, (s * d) / 2, 0.055); vara((s * w) / 2, y, -d / 2, (s * w) / 2, y, d / 2, 0.055); for (const q of [-1, 1]) { const x = s * w * 0.4, z = (q * d) / 2; g.add(tubo([[x - 0.3, y, z], [x - 0.26, 0.2, z], [x - 0.12, 0.05, z], [x + 0.12, 0.05, z], [x + 0.26, 0.2, z], [x + 0.3, y, z]], 0.048, a)); const e = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), a); e.position.set((s * w) / 2, y, z); g.add(e); } }
  g.userData.alto = alto; return sombras(g);
}
/** Tapa de vidrio con aro de acero y perilla; el borde queda en y = 0. */
export function crearTapa(R = 2.3) {
  const g = new THREE.Group(), a = metal('#e3e7ec', 0.18), v = new THREE.Mesh(lathe([[0, R * 0.36], [R * 0.4, R * 0.33], [R * 0.75, R * 0.21], [R * 0.95, R * 0.07], [R, 0.02]], 110, 50), crearVidrio()); v.renderOrder = 6; g.add(v);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(R, 0.085, 14, 120).rotateX(Math.PI / 2), a), base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.08, 40), a), per = new THREE.Mesh(lathe([[0, 0.5], [0.3, 0.48], [0.38, 0.36], [0.28, 0.22], [0.15, 0.12], [0.17, 0]], 40, 40), mate('#17110d', 0.35)); base.position.y = R * 0.36 + 0.03; per.position.y = R * 0.36 + 0.1; aro.castShadow = true; base.castShadow = true; per.castShadow = true; g.add(aro, base, per); return g;
}
/** Temporizador de mesa: disco con marcas, arco amarillo que se vacía y tiempo en cifras. `poner(segundosQueQuedan, total)`. */
export function crearTemporizador(R = 0.95, alto = 1.9) {
  const g = new THREE.Group(), crema = new THREE.MeshPhysicalMaterial({ color: '#e9dcc4', roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.15 }), acero = metal('#dfe3e8', 0.22); let x = null, S = 512, antes = null;
  const cara = lienzo(S, S, (c) => { x = c; }), caja = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.12, R * 1.12, 0.42, 90).rotateX(Math.PI / 2), crema), aro = new THREE.Mesh(new THREE.TorusGeometry(R * 1.05, 0.06, 14, 90), acero), disco = new THREE.Mesh(new THREE.CircleGeometry(R, 80), new THREE.MeshStandardMaterial({ map: cara, roughness: 0.5, envMapIntensity: 0.4, emissive: '#ffffff', emissiveMap: cara, emissiveIntensity: 0.45 }));
  disco.position.z = 0.22; aro.position.z = 0.22; const cab = new THREE.Group(); cab.position.y = alto; cab.add(caja, aro, disco); const boton = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 24), mate('#d9480f', 0.4)); boton.position.y = R * 1.12 + 0.12; cab.add(boton);
  const pie = new THREE.Mesh(lathe([[0, 0.16], [R * 0.6, 0.14], [R * 0.72, 0.06], [R * 0.72, 0], [0, 0]], 60, 30), crema), cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, Math.max(0.1, alto - R), 30), crema); cuello.position.y = (alto - R) / 2 + 0.05; g.add(pie, cuello, cab); sombras(g); disco.castShadow = false;
  return { g, cab, poner(seg, total = 600) {
    const s = Math.max(0, Math.round(seg)); if (s === antes) return; antes = s; x.fillStyle = '#2b1a10'; x.fillRect(0, 0, S, S); x.lineCap = 'round';
    for (let i = 0; i < 60; i += 1) { const a = (i / 60) * 6.28318, l = i % 5 ? 12 : 26; x.strokeStyle = 'rgba(255,247,234,.8)'; x.lineWidth = i % 5 ? 4 : 8; x.beginPath(); x.moveTo(256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196); x.lineTo(256 + Math.sin(a) * (196 - l), 256 - Math.cos(a) * (196 - l)); x.stroke(); }
    x.strokeStyle = 'rgba(255,247,234,.2)'; x.lineWidth = 26; x.beginPath(); x.arc(256, 256, 224, 0, 7); x.stroke(); x.strokeStyle = '#ffd36b'; x.beginPath(); x.arc(256, 256, 224, -Math.PI / 2, -Math.PI / 2 + 6.28318 * Math.min(1, s / total)); if (s) x.stroke();
    x.fillStyle = '#fff7ea'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = "800 128px 'Bricolage Grotesque', sans-serif"; x.fillText(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 256, 264); cara.needsUpdate = true;
  } };
}
/** Puestos de los cinco trozos en la rejilla [x, z, semilla]; el protagonista es el primero. Escala 0.64. */
export const PUESTOS = [[0, 0.98, 3], [-1.36, 0.12, 4], [1.36, 0.1, 5], [-0.72, -1.2, 6], [0.76, -1.2, 4]];
/** Rejilla con los cinco trozos y el temporizador, lista para el fondo de 13 a 17. `poner(segundos)`; `trozos`, `estado` y `reloj` se mueven aparte. */
export function crearDescanso({ reloj: [rx, rz] = [-1.35, -2.75] } = {}) {
  const g = new THREE.Group(), rej = crearRejilla(), estado = crearEstado('palido'), reloj = crearTemporizador(), y = rej.userData.alto + 0.33;
  const trozos = PUESTOS.map(([x, z, s], i) => { const c = crearTrozo({ semilla: s, control: estado, rug: RUG_HEROE }).g; c.scale.setScalar(0.64); c.position.set(x, y, z); c.rotation.y = 0.5 + i * 1.4; g.add(c); return c; });
  reloj.g.position.set(rx, 0, rz); g.add(rej, reloj.g); return { g, trozos, estado, reloj, y, poner(seg) { reloj.poner(seg); } };
}
/** Cucharón: el tazón cuelga del origen (borde en y = 0) y el mango sube por +X. Girar `g.rotation.z` en positivo lo vuelca por el lado −X. */
export function crearCucharon(R = 0.72) {
  const g = new THREE.Group(), a = metal('#dfe3e8', 0.2); a.side = THREE.DoubleSide; const taza = lathe([[0, -R * 0.86], [R * 0.45, -R * 0.78], [R * 0.82, -R * 0.45], [R * 0.98, 0], [R * 1.03, 0.02], [R * 1.02, -0.05], [R * 0.86, -R * 0.49], [R * 0.47, -R * 0.83], [0, -R * 0.91]], 90, 70);
  const mango = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[R * 0.9, -R * 0.35, 0], [R * 1.1, 0.05, 0], [R * 1.22, 0.8, 0], [R * 1.75, 3.2, 0], [R * 3.2, 8, 0]].map(V)), 70, 0.075, 12).scale(1, 1, 2), a), liq = new THREE.Mesh(hondura(new THREE.CircleGeometry(1, 60).rotateX(-Math.PI / 2), 0.9), matSalsa); g.add(sombras(new THREE.Mesh(taza, a)), sombras(mango), liq);
  return { g, R, llenar(k) { liq.visible = k > 0.02; liq.position.y = mezclar(-R * 0.7, -0.08, k); liq.scale.setScalar(R * mezclar(0.5, 0.95, Math.sqrt(k))); }, /** punto del labio por donde gotea, en el espacio del padre */ labio() { const z = g.rotation.z; return [g.position.x - Math.cos(z) * R * g.scale.x, g.position.y - Math.sin(z) * R * g.scale.x, g.position.z]; } };
}
/** Punto más alto de un trozo cerca de (x, z), en su espacio propio. */
export function cima(trozo, x = 0, z = 0, r = 0.09) { const p = trozo.children[0].geometry.attributes.position; let m = [x, -9, z]; for (let i = 0; i < p.count; i += 1) if (Math.hypot(p.getX(i) - x, p.getZ(i) - z) < r && p.getY(i) > m[1]) m = [p.getX(i), p.getY(i), p.getZ(i)]; return m; }

/** Gotas dentro del corte. Van en `mitades[0]`; `borde` sale de `crearCorte`. `poner(t, { nace, llega, sale })`:
 *  nace y llega 0..1 (de la carne a la capa); sale 0..1 las expulsa hacia afuera (18 y 19). */
export function crearGotasHumedad(borde, material, n = 34) {
  const geo = new THREE.SphereGeometry(1, 26, 18), p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const y = p.getY(i); if (y > 0) { const k = 1 - 0.42 * y * y; p.setXYZ(i, p.getX(i) * k, y * 1.45, p.getZ(i) * k); } } geo.computeVertexNormals(); hondura(geo, -1);
  const m = new THREE.InstancedMesh(geo, material, n), o = new THREE.Object3D(); m.frustumCulled = false; m.castShadow = true; m.renderOrder = 4;
  // Racimos y claros: unas se amontonan, otras quedan sueltas a media carne; nunca una fila a la misma distancia del borde.
  const RAC = [0.35, 0.95, 1.5, 2.35, 3.05, 5.15, 5.75], datos = Array.from({ length: n }, (_, i) => { const suelta = i % 4 === 0, a = suelta ? azar(i * 3.7 + 2) * 6.28318 : RAC[Math.floor(azar(i * 1.9 + 4) * RAC.length)] + (azar(i * 2.7) + azar(i * 5.1) - 1) * 0.42, q = borde(a), hondo = azar(i * 5.7 + 1); return { a, by: q[1], bz: q[2], r0: 0.08 + azar(i + 7) * 0.5, r1: suelta ? 0.56 + 0.3 * hondo : 0.94 - 0.3 * hondo ** 1.6, tarde: azar(i * 2.3 + 1) * 0.45, tam: 0.024 + azar(i * 3.1) ** 2.2 * 0.066, giro: Math.atan2(q[2], q[1]), gira: (azar(i * 4.3) - 0.5) * 1.5 }; });
  return { m, datos, poner(t, { nace = 1, llega = 0, sale = 0, tiembla = 0 }) {
    datos.forEach((d, i) => { const u = paso(d.tarde, d.tarde + 0.55, llega), e = paso(d.tarde * 0.8, d.tarde * 0.8 + 0.3, nace), s = paso(d.tarde * 0.9, d.tarde * 0.9 + 0.5, sale), r = mezclar(mezclar(d.r0, d.r1, u), 1.35, s), vaiven = Math.sin(t * 3 + i) * 0.012 * (1 - u) + Math.sin(u * 9 + i) * 0.03 * u * (1 - u) * 4 + Math.sin(t * 47 + i * 2.1) * 0.022 * tiembla, ap = paso(0.85, 1, u) * (1 - s);
      const c = Math.cos(d.giro), k = Math.sin(d.giro), hin = 1 + tiembla * (0.18 + 0.12 * Math.sin(t * 38 + i)); o.position.set(0.15 + Math.sin(u * Math.PI) * 0.05, d.by * r - k * vaiven, d.bz * r + c * vaiven); o.rotation.set(d.giro * (1 - ap) + d.gira * ap, 0, 0); const q = Math.max(0.0001, d.tam * e * hin * (1 - paso(0.35, 0.8, s))); o.scale.set(q * (1 - 0.35 * ap), q * (1 + 0.35 * u * (1 - u) * 4 - 0.22 * ap), q * (1 + 0.12 * ap)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true;
  } };
}
/** Estallido: cada gota revienta en un chorro de vapor que atraviesa la capa y se abre hacia afuera. Va en `mitades[0]`; `gotas` es lo que devuelve `crearGotasHumedad`. `poner(t, sale 0..1, sigue 0..1)`: `sigue` deja vapor continuo después. */
export function crearEstallido(gotas, op = 0.36) {
  const v = crearVapor(gotas.datos.length * 3, 1), NP = 170, chispa = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#f3fbff', transparent: true, opacity: 0.85 }), NP), o = new THREE.Object3D(), g = new THREE.Group(); chispa.frustumCulled = false; chispa.renderOrder = 7; g.add(v.g, chispa); v.g.children.forEach((s) => { s.renderOrder = 6; s.material.color.set('#fff8ee'); s.material.depthTest = false; });
  return { g, poner(t, sale, sigue = 0) {
    g.visible = sale > 0.001; if (!g.visible) return;
    v.g.children.forEach((s, i) => { const d = gotas.datos[Math.floor(i / 3)], j = i % 3, f = t * (0.9 + azar(i) * 0.5) + azar(i + 3), vivo = sale >= 1 ? f - Math.floor(f) : 0, ini = d.tarde * 0.9 + j * 0.07, u = Math.min(1, Math.max(0, (sale - ini) / 0.55)), cont = sale >= 1, w = cont ? vivo : u, r = mezclar(d.r1, 1.45 + azar(i * 2.9) * 0.75, 1 - (1 - w) ** 2.2), sube = Math.max(0, w - 0.3) * 0.5, abre = (azar(i * 7.3) - 0.5) * 0.35 * w;
      s.position.set(0.24 + azar(i + 9) * 0.25, d.by * r + sube, d.bz * r + abre); const e = 0.14 + w * (0.7 + azar(i + 5) * 0.4), chorro = 1.3 + 1.5 * (1 - w); s.scale.set(e, e * chorro, 1); if (d.by < -0.15) s.position.y += w * 0.9; s.material.opacity = op * (cont ? sigue * 0.55 : 1) * paso(0, 0.12, w) * (1 - paso(0.45, 1, w)); s.material.rotation = Math.atan2(d.by, -d.bz) - Math.PI / 2; });
    for (let i = 0; i < NP; i += 1) { const d = gotas.datos[i % gotas.datos.length], u = Math.min(1, Math.max(0, (sale - d.tarde * 0.9 - azar(i) * 0.1) / 0.4)), r = mezclar(d.r1, 1.25 + azar(i * 3.3) * 0.85, 1 - (1 - u) ** 2), ab = (azar(i * 6.1) - 0.5) * 0.7 * u; o.position.set(0.3, d.by * r - ab * Math.sin(d.giro), d.bz * r + ab * Math.cos(d.giro)); o.scale.setScalar(u <= 0 || u >= 1 ? 0.0001 : (0.008 + azar(i + 20) ** 3 * 0.024) * (1 - u * u)); o.updateMatrix(); chispa.setMatrixAt(i, o.matrix); } chispa.instanceMatrix.needsUpdate = true;
  } };
}
/** Vapor que sale de las hebras y choca con la capa por dentro. Va en `mitades[0]`. */
export function crearVaporCorte(borde, n = 22, op = 0.5) {
  const v = crearVapor(n, 1); return { g: v.g, poner(t, k = 1) { v.g.children.forEach((s, i) => { const f = t * (0.75 + azar(i) * 0.35) + azar(i + 3), u = f - Math.floor(f), a = azar(i * 1.7 + Math.floor(f) * 3.1) * 6.283, q = borde(a), r = mezclar(0.12, 0.9, 1 - (1 - u) ** 1.7), choca = paso(0.6, 1, u); s.position.set(0.26, q[1] * r, q[2] * r); s.scale.set(0.34 + u * 0.35 + choca * 0.3, 0.34 + u * 0.35, 1); s.material.opacity = k * op * paso(0, 0.2, u) * (1 - paso(0.72, 1, u)); s.material.rotation = i + u * 1.5; }); } };
}
