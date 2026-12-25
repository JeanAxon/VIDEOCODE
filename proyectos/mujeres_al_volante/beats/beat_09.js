// Beat 09 · «Y todavía le dice que las mujeres deciden peor. Se lo dice el que tomó y quiere manejar.»
// Segunda y última vez del aro: ahora el que queda dentro es él.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { llaves, botella } from '../utileria/objetos.js';
import { manoCon, sujetar } from '../utileria/agarres.js';
import { decorado, persona, entrar, posarEl, posarElla, gesto } from '../utileria/escena.js';
import { palabras, sube, curva } from '../utileria/animar.js';
import { poses, viva, abrir, mecerLlaves, mecerPelo, camina } from '../utileria/accion.js';

const w = palabras('beat_09');
const PINZA = [0.161, 2.268, 0.80]; const ARO = 1.60; const LADO = 1.13; // yemas de él, tamaño del aro y por dónde lo pellizca (rad): el aro entero queda a la izquierda de la mano
const giroPelo = (K) => (s) => { const p = poses(s, K); return [p.giro + p.cara.cabeza[1] - 0.5 * p.cara.cabeza[2], 0, p.inclina]; };

/* 1 · recupera la botella, toma aire y lo suelta con el mentón arriba; al decirlo le apunta con las llaves */
const EL1 = [
  { pos: [-1.0, 0, 0.02], giro: 0.50, inclina: 0.05, cara: gesto('neutra', { cabeza: [0.10, -0.16, 0], mira: [-0.20, -0.25], ceja: 0.1 }), punto: [-0.66, 1.62, 0.56], bot: { en: [-1.30, 1.60, 0.52], dedos: [0.34, 0.12, 0.94], palma: [0.94, 0.03, -0.34] } },
  { t: 0.10, d: 0.46, q: 0.5, bot: { en: [-1.20, 1.90, 0.62] } },
  { t: 0.42, d: 0.36, giro: 0.62, cara: gesto('descaro', { cabeza: [-0.04, 0.10, 0.02], boca: 0.7, abreBoca: 0.0, mira: [0.22, -0.02] }) },
  { t: w('todavía') - 0.04, d: 0.36, q: 0.6, pos: [-1.0, 0, 0.10], inclina: -0.05, punto: [-0.62, 1.78, 0.62], cara: gesto('descaro', { cabeza: [-0.12, 0.10, 0.06], abreBoca: 0.030, mira: [0.22, -0.02] }) },
  { t: w('mujeres') - 0.18, d: 0.18, punto: [-0.68, 1.88, 0.58] }, // anticipa
  { t: w('mujeres'), d: 0.20, q: 0.9, inclina: 0.03, punto: [-0.48, 1.80, 0.68], cara: gesto('descaro', { cabeza: [-0.14, 0.12, 0.09], abreBoca: 0.045, mira: [0.22, -0.02] }) },
];
const ELLA1 = [
  { giro: -0.62, inclina: -0.03, cara: gesto('neutra', { cabeza: [0.02, 0.05, 0.0], abre: 0.88, boca: -0.1, mira: [-0.24, 0.02] }) },
  { t: 0.62, d: 0.30, cara: gesto('neutra', { cabeza: [0.04, -0.02, 0.0], abre: 0.9, cejaI: 0.4, boca: -0.2, mira: [-0.26, -0.06] }) },
  { t: w('dice') + 0.02, d: 0.30, q: 0.5, inclina: -0.07, cara: gesto('hartazgo', { cabeza: [-0.06, -0.05, 0.04], abre: 0.8, enojo: 0.3, mira: [-0.26, 0.05] }) },
];
/* 2 · no contesta: bajan los ojos a la botella, pasan a las llaves y ahí se quedan */
const ELLA2 = [
  { giro: -0.45, inclina: -0.03, cara: gesto('hartazgo', { cabeza: [-0.02, -0.02, 0.04], abre: 0.92, enojo: 0.25, ceja: 0.05, boca: -0.25, mira: [-0.24, 0.06] }) },
  { t: w('peor') - 0.04, d: 0.42, cara: gesto('neutra', { cabeza: [0.08, 0.0, 0.02], abre: 0.80, ceja: 0.05, cejaI: 0.35, enojo: 0.15, boca: -0.05, aprieta: 0.35, mira: [-0.24, -0.30] }) },
  { t: w('Se') - 0.02, d: 0.26, cara: gesto('neutra', { cabeza: [0.09, 0.08, 0.02], abre: 0.80, ceja: 0.05, cejaI: 0.45, enojo: 0.15, boca: -0.05, aprieta: 0.35, mira: [0.04, -0.30] }) },
  { t: w('dice', 2) - 0.02, d: 0.30, q: 0.5, inclina: -0.05, cara: gesto('neutra', { cabeza: [0.03, 0.04, 0.10], abre: 0.80, abajo: 0.2, cejaI: 0.95, enojo: 0.1, boca: 0.15, ladeo: 0.4, aprieta: 0.2, mira: [0.02, -0.26] }) },
];
/* 3 · lo que ella mira: primero la botella, después entran las llaves */
const EL3 = [
  { giro: 0.40, inclina: 0.02, cara: gesto('descaro'), punto: [0.32, 1.82, 0.46], bot: { en: [-0.42, 1.60, 0.58], dedos: [0.50, 0.10, 0.86], palma: [0.86, 0.03, -0.50] } },
  { t: 4.66, d: 0.30, q: 0.7, bot: { en: [-0.36, 1.66, 0.62] } },
  { t: 4.88, d: 0.34, q: 0.4, giro: 0.45, punto: [0.02, 1.76, 0.58] },
];
/* 4 · el aro lo encierra mientras la botella se va detrás de la espalda */
const EL4 = [
  { pos: [-0.04, 0, -0.36], giro: -0.24, inclina: 0.0, aro: [0.24, -0.02, -0.06], cara: gesto('descaro', { cabeza: [-0.04, 0.24, 0.05], boca: 0.55, abreBoca: 0.0, mira: [0.10, 0.02] }) },
  { t: 5.46, d: 0.36, q: 0.35, aro: [0, 0, 0], pos: [0.02, 0, -0.36] },
  { t: 5.56, d: 0.30, giro: -0.38, inclina: 0.10, cara: gesto('verguenza', { cabeza: [-0.06, 0.36, 0.03], pena: 0.95, abre: 0.95, boca: -0.5, aprieta: 0.6, mira: [0.06, -0.16] }) },
  { t: 6.08, d: 0.22, cara: gesto('verguenza', { cabeza: [-0.02, 0.36, 0.03], pena: 1, abre: 0.84, boca: -0.55, aprieta: 0.8, mira: [-0.20, -0.26] }) },
];
const ESCONDE = 5.48;

