// Muestra «Maqueta de museo»: riñón y ojo como piezas de maqueta; la luz hace que cada anillo cierre su agujero.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLSL_IRIS, uniformesIris } from '../comun/ojo.js';
import { crearRotulos, paso, mez } from '../comun/rotulos.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x2a1430, tipoCamara: 'perspectiva', fov: 30, grosorContorno: 0 });
const { escena } = base;
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping; base.renderizador.toneMappingExposure = 1.05;
escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
escena.environment = new THREE.PMREMGenerator(base.renderizador).fromScene(new RoomEnvironment(), 0.03).texture; escena.environmentIntensity = 0.38;

const { id, duracion } = manifiesto.beats[0]; const { palabras } = anclas[id];
const T = (txt) => palabras.find((p) => p.txt.startsWith(txt)).t0;
const rotular = await crearRotulos(contenedor, palabras, { rotulos: [{ t0: T('dos') - 0.05, t1: 99, texto: 'DOS PUPILAS' }], acento: '#ffb84d' });

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2, ...o });
const laton = new THREE.MeshStandardMaterial({ color: '#d9a14a', metalness: 1, roughness: 0.24 });
const add = (padre, geo, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = true; k.receiveShadow = true; padre.add(k); return k; };

// Sala: fondo curvo ciruela y peana de madera
add(escena, new THREE.PlaneGeometry(24, 16), new THREE.MeshStandardMaterial({ color: '#5a2a5e', roughness: 0.95 }), 0, 3, -3.2);
add(escena, new THREE.PlaneGeometry(24, 14), new THREE.MeshStandardMaterial({ color: '#4a2044', roughness: 0.5 }), 0, 0, 2).rotation.x = -Math.PI / 2;
const madera = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#a8683a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 170; i += 1) { const a = Math.abs(Math.sin(i * 91.7) * 997) % 1; g.strokeStyle = `rgba(${a > 0.5 ? '70,34,14' : '214,150,96'},${0.12 + 0.2 * a})`; g.lineWidth = 1 + a * 3; const y = i * 3.1; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 9 * a, 340, y - 9 * a, 512, y); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const perfil = (l) => new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x, y)), 96);
const crearPeana = (g) => { add(g, perfil([[0, 0], [0.92, 0], [0.96, 0.05], [0.96, 0.2], [0.9, 0.26], [0.8, 0.28], [0.78, 0.36], [0, 0.36]]), new THREE.MeshPhysicalMaterial({ map: madera, roughness: 0.35, clearcoat: 0.5 })); add(g, new THREE.TorusGeometry(0.93, 0.018, 12, 96), laton, 0, 0.225, 0).rotation.x = Math.PI / 2; };

/* ---- riñón con su piedra ---- */
const gR = new THREE.Group(); escena.add(gR); crearPeana(gR);
const rin = new THREE.Group(); rin.position.set(0, 1.62, 0); gR.add(rin);
const geoR = new THREE.SphereGeometry(1, 128, 96); { const p = geoR.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const e = 0.34 * (1 - y * y); const n = Math.exp(-((y / 0.38) ** 2)) * Math.max(0, -x); p.setXYZ(i, x * 0.56 + e * 1.0 - 0.24 + n * 0.40, y * 0.98, z * 0.44 * (1 - 0.25 * n)); } geoR.computeVertexNormals(); }
const corte = [new THREE.Plane(V3(0, 0, -1), 99)];
add(rin, geoR, mat('#b8322f', { roughness: 0.3, clearcoat: 1, side: THREE.DoubleSide, clippingPlanes: corte, clipShadows: true }));
// interior visto al abrirse
const dentro = document.createElement('canvas'); dentro.width = 512; dentro.height = 800; { const g = dentro.getContext('2d'); g.fillStyle = '#e58a72'; g.fillRect(0, 0, 512, 800); }
const cara = new THREE.Shape(); { const pts = []; for (let i = 0; i < 160; i += 1) { const a = (i / 160) * Math.PI * 2; const x = Math.cos(a); const y = Math.sin(a); const n = Math.exp(-((y / 0.38) ** 2)) * Math.max(0, -x); pts.push(new THREE.Vector2((x * 0.56 + 0.34 * (1 - y * y) - 0.24 + n * 0.40) * 0.985, y * 0.965)); } cara.setFromPoints(pts); }
const interior = new THREE.Group(); rin.add(interior); add(interior, new THREE.ShapeGeometry(cara, 60), mat('#e9967c', { roughness: 0.5 }), 0, 0, 0.004);
for (let i = 0; i < 7; i += 1) { const a = -1.22 + i * 0.407; const w = add(interior, new THREE.SphereGeometry(0.135, 32, 24), mat('#a52a33', { roughness: 0.35 }), 0.02 + 0.34 * Math.cos(a) - 0.0, 0.66 * Math.sin(a), 0.01); w.scale.set(1.25, 0.72, 0.28); w.rotation.z = a * 0.85; }
const pelvis = add(interior, new THREE.SphereGeometry(0.2, 40, 28), mat('#f3d9a4', { roughness: 0.4 }), -0.05, 0, 0.0); pelvis.scale.set(0.95, 1.7, 0.32);
const ure = new THREE.CatmullRomCurve3([V3(-0.10, -0.05, 0.02), V3(-0.30, -0.18, 0.03), V3(-0.36, -0.55, 0.02), V3(-0.34, -1.1, 0), V3(-0.34, -1.3, 0)]); add(rin, new THREE.TubeGeometry(ure, 60, 0.062, 20), mat('#f3d9a4'));
const vaso = (c, y, z) => add(rin, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.12, y * 0.6, z), V3(-0.42, y, z), V3(-0.72, y + 0.08, z)]), 40, 0.075, 20), mat(c)); vaso('#c93a34', 0.14, -0.06); vaso('#3d63b8', -0.02, -0.12);
const piedra = add(rin, new THREE.IcosahedronGeometry(0.095, 1), new THREE.MeshPhysicalMaterial({ color: '#ffd25a', roughness: 0.25, flatShading: true, emissive: '#ff8a1c', emissiveIntensity: 0.5 }), -0.06, -0.02, 0.12);
add(gR, new THREE.CylinderGeometry(0.035, 0.035, 0.7, 24), laton, 0.1, 0.68, -0.08);

