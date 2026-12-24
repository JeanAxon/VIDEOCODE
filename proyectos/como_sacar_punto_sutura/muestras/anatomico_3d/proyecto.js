// Muestra 3D procedural + rótulos 2D: corte transversal anatómico de piel de rodilla,
// lazo de sutura azul, tijera quirúrgica cortando en el lugar equivocado y bacterias arrastradas bajo la piel.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { proyectarEtiquetaSegura } from '@libreria/zonaSegura.js';
import { crearEntornoCieloIBL } from '@proyectos/_pruebas/demo_skill_3d_procedural/utileria/texturasPBR.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / Math.max(1e-5, b - a));
  return t * t * (3 - 2 * t);
};
const hashDet = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

function crearTexturaPiel() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#eab998');
  grad.addColorStop(0.5, '#dfa883');
  grad.addColorStop(1, '#d49873');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = hashDet(i * 3 + 1) * 512;
    const y = hashDet(i * 3 + 2) * 512;
    const r = 1 + hashDet(i * 3 + 3) * 2.4;
    g.fillStyle = i % 2 === 0 ? 'rgba(166, 98, 66, 0.14)' : 'rgba(255, 224, 200, 0.12)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearTexturaDermis() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#d86e68');
  grad.addColorStop(0.55, '#c4524e');
  grad.addColorStop(1, '#a93f3d');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = hashDet(i * 5 + 11) * 512;
    const y = hashDet(i * 5 + 12) * 512;
    const w = 14 + hashDet(i * 5 + 13) * 32;
    g.strokeStyle = i % 3 === 0 ? 'rgba(255, 195, 185, 0.16)' : 'rgba(120, 24, 28, 0.22)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + w * 0.5, y + (hashDet(i) - 0.5) * 14, x + w, y + 3);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearTexturaGrasa() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#d9a441';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 240; i++) {
    const x = hashDet(i * 7 + 3) * 512;
    const y = hashDet(i * 7 + 4) * 512;
    const r = 8 + hashDet(i * 7 + 5) * 16;
    g.fillStyle = i % 2 === 0 ? 'rgba(246, 209, 108, 0.78)' : 'rgba(204, 144, 48, 0.65)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(150, 92, 24, 0.35)';
    g.lineWidth = 1.5;
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function construirBloquePiel() {
  const grupo = new THREE.Group();
  const ancho = 5.4;
  const fondo = 2.2;

  // 1) Capa de grasa subcutánea (base)
  const matGrasa = new THREE.MeshStandardMaterial({
    map: crearTexturaGrasa(),
    roughness: 0.58,
    metalness: 0.04,
  });
  const grasa = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.95, fondo), matGrasa);
  grasa.position.set(0, -1.25, 0);
  grasa.receiveShadow = true;
  grupo.add(grasa);

  // 2) Dermis (capa media) — cara frontal en z = +1.10 para que el corte transversal quede limpio
  const matDermis = new THREE.MeshStandardMaterial({
    map: crearTexturaDermis(),
    roughness: 0.52,
    metalness: 0.05,
  });
  const dermis = new THREE.Mesh(new THREE.BoxGeometry(ancho, 1.15, fondo), matDermis);
  dermis.position.set(0, -0.2, 0);
  dermis.receiveShadow = true;
  grupo.add(dermis);

  // 3) Epidermis superior (dos mitades unidas en la cicatriz central x=0)
  const matPiel = new THREE.MeshStandardMaterial({
    map: crearTexturaPiel(),
    roughness: 0.62,
    metalness: 0.02,
  });
  const epiIzq = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.5 - 0.03, 0.28, fondo + 0.04), matPiel);
  epiIzq.position.set(-ancho * 0.25 - 0.015, 0.51, 0);
  epiIzq.castShadow = true;
  epiIzq.receiveShadow = true;
  grupo.add(epiIzq);

  const epiDer = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.5 - 0.03, 0.28, fondo + 0.04), matPiel);
  epiDer.position.set(ancho * 0.25 + 0.015, 0.51, 0);
  epiDer.castShadow = true;
  epiDer.receiveShadow = true;
  grupo.add(epiDer);

  // Línea de herida / cicatriz cerrada en el centro
  const matHerida = new THREE.MeshStandardMaterial({
    color: 0xa8383b,
    roughness: 0.45,
    metalness: 0.05,
  });
  const cicatriz = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.31, fondo + 0.06), matHerida);
  cicatriz.position.set(0, 0.51, 0);
  grupo.add(cicatriz);

  // Orificios de entrada/salida de la sutura en la epidermis (cerca del plano de corte z = +1.08)
  const matOrificio = new THREE.MeshStandardMaterial({ color: 0x6f2326, roughness: 0.7 });
  for (const xOr of [-0.95, 0.95]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.032, 12, 24), matOrificio);
    aro.rotation.x = Math.PI / 2;
    aro.position.set(xOr, 0.66, 1.02);
    grupo.add(aro);
  }

  // Halo de inflamación bajo la piel en el corte frontal (crece al arrastrar bacterias)
  const matInflamacion = new THREE.MeshStandardMaterial({
    color: 0xff3b30,
    emissive: 0xe11d48,
    emissiveIntensity: 0.95,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const haloInflamacion = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 18), matInflamacion);
  haloInflamacion.scale.set(1.75, 0.68, 0.35);
  haloInflamacion.position.set(0.0, -0.22, 1.05);
  grupo.add(haloInflamacion);

  return { grupo, haloInflamacion, matInflamacion };
}

