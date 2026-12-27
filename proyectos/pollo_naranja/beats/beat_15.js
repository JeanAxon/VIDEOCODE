// 15 · Azúcar, soya y vinagre: el jugo se espesa, se oscurece y vuelve a aclararse.
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { crearLluvia, crearTazaMedidora } from '../utileria/capa.js';
import { crearDescanso } from '../utileria/descanso.js';
import { crearRotulo, enfocar } from '../utileria/estudio.js';
import { JUGOS, NIVEL, crearJarra } from '../utileria/naranja.js';
import { llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearCinta, crearMaterialLiquido } from '../utileria/salsa.js';
import { crearCuchara } from '../utileria/utensilios.js';

const TEMPLADO = ['#ffc766', '#f7a02c', 0.9, 1], Y0 = NIVEL.una + 0.05, Y1 = 1.46, Y2 = 1.58, Y3 = 1.7;
export default definirBeat('beat_15', ['azúcar', 'soya', 'vinagre', 'empalagoso'], ({ g, capa }, cuando) => {
  const { p, ver } = crearPlanos(g, 3), T = cuando('tercio'), Z = cuando('azúcar'), D = cuando('dos'), S = cuando('soya'), B = D - 0.1, V = cuando('Dos', 1), C = V - 0.12, W = cuando('arroz'), Q = cuando('quitan'), E = cuando('empalagoso');
  const negra = crearMaterialLiquido({ claro: '#5a2408', hondo: '#2a0e03', aFino: 0.9, aHondo: 1, luz: 0.02 }), clara = crearMaterialLiquido({ claro: '#fff0c0', hondo: '#e8c878', aFino: 0.4, aHondo: 0.7, luz: 0.1 });
  const plano = (k) => { const f = crearDescanso(), j = crearJarra(1); f.estado.poner('palido', 'humedo', 0.8); f.g.position.set(-0.6, 0, -9); j.g.rotation.y = -0.5; p[k].add(poner(crearMesa(), 0, -0.29, 0), poner(crearTabla(7.4, 9), 0, -0.28, 0), f.g, j.g); return { f, j }; }, a = plano(0), b = plano(1), c = plano(2);
  const taza = crearTazaMedidora('#fbf9f4', 1), az = crearLluvia(900, '#fffdf6', { ancho: 0.72, fondo: 0.4, tam: 0.85 }); taza.g.scale.setScalar(0.74); p[0].add(taza.g, az.m);
  const cs = crearCuchara('#4a1c08'), h1 = crearCinta(0.075, negra); p[1].add(cs.g, h1.m); const cv = crearCuchara('#efd28a', { op: 0.32 }), h2 = crearCinta(0.075, clara); p[2].add(cv.g, h2.m);
  const r1 = crearRotulo(capa, { grande: '⅓ TAZA', chico: 'de azúcar', x: 540, y: 60, tam: 76, ancho: 340 }), r2 = crearRotulo(capa, { grande: '2 CDA', chico: 'de soya', x: 540, y: 60, tam: 76, ancho: 340 }), r3 = crearRotulo(capa, { grande: '2 CDA', chico: 'de vinagre de\narroz o blanco', x: 540, y: 50, tam: 74, ancho: 340 });
  /** dos cucharadas: vuelca en los segundos s[0] y s[1]; devuelve si cae el hilo */
  const servir = (cu, hilo, t, s, y) => { const uno = (x) => paso(x - 0.12, x + 0.12, t) * (1 - paso(x + 0.5, x + 0.68, t)), v = uno(s[0]) + uno(s[1]), entre = paso(s[0] + 0.62, s[0] + 0.85, t) * (1 - paso(s[1] - 0.4, s[1] - 0.14, t)), va = paso(s[1] + 0.6, s[1] + 1.0, t), en = paso(s[0] - 0.5, s[0] - 0.12, t); cu.g.position.set(0.05 + entre * 0.9 + va * 4 + (1 - en) * 3, 2.92 + entre * 0.3 + va * 1.5 + (1 - en) * 1.2, 0.1); cu.g.rotation.x = v * 1.05; const cual = t < (s[0] + s[1]) / 2 + 0.1 ? s[0] : s[1]; cu.llenar(1 - 0.95 * paso(cual, cual + 0.55, t)); hilo.m.position.set(0.05, 0, 0.52); hilo.poner(t, 2.76, y, v > 0.6 && t < cual + 0.58); return v; };
  return (t) => {
    const n = ver(t, [B, C]), seg = 370 - t * 9; r1.poner(llegar(T - 0.05, T + 0.2, t) * (1 - paso(B - 0.12, B, t))); r2.poner(llegar(D + 0.05, D + 0.3, t) * (1 - paso(C - 0.15, C, t))); r3.poner(llegar(V + 0.1, V + 0.35, t));
    if (n === 0) {
      a.f.poner(seg); const v = paso(0.1, T, t), va = paso(Z + 0.35, Z + 0.7, t), cae = paso(T, Z + 0.4, t); taza.g.position.set(-0.1 + va * 3.4, 3.1 + va * 0.8, -0.35); taza.g.rotation.x = v * 1.75 * (1 - va); taza.llenar(1 - 0.98 * paso(0.35, Z + 0.35, t)); az.poner(t, 0.36, Z + 0.35, [-0.1, 3.05, 0.4], Y0 + 0.1);
      a.j.nivel(mezclar(Y0, Y1, cae)); a.j.tenir(TEMPLADO, JUGOS.espeso, paso(T + 0.2, Z + 0.6, t)); a.j.veta('#ffe9c0', 0.6 * paso(0.5, 0.9, t) * (1 - paso(Z + 0.1, Z + 0.7, t))); a.j.mover(t * 2.2); enfocar([0.35, 5.6, mezclar(13.6, 12.8, paso(0, B, t))], [0, 1.45, 0], { nitida: 3.2 });
    } else if (n === 1) {
      b.f.poner(seg); const s = [D + 0.1, S - 0.02], k = paso(s[0] + 0.15, s[0] + 0.7, t) * 0.5 + paso(s[1] + 0.1, s[1] + 0.8, t) * 0.5; servir(cs, h1, t, s, mezclar(Y1, Y2, k)); b.j.nivel(mezclar(Y1, Y2, k)); b.j.tenir(JUGOS.espeso, JUGOS.oscuro, k * 0.72); b.j.veta('#3a1204', Math.min(1, k * 1.7) * (1 - 0.45 * paso(S + 0.4, S + 0.9, t))); b.j.mover(t * 1.3); enfocar([0.3, 7.0, mezclar(12.2, 11.4, paso(B, C, t))], [0, 1.45, 0.1], { nitida: 3.2, fuerza: 0.92 });
    } else {
      c.f.poner(seg); const s = [V + 0.08, W], k = paso(s[0] + 0.15, s[0] + 0.7, t) * 0.5 + paso(s[1] + 0.1, s[1] + 0.7, t) * 0.5, lim = paso(Q, E + 0.45, t); servir(cv, h2, t, s, mezclar(Y2, Y3, k)); c.j.nivel(mezclar(Y2, Y3, k)); const base = JUGOS.espeso.map((x, i) => (i < 2 ? ['#cf6f22', '#943f0c'][i] : [0.96, 1][i - 2])); c.j.tenir(base, JUGOS.claro, k * 0.25 + lim * 0.75); c.j.veta('#ffb65c', 0.6 * paso(s[0] + 0.15, s[0] + 0.5, t) * (1 - lim)); c.j.mover(t * mezclar(0.7, 2.2, paso(s[0], s[1] + 0.5, t)));
      const z = paso(E - 0.5, E + 0.4, t); enfocar([0.3, mezclar(6.2, 4.3, z), mezclar(13.0, 11.8, z)], [0, mezclar(1.45, 1.15, z), 0], { nitida: 3.2 });
    }
  };
});
