// Vista de rayos X de cualquier persona 3D: la piel y la ropa se vuelven cristal y se ve su esqueleto, que sigue la pose. Se fabrica la primera vez que se pide.
//   rayosX(p, 1)       cuerpo entero          rayosX(p, 0.4)   barrido: ya pasó por el 40 % de arriba        rayosX(p, 0)   vuelve a lo normal
//   rayosX(p, { x: [-0.25, 0.25], y: [0.9, 1.5] })   ventana en metros: x desde el centro del cuerpo (+ es su izquierda), y desde sus pies
//   rayosX(p, { piel: 0 })   solo los huesos
//   rayosX(p, { organos: true, t })   corazón que late, pulmones y circulación. `organos` también acepta una lista: ['corazon', 'pulmones', 'vasos'].
//     `t` en segundos (sin él, el corazón no late) · `lpm` latidos por minuto · `rpm` respiraciones · `huesos` 0..1 (con órganos, 0.35: transparentes) · `barrido` 0..1 junto con lo demás
// Barrido y ventana necesitan `renderer.localClippingEnabled = true` (Flash 3D ya lo trae); el cuerpo entero, no.
import * as THREE from 'three';
import { crearEsqueleto } from './esqueleto.js';
import { crearOrganos, ciclo, LATIR } from './organos.js';
import { lim } from './malla.js';

const LEJOS = 1e4;
const VERTICE = `attribute float claro; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vC;
void main(){ vC = claro; vec3 n = normal; vec4 q = vec4(position, 1.0);
#ifdef USE_INSTANCING
 q = instanceMatrix * q; mat3 im = mat3(instanceMatrix); n /= vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])); n = im * n;
#endif
 vec4 w = modelMatrix * q; vP = w.xyz; vec4 v = viewMatrix * w; vV = v.xyz; vN = normalMatrix * n; gl_Position = projectionMatrix * v; }`;
const ZONA = `uniform vec3 uPie; uniform vec3 uLado; uniform vec4 uZona; varying vec3 vP;
float borde(){ vec2 q = vec2(dot(vP - uPie, uLado), vP.y - uPie.y); vec2 a = q - uZona.xz; vec2 b = uZona.yw - q; float d = min(min(a.x, a.y), min(b.x, b.y)); if (d < 0.0) discard; return exp(-d / 0.007); }`;
const CIERRE = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
const HUESO = `uniform float uCentro; uniform vec3 uHueso; uniform vec3 uFondo; varying vec3 vN; varying vec3 vV; varying float vC; ${ZONA}
void main(){ float b = borde(); vec3 n = normalize(vN); vec3 e = normalize(-vV); float f = abs(dot(n, e)); float luz = 0.5 + 0.5 * dot(n, normalize(vec3(-0.35, 0.75, 0.55)));
 float cerca = smoothstep(-0.20, 0.10, vV.z - uCentro); float k = (0.10 + 0.72 * luz * luz + 0.22 * pow(1.0 - f, 2.0)) * mix(0.45, 1.0, cerca) * vC; gl_FragColor = vec4(mix(uFondo, uHueso, clamp(k, 0.0, 1.15)) + b * vec3(0.10, 0.45, 0.6), 1.0);${CIERRE}`;
const CRISTAL = `uniform float uPiel; varying vec3 vN; varying vec3 vV; ${ZONA}
void main(){ float b = borde(); float f = 1.0 - abs(dot(normalize(vN), normalize(-vV))); float r = pow(f, 2.4); gl_FragColor = vec4(mix(vec3(0.010, 0.050, 0.110), vec3(0.32, 0.78, 1.0), r) + b * vec3(0.3, 0.9, 1.1), clamp(mix(0.30, 0.86, r) + b, 0.0, 1.0) * uPiel);${CIERRE}`;

