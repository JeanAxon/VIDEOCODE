// Aire de pared: 0,85 × 0,29 × 0,20. Origen: centro de su espalda, tocando la pared (SITIOS.aire); mira a +Z.
// .abrir(k) baja la lama · .soplar(t, k) cintas de aire frío (llámalo cada fotograma) · .piloto(k) · .entrada = ancla del cable, costado derecho.
// rutaAire(clavija.salida, aire.entrada): cable corto con una caída suave, pegado a la pared (enchufe E). Sirve para cable y flujo.
import * as THREE from 'three';
import { MAT, PALETA, cajaR, cil, pieza, grupo, ancla, enMundo } from './materiales.js';
import { crearPiloto, girada } from './formas2a.js';
import { crearCintas } from './cintas.js';
import { ruta, RADIO } from './cable.js';

const perfil = (muesca) => { // plano (fondo, alto)
  const s = new THREE.Shape(); s.moveTo(0, -0.135); s.lineTo(0.088, -0.145); if (muesca) { s.lineTo(0.092, -0.098); s.quadraticCurveTo(0.13, -0.060, 0.176, -0.052); s.lineTo(0.1965, -0.062); } else { s.quadraticCurveTo(0.165, -0.138, 0.1965, -0.062); }
  s.bezierCurveTo(0.203, -0.02, 0.203, 0.06, 0.196, 0.100); s.quadraticCurveTo(0.188, 0.143, 0.145, 0.145); s.lineTo(0, 0.145); s.closePath(); return s;
};
const tira = (forma, w, mat, x0, b = 0.003) => { const g = new THREE.ExtrudeGeometry(forma, { depth: w - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b * 0.6, bevelSegments: 4, curveSegments: 20 }); g.translate(0, 0, b); g.rotateY(-Math.PI / 2); g.translate(x0 + w, 0, 0); return pieza(g, mat); };
export function crearAire() {
  const g = grupo(); const W = 0.85; const tapa = 0.020; const blanco = new THREE.MeshPhysicalMaterial({ color: '#F7F4EC', roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.3 }); const gris = new THREE.MeshStandardMaterial({ color: '#C9CDD2', roughness: 0.6 });
  g.add(tira(perfil(true), W - 2 * tapa + 0.006, blanco, -W / 2 + tapa - 0.003, 0), tira(perfil(false), tapa, blanco, -W / 2), tira(perfil(false), tapa, blanco, W / 2 - tapa));
  // Boca oscura con aletas verticales
  const boca = tira((() => { const s = new THREE.Shape(); s.moveTo(0.089, -0.143); s.lineTo(0.093, -0.096); s.quadraticCurveTo(0.13, -0.058, 0.176, -0.051); s.lineTo(0.174, -0.056); s.quadraticCurveTo(0.13, -0.066, 0.099, -0.100); s.lineTo(0.095, -0.143); s.closePath(); return s; })(), W - 2 * tapa, MAT.hueco, -W / 2 + tapa, 0); g.add(boca);
  // Rodillo al fondo y 13 aletas que llenan la boca: arriba entran en el techo curvo, abajo en el borde de atrás; una varilla las une.
  const rodillo = pieza(new THREE.CylinderGeometry(0.019, 0.019, W - 2 * tapa, 18), new THREE.MeshStandardMaterial({ color: '#4A505A', roughness: 0.7, flatShading: true }), 0, -0.092, 0.110); rodillo.rotation.z = Math.PI / 2; g.add(rodillo);
  const hoja = new THREE.Shape(); hoja.moveTo(0.088, -0.143); hoja.lineTo(0.090, -0.094); hoja.quadraticCurveTo(0.128, -0.054, 0.178, -0.048); hoja.lineTo(0.180, -0.069); hoja.lineTo(0.098, -0.131); hoja.lineTo(0.095, -0.143); hoja.closePath();
  for (let i = 0; i < 13; i += 1) g.add(tira(hoja, 0.003, gris, -0.3615 + i * 0.06, 0)); const varilla = cil(0.0022, 0.0022, W - 2 * tapa, gris, 0, -0.088, 0.146, 12); varilla.rotation.z = Math.PI / 2; g.add(varilla);
  // Lama: gira por su borde de atrás
  const eje = grupo(); eje.position.set(0, -0.141, 0.096); const ang = Math.atan2(0.076, 0.103); const lama = grupo(cajaR(W - 2 * tapa - 0.006, 0.007, 0.126, blanco, 0, 0, 0.063, 0.003)); eje.add(lama); g.add(eje);
  g.abrir = (k = 0) => { lama.rotation.x = -ang + (ang + 0.16) * k; return g; };
  // Junta del frente y rejilla de arriba
  g.add(cajaR(W - 0.05, 0.0022, 0.003, gris, 0, 0.062, 0.2005, 0.0008)); for (let i = 0; i < 9; i += 1) g.add(cajaR(W - 0.09, 0.004, 0.0065, MAT.hueco, 0, 0.1455, 0.022 + i * 0.013, 0.001));
  const p = crearPiloto(0.0045); p.position.set(0.355, -0.020, 0.2030); g.add(p); g.piloto = (k = 1) => { p.poner(k); return g; };
  const frio = crearCintas({ n: 12, ancho: 0.66, largo: 0.95, grosor: 0.060, color: PALETA.frio, onda: 0.030, opacidad: 0.85, abre: 0.18, dobla: [0.11, 0.16, 0.35, 1.25] }); frio.position.set(0, -0.078, 0.135); frio.rotation.x = Math.PI / 2; // sale entre las aletas, pasa sobre la lama y cae desde su borde
  g.add(frio); g.soplar = (t, k = 1) => { frio.actualizar(t, k); return g; };
  g.add(cajaR(0.010, 0.020, 0.020, MAT.hueco, W / 2 + 0.002, -0.095, 0.035, 0.003)); g.entrada = girada(ancla(g, W / 2 + 0.007, -0.095, 0.035), 0, Math.PI / 2); return g.abrir(0).piloto(0);
}
export function rutaAire(salida, entrada, { radio = RADIO.normal } = {}) { const a = enMundo(salida); const b = enMundo(entrada); return ruta([a, [a.x, a.y - 0.012, a.z + 0.030], [a.x - 0.012, a.y - 0.10, a.z + 0.012], [(a.x + b.x) / 2 + 0.01, Math.min(a.y, b.y) - 0.15, 0.035], [b.x + 0.035, b.y - 0.07, 0.034], [b.x + 0.025, b.y - 0.006, b.z], b], { suelo: null, pared: 0.001, radio }); }
