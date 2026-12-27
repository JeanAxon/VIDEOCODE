// 21 · Arroz listo, todos sentados y el pollo al final. El plato le gana a la llamada; el último cuadro enlaza con el 01.
import { crearPlatoLleno } from './beat_01.js';
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { crearVapor, enfocar } from '../utileria/estudio.js';
import { ALTO_TEL, crearLugar, crearOllaArroz, crearPalillos, crearTelefono } from '../utileria/mesa.js';
import { crearCorte, crearEstado, crearMigas } from '../utileria/pollo.js';
import { caer, llegar, mezclar, paso } from '../utileria/ruido3d.js';

export default definirBeat('beat_21', ['arroz', 'todos', 'banarlo', 'mandaselo', 'pollo', 'telefono'], ({ g }, cuando) => {
  const { p, ver } = crearPlanos(g, 3), AR = cuando('arroz'), SI = cuando('sienta'), BA = cuando('banarlo'), M = cuando('mandaselo'), PO = cuando('pollo'), T = cuando('telefono'), C1 = SI - 0.06, C2 = M - 0.12, brillo = crearEstado('dorado').glasear(1.6);
  const olla = crearOllaArroz(), v0 = crearVapor(16, 0.34, { ancho: 3, alto: 3.6, desde: 2.1 }); p[0].add(crearMesa(), olla.g, v0.g);
  const centro = crearPlatoLleno(brillo), olla2 = crearOllaArroz(), v1 = crearVapor(9, 0.16, { ancho: 3, desde: 1.6 }), lugares = [[0, -3.35, 0, -1], [3.4, 0, 1, 0], [0, 3.35, 0, 1], [-3.4, 0, -1, 0]].map(([x, z, dx, dz], i) => { const l = crearLugar(1.36); p[1].add(l); return { l, x, z, dx, dz, i }; }); olla2.tapa.visible = false; olla2.g.scale.setScalar(0.72); olla2.g.position.set(-3.5, 0, -4.7); p[1].add(crearMesa('#5a2c12', '#1d0a02', 60), centro, olla2.g, v1.g);
  const tel = crearTelefono(), hero = crearCorte({ semilla: 3, salpica: 16 }), pal = crearPalillos(), migas = crearMigas(60, 3, 1), migas2 = crearMigas(66, 8, 2.1), lejos = crearPlatoLleno(brillo), v2 = crearVapor(7, 0.16); hero.estado.glasear(1.6); tel.g.position.set(0, 0, -0.75); lejos.position.set(-1.2, -0.29, -8); migas2.g.scale.setScalar(0.55); migas2.g.position.y = ALTO_TEL; p[2].add(crearTabla(), poner(crearMesa(), 0, -0.29, 0), tel.g, hero.g, pal.g, migas.g, migas2.g, lejos, v2.g);
  for (const o of [centro, lejos]) o.children[1].scale.set(0.8, 1, 0.8);
  return (t) => {
    const n = ver(t, [C1, C2]);
    if (n === 0) { const k = paso(AR - 0.1, AR + 0.4, t), tiembla = (1 - paso(AR - 0.15, AR - 0.05, t)) * Math.sin(t * 60) * 0.015; olla.tapa.position.set(k * 3.6, 1.95 + tiembla + Math.sin(Math.min(1, k * 1.2) * 1.57) * 2.6, -k * 0.6); olla.tapa.rotation.z = -0.55 * k; v0.poner(t * 1.3, mezclar(0.12, 1, k)); const z = paso(0, C1, t); enfocar([0.3, mezclar(5.0, 6.6, z), mezclar(13.4, 10.8, z)], [0, mezclar(1.6, 1.75, z), 0], { nitida: 4, fuerza: mezclar(0.95, 0.74, k) });
    } else if (n === 1) {
      lugares.forEach(({ l, x, z, dx, dz, i }) => { const a = C1 - 0.12 + i * 0.17, k = 1 - (1 - paso(a, a + 0.5, t)) ** 2; l.position.set(x + dx * 7 * (1 - k), 0, z + dz * 7 * (1 - k)); l.rotation.y = (i === 3 ? Math.PI : 0) + (1 - k) * 0.8; });
      const b = caer(BA - 0.32, BA + 0.02, t), q = t - BA - 0.02; centro.visible = b > 0.01; centro.scale.setScalar(0.62); centro.position.y = mezclar(11, 0, b) + (q > 0 ? Math.exp(-q * 8) * Math.abs(Math.sin(q * 14)) * 0.25 : 0); centro.rotation.y = 0.1 + t * 0.1; v1.poner(t, paso(BA, BA + 0.4, t)); const s = q > 0 ? Math.exp(-q * 9) * Math.sin(q * 60) * 0.08 : 0, z = paso(C1, C2, t); enfocar([s, mezclar(28.6, 27.4, z), mezclar(9.4, 9.0, z)], [s, 0, 0.1], { fov: 39, frio: 0.35, nitida: 9, luzPos: [-4, 14, 4], angulo: 0.7, fuerza: 1.05 });
    } else {
      const enc = llegar(M - 0.05, M + 0.2, t), baja = paso(PO - 0.2, T - 0.16, t), k = caer(T - 0.14, T + 0.04, t), q = t - T - 0.04, sale = paso(T + 0.06, T + 0.5, t), yt = ALTO_TEL + 0.55; tel.encender(Math.min(1, enc) * (1 - paso(T + 0.05, T + 0.2, t))); tel.llamar(t, q > 0 ? 0 : 1);
      const x = mezclar(4.4, 0, baja), y = mezclar(mezclar(3.6, 1.75, baja), yt, k), ap = q > 0 ? Math.exp(-q * 11) * Math.cos(q * 24) * 0.09 : 0; hero.g.position.set(x, y, 0); hero.g.rotation.set(0, 0, 0.14 * (1 - baja)); hero.g.scale.set(1 + ap, 1 - ap, 1 + ap); hero.mitades.forEach((h, i) => { h.position.x = (i ? 1 : -1) * 0.012 * paso(0, 0.05, q); });
      pal.g.position.set(x + sale * 3.4, mezclar(3.6, 1.75, baja) + 0.15 + sale * 4.6, 0); pal.abrir(mezclar(0.84, 1.2, paso(T - 0.16, T - 0.06, t))); pal.g.visible = sale < 0.99; migas.poner(q + 0.02); migas2.poner(q + 0.02); v2.poner(t, paso(T, T + 0.4, t) * 0.7);
      const z = paso(PO - 0.25, 6.75, t), s = q > 0 && q < 0.25 ? Math.sin(q * 90) * 0.04 * (1 - q / 0.25) : 0; enfocar([mezclar(0.3, 4.6, z) + s, mezclar(9.4, 4.85, z), mezclar(8.4, 9.4, z)], [s, mezclar(0.1, 0.8, z), mezclar(-0.7, 0, z)], { nitida: mezclar(5, 2.4, z) });
    }
  };
});
