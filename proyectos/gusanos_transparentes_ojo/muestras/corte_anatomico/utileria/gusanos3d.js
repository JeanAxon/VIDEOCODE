// Filamentos translúcidos realistas (miodesopsias / "gusanos transparentes") en 3D.
// Deterministas: sin Math.random, solo funciones periódicas a partir de semilla.
import * as THREE from 'three';

const FRAG_GUSANO = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vVista;
  varying vec2 vUv;
  uniform vec3 uColorBorde;
  uniform vec3 uColorNucleo;
  uniform float uOpacidad;
  uniform float uOscuro;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vVista);
    float ndv = abs(dot(N, V));
    float fresnel = pow(1.0 - ndv, 2.2);
    // Anillo fino de difracción óptica (borde nítido, interior translúcido)
    float anilloOsc = smoothstep(0.18, 0.42, ndv) * (1.0 - smoothstep(0.42, 0.72, ndv));
    float onda = 0.5 + 0.5 * sin(vUv.x * 28.0);
    float puntas = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));
    vec3 col = mix(uColorNucleo, uColorBorde, clamp(fresnel * 1.25 + onda * 0.12, 0.0, 1.0));
    col = mix(col, vec3(0.06, 0.10, 0.18), anilloOsc * (0.58 + 0.32 * uOscuro));
    float alpha = clamp((0.16 + 0.80 * fresnel + 0.42 * anilloOsc + 0.16 * uOscuro) * puntas * uOpacidad, 0.0, 0.95);
    gl_FragColor = vec4(col, alpha);
  }
`;

const VERT_GUSANO = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vVista;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vVista = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Crea un material translúcido óptico para miodesopsias. */
export function crearMaterialGusano({
  colorBorde = '#eef9ff',
  colorNucleo = '#7fbcd8',
  opacidad = 0.88,
  oscuro = 0.25,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColorBorde: { value: new THREE.Color(colorBorde) },
      uColorNucleo: { value: new THREE.Color(colorNucleo) },
      uOpacidad: { value: opacidad },
      uOscuro: { value: oscuro },
    },
    vertexShader: VERT_GUSANO,
    fragmentShader: FRAG_GUSANO,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/** Construye un filamento orgánico translúcido fino con sutiles engrosamientos celulares (sin cuentas pesadas). */
export function crearGusano3D({
  semilla = 1,
  largo = 0.34,
  radio = 0.013,
  rizado = 1.0,
  anillo = false,
  material,
} = {}) {
  const g = new THREE.Group();
  const puntos = [];
  const pasos = 8;
  for (let i = 0; i < pasos; i += 1) {
    const u = i / (pasos - 1);
    const a = u * Math.PI * (anillo ? 1.75 : 1.3) + semilla * 1.9;
    const x = anillo
      ? Math.cos(a) * largo * 0.32
      : (u - 0.5) * largo + Math.sin(u * 5.8 + semilla) * largo * 0.14 * rizado;
    const y = anillo
      ? Math.sin(a) * largo * 0.26 + Math.sin(u * 4.2 + semilla) * largo * 0.05
      : Math.sin(u * 4.6 + semilla * 2.3) * largo * 0.23 * rizado;
    const z = Math.cos(u * 3.6 + semilla * 1.7) * largo * 0.09 * rizado;
    puntos.push(new THREE.Vector3(x, y, z));
  }
  const curva = new THREE.CatmullRomCurve3(puntos);
  const geo = new THREE.TubeGeometry(curva, 40, radio, 12, false);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const centro = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    const u = Math.max(0, Math.min(1, uv.getX(i)));
    curva.getPointAt(u, centro);
    v.fromBufferAttribute(pos, i).sub(centro);
    const extremos = Math.sin(Math.PI * u) ** 0.52;
    const nudo = 0.78 + 0.34 * (0.5 + 0.5 * Math.sin(u * 22 + semilla * 5.0));
    v.multiplyScalar(extremos * nudo).add(centro);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const malla = new THREE.Mesh(geo, material);
  malla.renderOrder = 15;
  g.add(malla);

  // Solo 1 o 2 micro-vacuolas traslúcidas sutiles para lectura biológica real
  const numCuentas = 1 + Math.floor(hash(semilla * 9.3) * 2);
  const geoCuenta = new THREE.SphereGeometry(radio * 1.15, 12, 10);
  for (let i = 0; i < numCuentas; i += 1) {
    const u = 0.26 + (i + 0.5) / numCuentas * 0.48;
    const pt = curva.getPointAt(u);
    const c = new THREE.Mesh(geoCuenta, material);
    c.position.copy(pt);
    c.scale.setScalar(0.85 + 0.35 * hash(semilla + i * 11.2));
    c.renderOrder = 16;
    g.add(c);
  }
  return g;
}

/** Construye un enjambre determinista de miodesopsias con deriva orgánica. */
export function crearEnjambreGusanos(cantidad, {
  ancho = 1.4,
  alto = 1.8,
  fondo = 0.4,
  escalaMin = 0.65,
  escalaMax = 1.25,
  radioBase = 0.013,
  largoBase = 0.28,
  material,
  semillaBase = 10,
} = {}) {
  const grupo = new THREE.Group();
  const items = [];
  for (let i = 0; i < cantidad; i += 1) {
    const s = semillaBase + i * 1.73;
    const esc = escalaMin + hash(s * 2.1) * (escalaMax - escalaMin);
    const gusano = crearGusano3D({
      semilla: s,
      largo: largoBase * esc,
      radio: radioBase * (0.78 + 0.40 * hash(s * 4.7)),
      rizado: 0.72 + 0.62 * hash(s * 5.9),
      anillo: i % 5 === 3,
      material,
    });
    const x0 = (hash(s * 1.3) - 0.5) * ancho;
    const y0 = (hash(s * 2.9) - 0.5) * alto;
    const z0 = (hash(s * 6.3) - 0.5) * fondo;
    gusano.position.set(x0, y0, z0);
    gusano.rotation.set(
      (hash(s * 7.1) - 0.5) * 0.45,
      (hash(s * 8.3) - 0.5) * 0.55,
      hash(s * 9.7) * Math.PI * 2
    );
    grupo.add(gusano);
    items.push({
      mesh: gusano,
      x0, y0, z0,
      rotZ0: gusano.rotation.z,
      vel: 0.45 + hash(s * 12.1) * 0.65,
      fase: hash(s * 14.3) * Math.PI * 2,
      amp: 0.04 + hash(s * 16.7) * 0.065,
    });
  }
  return {
    grupo,
    items,
    actualizar(t, intensidad = 1, cantidadActiva = items.length) {
      items.forEach((it, idx) => {
        const activo = idx < cantidadActiva;
        it.mesh.visible = activo;
        if (!activo) return;
        const w = t * it.vel + it.fase;
        it.mesh.position.set(
          it.x0 + Math.sin(w * 0.9) * it.amp * intensidad,
          it.y0 + Math.cos(w * 0.75) * it.amp * 0.85 * intensidad,
          it.z0 + Math.sin(w * 0.55) * 0.022
        );
        it.mesh.rotation.z = it.rotZ0 + Math.sin(w * 0.6) * 0.22 * intensidad;
      });
    },
  };
}
