// Primitivas de modelado 3D deterministas para gusanos_transparentes_ojo (0 Math.random).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const aV3 = (p) => (p?.isVector3 ? p.clone() : V3(...p));
export const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
export const paso = (t, a, b) => suave((t - a) / Math.max(1e-5, b - a));
export const mez = (a, b, k) => a + (b - a) * k;
export const gauss = (d, s) => Math.exp(-((d / s) ** 2));

/** Ruido determinista (sin azar en runtime). */
export const azar = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const granos = {};
export function grano(tipo = 'tela', rx = 6, ry = 6) {
  if (!granos[tipo]) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    const im = g.createImageData(256, 256);
    for (let y = 0; y < 256; y += 1) {
      for (let x = 0; x < 256; x += 1) {
        const n = azar(x + y * 256);
        let v;
        if (tipo === 'tela') {
          v = 128 + 54 * Math.sin((x * Math.PI) / 4) * Math.sin((y * Math.PI) / 4) + 34 * (n - 0.5);
        } else if (tipo === 'madera') {
          v = 140 + 45 * Math.sin((y + 9 * Math.sin(x / 41)) * 0.29) + 24 * Math.sin((y + 5 * Math.sin(x / 23)) * 1.27) + 22 * (n - 0.5);
        } else {
          v = 128 + 64 * (n - 0.5);
        }
        const k = (x + y * 256) * 4;
        im.data[k] = im.data[k + 1] = im.data[k + 2] = v;
        im.data[k + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    granos[tipo] = c;
  }
  const t = new THREE.CanvasTexture(granos[tipo]);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

export const mate = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.58, ...o });

/** Piel cálida lisa con sheen subsuperficial sutil (SIN textura ruidosa). */
export const pielSSS = (color = '#de946d', o = {}) => mate(color, {
  roughness: 0.52,
  metalness: 0,
  sheen: 0.34,
  sheenRoughness: 0.62,
  sheenColor: new THREE.Color('#ff845f'),
  clearcoat: 0.06,
  clearcoatRoughness: 0.65,
  ...o,
});

export const paño = (color, o = {}) => mate(color, {
  roughness: 0.88,
  bumpMap: grano('tela', o.rx || 10, o.ry || 10),
  bumpScale: 0.004,
  sheen: 0.35,
  sheenRoughness: 0.6,
  sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.5),
  ...Object.fromEntries(Object.entries(o).filter(([k]) => !/^r[xy]$/.test(k))),
});

const maderas = {};
function tinteMadera(color) {
  if (maderas[color]) return maderas[color];
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = color;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i += 1) {
    g.strokeStyle = i % 3 ? 'rgba(60,28,10,.09)' : 'rgba(255,220,170,.09)';
    g.lineWidth = 1 + 4 * azar(i);
    g.beginPath();
    const y = 512 * azar(i + 40);
    g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + 9 * Math.sin(x / 70 + i));
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  maderas[color] = t;
  return t;
}

export const madera = (color, rx = 1, ry = 2) => mate('#ffffff', {
  roughness: 0.48,
  map: tinteMadera(color),
  bumpMap: grano('madera', rx, ry),
  bumpScale: 0.004,
});

export const metal = (color = '#cfd7dc', roughness = 0.24, metalness = 0.88) => new THREE.MeshStandardMaterial({
  color,
  roughness,
  metalness,
});

export function malla(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export const caja = (w, h, d, mat, x = 0, y = 0, z = 0, r = 0.02) => malla(
  new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01)),
  mat,
  x,
  y,
  z
);

export const bola = (r, mat, x = 0, y = 0, z = 0, ex = 1, ey = 1, ez = 1) => {
  const m = malla(new THREE.SphereGeometry(r, 36, 26), mat, x, y, z);
  m.scale.set(ex, ey, ez);
  return m;
};

export const cilindro = (r1, r2, h, mat, x = 0, y = 0, z = 0, seg = 40) => malla(
  new THREE.CylinderGeometry(r1, r2, h, seg),
  mat,
  x,
  y,
  z
);

const TAPA = 6;

