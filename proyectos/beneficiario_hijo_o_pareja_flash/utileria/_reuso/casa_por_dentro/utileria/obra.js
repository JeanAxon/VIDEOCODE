// Piezas de obra propias de este video: ruido fijo, concreto, muro que se abre de verdad, escombros y polvo.
import * as THREE from 'three';
import { V3, lim, mez, suave, mate, malla, lienzo } from './malla.js';

export const azar = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const nudo = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function ruido(x, y = 0, z = 0) {
  const X = Math.floor(x); const Y = Math.floor(y); const Z = Math.floor(z); const u = suave(x - X); const v = suave(y - Y); const w = suave(z - Z); const f = (a, b, c) => nudo(X + a, Y + b, Z + c);
  return mez(mez(mez(f(0, 0, 0), f(1, 0, 0), u), mez(f(0, 1, 0), f(1, 1, 0), u), v), mez(mez(f(0, 0, 1), f(1, 0, 1), u), mez(f(0, 1, 1), f(1, 1, 1), u), v), w);
}
/** Ruido con detalle, de 0 a 1. */
export const fbm = (x, y = 0, z = 0, o = 4) => { let s = 0; let a = 0.5; let k = 1; let n = 0; for (let i = 0; i < o; i += 1) { s += a * ruido(x * k + i * 9.1, y * k - i * 5.3, z * k + i * 3.7); n += a; a *= 0.5; k *= 2.03; } return s / n; };

