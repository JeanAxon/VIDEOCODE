// Beat 10 · «En choques mortales los hombres iban tomados más seguido que las mujeres. También iban más veces a exceso de velocidad.»
// Diez llaves por lado: con tapa, 3 y 2; sacudidas, 2 y 1 (redondeo de direccion.md; sin porcentajes en pantalla).
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { llaves, tablero, botella } from '../utileria/objetos.js';
import { SITIO_TABLERO } from '../utileria/lugar.js';
import { decorado, persona, entrar, posarEl, posarElla, gesto, NARANJA, AZUL } from '../utileria/escena.js';
import { palabras, sube, curva, gesto as rebote } from '../utileria/animar.js';
import { poses, viva, mecerLlaves, mecerPelo, golpe, camina } from '../utileria/accion.js';

const w = palabras('beat_10'); const [X, Y, Z] = SITIO_TABLERO;
export const CON_TAPA = { ellos: [1, 5, 8], ellas: [3, 6] }; export const VUELAN = { ellos: [4, 9], ellas: [4] };
const FIN = w('velocidad') - 0.06; // en la cara de él ya no hay datos: se van los rótulos

/* 1 · llega por la derecha, se frena ante el tablero y levanta la cabeza cuando se enciende la mitad de ELLOS */
const EL1 = [
  { pos: [X + 0.92, 0, Z + 4.7], giro: Math.PI + 0.55, inclina: 0.05, cara: gesto('neutra', { cabeza: [0.06, -0.10, 0] }), mano: [-0.52, 1.80, -0.34] },
  { t: 0.0, d: 0.95, pos: [X, 0, Z + 4.0] },
  { t: 0.55, d: 0.50, q: 0.5, giro: Math.PI - 0.12, inclina: -0.03, mano: [-0.62, 1.95, -0.30], cara: gesto('neutra', { cabeza: [-0.04, 0.02, 0] }) },
  { t: w('hombres') + 0.06, d: 0.30, q: 0.6, inclina: 0, cara: gesto('neutra', { cabeza: [-0.12, 0.18, 0] }) },
];
const enMano1 = (s) => { const p = poses(s, EL1); return [p.pos[0] + p.mano[0], 0, p.pos[2] + p.mano[2]]; };
/* 2 · cuándo se cuelga cada tapa: tres de ELLOS, y al decir «mujeres» dos de ELLAS */
const CAE = [2.52, 2.82, 3.12, w('mujeres') - 0.14, w('mujeres') + 0.18]; const BASE = [0.012, -0.142, 0.012];
/* 3 · cuándo sale volando cada llave: queda casi un segundo para contarlas */
const VUELA = { ellos: { 4: w('iban', 2) + 0.02, 9: w('más', 2) + 0.02 }, ellas: { 4: w('veces') + 0.04 } };
/* 4 · se queda sin respuesta: abre la boca, la cierra y baja los ojos; ella lo mira */
const EL4 = [
  { giro: 0.10, inclina: -0.01, punto: [0.02, 2.17, 0.44], cara: gesto('verguenza', { cabeza: [-0.04, 0.02, 0.0], pena: 0.5, ceja: 0.5, abre: 1.06, boca: -0.15, aprieta: 0, abreBoca: 0.030, mira: [0.02, 0.20] }) },
  { t: 7.06, d: 0.26, punto: [0.02, 2.21, 0.44], inclina: 0.03, cara: gesto('verguenza', { cabeza: [0.02, 0.02, 0.03], pena: 0.8, ceja: 0.25, abre: 0.98, boca: -0.5, aprieta: 0.7, mira: [0.02, 0.14] }) },
  { t: 7.50, d: 0.24, inclina: 0.05, cara: gesto('verguenza', { cabeza: [0.09, 0.03, 0.03], pena: 0.95, ceja: 0.2, abre: 0.86, boca: -0.55, aprieta: 0.9, mira: [0.10, -0.24] }) },
];
const ELLA4 = [
  { giro: -0.22, inclina: -0.03, cara: gesto('neutra', { cabeza: [-0.04, 0.18, 0], abre: 0.92, boca: -0.05, mira: [0.02, 0.14] }) },
  { t: 7.08, d: 0.30, giro: -0.30, cara: gesto('neutra', { cabeza: [0.02, -0.10, 0.05], abre: 0.85, boca: -0.05, mira: [-0.22, 0.0] }) },
  { t: 7.52, d: 0.24, cara: gesto('neutra', { cabeza: [0.0, -0.12, 0.09], abre: 0.85, cejaI: 0.7, boca: 0.0, mira: [-0.24, 0.0] }) },
];