function construirTijeraQuirurgica() {
  const grupo = new THREE.Group();
  const matAcero = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.9,
    roughness: 0.18,
  });
  const matDorado = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    metalness: 0.85,
    roughness: 0.22,
  });

  const hojaSup = new THREE.Group();
  const filoSup = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.085, 0.045), matAcero);
  filoSup.position.set(-0.55, 0.03, 0.025);
  hojaSup.add(filoSup);
  const mangoSup = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.075, 0.05), matAcero);
  mangoSup.position.set(0.65, 0.09, 0.025);
  mangoSup.rotation.z = 0.09;
  hojaSup.add(mangoSup);
  const aroSup = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 12, 24), matDorado);
  aroSup.position.set(1.48, 0.29, 0.025);
  hojaSup.add(aroSup);

  const hojaInf = new THREE.Group();
  const filoInf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.085, 0.045), matAcero);
  filoInf.position.set(-0.55, -0.03, -0.025);
  hojaInf.add(filoInf);
  const mangoInf = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.075, 0.05), matAcero);
  mangoInf.position.set(0.65, -0.09, -0.025);
  mangoInf.rotation.z = -0.09;
  hojaInf.add(mangoInf);
  const aroInf = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 12, 24), matDorado);
  aroInf.position.set(1.48, -0.29, -0.025);
  hojaInf.add(aroInf);

  const pivote = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.12, 16), matDorado);
  pivote.rotation.x = Math.PI / 2;

  grupo.add(hojaSup, hojaInf, pivote);
  return { grupo, hojaSup, hojaInf };
}

function construirSuturaYBacterias() {
  const grupo = new THREE.Group();
  // Plano frontal del corte transversal (z = 1.12) para ver el lazo superior Y el túnel subcutáneo nítidamente
  const zHilo = 1.12;

  const curvaLazo = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-0.95, 0.65, zHilo),
      new THREE.Vector3(-0.62, 1.18, zHilo),
      new THREE.Vector3(0.0, 1.32, zHilo),
      new THREE.Vector3(0.62, 1.18, zHilo),
      new THREE.Vector3(0.95, 0.65, zHilo),
      new THREE.Vector3(0.76, -0.22, zHilo + 0.02),
      new THREE.Vector3(0.0, -0.52, zHilo + 0.03),
      new THREE.Vector3(-0.76, -0.22, zHilo + 0.02),
    ],
    true,
    'catmullrom',
    0.5
  );

  const puntosSup = [];
  const puntosInf = [];
  for (let i = 0; i <= 36; i++) {
    puntosSup.push(curvaLazo.getPoint((i / 36) * 0.5));
    puntosInf.push(curvaLazo.getPoint(0.5 + (i / 36) * 0.5));
  }

  // Surco oscuro del túnel subcutáneo en la dermis
  const matTunel = new THREE.MeshStandardMaterial({
    color: 0x5c181d,
    roughness: 0.85,
  });
  const mallaTunel = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosInf), 40, 0.1, 12, false),
    matTunel
  );
  mallaTunel.position.z = -0.05;
  grupo.add(mallaTunel);

  const matHiloSucio = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.44,
    metalness: 0.08,
  });
  const matHiloLimpio = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.14,
  });

  const mallaSup = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosSup), 44, 0.06, 12, false),
    matHiloSucio
  );
  mallaSup.castShadow = true;
  const mallaInf = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosInf), 44, 0.058, 12, false),
    matHiloLimpio
  );

  // Nudo quirúrgico en el lado izquierdo del arco superior
  const grupoNudo = new THREE.Group();
  const matNudo = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.1 });
  const bolaNudo = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), matNudo);
  bolaNudo.scale.set(1.25, 0.9, 1.0);
  const cola1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.45, 10), matNudo);
  cola1.position.set(-0.15, 0.2, 0.03);
  cola1.rotation.z = 0.58;
  const cola2 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.42, 10), matNudo);
  cola2.position.set(-0.22, 0.11, -0.03);
  cola2.rotation.z = 1.05;
  grupoNudo.add(bolaNudo, cola1, cola2);
  const posNudoBase = curvaLazo.getPoint(0.12);
  grupoNudo.position.copy(posNudoBase);

  // Bacterias verde-lima brillantes adheridas al tramo expuesto y arrastradas al túnel
  const bacterias = [];
  const matBac = new THREE.MeshStandardMaterial({
    color: 0xbef264,
    emissive: 0x65a30d,
    emissiveIntensity: 0.85,
    roughness: 0.28,
  });
  const geoBac = new THREE.CapsuleGeometry(0.048, 0.09, 6, 10);
  for (let i = 0; i < 18; i++) {
    const uBase = 0.14 + (i / 17) * 0.34;
    const m = new THREE.Mesh(geoBac, matBac);
    const ang = hashDet(i * 13 + 7) * Math.PI * 2;
    const radio = 0.075 + hashDet(i * 13 + 9) * 0.055;
    m.rotation.set(hashDet(i * 3) * 3, hashDet(i * 5) * 3, hashDet(i * 7) * 3);
    grupo.add(m);
    bacterias.push({ mesh: m, uBase, ang, radio });
  }

  // Anillo de alerta roja en el punto de corte equivocado
  const matAlerta = new THREE.MeshBasicMaterial({
    color: 0xff3b30,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const anilloCorteMal = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.28, 28), matAlerta);
  const posCorteMal = curvaLazo.getPoint(0.36);
  anilloCorteMal.position.set(posCorteMal.x, posCorteMal.y, posCorteMal.z + 0.14);

  grupo.add(mallaSup, mallaInf, grupoNudo, anilloCorteMal);

  return {
    grupo,
    curvaLazo,
    grupoNudo,
    posNudoBase,
    bacterias,
    anilloCorteMal,
    matAlerta,
    posCorteMal,
  };
}