/** Tubo continuo con puntas redondas. `.poner(puntos, radios)` actualiza la geometría en sitio. */
export function crearTubo(mat, { seg = 36, lados = 22 } = {}) {
  const anillos = seg + 1 + TAPA * 2;
  const ancho = lados + 1;
  const total = anillos * ancho;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  const ind = [];
  for (let i = 0; i < anillos - 1; i += 1) {
    for (let j = 0; j < lados; j += 1) {
      const a = i * ancho + j;
      const b = a + ancho;
      ind.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  geo.setIndex(ind);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  m.frustumCulled = false;
  m.poner = (puntos, radios) => {
    const c = new THREE.CatmullRomCurve3(puntos.map(aV3), false, 'centripetal');
    const P = [];
    const T = [];
    for (let i = 0; i <= seg; i += 1) {
      P.push(c.getPoint(i / seg));
      T.push(c.getTangent(i / seg));
    }
    let N = Math.abs(T[0].y) < 0.9 ? V3(0, 1, 0) : V3(1, 0, 0);
    N.addScaledVector(T[0], -N.dot(T[0])).normalize();
    const R = (u) => {
      const k = u * (radios.length - 1);
      const a = Math.min(radios.length - 2, Math.floor(k));
      return mez(radios[a], radios[a + 1], suave(k - a) * 0.5 + (k - a) * 0.5);
    };
    let f = 0;
    const anillo = (o, t, r, nT, rN, u) => {
      const B = t.clone().cross(N);
      for (let j = 0; j <= lados; j += 1) {
        const a = (j / lados) * Math.PI * 2;
        const dx = N.x * Math.cos(a) + B.x * Math.sin(a);
        const dy = N.y * Math.cos(a) + B.y * Math.sin(a);
        const dz = N.z * Math.cos(a) + B.z * Math.sin(a);
        const q = f * ancho + j;
        pos[q * 3] = o.x + dx * r;
        pos[q * 3 + 1] = o.y + dy * r;
        pos[q * 3 + 2] = o.z + dz * r;
        nor[q * 3] = dx * rN + t.x * nT;
        nor[q * 3 + 1] = dy * rN + t.y * nT;
        nor[q * 3 + 2] = dz * rN + t.z * nT;
        uv[q * 2] = u;
        uv[q * 2 + 1] = j / lados;
      }
      f += 1;
    };
    const r0 = radios[0];
    const r1 = radios[radios.length - 1];
    for (let k = 0; k < TAPA; k += 1) {
      const a = (k / TAPA) * (Math.PI / 2);
      anillo(P[0].clone().addScaledVector(T[0], -r0 * Math.cos(a)), T[0], Math.max(1e-4, r0 * Math.sin(a)), -Math.cos(a), Math.sin(a), 0);
    }
    for (let i = 0; i <= seg; i += 1) {
      if (i) N.addScaledVector(T[i], -N.dot(T[i])).normalize();
      anillo(P[i], T[i], R(i / seg), 0, 1, i / seg);
    }
    for (let k = 1; k <= TAPA; k += 1) {
      const a = (k / TAPA) * (Math.PI / 2);
      anillo(P[seg].clone().addScaledVector(T[seg], r1 * Math.sin(a)), T[seg], Math.max(1e-4, r1 * Math.cos(a)), Math.sin(a), Math.cos(a), 1);
    }
    for (const k of ['position', 'normal', 'uv']) geo.attributes[k].needsUpdate = true;
    geo.computeBoundingSphere();
    return m;
  };
  return m;
}

export const tubo = (puntos, radios, mat, seg = 36, lados = 20) => crearTubo(mat, { seg, lados }).poner(puntos, radios);

/** Textura Canvas 2D con espacio sRGB y método `.repintar(fn)`. */
export function lienzo(ancho, alto, pintar, { lineal = false } = {}) {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  pintar(c.getContext('2d'), ancho, alto);
  const t = new THREE.CanvasTexture(c);
  if (!lineal) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.repintar = (fn) => {
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, ancho, alto);
    fn(g, ancho, alto);
    t.needsUpdate = true;
  };
  return t;
}

/** Sombra suave de contacto (plano circular apoyado sobre superficie). */
export function sombraApoyo(radio = 0.25, opacidad = 0.55) {
  const tex = lienzo(128, 128, (g) => {
    const f = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    f.addColorStop(0, `rgba(18, 14, 22, ${opacidad})`);
    f.addColorStop(0.55, `rgba(18, 14, 22, ${opacidad * 0.42})`);
    f.addColorStop(1, 'rgba(18, 14, 22, 0)');
    g.fillStyle = f;
    g.fillRect(0, 0, 128, 128);
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radio * 2, radio * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 2;
  return m;
}
