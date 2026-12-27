// 10 · Cuatro minutos, pálido y fuera; por dentro, 165 °F.
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa } from '../utileria/cocina.js';
import { crearReloj, crearRotulo, crearVapor, enfocar } from '../utileria/estudio.js';
import { SITIOS, crearEspumadera, crearTermometro } from '../utileria/fritura.js';
import { RUG_HEROE, crearEstado, crearTrozo } from '../utileria/pollo.js';
import { azar, llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearCinta, crearGota, crearMaterialLiquido } from '../utileria/salsa.js';
import { crearBurbujas, crearOlla } from '../utileria/utensilios.js';

const VERDE = '#69db7c';
export default definirBeat('beat_10', ['cuatro', 'pálido', 'sacarlo', 'cinco'], ({ g, capa }, cuando) => {
  const { p, ver } = crearPlanos(g, 2), C = cuando('cuatro'), P = cuando('pálido'), S = cuando('sacarlo'), A = cuando('Antes') - 0.08, R = cuando('revisa'), N = cuando('ciento'), D = cuando('dentro'), oro = crearMaterialLiquido({ claro: '#ffd15c', hondo: '#d98a18', aFino: 0.75, aHondo: 0.92, luz: 0.12 });
  const e = crearEstado('palido'), olla = crearOlla(), burb = crearBurbujas(190), esp = crearEspumadera(1.0), trozos = SITIOS.map(([x, z, s], i) => { const c = crearTrozo({ semilla: s, control: e, rug: RUG_HEROE }); c.g.scale.setScalar(0.68); c.g.position.set(x, olla.nivel + 0.08, z); c.g.rotation.y = 0.4 + i * 1.4; p[0].add(c.g); return c.g; }), hilos = [[-0.55, 0.3], [0.1, 0.75], [0.6, 0.2], [-0.1, -0.4]].map(([x, z]) => ({ x, z, c: crearCinta(0.028, oro) })); burb.g.position.y = olla.nivel; p[0].add(crearMesa(), olla.g, burb.g, esp, ...hilos.map((h) => h.c.m));
  const olla2 = crearOlla(), burb2 = crearBurbujas(120), esp2 = crearEspumadera(1.5), heroe = crearTrozo({ semilla: 3, estado: 'palido', rug: RUG_HEROE }), term = crearTermometro(2.45, 0.72, 0.44), gotas = Array.from({ length: 7 }, () => crearGota(0.055, oro)), vapor = crearVapor(7, 0.13, { desde: 5.6 }), Y = 4.6; burb2.g.position.y = olla2.nivel; esp2.position.y = Y; heroe.g.position.y = Y + 0.6; heroe.g.rotation.y = 0.5; term.g.rotation.z = 0.45; term.esfera.rotation.z = -0.45; p[1].add(crearMesa(), olla2.g, burb2.g, esp2, heroe.g, term.g, vapor.g, ...gotas);
  const reloj = crearReloj(capa, { y: 556, r: 268 }), r1 = crearRotulo(capa, { grande: '4 MIN', chico: 'color paja, no dorado', y: 92, tam: 92 }), r2 = crearRotulo(capa, { grande: '110 °F', chico: 'por dentro\n74 °C', x: 552, y: 84, tam: 100, ancho: 330, tono: '#fff7ea' }), num = r2.d.firstChild;
  return (t) => {
    const n = ver(t, [A]); reloj.poner(n ? 0 : paso(0, 0.25, t), paso(0.08, C + 0.5, t), n ? 0 : 1 - paso(P + 0.15, P + 0.5, t)); r1.poner(n ? 0 : llegar(C - 0.05, C + 0.2, t)); r2.poner(n ? llegar(R + 0.15, R + 0.4, t) : 0);
    if (n === 0) {
      e.poner('harina', 'palido', 0.65 + 0.35 * paso(0, C + 0.6, t)); const lev = paso(S - 0.1, S + 0.75, t), mete = paso(P + 0.35, S - 0.4, t), corre = paso(S - 0.42, S - 0.08, t), y = olla.nivel + 0.08 + lev * 2.0; trozos.forEach((c, i) => { c.position.y = (i ? olla.nivel + 0.08 : y) + (i || lev === 0 ? Math.sin(t * 6 + i) * 0.025 : 0); }); esp.visible = mete > 0.01; esp.position.set(mezclar(mezclar(3.4, 1.35, mete), 0, corre), mezclar(5.2, olla.nivel - 0.42, mete) + lev * 2.0, 1.3);
      burb.poner(t, SITIOS.slice(lev > 0.3 ? 1 : 0).map(([x, z]) => [x, z, 0.68]), 1); olla.mover(t); hilos.forEach((h, i) => { h.c.m.position.set(h.x, 0, 1.3 + h.z); h.c.poner(t + i, esp.position.y, olla.nivel, lev > 0.25 && t < S + 0.75 + i * 0.12); }); const z = paso(P - 0.25, P + 0.35, t);
      enfocar([0.4, mezclar(7.8, 6.6, z) + lev * 0.9, mezclar(10.6, 8.6, z) + lev * 1.8], [0, olla.nivel + 0.2 + lev * 1.7, mezclar(1.0, 1.25, z)], { luzEn: [0, 2, 0.8], luzPos: [-4.5, 9.5, 5], nitida: 3, fuerza: 0.88 });
    } else {
      const q = t - A, k = paso(R - 0.2, R + 0.3, t), f = mezclar(110, 165, paso(N - 0.15, N + 1.0, t)), listo = paso(D - 0.08, D + 0.12, t); num.textContent = `${Math.round(f)} °F`; r2.d.lastChild.textContent = `por dentro\n${Math.round((f - 32) / 1.8)} °C`; r2.d.style.color = listo > 0.5 ? VERDE : '#fff7ea'; const pulso = Math.sin(Math.min(1, Math.max(0, (t - D + 0.05) / 0.35)) * Math.PI) * 0.1; if (pulso) r2.d.style.transform = `scale(${1 + pulso})`;
      const l = mezclar(3.2, 0, k); term.g.position.set(-Math.sin(0.45) * l - 0.02, Y + 0.72 + Math.cos(0.45) * l, 0.45); term.poner(f); olla2.mover(t); burb2.poner(t, SITIOS.slice(1).map(([x, z]) => [x, z, 0.6]), 0.8); vapor.poner(t); gotas.forEach((o, i) => { const u = (t * 1.3 + azar(i)) % 1, a = i * 0.9; o.position.set(Math.cos(a) * 0.95, mezclar(Y - 0.1, olla2.nivel, u * u), Math.sin(a) * 0.95); o.scale.setScalar(paso(0, 0.2, u) * (1 - paso(1.2, 3, q) * 0.6)); });
      enfocar([0.35 - q * 0.08, 7.6, 11.6 - q * 0.25], [-0.45, Y + 1.32, 0], { luzEn: [0, 4, 0], luzPos: [-3, 9.5, 6], nitida: 3, fuerza: 0.85 });
    }
  };
});
