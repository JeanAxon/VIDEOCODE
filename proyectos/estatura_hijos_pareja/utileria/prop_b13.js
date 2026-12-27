// Escena 13: tira de papel con las rayas de lápiz de cada año y la luz que marca cuánto le falta al niño para su familia.
import * as THREE from 'three';
import { lienzo, mate, malla } from './malla.js';
import { CM } from './papel.js';
export const TIRA = { ancho: 0.50, alto: 0.44, rayas: [[100, 0.03, 0.14], [106, 0.145, 0.255], [112, 0.26, 0.37], [118, 0.375, 0.670], [118, 0.680, 0.975]] };
/** Rayas a la escala del papel (cm × CM). Las dos últimas, 8 y 9 años, caen a la misma altura. */
export function crearTira() {
  const { ancho, alto, rayas } = TIRA; const g = new THREE.Group(); const W = 1024; const H = Math.round((W * alto) / ancho); const Y = (cm) => H - (cm * CM * H) / alto;
  const t = lienzo(W, H, (c) => { c.fillStyle = '#f6f2e8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#5fa598'; c.lineWidth = 9; c.strokeRect(16, 16, W - 32, H - 32); c.lineCap = 'round'; rayas.forEach(([cm, a, b], i) => { c.strokeStyle = i < 3 ? 'rgba(66,62,66,.72)' : i === 3 ? '#1f4fa8' : '#d8402f'; c.fillStyle = i < 3 ? 'rgba(66,62,66,.10)' : i === 3 ? 'rgba(31,79,168,.16)' : 'rgba(216,64,47,.16)'; c.fillRect((a + 0.012) * W, Y(cm), (b - a - 0.024) * W, H - Y(cm) - 26); c.lineWidth = i < 3 ? 12 : 18; c.beginPath(); c.moveTo((a + 0.02) * W, Y(cm) + 2); c.quadraticCurveTo(((a + b) / 2) * W, Y(cm) - 3, (b - 0.02) * W, Y(cm)); c.stroke(); }); });
  const m = mate('#ffffff', { map: t, roughness: 1, specularIntensity: 0.12, side: THREE.DoubleSide }); g.add(malla(new THREE.PlaneGeometry(ancho, alto), m, 0, alto / 2, 0)); const pie = malla(new THREE.PlaneGeometry(ancho, 0.09), mate('#f6f2e8', { roughness: 1, side: THREE.DoubleSide }), 0, 0.002, -0.045); pie.rotation.x = -Math.PI / 2; g.add(pie);
  /* cada barra espera tapada por el mismo papel; al subir, la tapa se recoge hacia arriba y la raya de lápiz sale al final */
  const liso = mate('#f6f2e8', { roughness: 1, specularIntensity: 0.12 }); const tapas = rayas.map(([cm, a, b]) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), liso); o.receiveShadow = true; o.position.x = ((a + b) / 2 - 0.5) * ancho; o.userData = { w: (b - a) * ancho * 0.99, y1: cm * CM + 0.012 }; g.add(o); return o; });
  g.barra = (i, k) => { const o = tapas[i]; const { w, y1 } = o.userData; const y0 = 0.013 + (y1 - 0.013) * k; o.visible = k < 0.995; o.scale.set(w, Math.max(1e-4, y1 - y0), 1); o.position.y = (y0 + y1) / 2; o.position.z = 0.0012; return g; };
  return g;
}
/** Luz cálida entre la coronilla del niño y la altura de los suyos, y su reflejo sobre el mantel. */
export function crearLuzFalta() {
  const g = new THREE.Group(); const luz = (f) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, map: lienzo(256, 256, f) });
  const charco = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), luz((c) => { const f = c.createRadialGradient(128, 128, 6, 128, 128, 126); f.addColorStop(0, 'rgba(255,214,84,.95)'); f.addColorStop(0.55, 'rgba(255,205,70,.55)'); f.addColorStop(1, 'rgba(255,200,60,0)'); c.fillStyle = f; c.fillRect(0, 0, 256, 256); })); charco.rotation.x = -Math.PI / 2; charco.renderOrder = 2;
  const banda = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), luz((c) => { const f = c.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, 'rgba(255,112,20,.95)'); f.addColorStop(1, 'rgba(255,150,40,.72)'); c.fillStyle = f; c.fillRect(0, 0, 256, 256); })); banda.renderOrder = 3; g.add(charco, banda);
  g.poner = ({ x0, x1, y0, y1, z, mesa }) => { banda.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); banda.scale.set(x1 - x0, y1 - y0, 1); charco.position.set((x0 + x1) / 2, mesa + 0.003, z + 0.02); charco.scale.set((x1 - x0) * 1.1, 0.30, 1); g.visible = true; return g; }; return g;
}
