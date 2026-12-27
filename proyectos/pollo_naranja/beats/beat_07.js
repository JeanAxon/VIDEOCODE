// 07 · Vuelve la tacita; los grumos feos son los picos que crujen.
import * as THREE from 'three';
import { definirBeat } from '../utileria/beat.js';
import { crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { enfocar } from '../utileria/estudio.js';
import { crearGrumos, crearNube, crearSeco } from '../utileria/capa.js';
import { crearMigas, crearTrozo } from '../utileria/pollo.js';
import { mezclar, paso } from '../utileria/ruido3d.js';
import { crearCinta, crearMaterialLiquido } from '../utileria/salsa.js';
import { crearCuencoCapa, crearTacita, crearTenedor } from '../utileria/utensilios.js';

export default definirBeat('beat_07', ['dos', 'tenedor', 'grumos', 'crujen'], ({ g }, cuando) => {
  const V = cuando('apartaste') - 0.35, R = cuando('revuelve'), C = cuando('Salen') - 0.08, G = cuando('grumos'), D = cuando('picos'), Q = cuando('crujen');
  const seco = crearSeco(), grumos = crearGrumos(60), tac = crearTacita(), eje = new THREE.Group(), hilo = crearCinta(0.1, crearMaterialLiquido({ claro: '#d98a34', hondo: '#8a4512', aFino: 0.8, aHondo: 0.96, luz: 0.08 })), ten = crearTenedor(), nube = crearNube(0.9, 0.3), pico = crearTrozo({ semilla: 5, estado: 'harina', rug: 1.35 }), punta = crearTrozo({ semilla: 6, control: pico.estado, rug: 1.5 }), migas = crearMigas(60, 3, 0.9);
  tac.g.rotation.y = Math.PI; eje.add(tac.g); eje.scale.setScalar(1.15); g.add(crearTabla(7.8, 5.8), poner(crearMesa(), 0, -0.29, 0), crearCuencoCapa(), seco.m, grumos.g, eje, hilo.m, ten, nube.g, pico.g, punta.g, migas.g);
  return (t) => {
    const cerca = t >= C, gr = paso(R + 0.1, C, t); seco.poner({ nivel: 0.72, a: 0.13, b: 0.13, junta: 1, moja: 1.15 * paso(V + 0.2, V + 1.3, t), grumos: gr }); grumos.poner(gr * (1 + 0.4 * paso(C + 0.1, G + 0.7, t)), seco, cerca ? 0.75 : 0);
    const e = paso(0.05, 0.6, t) * (1 - paso(R - 0.35, R - 0.02, t)), z = 1.2 * paso(V - 0.35, V + 0.05, t) * (1 - paso(V + 1.05, V + 1.3, t)), s = 1.15, tx = mezclar(-5, -1.35, e), ty = mezclar(3.6, 2.75, e); eje.visible = e > 0.01 && !cerca; eje.position.set(tx, ty, 0.2); eje.rotation.z = -z; tac.llenar(0.62 * (1 - paso(V, V + 1.1, t)));
    const lx = tx + s * (0.77 * Math.cos(z) + 0.84 * Math.sin(z)), ly = ty + s * (-0.77 * Math.sin(z) + 0.84 * Math.cos(z)); hilo.m.position.set(lx - 0.09, 0, 0.2); hilo.poner(t, mezclar(ly, 0.9, paso(V + 1.0, V + 1.2, t)), mezclar(ly, 0.88, paso(V, V + 0.22, t) ** 1.5), t > V && t < V + 1.2);
    const f = paso(R - 0.35, R, t), an = (t - R) * 7.4; ten.visible = f > 0.01 && !cerca; ten.position.set(Math.cos(an) * 0.75, mezclar(5, 1.55, f), 0.2 + Math.sin(an) * 0.6); ten.rotation.set(0.15, 0.3, -0.32 + Math.sin(an) * 0.08); nube.g.position.set(0, 0.9, 0.2); nube.poner(t - R - 0.1);
    const sale = paso(C + 0.25, G + 0.45, t), q = t - Q, roto = q > 0; pico.g.visible = punta.g.visible = cerca; pico.estado.poner('harina', 'dorado', paso(D - 0.5, D + 0.4, t)); const tiembla = roto ? Math.exp(-q * 9) * Math.sin(q * 70) * 0.03 : 0;
    pico.g.scale.setScalar(0.05 + 0.6 * sale); pico.g.position.set(tiembla, 0.85 + 0.42 * sale, 0.1); pico.g.rotation.y = 0.5 + (t - C) * 0.12; const u = Math.max(0, q); punta.g.scale.setScalar(0.02 + 0.3 * sale); punta.g.position.set(0.2 + tiembla + u * 1.5, Math.max(1.05, 0.95 + 0.88 * sale + u * 1.7 - 5.5 * u * u), 0.22 + u * 0.7); punta.g.rotation.set(0.4 + Math.min(u, 0.55) * 5, 0.8, -Math.min(u, 0.55) * 7);
    migas.g.position.set(0.2, 0.75, 0.2); migas.poner(q, 0.3); const p = t - C, h = paso(G + 0.4, Q, t);
    if (!cerca) enfocar([0.35 + t * 0.06, 7.0 - paso(R - 0.2, C, t) * 1.1, 10.1 - t * 0.16], [0, 1.0 + 0.35 * e, 0.2], { nitida: 5, fuerza: 0.74 }); else enfocar([0.5 - p * 0.12, 4.5 - h * 0.5, 7.4 - h * 0.7], [0.03, 1.25 + 0.1 * h, 0.15], { nitida: 2.6, fuerza: 0.78 });
  };
});
