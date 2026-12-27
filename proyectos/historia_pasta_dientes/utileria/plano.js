// Un plano = lugar + lo que se prepara una vez + lo que pasa en cada fotograma. Los lugares se comparten entre beats.
import * as THREE from 'three';
import { armarBeat } from './montaje.js';
import { palabras, sube, pulso, onda, gesto as rebote } from './animar.js';
import { poses, viva, abrir, golpe } from './accion.js';
import { CARA } from './gestos.js';
import { V3, aV3, lim, mez, suave } from './malla.js';
import { manoCon, AGARRE } from './agarres.js';
import * as L from './lugares.js';
export { sube, pulso, onda, rebote, poses, viva, abrir, golpe, V3, aV3, lim, mez, suave, manoCon };
Object.assign(CARA, {
  dolor: { boca: -0.95, ladeo: 0.35, ancho: 0.104, abreBoca: 0.030, arriba: 0.5, dientes: 1.2, abreI: 0.30, abreD: 0.48, abajo: 0.7, pena: 1.0, enojo: 0.25, ceja: -0.10, mira: [0, -0.10], cabeza: [0.10, 0.10, 0.20] },
  aaa: { boca: -0.10, ancho: 0.086, abreBoca: 0.120, arriba: 0.25, dientes: 0.9, abre: 1.18, ceja: 0.9, pena: 0.9, mira: [0.10, -0.05], cabeza: [-0.14, 0, 0] },
  sonrisa: { boca: 1.2, ancho: 0.125, abreBoca: 0.050, arriba: 0.5, dientes: 1.3, abre: 0.92, abajo: 0.45, ceja: 0.45, mira: [0, 0], cabeza: [-0.04, 0, 0.05] },
  risa: { boca: 1.45, ancho: 0.128, abreBoca: 0.095, arriba: 0.3, dientes: 1.2, abre: 0.22, abajo: 0.9, ceja: 0.7, mira: [0, 0], cabeza: [-0.22, 0, 0.08] },
  asco: { boca: -0.9, ladeo: 0.7, ancho: 0.095, abreBoca: 0.018, dientes: 1, abreI: 0.55, abreD: 0.75, abajo: 0.5, enojo: 0.4, cejaI: 0.5, mira: [0.1, -0.1], cabeza: [0.02, 0.12, -0.10] },
  duda: { boca: -0.25, ladeo: 0.5, ancho: 0.075, aprieta: 0.3, abre: 0.9, cejaI: 0.95, cejaD: -0.15, mira: [0.22, 0.24], cabeza: [-0.06, 0.10, 0.12] },
  acusado: { boca: -0.30, ancho: 0.080, abreBoca: 0.012, abre: 1.15, ceja: 0.75, pena: 0.6, mira: [0, 0], cabeza: [0.02, 0, 0] },
  estornudo: { boca: -0.2, ancho: 0.085, abreBoca: 0.105, dientes: 1.1, abre: 0.02, enojo: 0.4, pena: 0.6, ceja: 0.4, mira: [0, 0], cabeza: [0.26, 0, 0] },
});
export const gesto = (n, mas = {}) => { const { cabeza = [0, 0, 0], ...cara } = CARA[n]; const { cabeza: c2, ...m } = mas; return { cabeza: c2 || cabeza, cara: { ...cara, ...m } }; };

const sitios = new Map(); const sitio = (n) => { if (typeof n !== 'string') return n; if (!sitios.has(n)) sitios.set(n, L[n]()); return sitios.get(n); };
let puesto = null;
/** planos: [tipo, palabra, antes, lugar, preparar(g) => o, cuadro(o, t, cam, w, dt)] · dt: segundos desde el corte. */
export function beat(id, planos, { rotulos = [], ambiente = 0.20 } = {}) {
  const w = palabras(id);
  return armarBeat({ id, ambiente, rotulos: typeof rotulos === 'function' ? rotulos(w) : rotulos, construir: (ctx, { grupo }) => ({ grupo, hechos: [] }),
    planos: planos.map(([tipo, en, antes, lugar, preparar, cuadro, amb], i) => ({ tipo, en, antes, ambiente: amb ?? ambiente, montar(e, camara, t) {
      let h = e.hechos[i]; if (!h) { const s = typeof lugar === 'function' ? lugar() : sitio(lugar); const g = new THREE.Group(); h = e.hechos[i] = { s, g }; h.o = preparar(g, s) || {}; }
      const clave = id + i; if (puesto !== clave || h.s.parent !== e.grupo) { puesto = clave; for (const c of [...e.grupo.children]) c.removeFromParent(); e.grupo.add(h.s, h.g); for (const p of h.o.quien || []) h.g.add(p.grupo); }
      { const N = /^P[PM]$/.test(tipo) ? 92 : 0; const c = window.__VIDEOCODE_CTX__?.camara; if (c) { if (N) c.setViewOffset(720, 1280, 0, -N, 720, 1280); else c.clearViewOffset(); } } const t0 = i ? w(...[].concat(en)) - antes : 0; cuadro(h.o, t, camara, w, t - t0, h.s);
    } })) });
}
/** Cámara que se acerca despacio de A a B. */
export const riel = (cam, k, a, b, fa = 32, fb = fa, giro = 0) => cam(a[0].map((v, i) => mez(v, b[0][i], k)), a[1].map((v, i) => mez(v, b[1][i], k)), mez(fa, fb, k), giro);

const base = (Y, Z) => { const y = Y.clone().normalize(); const z = Z.clone().addScaledVector(y, -Z.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
/** Mano que sujeta algo alargado. punto: dónde agarra; eje: hacia dónde apunta el +Y del objeto. */
export function agarra(p, lado, punto, eje, { dedos = [0.1, 0.75, 0.65], codo = null, tipo = 'cepillo' } = {}) {
  const X = aV3(eje).normalize().multiplyScalar(lado === 'D' ? 1 : -1); const Z = aV3(dedos); Z.addScaledVector(X, -Z.dot(X)).normalize(); const Y = Z.clone().cross(X);
  return manoCon(p, lado, tipo, punto, Z.toArray(), Y.negate().toArray(), codo || [lado === 'D' ? -0.8 : 0.8, -1, 0.1]);
}
/** Coloca el objeto en la mano ya posada, apuntando a `eje` y con su cara hacia `frente`. mango: distancia del centro al agarre. */
export function poner(p, lado, obj, eje, frente, mango = 0, tipo = 'cepillo') { const m = p.brazos[lado === 'I' ? 1 : 0].mano; m.updateWorldMatrix(true, true); const q = m.interior.localToWorld(aV3(AGARRE[tipo].en)); const y = aV3(eje).normalize(); obj.position.copy(q).addScaledVector(y, mango); obj.quaternion.copy(base(y, aV3(frente))); return obj; }
/** Punto de la boca en el mundo para una pose dada. */
export const bocaDe = (p, dz = 0.02) => p.punto([0, -0.250, 0.33 + dz]);
export { base, golpe as sacude };
