// Muestra en Estudio 3D: el gancho contado desde la emoción, con la cámara a la altura del niño.
// Reutiliza las personas de policoria_dos_pupilas; aquí solo cambian ropa, pelo y ojos.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { crearPersona } from '@proyectos/policoria_dos_pupilas/utileria/persona.js';
import { actuar, viaje, sube, gesto } from '@proyectos/policoria_dos_pupilas/utileria/animar.js';
import { luces } from '@proyectos/policoria_dos_pupilas/utileria/lugares.js';
import { cargarLetra, crearRotulos } from '@proyectos/policoria_dos_pupilas/utileria/rotulos.js';
import { caja, bola, cilindro, mate, paño, madera, lienzo } from '@proyectos/policoria_dos_pupilas/utileria/malla.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
await cargarLetra();
const base = crearEscenaBase({ contenedor, colorFondo: 0x8fd0ee, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 0.78;
base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
base.escena.environment = new THREE.PMREMGenerator(base.renderizador).fromScene(new RoomEnvironment(), 0.04).texture;
base.escena.environmentIntensity = 0.4;

const { id, duracion } = manifiesto.beats[0];
const { palabras } = anclas[id];
const w = (txt) => palabras.find((p) => p.txt.replace(/[.,]/g, '') === txt).t0;
const CREES = w('crees') - 0.05, MESSI = w('Messi') - 0.05, MUCHO = w('mucho') - 0.05, UNO = w('uno'), SESENTA = w('sesenta');

/** Niño con uniforme liso, sin escudos. `escala` agranda el cuerpo entero. */
function nino({ camiseta, pantalon, pelo, escala = 1, x = 0, z = 0, tono = 1 }) {
  const p = crearPersona('nino', { ropa: 'casa' }).tono(tono);
  const tela = paño(camiseta), corto = paño(pantalon), zapato = paño('#2b3350');
  const viejaManga = p.brazos[0].manga.material, viejoCorto = p.piernas[0].muslo.material;
  p.grupo.traverse((o) => {
    if (!o.isMesh) return;
    if (o.geometry.type === 'LatheGeometry' || o.material === viejaManga) o.material = tela;
    else if (o.material === viejoCorto) o.material = corto;
  });
  for (const m of p.piernas) m.pie.material = zapato;
  p.ojos[0].ceja.children[0].material.color.set(pelo);
  // Este personaje viene de un caso con dos pupilas: aquí los dos ojos son normales.
  for (const o of p.ojos) { o.globo.pupilas = (k) => { const r = 0.44 * (1 - 0.5 * k); o.globo.u.uP1.value.set(0, 0, r, 0); o.globo.u.uP2.value.set(0, 0, r, 0); }; }
  const marco = new THREE.Group(); marco.scale.setScalar(escala); marco.position.set(x, 0, z); marco.add(p.grupo);
  p.marco = marco; p.posar();
  return p;
}

function cancha() {
  const g = new THREE.Group();
  g.add(caja(60, 0.1, 60, paño('#5fae54', { rx: 60, ry: 60 }), 0, -0.05, -10, 0.01));
  const cal = mate('#f7f5ef');
  g.add(caja(60, 0.012, 0.12, cal, 0, 0.004, -2.6, 0.004));
  for (const x of [-2.6, 2.6]) g.add(cilindro(0.07, 0.07, 3.4, cal, x, 1.7, -7));
  g.add(caja(5.34, 0.14, 0.14, cal, 0, 3.4, -7, 0.06));
  for (let i = 1; i < 13; i += 1) g.add(caja(0.018, 3.4, 0.018, cal, -2.6 + i * 0.4, 1.7, -7.6, 0.005));
  for (let i = 1; i < 9; i += 1) g.add(caja(5.2, 0.018, 0.018, cal, 0, i * 0.4, -7.6, 0.005));
  const hoja = [paño('#3f8f4c'), paño('#57a85a')], tronco = madera('#8a5a38');
  [[-7, -14, 1.5], [-3.6, -17, 1.8], [0.4, -19, 1.6], [4, -16, 1.9], [7.4, -14, 1.5]].forEach(([x, z, e], i) => {
    g.add(cilindro(0.2 * e, 0.28 * e, 2 * e, tronco, x, e, z));
    [[0, 2.7, 0, 1.15], [-0.75, 2.3, 0.2, 0.85], [0.8, 2.4, 0.1, 0.9]].forEach(([a, b, c, r], k) => g.add(bola(r * e, hoja[(i + k) % 2], x + a * e, b * e, z + c * e)));
  });
  return g;
}

function cuartoDeMedir() {
  const g = new THREE.Group();
  g.add(caja(14, 8, 0.1, mate('#e9b872', { roughness: 0.92 }), 0, 4, -0.75, 0.01), caja(14, 0.24, 0.08, mate('#f7f1e4'), 0, 0.12, -0.68, 0.02), caja(14, 0.1, 12, madera('#a9713f', 5, 5), 0, -0.05, 4, 0.01));
  // Regla: 1,8 unidades = 1 metro, igual para el niño, la sombra y la marca.
  const papel = lienzo(128, 1440, (c) => { c.fillStyle = '#fff6df'; c.fillRect(0, 0, 128, 1440); c.fillStyle = '#2b2430'; for (let cm = 5; cm < 180; cm += 5) c.fillRect(0, 1440 - cm * 8 - 3, cm % 10 ? 40 : 76, 6); });
  g.add(caja(0.34, 3.3, 0.05, madera('#8a5a38'), -1.02, 1.63, -0.67, 0.02));
  const tira = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 3.24), new THREE.MeshBasicMaterial({ map: papel })); tira.position.set(-1.02, 1.62, -0.63); g.add(tira);
  return g;
}

