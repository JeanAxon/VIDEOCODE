// La Tierra ruega de frente; la cámara la rodea y descubre que su propio mar empuja a la Luna.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, pulso, V, mzv } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces } from '../utileria/planeta.js';
import { crearBrazoMar } from '../utileria/brazo_mar.js';

const w = palabras('beat_05'), GIRO = w('nadie') - 0.25, EMPUJA = w('empuja'), CON = w('con');
const BASE = V(-0.05, 0.72, -0.7).normalize();
function actua({ tierra, luna, brazo }, t) {
  const va = paso(t, EMPUJA - 0.1, EMPUJA + 0.5), sigue = paso(t, EMPUJA + 0.5, w.fin + 0.6), ve = paso(t, EMPUJA + 0.12, EMPUJA + 0.5), rodeo = paso(t, GIRO, EMPUJA);
  tierra.grupo.position.set(0, 0.03 * Math.sin(t * 2), 0);
  luna.grupo.position.copy(mzv(V(0.95, 2.75, -2.75), V(1.05, 3.25, -3.1), va * 0.8 + sigue * 0.6)).add(V(0, 0.03 * Math.sin(t * 2 + 1), 0));
  const ruega = paso(t, 0.3, 0.9), habla = t > w('quede') - 0.1 && t < w('quede') + 0.5 ? Math.abs(Math.sin(t * 11)) : 0, yo = t > CON - 0.15 && t < CON + 0.3 ? Math.abs(Math.sin(t * 10)) : 0;
  tierra.actualizar({ mira: [mez(0.05, 1.72, ve), mez(-0.1 - 0.05 * Math.sin(t * 3), -0.2, ve)], ladeo: mez(0.1 * ruega, 0.0, ve), gira: 2.0 + t * 0.02,
    gesto: { ojo: mez(1.18, 1.28, ve) * parp(t, 2.1, 4.45), ceja: mez(0.5, 1, ve), pena: 1, llora: mez(mez(0.35, 0.95, ruega), 0.25, ve), rubor: 0.45, boca: { curva: mez(-0.8, -0.2, ve), abre: Math.max(habla * 0.6, yo * 0.7, ve * 0.35), ancho: mez(0.17, 0.12, ve) } } });
  const dice = t > CON + 0.35 ? Math.abs(Math.sin(t * 9)) : 0, golpe = pulso(t, EMPUJA, 0.45);
  luna.actualizar({ mira: [mez(-0.75 + 0.1 * Math.sin(t * 2), 1.45, rodeo), mez(-0.05, -0.12, rodeo)], ladeo: mez(0.1, -0.06, rodeo) - 0.1 * golpe,
    gesto: { ojo: mez(0.55, 0.62, rodeo) * parp(t, 1.0, 3.6) + 0.4 * golpe, cae: 0.4, ceja: 0.4 + golpe, cejaD: 0.8, pena: 0.6, boca: { curva: -0.5, abre: Math.max(dice * 0.5, golpe * 0.6), ancho: 0.13 } } });
  const M = luna.grupo.position, c = V(0.3, -0.93, 0.2).normalize();
  const sale = paso(t, GIRO + 0.25, EMPUJA - 0.02); brazo.grupo.visible = sale > 0.01; // crece a escondidas mientras la cámara rodea
  brazo.actualizar({ t, centro: tierra.grupo.position, radio: tierra.radio, base: BASE, contacto: M.clone().addScaledVector(c, luna.radio), normal: c.clone().negate(), arriba: V(1, 0.5, -0.5), curva: luna.radio, estira: sale, bulto: 0.45 * sale + 0.1 * Math.sin(t * 3), mano: 1.0, sol: V(0.55, 0.65, 0.55) });
}
export const beat05 = armarBeat({
  id: 'beat_05',
  construir(grupo) { const l = crearLuces(grupo, { desde: [-4, 5, 6] }); return { l, tierra: crearPlaneta('tierra', 1.6), luna: crearPlaneta('luna', 0.8), brazo: crearBrazoMar(), estrellas: crearEstrellas() }; },
  globos: [
    { texto: 'Quédate.', de: w('que') - 0.05, a: GIRO + 0.35, x: 215, y: 300, a_quien: (e) => e.tierra.punto(-0.35, -0.75) },
    { texto: '¿Yo?', de: CON - 0.16, a: CON + 0.34, x: 170, y: 440, px: 56, a_quien: (e) => e.tierra.punto(0, -0.8) },
    { texto: 'No soy yo.|Eres tú.', de: CON + 0.36, a: 99, x: 215, y: 270, a_quien: (e) => e.luna.boca() },
  ],
  planos: [
    { tipo: 'PP', en: 'La', montar(e, camara, t) { actua(e, t); const k = paso(t, 0, GIRO); camara(V(0, 0.35, mez(9.4, 8.6, k)), V(0.1, 0.25, 0)); } },
    { tipo: 'ORBITA', en: GIRO, montar(e, camara, t) {
      actua(e, t); const k = paso(t, GIRO, EMPUJA + 0.05), f = 1.92 * k, q = paso(t, GIRO, GIRO + 1.0), d = mez(8.6, 15.2, q) + 0.5 * paso(t, EMPUJA, w.fin), obj = mzv(V(0.1, 0.25, 0), V(0.4, 0.95, -1.35), q);
      e.l.sol.position.set(mez(-4, 7, k), 5, mez(6, 3, k));
      camara(V(obj.x + Math.sin(f) * d, mez(0.35, 1.5, k), obj.z + Math.cos(f) * d), obj);
    } },
  ],
});
