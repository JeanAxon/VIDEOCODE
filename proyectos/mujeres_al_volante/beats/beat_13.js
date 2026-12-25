// Beat 13 · «Y el teléfono al manejar multiplica por cuatro el riesgo de chocar. Así que el de las cervezas acaba de ganar este asalto.»
// Ella pierde el asalto: el celular pasa a la palma de él, como antes las llaves a la de ella. Carro en marcha: los dos con cinturón.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { celular } from '../utileria/objetos.js';
import { manoCon, sujetar } from '../utileria/agarres.js';
import { carro } from '../utileria/carro.js';
import { lienzo } from '../utileria/malla.js';
import { persona, entrar, gesto } from '../utileria/escena.js';
import { palabras, sube, curva, pulso, onda, gesto as rebote } from '../utileria/animar.js';
import { poses, viva, abrir, mecerPelo, golpe, camina } from '../utileria/accion.js';
import { PUESTO, sentado, regazo, manoVolante, manoAro } from '../utileria/cabina.js';
import { marcha } from '../utileria/marcha.js';

const w = palabras('beat_13'); const ROJO = '#ff4a3a';
const escribe = (p, punto, codo = [-0.5, -1, -0.1]) => manoCon(p, 'D', 'escribir', punto, [0.08, 0.92, 0.36], [-0.45, 0.36, -0.80], codo);
const halo = lienzo(128, 128, (g) => { const f = g.createRadialGradient(64, 64, 2, 64, 64, 64); f.addColorStop(0, 'rgba(255,235,225,1)'); f.addColorStop(0.16, 'rgba(255,120,95,.95)'); f.addColorStop(0.42, 'rgba(255,50,35,.35)'); f.addColorStop(1, 'rgba(255,30,20,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); });
const roja = (x, y, z, e, prof = true) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: prof })); s.position.set(x, y, z); s.scale.setScalar(e); return s; };
const FRENTE = { retrovisor: false, techo: false, atras: false, parabrisas: false };
const ELLA_LEE = (mas) => gesto('complicidad', { abreI: 0.85, abreD: 0.85, cejaD: 0.25, boca: 0.75, ...mas });

/* el carro va a 8 m/s y se detiene en medio segundo; todo lo demás (cuerpo, pelo, llaves) sale de ese frenazo */
const V = 8; const FRENA = w('chocar') + 0.06; const TARDA = 0.52;
const metros = (t) => { const s = Math.min(TARDA, Math.max(0, t - FRENA)); return -4 + V * Math.min(t, FRENA) + V * s - (V * s * s) / (2 * TARDA); };
const deMas = (t) => metros(t) - V * t; // lo que se queda atrás respecto a seguir igual
/** Llaves del contacto: péndulo empujado por la frenada; dan en el tablero, rebotan, vuelven y se asientan. */
const TOPE = 0.43; const llavesFrena = (t) => { let a = 0; let v = 0; const W = 9; const dt = 1 / 240; for (let s = FRENA - 0.02; s < t; s += dt) { const f = s > FRENA && s < FRENA + TARDA ? 0.62 : 0; v += (W * W * (f - a) - 2 * 0.15 * W * v) * dt; a += v * dt; if (a > TOPE) { a = TOPE; v *= -0.38; } } return -a; };

/** Llaves puestas en el contacto. De perfil (el frenazo) dan la cara a la cámara y van algo más grandes; en los demás planos, como siempre. */
const llavesPuestas = (via, a = 0, cerca = false) => { const ar = via.cabina.aroPuesto; ar.rotation.x = a; ar.rotation.y = cerca ? -1.30 : 0; ar.scale.setScalar(cerca ? 1.38 : 1); };

