// Plató común: luces, reflejos, fondo, cámara con foco y capa de letras. Cada beat construye su grupo y llama a `enfocar`.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { precargarFuentes } from '@libreria/laboratorio2d/index.js';
import { azar, paso } from './ruido3d.js';

const color = (h) => new THREE.Color(h);
function reflejos(renderizador) {
  const e = new THREE.Scene(); e.background = color('#1c110b');
  const panel = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  panel('#fff3e0', 10, 4.4, 2.6, -2.5, 7, -3.5); panel('#ffd2a0', 5, 1.4, 6, 7, 2.5, 0); panel('#ffe8d0', 1.7, 5, 4, -6, 2, 5); panel('#5a2a12', 1, 20, 20, 0, -6, 0); panel('#fff', 7, 0.9, 4, -5, 4, -5); panel('#ffdcb8', 1.2, 6, 6, 7, 1.5, 6);
  const g = new THREE.PMREMGenerator(renderizador), t = g.fromScene(e, 0.02).texture; g.dispose(); return t;
}
export function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const fondoTex = (a, b, luces) => lienzo(720, 1280, (x, w, h) => {
  const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  luces.forEach(([px, py, r, c, o]) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, c); g.addColorStop(0.75, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = o; x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); });
});

let E = null;
export async function crearEstudio(contenedor) {
  await precargarFuentes('/libreria/fuentes');
  const base = crearEscenaBase({ contenedor, colorFondo: 0x170703, tipoCamara: 'perspectiva', fov: 30, grosorContorno: 0 }), { escena, camara, renderizador } = base;
  [...escena.children].forEach((o) => { if (o !== camara) escena.remove(o); });
  renderizador.toneMapping = THREE.ACESFilmicToneMapping; renderizador.toneMappingExposure = 1.05; renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  escena.environment = reflejos(renderizador);
  const luz = new THREE.SpotLight('#ffe3bd', 420, 40, 0.5, 0.75, 2); luz.castShadow = true; luz.shadow.mapSize.set(2048, 2048); luz.shadow.camera.near = 3; luz.shadow.camera.far = 25; luz.shadow.bias = -0.001; luz.shadow.normalBias = 0.025; luz.shadow.radius = 5;
  const contra = new THREE.SpotLight('#ff9a4a', 260, 40, 0.6, 0.8, 2), relleno = new THREE.HemisphereLight('#ffe6cc', '#4a2412', 0.5), frente = new THREE.DirectionalLight('#fff0dc', 0.5);
  escena.add(luz, luz.target, contra, contra.target, relleno, frente);
  const mat = (t) => new THREE.Mesh(new THREE.PlaneGeometry(10.4, 18.4), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, depthWrite: false }));
  const calido = mat(fondoTex('#3a1206', '#170703', [[150, 330, 120, '#ff5a1c', 0.5], [560, 250, 150, '#ffb04a', 0.42], [400, 470, 70, '#ff8a2a', 0.4], [650, 520, 90, '#e8380f', 0.4], [60, 560, 80, '#ffc870', 0.3], [300, 180, 60, '#ffd890', 0.35]]));
  const frio = mat(fondoTex('#39434a', '#20262a', [[170, 340, 150, '#8fa6b8', 0.25], [560, 420, 130, '#a9b8c0', 0.2]]));
  escena.add(calido, frio);
  const capa = document.createElement('div'); Object.assign(capa.style, { position: 'absolute', inset: '0', zIndex: 5000, pointerEvents: 'none' }); contenedor.appendChild(capa);
  E = { base, escena, camara, luz, contra, relleno, frente, calido, frio, capa, grupos: [], capas: [] };
  return E;
}

/** Grupo 3D y capa de letras propios de un beat. */
export function crearEspacio() {
  const g = new THREE.Group(), d = document.createElement('div'); Object.assign(d.style, { position: 'absolute', inset: '0', display: 'none' });
  E.escena.add(g); E.capa.appendChild(d); E.grupos.push(g); E.capas.push(d);
  return { g, capa: d, activar() { E.grupos.forEach((x) => { x.visible = x === g; }); E.capas.forEach((x) => { x.style.display = x === d ? 'block' : 'none'; }); } };
}

const v = new THREE.Vector3(), w = new THREE.Vector3();
/** Cámara y luz de un plano. `frio` 0..1; `luzEn` centra la luz; `foco` distancia o punto. */
export function enfocar(pos, obj, { frio = 0, luzEn = [0, 0, 0], foco = null, radio = 8, nitida = 2.4, fov = 30, fuerza = 1, arriba = false, luzPos = [-4.5, 9.5, 2.6], sube = 85, angulo = 0.5 } = {}) {
  const { camara: c } = E; if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
  c.up.set(0, arriba ? 0 : 1, arriba ? -1 : 0); c.position.set(...pos); c.lookAt(...obj); c.setViewOffset(720, 1280, 0, sube, 720, 1280); c.updateMatrixWorld(true); c.getWorldDirection(v);
  const esc = Math.tan((fov * Math.PI) / 360) / Math.tan(Math.PI / 12);
  for (const f of [E.calido, E.frio]) { f.position.copy(c.position).addScaledVector(v, 32); f.quaternion.copy(c.quaternion); f.scale.setScalar(esc * 1.16); }
  E.calido.visible = frio < 0.5; E.frio.visible = frio >= 0.5;
  E.luz.position.set(luzEn[0] + luzPos[0], luzEn[1] + luzPos[1], luzEn[2] + luzPos[2]); E.luz.target.position.set(...luzEn); E.contra.position.set(luzEn[0] + 4.5, luzEn[1] + 5, luzEn[2] - 6.5); E.contra.target.position.set(...luzEn); E.luz.target.updateMatrixWorld(); E.contra.target.updateMatrixWorld();
  E.luz.angle = angulo; E.luz.color.set('#ffe3bd').lerp(color('#dfeaf4'), frio); E.luz.intensity = 420 * fuerza * (1 - 0.15 * frio); E.contra.intensity = (260 - 190 * frio) * fuerza; E.contra.color.set('#ff9a4a').lerp(color('#9ec3e6'), frio); E.relleno.intensity = (0.5 + 0.35 * frio) * fuerza; E.frente.intensity = 0.5 * fuerza; E.frente.position.set(0.6, 2.2, 9); E.escena.environmentIntensity = 0.35 + 0.65 * fuerza;
  const d = Array.isArray(foco) ? c.position.distanceTo(w.set(...foco)) : foco ?? c.position.distanceTo(w.set(...obj));
  E.base.configurarDesenfoqueOptico({ activo: true, autoFoco: false, distanciaFoco: d, zonaNitida: nitida, rangoDesenfoque: 7, radioMaxPx: radio, bloomIntensidad: 0.12, vinetaIntensidad: 0.45, granoIntensidad: 0 });
}

