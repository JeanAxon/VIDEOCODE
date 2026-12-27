// 14 · La maicena se disuelve en jugo frío; en jugo caliente se hace bolas.
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { crearLluvia } from '../utileria/capa.js';
import { crearDescanso } from '../utileria/descanso.js';
import { crearRotulo, crearVapor, enfocar } from '../utileria/estudio.js';
import { JUGOS, NIVEL, crearGrumosJugo, crearJarra } from '../utileria/naranja.js';
import { llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearCuchara } from '../utileria/utensilios.js';

const TEMPLADO = ['#ffc766', '#f7a02c', 0.9, 1];
export default definirBeat('beat_14', ['maicena', 'frío', 'caliente', 'bolas', 'arruina'], ({ g, capa }, cuando) => {
  const { p, ver } = crearPlanos(g, 2), Q = cuando('cucharada'), M = cuando('media'), Z = cuando('maicena'), J = cuando('taza'), F = cuando('frío'), B = cuando('En', 1) - 0.1, C = cuando('caliente'), H = cuando('bolas'), A = cuando('arruina');
  const suelo = () => [poner(crearMesa(), 0, -0.29, 0), poner(crearTabla(7.4, 9), 0, -0.28, 0)], fondo = (x, z) => { const f = crearDescanso(); f.estado.poner('palido', 'humedo', 0.7); f.g.position.set(x, 0, z); return f; };
  const f1 = fondo(-0.6, -9), ja = crearJarra(1), cu = crearCuchara('#f6f2ea', { polvo: true }), re = crearCuchara('#f6f2ea'), l1 = crearLluvia(300, '#fbf8f0', { ancho: 0.62, fondo: 0.36 }), l2 = crearLluvia(200, '#fbf8f0', { ancho: 0.5, fondo: 0.3 }); ja.g.rotation.y = -0.5; re.llenar(0); p[0].add(...suelo(), f1.g, ja.g, cu.g, re.g, l1.m, l2.m);
  const f2 = fondo(-0.6, -9), fria = crearJarra(-1), mala = crearJarra(1), bolas = crearGrumosJugo(48), vapor = crearVapor(11, 0.34, { ancho: 1.3, alto: 2.6, desde: 1.5 }), cm = crearCuchara('#f6f2ea', { polvo: true }), l3 = crearLluvia(320, '#fbf8f0', { ancho: 0.62, fondo: 0.36 }); mala.g.add(bolas.g, vapor.g); fria.g.rotation.y = 0.95; mala.g.rotation.y = -0.95; bolas.g.rotation.y = 0.95; p[1].add(...suelo(), f2.g, fria.g, mala.g, cm.g, l3.m);
  const r1 = crearRotulo(capa, { grande: '1½ CDA', chico: 'de maicena', x: 530, y: 84, tam: 80, ancho: 350 }), r2 = crearRotulo(capa, { grande: '1 TAZA', chico: 'de jugo\n3 o 4 naranjas', x: 530, y: 76, tam: 80, ancho: 350 });
  return (t) => {
    const n = ver(t, [B]), seg = 440 - t * 9; r1.poner(llegar(Q - 0.05, Q + 0.2, t) * (1 - paso(J - 0.2, J, t))); r2.poner(llegar(J, J + 0.25, t) * (1 - paso(B - 0.15, B, t)));
    if (n === 0) {
      f1.poner(seg); const y = NIVEL.una, v1 = [0.12, 0.85], v2 = [M - 0.12, M + 0.4], vuelta = paso(v1[0] - 0.1, v1[0] + 0.25, t) * (1 - paso(v1[1], v1[1] + 0.2, t)) + paso(v2[0] - 0.1, v2[0] + 0.15, t) * (1 - paso(v2[1], v2[1] + 0.2, t)), va = paso(v2[1] + 0.05, v2[1] + 0.45, t), sale = paso(v1[1] + 0.05, 1.05, t) * (1 - paso(1.05, v2[0] - 0.02, t));
      cu.g.position.set(0.05 + va * 4 + sale * 0.5, 3.15 + va * 1.6 + sale * 0.4, 0.15); cu.g.rotation.x = vuelta * 1.5; cu.llenar(t < 1.05 ? 1 - 0.97 * paso(v1[0], v1[1], t) : 0.6 * (1 - paso(v2[0], v2[1], t))); l1.poner(t, v1[0] + 0.1, v1[1], [0.05, 3.0, 0.4], y); l2.poner(t, v2[0] + 0.02, v2[1], [0.05, 3.0, 0.4], y);
      const mete = paso(Z + 0.1, Z + 0.4, t) * (1 - paso(F - 0.15, F + 0.25, t)), a = t * 9.5; re.g.visible = mete > 0.01; re.g.position.set(Math.cos(a) * 0.42, mezclar(4.4, y - 0.12, mete), Math.sin(a) * 0.36); re.g.rotation.set(0, Math.PI, 0.62);
      const turbia = paso(0.35, 0.9, t), liso = paso(Z + 0.7, F + 0.1, t); ja.nivel(y + 0.05 * turbia); ja.tenir(JUGOS.natural, TEMPLADO, turbia); ja.veta('#fff6e0', turbia * (1 - liso)); ja.mover(t * (1 + 5 * mete)); ja.helar(0.85); enfocar([0.3, mezclar(6.0, 5.2, liso), mezclar(13.6, 12.9, paso(0, 3.4, t))], [0, 1.4, 0], { nitida: 3.2 });
    } else {
      f2.poner(seg); const y = NIVEL.una, entra = paso(B + 0.12, C, t), sale = paso(A + 0.05, A + 0.75, t), x = 1.42 + (1 - entra) * 5 + sale * 5.5; fria.nivel(y + 0.05); fria.tenir(TEMPLADO); fria.helar(0.85); fria.mover(t); mala.nivel(y); mala.tenir(JUGOS.natural, JUGOS.turbio, paso(H - 0.1, H + 0.5, t) * 0.55); mala.mover(t * 3); fria.g.position.set(mezclar(-1.42, 0, sale), 0, 0); mala.g.position.set(x, 0, 0); mala.g.rotation.z = -sale * 0.1; vapor.poner(t * 1.5);
      const v = paso(C - 0.05, C + 0.2, t) * (1 - paso(H - 0.2, H, t)), e = paso(C - 0.35, C - 0.05, t) * (1 - paso(H - 0.1, H + 0.25, t)); cm.g.visible = e > 0; cm.g.position.set(1.4 + (1 - e) * 3, 3.1 + (1 - e) * 1.4, 0.1); cm.g.rotation.x = v * 1.5; cm.llenar(1 - 0.97 * paso(C, H - 0.15, t)); l3.poner(t, C + 0.08, H - 0.15, [1.4, 2.95, 0.35], y); bolas.poner(t, paso(H - 0.25, H + 0.6, t), y);
      const z = paso(H - 0.35, H + 0.15, t) * (1 - paso(A - 0.05, A + 0.4, t)), fin = paso(A + 0.1, A + 0.8, t); enfocar([mezclar(0.1, 1.0, z), mezclar(mezclar(6.6, 7.4, z), 5.6, fin), mezclar(mezclar(18.4, 11.0, z), 13.5, fin)], [mezclar(0, 1.25, z), mezclar(1.4, 1.2, z), 0], { nitida: 4, angulo: 0.58 });
    }
  };
});