/* 1 · ojos en la pantalla: una mirada rápida al camino y vuelve al mensaje, encantada */
const TECLAS = [0.10, 0.22, 0.84, 0.95, 1.08, 1.22, 1.34, 1.62, 1.74, 1.88]; const toque = (t) => TECLAS.reduce((m, a) => Math.max(m, pulso(t, a, 0.10)), 0);
const PULGAR = { d: [[0.04, 0.16, 0.10, -0.02], [0.04, 0.16, 0.10, 0.0], [0.05, 0.18, 0.12, 0.02], [0.08, 0.20, 0.14, 0.05]], p: [[0.24, -0.70, 0.62], [-0.42, 0.16, 0.90]] };
const ELLA1 = [
  { tel: [0.17, 1.51, 0.44], cara: ELLA_LEE({ cabeza: [0.14, -0.14, 0.0], mira: [-0.14, -0.30] }) },
  { t: 0.30, d: 0.16, cara: ELLA_LEE({ cabeza: [0.02, -0.06, 0.02], abreI: 1.0, abreD: 1.0, cejaD: 0.45, boca: 0.65, mira: [0.02, 0.04] }) },
  { t: 0.62, d: 0.22, q: 0.4, tel: [0.17, 1.53, 0.44], cara: ELLA_LEE({ cabeza: [0.16, -0.18, -0.04], mira: [-0.14, -0.30] }) },
  { t: 1.44, d: 0.26, q: 0.5, tel: [0.165, 1.545, 0.45], cara: ELLA_LEE({ cabeza: [0.12, -0.20, -0.10], boca: 1.0, cejaD: 0.5, cejaI: 0.95, mira: [-0.14, -0.30] }) },
];
/* 2 · la luz sola, cada vez más cerca, se abre en cuatro */
const CUATRO = w('cuatro') - 0.04; const LUZ1 = 30 + V * (CUATRO - 2.04); const FILA = 21 + V * (3.4 - CUATRO); // metros al empezar el plano y al abrirse
/* 3 · levanta la vista, frena y el cuerpo se va hacia delante; el cinturón la devuelve al asiento */
const ELLA3 = [
  { inclina: 0.0, tel: [0.10, 1.37, 0.40], cara: ELLA_LEE({ dientes: 0, cabeza: [0.16, -0.32, 0], mira: [-0.02, -0.30] }) },
  { t: FRENA - 0.10, d: 0.13, cara: gesto('susto', { cabeza: [-0.06, -0.30, 0], dientes: 0, abreBoca: 0.05, mira: [0.05, 0.02] }) },
  { t: FRENA + 0.02, d: 0.24, inclina: 0.25, tel: [0.10, 1.24, 0.42], cara: gesto('susto', { cabeza: [-0.12, -0.30, 0], dientes: 0, abreBoca: 0.075, mira: [0.05, 0.02] }) },
  { t: FRENA + TARDA + 0.02, d: 0.26, q: 1.0, inclina: 0.0, tel: [0.10, 1.29, 0.38], cara: gesto('susto', { cabeza: [-0.02, -0.30, 0], dientes: 0, abreBoca: 0.045, mira: [0.05, 0.0] }) },
];
/* 4 · él respira corto, la mira y abre la palma; ella deja el celular en ella */
const PIDE = w('las') - 0.30; const VA = 6.10; const LLEGA = 6.44; const PASA = 6.62; // sale la mano, llega sobre los dedos de él, el celular ya es de él
const EL4 = [
  { inclina: 0.20, cara: gesto('susto', { cabeza: [0.0, 0.02, 0], abre: 1.18, ceja: 0.9, abreBoca: 0.05, mira: [0.0, 0.0] }) },
  { t: 5.02, d: 0.26, inclina: 0.17, cara: gesto('susto', { cabeza: [0.06, 0.42, 0], ceja: 0.7, abre: 1.08, abreBoca: 0.035, mira: [0.26, -0.14] }) },
  { t: PIDE, d: 0.32, inclina: 0.16, cara: gesto('susto', { cabeza: [0.04, 0.42, 0], ceja: 0.7, abre: 1.05, abreBoca: 0.02, mira: [0.26, 0.0] }) },
  { t: 5.92, d: 0.22, cara: gesto('neutra', { cabeza: [0.0, 0.42, 0.03], ceja: 0.55, abre: 0.98, boca: -0.1, aprieta: 0.4, mira: [0.26, 0.0] }) },
  { t: LLEGA - 0.08, d: 0.2, cara: gesto('neutra', { cabeza: [0.08, 0.36, 0.02], ceja: 0.4, abre: 0.9, boca: 0.0, mira: [0.20, -0.24] }) },
  { t: w('ganar') - 0.02, d: 0.26, q: 0.4, inclina: 0.15, cara: gesto('descaro', { cabeza: [0.04, 0.36, 0.04], boca: 0.45, abreBoca: 0, cejaI: 0.6, abreI: 0.85, abreD: 0.85, mira: [0.20, -0.14] }) },
];
const ELLA4 = [
  { baja: 0, inclina: 0.02, cara: gesto('susto', { cabeza: [0.0, 0.0, 0], dientes: 0, abre: 1.12, ceja: 0.7, abreBoca: 0.03, mira: [0.0, 0.0] }) },
  { t: 5.14, d: 0.26, inclina: 0.0, cara: gesto('verguenza', { cabeza: [0.12, -0.24, 0.02], abre: 0.9, mira: [-0.16, -0.28] }) },
  { t: PIDE + 0.20, d: 0.28, cara: gesto('verguenza', { cabeza: [0.06, -0.36, 0.05], abre: 0.85, mira: [-0.24, -0.10] }) },
  { t: VA - 0.04, d: 0.28, inclina: 0.03, cara: gesto('verguenza', { cabeza: [0.14, -0.34, 0.03], abre: 0.78, mira: [-0.24, -0.28] }) },
  { t: PASA + 0.06, d: 0.26, inclina: 0.02, cara: gesto('verguenza', { cabeza: [0.12, -0.30, 0.03], abre: 0.72, mira: [-0.22, -0.24] }) },
];
const MANO_EL = [{ en: [-0.33, 1.325, 0.31], dedos: [-0.90, 0.28, 0.05], palma: [-0.05, 0, -1], codo: [0.7, -1, 0.1] }, { t: PIDE, d: 0.36, q: 0.4 }];
const BANDEJA = [0.150, 1.420, 0.560]; // el celular, tumbado sobre los dedos de ella, encima de los de él
const pide = (p) => manoCon(p, 'I', 'palma', [-0.06, 1.36, 0.50], [0.75, 0.10, 0.62], [0, 1, 0.10], [0.4, -1, -0.1]);
const manoElla4 = (p, t) => {
  const a = escribe(p, [0.27, 1.40, 0.44]); const b = manoCon(p, 'D', 'escribir', BANDEJA, [-0.93, -0.06, 0.02], [0.05, 1, -0.12], [0.3, -1, -0.3]); const m = { en: [0.33, 1.47, 0.46], dedos: [-0.85, 0.10, 0.30], palma: [-0.1, 0.05, -1], codo: [0.8, -0.6, -0.2] }; const f = { en: [0.27, 1.48, 0.50], dedos: [-0.92, -0.22, 0.25], palma: [-0.1, -1, 0], codo: [0.9, -0.35, -0.2] };
  const q = poses(t, [{ en: a.en, dedos: a.dedos, palma: a.palma, codo: a.codo }, { t: VA, d: LLEGA - VA, en: b.en, dedos: b.dedos, palma: b.palma, codo: b.codo }, { t: PASA - 0.02, d: 0.20, ...m }, { t: PASA + 0.12, d: 0.24, ...f }]);
  return { ...q, pose: ['escribir', 'relajada', sube(t, PASA - 0.10, 0.14)] };
};
/* 5 · sin corte: la cámara pasa por encima del tablero hasta ella, que se hunde y abre las manos vacías */
const VIAJE = 6.92; const DURA = 0.68; // el celular ya es de él; la cámara llega en «asalto»
ELLA4.push(
  { t: 7.04, d: 0.30, inclina: 0.02, cara: gesto('verguenza', { cabeza: [0.24, -0.02, 0.05], abre: 0.72, mira: [-0.02, -0.30] }) },
  { t: 7.34, d: 0.50, baja: 0.022, cara: gesto('verguenza', { cabeza: [0.27, 0.0, 0.07], abre: 0.68, ceja: 0.25, mira: [-0.02, -0.30] }) },
);
/** Manos de ella: `antes` hasta que suelta el celular; después las dos se juntan y se abren vacías. */
const vacias = (p, t, l, X, s, antes, baja) => {
  const f = manoCon(p, l, 'palma', [X, 1.325 - baja, 0.36], [-s * 0.30, 0.25, 0.9], [0, 1, -0.25], [s * 0.8, -1, -0.1]); const k = sube(t, 6.94, 0.40); const u = sube(t, 7.16, 0.36);
  if (k <= 0) return antes; const M = (n, b) => camina(antes[n], b, k); return { en: M('en', [f.en[0], f.en[1] - 0.05 * (1 - u), f.en[2]]), dedos: M('dedos', f.dedos), palma: M('palma', camina([-s * 0.9, 0.35, -0.25], f.palma, u)), codo: M('codo', f.codo), pose: u > 0 ? ['copa', 'ofrecer', sube(t, 7.20, 0.40)] : [l === 'D' ? 'relajada' : 'volante', 'copa', sube(t, 6.94, 0.20)] };
};

