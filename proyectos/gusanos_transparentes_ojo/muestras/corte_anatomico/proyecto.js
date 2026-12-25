// Muestra 2 · 3D anatómico en corte (3D procedural + rótulos 2D).
// Entra desde el segundo 0 al globo ocular abierto: gel vítreo, sombras proyectadas en retina y desgarro silencioso.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearOjoCorte3D } from './utileria/ojoCorte3d.js';
import { crearCapaRotulos3D, cargarLetraSora } from './utileria/rotulosMuestra.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

await cargarLetraSora();

const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
const paso = (t, a, b) => suave((t - a) / Math.max(0.001, b - a));
const mez = (a, b, k) => a + (b - a) * k;

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x091628, tipoCamara: 'perspectiva', fov: 38, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 1.12;
base.renderizador.shadowMap.enabled = true;
base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;

const { id, duracion } = manifiesto.beats[0];
const palabras = anclas[id].palabras;
const rotulos = crearCapaRotulos3D(contenedor);

const palabraSeg = (txt) => {
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const hallada = palabras.find((p) => norm(p.txt) === norm(txt));
  return hallada ? hallada.t0 : 0;
};

const tDentro = palabraSeg('dentro');           // ~3.06 s
const tMultiplican = palabraSeg('multiplican'); // ~5.75 s
const tVista = palabraSeg('vista');             // ~7.63 s

// ------------------------------------------------------------------ Estudio médico oscuro + IBL
function crearIBLClinico(renderizador) {
  const pmrem = new THREE.PMREMGenerator(renderizador);
  const esc = new THREE.Scene();
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, '#5ec8ff');
  gr.addColorStop(0.45, '#17375c');
  gr.addColorStop(0.75, '#3b1e28');
  gr.addColorStop(1, '#09111d');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  esc.add(new THREE.Mesh(new THREE.SphereGeometry(16, 24, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })));
  const env = pmrem.fromScene(esc, 0.04).texture;
  pmrem.dispose();
  return env;
}
base.escena.environment = crearIBLClinico(base.renderizador);

// Telón radial de estudio profundo detrás del globo ocular
const telonCanvas = document.createElement('canvas');
telonCanvas.width = 512;
telonCanvas.height = 512;
const tg = telonCanvas.getContext('2d');
const tgr = tg.createRadialGradient(280, 235, 30, 256, 256, 320);
tgr.addColorStop(0, '#193b60');
tgr.addColorStop(0.55, '#0c1f38');
tgr.addColorStop(1, '#050c17');
tg.fillStyle = tgr;
tg.fillRect(0, 0, 512, 512);
const telonTex = new THREE.CanvasTexture(telonCanvas);
telonTex.colorSpace = THREE.SRGBColorSpace;
const telon = new THREE.Mesh(new THREE.PlaneGeometry(24, 30), new THREE.MeshBasicMaterial({ map: telonTex }));
telon.position.set(0, 0, -6.5);
base.escena.add(telon);

// Luces científicas limpias (clave frontal cálida + contra celeste del cielo + pulso alerta posterior)
const luzClave = new THREE.DirectionalLight('#fff2e4', 2.25);
luzClave.position.set(2.4, 3.8, 5.2);
const luzCielo = new THREE.DirectionalLight('#76d8ff', 2.1);
luzCielo.position.set(5.2, 1.5, 2.2);
const luzFondo = new THREE.PointLight('#ff8f66', 1.4, 6);
luzFondo.position.set(-0.5, 0.1, 0.5);
const luzAlerta = new THREE.PointLight('#ff3b30', 0, 5.5);
luzAlerta.position.set(-1.1, 0.9, 0.4);
const hemi = new THREE.HemisphereLight('#a3dcff', '#3a2228', 0.85);
base.escena.add(luzClave, luzCielo, luzFondo, luzAlerta, hemi);

// Partículas sutiles de polvo luminoso en el estudio
const partGeo = new THREE.BufferGeometry();
const partPos = new Float32Array(70 * 3);
for (let i = 0; i < 70; i += 1) {
  partPos[i * 3] = Math.sin(i * 12.7) * 4.2;
  partPos[i * 3 + 1] = Math.cos(i * 9.3) * 5.2;
  partPos[i * 3 + 2] = -2.2 + ((i * 17) % 10) * 0.28;
}
partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
const polvo = new THREE.Points(
  partGeo,
  new THREE.PointsMaterial({ color: '#8adfff', size: 0.04, transparent: true, opacity: 0.32 })
);
base.escena.add(polvo);

