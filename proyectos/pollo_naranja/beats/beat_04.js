// 04 · Marinada: una clara, dos de soya, dos de agua. Dos cucharadas se apartan.
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { crearRotulo, enfocar } from '../utileria/estudio.js';
import { caer, llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearCinta, crearGota, crearMaterialLiquido } from '../utileria/salsa.js';
import { TONOS, crearCuchara, crearCuenco, crearLiquido, crearTacita, crearTenedor } from '../utileria/utensilios.js';

const vuelco = (t, t0) => paso(t0 - 0.05, t0 + 0.12, t) - paso(t0 + 0.42, t0 + 0.55, t); // una cucharada
export default definirBeat('beat_04', ['clara', 'soya', 'aparta', 'no'], ({ g, capa }, cuando) => {
  const { p, ver } = crearPlanos(g, 2), dos = cuando('dos'), agua0 = cuando('dos', 1), A2 = cuando('Aparta') - 0.06, E = cuando('mezcla');
  const liq = crearLiquido(), cuenco = crearCuenco(), clara = crearGota(0.55, crearMaterialLiquido({ claro: '#fbf0c0', hondo: '#efd58a', aFino: 0.28, aHondo: 0.7, luz: 0.06 }), 1.15), oscuro = crearMaterialLiquido({ claro: '#7a3510', hondo: '#2c0f03', aFino: 0.85, luz: 0.03 }), claro = crearMaterialLiquido({ claro: '#b9d3dc', hondo: '#7fa3b1', aFino: 0.2, aHondo: 0.42, luz: 0.04 }), cSoya = crearCuchara('#3a1405'), cAgua = crearCuchara('#8fa9b3', { op: 0.3 }), hiloS = crearCinta(0.075, oscuro), hiloA = crearCinta(0.075, claro), ten = crearTenedor(), taza0 = crearTacita();
  p[0].add(crearTabla(), poner(crearMesa(), 0, -0.29, 0), cuenco, liq.g, clara, cSoya.g, cAgua.g, hiloS.m, hiloA.m, ten); taza0.g.position.set(3.1, 0, -1.6); taza0.llenar(0); p[0].add(taza0.g);
  const liq2 = crearLiquido(), cu = crearCuchara('#8a4a18'), hilo = crearCinta(0.075, crearMaterialLiquido({ claro: '#d08a3a', hondo: '#8a4a18', aFino: 0.8, luz: 0.06 })), taza = crearTacita(), cuenco2 = crearCuenco(); liq2.g.position.set(-1.3, 0, -1.9); cuenco2.position.set(-1.3, 0, -1.9); p[1].add(crearTabla(), poner(crearMesa(), 0, -0.29, 0), cuenco2, liq2.g, cu.g, hilo.m, taza.g);
  const R = [['1', 'clara de huevo'], ['2 CDA', 'de salsa de soya'], ['2 CDA', 'de agua'], ['APARTA 2 CDA', 'y guárdalas']].map(([a, b], i) => crearRotulo(capa, { grande: a, chico: b, y: 92, tam: i === 3 ? 76 : 92 }));
  const T = [cuando('clara'), dos, agua0, cuando('dos', 2)], s1 = dos + 0.2, s2 = dos + 0.95, w1 = agua0 + 0.08, w2 = agua0 + 0.5;
  return (t) => {
    const n = ver(t, [A2]); R.forEach((r, i) => r.poner(t >= T[i] && t < (i === 0 ? dos : i === 1 ? agua0 : i === 2 ? A2 : 99) ? llegar(T[i], T[i] + 0.22, t) : 0));
    if (n === 0) {
      const toca = cuando('clara') + 0.12, k = caer(0.05, toca, t), nivel = 0.05 + 0.4 * paso(toca - 0.05, toca + 0.3, t) + 0.1 * (paso(s1 + 0.1, s1 + 0.5, t) + paso(s2 + 0.1, s2 + 0.5, t)) + 0.08 * (paso(w1 + 0.1, w1 + 0.4, t) + paso(w2 + 0.1, w2 + 0.4, t)); clara.visible = k < 1; clara.position.y = mezclar(4.6, 0.55, k); clara.scale.set(1 - 0.25 * k, 0.8 + 0.5 * k, 1 - 0.25 * k);
      const bate = paso(3.6, 3.95, t), veta = 0.45 * paso(s1 + 0.15, s1 + 0.6, t) + 0.45 * paso(s2 + 0.15, s2 + 0.6, t); liq.poner(nivel); liq.mover(t * (1 + bate)); liq.tenir(TONOS.clara, TONOS.marinada, paso(s1 + 0.2, 3.9, t)); liq.veta('#4a1c08', veta * (1 - bate * 0.8));
      const pon = (c, h, a, b, ent, sal) => { const v = vuelco(t, a) + vuelco(t, b), d = 1 - paso(ent, ent + 0.25, t) + paso(sal, sal + 0.25, t); c.g.visible = d < 0.99; c.g.position.set(0.25 + d * 6, 2.3 + d * 1.2, 0.3); c.g.rotation.x = v * 1.15; const l1 = paso(a, a + 0.4, t), l2 = paso(b, b + 0.4, t), rel = paso(a + 0.45, b - 0.05, t); c.llenar(1 - l1 + rel * l1 - l2); h.m.position.set(0.25, 0, 0.3 + 0.36); h.poner(t, 2.12, nivel, v > 0.55); };
      pon(cSoya, hiloS, s1, s2, dos - 0.2, agua0 - 0.2); pon(cAgua, hiloA, w1, w2, agua0 - 0.18, 3.75); const f = paso(3.45, 3.65, t), a = t * 15; ten.visible = f > 0.01; ten.position.set(-0.55 + Math.cos(a) * 0.45, mezclar(4, nivel + 0.55, f), 0.2 + Math.sin(a) * 0.4); ten.rotation.set(0.25, 0, 0.42);
      const alto = paso(dos - 0.1, dos + 0.3, t), top = paso(agua0 - 0.1, agua0 + 0.35, t); enfocar([0.5 - t * 0.12, 4.6 + alto * 1.2 + top * 2.2, 12.6 - alto * 0.8 - top * 1.6], [0.1, 1.0 + alto * 0.25 - top * 0.25, 0], { nitida: 4 });
    } else {
      const x0 = -1.0, z0 = -1.6, x1 = 1.0, z1 = 1.1, viaje = (a) => paso(a + 0.12, a + 0.42, t), ciclo = t < 4.78 ? 3.98 : 4.72, c = viaje(ciclo), v = paso(ciclo + 0.42, ciclo + 0.54, t) - paso(ciclo + 0.78, ciclo + 0.9, t), fin = paso(5.55, 5.85, t), hondo = Math.max(0, 1 - Math.abs(t - ciclo - 0.05) / 0.14);
      const saca = t > 4.78 && t < 4.95 ? 1 - paso(4.78, 4.92, t) : 0, m = Math.max(c, saca); cu.g.position.set(mezclar(x0, x1 - 0.1, m) + fin * 7, mezclar(1.35, 1.75, m) + Math.sin(m * 3.14) * 0.9 - hondo * 0.55 + fin, mezclar(z0, z1 - 0.36, m)); cu.g.rotation.x = v * 1.15; cu.llenar(Math.max(0, 1 - paso(ciclo + 0.45, ciclo + 0.8, t))); const lleno = 0.42 * paso(4.45, 4.75, t) + 0.42 * paso(5.2, 5.5, t);
      const des = paso(cuando('no'), cuando('tires') + 0.1, t), foco = paso(cuando('no') + 0.1, cuando('tires') + 0.2, t); taza.g.position.set(x1 + des * 1.1, 0, z1 - des * 0.1); taza.g.rotation.y = -0.5; taza.llenar(lleno); hilo.m.position.set(x1 - 0.1, 0, z1); hilo.poner(t, 1.6, 0.14 + 0.5 * lleno, v > 0.55); liq2.poner(0.78 - 0.1 * paso(4, 5, t)); liq2.tenir(TONOS.marinada, TONOS.marinada, 0); liq2.mover(t);
      const cer = paso(E - 0.1, E + 0.5, t); enfocar([mezclar(1.6, 1.9 + des * 0.6, cer), mezclar(6.2, 3.9, cer), mezclar(12.8, 9.4, cer)], [mezclar(0, 1.0 + des * 1.0, cer), mezclar(0.8, 0.5, cer), mezclar(-0.3, 1.0, cer)], { luzEn: [(x1 + des * 1.1) * foco, 0, z1 * foco], angulo: mezclar(0.5, 0.13, foco), fuerza: 1, luzPos: [mezclar(-4.5, -1.5, foco), 9.5, 2.6] });
    }
  };
});