const contenedor = document.getElementById('app');
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0x0b1523,
  tipoCamara: 'perspectiva',
  fov: 38,
  grosorContorno: 0,
});
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 1.08;
base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
base.escena.environment = crearEntornoCieloIBL(base.renderizador);

base.escena.add(new THREE.HemisphereLight(0xd8ecff, 0x261a20, 0.9));
const luzClave = new THREE.DirectionalLight(0xfff4e6, 1.55);
luzClave.position.set(5.5, 8.5, 7.5);
luzClave.castShadow = true;
base.escena.add(luzClave);

const luzBorde = new THREE.DirectionalLight(0x52a8ff, 0.9);
luzBorde.position.set(-6.0, 3.5, -4.0);
base.escena.add(luzBorde);

const piel = construirBloquePiel();
base.escena.add(piel.grupo);

const sutura = construirSuturaYBacterias();
base.escena.add(sutura.grupo);

const tijera = construirTijeraQuirurgica();
base.escena.add(tijera.grupo);

// Rótulo 2D clínico compacto en banda superior (combinación 3d_con_rotulos_2d) — nunca tapa la dermis
const insignia2D = document.createElement('div');
Object.assign(insignia2D.style, {
  position: 'absolute',
  left: '50%',
  top: '234px',
  transform: 'translateX(-50%)',
  padding: '10px 22px',
  borderRadius: '14px',
  background: 'rgba(15, 23, 42, 0.88)',
  border: '2px solid #ef4444',
  color: '#f8fafc',
  fontFamily: '"Montserrat", "Segoe UI", system-ui, sans-serif',
  fontWeight: '700',
  fontSize: '26px',
  letterSpacing: '0.03em',
  whiteSpace: 'nowrap',
  boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
  zIndex: '5400',
  opacity: '0',
  pointerEvents: 'none',
});
insignia2D.innerHTML = '<span style="color:#f87171">✕ CORTE EN ZONA SUCIA</span>';
contenedor.appendChild(insignia2D);

// Banda de subtítulo sincronizado (zona segura y = 898–956, con píldora oscura legible)
const subWrap = document.createElement('div');
Object.assign(subWrap.style, {
  position: 'absolute',
  left: '40px',
  right: '40px',
  top: '896px',
  display: 'flex',
  justifyContent: 'center',
  zIndex: '5500',
  pointerEvents: 'none',
});
const subEl = document.createElement('div');
Object.assign(subEl.style, {
  padding: '10px 24px',
  borderRadius: '14px',
  background: 'rgba(10, 16, 28, 0.82)',
  fontFamily: '"Montserrat", "Segoe UI", system-ui, sans-serif',
  fontWeight: '800',
  fontSize: '34px',
  lineHeight: '1.15',
  color: '#f8fafc',
  textAlign: 'center',
});
subWrap.appendChild(subEl);
contenedor.appendChild(subWrap);

const hud = crearHUD({ contenedor });
const { id, duracion } = manifiesto.beats[0];
const palabras = anclas[id]?.palabras || [];

