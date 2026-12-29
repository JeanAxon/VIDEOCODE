// El brazo se recoge; la Luna levanta un bulto de agua y la Tierra, girando deprisa, se lo lleva por delante.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, rebote, V, mzv } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces, crearMarcas } from '../utileria/planeta.js';
import { crearBrazoMar } from '../utileria/brazo_mar.js';
import { girarPolar, haloAtras, marea, doblar, rumbo, crearVuelta } from '../utileria/prop_b06.js';

const w = palabras('beat_06'), antes = palabras('beat_05'), SUBE = w('el') - 0.1, BULTO = w('bulto'), GIRA = w('gira'), LLEVA = w('rápido') + 0.1, FIN = w('delante') + 0.15;
const BASE5 = V(-0.05, 0.72, -0.7).normalize(), SOL = V(-0.5, 0.55, 0.7), LUNA = 62;

/** Sigue el final del beat 05 sin salto: misma pose y misma cámara; el brazo vuelve al mar. */
function recoge({ tierra, luna, brazo, l }, camara, t) {
  const s = antes.fin + t, EMP = antes('empuja'), sigue = paso(s, EMP + 0.5, antes.fin + 0.6), va = paso(t, 0.3, 0.92), habla = t < 0.4 ? Math.abs(Math.sin(s * 9)) * 0.5 : 0;
  tierra.grupo.position.set(0, 0.03 * Math.sin(s * 2), 0); luna.grupo.position.copy(mzv(V(0.95, 2.75, -2.75), V(1.05, 3.25, -3.1), 0.8 + sigue * 0.6)).add(V(0, 0.03 * Math.sin(s * 2 + 1), 0));
  tierra.actualizar({ mira: [1.72, -0.2 + 0.12 * va], gira: 2.0 + s * 0.02, gesto: { ojo: mez(1.28, 1.05, va), ceja: 1, pena: 1, llora: 0.25, rubor: 0.45, boca: { curva: -0.5, abre: 0.35 * (1 - va), ancho: 0.12 } } });
  luna.actualizar({ mira: [1.45, -0.12], ladeo: -0.06, gesto: { ojo: 0.62, cae: 0.4, ceja: 0.4, cejaD: 0.8, pena: 0.6, boca: { curva: -0.5, abre: habla, ancho: 0.13 } } });
  const c = V(0.3, -0.93, 0.2).normalize();
  brazo.actualizar({ t: s, centro: tierra.grupo.position, radio: tierra.radio, base: BASE5, contacto: luna.grupo.position.clone().addScaledVector(c, luna.radio), normal: c.clone().negate(), arriba: V(1, 0.5, -0.5), curva: luna.radio, estira: 1 - va, bulto: 0.45 * (1 - va) + 0.1 * Math.sin(s * 3) * (1 - va), mano: 1, sol: V(0.55, 0.65, 0.55) });
  l.sol.position.set(7, 5, 3); const d = 15.7 - 0.5 * va, f = 1.92; camara(V(0.4 + Math.sin(f) * d, 1.5, -1.35 + Math.cos(f) * d), V(0.4, 0.95, -1.35));
}
/** Desde el polo: Luna, bulto y giro en el plano de la pantalla. */
function tira(e, camara, t) {
  const { polo, lunaP, cerca, lejos, linea, flecha, l } = e; l.sol.position.set(-4, 5, 6);
  const llega = paso(t, SUBE, w('forma')), sube = rebote(t, SUBE + 0.15, 1.1, 1.4), otro = rebote(t, BULTO - 0.25, 0.6, 1.4), acelera = Math.max(0, t - GIRA + 0.1), giro = t * 0.16 + (acelera < 0.9 ? 3.6 * acelera * acelera : 2.92 + 6.5 * (acelera - 0.9)), rapido = paso(t, GIRA, GIRA + 0.8), ad = 33 * rebote(t, LLEVA, FIN - LLEVA, 1.2);
  const ATRAS = V(0, 0, -0.42), aLuna = LUNA + 4 * paso(t, GIRA, w.fin), M = rumbo(aLuna, mez(4.7, 4.0, llega)), B = rumbo(aLuna + ad), tiembla = 0.018 * rapido * Math.sin(t * 60);
  polo.grupo.position.set(tiembla, 0, 0); lunaP.grupo.position.copy(M);
  polo.actualizar({ mira: [mez(-0.12, 0.02, rapido), 0.2 + 0.06 * rapido], ladeo: 0.05 * Math.sin(t * 5) * rapido, gesto: { ojo: mez(1.12, 1.25, rapido) * parp(t, 2.0, 3.6), ceja: 0.8, pena: 0.5 + 0.4 * rapido, rubor: 0.4, sudor: 0.9 * rapido, boca: rapido > 0.4 ? { ancho: 0.2, dientes: 1 } : { curva: -0.2, abre: 0.4 * sube, ancho: 0.12 } } });
  girarPolar(polo, giro);
  lunaP.actualizar({ mira: [mez(-0.45, -0.7, rapido), 0.35], ladeo: 0.08, gesto: { ojo: (t < GIRA ? 0.75 : 1.05) * parp(t, 1.5, 3.2), ceja: 0.6 + 0.6 * rapido, cejaD: 1, boca: { curva: mez(0.5, -0.3, rapido), abre: 0.35 * paso(t, LLEVA, FIN), ancho: 0.13 } } });
  marea(cerca, { t, centro: polo.grupo.position, radio: polo.radio, base: B.clone().add(ATRAS).normalize(), alto: 0.56 * sube, ancho: 0.8, sol: SOL }); marea(lejos, { t: t + 3, centro: polo.grupo.position, radio: polo.radio, base: B.clone().negate().add(ATRAS).normalize(), alto: 0.32 * otro, ancho: 0.8, sol: SOL });
  const a = B.clone().multiplyScalar(polo.radio + 0.66), b = M.clone().addScaledVector(rumbo(aLuna), -0.94); linea.visible = t > w('La', 2) - 0.1; doblar(linea, a, mzv(mzv(a, b, 0.5), B.clone().multiplyScalar(3.7), ad / 33), b, paso(t, w('La', 2) - 0.1, GIRA), ad > 12 ? 8 : 4);
  linea.position.z = 0.9;
  flecha.rotation.z = 0.12 * Math.sin(t * 4); flecha.dibujar(paso(t, GIRA - 0.1, GIRA + 0.6));
  return { M, B };
}
export const beat06 = armarBeat({
  id: 'beat_06',
  construir(grupo) {
    const l = crearLuces(grupo, { desde: [-4, 5, 6] });
    return { l, tierra: crearPlaneta('tierra', 1.6), luna: crearPlaneta('luna', 0.8), brazo: crearBrazoMar(), polo: haloAtras(crearPlaneta('tierra', 1.6)), lunaP: crearPlaneta('luna', 0.8), cerca: crearBrazoMar(), lejos: crearBrazoMar(), linea: crearMarcas(9, 0xffd23f, 0.055), flecha: crearVuelta(2.2, 2.2, 122, 192, { punta: 0.26, grosor: 0.085 }), estrellas: crearEstrellas() };
  },
  globos: [{ texto: 'No soy yo.|Eres tú.', de: 0, a: 0.6, x: 215, y: 270, a_quien: (e) => e.luna.boca() }],
  planos: [
    { tipo: 'PG', en: 0, ver: ['tierra', 'luna', 'brazo', 'estrellas'], montar: recoge },
    { tipo: 'PM', en: SUBE, ver: ['polo', 'lunaP', 'cerca', 'lejos', 'estrellas'], montar(e, camara, t) { tira(e, camara, t); const k = paso(t, w('forma') - 0.1, BULTO + 0.1); camara(V(mez(0.65, 0.4, k), mez(1.6, 0.15, k), mez(13.2, 15.6, k)), V(mez(0.65, 0.4, k),mez(1.6, 0.15, k), 0)); } },
    { tipo: 'PG', en: w('La', 2) - 0.08, ver: ['polo', 'lunaP', 'cerca', 'lejos', 'linea', 'flecha', 'estrellas'], montar(e, camara, t) { tira(e, camara, t); const k = paso(t, GIRA, w.fin); camara(V(mez(0.05, 0.0, k), 0.2, mez(14.6, 15.6, k)), V(mez(0.05, 0.0, k), 0.2, 0), 36, -0.05 * k); } },
  ],
});
