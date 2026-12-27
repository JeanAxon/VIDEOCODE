// Mesita (0,46 × 0,52 × 0,38), lámpara (0,51 de alto) y puf (0,42 de alto). Origen: centro en el piso o en la mesa.
// MESA_ALTO = 0,52: alto donde se apoyan recibo, monedas y lámpara. lampara.encender(k) 0..1; lampara.foco = ancla del bombillo.
import * as THREE from 'three';
import { MAT, cajaR, cil, torno, curvaPerfil, pieza, grupo, ancla, lienzo } from './materiales.js';

export const MESA_ALTO = 0.52; export const MESA = { w: 0.46, d: 0.38 };
export function crearMesita() {
  const g = grupo(); const { w, d } = MESA; g.add(cajaR(w, 0.026, d, MAT.maderaClara, 0, MESA_ALTO - 0.013, 0, 0.009), cajaR(w - 0.04, 0.345, d - 0.035, MAT.madera, 0, 0.3225, 0, 0.010));
  for (const y of [0.235, 0.405]) { g.add(cajaR(w - 0.075, 0.150, 0.018, MAT.maderaClara, 0, y, d / 2 - 0.013, 0.006)); const t = torno(curvaPerfil([[0.0065, 0], [0.006, 0.004], [0.012, 0.008], [0.0135, 0.014], [0.009, 0.020], [0.0001, 0.021]]), MAT.laton, 32); t.rotation.x = Math.PI / 2; t.position.set(0, y, d / 2 - 0.005); g.add(t); }
  const pata = new THREE.MeshStandardMaterial({ color: '#8A5230', roughness: 0.55 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const p = cil(0.018, 0.011, 0.155, pata, x * (w / 2 - 0.05), 0.0775, z * (d / 2 - 0.05), 28); p.rotation.set(z * 0.09, 0, -x * 0.09); g.add(p); }
  return g;
}
const SUBE = 0.09; // la pantalla queda por encima del recibo, que se apoya en el cuerpo azul
export function crearLampara() {
  const g = grupo(); const azul = new THREE.MeshPhysicalMaterial({ color: '#4E6F95', roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  g.add(torno([[0.0001, 0], [0.066, 0], [0.068, 0.006], [0.064, 0.014], [0.030, 0.018], [0.0001, 0.018]], MAT.laton), torno(curvaPerfil([[0.024, 0.016], [0.036, 0.028], [0.060, 0.062], [0.066, 0.092], [0.056, 0.126], [0.031, 0.160], [0.018, 0.184], [0.0165, 0.200]]), azul), cil(0.0075, 0.0075, 0.15, MAT.laton, 0, 0.265, 0, 24));
  const luzMapa = lienzo(64, 256, (c) => { const d = c.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, '#8A5A2C'); d.addColorStop(0.42, '#E9A85A'); d.addColorStop(0.72, '#FFD08A'); d.addColorStop(1, '#C98744'); c.fillStyle = d; c.fillRect(0, 0, 64, 256); });
  const tela = new THREE.MeshStandardMaterial({ color: '#D9B98A', roughness: 0.95, emissive: '#ffffff', emissiveMap: luzMapa, emissiveIntensity: 0.6, side: THREE.DoubleSide });
  const n = 48; const geo = new THREE.CylinderGeometry(0.082, 0.128, 0.170, n * 4, 6, true); const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const a = Math.atan2(p.getZ(i), p.getX(i)); const k = 1 + 0.010 * Math.cos(a * n); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } geo.computeVertexNormals();
  const pantalla = pieza(geo, tela, 0, 0.330 + SUBE, 0); pantalla.castShadow = false; const ribete = (r, y) => { const t = pieza(new THREE.TorusGeometry(r, 0.0030, 12, 80), MAT.claroMate, 0, y + SUBE, 0); t.rotation.x = Math.PI / 2; t.castShadow = false; return t; };
  const bombillo = pieza(new THREE.SphereGeometry(0.026, 24, 18), new THREE.MeshBasicMaterial({ color: '#FFE9C0' }), 0, 0.300 + SUBE, 0); bombillo.castShadow = false; g.add(pantalla, ribete(0.129, 0.246), ribete(0.083, 0.414), bombillo);
  const luz = new THREE.PointLight('#FFB566', 0.3, 4.5, 1.5); luz.position.set(0, 0.36 + SUBE, 0.26); g.add(luz); g.foco = ancla(g, 0, 0.30 + SUBE, 0); g.luz = luz;
  g.encender = (k = 1) => { luz.intensity = 0.3 * k; tela.emissiveIntensity = 0.42 * k; bombillo.material.color.set('#FFE9C0').multiplyScalar(0.25 + 0.75 * k); return g; };
  return g;
}
export function crearPuf() {
  const tela = new THREE.MeshStandardMaterial({ color: '#6F86AE', roughness: 0.95 }); const perfil = [[0.0001, 0.010], [0.215, 0.010], [0.236, 0.030], [0.250, 0.110], [0.252, 0.210], [0.247, 0.320], [0.232, 0.385], [0.200, 0.410], [0.120, 0.420], [0.0001, 0.416]]; const g = grupo(); const c = torno(new THREE.SplineCurve(perfil.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(60).map((q) => [Math.max(0.0001, q.x), q.y]), tela, 96); const p = c.geometry.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const z = p.getZ(i); const a = Math.atan2(z, x); const k = 1 - 0.026 * Math.abs(Math.cos(a * 5)) ** 14; p.setX(i, x * k); p.setZ(i, z * k); } c.geometry.computeVertexNormals(); g.add(c);
  const vivo = pieza(new THREE.TorusGeometry(0.236, 0.006, 12, 96), new THREE.MeshStandardMaterial({ color: '#56709C', roughness: 0.9 }), 0, 0.381, 0); vivo.rotation.x = Math.PI / 2; const boton = pieza(new THREE.SphereGeometry(0.017, 24, 16), vivo.material, 0, 0.415, 0); boton.scale.y = 0.45; g.add(vivo, boton); return g;
}
