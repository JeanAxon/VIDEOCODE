// Muestra «Oreja de cerca, Julián animado»: beats 01 y 02 con las piezas ACTUALES de ../../utileria. Aquí solo hay montaje, cámara y acabado.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearJulian, Z0 } from '../../utileria/julian.js';
import { luces, pared, espejo, CLAVE, CLAVE_DEDOS } from '../../utileria/lugar.js';
import { pabellonF } from '../../utileria/anatomia_oreja.js';
import { mez, paso } from '../../utileria/escultor.js';
import { cargarLetra, pintar, placa, raya, flecha, enPantalla } from '../oreja_cerca/utileria/rotulos.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json'; // tiempos de la voz ya grabada

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0xb9c4bb, tipoCamara: 'perspectiva', fov: 26, grosorContorno: 0 });
const { renderizador: R, escena } = base; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } else if (o.isMesh) o.visible = false; });
escena.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture; escena.environmentIntensity = 0.42;
const mundo = new THREE.Group(); escena.add(mundo); const clave = luces(mundo); clave.shadow.mapSize.set(2048, 2048);
const julian = await crearJulian(); const cristal = espejo(9); mundo.add(julian, pared(), cristal);

// Acabado de personaje animado: menos poro, barba y arruga fina, y sin vello suelto. Se cambia en memoria; la utilería queda igual.
const [cabeza, nuca, mano, manga] = julian.children; const dentro = cabeza.children[0]; const [cara, oreja, , cabello] = dentro.children;
for (const m of [cara, nuca, oreja, mano]) { const z = m.geometry.attributes.zona; for (let i = 0; i < z.count; i += 1) z.setXYZW(i, z.getX(i) > 0 ? z.getX(i) * 0.3 : z.getX(i), z.getY(i) * 0.4, z.getZ(i), z.getW(i) * 0.4); z.needsUpdate = true; }

let pose = ''; let quieta = null; let subida = 0;
/** Pone a Julián. `tira`: cuánto baja la mano con el lóbulo, en cm. */
function pon({ tira = 0, ...datos }) {
  const nueva = JSON.stringify(datos); const p = oreja.geometry.attributes.position;
  if (nueva !== pose) { julian.pon(datos); pose = nueva; quieta = p.array.slice(); subida = 0; for (const o of dentro.children) if (o.material === cabello.material && !o.castShadow) o.visible = false; }
  if (tira !== subida) { subida = tira; for (let i = 1; i < p.array.length; i += 3) p.array[i] = quieta[i] - tira * paso(-0.9, -2.7, quieta[i]) * paso(Z0 - 0.4, Z0 + 0.3, quieta[i + 1]); p.needsUpdate = true; }
  mano.position.y = -tira; manga.position.y = -tira;
}
/** Punta de arriba y de abajo de la oreja, en cm. */
function puntas(edad) { pon({ edad }); let a = -9; let b = 9; const p = oreja.geometry.attributes.position.array; const q = oreja.geometry.attributes.base.array; for (let i = 0; i < p.length; i += 3) { if (q[i + 2] < Z0 + 0.6 || pabellonF(q[i], q[i + 1], q[i + 2] - Z0) > 0.08) continue; a = Math.max(a, p[i + 1]); b = Math.min(b, p[i + 1]); } return { arriba: a, abajo: b }; }
const HOY = puntas(1); const VEINTE = puntas(0);

/** Foto instantánea: el mismo Julián con la oreja de los veinte y el pelo oscuro, a tamaño real. */
function crearFoto() {
  const W = 7.0; const H = 9.0; const cx = -0.9; const cy = 0.2; const D = 60; const color = cabello.material.color.clone(); cabello.material.color.set('#5a3a26'); cristal.visible = false; mano.visible = false; manga.visible = false; clave.position.set(...CLAVE);
  const cam = new THREE.PerspectiveCamera((2 * Math.atan(H / 2 / D) * 180) / Math.PI, W / H, 10, 400); cam.position.set(cx, cy, Z0 + 1 + D); cam.lookAt(cx, cy, Z0 + 1); escena.updateMatrixWorld(true);
  const rt = new THREE.WebGLRenderTarget(840, 1080, { type: THREE.HalfFloatType, samples: 4 }); R.setRenderTarget(rt); R.render(escena, cam); R.setRenderTarget(null); cabello.material.color.copy(color);
  const G = new THREE.Group(); const papel = new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, H + 2, 0.06), new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.8 })); papel.position.set(cx, cy - 0.6, 0); papel.receiveShadow = true;
  const img = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: rt.texture, color: '#fff6e8' })); img.position.set(cx, cy, 0.04); G.add(papel, img); G.userData = { cx, abajo: cy - 0.6 - (H + 2) / 2 }; return G;
}
const foto = crearFoto(); const manoFoto = new THREE.Group(); { const a = new THREE.Mesh(mano.geometry, mano.material); const b = new THREE.Mesh(manga.geometry, manga.material); for (const o of [a, b]) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } a.position.z = 0; b.position.z = -Z0; manoFoto.add(a, b); } foto.add(manoFoto); mundo.add(foto);
manoFoto.position.set(foto.userData.cx - 1.2, foto.userData.abajo + 3.7, -1.05); // la pinza (local: -0,1, -3, 0,8) agarra el borde blanco de abajo

