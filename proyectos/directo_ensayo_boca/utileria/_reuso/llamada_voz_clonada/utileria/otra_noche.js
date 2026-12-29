// Otra noche en la misma entrada (beats 14 y 15): bata, lámpara de pie encendida, reloj de pared y un número desconocido en el celular.
// `otraNoche(e)` se construye solo si un beat la pide. Envuelve al mundo: no cambia `mundo.js` ni `noche.js`.
import * as THREE from 'three';
import { V3, malla, caja, cilindro, bola, tubo, mate, lienzo } from './malla.js';
import { PUERTA, crearCelular } from './entrada.js';
import { posarConTelefono, OREJA_CAPUCHA } from './elenco.js';
import { madreDeNoche } from './bata.js';

function lampara() {
  const g = new THREE.Group(); const m = mate('#7a5132', { roughness: 0.5 }); g.add(cilindro(0.20, 0.23, 0.05, m, 0, 0.025, 0), cilindro(0.022, 0.022, 2.35, m, 0, 1.2, 0));
  const tela = new THREE.MeshStandardMaterial({ color: '#f6dcae', emissive: '#ffbf6b', emissiveIntensity: 0.85, roughness: 1, side: THREE.DoubleSide }); const s = malla(new THREE.CylinderGeometry(0.22, 0.36, 0.50, 60, 1, true), tela, 0, 2.52, 0); s.castShadow = false; g.add(s);
  for (const [r, y] of [[0.36, 2.27], [0.22, 2.77]]) { const a = malla(new THREE.TorusGeometry(r, 0.010, 10, 60), mate('#b98b4e'), 0, y, 0); a.rotation.x = Math.PI / 2; a.castShadow = false; g.add(a); } const f = bola(0.07, new THREE.MeshBasicMaterial({ color: '#fff3d4' }), 0, 2.45, 0); f.castShadow = false; g.add(f); return g;
}
function relojPared(h = 11, m = 40) {
  const g = new THREE.Group(); const t = lienzo(512, 512, (c) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); c.fillStyle = '#2b2f38'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 66px SoraVideo, sans-serif'; for (let i = 1; i <= 12; i += 1) { const a = (i / 12) * Math.PI * 2; c.fillText(String(i), Math.sin(a) * 186, -Math.cos(a) * 186 + 4); } });
  const d = malla(new THREE.CircleGeometry(0.26, 60), mate('#ffffff', { map: t, roughness: 0.8 }), 0, 0, 0.03); d.castShadow = false; const aro = malla(new THREE.TorusGeometry(0.27, 0.026, 14, 70), mate('#8a5a34', { roughness: 0.5 }), 0, 0, 0.02); g.add(d, aro);
  const aguja = (l, w, a, z) => { const q = new THREE.Group(); q.add(caja(w, l, 0.008, mate('#23262e'), 0, l / 2 - 0.02, z, 0.003)); q.rotation.z = -a; g.add(q); }; aguja(0.135, 0.020, ((h % 12) + m / 60) / 12 * Math.PI * 2, 0.040); aguja(0.195, 0.013, m / 60 * Math.PI * 2, 0.050); g.add(cilindro(0.016, 0.016, 0.02, mate('#c0392b'), 0, 0, 0.05)); return g;
}
/** Ventana de noche: cielo oscuro, luna y estrellas. Nadie fuera: da al cielo, no a la calle. */
function ventanaNoche() {
  const g = new THREE.Group(); const W = 0.92; const H = 1.12; const t = lienzo(736, 896, (c, w, h) => { const f = c.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#0b1638'); f.addColorStop(1, '#2b4684'); c.fillStyle = f; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6d6'; c.beginPath(); c.arc(520, 230, 92, 0, 7); c.fill(); c.fillStyle = '#122049'; c.beginPath(); c.arc(480, 208, 84, 0, 7); c.fill(); c.fillStyle = '#ffffff'; for (const [x, y, r] of [[90, 120, 7], [210, 260, 5], [300, 90, 6], [130, 430, 5], [610, 420, 6], [440, 520, 5], [250, 610, 6], [640, 90, 5], [80, 720, 5], [560, 700, 5]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
  const v = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); v.position.z = 0.012; g.add(v); const m = mate('#f7f2e6', { roughness: 0.55 }); for (const s of [-1, 1]) g.add(caja(0.08, H + 0.16, 0.07, m, s * (W / 2 + 0.04), 0, 0.02, 0.012), caja(W + 0.16, 0.08, 0.07, m, 0, s * (H / 2 + 0.04), 0.02, 0.012)); g.add(caja(0.035, H, 0.04, m, 0, 0, 0.02, 0.008), caja(W, 0.035, 0.04, m, 0, 0, 0.02, 0.008), caja(W + 0.26, 0.05, 0.14, m, 0, -H / 2 - 0.09, 0.05, 0.015)); return g;
}
/** La boca de él hablando desde su cuarto gris, dibujada una vez en varias aberturas. */
function bocas(e) {
  const r = e.base.renderizador; const O = e.otro; e.sueter.poner(); const esc = new THREE.Scene(); esc.background = new THREE.Color('#7f868d'); esc.environment = e.base.escena.environment; esc.environmentIntensity = 0.30;
  const l = new THREE.DirectionalLight('#eef2f7', 2.3); l.position.set(-1.4, 3.2, 5); l.target.position.set(0, 2.2, 0); esc.add(l, l.target, new THREE.HemisphereLight('#e4e9f0', '#8a8f96', 1.1)); const rojo = new THREE.Color(O.ficha.labio || '#8f4430').getHex(); const labios = new Set(); O.cabeza.traverse((q) => { if (q.isMesh && q.material.color?.getHex() === rojo) labios.add(q.material); }); for (const q of labios) q.color.set('#6b4636'); // labios apagados, solo en este retrato
  const padre = O.grupo.parent; const suyo = e.suyo.parent; esc.add(O.grupo, e.suyo); O.grupo.visible = e.suyo.visible = true;
  const cam = new THREE.PerspectiveCamera(15.5, 720 / 1280, 0.05, 30); const cuadros = [[0.0, 0.06, 0], [0.012, 0.056, 0], [0.028, 0.060, 0.4], [0.046, 0.066, 0.7], [0.032, 0.046, 0.3]].map(([abreBoca, ancho, dientes]) => {
    posarConTelefono(O, 0, { pos: [0, 0], giro: 0.16, cabeza: [-0.10, 0.0, 0.03], cara: { boca: -0.12, ancho, abreBoca, dientes, linea: abreBoca ? 0 : 1 } }, { oreja: e.suyo, ajuste: OREJA_CAPUCHA, respira: 0 }); esc.updateMatrixWorld(true); const c = O.punto([0, -0.185, 0.2]); cam.position.set(c.x + 0.10, c.y + 0.05, c.z + 3.35); cam.lookAt(c.x - 0.01, c.y - 0.02, c.z); cam.updateMatrixWorld(true);
    r.setRenderTarget(null); r.render(esc, cam); const d = r.domElement; const q = document.createElement('canvas'); q.width = 512; q.height = 640; const w = d.width; const h = w * 640 / 512; q.getContext('2d').drawImage(d, 0, (d.height - h) / 2, w, h, 0, 0, 512, 640); return q; });
  for (const q of labios) q.color.setHex(rojo); padre.add(O.grupo); suyo.add(e.suyo); return cuadros;
}
function pantallaDesconocido(cuadros) {
  const pintar = (c, W, H, t, i, lejos) => {
    if (lejos) { c.fillStyle = '#101820'; c.fillRect(0, 0, W, H); c.drawImage(cuadros[i], 30, 60, 452, 580, 0, 0, W, 780); const g = c.createLinearGradient(0, 640, 0, 780); g.addColorStop(0, 'rgba(16,24,32,0)'); g.addColorStop(1, '#101820'); c.fillStyle = g; c.fillRect(0, 640, W, 142); c.fillStyle = '#e2483a'; c.beginPath(); c.arc(W / 2, 904, 84, 0, 7); c.fill(); return; } // de lejos el nombre no se lee: solo la cara en sombra y el botón rojo
    c.fillStyle = '#101820'; c.fillRect(0, 0, W, H); c.drawImage(cuadros[i], 0, 218, 512, 640); let f = c.createLinearGradient(0, 200, 0, 290); f.addColorStop(0, '#101820'); f.addColorStop(1, 'rgba(16,24,32,0)'); c.fillStyle = f; c.fillRect(0, 200, W, 90); f = c.createLinearGradient(0, 780, 0, 860); f.addColorStop(0, 'rgba(16,24,32,0)'); f.addColorStop(1, '#101820'); c.fillStyle = f; c.fillRect(0, 780, W, 82);
    c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = '800 52px SoraVideo, sans-serif'; c.fillText('NÚMERO', W / 2, 82); c.fillText('DESCONOCIDO', W / 2, 140); c.fillStyle = '#9fe0b4'; c.font = '800 46px SoraVideo, sans-serif'; c.fillText(`00:${String(Math.floor(t)).padStart(2, '0')}`, W / 2, 200);
    c.fillStyle = '#e2483a'; c.beginPath(); c.arc(W / 2, 944, 62, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.arc(W / 2, 976, 40, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
  };
  const tx = lienzo(512, 1040, (c, W, H) => pintar(c, W, H, 0, 0)); let ult = ''; /** t: reloj de la llamada; i: abertura de la boca (0 cerrada a 4). */ tx.poner = (t, i = 0, lejos = false) => { const q = lejos ? `lejos_${i}` : `${Math.floor(t)}_${i}`; if (q === ult) return; ult = q; tx.repintar((c, W, H) => pintar(c, W, H, t, i, lejos)); }; return tx;
}
/** Sitio de cada cosa en la consola esta noche. */
export const FIJO = V3(-1.10, 1.355, PUERTA.z + 0.45);
/** Auricular acostado sobre la base, con las dos copas hacia abajo. `colgar()` lo deja de pie y de cerca se nota. */
export function colgarBien(f) { f.updateWorldMatrix(true, true); const m = f.matrixWorld; const eje = (x, y, z) => V3(x, y, z).transformDirection(m); f.auricular.position.copy(f.localToWorld(V3(0, 0.268, -0.125))); f.auricular.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(eje(0, 0, -1), eje(1, 0, 0), eje(0, -1, 0))); f.auricular.updateMatrixWorld(true); }
/** Números sobre las teclas del fijo: una sola lámina transparente. */
function numeros() { const t = lienzo(380, 380, (c) => { c.clearRect(0, 0, 380, 380); c.fillStyle = '#2b2620'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 50px SoraVideo, sans-serif'; '123456789*0#'.split('').forEach((q, i) => c.fillText(q, 190 + ((i % 3) - 1) * 124, 190 + (Math.floor(i / 3) - 1.5) * 94 + 3)); }); const m = malla(new THREE.PlaneGeometry(0.19, 0.19), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6 }), 0, 0.0135, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; }
export function otraNoche(e) {
  if (e.otraNoche) return e.otraNoche; const g = e.extra(new THREE.Group()); const M = madreDeNoche(); const pantalla = pantallaDesconocido(bocas(e)); const celular = crearCelular(pantalla);
  const lam = lampara(); lam.position.set(-2.55, 0, PUERTA.z + 0.62); const rel = relojPared(); rel.position.set(-2.14, 2.94, PUERTA.z + 0.125); rel.scale.setScalar(0.74); const ven = ventanaNoche(); ven.position.set(-1.10, 2.86, PUERTA.z + 0.125); g.add(M.grupo, celular, lam, rel, ven);
  const foco = new THREE.PointLight('#ffb765', 8.5, 7, 1.7); foco.position.set(-2.50, 2.35, PUERTA.z + 0.95); const calida = new THREE.DirectionalLight('#ffcb92', 0.80); calida.position.set(-3.4, 3.6, 2.6); calida.target.position.set(-0.6, 1.6, -3.0); const frente = new THREE.DirectionalLight('#9fb6ea', 0.85); frente.position.set(3.2, 3.4, 4.2); frente.target.position.set(-0.6, 1.6, -3.0); const brillo = new THREE.PointLight('#cfe4ff', 0, 2.6, 1.7); const cara = new THREE.PointLight('#ffe6cc', 0, 4.5, 1.3); g.add(cara, foco, calida, calida.target, frente, frente.target, brillo, new THREE.HemisphereLight('#6d86cc', '#3a3550', 0.42));
  e.marcas.rostros.push(M);
  const teclado = []; e.fijo.traverse((q) => { if (q.children.length === 12) teclado.push(q); }); const tablero = teclado[0]; tablero.add(numeros()); const plato = []; e.casa.traverse((q) => { if (q.isMesh && q.material.color?.getHex() === 0x2f7f93) plato.push(q); }); // el platito de llaves chocaba con el fijo
  const suyoRetrato = e.retrato.position.clone(); const lado = e.lado; e.lado = (...a) => { e.retrato.position.copy(suyoRetrato); for (const q of plato) q.visible = true; lado(...a); }; // el retrato vuelve a su sitio en los demás beats
  /** Enciende la escena; el mundo pone la casa de noche y esto le suma lo suyo. */
  const n = { grupo: g, madre: M, celular, pantalla, foco, brillo, /** Relleno sobre la cara de ella (14): sin él la piel y el pelo salen tan oscuros que parece otra mujer. */ alumbrar(x, z, i = 2.6) { cara.position.set(x, 2.65, z); cara.intensity = i; }, reloj: rel, /** Punto de una tecla (columna 0-2, fila 0-3), en el mundo. */ tecla: (j, i, alza = 0) => { tablero.updateWorldMatrix(true, false); return tablero.localToWorld(V3((j - 1) * 0.062, 0.013 + alza, (i - 1.5) * 0.047)); }, encender() { e.lado('noche'); g.visible = true; M.grupo.visible = true; celular.visible = true; e.rendija.encender(0); cara.intensity = 0; e.lNoche.celular.intensity = 0; e.lNoche.luna.intensity = 0.55; e.fijo.position.copy(FIJO); e.fijo.rotation.y = 0.10; e.retrato.position.set(-0.38, 1.66, PUERTA.z + 0.165); for (const q of plato) q.visible = false; colgarBien(e.fijo); e.fijo.unir(0.02); return n; } };
  e.otraNoche = n; return n;
}
void tubo;
