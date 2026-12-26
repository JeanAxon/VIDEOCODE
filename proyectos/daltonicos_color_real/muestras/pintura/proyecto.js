// Muestra «Pintura en 3D»: dos discos del mismo verde giran y por detrás cada uno enseña otra mezcla.
// Los dos frentes usan LA MISMA textura (ilustración); la diferencia va con letra, forma y palabra.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { viaje, sube, gesto } from '@proyectos/policoria_dos_pupilas/utileria/animar.js';
import { luces } from '@proyectos/policoria_dos_pupilas/utileria/lugares.js';
import { cargarLetra, crearRotulos } from '@proyectos/policoria_dos_pupilas/utileria/rotulos.js';
import { caja, cilindro, mate, madera, metal, lienzo } from '@proyectos/policoria_dos_pupilas/utileria/malla.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
await cargarLetra();
const base = crearEscenaBase({ contenedor, colorFondo: 0xe9c9a0, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 0.85;
base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
base.escena.environment = new THREE.PMREMGenerator(base.renderizador).fromScene(new RoomEnvironment(), 0.04).texture;
base.escena.environmentIntensity = 0.45;

const { id, duracion } = manifiesto.beats[0];
const { palabras } = anclas[id];
const w = (txt) => palabras.find((p) => p.txt.replace(/[.,]/g, '') === txt).t0;
const R = 0.57, ALTO_A = 1.98, ALTO_B = 1.18;

const azar = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
/** Brochazos cruzados sobre un color base. */
function pinceladas(c, ancho, alto, tonos, semilla = 1) {
  c.fillStyle = tonos[0]; c.fillRect(0, 0, ancho, alto); c.lineCap = 'round';
  for (let i = 0; i < 260; i += 1) {
    const x = azar(i + semilla) * ancho, y = azar(i * 3 + semilla) * alto, l = 60 + azar(i * 7) * 150, a = -0.35 + azar(i * 5) * 0.3;
    c.strokeStyle = tonos[1 + (i % (tonos.length - 1))]; c.globalAlpha = 0.28; c.lineWidth = 3 + azar(i * 11) * 9;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + Math.sin(a) * l - 6, x + l, y + Math.sin(a) * l); c.stroke();
  }
  c.globalAlpha = 1;
}
const FRENTE = lienzo(1024, 1024, (c, a, h) => pinceladas(c, a, h, ['#7f9a44', '#8daa50', '#728c3b', '#87a24a']));
const RELIEVE = lienzo(1024, 1024, (c, a, h) => pinceladas(c, a, h, ['#808080', '#d8d8d8', '#303030', '#b0b0b0']));
RELIEVE.colorSpace = THREE.NoColorSpace;

/** Reverso: cartón crudo con las dos pinturas de la receta y su letra. A = círculos, B = rombos. */
const reverso = (letra) => lienzo(1024, 1024, (c) => {
  pinceladas(c, 1024, 1024, ['#f1e4c8', '#f7edd8', '#e6d5b3'], 9);
  const [am, az] = letra === 'A' ? ['#f6c832', '#3b74dc'] : ['#e39a1c', '#23479c'];
  const forma = (x, y, r, color) => {
    c.save(); c.translate(x, y); c.fillStyle = color; c.beginPath();
    if (letra === 'A') c.arc(0, 0, r, 0, 7); else { c.rotate(Math.PI / 4); c.roundRect(-r * 0.84, -r * 0.84, r * 1.68, r * 1.68, 22); }
    c.fill(); c.clip(); c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.globalAlpha = 0.16;
    for (let i = -6; i < 7; i += 1) { c.lineWidth = 8 + 8 * azar(i + 20); c.beginPath(); c.moveTo(-r * 1.4, i * 34); c.lineTo(r * 1.4, i * 34 - 26); c.stroke(); }
    c.restore();
  };
  forma(318, 650, 158, am); forma(706, 650, 158, az);
  c.fillStyle = '#2a2230'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '800 330px SoraVideo'; c.fillText(letra, 512, 290);
  c.font = '800 150px SoraVideo'; c.fillText('+', 512, 645);
});

function disco(letra) {
  const g = new THREE.Group(), gira = new THREE.Group(); g.add(gira);
  const frente = mate('#ffffff', { map: FRENTE, bumpMap: RELIEVE, bumpScale: 1.6, roughness: 1, specularIntensity: 0.12 }), dorso = mate('#ffffff', { map: reverso(letra), roughness: 1, specularIntensity: 0.12 });
  const canto = cilindro(R, R, 0.07, mate('#d9b98a', { roughness: 0.8 }));
  canto.geometry = new THREE.CylinderGeometry(R, R, 0.07, 96); canto.rotation.x = Math.PI / 2; gira.add(canto);
  const cara = (mat, z, ry) => { const m = new THREE.Mesh(new THREE.CircleGeometry(R - 0.012, 96), mat); m.position.z = z; m.rotation.y = ry; m.receiveShadow = true; gira.add(m); };
  cara(frente, 0.0365, 0); cara(dorso, -0.0365, Math.PI);
  g.userData.gira = gira; return g;
}
/** Varilla con base redonda: el disco gira sobre ella. */
function soporte(alto) {
  const g = new THREE.Group(), m = madera('#8a5a38'), h = alto - R + 0.02;
  g.add(cilindro(0.032, 0.032, h, m, 0, h / 2, 0), cilindro(0.27, 0.3, 0.09, m, 0, 0.045, 0), cilindro(0.06, 0.08, 0.08, metal(), 0, 0.12, 0));
  return g;
}
function bote(x, z, color, r = 0.24, h = 0.42, etiqueta = '#f7f1e4') {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(cilindro(r, r, h, metal(), 0, h / 2, 0), cilindro(r * 1.01, r * 1.01, h * 0.6, mate(etiqueta, { roughness: 0.8 }), 0, h * 0.48, 0), cilindro(r * 1.05, r * 1.05, 0.03, metal(), 0, h, 0), cilindro(r * 0.93, r * 0.93, 0.012, mate(color, { roughness: 0.25, clearcoat: 0.6 }), 0, h + 0.014, 0));
  return g;
}
function pincel(x, y, z, rz, color) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = rz;
  g.add(cilindro(0.022, 0.03, 0.8, mate('#c9622f', { roughness: 0.4 }), 0, 0.4, 0), cilindro(0.036, 0.03, 0.12, metal(), 0, 0.85, 0), cilindro(0.012, 0.045, 0.2, mate(color, { roughness: 0.7 }), 0, 1.0, 0));
  return g;
}

