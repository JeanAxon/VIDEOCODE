// Salsa y líquidos: el color sale del grosor que atraviesa la luz (fino = ámbar claro, hondo = naranja oscuro).
import * as THREE from 'three';
import { azar, glslAbollar, paso, ruido } from './ruido3d.js';

export function crearMaterialLiquido({ claro = '#ffa628', hondo = '#b8470a', aFino = 0.5, aHondo = 0.96, luz = 0.1, onda = 0.006 } = {}) {
  const u = { uClaro: { value: new THREE.Color(claro) }, uHondo: { value: new THREE.Color(hondo) }, uFino: { value: aFino }, uDenso: { value: aHondo }, uT: { value: 0 }, uMez: { value: new THREE.Color(hondo) }, uVeta: { value: 0 } };
  const m = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1, transparent: true }); m.userData.u = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u); sh.vertexShader = `attribute float aHondo; varying float vH; varying vec3 vObj;\n${sh.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = aHondo; vObj = position;');
    sh.fragmentShader = `varying float vH; varying vec3 vObj; uniform vec3 uClaro, uHondo, uMez; uniform float uFino, uDenso, uT, uVeta;\n${glslAbollar('return rz(p*3.1 + vec3(0.,uT*.5,0.)) + rz(p*8.+vec3(uT*.4,0.,0.))*.3;')}${sh.fragmentShader}`
      .replace('#include <color_fragment>', `float nv = abs(dot(normalize(vNormal), normalize(vViewPosition))); float gr = clamp(vH < 0. ? pow(nv, .8) : vH / max(.35,nv), 0., 1.);
        vec3 lq = mix(uClaro, uHondo, smoothstep(.1,1.,gr)); vec3 gi = vObj*2.6 + (rz(vObj*2.+uT*.3)-.5)*3.; lq = mix(lq, uMez, uVeta*smoothstep(.34,.78, rz(gi+vec3(uT*.6,0.,-uT*.4)))); diffuseColor = vec4(lq, mix(uFino, uDenso, gr));`)
      .replace('#include <normal_fragment_maps>', `normal = abollar(normal, vObj, ${onda.toFixed(4)}*3.);`).replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal = normal;')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += lq*${luz.toFixed(3)};`)
      .replace('#include <opaque_fragment>', 'diffuseColor.a = clamp(diffuseColor.a + max(0., dot(outgoingLight, vec3(.33)) - .75)*.8, 0., 1.);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => `liquido_${luz}_${onda}`; return m;
}
export const matSalsa = crearMaterialLiquido();
export const matAguada = crearMaterialLiquido({ claro: '#d79a55', hondo: '#9a5a22', aFino: 0.35, aHondo: 0.8, luz: 0.05 });
const hondura = (geo, fn) => { const p = geo.attributes.position, h = new Float32Array(p.count); for (let i = 0; i < p.count; i += 1) h[i] = typeof fn === 'number' ? fn : fn(p.getX(i), p.getY(i), p.getZ(i)); geo.setAttribute('aHondo', new THREE.BufferAttribute(h, 1)); return geo; };

/** Charco de borde irregular y labio redondeado por tensión. */
export function crearCharco(R, material = matSalsa, semilla = 1, alto = 0.08) {
  const g = new THREE.CircleGeometry(1, 120, 0, Math.PI * 2), NR = 40, NA = 140, pos = [], idx = [];
  for (let i = 0; i <= NR; i += 1) for (let j = 0; j <= NA; j += 1) { const q = i / NR, a = (j / NA) * 6.28318, r = R * (0.8 + 0.42 * ruido(Math.cos(a) * 1.8 + semilla, Math.sin(a) * 1.8, 4)) * q; pos.push(Math.cos(a) * r, alto * (1 - q ** 7) ** 0.5 * (0.75 + 0.5 * ruido(Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6, semilla)), Math.sin(a) * r); if (i < NR && j < NA) { const k = i * (NA + 1) + j; idx.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); } }
  g.dispose(); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); hondura(geo, (x, y) => Math.min(1, y / alto));
  const m = new THREE.Mesh(geo, material); m.receiveShadow = true; return m;
}

/** Cinta de salsa que cae: ancha arriba, se afina con la caída y se pliega al tocar. */
export function crearCinta(radio = 0.13, material = matSalsa) {
  const NL = 90, NA = 22, pos = new Float32Array((NL + 1) * (NA + 1) * 3), idx = []; for (let i = 0; i < NL; i += 1) for (let j = 0; j < NA; j += 1) { const k = i * (NA + 1) + j; idx.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); hondura(geo, -1); const m = new THREE.Mesh(geo, material); m.castShadow = true; m.frustumCulled = false;
  return { m, poner(t, alto, base, visible = true) {
    const largo = alto - base; m.visible = visible && largo > 0.05; if (!m.visible) return; let n = 0;
    for (let i = 0; i <= NL; i += 1) { const v = i / NL, cae = 1 - v, fino = 1 / Math.sqrt(1 + v * 3.2), pie = paso(0.9, 1, v), pliega = pie * 0.16, cx = Math.sin(v * 3 + t * 2.2) * 0.035 * v + Math.sin(v * 95 - t * 16) * pliega * 0.5, cz = Math.cos(v * 95 - t * 16) * pliega * 0.6, an = 1.7 * fino * (1 + pie * 0.5), gr = 0.72 * fino * (1 + 0.1 * Math.sin(v * 17 - t * 12)) * (1 + pie * 0.6), gi = v * 1.6 + 0.3;
      for (let j = 0; j <= NA; j += 1) { const a = (j / NA) * 6.28318, x = Math.cos(a) * radio * an, z = Math.sin(a) * radio * gr; pos[n++] = cx + x * Math.cos(gi) - z * Math.sin(gi); pos[n++] = base + largo * cae; pos[n++] = cz + x * Math.sin(gi) + z * Math.cos(gi); } }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  } };
}

/** Gota con punta. */
export function crearGota(radio = 0.1, material = matSalsa, punta = 1.9) {
  const pts = []; for (let i = 0; i <= 26; i += 1) { const a = (i / 26) * Math.PI; pts.push(new THREE.Vector2(Math.max(0, Math.sin(a) * radio * (1 - 0.0 * i) * (a > 1.57 ? Math.pow(Math.sin(a), 0.7) : 1)), -Math.cos(a) * radio * (a > 1.57 ? punta : 1))); }
  const m = new THREE.Mesh(hondura(new THREE.LatheGeometry(pts, 28), -1), material); m.castShadow = true; return m;
}
export { hondura, azar };
