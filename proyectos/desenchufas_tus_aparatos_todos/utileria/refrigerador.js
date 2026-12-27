// Refrigerador del canal a tamaño real: 0,72 × 1,72 × 0,58, sin papeles en la puerta y azul claro (el verde es del dinero). Origen: centro en el piso; mira a +Z.
// .abrir(k) puerta (bisagra a la izquierda) y luz de dentro · .iman (visible con .conIman(k)) · .sitioRecibo: cuelga aquí crearRecibo() y queda bajo el imán, pegado a la puerta
// .entrada = ancla del cable, costado izquierdo abajo.
import * as THREE from 'three';
import { crearRefri, REFRI } from './_reuso/lavar_el_pollo/utileria/refri.js';
import { MAT, cajaR, grupo, ancla } from './materiales.js';
import { girada } from './formas2a.js';
import { sombraContacto } from './sombra.js';

const E = 0.555; export const REFRIGERADOR = { w: REFRI.w * E, h: REFRI.h * E, d: REFRI.d * E };
export function crearRefrigerador() {
  const g = grupo(); const r = crearRefri({ color: '#BFD0E6' }); r.grupo.scale.setScalar(E); g.add(r.grupo); const hoja = r.papeles[0].parent; const iman = r.papeles[0].children[1]; for (const p of r.papeles) p.visible = false;
  const sitio = grupo(); sitio.scale.setScalar(1 / E); sitio.position.set(-0.10, 2.08, 0.1700); hoja.add(sitio); iman.position.set(-0.10 + 0.068 / E, 2.08 + 0.254 / E, 0.180); hoja.add(iman); g.iman = iman; g.sitioRecibo = sitio; g.puerta = r.puerta;
  const luz = []; r.grupo.traverse((o) => { if (o.isPointLight) luz.push(o); }); g.abrir = (k = 0) => { r.abrir(k); const q = Math.min(1, k * 6); luz.forEach((l) => { l.intensity = 0.55 * q; l.distance = 1.6; }); return g; }; g.conIman = (k = 1) => { iman.visible = k > 0.01; iman.scale.setScalar(Math.max(0.01, k)); return g; };
  g.add(sombraContacto(0.42, 0.34, { fuerza: 0.5, y: 0.0014 })); const x = -REFRIGERADOR.w / 2; g.add(cajaR(0.010, 0.026, 0.026, MAT.hueco, x - 0.002, 0.120, -0.17, 0.003)); g.entrada = girada(ancla(g, x - 0.008, 0.120, -0.17), 0, -Math.PI / 2); return g.abrir(0).conIman(0);
}
