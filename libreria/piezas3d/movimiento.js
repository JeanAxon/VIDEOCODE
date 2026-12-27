// Movimiento reutilizable para escenas 3D: actuar por claves, manos con arco, boca sincronizada, pluma, papel y objetos.
// Todo sale del segundo del beat: ningún valor recuerda el fotograma anterior.
import * as THREE from 'three';
import { POSES_MANO, pielDe } from './mano.js';
import { aV3, V3, lim, mez } from './malla.js';
import { curva, sube, gesto, pulso, mezclar } from './animar.js';
import { escalaDe, escribirCon } from './agarres.js';

const CARA = { ceja: 0, pena: 0, enojo: 0, cejaI: 0, cejaD: 0, abajo: 0, boca: 0, ancho: 0.06, abreBoca: 0, arriba: 0.5, ladeo: 0, linea: 0, dientes: 0, mira: [0, 0], luz: 0.2 };
const caraLlena = ({ abre = 1, abreI = abre, abreD = abre, ...c } = {}) => ({ ...CARA, ...c, abreI, abreD });
const dedosDe = (p) => { const q = typeof p === 'string' || !p ? POSES_MANO[p || 'relajada'] : p; if (!Array.isArray(q)) return q; const [a, b, k] = q; return mezclar(dedosDe(a), dedosDe(b), k); };

/** Una mano a medio camino entre dos poses. `arco` [x, y, z]: cuánto se aparta de la recta a mitad del viaje. */
export function manoEntre(a, b, k, arco = [0, 0, 0]) {
  if (k <= 0) return a; if (k >= 1 && k === 1) return b; const v = Math.sin(Math.PI * lim(k)); const en = mezclar([...aV3(a.en)], [...aV3(b.en)], k).map((q, i) => q + arco[i] * v);
  return { en, dedos: mezclar([...aV3(a.dedos)], [...aV3(b.dedos)], k), palma: mezclar([...aV3(a.palma)], [...aV3(b.palma)], k), codo: mezclar(a.codo || b.codo, b.codo || a.codo, k), estira: mez(a.estira || 1, b.estira || 1, k), pose: mezclar(dedosDe(a.pose), dedosDe(b.pose), lim(k)) };
}

/**
 * Actuación por claves: `inicio` es una pose completa y cada clave [segundo, duración, cambios, { modo, arco }] cambia solo lo que nombra.
 * modo: 'gesto' (se pasa un poco y se asienta), 'suave' (sin pasarse). Las manos se mueven siempre 'suave' salvo que se pida gestoMano.
 */
export function actua(t, inicio, ...claves) {
  let r = { giro: 0, inclina: 0, lado: 0, cabeza: [0, 0, 0], ...inicio, cara: caraLlena(inicio.cara) };
  for (const [a, d, c, { modo = 'gesto', arco } = {}] of claves) {
    if (t <= a) break; const kg = modo === 'gesto' ? gesto(t, a, d, 0.8) : sube(t, a, d); const ks = sube(t, a, d); const n = { ...r };
    for (const q of Object.keys(c)) {
      if (q === 'cara') n.cara = mezclar(r.cara, caraLlena(c.cara), kg);
      else if (q === 'manoI' || q === 'manoD') n[q] = r[q] ? manoEntre(r[q], c[q], modo === 'gestoMano' ? gesto(t, a, d, 0.8) : ks, arco) : c[q];
      else n[q] = mezclar(r[q], c[q], kg);
    }
    r = n;
  }
  return r;
}

/** Cierra los ojos en cada segundo de la lista. */
export const parpadea = (t, r, ...cuando) => { const p = cuando.reduce((m, a) => Math.max(m, pulso(t, a, 0.20)), 0); return p ? { ...r, cara: { ...r.cara, abreI: r.cara.abreI * (1 - p), abreD: r.cara.abreD * (1 - p) } } : r; };

/** Cuánto abre la boca quien dice las palabras de `anclas[beat]` entre `de` y `a`: un golpe por sílaba. */
export function habla(anclas, beat, t, de = 0, a = 99) {
  const fuente = beat ? anclas?.[beat] : anclas;
  for (const p of fuente.palabras) if (p.t0 >= de && p.t0 < a && t >= p.t0 && t < p.t1) { const s = Math.max(1, (p.txt.match(/[aeiouáéíóú]+/gi) || []).length); return Math.abs(Math.sin((Math.PI * s * (t - p.t0)) / (p.t1 - p.t0))); }
  return 0;
}

