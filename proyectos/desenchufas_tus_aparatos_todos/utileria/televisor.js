// Mueble (1,30 × 0,45 × 0,40) y televisor (1,11 × 0,64, con pie; 0,71 de alto en total). Origen: centro en su apoyo; miran a +Z.
// crearMueble(): .sitios.televisor / .decodificador / .consola = anclas donde se apoya cada aparato. La repisa queda abierta por detrás.
//   Va en SITIOS.mueble: quedan 45 mm libres hasta la pared, por donde bajan los cables.
// crearTelevisor(): .encender(k) imagen 0..1 · .reposo(k) piloto blanco · .pantalla (malla de la imagen) · .entrada = ancla del cable, detrás.
// rutaMueble(salida, aparato.entrada, { radio, borde, fondo }): ruta enchufe → aparato por el piso y por detrás del mueble, sin atravesarlo (también para decodificador y consola).
import * as THREE from 'three';
import { MAT, cajaR, placaR, cil, pieza, grupo, ancla, lienzo, propio, enMundo, dirMundo } from './materiales.js';
import { ruta, RADIO } from './cable.js';
import { placaHueca, crearPiloto, girada } from './formas2a.js';
import { sombraContacto } from './sombra.js';

export const MUEBLE = { w: 1.30, h: 0.45, d: 0.40, repisa: 0.262 };
export function crearMueble() {
  const g = grupo(); const { w, h, d, repisa } = MUEBLE; const T = 0.024; const M = MAT.madera; const C = MAT.maderaClara;
  g.add(cajaR(w, T, d, C, 0, h - T / 2, 0, 0.007), cajaR(w - 0.05, 0.018, d - 0.03, M, 0, repisa - 0.009, 0, 0.004), cajaR(w - 0.05, 0.018, d - 0.03, M, 0, 0.099, 0, 0.004));
  for (const s of [-1, 1]) g.add(cajaR(T, h - T - 0.088, d - 0.012, M, s * (w / 2 - T / 2 - 0.004), 0.09 + (h - T - 0.088) / 2, 0, 0.005));
  g.add(cajaR(0.018, h - T - repisa + 0.002, d - 0.04, M, 0, (h - T + repisa) / 2, 0, 0.004), cajaR(w - 0.05, repisa - 0.115, 0.008, MAT.maderaOscura, 0, (repisa + 0.095) / 2, -d / 2 + 0.022, 0.002));
  for (const s of [-1, 1]) { const x0 = s * (w / 4 - 0.011); g.add(cajaR(w / 2 - 0.036, repisa - 0.120, 0.020, C, x0, (repisa + 0.090) / 2, d / 2 - 0.018, 0.005), cajaR(0.13, 0.010, 0.012, MAT.laton, x0, 0.200, d / 2 + 0.006, 0.004)); for (const x of [-0.050, 0.050]) { const p = cil(0.0055, 0.0055, 0.016, MAT.laton, x0 + x, 0.200, d / 2 - 0.002, 20); const roseta = cil(0.0105, 0.0115, 0.004, MAT.laton, x0 + x, 0.200, d / 2 - 0.0065, 28); p.rotation.x = roseta.rotation.x = Math.PI / 2; g.add(p, roseta); } }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const p = cil(0.021, 0.013, 0.094, MAT.maderaOscura, x * (w / 2 - 0.09), 0.047, z * (d / 2 - 0.06), 28); g.add(p, sombraContacto(0.035, 0.035, { dx: p.position.x, dz: p.position.z, fuerza: 0.6, y: 0.0022 })); }
  g.add(sombraContacto(w * 0.54, d * 0.62, { fuerza: 0.42 }));
  g.sitios = { televisor: ancla(g, 0, h, -0.025), decodificador: ancla(g, -0.32, repisa, 0.035), consola: ancla(g, 0.21, repisa, 0.025) }; return g;
}