// Huesos de cristal: solo se marca su contorno, para que no tapen los órganos.
const FANTASMA = `uniform float uHuesos; varying vec3 vN; varying vec3 vV; varying float vC; ${ZONA}
void main(){ float b = borde(); float r = pow(1.0 - abs(dot(normalize(vN), normalize(-vV))), 1.6); gl_FragColor = vec4(vec3(0.62, 0.82, 0.95) * mix(0.55, 1.0, vC), clamp((0.10 + 0.95 * r) * uHuesos + b * 0.4, 0.0, 1.0));${CIERRE}`;
const V_ORGANO = `${LATIR} attribute vec3 color; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vT;
void main(){ vT = color; vec4 w = modelMatrix * vec4(latir(position, normal), 1.0); vP = w.xyz; vec4 v = viewMatrix * w; vV = v.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * v; }`;
const ORGANO = `uniform float uAlfa; varying vec3 vN; varying vec3 vV; varying vec3 vT; varying float vFlujo; ${ZONA}
void main(){ float b = borde(); vec3 n = normalize(vN); vec3 e = normalize(-vV); if (dot(n, e) < 0.0) n = -n; vec3 l = normalize(vec3(-0.35, 0.75, 0.55)); float d = 0.5 + 0.5 * dot(n, l); float r = pow(1.0 - abs(dot(n, e)), 2.5); float s = pow(max(dot(n, normalize(l + e)), 0.0), 42.0);
 vec3 c = vT * (0.30 + 1.05 * d * d) + 0.30 * s + r * (vT * 0.6 + vec3(0.02, 0.05, 0.08)) + vFlujo * (vT * 1.1 + 0.05); gl_FragColor = vec4(c + b * vec3(0.10, 0.45, 0.6), clamp(uAlfa + r * 0.6, 0.0, 1.0));${CIERRE}`;

