// 08 · Se aprieta contra la harina, se sacude y lo suelto se quema en el aceite.
import * as THREE from 'three';
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { crearVapor, enfocar } from '../utileria/estudio.js';
import { crearGrumos, crearLluvia, crearNube, crearPinzas, crearSeco } from '../utileria/capa.js';
import { crearMotas } from '../utileria/fritura.js';
import { RUG_HEROE, crearTrozo } from '../utileria/pollo.js';
import { mezclar, paso } from '../utileria/ruido3d.js';
import { crearBurbujas, crearCuchara, crearCuencoCapa, crearOlla } from '../utileria/utensilios.js';

export default definirBeat('beat_08', ['Aprieta', 'cubierto', 'Sacúdelo', 'quema'], ({ g }, cuando) => {
  const { p, ver } = crearPlanos(g, 2), H = cuando('harina'), B = cuando('cubierto'), S = cuando('Sacúdelo') - 0.08, L = cuando('suelta'), Q = cuando('quema'), golpes = [cuando('Aprieta') + 0.3, cuando('trozo') + 0.2, H + 0.72, B - 0.12];
  const seco = crearSeco(), grumos = crearGrumos(60), a = crearTrozo({ semilla: 3, estado: 'marinado', rug: RUG_HEROE }), cu = crearCuchara(), nubes = golpes.map(() => crearNube(1.1, 0.32)); cu.llenar(0); cu.g.scale.setScalar(1.35); p[0].add(crearTabla(7.8, 5.8), poner(crearMesa(), 0, -0.29, 0), crearCuencoCapa(), seco.m, grumos.g, a.g, cu.g, ...nubes.map((n) => n.g));
  const olla = crearOlla(), Y = 6.6, b = crearTrozo({ semilla: 3, estado: 'harina', rug: RUG_HEROE }), pin = crearPinzas(0.92), par = new THREE.Group(), cae = crearLluvia(420, '#f4e6c8', { ancho: 1.7, fondo: 1.2, tam: 0.8 }), motas = crearMotas(850, Y - 0.6, olla.nivel), burb = crearBurbujas(90), humo = crearVapor(8, 0.3, { ancho: 1.4, alto: 2.2, desde: olla.nivel }), nube = crearNube(1.1, 0.09); humo.g.children.forEach((s) => s.material.color.set('#8d8078')); burb.g.position.y = olla.nivel; par.add(b.g, pin); p[1].add(crearMesa(), olla.g, par, cae.m, motas.m, burb.g, humo.g, nube.g);
  return (t) => {
    if (ver(t, [S]) === 0) {
      const ap = golpes.reduce((s, q) => s + paso(q - 0.2, q, t) - paso(q + 0.12, q + 0.34, t), 0), gira = paso(H - 0.1, H + 0.42, t), k = paso(golpes[1], B, t); seco.poner({ nivel: 0.72, a: 0.13, b: 0.13, junta: 1, grumos: 1, hueco: { x: 0, z: 0.1, r: 1.0, h: 0.3 } }); grumos.poner(1.1, seco, 0.95);
      a.estado.poner('marinado', 'harina', k).empolvar(0.42 * paso(golpes[0], golpes[0] + 0.3, t) + 0.25 * paso(golpes[1], golpes[1] + 0.3, t) + 0.4 * paso(H, golpes[2] + 0.2, t)); const y = 1.2 + Math.sin(gira * Math.PI) * 0.35 - ap * 0.08; a.g.position.set(0, y, 0.1); a.g.rotation.set(gira * 3.14 * 2, 0.3 + gira * 1.2 + paso(B, S, t) * 0.7, 0); a.g.scale.set(0.95 + ap * 0.05, 0.95 - ap * 0.1, 0.95 + ap * 0.05); if (gira > 0 && gira < 1) a.g.scale.setScalar(0.95);
      const fuera = 1 - paso(0, 0.2, t) * 0.8 + paso(B + 0.2, B + 0.6, t) * 2.5 + Math.sin(gira * Math.PI) * 0.9; cu.g.position.set(0.05 + fuera * 0.5, y + 0.78 + 0.3 + (1 - ap) * 0.6 + fuera * 0.9, 0.15); cu.g.visible = t < B + 0.6; nubes.forEach((n, i) => { n.g.position.set(0, 0.9, 0.5); n.poner(t - golpes[i]); });
      const z = paso(B - 0.2, S, t); enfocar([0.5 - t * 0.08, 6.1 - z * 0.5, 9.4 - z * 1.3], [0, 1.5 - z * 0.15, 0.1], { nitida: 3.2, fuerza: 0.76 });
    } else {
      const q = t - S, vib = paso(0.05, 0.2, q) * (1 - paso(0.95, 1.2, q)), baja = paso(L - 0.35, L + 0.45, t); par.position.set(Math.sin(q * 34) * 0.16 * vib, Y + Math.abs(Math.cos(q * 34)) * 0.1 * vib, 0); par.rotation.z = Math.sin(q * 34 + 0.6) * 0.07 * vib; b.g.rotation.y = 0.9; nube.g.position.set(0, Y - 1.7, 0.3); nube.poner(q - 0.12); cae.poner(t, S + 0.1, S + 1.1, [0, Y - 0.5, 0.1], olla.nivel); motas.poner(t, S + 0.15, Q); olla.mover(t); burb.poner(t, [[0, 0, 0.5], [0.5, 0.4, 0.4], [-0.5, 0.3, 0.45]], paso(L, Q, t) * 0.75); humo.poner(t, paso(Q + 0.1, Q + 0.6, t));
      enfocar([0.4, mezclar(8.0, 7.6, baja), mezclar(10.6, 7.6, baja)], [0, mezclar(Y + 0.1, olla.nivel + 0.1, baja), 0], { luzEn: [0, mezclar(4, 1.5, baja), 0], luzPos: [-4.5, 9, 4], nitida: 3, fuerza: 0.85 });
    }
  };
});
