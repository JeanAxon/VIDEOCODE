// El gancho en una sola toma: la suegra lava el pollo, la nuera le dice que no y una bacteria ya está en la ensalada.
import * as THREE from 'three';
import { crearAdulta as crear, ESTATURA } from './persona.js';
import { amoldar, superficie } from './contacto.js';
import { crearAgua } from './agua.js';
import { conIndice, escalaDe } from './_reuso/estatura_hijos_pareja/utileria/agarres.js';
import { crearPolloCrudo } from './pollo_crudo.js';
import { crearBacteria } from './bacteria.js';
import { crearEnsalada } from './ensalada.js';
import { crearCocina, crearLlave, crearLuces, crearReflejos, MESON, TARJA } from './cocina_casa.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z); const lim = (x) => Math.min(1, Math.max(0, x)); const al = (i) => { const v = Math.sin(i * 12.9898 + 0.3) * 43758.5453; return v - Math.floor(v); };
const sube = (t, a, d) => { const k = lim((t - a) / d); return k * k * k * (k * (k * 6 - 15) + 10); };
const mezclar = (a, b, k) => (typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => mezclar(v, b[i], k)) : Object.fromEntries(Object.keys(a).map((q) => [q, q in b ? mezclar(a[q], b[q], k) : a[q]])));
const CARA = { arruga: 0, rubor: 0, ceja: 0, pena: 0, enojo: 0, cejaI: 0, cejaD: 0, abre: 1, abajo: 0, boca: 0, ancho: 0.06, abreBoca: 0, arriba: 0.5, ladeo: 0, dientes: 0, mira: [0, 0], luz: 0.2 };
export { ESTATURA };

/** Dónde está cada cosa. Mandan estos números: cámara, manos y agua salen de aquí. */
export const PUESTA = { pollo: [-0.15, 1.725, 0.60], giroPollo: [0.42, -0.62, 0.10], escalaPollo: 0.53, boca: [-0.18, 2.095, 0.58], ensalada: [0.40, MESON + 0.045, 0.50], camara: { pos: [0.02, 2.78, 3.10], mira: [0.02, 1.88, 0.20], fov: 42 } };
const SOSTIENE = { d: [[0.30, 0.46, 0.34, 0.10], [0.30, 0.48, 0.34, 0.02], [0.32, 0.50, 0.34, -0.05], [0.38, 0.52, 0.34, -0.14]], p: [[0.78, -0.42, 0.46], [0.42, -0.42, 0.80]] };

