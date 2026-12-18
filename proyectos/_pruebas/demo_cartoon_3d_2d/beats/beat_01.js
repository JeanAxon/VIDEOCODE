// Beat 01 — Hook: plano general de dos personajes 3D con contorno negro,
// acercando progresivamente. Titular 2D en zona segura.
import * as THREE from 'three';
import { camaraPorPlanos, aplicarMovimientoCamara } from '@motor/camaraPlanos.js';

const SUJETOS = new Map([
  ['ana', { p: null, mira: null, tam: 1.7 }],
  ['luis', { p: null, mira: null, tam: 1.75 }],
]);

let ana = null;
let luis = null;
let planos = [];

export const beat01 = {
  id: 'beat_01',
  duracion: 4,
  tipo: 'hook',

  preparar(ctx) {
    // Suelo
    const suelo = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshToonMaterial({ color: 0x97bc67 })
    );
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.y = 0;
    suelo.receiveShadow = true;
    suelo.name = 'suelo_demo';
    ctx.escena.add(suelo);

    // Fondo
    const fondo = new THREE.Mesh(
      new THREE.BoxGeometry(22, 10, 1),
      new THREE.MeshToonMaterial({ color: 0xb8d0ec })
    );
    fondo.position.set(0, 5, -10);
    fondo.name = 'fondo_demo';
    ctx.escena.add(fondo);

    // Prop (detras de los personajes, para no atravesarlos ni hacer clipping)
    const prop = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.8, 0.8),
      new THREE.MeshToonMaterial({ color: 0xe5392e })
    );
    prop.position.set(0, 0.4, 3.5);
    prop.castShadow = true;
    prop.receiveShadow = true;
    prop.name = 'prop_demo';
    ctx.escena.add(prop);

    // Personajes 3D con rostro 2D (importados inline para evitar dependencias de @libreria/)
    ana = crearPersonaje3D({ nombre: 'ana', semilla: 7, altura: 1.7, x: -2, z: 0 });
    luis = crearPersonaje3D({ nombre: 'luis', semilla: 11, altura: 1.75, x: 2, z: 0 });
    ctx.escena.add(ana.grupo);
    ctx.escena.add(luis.grupo);

    SUJETOS.get('ana').p = ana.grupo.position;
    SUJETOS.get('ana').mira = ana.cabeza.position.clone().add(ana.grupo.position);
    SUJETOS.get('luis').p = luis.grupo.position;
    SUJETOS.get('luis').mira = luis.cabeza.position.clone().add(luis.grupo.position);

    planos = [
      { t: 0, sujeto: 'ana', tipo: 'general', angulo: 'frente', altura: 'normal', llegada: 1.5 },
      { t: 1.5, sujeto: 'ana', tipo: 'medio', angulo: 'frente', altura: 'normal', mov: 'acercar', intensidad: 1, llegada: 3.0 },
      { t: 3.0, sujeto: 'ana', tipo: 'primer', angulo: 'frente', altura: 'normal', mov: 'acercar', intensidad: 1.5, llegada: 4 },
    ];
  },

  actualizar(ctx, tLocal, progreso) {
    const p = Math.max(0, Math.min(1, progreso));
    const estado = camaraPorPlanos(planos, tLocal, SUJETOS);
    const estadoConMov = aplicarMovimientoCamara(estado, 'acercar', p, 1.2);
    const rig = ctx.camaraRig || ctx.rigCamara;
    if (rig && rig.posicion && rig.objetivo) {
      rig.posicion.copy(estadoConMov.posicion);
      rig.objetivo.copy(estadoConMov.objetivo);
      rig.zoom = estadoConMov.zoom;
      if (typeof rig.aplicar === 'function') rig.aplicar();
    }
    if (rig && typeof rig.derivaSutil === 'function') rig.derivaSutil(tLocal, 0.6);

    ana.grupo.userData.fase = Math.floor(tLocal * 20) / 10;
    luis.grupo.userData.fase = Math.floor(tLocal * 20) / 10;
    ana.posar(p < 0.5 ? 'hablar' : 'neutral', p);
    luis.posar('neutral', p);
    ana.actualizarRostro();

    if (ctx.hud && typeof ctx.hud.mostrarTitularPop === 'function' && p < 0.15) {
      ctx.hud.mostrarTitularPop('EL HECHO IMPOSIBLE', 'negro', tLocal, 0.12);
    }
  },
};

