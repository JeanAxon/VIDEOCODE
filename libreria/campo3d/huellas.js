// Huellas de las ruedas y rutas: por dónde anda una máquina y la marca que deja. La huella es una cinta pegada al suelo de hoy: baja si se raspa y desaparece donde se cava.
import * as THREE from 'three';
import { materialHuella } from './materiales.js';
import { apoyosDe, rodar } from '../piezas3d/rodar.js';

const PASO = 0.06, CORTE = [-1.45, -1.2, -1.02, -0.8, -0.4, 0, 0.4, 0.8, 1.02, 1.2, 1.45], TACOS = (R) => (R > 0.55 ? 20 : 18);
const az = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * Las cuatro rodadas de una máquina que recorre `en(m)` → { x, z, rumbo } de −atras a `largo` metros.
 * campo: { altura(x, z), tapado(x, z) }. tramo(hasta, filo, tope): se ve lo andado hasta `hasta` y, si algo borra las viejas, lo que queda por delante de `filo` (sitio a lo largo) hasta `tope`.
 */
export function crearRodadas({ ruedas, largo, atras = 0, en, plano, campo, tierra, verdor }) {
  const grupo = new THREE.Group(), mat = materialHuella({ tierra, verdor }), n = Math.max(2, Math.ceil((largo + atras) / PASO)), K = CORTE.length; grupo.name = 'huellas';
  const cintas = [...ruedas].sort((a, b) => b.x - a.x).map((w, orden) => {
    const nv = (n + 1) * K, P = new Float32Array(nv * 3), A = new Float32Array(nv * 4), B = new Float32Array(nv * 4), C = new Float32Array(nv * 3), W = new Float32Array(nv * 4), fijo = new Float32Array(nv * 2), I = [], o = {}, medio = w.ancho / 2; let anda = 0, antes = null;
    for (let j = 0; j <= n; j += 1) {
      const m = -atras + (largo + atras) * j / n, e = en(m), c = Math.cos(e.rumbo), s = Math.sin(e.rumbo), cx = e.x + w.x * c + w.z * s, cz = e.z - w.x * s + w.z * c; if (antes) anda += Math.hypot(cx - antes[0], cz - antes[1]); antes = [cx, cz];
      for (let i = 0; i < K; i += 1) {
        const v = j * K + i, k = CORTE[i], x = cx + k * medio * s, z = cz + k * medio * c, borde = Math.abs(k); plano.punto(x, z, o);
        P[v * 3] = x; P[v * 3 + 2] = z; fijo[v * 2] = m; fijo[v * 2 + 1] = 0.010 + orden * 0.0015 + (borde > 1.1 && borde < 1.3 ? 0.022 * (0.5 + az(j, i)) : borde > 1.3 ? -0.012 : 0); // reborde de tierra apartada a los lados
        A.set([Math.max(o.tierra, borde < 1.1 ? 0.75 : 0.6), o.grava, o.camino, o.concreto], v * 4); B.set([o.fase, 0, o.moja, 0], v * 4); C.set([o.grieta * 0.3, o.tono, o.paso], v * 3); W.set([m, k, anda * TACOS(w.R) / (Math.PI * 2 * w.R), w.x + m], v * 4);
        if (i && j) I.push(v, v - 1, v - K, v - 1, v - K - 1, v - K);
      }
    }
    const g = new THREE.BufferGeometry(); g.setIndex(I); for (const [q, d, k] of [['position', P, 3], ['aSuelo', A, 4], ['aSurco', B, 4], ['aExtra', C, 3], ['aHuella', W, 4]]) g.setAttribute(q, new THREE.BufferAttribute(d, k));
    const h = new THREE.Mesh(g, mat); h.receiveShadow = true; h.frustumCulled = false; h.renderOrder = 1.1 + orden * 0.01; grupo.add(h); return { g, P, W, fijo };
  });
  const api = { grupo,
    /** Vuelve a pegar las cintas al suelo; se llama sola cuando una obra lo cambia. */
    pegar() { for (const { g, P, W, fijo } of cintas) { for (let v = 0; v < fijo.length / 2; v += 1) { const x = P[v * 3], z = P[v * 3 + 2]; P[v * 3 + 1] = campo.altura(x, z) + fijo[v * 2 + 1]; W[v * 4] = campo.tapado(x, z) > 0.05 ? 1e6 : fijo[v * 2]; } g.attributes.position.needsUpdate = g.attributes.aHuella.needsUpdate = true; g.computeVertexNormals(); } return api; },
    tramo(hasta = 0, filo = 1e6, tope = 0) { mat.userData.u.uTramo.value.set(hasta, filo, tope); return api; } };
  campo.alCambiar(api.pegar); return api.pegar();
}

