// Radiador de aceite: 0,50 × 0,60 × 0,15. Origen: centro en el piso (SITIOS.calefactor); mira a +Z. El mando queda a la izquierda.
// .calentar(t, k) aletas en ámbar y aire cálido (cada fotograma) · .girar(k) perilla 0..1 (0 = apagado) · .perilla (grupo; ahí va la mano) · .entrada = ancla del cable, costado izquierdo.
import * as THREE from 'three';
import { MAT, PALETA, cajaR, placaR, cil, pieza, grupo, ancla, propio } from './materiales.js';
import { crearPiloto, girada } from './formas2a.js';
import { crearCintas } from './cintas.js';
import { sombraContacto } from './sombra.js';

export function crearCalefactor() {
  const g = grupo(); const crema = new THREE.MeshPhysicalMaterial({ color: '#F1EADB', roughness: 0.34, clearcoat: 0.3, emissive: '#FF8A2A', emissiveIntensity: 0 }); const gris = propio(MAT.oscuro); gris.color.set('#5B6270');
  const x0 = -0.108; const paso = 0.041; const y0 = 0.075; const H = 0.50;
  // Nueve aletas: placa de esquinas redondas vista de canto, con el centro más grueso
  for (let i = 0; i < 9; i += 1) { const x = x0 + i * paso; const a = placaR(0.138, H, 0.013, 0.045, crema); a.rotation.y = Math.PI / 2; a.position.set(x - 0.0065, y0 + H / 2, 0); const n = placaR(0.052, H - 0.06, 0.026, 0.024, crema); n.rotation.y = Math.PI / 2; n.position.set(x - 0.013, y0 + H / 2, 0); g.add(a, n); }
  for (const y of [y0 + 0.060, y0 + H - 0.060]) { const c = cil(0.024, 0.024, 0.37, crema, x0 + 4 * paso - 0.02, y, 0, 40); c.rotation.z = Math.PI / 2; g.add(c); }
  // Caja del mando con perilla y piloto
  const cx = -0.192; g.add(cajaR(0.100, H - 0.02, 0.128, crema, cx, y0 + H / 2, 0, 0.020, 6), cajaR(0.070, 0.300, 0.004, gris, cx, y0 + 0.320, 0.0640, 0.0018));
  const per = grupo(); per.position.set(cx, y0 + 0.375, 0.066); const d = cil(0.0225, 0.0245, 0.018, MAT.claro, 0, 0, 0.009, 48); d.rotation.x = Math.PI / 2; per.add(d, cajaR(0.0085, 0.043, 0.012, MAT.claro, 0, 0, 0.022, 0.003), cajaR(0.0028, 0.013, 0.001, MAT.hueco, 0, 0.0135, 0.0283, 0.0004)); g.add(per); g.perilla = per;
  for (let i = 0; i < 7; i += 1) { const a = -2.2 + i * (4.4 / 6); const m = cajaR(0.0022 + i * 0.0004, 0.0065, 0.0008, MAT.claro, cx + Math.sin(a) * 0.0315, y0 + 0.375 + Math.cos(a) * 0.0315, 0.0662, 0.0003); m.rotation.z = -a; m.castShadow = false; g.add(m); }
  g.girar = (k = 0) => { per.rotation.z = 2.2 - 4.4 * k; return g; };
  const p = crearPiloto(0.0040); p.position.set(cx, y0 + 0.260, 0.0664); g.add(p); for (let i = 0; i < 5; i += 1) g.add(cajaR(0.044, 0.0036, 0.0008, MAT.hueco, cx, y0 + 0.186 + i * 0.009, 0.0662, 0.0003));
  // Asa y ruedas
  for (const s of [-1, 1]) g.add(cajaR(0.016, 0.034, 0.030, gris, s * 0.075 + 0.055, y0 + H + 0.006, 0, 0.005)); g.add(cajaR(0.18, 0.014, 0.034, gris, 0.055, y0 + H + 0.024, 0, 0.006));
  for (const x of [-0.150, 0.185]) { g.add(cajaR(0.030, 0.016, 0.210, gris, x, 0.062, 0, 0.006), cajaR(0.022, 0.040, 0.026, gris, x, 0.075, 0, 0.004)); for (const z of [-0.088, 0.088]) { const r = cil(0.026, 0.026, 0.020, MAT.hueco, x, 0.026, z, 40); r.rotation.z = Math.PI / 2; const t = cil(0.012, 0.012, 0.0215, MAT.metal, x, 0.026, z, 28); t.rotation.z = Math.PI / 2; g.add(r, t, cajaR(0.026, 0.036, 0.012, gris, x, 0.046, z, 0.004), sombraContacto(0.032, 0.036, { dx: x, dz: z, fuerza: 0.6, y: 0.0016 })); } }
  g.add(sombraContacto(0.29, 0.13, { fuerza: 0.42, y: 0.0012 }));
  const aire = crearCintas({ n: 9, ancho: 0.34, largo: 0.62, grosor: 0.050, color: PALETA.ambar, onda: 0.028, opacidad: 0.8, abre: 0.15 }); aire.position.set(0.055, y0 + H + 0.02, 0.01); g.add(aire); const luz = new THREE.PointLight('#FF9A45', 0, 1.8, 1.6); luz.position.set(0.05, 0.40, 0.32); g.add(luz);
  g.calentar = (t = 0, k = 0) => { crema.emissiveIntensity = 0.16 * k; luz.intensity = 0.35 * k; p.poner(k, PALETA.ambar); aire.actualizar(t, k); return g; };
  g.add(cajaR(0.010, 0.022, 0.022, MAT.hueco, cx - 0.052, 0.110, 0, 0.003)); g.entrada = girada(ancla(g, cx - 0.057, 0.110, 0), 0, -Math.PI / 2); return g.calentar(0, 0).girar(0);
}