export const beat10 = armarBeat({
  id: 'beat_10', ambiente: 0.16,
  rotulos: [{ texto: 'CHOQUES MORTALES', de: 0.32, a: FIN, y: 104, px: 56 }, { texto: 'ELLOS', de: w('hombres'), a: FIN, x: 206, y: 192, px: 54, color: NARANJA }, { texto: 'ELLAS', de: w('hombres'), a: FIN, x: 514, y: 192, px: 54, color: AZUL }],
  construir(ctx, { grupo }) {
    const pared = decorado({ conCarro: false, luces: { en: [X, 0, Z + 0.5] } }); const ta = tablero(); ta.position.set(X, Y, Z); pared.add(ta); const tapas = Object.entries(CON_TAPA).flatMap(([l, n]) => n.map((i) => ta.ponTapa(l, i).parent));
    const foco = (s, color) => { const l = new THREE.SpotLight(color, 0, 6, 0.30, 0.55, 1.2); l.position.set(X + s * 0.75, 4.1, Z + 2.5); l.target.position.set(X + s * 0.58, Y - 0.05, Z); pared.add(l, l.target); return l; };
    const focos = [foco(-1, '#ffc48a'), foco(1, '#a8e6f5')];
    const reves = decorado(); { const k = reves.luces.clave.shadow; k.radius = 6; k.intensity = 0.5; } const cerca = [['#26262e', -0.29, -0.04, 0.06], ['#fbf8f0', 0.31, -0.01, -0.05]].map(([color, x, y, g]) => { const k = llaves(1.22, { simple: true, color }); k.position.set(x, 2.94 + y, 1.15); k.rotation.z = g; reves.add(k); return k; });
    grupo.add(pared, reves); const el = persona('el'); const ella = persona('ella'); const ll = llaves(0.88); const bo = botella({ nivel: 0.12 });
    return { sets: { pared, reves }, actores: [el, ella, ll, bo], ta, tapas, focos, cerca, luces: pared.luces, el, ella, ll, bo, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PG', en: 'En', cuadros: [['b10_p1', 'topa con el tablero', 2.1]], montar(e, camara, t) { // de espaldas, solo ante las llaves; se enciende la mitad de ELLOS
      const { el, ta, ll } = e; entrar(e, 'pared', [el, ll]); e.tapas.forEach((c) => { c.visible = false; }); e.luces.clave.intensity = 1.1; e.focos[0].intensity = 26 * rebote(t, w('hombres') - 0.04, 0.30, 1.6); e.focos[1].intensity = 0; colgar(ta);
      const q = viva(poses(t, EL1), t); const paso = 0.018 * Math.abs(Math.sin(t * 7)) * (1 - sube(t, 0.6, 0.35)); q.pos = [q.pos[0], el.alto - paso, q.pos[2]]; const { mano, ...r } = q; const m = enMano1(t);
      posarEl(el, { ...r, punto: [m[0], mano[1] - paso, m[2]], dedos: [-0.5, -0.3, -0.6], palma: [0.2, -1, 0], codo: [-0.3, -1, 0.3], llaves: ll, encara: 0 }); mecerLlaves(ll, t, 0, enMano1, { tope: 0.5, topeZ: 0.4 });
      camara([X, 4.05, Z + 8.9 - 0.4 * curva(t / 2.2)], [X, 1.98, Z], 33);
    } },
    { tipo: 'PD', en: 'tomados', cuadros: [['b10_p2', 'tres y dos tapas', 4.2]], montar(e, camara, t) { // de lado: tres llaves de ELLOS y dos de ELLAS llevan una tapa de cerveza
      entrar(e, 'pared', []); e.luces.clave.intensity = 2.0; e.focos[0].intensity = 9; e.focos[1].intensity = 9; colgar(e.ta); colgarTapas(e, t);
      const k = curva((t - 2.95) / 1.0); const g = CAE.reduce((s, a) => s + golpe(t, a + 0.20, 0.006), 0); const o = camina([X - 0.24, 2.38, Z], [X - 0.08, 2.36, Z], k); o[1] += g; camara(camina([X - 3.20, 2.80, Z + 4.20], [X - 3.45, 2.85, Z + 4.55], k), o, 35);
    } },
    { tipo: 'PD', en: 'También', cuadros: [['b10_p3', 'dos y una vuelan', 6.75]], montar(e, camara, t) { // dos de ELLOS y una de ELLAS salen casi horizontales, como con viento
      entrar(e, 'pared', []); e.luces.clave.intensity = 2.0; e.focos[0].intensity = 9; e.focos[1].intensity = 9; colgarTapas(e, 99); soplar(e.ta, t);
      camara(camina([X + 1.96, 1.98, Z + 6.90], [X + 2.10, 1.93, Z + 7.20], curva((t - 4.96) / 1.2)), [X + 0.19, 2.36, Z], 36);
    } },
    { tipo: 'PR', en: 'velocidad', cuadros: [['b10_p4', 'él entre las llaves', 7.45]], montar(e, camara, t) { // desde el tablero hacia fuera: aprieta las suyas; detrás, ella espera
      const { el, ella, ll } = e; entrar(e, 'reves', [el, ella, ll]); e.cerca.forEach((k, i) => { k.userData.g ??= k.rotation.z; k.rotation.z = k.userData.g - 0.15 * Math.exp(-(t - 6.9) * 2.6) * Math.cos((t - 6.9) * 9.5 + i * 0.5); });
      posarEl(el, { ...viva(poses(t, EL4), t), pos: [-0.14, el.alto, 0], dedos: [-0.75, 0.05, 0.55], palma: [-0.1, -1, 0], codo: [0.9, -0.8, 0], llaves: ll, encara: -0.2 }); mecerLlaves(ll, t, 6.9, (s) => [poses(s, EL4).giro, 0, 0.3 * poses(s, EL4).punto[1]], { x0: [0.035, 0], tope: 0.4, topeZ: 0.25 });
      posarElla(ella, { ...viva(poses(t, ELLA4), t, { fase: 0.4, ojos: [7.10] }), pos: [0.60, ella.alto, -0.80] }); mecerPelo(ella, t, 6.9, (s) => { const p = poses(s, ELLA4); return [p.giro + p.cara.cabeza[1], 0, p.inclina]; });
      camara([0.02, 2.21, 3.10 - 0.12 * curva((t - 6.9) / 0.8)], [0.02, 2.03, 0], 35);
    } },
  ],
});

