// Piezas de las partes 15 a 18: charola con el pollo sin lavar, llave de paso, agua que cae a la tarja, refri visto por dentro y bacterias de las manos.
import * as THREE from 'three';
import { crearAgua } from './agua.js';
import { crearBacteria } from './bacteria.js';
import { acero, MESON, TARJA } from './cocina_casa.js';
import { PUESTA } from './gancho.js';
import { muñecaEn, POSES } from './manos.js';
import { crearRefri } from './refri.js';
import { crearEspumaJabon } from './_reuso/piezas_directo/utileria/efectos.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z); const UP = V(0, 1, 0);
export const FONDO = MESON - TARJA.hondo * 1.0; // piso de la tarja
export const giraY = (v, g) => V(...v).applyAxisAngle(UP, g).toArray();
/** Mano con la palma hacia arriba que sostiene algo: `punto` es la base de lo que carga. */
export const debajo = (p, s, punto, dedos, codo) => ({ en: muñecaEn(p, s, punto, [0, -0.0225, 0.075], dedos, [0, 1, 0]), dedos, palma: [0, 1, 0], pose: POSES.plana, codo });
/** Mano con la palma sobre la cubierta. */
export const enMesa = (x, z, dedos = [0, 0, 1], codo = [0, -0.4, -0.7]) => ({ en: [x, MESON + 0.034, z], dedos, palma: [0, -1, 0], pose: 'apoyada', codo });

export const CHAROLA = { w: 0.74, d: 0.52, piso: 0.010 };
/** Charola de peltre crema con filo rojo y el pollo crudo encima. Largo en X; `grupo` se apoya en y = 0. */
export function crearPolloEnCharola(C, escala = 0.44) {
  const { w, d } = CHAROLA; const N = 120; const aro = (a, b) => Array.from({ length: N }, (_, i) => { const t = (i / N) * Math.PI * 2; const c = Math.cos(t); const s = Math.sin(t); const k = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** -0.2; return [(a / 2) * c * k, (b / 2) * s * k]; });
  const aros = [[0, 0.0], [0.86, 0.0], [0.93, 0.010], [0.975, 0.038], [1, 0.046], [0.985, 0.052], [0.955, 0.042], [0.90, 0.016], [0.84, 0.010], [0, 0.010]]; const pos = []; const ind = []; aros.forEach(([k, y]) => aro(Math.max(0.002, w - (1 - k) * d), Math.max(0.002, d * k)).forEach(([x, z]) => pos.push(k ? x : x * 0.01, y, z)));
  for (let j = 0; j < aros.length - 1; j += 1) for (let i = 0; i < N; i += 1) { const a = j * N + i; const b = j * N + ((i + 1) % N); ind.push(a, b, a + N, b, b + N, a + N); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
  const grupo = new THREE.Group(); const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#fbf3e0', roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.12, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; const filo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(aro(w, d).map(([x, z]) => V(x, 0.048, z)), true), 240, 0.0075, 10, true), new THREE.MeshPhysicalMaterial({ color: '#c8372a', roughness: 0.3, clearcoat: 0.8 })); filo.castShadow = true; grupo.add(m, filo);
  const pollo = C.pollo.malla.clone(); pollo.scale.setScalar(escala); pollo.position.set(-0.01, CHAROLA.piso + 0.306 * escala, 0); grupo.add(pollo); return { grupo, pollo };
}
/** `giro`: cuánto se voltea el pollo dentro de su charola. */
export const polloEnCharola = (C, giro = 0) => { const q = C.tener('polloCharola', () => crearPolloEnCharola(C)); q.pollo.rotation.y = giro; return q; };

/** Llave de paso de cruz, junto a la tarja (en las partes 1 a 4 la tapa la tabla). `girar(a)` en radianes. */
export const PASO = V(0.32, MESON, 0.40); export const ALTO_PASO = 0.122;
export function crearPaso() {
  const mat = acero(); mat.roughness = 0.18; const grupo = new THREE.Group(); const c = (r1, r2, h, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 40), mat); m.position.y = y; m.castShadow = m.receiveShadow = true; return m; }; grupo.add(c(0.026, 0.042, 0.022, 0.011), c(0.016, 0.018, 0.075, 0.055)); const cruz = new THREE.Group(); cruz.position.y = 0.098; cruz.scale.setScalar(1.3); grupo.add(cruz);
  for (const a of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.0135, 0.092, 10, 24), mat); b.rotation.set(0, a, Math.PI / 2, 'YXZ'); b.castShadow = true; cruz.add(b); } const cen = new THREE.Mesh(new THREE.SphereGeometry(0.024, 28, 20), mat); cen.scale.y = 0.8; cruz.add(cen); grupo.position.copy(PASO); return { grupo, girar(a) { cruz.rotation.y = a; } };
}
export const paso = (C) => C.tener('paso', crearPaso);
/** Mano que agarra la cruz por arriba, girada `a` con ella. */
export const enPaso = (p, s, a, codo = [s * 0.7, -0.3, -0.5]) => { const dedos = giraY([-s * 0.25, -0.22, 0.95], a); const palma = giraY([0, -0.97, -0.22], a); return { en: muñecaEn(p, s, [PASO.x, PASO.y + ALTO_PASO, PASO.z], [0, -0.0225, 0.078], dedos, palma), dedos, palma, pose: { d: [[0.55, 0.75, 0.45, 0.10], [0.55, 0.78, 0.45, 0.02], [0.58, 0.80, 0.45, -0.06], [0.62, 0.82, 0.46, -0.15]], p: POSES.sobre.p }, codo }; };

