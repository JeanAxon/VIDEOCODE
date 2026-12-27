// Muestra de estilo: temblor en la sala, entrada por la grieta hasta la varilla y la casa que se desarma.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import manifiesto from './proyecto.json';
import { ANCLAS } from './anclasPalabras.js';
import { palabras, actuar, viaje, curva, sube, pulso } from './animar.js';
import { crearRotulos, cargarLetra } from './rotulos.js';
import { V3, lim, mez, suave } from './malla.js';
import { crearSala, COL, ZC, ZM } from './sala.js';
import { crearMacro } from './varilla.js';
import { crearCasa, HEROE } from './casa.js';

const contenedor = document.getElementById('app');
await cargarLetra();
const base = crearEscenaBase({ contenedor, colorFondo: 0x0b0a10, tipoCamara: 'perspectiva', fov: 40, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping; base.renderizador.toneMappingExposure = 1.0;
base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
base.escena.environment = new THREE.PMREMGenerator(base.renderizador).fromScene(new RoomEnvironment(), 0.04).texture;

// los tres mundos se construyen una vez y se comparten entre beats
const mundos = {}; const hacer = { sala: crearSala, macro: crearMacro, casa: crearCasa };
const mundo = (n) => { if (!mundos[n]) { mundos[n] = hacer[n](); mundos[n].visible = false; base.escena.add(mundos[n]); } return mundos[n]; };
const ver = (n, amb) => { mundo(n); for (const k of Object.keys(mundos)) mundos[k].visible = k === n; base.escena.environmentIntensity = amb; return mundos[n]; };

function armar(id, rotulos, pintar) {
  const { duracion } = ANCLAS[id]; const w = palabras(id);
  return componerEscena3D({ id, duracion, atmosfera: null, construir: () => ({}), actualizar(ctx, t) {
    const cam = (pos, obj, fov = 40, giro = 0, sac = 0) => { const c = ctx.camara; const s = (a, b) => sac * (Math.sin(t * 41 + a) * 0.6 + Math.sin(t * 67 + b) * 0.4); c.position.set(pos[0] + s(0, 1), pos[1] + s(2, 5), pos[2]); c.fov = fov; c.near = 0.02; c.far = 120; c.up.set(Math.sin(giro + s(3, 2) * 0.3), Math.cos(giro), 0); c.updateProjectionMatrix(); c.lookAt(obj[0] + s(4, 3) * 1.4, obj[1] + s(1, 7) * 1.4, obj[2]); c.updateMatrixWorld(true); return c; };
    pintar(t, w, cam); crearRotulos(ctx.contenedor).pintar(t, ANCLAS[id].palabras, { id, rotulos: typeof rotulos === 'function' ? rotulos(w) : rotulos, cuenta: 0 }, ctx.camara);
  } });
}

/* ------------------------------------------------------------ 01 · tiembla */
const N0 = [0.0, 0.905, -1.15]; const P0 = [-1.12, 1.27, -1.25];
const NINO = [
  { pos: N0, giro: -0.05, lado: 0.10, cabeza: [-0.12, 0.12, 0.10], pies: [[-0.20, 0.075, -1.10, -0.25], [0.20, 0.075, -1.12, 0.25]], cara: { ceja: 0.9, pena: 0.5, abre: 1.12, mira: [0.10, 0.22], abreBoca: 0.05, ancho: 0.045, boca: -0.3 }, manoI: { loc: true, en: [0.55, 0.42, 0.18], dedos: [0.8, 0.25, 0.4], palma: [0, -1, 0.2], pose: 'abierta', codo: [0.5, -0.8, -0.3] }, manoD: { loc: true, en: [-0.52, 0.36, 0.22], dedos: [-0.8, 0.2, 0.45], palma: [0, -1, 0.2], pose: 'abierta', codo: [-0.5, -0.8, -0.3] } },
  { t: 0.45, d: 0.5, lado: -0.12, cabeza: [-0.10, -0.25, -0.10], cara: { mira: [-0.25, 0.10], abreBoca: 0.035, pena: 0.8 } },
  { t: 1.25, d: 0.45, lado: 0.08, cabeza: [-0.04, 0.30, 0.06], cara: { mira: [0.30, 0.0] } },
  // la pared se abre a su lado: salto hacia su papá
  { t: 2.06, d: 0.28, pos: [-0.06, 0.93, -0.98], giro: 0.10, inclina: -0.08, lado: 0.12, cabeza: [-0.05, 0.42, 0.12], pies: [[-0.26, 0.075, -0.92, -0.1], [0.14, 0.075, -0.98, 0.2]], cara: { ceja: 1.2, pena: 1, abre: 1.2, abajo: 0.2, mira: [0.42, -0.05], abreBoca: 0.13, ancho: 0.075, boca: -0.5, dientes: 0.6 }, manoI: { loc: true, en: [0.42, 0.62, 0.34], dedos: [0.35, 0.9, 0.2], palma: [0.5, 0, 0.9], pose: 'abierta', codo: [0.8, -0.6, 0] }, manoD: { loc: true, en: [-0.16, 0.50, 0.32], dedos: [0.3, 0.9, 0.1], palma: [0, -0.1, -1], pose: 'copa', codo: [-0.9, -0.5, 0] } },
  { t: 2.75, d: 0.5, pos: [-0.02, 0.90, -0.98], lado: 0.05, inclina: 0.03, cabeza: [0.0, 0.34, 0.06], pies: [[-0.22, 0.075, -0.92, -0.1], [0.16, 0.075, -0.96, 0.2]], cara: { abreBoca: 0.05, ancho: 0.06, boca: -0.8, mira: [0.40, -0.02] }, manoI: { loc: true, en: [0.10, 0.36, 0.30], dedos: [-0.75, 0.55, 0.0], palma: [-0.1, 0, -1], pose: 'copa', codo: [0.9, -0.6, 0] }, manoD: { loc: true, en: [-0.12, 0.30, 0.29], dedos: [0.7, 0.6, 0.0], palma: [0.1, 0, -1], pose: 'copa', codo: [-0.9, -0.6, 0] } },
];
const PAPA = [
  { pos: P0, giro: 0.35, inclina: 0.06, lado: 0.08, cabeza: [-0.10, 0.25, 0.04], pies: [[-1.36, 0.095, -1.20, 0.1], [-0.88, 0.095, -1.05, 0.5]], cara: { ceja: 0.8, pena: 0.3, abre: 1.05, mira: [0.15, 0.25], abreBoca: 0.03, ancho: 0.06, boca: -0.3 }, manoI: { loc: true, en: [0.62, 0.42, 0.32], dedos: [0.5, 0.2, 0.85], palma: [0, -1, 0.1], pose: 'abierta', codo: [0.6, -0.7, -0.4] }, manoD: { loc: true, en: [-0.55, 0.30, 0.20], dedos: [-0.7, 0.1, 0.6], palma: [0, -1, 0.1], pose: 'abierta', codo: [-0.6, -0.7, -0.4] } },
  { t: 0.5, d: 0.45, lado: -0.06, cabeza: [0.16, 0.45, -0.05], cara: { mira: [0.30, -0.18], pena: 0.7, ceja: 1 } },
  // se lanza: rodilla al piso, un brazo detrás del niño y el otro por delante
  { t: 2.12, d: 0.62, pos: [-1.05, 0.98, -1.32], giro: 0.42, inclina: 0.10, lado: -0.02, tuerce: 0.20, cabeza: [0.08, 0.14, -0.04], pies: [[-1.15, 0.10, -1.95, 0.4, 0.9], [-0.62, 0.095, -0.72, 0.45]], rodillas: [[0.2, -0.8, 1], [0.35, 0.5, 1]], cara: { ceja: 0.4, pena: 0.5, enojo: 0.35, abre: 0.98, mira: [0.42, -0.02], abreBoca: 0.045, ancho: 0.075, boca: -0.6, dientes: 0.8 }, manoI: { en: [-0.02, 1.36, -1.38], dedos: [0.95, 0.1, 0.12], palma: [0, 0, 1], pose: 'copa', codo: [0.2, -0.3, -1], estira: 1.12 }, manoD: { en: [-0.42, 1.20, -0.56], dedos: [0.95, 0.12, 0.05], palma: [0.05, 0, -1], pose: 'copa', codo: [-0.7, -0.7, 0.4], estira: 1.1 } },
  { t: 3.4, d: 0.5, cabeza: [0.12, 0.10, -0.08] },
];
function sala01(t) {
  const g = ver('sala', 0.27); g.poner(t); const tr = (a) => 0.018 * Math.sin(t * 38 + a) * Math.exp(-t * 0.22);
  actuar(g.nino, t, NINO, { parpadea: [1.62, 4.6], fase: 0.2, luego: (r) => ({ ...r, lado: r.lado + tr(0), cabeza: [r.cabeza[0] + tr(1), r.cabeza[1], r.cabeza[2] + tr(2) * 1.4] }) });
  actuar(g.papa, t, PAPA, { parpadea: [0.95], fase: 0.6, luego: (r) => ({ ...r, lado: r.lado + tr(3) * 0.8, cabeza: [r.cabeza[0] + tr(4) * 0.8, r.cabeza[1], r.cabeza[2]] }) });
  const v = { ventana: [-0.5, 1, 0.8], reflejo: 1.2 }; g.nino.brilloOjos(v); g.papa.brilloOjos(v); return g;
}
const b01 = armar('beat_01', (w) => [{ texto: 'SE ABRIÓ|TU PARED', y: 150, px: 78, de: w('abre'), a: 4.3 }], (t, w, cam) => {
  sala01(t); const temblor = 0.030 * Math.exp(-t * 0.35) + 0.060 * pulso(t, 1.98, 0.6);
  const [p, q, f] = viaje(t, [[0, [0.0, 1.5, 6.2], [-0.32, 2.05, -1.2], 40], [1.9, [-0.05, 1.6, 5.6], [-0.22, 2.0, -1.2], 40], [2.7, [-0.10, 1.75, 4.1], [-0.24, 1.78, -1.3], 40], [4.0, [-0.05, 1.85, 3.3], [-0.26, 1.84, -1.3], 40], [4.95, [1.10, 1.25, 2.9], [1.15, 1.25, -2.4], 40], [ANCLAS.beat_01.duracion, [1.30, 1.2, 2.1], [1.14, 1.45, -2.4], 40]]); cam(p, q, f, 0.03 * Math.sin(t * 1.3) * Math.exp(-t * 0.3), temblor);
});

/* ------------------------------------------------------------ 02 · por la grieta hasta la varilla */
const b02 = armar('beat_02', (w) => [{ texto: 'ADENTRO|HAY ÓXIDO', y: 150, px: 78, de: w('varilla'), a: 5.8 }], (t, w, cam) => {
  const T1 = ANCLAS.beat_01.duracion; const tE = w('metes') + 0.5; // instante en que la cámara cruza el borde
  if (t < tE) {
    const g = sala01(T1 + t); g.poner(T1 + t, t); const gx = g.columna.centro(3.55) + 0.005; const cae = lim((t - 1.45) / (tE - 1.45)); const k = cae * cae * (2 - cae);
    const sg = lim((t - 0.1) / 1.35); const py = mez(2.35, 3.75, curva(sg)); const A = [mez(1.30, 1.5, sg), mez(1.2, 2.5, curva(sg)), mez(2.1, 0.5, sg)]; const B = [mez(1.14, 1.24, sg), mez(1.45, py, curva(sg * 1.2)), ZC]; const F = [gx, 3.55, ZC + 0.05]; cam(A.map((v, i) => mez(v, F[i], k)), [mez(B[0], gx, lim(k * 2.2)), mez(B[1], 3.55, lim(k * 2.2)), ZC - 0.4], 40, 0.10 * k, 0.012 * (1 - k)); return;
  }
  const m = ver('macro', 0.10); const u = t - tE; const lleg = w('varilla') - 0.15 - tE; const luz = mez(0.25, 1, suave(u / 0.7));
  const [p, q, f] = viaje(u, [[-0.45, [0.24, 0.15, 10.2], [0.05, 0.05, 5.5], 46], [lleg * 0.55, [0.0, 0.05, 5.4], [0.0, 0.0, 0], 46], [lleg, [-0.35, -0.10, 3.7], [0.0, 0.0, -0.1], 42], [3.6, [0.55, 0.12, 2.95], [0.0, 0.0, -0.15], 40]]);
  const c = cam(p, q, f, 0.10 * (1 - suave(u / lleg)), 0.004); m.poner({ intensidad: luz, tapas: 1, conCanada: true, camara: c });
});

/* ------------------------------------------------------------ 04 · la casa se desarma */
const b04 = armar('beat_04', (w) => [{ texto: 'LA CASA|SE DESARMA', y: 150, px: 74, de: w('desarma') - 0.1, a: w('dejar') }, { texto: 'LA COLUMNA', y: 122, px: 74, de: w('columna'), a: w('infló') - 0.1 }, { texto: 'EL ÓXIDO|INFLA', y: 150, px: 78, de: w('infló'), a: 7.2 }], (t, w, cam) => {
  const tM = w('infló') - 0.02;
  if (t < tM) {
    const g = ver('casa', 0.35); g.poner(t - 0.22, w('dejar') - 0.27); const [hx, , hz] = HEROE;
    const [p, q, f] = viaje(t, [[-0.2, [13.4, 6.2, 23.2], [-0.35, 2.3, 0], 38], [w('dejar'), [14.4, 6.6, 23.8], [-0.1, 2.8, 0], 38], [w('sola') + 0.15, [hx + 3.6, 2.6, hz + 6.6], [hx, 2.5, hz], 38], [tM + 0.1, [hx + 0.75, 2.25, hz + 1.30], [hx + 0.10, 2.2, hz], 38]]); cam(p, q, f, 0, 0); return;
  }
  const m = ver('macro', 0.10); const u = t - tM; const tB = w('reventó') + 0.12 - tM; const inf = suave(u / tB); const k = u < tB ? 0 : 1 - (1 - lim((u - tB) / 0.75)) ** 2; const tie = u < tB ? inf ** 1.5 : 0;
  const [p, q, f] = viaje(u, [[0, [0.9, 0.3, 4.6], [0, 0, 0], 40], [tB, [0.45, 0.1, 3.7], [0, 0, 0], 40], [tB + 0.35, [0.3, 0.05, 4.2], [0, 0, 0], 40], [3.3, [-0.45, 0.0, 3.1], [0, 0, -0.1], 40]]); const c = cam(p, q, f, 0, 0.012 * tie + 0.07 * pulso(u, tB - 0.03, 0.45)); m.poner({ camara: c, intensidad: 1, tapas: k, tiembla: tie, infla: inf, conCanada: false, polvo: u - tB });
});

void COL; void ZM; void V3; void sube;
for (const n of ['sala', 'macro', 'casa']) mundo(n);
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([b01, b02, b04], manifiesto), { fpsPorDefecto: 30 });
