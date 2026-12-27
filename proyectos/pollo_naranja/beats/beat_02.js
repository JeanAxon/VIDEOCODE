// 02 · Le faltan diez minutos fuera del aceite; pero antes, la carne.
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa, crearPlato, crearTabla, poner } from '../utileria/cocina.js';
import { crearReloj, crearRotulo, crearVapor, enfocar } from '../utileria/estudio.js';
import { RUG_HEROE, crearTrozo } from '../utileria/pollo.js';
import { azar, caer, limitar, llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearCharco, crearGota, crearMaterialLiquido, matAguada } from '../utileria/salsa.js';
import { crearBurbujas, crearOlla, crearPolvo } from '../utileria/utensilios.js';

export const matHumedad = crearMaterialLiquido({ claro: '#7fd6ff', hondo: '#1f86dc', aFino: 0.75, aHondo: 0.95, luz: 0.3 });
export default definirBeat('beat_02', ['diez', 'fuera', 'carne'], ({ g, capa }, cuando) => {
  const { p, ver } = crearPlanos(g, 3), B = cuando('diez') - 0.06, fuera = cuando('fuera'), C = cuando('Pero'), cae = cuando('carne');
  const solo = crearTrozo({ semilla: 9, estado: 'blando', sy: 0.8, sx: 1.2, sz: 1 }), gotas = [0, 1, 2].map(() => crearGota(0.09, matHumedad)); solo.g.position.y = 0.5; solo.g.scale.set(1.16, 0.8, 1.16); solo.g.rotation.y = 0.4;
  p[0].add(crearMesa('#8b8176', '#4a4038'), crearPlato('#e9e6df', 3.1), poner(crearCharco(1.9, matAguada, 7, 0.06), 0, 0.06, 0), solo.g, ...gotas);
  const olla = crearOlla(), frito = crearTrozo({ semilla: 3, estado: 'palido', rug: RUG_HEROE }), burb = crearBurbujas(150), aceites = Array.from({ length: 9 }, () => crearGota(0.06, crearMaterialLiquido({ claro: '#ffd15c', hondo: '#d98a18', aFino: 0.8, luz: 0.12 }))), vapor = crearVapor(7, 0.13, { desde: 2.4 }); burb.g.position.y = olla.nivel; p[1].add(crearMesa(), olla.g, frito.g, burb.g, vapor.g, ...aceites);
  const crudo = crearTrozo({ semilla: 3, estado: 'palido', rug: RUG_HEROE }), polvo = crearPolvo(500, '#fff4dc'); p[2].add(crearTabla(), poner(crearMesa(), 0, -0.29, 0), crudo.g, polvo.m);
  const reloj = crearReloj(capa, { y: 556, r: 268 }), rot = crearRotulo(capa, { grande: '10 MIN', chico: 'fuera del aceite', y: 92, tam: 92 });
  return (t) => {
    const n = ver(t, [B, C]); reloj.poner(0, 0, 0); rot.poner(0);
    if (n === 0) { gotas.forEach((o, i) => { const u = limitar((t - 0.08 - i * 0.22) / 0.75), x = [0.35, -0.55, 0.95][i], b = u ** 2; o.visible = u > 0; o.position.set(x, mezclar(0.92, 0.2, b), 1.12 + 0.28 * Math.sin(u * 1.57)); o.scale.setScalar(paso(0, 0.25, u) * (i ? 0.8 : 1.25)); }); enfocar([0.6, 3, 8.6 - t * 1.2], [0.05, 0.55, 0.4], { frio: 1 }); }
    else if (n === 1) {
      const sube = paso(fuera - 0.05, fuera + 0.7, t), y = mezclar(olla.nivel + 0.05, 3.7, sube); frito.g.position.y = y; frito.g.rotation.y = 0.4 + t * 0.25; burb.poner(t, [[0, 0, 1.0]], 1 - 0.75 * sube); olla.mover(t); vapor.poner(t);
      aceites.forEach((o, i) => { const f = (t - fuera) * 1.9 + azar(i) * 3, u = f - Math.floor(f), a = i * 0.9; o.visible = sube > 0.5; o.position.set(Math.cos(a) * 0.55, mezclar(y - 0.6, olla.nivel, u * u), Math.sin(a) * 0.55); o.scale.setScalar(paso(0, 0.2, u) * 1.1); });
      reloj.poner(paso(B, B + 0.45, t), paso(B + 0.2, fuera + 0.6, t)); rot.poner(llegar(fuera - 0.1, fuera + 0.2, t)); const k = sube; enfocar([0.4, mezclar(7.4, 7.0, k), mezclar(9.4, 11.4, k)], [0, mezclar(olla.nivel + 0.25, 3.5, k), 0], { luzEn: [0, 2, 0], nitida: 3, fuerza: 0.85 });
    } else {
      const q = t - C, atras = paso(0.05, 1.45, q), k = limitar(q / 1.3), b = caer(cae - 0.3, cae, t), reb = t > cae ? Math.exp(-(t - cae) * 9) * Math.abs(Math.sin((t - cae) * 17)) * 0.16 : 0; if (k < 0.45) crudo.estado.poner('palido', 'harina', k / 0.45); else crudo.estado.poner('harina', 'crudo', (k - 0.45) / 0.55);
      crudo.g.position.y = mezclar(2.3, 0.53, b) + reb; crudo.g.rotation.y = 0.8 - q * 1.6 * (1 - b * 0.0) ; const ap = t > cae ? Math.exp(-(t - cae) * 8) * 0.14 : 0; crudo.g.scale.set(1 + ap, 1 - ap, 1 + ap); polvo.poner(q - 0.5, 2, 0); polvo.m.scale.set(2, 1, 2);
      reloj.poner(1 - paso(1.35, 1.6, q), 1 - atras, 1 - paso(1.45, 1.7, q)); enfocar([0.5, 4.4, 10.4 - q * 0.4], [0, mezclar(2.3, 0.75, paso(cae - 0.3, cae + 0.1, t)), 0]);
    }
  };
});