// ---------- Personaje 3D con rostro 2D (canvas texture) ----------
export function crearPersonaje3D({ nombre, semilla = 1, escala = 1, altura = 1.7, x = 0, z = 0 }) {
  const grupo = new THREE.Group(); grupo.name = nombre; grupo.position.set(x, 0, z);
  const h = altura * 0.22;
  const matPiel = new THREE.MeshToonMaterial({ color: 0xffe2c2 });
  const matRopa = new THREE.MeshToonMaterial({ color: 0xc99d6b });
  const cabeza = new THREE.Mesh(new THREE.BoxGeometry(h * 0.94, h, h * 0.88), matPiel);
  cabeza.name = `${nombre}_cabeza`; cabeza.position.y = altura * 0.78; cabeza.castShadow = true; cabeza.receiveShadow = true;
  grupo.add(cabeza);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(h * 0.9, altura * 0.32, h * 0.75), matRopa);
  torso.name = `${nombre}_torso`; torso.position.y = altura * 0.55; torso.castShadow = true; torso.receiveShadow = true;
  grupo.add(torso);
  const piernaW = h * 0.22; const geoPierna = new THREE.BoxGeometry(piernaW, altura * 0.35, h * 0.25);
  const pIzq = new THREE.Mesh(geoPierna, matRopa); pIzq.name = `${nombre}_pierna_izq`; pIzq.position.set(-h * 0.18, altura * 0.2, 0); pIzq.castShadow = true; pIzq.receiveShadow = true; grupo.add(pIzq);
  const pDer = new THREE.Mesh(geoPierna, matRopa); pDer.name = `${nombre}_pierna_der`; pDer.position.set(h * 0.18, altura * 0.2, 0); pDer.castShadow = true; pDer.receiveShadow = true; grupo.add(pDer);
  const brazoW = h * 0.14; const geoBrazo = new THREE.BoxGeometry(brazoW, altura * 0.25, h * 0.18);
  const bIzq = new THREE.Mesh(geoBrazo, matRopa); bIzq.name = `${nombre}_brazo_izq`; bIzq.position.set(-h * 0.55, altura * 0.62, 0); bIzq.castShadow = true; bIzq.receiveShadow = true; grupo.add(bIzq);
  const bDer = new THREE.Mesh(geoBrazo, matRopa); bDer.name = `${nombre}_brazo_der`; bDer.position.set(h * 0.55, altura * 0.62, 0); bDer.castShadow = true; bDer.receiveShadow = true; grupo.add(bDer);
  const crearContorno = (mesh, grosor = 1.5) => {
    const edges = new THREE.EdgesGeometry(mesh.geometry);
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x141414, linewidth: grosor }));
    line.name = `${mesh.name}_contorno`; line.renderOrder = 1; mesh.add(line); return line;
  };
  crearContorno(cabeza); crearContorno(torso); crearContorno(pIzq); crearContorno(pDer); crearContorno(bIzq); crearContorno(bDer);
  const texRostro = crearTexturaRostro({ expresion: 'neutral' });
  const matRostro = new THREE.MeshBasicMaterial({ map: texRostro, transparent: true });
  const geoRostro = new THREE.PlaneGeometry(h * 1.05, h * 1.05);
  const rostro = new THREE.Mesh(geoRostro, matRostro); rostro.name = `${nombre}_rostro`; rostro.position.set(0, h * 0.05, h * 0.52); rostro.renderOrder = 2;
  cabeza.add(rostro);
  let expresionActual = 'neutral';
  function cambiarExpresion(expresion) {
    expresionActual = expresion; const nueva = crearTexturaRostro({ expresion });
    matRostro.map = nueva; matRostro.map.needsUpdate = true; texRostro.dispose();
  }
  function posar(tipo, progreso = 0) {
    const pp = Math.max(0, Math.min(1, progreso));
    const t = pp * pp * pp * (pp * (6 * pp - 15) + 10);
    const fase = grupo.userData.fase ?? 0; grupo.userData.fase = fase;
    cabeza.rotation.set(0, 0, 0); cabeza.position.set(0, altura * 0.78, 0);
    torso.rotation.set(0, 0, 0); torso.position.set(0, altura * 0.55, 0);
    pIzq.rotation.set(0, 0, 0); pIzq.position.set(-h * 0.18, altura * 0.2, 0);
    pDer.rotation.set(0, 0, 0); pDer.position.set(h * 0.18, altura * 0.2, 0);
    bIzq.rotation.set(0, 0, 0); bIzq.position.set(-h * 0.55, altura * 0.62, 0);
    bDer.rotation.set(0, 0, 0); bDer.position.set(h * 0.55, altura * 0.62, 0);
    const dosPi = Math.PI * 2; const ciclo = (fase * dosPi) % dosPi;
    if (tipo === 'caminar') {
      const angP = Math.sin(ciclo) * 0.25;
      pIzq.rotation.x = -angP; pDer.rotation.x = angP;
      pIzq.position.y = altura * 0.2 + Math.max(0, -Math.sin(ciclo)) * 0.03 * altura;
      pDer.position.y = altura * 0.2 + Math.max(0, Math.sin(ciclo)) * 0.03 * altura;
      bIzq.rotation.z = Math.sin(ciclo + Math.PI) * 0.15; bDer.rotation.z = Math.sin(ciclo) * 0.15;
      grupo.position.x += Math.sin(ciclo) * 0.008 * escala;
    } else if (tipo === 'hablar') {
      const abre = Math.sin(t * Math.PI) * 0.08 * h;
      cabeza.rotation.x = abre * 0.4; cabeza.position.y = altura * 0.78 + abre * 0.15;
    } else if (tipo === 'sorpresa') {
      const asombro = Math.sin(t * Math.PI) * 0.12;
      cabeza.rotation.z = asombro * 0.3; cabeza.position.y = altura * 0.78 + asombro * 0.1;
    }
  }
  function actualizarRostro() {
    const nueva = crearTexturaRostro({ expresion: expresionActual });
    matRostro.map = nueva; matRostro.map.needsUpdate = true; texRostro.dispose();
  }
  return { grupo, cabeza, torso, rostro, posar, cambiarExpresion, actualizarRostro };
}

