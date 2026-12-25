// Muestra 1 · Estudio 3D humano (línea visual de policoria_dos_pupilas + rótulos 2D).
// Cuenta el gancho desde la persona mirando al cielo → macro al ojo vivo con filamentos adentro → alarma silenciosa.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearPersona } from './utileria/persona.js';
import { crearGlobo } from './utileria/ojo.js';
import { V3, lim, suave, paso, mez, mate, malla, bola, lienzo } from './utileria/malla.js';
import { crearCapaRotulos3D, cargarLetraSora } from './utileria/rotulosMuestra.js';
import { crearMaterialGusano, crearEnjambreGusanos, crearGusano3D } from './utileria/gusanos3d.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

await cargarLetraSora();

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x3c91de, tipoCamara: 'perspectiva', fov: 38, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 1.08;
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

// ------------------------------------------------------------------ Entorno IBL ligero
function crearIBL(renderizador) {
  const pmrem = new THREE.PMREMGenerator(renderizador);
  const esc = new THREE.Scene();
  const domo = new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 20),
    new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      map: lienzo(256, 128, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 128);
        gr.addColorStop(0, '#4697e8');
        gr.addColorStop(0.52, '#d8f1ff');
        gr.addColorStop(0.65, '#86a37c');
        gr.addColorStop(1, '#3b4a3e');
        g.fillStyle = gr;
        g.fillRect(0, 0, 256, 128);
      }),
    })
  );
  esc.add(domo);
  const tex = pmrem.fromScene(esc, 0.04).texture;
  pmrem.dispose();
  return tex;
}
base.escena.environment = crearIBL(base.renderizador);

// ------------------------------------------------------------------ Luces cinematográficas (3 puntos)
const sol = new THREE.DirectionalLight('#fff2da', 2.45);
sol.position.set(-2.5, 4.8, 3.6);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -2.5, right: 2.5, top: 3.5, bottom: -1.5, near: 0.4, far: 14 });
sol.shadow.bias = -0.0005;
sol.shadow.normalBias = 0.015;
const contra = new THREE.DirectionalLight('#86d6ff', 1.65);
contra.position.set(2.8, 3.2, -1.8);
const hemi = new THREE.HemisphereLight('#d9f1ff', '#74876c', 0.85);
base.escena.add(sol, sol.target, contra, hemi);

// ================================================================== ACTO A & D: ESCENA HUMANA EXTERIOR
const escenaPersona = new THREE.Group();
base.escena.add(escenaPersona);

// Fondo de cielo soleado despejado con resplandor solar alto
const cieloTex = lienzo(512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#186bc4');
  gr.addColorStop(0.45, '#4ba8eb');
  gr.addColorStop(0.78, '#b5e3fc');
  gr.addColorStop(1, '#e6f6ff');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  const solG = g.createRadialGradient(410, 95, 10, 410, 95, 220);
  solG.addColorStop(0, 'rgba(255,253,235,0.95)');
  solG.addColorStop(0.35, 'rgba(255,248,215,0.42)');
  solG.addColorStop(1, 'rgba(255,248,215,0)');
  g.fillStyle = solG;
  g.fillRect(0, 0, 512, 512);
});
const fondoCielo = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 22),
  new THREE.MeshBasicMaterial({ map: cieloTex })
);
fondoCielo.position.set(0, 3.2, -5.8);
escenaPersona.add(fondoCielo);

// Nubes suaves estilizadas en 3D
const matNube = mate('#ffffff', { roughness: 0.92, emissive: '#dff2ff', emissiveIntensity: 0.32 });
const grupoNubes = new THREE.Group();
const nubesDef = [
  [-2.5, 4.75, -4.6, 0.88], [2.1, 5.05, -4.9, 1.02], [-2.1, 3.85, -5.1, 0.68], [2.4, 3.55, -4.5, 0.62],
];
nubesDef.forEach(([nx, ny, nz, sc], idx) => {
  const n = new THREE.Group();
  n.position.set(nx, ny, nz);
  n.scale.setScalar(sc);
  n.add(
    bola(0.55, matNube, 0, 0, 0, 1.35, 0.68, 0.72),
    bola(0.42, matNube, -0.52, -0.06, 0.05, 1.15, 0.62, 0.68),
    bola(0.44, matNube, 0.54, -0.04, 0.02, 1.18, 0.64, 0.68)
  );
  n.userData = { x0: nx, vel: 0.08 + idx * 0.025 };
  grupoNubes.add(n);
});
escenaPersona.add(grupoNubes);