const s = (beat, palabra) => anclas[beat].palabras.find((p) => p.txt.replace(/[.,]/g, '') === palabra).t0;
const suave = (k) => paso(0, 1, k); const entre = (a, b, k) => a.map((v, i) => mez(v, b[i], k));
const ver = (c, pos, obj, fov) => { c.position.set(...pos); c.fov = fov; c.near = 1; c.far = 500; c.updateProjectionMatrix(); c.lookAt(...obj); c.updateMatrixWorld(true); };
const monta = ({ conFoto = false, conEspejo = false, luz = CLAVE }) => { foto.visible = conFoto; cristal.visible = conEspejo; clave.position.set(...luz); };
const ZR = Z0 + 1; // profundidad a la que se mide la oreja

const TOMAS = {
  beat_01: [
    { en: 0, dibuja(c, t, dur) { // los dedos ya tocan la oreja; en «oreja» tiran del lóbulo
      const o = s('beat_01', 'oreja'); pon({ conMano: true, tira: 0.05 + 0.27 * paso(o - 0.1, o + 0.18, t) * (1 - paso(o + 0.35, o + 0.7, t)) }); monta({ luz: CLAVE_DEDOS });
      ver(c, entre([0, 1.0, 49], [0, 0.6, 43], suave(t / dur)), entre([-0.8, -1.4, Z0], [-0.7, -1.8, Z0], suave(t / dur)), 23); return placa('TU OREJA CAMBIÓ', 360, 118, 62);
    } },
    { en: s('beat_01', 'porque') + 0.1, dibuja(c, t, dur) { // entra la foto y queda con la punta de arriba a la misma altura
      pon({}); monta({ conFoto: true }); const k = suave(t / 0.5); ver(c, entre([-0.6, -0.4, 66], [-1, -0.6, 62], suave(t / dur)), [-3.4, -1.6, Z0], 23);
      const zf = Z0 + 3.4; const e = (c.position.z - zf) / (c.position.z - ZR); const x = mez(-20, -4.68, k); foto.scale.setScalar(e); foto.rotation.z = mez(0.22, 0, k); foto.position.set(x, c.position.y + (0 - c.position.y) * e, zf); foto.updateMatrixWorld(true);
      const L = s('beat_01', 'que') - s('beat_01', 'porque') - 0.1; const M = paso(L, L + 0.3, t); const V = new THREE.Vector3(0.2, VEINTE.abajo, 0.1).applyMatrix4(foto.matrixWorld); const a = enPantalla(c, V.toArray()); const b = enPantalla(c, [2.6, VEINTE.abajo, ZR]);
      const f = enPantalla(c, new THREE.Vector3(foto.userData.cx, 6.1, 0).applyMatrix4(foto.matrixWorld).toArray()); const h = enPantalla(c, [0.5, 6.1, ZR]);
      return (M > 0 ? raya(a, [mez(a[0], b[0], M), a[1]]) : '') + placa('A LOS 20', f[0], f[1], 46, M) + placa('HOY', h[0], h[1], 46, M);
    } },
  ],
  beat_02: [
    { en: 0, dibuja(c, t, dur) { // el lóbulo baja un poco por debajo de la raya
      const k = paso(0.3, s('beat_02', 'alargado') - 0.3, t); pon({ edad: Number(k.toFixed(2)) }); monta({}); ver(c, entre([6, 0.4, 44], [6, -1.4, 33], suave(t / dur)), entre([0.3, -1.6, Z0], [0.4, -2.9, Z0], suave(t / dur)), 20);
      const a = enPantalla(c, [-1.9, VEINTE.abajo, ZR]); const b = enPantalla(c, [2.7, VEINTE.abajo, ZR]); const y1 = enPantalla(c, [2.3, mez(VEINTE.abajo, HOY.abajo, k), ZR])[1]; return raya([a[0], b[1]], b) + flecha([b[0] - 34, b[1] + 12], [b[0] - 34, Math.max(b[1] + 50, y1)], paso(0.7, 0.9, t));
    } },
    { en: s('beat_02', 'y'), dibuja(c, t, dur) { // ante el espejo: abre los ojos y mira de reojo su lóbulo
      const q = Number(paso(0.25, 0.7, t).toFixed(2)); pon({ conMano: true, gesto: { parpado: mez(0, 0.2, q), parpadoAbajo: mez(0, -0.04, q), ceja: mez(0, 1.25, q), cejaDentro: 0.1 * q, mandibula: 0.12 * q, labios: mez(1, 0.1, q), redonda: 0.9 * q, mira: [mez(0, -0.14, q), 0] } }); monta({ conEspejo: true });
      const r = suave(t / dur); ver(c, entre([31, 5, 38], [28, 4.6, 34.5], r), entre([-21, -2, 0.6], [-22.4, -1.4, 0.6], r), 50);
      const P = new THREE.Vector3(-34.5, 0.8, 3.2); cristal.position.copy(P); const n = c.position.clone().sub(P).normalize().add(new THREE.Vector3(-7, -0.9, 2.2).sub(P).normalize()).normalize(); cristal.lookAt(P.clone().add(n)); return placa('EL ESPEJO NO TE AVISÓ', 360, 150, 48);
    } },
  ],
};
const beats = Object.entries(TOMAS).map(([id, lista]) => ({ id, duracion: anclas[id].duracion, actualizar(ctx, t) {
  const i = lista.findLastIndex((x) => t + 1e-3 >= x.en); const fin = lista[i + 1]?.en ?? anclas[id].duracion; pintar(contenedor, t, anclas[id].palabras, lista[i].dibuja(ctx.camara, t - lista[i].en, fin - lista[i].en));
} }));
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(beats, manifiesto), { fpsPorDefecto: 30 });