let texConcreto = null;
/* La textura se repite sin espejo y en cada zona se lee desplazada: así ninguna mancha vuelve a salir a su lado. */
const SIN_ESPEJO = `
float azarC(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ruidoC(vec2 p){ vec2 i=floor(p); vec2 f=p-i; f=f*f*(3.-2.*f); return mix(mix(azarC(i),azarC(i+vec2(1.,0.)),f.x),mix(azarC(i+vec2(0.,1.)),azarC(i+vec2(1.,1.)),f.x),f.y); }
vec4 sinEspejo(sampler2D s, vec2 u){ vec2 dx=dFdx(u); vec2 dy=dFdy(u); float k=ruidoC(u*1.6+3.7)*9.; float i=floor(k); vec2 a=sin(vec2(3.1,7.3)*i)*7.7; vec2 b=sin(vec2(3.1,7.3)*(i+1.))*7.7; return mix(textureGrad(s,u+a,dx,dy),textureGrad(s,u+b,dx,dy),smoothstep(.3,.7,k-i)); }
`;
const quitarEspejo = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>${SIN_ESPEJO}`).replace('#include <map_fragment>', '#ifdef USE_MAP\ndiffuseColor *= sinEspejo(map, vMapUv);\n#endif').replace('#include <bumpmap_pars_fragment>', THREE.ShaderChunk.bumpmap_pars_fragment.replaceAll('texture2D( bumpMap,', 'sinEspejo( bumpMap,')); };
export function concreto(color = '#a8a39a', o = {}) {
  texConcreto ||= lienzo(512, 512, (g) => {
    const valor = (x, y) => { const n = fbm(x / 46, y / 46, 2, 4); const poro = 1 - 0.38 * suave((ruido(x / 4.3 + 3 * ruido(y / 19), y / 4.3 + 3 * ruido(x / 17, 4), 8) - 0.80) / 0.14) * suave((ruido(x / 60, y / 60, 3) - 0.3) / 0.3); return (0.74 + 0.22 * (n - 0.5) + 0.10 * (fbm(x / 9, y / 9, 6, 3) - 0.5)) * poro; };
    // los últimos 80 puntos se funden con el lado contrario: la textura cierra sin costura
    const cierra = (x) => suave((x - 432) / 80); const fila = (x, y) => { const c = cierra(x); return c > 0 ? mez(valor(x, y), valor(x - 512, y), c) : valor(x, y); };
    const im = g.createImageData(512, 512); for (let y = 0; y < 512; y += 1) for (let x = 0; x < 512; x += 1) { const c = cierra(y); const v = 255 * (c > 0 ? mez(fila(x, y), fila(x, y - 512), c) : fila(x, y)) * (0.95 + 0.08 * azar(x + y * 512)); const k = (x + y * 512) * 4; im.data[k] = v; im.data[k + 1] = v; im.data[k + 2] = v; im.data[k + 3] = 255; } g.putImageData(im, 0, 0);
  });
  const t = texConcreto.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...(o.rep || [1, 1])); t.needsUpdate = true; const { rep, ...r } = o; void rep;
  const m = mate(color, { roughness: 0.95, map: t, bumpMap: t, bumpScale: 1.4, ...r }); m.onBeforeCompile = quitarEspejo; m.customProgramCacheKey = () => 'concreto_sin_espejo'; return m;
}

/** Piedra o trozo roto: icosaedro deformado con caras planas. */
/** Canto rodado: la misma deformación, lisa. */
export function geoCanto(s = 1) { const g = new THREE.SphereGeometry(1, 28, 20); const p = g.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const k = 0.80 + 0.34 * ruido(x * 1.2 + s * 7, y * 1.2 + s * 3, z * 1.2 + 4); p.setXYZ(i, x * k, y * k * 0.8, z * k); } g.computeVertexNormals(); return g; }
export function geoTrozo(s = 1, aplasta = 1) {
  const g = new THREE.SphereGeometry(1, 40, 28); const p = g.attributes.position; const planos = Array.from({ length: 13 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 13; const a = i * 2.4 + s; const h = Math.sqrt(1 - y * y); return [Math.cos(a) * h, y, Math.sin(a) * h, 0.62 + 0.26 * azar(i + s * 17)]; });
  for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); let r = 1.1; for (const [a, b, c, d] of planos) { const k = a * x + b * y + c * z; if (k > 0.05) r = Math.min(r, d / k); } r *= 0.95 + 0.10 * ruido(x * 4 + s, y * 4, z * 4 + s); p.setXYZ(i, x * r, y * r * aplasta, z * r); } g.computeVertexNormals(); return g;
}

/**
 * Muro partido por una línea que sube. La abertura es un hueco real: capa de pintura, borde roto de concreto y fondo oscuro.
 * linea: [[x, y], …] de abajo arriba. `.abrir(avance, ancho)` mueve solo los bordes.
 */
export function crearMuro({ x0, x1, y0, y1, linea, prof = 0.3, pintura, roto, fondo = '#0d0705', semilla = 1, borde = 0.05, zig = 0.07, pasa = null }) {
  const filas = Math.ceil((y1 - y0) / 0.035); const g = new THREE.Group(); const ya = linea[0][1]; const yb = linea[linea.length - 1][1]; const Y = Array.from({ length: filas + 1 }, (_, i) => mez(y0, y1, i / filas));
  const centro = Y.map((y, i) => { let j = 0; while (j < linea.length - 2 && y > linea[j + 1][1]) j += 1; const [ax, ay] = linea[j]; const [bx, by] = linea[j + 1]; const x = mez(ax, bx, lim((y - ay) / (by - ay))); const dentro = lim((y - ya) / 0.1) * lim((yb - y) / 0.1); return x + dentro * zig * ((ruido(y * 3.1, semilla) - 0.5) * 2 + (azar(i * 3 + semilla) - 0.5) * 0.30 + (ruido(y * 9, semilla + 4) - 0.5) * 1.3); });
  const COLS = [0, 1, 2, 3, 4, 5, 6]; // por lado: 0 fuera, 1 borde pintura, 2 grueso, 3 labio de concreto, 4-6 hacia dentro
  const lados = [-1, 1].map((s) => {
    // la normal sigue a cada cara: con todas mirando al frente, el relieve salía como ruido blanco en el canto de la pintura
    const hacer = (cols, mat, nx = 0, nz = 1) => { const geo = new THREE.BufferGeometry(); const n = cols.length; const pos = new Float32Array((filas + 1) * n * 3); const uv = new Float32Array((filas + 1) * n * 2); const nor = new Float32Array(pos.length); const ind = []; for (let i = 0; i < filas; i += 1) for (let c = 0; c < n - 1; c += 1) { const a = i * n + c; const b = a + n; if (s < 0) ind.push(a, a + 1, b, b, a + 1, b + 1); else ind.push(a, b, a + 1, b, b + 1, a + 1); } for (let i = 0; i < nor.length; i += 3) { nor[i] = nx * s; nor[i + 2] = nz; } geo.setIndex(ind); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.frustumCulled = false; g.add(m); return { cols, n, pos, uv, geo }; };
    return { s, partes: [hacer([0, 1], pintura), hacer([1, 2], roto, -1, 0), hacer([2, 3], roto), hacer([3, 4, 5, 6], roto, -0.95, 0.3)] };
  });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), new THREE.MeshBasicMaterial({ color: fondo })); f.position.set((x0 + x1) / 2, (y0 + y1) / 2, -prof); void COLS; if (!pasa) g.add(f); else for (const [a, b] of [[y0, pasa[0]], [pasa[1], y1]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, b - a), f.material); q.position.set((x0 + x1) / 2, (a + b) / 2, -prof); g.add(q); }
  const libre = (y) => (pasa ? suave((y - pasa[0]) / 0.06) * suave((pasa[1] - y) / 0.06) : 0);
  g.centro = (y) => { const k = lim((y - y0) / (y1 - y0)) * filas; const i = Math.min(filas - 1, Math.floor(k)); return mez(centro[i], centro[i + 1], k - i); };
  g.bordes = (y, ancho) => { const k = suave((mez(ya, yb + 0.5, 1) - y) / 0.7) * (y >= ya && y <= yb ? 1 : 0); const w = ancho * k * (0.55 + 0.75 * ruido(y * 2.3, semilla + 9)) * 0.5; return [g.centro(y) - w, g.centro(y) + w]; };
  let previo = '';
  g.abrir = (avance, ancho) => {
    const clave = `${avance.toFixed(4)}_${ancho.toFixed(4)}`; if (clave === previo) return g; previo = clave; const punta = mez(ya, yb + 0.5, avance);
    for (const { s, partes } of lados) for (const q of partes) {
      for (let i = 0; i <= filas; i += 1) {
        const y = Y[i]; const en = y >= ya && y <= yb ? 1 : 0; const k = en * suave((punta - y) / 0.7); const w = ancho * k * (0.55 + 0.75 * ruido(y * 2.3, semilla + 9)) * 0.5; const rim = borde * k * (0.25 + 1.5 * ruido(y * 6 + s * 20, semilla)) * lim(ancho / 0.05);
        const c = centro[i]; const e = c + s * w; const X = [s < 0 ? x0 : x1, e + s * rim, e + s * rim, e, e + s * 0.02 * k * (ruido(y * 9, s) * 2 - 1), e + s * 0.03 * k * (ruido(y * 7, s + 5) * 2 - 1), e + s * w * 0.2]; const Z = [0, 0, -0.022, -0.022 - 0.02 * k * ruido(y * 14, s + 2), -prof * 0.4, -prof * 0.7, -prof]; const L = libre(y); if (L > 0) { X[5] = mez(X[5], e + s * 0.03, L); X[6] = mez(X[6], e + s * 0.07, L); Z[4] = mez(Z[4], -0.05, L); Z[5] = mez(Z[5], -0.07, L); Z[6] = mez(Z[6], -0.09, L); }
        q.cols.forEach((cc, j) => { const a = (i * q.n + j) * 3; q.pos[a] = X[cc]; q.pos[a + 1] = y; q.pos[a + 2] = Z[cc]; const b = (i * q.n + j) * 2; q.uv[b] = X[cc] + (cc > 3 ? Z[cc] * s : cc === 1 && q !== partes[0] ? s * 0.022 : 0); q.uv[b + 1] = y; });
      }
      q.geo.attributes.position.needsUpdate = true; q.geo.attributes.uv.needsUpdate = true;
    }
    return g;
  };
  return g.abrir(0, 0);
}

/** Trozos que saltan y caen al piso con un rebote. nace(i) → { t0, p, v, r }. */
export function crearEscombros(n, mat, nace, { piso = 0, g: G = 13, aplasta = 0.6, colores = null } = {}) {
  const m = new THREE.InstancedMesh(geoTrozo(3, aplasta), mat, n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; const o = new THREE.Object3D(); const D = Array.from({ length: n }, (_, i) => nace(i)); if (colores) D.forEach((_, i) => m.setColorAt(i, new THREE.Color(colores[i % colores.length])));
  m.poner = (t) => {
    D.forEach((d, i) => {
      const k = t - d.t0; if (k < 0) { o.scale.setScalar(0); o.position.set(0, -9, 0); } else {
        const pi = piso + d.r * aplasta * 0.7; const h = d.p[1] - pi; const tc = (d.v[1] + Math.sqrt(Math.max(0, d.v[1] ** 2 + 2 * G * h))) / G; let y; let av = k; if (k < tc) y = d.p[1] + d.v[1] * k - 0.5 * G * k * k; else { const vb = 0.26 * (G * tc - d.v[1]); const k2 = k - tc; const t2 = (2 * vb) / G; y = pi + (k2 < t2 ? vb * k2 - 0.5 * G * k2 * k2 : 0); av = tc + Math.min(k2, t2) * 0.5; }
        o.position.set(d.p[0] + d.v[0] * av, y, d.p[2] + d.v[2] * av); o.rotation.set(av * 7 * (azar(i) - 0.5) * 2, i, av * 8 * (azar(i + 50) - 0.5) * 2); o.scale.setScalar(d.r);
      } o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }); m.instanceMatrix.needsUpdate = true; return m;
  };
  return m;
}

let texPolvo = null;
/** Nubes de polvo suaves. nace(i) → { t0, p, v, r, dura, op }. */
export function crearPolvo(n, color, nace) {
  texPolvo ||= lienzo(128, 128, (g) => { const im = g.createImageData(128, 128); for (let y = 0; y < 128; y += 1) for (let x = 0; x < 128; x += 1) { const r = Math.hypot(x - 63.5, y - 63.5) / 64; const k = (x + y * 128) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = 255 * suave(1 - r) * (0.45 + 0.75 * fbm(x / 20, y / 20, 5, 3)) * (r < 1 ? 1 : 0); } g.putImageData(im, 0, 0); });
  const g = new THREE.Group(); const D = Array.from({ length: n }, (_, i) => { const d = nace(i); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPolvo, color, transparent: true, depthWrite: false, rotation: azar(i) * 6 })); g.add(s); return { d, s }; });
  g.poner = (t) => { for (const { d, s } of D) { const k = (t - d.t0) / d.dura; s.visible = k > 0 && k < 1; if (!s.visible) continue; const e = 1 - (1 - k) ** 2; s.position.set(d.p[0] + d.v[0] * e, d.p[1] + d.v[1] * e, d.p[2] + d.v[2] * e); s.scale.setScalar(d.r * (0.4 + 1.5 * e)); s.material.opacity = (d.op ?? 0.5) * lim(k / 0.12) * (1 - k) ** 1.3; } return g; };
  return g;
}
export { V3, malla };
