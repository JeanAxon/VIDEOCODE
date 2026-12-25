// El carro detenido y APAGADO, de noche: dos mitades con la misma luz (beats 14 y 15). Sin faros, sin tablero y sin llave puesta.
import * as THREE from 'three';
import { calle } from './lugar.js';
import { cabina, lucesCabina, sentado, regazo } from './cabina.js';
import { cinturon } from './cinturon.js';
import { tubo, mate, V3 } from './malla.js';

/** `.sentar([[persona, puesto, pose]])` sienta solo a quien se pasa y le ciñe el cinturón. `.ver(partes)` parte de la cabina completa. */
export function parada({ interior = 0 } = {}) {
  const g = new THREE.Group(); const c = cabina().encender(0).ponerLlave(false); const ca = calle().avanzar(5); ca.position.set(2.1, -0.42, 0); g.add(c, ca); g.luces = lucesCabina(g, 'quieto', { celular: 0.001, interior: interior || 0.001 }); g.cabina = c; g.calle = ca;
  const cintos = new Map(); const base = Object.fromEntries(Object.entries(g.luces).filter(([, l]) => l.isLight).map(([k, l]) => [k, l.intensity])); base.interior = 1; base.celular = 1.1;
  g.luz = (k = {}) => { for (const n of Object.keys(base)) g.luces[n].intensity = base[n] * (k[n] ?? (n === 'interior' || n === 'celular' ? 0 : 1)); return g; };
  const altas = c.asientoI.children.filter((o) => new THREE.Box3().setFromObject(o).min.y > 1.2); /** Cabecera del puesto de la conductora: se quita para ver la nuca desde atrás; `ver` la devuelve. */
  g.cabecera = (v) => { altas.forEach((o) => { o.visible = v; }); return g; };
  g.ver = (q = {}) => { ca.avanzar(5); g.cabecera(true); c.ver({ techo: true, puertaI: true, puertaD: true, asientos: true, retrovisor: true, parabrisas: true, cofre: true, pilares: true, atras: true, ...q }); return g; };
  g.sentar = (lista) => { for (const k of cintos.values()) k.visible = false; for (const [p, puesto, q] of lista) { const id = `${p.tipo}_${puesto}`; if (!cintos.has(id)) { const n = cinturon(p, puesto); cintos.set(id, n); g.add(n); } const s = sentado(p, puesto); const { dx = 0, ...r } = q; p.posar({ ...s, ...regazo(p), ...r, pos: [s.pos[0] + dx, s.pos[1], s.pos[2]], pies: s.pies.map((v) => [v[0] + dx, ...v.slice(1)]), inclina: s.inclina + (q.inclina || 0) }); cintos.get(id).visible = true; cintos.get(id).poner(); } return g; };
  g.cinto = (p, puesto) => cintos.get(`${p.tipo}_${puesto}`);
  return g;
}
/** Sitio de las llaves cuando cuelgan del retrovisor, entre los dos. El cordón rodea el espejo. */
export const COLGADAS = [0, 1.925, 0.548];
export const cordon = () => { const m = mate('#7a2f3a', { roughness: 0.8 }); const g = new THREE.Group(); g.add(tubo([V3(-0.004, 1.922, 0.548), V3(-0.016, 1.965, 0.545), V3(-0.018, 2.05, 0.535), V3(-0.014, 2.082, 0.500), V3(-0.010, 2.05, 0.466)], [0.0045, 0.0045], m, 30, 10), tubo([V3(0.004, 1.922, 0.548), V3(0.016, 1.965, 0.545), V3(0.018, 2.05, 0.535), V3(0.014, 2.082, 0.500), V3(0.010, 2.05, 0.466)], [0.0045, 0.0045], m, 30, 10)); return g; };
/** Deja a la vista solo un brazo de la persona (para una mano que entra en cuadro); sin lado, la muestra entera. */
export function soloBrazo(p, lado = null) { const m = lado && p.brazos[lado === 'I' ? 1 : 0]; const suyos = m ? [m.carne, m.manga, m.mano, m.puño] : null; for (const o of p.grupo.children) { o.userData.antes ??= o.visible; o.visible = suyos ? suyos.includes(o) : o.userData.antes; } }
