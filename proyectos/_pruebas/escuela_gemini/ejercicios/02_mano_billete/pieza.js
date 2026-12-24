import * as THREE from 'three';
import { mate, paño, tubo, malla, lienzo, V3 } from '../../material/malla.js';
import { crearMano } from '../../material/mano.js';

const POSE = {
  d: [
    [0.32, 0.18, 0.04, 0.18],
    [1.32, 1.58, 0.88, -0.08],
    [1.38, 1.65, 0.92, -0.06],
    [1.42, 1.68, 0.95, -0.08],
  ],
  p: [[0.38, -0.58, 0.72], [0.08, -0.20, 0.98]],
};

function texturaBillete() {
  return lienzo(512, 256, (g, w, h) => {
    g.fillStyle = '#eff1e4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#89ad82'; g.fillRect(18, 18, w - 36, h - 36);
    g.strokeStyle = '#3b6143'; g.lineWidth = 5; g.strokeRect(26, 26, w - 52, h - 52);
    g.strokeStyle = '#e7ecda'; g.lineWidth = 2; g.strokeRect(34, 34, w - 68, h - 68);
    g.strokeStyle = 'rgba(59,97,67,0.32)'; g.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      const y = 68 + i * 24;
      g.beginPath(); g.moveTo(46, y); g.lineTo(156, y); g.moveTo(w - 156, y); g.lineTo(w - 46, y); g.stroke();
    }
    for (const [cx, cy] of [[60, 60], [w - 60, 60], [60, h - 60], [w - 60, h - 60]]) {
      g.fillStyle = '#eff1e4'; g.beginPath(); g.arc(cx, cy, 20, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#3b6143'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.arc(cx, cy, 10, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = '#e8ecd8'; g.beginPath(); g.ellipse(w / 2, h / 2, 74, 86, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3b6143'; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.ellipse(w / 2, h / 2, 62, 74, 0, 0, Math.PI * 2); g.lineWidth = 2; g.stroke();
    g.fillStyle = '#6c9166';
    g.beginPath(); g.moveTo(w / 2, h / 2 - 42); g.lineTo(w / 2 + 30, h / 2); g.lineTo(w / 2, h / 2 + 42); g.lineTo(w / 2 - 30, h / 2); g.closePath(); g.fill();
    g.fillStyle = '#e8ecd8'; g.beginPath(); g.arc(w / 2, h / 2, 13, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3b6143'; g.lineWidth = 3; g.stroke();
  });
}

function crearBillete() {
  const ancho = 0.28; const alto = 0.145; const gr = 0.0022;
  const geo = new THREE.BoxGeometry(ancho, gr, alto, 36, 1, 18);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i) + 0.164;
    const z = p.getZ(i) + 0.1425;
    const v = Math.max(0, (z - 0.070) / alto);
    const k = Math.max(0, (x - 0.09) / 0.214);
    const dy = -0.023 - 0.042 * (v ** 1.55) - 0.014 * Math.sin(k * Math.PI * 0.85) + 0.006 * k * k;
    p.setXYZ(i, x, p.getY(i) + dy, z - 0.005 * k * k);
  }
  geo.computeVertexNormals();
  return malla(geo, mate('#ffffff', { map: texturaBillete(), roughness: 0.78 }));
}

export function crear() {
  const g = new THREE.Group();
  const piel = mate('#e8a982', { roughness: 0.58 });
  const manga = paño('#466885', { rx: 8, ry: 8 });
  const xM = -0.09;

  const perfil = [[0.001, 0], [0.055, 0], [0.057, 0.008], [0.055, 0.06], [0.051, 0.12], [0.048, 0.168], [0.049, 0.175], [0.045, 0.182], [0.036, 0.180], [0.022, 0.165]];
  const geoManga = new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 36);
  const pm = geoManga.attributes.position;
  for (let i = 0; i < pm.count; i += 1) {
    const t = 1 - pm.getY(i) / 0.182;
    pm.setX(i, pm.getX(i) + 0.012 * t);
    pm.setZ(i, pm.getZ(i) - 0.014 * t);
  }
  geoManga.computeVertexNormals();
  g.add(malla(geoManga, manga, xM, 0, 0));
  const muñeca = tubo([V3(xM, 0.145, 0), V3(xM, 0.195, 0), V3(xM, 0.224, 0)], [0.034, 0.033, 0.027], piel, 18, 22);
  muñeca.scale.z = 0.78;
  g.add(muñeca);

  const mano = crearMano(piel, { lado: 1, escala: 1 });
  mano.poner(POSE).orientar(V3(0, 1, 0), V3(0, 0, 1));
  mano.position.set(xM, 0.22, 0);
  mano.interior.add(crearBillete());
  g.add(mano);

  return g;
}
