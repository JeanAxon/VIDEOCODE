// Por encima de la Tierra, la Luna retrocede siempre de cara y por fin sonríe; los mismos puntos unen dos casas lejanas.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, V, mzv } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces, crearMarcas } from '../utileria/planeta.js';
import { crearDosCasas } from '../utileria/prop_b14.js';

const w = palabras('beat_14'), ALE = w('aleja'), SIN = w('sin'), ESP = w('espalda'), MAN = w('Mándaselo'), LEJ = w('lejos'), NUN = w('nunca', 2);
function luzRoja(l, t) { const k = 1 - paso(t, 0, 0.6); l.contra.color.set(0x6f7bff).lerp(l.rojo, k); l.contra.intensity = mez(2.4, 6, k); l.ambiente.color.set(0x8fa4ff).lerp(l.rojo, 0.6 * k); l.sol.intensity = mez(2.9, 1.7, k); }
function hombro({ l, tierra, luna, marcas }, camara, t) {
  luzRoja(l, t); const va = paso(t, 0.5, ESP + 0.4), P = mzv(V(0.35, 1.75, 0.5), V(1.0, 3.6, -10), va); P.y += 0.05 * Math.sin(t * 2);
  tierra.grupo.position.set(-0.62, -1.45, 4); luna.grupo.position.copy(P); luna.grupo.scale.setScalar(1);
  tierra.actualizar({ mira: [2.35 + 0.1 * va, -0.3], ladeo: 0.05 * Math.sin(t * 1.5), gira: 1.1 + t * 0.06, gesto: { ojo: 1.1 * parp(t, 1.6), ceja: 0.8, pena: 0.8, rubor: 0.5, boca: { curva: 0.2 } } });
  luna.actualizar({ mira: [-0.14, 0.16], ladeo: 0.06, gesto: { ojo: mez(0.6, 0.85, va) * parp(t, 0.9, 2.1), cae: 0.3 * (1 - va), ceja: 0.6, pena: 0.6, boca: { curva: mez(-0.4, 0.15, va), ancho: 0.14 } } });
  const c = camara(V(0.1, mez(0.75, 1.0, va), 12.2), V(0.1, mez(0.75, 1.0, va), 0)); marcas.unir(c, tierra.grupo.position, 1.75, P, 0.85, paso(t, ALE - 0.15, ESP - 0.1), 0.62);
}
function sonrie({ l, luna }, camara, t) {
  luzRoja(l, 9); const s = paso(t, ESP + 0.12, ESP + 0.5); luna.grupo.scale.setScalar(1); luna.grupo.position.set(0, 0.03 * Math.sin(t * 2), 0);
  luna.actualizar({ mira: [-0.12, 0.05], ladeo: mez(0, 0.1, s), gesto: { ojo: mez(0.85, 1.0, s) * parp(t, 3.35), abajo: 0.22 * s, ceja: mez(0.4, 0.8, s), pena: 0.5, rubor: 0.65 * s, boca: { curva: mez(0, 1.15, s), abre: 0.32 * s, ancho: mez(0.14, 0.22, s) } } });
  const z = mez(6.0, 5.6, paso(t, ESP - 0.1, MAN)); camara(V(0, -0.2, z), V(0, -0.2, 0));
}
function casas({ l, luna, dos }, camara, t) {
  luzRoja(l, 9); l.sol.intensity = 1.7; const llega = paso(t, NUN, w.fin - 0.15), feliz = paso(t, LEJ + 0.3, LEJ + 0.8);
  luna.grupo.scale.setScalar(1.7); luna.grupo.position.set(mez(0.7, 0, llega), mez(5.35, 5.15, llega) + 0.04 * Math.sin(t * 2), -1);
  luna.actualizar({ mira: [mez(-0.25, 0, llega), 0.24], ladeo: 0.06 * Math.sin(t * 2), gesto: { ojo: 0.95 * parp(t, 4.3, 5.6), ceja: 0.7, pena: 0.5, rubor: 0.55 * feliz, boca: { curva: mez(0.5, 1.1, feliz), abre: 0.25 * feliz, ancho: 0.19 } } });
  dos.unir(paso(t, LEJ - 0.25, NUN + 0.1), 3.1, t * 0.9); const k = paso(t, MAN, w.fin); camara(V(0, 1.55, mez(22, 23.2, k)), V(0, 1.55, 0));
}
export const beat14 = armarBeat({
  id: 'beat_14',
  construir(grupo) { const l = crearLuces(grupo), dos = crearDosCasas(); l.rojo = l.sol.color.clone().set(0xff4a22); return { l, tierra: crearPlaneta('tierra', 1.6), luna: crearPlaneta('luna', 0.8), marcas: crearMarcas(), dos, puntos: dos.puntos, estrellas: crearEstrellas() }; },
  rotulos: [{ texto: 'NUNCA LE DA|LA ESPALDA', de: w('nunca') , a: MAN - 0.1, y: 160, px: 60 }],
  planos: [
    { tipo: 'OTS', en: 'Mientras', ver: ['tierra', 'luna', 'marcas', 'estrellas'], montar: hombro },
    { tipo: 'PP', en: 'espalda', ver: ['luna', 'estrellas'], montar: sonrie },
    { tipo: 'PG', en: 'Mándaselo', cielo: 0.24, ver: ['luna', 'dos', 'puntos', 'estrellas'], montar: casas },
  ],
});