export function crearGancho({ renderizador }) {
  const grupo = new THREE.Group(); const reflejos = renderizador ? crearReflejos(renderizador) : null; const cocina = crearCocina(); const luces = crearLuces(); const llave = crearLlave({ base: [-0.52, 1.15], boca: PUESTA.boca, palancaVisible: false }); grupo.add(cocina, luces, llave); const camara0 = V(...PUESTA.camara.pos);
  const suegra = crear('suegra', 'vestido'); const nuera = crear('nuera', 'camisa'); grupo.add(suegra.grupo, nuera.grupo);
  const pollo = crearPolloCrudo({ escala: PUESTA.escalaPollo }); pollo.grupo.position.set(...PUESTA.pollo); pollo.grupo.rotation.set(...PUESTA.giroPollo); grupo.add(pollo.grupo); pollo.grupo.updateMatrixWorld(true);
  const ensalada = crearEnsalada({ R: 0.19 }); ensalada.grupo.position.set(...PUESTA.ensalada); const tabla = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.045, 64), new THREE.MeshPhysicalMaterial({ color: '#a9672f', roughness: 0.6 })); tabla.position.set(PUESTA.ensalada[0], MESON + 0.0225, PUESTA.ensalada[2]); tabla.castShadow = tabla.receiveShadow = true; grupo.add(tabla, ensalada.grupo); ensalada.grupo.updateMatrixWorld(true);

  /* bacterias: se colocan por dónde se ven, lanzando un rayo desde la cámara */
  const bichos = []; const c = V(...PUESTA.pollo); const f = c.clone().sub(camara0).normalize(); const der = f.clone().cross(V(0, 1, 0)).normalize(); const arr = der.clone().cross(f);
  const SITIOS = [[-0.17, 0.08, 1.1], [-0.05, 0.115, 0.9], [0.055, 0.075, 1.15], [-0.10, 0.02, 1.2], [0.02, -0.01, 0.95], [-0.205, -0.015, 0.9], [0.12, 0.005, 1.0], [-0.03, -0.075, 1.1], [0.09, -0.085, 0.9], [-0.13, -0.075, 0.85], [0.19, -0.05, 0.95], [-0.24, 0.045, 0.8]];
  SITIOS.forEach(([x, y, e], i) => { const o = c.clone().addScaledVector(der, x * 1.06).addScaledVector(arr, y * 1.06); const r = pollo.tocar(camara0, o.sub(camara0).normalize()); if (!r) return; const b = crearBacteria({ largo: 0.066 * e, semilla: i }); const giro = der.clone().multiplyScalar(Math.sin(i * 2.3) * 0.9).addScaledVector(arr, -0.8).addScaledVector(f, -0.6); b.apoyar(r.punto, r.normal, giro); grupo.add(b.grupo); bichos.push(b); });
  // la única que ya está en la lechuga
  const rayo = new THREE.Raycaster(); const en = V(PUESTA.ensalada[0] - 0.02, PUESTA.ensalada[1] + 0.225, PUESTA.ensalada[2] - 0.01); rayo.set(camara0, en.clone().sub(camara0).normalize()); const toca = rayo.intersectObjects(ensalada.hojas, false)[0]; const sola = crearBacteria({ largo: 0.122, semilla: 20, brillo: 1.1 }); const n = toca ? toca.face.normal.clone().transformDirection(toca.object.matrixWorld) : V(0, 1, 0); if (n.dot(f) > 0) n.negate(); n.lerp(V(0, 1, 0), 0.55).normalize(); sola.apoyar(toca ? toca.point : en, n, V(-0.35, 0, 1)); grupo.add(sola.grupo); bichos.push(sola);

  /* agua: vive en agua.js */
  const agua = crearAgua({ pollo, boca: V(...PUESTA.boca), fondo: MESON - TARJA.hondo * 0.97, dentro: (x, z) => Math.abs(x - TARJA.x) < TARJA.w * 0.44 && Math.abs(z - TARJA.z) < TARJA.d * 0.44 }); grupo.add(agua.grupo);

  /* actuación */
  const P = PUESTA.pollo; const T = { no: 3.0, giro: 3.5, ensalada: 6.6 };
  // su mano izquierda llega por arriba y agarra el muslo: dedos hacia la cámara, completos
  /* medido: palma y yemas siguen la curva entre la pechuga y el muslo; al tallar se vuelve a asentar */ const TALLA = { en: [0.055, 1.883, 0.515], dedos: [-0.165, 0.36, 0.918], palma: [-0.66, -0.732, 0.169], codo: [0.9, -0.5, -0.2], pose: { d: [[0.8, 0.12, 0.07, 0.13], [0.85, 0.08, 0.05, 0.03], [0.7, 0.25, 0.15, -0.07], [0.5, 0.25, 0.15, -0.19]], p: [[0.84, -0.30, 0.42], [0.62, -0.46, 0.62]] } };
  const piel = superficie([pollo.grupo]); const agarra = (dx = 0, dz = 0) => amoldar(suegra, 1, { ...TALLA, en: [TALLA.en[0] + dx, TALLA.en[1], TALLA.en[2] + dz] }, piel); const agarraArriba = agarra();
  const SUEGRA = { pos: [-0.36, suegra.alto * suegra.grupo.scale.y + 0.045, -0.05], giro: 0.16, inclina: 0.09, cabeza: [0.00, 0.24, 0.08], cara: { ...CARA, arruga: 0.6, rubor: 0.4, enojo: 0.85, ceja: -0.55, boca: -0.45, ancho: 0.084, abre: 0.84, abajo: 0.25, abreBoca: 0.092, dientes: 1, arriba: 0.45, mira: [0.52, 0.10] },
    manoD: { en: [P[0] - 0.366, P[1] - 0.090, P[2] - 0.192], dedos: [0.42, -0.10, 0.90], palma: [0.86, 0.36, -0.36], pose: SOSTIENE, codo: [-0.7, -0.9, -0.1] }, manoI: agarraArriba };
  const DEDO = [-0.72, -0.36, 0.55]; const PALMA = [-0.36, -0.92, -0.10]; // su izquierda cruza y señala el pollo por encima de la ensalada
  const NUERA = { pos: [0.40, nuera.alto * nuera.grupo.scale.y, -0.30], giro: -0.22, inclina: 0.05, cabeza: [0.04, -0.20, -0.09], cara: { ...CARA, enojo: 0.55, ceja: 0.45, pena: 0.10, boca: -0.50, ancho: 0.074, abre: 1.0, abreBoca: 0.105, dientes: 1, arriba: 0.45, mira: [-0.50, -0.06] },
    manoI: { en: conIndice([0.260, 1.965, 0.44], DEDO, PALMA, { escala: escalaDe(nuera), lado: -1 }).toArray(), dedos: DEDO, palma: PALMA, pose: 'uno', codo: [0.9, -0.8, 0.0] }, manoD: { en: [0.24, MESON + 0.07, 0.08], dedos: [-0.2, -0.1, 1], palma: [0, -1, 0], pose: 'apoyada', codo: [-0.5, -0.4, -0.7] } };
  const suegraFin = { cabeza: [0.10, 0.34, 0.02], cara: { ...CARA, ceja: 0.85, pena: 0.35, boca: -0.25, ancho: 0.046, abre: 1.08, abreBoca: 0.070, dientes: 0, mira: [0.34, -0.34] } }; const nueraFin = { cabeza: [0.34, -0.06, 0.04], cara: { ...CARA, ceja: 1.0, pena: 0.45, boca: -0.30, ancho: 0.046, abre: 1.10, abreBoca: 0.075, dientes: 0, mira: [0.02, -0.40] } };
  const camara = (t, cam) => { const a = PUESTA.camara; const k = sube(t, 0, 3.4) * 0.35; const z = sube(t, T.giro, 1.5); const pos = V(...a.pos).lerp(V(0.05, 2.76, 3.00), k).lerp(V(0.10, 2.74, 2.94), z); const m = V(...a.mira).lerp(V(0.07, 1.92, 0.22), z); cam.fov = a.fov; cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(m); cam.updateProjectionMatrix(); return pos.distanceTo(V(0, 1.95, 0.35)); };
  const poner = (t) => {
    const k = sube(t, 5.6, 0.5); const voz = Math.abs(Math.sin(t * 9.5)); const s = { ...SUEGRA, ...mezclar({ cabeza: SUEGRA.cabeza, cara: SUEGRA.cara }, suegraFin, k) }; const n = { ...NUERA, ...mezclar({ cabeza: NUERA.cabeza, cara: NUERA.cara }, nueraFin, k) };
    s.cara = { ...s.cara, abreBoca: s.cara.abreBoca * (t < 2 ? 0.55 + 0.45 * Math.cos(t * 9) ** 2 : 1) }; n.cara = { ...n.cara, abreBoca: n.cara.abreBoca * (t >= 2 && t < 3.5 ? 0.45 + 0.55 * voz : 1) }; s.cabeza = [s.cabeza[0], s.cabeza[1] + 0.03 * Math.sin(t * 5), s.cabeza[2]]; n.cabeza = [n.cabeza[0], n.cabeza[1] + 0.07 * Math.sin(t * 11) * sube(t, 2.4, 0.3) * (1 - sube(t, 3.4, 0.3)), n.cabeza[2]];
    suegra.posar(s); nuera.posar(n); suegra.brilloOjos({ luz: 1, ventana: [-0.5, 0.9, 0.9], reflejo: 0.9 }); nuera.brilloOjos({ luz: 1, ventana: [-0.5, 0.9, 0.9], reflejo: 0.9 }); bichos.forEach((b) => b.mover(t)); agua.mover(t);
  };
  return { grupo, reflejos, enLechuga: Boolean(toca), suegra, nuera, pollo, ensalada, tabla, agua, bichos, sola, cocina, luces, llave, SUEGRA, NUERA, agarra, poner, camara };
}
