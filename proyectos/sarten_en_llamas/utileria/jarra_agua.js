// Jarra de vidrio con agua que se mantiene a nivel al inclinarla, y la gota que cuelga de su pico (cae: segundos desde que se suelta; nivel: 0 vacía, 1 llena). Pico hacia +Z, asa hacia -Z, base en y = 0.
import * as THREE from 'three';

const ALTO = 0.21, FILL = 0.165, RADIO = 0.058;
export const ASA = [0, 0.122, -0.1215], PICO = [0, ALTO + 0.004, 0.082];
/** Vidrio que se lee igual con cualquier luz: canto oscuro, centro casi limpio y un brillo alargado. */
export const cristal = (base = 0.07) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uBase: { value: base } },
  vertexShader: 'varying vec3 vN, vV; void main(){ vec4 m = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
  fragmentShader: `varying vec3 vN, vV; uniform float uBase; void main(){ vec3 n = normalize(vN), v = normalize(vV); if (dot(n,v) < 0.) n = -n; float f = pow(1. - abs(dot(n,v)), 2.4), b = pow(max(0., dot(n, normalize(vec3(-.55,.28,.79)))), 90.) + .5*pow(max(0., dot(n, normalize(vec3(.7,.1,.7)))), 160.);
    gl_FragColor = vec4(mix(vec3(.16,.20,.22), vec3(1.), min(1., b)), clamp(uBase + .72*f + .75*b, 0., .92));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });
/** Asa: nace y muere en la cara de fuera de la pared, ensanchada como vidrio pegado; nada entra en la jarra. */
function formaAsa() {
  const c = new THREE.CatmullRomCurve3([[0, 0.187, -0.0572], [0, 0.191, -0.074], [0, 0.187, -0.099], [0, 0.160, -0.1185], [0, 0.122, -0.1215], [0, 0.084, -0.1130], [0, 0.056, -0.090], [0, 0.046, -0.0628]].map((q) => new THREE.Vector3(...q)), false, 'centripetal'), n = 90, m = 18, g = new THREE.TubeGeometry(c, n, 0.0078, m), p = g.attributes.position, L = c.getLength(), v = new THREE.Vector3(), o = new THREE.Vector3();
  for (let i = 0; i <= n; i += 1) { c.getPointAt(i / n, o); const d = Math.min(i, n - i) / n * L, k = 1 + 0.55 * Math.exp(-((d / 0.007) ** 2)); for (let j = 0; j <= m; j += 1) { const q = i * (m + 1) + j; v.fromBufferAttribute(p, q).sub(o).multiplyScalar(k).add(o); const r = v.y > 0.12 ? 0.0572 : 0.0630, dentro = Math.hypot(v.x, v.z); if (dentro < r) v.z = -Math.sqrt(Math.max(0, r * r - v.x * v.x)); p.setXYZ(q, v.x, v.y, v.z); } }
  g.computeVertexNormals(); return g;
}
const N = new THREE.Vector3(), ARRIBA = new THREE.Vector3(0, 1, 0);
const perfil = (l) => l.map(([x, y]) => new THREE.Vector2(x, y));
export function crearJarraAgua() {
  const grupo = new THREE.Group();
  const vidrio = cristal(0.025);
  const g = new THREE.LatheGeometry(perfil([[0, 0], [0.05, 0], [0.057, 0.006], [0.063, 0.05], [0.062, 0.12], [0.056, 0.17], [0.059, 0.2], [0.063, ALTO], [0.0605, ALTO + 0.002], [0.056, 0.2], [0.053, 0.17], [0.059, 0.12], [0.06, 0.05], [0.053, 0.012], [0, 0.012]]), 72);
  const p = g.attributes.position; // pico: el borde se estira hacia +Z
  for (let i = 0; i < p.count; i += 1) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = Math.exp(-((a / 0.34) ** 2)) * THREE.MathUtils.smoothstep(p.getY(i), 0.165, ALTO); p.setZ(i, p.getZ(i) + k * 0.022); p.setY(i, p.getY(i) + k * 0.004); }
  g.computeVertexNormals(); const cuerpo = new THREE.Mesh(g, vidrio); cuerpo.renderOrder = 5;
  const macizo = cristal(0.42);
  const asa = new THREE.Mesh(formaAsa(), macizo); asa.renderOrder = 5;
  const plano = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const agua = new THREE.Mesh(new THREE.LatheGeometry(perfil([[0, 0.013], [0.051, 0.013], [0.0585, 0.05], [0.0575, 0.12], [0.052, 0.17], [0.055, 0.2], [0.058, ALTO]]), 64), new THREE.MeshBasicMaterial({ color: '#1583d8', toneMapped: false, transparent: true, opacity: 0.5, clippingPlanes: [plano], depthWrite: false })); agua.renderOrder = 3;
  const capa = new THREE.Mesh(new THREE.CircleGeometry(RADIO - 0.003, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#d6f2ff', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })); capa.renderOrder = 4;
  const orilla = new THREE.Mesh(new THREE.TorusGeometry(RADIO - 0.0034, 0.0016, 8, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false })); orilla.renderOrder = 4; capa.add(orilla);
  const gota = new THREE.Mesh(new THREE.LatheGeometry(perfil([[0, 0.013], [0.0014, 0.0085], [0.0042, 0.002], [0.0054, -0.003], [0.0044, -0.0068], [0, -0.0085]]), 32), new THREE.MeshPhysicalMaterial({ color: '#cfeefa', roughness: 0.02, transparent: true, opacity: 0.85, clearcoat: 1, envMapIntensity: 2.4 })); gota.renderOrder = 9;
  grupo.add(cuerpo, asa, agua); cuerpo.castShadow = true; asa.castShadow = true;
  const suelto = new THREE.Group(); suelto.add(capa, gota);
  /** Punto local de la jarra en el mundo. */
  const punto = (l) => grupo.localToWorld(new THREE.Vector3(...l)).toArray();
  return { grupo, suelto, punto, poner({ en, giro = 0, inclina = 0, ola = 0, cae = null, nivel: lleno = 1 }) {
    grupo.position.set(...en); grupo.rotation.set(0, 0, 0); grupo.quaternion.setFromEuler(new THREE.Euler(inclina, giro, 0, 'YXZ')); grupo.updateMatrixWorld(true);
    const c = punto([0, 0.014 + (FILL - 0.014) * lleno, 0]), q0 = ola * 0.5; N.set(0, Math.cos(q0), Math.sin(q0)).applyAxisAngle(ARRIBA, giro); plano.normal.copy(N).negate(); plano.constant = N.x * c[0] + N.y * c[1] + N.z * c[2]; // el volumen y su superficie, con el mismo vaivén
    capa.position.set(...c); capa.rotation.set(ola * 0.5, giro, 0, 'YXZ'); capa.scale.set(1, 1, (1 - 0.32 * inclina) / Math.max(0.6, Math.cos(inclina)));
    gota.visible = cae !== null; if (gota.visible) { const q = punto(PICO); gota.scale.setScalar(Math.min(1, 0.25 + Math.max(0, cae + 0.5) * 1.6)); const s = Math.max(0, cae); gota.position.set(q[0], q[1] - 0.012 - 4.9 * s * s, q[2]); }
  } };
}
