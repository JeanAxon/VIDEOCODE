// Planetas propios en 3D: esfera con relieve, contorno grueso y la cara pintada sobre la curva.
import * as THREE from 'three';
import { rasgos, SUPERFICIE, BASE, TINTA } from '../comun/rasgos.js';

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function superficie(tipo) {
  const W = 2048, H = 1024, c = lienzo(W, H), x = c.getContext('2d');
  x.fillStyle = BASE[tipo]; x.fillRect(0, 0, W, H);
  for (const m of SUPERFICIE[tipo]) {
    x.fillStyle = m.color; x.globalAlpha = m.op || 1;
    if (m.polo) {
      const y = (90 - m.lat) / 180 * H, borde = m.polo > 0 ? 0 : H;
      x.beginPath(); x.moveTo(0, borde);
      for (let i = 0; i <= 48; i += 1) x.lineTo(i / 48 * W, y + Math.sin(i / 48 * Math.PI * 14) * 14);
      x.lineTo(W, borde); x.fill(); continue;
    }
    for (const d of [-360, 0, 360]) {
      const q = m.pts.map(([a, b]) => [(a + d + 180) / 360 * W, (90 - b) / 180 * H]), n = q.length;
      x.beginPath(); x.moveTo((q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2);
      q.forEach((p, i) => { const s = q[(i + 1) % n]; x.quadraticCurveTo(p[0], p[1], (p[0] + s[0]) / 2, (p[1] + s[1]) / 2); });
      x.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping;
  return t;
}

const AB = 0.95; // radianes que cubre la cara a cada lado
export function crearPlaneta(tipo, radio, { borde = 0.05, giraBase = 0 } = {}) {
  const grupo = new THREE.Group(), cabeza = new THREE.Group(), mapa = superficie(tipo), esLuna = tipo === 'luna';
  const bola = new THREE.Mesh(new THREE.SphereGeometry(radio, 96, 64), new THREE.MeshStandardMaterial({ map: mapa, bumpMap: mapa, bumpScale: esLuna ? 5 : 1.5, roughness: esLuna ? 0.95 : 0.6 }));
  const contorno = new THREE.Mesh(new THREE.SphereGeometry(radio * (1 + borde), 64, 48), new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide }));
  const c = lienzo(1024, 1024), x = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const cara = new THREE.Mesh(new THREE.SphereGeometry(radio * 1.006, 64, 64, Math.PI / 2 - AB, 2 * AB, Math.PI / 2 - AB, 2 * AB), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  cabeza.add(bola, cara); grupo.add(cabeza, contorno);
  const K = 1024 / (2 * AB), P = ([u, v]) => [(u + AB) * K, (v + AB) * K];
  return {
    grupo,
    /** mira: [derecha, abajo] en radianes respecto al frente (+Z). */
    actualizar({ gesto, mira = [0, 0], ladeo = 0, gira = 0 }) {
      cabeza.rotation.set(mira[1], mira[0], ladeo, 'YXZ');
      bola.rotation.y = -Math.PI / 2 + giraBase + gira;
      x.clearRect(0, 0, 1024, 1024); x.lineJoin = 'round'; x.lineCap = 'round';
      for (const e of rasgos(gesto)) {
        x.globalAlpha = e.op || 1; x.beginPath();
        e.pts.forEach((p, i) => (i ? x.lineTo(...P(p)) : x.moveTo(...P(p))));
        if (e.cierra) x.closePath();
        if (e.relleno) { x.fillStyle = e.relleno; x.fill(); }
        if (e.trazo) { x.strokeStyle = e.trazo; x.lineWidth = e.ancho * K; x.stroke(); }
      }
      x.globalAlpha = 1; tex.needsUpdate = true;
    },
  };
}

/** Cielo de fondo pintado (cálido a índigo) y estrellas con profundidad real. */
export function crearEspacio(escena) {
  const c = lienzo(720, 1280), x = c.getContext('2d');
  let k = 991;
  const z = () => { k = (k * 16807) % 2147483647; return k / 2147483647; };
  const g0 = x.createLinearGradient(0, 0, 720, 1280);
  g0.addColorStop(0, '#d9480f'); g0.addColorStop(0.36, '#6b1d8a'); g0.addColorStop(0.72, '#12309a'); g0.addColorStop(1, '#070a33');
  x.fillStyle = g0; x.fillRect(0, 0, 720, 1280);
  for (const [a, b, r, col] of [[90, 200, 420, '234,88,12'], [640, 420, 420, '29,78,216'], [200, 820, 380, '126,34,206'], [600, 980, 340, '14,116,144'], [430, 120, 300, '190,24,93']]) {
    const g = x.createRadialGradient(a, b, 0, a, b, r);
    g.addColorStop(0, `rgba(${col},.6)`); g.addColorStop(1, `rgba(${col},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 720, 1280);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  escena.background = t;
  const grupo = new THREE.Group();
  for (const [n, tam] of [[420, 0.11], [130, 0.2], [30, 0.34]]) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) pos.set([(z() - 0.5) * 40, (z() - 0.5) * 56, -20 - z() * 24], i * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const disco = lienzo(64, 64), d = disco.getContext('2d'), r = d.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, '#fff'); r.addColorStop(0.45, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); d.fillStyle = r; d.fillRect(0, 0, 64, 64);
    grupo.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: tam, map: new THREE.CanvasTexture(disco), color: 0xfff1d6, transparent: true, depthWrite: false, toneMapped: false, fog: false })));
  }
  return grupo;
}