/** Recorre las veinte llaves. fn(lado, i, llave) => [cuánto vuela, temblor en rad]. */
function mover(ta, fn) { for (const l of ['ellos', 'ellas']) ta.llaves[l].forEach((o, i) => { o.userData.z ??= o.rotation.z; const [v, m] = fn(l, i); o.rotation.set(-0.42 * v, 0, o.userData.z + 1.30 * v + m); }); }
function colgar(ta) { mover(ta, () => [0, 0]); }
/** Cada tapa llega de frente, da contra su llave y queda colgando. */
function colgarTapas(e, t) {
  e.tapas.forEach((c, n) => { const s = t - CAE[n]; c.visible = s >= 0; if (s < 0) return; const k = Math.min(1, s / 0.20); const f = 1 - k * k; const p = s - 0.20; const b = p > 0 ? Math.exp(-p * 4.2) : 0;
    c.position.set(BASE[0] - 0.40 * f, BASE[1] + 0.26 * f, BASE[2] + 0.56 * f) /* por la línea de la cámara: en pantalla cae sobre su propia llave */; c.rotation.set(0.5 * f + (p > 0 ? -0.35 * b * Math.abs(Math.sin(p * 13)) : 0), 0, p > 0 ? 0.42 * b * Math.sin(p * 12) : 0.5 * f);
    if (p > 0) { const o = c.parent.parent ? c.parent : c; o.rotation.z = (o.userData.z ?? o.rotation.z) - 0.11 * b * Math.sin(p * 14); } });
}
/** El viento: tiemblan todas, se sueltan las marcadas de una en una y en «exceso» llega otra racha. */
function soplar(ta, t) {
  const sopla = sube(t, 4.98, 0.5); const racha = sube(t, w('exceso') - 0.05, 0.18);
  mover(ta, (l, i) => { const a = VUELA[l][i]; const n = i + (l === 'ellas' ? 10 : 0); const tiembla = (0.030 + 0.030 * racha) * sopla * Math.sin(t * 27 + n * 1.9); if (a === undefined) return [0, tiembla + 0.05 * sopla];
    const v = rebote(t, a, 0.36, 1.3); const antes = sopla * (1 - Math.min(1, v)); return [v * (0.93 + 0.07 * racha), 0.09 * antes * Math.sin(t * 34 + n) + 0.10 * antes + (0.035 + 0.035 * racha) * Math.min(1, v) * Math.sin(t * 24 + n * 2.3)]; });
}
