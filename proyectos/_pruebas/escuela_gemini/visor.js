// Visor de la escuela: pone la pieza sobre una mesa, con la luz de los videos aprobados, y la encuadra sola.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const ejercicio = new URLSearchParams(location.search).get('ejercicio');
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); document.body.append(r.domElement);
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.98;
const escena = new THREE.Scene(); escena.background = new THREE.Color('#a9d6d5'); escena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; escena.environmentIntensity = 0.3;
const { crear } = await import(/* @vite-ignore */ `./ejercicios/${ejercicio}/pieza.js`);
const pieza = crear(); escena.add(pieza); pieza.updateMatrixWorld(true);
// Modo poses: userData.poner(a, b, k) y userData.poses = { reposo: {...}, … }. El cuadro se ajusta a todas.
const poses = pieza.userData.poses; const poner = pieza.userData.poner;
const cuerpo = new THREE.Box3().setFromObject(pieza, true); if (poses) { for (const p of Object.values(poses)) { poner(p); pieza.updateMatrixWorld(true); cuerpo.union(new THREE.Box3().setFromObject(pieza, true)); } poner(poses.reposo); pieza.updateMatrixWorld(true); }
 const centro = cuerpo.getCenter(new THREE.Vector3()); const talla = cuerpo.getSize(new THREE.Vector3()); const D = talla.length();
const mesa = new THREE.Mesh(new THREE.CircleGeometry(D * 6, 64), new THREE.MeshStandardMaterial({ color: '#c99a66', roughness: 0.6 })); mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; escena.add(mesa);
const sol = new THREE.DirectionalLight('#fff0d8', 2.4); sol.position.set(-2.4, 4.2, 3.6).multiplyScalar(D / 2).add(centro); sol.target.position.copy(centro); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -D, right: D, top: D, bottom: -D, near: 0.01, far: D * 8 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = D * 0.006;
const contra = new THREE.DirectionalLight('#8fd8ff', 1.5); contra.position.set(2.6, 2.8, -1.2); escena.add(sol, sol.target, contra);
const camara = new THREE.PerspectiveCamera(30, 1, D / 100, D * 20);
const VISTAS = { cerca: [0.55, 0.32], frente: [0, 0.12], lado: [Math.PI / 2, 0.12], atras: [Math.PI, 0.25] };
// Primer plano opcional: la pieza lo pide con userData.foco = { centro: [x, y, z], radio }.
const foco = pieza.userData.foco; window.conFoco = Boolean(foco);
window.ver = (nombre, lado, deCerca = false) => { const [a, e] = VISTAS[nombre]; const c = deCerca ? new THREE.Vector3(...foco.centro) : centro; const d = ((deCerca ? foco.radio : D / 2) / Math.tan((15 * Math.PI) / 180)) * 1.02; r.setSize(lado, lado); camara.position.set(c.x + Math.sin(a) * Math.cos(e) * d, c.y + Math.sin(e) * d, c.z + Math.cos(a) * Math.cos(e) * d); camara.lookAt(c); r.render(escena, camara); return r.domElement.toDataURL('image/png'); };
// Modo lugar: la pieza trae sus luces y pide 3 tomas verticales con userData.lugar = { tomas: [{ desde, hacia, fov }], persona: [x, y, z] }.
const lugar = pieza.userData.lugar; window.esLugar = Boolean(lugar);
if (lugar) {
  mesa.visible = false; sol.visible = false; contra.visible = false;
  const gris = new THREE.MeshStandardMaterial({ color: '#8b8f96', roughness: 0.8 }); const maniqui = new THREE.Group();
  const cuerpoM = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.99, 8, 24), gris); cuerpoM.position.y = 0.685; const cabezaM = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 18), gris); cabezaM.position.y = 1.51; maniqui.add(cuerpoM, cabezaM); maniqui.traverse((o) => { o.castShadow = true; });
  maniqui.position.set(...(lugar.persona || [0, 0, 0])); escena.add(maniqui);
  window.verToma = (i, ancho, alto, conPersona) => { const t = lugar.tomas[i]; maniqui.visible = conPersona; const c = new THREE.PerspectiveCamera(t.fov || 40, ancho / alto, 0.02, 60); c.position.set(...t.desde); c.lookAt(new THREE.Vector3(...t.hacia)); r.setSize(ancho, alto); r.render(escena, c); return r.domElement.toDataURL('image/png'); };
}
if (poses) {
  const nombres = Object.keys(poses);
  window.verPoses = (alto, deCerca) => {
    const fin = nombres[nombres.length - 1]; const inicio = window.ver('frente', alto, deCerca);
    const salida = nombres.map((n) => { poner(poses[n]); return { nombre: n, url: window.ver(n === fin && !deCerca ? 'cerca' : 'frente', alto, deCerca) }; });
    poner(poses.reposo, poses[fin], 0.5); salida.push({ nombre: `mitad hacia ${fin}`, url: window.ver('frente', alto, deCerca) });
    poner(poses.reposo); return { salida, vuelve: window.ver('frente', alto, deCerca) === inicio };
  };
  window.verFinal = () => { poner(poses[nombres[nombres.length - 1]]); const u = window.ver('cerca', 1080); poner(poses.reposo); return u; };
}
window.medidas = { ancho: talla.x, alto: talla.y, fondo: talla.z, base: cuerpo.min.y }; window.listo = true;
