// Muestra en Estudio 3D con rótulos 2D: camina hacia la línea → la bota a un paso → los mil → la duda → la copa que crece.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { crearPersona } from './utileria/persona.js';
import { caminar, palabras, sube, gesto } from './utileria/animar.js';
import { cargarLetra, crearRotulos } from './utileria/rotulos.js';
import { crearEstadio, crearMil, crearCopa, crearBalon } from './utileria/estadio.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
await cargarLetra();
const base = crearEscenaBase({ contenedor, colorFondo: 0x0a1030, tipoCamara: 'perspectiva', fov: 40, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping; base.renderizador.toneMappingExposure = 1.05;
base.renderizador.shadowMap.enabled = true; base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
base.escena.environment = new THREE.PMREMGenerator(base.renderizador).fromScene(new RoomEnvironment(), 0.04).texture; base.escena.environmentIntensity = 0.24;
base.escena.background = new THREE.Color('#0c1438'); base.escena.fog = new THREE.Fog('#141d4a', 24, 62);

const { id, duracion } = manifiesto.beats[0]; const w = palabras(id);
const T = { paso: w('paso') - 0.04, mil: w('mil') - 0.04, quiza: w('quizá') - 0.04, todavia: w('todavía') - 0.04 };
const rotulos = [{ texto: 'A UN PASO|DE LOS MIL', de: T.mil, a: T.quiza, y: 150, px: 74, color: '#ffd23f' }, { texto: '¿AÚN MÁS|GRANDE?', de: T.todavia + 0.35, a: 99, y: 140, px: 70, color: '#ffd23f' }];

const gancho = componerEscena3D({
  id, duracion, atmosfera: null,
  construir(ctx, { grupo }) {
    const el = crearPersona('jugador', { ropa: 'equipo' }); el.brilloOjos({ reflejo: 0, lampInt: 1.1 }); const mil = crearMil(2.5); mil.position.set(0, 1.95, -9); const copa = crearCopa(); const balon = crearBalon();
    const sol = new THREE.DirectionalLight('#fff0d2', 2.1); sol.position.set(-7, 13, 9); sol.target.position.set(0, 0, -2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 45 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
    const contra = new THREE.DirectionalLight('#9db8ff', 1.5); contra.position.set(6, 9, -14); const cielo = new THREE.HemisphereLight('#8fa4ff', '#1f5a2c', 0.4);
    const frente = new THREE.PointLight('#ffe6c4', 0, 9, 1.6); frente.position.set(-1.6, 3.5, -2.2);
    grupo.add(frente, crearEstadio(), el.grupo, mil, copa, balon, sol, sol.target, contra, cielo); return { el, mil, copa, balon, frente };
  },
  actualizar(ctx, t, p, { elementos: { el, copa, balon, frente } }) {
    const c = ctx.camara; const camara = (pos, obj, fov) => { c.position.set(...pos); c.fov = fov; c.near = 0.05; c.far = 120; c.up.set(0, 1, 0); c.updateProjectionMatrix(); c.lookAt(...obj); c.updateMatrixWorld(true); };
    const F = el.ficha; const quieto = { pos: [0, el.alto, 1.0], giro: Math.PI, pies: [[0.17, F.tobillo, 1.0, Math.PI - 0.1], [-0.17, F.tobillo, 1.0, Math.PI + 0.1]] };
    copa.visible = false; balon.visible = true; frente.intensity = t >= T.quiza && t < T.todavia ? 14 : 0; balon.position.set(1.25, 0.24, -0.9);
    if (t < T.paso) {
      const { x, ...paso } = caminar(t + 0.5, { de: [0, 6.4], a: [0, 1.0], t0: -0.6, t1: 2.6, alto: el.alto, paso: 1.7, separa: 0.15, F });
      balon.position.x = 2.3; el.posar(paso); camara([1.0, 3.3, paso.pos[2] + 7.2], [0.1, 2.35, paso.pos[2] - 4], 44);
    } else if (t < T.mil) {
      const k = sube(t, T.paso, 0.55); // la bota avanza y se posa justo antes de la línea
      el.posar({ ...quieto, pos: [0, el.alto - 0.05, 1.35 - 0.2 * k], pies: [[0.17, F.tobillo, 1.55, Math.PI - 0.1], [-0.17, F.tobillo + 0.26 * (1 - k), 1.5 - 0.72 * k, Math.PI + 0.1, 0.3 * (1 - k)]] });
      camara([-3.7 + 0.2 * k, 0.75, 1.5], [-0.05, 0.5, 0.42], 40);
    } else if (t < T.quiza) {
      const k = sube(t, T.mil, 1.1); el.posar({ ...quieto, cabeza: [-0.12, 0, 0] }); camara([0.9 - 0.4 * k, 3.35, 8.6 - 0.6 * k], [0.05, 2.15, -6], 46);
    } else if (t < T.todavia) {
      const k = sube(t, T.quiza + 0.2, 0.9); const m = sube(t, T.quiza + 0.35, 0.4);
      el.posar({ ...quieto, giro: Math.PI, cabeza: [-0.08 * k, 0.28 * k, 0.02], cara: { ceja: 0.35 * m, pena: 0.15 * m, boca: 0.35, ancho: 0.068, mira: [0.22 * m, 0.16 * m], abre: 0.92 } });
      balon.visible = false; camara([-1.15, 2.62, -1.75 + 0.15 * k], [0, 2.33, 1.0], 36);
    } else {
      const k = gesto(t, T.todavia + 0.1, 0.9, 0.6); copa.visible = true; copa.position.set(0, 1.2 - 11 * (1 - k), -14); copa.scale.setScalar(8.7);
      el.posar({ ...quieto, cabeza: [-0.28 * k, 0, 0] }); balon.visible = false; const a = sube(t, T.todavia, 1.6); camara([0.6 - 0.4 * a, 3.2, 8.6 + 2.6 * a], [0, 3.45 + 0.1 * a, -6], 48);
    }
    crearRotulos(ctx.contenedor || contenedor).pintar(t, anclas[id].palabras, { id, rotulos, cuenta: 0 }, c);
  },
});

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30, manifiesto, postproceso: 'ninguno' });
