// Beat 14 · «Para mí esto no se decide por ser hombre o mujer. El que tomó no maneja y tampoco opina de cómo manejas.»
// Tregua: carro detenido y apagado, dos mitades iguales y las llaves colgadas en el centro.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { llaves } from '../utileria/objetos.js';
import { persona, entrar, gesto } from '../utileria/escena.js';
import { yemaEn } from '../utileria/laboratorio.js';
import { sentado, regazo } from '../utileria/cabina.js';
import { palabras, sube, curva, pulso } from '../utileria/animar.js';
import { poses, viva, abrir, mecerPelo, camina } from '../utileria/accion.js';
import { parada, cordon, COLGADAS } from '../utileria/parada.js';

const w = palabras('beat_14'); const VER = { parabrisas: false };
/** Índice de él en un punto del mundo; el resto del cuerpo no cambia. */
const senala = (el, meta, q, dedos, palma, codo) => { const s = sentado(el, 'copiloto'); const pose = (en) => ({ manoI: { en, dedos, palma, pose: 'uno', codo } }); const m = yemaEn(el, 'I', meta, meta, (en) => el.posar({ ...s, ...regazo(el), ...q, ...pose(en), inclina: s.inclina + (q.inclina || 0) })); return { ...q, ...pose(m) }; };

/* Las llaves se mecen de un lado al otro: cuelgan del retrovisor por el cordón, y el aro llega un poco más lejos que el cordón. */
const EJE = new THREE.Vector3(0, 2.06, 0.548); const PER = 1.12;
const colgar = (e, a, cuerda = 0.45) => { const { ll, co } = e; const b = a * cuerda; const q = new THREE.Vector3(...COLGADAS).sub(EJE).applyAxisAngle(new THREE.Vector3(0, 0, 1), b); ll.position.copy(EJE).add(q); ll.rotation.set(0, 0, a); ll.encarar(0); ll.tintinear(0); co.rotation.set(0, 0, b); co.position.copy(EJE).sub(EJE.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), b)); ll.updateMatrixWorld(true); };
const libre = (t, a0, freno = 0.13) => a0 * Math.exp(-freno * t) * Math.cos((t / PER) * 2 * Math.PI);

