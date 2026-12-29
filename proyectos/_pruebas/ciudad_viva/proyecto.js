// Muestra de 10 s: ella cruza la calle con su perro, él la espera en la esquina con los demás animales, y la cámara sube y descubre la ciudad.
import * as THREE from 'three';
import { crearAmbienteCiudad, crearCiudad, crearEstela } from '@libreria/ciudad3d/index.js';
import { crearPersona } from '@libreria/piezas3d/persona.js';
import { andar, vida } from '@libreria/piezas3d/andar.js';
import { crearCarro } from '@libreria/piezas3d/carro.js';
import { crearHelicoptero } from '@libreria/piezas3d/helicoptero.js';
import { crearAnimal } from '@libreria/piezas3d/naturaleza/index.js';
import { crearAcabado } from '../../../.agents/skills/vc-directo/base/web/luz.js';

// La página se abre primero y se construye después: así no se agota el tiempo de carga.
setTimeout(async () => {
const reloj = [performance.now()], marca = (n) => { const a = performance.now(); (window.__TIEMPOS__ ??= {})[n] = Math.round(a - reloj[0]); reloj[0] = a; };
const DUR = 10, k = window.devicePixelRatio, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(k); R.setSize(720, 1280); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; document.getElementById('app').appendChild(R.domElement);
const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 720 / 1280, 0.3, 12000), ciudad = crearCiudad({ semilla: 4, libre: [[78, -6.2, 128, 6.2], [78, 5, 90, 10]] }), amb = crearAmbienteCiudad(escena, R, { acabado: true }), A = crearAcabado(R, 720 * k, 1280 * k); escena.add(ciudad.grupo); amb.hora('atardecer', ciudad);
marca('ciudad'); const actores = new THREE.Group(); escena.add(actores);
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => { const q = lim(x); return q * q * (3 - 2 * q); }, tramo = (t, a, b) => suave((t - a) / (b - a)), mez = (a, b, q) => a + (b - a) * q;
const ACERA = 0.16, X = 81.4, piso = (z) => ACERA * suave((Math.abs(z) - 5.86) / 0.24);

/* ---------- personas: 1,66 m ella y 1,74 m él */
const persona = (tipo, alto) => { const p = crearPersona(tipo, { cabeza: 'cine' }); p.grupo.updateMatrixWorld(true); const caja = new THREE.Box3().setFromObject(p.cabeza); p.grupo.scale.setScalar(alto / caja.max.y); actores.add(p.grupo); return p; };
const ella = persona('ella', 1.66), el = persona('el', 1.75), amiga = persona('amiga', 1.64), vecino = persona('vecino', 1.72);
const bordillos = [-1, 1].map((s) => new THREE.Mesh(new THREE.BoxGeometry(50, ACERA, 4)).translateX(104).translateY(ACERA / 2).translateZ(s * 8)); bordillos.forEach((b) => b.updateMatrixWorld(true));

marca('personas');
/* ---------- animales */
const animal = (e, o, x, z, giro) => { const a = crearAnimal(e, { detalle: 'medio', ...o }); a.grupo.position.set(x, ACERA, z); a.grupo.rotation.y = giro; actores.add(a.grupo); return a; };
const perro = animal('perro', { raza: 'dorado' }, X, 0, 0), gato = animal('gato', { raza: 'naranja', semilla: 2 }, 81.7, 8.4, -2.75), conejo = animal('conejo', { raza: 'blanco', semilla: 3 }, 80.4, 8.0, -2.9), zorro = animal('zorro', { semilla: 4 }, 83.35, 6.75, -2.5), oso = animal('oso', { raza: 'pardo', detalle: 'lejos', semilla: 5 }, 84.9, 7.55, -2.3);

marca('animales');
/* ---------- carros y helicóptero */
const carro = (tipo, color, x, z, giro) => { const c = crearCarro({ tipo, color, entorno: 'atardecer' }); c.grupo.position.set(x, 0, z); c.grupo.rotation.y = giro; actores.add(c.grupo); return c; };
const rojo = carro('deportivo', '#c0161c', 86.6, -1.9, Math.PI), azul = carro('sedan', '#27508c', 92.6, -1.9, Math.PI), verde = carro('suv', '#2c4a3e', 98.8, -1.9, Math.PI);
for (const [t, c, x, z, g] of [['suv', '#d8d4c8', 95.5, 4.8, 0], ['sedan', '#8f2f26', 101.4, 4.8, 0], ['sedan', '#d9a53a', 90.4, -4.85, Math.PI], ['suv', '#40566b', 96.6, -4.85, Math.PI], ['sedan', '#c9ccce', 109, 4.8, 0], ['deportivo', '#e0b010', 110, -4.85, Math.PI]]) carro(t, c, x, z, g).poner({});
const heli = crearHelicoptero({ color: '#b3171d' }); actores.add(heli.grupo);

marca('vehiculos');
/* ---------- correa: cuelga de la mano al cuello */
const correa = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#7a1f1f', roughness: 0.7 })); correa.castShadow = true; correa.frustumCulled = false; actores.add(correa);
const collar = new THREE.Mesh(new THREE.TorusGeometry(1, 0.13, 10, 40), correa.material); actores.add(collar);
const ponerCorrea = () => {
  const a = ella.enMano('D', [0, -0.02, 0.085]), n = perro.huesos.cuello.getWorldPosition(new THREE.Vector3()), c = perro.cabezaEn(), b = n.clone().lerp(c, 0.45), eje = c.clone().sub(n).normalize();
  collar.position.copy(b); collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), eje); collar.scale.setScalar(0.098);
  const m = a.clone().lerp(b, 0.55); m.y -= 0.16; correa.position.set(0, 0, 0); correa.geometry.dispose(); correa.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 40, 0.0075, 8);
};