// Arboleda estilizada de parque en segundo plano bajo
const matCopaA = mate('#4b9a63', { roughness: 0.85 });
const matCopaB = mate('#367c4f', { roughness: 0.88 });
const matTronco = mate('#7e5638', { roughness: 0.9 });
[[-2.2, -3.5, 1.0], [2.0, -3.7, 1.15], [-0.9, -4.4, 0.85], [1.0, -4.3, 0.92]].forEach(([tx, tz, sc], i) => {
  const arb = new THREE.Group();
  arb.position.set(tx, -0.1, tz);
  arb.scale.setScalar(sc);
  const tronco = malla(new THREE.CylinderGeometry(0.11, 0.16, 1.5, 14), matTronco, 0, 0.75, 0);
  arb.add(
    tronco,
    bola(0.88, i % 2 ? matCopaA : matCopaB, 0, 1.75, 0, 1.1, 0.95, 0.95),
    bola(0.62, matCopaA, 0.45, 1.55, 0.2, 1.05, 0.9, 0.9),
    bola(0.58, matCopaB, -0.45, 1.60, 0.12, 1.0, 0.88, 0.9)
  );
  escenaPersona.add(arb);
});

// Personaje humano reutilizado de policoria_dos_pupilas (cabeza real está a y ≈ persona.alto + 1.27 ≈ 2.60)
const persona = crearPersona('papa', { ropa: 'camisa' });
persona.brilloOjos({ ventana: [-0.45, 0.85, 0.85], reflejo: 1.35, luz: 1.08 });
escenaPersona.add(persona.grupo);

// Filamentos claramente visibles flotando en el cielo despejado ENCIMA de la cabeza (Acto A)
const matGusanoCielo = crearMaterialGusano({
  colorBorde: '#ffffff',
  colorNucleo: '#6dc8f2',
  opacidad: 0.98,
  oscuro: 0.76,
});
const gusanosCieloHero = new THREE.Group();
const cieloDefs = [
  { pos: [-0.26, 3.12, 0.70], esc: 1.05, s: 1.9, anillo: false },
  { pos: [0.28, 3.08, 0.68], esc: 1.0, s: 5.2, anillo: true },
  { pos: [0.02, 3.22, 0.72], esc: 0.90, s: 9.1, anillo: false },
  { pos: [-0.34, 2.88, 0.72], esc: 0.85, s: 13.7, anillo: false },
  { pos: [0.34, 2.86, 0.70], esc: 0.86, s: 17.4, anillo: false },
].map((d) => {
  const m = crearGusano3D({ semilla: d.s, largo: 0.32 * d.esc, radio: 0.017, rizado: 1.18, anillo: d.anillo, material: matGusanoCielo });
  m.position.set(...d.pos);
  gusanosCieloHero.add(m);
  return { m, ...d };
});
escenaPersona.add(gusanosCieloHero);

// Enjambre oscurecido para Acto D (centrado en la altura real de los ojos y ≈ 2.62)
const matGusanoAlarma = crearMaterialGusano({
  colorBorde: '#d6e9ff',
  colorNucleo: '#2f435a',
  opacidad: 0.94,
  oscuro: 0.84,
});
const gusanosAlarma = crearEnjambreGusanos(16, {
  ancho: 1.10,
  alto: 1.15,
  fondo: 0.16,
  escalaMin: 0.55,
  escalaMax: 1.0,
  radioBase: 0.010,
  largoBase: 0.21,
  material: matGusanoAlarma,
  semillaBase: 41.7,
});
gusanosAlarma.grupo.position.set(0.14, 2.66, 0.68);
escenaPersona.add(gusanosAlarma.grupo);