// ------------------------------------------------------------------ Globo ocular en corte
const ojoCorte = crearOjoCorte3D();
ojoCorte.grupo.position.set(0.08, 0.22, 0);
base.escena.add(ojoCorte.grupo);

const gancho = {
  id,
  duracion,
  actualizar(ctx, t) {
    const kDentro = paso(t, tDentro - 0.35, tDentro + 0.85);
    const kMult = paso(t, tMultiplican - 0.25, tMultiplican + 0.80);
    const kDesgarro = paso(t, tVista - 0.20, tVista + 0.85);

    // Rotación cinematográfica suave mostrando nervio óptico, espesor, córnea, gel y retina
    ojoCorte.grupo.rotation.y = mez(-0.20, 0.08, kDentro) + mez(0, 0.24, kDesgarro) + Math.sin(t * 0.45) * 0.035;
    ojoCorte.grupo.rotation.x = mez(0.08, 0.03, kDentro) - 0.08 * kDesgarro;
    ojoCorte.actualizar(t, { factorMult: kMult, factorDesgarro: kDesgarro });

    luzAlerta.intensity = kDesgarro * (3.0 + 1.1 * Math.sin(t * 8.0));
    luzCielo.intensity = mez(2.2, 1.35, kDesgarro);
    polvo.rotation.y = t * 0.03;

    // Trayectoria continua de cámara:
    // 0.08: globo entero con nervio óptico a la izquierda y córnea abombada a la derecha
    // 0.36: acercamiento al gel y sombras nítidas sobre la retina
    // 0.64: lluvia masiva y tracción | 0.94: foco dramático en el desgarro superior-posterior
    const camX = mez(0.05, -0.14, kDentro) + mez(0, -0.44, kDesgarro);
    const camY = mez(0.32, 0.24, kDentro) + mez(0, 0.50, kDesgarro);
    const camZ = mez(7.75, 5.55, kDentro) + mez(0, -0.65, kMult) + mez(0, -0.60, kDesgarro);
    const objX = mez(-0.18, -0.26, kDentro) + mez(0, -0.60, kDesgarro);
    const objY = mez(0.16, 0.20, kDentro) + mez(0, 0.48, kDesgarro);

    ctx.camara.fov = mez(39, 35, kMult);
    ctx.camara.updateProjectionMatrix();
    ctx.camara.position.set(camX, camY, camZ);
    ctx.camara.lookAt(objX, objY, -0.15);

    ojoCorte.grupo.updateMatrixWorld(true);
    const ptGel = new THREE.Vector3(0.16, 0.22, -0.14).applyMatrix4(ojoCorte.grupo.matrixWorld);
    const ptSombra = ojoCorte.sombraPrincipal().clone().applyMatrix4(ojoCorte.grupo.matrixWorld);
    const ptDesg = ojoCorte.anclaDesgarro.clone().applyMatrix4(ojoCorte.grupo.matrixWorld);

    rotulos.pintar(t, palabras, {
      camara: ctx.camara,
      cortina: 0,
      flechas: [
        { x1: 300, y1: 185, en3d: [ptGel.x, ptGel.y, ptGel.z], color: '#7be4ff', punteada: true, de: 0.20, a: tDentro - 0.15 },
        { x1: 270, y1: 185, en3d: [ptSombra.x, ptSombra.y, ptSombra.z], color: '#ffb570', punteada: true, de: tDentro, a: tMultiplican - 0.15 },
        { x1: 290, y1: 185, en3d: [ptDesg.x, ptDesg.y, ptDesg.z], color: '#ff5247', punteada: false, de: tVista - 0.10, a: duracion + 1 },
      ],
      rotulos: [
        { texto: 'GEL DENTRO DEL OJO', x: 360, y: 124, px: 40, fondo: '#0e2944', color: '#8ae8ff', bordeCaja: '#7be4ff', de: 0.10, a: tDentro - 0.15 },
        { texto: 'SOMBRAS EN RETINA', x: 360, y: 124, px: 40, fondo: '#3d1c16', color: '#ffd08a', bordeCaja: '#ff965a', de: tDentro - 0.05, a: tMultiplican - 0.12 },
        { texto: 'SE MULTIPLICAN', x: 360, y: 124, px: 44, fondo: '#6b1814', color: '#ffd966', bordeCaja: '#ff6b4a', de: tMultiplican - 0.05, a: tVista - 0.10 },
        { texto: 'DESGARRO SIN DOLOR', x: 360, y: 124, px: 40, fondo: '#c92a2a', color: '#ffffff', bordeCaja: '#ff9c94', de: tVista - 0.05, a: duracion + 1 },
      ],
    });
  },
};

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