const nodoCorteMal = new THREE.Object3D();
nodoCorteMal.position.copy(sutura.posCorteMal).add(new THREE.Vector3(0.0, 0.35, 0.1));
base.escena.add(nodoCorteMal);

const nodoBacterias = new THREE.Object3D();
nodoBacterias.position.set(0.0, -0.58, 1.2);
base.escena.add(nodoBacterias);

const gancho = {
  id,
  duracion,
  actualizar(ctx, t) {
    // 1. Cámara cinematográfica en ligero push-in hacia el corte transversal
    const p = clamp01(t / duracion);
    const ang = -0.16 + smoothstep(0, 1, p) * 0.24;
    const dist = 6.9 - smoothstep(0.15, 0.85, p) * 0.9;
    ctx.camara.position.set(Math.sin(ang) * dist, 1.35 - smoothstep(0.45, 0.95, p) * 0.32, 1.1 + Math.cos(ang) * dist);
    ctx.camara.lookAt(0, 0.18, 1.0);

    // 2. Tijera entra claramente en escena (0.0 -> 2.3 s) y corta en "toca" (2.44 s)
    const pAcercar = smoothstep(0.05, 2.0, t);
    const pCorte = smoothstep(2.2, 2.55, t);
    const pRetira = smoothstep(2.75, 3.45, t);
    const xTij = 2.45 - pAcercar * 1.15 + pRetira * 1.35;
    const yTij = 1.65 - pAcercar * 0.56 + pRetira * 0.6;
    tijera.grupo.position.set(xTij, yTij, 1.25);
    tijera.grupo.rotation.set(0.08, -0.12, 0.26);
    const apertura = 0.28 * (1 - pCorte) + 0.03;
    tijera.hojaSup.rotation.z = apertura;
    tijera.hojaInf.rotation.z = -apertura;

    // 3. Pulso de alerta roja al cortar donde no toca
    const pulsoMal = smoothstep(2.25, 2.5, t) * (1 - smoothstep(3.6, 4.3, t));
    sutura.matAlerta.opacity = pulsoMal * 0.92;
    const escAlerta = 0.88 + Math.sin(t * 14) * 0.1 + pulsoMal * 0.22;
    sutura.anilloCorteMal.scale.set(escAlerta, escAlerta, 1);

    // 4. Arrastre de bacterias bajo la piel (2.75 -> 5.06 s)
    const pArrastre = smoothstep(2.75, 4.95, t);
    sutura.grupoNudo.position.set(
      sutura.posNudoBase.x - pArrastre * 0.18,
      sutura.posNudoBase.y + pArrastre * 0.32,
      sutura.posNudoBase.z
    );

    // Bacterias se deslizan desde la parte expuesta (u < 0.5) hacia el túnel subcutáneo (u > 0.5)
    for (let i = 0; i < sutura.bacterias.length; i++) {
      const b = sutura.bacterias[i];
      const uActual = (b.uBase + pArrastre * 0.44) % 1.0;
      const pt = sutura.curvaLazo.getPoint(uActual);
      const vib = Math.sin(t * 7 + i) * 0.015;
      b.mesh.position.set(
        pt.x + Math.cos(b.ang) * b.radio * 0.55,
        pt.y + Math.sin(b.ang) * b.radio * 0.55 + vib,
        pt.z + 0.08
      );
      const escalaBac = 1.0 + pArrastre * 0.32;
      b.mesh.scale.setScalar(escalaBac);
    }

    // Inflamación roja visible en la dermis al entrar las bacterias
    piel.matInflamacion.opacity = smoothstep(3.15, 4.75, t) * 0.52;

    // 5. Rótulos 2D (combinación 3d_con_rotulos_2d) + etiquetas 3D sin solape
    ctx.hud.fijarTitular('EL CORTE QUE INFECTA', 'blanco', 1);
    insignia2D.style.opacity = String(smoothstep(2.35, 2.75, t));

    ctx.hud.limpiarEtiquetas3D();
    if (t >= 1.3 && t <= 3.3) {
      proyectarEtiquetaSegura(ctx, nodoCorteMal.position, 'CORTE EQUIVOCADO', smoothstep(1.3, 1.8, t), {
        desfaseX: -30,
        desfaseY: -75,
      });
    }
    if (t >= 3.3) {
      proyectarEtiquetaSegura(ctx, nodoBacterias.position, 'BACTERIAS BAJO LA PIEL', smoothstep(3.3, 3.75, t), {
        desfaseX: 0,
        desfaseY: 45,
      });
    }

    const fraseActiva = palabras
      .filter((w) => t >= w.t0 - 0.05 && t <= w.t1 + 0.85)
      .slice(-4)
      .map((w) => w.txt)
      .join(' ');
    subEl.textContent = fraseActiva || 'Cortar un punto de tu rodilla';
  },
};

crearTimeline(base, hud, sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