// ================================================================== ACTO B & C: MACRO DEL OJO VIVO + INTERIOR
const escenaMacro = new THREE.Group();
escenaMacro.visible = false;
base.escena.add(escenaMacro);

// Fondo continuo de piel cálida esculpida alrededor de la cuenca ocular
const fondoPiel = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 14),
  new THREE.MeshBasicMaterial({
    map: lienzo(256, 256, (g) => {
      const gr = g.createRadialGradient(128, 122, 26, 128, 128, 175);
      gr.addColorStop(0, '#d88e68');
      gr.addColorStop(0.55, '#c17450');
      gr.addColorStop(1, '#6c3926');
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
    }),
  })
);
fondoPiel.position.set(0, 0, -1.6);
escenaMacro.add(fondoPiel);

// Globo ocular macro de UNA SOLA PUPILA con el shader GLSL refractario de policoria_dos_pupilas
const ojoMacro = crearGlobo({
  radio: 1.08,
  rIris: 0.56,
  venas: 0.60,
  suave: 0.18,
  esclera: '#f3ede7',
  ext: '#1d657c',
  med: '#56b4be',
  int: '#cc8f3e',
  anillo: '#e6ae55',
  anchoAnillo: 0.095,
  fuerzaAnillo: 0.85,
});
ojoMacro.pupilas = (contraccion) => {
  const r = 0.34 * (1 - 0.40 * contraccion);
  ojoMacro.u.uP1.value.set(0, 0, r, 0);
  ojoMacro.u.uP2.value.set(0, 0, r, 0);
};
ojoMacro.pupilas(0.18);
ojoMacro.u.uVentana.value.set(-0.42, 0.58, 0.78);
ojoMacro.u.uReflejo.value = 1.25;
ojoMacro.u.uParpado.value.set(0.50, -0.45, 0.24, 0.76);
escenaMacro.add(ojoMacro.malla);

// Párpados esculpidos continuos en forma de almendra natural, pegados al globo sin huecos
const matPielMacro = mate('#d68b64', { roughness: 0.56, sheen: 0.26, sheenColor: new THREE.Color('#ff835c'), side: THREE.DoubleSide });
const matPestana = mate('#21130d', { roughness: 0.5 });

const crearParpadoContinuo = (arriba) => {
  const geo = new THREE.SphereGeometry(1.135, 96, 56, 0, Math.PI * 2, arriba ? 0.02 : Math.PI * 0.50, Math.PI * 0.48);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i += 1) {
    let x = p.getX(i);
    let y = p.getY(i);
    let z = p.getZ(i);
    const nx = x / 1.135;
    const almendra = Math.max(0, 1 - nx * nx * 1.18);
    const borde = arriba ? 0.10 + 0.44 * almendra : -0.08 - 0.36 * almendra;
    if (arriba && y < borde) y = borde;
    if (!arriba && y > borde) y = borde;
    const dist = Math.abs(y - borde);
    const labio = 1 + 0.032 * Math.exp(-dist * 16);
    p.setXYZ(i, x * labio, y, z * labio);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, matPielMacro);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
const parpadoSup = crearParpadoContinuo(true);
const parpadoInf = crearParpadoContinuo(false);

// Línea fina de pestañas siguiendo exactamente el labio del párpado superior
const curvaPest = new THREE.CatmullRomCurve3(
  Array.from({ length: 15 }, (_, i) => {
    const u = -1 + (2 * i) / 14;
    const x = u * 0.96;
    const alm = Math.max(0, 1 - (x / 1.135) ** 2 * 1.18);
    const y = 0.10 + 0.44 * alm;
    const z = Math.sqrt(Math.max(0.05, 1.155 * 1.155 - x * x - y * y));
    return V3(x, y, z);
  })
);
const lineaPest = new THREE.Mesh(new THREE.TubeGeometry(curvaPest, 44, 0.020, 10, false), matPestana);
// Pliegue natural del párpado superior (ceja / arruga suave)
const cejaMacro = new THREE.Mesh(
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      V3(-1.15, 0.86, 0.36), V3(-0.45, 1.06, 0.56), V3(0.35, 1.04, 0.58), V3(1.12, 0.82, 0.38),
    ]),
    36,
    0.068,
    12,
    false
  ),
  mate('#2f1b11', { roughness: 0.55 })
);
escenaMacro.add(parpadoSup, parpadoInf, lineaPest, cejaMacro);

