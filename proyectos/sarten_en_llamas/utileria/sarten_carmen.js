// Sartén de Carmen en metros: aceite, papas, corona de la estufa, tapa de acero y perilla. Reutiliza el sartén de pollo_naranja.
import * as THREE from 'three';
import { crearSarten } from './_reuso/pollo_naranja/utileria/sarten.js';

const ESC = 0.0571, azar = (n) => { const s = Math.sin(n * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); }, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), paso = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Alturas y radios desde la base del sartén (m). Borde: donde se apoya la tapa. */
export const SARTEN = { borde: 0.0571, radioBorde: 0.137, aceite: 0.0205, radioAceite: 0.1165 };
export const TAPA = { radio: 0.16, pomo: [0, 0.061, 0] };

/** Burbujas y vaivén del aceite: relieve calculado en la luz, no bolitas. */
function materialAceite() {
  const u = { uT: { value: 0 }, uHervor: { value: 0 }, uQuema: { value: 0 } };
  const m = new THREE.MeshPhysicalMaterial({ color: '#cf8d22', roughness: 0.07, transparent: true, opacity: 0.66, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.9 });
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, u); q.vertexShader = `varying vec3 vA;\n${q.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = position;');
    q.fragmentShader = `varying vec3 vA; uniform float uT, uHervor, uQuema;
      vec2 az2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3)))) * 43758.5453); }
      vec3 burbujas(vec2 x, float e){ vec2 g = floor(x*e), f = fract(x*e); vec3 r = vec3(0.); for (int j=-1;j<=1;j++) for (int i=-1;i<=1;i++) { vec2 c = vec2(float(i),float(j)), h = az2(g+c); float vida = fract(uT*(1.1+h.y*1.6) + h.x*7.), R = (.16+.30*h.x) * smoothstep(0.,.5,vida) * (1.-smoothstep(.86,1.,vida)) * step(1.-uHervor, az2(g+c+9.).x + .12); vec2 d = f - c - .2 - .6*h; float l = length(d)/max(R,.001); if (l < 1.) r = vec3(d/max(R,.001) * l*l, smoothstep(.62,.98,l)); } return r; }
      ${q.fragmentShader}`.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 bA = burbujas(vA.xz, 72.), bB = burbujas(vA.xz + 3.7, 128.); float aro = max(bA.z, bB.z*.7) * step(.01, uHervor);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075,.032,.008), uQuema*.86); diffuseColor.rgb += aro * vec3(.55,.40,.18) * (1.-uQuema*.7); diffuseColor.a = mix(diffuseColor.a, .96, uQuema);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n vec2 rel = bA.xy*.95 + bB.xy*.6 + .05*vec2(sin(vA.x*90.+uT*3.), cos(vA.z*80.-uT*2.6)); normal = normalize(normal + mat3(viewMatrix) * vec3(rel.x, 0., rel.y));')
      .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>\n clearcoatNormal = normal;');
  };
  return { m, u };
}

/** Papas cortadas a mano: tiras de largo y grosor distintos, algo torcidas. */
function crearPapas(n = 84) {
  const g = new THREE.Group(), por = Math.ceil(n / 3), o = new THREE.Object3D(), c = new THREE.Color(), T = ['#eca832', '#9a5216', '#1d120b'].map((x) => new THREE.Color(x));
  const tira = (v) => { const b = new THREE.BoxGeometry(1, 1, 1, 14, 5, 5), p = b.attributes.position, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i += 1) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 2 * Math.max(Math.abs(y), Math.abs(z)), l = Math.hypot(y, z) || 1, re = 0.5 * k / l * 0.46 + 0.52, orilla = paso(0.36, 0.62, Math.hypot(y, z)), punta = paso(0.40, 0.5, Math.abs(x)); const gordo = (1 - 0.34 * punta) * (1 + 0.13 * Math.sin(x * 7.3 + v * 2.1) + 0.07 * Math.sin(x * 17 + v)); y *= re * gordo; z *= re * gordo; y += (0.42 - v * 0.40) * (x * x * 4 - 0.33) + 0.10 * Math.sin(x * 9 + v * 2); z += 0.34 * Math.sin(x * 4.1 + v * 3) + 0.08 * Math.sin(x * 13 + v); p.setXYZ(i, x, y, z); const tosta = paso(0.30, 0.49, Math.abs(x) + 0.05 * Math.sin(z * 9 + v * 2 + x * 5)), q = 1.06 - 0.16 * orilla - 0.42 * tosta - 0.06 * Math.sin(x * 23 + z * 7 + v); col.set([q, q * (1 - 0.24 * tosta), q * (1 - 0.45 * tosta)], i * 3); } b.setAttribute('color', new THREE.BufferAttribute(col, 3)); b.computeVertexNormals(); return b; };
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.52, clearcoat: 0.28, clearcoatRoughness: 0.34, vertexColors: true, envMapIntensity: 0.34 }), tandas = [0, 1, 2].map((v) => { const m = new THREE.InstancedMesh(tira(v), mat, por); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.setColorAt(0, T[0]); g.add(m); return m; });
  return { grupo: g, poner(t, { quema = 0, hervor = 1, cuantas = 1 } = {}) {
    tandas.forEach((m, v) => { for (let i = 0; i < por; i += 1) { const s = i * 5.1 + v * 77, capa = Math.floor(i / 9), a = azar(s) * 6.283, L = 0.048 + 0.042 * azar(s + 2), r = Math.sqrt(azar(s + 1)) * (0.100 - L * 0.5), gira = azar(s + 3) * 6.283, baila = hervor * (1 - quema * 0.6);
        o.position.set(Math.cos(a) * r + 0.0012 * baila * Math.sin(t * 7 + s), 0.0125 + capa * 0.0075 + 0.003 * azar(s + 4) + 0.0011 * baila * Math.sin(t * 9 + s * 2), Math.sin(a) * r + 0.0012 * baila * Math.cos(t * 6 + s)); o.rotation.set((azar(s + 6) - 0.5) * 1.2, gira + 0.03 * baila * Math.sin(t * 5 + s), (azar(s + 5) - 0.5) * 0.24); o.scale.set(L * (1 - 0.1 * quema), 0.0074 + 0.0024 * azar(s + 7), 0.0078 + 0.0026 * azar(s + 8)); if (azar(s + 9) > cuantas) o.scale.setScalar(0.0001); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
        const q = lim(quema * (0.72 + 0.55 * azar(s + 10)) * 2, 0, 2) + 0.18 * azar(s + 11) * (1 - quema); c.copy(T[0]).lerp(T[1], Math.min(1, q)).lerp(T[2], Math.max(0, q - 1)); m.setColorAt(i, c); } m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
  } };
}

/** Sartén fijo con aceite, papas y la corona azul de su hornilla. `poner(t, { hervor, quema, corona, papas })`, todo de 0 a 1. */
export function crearSartenCarmen(matLlama) {
  const grupo = new THREE.Group(), s = crearSarten(); s.scale.setScalar(ESC); grupo.add(s);
  const { m: mat, u } = materialAceite(), aceite = new THREE.Mesh(new THREE.CircleGeometry(SARTEN.radioAceite, 96).rotateX(-Math.PI / 2), mat); aceite.position.y = SARTEN.aceite; aceite.receiveShadow = true; aceite.renderOrder = 1; grupo.add(aceite);
  const papas = crearPapas(); papas.grupo.position.y = 0.0065; grupo.add(papas.grupo);
  const NC = 26, corona = new THREE.InstancedMesh(new THREE.ConeGeometry(0.0036, 1, 10).translate(0, 0.5, 0), matLlama, NC), o = new THREE.Object3D(); corona.frustumCulled = false; corona.renderOrder = 4; corona.userData.sinContorno = true; grupo.add(corona);
  return { grupo, aceite, papas, poner(t, { hervor = 0, quema = 0, corona: k = 0, papas: cuantas = 1 } = {}) {
    u.uT.value = t; u.uHervor.value = hervor; u.uQuema.value = quema; papas.poner(t, { quema, hervor, cuantas }); corona.visible = k > 0.01;
    if (corona.visible) for (let i = 0; i < NC; i += 1) { const a = (i / NC) * Math.PI * 2, h = (0.016 + 0.026 * k) * (0.85 + 0.15 * Math.sin(t * 27 + i * 2.7) + 0.08 * Math.sin(t * 43 + i * 1.3)); o.position.set(Math.cos(a) * 0.060, -0.021, Math.sin(a) * 0.060); o.rotation.set(0, -a, -1.12, 'YXZ'); o.scale.set(1 + 0.3 * k, h + 0.006 * k, 1 + 0.3 * k); o.updateMatrix(); corona.setMatrixAt(i, o.matrix); } corona.instanceMatrix.needsUpdate = true;
  } };
}

/** Tapa de acero cepillado de 32 cm con pomo negro. Origen: centro del canto que apoya. */
export function crearTapa() {
  const grupo = new THREE.Group(), l = document.createElement('canvas'); l.width = 8; l.height = 1024; const g = l.getContext('2d'); for (let y = 0; y < 1024; y += 1) { const v = 128 + (azar(y) - 0.5) * 70 + (azar(Math.floor(y / 5) + 900) - 0.5) * 44; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y, 8, 1); }
  const raya = new THREE.CanvasTexture(l); raya.wrapS = raya.wrapT = THREE.RepeatWrapping; raya.anisotropy = 8;
  const acero = new THREE.MeshPhysicalMaterial({ color: '#dfe2e4', metalness: 0.86, roughness: 0.33, bumpMap: raya, bumpScale: 0.35, side: THREE.DoubleSide, envMapIntensity: 2.8 }), negro = new THREE.MeshPhysicalMaterial({ color: '#17181a', roughness: 0.34, clearcoat: 0.5 }), pulido = new THREE.MeshStandardMaterial({ color: '#d6d9db', metalness: 1, roughness: 0.16, envMapIntensity: 1.2 });
  const torno = (p, m, n = 160, fina = false) => { if (fina) p = new THREE.SplineCurve(p.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(48).map((q) => [Math.max(0, q.x), q.y]); const x = new THREE.Mesh(new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n), m); x.castShadow = true; x.receiveShadow = true; grupo.add(x); return x; };
  const cupula = [[0.132, -0.008], [0.1325, 0.001], [0.150, 0.0015]]; torno(cupula, acero); torno([[0.150, 0.0015], [0.1585, 0.0012], [0.1605, 0.003], [0.1595, 0.0052], [0.156, 0.0056]], pulido);
  const D = [[0.156, 0.0056], [0.146, 0.0062]]; for (let i = 1; i <= 22; i += 1) { const r = 0.146 * (1 - i / 22), k = 1 - (r / 0.146) ** 2; D.push([Math.max(r, 0.0001), 0.0062 + 0.026 * k ** 0.8]); } torno(D, acero);
  torno([[0, 0.031], [0.021, 0.0318], [0.021, 0.034], [0.0095, 0.0352], [0.0085, 0.044]], pulido, 48); torno([[0.0085, 0.043], [0.015, 0.0455], [0.0205, 0.0525], [0.0225, 0.061], [0.0205, 0.069], [0.013, 0.0735], [0, 0.0745]], negro, 72, true);
  /** en: centro del canto en el mundo; giro sobre y; ladea: [x, z] radianes. Devuelve lo que necesita `fuego.poner({ tapa })` con `sobre`. */
  return { grupo, poner({ en, giro = 0, ladea = [0, 0] }) { grupo.position.set(...en); grupo.rotation.set(ladea[0], giro, ladea[1], 'YXZ'); grupo.updateMatrixWorld(true); }, pomo: () => grupo.localToWorld(new THREE.Vector3(...TAPA.pomo)).toArray(), sobre: (aceite) => ({ x: grupo.position.x - aceite[0], z: grupo.position.z - aceite[2], y: grupo.position.y - aceite[1], radio: TAPA.radio }) };
}

/** Perilla frontal: mira a +X; apagada, la barra queda vertical. `poner(k)`: 0 apagada, 1 fuego alto. */
export const GIRO_PERILLA = 1.35;
export function crearPerilla() {
  const grupo = new THREE.Group(), gira = new THREE.Group(), negro = new THREE.MeshPhysicalMaterial({ color: '#1b1c1f', roughness: 0.62 }), claro = new THREE.MeshStandardMaterial({ color: '#f4f1e8', roughness: 0.5 }), acero = new THREE.MeshStandardMaterial({ color: '#b9bec2', metalness: 1, roughness: 0.25 });
  const disco = (r0, r1, h, x, m, p = gira) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 48).rotateZ(-Math.PI / 2).translate(x + h / 2, 0, 0), m); o.castShadow = true; o.receiveShadow = true; p.add(o); };
  disco(0.0295, 0.0290, 0.003, 0, acero, grupo); disco(0.0255, 0.0235, 0.016, 0.003, negro);
  const f = new THREE.Shape(); f.moveTo(-0.0048, -0.0215); f.quadraticCurveTo(0, -0.0245, 0.0048, -0.0215); f.lineTo(0.0056, 0.0215); f.quadraticCurveTo(0, 0.0265, -0.0056, 0.0215); f.closePath(); // barra que se pellizca
  const barra = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.017, bevelEnabled: true, bevelSize: 0.0012, bevelThickness: 0.0014, bevelSegments: 3, curveSegments: 10 }).rotateY(Math.PI / 2).translate(0.018, 0, 0), negro); barra.castShadow = true; gira.add(barra);
  const marca = new THREE.Mesh(new THREE.BoxGeometry(0.0008, 0.013, 0.0026), claro); marca.position.set(0.0370, 0.0145, 0); gira.add(marca);
  for (const a of [0, 0.7, 1.35]) { const q = new THREE.Mesh(new THREE.CircleGeometry(a ? 0.0014 + a * 0.0006 : 0.0024, 20).rotateY(Math.PI / 2), claro); q.position.set(0.001, Math.cos(a) * 0.036, Math.sin(a) * 0.036); grupo.add(q); }
  grupo.add(gira); return { grupo, barra, poner(k) { gira.rotation.x = GIRO_PERILLA * k; }, punto: () => gira.localToWorld(new THREE.Vector3(0.028, 0, 0)).toArray() };
}
