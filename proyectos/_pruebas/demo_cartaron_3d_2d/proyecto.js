// Orquestador de la demo híbrida 3D + 2D (estilo cartoon).
// Síncrono, siguiendo el patrón de proyectos/_pruebas/armado_mesa/proyecto.js.
// Sin guion.json ni audio: duraciones fijas en proyecto.json (4 s por beat, 12 s total).
// Todo determinista (sin Date.now / performance.now / Math.random).
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import { camaraPorPlanos, aplicarMovimientoCamara } from '@motor/camaraPlanos.js';
import manifiesto from './proyecto.json';

// ---------- Personaje 3D con rostro 2D (canvas texture) ----------
function crearPersonaje3D({ nombre, semilla = 1, escala = 1, altura = 1.7, x = 0, z = 0 }) {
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

const contenedor = document.getElementById('app');

const base = crearEscenaBase({
  contenedor,
  colorFondo: 0x91aac0,
  frustumAltura: 8.4,
  grosorContorno: 1.3,
});

base.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });

const hud = crearHUD({ contenedor });

// Suelo y fondo
const suelo = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshToonMaterial({ color: 0x97bc67 }));
suelo.rotation.x = -Math.PI / 2; suelo.position.y = 0; suelo.receiveShadow = true; suelo.name = 'suelo_demo';
base.escena.add(suelo);

const fondo = new THREE.Mesh(new THREE.BoxGeometry(22, 10, 1), new THREE.MeshToonMaterial({ color: 0xb8d0ec }));
fondo.position.set(0, 5, -10); fondo.name = 'fondo_demo';
base.escena.add(fondo);

// Personajes
const ana = crearPersonaje3D({ nombre: 'ana', semilla: 7, altura: 1.7, x: -2, z: 0 });
const luis = crearPersonaje3D({ nombre: 'luis', semilla: 11, altura: 1.75, x: 2, z: 0 });
base.escena.add(ana.grupo); base.escena.add(luis.grupo);

// Sujetos para camaraPorPlanos
const sujetos = new Map();
sujetos.set('ana', { p: ana.grupo.position, mira: ana.cabeza.position.clone().add(ana.grupo.position), tam: 1.7 });
sujetos.set('luis', { p: luis.grupo.position, mira: luis.cabeza.position.clone().add(luis.grupo.position), tam: 1.75 });

// Planos de camara por beat
const planosPorBeat = {
  beat_01: [
    { t: 0, sujeto: 'ana', tipo: 'general', angulo: 'frente', altura: 'normal', llegada: 1.5 },
    { t: 1.5, sujeto: 'ana', tipo: 'medio', angulo: 'frente', altura: 'normal', mov: 'acercar', intensidad: 1, llegada: 3.0 },
    { t: 3.0, sujeto: 'ana', tipo: 'primer', angulo: 'frente', altura: 'normal', mov: 'acercar', intensidad: 1.5, llegada: 4 },
  ],
  beat_02: [
    { t: 0, sujeto: 'ana', tipo: 'medio', angulo: 'izq', altura: 'normal', mov: 'acercar', intensidad: 0.8, llegada: 1.5 },
    { t: 1.5, sujeto: 'ana', tipo: 'primer', angulo: 'frente', altura: 'normal', mov: 'acercar', intensidad: 1, llegada: 3.0 },
    { t: 3.0, sujeto: 'luis', tipo: 'medio', angulo: 'dcha', altura: 'normal', mov: 'acercar', intensidad: 1, llegada: 4 },
  ],
  beat_03: [
    { t: 0, sujeto: 'ana', tipo: 'primer', angulo: 'frente', altura: 'normal', mov: 'acercar', intensidad: 2.0, llegada: 1.0 },
    { t: 1.0, sujeto: 'ana', tipo: 'dron', angulo: 'frente', altura: 'alto', mov: 'alejar', intensidad: 2.0, llegada: 2.0 },
    { t: 2.0, sujeto: 'ana', tipo: 'primer', angulo: 'frente', altura: 'normal', mov: 'acercar', intensidad: 2.0, llegada: 3.0 },
    { t: 3.0, sujeto: 'ana', tipo: 'medio', angulo: 'frente', altura: 'normal', mov: 'alejar', intensidad: 2.0, llegada: 4 },
    { t: 3.5, sujeto: 'ana', tipo: 'dron', angulo: 'frente', altura: 'alto', mov: 'acercar', intensidad: 2.0, llegada: 4 },
  ],
};