const gancho = componerEscena3D({
  id, duracion, atmosfera: null,
  construir(ctx, { grupo }) {
    luces(grupo, { sol: 2.6, relleno: 0.35, area: 3.4, desde: [-2.6, 4.6, 4.4], hacia: [0, 1.4, 0], contra: 0.9 });
    grupo.add(caja(14, 9, 0.1, mate('#e6bf93', { roughness: 0.95 }), 0, 3, -1.7, 0.01), caja(9, 0.16, 3.6, madera('#b07a4a', 4, 3), 0, -0.08, 0, 0.03));
    // Repisa del taller, alta y al fondo: dice dónde estamos sin competir.
    grupo.add(caja(3.6, 0.07, 0.42, madera('#8a5a38', 3, 1), 0, 3.02, -1.44, 0.02));
    [[-1.0, '#f0b62a'], [-0.42, '#2f62c4'], [0.2, '#f4efe2'], [0.8, '#d9822b']].forEach(([x, c]) => { const b = bote(x, -1.42, c, 0.2, 0.34, c); b.position.y = 3.055; grupo.add(b); });
    grupo.add(bote(-0.86, 0.35, '#f0b62a'), bote(0.98, -0.55, '#2f62c4'));
    grupo.add(cilindro(0.15, 0.13, 0.36, mate('#f4efe2', { roughness: 0.35 }), -0.92, 0.18, -0.75), pincel(-0.95, 0.12, -0.75, 0.14, '#2f62c4'), pincel(-0.9, 0.12, -0.72, -0.12, '#f0b62a'));
    const a = disco('A'), b = disco('B');
    a.position.y = ALTO_A; b.position.y = ALTO_B;
    const ga = new THREE.Group(), gb = new THREE.Group(); ga.add(a, soporte(ALTO_A)); gb.add(b, soporte(ALTO_B)); grupo.add(ga, gb);
    return { a, b, ga, gb };
  },
  actualizar(ctx, t, p, { elementos: e }) {
    ctx.escena.background = new THREE.Color('#e6bf93');
    const junta = gesto(t, w('jurarías'), 0.8, 0.4) - gesto(t, w('Un') - 0.05, 0.6, 0.4);
    e.ga.position.set(-0.4 + 0.22 * junta, 0, -0.3); e.gb.position.set(0.4 - 0.22 * junta, 0, 0.12);
    const ladeo = -0.3 * (1 - sube(t, 0, 1.1)); // los dos a la vez: así la luz les da igual
    e.a.userData.gira.rotation.y = ladeo+ Math.PI * gesto(t, w('daltónico') + 0.1, 0.7, 0.7);
    e.b.userData.gira.rotation.y = ladeo + Math.PI * gesto(t, w('verlos') - 0.12, 0.7, 0.7);
    const [pos, obj, fov] = viaje(t, [[0, [-0.9, 1.9, 7.6], [0, 1.34, 0], 34], [w('mismo'), [0, 1.65, 6.4], [0, 1.27, 0], 34], [w('verlos'), [0.45, 1.6, 6.9], [0, 1.27, 0], 34], [duracion, [0, 1.6, 6.5], [0, 1.27, 0], 34]]);
    const c = ctx.camara; c.position.set(...pos); c.fov = fov; c.near = 0.05; c.far = 60; c.up.set(0, 1, 0); c.updateProjectionMatrix(); c.lookAt(...obj); c.updateMatrixWorld(true);
    crearRotulos(ctx.contenedor).pintar(t, palabras, { id: `${id}_3d`, rotulos: [
      { texto: '¿IGUALES?', de: w('son'), a: w('Un'), y: 128, px: 80, fondo: '#1d1210' },
      { texto: 'MEZCLA A', de: w('puede'), en: [-0.4, ALTO_A + R, -0.3], dy: -30, px: 44, fondo: '#1d1210' },
      { texto: 'MEZCLA B', de: w('distintos'), en: [0.4, ALTO_B + R, 0.12], dx: 62, dy: -34, px: 44, fondo: '#1d1210' },
    ] }, c);
  },
});

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
