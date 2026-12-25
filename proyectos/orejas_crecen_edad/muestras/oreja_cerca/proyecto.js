// Muestra «La oreja de cerca en 3D»: la cámara vive pegada a la oreja. Las piezas están en utileria/.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearCabeza, Z0 } from './utileria/cabeza.js';
import { crearMano } from './utileria/mano.js';
import { luces, blusa, pared, espejo, foto } from './utileria/lugar.js';
import { cargarLetra, pintar, placa, raya, flecha, enPantalla } from './utileria/rotulos.js';
import { mez, paso, suave } from './utileria/escultor.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0xe2c19a, tipoCamara: 'perspectiva', fov: 26, grosorContorno: 0 });
const { renderizador: R, escena } = base; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.92; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } else if (o.isMesh) o.visible = false; });
const entorno = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture; escena.environment = entorno; escena.environmentIntensity = 0.32;

const mundo = new THREE.Group(); escena.add(mundo); luces(mundo);
const cabeza = crearCabeza({ edad: 'mayor' }); const mano = crearMano(); const manoFoto = new THREE.Group(); const m2 = mano.clone(); manoFoto.add(m2);
const retrato = foto(R, entorno); const cristal = espejo(); mundo.add(cabeza, mano, blusa(), pared(), manoFoto, retrato, cristal);
const s = (beat, palabra) => anclas[beat].palabras.find((p) => p.txt.replace(/[.,]/g, '') === palabra).t0;
const LOBULO = -3.42; const LARGO = 0.7; // borde de abajo del lóbulo a los veinte y lo que se alargó, en cm

const ver = (camara, pos, obj, fov) => { camara.position.set(...pos); camara.fov = fov; camara.near = 1; camara.far = 500; camara.updateProjectionMatrix(); camara.lookAt(...obj); camara.updateMatrixWorld(true); };
const entre = (a, b, k) => a.map((v, i) => mez(v, b[i], k));
function toma({ conMano = false, conFoto = false, conEspejo = false, k = 1, tira = 0 }) {
  mano.visible = conMano; mano.position.set(0, -0.22 * tira, Z0 + 0.05 * tira); manoFoto.visible = conFoto; retrato.visible = conFoto; cristal.visible = conEspejo; cabeza.lobulo(k + 0.25 * tira);
}
const TOMAS = {
  beat_01: [
    { en: 0, dibuja(c, t, dur) { // los dedos toman el lóbulo y lo tiran un poco
      const tira = 0.5 - 0.5 * Math.cos(t * 4.2); toma({ conMano: true, tira }); ver(c, entre([7, 2.4, 44], [9, 1.4, 38], suave(t / dur)), [-0.9, -1.75, 6], 25);
      return placa('TU OREJA CAMBIÓ', 360, 150, 62);
    } },
    { en: s('beat_01', 'ya') - 0.05, dibuja(c, t, dur) { // la foto de joven entra y queda a la misma altura
      toma({ conFoto: true }); const k = suave(t / 0.45); const x = mez(-18, -4.45, k); retrato.position.set(x, 0, Z0 + 2.2); retrato.rotation.z = mez(0.2, 0, k);
      manoFoto.position.set(x + retrato.userData.cx - 2.0, retrato.userData.abajo + 3.95, 1.35); manoFoto.rotation.z = mez(0.2, 0, k);
      ver(c, entre([-0.5, 0, 62], [-1, -0.4, 58], suave(t / dur)), [-3.6, -2.3, 6], 24);
      const M = paso(0.5, 0.85, t); const a = enPantalla(c, [x + 0.1, LOBULO, Z0 + 1.95]); const b = enPantalla(c, [2.4, LOBULO, Z0 + 1.9]); const d = enPantalla(c, [2.75, LOBULO - LARGO, Z0 + 1.9]);
      const e = enPantalla(c, [x + retrato.userData.cx, 7.1, Z0 + 1.9]); const h = enPantalla(c, [0.5, 7.1, Z0 + 1.9]); void d;
      return raya(a, [mez(a[0], b[0], M), a[1]], M > 0 ? 1 : 0) + placa('A LOS 20', e[0], e[1], 46, k) + placa('HOY', h[0] + 6, h[1], 46, M);
    } },
  ],
  beat_02: [
    { en: 0, dibuja(c, t) { // el lóbulo baja; la raya marca dónde terminaba
      const fin = s('beat_02', 'alargado'); const k = paso(0.2, fin - 0.1, t); toma({ k }); ver(c, entre([7, -1.5, 34], [6, -2.4, 27], suave(t / 2.4)), entre([0.4, -2.7, 6.5], [0.4, -3.7, 6.5], suave(t / 2.4)), 21);
      const a = enPantalla(c, [-1.6, LOBULO, Z0 + 1.3]); const b = enPantalla(c, [2.4, LOBULO, Z0 + 1.3]); const y1 = enPantalla(c, [1.9, LOBULO - LARGO * Math.max(0.12, k), Z0 + 1.3])[1];
      return raya([a[0], b[1]], b) + flecha([b[0] - 34, b[1] + 14], [b[0] - 34, Math.max(b[1] + 52, y1)], paso(0.6, 0.8, t));
    } },
    { en: s('beat_02', 'y') - 0.05, dibuja(c, t, dur) { // se mira en el espejo con la mano en la oreja
      toma({ conMano: true, conEspejo: true }); const k = suave(t / dur); ver(c, entre([25, 5, 33], [23, 4.4, 31], k), [-12.2, -1.0, 2], 40);
      const P = new THREE.Vector3(-31, 1.0, -3); cristal.position.copy(P); const n = c.position.clone().sub(P).normalize().add(new THREE.Vector3(-8, 0.0, 0.8).sub(P).normalize()).normalize(); cristal.lookAt(P.clone().add(n));
      return placa('EL ESPEJO NO TE AVISÓ', 360, 150, 48);
    } },
  ],
};
const beats = Object.entries(TOMAS).map(([id, lista]) => ({ id, duracion: anclas[id].duracion, actualizar(ctx, t) {
  const i = lista.findLastIndex((x) => t + 1e-3 >= x.en); const fin = lista[i + 1]?.en ?? anclas[id].duracion; const dibujo = lista[i].dibuja(ctx.camara, t - lista[i].en, fin - lista[i].en); pintar(contenedor, t, anclas[id].palabras, dibujo);
} }));
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(beats, manifiesto), { fpsPorDefecto: 30 });
