// Piel, párpados, pestañas y ceja alrededor de un globo de radio 1. Geometría rehecha en cada fotograma.
import * as THREE from 'three';

const NT = 240; const NS = 100; const TAU = Math.PI * 2;
const azar = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const paso = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };

function texturas() {
  const T = 1024;
  const hacer = (pinta) => { const c = document.createElement('canvas'); c.width = T; c.height = T; pinta(c.getContext('2d')); const x = new THREE.CanvasTexture(c); x.wrapS = THREE.RepeatWrapping; x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; return x; };
  const relieve = hacer((g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, T, T);
    for (let i = 0; i < 9000; i += 1) {
      const x = azar(i, 1) * T; const y = azar(i, 2) * T; const r = 1.2 + azar(i, 3) * 2.6;
      g.fillStyle = azar(i, 4) > 0.5 ? 'rgba(40,40,40,.22)' : 'rgba(215,215,215,.16)';
      g.beginPath(); g.ellipse(x, y, r * 1.5, r, azar(i, 5) * 3, 0, TAU); g.fill();
    }
    g.lineWidth = 1.1;
    for (let i = 0; i < 1500; i += 1) {
      const x = azar(i, 6) * T; const y = azar(i, 7) * T; const l = 14 + azar(i, 8) * 34; const a = (azar(i, 9) - 0.5) * 1.1;
      g.strokeStyle = 'rgba(50,50,50,.20)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
  });
  const color = hacer((g) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, T, T);
    for (let i = 0; i < 420; i += 1) {
      const x = azar(i, 11) * T; const y = azar(i, 12) * T; const r = 20 + azar(i, 13) * 80;
      const d = g.createRadialGradient(x, y, 0, x, y, r); const c = azar(i, 14) > 0.5 ? '236,170,150' : '255,240,225';
      d.addColorStop(0, `rgba(${c},.13)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d;
      for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) { g.save(); g.translate(ox, oy); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
    }
  });
  color.colorSpace = THREE.SRGBColorSpace;
  relieve.repeat.set(1.5, 1.5);
  return { relieve, color };
}

export function crearParpados({ piel = '#d99a78', pelo = '#24140c' } = {}) {
  const grupo = new THREE.Group();
  const A = 1.02;
  const estado = { arriba: 0.56, abajo: 0.44, aprieta: 0 };
  const yArriba = (x) => { const u = Math.max(-1, Math.min(1, x / A)); return -0.03 * u + estado.arriba * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u + 0.06 * (1 - u * u)), 2.1)), 0.86); };
  const yAbajo = (x) => { const u = Math.max(-1, Math.min(1, x / A)); return -0.03 * u - estado.abajo * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u - 0.08 * (1 - u * u)), 2.2)), 0.92); };

  // Superficie de la cara en función de (x, y)
  const zCara = (x, y) => {
    const r2 = x * x + y * y;
    const bola = Math.sqrt(Math.max(0, 1.17 * 1.17 - Math.min(r2, 1.36)));
    const ceja = 0.34 * Math.exp(-(((y - 1.75) / 0.62) ** 2));
    const pomulo = 0.22 * Math.exp(-(((y + 2.1) / 0.9) ** 2) - ((x - 0.6) / 1.9) ** 2);
    const nariz = 0.95 * paso(-1.15, -2.5, x) * paso(2.2, 0.2, y);
    let z = smax(bola, 0.5 + ceja + pomulo + nariz - 0.10 * Math.max(0, x - 1), 0.42);
    const k = estado.aprieta;
    const yP = 0.27 + (0.56 - estado.arriba) * 0.32;
    const surco = yArriba(x) + yP - 0.06 * (x / A) ** 2;
    const enAncho = paso(1.5, 0.8, Math.abs(x));
    z -= 0.085 * Math.exp(-(((y - surco) / 0.045) ** 2)) * enAncho;
    z += 0.055 * Math.exp(-(((y - surco - 0.13) / 0.12) ** 2)) * enAncho;
    const surco2 = yAbajo(x) - 0.22;
    z -= 0.03 * Math.exp(-(((y - surco2) / 0.05) ** 2)) * enAncho * (1 + k);
    // arrugas de apretar: en abanico hacia el lado externo y bajo el ojo
    if (k > 0) {
      const ang = Math.atan2(y + 0.02, x - 0.55); const d = Math.hypot(x - 0.55, y);
      z += 0.030 * k * Math.sin(ang * 15) * paso(0.45, 0.8, d) * paso(1.9, 1.0, d) * paso(0.6, 1.0, x);
      z += 0.035 * k * Math.sin((y - surco2 + 0.05 * x * x) * 30) * paso(-0.95, -0.2, y - yAbajo(x)) * paso(-0.06, -0.2, y - yAbajo(x)) * enAncho;
    }
    return z;
  };
  const zGlobo = (x, y) => Math.sqrt(Math.max(0.02, 1.012 * 1.012 - x * x - y * y));

  const pos = new Float32Array((NT + 1) * (NS + 1) * 3); const uv = new Float32Array((NT + 1) * (NS + 1) * 2); const colr = new Float32Array(pos.length);
  const idx = [];
  for (let i = 0; i < NT; i += 1) for (let j = 0; j < NS; j += 1) { const a = i * (NS + 1) + j; const b = a + NS + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.BufferAttribute(colr, 3)); geo.setIndex(idx);
  const tx = texturas();
  const mat = new THREE.MeshPhysicalMaterial({ color: piel, map: tx.color, bumpMap: tx.relieve, bumpScale: 1.1, roughness: 0.52, clearcoat: 0.12, clearcoatRoughness: 0.45, sheen: 0.5, sheenColor: new THREE.Color('#ff9a7a'), sheenRoughness: 0.5, vertexColors: true, side: THREE.DoubleSide });
  const malla = new THREE.Mesh(geo, mat); malla.receiveShadow = true; malla.castShadow = true; malla.frustumCulled = false;
  grupo.add(malla);

  // carúncula (rosada, junto a la nariz)
  const rosa = new THREE.MeshPhysicalMaterial({ color: '#c9655c', roughness: 0.25, clearcoat: 1 });
  const car = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 18), rosa); car.position.set(-0.93, 0.02, 0.36); car.scale.set(1.1, 0.8, 0.9); grupo.add(car);

  // pelos: tubos afinados de 3 lados
  const LADOS = 4; const TR = 9;
  const crearPelos = (n) => {
    const g = new THREE.BufferGeometry(); const p = new Float32Array(n * TR * LADOS * 3); const id = [];
    for (let h = 0; h < n; h += 1) for (let k = 0; k < TR - 1; k += 1) for (let l = 0; l < LADOS; l += 1) { const a = (h * TR + k) * LADOS + l; const b = (h * TR + k) * LADOS + ((l + 1) % LADOS); id.push(a, b, a + LADOS, b, b + LADOS, a + LADOS); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(id);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: pelo, roughness: 0.45, side: THREE.DoubleSide })); m.frustumCulled = false; m.castShadow = true; grupo.add(m);
    const v = new THREE.Vector3(); const t1 = new THREE.Vector3(); const e1 = new THREE.Vector3(); const e2 = new THREE.Vector3(); const o = new THREE.Vector3(0.31, 0.2, 0.93);
    return { g, poner(h, curva, grosor) {
      for (let k = 0; k < TR; k += 1) {
        const s = k / (TR - 1); curva(s, v); curva(Math.min(1.02, s + 0.03), t1); t1.sub(v).normalize(); e1.crossVectors(t1, o).normalize(); e2.crossVectors(t1, e1);
        const r = grosor * (1 - 0.93 * s ** 1.4) * (0.55 + 0.45 * paso(0, 0.16, s));
        for (let l = 0; l < LADOS; l += 1) { const a = (l / LADOS) * TAU; const q = ((h * TR + k) * LADOS + l) * 3; for (let c = 0; c < 3; c += 1) p[q + c] = v.getComponent(c) + r * (Math.cos(a) * e1.getComponent(c) + Math.sin(a) * e2.getComponent(c)); }
      }
    }, listo() { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); } };
  };
  const NA = 104; const NB = 56; const NC = 640;
  const sup = crearPelos(NA); const inf = crearPelos(NB); const cej = crearPelos(NC);

  function actualizar(cfg) {
    Object.assign(estado, cfg);
    for (let i = 0; i <= NT; i += 1) {
      const th = (i / NT) * TAU; const c = Math.cos(th); const s = Math.sin(th);
      const ex = A * Math.sign(c) * Math.abs(c) ** 0.9; const ey = s >= 0 ? yArriba(ex) : yAbajo(ex);
      const ox = 4.4 * c; const oy = 5.4 * s;
      for (let j = 0; j <= NS; j += 1) {
        const q = i * (NS + 1) + j; const u = j / NS; let x; let y; let z; let borde = 0;
        if (j < 7) { // grosor húmedo del borde
          const k = j / 7; x = ex + c * 0.01 * k; y = ey + (s >= 0 ? 1 : -1) * 0.035 * k * Math.abs(s) ** 0.5;
          z = zGlobo(ex, ey) - 0.05 + (zCara(x, y) - zGlobo(ex, ey) + 0.05) * paso(0, 1, k) ** 0.8; borde = 1 - 0.5 * k;
        } else {
          const w = ((u - 0.07) / 0.93) ** 2.1; const bx = ex + c * 0.01; const by = ey + (s >= 0 ? 1 : -1) * 0.035 * Math.abs(s) ** 0.5;
          x = bx + (ox - bx) * w; y = by + (oy - by) * w; z = zCara(x, y); borde = 0.5 * Math.exp(-w * 26);
        }
        pos[q * 3] = x; pos[q * 3 + 1] = y; pos[q * 3 + 2] = z; uv[q * 2] = x * 0.3; uv[q * 2 + 1] = y * 0.3;
        // rosado en el borde, sombra cálida en los surcos y ojeras suaves
        const os = 1 - 0.22 * Math.exp(-(((Math.hypot(x * 0.8, y) - 0.78) / 0.3) ** 2));
        colr[q * 3] = os * (1 + 0.02 * borde); colr[q * 3 + 1] = os * (1 - 0.34 * borde) * 0.99; colr[q * 3 + 2] = os * (1 - 0.32 * borde);
      }
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.uv.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
    // costura en θ=0
    const nn = geo.attributes.normal; for (let j = 0; j <= NS; j += 1) { const a = j; const b = NT * (NS + 1) + j; const x = nn.getX(a) + nn.getX(b); const y = nn.getY(a) + nn.getY(b); const z = nn.getZ(a) + nn.getZ(b); const l = Math.hypot(x, y, z) || 1; nn.setXYZ(a, x / l, y / l, z / l); nn.setXYZ(b, x / l, y / l, z / l); }

    const cierre = 1 - Math.max(0, Math.min(1, estado.arriba / 0.56));
    for (let h = 0; h < NA; h += 1) {
      const f = (h + azar(h, 20) * 0.8) / NA; const x0 = -0.86 + 1.84 * f; const y0 = yArriba(x0) + 0.022 + 0.02 * azar(h, 21); const z0 = zCara(x0, y0) - 0.005;
      const L = (0.42 + 0.26 * paso(0, 0.75, f)) * (0.72 + 0.42 * azar(h, 22)); const ab = (x0 * 0.62 + 0.10) + (azar(h, 23) - 0.5) * 0.24;
      const sube = 0.75 - 1.35 * cierre;
      sup.poner(h, (s, v) => v.set(x0 + ab * L * s, y0 + L * (-0.10 * Math.sin(Math.PI * s) * 1.2 + sube * s * s), z0 + L * (0.85 * s - 0.22 * s * s)), 0.0078);
    }
    for (let h = 0; h < NB; h += 1) {
      const f = (h + azar(h, 30) * 0.8) / NB; const x0 = -0.7 + 1.62 * f; const y0 = yAbajo(x0) - 0.026; const z0 = zCara(x0, y0) - 0.005;
      const L = 0.23 * (0.65 + 0.6 * azar(h, 32)); const ab = x0 * 0.5 + (azar(h, 33) - 0.5) * 0.4;
      inf.poner(h, (s, v) => v.set(x0 + ab * L * s, y0 - L * (0.25 * s + 0.45 * s * s), z0 + L * (0.75 * s - 0.35 * s * s)), 0.0052);
    }
    const baja = 0.2 * estado.aprieta;
    for (let h = 0; h < NC; h += 1) {
      const f = azar(h, 40); const e = (azar(h, 41) + azar(h, 42)) / 2 - 0.5; const x0 = -1.25 + 2.75 * f;
      const cy = 1.42 + 0.26 * Math.sin(Math.PI * (0.15 + f * 0.72)) - baja * (1 - 0.6 * f); const an = 0.34 * (1 - 0.65 * f ** 1.6); const y0 = cy + e * an;
      const L = 0.2 + 0.16 * azar(h, 43); const dirY = 0.75 * (1 - f) ** 1.3 - 0.28 * f - e * 0.9; const dx = 0.55 + 0.5 * f;
      cej.poner(h, (s, v) => { const x = x0 + dx * L * s; const y = y0 + dirY * L * s * (1 - 0.35 * s); v.set(x, y, zCara(x, y) + 0.012 + 0.05 * s * (1 - s) * 2); }, 0.0056);
    }
    sup.listo(); inf.listo(); cej.listo();
  }
  return { grupo, actualizar, yArriba, yAbajo, zCara, zGlobo, material: mat };
}
