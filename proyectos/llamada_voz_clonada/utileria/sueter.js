// El suéter rojo que se teje solo sobre otra persona: sube desde el bajo y desde los puños. Es la voz del hijo.
// crearSueterTejido(persona).poner({ torso, mangas: [derecha, izquierda] }): 0 = nada, 1 = completo. El borde vivo son lazadas de estambre.
import * as THREE from 'three';
import { V3, aV3, lim, mez, suave, malla, mate, tejido, crearTubo } from './malla.js';
import { bajo, puñoTejido, cuelloTejido } from './ropa.js';

export const ROJO = '#d2402f'; const FUERA = 0.036;
export const estambre = (color = '#e0503c') => mate(color, { roughness: 1, specularIntensity: 0.1, sheen: 0.4, sheenRoughness: 0.8, sheenColor: new THREE.Color('#ff9a86') });
const azar = (i) => { const s = Math.sin(i * 53.9 + 12.1) * 15731.743; return s - Math.floor(s); };
/** Fila de puntos vivos: `n` lazadas en forma de omega, del mismo estambre que la tela. `.poner(fn)`: fn(k de 0 a 1) da { p, lado, sube } (sitio, dirección de la fila y del tejido). */
function puntosVivos(n) {
  const c = new THREE.CatmullRomCurve3([[-0.10, -0.95, -0.10], [-0.20, -0.40, 0.04], [-0.36, 0.12, 0.10], [-0.27, 0.60, 0.10], [0, 0.78, 0.06], [0.27, 0.60, 0.10], [0.36, 0.12, 0.10], [0.20, -0.40, 0.04], [0.10, -0.95, -0.10]].map((v) => V3(...v)));
  const m = new THREE.InstancedMesh(new THREE.TubeGeometry(c, 26, 0.19, 7, false), estambre('#ffffff'), n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const M = new THREE.Matrix4(); const col = new THREE.Color(); for (let i = 0; i < n; i += 1) m.setColorAt(i, col.set('#c63828').multiplyScalar(0.86 + 0.26 * azar(i)));
  m.poner = (fn) => { for (let i = 0; i < n; i += 1) { const a = fn(i / n); const b = fn((i + 1) / n); const x = b.p.clone().sub(a.p); const paso = x.length(); x.normalize(); const y = a.sube.clone().addScaledVector(x, -a.sube.dot(x) + 0.22 * (azar(i + 60) - 0.5)).normalize(); const z = x.clone().cross(y).normalize(); y.addScaledVector(z, 0.10 + 0.25 * azar(i + 90)).normalize(); const e = paso * (0.94 + 0.12 * azar(i + 30)); M.makeBasis(x.multiplyScalar(paso), y.multiplyScalar(e * (0.66 + 0.20 * azar(i + 120))), z.multiplyScalar(e)).setPosition(a.p); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; };
  return m;
}
const onda = (a) => 0.026 * Math.sin(2 * a + 0.6) + 0.012 * Math.sin(5 * a);
/** Lana que solo se dibuja en la parte ya tejida. */
function lanaCortada(o, tipo, u, desde = { value: -9 }) {
  const m = tejido(ROJO, o); m.side = THREE.DoubleSide; m.customProgramCacheKey = () => `sueter_${tipo}`;
  m.onBeforeCompile = (s) => {
    s.uniforms.uTejido = u; s.uniforms.uDesde = desde; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSitio; varying vec2 vLargo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSitio = position; vLargo = uv;');
    const regla = tipo === 'torso' ? 'float a = atan(vSitio.x, vSitio.z); float o = 0.026 * sin(2.0 * a + 0.6) + 0.012 * sin(5.0 * a); if (vSitio.y > uTejido + o || vSitio.y < uDesde + o) discard;' : 'if (vLargo.x < uTejido + 0.012 * sin(vLargo.y * 12.566 + 0.6)) discard;';
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTejido; uniform float uDesde; varying vec3 vSitio; varying vec2 vLargo;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${regla}`);
  }; return m;
}
export function crearSueterTejido(p) {
  const F = p.ficha; const hondo = F.hondo; const g = new THREE.Group(); p.torso.add(g); const uT = { value: 0 }; const uA = { value: -9 }; const r = (y) => p.rTorso(Math.min(y, F.cuello - 0.03)) + FUERA;
  const perfil = Array.from({ length: 61 }, (_, i) => { const y = mez(0.0, F.cuello - 0.05, i / 60); return new THREE.Vector2(r(Math.max(y, 0.01)), y); }); const lat = malla(new THREE.LatheGeometry(perfil, 96), lanaCortada({ rx: 13, ry: 7 }, 'torso', uT, uA)); lat.scale.z = hondo; g.add(lat);
  const b = bajo(true, ROJO, (y) => p.rTorso(y) + FUERA, F.cuello); b.scale.z = hondo; g.add(b); const cu = cuelloTejido(ROJO, 0.150); cu.position.set(0, F.cuello + 0.01, 0); g.add(cu);
  const borde = puntosVivos(86); g.add(borde);
  const enBorde = (a, d = 0, u = uT) => { const y = u.value + onda(a); const R = r(y) + 0.004 + d; return V3(Math.sin(a) * R, y, Math.cos(a) * R * hondo); };
  const mangas = [-1, 1].map((s) => { const u = { value: 1 }; const m = { s, u, tubo: crearTubo(lanaCortada({ rx: 5.5, ry: 4, giro: true }, 'manga', u), { seg: 64, lados: 48, tapa: [1, 0.1], alLargo: true }), borde: puntosVivos(28), puño: puñoTejido(ROJO, F.rBrazo[3] * 1.16), via: null }; p.grupo.add(m.tubo, m.borde, m.puño); return m; });
  const filoManga = (m) => { const k = m.u.value; m.borde.visible = m.tubo.visible && k > 0.02 && m.via; if (!m.borde.visible) return; const c = new THREE.CatmullRomCurve3(m.via.via, false, 'centripetal'); const o = c.getPointAt(k); const t = c.getTangentAt(k); const x = Math.abs(t.y) < 0.9 ? V3(0, 1, 0).cross(t).normalize() : V3(1, 0, 0).cross(t).normalize(); const y = t.clone().cross(x); const n = m.via.gros.length - 1; const q = k * n; const i = Math.min(n - 1, Math.floor(q)); const R = mez(m.via.gros[i], m.via.gros[i + 1], q - i) + 0.017; const atras = t.clone().negate(); m.borde.poner((j) => { const a = -j * Math.PI * 2; return { p: o.clone().addScaledVector(x, Math.cos(a) * R).addScaledVector(y, Math.sin(a) * R), sube: atras }; }); };
  const capa = {
    manga(s, via, gros, pliegue) { const m = mangas[s < 0 ? 0 : 1]; m.via = { via: via.map((v) => v.clone()), gros }; m.tubo.poner(via, gros.map((v) => v + 0.013), pliegue); filoManga(m); },
    puño(s, q) { const m = mangas[s < 0 ? 0 : 1]; m.puño.position.copy(q.position); m.puño.quaternion.copy(q.quaternion); },
    /** Punto del borde vivo (ángulo desde el frente) en el mundo: de ahí sale el hilo. */
    punta(a = 0.5) { p.torso.updateWorldMatrix(true, false); return p.torso.localToWorld(enBorde(a, 0.006)); },
    /** Igual, en el borde de abajo cuando el suéter pierde vueltas desde el bajo (`abajo` > 0). */
    puntaAbajo(a = 0.5) { p.torso.updateWorldMatrix(true, false); return p.torso.localToWorld(uA.value > -1 ? enBorde(a, 0.006, uA) : V3(Math.sin(a) * (r(0.05) + 0.012), -0.10, Math.cos(a) * (r(0.05) + 0.012) * hondo)); },
    /** abajo: 0 entero; más, cuánto se ha deshecho desde el bajo (0 a 1). */
    poner({ torso = 0, mangas: k = [0, 0], abajo = 0 } = {}) {
      g.visible = torso > 0; const alto = F.cuello - 0.05; const lleno = torso >= 1; uT.value = lleno ? 9 : mez(0.03, alto - 0.04, lim(torso)); cu.visible = lleno; borde.visible = !lleno || abajo > 0; b.visible = !(abajo > 0); uA.value = abajo > 0 ? mez(-0.02, alto - 0.04, lim(abajo)) : -9;
      const vivo = lleno && abajo > 0 ? uA : uT; if ((!lleno && torso > 0) || vivo === uA) { const sube = V3(0, vivo === uA ? -1 : 1, 0); borde.poner((j) => ({ p: enBorde((vivo === uA ? -j : j) * Math.PI * 2, 0, vivo), sube })); }
      mangas.forEach((m, i) => { m.tubo.visible = m.puño.visible = k[i] > 0; m.u.value = k[i] >= 1 ? -1 : 1 - k[i]; filoManga(m); }); return capa;
    },
  };
  p.capas.push(capa); capa.poner(); return capa;
}
let hebra = null;
/** Dibujo del estambre: tres cabos torcidos hechos de fibras. u = a lo largo (un cabo por baldosa), v = alrededor. Devuelve lienzos de color y de relieve. */
function dibujoHebra() {
  if (hebra) return hebra; const L = 256; const hacer = (fn) => { const c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d'); const im = g.createImageData(L, L); for (let y = 0; y < L; y += 1) for (let x = 0; x < L; x += 1) { const q = fn(x / L, y / L); const k = (x + y * L) * 4; im.data[k] = q[0]; im.data[k + 1] = q[1]; im.data[k + 2] = q[2]; im.data[k + 3] = 255; } g.putImageData(im, 0, 0); return c; };
  const T = Math.PI * 2; const alto = (u, v) => { const f = (((3 * v + u) % 1) + 1) % 1; const fibra = 0.5 + 0.5 * Math.sin(T * (9 * (3 * v + u) + 2 * u + 0.35 * Math.sin(T * (2 * u + v)))) * (0.6 + 0.4 * Math.sin(T * (3 * u - 2 * v))); return [Math.sqrt(Math.sin(Math.PI * f)), fibra]; };
  hebra = { color: hacer((u, v) => { const [h, f] = alto(u, v); const k = (0.66 + 0.25 * h) * (0.78 + 0.30 * f); return [232 * k, 74 * k, 56 * k]; }), relieve: hacer((u, v) => { const [h, f] = alto(u, v); const k = 255 * (0.62 * h + 0.38 * f); return [k, k, k]; }) }; return hebra;
}
let pelo = null;
/** Una fibra suelta: nace en la hebra (origen), corre a lo largo (x), se despega (y) y acaba en punta. */
const peloSuelto = () => pelo || (pelo = (() => { const c = new THREE.CatmullRomCurve3([V3(0, -0.05, 0), V3(0.30, 0.20, 0.03), V3(0.62, 0.42, -0.05), V3(0.80, 0.72, 0.06)]); const n = 6; const geo = new THREE.TubeGeometry(c, n, 0.052, 3, false); const p = geo.attributes.position; for (let i = 0; i <= n; i += 1) { const o = c.getPointAt(i / n); const k = 1 - 0.75 * (i / n); for (let j = 0; j < 4; j += 1) { const q = i * 4 + j; p.setXYZ(q, mez(o.x, p.getX(q), k), mez(o.y, p.getY(q), k), mez(o.z, p.getZ(q), k)); } } return geo; })());
/**
 * Hebra de estambre entre puntos del mundo: mate, de grosor algo irregular y con pelusa. Se puede volver a posar: .poner(puntos).
 * posa: lo que pasa a ras del suelo (y = 0) se apoya en él con su sombra. Por defecto solo en la hebra normal, que vive en coordenadas del mundo.
 */
export function crearHilo(grosor, { posa = grosor === undefined } = {}) {
  const R = (grosor ?? 0.0072) * 0.82; const SEG = 420; const PELOS = 5600; const g = new THREE.Group(); const d = dibujoHebra(); const t = (c, srgb) => { const q = new THREE.CanvasTexture(c); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.anisotropy = 8; if (srgb) q.colorSpace = THREE.SRGBColorSpace; return q; }; const color = t(d.color, true); const relieve = t(d.relieve);
  const lana = mate('#ffffff', { map: color, bumpMap: relieve, bumpScale: 1.8, roughness: 1, specularIntensity: 0, sheen: 0.35, sheenRoughness: 1, sheenColor: new THREE.Color('#ff9a86') }); const tubo = crearTubo(lana, { seg: SEG, lados: 12, alLargo: true }); g.add(tubo);
  const pelusa = new THREE.InstancedMesh(peloSuelto(), mate('#d9503e', { roughness: 1, specularIntensity: 0, side: THREE.DoubleSide }), PELOS); pelusa.frustumCulled = false; pelusa.receiveShadow = true; g.add(pelusa);
  const COL = [[-3.4, 0], [-1.6, 0.34], [0, 0.72], [1.6, 0.34], [3.4, 0]]; let sombra = null; if (posa) { const geo = new THREE.BufferGeometry(); const n = (SEG + 1) * 5; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); const ind = []; for (let i = 0; i < SEG; i += 1) for (let j = 0; j < 4; j += 1) { const a = i * 5 + j; ind.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } geo.setIndex(ind); sombra = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#0b0d12', vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); sombra.frustumCulled = false; g.add(sombra); }
  const M = new THREE.Matrix4(); const ex = V3(0, 0, 0); const ey = V3(0, 0, 0); const ez = V3(0, 0, 0); const o = V3(0, 0, 0);
  g.poner = (puntos) => {
    const c = new THREE.CatmullRomCurve3(puntos.map((p) => aV3(p)), false, 'centripetal'); const alza = []; const P = Array.from({ length: SEG + 1 }, (_, i) => { const p = c.getPoint(i / SEG); if (posa) { const k = suave((p.y - 0.024) / 0.09); alza.push(k); p.y = Math.max(R * 0.9, mez(R * 0.9, p.y, k)); } return p; });
    { let s = 0; const fin = P.map((p, i) => (s += i ? p.distanceTo(P[i - 1]) : 0)); const V = P.map((p, i) => { const q = P[Math.min(SEG, i + 1)].clone().sub(P[Math.max(0, i - 1)]); const l = Math.hypot(q.x, q.z) || 1; const x = fin[i] / R; const k = lim(x / 14) * lim((s / R - x) / 14); const m = k * R * (0.30 * Math.sin(x / 5.3) + 0.22 * Math.sin(x / 3.1 + 2) + (posa ? (1 - alza[i]) * (1.7 * Math.sin(x / 12 + 0.8) + 0.5 * Math.sin(x / 6.3)) : 0)); return V3((-q.z / l) * m, 0, (q.x / l) * m); }); P.forEach((p, i) => p.add(V[i])); }
    const T = P.map((p, i) => P[Math.min(SEG, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize()); const largo = [0]; for (let i = 1; i <= SEG; i += 1) largo.push(largo[i - 1] + P[i].distanceTo(P[i - 1])); const total = Math.max(1e-6, largo[SEG]);
    const vueltas = total / (R * 4.0); color.repeat.set(vueltas, 1); relieve.repeat.set(vueltas, 1); tubo.poner(P, [R, R], (u) => { const s = largo[Math.round(u * SEG)] / R; return R * (0.13 * Math.sin(s / 7.3) + 0.10 * Math.sin(s / 3.1 + 1) + 0.05 * Math.sin(s / 1.3) - 0.05); });
    const N = Math.abs(T[0].y) < 0.9 ? V3(0, 1, 0) : V3(1, 0, 0); let h = 0; const cuantos = Math.min(PELOS, Math.ceil((total / R) * 9)); 
    for (let i = 0; i <= SEG; i += 1) {
      N.addScaledVector(T[i], -N.dot(T[i])).normalize(); const B = ez.clone().crossVectors(T[i], N); const fin = i === SEG ? total + 1 : largo[i + 1];
      for (; h < cuantos && ((h + azar(h)) / cuantos) * total < fin; h += 1) { const s = ((h + azar(h)) / cuantos) * total - largo[i]; const a = azar(h + 7000) * Math.PI * 2; const q = (azar(h + 9000) - 0.5) * 1.5; const L = R * (0.9 + 1.5 * azar(h + 3000) ** 2); ey.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); ez.crossVectors(T[i], ey); ex.copy(T[i]).multiplyScalar(Math.cos(q) * (h % 2 ? 1 : -1)).addScaledVector(ez, Math.sin(q)); ez.crossVectors(ex, ey); o.copy(P[i]).addScaledVector(T[i], s).addScaledVector(ey, R * 0.95); M.makeBasis(ex, ey, ez).scale(ez.set(L, L * 0.8, L)).setPosition(o); pelusa.setMatrixAt(h, M); }
      if (sombra) { const p = sombra.geometry.attributes.position; const q = sombra.geometry.attributes.color; const l = Math.hypot(T[i].x, T[i].z) || 1; const nx = -T[i].z / l; const nz = T[i].x / l; COL.forEach(([x, k], j) => { p.setXYZ(i * 5 + j, P[i].x + nx * x * R + R * 0.5, 0.003, P[i].z + nz * x * R - R * 0.3); q.setXYZW(i * 5 + j, 1, 1, 1, k * (1 - alza[i])); }); }
    }
    pelusa.count = h; pelusa.instanceMatrix.needsUpdate = true; if (sombra) { sombra.geometry.attributes.position.needsUpdate = true; sombra.geometry.attributes.color.needsUpdate = true; } return g;
  }; return g;
}
