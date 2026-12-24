// Muestra en Estudio 3D: el gancho actuado. Alivio en el cajero, susto al mirarlo, entrega en ventanilla, manos vacías.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes, crearSubtitulosLab } from '@libreria/laboratorio2d/index.js';
import {
  componerEscena3D, crearPersonajeEstudio3D, crearEscenarioCalleUrbana3D, aplicarLookCine3D,
  crearSombraContacto3D, crearMaterialEstilizado, agregarTinta, tramo, mezcla,
} from '@libreria/estudio3d/index.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
await precargarFuentes('/libreria/fuentes');
const base = crearEscenaBase({ contenedor, colorFondo: 0x111a2e, tipoCamara: 'perspectiva', fov: 40, grosorContorno: 0 });
const { id, duracion } = manifiesto.beats[0];
const palabra = (txt) => anclas[id].palabras.find((p) => p.txt.replace(/[.,]/g, '') === txt).t0;
const T = { mira: palabra('un'), falso: palabra('falso'), banco: palabra('Si'), entrega: palabra('entregas'), vacio: palabra('puedes'), perder: palabra('perder') };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LETRA = "'Bricolage Grotesque', sans-serif";

/* ---------- piezas ---------- */
function lienzo(ancho, alto, pintar) {
  const c = document.createElement('canvas');
  c.width = ancho; c.height = alto;
  pintar(c.getContext('2d'), ancho, alto);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function caja(padre, [w, h, d], [x, y, z], color, op = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), crearMaterialEstilizado({ color, rugosidad: 0.6, metalicidad: 0.1 }));
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (op.tinta !== false) agregarTinta(m, { color: 0x10142a, grosor: 1.015, opacidad: 0.6 });
  padre.add(m);
  return m;
}

// Billete inventado: sin país, sin retrato y con el rótulo «MUESTRA».
function texturaBillete(sello) {
  return lienzo(1024, 480, (c, w, h) => {
    c.fillStyle = '#3fd58a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#1b6b45'; c.lineWidth = 14; c.strokeRect(24, 24, w - 48, h - 48);
    c.lineWidth = 3; c.globalAlpha = 0.45;
    for (let i = 0; i < 25; i += 1) {
      c.beginPath();
      for (let x = 40; x <= w - 40; x += 8) c.lineTo(x, 50 + i * 15.5 + Math.sin(x / 60 + i * 0.7) * 9);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.fillStyle = '#c4f3d8'; c.beginPath(); c.arc(w / 2, h / 2, 150, 0, 7); c.fill();
    c.lineWidth = 10; c.stroke();
    c.fillStyle = '#12523a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 150px ${LETRA}`; c.fillText('100', w / 2, h / 2 + 8);
    c.font = `800 84px ${LETRA}`; c.fillText('100', 140, 96); c.fillText('100', w - 140, h - 88);
    c.font = `800 40px ${LETRA}`; c.fillText('MUESTRA', 160, h - 80);
    if (sello) {
      c.translate(w / 2, h / 2); c.rotate(-0.16);
      c.fillStyle = '#ff4b33'; c.beginPath(); c.roundRect(-370, -115, 740, 230, 34); c.fill();
      c.lineWidth = 16; c.strokeStyle = '#fff'; c.stroke();
      c.fillStyle = '#fff'; c.font = `800 200px ${LETRA}`; c.fillText('FALSO', 0, 12);
    }
  });
}
const TEX = { limpio: texturaBillete(false), falso: texturaBillete(true) };

function crearBillete(ancho = 0.3) {
  const geo = new THREE.PlaneGeometry(ancho, ancho * 0.47, 16, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) pos.setZ(i, Math.cos((pos.getX(i) / ancho) * Math.PI) * ancho * 0.06);
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map: TEX.limpio, side: THREE.DoubleSide, roughness: 0.75, emissive: 0xffffff, emissiveMap: TEX.limpio, emissiveIntensity: 0.28 });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.userData.poner = (falso) => { const x = falso ? TEX.falso : TEX.limpio; if (mat.map !== x) { mat.map = x; mat.emissiveMap = x; mat.needsUpdate = true; } };
  return m;
}

