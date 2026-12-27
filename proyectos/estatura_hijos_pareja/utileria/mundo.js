// El único comedor del video: familia, marco de los nietos, muñecos de papel, cuenta de la servilleta y marcas de estatura.
// Lo comparten las escenas de beats/ y el banco de piezas: así un cambio se ve en todas partes.
import * as THREE from 'three';
import { crearCena, crearFamiliar, medirDePie, U } from './familia.js';
import { crearMuneco } from './papel.js';
import { crearMarcoNietos } from './marco_nietos.js';
import { marcaEstatura } from './marcas.js';
import { crearServilleta, crearPluma, crearMedidor } from './cuenta.js';
import { MESA, tenedorDeMesa } from './comedor.js';
import { colgarRetrato } from './retrato.js';

export const TODOS = ['novio', 'hermano', 'hija', 'suegra', 'cuarto', 'sillas', 'tenedor'];
let unico = null;
/** Un solo comedor para el banco y las escenas; se cuelga del beat que toque. */
export function cena() {
  if (unico) return unico; const e = crearCena(); const extra = {}; const sumar = (k, o) => { extra[k] = o; e.grupo.add(o.grupo || o); return o; };
  sumar('nina', crearFamiliar('nina')); { const t = sumar('tenedorNina', tenedorDeMesa()); t.position.set(0.325, MESA + 0.004, -0.17); t.rotation.y = -0.09; } sumar('marco', crearMarcoNietos()).position.set(-0.95, 3.1, -2.72);
  const regla = new THREE.Group(); for (const [cm, c, x] of [[155, '#74409a', -1.65], [160, '#c57d12', -0.6], [163, '#1f8f7c', 0.45], [179, '#c4472f', 1.6]]) { const m = marcaEstatura(cm, c, cm * U); m.position.x = x + (cm === 179 ? -0.52 : 0.52); if (cm === 179) m.children.forEach((o) => { o.position.x *= -1; }); m.position.z = 0.2; regla.add(m); } sumar('regla', regla);
  const M = { papa: crearMuneco('papa', { cm: 163 }), mama: crearMuneco('mama', { cm: 160 }), hijo: crearMuneco('hijo', { cm: 168 }), nino: crearMuneco('nino', { cm: 118 }), nina: crearMuneco('nina', { cm: 118 }), pediatra: crearMuneco('pediatra', { cm: 163 }), hijo2: crearMuneco('hijo', { cm: 168 }), hijo3: crearMuneco('hijo', { cm: 168 }) }; const papel = new THREE.Group(); papel.add(...Object.values(M)); sumar('papel', papel);
  e.hoja = sumar('hoja', crearServilleta()); e.pluma = sumar('pluma', crearPluma()); e.medidor = sumar('medidor', crearMedidor());
  e.M = M; e.extra = extra; const sitios = [...e.platos.children, ...e.vasos.children, ...e.servilletas.children, e.fuente].map((o) => [o, o.position.clone()]);
  /** Mesa como queda cuando él aparta su plato: sitio libre al centro para la servilleta. El vaso es un par (agua, vidrio). */
  e.despejar = () => { const v = e.vasos.children; const mover = (i, x, z) => { for (const o of [v[i * 2], v[i * 2 + 1]]) o.position.set(x, MESA, z); }; mover(0, -0.52, 0.0); mover(1, 0.42, -0.38); mover(3, -0.42, 0.62); e.platos.children[1].position.set(0.47, MESA, 0.0); e.fuente.position.set(0.71, 0, 0.17); e.servilletas.visible = false; e.cubiertos.children[0].visible = false; };
  /** La servilleta de la cuenta delante del novio, para que él la lea. */
  e.ponerHoja = (o = {}) => { const { x = -0.10, z = -0.02, giro = Math.PI, y = MESA + 0.001, vuelco = 0 } = o; e.hoja.visible = true; e.hoja.doblar(o.dobla ?? 0); e.hoja.colocar(x, y, z, giro, vuelco); return e.hoja; };
  /** Deja visible solo lo pedido: nombres de personas, 'cuarto', 'sillas', 'tenedor' y extras. */
  e.solo = (...ver) => { e.medidor.rotation.x = 0; extra.marco.rotation.z = 0; for (const [o, p] of sitios) o.position.copy(p); for (const o of [...e.cubiertos.children, ...e.vasos.children]) o.visible = true; for (const q of ['novio', 'hija', 'hermano', 'suegra']) { e[q].cabeza.visible = e[q].cuello.visible = true; e[q].lentes.position.set(0, 0, 0); e[q].lentes.rotation.set(0, 0, 0); for (const o of e[q].ojos) o.pestanas.visible = true; } for (const q of ['novio', 'hermano', 'hija', 'suegra']) e[q].grupo.visible = ver.includes(q); for (const q of ['cuarto', 'sillas', 'tenedor']) e[q].visible = ver.includes(q); e.reves.visible = e.luces.relleno.visible = false; e.platos.children.forEach((p) => { p.visible = true; p.children.forEach((o) => { o.visible = !o.userData.nina; }); }); for (const k of ['fotos', 'fuente', 'servilletas', 'platos', 'vasos', 'cubiertos', 'mesa']) e[k].visible = true; for (const [k, o] of Object.entries(extra)) (o.grupo || o).visible = ver.includes(k); };
  e.muñecos = (...ver) => { for (const [k, o] of Object.entries(M)) { o.visible = ver.includes(k); if (o.rotation.x || o.userData.movido) { o.rotation.x = 0; o.userData.movido = false; o.hundir(0).plegar(0); } } };
  window.__E__ = e; window.__MEDIR__ = () => Object.fromEntries(['novio', 'hija', 'hermano', 'suegra'].map((q) => [q, medirDePie(e[q])]));
  e.retratar = colgarRetrato(e); unico = e; return e;
}
/** Envuelve un plano: cuelga el comedor del beat que se dibuja, deja hecho el retrato de la pared (una sola vez) y le pasa la escena completa. */
export const montarEn = (montar) => (e, camara, t) => { cena(); e.suelto.add(unico.grupo); unico.ambiente = window.__VIDEOCODE_CTX__?.escena?.environment || null; unico.retratar(e.suelto); montar(unico, camara, t); };
