// Beat 15 · «Pero quien maneja guarda el teléfono aunque le escriba su mamá. Y si no lo suelta entonces maneja otra persona sobria.»
// La amiga, solo de espaldas (o solo su mano). Carro apagado y detenido; todos con cinturón.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { llaves, celular, vaso, sombraApoyo } from '../utileria/objetos.js';
import { manoCon, sujetar } from '../utileria/agarres.js';
import { persona, entrar, gesto } from '../utileria/escena.js';
import { palabras, sube, curva, pulso, onda } from '../utileria/animar.js';
import { poses, viva, abrir, mecerLlaves, mecerPelo, golpe, camina } from '../utileria/accion.js';
import { parada, soloBrazo } from '../utileria/parada.js';
import { espejoAtras } from '../utileria/espejo.js';
import { manoVolante } from '../utileria/cabina.js';

const w = palabras('beat_15'); const VER = { parabrisas: false, retrovisor: false };
const giroPelo = (K) => (s) => { const p = poses(s, K); return [p.cara.cabeza[1] - 0.5 * p.cara.cabeza[2], 0, p.inclina || 0]; };

/* 1 · la tapa cae, el celular entra de pie y queda recostado; con la mano aún cerca, se enciende */
const SUELTA1 = 1.20; const LUZ = w('escriba') - 0.04;
/** Mano que pellizca el celular por su canto: pulgar sobre la pantalla, índice por detrás. p: centro del celular. El celular va recostado 0,95 rad. */
const pellizca = (persona, p) => { const n = new THREE.Vector3(0, Math.sin(0.95), -Math.cos(0.95)); const Z = new THREE.Vector3(-1, 0, 0).applyAxisAngle(n, 0.20); const Y = Z.clone().cross(n); const k = persona.ficha.mano; const g = new THREE.Vector3(p[0] + 0.044, p[1], p[2]).addScaledVector(new THREE.Vector3(0, Math.cos(0.95), Math.sin(0.95)), 0.075); const en = g.addScaledVector(n, -0.0575 * k).addScaledVector(Y, 0.020 * k).addScaledVector(Z, -0.080 * k); return { en: en.toArray(), dedos: Z.toArray(), palma: Y.clone().negate().toArray(), codo: [0.25, -1, -0.1] }; };
/** Cuánto alargar el brazo para llegar a la muñeca casi estirado: así el antebrazo entra por la boca de la guantera, por delante del marco, y no por la pared. */
const HOMBRO1 = new THREE.Vector3(-0.005, 1.234, 0.202); const alcanza = (en) => Math.max(1, HOMBRO1.distanceTo(new THREE.Vector3(...en)) / (0.73 * 0.92)); const SALE = [0.94, -0.10, -0.30]; // hacia atrás, a lo largo de los dedos
const viaje = (t) => camina([0.10, 0.085, -0.32], [0.02, 0.012, -0.24], sube(t, 0.24, 0.42)).map((v) => v * (1 - sube(t, 0.60, 0.42)));
const RETIRA = { en: [-0.17, 1.02, 0.52], dedos: [-0.70, -0.25, 0.60], palma: [-0.35, -0.85, -0.3], codo: [0.5, -0.4, -0.7] };
/* 2 · le tiembla la tentación, aprieta los labios y cierra de golpe */
const CIERRA = 2.90;
const ELLA2 = [
  { inclina: 0.18, cara: gesto('verguenza', { cabeza: [0.12, -0.32, 0.0], abre: 0.92, pena: 0.6, ceja: 0.35, boca: -0.1, aprieta: 0.1, mira: [-0.20, -0.28] }) },
  { t: 2.62, d: 0.22, inclina: 0.22, cara: gesto('hartazgo', { cabeza: [0.10, -0.28, 0.02], abre: 0.86, enojo: 0.32, pena: 0.25, cejaI: 0.1, ceja: -0.05, boca: -0.35, ladeo: 0, aprieta: 1.0, mira: [-0.18, -0.24] }) },
  { t: CIERRA - 0.06, d: 0.12, inclina: 0.27, cara: gesto('hartazgo', { cabeza: [0.13, -0.28, 0.02], abre: 0.62, enojo: 0.45, pena: 0.2, cejaI: 0.0, ceja: -0.15, boca: -0.4, ladeo: 0, aprieta: 1.0, mira: [-0.18, -0.24] }) },
  { t: 3.06, d: 0.30, q: 0.4, inclina: 0.12, cara: gesto('neutra', { cabeza: [-0.04, -0.20, 0.0], abre: 0.86, ceja: 0.15, cejaI: 0.35, boca: 0.15, aprieta: 0.6, mira: [-0.08, 0.02] }) },
];
/* 3 · la otra posibilidad: ella no suelta el celular y la mano de la amiga le saca las llaves del puño */
const TOMA = w('no') + 0.06; const TIRA = w('suelta') - 0.02; const G0 = [0.475, 1.455, 0.60]; const ALTO3 = [0.34, 1.585, 0.86];
const mano3 = (t) => { const a = camina([1.02, 1.62, 0.92], G0, sube(t, 3.42, TOMA - 3.42)); a[2] += 0.10 * Math.sin(Math.PI * sube(t, 3.42, TOMA - 3.42)); const k = sube(t, TIRA, 0.32); const b = camina(a, ALTO3, k); b[1] += 0.012 * pulso(t, TOMA + 0.02, 0.14) + 0.05 * Math.sin(Math.PI * k); return camina(b, [1.16, 1.72, 0.94], sube(t, 4.62, 0.44)); };
const EL3 = [
  { cara: gesto('neutra', { cabeza: [0.04, 0.42, 0], ceja: 0.2, abre: 0.92, boca: -0.1, mira: [0.26, -0.06] }) },
  { t: 3.62, d: 0.22, cara: gesto('susto', { cabeza: [0.02, 0.46, 0], ceja: 0.6, abre: 1.05, abreBoca: 0.015, mira: [0.30, -0.06] }) },
  { t: TIRA + 0.02, d: 0.22, q: 0.5, inclina: -0.03, cara: gesto('susto', { cabeza: [0.02, 0.46, 0], ceja: 0.8, abre: 1.12, abreBoca: 0.03, mira: [0.28, -0.10] }) },
  { t: 4.72, d: 0.26, cara: gesto('susto', { cabeza: [0.0, 0.52, 0.02], ceja: 0.7, abre: 1.05, abreBoca: 0.015, mira: [0.30, 0.02] }) },
];
const ELLA3 = [
  { inclina: 0.0, cara: gesto('complicidad', { cabeza: [0.12, -0.20, -0.04], abreI: 0.88, abreD: 0.88, cejaD: 0.2, boca: 0.45, mira: [-0.12, -0.24] }) },
  { t: TIRA + 0.04, d: 0.24, q: 0.4, inclina: -0.04, cara: gesto('verguenza', { cabeza: [0.04, 0.22, -0.06], abre: 1.0, pena: 1, ceja: 0.6, boca: -0.4, mira: [0.10, -0.20] }) },
  { t: 4.70, d: 0.28, cara: gesto('verguenza', { cabeza: [0.02, 0.36, -0.08], abre: 0.95, pena: 1, ceja: 0.5, boca: -0.5, mira: [0.22, -0.06] }) },
];
const VACIA = { loc: true, en: [0.20, 0.42, 0.30], dedos: [-0.6, 0.6, 0.4], palma: [-0.5, 0.2, -0.8], codo: [0.9, -0.9, 0] };
/* 4 · la amiga ya va al volante: sube las llaves; atrás, los dos se miran y bajan los ojos */
const ARRIBA = [-0.235, 1.72, 0.40]; const punto4 = (s) => { const k = sube(s, 4.92, 0.42); return [ARRIBA[0] + 0.05 * (1 - k) + 0.010 * pulso(s, w('sobria') - 0.02, 0.18), ARRIBA[1] - 0.20 * (1 - k) + 0.012 * pulso(s, w('sobria') - 0.02, 0.18), ARRIBA[2]]; };
const PENA = (mas) => gesto('verguenza', { pena: 1, ceja: 0.6, abre: 0.92, boca: -0.5, ...mas });
const EL4 = [
  { inclina: 0.10, cara: PENA({ cabeza: [0.06, 0.04, 0.05], mira: [0.06, 0.02] }) },
  { t: 5.36, d: 0.26, cara: PENA({ cabeza: [0.06, 0.24, 0.08], mira: [0.26, -0.06] }) },
  { t: 5.92, d: 0.28, inclina: 0.13, cara: PENA({ cabeza: [0.13, 0.14, 0.08], abre: 0.80, boca: -0.65, mira: [0.12, -0.24] }) },
];
const ELLA4 = [
  { inclina: 0.06, cara: PENA({ cabeza: [0.06, -0.02, -0.06], mira: [-0.04, 0.02] }) },
  { t: 5.46, d: 0.26, cara: PENA({ cabeza: [0.06, -0.22, -0.10], mira: [-0.24, -0.04] }) },
  { t: 6.00, d: 0.28, inclina: 0.09, cara: PENA({ cabeza: [0.13, -0.10, -0.10], abre: 0.80, boca: -0.65, mira: [-0.10, -0.24] }) },
];