/** Golpe que se apaga solo: temblor de cámara o de un objeto al chocar. */
export const golpe = (t, a, d = 0.35, hz = 14) => (t < a || t > a + d ? 0 : Math.sin((t - a) * hz * Math.PI * 2) * (1 - (t - a) / d) ** 2);

/** Cámara entre dos poses [pos, mira, fov] desde `a` durante `d` segundos. */
export function camaraEntre(t, a, d, A, B, forma = curva) { const k = forma(lim((t - a) / d)); return mezclar(A, B, k); }

/** La mano que escribe siguiendo una punta `{ x, y, alza }` sobre `e.hoja`. */
export function manoQueEscribe(persona, e, t, punta, como, { antes, llega, luego, sale } = {}) {
  let p = [punta.x, punta.y, 0.002 + 0.022 * punta.alza]; if (antes) p = mezclar(antes, p, sube(t, ...llega)); if (luego) { const k = sube(t, ...sale); p = mezclar(p, luego, k); p[2] += 0.02 * Math.sin(Math.PI * k); }
  return escribirCon(persona, -1, e.pluma, e.hoja.punto(...p), como);
}

/** Un elemento plano sale de una superficie: k = 0 dentro, 1 de pie. */
export function levanta(m, k, vaiven = 0) { const q = lim(k); m.visible = q > 0.001; m.userData.movido = true; m.rotation.order = 'YXZ'; m.rotation.x = -0.16 * (1 - q) + 0.10 * vaiven; m.hundir(1 - q); return m; }
/** Curva de levantarse: despega despacio, llega con impulso, se pasa y se asienta. */
export const deGolpe = (t, a, d = 0.5) => [sube(t, a, d), t < a + d * 0.8 ? 0 : golpe(t, a + d * 0.8, 0.45, 3.2)];
export const parado = (t, m, a, d = 0.5) => levanta(m, ...deGolpe(t, a, d));

/** Mueve un objeto entre posturas [segundo, [x, y, z], [rx, ry, rz], forma]; orden YXZ. forma: 'cae' | 'sube' | 'recta' | 'suave'. */
const FORMA = { cae: (k) => k * k, sube: (k) => 1 - (1 - k) ** 2, recta: (k) => k, suave: curva };
export function recorre(obj, t, claves) {
  let i = 0; while (i < claves.length - 2 && t >= claves[i + 1][0]) i += 1; const [t0, p0, r0] = claves[i]; const [t1, p1, r1, f = 'suave'] = claves[i + 1]; const u = lim((t - t0) / (t1 - t0)); const k = FORMA[f](u); const Q = (r) => (r.isQuaternion ? r.clone() : new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, 'YXZ')));
  obj.position.set(mez(p0[0], p1[0], u), mez(p0[1], p1[1], k), mez(p0[2], p1[2], u)); obj.quaternion.copy(Q(r0).slerp(Q(r1), f === 'cae' ? u : k)); return obj;
}

/** Matriz de una mano ya pensada, para llevar un objeto pegado a ella: `pega(obj, m0, T0, m)` conserva el agarre de `m0`. */
export const marcoMano = (m) => { const Z = aV3(m.dedos).normalize(); const Y = aV3(m.palma).negate(); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); return new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z).setPosition(aV3(m.en)); };
export function pega(obj, m0, T0, m) { const M = marcoMano(m).multiply(marcoMano(m0).invert()).multiply(T0); M.decompose(obj.position, obj.quaternion, V3()); obj.updateMatrixWorld(true); return obj; }

/** Punto del mundo de la yema i (0 índice … 3 meñique) de una mano ya posada. s: 1 izquierda, -1 derecha. */
export function yema(persona, s, m, i, fuera = 0) {
  const { H } = pielDe(dedosDe(m.pose).d, dedosDe(m.pose).p); const D = H.dedos[i]; const q = D.pts[3].clone().addScaledVector(D.pts[3].clone().sub(D.pts[2]).normalize(), fuera); const Z = aV3(m.dedos).normalize(); const Y = aV3(m.palma).negate(); Y.addScaledVector(Z, -Y.dot(Z)).normalize();
  return V3(q.x * (s < 0 ? 1 : -1), q.y, q.z).multiplyScalar(escalaDe(persona)).applyMatrix4(new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z)).add(aV3(m.en));
}