/** Curva suave por varios puntos [x, z], medida en metros. en(m): sitio, rumbo y curva; antes del principio y después del final sigue recta. */
export function medirRuta(puntos, rumbo0 = null, rumbo1 = null) {
  if (!Array.isArray(puntos) || puntos.length < 2) throw new Error('[campo3d] Una ruta pide al menos dos puntos [x, z]');
  const l = puntos.map(([x, z]) => new THREE.Vector3(x, 0, z)); const largo2 = l.map((p, i) => (i ? p.distanceTo(l[i - 1]) : 0)), junto = (p, rumbo, d) => new THREE.Vector3(p.x + Math.cos(rumbo) * d, 0, p.z - Math.sin(rumbo) * d), [ini, fin] = [l[0], l[l.length - 1]];
  if (rumbo1 !== null) l.splice(-1, 0, junto(fin, rumbo1, -largo2.at(-1) * 0.3)); if (rumbo0 !== null) l.splice(1, 0, junto(ini, rumbo0, largo2[1] * 0.3)); // sale y llega con el rumbo de la obra
  const curva = new THREE.CatmullRomCurve3(l, false, 'centripetal'); curva.arcLengthDivisions = 400; const largo = curva.getLength(), n = Math.max(4, Math.ceil(largo / 0.1)), S = curva.getSpacedPoints(n), e = largo / n;
  const enCurva = (m) => { const u = Math.min(n - 1e-6, Math.max(0, m / e)), i = Math.floor(u), k = u - i, [a, b] = [S[i], S[i + 1]], q = m < 0 ? m : m > largo ? m - largo : 0, d = Math.hypot(b.x - a.x, b.z - a.z); return [a.x + (b.x - a.x) * (k + q / d), a.z + (b.z - a.z) * (k + q / d)]; };
  /** El eje de atrás sigue la curva; el centro de la máquina va 0,75 m delante, como en un vehículo de verdad. */
  const EJE = 0.75, en = (m) => { const [x, z] = enCurva(m - EJE), [a, b] = [enCurva(m - EJE - 0.25), enCurva(m - EJE + 0.25)], rumbo = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); return { x: x + EJE * Math.cos(rumbo), z: z - EJE * Math.sin(rumbo), rumbo }; };
  return { largo, en, puntos: Array.from({ length: Math.ceil(largo / 6) + 1 }, (_, i) => enCurva(Math.min(largo, i * 6))) };
}

/** Una máquina que recorre la ruta y deja sus huellas. */
export function crearRuta(R, { plano, campo, tierra, verdor, grupo }) {
  let rodadas = null, hasta = 0; const medidos = new Map(); campo.alCambiar(() => medidos.clear()); // lo que pisa cada rueda, cada 5 cm: se mide una vez
  const apoyo = (maquina) => (m) => { if (!medidos.has(maquina)) medidos.set(maquina, new Map()); const T = medidos.get(maquina), u = m / 0.05, i = Math.floor(u), k = u - i, en = (j) => { if (!T.has(j)) T.set(j, apoyosDe(campo.altura, maquina, R.en(j * 0.05))); return T.get(j); }, [a, b] = [en(i), en(i + 1)]; return a.map((q, j) => q + (b[j] - q) * k); };
  const con = (m) => { if (!rodadas) { rodadas = crearRodadas({ ruedas: m.ruedas, largo: R.largo, en: R.en, plano, campo, tierra, verdor }); grupo.add(rodadas.grupo); } return rodadas; };
  const api = { largo: R.largo, en: R.en,
    /** Pone la máquina a `metros` del principio, sobre el suelo de hoy: cabecea y rebota según lo que pisa, con las ruedas giradas y la huella detrás. `metros`: número, o mejor función segundo → metros con `{ t }`. `estado` es el de `maquina.poner`. */
    andar(maquina, metros, estado = {}, { t = 0, velocidad = 1.2 } = {}) { const tope = (q) => Math.min(R.largo, Math.max(0, q)), m = tope(typeof metros === 'function' ? metros(t) : metros), k = R.en(m + 0.3).rumbo - R.en(m - 0.3).rumbo; const mece = rodar(campo.altura, maquina, R.en, typeof metros === 'function' ? (q) => tope(metros(q)) : m, { t, velocidad, apoyo: apoyo(maquina) }); maquina.poner({ avance: m, mece, direccion: Math.atan(2.15 * Math.atan2(Math.sin(k), Math.cos(k)) / 0.6), ...estado }); con(maquina).tramo(m); hasta = m; return maquina; },
    /** Solo la huella, hasta `metros` (toda si no se dice): para cuando la máquina ya hace otra cosa. */
    marcar(maquina, metros = R.largo) { con(maquina).tramo(metros); hasta = metros; return api; }, get hasta() { return hasta; } };
  return api;
}