export const beat09 = armarBeat({
  id: 'beat_09', ambiente: 0.16, rotulos: [],
  construir(ctx, { grupo }) {
    const noche = decorado(); { const k = noche.luces.clave.shadow; k.radius = 6; k.intensity = 0.55; } grupo.add(noche);
    const el = persona('el'); const ella = persona('ella'); const ll = llaves(0.88); const aro = llaves(ARO); aro.interior.children.forEach((o, i) => { if (i) o.scale.setScalar(0.55); }); /* solo aquí: aro grande que encierra la cara y llaves chicas que caben enteras */ const bo = botella({ nivel: 0.12 });
    return { sets: { noche }, actores: [el, ella, ll, aro, bo], el, ella, ll, aro, bo, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PG', en: 'Y', cuadros: [['b09_p1', 'lejos uno del otro', 2.1]], montar(e, camara, t) { // el hueco entre los dos; él ya recuperó la botella y lo suelta con el mentón arriba
      const { el, ella, ll, bo } = e; entrar(e, 'noche', [el, ella, ll, bo]); const q = viva(poses(t, EL1), t, { ojos: [0.46] }); q.pos = [q.pos[0], el.alto, q.pos[2]];
      posarEl(el, { ...q, llaves: ll, botella: bo }); mecerLlaves(ll, t, 0, (s) => { const p = poses(s, EL1).punto; return [p[0], 0, p[2]]; }, { x0: [0.03, 0], topeZ: 0.35 });
      posarElla(ella, { ...viva(poses(t, ELLA1), t, { ojos: [1.18], fase: 0.4 }), pos: [1.10, ella.alto, 0] }); mecerPelo(ella, t, 0, giroPelo(ELLA1));
      camara([0.0, 1.85, 9.75 - 0.45 * curva(t / 2.2)], [0.0, 1.50, 0], 32);
    } },
    { tipo: 'PP', en: 'deciden', cuadros: [['b09_p2', 'baja los ojos', 3.2]], montar(e, camara, t) { // no contesta: solo bajan los ojos, hacia lo que él lleva en las manos
      const { ella } = e; entrar(e, 'noche', [ella]);
      posarElla(ella, { ...viva(poses(t, ELLA2), t, { ojos: [2.72], fase: 0.2 }), pos: [0.52, ella.alto, 0] }); mecerPelo(ella, t, 2.36, giroPelo(ELLA2));
      const k = curva((t - 2.36) / 2.1); camara(camina([-0.16, 2.18, 2.42], [-0.12, 2.18, 1.98], k), [0.47, 2.16, 0], 30);
    } },
    { tipo: 'PD', en: 'tomó', cuadros: [['b09_p3', 'botella y llaves', 5.35]], montar(e, camara, t) { // lo que ella mira: una mano con la botella, la otra con las llaves
      const { el, ll, bo } = e; entrar(e, 'noche', [el, ll, bo]);
      posarEl(el, { ...viva(poses(t, EL3), t), llaves: ll, encara: -0.35, botella: bo }); mecerLlaves(ll, t, 4.66, (s) => { const p = poses(s, EL3).punto; return [p[0], 0, p[2]]; }, { tope: 0.26, topeZ: 0.3 });
      const k = sube(t, 4.84, 0.44); camara(camina([0.02, 1.86, 2.22], [0.28, 1.98, 2.76], k), camina([-0.42, 1.60, 0.35], [-0.18, 1.53, 0.35], k), 31);
    } },
    { tipo: 'PP', en: 'manejar', cuadros: [['b09_p4', 'él dentro del aro', 5.95]], montar(e, camara, t) { // el aro lo encierra a él; la otra mano esconde la botella detrás de la espalda
      const { el, aro, bo } = e; entrar(e, 'noche', [el, aro, bo]); const q = viva(poses(t, EL4), t, { ojos: [6.02] }); const P = PINZA.map((v, i) => v + q.aro[i]); q.pos = [q.pos[0], el.alto, q.pos[2]];
      const k = sube(t, ESCONDE, 0.40); const c = Math.sin(Math.PI * k); const m = (a, b) => camina(a, b, k); /* la palma sale de los dedos: así la botella va de pie en todo el recorrido */ const g = 0.35 + 1.0 * k; const manoD = manoCon(el, 'D', 'botella', m([-0.30, 1.72, -0.02], [-0.385, 1.53, -0.50]).map((v, i) => v + [-0.05, -0.02, 0][i] * c), [Math.sin(g), 0.06, Math.cos(g)], [Math.cos(g), 0, -Math.sin(g)], m([-0.7, -0.8, -0.2], [-1, -0.5, -0.5]));
      posarEl(el, { ...q, punto: P, llaves: aro, mira: [0, 0, 1], encara: 0, manoI: { ...manoCon(el, 'I', 'llaves', P, [-0.80, -0.25, 0.55], [-0.35, -0.80, -0.45], [1, -0.6, 0]), estira: 1.32 }, manoD }); sujetar(el, 'D', bo, 'botella');
      mecerLlaves(aro, t, 5.46, (s) => [poses(s, EL4).aro[0], 0, 0], { tope: 0.06, topeZ: 0.04, escala: 1.6 }); const r = 0.062 * ARO; aro.position.sub(new THREE.Vector3(r * Math.sin(LADO), r * (Math.cos(LADO) - 1), 0).applyQuaternion(aro.quaternion)); // gira por donde lo pellizca
      camara([0.15, 2.044, 1.58 - 0.11 * sube(t, 5.46, 0.42)], [0.15, 2.044, 0], 60);
    } },
  ],
});