/* ---- ojo desmontable ---- */
const gO = new THREE.Group(); escena.add(gO); crearPeana(gO);
const ojo = new THREE.Group(); ojo.position.set(0, 1.62, 0); gO.add(ojo);
add(gO, new THREE.CylinderGeometry(0.045, 0.06, 0.44, 32), laton, 0, 0.5, -0.32);
const cuenco = new THREE.Group(); ojo.add(cuenco);
// media esfera blanca abierta por delante; el iris cierra la abertura
const RAD = 1; const RI = 0.74; const ap = Math.asin(RI / RAD);
add(cuenco, new THREE.SphereGeometry(RAD, 128, 80, 0, Math.PI * 2, ap, Math.PI - ap), mat('#efe6da', { side: THREE.DoubleSide, roughness: 0.32 })).rotation.x = Math.PI / 2;
const zIris = Math.cos(ap) * RAD;
add(cuenco, new THREE.TorusGeometry(RI + 0.012, 0.035, 20, 128), laton, 0, 0, zIris);
for (let i = 0; i < 8; i += 1) { const a = (i / 8) * Math.PI * 2 + 0.39; const c = add(cuenco, new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6), laton, Math.cos(a) * (RI + 0.012), Math.sin(a) * (RI + 0.012), zIris + 0.034); c.rotation.x = Math.PI / 2; }
const uI = uniformesIris({ ext: '#0f7f86', med: '#4cc3b5', int: '#e2b04f', anillo: '#e2b04f', fuerzaAnillo: 0, suave: 0.25 });
const C1 = V3(-0.27, 0.06, 0); const C2 = V3(0.34, -0.10, 0); uI.uP1.value.set(C1.x, C1.y, 0.2, 0); uI.uP2.value.set(C2.x, C2.y, 0.15, 0);
const discoIris = new THREE.Mesh(new THREE.CircleGeometry(RI, 128), new THREE.ShaderMaterial({ uniforms: uI, transparent: true, side: THREE.DoubleSide,
  vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 vP; ${GLSL_IRIS}\n void main(){ vec4 c=iris(vP/${RI.toFixed(3)}); if(c.a>.5) discard; gl_FragColor=vec4(c.rgb,1.); }` }));
discoIris.position.z = zIris; ojo.add(discoIris);
// anillos musculares: uno por agujero
const musculo = mat('#d8413a', { roughness: 0.34, clearcoat: 0.9 });
const anillos = [[C1, 0.225], [C2, 0.17]].map(([c, r]) => { const g = new THREE.Group(); g.position.set(c.x * RI, c.y * RI, zIris); ojo.add(g);
  for (let k = 0; k < 3; k += 1) add(g, new THREE.TorusGeometry(r * RI + 0.022 + k * 0.024, 0.0155, 14, 80), musculo, 0, 0, 0.012 + 0.006 * (2 - k)); return g; });
const cornea = add(ojo, new THREE.SphereGeometry(0.86, 96, 48, 0, Math.PI * 2, 0, 1.03), new THREE.MeshPhysicalMaterial({ color: '#dff6ff', roughness: 0.02, transparent: true, opacity: 0.13, clearcoat: 1, envMapIntensity: 2.4, side: THREE.FrontSide, depthWrite: false }), 0, 0, zIris - 0.42); cornea.rotation.x = Math.PI / 2; cornea.castShadow = false;
add(cuenco, new THREE.CircleGeometry(RI * 0.99, 64), new THREE.MeshBasicMaterial({ color: '#060308' }), 0, 0, zIris - 0.10);
const clave = new THREE.DirectionalLight(0xfff0dc, 2.7); clave.position.set(-3, 5.2, 4.6); clave.target.position.set(0, 1.3, 0); clave.castShadow = true; clave.shadow.mapSize.set(2048, 2048); Object.assign(clave.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 0.5, far: 14 }); clave.shadow.bias = -0.0006; clave.shadow.normalBias = 0.015; clave.shadow.radius = 5;
const borde = new THREE.DirectionalLight(0xff7ab8, 2.2); borde.position.set(3.4, 2.6, -2.2);
const halo = new THREE.SpotLight(0xffa9c9, 24, 9, 0.62, 1, 1.6); halo.position.set(0, 3.6, 1.2); halo.target.position.set(0, 2, -3.2);
const lampara = new THREE.SpotLight(0xfff0c8, 0, 9, 0.24, 0.7, 1.3); lampara.position.set(1.7, 3.0, 4.6); lampara.target.position.set(-0.15, 1.6, 0.6);
escena.add(lampara, lampara.target, clave, clave.target, borde, halo, halo.target);

const gancho = {
  id, duracion,
  actualizar(ctx, t) {
    const viaje = paso(t, 3.45, 4.35); const abre = paso(t, 1.7, 2.5); const enc = paso(t, 5.05, 5.7); const sep = paso(t, 4.3, 4.95);
    gR.position.x = mez(0, -2.7, viaje); gO.position.x = mez(2.7, 0, viaje); gR.visible = viaje < 0.999; gO.visible = viaje > 0.001;
    rin.rotation.y = mez(-0.75, -0.12, abre) + 0.05 * Math.sin(t * 1.3); rin.updateMatrixWorld(true);
    const n = V3(0, 0, -1).applyQuaternion(rin.getWorldQuaternion(new THREE.Quaternion())); const o = rin.localToWorld(V3(0, 0, mez(0.5, 0.0, abre))); corte[0].setFromNormalAndCoplanarPoint(n, o); interior.visible = abre > 0.02; piedra.visible = abre > 0.3;
    piedra.scale.setScalar(paso(t, 2.1, 2.5) * (1 + 0.14 * Math.sin(t * 9))); piedra.material.emissiveIntensity = 0.6 + 0.4 * Math.sin(t * 9);
    ojo.rotation.set(mez(0.05, 0.02, enc), mez(-0.5, -0.26, paso(t, 4.4, 7)), 0);
    anillos.forEach((a) => { a.position.z = zIris + 0.02 + 0.24 * sep * (1 - paso(t, 5.2, 5.9)); });
    cornea.position.z = zIris - 0.42 + 1.4 * sep; cornea.material.opacity = 0.13 * (1 - sep); cornea.visible = sep < 0.98;
    // Con la luz, cada anillo aprieta su agujero: los dos a la vez.
    const k = 1 - 0.34 * enc; uI.uP1.value.z = 0.225 * k; uI.uP2.value.z = 0.17 * k; anillos.forEach((a) => a.scale.set(k, k, 1)); lampara.intensity = 26 * enc; clave.intensity = mez(2.7, 1.9, enc); uI.uLuz.value = mez(0.9, 1.25, enc);
    const c = paso(t, 4.7, 6.9);
    ctx.camara.fov = 30; ctx.camara.updateProjectionMatrix(); ctx.camara.position.set(mez(0.25, -0.1, c), mez(2.0, 1.85, c), mez(mez(7.2, 6.4, paso(t, 0, 3)), 4.9, c)); ctx.camara.lookAt(mez(-0.16 * viaje, -0.14, c), mez(1.42, 1.56, c), 0);
    rotular(t);
  },
};

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