const RUTA = { de: [X, -4.7], a: [X, 6.75], ritmo: 1.75, t0: -0.6, suelo: bordillos, brazoD: false, giro0: 0, giro1: 0.5 };
const alegre = (n = 1) => ({ boca: 0.9 * n, ceja: 0.3 * n, abajo: 0.35 * n, mira: [0, 0] });
/** Personas y animales: recolocarlos cuesta 0,6 s, así que se hace una vez por fotograma. */
let puestos = null, base = [];
function cuerpos(t) {
  if (puestos === t) return; puestos = t;
  // ella y el perro
  const a = andar(ella, t, RUTA), va = a.anda, zE = a.pos[2], saluda = tramo(t, 2.8, 3.4) * (1 - tramo(t, 6.0, 6.7));
  a.manoD = { loc: true, en: [-0.30, 0.17 + 0.012 * Math.sin(t * 9), 0.27], dedos: [0.05, -0.35, 1], palma: [1, 0, 0], pose: 'puño', codo: [-0.7, -0.3, -1] };
  a.cabeza = [a.cabeza[0] - 0.02, a.cabeza[1] + 0.16 * tramo(t, 1.6, 2.6), a.cabeza[2]]; a.cara = alegre(0.55 + 0.45 * tramo(t, 1.8, 2.6)); a.piso = null; ella.posar(vida(a, t, { semilla: 1, fuerza: 1 - va, escala: ella.grupo.scale.y }));
  const zP = Math.min(zE + 0.42, 6.62), quieto = tramo(t, a.fin - 0.5, a.fin + 0.5); const pd = piso(zP + 0.24), pt = piso(zP - 0.24); perro.grupo.position.set(X - 0.62, (pd + pt) / 2, zP); perro.grupo.rotation.set(-Math.atan2(pd - pt, 0.48), 0.35 * quieto, 0, 'YXZ');
  perro.poner(t, { avance: zP + 5, trote: 0.25 * (1 - quieto), sentado: quieto, gesto: 'alegre', cola: 0.9, mira: [mez(-24, 25, quieto), mez(4, 22, quieto)] }); actores.updateMatrixWorld(true); ponerCorrea(); base = [ella.grupo, perro.grupo, correa, collar].map((g) => [g, g.position.z, g === ella.grupo ? 1 : 1 - quieto]);
  // él espera y saluda
  const e = el.grupo.scale.y, G = Math.PI + 0.35 + 0.4 * tramo(t, 5, 7), P = [82.55, 7.95], pie = (s) => [P[0] + Math.cos(G) * s * 0.1, ACERA + el.ficha.tobillo * e, P[1] - Math.sin(G) * s * 0.1, G + s * 0.16];
  const q = { pos: [P[0], ACERA + el.alto * e - 0.012, P[1]], giro: G, inclina: 0.02, lado: 0, tuerce: 0, cabeza: [0.05, -0.08, 0.05 * saluda], pies: [pie(-1), pie(1)], piso: null, cara: alegre(), manoI: { loc: true, en: [0.40, -0.02, 0.09], dedos: [0.05, -1, 0.15], palma: [-1, 0, 0.1], pose: 'relajada' } };
  const w = Math.sin(t * 8.5) * 0.09 * saluda; q.manoD = { loc: true, en: [mez(-0.40, -0.47 + w, saluda), mez(-0.02, 1.13, saluda), mez(0.09, 0.22, saluda)], dedos: [mez(-0.05, w * 3.2, saluda), mez(-1, 1, saluda), 0.12], palma: [mez(1, 0, saluda), 0, mez(0.1, 1, saluda)], pose: saluda > 0.4 ? 'abierta' : 'relajada', codo: [-0.9, -0.5, -0.4] };
  el.posar(vida(q, t, { semilla: 2, escala: e }));
  // dos vecinos pasean por la otra acera
  const pasea = (p, de, a2, ritmo, s) => { const m = andar(p, t, { de, a: a2, ritmo, t0: -3, piso: ACERA }); m.cara = alegre(0.5); m.piso = null; p.posar(m); };
  pasea(amiga, [104, -7.98], [80, -7.98], 1.15); pasea(vecino, [86, -8.55], [112, -8.55], 1.2);
  // los que esperan con él
  const sigue = (b) => { const d = Math.atan2(X - b.grupo.position.x, zE - b.grupo.position.z); let r = d - b.grupo.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); return lim(r * 57.3, -50, 50); };
  gato.poner(t, { sentado: 1, mira: [sigue(gato), 14], gesto: 'tierno', cola: 0.3 }); conejo.poner(t, { mira: [sigue(conejo), 8], orejas: Math.sin(t * 1.3), gesto: 'sorpresa', fuerzaGesto: 0.5 }); zorro.poner(t, { sentado: 1, mira: [sigue(zorro), 10], gesto: 'alegre', cola: 0.5 }); oso.poner(t, { sentado: 1, mira: [sigue(oso), 0], gesto: 'alegre', fuerzaGesto: 0.8 });
}
/** Carros y helicóptero: baratos, se mueven en cada instante del desenfoque. */
function vehiculos(t) {
  // los carros esperan a que la calle quede libre y arrancan en orden
  const sale = (t0) => { const x = Math.max(0, t - t0); return 1.5 * x * x; }; for (const [c, x, t0] of [[rojo, 86.6, 5.6], [azul, 92.6, 6.3], [verde, 98.8, 7]]) { const d = sale(t0); c.grupo.position.x = x - d; c.poner({ avance: d, faros: 1, frenos: t < t0 - 0.1 ? 1 : 0 }); }
  const h = (t - 6) / 4; heli.grupo.position.set(230 - 126 * h, 36 - 22 * h, -1 + 3 * h); heli.grupo.rotation.set(0, Math.PI + 0.12, 0); heli.grupo.rotateZ(-0.12); heli.grupo.rotateX(-0.06); heli.poner({ rotor: t * 34, velocidad: 1, luces: 1, enTierra: false });
}
const via = (l) => new THREE.CatmullRomCurve3(l.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), tiempos = [0, 2.4, 4.5, 6.8, 10];
const ojos = [[77.5, 1.05, 0], [77.0, 1.15, 0], [75.2, 1.5, 2.6], [74.2, 1.8, 3.1], [62, 8.6, 1.8]], miras = [[81.2, 0.88, 0], [81.3, 0.92, 0], [81.8, 1.05, 5.0], [82.3, 1.15, 7.0], [88, 4.6, 6.0]];
// Al principio la cámara va con ella; luego la suelta y se queda con la esquina.
const pasos = Array.from({ length: DUR * 30 + 3 }, (_, f) => andar(ella, (f - 1) / 30, RUTA).pos[2]), zElla = (t) => { const f = lim(t * 30 + 1, 0, pasos.length - 1.001), i = Math.floor(f); return mez(pasos[i], pasos[i + 1], f - i); };
const sigueLa = (p, t, dz) => { const w = 1 - tramo(t, 3.8, 6.6); p[2] = mez(p[2], zElla(t) + dz, w); return p; };
/** Pasa por cada clave a su hora con velocidad continua (Hermite). */
const clave = (L, t) => { let i = 0; while (i < tiempos.length - 2 && t > tiempos[i + 1]) i += 1; const d = tiempos[i + 1] - tiempos[i], u = lim((t - tiempos[i]) / d), v = (j) => (j <= 0 || j >= L.length - 1 ? [0, 0, 0] : L[j].map((_, n) => (L[j + 1][n] - L[j - 1][n]) / (tiempos[j + 1] - tiempos[j - 1]))), a = v(i), b = v(i + 1), u2 = u * u, u3 = u2 * u; return L[i].map((p, n) => (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * d * a[n] + (3 * u2 - 2 * u3) * L[i + 1][n] + (u3 - u2) * d * b[n]); };
ciudad.toma(ojos.map(([x, y]) => [x, y, 1]));
const dibujar = async (t) => {
  cuerpos(Math.round(t * 30) / 30); vehiculos(t); cam.position.set(...sigueLa(clave(ojos, t), t, 1.9)); cam.lookAt(...sigueLa(clave(miras, t), t, 0.45)); amb.seguir(cam, { alcance: 62, t }); ciudad.ver(cam, amb.sol).actualizar(t);
  const va = zElla(t) - zElla(Math.round(t * 30) / 30); for (const [g, z, k2] of base) g.position.z = z + va * k2; // ella y el perro avanzan también dentro del fotograma: seguidos por la cámara se ven nítidos
  await A.dibujar(escena, cam, { sol: amb.sol, hemi: amb.hemi, lugar: { clave: 'cruce', centro: [80, 3, 2], soloLugar: () => { actores.visible = false; return () => { actores.visible = true; }; } }, radio: 0.55, contactoK: 0.9, separa: 0.5, rebote: 0.55, desde: 1e6 });
};
window.__TIMELINE_INFO__ = { idProyecto: '_pruebas/ciudad_viva', fpsPorDefecto: 30, duracionTotal: DUR, beats: [{ id: 'beat_01', inicio: 0, fin: DUR, duracion: DUR }] };
const estela = crearEstela(R, cam, { muestras: 8 }); window.__MUESTRA__ = { R, escena, cam, dibujar, ciudad, ella, el, perro, actores };
window.irAFrame = (f, fps) => estela.dibujar(f / fps, fps, dibujar);
for (let i = 0; i <= 5; i += 1) { puestos = i * 2; await dibujar(i * 2); } // recorre el camino para que la ciudad ya esté construida
puestos = null; await dibujar(0); marca('primeros dibujos');
window.__VIDEOCODE_LISTO__ = true;
}, 0);
