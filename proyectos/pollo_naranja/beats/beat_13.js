// 13 · Mientras el pollo descansa al fondo, la naranja: primero se ralla, después se exprime.
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { crearPinzas } from '../utileria/capa.js';
import { crearDescanso } from '../utileria/descanso.js';
import { crearVapor, enfocar } from '../utileria/estudio.js';
import { NIVEL, crearJarra, crearMediaNaranja, crearNaranja, crearRallador, crearRalladura } from '../utileria/naranja.js';
import { azar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearCinta, crearGota, crearMaterialLiquido } from '../utileria/salsa.js';

const matJugo = crearMaterialLiquido({ claro: '#ffb93a', hondo: '#f58d10', aFino: 0.8, aHondo: 0.95, luz: 0.12 });
export default definirBeat('beat_13', ['mala', 'descanse', 'salsa', 'ralla', 'aparta'], ({ g }, cuando) => {
  const { p, ver } = crearPlanos(g, 3), M = cuando('mala'), D = cuando('descanse'), S = cuando('salsa'), R = cuando('Ralla'), X = cuando('exprimirla') - 0.12, A = cuando('aparta'), B = R - 0.1;
  const d = crearDescanso(), na = crearNaranja(), vapor = crearVapor(6, 0.12, { ancho: 2.4, desde: 1.7 }), r = 0.92; na.g.scale.setScalar(r); p[0].add(poner(crearMesa(), 0, -0.29, 0), poner(crearTabla(7.4, 14), 0, -0.28, 3.4), d.g, na.g, vapor.g);
  const fondo = () => { const f = crearDescanso(); f.estado.poner('palido', 'humedo', 0.55); return f; };
  const f1 = fondo(), ra = crearRallador(), n2 = crearNaranja(), pl = crearRalladura(), eje = new d.g.constructor(); f1.g.position.set(3.1, 0, -8.5); eje.rotation.y = 0.62; eje.position.set(-0.35, 0, 0); eje.add(ra.g, n2.g, pl.g); pl.g.position.set(0.1, 0, 1.95); n2.g.scale.setScalar(0.78); p[1].add(poner(crearMesa(), 0, -0.29, 0), poner(crearTabla(7.4, 9), 0, -0.28, 0), f1.g, eje);
  const f2 = fondo(), ja = crearJarra(1), media = crearMediaNaranja(), pz = crearPinzas(0.86), pl2 = crearRalladura(), cinta = crearCinta(0.075, matJugo), gotas = Array.from({ length: 8 }, () => crearGota(0.05, matJugo)); f2.g.position.set(-0.6, 0, -8.5); ja.g.position.set(0.15, 0, -0.9); ja.g.rotation.y = -0.5; media.scale.setScalar(0.86); p[2].add(poner(crearMesa(), 0, -0.29, 0), poner(crearTabla(7.4, 9), 0, -0.28, 0), f2.g, ja.g, media, pz, pl2.g, cinta.m, ...gotas);
  return (t) => {
    const n = ver(t, [B, X]), seg = 520 - t * 9;
    if (n === 0) {
      const cede = paso(M, M + 0.6, t); d.estado.poner('palido', 'humedo', cede * 0.55); d.trozos.forEach((x) => { x.scale.set(0.64 * (1 + 0.03 * cede), 0.64 * (1 - 0.07 * cede), 0.64); x.position.y = d.y - 0.03 * cede; }); d.poner(seg); vapor.poner(t);
      const k = paso(D - 0.25, S - 0.1, t), rueda = paso(D + 0.55, S + 0.35, t), x = mezclar(-4.6, 0.25, rueda); na.g.position.set(x, r * 0.95, 6.2); na.g.rotation.set(0.35, 0.2, -(x - 0.25) / r - 0.35); na.g.visible = rueda > 0; const f = paso(D + 0.5, S, t);
      enfocar([mezclar(0.35, 0.5, k), mezclar(4.4, 7.4, k), mezclar(10.2, 20.5, k)], [0, mezclar(1.35, 1.0, k), mezclar(0.7, 3.4, k)], { luzEn: [0, 0, mezclar(0, 3.2, k)], foco: [0, 1.2, mezclar(0.9, 6.0, f)], nitida: 3, angulo: mezclar(0.5, 0.62, k) });
    } else if (n === 1) {
      f1.poner(seg); const q = t - R, va = Math.sin(q * 11.5), y = 1.55 + va * 0.52, z = ra.frente(y) + 0.72; n2.g.position.set(0.1, y, z); n2.g.rotation.set(0.15, -0.35 + q * 0.5, 0.2); n2.hacia.set(Math.sin(0.35 - q * 0.5), 0, -Math.cos(0.35 - q * 0.5)); n2.raspar(0.35 + 0.65 * paso(0, 1.2, q)); pl.poner(t, R - 0.35, X + 0.1, [0, 1.35, -0.75]);
      enfocar([0.5, 5.4, mezclar(14.8, 13.8, paso(B, X, t))], [0.1, 1.2, 0.4], { nitida: 3 });
    } else {
      f2.poner(seg); const ap = paso(X + 0.05, X + 0.4, t) * (1 - 0.6 * paso(A + 0.6, A + 1.0, t)), jx = 0.15, jz = -0.75, my = 3.35 + 3.2 * paso(A + 0.35, A + 0.95, t); media.position.set(jx, my, jz); media.rotation.set(-0.62, 0.35, 0); media.scale.set(0.86 * (1 - 0.2 * ap), 0.86 * (1 + 0.05 * ap), 0.86 * (1 + 0.07 * ap)); pz.position.set(jx, my + 0.3, jz - 0.1); pz.children.forEach((o, i) => { o.position.x = (i % 2 ? (i < 2 ? -0.86 : 0.86) : 0) + (i < 2 ? 1 : -1) * 0.17 * ap; });
      const nivel = mezclar(0.3, NIVEL.una, paso(X, A + 0.4, t)); ja.nivel(nivel); ja.mover(t * 2); cinta.m.position.set(jx, 0, jz + 0.12); cinta.poner(t, my - 0.45, nivel, t > X + 0.08 && t < A + 0.32); gotas.forEach((o, i) => { const u = (t * 1.9 + azar(i)) % 1; o.visible = ap > 0.3 && t < A + 0.45; o.position.set(jx + (azar(i + 3) - 0.5) * 0.9, mezclar(my - 0.35, nivel, u * u), jz + (azar(i + 6) - 0.5) * 0.5); o.scale.setScalar(paso(0, 0.2, u)); });
      const v = paso(A - 0.1, A + 0.75, t); pl2.g.position.set(mezclar(-0.9, -0.3, v), 0, mezclar(0.95, 2.6, v)); const z = paso(A - 0.1, A + 0.9, t); enfocar([0.4, mezclar(5.4, 6.0, z), mezclar(14.9, 13.4, z)], [0, mezclar(1.4, 0.4, z), mezclar(0, 0.9, z)], { foco: [0, 1, mezclar(0, 2.0, z)], nitida: 3.2 });
    }
  };
});
