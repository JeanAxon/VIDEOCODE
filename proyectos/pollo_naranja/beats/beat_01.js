// 01 · Cruje el de restaurante; el tuyo queda blando y no es solo por la salsa.
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearCuchillo, crearMesa, crearPlato, crearTabla, poner } from '../utileria/cocina.js';
import { crearRotulo, crearVapor, enfocar } from '../utileria/estudio.js';
import { crearCorte, crearEstado, crearMigas, crearTrozo } from '../utileria/pollo.js';
import { azar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearCharco, crearCinta, matAguada, matSalsa } from '../utileria/salsa.js';

/** Plato lleno del restaurante. */
export function crearPlatoLleno(control) {
  const g = crearPlanos({ add() {} }, 1).p[0]; g.add(crearPlato('#20282c', 3.05), poner(crearCharco(2.2, matSalsa, 2, 0.1), 0, 0.06, 0));
  [[0, 0, 0, 3], [1.4, 0, 0.25, 4], [-1.4, 0, 0.35, 5], [0.68, 0, 1.35, 6], [-0.75, 0, 1.4, 4], [0.8, 0, -1.2, 5], [-0.8, 0, -1.15, 6], [0.62, 0.85, 0.45, 5], [-0.66, 0.83, 0.55, 6], [0, 0.88, -0.55, 4], [0.02, 1.6, 0.2, 3]].forEach(([x, y, z, s], i) => { const b = crearTrozo({ semilla: s, control, salpica: 18, NF: 140, NA: 170 }); b.g.position.set(x, 0.5 + y, z); b.g.rotation.y = i * 1.7; b.g.scale.setScalar(0.74); g.add(b.g); });
  return g;
}

export default definirBeat('beat_01', ['cruje', 'blando', 'salsa'], ({ g, capa }, cuando) => {
  const { p, ver } = crearPlanos(g, 4), B = cuando('naranja') + 0.3, C = cuando('El'), D = cuando('es') - 0.04, hunde0 = cuando('blando');
  const hero = crearCorte({ semilla: 3, salpica: 16 }), cuchillo = crearCuchillo(), migas = crearMigas(84, 3, 1.1), vapor = crearVapor(8, 0.2), brillo = crearEstado('dorado').glasear(1.6), lejos = crearPlatoLleno(brillo);
  hero.estado.glasear(1.6); lejos.position.set(-1.2, -0.29, -8); p[0].add(crearTabla(), poner(crearMesa(), 0, -0.29, 0), hero.g, cuchillo, migas.g, vapor.g, lejos);
  const cinta = crearCinta(0.12), vapor2 = crearVapor(9, 0.2, { ancho: 3, desde: 1.6 }), plato = crearPlatoLleno(brillo); p[1].add(crearMesa('#4a2210', '#140602'), plato, cinta.m, vapor2.g);
  const blando = crearCorte({ semilla: 9, blando: true, sy: 0.8, sx: 1.2, sz: 1 }), cuchillo2 = crearCuchillo(), charco = crearCharco(1.6, matAguada, 5, 0.06);
  p[2].add(crearMesa('#8b8176', '#4a4038'), crearPlato('#e9e6df', 2.9), poner(charco, 0, 0.06, 0), blando.g, cuchillo2);
  const solo = crearTrozo({ semilla: 9, estado: 'blando', sy: 0.8, sx: 1.2, sz: 1 }), charco2 = crearCharco(2.2, matAguada, 7, 0.07); p[3].add(crearMesa('#8b8176', '#4a4038'), crearPlato('#e9e6df', 3.1), poner(charco2, 0, 0.06, 0), solo.g);
  const titular = crearRotulo(capa, { grande: '¿Por qué el tuyo no cruje así?', y: 96, tam: 62, tono: '#fff7ea' });
  return (t) => {
    const n = ver(t, [B, C, D]); titular.poner(n === 0 || n === 3 ? 1 : 0);
    if (n === 0) {
      const corta = paso(0, 0.1, t + 0.03), abre = 1 - (1 - paso(0.12, 0.85, t)) ** 2; hero.g.position.y = 0.58;
      hero.mitades.forEach((h, k) => { const s = k ? 1 : -1; h.position.set(s * (0.035 * corta + 0.66 * abre), 0, 0); h.rotation.set(0, s * abre * 1.0, -s * 0.05 * corta); });
      cuchillo.position.set(0, mezclar(1.55, 0.02, corta) + 4.6 * paso(0.2, 0.62, t), -0.3); cuchillo.rotation.x = -0.12 * (1 - corta); migas.poner(t + 0.02); vapor.g.visible = t > 0.2; vapor.poner(t + 1, paso(0.2, 0.7, t));
      const s = t < 0.3 ? Math.sin(t * 90) * 0.04 * (1 - t / 0.3) : 0, k = paso(0, 0.9, t); enfocar([mezclar(4.6, 0.6, k) + s, mezclar(4.6, 3.9, k), mezclar(9.4, 11.6, k)], [s, 0.55, 0]);
    } else if (n === 1) { const q = t - B; plato.rotation.y = 0.1 + q * 0.22; vapor2.poner(t + 2); cinta.m.position.set(0.05, 0, 0.3); cinta.poner(t, 7, 2.3); enfocar([0.3, 5.4 - q * 0.5, 14.4 - q * 1.5], [0, 1.0, 0]);
    } else if (n === 2) {
      const q = t - C, h = paso(hunde0 - 0.12, hunde0 + 0.4, t), r = 1 + 0.14 * h; blando.g.position.y = 0.07 + 0.5 * (1 - 0.36 * h); blando.g.scale.set(r, 1 - 0.36 * h, r); blando.g.rotation.y = 0.35;
      blando.mitades.forEach((m, k) => { const s = k ? 1 : -1; m.rotation.z = s * 0.16 * h; m.position.x = s * 0.06 * h; }); charco.scale.set(0.8 + 0.4 * h, 1, 0.8 + 0.4 * h); cuchillo2.position.set(0, mezclar(2.3, 0.42, h), -0.3); cuchillo2.rotation.set(0, 0.35, 0); enfocar([3.2, 4.2, 10.4 - q * 0.8], [0, 0.6, 0], { frio: 1 });
    } else { const q = t - D, e = paso(0.1, 0.95, q); solo.estado.glasear(1.6).escurrir(mezclar(-0.4, 1.6, e)); solo.g.position.y = 0.52 - 0.06 * e; solo.g.scale.set(1.08 + 0.08 * e, 0.92 - 0.14 * e, 1.08 + 0.08 * e); solo.g.rotation.y = 0.4; charco2.scale.set(0.45 + 0.6 * e, 1, 0.45 + 0.6 * e); enfocar([-0.8 + q * 0.6, 4.4, 10.6 - q * 0.5], [0, 0.5, 0], { frio: 1 }); }
    void azar;
  };
});