export const beat13 = armarBeat({
  id: 'beat_13', ambiente: 0.16,
  rotulos: [{ texto: '×4', de: CUATRO, a: w('chocar') - 0.06, y: 146, px: 150, color: ROJO }],
  construir(ctx, { grupo }) {
    const el = persona('el'); const ella = persona('ella'); const via = marcha(el, ella); grupo.add(via); const ce = celular().estado({ modo: 'escribir' });
    /* los de adelante: dos carros detenidos, todavía lejos */
    const una = roja(-0.15, 0.62, 30, 2.6, false); const fila = new THREE.Group(); const cuatro = []; for (const [x, color] of [[-1.0, '#54506a'], [2.75, '#6e3f4c']]) { const c = carro(color, { faros: true }); c.rotation.y = -Math.PI / 2; c.position.set(x, -0.42, 0); fila.add(c); for (const s of [-1, 1]) { const r = roja(x + s * 0.98, 0.70, -3.9, 1.7, false); r.userData.x = r.position.x; cuatro.push(r); fila.add(r); } } via.add(una, fila);
    return { sets: { via }, actores: [el, ella, ce], via, el, ella, ce, una, fila, cuatro, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PP', en: 'Y', cuadros: [['b13_p1', 'azul en la cara', 1.35]], montar(e, camara, t) { // ojos en la pantalla, la calle corre detrás
      const { ella, ce, via } = e; entrar(e, 'via', [ella, ce]); e.una.visible = e.fila.visible = false; ce.estado({ modo: 'escribir' }); const m = metros(t); const faro = Math.max(0, Math.cos((m / 12) * 2 * Math.PI)) ** 4; via.ver(FRENTE).luz({ celular: 2.0 + 0.25 * toque(t), naranja: 0.7 + 0.8 * faro, clave: 0.85 }); via.luces.celular.position.set(0.56, 1.50, 0.72); llavesPuestas(via); via.calle.position.x = 2.1; via.calle.avanzar(m);
      const { tel, ...q } = viva(poses(t, ELLA1), t, { ojos: [0.58, 1.46] }); const manoD = escribe(ella, [tel[0], tel[1] - 0.003 * toque(t), tel[2]]); manoD.pose = ['escribir', PULGAR, 1 - toque(t)]; via.sentar({ el: null, ella: { ...abrir(q), manoD } }); sujetar(ella, 'D', ce, 'escribir'); mecerPelo(ella, t, 0, (s) => { const p = poses(s, ELLA1).cara.cabeza; return [p[1] - 0.5 * p[2], 0, 0]; });
      const k = curva(t / 2.0); camara(camina([0.22, 1.79, 2.05], [0.22, 1.77, 1.90], k), [0.335, 1.56, 0.1], 35);
    } },
    { tipo: 'OTS', en: 'multiplica', cuadros: [['b13_p2', 'una luz roja', 2.45], ['b13_p3', 'cuatro luces rojas', 3.4]], montar(e, camara, t) { // sobre su hombro: la luz sola se abre en cuatro
      const { ella, ce, via } = e; entrar(e, 'via', [ella, ce]); const s = t - CUATRO; const abre = rebote(t, CUATRO, 0.24, 1.1); e.una.visible = s < 0.10; e.fila.visible = s >= 0; ce.estado({ modo: 'escribir' }); via.ver({ techo: false, asientos: false, retrovisor: false }).luz({ interior: 0.7, celular: 0.35 }); via.luces.celular.position.set(0.20, 1.55, 0.25); llavesPuestas(via); via.calle.position.x = 2.1; via.calle.avanzar(metros(t));
      const crece = sube(t, CUATRO - 0.14, 0.16); e.una.position.z = LUZ1 - V * (t - 2.04); e.una.scale.setScalar(2.6 * (1 + 0.10 * onda(t, 0.36)) + 5 * crece); e.una.material.opacity = 1 - sube(t, CUATRO, 0.10);
      e.fila.position.z = FILA - V * s; for (const r of e.cuatro) { r.position.x = -0.15 + (r.userData.x + 0.15) * abre; r.scale.setScalar(1.7 * (1 + 1.1 * Math.max(0, 1 - s / 0.30) + 0.35 * pulso(t, w('riesgo') - 0.02, 0.30))); }
      const q = viva({ inclina: 0, cara: ELLA_LEE({ cabeza: [0.20 - 0.05 * sube(t, 3.0, 0.4), -0.30, 0.06 * onda(t, 1.6)], mira: [-0.1, -0.3] }) }, t); const tap = pulso(t, 2.16, 0.10) + pulso(t, 2.30, 0.10) + pulso(t, 2.94, 0.10) + pulso(t, 3.12, 0.10); const manoD = escribe(ella, [0.12, 1.46 - 0.004 * tap, 0.44]); manoD.pose = ['escribir', PULGAR, 1 - tap]; via.sentar({ el: null, ella: { ...abrir(q), manoD } }); sujetar(ella, 'D', ce, 'escribir'); mecerPelo(ella, t, t, () => [0, 0, 0]);
      const k = curva((t - 2.04) / 1.7); camara(camina([-0.10, 2.05, -1.60], [-0.10, 2.05, -1.48], k), [0.10, 1.42, 1.2], 44);
    } },
    { tipo: 'PR', en: 'chocar', cuadros: [['b13_p4', 'frena a tiempo', 4.2]], montar(e, camara, t) { // desde el sitio de él: los ojos arriba, el frenazo y las llaves que se van hacia delante
      const { ella, ce, via } = e; entrar(e, 'via', [ella, ce]); e.una.visible = e.fila.visible = false; ce.estado({ modo: 'escribir' }); via.ver({ retrovisor: false, puertaD: false, pilares: false, parabrisas: false }).luz({ interior: 0.9, celular: 0.2, azul: 0.25, naranja: 0.5 }); via.cabina.asientoD.visible = false; via.luces.celular.position.set(0.1, 1.2, 0.3); llavesPuestas(via, llavesFrena(t), true); via.calle.position.x = 2.1; via.calle.avanzar(metros(t));
      const { tel, ...q } = viva(poses(t, ELLA3), t); via.sentar({ el: null, ella: { ...abrir(q), manoI: manoAro(ella, 'I', 0.42), manoD: escribe(ella, tel) } }); sujetar(ella, 'D', ce, 'escribir'); mecerPelo(ella, t, 3.70, (s) => [0, 0, 0.6 * deMas(s) + 0.5 * poses(s, ELLA3).inclina]);
      const h = 0.05 * (sube(t, FRENA, 0.20) - sube(t, FRENA + TARDA, 0.24)); const g = golpe(t, FRENA + 0.02, 0.014) + golpe(t, FRENA + TARDA, 0.010); const z = h - 0.13 * (1 - sube(t, FRENA + 0.02, 0.24) + sube(t, FRENA + TARDA + 0.02, 0.26)); /* la cámara acompaña al cuerpo: la cara no se corta */ camara([-1.35, 1.45 + g, 0.52 + z], [0.36, 1.15 + g, 0.47 + z], 56, 0.6 * h);
    } },
    { tipo: 'PM', en: 'Así', cuadros: [['b13_p5', 'él pide el celular', 5.95], ['b13_p6', 'el celular cambia de mano', 6.90], ['b13_p7', 'las manos vacías', 7.75]], montar(e, camara, t) { // el gesto de ella en el beat 06, ahora de él; sin cortar, la cámara la sigue hasta sus manos vacías
      const { el, ella, ce, via } = e; entrar(e, 'via', [el, ella, ce]); e.una.visible = e.fila.visible = false; const va = sube(t, VIAJE, DURA); via.ver(FRENTE).luz({ interior: 1.0 - 0.2 * va, celular: 0.12 * (1 - va) }); via.luces.celular.position.set(0.1, 1.5, 0.75); llavesPuestas(via); via.calle.position.x = 2.1; via.calle.avanzar(metros(t)); ce.estado({ modo: 'escribir' });
      const fin = pide(el); const manoI = poses(t, [MANO_EL[0], { ...MANO_EL[1], en: fin.en, dedos: fin.dedos, palma: fin.palma, codo: fin.codo }, { t: 6.90, d: 0.42, en: [-0.36, 1.26, 0.40], dedos: [0.55, 0.12, 0.80] }]); /* se lo lleva: así no asoma cuando la cámara va con ella */ manoI.pose = ['relajada', 'ofrecer', sube(t, PIDE, 0.30)]; manoI.en[1] -= 0.010 * pulso(t, PASA - 0.06, 0.22); // recibe el peso
      const tablero = { estira: 1.2, en: [-0.38, 1.19, 0.86], dedos: [0.12, 0.02, 1], palma: [0, -1, 0.1], pose: 'abierta', codo: [-0.8, -0.6, -0.1] }; const jadea = 0.016 * onda(t, 0.62) * (1 - sube(t, 5.7, 0.8)); const q = viva(poses(t, EL4), t, { ojos: [5.00, 6.02] }); q.inclina += jadea;
      const { baja, ...suya } = abrir(viva(poses(t, ELLA4), t, { ojos: [5.12, 6.70, 7.52], fase: 0.4 }));
      via.sentar({ el: { ...abrir(q), manoI: fin }, ella: { ...suya, pos: [PUESTO.conductora[0], PUESTO.conductora[1] - baja, PUESTO.conductora[2]], manoD: vacias(ella, t, 'D', 0.36, -1, manoElla4(ella, t), baja), manoI: vacias(ella, t, 'I', 0.58, 1, manoVolante(ella, 'I'), baja) } }); { const s = sentado(el, 'copiloto'); el.posar({ ...s, ...regazo(el), ...abrir(q), manoI, manoD: tablero, inclina: s.inclina + q.inclina }); } /* el cinturón se ciñe sin los brazos por delante: así cruza el pecho y no se les pega */ mecerPelo(ella, t, 4.76, (s) => { const p = poses(s, ELLA4); return [p.cara.cabeza[1] - 0.5 * p.cara.cabeza[2], 0, 0]; }, { delante: 0.06 * va });
      const k = sube(t, LLEGA, PASA - LLEGA); if (k < 1) sujetar(ella, 'D', ce, 'escribir'); if (k > 0) { const p = ce.position.clone(); const g = ce.quaternion.clone(); sujetar(el, 'I', ce, 'palma'); ce.translateZ(0.012); ce.translateY(-0.085); if (k < 1) { const q2 = ce.quaternion.clone(); ce.position.lerp(p, 1 - k); ce.quaternion.copy(g).slerp(q2, k); ce.updateMatrixWorld(true); } } // se desliza de los dedos de ella a la palma de él
      const c = curva((t - 4.82) / 1.5); const c2 = curva((t - 7.06) / 1.0); camara(camina(camina([-0.05, 2.14, 2.72], [-0.05, 2.10, 2.60], c), camina([0.36, 2.26, 1.74], [0.36, 2.30, 1.65], c2), va), camina([-0.05, 1.44, 0.0], [0.46, 1.31, 0.12], va), 53 - 9 * va);
    } },
  ],
});