// Cúpula corneal húmeda
const cupulaCornea = new THREE.Mesh(
  new THREE.SphereGeometry(1.105, 64, 48, 0, Math.PI * 2, 0, Math.PI * 0.34),
  new THREE.MeshPhysicalMaterial({
    color: '#d8f3ff',
    roughness: 0.06,
    metalness: 0,
    transparent: true,
    opacity: 0.14,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    depthWrite: false,
  })
);
cupulaCornea.rotation.x = Math.PI / 2;
cupulaCornea.renderOrder = 10;
escenaMacro.add(cupulaCornea);

// Aro óptico delicado señalando el eje interno
const aroInterior = new THREE.Mesh(
  new THREE.RingGeometry(0.47, 0.495, 64),
  new THREE.MeshBasicMaterial({ color: '#7ee6ff', transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false })
);
aroInterior.position.set(0, 0.01, 1.12);
aroInterior.renderOrder = 12;
escenaMacro.add(aroInterior);

// Filamentos visibles DENTRO del ojo en el macro (4 héroes sleek al inicio → 24 al multiplicarse)
const matGusanoMacroClaro = crearMaterialGusano({
  colorBorde: '#f2fcff',
  colorNucleo: '#7bd8f2',
  opacidad: 0.96,
  oscuro: 0.44,
});
const gusanosMacroHero = new THREE.Group();
const heroesMacro = [
  { pos: [-0.12, 0.08, 1.15], esc: 1.0, s: 2.1, anillo: false },
  { pos: [0.15, -0.05, 1.17], esc: 0.88, s: 5.4, anillo: true },
  { pos: [-0.03, -0.14, 1.16], esc: 0.80, s: 8.8, anillo: false },
  { pos: [0.05, 0.15, 1.15], esc: 0.74, s: 12.2, anillo: false },
].map((d) => {
  const m = crearGusano3D({ semilla: d.s, largo: 0.30 * d.esc, radio: 0.012, rizado: 1.15, anillo: d.anillo, material: matGusanoMacroClaro });
  m.position.set(...d.pos);
  gusanosMacroHero.add(m);
  return { m, ...d };
});
escenaMacro.add(gusanosMacroHero);

const matGusanoMacroLluvia = crearMaterialGusano({
  colorBorde: '#ffd6c2',
  colorNucleo: '#35222c',
  opacidad: 0.92,
  oscuro: 0.82,
});
const lluviaMacro = crearEnjambreGusanos(24, {
  ancho: 1.25,
  alto: 0.72,
  fondo: 0.14,
  escalaMin: 0.46,
  escalaMax: 0.95,
  radioBase: 0.010,
  largoBase: 0.22,
  material: matGusanoMacroLluvia,
  semillaBase: 71.3,
});
lluviaMacro.grupo.position.set(0, 0.03, 1.20);
escenaMacro.add(lluviaMacro.grupo);

// ================================================================== CACHE DE POSE
let ultimaPoseClave = '';