/* 1 · los dos siguen las llaves con los ojos; a cada uno le toca la misma luz y el mismo gesto */
const EL1 = [
  { inclina: 0, cara: gesto('neutra', { cabeza: [0.02, 0.14, 0.02], abre: 0.92, ceja: 0.15, boca: 0.05, mira: [0.14, 0.12] }) },
  { t: w('esto') - 0.06, d: 0.32, cara: gesto('neutra', { cabeza: [0.02, 0.24, 0.02], abre: 0.92, ceja: 0.15, boca: 0.05, mira: [0.20, 0.10] }) },
  { t: w('hombre') - 0.02, d: 0.24, q: 0.4, inclina: -0.03, cara: gesto('neutra', { cabeza: [-0.06, 0.16, 0.05], abre: 1.0, ceja: 0.55, boca: 0.12, mira: [0.16, 0.06] }) },
  { t: 3.02, d: 0.30, inclina: 0, cara: gesto('neutra', { cabeza: [0.02, 0.36, 0.02], abre: 0.94, ceja: 0.2, boca: 0.05, mira: [0.24, -0.02] }) },
];
const ELLA1 = [
  { inclina: 0, cara: gesto('neutra', { cabeza: [0.02, -0.14, -0.02], abre: 0.92, ceja: 0.15, boca: 0.05, mira: [-0.14, 0.12] }) },
  { t: w('esto') - 0.06, d: 0.32, cara: gesto('neutra', { cabeza: [0.02, -0.24, -0.02], abre: 0.92, ceja: 0.15, boca: 0.05, mira: [-0.20, 0.10] }) },
  { t: w('mujer') - 0.02, d: 0.24, q: 0.4, inclina: -0.03, cara: gesto('neutra', { cabeza: [-0.06, -0.16, -0.05], abre: 1.0, ceja: 0.55, boca: 0.12, mira: [-0.16, 0.06] }) },
  { t: 3.02, d: 0.30, inclina: 0, cara: gesto('neutra', { cabeza: [0.02, -0.36, -0.02], abre: 0.94, ceja: 0.2, boca: 0.05, mira: [-0.24, 0.06] }) },
];
/* 2 · el dedo entra, toca la llave y la empuja hacia el lado de ella; al soltarla, vuelve */
const TOCA = w('no', 2) - 0.10; const SUELTA = 4.62; const angulo3 = (t) => (t < TOCA ? 0.09 * Math.exp(-(t - 3.66) * 4) * Math.sin(((t - TOCA) / 0.62) * 2 * Math.PI) : t < SUELTA ? 0.30 * curva((t - TOCA) / 0.34) : 0.30 * Math.cos(((t - SUELTA) / PER) * 2 * Math.PI));
/* 3 · toma aire, alza el dedo para opinar… y se frena solo ante la mirada de ella */
const DEDO = { en: [-0.045, 1.60, 0.14], dedos: [0.10, 1, 0.10], palma: [0.30, 0.05, 0.95], codo: [0.5, -1, 0.1] };
const EL3 = [
  { inclina: 0.0, cara: gesto('neutra', { cabeza: [0.04, 0.34, 0.02], ceja: 0.2, abre: 0.94, boca: 0.05, mira: [0.22, 0.02] }) },
  { t: 4.88, d: 0.26, q: 0.5, inclina: -0.03, cara: gesto('descaro', { cabeza: [-0.14, 0.36, 0.05], boca: 0.35, abreBoca: 0.010, ceja: 0.5, cejaI: 0.8, cejaD: 0.4, abreI: 1.0, abreD: 1.0, abajo: 0, mira: [0.22, 0.02] }) },
  { t: w('tampoco') + 0.02, d: 0.24, q: 0.4, inclina: 0.08, cara: gesto('descaro', { cabeza: [-0.12, 0.42, 0.06], boca: 0.2, ladeo: 0.1, abreBoca: 0.050, ceja: 0.6, cejaI: 0.9, cejaD: 0.6, abreI: 1.0, abreD: 1.0, abajo: 0, mira: [0.22, 0.02] }) },
  { t: 5.72, d: 0.12, cara: gesto('descaro', { cabeza: [-0.10, 0.44, 0.05], boca: 0.1, ladeo: 0.1, abreBoca: 0.028, ceja: 0.9, cejaI: 1.0, cejaD: 1.0, abreI: 1.14, abreD: 1.14, abajo: 0, mira: [0.28, 0.02] }) },
  { t: 5.84, d: 0.16, inclina: 0.03, cara: gesto('verguenza', { cabeza: [-0.02, 0.44, 0.05], pena: 0.6, ceja: 0.6, abre: 1.05, boca: -0.15, aprieta: 0.8, abreBoca: 0, mira: [0.28, 0.0] }) },
];
const alza = (t) => sube(t, 4.90, 0.34);
/* 4 · ella lo mira, él baja el dedo y a los dos se les escapa media sonrisa */
const EL4 = [
  { cara: gesto('verguenza', { cabeza: [0.0, 0.44, 0.04], pena: 0.7, ceja: 0.55, abre: 1.0, boca: -0.1, aprieta: 0.8, mira: [0.26, 0.02] }) },
  { t: 6.44, d: 0.28, q: 0.4, cara: gesto('verguenza', { cabeza: [0.10, 0.42, 0.06], pena: 0.7, abre: 0.85, boca: 0.65, ladeo: 0.4, aprieta: 0.4, ancho: 0.10, ceja: 0.3, mira: [0.26, 0.02] }) },
  { t: 7.04, d: 0.32, cara: gesto('verguenza', { cabeza: [0.14, 0.30, 0.09], pena: 0.6, abre: 0.80, boca: 0.8, ladeo: 0.4, aprieta: 0.3, ancho: 0.104, ceja: 0.35, mira: [0.24, 0.02] }) },
];
const ELLA4 = [
  { inclina: -0.02, cara: gesto('hartazgo', { cabeza: [0.02, -0.48, -0.02], abre: 0.72, enojo: 0.25, cejaI: 0.95, cejaD: 0.0, boca: -0.25, ladeo: 0, mira: [-0.24, 0.02] }) },
  { t: 6.54, d: 0.28, q: 0.4, cara: gesto('complicidad', { cabeza: [-0.02, -0.46, -0.08], abreI: 0.85, abreD: 0.85, cejaI: 0.95, cejaD: 0.1, boca: 0.75, ladeo: -0.35, mira: [-0.24, 0.02] }) },
  { t: 7.08, d: 0.32, inclina: 0.0, cara: gesto('complicidad', { cabeza: [0.03, -0.34, -0.10], abreI: 0.8, abreD: 0.8, cejaI: 0.7, cejaD: 0.2, boca: 0.95, ladeo: -0.2, mira: [-0.24, 0.02] }) },
];
const QUIETA = { en: [-0.22, 1.33, 0.36], dedos: [0.20, 0.75, 0.55], palma: [0.2, -0.5, 0.8], codo: [0.5, -1, 0.0] };
const giroPelo = (K) => (s) => { const p = poses(s, K); return [p.cara.cabeza[1] - 0.5 * p.cara.cabeza[2], 0, p.inclina || 0]; };

