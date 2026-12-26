// La nube estalla; el brazo empuja sin fuerza, la Luna sale decidida y su camino se cierra en órbita, cada vuelta más lenta.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, pulso, lim, V } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces } from '../utileria/planeta.js';
import { crearBrazoMar } from '../utileria/brazo_mar.js';
import { plano, tinta } from '../utileria/malla.js';
import { crearNube, encuadreNube, NUBE, PIENSA } from '../utileria/prop_b11.js';
import { SITIO_TIERRA, SITIO_LUNA } from '../utileria/prop_b13.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const w = palabras('beat_12'), EMP = w('empujón'), NO = w('no'), LA = w('La'), HASTA = w('hasta'), FRE = w('frente'), D11 = ANCLAS.beat_11.duracion;
function estalla({ tierra, nube }, camara, t) {
  const T = D11 + t, k = paso(t, w('Pero') - 0.06, EMP - 0.06);
  tierra.grupo.position.copy(PIENSA).add(V(0, 0.03 * Math.sin(T * 2), 0));
  tierra.actualizar({ mira: [0.42 - 0.3 * k, -0.48 + 0.25 * k], ladeo: -0.12, gira: 2.6 + T * 0.12, gesto: { ojo: 1.25, ceja: 1.1, pena: 1, sudor: 1, boca: { curva: -0.8, abre: 0.7, ancho: 0.18 } } });
  nube.grupo.position.copy(NUBE).add(V(0, 0.05 * Math.sin(T * 1.4), 0)); nube.grupo.updateMatrixWorld(true);
  nube.actualizar(T, { nace: 1.05, floja: 1, tumba: 1.25, estalla: k }); encuadreNube(camara, T);
}
// Órbita en espiral vista desde arriba: cada vuelta se abre menos que la anterior y tarda más.
const VUELTAS = 11.6, INICIO = -0.35, E = 0.84, SALE = EMP + 0.1, LLEGA = HASTA + 0.35;
const sitio = (a) => { const r = 2.28 + 0.72 * (1 - Math.exp(-a / 4.2)), q = INICIO + a; return V(Math.cos(q) * r, 0, -Math.sin(q) * r); };
const angulo = (t) => VUELTAS * (1 - (1 - lim((t - SALE) / (LLEGA - SALE))) ** 1.9);
function crearHuella(n = 96) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(0.055, 12, 8), geb = new THREE.SphereGeometry(0.085, 12, 8), m = plano(0xffd23f);
  const ps = Array.from({ length: n }, (_, i) => { const o = new THREE.Group(), a = (i + 0.5) / n * VUELTAS; o.add(new THREE.Mesh(geo, m), new THREE.Mesh(geb, tinta)); o.position.copy(sitio(a)); o.userData.a = a; g.add(o); return o; });
  g.hasta = (a) => ps.forEach((o) => { const k = lim((a - 0.3 - o.userData.a) / 0.25); o.visible = k > 0; o.scale.setScalar(Math.max(0.01, k)); }); return g;
}
function orbita({ tierra, luna, brazo, huella }, camara, t) {
  const a = angulo(t), P = sitio(a), r = P.length(), dec = 1 - paso(t, NO, NO + 0.7), cansa = paso(t, NO - 0.1, NO + 0.5), lenta = paso(t, LA, HASTA);
  tierra.grupo.scale.setScalar(E); luna.grupo.scale.setScalar(0.72); tierra.grupo.position.set(0, 0, 0); luna.grupo.position.copy(P);
  const sx = P.x / r, sz = P.z / r;
  tierra.actualizar({ mira: [mez(-0.5, 0.5 * sx, cansa), -0.8 + 0.28 * sz], ladeo: 0, gira: 2.0 + a * 1.15, gesto: { ojo: mez(0.85, 1.05, cansa) * parp(t, 1.5, 3.3, 4.4), ceja: mez(-0.2, 0.8, cansa), pena: mez(-0.6, 0.9, cansa), sudor: cansa * (1 - lenta), rubor: 0.4 * lenta, boca: { dientes: 1 - cansa, curva: mez(-0.3, mez(-0.6, 0.6, lenta), cansa), abre: 0.45 * cansa * (1 - lenta), ancho: 0.18 } } });
  luna.actualizar({ mira: [-0.72 * sx, -0.85 - 0.35 * sz], ladeo: 0.05 * Math.sin(t * 6) * (1 - lenta), gesto: { ojo: mez(0.75, 0.95, cansa) * parp(t, 2.2, 4.0), ceja: 0.4, pena: mez(-0.8, 0.7, paso(t, 1.7, 2.2)), sudor: paso(t, 1.8, 2.1) * (1 - lenta), boca: { curva: mez(0.5, -0.4, paso(t, 1.7, 2.2)), abre: 0.25 * lenta, ancho: 0.14 } } });
  huella.hasta(a);
  // Empujón flojo: el brazo toca, no puede seguirla y se cae al mar.
  const Q = sitio(Math.min(a, 0.55)), d = Q.clone().normalize(), fuerza = Math.min(paso(t, EMP - 0.35, EMP - 0.02), 1 - paso(t, NO + 0.05, NO + 0.6)); brazo.grupo.visible = fuerza > 0.01;
  brazo.actualizar({ t, centro: tierra.grupo.position, radio: tierra.radio * E, base: d.clone().add(V(0, 0.12, 0)).normalize(), contacto: Q.clone().addScaledVector(d, -0.62), normal: d, arriba: V(0, 1, 0), curva: 0.6, estira: fuerza, bulto: 0.25 * fuerza, grosor: 0.72, mano: 0.72 * mez(0.7, 1, dec), sol: V(-0.5, 0.6, 0.6) });
  const D = mez(18.2, 20.4, paso(t, EMP, LA)), el = mez(0.9, 1.05, paso(t, EMP, HASTA)), o = V(0, -1.15 * Math.cos(el), 1.15 * Math.sin(el)); camara(V(o.x, o.y + Math.sin(el) * D, o.z + Math.cos(el) * D), o);
}
function frente({ tierra, luna }, camara, t) {
  const llega = paso(t, HASTA - 0.1, FRE - 0.02), saluda = FRE + 0.02, resp = FRE + 0.62, h1 = pulso(t, saluda, 0.36), h2 = pulso(t, resp, 0.36);
  tierra.grupo.scale.setScalar(1); luna.grupo.scale.setScalar(1);
  tierra.grupo.position.copy(SITIO_TIERRA).add(V(-0.5 * (1 - llega), 0, 0)); luna.grupo.position.copy(SITIO_LUNA).add(V(0.7 * (1 - llega), 0.25 * (1 - llega), 0));
  tierra.actualizar({ mira: [mez(0.1, 0.62, llega), 0], ladeo: -0.04, gira: 1.6 + 0.4 * llega, gesto: { ojo: 1.05 * parp(t, 5.55, 6.35), ceja: 0.9, pena: 0.6, rubor: 0.55, boca: { curva: 0.5, abre: 0.6 * h2, dientes: h2 > 0.05 ? 0 : 0.9, ancho: h2 > 0.05 ? 0.13 : 0.19 } } });
  luna.actualizar({ mira: [mez(-0.1, -0.62, llega), 0.02], ladeo: 0.05, gesto: { ojo: 0.72 * parp(t, 5.8), cae: 0.2, ceja: 0.5, cejaD: 0.9, pena: 0.4, rubor: 0.35, boca: { curva: 0.35, abre: 0.6 * h1, ancho: 0.13 } } });
  camara(V(0, 0, 16.1), V(0, 0, 0));
}
const VISTA = ['tierra', 'luna', 'estrellas'];
export const beat12 = armarBeat({
  id: 'beat_12',
  construir(grupo) { const l = crearLuces(grupo); return { l, tierra: crearPlaneta('tierra', 1.6), luna: crearPlaneta('luna', 0.8), brazo: crearBrazoMar({ borde: 0.06 }), huella: crearHuella(), nube: crearNube(), estrellas: crearEstrellas() }; },
  rotulos: [{ texto: 'SE ALEJA, PERO|NO SE ESCAPA', de: w('alcanza'), a: LA + 0.3, y: 160, px: 60 }, { texto: 'CADA VEZ|MÁS DESPACIO', de: w('cada'), a: HASTA - 0.02, y: 160, px: 60, color: '#ffd23f' }],
  globos: [
    { texto: 'Hola.', de: FRE - 0.08, a: FRE + 0.52, x: 545, y: 285, px: 56, a_quien: (e) => e.luna.punto(0, -0.3) },
    { texto: '…Hola.', de: FRE + 0.55, a: 99, x: 215, y: 215, px: 56, a_quien: (e) => e.tierra.punto(0, -0.5) },
  ],
  planos: [
    { tipo: 'PG', en: 'Pero', ver: ['tierra', 'nube', 'estrellas'], montar: estalla },
    { tipo: 'CENITAL', en: 'empujón', ver: [...VISTA, 'brazo', 'huella'], montar: orbita },
    { tipo: 'PM', en: 'hasta', ver: VISTA, montar: frente },
  ],
});