const beats = [];
for (let i = 1; i <= 3; i++) {
  const id = `beat_${String(i).padStart(2, '0')}`;
  const duracion = 4;
  const planos = planosPorBeat[id];
  const movContinuo = i === 1 ? 'acercar' : i === 2 ? 'rodearIzq' : 'rodearIzq';

  const beat = {
    id, duracion,
    preparar(ctx) {},
    actualizar(ctx, tLocal, progreso) {
      const p = Math.max(0, Math.min(1, progreso));
      // Movimiento de cámara directo por beat (bypassea camaraPorPlanos para test)
      const rig = ctx.camaraRig || ctx.rigCamara;
      if (rig && rig.posicion && rig.objetivo) {
        if (i === 1) {
          // Beat 1: panorámica de izquierda a derecha
          rig.posicion.set(-6 + p * 12, 7, 8 - p * 4);
          rig.objetivo.set(0, 1.5, 0);
          rig.zoom = 1.0 + p * 0.5;
        } else if (i === 2) {
          // Beat 2: movimiento en círculo alrededor del sujeto
          const ang = p * Math.PI * 2;
          rig.posicion.set(Math.cos(ang) * 8, 6, Math.sin(ang) * 8);
          rig.objetivo.set(0, 1, 0);
          rig.zoom = 1.0;
        } else if (i === 3) {
          // Beat 3: movimiento dramático de cámara entre frames clave
          // 0% → cerca del personaje (primer plano), 50% → cámara muy alta (dron),
          // 75% → cámara baja (suelo), 92% → muy lejos (plano general)
          if (p < 0.5) {
            rig.posicion.set(0, 2, 3);
            rig.objetivo.set(0, 1.6, 0);
            rig.zoom = 1.5;
          } else if (p < 0.75) {
            rig.posicion.set(0, 15, 0);
            rig.objetivo.set(0, 0, 0);
            rig.zoom = 0.6;
          } else if (p < 0.92) {
            rig.posicion.set(0, 0.3, 1);
            rig.objetivo.set(0, 0.3, 0);
            rig.zoom = 0.4;
          } else {
            rig.posicion.set(10, 10, 10);
            rig.objetivo.set(0, 1, 0);
            rig.zoom = 0.8;
          }
        }
        if (typeof rig.aplicar === 'function') rig.aplicar();
      }
      if (rig && typeof rig.derivaSutil === 'function') rig.derivaSutil(tLocal, 1.0);

      ana.grupo.userData.fase = Math.floor(tLocal * 20) / 10;
      luis.grupo.userData.fase = Math.floor(tLocal * 20) / 10;
      if (i === 1) {
        ana.posar(p < 0.5 ? 'hablar' : 'neutral', p);
        luis.posar('neutral', p);
        ana.actualizarRostro();
      } else if (i === 2) {
        const esSorpresa = p > 0.5;
        ana.posar(esSorpresa ? 'sorpresa' : 'hablar', p);
        ana.cambiarExpresion(esSorpresa ? 'shock' : 'grin');
        luis.posar(esSorpresa ? 'sorpresa' : 'neutral', p);
        luis.cambiarExpresion(esSorpresa ? 'shock' : 'neutral');
      } else if (i === 3) {
        ana.posar('hablar', p);
        ana.cambiarExpresion('smile');
      }

      if (ctx.hud && typeof ctx.hud.mostrarTitularPop === 'function' && p < 0.15) {
        const textos = { beat_01: 'EL HECHO IMPOSIBLE', beat_02: 'LAS APUESTAS SUBEN', beat_03: 'CIERRE CON GIRO' };
        ctx.hud.mostrarTitularPop(textos[id], 'negro', tLocal, 0.12);
      }
    },
  };
  beats.push(beat);
}

const TIEMPOS_AUDIO = {
  beats: [
    { id: 'beat_01', duracionSeg: 4, duracion: 4, inicio: 0 },
    { id: 'beat_02', duracionSeg: 4, duracion: 4, inicio: 4 },
    { id: 'beat_03', duracionSeg: 4, duracion: 4, inicio: 8 },
  ],
  duracionTotal: 12,
};

const lineaTiempo = crearTimeline(base, hud, beats, {
  idProyecto: manifiesto.id,
  fpsPorDefecto: manifiesto.fps || 30,
  tiemposAudio: TIEMPOS_AUDIO,
  cargarTiemposAudio: false,
});

window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
