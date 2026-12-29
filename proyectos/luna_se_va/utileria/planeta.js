// Planetas propios: esfera con relieve, contorno grueso y la cara pintada sobre la curva (muestra elegida), espacio, luces y marcas.
import * as THREE from 'three';
import { rasgos, SUPERFICIE, BASE, TINTA } from './rasgos.js';
import { lienzo, halo as crearHalo, azar } from './malla.js';

const mapas = {};
function superficie(tipo) {
  if (mapas[tipo]) return mapas[tipo];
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
  return (mapas[tipo] = t);
}

const AB = 0.95; // radianes que cubre la cara a cada lado
/** crearPlaneta('tierra' | 'luna', radio). `actualizar({ gesto, mira:[derecha, abajo], ladeo, gira })`; `boca()` da su punto en el mundo. */
export function crearPlaneta(tipo, radio, { borde = tipo === 'luna' ? 0.06 : 0.05, giraBase = tipo === 'tierra' ? 1.2 : 0, halo = 0.5 } = {}) {
  const grupo = new THREE.Group(), cabeza = new THREE.Group(), mapa = superficie(tipo), esLuna = tipo === 'luna';
  const bola = new THREE.Mesh(new THREE.SphereGeometry(radio, 96, 64), new THREE.MeshStandardMaterial({ map: mapa, bumpMap: mapa, bumpScale: esLuna ? 5 : 1.5, roughness: esLuna ? 0.95 : 0.6 }));
  const contorno = new THREE.Mesh(new THREE.SphereGeometry(radio * (1 + borde), 64, 48), new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide }));
  const c = lienzo(1024, 1024), x = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const cara = new THREE.Mesh(new THREE.SphereGeometry(radio * 1.006, 64, 64, Math.PI / 2 - AB, 2 * AB, Math.PI / 2 - AB, 2 * AB), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  cabeza.add(bola, cara); grupo.add(cabeza, contorno);
  if (halo) grupo.add(crearHalo(esLuna ? 0xb9b4ff : 0x3f9dff, radio, esLuna ? halo : halo * 0.7));
  const K = 1024 / (2 * AB), P = ([u, v]) => [(u + AB) * K, (v + AB) * K];
  let pintada = '';
  return {
    grupo, tipo, radio, cabeza,
    punto: (px = 0, py = 0, k = 1) => cabeza.localToWorld(new THREE.Vector3(Math.sin(px) * Math.cos(py), -Math.sin(py), Math.cos(px) * Math.cos(py)).multiplyScalar(radio * k)),
    boca() { return this.punto(0, 0.3); },
    actualizar({ gesto = {}, mira = [0, 0], ladeo = 0, gira = 0 }) {
      cabeza.rotation.set(mira[1], mira[0], ladeo, 'YXZ');
      bola.rotation.y = -Math.PI / 2 + giraBase + gira;
      const clave = JSON.stringify(gesto, (_, v) => (typeof v === 'number' ? Math.round(v * 500) / 500 : v));
      if (clave === pintada) return; pintada = clave;
      x.globalAlpha = 1; x.clearRect(0, 0, 1024, 1024); x.lineJoin = 'round'; x.lineCap = 'round';
      for (const e of rasgos(gesto)) {
        x.globalAlpha = e.op || 1; x.beginPath();
        e.pts.forEach((p, i) => (i ? x.lineTo(...P(p)) : x.moveTo(...P(p))));
        if (e.cierra) x.closePath();
        if (e.relleno) { x.fillStyle = e.relleno; x.fill(); }
        if (e.trazo) { x.strokeStyle = e.trazo; x.lineWidth = e.ancho * K; x.stroke(); }
      }
      tex.needsUpdate = true;
    },
  };
}

let cielo = null;
/** Cielo de la muestra: naranja a índigo, fijo a la pantalla. Se comparte entre beats. */
export function pintarCielo() {
  if (cielo) return cielo;
  const c = lienzo(720, 1280), x = c.getContext('2d'), g0 = x.createLinearGradient(0, 0, 720, 1280);
  g0.addColorStop(0, '#d9480f'); g0.addColorStop(0.36, '#6b1d8a'); g0.addColorStop(0.72, '#12309a'); g0.addColorStop(1, '#070a33');
  x.fillStyle = g0; x.fillRect(0, 0, 720, 1280);
  for (const [a, b, r, col] of [[90, 200, 420, '234,88,12'], [640, 420, 420, '29,78,216'], [200, 820, 380, '126,34,206'], [600, 980, 340, '14,116,144'], [430, 120, 300, '190,24,93']]) {
    const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(${col},.6)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, 720, 1280);
  }
  cielo = new THREE.CanvasTexture(c); cielo.colorSpace = THREE.SRGBColorSpace; return cielo;
}
/** Estrellas en una esfera completa: la cámara puede girar hacia cualquier lado. */
export function crearEstrellas() {
  const grupo = new THREE.Group(), z = azar(3);
  const disco = lienzo(64, 64), d = disco.getContext('2d'), r = d.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(0.45, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); d.fillStyle = r; d.fillRect(0, 0, 64, 64); const map = new THREE.CanvasTexture(disco);
  for (const [n, tam] of [[2400, 0.15], [700, 0.27], [150, 0.46]]) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) { const u = z() * 2 - 1, a = z() * 6.2832, s = Math.sqrt(1 - u * u), R = 38 + z() * 14; pos.set([s * Math.cos(a) * R, u * R, s * Math.sin(a) * R], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    grupo.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: tam, map, color: 0xfff1d6, transparent: true, depthWrite: false, toneMapped: false })));
  }
  return grupo;
}
/** Luces de la muestra: sol cálido, contraluz índigo y ambiente. */
export function crearLuces(grupo, { sol = 2.9, contra = 2.4, ambiente = 0.9, desde = [-6, 4, 6] } = {}) {
  const s = new THREE.DirectionalLight(0xffe0b0, sol); s.position.set(...desde);
  const c = new THREE.DirectionalLight(0x6f7bff, contra); c.position.set(-desde[0], 1, -desde[2] * 0.7);
  const a = new THREE.HemisphereLight(0x8fa4ff, 0x5a1f6a, ambiente); grupo.add(s, c, a); return { sol: s, contra: c, ambiente: a };
}
/** Puntos amarillos de la distancia. `unir(cam, a, ra, b, rb, cuantos)`: los va encendiendo del primero hacia el segundo. */
export function crearMarcas(n = 26, color = 0xffd23f, tam = 0.065) {
  const grupo = new THREE.Group(), geo = new THREE.SphereGeometry(tam, 14, 10), m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const ps = Array.from({ length: n }, () => { const o = new THREE.Mesh(geo, m); grupo.add(o); return o; });
  grupo.unir = (cam, a, ra, b, rb, avance = 1, sep = 0.55) => {
    const dir = b.clone().sub(a), largo = dir.length(); dir.normalize(); const hacia = b.clone().sub(cam.position), tapa = Math.asin(Math.min(1, rb * 1.25 / hacia.length())), total = (largo - ra - rb) / sep;
    ps.forEach((p, i) => { p.position.copy(a).addScaledVector(dir, ra + 0.3 + i * sep); const k = Math.min(1, Math.max(0, avance * total - i)); p.visible = k > 0 && i < total - 0.4 && p.position.clone().sub(cam.position).angleTo(hacia) > tapa; p.scale.setScalar(0.3 + 0.7 * k); });
  };
  return grupo;
}