/** Chorro que cae libre hasta el piso de la tarja, sin pollo debajo: `mover(t, caudal)`. */
export function aguaLibre(C) {
  return C.tener('aguaLibre', () => { const g = new THREE.Group(); const y = FONDO + 0.004; const suelo = { grupo: g, tocar: (o) => ({ local: V(o.x, y, o.z), punto: V(o.x, y, o.z), normal: V(0, 1, 0) }), escurrir: () => [] }; return crearAgua({ pollo: suelo, boca: V(...PUESTA.boca), fondo: FONDO - 0.02, dentro: () => false }); });
}

/** Refri propio de la parte 15: sin la repisa de arriba, para que desde dentro se vean las caras. */
export function crearRefriPorDentro() { const r = crearRefri(); for (const o of r.grupo.children) if (!o.isLight && o.position.y > 2.3 && o.position.y < 2.7) o.visible = false; r.fondo.visible = false; r.grupo.position.set(1.35, 0, -2.0); return r; }

/** Bacterias que traen las manos después de tocar el pollo crudo: `poner(lista)` con [{punto, normal, mira, k}]. */
export function crearBichitos(n, largo = 0.045) { const grupo = new THREE.Group(); const bs = Array.from({ length: n }, (_, i) => { const b = crearBacteria({ largo: largo * [1, 0.85, 1.1][i % 3], semilla: 50 + i, brillo: 0.8 }); grupo.add(b.grupo); return b; }); return { grupo, bs, poner(lista, t) { bs.forEach((b, i) => { const q = lista[i]; b.grupo.visible = Boolean(q) && q.k > 0.02; if (!b.grupo.visible) return; b.apoyar(q.punto, q.normal, q.mira); b.grupo.scale.setScalar(q.k); b.mover(t); }); } }; }

/** Espuma vista de cerca: burbuja más suave y sin el encaje suelto de la orilla, que en el aire parece migaja. */
export function tersa(e, orilla = 0.009, relieve = 0.6) { const m = e.material; const antes = m.onBeforeCompile; const clave = m.customProgramCacheKey(); m.onBeforeCompile = (s) => { antes(s); s.fragmentShader = s.fragmentShader.replace('vQ.y < .0004', `vQ.y < ${orilla.toFixed(4)}`).replace('+ 1.05 * (vec3(0.', `+ ${relieve.toFixed(2)} * (vec3(0.`); }; m.customProgramCacheKey = () => `${clave}_tersa_${orilla}_${relieve}`; return e; }
/** Espuma de verdad sobre dos manos que se frotan: un montón encima, ladeado hacia la cámara, y otro que cuelga por delante. `poner(k, t)`. */
export function espumaEnManos(semilla = 0) { const arriba = tersa(crearEspumaJabon({ ancho: 0.29, fondo: 0.26, alto: 0.090, semilla: 3 + semilla * 5, grano: 4.6, sombra: '#cfe2ec' })); const frente = tersa(crearEspumaJabon({ ancho: 0.19, fondo: 0.15, alto: 0.055, semilla: 9 + semilla * 5, grano: 4.6, sombra: '#cfe2ec' })); arriba.grupo.position.set(0, 0.030, -0.01); arriba.grupo.rotation.x = 0.42; frente.grupo.position.set(semilla ? 0.035 : -0.035, -0.005, 0.085); frente.grupo.rotation.x = 1.05; const grupo = new THREE.Group(); grupo.add(arriba.grupo, frente.grupo); return { grupo, poner(k, t) { grupo.visible = k > 0.01; const nace = [0.05 * Math.sin(t * 7), 0.03 * Math.cos(t * 7)]; arriba.poner(t, Math.max(0.01, k), { nace }); const q = Math.max(0, k * 1.4 - 0.4); frente.grupo.visible = q > 0.02; if (q > 0.02) frente.poner(t + 3, q, { nace: [0, 0] }); } }; }