function crearCajero() {
  const g = new THREE.Group();
  const cuerpo = 0x66749f;
  caja(g, [1.0, 1.0, 0.7], [0, 0.5, 0], cuerpo);
  caja(g, [1.0, 1.05, 0.5], [0, 1.52, -0.1], cuerpo);
  caja(g, [1.12, 0.3, 0.78], [0, 2.18, 0], 0x3346f0);
  caja(g, [1.0, 0.07, 0.72], [0, 1.0, 0.03], 0x8794c0);
  const rotulo = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25), new THREE.MeshBasicMaterial({ transparent: true, map: lienzo(800, 200, (c) => {
    c.fillStyle = '#fff'; c.font = `800 140px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAJERO', 400, 108);
  }) }));
  rotulo.position.set(0, 2.18, 0.4);
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.5), new THREE.MeshBasicMaterial({ map: lienzo(740, 500, (c) => {
    c.fillStyle = '#1b2fae'; c.fillRect(0, 0, 740, 500);
    c.fillStyle = '#b9c6ff'; c.font = `800 80px ${LETRA}`; c.fillText('Tu retiro', 60, 140);
    c.fillStyle = '#fff'; c.font = `800 200px ${LETRA}`; c.fillText('$100', 50, 360);
  }) }));
  caja(g, [0.84, 0.6, 0.04], [0, 1.62, 0.16], 0x10142a, { tinta: false });
  pantalla.position.set(0, 1.62, 0.185);
  g.add(rotulo, pantalla);
  for (let i = 0; i < 9; i += 1) caja(g, [0.07, 0.025, 0.05], [-0.33 + (i % 3) * 0.09, 1.045, 0.2 + Math.floor(i / 3) * 0.065], 0xdfe6ff, { tinta: false });
  caja(g, [0.46, 0.15, 0.06], [0.2, 1.2, 0.17], 0x8794c0);
  caja(g, [0.38, 0.045, 0.03], [0.2, 1.2, 0.195], 0x07080f, { tinta: false });
  return g;
}

/* Barba corta: sombra ceñida a la mandíbula, por debajo del rostro pintado. */
function ponerBarba(p, color) {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.95, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, map: lienzo(1024, 256, (c) => {
    // El frente está en los bordes del lienzo: baja bajo la boca y sube hasta la patilla; la nuca queda limpia.
    c.fillStyle = color;
    for (let x = 0; x < 1024; x += 1) {
      const u = Math.min(x, 1024 - x) / 1024;
      if (u > 0.235) continue;
      const alto = 0.56 + 0.44 * Math.min(1, Math.max(0, (u - 0.07) / 0.1)) ** 1.5;
      c.fillRect(x, 256 * (1 - alto), 1, 256 * alto);
    }
  }) });
  const perfil = [[0.01, 0.002], [0.084, 0.022], [0.155, 0.071], [0.201, 0.141], [0.216, 0.21]].map(([x, y]) => new THREE.Vector2(x, y));
  const malla = new THREE.Mesh(new THREE.LatheGeometry(perfil, 40), mat);
  malla.scale.set(1.025, 1, 1.0); malla.renderOrder = 2;
  p.partes.mallaRostro.renderOrder = 3;
  p.partes.cabeza.add(malla);
  // Los cristales van después del rostro: si no, tapan los ojos.
  p.partes.cabeza.traverse((o) => { if (o.geometry?.type === 'CircleGeometry') { o.renderOrder = 5; o.material.depthWrite = false; o.material.opacity = 0.12; } });
}

/* La camisa de la librería es de manga corta: se alarga con la misma tela. */
function mangaLarga(p) {
  for (const lado of ['Izq', 'Der']) {
    const tela = p.partes[`hombro${lado}`].children[0].material;
    const [codo, ante, borde] = p.partes[`antebrazo${lado}`].children;
    codo.material = tela; ante.material = tela; borde.position.y = -0.2; borde.scale.setScalar(0.86);
  }
}

/* Brazo por objetivo: la mano llega al punto pedido (en el mundo) y el codo cae hacia `polo`. */
const L1 = 0.22; const L2 = 0.24;
function llevarMano(p, lado, objetivo, polo = V(0, -1, -0.3)) {
  const hombro = p.partes[`hombro${lado}`]; const brazo = p.partes[`brazo${lado}`]; const ante = p.partes[`antebrazo${lado}`];
  p.grupo.updateWorldMatrix(true, true);
  const v = hombro.worldToLocal(objetivo.clone());
  const d = Math.min(Math.max(v.length(), 0.1), L1 + L2 - 0.004);
  const flex = Math.PI - Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2));
  const A = V(0, -L1 - L2 * Math.cos(flex), L2 * Math.sin(flex)).normalize();
  const N = V(1, 0, 0); const B = N.clone().cross(A);
  const A2 = v.normalize();
  const q = new THREE.Quaternion(); hombro.getWorldQuaternion(q).invert();
  const poloLocal = polo.clone().applyQuaternion(q);
  const B2 = poloLocal.sub(A2.clone().multiplyScalar(poloLocal.dot(A2))).normalize();
  const N2 = A2.clone().cross(B2);
  const desde = new THREE.Matrix4().makeBasis(N, A, B); const hasta = new THREE.Matrix4().makeBasis(N2, A2, B2);
  brazo.quaternion.setFromRotationMatrix(hasta.multiply(desde.transpose()));
  ante.rotation.set(-flex, 0, 0);
}

function crearBanco() {
  const g = new THREE.Group();
  caja(g, [7, 3.6, 0.1], [0, 1.8, -1.5], 0x3a5a86, { tinta: false });
  caja(g, [7, 0.9, 0.06], [0, 0.45, -1.43], 0x28406a, { tinta: false });
  caja(g, [0.1, 3.6, 6], [-3.2, 1.8, 1], 0x32507a, { tinta: false });
  caja(g, [9, 0.1, 9], [0, -0.05, 1], 0x8a93a8, { tinta: false }).castShadow = false;
  const letrero = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), new THREE.MeshBasicMaterial({ map: lienzo(900, 252, (c) => {
    c.fillStyle = '#3346f0'; c.fillRect(0, 0, 900, 252); c.fillStyle = '#fff'; c.font = `800 170px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BANCO', 450, 136);
  }) }));
  letrero.position.set(0.1, 2.35, -1.44);
  g.add(letrero);
  return g;
}