/** Imagen de la pantalla: una barca de noche. Sin verde ni coral, que son del dinero. */
const escenaTv = () => lienzo(1024, 576, (c, W, H) => {
  const d = c.createLinearGradient(0, 0, 0, H * 0.62); d.addColorStop(0, '#2B4C86'); d.addColorStop(0.7, '#8FB2DF'); d.addColorStop(1, '#FFE0AE'); c.fillStyle = d; c.fillRect(0, 0, W, H); c.fillStyle = '#FFF4D6'; c.beginPath(); c.arc(W * 0.70, H * 0.40, 62, 0, 7); c.fill();
  const cerro = (col, y, a, f) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, y + a * Math.sin(x / f + y) + a * 0.4 * Math.sin(x / f * 2.3)); c.lineTo(W, H); c.fill(); }; cerro('#6C8CC0', H * 0.54, 34, 140); cerro('#4B6BA3', H * 0.59, 20, 96);
  c.fillStyle = '#35578F'; c.fillRect(0, H * 0.63, W, H); for (let i = 0; i < 26; i += 1) { c.fillStyle = i % 2 ? 'rgba(255,240,205,.36)' : 'rgba(160,196,240,.35)'; const y = H * 0.65 + i * 8; const a = 26 + 60 * Math.abs(Math.sin(i * 2.1)); c.fillRect(i % 2 ? W * 0.70 - a : (i * 173) % W, y, a * 2, 4); }
  c.fillStyle = '#5B3524'; c.beginPath(); c.moveTo(250, 418); c.lineTo(490, 418); c.quadraticCurveTo(460, 470, 420, 470); c.lineTo(315, 470); c.quadraticCurveTo(270, 465, 250, 418); c.fill(); c.fillRect(362, 210, 9, 210); c.fillStyle = '#FFF3DC'; c.beginPath(); c.moveTo(380, 216); c.quadraticCurveTo(480, 330, 476, 402); c.lineTo(380, 402); c.fill(); c.fillStyle = '#F2D9AE'; c.beginPath(); c.moveTo(354, 240); c.quadraticCurveTo(290, 330, 280, 402); c.lineTo(354, 402); c.fill();
});
export function crearTelevisor() {
  const g = grupo(); const W = 1.11; const H = 0.64; const y = 0.07 + H / 2; const negro = propio(MAT.oscuro); negro.color.set('#23262E');
  const lado = 0.010; const abajo = 0.020; const pw = W - 2 * lado; const ph = H - lado - abajo; const py = y + (abajo - lado) / 2;
  const marco = placaHueca(W, H, 0.006, 0.013, [[0, py - y, pw, ph, 0.004]], negro, { b: 0.0015 }); marco.position.set(0, y, 0); g.add(placaR(W - 0.004, H - 0.004, 0.022, 0.012, negro, 0, y, -0.022), marco, cajaR(0.62, 0.36, 0.036, negro, 0, y - 0.07, -0.036, 0.014));
  // Vidrio apagado: oscuro, con el reflejo cálido de la lámpara a la izquierda.
  const brillo = lienzo(512, 288, (c) => { c.fillStyle = '#0A0D14'; c.fillRect(0, 0, 512, 288); const d = c.createRadialGradient(92, 96, 4, 92, 96, 190); d.addColorStop(0, 'rgba(255,190,110,.62)'); d.addColorStop(0.16, 'rgba(240,165,90,.30)'); d.addColorStop(1, 'rgba(240,160,90,0)'); c.fillStyle = d; c.fillRect(0, 0, 512, 288); const e = c.createLinearGradient(300, 0, 470, 288); e.addColorStop(0, 'rgba(120,155,215,0)'); e.addColorStop(0.5, 'rgba(120,155,215,.17)'); e.addColorStop(0.52, 'rgba(120,155,215,0)'); c.fillStyle = e; c.fillRect(0, 0, 512, 288); });
  const vidrio = pieza(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ color: '#0B0D12', roughness: 0.16, emissive: '#ffffff', emissiveMap: brillo, emissiveIntensity: 0.55 }), 0, py, 0.0012); vidrio.castShadow = false;
  const img = pieza(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: escenaTv(), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 0, py, 0.0024); img.castShadow = false; img.receiveShadow = false; g.add(vidrio, img);
  // Pie: cuello metido en la caja y base ancha.
  g.add(cajaR(0.17, 0.15, 0.020, negro, 0, 0.080, -0.030, 0.006), cajaR(0.44, 0.012, 0.21, negro, 0, 0.0062, -0.010, 0.0055), sombraContacto(0.27, 0.15, { fuerza: 0.6, dz: -0.01, y: 0.0008 }));
  const piloto = crearPiloto(0.0030); piloto.position.set(W / 2 - 0.055, 0.07 + 0.011, 0.0062); g.add(piloto);
  g.add(cajaR(0.022, 0.018, 0.016, MAT.hueco, -0.22, 0.165, -0.056, 0.003)); g.entrada = girada(ancla(g, -0.22, 0.165, -0.064), 0, Math.PI);
  const luz = new THREE.PointLight('#A9C4F0', 0, 2.2, 1.6); luz.position.set(0, y, 0.35); g.add(luz);
  g.pantalla = img; g.reposo = (k = 1) => { piloto.poner(k); return g; };
  g.encender = (k = 0) => { img.visible = k > 0.01; img.material.opacity = k; luz.intensity = 0.5 * k; return g; }; return g.encender(0).reposo(1);
}

/** Ruta del enchufe al aparato: cae al piso, entra por detrás del mueble y sube hasta él. borde = x (mundo) del costado del mueble; fondo = z del cable detrás. */
export function rutaMueble(salida, entrada, { radio = RADIO.fino, suelo = 0, borde = -0.65, fondo = 0.021 } = {}) {
  const a = enMundo(salida); const b = enMundo(entrada); const da = dirMundo(salida, 0, 0, 1); const y = suelo + radio; const s = Math.sign(b.x - a.x) || 1; const u = a.clone().addScaledVector(da, 0.035); u.y -= 0.012; const sube = b.x - s * 0.05;
  return ruta([a, u, [a.x + s * 0.03, y + 0.05, a.z + 0.045], [a.x + s * 0.09, y, a.z + 0.030], [borde - s * 0.03, y, fondo + 0.012], [borde + s * 0.06, y, fondo], [(borde + sube) / 2 + s * 0.03, y, fondo], [sube - s * 0.05, y + 0.012, fondo], [sube, y + 0.10, fondo], [b.x - s * 0.008, b.y - 0.045, fondo], [b.x, b.y - 0.006, Math.max(fondo + 0.012, b.z - 0.035)], b], { suelo, pared: 0, radio, n: 160 });
}
