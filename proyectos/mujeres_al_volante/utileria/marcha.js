// Los dos en el carro en marcha, de noche: ella al volante, él de copiloto y los dos con cinturón (beats 11 a 13).
import * as THREE from 'three';
import { calle } from './lugar.js';
import { cabina, lucesCabina, sentado, regazo, manoVolante } from './cabina.js';
import { cinturon } from './cinturon.js';

/** Un solo decorado para todos los planos de un beat. `.ver(partes)` parte siempre de la cabina completa. */
export function marcha(el, ella, { interior = 0 } = {}) {
  const g = new THREE.Group(); const c = cabina().encender(1).ponerLlave(true, -0.9); const ca = calle(); ca.position.y = -0.42; g.add(c, ca); g.luces = lucesCabina(g, 'noche', { celular: 0.001, interior: interior || 0.001 });
  const base = Object.fromEntries(Object.entries(g.luces).filter(([, l]) => l.isLight).map(([k, l]) => [k, l.intensity])); base.interior = 1; base.celular = 1.1;
  /** Factor de cada luz sobre la de noche; interior y celular van en intensidad propia. */
  g.luz = (k = {}) => { for (const n of Object.keys(base)) g.luces[n].intensity = base[n] * (k[n] ?? (n === 'interior' || n === 'celular' ? 0 : 1)); return g; };
  const cintos = { el: cinturon(el, 'copiloto'), ella: cinturon(ella, 'conductora') }; g.add(cintos.el, cintos.ella);
  g.cabina = c; g.calle = ca;
  g.ver = (q = {}) => { c.ver({ techo: true, puertaI: true, puertaD: true, asientos: true, retrovisor: true, parabrisas: true, cofre: true, pilares: true, atras: true, ...q }); c.asientoD.visible = c.asientoI.visible = true; return g; };
  /** Sienta a cada uno; `el` o `ella` en null lo deja fuera, con su cinturón. */
  g.sentar = ({ el: a, ella: b }) => { for (const [p, q, puesto, k] of [[el, a, 'copiloto', 'el'], [ella, b, 'conductora', 'ella']]) { cintos[k].visible = !!q; if (!q) continue; const s = sentado(p, puesto); const manos = k === 'el' ? regazo(p) : { manoI: manoVolante(p, 'I'), manoD: manoVolante(p, 'D') }; p.posar({ ...s, ...manos, ...q, inclina: s.inclina + (q.inclina || 0) }); cintos[k].poner(); } return g; };
  return g;
}