const gancho = {
  id,
  duracion,
  actualizar(ctx, t) {
    const enCielo = t < tDentro - 0.10;
    const enMacro = t >= tDentro - 0.10 && t < tVista - 0.08;
    const enAlarma = t >= tVista - 0.08;

    escenaPersona.visible = enCielo || enAlarma;
    escenaMacro.visible = enMacro;

    // -------------------------------------------------------------- ACTO A: PERSONA MIRANDO AL CIELO
    if (enCielo) {
      const kCielo = lim(t / Math.max(0.01, tDentro));
      base.escena.background = new THREE.Color('#3b90dd');
      sol.color.set('#fff3db');
      sol.intensity = 2.45;
      contra.color.set('#89dbff');
      contra.intensity = 1.65;
      hemi.intensity = 0.88;

      grupoNubes.children.forEach((n) => {
        n.position.x = n.userData.x0 + t * n.userData.vel;
      });

      const claveA = `A_${Math.round(t * 15)}`;
      if (claveA !== ultimaPoseClave) {
        ultimaPoseClave = claveA;
        const miraX = 0.10 + 0.15 * Math.sin(t * 1.4);
        const miraY = 0.30 + 0.07 * Math.cos(t * 1.1);
        persona.posar({
          pos: [0, persona.alto, 0],
          giro: -0.14 + 0.06 * kCielo,
          inclina: -0.06,
          cabeza: [-0.28 - 0.04 * Math.sin(t * 0.9), 0.12 + 0.05 * Math.sin(t * 1.1), 0.03],
          cara: {
            abre: 0.95,
            ceja: 0.35,
            pena: 0.18,
            boca: -0.12,
            abreBoca: 0.014,
            mira: [miraX, miraY],
            luz: 0.52,
          },
        });
      }

      gusanosCieloHero.visible = true;
      gusanosAlarma.grupo.visible = false;
      cieloDefs.forEach((d, idx) => {
        const w = t * (0.85 + idx * 0.16) + idx * 1.8;
        d.m.position.set(
          d.pos[0] + Math.sin(w) * 0.055,
          d.pos[1] + Math.cos(w * 0.85) * 0.04,
          d.pos[2]
        );
        d.m.rotation.z = Math.sin(w * 0.6) * 0.25;
      });

      // Encuadre limpio: cielo con gusanos arriba (y=3.0..3.5), cabeza y ojos en el centro (y=2.60), camisa abajo
      ctx.camara.fov = mez(40, 36, kCielo);
      ctx.camara.updateProjectionMatrix();
      ctx.camara.position.set(mez(0.24, 0.10, kCielo), mez(2.68, 2.74, kCielo), mez(2.75, 2.28, kCielo));
      ctx.camara.lookAt(0.02, 2.72, 0.04);

      rotulos.pintar(t, palabras, {
        camara: ctx.camara,
        rotulos: [
          { texto: '¿FLOTAN AFUERA?', x: 360, y: 120, px: 42, fondo: '#0f2744', color: '#ffffff', bordeCaja: '#8fd8ff', de: 0.12, a: tDentro - 0.12 },
        ],
      });
      return;
    }

    // -------------------------------------------------------------- ACTO B & C: MACRO DEL OJO VIVO
    if (enMacro) {
      const tM = t - (tDentro - 0.10);
      const kMult = paso(t, tMultiplican - 0.15, tMultiplican + 0.75);
      base.escena.background = new THREE.Color('#6a3a29').lerp(new THREE.Color('#28161a'), kMult * 0.7);
      sol.color.set('#fff0d8').lerp(new THREE.Color('#ffd3bc'), kMult * 0.65);
      sol.intensity = mez(2.35, 2.05, kMult);
      contra.color.set('#80d4ff').lerp(new THREE.Color('#ff5e4d'), kMult * 0.8);
      contra.intensity = mez(1.5, 2.2, kMult);
      hemi.intensity = mez(0.75, 0.45, kMult);

      const sacadaX = Math.sin(tM * 1.1) * 0.06 + kMult * Math.sin(tM * 5.2) * 0.05;
      const sacadaY = Math.cos(tM * 0.9) * 0.04 + kMult * Math.cos(tM * 4.4) * 0.03;
      ojoMacro.malla.rotation.set(sacadaY, sacadaX, 0);
      ojoMacro.pupilas(mez(0.22, 0.48, kMult));
      aroInterior.material.color.set('#7ee6ff').lerp(new THREE.Color('#ff6e54'), kMult);
      aroInterior.material.opacity = mez(0.55, 0.78, kMult);

      heroesMacro.forEach((h, idx) => {
        const w = tM * (0.9 + idx * 0.18) + idx * 1.7;
        h.m.position.set(
          h.pos[0] + Math.sin(w) * 0.07,
          h.pos[1] + Math.cos(w * 0.85) * 0.05,
          h.pos[2]
        );
        h.m.rotation.z = Math.sin(w * 0.6) * 0.32;
      });

      const nActivos = Math.round(kMult * lluviaMacro.items.length);
      lluviaMacro.grupo.visible = nActivos > 0;
      lluviaMacro.actualizar(tM * 1.4, 1.0 + 0.4 * kMult, nActivos);

      // Cámara un poco más atrás para enmarcar la almendra completa de párpados y ceja
      ctx.camara.fov = mez(36, 33, kMult);
      ctx.camara.updateProjectionMatrix();
      ctx.camara.position.set(Math.sin(tM * 0.5) * 0.14, 0.06, mez(4.35, 3.85, suave(tM / 3.8)));
      ctx.camara.lookAt(0, 0.05, 0.65);

      rotulos.pintar(t, palabras, {
        camara: ctx.camara,
        flechas: kMult < 0.35 ? [
          { x1: 360, y1: 184, en3d: [-0.08, 0.09, 1.15], color: '#8ae8ff', punteada: true, de: tDentro, a: tMultiplican - 0.15 },
        ] : [],
        rotulos: [
          { texto: 'DENTRO DE TU OJO', x: 360, y: 124, px: 44, fondo: '#0f2538', color: '#8ae8ff', bordeCaja: '#8ae8ff', de: tDentro - 0.05, a: tMultiplican - 0.12 },
          { texto: 'CUANDO SE MULTIPLICAN', x: 360, y: 124, px: 38, fondo: '#6b1914', color: '#ffd966', bordeCaja: '#ff6b4a', de: tMultiplican - 0.05, a: tVista - 0.08 },
        ],
      });
      return;
    }

    // -------------------------------------------------------------- ACTO D: ALARMA SILENCIOSA + SOMBRA DE CORTINA
    const tA = t - (tVista - 0.08);
    const kAlarma = suave(tA / 0.85);
    base.escena.background = new THREE.Color('#1a304d');
    sol.color.set('#ffe4c4');
    sol.intensity = 2.05;
    contra.color.set('#ff5c4a');
    contra.intensity = 2.45;
    hemi.intensity = 0.46;

    const claveD = `D_${Math.round(tA * 15)}`;
    if (claveD !== ultimaPoseClave) {
      ultimaPoseClave = claveD;
      persona.posar({
        pos: [0, persona.alto, 0],
        giro: 0.06,
        inclina: 0.02,
        cabeza: [-0.04, -0.04, -0.02],
        cara: {
          abre: 1.0,
          ceja: 0.72,
          pena: 0.48,
          boca: -0.35,
          abreBoca: 0.032,
          mira: [0.05, 0.04],
          luz: 0.25,
        },
      });
    }

    gusanosCieloHero.visible = false;
    gusanosAlarma.grupo.visible = true;
    gusanosAlarma.actualizar(t * 1.35, 1.1, 16);

    // Rostro y ojos perfectamente centrados (cabeza en y ≈ 2.60) debajo del rótulo y arriba de subtítulos
    ctx.camara.fov = 35;
    ctx.camara.updateProjectionMatrix();
    ctx.camara.position.set(mez(-0.10, -0.16, kAlarma), 2.58, mez(1.92, 1.72, kAlarma));
    ctx.camara.lookAt(0.02, 2.58, 0.08);

    rotulos.pintar(t, palabras, {
      camara: ctx.camara,
      cortina: mez(0.35, 0.94, kAlarma),
      rotulos: [
        { texto: 'SIN NINGÚN DOLOR', x: 360, y: 124, px: 44, fondo: '#c92a2a', color: '#ffffff', bordeCaja: '#ff9c94', de: tVista - 0.05, a: duracion + 1 },
      ],
    });
  },
};

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
