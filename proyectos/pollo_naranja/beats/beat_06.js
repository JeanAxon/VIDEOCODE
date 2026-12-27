// 06 · Capa seca: dos montes iguales que se juntan, polvo de hornear y sal.
import { definirBeat } from '../utileria/beat.js';
import { crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { crearRotulo, enfocar } from '../utileria/estudio.js';
import { crearLluvia, crearNube, crearSeco, crearTazaMedidora } from '../utileria/capa.js';
import { llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearCuchara, crearCuencoCapa, crearTacita } from '../utileria/utensilios.js';

export default definirBeat('beat_06', ['maicena', 'harina', 'hornear', 'sal'], ({ g, capa }, cuando) => {
  const M = cuando('maicena'), H = cuando('harina'), A = cuando('Añade'), P = cuando('polvo'), S = cuando('sal'), seco = crearSeco(), tacita = crearTacita();
  tacita.g.position.set(-1.95, 0, 2.05); tacita.g.rotation.y = -2.4; tacita.llenar(0.84);
  const tazas = [[M, -1, '#f3f1ec'], [H, 1, '#dcc293']].map(([a, lado, tono]) => ({ a, lado, z: crearTazaMedidora(tono, lado), l: crearLluvia(900, tono, { ancho: 0.75, fondo: 0.3, tam: 1.25 }), n: crearNube(1, 0.3) }));
  const cdtas = [[P, '#fbfaf6'], [S, '#ffffff']].map(([a, tono]) => { const c = crearCuchara(tono, { polvo: true }); c.g.scale.setScalar(0.8); return { a, c, l: crearLluvia(260, tono, { ancho: 0.42, fondo: 0.22, tam: 0.75 }), n: crearNube(1.15, 0.5) }; }), pala = crearCuchara(); pala.llenar(0); pala.g.scale.setScalar(1.15);
  g.add(crearTabla(7.8, 5.8), poner(crearMesa(), 0, -0.29, 0), crearCuencoCapa(), seco.m, tacita.g, pala.g); tazas.forEach((x) => g.add(x.z.g, x.l.m, x.n.g)); cdtas.forEach((x) => g.add(x.c.g, x.l.m, x.n.g));
  const rot = [['½ TAZA', 'de maicena', 190, 66, M], ['½ TAZA', 'de harina', 530, 66, H], ['½ CDTA', 'polvo de hornear', 190, 184, P], ['½ CDTA', 'de sal', 530, 184, S]].map(([grande, chico, x, y, a]) => ({ a, r: crearRotulo(capa, { grande, chico, x, y, tam: 62, ancho: 330 }) }));
  return (t) => {
    rot.forEach(({ a, r }) => r.poner(llegar(a - 0.05, a + 0.2, t)));
    const a = paso(M - 0.05, M + 0.65, t), b = paso(H - 0.05, H + 0.65, t), j = paso(A + 0.02, A + 0.78, t); seco.poner({ nivel: 0.13 + 0.27 * a + 0.2 * b + 0.12 * j, a: mezclar(0.72, 0.13, j) * a, b: mezclar(0.72, 0.13, j) * b, junta: j });
    tazas.forEach(({ a: q, lado, z, l, n }) => { const entra = paso(q - 1.2, q - 0.55, t) * (1 - paso(q + 0.55, q + 0.85, t)), v = paso(q - 0.4, q + 0.1, t) * 1.95; z.g.visible = entra > 0.01; z.g.position.set(lado * mezclar(7, 0.95, entra), 2.68, -0.75); z.g.rotation.x = v; z.llenar(1 - paso(q - 0.2, q + 0.5, t)); l.poner(t, q - 0.22, q + 0.42, [lado * 0.95, 2.58, 0.15], 0.6); n.g.position.set(lado * 0.95, 0.75, 0.1); n.poner(t - q - 0.2); });
    pala.g.visible = t > A - 0.3 && t < A + 1.05; const va = paso(A - 0.02, A + 0.72, t), fuera = 1 - paso(A - 0.3, A - 0.02, t) + paso(A + 0.72, A + 1.05, t); pala.g.position.set(mezclar(-1.25, 1.1, va), 0.95 + fuera * 3.4, 0.25 + Math.sin(va * 9) * 0.3); pala.g.rotation.x = -0.5;
    cdtas.forEach(({ a: q, c, l, n }) => { const e = paso(q - 0.85, q - 0.3, t) * (1 - paso(q + 0.4, q + 0.7, t)); c.g.visible = e > 0.01; c.g.position.set(mezclar(5, 0.1, e), mezclar(3.8, 2.15, e), 0.15); c.g.rotation.x = paso(q - 0.15, q + 0.12, t) * 1.5; c.llenar(1 - paso(q - 0.02, q + 0.24, t)); l.poner(t, q - 0.04, q + 0.22, [0.1, 2.0, 0.5], 0.95); n.g.position.set(0.1, 0.85, 0.5); n.poner(t - q - 0.24); });
    const k = paso(A - 0.1, A + 0.95, t), s = Math.max(0, t - A - 0.95); enfocar([0.35, mezclar(9.6, 7.0, k), mezclar(15.6 - t * 0.25, 10.6, k) - s * 0.35], [0, mezclar(0.65, 1.5, k), mezclar(0.05, 0.2, k)], { nitida: 5, fuerza: 0.74 });
  };
});
