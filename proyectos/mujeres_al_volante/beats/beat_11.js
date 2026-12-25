// Beat 11 · «Él se calla y por fin le da las llaves. Ella arranca feliz y en la primera cuadra le vibra el celular.»
// Las llaves cambian de mano: quien crece desde aquí es ella.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { llaves, celular } from '../utileria/objetos.js';
import { manoCon, sujetar } from '../utileria/agarres.js';
import { decorado, persona, entrar, posarEl, gesto } from '../utileria/escena.js';
import { manoVolante } from '../utileria/cabina.js';
import { palabras, sube, curva, onda } from '../utileria/animar.js';
import { poses, viva, abrir, mecerLlaves, mecerPelo, golpe, camina } from '../utileria/accion.js';
import { marcha } from '../utileria/marcha.js';

const w = palabras('beat_11');
/* 1 · toma aire para contestar, no encuentra qué decir y cierra la boca; mira hacia la mano de ella */
const EL1 = [
  { giro: 0.44, inclina: 0.0, cara: gesto('neutra', { cabeza: [-0.02, 0.06, 0.0], ceja: 0.2, abre: 0.98, boca: -0.05, mira: [0.18, 0.04] }) },
  { t: 0.04, d: 0.26, q: 0.4, giro: 0.50, inclina: -0.03, cara: gesto('neutra', { cabeza: [-0.10, 0.06, 0.03], ceja: 0.65, abre: 1.08, boca: -0.05, abreBoca: 0.045, mira: [0.18, 0.05] }) },
  { t: w('calla') - 0.02, d: 0.20, inclina: 0.03, cara: gesto('verguenza', { cabeza: [0.03, 0.04, 0.03], pena: 0.7, ceja: 0.35, abre: 0.95, boca: -0.35, aprieta: 0.9, abreBoca: 0, mira: [0.17, -0.02] }) },
  { t: w('calla') + 0.20, d: 0.24, cara: gesto('verguenza', { cabeza: [0.08, 0.04, 0.03], pena: 0.85, ceja: 0.2, abre: 0.86, boca: -0.45, aprieta: 1.0, mira: [0.16, -0.14] }) },
  { t: w('por') - 0.02, d: 0.34, inclina: 0.07, cara: gesto('verguenza', { cabeza: [0.17, 0.10, 0.05], pena: 0.95, ceja: 0.1, abre: 0.80, boca: -0.5, aprieta: 0.7, mira: [0.18, -0.30] }) },
];
/* 2 · las llaves bajan hasta tocar la palma, él tarda en soltar, caen y ella cierra el puño */
const P = [0.02, 2.02, 0.52]; const SUELTA = w('llaves') + 0.20; const CAE = 0.13; const CIERRA = SUELTA + CAE - 0.02;
const COLGADA = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(0.80, 0.45)); // hacia dónde cuelgan en los dedos de él
const baja = (s) => [P[0] - 0.05 * (1 - sube(s, 1.56, 0.40)), P[1] + 0.15 * (1 - sube(s, 1.56, 0.40)), P[2]];
/** k de 0 (cuelgan, las puntas tocan la palma) a 1 (acostadas a lo ancho de la palma, las hojas salen por el canto): los dedos se cierran encima sin atravesarlas. */
const HOJAS = new THREE.Vector3(-0.30, 0.03, 0.95).normalize(); const ACOSTADA = new THREE.Quaternion().setFromRotationMatrix(((y, z) => { z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z); })(HOJAS.clone().negate(), new THREE.Vector3(0, 1, 0)));
/** Las dos llaves cuelgan abiertas en abanico; al acostarse quedan paralelas dentro del puño. */
const juntar = (ll, u) => ll.interior.children.slice(1).forEach((o) => { o.userData.abre ??= o.rotation.z; o.rotation.z = o.userData.abre * (1 - 0.9 * u); });
function acostar(ella, ll, k) {
  const g = ella.brazos[0].mano.interior; g.updateWorldMatrix(true, true); const hueco = g.localToWorld(new THREE.Vector3(0.0, -0.040, 0.094)); const fin = hueco.addScaledVector(HOJAS, -0.155);
  const punta = () => { ll.updateMatrixWorld(true); return ll.deCarro.localToWorld(new THREE.Vector3(0, -0.225, 0)).y; }; const pon = (u) => { const a = (u * Math.PI) / 2; ll.quaternion.copy(COLGADA).slerp(ACOSTADA, u); ll.encarar(-0.2 * (1 - u)); juntar(ll, u); ll.position.set(P[0] + (fin.x - P[0]) * Math.sin(a), fin.y + (P[1] - fin.y) * Math.cos(a), P[2] + (fin.z - P[2]) * Math.sin(a)); return punta(); };
  ll.tintinear(0); const y0 = pon(0); const y1 = pon(1); const y = pon(k); ll.position.y += Math.max(0, y0 + (y1 - y0) * k - y); ll.updateMatrixWorld(true); // la punta nunca baja de la palma
}
/* 3 · gira la llave, el carro despierta y ella sonríe; él se vuelve hacia su ventana */
const ARRANCA = w('arranca'); const contacto = (p) => ({ ...manoCon(p, 'D', 'llaves', [0.335, 0.965, 0.70], [0.05, -0.10, 1], [1, -0.25, 0.05], [-0.7, -1, -0.1]), pose: ['pinza', 'volante', 0] });
const EL3 = [
  { inclina: 0, cara: gesto('neutra', { cabeza: [0.08, 0.34, 0], pena: 0.4, abre: 0.9, boca: -0.2, mira: [0.22, -0.14] }) },
  { t: ARRANCA + 0.02, d: 0.16, cara: gesto('neutra', { cabeza: [0.02, 0.26, 0], pena: 0.4, ceja: 0.4, abre: 1.0, boca: -0.2, mira: [0.20, 0.0] }) },
  { t: ARRANCA + 0.26, d: 0.38, cara: gesto('verguenza', { cabeza: [0.02, -0.45, 0.0], pena: 0.5, abre: 0.85, boca: -0.4, mira: [-0.24, 0.02] }) },
  { t: w('primera') - 0.02, d: 0.26, cara: gesto('verguenza', { cabeza: [0.02, -0.16, 0.0], pena: 0.35, abre: 0.88, boca: -0.25, mira: [0.30, 0.02] }) }, // la mira de reojo
  { t: w('cuadra') + 0.28, d: 0.32, inclina: 0.03, cara: gesto('verguenza', { cabeza: [0.06, -0.45, -0.03], pena: 0.6, abre: 0.78, boca: -0.4, mira: [-0.24, -0.06] }) },
];
const ELLA3 = [
  { inclina: 0.06, volante: 0, cara: gesto('neutra', { cabeza: [0.20, -0.20, 0], boca: 0.5, abre: 0.85, mira: [-0.14, -0.26] }) },
  { t: ARRANCA + 0.10, d: 0.30, q: 0.6, inclina: 0, cara: gesto('triunfo', { cabeza: [-0.06, 0.02, 0.0], boca: 1.0, abreBoca: 0.03, mira: [0.0, 0.04] }) },
  { t: w('feliz') - 0.06, d: 0.26, q: 0.6, cara: gesto('triunfo', { cabeza: [-0.02, 0.06, 0.05], mira: [0.0, 0.04] }) },
  { t: w('en') - 0.04, d: 0.34, volante: 0.26, inclina: 0.01, cara: gesto('triunfo', { cabeza: [-0.04, 0.14, -0.06], mira: [0.08, 0.04] }) },
  { t: w('cuadra') + 0.02, d: 0.40, volante: 0, cara: gesto('triunfo', { cabeza: [-0.02, 0.0, 0.05], boca: 1.2, abreBoca: 0.045, mira: [0.0, 0.04] }) },
];
/** Metros recorridos: arranca suave y llega a 7 m/s. */
const metros = (t) => { const s = Math.max(0, t - ARRANCA - 0.20); return s < 1 ? 3.5 * s * s : 3.5 + 7 * (s - 1); };
/* 4 · el celular vibra y se enciende; la mano va, duda, se echa atrás y vuelve */
const VIBRA = w('vibra') + 0.03; const fina = { dedos: [-0.72, -0.30, 0.55], palma: [-0.2, -1, -0.3], codo: [0.35, -0.5, -0.9] };
const MANO4 = [{ en: [0.40, 0.86, 0.36] }, { t: VIBRA + 0.12, d: 0.34, q: 0.3, en: [0.235, 0.70, 0.52] }, { t: 6.02, d: 0.22, en: [0.285, 0.73, 0.49] }, { t: 6.28, d: 0.28, en: [0.225, 0.69, 0.53] }];

