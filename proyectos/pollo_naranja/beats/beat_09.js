// 09 · Primera fritura: 325 °F y pocos trozos, para que la aguja no baje.
import { definirBeat } from '../utileria/beat.js';
import { crearMesa, poner } from '../utileria/cocina.js';
import { crearRotulo, crearVapor, enfocar } from '../utileria/estudio.js';
import { SITIOS, crearEspumadera, crearHornilla, crearTermometro } from '../utileria/fritura.js';
import { RUG_HEROE, crearEstado, crearTrozo } from '../utileria/pollo.js';
import { caer, llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearBurbujas, crearOlla, crearSalpicadura } from '../utileria/utensilios.js';
import * as THREE from 'three';

export default definirBeat('beat_09', ['trescientos', 'pocos', 'enfríe'], ({ g, capa }, cuando) => {
  const S = cuando('trescientos'), G = cuando('grados'), F = cuando('pocos') - 0.12, V = cuando('vez'), E = cuando('enfríe'), olla = crearOlla(), fuego = crearHornilla(), term = crearTermometro(3.35, 1.05, 0.44), burb = crearBurbujas(190), vapor = crearVapor(7, 0.1, { ancho: 3, desde: 2 }), e = crearEstado('harina'), e2 = crearEstado('harina');
  const trozos = SITIOS.map(([x, z, s], i) => { const c = crearTrozo({ semilla: s, control: e, rug: RUG_HEROE }), sal = crearSalpicadura(26, 0.5); c.g.scale.setScalar(0.68); sal.g.position.set(x, olla.nivel, z); g.add(c.g, sal.g); return { g: c.g, sal, x, z, i }; });
  const monton = new THREE.Group(), esp = crearEspumadera(1.45); monton.add(esp); [[-0.7, 0.55, 0.4, 4], [0.7, 0.55, 0.4, 5], [0, 0.55, -0.7, 6], [0, 0.6, 0.95, 3], [-0.4, 1.4, 0.1, 5], [0.45, 1.4, 0, 6], [0, 2.05, 0.1, 4]].forEach(([x, y, z, s], i) => { const c = crearTrozo({ semilla: s, control: e2, rug: RUG_HEROE }); c.g.scale.setScalar(0.62); c.g.position.set(x, y, z); c.g.rotation.y = i * 1.9; monton.add(c.g); });
  term.g.position.set(-1.15, 1.35, -2.5); burb.g.position.y = olla.nivel; g.add(poner(crearMesa('#241a15', '#0e0805'), 0, -0.95, 0), olla.g, fuego.g, term.g, burb.g, vapor.g, monton); const r = crearRotulo(capa, { grande: '325 °F', chico: '1.ª fritura\n163 °C', x: 535, y: 100, tam: 92, ancho: 330 });
  return (t) => {
    const sube = paso(0.62, S + 0.1, t), frio = paso(V + 0.55, E + 0.15, t) * (1 - paso(E + 0.35, E + 0.95, t) * 0.55); fuego.poner(t, paso(0.02, 0.4, t)); term.poner(mezclar(95, 325, paso(S - 0.35, G, t)) - 85 * frio + (t > G ? Math.exp(-(t - G) * 5) * Math.sin((t - G) * 22) * 5 : 0)); r.poner(llegar(S, S + 0.25, t));
    e.poner('harina', 'palido', paso(F + 0.5, 7, t) * 0.65); const nada = []; trozos.forEach((c) => { const a = F + c.i * 0.13, k = caer(a, a + 0.34, t), q = t - a - 0.34; c.g.visible = t > a; c.g.position.set(c.x, mezclar(6.4, olla.nivel + 0.08, k) + (q > 0 ? -Math.exp(-q * 5) * Math.cos(q * 13) * 0.25 + Math.sin(t * 6 + c.i) * 0.025 : 0), c.z); c.g.rotation.set((1 - k) * 2, 0.4 + c.i * 1.4, (1 - k)); c.sal.poner(q + 0.03); if (q > 0) nada.push([c.x, c.z, 0.68]); }); burb.poner(t, nada.length ? nada : [[0, 0, 0.6]], nada.length ? 1.15 * (1 - 0.8 * frio) : 0.35 * paso(S, G, t)); olla.mover(t); vapor.poner(t, sube * (1 - frio));
    const m = paso(V - 0.05, V + 0.65, t) - paso(E + 0.1, E + 0.65, t); monton.visible = m > 0.01; monton.position.set(mezclar(3.4, 0.35, m), mezclar(8.5, 2.35, m), 0.5);
    const c = paso(F - 0.35, F + 0.35, t); enfocar([0.5, mezclar(mezclar(0.9, 6.9, sube), 8.9, c), mezclar(mezclar(13.5, 14.2, sube), 13.6, c)], [0, mezclar(mezclar(0.1, 3.8, sube), 3.1, c), mezclar(0, -0.6, sube)], { luzEn: [0, 2, 0], luzPos: [-4.5, 9.5, 5], angulo: 0.6, nitida: 5, fuerza: 0.88 });
  };
});
