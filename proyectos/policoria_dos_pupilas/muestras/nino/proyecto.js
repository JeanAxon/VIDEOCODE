// Muestra «El niño en 3D»: la cámara eres tú, que lo llevaste; del consultorio hasta el fondo de su ojo.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { crearNino, crearMano, tubo, mate } from './nino.js';
import { crearRotulos, paso, mez } from '../comun/rotulos.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x9fd0d2, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping; base.renderizador.toneMappingExposure = 0.98;
base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
base.escena.environment = new THREE.PMREMGenerator(base.renderizador).fromScene(new RoomEnvironment(), 0.04).texture; base.escena.environmentIntensity = 0.3;

const { id, duracion } = manifiesto.beats[0]; const { palabras } = anclas[id];
const T = (txt) => palabras.find((p) => p.txt.startsWith(txt)).t0;
const rotular = await crearRotulos(contenedor, palabras, { rotulos: [{ t0: T('dos') - 0.05, t1: 99, texto: 'DOS PUPILAS' }], acento: '#ffd23f' });
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const caja = (w, h, d, mat, x, y, z, r = 0.03) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };

function radiografia() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const g = c.getContext('2d');
  const f = g.createRadialGradient(256, 300, 40, 256, 320, 430); f.addColorStop(0, '#2f6f96'); f.addColorStop(1, '#0c2740'); g.fillStyle = f; g.fillRect(0, 0, 512, 640);
  g.lineCap = 'round'; g.strokeStyle = 'rgba(205,238,255,.50)';
  for (let i = 0; i < 7; i += 1) { g.fillStyle = 'rgba(214,242,255,.62)'; g.beginPath(); g.roundRect(226, 40 + i * 82, 60, 58, 16); g.fill(); }
  for (let i = 0; i < 3; i += 1) for (const s of [-1, 1]) { g.lineWidth = 15; g.beginPath(); g.moveTo(256 + s * 38, 72 + i * 78); g.quadraticCurveTo(256 + s * 190, 50 + i * 78, 256 + s * 205, 150 + i * 78); g.stroke(); }
  for (const s of [-1, 1]) { g.save(); g.translate(256 + s * 112, 375); g.scale(s, 1); g.rotate(0.2); g.fillStyle = s > 0 ? 'rgba(255,190,130,.9)' : 'rgba(190,228,246,.62)'; g.beginPath(); g.moveTo(-6, -84); g.bezierCurveTo(70, -112, 88, 100, 0, 88); g.bezierCurveTo(-46, 80, -8, 34, -14, 2); g.bezierCurveTo(-18, -26, -48, -66, -6, -84); g.fill(); if (s > 0) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(18, 6, 15, 0, 7); g.fill(); } g.restore(); }
  g.strokeStyle = '#ff5a3c'; g.lineWidth = 10; g.beginPath(); g.arc(376, 378, 112, 0, 7); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const gancho = componerEscena3D({
  id, duracion, atmosfera: null,
  construir(ctx, { grupo }) {
    const sala = new THREE.Group(); grupo.add(sala);
    const pared = mate('#a9d6d5', { roughness: 0.9 }); const zocalo = mate('#4f9aa3', { roughness: 0.8 }); const blanco = mate('#f3f1ec', { roughness: 0.5 }); const metal = new THREE.MeshStandardMaterial({ color: '#c9d3d8', roughness: 0.25, metalness: 0.9 });
    sala.add(caja(7, 4, 0.1, pared, 0, 2, -1.5, 0.01), caja(7, 0.9, 0.06, zocalo, 0, 0.45, -1.44, 0.01), caja(7, 0.05, 0.09, blanco, 0, 0.92, -1.43, 0.01));
    sala.add(caja(7, 0.1, 7, mate('#d8cdbb', { roughness: 0.45 }), 0, -0.05, 1.5, 0.01));
    // camilla
    sala.add(caja(1.7, 0.16, 0.86, mate('#2f7f93', { roughness: 0.42 }), 0, 0.49, 0, 0.06), caja(0.7, 0.012, 0.88, blanco, 0, 0.576, 0, 0.004), caja(1.6, 0.07, 0.76, metal, 0, 0.375, 0, 0.02));
    for (const x of [-0.7, 0.7]) for (const z of [-0.3, 0.3]) sala.add(caja(0.05, 0.36, 0.05, metal, x, 0.18, z, 0.015));
    // negatoscopio con el riñón encendido
    sala.add(caja(0.86, 1.04, 0.09, blanco, 0.66, 2.2, -1.4, 0.03)); const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.94), new THREE.MeshBasicMaterial({ map: radiografia() })); pl.position.set(0.66, 2.2, -1.347); sala.add(pl);
    // cortina y suero
    for (let i = 0; i < 9; i += 1) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 2.7, 20), mate(i % 2 ? '#f4c66a' : '#f7d48a', { roughness: 0.9 })); m.position.set(-1.75 + i * 0.12, 1.5, -1.2 + 0.05 * (i % 2)); m.receiveShadow = true; m.castShadow = true; sala.add(m); }
    sala.add(caja(1.6, 0.04, 0.04, metal, -1.4, 2.87, -1.18, 0.015));
    const palo = caja(0.03, 2.2, 0.03, metal, -0.62, 1.1, -0.75, 0.012); sala.add(palo, caja(0.3, 0.025, 0.025, metal, -0.62, 2.2, -0.75, 0.01)); sala.add(caja(0.19, 0.30, 0.07, new THREE.MeshPhysicalMaterial({ color: '#dff5ff', roughness: 0.12, transparent: true, opacity: 0.72, clearcoat: 1 }), -0.52, 2.0, -0.75, 0.035));

    const nino = crearNino(); grupo.add(nino.grupo);
    // mano enguantada del médico con linterna
    const mano = new THREE.Group(); const guante = mate('#5aa9e6', { roughness: 0.4, clearcoat: 0.3 }); const m = crearMano(guante, true); m.scale.setScalar(1.35); m.rotation.set(0, 0, 0); mano.add(m);
    const lin = new THREE.Group(); const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 28), new THREE.MeshStandardMaterial({ color: '#23262e', roughness: 0.3, metalness: 0.6 })); const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.06, 28), metal); cab.position.y = 0.19; const foco = new THREE.Mesh(new THREE.CircleGeometry(0.027, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.7, 3) })); foco.rotation.x = -Math.PI / 2; foco.position.y = 0.2205; lin.add(cuerpo, cab, foco); lin.rotation.z = Math.PI / 2; lin.position.set(-0.03, -0.042, 0.092); mano.add(lin);
    mano.add(tubo([V3(0, 0, -0.03), V3(0, 0, -0.2)], [0.052, 0.058], guante, 10), tubo([V3(0, 0, -0.17), V3(0, 0, -0.8)], [0.078, 0.11], blanco, 12)); { const X = V3(0.6, -0.6, 0.5).normalize(); const Z = V3(-0.5, 0.75, 0.6); Z.addScaledVector(X, -Z.dot(X)).normalize(); mano.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Z.clone().cross(X), Z)); } grupo.add(mano);

    const sol = new THREE.DirectionalLight(0xfff0d8, 2.5); sol.position.set(-2.4, 4.2, 3.6); sol.target.position.set(0, 1.1, 0); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 11 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.015; sol.shadow.radius = 5;
    const contra = new THREE.DirectionalLight(0x8fd8ff, 1.6); contra.position.set(2.6, 2.8, -1.2);
    const haz = new THREE.SpotLight(0xffedc4, 0, 3, 0.36, 0.8, 1.2);
    const negat = new THREE.PointLight(0x9fd8ff, 0.7, 2.6); negat.position.set(0.66, 2.1, -1.0);
    grupo.add(sol, sol.target, contra, haz, haz.target, negat);
    const dolor = new THREE.PointLight(0xff3a1e, 0, 0.3, 1.2); dolor.position.set(0.13, 0.92, 0.36); grupo.add(dolor);
    return { nino, mano, sol, haz, dolor };
  },
  actualizar(ctx, t, p, { elementos: e }) {
    const { nino } = e; const alivio = paso(t, 3.45, 4.1); const luz = paso(t, 4.0, 4.6); const cerca = paso(t, 4.95, 6.6); const aprieta = Math.exp(-(((t - 2.75) / 0.5) ** 2));
    const parp = Math.exp(-(((t - 4.0) / 0.09) ** 2));
    const abre = Math.max(0, mez(mez(0.5, 0.0, paso(t, 2.05, 2.4)), 0.98, paso(t, 3.55, 3.95)) * (1 - parp));
    nino.actuar({ dolor: 1 - alivio, asombro: alivio, abre, contraccion: mez(0.05, 0.85, paso(t, 5.3, 6.1)), mira: [0.02 * Math.sin(t * 1.7), mez(-0.1, 0.0, alivio)] });
    nino.cabeza.rotation.set(mez(0.2, -0.03, alivio) + 0.05 * aprieta, mez(-0.10, 0.04, alivio), mez(-0.11, 0.05, alivio) + 0.014 * Math.sin(t * 26) * aprieta);
    nino.grupo.rotation.x = mez(0.07, 0, alivio); nino.grupo.position.y = 0.004 * Math.sin(t * 5);
    e.dolor.intensity = 0.9 * aprieta;
    e.mano.position.set(mez(1.5, 0.36, luz) + 0.5 * paso(t, 5.2, 6.0), mez(1.1, 1.33, luz), mez(0.9, 0.72, luz) + 0.1 * paso(t, 5.2, 6.0));
    e.haz.position.set(0.5, 1.72, 1.05); e.haz.target.position.set(0.15, 1.62, 0.3); e.haz.intensity = 1.5 * luz; e.sol.intensity = mez(2.3, 1.7, luz);
    for (const o of nino.ojos) { const u = o.globo.u; u.uVentana.value.set(-0.75, 1.0, 0.75); u.uReflejo.value = 1.1; u.uLampInt.value = 0.85 * luz; u.uLampara.value.set(0.45, 0.42, 1); u.uDirLuz.value.set(mez(-0.5, 0.5, luz), 0.6); u.uLuz.value = mez(1, 1.12, luz); }
    const a = paso(t, 0, 1.8); const b = paso(t, 1.8, 2.5); const c = paso(t, 3.5, 4.4);
    const pos = V3(-0.5, 1.5, 4.7).lerp(V3(-0.35, 1.5, 4.25), a).lerp(V3(-0.3, 1.42, 2.95), b).lerp(V3(0.06, 1.56, 2.75), c).lerp(V3(0.165, 1.625, 1.13), cerca);
    const obj = V3(0.05, 1.27, 0).lerp(V3(0.03, 1.30, 0), b).lerp(V3(0.07, 1.53, 0.2), c).lerp(V3(0.155, 1.618, 0.35), cerca);
    ctx.camara.position.copy(pos); ctx.camara.fov = 34; ctx.camara.updateProjectionMatrix(); ctx.camara.lookAt(obj);
    rotular(t);
  },
});

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