export const beat14 = armarBeat({
  id: 'beat_14', ambiente: 0.16, rotulos: [],
  construir(ctx, { grupo }) {
    const el = persona('el'); const ella = persona('ella'); const via = parada(); grupo.add(via); const ll = llaves(1.0); ll.position.set(...COLGADAS); const co = cordon();
    const luces = [-1, 1].map((s) => { const l = new THREE.PointLight('#ffc98a', 0, 2.4, 1.3); l.position.set(s * 0.95, 2.0, 1.15); via.add(l); return l; });
    return { sets: { via }, actores: [el, ella, ll, co], via, el, ella, ll, co, luces, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PG', en: 'Para', cuadros: [['b14_p1', 'mitades iguales', 0.8], ['b14_p2', 'la misma luz', 2.80]], montar(e, camara, t) { // de frente y simétrico; en «hombre» y «mujer» la misma luz para cada lado
      const { el, ella, ll, co, via } = e; entrar(e, 'via', [el, ella, ll, co]); via.ver(VER).luz({}); colgar(e, libre(t, 0.34)); [w('hombre'), w('mujer')].forEach((a, i) => { e.luces[i].intensity = 2.6 * sube(t, a - 0.06, 0.14) * (1 + 0.5 * pulso(t, a, 0.30)); });
      via.sentar([[el, 'copiloto', abrir(viva(poses(t, EL1), t, { ojos: [1.30, 3.00] }))], [ella, 'conductora', abrir(viva(poses(t, ELLA1), t, { ojos: [1.62, 3.10], fase: 0.4 }))]]); mecerPelo(ella, t, 0, giroPelo(ELLA1));
      const k = curva(t / 3.4); camara([0, 1.80 - 0.01 * k, 3.02 - 0.14 * k], [0, 1.52, 0], 45);
    } },
    { tipo: 'PD', en: 'tomó', cuadros: [['b14_p3', 'el dedo empuja las llaves', 4.45]], montar(e, camara, t) { // el que tomó no maneja: las manda hacia ella
      const { el, ll, co, via } = e; entrar(e, 'via', [el, ll, co]); via.ver(VER).luz({}); e.luces.forEach((l) => { l.intensity = 1.2; }); const punto = new THREE.Vector3(-0.045, -0.075, 0.0); const a = angulo3(t);
      colgar(e, a, 0.12); const m = ll.deCarro.localToWorld(punto.clone()); const lejos = 1 - sube(t, 3.62, TOCA - 3.62) + sube(t, SUELTA - 0.02, 0.24); m.x -= 0.17 * lejos; m.y -= 0.05 * lejos; if (t > SUELTA) { colgar(e, 0.30, 0.12); m.copy(ll.deCarro.localToWorld(punto.clone())); m.x -= 0.24 * lejos; m.y -= 0.05 * lejos; colgar(e, a, 0.12); }
      const q = senala(el, m.toArray(), abrir({ inclina: 0.10, cara: gesto('neutra', { cabeza: [0.02, 0.30, 0.03], pena: 0.3, abre: 0.9, boca: 0.1, mira: [0.22, 0.10] }) }), [0.88, 0.30, 0.36], [0.2, -0.75, 0.6], [0.1, -1, -0.1]); via.sentar([[el, 'copiloto', q]]); /* tan cerca, ella quedaría cortada en el borde */
      camara([0.03, 1.82, 1.84], [0.03, 1.635, 0.3], 29);
    } },
    { tipo: 'PP', en: 'y', cuadros: [['b14_p4', 'iba a opinar', 5.62]], montar(e, camara, t) { // toma aire, levanta el dedo y se frena
      const { el, via } = e; entrar(e, 'via', [el]); via.ver({ ...VER, retrovisor: false }).luz({}); e.luces.forEach((l) => { l.intensity = 1.2; }); const k = alza(t); const baja = sube(t, 5.82, 0.22);
      const manoI = { en: camina([0.03, 1.22, 0.30], DEDO.en, k).map((v, i) => v + [0.050, -0.070, 0.05][i] * baja + [0.05, 0, 0.04][i] * Math.sin(Math.PI * k)), dedos: camina([0.3, 0.6, 0.6], DEDO.dedos, k), palma: DEDO.palma, codo: DEDO.codo, pose: ['relajada', 'uno', sube(t, 4.92, 0.24)] }; manoI.en[1] += 0.012 * (pulso(t, 5.42, 0.18) + pulso(t, 5.60, 0.16)); if (baja > 0) manoI.pose = ['uno', 'copa', 0.35 * baja];
      via.sentar([[el, 'copiloto', { ...abrir(viva(poses(t, EL3), t, { ojos: [5.94] })), manoI }]]);
      const c = curva((t - 4.82) / 1.2); camara(camina([0.66, 1.86, 1.42], [0.63, 1.86, 1.33], c), [-0.285, 1.66, 0.10], 40);
    } },
    { tipo: 'PM', en: 'de', cuadros: [['b14_p5', 'media sonrisa', 6.85]], montar(e, camara, t) { // ella lo mira, él baja el dedo y a los dos se les escapa la risa
      const { el, ella, ll, co, via } = e; entrar(e, 'via', [el, ella, ll, co]); via.ver(VER).luz({}); e.luces.forEach((l) => { l.intensity = 1.2; }); colgar(e, libre(t - 4.62, 0.30, 0.55)); const k = sube(t, 6.20, 0.34);
      const manoI = { en: camina([-0.165, 1.465, 0.27], QUIETA.en, k).map((v, i) => v + [0.012, 0.010, 0.02][i] * (pulso(t, 6.84, 0.24) + pulso(t, 7.08, 0.24))), dedos: camina([0.12, 1, 0.14], QUIETA.dedos, k), palma: camina([0.30, 0.0, 0.95], QUIETA.palma, k), codo: QUIETA.codo, pose: ['uno', 'relajada', sube(t, 6.24, 0.26)] };
      via.sentar([[el, 'copiloto', { ...abrir(viva(poses(t, EL4), t, { ojos: [6.46] })), manoI }], [ella, 'conductora', abrir(viva(poses(t, ELLA4), t, { ojos: [7.10], fase: 0.4 }))]]); mecerPelo(ella, t, 5.98, giroPelo(ELLA4));
      const c = curva((t - 6.04) / 1.4); camara(camina([0.0, 1.90, 2.66], [0.0, 1.90, 2.54], c), [-0.03, 1.54, 0], 51);
    } },
  ],
});