/** Sombra de adulto pegada a la pared: un cuerpo entero de un solo tono, aplastado. */
function sombraAdulta() {
  const p = crearPersona('papa'); const tono = new THREE.MeshBasicMaterial({ color: '#8f6236' });
  for (const m of p.piernas) m.sombra.removeFromParent();
  p.posar();
  p.grupo.traverse((o) => { if (o.isMesh) { o.material = tono; o.castShadow = false; o.receiveShadow = false; } });
  const marco = new THREE.Group(); marco.add(p.grupo); marco.position.set(0.86, 0, -0.66);
  return marco;
}

const ALTO_NINO = 0.935;
const gancho = componerEscena3D({
  id, duracion, atmosfera: null,
  construir(ctx, { grupo }) {
    const fuera = new THREE.Group(), dentro = new THREE.Group(); grupo.add(fuera, dentro);
    luces(fuera, { sol: 2.5, relleno: 0.25, area: 6, hacia: [0, 1, 0] }); fuera.add(cancha());
    const rojo = { camiseta: '#e2512f', pantalon: '#f4f1ea' };
    const hijo = nino({ ...rojo, pelo: '#6b3f22', escala: 0.76, z: 0.75 });
    const altos = [nino({ ...rojo, pelo: '#1f1512', escala: 1.28, x: -0.98, z: -0.2, tono: 0.8 }), nino({ ...rojo, pelo: '#b98235', escala: 1.24, x: 0.98, z: -0.2 })];
    const papa = crearPersona('papa').tono(1.15); fuera.add(hijo.marco, ...altos.map((a) => a.marco), papa.grupo);
    const pelota = bola(0.2, mate('#fbfaf5', { roughness: 0.4 }), 0.72, 0.2, 1.0); fuera.add(pelota);
    for (const [a, b] of [[0, 0.3], [1.25, 0.1], [2.5, 0.4], [3.8, 0.1], [5, 0.35], [0.6, 1.1], [2.4, 1.2], [4.4, 1.15]]) { const d = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); pelota.add(bola(0.062, mate('#23202b'), d.x * 0.15, d.y * 0.15, d.z * 0.15)); }
    luces(dentro, { sol: 2.4, relleno: 0.5, area: 4, desde: [-2.2, 4.6, 5] }); dentro.add(cuartoDeMedir());
    const leo = nino({ camiseta: '#7cc4ea', pantalon: '#2b3350', pelo: '#3f2416', x: -0.28, z: -0.12 }); dentro.add(leo.marco);
    const sombra = sombraAdulta(); dentro.add(sombra);
    const marca = caja(1, 0.05, 0.04, new THREE.MeshBasicMaterial({ color: '#e2512f' }), 0, 2.88, -0.6, 0.015); dentro.add(marca);
    return { fuera, dentro, hijo, altos, papa, leo, sombra, marca, pelota };
  },
  actualizar(ctx, t, p, { elementos: e }) {
    const cam = ([pos, obj, fov]) => { const c = ctx.camara; c.position.set(...pos); c.fov = fov; c.near = 0.05; c.far = 90; c.up.set(0, 1, 0); c.updateProjectionMatrix(); c.lookAt(...obj); c.updateMatrixWorld(true); };
    e.fuera.visible = t < MESSI; e.dentro.visible = !e.fuera.visible;
    ctx.escena.background = new THREE.Color(e.fuera.visible ? '#8fd0ee' : '#e9b872');
    if (t < CREES) {
      e.papa.grupo.visible = false; e.pelota.visible = true; e.hijo.marco.position.set(0, 0, 0.75);
      e.altos.forEach((a, i) => { a.marco.visible = true; const s = i ? 1 : -1; actuar(a, t, [{ pos: [0, ALTO_NINO, 0], giro: -s * 0.25, cabeza: [0.1, -s * 0.1, 0], cara: { boca: 0.5, abre: 0.9, mira: [0, 0] } }, { t: 0.1, d: 0.4, inclina: 0.1, cabeza: [0.36, -s * 0.42, 0], cara: { boca: 0.7, abre: 0.85, mira: [-s * 0.25, -0.3] } }], { parpadea: [1.3 + i * 0.3], fase: i * 0.4 }); });
      actuar(e.hijo, t, [{ pos: [0, ALTO_NINO, 0], cabeza: [0, 0, 0], cara: { boca: 0, pena: 0.4, abre: 1 } }, { t: 0.1, d: 0.4, cabeza: [-0.12, -0.28, 0], cara: { boca: -0.5, pena: 0.9, ceja: 0.4, mira: [-0.3, 0.3] } }], { parpadea: [1.7] });
      cam(viaje(t, [[0, [0, 0.85, 9.2], [0, 1.45, 0], 34], [CREES, [0, 0.8, 8], [0, 1.45, 0], 34]]));
    } else if (t < MESSI) {
      e.altos.forEach((a) => { a.marco.visible = false; }); e.pelota.visible = false; e.papa.grupo.visible = true;
      e.hijo.marco.position.set(1.0, 0, -2.2);
      actuar(e.hijo, t, [{ pos: [0, ALTO_NINO, 0], giro: -0.2, cabeza: [0.3, 0, 0], cara: { boca: -0.5, pena: 0.9, mira: [0, -0.3] } }]);
      actuar(e.papa, t, [{ pos: [-0.3, e.papa.alto, 1.4], giro: 0.25, cabeza: [0.04, 0.2, 0], cara: { boca: -0.3, pena: 0.7, ceja: 0.2, abre: 0.9, mira: [0.3, 0] } }, { t: w('no') - 0.1, d: 0.4, cabeza: [0.16, 0.02, 0.05], cara: { boca: -0.7, pena: 1, abre: 0.75, mira: [0.1, -0.25] } }], { parpadea: [2.95] });
      cam(viaje(t, [[CREES, [0.1, 2.55, 6.3], [0.08, 2.2, 1.4], 34], [MESSI, [0.1, 2.55, 5.9], [0.06, 2.22, 1.4], 34]]));
    } else {
      const crece = sube(t, MUCHO, SESENTA - MUCHO - 0.05), k = 0.72 + (2.88 / 3.06 - 0.72) * crece;
      e.sombra.visible = t >= MUCHO; e.sombra.scale.set(k, k, 0.012);
      const m = gesto(t, UNO - 0.05, 0.3); e.marca.visible = m > 0.01; e.marca.scale.x = Math.max(0.01, 2.55 * m); e.marca.position.x = -1.2 + 1.275 * m;
      actuar(e.leo, t, [{ pos: [0, ALTO_NINO, 0], cabeza: [0, 0, 0], cara: { boca: 0.1, abre: 1, mira: [0, 0] } }, { t: MESSI + 0.2, d: 0.4, cabeza: [-0.12, -0.25, 0.02], cara: { boca: 0.15, ceja: 0.4, mira: [-0.3, 0.25] } }, { t: MUCHO, d: 0.35, cabeza: [-0.16, 0.4, 0], cara: { boca: -0.3, pena: 0.7, ceja: 0.5, mira: [0.35, 0.3] } }], { parpadea: [4.95] });
      cam(t < MUCHO ? viaje(t, [[MESSI, [0.5, 1.5, 6.6], [-0.35, 1.3, 0], 34], [MUCHO, [0.35, 1.5, 6], [-0.35, 1.35, 0], 34]]) : viaje(t, [[MUCHO, [0, 1.2, 8.2], [0.05, 1.6, 0], 34], [duracion, [0, 1.2, 8.7], [0.05, 1.65, 0], 34]]));
    }
    crearRotulos(ctx.contenedor).pintar(t, palabras, { id: `${id}_3d`, rotulos: [{ texto: '1,60 m', de: SESENTA - 0.05, y: 215, px: 120 }] }, ctx.camara);
  },
});

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
