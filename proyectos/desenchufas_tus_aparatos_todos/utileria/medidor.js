// Medidor de luz de fachada. Origen: centro del vidrio, sobre la pared (z = 0), mira a +Z. Vidrio de 0,18 de diámetro y 0,16 de fondo.
// .poner(vueltas): gira el disco (una vuelta por unidad) y avanza las cifras; misma vuelta, mismo dibujo. Ritmo normal: vueltas = t * 0.45.
import * as THREE from 'three';
import { MAT, PALETA, cajaR, cil, pieza, torno, grupo, lienzo, propio } from './materiales.js';

const F = 'SoraVideo, system-ui, sans-serif';
export function crearMedidor({ lectura = 48213 } = {}) {
  const g = grupo(); const gris = new THREE.MeshPhysicalMaterial({ color: '#A9B4C2', roughness: 0.42, metalness: 0.25, clearcoat: 0.3 });
  g.add(cajaR(0.215, 0.315, 0.052, gris, 0, -0.035, 0.026, 0.014, 5), cajaR(0.185, 0.062, 0.006, gris, 0, -0.150, 0.054, 0.0025)); const sello = cil(0.007, 0.007, 0.005, MAT.laton, 0, -0.150, 0.058, 24); sello.rotation.x = Math.PI / 2; g.add(sello);
  // Tubos: arriba dobla y entra en la pared; abajo sale
  g.add(cil(0.019, 0.019, 0.18, gris, 0, -0.275, 0.026, 32), pieza(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.115, 0.026], [0.24, 0.026], [0.275, 0.020], [0.292, 0.002], [0.296, -0.03]].map(([y, z]) => new THREE.Vector3(0, y, z)), false, 'centripetal'), 40, 0.019, 24), gris)); const bocal = cil(0.031, 0.031, 0.010, gris, 0, 0.295, 0.005, 32); bocal.rotation.x = Math.PI / 2; g.add(bocal);
  for (const y of [0.215, -0.275]) { g.add(cil(0.025, 0.025, 0.022, gris, 0, y > 0 ? 0.130 : -0.198, 0.026, 32)); }
  const girar = (m) => { m.rotation.x = Math.PI / 2; return m; };
  g.add(girar(torno([[0.080, 0.050], [0.101, 0.050], [0.103, 0.056], [0.103, 0.070], [0.099, 0.076], [0.090, 0.076], [0.088, 0.070]], MAT.metal, 72)));
  const fondo = girar(cil(0.088, 0.088, 0.008, propio(MAT.claroMate), 0, 0, 0.056, 64)); g.add(fondo);
  // Carátula con cifras
  const mapa = lienzo(1024, 460, () => {}); const cara = cajaR(0.128, 0.0575, 0.006, MAT.claro, 0, 0.030, 0.092, 0.002); const frente = pieza(new THREE.PlaneGeometry(0.124, 0.0557), new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.6 }), 0, 0.030, 0.0953); frente.castShadow = false; g.add(cara, frente);
  for (const x of [-0.052, 0.052]) g.add(cajaR(0.006, 0.090, 0.034, MAT.metal, x, 0.004, 0.075, 0.002));
  const pintar = (n) => mapa.repintar((c, W, H) => {
    c.fillStyle = PALETA.papel; c.fillRect(0, 0, W, H); c.fillStyle = PALETA.tinta; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 84px ${F}`; c.fillText('kWh', W / 2, 70);
    for (let i = 0; i < 5; i += 1) { const x = 52 + i * 188; c.save(); c.beginPath(); c.roundRect(x, 140, 168, 280, 20); c.fillStyle = '#23262E'; c.fill(); c.clip(); const div = 10 ** (4 - i); const crudo = n / div; const d = Math.floor(crudo + 1e-6); const resto = n % 10 % 1; const sube = i === 4 || (n % div) / div > 1 - 1 / div ? resto : 0; const f = sube * sube * (3 - 2 * sube); c.fillStyle = '#FFF8EA'; c.font = `800 220px ${F}`; c.fillText(String(((d % 10) + 10) % 10), x + 84, 290 - 280 * f); c.fillText(String((d + 1) % 10), x + 84, 570 - 280 * f); c.restore(); }
  });
  // Disco horizontal: canto claro con marca negra ancha y rayitas
  const canto = lienzo(1024, 32, (c) => { c.fillStyle = '#F4F6F8'; c.fillRect(0, 0, 1024, 32); c.fillStyle = '#7C8694'; for (let i = 0; i < 50; i += 1) c.fillRect(i * 20.48, 18, 5, 14); c.fillStyle = '#17181C'; c.fillRect(0, 0, 120, 32); });
  const tapa = lienzo(512, 512, (c) => { c.fillStyle = '#DDE2E7'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); for (let r = 40; r < 250; r += 22) { c.strokeStyle = r % 44 ? 'rgba(255,255,255,.5)' : 'rgba(110,120,135,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } c.fillStyle = '#17181C'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 256, -120 / 1024 * Math.PI * 2, 0); c.closePath(); c.fill(); c.fillStyle = '#8D97A5'; c.beginPath(); c.arc(0, 0, 46, 0, 7); c.fill(); });
  const mm = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.32, metalness: 0.25 }); const disco = pieza(new THREE.CylinderGeometry(0.060, 0.060, 0.0062, 96), [mm(canto), mm(tapa), mm(tapa)], 0, -0.030, 0.128); g.add(disco, cil(0.0028, 0.0028, 0.050, MAT.metal, 0, -0.030, 0.128, 16), cajaR(0.030, 0.012, 0.060, gris, 0, -0.056, 0.095, 0.003), cajaR(0.012, 0.008, 0.070, gris, 0, -0.004, 0.098, 0.002));
  // Cúpula de vidrio con dos brillos
  const cupula = girar(torno([[0.092, 0.060], [0.092, 0.168], [0.088, 0.192], [0.074, 0.208], [0.050, 0.216], [0.0001, 0.219]], MAT.vidrio, 72)); cupula.castShadow = false; cupula.renderOrder = 6; g.add(cupula);
  g.disco = disco; let ult = -1;
  g.poner = (vueltas = 0) => { disco.rotation.y = vueltas * Math.PI * 2; const n = lectura + vueltas * 0.25; const q = Math.round(n * 60) / 60; if (q !== ult) { ult = q; pintar(q); } return g; };
  return g.poner(0);
}