export const beat11 = armarBeat({
  id: 'beat_11', ambiente: 0.16, rotulos: [],
  construir(ctx, { grupo }) {
    const noche = decorado(); { const k = noche.luces.clave.shadow; k.radius = 6; k.intensity = 0.5; } const el = persona('el'); const ella = persona('ella'); const via = marcha(el, ella); grupo.add(noche, via);
    const ll = llaves(0.88); const ce = celular(); return { sets: { noche, via }, actores: [el, ella, ll, ce], via, el, ella, ll, ce, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PP', en: 'Él', cuadros: [['b11_p1', 'cierra la boca', 0.9]], montar(e, camara, t) { // iba a contestar y se lo traga
      const { el } = e; entrar(e, 'noche', [el]); posarEl(el, { ...viva(poses(t, EL1), t, { ojos: [0.74] }), punto: [-0.05, 1.70, 0.5] });
      camara([0.22, 2.30, 2.04 - 0.16 * curva(t / 1.4)], [-0.44, 2.27, 0], 31);
    } },
    { tipo: 'PD', en: 'le', cuadros: [['b11_p2', 'las llaves bajan', 2.1]], montar(e, camara, t) { // las puntas tocan la palma de ella; los dedos de él tardan en soltar
      const { el, ella, ll } = e; entrar(e, 'noche', [el, ella, ll]); const Q = baja(t); const s = t - SUELTA; const va = sube(t, SUELTA + 0.02, 0.36);
      const manoI = manoCon(el, 'I', 'llaves', [Q[0] - 0.16 * va, Q[1] + 0.14 * va, Q[2]], [0.80, -0.15, 0.45], [0.05, -1, -0.1], [0.1, -1, -0.2]); manoI.pose = ['pinza', 'relajada', sube(t, SUELTA - 0.05, 0.14)];
      posarEl(el, { giro: 0.75, cara: gesto('verguenza', { cabeza: [0.18, 0, 0], mira: [0.10, -0.30] }), punto: Q, manoI }); if (s < 0) { juntar(ll, 0); sujetar(el, 'I', ll, 'llaves'); ll.encarar(-0.2); mecerLlaves(ll, t, 1.56, (u) => { const p = baja(u); return [p[0], 0, 0]; }, { x0: [0.03, 0], tope: 0.3 * (1 - sube(t, 1.90, 0.14)) + 1e-3 }); }
      const hunde = s > CAE ? 0.020 * Math.exp(-(s - CAE) * 12) : 0; const puño = sube(t, CIERRA, 0.20); const palma = [P[0] + 0.02, P[1] - 0.372 - 0.07 * (1 - sube(t, 1.56, 0.36)) - hunde - 0.01 * puño, P[2]];
      ella.posar({ pos: [0.66, ella.alto, 0], giro: -0.85, ...abrir({ cara: gesto('neutra', { cabeza: [0.10, 0, 0] }) }), manoD: { ...manoCon(ella, 'D', 'palma', palma, [-0.92, 0.05, 0.35], [0, 1, 0.10], [0.2, -1, 0.1]), pose: ['ofrecer', 'agarre', puño] } });
      if (s >= 0) acostar(ella, ll, Math.min(1, s / CAE) ** 1.6);
      camara([0.10, 2.02, 2.15], [0.05, 1.76, 0.4], 27);
    } },
    { tipo: 'PM', en: 'Ella', cuadros: [['b11_p3', 'arranca feliz', 3.85]], montar(e, camara, t) { // desde el cofre: ella radiante, él mira por su ventana
      const { el, ella, via } = e; entrar(e, 'via', [el, ella]); const m = metros(t); const faro = Math.max(0, Math.cos((m / 12) * 2 * Math.PI)) ** 4 * sube(t, ARRANCA + 0.4, 0.5); via.ver().luz({ naranja: 1 + 0.8 * faro, azul: 1 + 0.5 * faro }); via.calle.position.x = 2.1; via.calle.rotation.y = 0; via.calle.avanzar(3 + m); via.cabina.encender(sube(t, ARRANCA, 0.12));
      const q = viva(poses(t, ELLA3), t, { ojos: [4.86] }); const { volante: g, ...r } = q; via.cabina.girarVolante(g); const k = sube(t, ARRANCA + 0.10, 0.34); const a = contacto(ella); const b = manoVolante(ella, 'D', -1.05, g); const L = (n) => camina(a[n], b[n], k); const manoD = { en: L('en'), dedos: L('dedos'), palma: L('palma'), codo: L('codo'), pose: ['pinza', 'volante', k] }; manoD.en[2] -= 0.10 * Math.sin(Math.PI * k); manoD.en[1] += 0.05 * Math.sin(Math.PI * k);
      const tiembla = golpe(t, ARRANCA + 0.04, 0.010); via.sentar({ el: abrir(viva(poses(t, EL3), t, { ojos: [3.52], fase: 0.4 })), ella: { ...abrir(r), manoI: manoVolante(ella, 'I', 1.05, g), manoD } }); mecerPelo(ella, t, 2.66, (s) => { const p = poses(s, ELLA3); return [p.cara.cabeza[1] - 0.5 * p.cara.cabeza[2], 0, p.inclina]; });
      const c = curva((t - 2.7) / 2.2); camara(camina([1.16, 1.78, 3.45], [1.04, 1.75, 3.10], c).map((v, i) => v + (i === 1 ? tiembla : 0)), [0.13, 1.40 + tiembla, 0.2], 43);
    } },
    { tipo: 'PD', en: 'vibra', cuadros: [['b11_p4', 'se enciende el celular', 5.95]], montar(e, camara, t) { // entre los asientos: la pantalla azul, las llaves puestas y la mano de ella que duda
      const { ella, ce, via } = e; entrar(e, 'via', [ella, ce]); const s = t - VIBRA; const on = sube(t, VIBRA, 0.08); ce.estado({ modo: s >= 0 ? 'mensaje' : 'nada' }); via.ver({ asientos: false, retrovisor: false, techo: false }).luz({ interior: 1.1, celular: 0.32 * on, naranja: 0.5 }); via.luces.celular.position.set(-0.06, 0.62, 0.52); via.cabina.encender(1).girarVolante(0); via.cabina.aroPuesto.rotation.z = -0.135 + 0.16 * Math.sin(t * 7.2); via.calle.avanzar(3 + metros(t));
      const mano = poses(t, MANO4).en; const gordo = ella.ficha.rBrazo; ella.ficha.rBrazo = gordo.map((r) => r * 0.80); /* solo aquí: visto desde arriba el antebrazo queda cerca de la cámara */
      via.sentar({ el: null, ella: { ...abrir({ cara: gesto('neutra') }), manoI: manoVolante(ella, 'I'), manoD: { en: mano, ...fina, pose: ['relajada', 'abierta', 0.35 * sube(t, 6.28, 0.25)] } } }); ella.ficha.rBrazo = gordo; mecerPelo(ella, t, t, () => [0, 0, 0]);
      const zumba = s >= 0 ? (s % 0.62 < 0.40 ? 1 : 0) * Math.exp(-s * 0.9) : 0; ce.position.set(0.0022 * zumba * Math.sin(t * 150), 0.52, 0.68); ce.rotation.set(-0.87, Math.PI, 0.020 * zumba * Math.sin(t * 131), 'YXZ');
      camara(...CAM4);
    } },
  ],
});
const CAM4 = [[0.035, 1.58, -0.13], [0.035, 0.555, 0.63], 34];
