// 03 · Una libra de muslos en trozos de una pulgada, bien secos.
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearCuchillo, crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { crearRotulo, enfocar } from '../utileria/estudio.js';
import { crearEstado, crearMuslo, crearMusloCortado, crearTrozo } from '../utileria/pollo.js';
import { caer, llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearGota, crearMaterialLiquido } from '../utileria/salsa.js';
import { crearBurbujas, crearOlla, crearPapel, crearRegla, crearSalpicadura } from '../utileria/utensilios.js';

export default definirBeat('beat_03', ['libra', 'pulgada', 'papel', 'saltar'], ({ g, capa }, cuando) => {
  const { p, ver } = crearPlanos(g, 4), B = cuando('trozos') - 0.06, C = cuando('Sécalos') - 0.08, D = cuando('agua') - 0.1, golpe = cuando('saltar');
  const muslo = crearMusloCortado(1), otro = crearMuslo(5), otro2 = crearMuslo(7), cuch = crearCuchillo(), CORTES = [[-0.9, 0.1], [0, cuando('muslos')], [0.9, cuando('hueso')]];
  otro.g.position.set(0.4, 0, -2.1); otro.g.rotation.y = 0.2; otro2.g.position.set(-0.3, 0, 2.2); otro2.g.rotation.y = 3; p[0].add(crearTabla(8.4, 7.4), poner(crearMesa(), 0, -0.29, 0), muslo.g, otro.g, otro2.g, cuch);
  const e = crearEstado('crudo'), hero = crearTrozo({ semilla: 3, control: e }), regla = crearRegla(1.95, 3); p[1].add(crearTabla(9, 7), poner(crearMesa(), 0, -0.29, 0), hero.g, regla);
  [[-2.3, -1.9, 4], [0.1, -2.3, 5], [2.3, -1.8, 6], [-1.1, -3.9, 3], [1.4, -4.0, 4]].forEach(([x, z, s], i) => { const c = crearTrozo({ semilla: s, control: e }); c.g.position.set(x, 0.5, z); c.g.rotation.y = i * 2.1; c.g.scale.setScalar(0.92); p[1].add(c.g); });
  const e2 = crearEstado('crudo'), seco = crearTrozo({ semilla: 3, control: e2 }), papel = crearPapel(3.8, 1.34, 1.2); seco.g.position.y = 0.53; p[2].add(crearTabla(), poner(crearMesa(), 0, -0.29, 0), seco.g, papel.malla);
  const olla = crearOlla(), gota = crearGota(0.13, crearMaterialLiquido({ claro: '#d8f0ff', hondo: '#6db9ea', aFino: 0.7, luz: 0.25 })), sal = crearSalpicadura(90, 1.05), burb = crearBurbujas(90); sal.g.position.y = burb.g.position.y = olla.nivel; p[3].add(crearMesa(), olla.g, gota, sal.g, burb.g);
  const r1 = crearRotulo(capa, { grande: '1 LB', chico: 'de muslos sin hueso', y: 92, tam: 92 }), r2 = crearRotulo(capa, { grande: '1 PULGADA', chico: '2,5 cm', y: 92, tam: 88 });
  return (t) => {
    const n = ver(t, [B, C, D]); r1.poner(n === 0 ? llegar(cuando('libra'), cuando('libra') + 0.25, t) : 0); r2.poner(n === 1 ? llegar(cuando('pulgada'), cuando('pulgada') + 0.22, t) : 0);
    if (n === 0) {
      let x = 0, y = 2.4; const sep = [0, 0, 0, 0]; CORTES.forEach(([c, tc], i) => { const s = paso(tc + 0.02, tc + 0.3, t) * 0.26; for (let k = 0; k < 4; k += 1) sep[k] += k <= i ? -s / 2 : s / 2; const baja = paso(tc - 0.22, tc, t) - paso(tc + 0.08, tc + 0.36, t); if (t > tc - 0.42) { x = c; y = mezclar(2.4, 0.04, baja); } });
      sep.forEach((d, i) => muslo.separar(i, d)); const tr = CORTES.reduce((a, [c, tc], i) => { const s0 = i ? CORTES[i - 1][0] : c; return a + (c - s0) * paso(tc - 0.48, tc - 0.2, t); }, CORTES[0][0]); void x; cuch.position.set(tr, y, 0.1); enfocar([1.6 - t * 0.3, 12.2 - t * 0.5, 8.6], [0, 0.2, 0], { nitida: 5, fuerza: 0.72 });
    } else if (n === 1) {
      const q = t - B, r = 1 - (1 - paso(0, 0.62, q)) ** 2; hero.g.position.set(mezclar(-2.6, 0, r), 0.53 + Math.abs(Math.sin(r * 6.283)) * 0.3 * (1 - r), mezclar(-1.4, 0.7, r)); hero.g.rotation.set(0, 0.35, (1 - r) * 6.283); const pr = cuando('pulgada'), k = llegar(pr - 0.12, pr + 0.16, t); regla.position.set(mezclar(7, 0.98 + 0.97 - 0.02, k), 0.05, 2.0); enfocar([0.4 + q * 0.3, 4.9, 11.6 - q * 0.6], [0.1, 0.2, 0.9], { fuerza: 0.85 });
    } else if (n === 2) { const q = t - C, pa = cuando('papel'), baja = paso(0.02, 0.5, q); papel.poner(baja, mezclar(0, 1.12, paso(pa - 0.05, pa + 0.45, t))); e2.poner('crudo', 'crudo_seco', paso(pa, pa + 0.3, t)); const alza = paso(D - 0.2, D + 0.05, t) * 1.6; papel.malla.position.y = alza; enfocar([0.5, 5.2, 11 - q * 0.6], [0, 0.7, 0], { fuerza: 0.6 });
    } else { const k = caer(D, golpe - 0.04, t); gota.visible = t < golpe - 0.03; gota.position.y = mezclar(4.7, olla.nivel, k); sal.poner(t - golpe + 0.04); burb.poner(t, [[0, 0, 0.35 + paso(golpe, golpe + 1, t) * 0.7]], paso(golpe, golpe + 0.2, t)); olla.mover(t); enfocar([0.5, 6.6, 9.2 - (t - D) * 0.4], [0, olla.nivel + 0.75, 0], { luzEn: [0, 2, 0], nitida: 3 }); }
  };
});