/* ---------- escena ---------- */
const HOMBRE = { modo: '3d_completo', vestuario: 'camisa', lentes: true, pelo: 'pelo_corto', piel: '#E8B187', ropa: '#F7BE3B', pantalon: '#3B4A95', colorPelo: '#3A2318', colorZapatos: '#E9EDF5', altura: 1.75 };
let subtitulos = null;

const gancho = componerEscena3D({
  id,
  duracion,
  atmosfera: null,
  construir(ctx, { grupo }) {
    const calle = new THREE.Group(); const banco = crearBanco();
    const fondo = crearEscenarioCalleUrbana3D({ modo: 'noche', semilla: 4 });
    fondo.fx.grupo.visible = false; // noche seca: nada cruza por delante de la cara
    fondo.grupo.position.set(0, -0.22, 0);
    const cajero = crearCajero(); cajero.position.set(-0.5, 0, -1.45); cajero.rotation.y = 0.5;
    const luz = new THREE.PointLight(0xffe0b0, 5, 6, 1.6); luz.position.set(0.5, 2.9, 0.4);
    const relleno = new THREE.DirectionalLight(0xffe6d0, 0.9); relleno.position.set(0.6, 1.2, 4);
    grupo.add(relleno);
    calle.add(fondo.grupo, cajero, luz);
    const luzBanco = new THREE.PointLight(0xfff1da, 7, 9, 1.4); luzBanco.position.set(-0.4, 2.9, 1.8);
    banco.add(luzBanco);
    const mostrador = new THREE.Group();
    caja(mostrador, [0.5, 0.98, 2.4], [0, 0.49, 0], 0x7a4f35); caja(mostrador, [0.6, 0.06, 2.5], [0, 1.01, 0], 0xd9b287);
    banco.add(mostrador);
    const hombre = crearPersonajeEstudio3D(HOMBRE); ponerBarba(hombre, '#4a3022'); mangaLarga(hombre);
    const cajera = crearPersonajeEstudio3D({ modo: '3d_completo', vestuario: 'traje', pelo: 'pelo_largo', piel: '#C98F68', ropa: '#2B3F7E', pantalon: '#1F2947', colorPelo: '#1E1716', altura: 1.68, semilla: 77 });
    banco.add(cajera.grupo);
    const s = crearSombraContacto3D({ radioX: 0.42, radioZ: 0.34 }); const sombra = s.grupo || s;
    const billete = crearBillete();
    const hueco = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.152), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: lienzo(1024, 480, (c) => {
      c.fillStyle = 'rgba(16,20,42,0.72)'; c.fillRect(20, 20, 984, 440);
      c.strokeStyle = '#fff'; c.lineWidth = 16; c.setLineDash([54, 34]); c.strokeRect(20, 20, 984, 440);
      c.fillStyle = '#fff'; c.font = `800 230px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$100', 512, 256);
    }) }));
    grupo.add(calle, banco, hombre.grupo, sombra, billete, hueco);
    const capa = document.createElement('div');
    capa.style.cssText = 'position:absolute;inset:0;z-index:5000;pointer-events:none';
    contenedor.appendChild(capa);
    subtitulos = crearSubtitulosLab(capa, anclas[id], { enfasis: ['falso', 'reclamar', 'perder', 'dinero'] });
    return { calle, banco, hombre, cajera, sombra, billete, hueco };
  },
  alActivar(ctx) { aplicarLookCine3D(ctx, 'noir_electrico'); },
  planosCamara: [
    { t0: 0, t1: T.mira, tipo: 'deslizar', desdePos: [1.5, 1.6, 2.6], hastaPos: [1.3, 1.6, 2.2], desdeObj: [-0.12, 1.28, -1.1], hastaObj: [-0.1, 1.32, -1.1], fov: 40 },
    { t0: T.mira, t1: T.banco, tipo: 'deslizar', desdePos: [0.25, 1.5, 1.4], hastaPos: [0.2, 1.5, 1.2], desdeObj: [0.12, 1.3, -0.6], hastaObj: [0.12, 1.3, -0.6], fov: 38 },
    { t0: T.banco, t1: T.vacio, tipo: 'deslizar', desdePos: [-0.25, 1.65, 4.6], hastaPos: [-0.12, 1.6, 4.2], desdeObj: [0, 1.15, 0], hastaObj: [0, 1.15, 0], fov: 36 },
    { t0: T.vacio, t1: duracion, tipo: 'deslizar', desdePos: [0.95, 1.6, 1.5], hastaPos: [0.9, 1.55, 1.25], desdeObj: [-0.5, 1.22, 0.05], hastaObj: [-0.5, 1.24, 0.05], fov: 40 },
  ],
  actualizar(ctx, t, p, { elementos: e }) {
    const plano = t < T.mira ? 1 : t < T.banco ? 2 : t < T.vacio ? 3 : 4;
    e.calle.visible = plano <= 2; e.banco.visible = plano >= 3;
    e.cajera.grupo.visible = plano === 3;
    e.billete.visible = plano <= 3; e.hueco.visible = plano === 4;
    const h = e.hombre;
    if (plano === 1) {
      const saca = tramo(t, 0.15, 1.0);
      h.grupo.position.set(0.12, 0, -1.12); h.grupo.rotation.y = -1.0;
      h.actualizar({ animacion: 'respirar', expresion: 'feliz', t, progreso: p, mirada: { x: 0, y: 0.3 }, camara: ctx.camara });
      h.partes.cabeza.rotation.y += 0.8;
      e.billete.position.set(mezcla(-0.17, -0.1, saca), mezcla(1.2, 1.24, saca), mezcla(-1.26, -0.85, saca));
      e.billete.rotation.set(-0.15, mezcla(0.5, 0.4, saca), 0);
      llevarMano(h, 'Der', e.billete.position.clone().add(V(0.13, -0.04, 0.01)));
    } else if (plano === 2) {
      const golpe = tramo(t, T.falso, T.falso + 0.14);
      h.grupo.position.set(0.1, 0, -0.6); h.grupo.rotation.y = 0.1;
      h.actualizar({ animacion: 'respirar', expresion: golpe > 0.3 ? 'sorpresa' : 'confundido', t, progreso: p, mirada: { x: 0, y: golpe > 0.3 ? 0 : 0.6 }, camara: ctx.camara });
      e.billete.position.set(0.12, 1.25, -0.24); e.billete.rotation.set(-0.12, 0.05, 0.04 * (1 - golpe));
      llevarMano(h, 'Der', V(0.28, 1.22, -0.26)); llevarMano(h, 'Izq', V(-0.04, 1.22, -0.26));
    } else if (plano === 3) {
      const pasa = tramo(t, T.entrega, T.entrega + 0.7);
      h.grupo.position.set(-0.47, 0, 0); h.grupo.rotation.y = 0.95;
      h.actualizar({ animacion: 'respirar', expresion: 'triste', t, progreso: p, mirada: { x: 0, y: 0.3 }, camara: ctx.camara });
      e.cajera.grupo.position.set(0.47, 0, 0); e.cajera.grupo.rotation.y = -0.95;
      e.cajera.actualizar({ animacion: 'respirar', expresion: 'neutral', t, progreso: p, mirada: { x: 0, y: 0.3 }, camara: ctx.camara });
      e.billete.position.set(mezcla(-0.02, 0.07, pasa), 1.22, 0.2); e.billete.rotation.set(-0.2, -0.1, 0);
      const suelta = tramo(t, T.entrega + 0.55, T.entrega + 0.95);
      llevarMano(h, 'Izq', e.billete.position.clone().add(V(-0.14, 0, 0)).lerp(V(-0.32, 1.1, 0.3), suelta));
      llevarMano(e.cajera, 'Der', e.billete.position.clone().add(V(mezcla(0.3, 0.14, tramo(t, T.entrega, T.entrega + 0.4)), 0, 0)));
    } else {
      const cae = tramo(t, T.perder, T.perder + 0.5);
      h.grupo.position.set(-0.55, 0, 0); h.grupo.rotation.y = 0.85;
      h.actualizar({ animacion: 'respirar', expresion: cae > 0.3 ? 'triste' : 'confundido', t, progreso: p, mirada: { x: 0, y: 0.5 }, camara: ctx.camara });
      const c = V(-0.28, 1.12, 0.25);
      e.hueco.position.copy(c).add(V(0, 0.05, 0)); e.hueco.lookAt(ctx.camara.position);
      e.hueco.material.opacity = 1 - 0.2 * tramo(t, T.perder, duracion);
      llevarMano(h, 'Der', c.clone().add(V(0.13, -0.06, -0.14))); llevarMano(h, 'Izq', c.clone().add(V(-0.15, -0.06, 0.14)));
    }
    e.billete.userData.poner(t >= T.falso);
    e.sombra.position.set(h.grupo.position.x, 0.012, h.grupo.position.z);
    subtitulos.poner(t);
  },
});

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
