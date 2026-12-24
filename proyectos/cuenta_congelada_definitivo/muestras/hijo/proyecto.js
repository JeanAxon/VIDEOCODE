// Muestra «El hijo en 3D»: el gancho contado con su cara, tu tarjeta y la foto de la cartera.
// 1) por encima de su hombro  2) desde el cajero  3) la foto  4) la pantalla  5) desde el cajero, sin nada
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { V3, paso, mez } from './piezas.js';
import { crearPersona } from './persona.js';
import { crearLugar, crearTarjeta } from './lugar.js';
import { crearRotulos } from './rotulos.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0xc98a5a, tipoCamara: 'perspectiva', fov: 36, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping; base.renderizador.toneMappingExposure = 1.05;
base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
const entorno = new THREE.PMREMGenerator(base.renderizador).fromScene(new RoomEnvironment(), 0.04).texture;
base.escena.environment = entorno; base.escena.environmentIntensity = 0.38;

const { id, duracion } = manifiesto.beats[0]; const { palabras } = anclas[id];
const T = (txt, n = 1) => palabras.filter((p) => p.txt.toLowerCase().startsWith(txt))[n - 1].t0;
const C2 = T('con') - 0.05; const C3 = T('clave') + 0.6; const C4 = T('pantalla') - 0.18; const C5 = T('entrega') - 0.12;
const rotular = await crearRotulos(contenedor, palabras, [
  { t0: C2 + 0.1, t1: C3, texto: 'CON TU TARJETA' }, { t0: C5 + 0.12, t1: 99, texto: 'NO LE DA NADA' },
]);
const Z0 = 0.74;

const gancho = componerEscena3D({
  id, duracion, atmosfera: null,
  construir(ctx, { grupo }) {
    const lugar = crearLugar(base.renderizador, entorno); grupo.add(lugar.grupo);
    const hijo = crearPersona(); hijo.grupo.rotation.y = Math.PI; hijo.grupo.position.set(0.06, 0, Z0); grupo.add(hijo.grupo);
    const tarjeta = crearTarjeta(); hijo.brazos[0].mano.add(tarjeta);
    const sol = new THREE.DirectionalLight(0xffdcae, 2.4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: 0.5, far: 9 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.012; sol.shadow.radius = 5; sol.target.position.set(0, 1.2, 0.3);
    const contra = new THREE.DirectionalLight(0xff9a62, 2.2); const brillo = new THREE.PointLight(0xffc56b, 0, 2.2, 1.4); brillo.position.set(-0.08, 1.2, 0.2);
    grupo.add(sol, sol.target, contra, brillo);
    return { lugar, hijo, tarjeta, sol, contra, brillo };
  },
  actualizar(ctx, t, p, { elementos: e }) {
    const { lugar, hijo, tarjeta } = e; const [der, izq] = hijo.brazos; const cam = ctx.camara;
    const plano = t < C2 ? 1 : t < C3 ? 2 : t < C4 ? 3 : t < C5 ? 4 : 5; const desde = plano === 2 || plano === 5;
    lugar.frente.visible = !desde; lugar.calle.visible = desde; hijo.grupo.visible = plano !== 3 && plano !== 4;
    lugar.ver(plano >= 4 ? 'no' : t > 0.95 ? 'clave' : 'hola'); lugar.borrarPapa(paso(t, T('ya') - 0.05, T('estás') + 0.12));
    e.sol.position.set(...(desde ? [-1.6, 2.7, -1.6] : [1.7, 3.0, 2.8])); e.contra.position.set(...(desde ? [1.8, 2.4, 3] : [-2.2, 2.2, 1.6])); e.contra.intensity = desde ? 1.7 : 0.9; e.sol.intensity = plano === 5 ? 2.1 : 2.9;
    hijo.cuello.rotation.set(0, 0, 0); tarjeta.visible = plano <= 2; e.brillo.intensity = plano === 5 ? 0.55 : 0;
    izq.poner({ m: V3(0.27, 0.80, 0.06), dedos: V3(0, -1, 0.15), dorso: V3(1, 0, 0) });
    let pos; let obj; let fov = 36;
    if (plano === 1) {
      const k = paso(t, 0.1, 0.9);
      der.poner({ m: V3(-0.265, 1.372, mez(0.345, 0.43, k)), dedos: V3(0, 0.03, 1), dorso: V3(-0.15, 1, 0), codo: V3(-0.8, -1, -0.1), pinza: true });
      tarjeta.position.set(0.008, -0.030, 0.142); tarjeta.rotation.set(0, Math.PI / 2, 0); hijo.cuello.rotation.set(0.1, -0.42, 0);
      hijo.actuar({ pena: 0, abre: 0.76, mira: [-0.1, 0] });
      const q = paso(t, 0, C2); pos = V3(1.62, 1.76, 1.60).lerp(V3(1.42, 1.70, 1.36), q); obj = V3(0.05, 1.47, 0.30).lerp(V3(0.05, 1.47, 0.26), q); fov = 42;
    } else if (plano === 2) {
      const k = paso(t, C2, C2 + 0.45); const s = Math.sin(t * 5) * 0.006;
      der.poner({ m: V3(-0.10, mez(1.08, 1.15, k) + s, 0.27), dedos: V3(0.12, 1, 0.12), dorso: V3(0, -0.1, 1), codo: V3(-1, -0.8, 0), pinza: true });
      tarjeta.position.set(0.012, -0.030, 0.150); tarjeta.rotation.set(0, Math.PI, 0);
      hijo.cuello.rotation.set(0.04, 0.10 - 0.06 * k, 0.07 * k); hijo.actuar({ pena: 0, sorpresa: 0.3 * k, abre: 0.84, mira: [0.02, -0.10] });
      pos = V3(0.02, 1.54, mez(-0.92, -0.80, paso(t, C2, C3))); obj = V3(0.05, 1.50, 0.7); fov = 38;
    } else if (plano === 3) {
      const q = paso(t, C3, C4); pos = V3(0.31, mez(1.72, 1.69, q), mez(0.465, 0.455, q)); obj = V3(0.31, 1.08, 0.262); fov = 28;
    } else if (plano === 4) {
      const q = paso(t, C4, C5); der.poner({ m: V3(-0.24, 1.05, 0.34), dedos: V3(0.2, 0, 1), dorso: V3(0, 1, 0) }); hijo.cuello.rotation.set(0.05, 0, 0); hijo.actuar({ pena: 0.6 });
      pos = V3(-0.10, 1.60, mez(1.72, 1.60, q)); obj = V3(-0.145, 1.41, 0.05); fov = 38;
    } else {
      const k = paso(t, C5, C5 + 0.6); const q = paso(t, C5, duracion);
      der.poner({ m: V3(-0.03, 1.245, mez(0.27, 0.31, k)), dedos: V3(0.75, -0.02, 0.6), dorso: V3(0, -1, 0.12), codo: V3(-1, -0.7, 0) });
      hijo.cuello.rotation.set(mez(0.05, 0.20, k), 0, mez(0, -0.09, k)); hijo.actuar({ pena: k, sorpresa: 0.5 * k, abre: mez(0.86, 0.72, k), mira: [0, mez(-0.05, -0.22, k)] });
      pos = V3(0.02, 1.66, mez(-0.94, -0.82, q)); obj = V3(0.03, 1.385, 0.7); fov = 40;
    }
    cam.position.copy(pos); cam.fov = fov; cam.near = 0.05; cam.updateProjectionMatrix(); cam.lookAt(obj);
    rotular(t);
  },
});

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