// ---------- letras ----------
/** Rótulo de cantidad: número grande y nombre. Devuelve `poner(p)` con p 0..1. */
export function crearRotulo(capa, { grande, chico = '', x = 360, y = 110, tam = 74, tono = '#ffd36b', ancho = 640 }) {
  const d = document.createElement('div'); Object.assign(d.style, { position: 'absolute', left: `${x - ancho / 2}px`, top: `${y}px`, width: `${ancho}px`, textAlign: 'center', color: tono, font: `800 ${tam}px/1 'Bricolage Grotesque','Montserrat',sans-serif`, letterSpacing: '-1px', textShadow: '0 3px 0 rgba(20,6,0,.6), 0 4px 24px rgba(20,6,0,.85)', opacity: 0 });
  d.textContent = grande; if (chico) { const s = document.createElement('div'); Object.assign(s.style, { color: '#fff7ea', fontSize: `${Math.max(34, Math.round(tam * 0.52))}px`, letterSpacing: '0', marginTop: '6px', whiteSpace: 'pre-line' }); s.textContent = chico; d.appendChild(s); }
  capa.appendChild(d); return { d, poner(p) { d.style.opacity = Math.min(1, p * 1.6); d.style.transform = `translateY(${(1 - p) * 26}px) scale(${0.9 + 0.1 * p})`; } };
}
/** Reloj dibujado alrededor de algo: 60 marcas, arco que se llena y aguja. */
export function crearReloj(capa, { x = 360, y = 560, r = 250, tono = '#ffd36b' } = {}) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 720 1280'); Object.assign(s.style, { position: 'absolute', inset: '0', width: '720px', height: '1280px', filter: 'drop-shadow(0 2px 8px rgba(0,0,0,.7))' }); capa.appendChild(s);
  const nodo = (t, a) => { const e = document.createElementNS(NS, t); Object.entries(a).forEach(([k, z]) => e.setAttribute(k, z)); s.appendChild(e); return e; }, L = 2 * Math.PI * r;
  const marcas = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 6.28318, l = i % 5 ? 12 : 26; return nodo('line', { x1: x + Math.sin(a) * (r - 22), y1: y - Math.cos(a) * (r - 22), x2: x + Math.sin(a) * (r - 22 - l), y2: y - Math.cos(a) * (r - 22 - l), stroke: '#fff7ea', 'stroke-width': i % 5 ? 4 : 8, 'stroke-linecap': 'round' }); });
  nodo('circle', { cx: x, cy: y, r, fill: 'none', stroke: 'rgba(255,247,234,.28)', 'stroke-width': 14 });
  const arco = nodo('circle', { cx: x, cy: y, r, fill: 'none', stroke: tono, 'stroke-width': 14, 'stroke-linecap': 'round', transform: `rotate(-90 ${x} ${y})`, 'stroke-dasharray': `0 ${L}` });
  const punta = nodo('circle', { r: 17, fill: '#fff7ea' });
  return { s, poner(dibujo, lleno, op = 1) { s.style.opacity = op; marcas.forEach((m, i) => { m.setAttribute('opacity', paso(i / 60, i / 60 + 0.06, dibujo * 1.06)); }); arco.setAttribute('stroke-dasharray', `${Math.max(0.001, lleno) * L} ${L}`); const a = lleno * 6.28318; punta.setAttribute('cx', x + Math.sin(a) * r); punta.setAttribute('cy', y - Math.cos(a) * r); punta.setAttribute('opacity', dibujo); } };
}

// ---------- vapor y humedad ----------
let niebla = null;
export function crearVapor(n = 7, op = 0.2, { ancho = 1.6, alto = 2.6, desde = 0.7 } = {}) {
  niebla ||= lienzo(256, 256, (x) => { for (let i = 0; i < 30; i += 1) { const r = 26 + azar(i) * 44, px = 128 + (azar(i + 40) - 0.5) * 110, py = 128 + (azar(i + 80) - 0.5) * 110, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } });
  const g = new THREE.Group(); for (let i = 0; i < n; i += 1) g.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: niebla, transparent: true, opacity: 0, depthWrite: false, color: '#ffe9d2' })));
  return { g, poner(s, k = 1) { g.children.forEach((x, i) => { const u = (((s * 0.42 + i / n) % 1) + 1) % 1; x.position.set((azar(i) - 0.5) * ancho + Math.sin(u * 4 + i) * 0.2, desde + u * alto, (azar(i + 5) - 0.5) * 0.8); x.scale.set(0.8 + u * 1.3, 1.1 + u * 2, 1); x.material.opacity = k * op * Math.sin(u * Math.PI); x.material.rotation = i + u; }); } };
}