function crearTexturaRostro({ expresion = 'neutral' }) {
  const w = 300, h = 400; const cx = w / 2, cy = h / 2; const u = 3;
  const skin = '#ffe2c2'; const ink = '#241726';
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const g = canvas.getContext('2d'); g.clearRect(0, 0, w, h); g.fillStyle = '#000000'; g.fillRect(0, 0, w, h);
  const cejas = { neutral: [0, -1], stern: [3, -2], grin: [-3, -3], laugh: [-4, -4], whistle: [-2, -4], nervous: [-3, 2], shock: [-7, -6], relief: [-2, 1], relief_open: [-2, 1], dazed: [-3, 2], pained: [-3, 2], smile: [0, -1], smile_closed: [0, -1], lick: [0, -1] };
  const [dI, dO] = cejas[expresion] ?? cejas.neutral;
  for (const side of [-1, 1]) {
    const x = cx + 7 * u * side; const ey = cy - 20 * u;
    g.beginPath(); g.moveTo(x - 8.5 * u, ey + dI * u); g.lineTo(x + 8.5 * u, ey + dO * u);
    g.lineWidth = 5 * u; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  }
  const ojos = { neutral: 'lid', stern: 'lid', grin: 'happy', laugh: 'squeeze', whistle: 'dash', nervous: 'small', shock: 'shock', relief: 'happy', relief_open: 'happy', dazed: 'spiral', pained: 'squeeze', smile: 'dot', smile_closed: 'happy', lick: 'dot' };
  let k = ojos[expresion] ?? 'lid';
  for (const side of [-1, 1]) {
    const x = cx + 13 * u * side; const ey = cy;
    if (k === 'dot') { g.fillStyle = ink; g.beginPath(); g.ellipse(x, ey, 3.8 * u, 5.5 * u, 0, 0, Math.PI * 2); g.fill(); }
    else if (k === 'small') { g.fillStyle = ink; g.beginPath(); g.ellipse(x, ey, 3 * u, 4.4 * u, 0, 0, Math.PI * 2); g.fill(); }
    else if (k === 'lid') {
      g.fillStyle = ink; g.beginPath(); g.ellipse(x, ey - u, 7 * u, 6 * u, 0, 0, Math.PI); g.fill();
      g.strokeStyle = ink; g.lineWidth = 3.8 * u; g.beginPath(); g.moveTo(x - 9 * u, ey - u); g.lineTo(x + 9 * u, ey - u); g.stroke();
    }
    else if (k === 'dash') { g.strokeStyle = ink; g.lineWidth = 3.8 * u; g.beginPath(); g.moveTo(x - 8.5 * u, ey); g.lineTo(x + 8.5 * u, ey); g.stroke(); }
    else if (k === 'shock') {
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, ey, 11 * u, 11 * u, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = ink; g.lineWidth = 2.6 * u; g.beginPath(); g.ellipse(x, ey, 11 * u, 11 * u, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = ink; g.beginPath(); g.arc(x, ey + 1.5 * u, 3 * u, 0, Math.PI * 2); g.fill();
    }
  }
  const bocas = { neutral: 'dash', stern: 'frown', grin: 'grin', laugh: 'laugh', whistle: 'o', nervous: 'wave', shock: 'O', relief: 'smileWide', relief_open: 'grin', dazed: 'wave', pained: 'teeth', smile: 'smirk', smile_closed: 'smile', lick: 'lick' };
  const kind = bocas[expresion] ?? 'dash'; const mx = cx; const my = cy + 20 * u;
  g.strokeStyle = ink;
  if (kind === 'dash') { g.lineWidth = 4 * u; g.beginPath(); g.moveTo(mx - 5.5 * u, my); g.lineTo(mx + 5.5 * u, my - 0.8 * u); g.stroke(); }
  else if (kind === 'frown') { g.lineWidth = 4 * u; g.beginPath(); g.ellipse(mx, my + 3 * u, 6.5 * u, 3.5 * u, 200 * Math.PI / 180, 340 * Math.PI / 180, false); g.stroke(); }
  else if (kind === 'grin') { g.fillStyle = '#5a1e28'; g.beginPath(); g.ellipse(mx, my - u, 12 * u, 8 * u, 0, 0, Math.PI); g.fill(); g.lineWidth = 3 * u; g.stroke(); }
  else if (kind === 'shock') { g.lineWidth = 3.2 * u; g.beginPath(); g.ellipse(mx, my + 2 * u, 9 * u, 11 * u, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace; textura.minFilter = THREE.LinearFilter; textura.magFilter = THREE.LinearFilter; textura.generateMipmaps = false; textura.needsUpdate = true;
  return textura;
}