function fabricar(p) {
  const u = { uPie: { value: new THREE.Vector3() }, uLado: { value: new THREE.Vector3(1, 0, 0) }, uZona: { value: new THREE.Vector4() }, uCentro: { value: 0 }, uHueso: { value: new THREE.Color('#eef8ff') }, uFondo: { value: new THREE.Color('#0a2238') }, uPiel: { value: 1 }, uHuesos: { value: 0.35 }, uLat: { value: new THREE.Vector3() } };
  const mat = (fragmentShader, o) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTICE, fragmentShader, ...o });
  const mHueso = mat(HUESO); const mHondo = mat(CRISTAL, { transparent: true, colorWrite: false }); const mCristal = mat(CRISTAL, { transparent: true, depthWrite: false }); const h = crearEsqueleto(p, mHueso);
  const mFantasma = mat(FANTASMA, { transparent: true, depthWrite: false }); const organo = (alfa, o) => new THREE.ShaderMaterial({ uniforms: { ...u, uAlfa: { value: alfa } }, vertexShader: V_ORGANO, fragmentShader: ORGANO, ...o }); let org = null;
  // Primero los huesos; luego el cristal deja solo su capa más cercana, para que la manga metida en el torso no dibuje rayas por dentro.
  const capas = new Map(); const originales = new Map(); const planos = [];
  const centro = new THREE.Vector3(); for (const q of h.piezas) q.onBeforeRender = (r, e, camara) => { u.uCentro.value = p.torso.getWorldPosition(centro).applyMatrix4(camara.matrixWorldInverse).z; };
  const cubrir = () => p.grupo.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.hueso || o.userData.cristal || !o.geometry.attributes.position) return; const ms = [o.material].flat(); if (ms.every((m) => originales.has(m)) && capas.has(o)) return;
    if (!ms.some((m) => m.isMeshBasicMaterial && m.transparent)) { if (!capas.has(o)) capas.set(o, [mHondo, mCristal].map((m, i) => { const c = new THREE.Mesh(o.geometry, m); c.userData.cristal = true; c.renderOrder = 20 + i; c.frustumCulled = false; c.castShadow = c.receiveShadow = false; return c; })); }
    else if (o.parent === p.grupo) return; // la sombra del piso se queda
    for (const m of ms) if (!originales.has(m)) originales.set(m, { colorWrite: m.colorWrite, depthWrite: m.depthWrite, clippingPlanes: m.clippingPlanes, clipIntersection: m.clipIntersection });
  });
  let puesto = false;
  const quitar = () => { if (!puesto) return; puesto = false; h.activo = false; h.ver(false); org?.ver(null); for (const L of capas.values()) for (const c of L) c.removeFromParent(); for (const [m, v] of originales) Object.assign(m, v); };
  const alto = () => { p.cabeza.updateWorldMatrix(true, false); return p.cabeza.localToWorld(new THREE.Vector3(0, 0.62, 0)).y - u.uPie.value.y; };
  const poner = (o) => {
    const k = typeof o === 'number' ? lim(o) : 1; if (o === false || o == null || k <= 0) return quitar(); quitar(); puesto = true; h.activo = true;
    const { organos = null, t = 0, lpm = 70, rpm = 14, huesos = organos ? 0.35 : 1, barrido = 1 } = typeof o === 'object' ? o : {}; if (barrido <= 0) return quitar();
    if (organos) { org ||= crearOrganos(p, h, { tejido: organo(1), pulmon: organo(0.42, { transparent: true, depthWrite: false }), hondo: organo(1, { transparent: true, colorWrite: false }) }); org.ver(organos); org.respirar(t, rpm); const c = ciclo(t, lpm); u.uLat.value.set(c.v, c.a, c.vueltas); }
    h.ver(huesos > 0); u.uHuesos.value = huesos; for (const q of h.piezas) { q.material = huesos < 1 ? mFantasma : mHueso; q.renderOrder = huesos < 1 ? 12 : 0; } h.seguir(); if (organos) org.seguir(); p.grupo.updateWorldMatrix(true, true);
    const e = p.grupo.matrixWorld.elements; u.uLado.value.set(e[0], e[1], e[2]).normalize(); u.uPie.value.set(e[12], e[13], e[14]); const pies = p.piernas.map((m) => p.grupo.localToWorld(m.nudos.W.clone()).y); u.uPie.value.y = Math.min(...pies) - p.ficha.tobillo * p.grupo.getWorldScale(new THREE.Vector3()).y;
    const { x = [-LEJOS, LEJOS], y = Math.min(k, barrido) < 1 ? [alto() * (1 - Math.min(k, barrido)), LEJOS] : [-LEJOS, LEJOS], piel = 1 } = typeof o === 'object' ? o : {}; u.uZona.value.set(x[0], x[1], y[0], y[1]); u.uPiel.value = piel; mHondo.visible = mCristal.visible = piel > 0;
    planos.length = 0; const P = u.uPie.value; const L = u.uLado.value; const corte = (si, n, v) => { if (si) planos.push(new THREE.Plane(n, v)); }; // recorta la ropa donde caiga dentro de todos los planos
    corte(x[0] > -LEJOS, L.clone().negate(), P.dot(L) + x[0]); corte(x[1] < LEJOS, L.clone(), -(P.dot(L) + x[1])); corte(y[0] > -LEJOS, new THREE.Vector3(0, -1, 0), P.y + y[0]); corte(y[1] < LEJOS, new THREE.Vector3(0, 1, 0), -(P.y + y[1])); const entero = !planos.length;
    cubrir(); for (const [m, v] of originales) Object.assign(m, entero ? { colorWrite: false, depthWrite: false } : { ...v, clippingPlanes: [...planos], clipIntersection: true });
    for (const [q, dos] of capas) { const m = q.material; if (!entero && m.isShaderMaterial && !m.clipping) { const c = q.getWorldPosition(new THREE.Vector3()).sub(P); const a = c.dot(L); const v = originales.get(m); const dentro = a > x[0] && a < x[1] && c.y > y[0] && c.y < y[1]; Object.assign(m, dentro ? { colorWrite: false, depthWrite: false } : v); } } // el globo del ojo no se puede recortar: se ve entero o nada
    for (const [q, dos] of capas) for (const c of dos) { c.geometry = q.geometry; q.add(c); c.updateMatrixWorld(true); }
  };
  return { poner, quitar, huesos: h, organos: () => org };
}

/** Enciende, mueve o apaga los rayos X. Llámalo después de posar a la persona, en cada fotograma. */
export function rayosX(persona, o = 1) {
  const p = persona.persona || persona; if (!p.rayos) { if (!o) return persona; const r = fabricar(p); p.rayos = r; p.esqueleto = r.huesos; }
  p.rayos.poner(o); return persona;
}