export const beat15 = armarBeat({
  id: 'beat_15', ambiente: 0.16, rotulos: [],
  construir(ctx, { grupo }) {
    const el = persona('el'); const ella = persona('ella'); const amiga = persona('amiga', '_quince'); const via = parada(); grupo.add(via); const ll = llaves(0.88); const va = vaso(0.72); const ce = celular(); const so = sombraApoyo(0.07, 0.8); so.scale.set(1, 0.36, 1); /* pegada al canto: ancha, el celular parecía suspendido */
    const atras = new THREE.PointLight('#ffe2c4', 0, 3.0, 1.1); atras.position.set(0.05, 1.86, -0.30); via.add(atras); /* alumbra las dos caras solo en el reflejo */ const espejo = espejoAtras({ muestra: [el, ella], oculta: [amiga, ll, va], luz: atras, fuerza: 1.5, sinSombra: via.luces.clave }); espejo.position.set(0.06, 2.10, 0.60);
    const altasD = via.cabina.asientoD.children.filter((o) => new THREE.Box3().setFromObject(o).min.y > 1.2); const cabeceraD = (v) => altasD.forEach((o) => { o.visible = v; });
    const conSombra = []; amiga.grupo.traverse((o) => { if (o.castShadow) conSombra.push(o); }); const sombraAmiga = (v) => conSombra.forEach((o) => { o.castShadow = v; }); // en p4 su mano manchaba la boca de ella
    const claros = []; via.updateMatrixWorld(true); via.cabina.traverse((o) => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); if (b.min.x > 0.30 && b.max.x < 0.66 && b.min.y > 0.10 && b.max.y < 0.50 && b.min.z > 1.05 && b.max.z < 1.25) claros.push([o, o.material]); }); const negro = new THREE.MeshStandardMaterial({ color: '#0c0a0c', roughness: 0.9 }); const pedalesNegros = (v) => claros.forEach(([o, m]) => { o.material = v ? negro : m; }); // en p5 el cromo de los pedales asomaba entre las palabras
    return { sets: { via }, actores: [el, ella, amiga, ll, va, ce, so, espejo], cabeceraD, pedalesNegros, sombraAmiga, via, espejo, el, ella, amiga, ll, va, ce, so, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PD', en: 'Pero', cuadros: [['b15_p1', 'el celular a la guantera', 1.18], ['b15_p2', 'le escribe su mamá', 2.4]], montar(e, camara, t) { // lo deja dentro; con la mano aún cerca, se enciende
      const { ella, ce, so, via } = e; const c = via.cabina; entrar(e, 'via', [ella, ce, so]); const on = sube(t, LUZ, 0.07); via.ver({ asientos: false }).luz({ interior: 2.0, celular: 0.10 * on * (1 + 0.6 * pulso(t, LUZ, 0.30)) }); via.luces.celular.position.set(-0.40, 0.93, 0.80); const cae = Math.max(0, t + 0.06) / 0.34; c.mover({ guantera: cae < 1 ? cae * cae : 1 - 0.07 * pulso(t, 0.28, 0.16) }); ce.estado({ modo: t >= LUZ ? 'mensaje' : 'nada' });
      const d = viaje(t); const zumba = t >= LUZ ? (((t - LUZ) % 0.36) < 0.22 ? 1 : 0) * Math.exp(-(t - LUZ) * 2) : 0; ce.position.copy(c.enGuantera).add(new THREE.Vector3(d[0] + 0.0016 * zumba * Math.sin(t * 150), d[1], d[2])); ce.rotation.set(...c.giroCelular); ce.rotation.z = 0.012 * zumba * Math.sin(t * 131); so.position.set(ce.position.x, 0.8102, 0.868); so.visible = t > 0.75; so.material.opacity = sube(t, 0.80, 0.22);
      const a = pellizca(ella, d.map((v, i) => v + c.enGuantera.getComponent(i))); a.en = a.en.map((v, i) => v + 0.062 * SALE[i] * sube(t, SUELTA1 + 0.10, 0.16)); /* suelta, sale hacia atrás y solo después gira: así los dedos no cruzan la pantalla */ const u = sube(t, SUELTA1 + 0.23, 0.36); const uz = sube(t, SUELTA1 + 0.20, 0.32); /* primero hacia fuera y después de lado: el brazo no roza la pared */ const L = (n) => (n === 'en' ? a.en.map((v, i) => v + (RETIRA.en[i] - v) * (i === 2 ? uz : u)) : camina(a[n], RETIRA[n], u)); const manoD = { en: L('en'), dedos: L('dedos'), palma: L('palma'), codo: L('codo'), fina: true, pose: t < SUELTA1 + 0.27 ? ['pellizco', 'suelta', sube(t, SUELTA1 + 0.07, 0.16)] : ['suelta', 'relajada', sube(t, SUELTA1 + 0.27, 0.30)] };
      const duda = sube(t, LUZ + 0.12, 0.18) - 0.8 * sube(t, 2.38, 0.16); manoD.en[0] -= 0.045 * duda; manoD.en[1] += 0.02 * pulso(t, LUZ - 0.02, 0.16); manoD.en[2] += 0.05 * duda; manoD.estira = Math.max(1 + 0.5 * u, alcanza(manoD.en)); // se le va la mano… y la frena
      via.sentar([[ella, 'conductora', { ...abrir({ inclina: 0.55, tuerce: -0.35, cara: gesto('neutra') }), dx: -0.18, manoD }]]);
      const k = curva((t - 1.2) / 1.2); camara(camina([-0.37, 1.19, -0.52], [-0.38, 1.175, -0.45], k), [-0.47, 0.815, 0.80], 41);
    } },
    { tipo: 'PP', en: 'mamá', cuadros: [['b15_p3', 'la cierra de golpe', 2.86]], montar(e, camara, t) { // tentada, pero firme: la luz azul se apaga con la tapa
      const { ella, via } = e; entrar(e, 'via', [ella]); const k = sube(t, CIERRA - 0.06, 0.10); via.ver({ ...VER, techo: false }).luz({ celular: 0.45 * (1 - sube(t, CIERRA - 0.02, 0.07)) }); via.luces.celular.position.set(-0.30, 1.15, 0.62); via.cabina.mover({ guantera: 1 - k });
      const manoD = { en: camina([-0.20, 0.92, 0.56], [-0.16, 1.02, 0.66], k), dedos: [-0.55, 0.35, 0.75], palma: [-0.2, -0.3, 0.9], pose: 'abierta', codo: [-0.2, -1, -0.2], estira: 1.15 }; via.sentar([[ella, 'conductora', { ...abrir({ tuerce: -0.30 + 0.12 * sube(t, 3.06, 0.30), ...viva(poses(t, ELLA2), t, { ojos: [3.10] }) }), manoD }]]); mecerPelo(ella, t, 2.50, giroPelo(ELLA2));
      const g = golpe(t, CIERRA + 0.02, 0.014); const c = curva((t - 2.55) / 0.5); camara(camina([-0.44, 1.87, 1.80], [-0.42, 1.86, 1.70], c).map((v, i) => v + (i === 1 ? g : 0)), [0.24, 1.52 + g, 0.15], 40);
    } },
    { tipo: 'PM', en: 'Y', cuadros: [['b15_p4', 'otra mano se lleva las llaves', 4.45]], montar(e, camara, t) { // la otra posibilidad: ella no suelta el celular
      const { el, ella, amiga, ll, ce, via } = e; entrar(e, 'via', [el, ella, amiga, ll, ce]); e.cabeceraD(true); via.ver({ ...VER, techo: false, atras: false }).luz({ interior: 0.8, celular: 0.25 }); via.luces.celular.position.set(0.15, 1.50, 0.50); via.cabina.mover({ guantera: 0 }); ce.estado({ modo: 'mensaje' });
      const puño = manoCon(ella, 'I', 'botella', [G0[0] + 0.005, G0[1] - 0.150, G0[2]], [-0.35, 0.10, 0.93], [-0.93, 0.0, -0.35], [0.9, -0.9, 0]); const k = sube(t, TIRA + 0.06, 0.30); const F = { en: [0.665, 1.045, 0.30], dedos: VACIA.dedos, palma: VACIA.palma, codo: VACIA.codo }; const M = (n) => camina(puño[n], F[n], k); const manoI = { en: M('en'), dedos: M('dedos'), palma: M('palma'), codo: M('codo'), pose: ['agarre', 'relajada', sube(t, TIRA - 0.02, 0.14)] }; manoI.en[1] += 0.012 * pulso(t, TOMA + 0.02, 0.14);
      const tap = pulso(t, 3.56, 0.10) + pulso(t, 3.70, 0.10); via.sentar([[el, 'copiloto', abrir(viva(poses(t, EL3), t, { ojos: [3.74] }))], [ella, 'conductora', { ...abrir(viva(poses(t, ELLA3), t, { ojos: [4.60], fase: 0.4 })), manoD: manoCon(ella, 'D', 'escribir', [0.20, 1.50 - 0.004 * tap, 0.30], [0.12, 0.98, 0.10], [-0.30, 0.10, -0.95], [-0.6, -1, 0]), manoI }]]); sujetar(ella, 'D', ce, 'escribir'); mecerPelo(ella, t, 3.47, giroPelo(ELLA3));
      const P = mano3(t); e.sombraAmiga(false); e.pedalesNegros(false); soloBrazo(amiga); amiga.posar({ pos: [1.30 + 0.75 * (P[0] - ALTO3[0]), 0.78 + (P[1] - ALTO3[1]), 0.92], giro: -1.35, piso: null, manoD: { ...manoCon(amiga, 'D', 'llaves', P, [-0.85, -0.30, 0.25], [0.0, -0.9, -0.3], [0.5, -1, 0.1]), estira: 1.25, pose: ['relajada', 'pinza', sube(t, TOMA - 0.12, 0.12)] } }); soloBrazo(amiga, 'D');
      sujetar(amiga, 'D', ll, 'llaves', { mira: [0, 0, 1] }); ll.encarar(0); if (t < TOMA) { ll.position.set(...G0); ll.tintinear(0); ll.updateMatrixWorld(true); } else if (t > TIRA) mecerLlaves(ll, t, TIRA, mano3, { tope: 0.5 - 0.44 * sube(t, 4.50, 0.14), topeZ: 0.25 - 0.17 * sube(t, 4.50, 0.14) }); else ll.tintinear(0); if (t > 4.62) ll.tintinear(0); /* al salir rápido, las llaves no se ponen horizontales */
      camara([0.03, 2.22, 2.45 - 0.06 * curva((t - 3.47) / 1.4)], [0.03, 1.26, 0.1], 53);
    } },
    { tipo: 'PG', en: 'otra', cuadros: [['b15_p5', 'maneja otra', 5.9]], montar(e, camara, t) { // desde atrás: la amiga ya al volante, con las llaves; los dos, regañados, en el retrovisor
      const { el, ella, amiga, ll, va, via, espejo } = e; e.sombraAmiga(true); e.pedalesNegros(true); soloBrazo(amiga); entrar(e, 'via', [el, ella, amiga, ll, va, espejo]); via.ver({ ...VER, techo: false }).luz({ interior: 0.9 }); via.calle.avanzar(9); via.cabecera(false); e.cabeceraD(false); via.cabina.mover({ guantera: 0 }); const P = punto4(t);
      via.sentar([[amiga, 'conductora', { cabeza: [0.02 * onda(t, 3.1), -0.10 * sube(t, 5.0, 0.4) + 0.10 * sube(t, 5.86, 0.35), 0], manoI: manoVolante(amiga, 'I'), manoD: manoCon(amiga, 'D', 'llaves', P, [-0.90, 0.20, 0.38], [0, -1, 0], [0.5, -1, 0]) }], [el, 'atrasD', { ...abrir(viva(poses(t, EL4), t, { ojos: [5.72] })), dx: 0.15 }], [ella, 'atrasI', { ...abrir(viva(poses(t, ELLA4), t, { ojos: [5.84], fase: 0.4 })), dx: -0.12 }]]); mecerPelo(ella, t, 5.0, giroPelo(ELLA4));
      espejo.muestra = [via.cabina.partes.atras, via.cinto(el, 'atrasD'), via.cinto(ella, 'atrasI')]; for (const o of [el.grupo, ella.grupo, ...espejo.muestra]) o.visible = false; /* la cámara va en su sitio: solo salen en el espejo */
      sujetar(amiga, 'D', ll, 'llaves', { mira: [0, 0, 1] }); ll.encarar(Math.PI); mecerLlaves(ll, t, 4.92, punto4, { tope: 0.35, topeZ: 0.12 }); va.position.set(-0.49, 1.225, 0.93);
      const c = curva((t - 5.07) / 1.4); camara(camina([-0.59, 1.96, -1.85], [-0.59, 1.96, -1.75], c), [0.07, 1.43, 0.5], 53);
    } },
  ],
});
