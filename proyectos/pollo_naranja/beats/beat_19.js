// 19 · Por qué el tuyo no crujía: el agua quedó atrapada en la capa. Primera fritura, la carne; segunda, la capa.
import { matHumedad } from './beat_02.js';
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearCuchillo, crearMesa, crearPlato, crearTabla, poner } from '../utileria/cocina.js';
import { crearGotasHumedad } from '../utileria/descanso.js';
import { crearRotulo, crearVapor, enfocar } from '../utileria/estudio.js';
import { crearCorte, crearMigas } from '../utileria/pollo.js';
import { llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearCharco, matAguada } from '../utileria/salsa.js';

export default definirBeat('beat_19', ['tuyo', 'crujia', 'primera', 'carne', 'segunda', 'capa'], ({ g, capa }, cuando) => {
  const { p, ver } = crearPlanos(g, 3), K = cuando('crujia'), R = cuando('receta'), C1 = cuando('primera') - 0.24, P1 = cuando('primera'), S2 = cuando('segunda'), Q = cuando('seca') + 0.14, C2 = Q - 0.08;
  const bl = crearCorte({ semilla: 9, blando: true, sy: 0.8, sx: 1.2, sz: 1 }), gotas = crearGotasHumedad(bl.borde, matHumedad, 44); bl.mitades[0].add(gotas.m); gotas.m.scale.set(1, 0.95, 0.95); bl.g.position.y = 0.5; p[0].add(crearMesa('#8b8176', '#4a4038'), crearPlato('#e9e6df', 3.1), poner(crearCharco(2.0, matAguada, 7, 0.06), 0, 0.06, 0), bl.g);
  const cr = crearCorte({ semilla: 3, propia: true }), vapor = crearVapor(7, 0.12, { desde: 1.2 }); cr.mitades[1].visible = false; cr.g.position.y = 0.58; p[1].add(crearTabla(), poner(crearMesa(), 0, -0.29, 0), cr.g, vapor.g);
  const h = crearCorte({ semilla: 3, propia: true }), cu = crearCuchillo(), migas = crearMigas(96, 5, 1.2, 0.45), v2 = crearVapor(8, 0.18); h.g.position.y = 0.58; p[2].add(crearTabla(), poner(crearMesa(), 0, -0.29, 0), h.g, cu, migas.g, v2.g);
  const r1 = crearRotulo(capa, { grande: '1.ª: LA CARNE', y: 92, tam: 70, tono: '#ffe9cf' }), r2 = crearRotulo(capa, { grande: '2.ª: LA CAPA', y: 172, tam: 70 });
  return (t) => {
    const n = ver(t, [C1, C2]); r1.poner(n ? llegar(P1 - 0.05, P1 + 0.22, t) : 0); r2.poner(n ? llegar(S2 - 0.05, S2 + 0.22, t) : 0);
    if (n === 0) {
      const a = paso(K, K + 0.55, t), z = paso(0, C1, t); bl.g.rotation.y = mezclar(-0.95, -1.36, paso(0.4, K + 0.5, t)); bl.mitades[1].position.set(a * 3.6, a * 0.5, a * 2.6); bl.mitades[1].rotation.set(0, a * 1.1, -a * 0.5); bl.mitades[1].visible = a < 0.98; gotas.poner(t, { nace: paso(K + 0.2, K + 0.7, t), llega: paso(R - 0.25, R + 0.75, t) }); bl.g.scale.set(1.08, 0.88, 1.08);
      enfocar([0.5, mezclar(4.0, 3.2, z), mezclar(10.4, 7.6, z)], [0, 0.55, 0], { frio: 1, nitida: 3 });
    } else if (n === 1) {
      const c = paso(P1, P1 + 0.35, t), s = paso(S2 - 0.16, S2 + 0.08, t), z = paso(C1, C2, t); cr.carne.uLuzC.value = c * (1 - s) * 0.3 - 0.42 * s; cr.carne.uLuzP.value = s * 0.75 - 0.3 * c * (1 - s); cr.estado.u.uCalor.value = 0.03 - 0.12 * c * (1 - s) + 0.32 * s; cr.g.rotation.y = mezclar(-1.42, -1.0, paso(P1, C2, t)); vapor.poner(t, 1 - s); const e = 1.18 + 0.05 * Math.sin(Math.min(1, Math.max(0, (t - S2 + 0.12) / 0.35)) * Math.PI); cr.g.scale.setScalar(e);
      enfocar([0.2, 3.1, mezclar(8.6, 7.6, z)], [0, 0.68, 0], { nitida: 3 });
    } else {
      const q = t - Q + 0.02, corta = paso(0, 0.1, q), abre = 1 - (1 - paso(0.12, 0.8, q)) ** 2; h.carne.uLuzP.value = 0.4; h.estado.u.uCalor.value = 0.1 + 0.22 * (1 - paso(0.1, 0.7, q));
      h.mitades.forEach((m, k) => { const s = k ? 1 : -1; m.position.set(s * (0.035 * corta + 0.6 * abre), 0, 0); m.rotation.set(0, s * abre * 0.95, -s * 0.05 * corta); }); cu.position.set(0, mezclar(2.1, 0.02, corta) + 4.8 * paso(0.24, 0.66, q), -0.3); cu.rotation.x = -0.12 * (1 - corta); migas.poner(q - 0.05); v2.g.visible = q > 0.2; v2.poner(t, paso(0.2, 0.6, q));
      const s = q > 0.08 && q < 0.35 ? Math.sin(q * 90) * 0.04 * (1 - q / 0.35) : 0, z = paso(C2, 7.6, t); enfocar([mezclar(1.6, 0.5, z) + s, 3.9, mezclar(10.0, 9.4, z)], [s, 0.62, 0]);
    }
  };
});
