// Pieza heroica 1: ojo_rostro_macro — Tercio superior del rostro humano en Estudio 3D integrado al ojo.
// Malla facial radial periódica C² continua (cero costura en comisura), margen palpebral con grosor real
// y línea de agua suave, carúncula + plica semilunaris anidadas en canto medial, pestañas orgánicas en
// abanico, piel aterciopelada con micro-poro sutil y ceja esculpida fibrosa mate (CERO brillo plástico).
import * as THREE from 'three';
import { V3, lim, suave, mez, gauss, azar, mate, pielSSS, malla, bola, tubo } from './malla.js';

const VERT_OJO = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vMundo;
  varying mat3 vRot;
  void main() {
    vLocal = normalize(position);
    vRot = mat3(modelMatrix);
    vec4 m = modelMatrix * vec4(position, 1.0);
    vMundo = m.xyz;
    gl_Position = projectionMatrix * viewMatrix * m;
  }
`;

const FRAG_OJO = /* glsl */ `
  #define TAU 6.2831853
  varying vec3 vLocal;
  varying vec3 vMundo;
  varying mat3 vRot;

  uniform float uRIris;
  uniform float uRPupila;
  uniform vec3 uColExt;
  uniform vec3 uColMed;
  uniform vec3 uColInt;
  uniform vec3 uColAnillo;
  uniform vec3 uEscl;
  uniform float uVenas;
  uniform vec3 uSol;
  uniform float uAmb;
  uniform vec2 uDirLuz;
  uniform float uLuzIris;
  uniform vec4 uParpado;      // x borde sup, y borde inf, z suavidad, w fuerza AO
  uniform float uModoReflejo; // 0 cielo orgánico · 1 interior difuso · 2 hendidura óptica
  uniform float uReflejo;
  uniform vec3 uDirSolRef;

  float hh(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float ruido(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float ruidoPer(float u, float n, float y) {
    float x = u * n;
    float i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float a = mod(i, n), b = mod(i + 1.0, n);
    float j = floor(y), g = fract(y);
    g = g * g * (3.0 - 2.0 * g);
    return mix(mix(hh(vec2(a, j) + n), hh(vec2(b, j) + n), f), mix(hh(vec2(a, j + 1.0) + n), hh(vec2(b, j + 1.0) + n), f), g);
  }
  float fbm(vec2 p) {
    return ruido(p) * 0.55 + ruido(p * 2.1 + 7.1) * 0.30 + ruido(p * 4.3 + 3.4) * 0.15;
  }

  vec4 evaluarIris(vec2 p) {
    float an = atan(p.y, p.x);
    float rp = uRPupila * (1.0 + 0.014 * sin(an * 3.0 + 1.2) + 0.009 * sin(an * 7.0));
    float r = length(p);
    float d = r - rp;
    float u = (an + 3.14159265) / TAU + (fbm(p * 4.8) - 0.5) * 0.022;
    float phi = log(r + 0.04);

    float f1 = ruidoPer(u, 48.0, phi * 2.4);
    float f2 = ruidoPer(u, 112.0, phi * 3.2 + 4.1);
    float f3 = ruidoPer(u, 220.0, phi * 4.4 + 9.2);
    float fib = f1 * 0.44 + f2 * 0.34 + f3 * 0.22;
    float cresta = pow(1.0 - abs(2.0 * f2 - 1.0), 3.0) * 0.56 + pow(1.0 - abs(2.0 * f3 - 1.0), 4.0) * 0.44;

    float haciaBorde = clamp(d / max(1.0 - rp, 0.001), 0.0, 1.0);
    vec3 c = mix(uColInt, uColMed, smoothstep(0.10, 0.48, haciaBorde + (f1 - 0.5) * 0.18));
    c = mix(c, uColExt, smoothstep(0.46, 0.94, haciaBorde + (f1 - 0.5) * 0.22));
    c *= 0.34 + 1.22 * fib;
    c += uColMed * cresta * 0.46 * smoothstep(0.02, 0.24, d);

    float cr = smoothstep(0.64, 0.85, ruidoPer(u, 24.0, phi * 3.0 + 2.0))
             * smoothstep(0.14, 0.28, haciaBorde) * (1.0 - smoothstep(0.62, 0.86, haciaBorde));
    c *= 1.0 - 0.52 * cr;

    float anchoAn = 0.090;
    float anM = smoothstep(-0.004, 0.014, d) * (1.0 - smoothstep(anchoAn * 0.72, anchoAn * 1.18, d + (f2 - 0.5) * 0.03));
    c = mix(c, uColAnillo * (0.62 + 0.58 * f2), anM * 0.72);
    c *= 1.0 - 0.30 * smoothstep(anchoAn * 0.9, anchoAn * 1.25, d) * (1.0 - smoothstep(anchoAn * 1.25, anchoAn * 2.1, d));

    float opuesto = clamp(dot(p, -uDirLuz), -1.0, 1.0);
    c *= (0.58 + 0.58 * smoothstep(-0.65, 0.90, opuesto)) * uLuzIris;

    c *= mix(1.0, 0.14, smoothstep(0.78, 0.99, r));
    c *= mix(0.42, 1.0, smoothstep(0.0, 0.035, d));

    float aa = fwidth(d) * 1.2 + 0.004;
    float pup = 1.0 - smoothstep(-aa, aa, d);
    vec3 fondoPupila = vec3(0.002, 0.003, 0.005);
    return vec4(mix(c, fondoPupila, pup), pup);
  }

  vec3 reflejoCornealOrganico(vec3 R, float enC, float fres) {
    vec3 Rn = normalize(R);
    vec3 solDir = normalize(uDirSolRef);

    float cieloMask = smoothstep(0.15, 0.72, Rn.y);
    vec2 uvNube = Rn.xz / max(Rn.y + 0.45, 0.25);
    float nubes = smoothstep(0.46, 0.78, fbm(uvNube * 1.45 + vec2(1.2, 0.5)));
    vec3 cieloSuave = mix(vec3(0.32, 0.64, 0.95), vec3(0.96, 0.99, 1.0), nubes * 0.72) * cieloMask;

    float dSol = dot(Rn, solDir);
    float nucleoSol = smoothstep(0.986, 0.995, dSol);
    float haloSol = pow(max(0.0, dSol), 42.0) * 0.48;

    float dSec = dot(Rn, normalize(vec3(-solDir.x * 0.85, -solDir.y * 0.40, 0.88)));
    float rebote = smoothstep(0.988, 0.996, dSec) * 0.36 + pow(max(0.0, dSec), 34.0) * 0.14;

    vec3 refCielo = cieloSuave * (0.09 + 0.22 * fres) * enC
                  + vec3(1.0, 0.98, 0.94) * (nucleoSol * 1.55 + haloSol)
                  + vec3(0.84, 0.94, 1.0) * rebote;

    float arcoDif = pow(max(0.0, dot(Rn, normalize(vec3(-0.34, 0.56, 0.76)))), 14.0);
    float focoSuave = smoothstep(0.978, 0.993, dot(Rn, normalize(vec3(-0.36, 0.58, 0.73))));
    vec3 refInterior = vec3(0.98, 0.96, 0.92) * (arcoDif * 0.26 + focoSuave * 1.35);

    float bandaH = exp(-pow((Rn.x - 0.16) / 0.036, 2.0)) * smoothstep(-0.32, 0.52, Rn.y) * (1.0 - smoothstep(0.52, 0.82, Rn.y));
    vec3 refHendidura = vec3(0.86, 0.98, 1.0) * bandaH * 1.95;

    float kInt = clamp(uModoReflejo, 0.0, 1.0);
    float kHen = clamp(uModoReflejo - 1.0, 0.0, 1.0);
    return mix(mix(refCielo, refInterior, kInt), refHendidura, kHen);
  }

  void main() {
    vec3 n = normalize(vLocal);
    vec3 N = normalize(vRot * n);
    vec3 V = normalize(cameraPosition - vMundo);
    vec3 Vl = normalize(transpose(vRot) * V);
    vec2 p0 = n.xy / uRIris;
    float r0 = length(p0);
    float frente = step(0.0, n.z);

    float prof = 0.30 * (1.0 - min(r0 * r0, 1.0));
    vec2 p = p0 - (Vl.xy / max(Vl.z, 0.35) - n.xy) * prof * 0.48;
    vec4 ir = evaluarIris(p);

    float dif = clamp(dot(N, normalize(uSol)) * 0.55 + 0.5, 0.0, 1.0);
    vec3 es = uEscl * (uAmb + (1.0 - uAmb) * dif);
    vec2 qv = n.xy * vec2(5.2, 8.5);
    qv += (vec2(fbm(qv * 1.3), fbm(qv * 1.3 + 9.1)) - 0.5) * 2.4;
    float ve = pow(1.0 - abs(2.0 * ruido(qv) - 1.0), 15.0) + 0.45 * pow(1.0 - abs(2.0 * ruido(qv * 2.2 + 5.0) - 1.0), 17.0);
    float lejos = smoothstep(1.08, 1.85, r0);
    es = mix(es, es * vec3(1.0, 0.46, 0.42), clamp(ve * lejos * uVenas, 0.0, 0.52));
    es = mix(es, es * vec3(1.0, 0.84, 0.80), lejos * 0.34 * uVenas);
    es *= mix(0.66, 1.0, smoothstep(0.98, 1.15, r0));
    es *= 1.0 - 0.38 * smoothstep(0.56, 1.0, abs(n.x)) - 0.05 * fbm(n.xy * 5.0);

    float lim = smoothstep(0.955, 1.035, r0) * frente + (1.0 - frente);
    vec3 c = mix(ir.rgb, es, clamp(lim, 0.0, 1.0));

    float yTecho = uParpado.x - 0.56 * n.x * n.x - 0.04 * n.x;
    float yPiso = uParpado.y + 0.36 * n.x * n.x + 0.03 * n.x;
    float distSup = yTecho - n.y;
    float somSup = smoothstep(-0.03, uParpado.z, distSup);
    float somTecho = mix(0.11, 1.0, pow(somSup, 0.78));
    float somInf = mix(0.72, 1.0, smoothstep(-0.02, 0.14, n.y - yPiso));
    float somLat = 1.0 - 0.38 * smoothstep(0.52, 0.85, abs(n.x));
    vec3 tinteSom = mix(vec3(0.70, 0.80, 0.94), vec3(1.0), somSup);
    c *= mix(1.0, somTecho * somInf * somLat, uParpado.w);
    c *= mix(vec3(1.0), tinteSom, uParpado.w * 0.52 * (1.0 - somSup));

    float enC = (1.0 - smoothstep(0.88, 1.12, r0)) * frente;
    vec3 nc = normalize(mix(n, normalize(vec3(n.xy * 1.48, n.z)), enC));
    vec3 R = reflect(-V, normalize(vRot * nc));
    float fres = pow(1.0 - clamp(dot(normalize(vRot * nc), V), 0.0, 1.0), 3.0);
    vec3 brillo = reflejoCornealOrganico(R, enC, fres) * uReflejo;
    float visRef = smoothstep(-0.01, 0.21, distSup);
    c += brillo * (0.18 + 0.78 * enC) * mix(0.14, 1.0, visRef);

    gl_FragColor = vec4(c, 1.0);
  }
`;

/** Crea un globo ocular de una sola pupila con shader corneal orgánico (reutilizable). */
export function crearGloboOjoOrganico({
  radio = 0.96,
  rIris = 0.53,
  venas = 0.52,
  esclera = '#f3ece5',
  ext = '#133d4f',
  med = '#2f7a82',
  int = '#9e6224',
  anillo = '#cf8c38',
} = {}) {
  const uniforms = {
    uRIris: { value: rIris },
    uRPupila: { value: 0.30 },
    uColExt: { value: new THREE.Color(ext) },
    uColMed: { value: new THREE.Color(med) },
    uColInt: { value: new THREE.Color(int) },
    uColAnillo: { value: new THREE.Color(anillo) },
    uEscl: { value: new THREE.Color(esclera) },
    uVenas: { value: venas },
    uSol: { value: new THREE.Vector3(-0.56, 0.74, 0.68) },
    uAmb: { value: 0.34 },
    uDirLuz: { value: new THREE.Vector2(-0.55, 0.65) },
    uLuzIris: { value: 1.06 },
    uParpado: { value: new THREE.Vector4(0.46, -0.34, 0.30, 0.90) },
    uModoReflejo: { value: 0 },
    uReflejo: { value: 0.98 },
    uDirSolRef: { value: new THREE.Vector3(-0.36, 0.54, 0.76) },
  };
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(radio, 96, 72),
    new THREE.ShaderMaterial({ uniforms, vertexShader: VERT_OJO, fragmentShader: FRAG_OJO })
  );
  m.castShadow = false;
  m.receiveShadow = false;
  const contraccion = (k) => {
    uniforms.uRPupila.value = mez(0.38, 0.19, lim(k));
  };
  contraccion(0.28);
  return { malla: m, u: uniforms, contraccion };
}

/** Mapas sutiles de micro-poros y rugosidad orgánica de piel (sin aspecto granulado ni plástico). */
function crearMapasMicroPiel() {
  const N = 256;
  const cBump = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  cBump.width = cRough.width = N;
  cBump.height = cRough.height = N;
  const gB = cBump.getContext('2d');
  const gR = cRough.getContext('2d');
  const imB = gB.createImageData(N, N);
  const imR = gR.createImageData(N, N);

  const hash2 = (ix, iy) => azar(((ix % N) + N) % N + (((iy % N) + N) % N) * 257);
  const suaveN = (x, y, esc) => {
    const sx = (x / N) * esc;
    const sy = (y / N) * esc;
    const ix = Math.floor(sx);
    const iy = Math.floor(sy);
    const fx = sx - ix;
    const fy = sy - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const i1 = (ix + 1) % esc;
    const j1 = (iy + 1) % esc;
    const a = hash2(ix, iy);
    const b = hash2(i1, iy);
    const c = hash2(ix, j1);
    const d = hash2(i1, j1);
    return mez(mez(a, b, ux), mez(c, d, ux), uy);
  };

  for (let y = 0; y < N; y += 1) {
    for (let x = 0; x < N; x += 1) {
      const f1 = suaveN(x, y, 16);
      const f2 = suaveN(x + 37, y + 19, 32);
      const f3 = suaveN(x + 71, y + 53, 64);
      const poro = Math.pow(f3, 2.2) * 0.45 + f2 * 0.35 + f1 * 0.20;
      const vB = Math.round(lim(128 + (poro - 0.5) * 95, 0, 255));
      const vR = Math.round(lim(176 + (f1 - 0.5) * 32 + (f2 - 0.5) * 22, 148, 226));
      const k = (y * N + x) * 4;
      imB.data[k] = imB.data[k + 1] = imB.data[k + 2] = vB;
      imB.data[k + 3] = 255;
      imR.data[k] = imR.data[k + 1] = imR.data[k + 2] = vR;
      imR.data[k + 3] = 255;
    }
  }
  gB.putImageData(imB, 0, 0);
  gR.putImageData(imR, 0, 0);

  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  [bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(11, 11);
  });
  return { bumpMap, roughnessMap };
}

/** Genera textura fibrosa de ceja (color + alpha emplumado + bumpMap direccional, CERO brillo plástico ni ramitas sueltas). */
function crearTexturasCeja(colorPelo) {
  const W = 512;
  const H = 160;
  const cCol = document.createElement('canvas');
  const cAlp = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  cCol.width = cAlp.width = cBmp.width = W;
  cCol.height = cAlp.height = cBmp.height = H;
  const gC = cCol.getContext('2d');
  const gA = cAlp.getContext('2d');
  const gB = cBmp.getContext('2d');

  const col = new THREE.Color(colorPelo);
  const hex = (f) => `#${col.clone().multiplyScalar(f).getHexString()}`;

  // Fondo neutro suave
  gC.fillStyle = hex(0.95);
  gC.fillRect(0, 0, W, H);
  gA.fillStyle = '#000000';
  gA.fillRect(0, 0, W, H);
  gB.fillStyle = '#606060';
  gB.fillRect(0, 0, W, H);

  // Sub-capa difusa suave de densidad pilosa en el centro de la ceja (emplumada en cabeza medial y cola)
  for (let i = 0; i < 64; i += 1) {
    const u = i / 63;
    const x = u * W;
    const rx = 22;
    const ry = H * mez(0.30, 0.14, Math.pow(u, 1.3)) * Math.sin(lim(u * 1.05, 0.04, 0.99) * Math.PI * 0.94);
    const dens = 0.34 * Math.sin(lim(u, 0.02, 0.98) * Math.PI * 0.92);
    const gr = gA.createRadialGradient(x, H * 0.5, 2, x, H * 0.5, Math.max(8, ry * 1.4));
    gr.addColorStop(0, `rgba(255,255,255,${dens.toFixed(3)})`);
    gr.addColorStop(0.65, `rgba(255,255,255,${(dens * 0.45).toFixed(3)})`);
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    gA.fillStyle = gr;
    gA.beginPath();
    gA.ellipse(x, H * 0.5, rx, Math.max(8, ry * 1.4), 0, 0, Math.PI * 2);
    gA.fill();
  }

  // 420 trazos direccionales densos de pelo real: cabeza medial hacia arriba-afuera, cuerpo arqueado, cola fina
  for (let i = 0; i < 420; i += 1) {
    const u = lim(azar(i * 13 + 2), 0.015, 0.975);
    const perfil = Math.pow(Math.sin(Math.pow(u, 0.82) * Math.PI), 0.65);
    const mitadH = H * (0.10 + 0.30 * perfil);
    const vN = (azar(i * 29 + 5) - 0.5) * 2.0; // -1 abajo, +1 arriba
    const x0 = u * W;
    const y0 = H * 0.5 + vN * mitadH * 0.78;

    // Ángulo anatómico del vello
    const dx = mez(16, 46, Math.pow(u, 0.55)) * (0.75 + 0.5 * azar(i * 17 + 1));
    const dyBase = mez(-28, 10, Math.pow(u, 0.65)) - vN * 14;
    const x1 = x0 + dx;
    const y1 = y0 + dyBase;
    const cx = (x0 + x1) * 0.5 + (azar(i * 41) - 0.5) * 6;
    const cy = (y0 + y1) * 0.5 - 5 * (1 - u);

    const grosor = mez(2.8, 1.4, u) * (0.7 + 0.6 * azar(i * 53 + 3));
    const tono = 0.62 + 0.60 * azar(i * 37 + 9);
    const op = (0.45 + 0.48 * (1 - Math.abs(vN) * 0.65)) * (0.55 + 0.45 * perfil);

    gC.strokeStyle = hex(tono);
    gC.lineWidth = grosor;
    gC.lineCap = 'round';
    gC.beginPath();
    gC.moveTo(x0, y0);
    gC.quadraticCurveTo(cx, cy, x1, y1);
    gC.stroke();

    gA.strokeStyle = `rgba(255,255,255,${lim(op, 0.12, 0.95).toFixed(3)})`;
    gA.lineWidth = grosor * 1.08;
    gA.lineCap = 'round';
    gA.beginPath();
    gA.moveTo(x0, y0);
    gA.quadraticCurveTo(cx, cy, x1, y1);
    gA.stroke();

    const vB = Math.round(165 + 75 * azar(i * 61));
    gB.strokeStyle = `rgba(${vB},${vB},${vB},0.75)`;
    gB.lineWidth = grosor;
    gB.lineCap = 'round';
    gB.beginPath();
    gB.moveTo(x0, y0);
    gB.quadraticCurveTo(cx, cy, x1, y1);
    gB.stroke();
  }

  const map = new THREE.CanvasTexture(cCol);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const alphaMap = new THREE.CanvasTexture(cAlp);
  alphaMap.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(cBmp);
  bumpMap.anisotropy = 8;
  return { map, alphaMap, bumpMap };
}

const RHO_LABIO = 0.22;

function zSobreEsfera(R, x, y) {
  const maxR2 = R * R * 0.95;
  return Math.sqrt(Math.max(0.02, R * R - Math.min(maxR2, x * x + y * y)));
}

/** Curva en almendra anatómica C∞ continua del ojo izquierdo (canto nasal contenido en -X, sien en +X). */
function puntoAlmendra(theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const kNasal = Math.pow(Math.max(0, -c), 2.8);
  const kExt = Math.pow(Math.max(0, c), 3.0);
  const x = 0.76 * c - 0.042 * kNasal;
  const kSup = 0.5 + 0.5 * Math.tanh(s * 3.4);
  const ampY = mez(0.315, 0.425, kSup);
  const asim = mez(1.0 + 0.06 * c, 1.0 - 0.11 * c, kSup);
  const afinado = 1.0 - 0.18 * kExt - 0.10 * kNasal;
  const y = ampY * s * asim * afinado + 0.028 * c - 0.032 * kNasal;
  return [x, y];
}

/** Calcula (x, y, z, sup, inf) C² continuo con pliegue supratarsal real, arco superciliar y globo 100 % contenido. */
function evaluarSuperficieFacial(th, rho, R_GLOBO) {
  const [bx, by] = puntoAlmendra(th);
  const s = Math.sin(th);
  const c = Math.cos(th);
  const sup = s > 0 ? Math.pow(s, 1.50) : 0;
  const inf = s < 0 ? Math.pow(-s, 1.55) : 0;
  const mSup = s > 0 ? Math.pow(s, 1.25) : 0;
  const mInf = s < 0 ? Math.pow(-s, 1.35) : 0;
  const grosor = 0.044 + 0.032 * sup + 0.014 * inf;
  const zBorde = zSobreEsfera(R_GLOBO, bx, by);

  let x;
  let y;
  let z;

  if (rho <= RHO_LABIO) {
    const u = rho / RHO_LABIO;
    if (u <= 0.24) {
      const kInt = 1.0 - u / 0.24;
      const exp = 1.0 + 0.016 * kInt;
      x = bx * exp;
      y = by * exp;
      z = zSobreEsfera(R_GLOBO, x, y) + 0.005;
    } else if (u <= 0.68) {
      const w = (u - 0.24) / 0.44;
      const exp = 1.0 + 0.016 * suave(w);
      x = bx * exp;
      y = by * exp - inf * 0.004 * suave(w);
      z = zBorde + 0.005 + grosor * Math.sin(w * Math.PI * 0.5);
    } else {
      const w = (u - 0.68) / 0.32;
      const exp = 1.016 + 0.016 * w;
      x = bx * exp;
      y = by * exp - inf * (0.004 + 0.004 * w);
      z = zBorde + 0.005 + grosor * (1.0 + 0.07 * Math.sin(w * Math.PI * 0.5));
    }
    return [x, y, z, sup, inf];
  }

  const tP = (rho - RHO_LABIO) / (1.0 - RHO_LABIO);
  const x0 = bx * 1.032;
  const y0 = by * 1.032 - inf * 0.008;
  const z0 = zBorde + 0.005 + grosor * 1.07;

  const rad = Math.pow(tP, 1.44) * 3.85;
  const dirX = c * mez(0.98, 1.14, 0.5 + 0.5 * c);
  const dirY = s * mez(1.12, 1.22, 0.5 + 0.5 * s);
  x = x0 + dirX * rad;
  y = y0 + dirY * rad;

  const hx = (x + 0.82) / 3.55;
  const hy = (y - 0.15) / 4.35;
  const curvaturaCabeza = -1.52 * (hx * hx * 0.92 + hy * hy * 0.56);

  const kExt = suave(tP / 0.44);
  const zBase = mez(z0, z0 + 0.12 + curvaturaCabeza, kExt);

  const arranque = suave(tP / 0.055);
  // Pliegue supratarsal esculpido: párpado móvil convexo → surco curvo profundo → capucha orbital y arco superciliar
  const tPliegue = 0.138 + 0.014 * Math.max(0, c);
  const bultoParpadoSup = arranque * mSup * 0.118 * gauss(tP - 0.058, 0.046);
  const pliegueSup = -arranque * mSup * 0.185 * gauss(tP - tPliegue, 0.026) * (0.76 + 0.24 * (1.0 - c * c));
  const capuchaOrb = arranque * mSup * 0.148 * gauss(tP - (tPliegue + 0.086), 0.062);
  const arcoCiliar = arranque * mSup * 0.195 * gauss(tP - 0.315, 0.125) * (0.85 + 0.15 * s);

  // Bolsa pretarsal inferior sutil + surco infraorbitario suave hacia el pómulo
  const bultoParpadoInf = arranque * mInf * 0.036 * gauss(tP - 0.054, 0.036);
  const surcoInfra = -arranque * mInf * 0.054 * gauss(tP - 0.145, 0.058);

  // Fosa lagrimal medial continua hacia puente nasal (cero rebaba, cero corte en canto interno)
  const fosaCanto = -arranque * 0.052 * gauss(x + 0.94, 0.22) * gauss(y + 0.02, 0.24);
  const puenteNasal = arranque * 0.54 * gauss(x + 1.50, 0.46) * gauss(y + 0.30, 1.38) * lim((1.05 - y) / 0.72 + 0.32, 0.2, 1.0);
  const glabela = arranque * 0.18 * gauss(x + 1.42, 0.52) * gauss(y - 0.94, 0.44);
  const pomulo = arranque * 0.30 * gauss(x - 0.56, 0.96) * gauss(y + 1.20, 0.72);
  const sien = -arranque * 0.16 * gauss(x - 1.88, 0.66) * gauss(y - 0.45, 0.82);

  z = zBase + bultoParpadoSup + pliegueSup + capuchaOrb + arcoCiliar + bultoParpadoInf + surcoInfra + fosaCanto + puenteNasal + glabela + pomulo + sien;

  // Garantiza 100 % que el tejido facial envuelva completamente al globo ocular sin asomarse jamás
  const r2 = x * x + y * y;
  const rSeguro = R_GLOBO + 0.024;
  if (r2 < rSeguro * rSeguro) {
    const zMin = Math.sqrt(rSeguro * rSeguro - r2);
    if (z < zMin) z = zMin;
  }
  return [x, y, z, sup, inf];
}

/** Superficie facial periódica sin costura en θ=0 y con UVs planares suaves. */
function construirMascaraFacial(R_GLOBO) {
  const SEG_TH = 168;
  const ANILLOS_LABIO = 16;
  const ANILLOS_CARA = 56;
  const SEG_RHO = ANILLOS_LABIO + ANILLOS_CARA;
  const rhos = [];
  for (let j = 0; j <= ANILLOS_LABIO; j += 1) {
    rhos.push((j / ANILLOS_LABIO) * RHO_LABIO);
  }
  for (let j = 1; j <= ANILLOS_CARA; j += 1) {
    rhos.push(RHO_LABIO + (j / ANILLOS_CARA) * (1.0 - RHO_LABIO));
  }

  const total = SEG_TH * (SEG_RHO + 1);
  const pos = new Float32Array(total * 3);
  const col = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  const ind = [];

  for (let j = 0; j <= SEG_RHO; j += 1) {
    const rho = rhos[j];
    for (let i = 0; i < SEG_TH; i += 1) {
      const th = (i / SEG_TH) * Math.PI * 2;
      const c = Math.cos(th);
      const s = Math.sin(th);
      const mSup = s > 0 ? Math.pow(s, 1.25) : 0;
      const mInf = s < 0 ? Math.pow(-s, 1.35) : 0;
      const [x, y, z, sup, inf] = evaluarSuperficieFacial(th, rho, R_GLOBO);

      const idx = j * SEG_TH + i;
      pos[idx * 3] = x;
      pos[idx * 3 + 1] = y;
      pos[idx * 3 + 2] = z;
      uv[idx * 2] = (x + 4.5) / 9.0;
      uv[idx * 2 + 1] = (y + 4.5) / 9.0;

      let rC = 1.0;
      let gC = 1.0;
      let bC = 1.0;

      // Línea de agua delicada y confinada al margen interno (sin borde naranja grueso)
      const uLab = lim(rho / RHO_LABIO);
      const bandaAgua = (1.0 - suave((uLab - 0.50) / 0.28)) * suave((uLab - 0.16) / 0.14);
      const fuerzaAgua = bandaAgua * (0.52 + 0.26 * inf);
      rC = mez(rC, 0.96, fuerzaAgua);
      gC = mez(gC, 0.68, fuerzaAgua);
      bC = mez(bC, 0.66, fuerzaAgua);

      const kFondo = 1.0 - suave(uLab / 0.24);
      rC = mez(rC, 0.72, kFondo);
      gC = mez(gC, 0.42, kFondo);
      bC = mez(bC, 0.42, kFondo);

      // Sombra sutil en la raíz superior de pestañas para integrarlas orgánicamente al párpado
      const raizSup = sup * suave((uLab - 0.52) / 0.18) * (1.0 - suave((rho - RHO_LABIO) / 0.018)) * 0.22;

      const tP = Math.max(0, (rho - RHO_LABIO) / (1.0 - RHO_LABIO));
      const tPliegue = 0.138 + 0.014 * Math.max(0, c);
      // AO anatómico cálido en pliegue supratarsal, órbita medial y surco infraorbitario
      const somPliegue = mSup * gauss(tP - tPliegue, 0.028) * (0.34 + 0.08 * (1.0 - c * c));
      const somBajoArco = mSup * gauss(tP - (tPliegue + 0.045), 0.042) * 0.10;
      const somInfra = mInf * gauss(tP - 0.145, 0.058) * 0.11;
      const luzArco = mSup * gauss(tP - 0.255, 0.068) * 0.055;
      const luzParpado = mSup * gauss(tP - 0.058, 0.040) * 0.045;
      const rubor = 0.11 * gauss(x - 0.35, 1.05) * gauss(y + 1.18, 0.76) + 0.08 * gauss(x + 1.44, 0.46) * gauss(y + 0.28, 0.88);
      const somCanto = gauss(x + 0.92, 0.26) * gauss(y + 0.04, 0.26) * 0.19;
      const somLadoNariz = gauss(x + 1.12, 0.24) * gauss(y + 0.15, 0.72) * 0.11;

      const rFin = rC + luzArco + luzParpado - somPliegue * 0.58 - somBajoArco * 0.45 - somInfra * 0.42 - somCanto * 0.54 - somLadoNariz * 0.45 - raizSup * 0.85;
      const gFin = gC + luzArco * 0.88 + luzParpado * 0.86 - somPliegue * 0.92 - somBajoArco * 0.78 - somInfra * 0.72 - rubor * 0.76 - somCanto * 0.84 - somLadoNariz * 0.74 - raizSup * 0.92;
      const bFin = bC + luzArco * 0.76 + luzParpado * 0.76 - somPliegue * 1.00 - somBajoArco * 0.86 - somInfra * 0.74 - rubor * 0.82 - somCanto * 0.86 - somLadoNariz * 0.80 - raizSup * 0.95;

      col[idx * 3] = lim(rFin, 0.44, 1.0);
      col[idx * 3 + 1] = lim(gFin, 0.34, 1.0);
      col[idx * 3 + 2] = lim(bFin, 0.32, 1.0);
    }
  }

  for (let j = 0; j < SEG_RHO; j += 1) {
    for (let i = 0; i < SEG_TH; i += 1) {
      const iSig = (i + 1) % SEG_TH;
      const a = j * SEG_TH + i;
      const b = j * SEG_TH + iSig;
      const c = (j + 1) * SEG_TH + i;
      const d = (j + 1) * SEG_TH + iSig;
      ind.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(ind);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return geo;
}

/** Construye una banda esculpida y emplumada de ceja ceñida exactamente a la topografía de la frente. */
function construirBandaCeja(curvaThRho, R_GLOBO, segU = 44, segV = 12) {
  const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let j = 0; j <= segV; j += 1) {
    const v = j / segV; // 0 borde inf · 1 borde sup
    const s = v * 2 - 1; // -1..1
    for (let i = 0; i <= segU; i += 1) {
      const u = i / segU; // 0 cabeza medial · 1 cola temporal
      const tr = curvaThRho.getPoint(u);
      // Ancho anatómico ajustado en rho (±0.025 cabeza → ±0.011 cola) para que siga la proporción real del arco
      const semianchoRho = mez(0.028, 0.012, Math.pow(u, 1.25)) * (0.78 + 0.30 * Math.sin(u * Math.PI * 0.85));
      const [x, y, z] = evaluarSuperficieFacial(tr.x, tr.y + s * semianchoRho, R_GLOBO);
      // Volumen suave al centro que se funde rasante hacia la piel en los bordes
      const perfilCuerpo = Math.cos(s * Math.PI * 0.5) * Math.sin(lim(u, 0.02, 0.98) * Math.PI * 0.96);
      const elev = 0.006 + 0.026 * perfilCuerpo;
      const idx = j * (segU + 1) + i;
      pos.setXYZ(idx, x, y, z + elev);
      uv.setXY(idx, u, v);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/** Construye la pieza heroica `ojo_rostro_macro`: ojo vivo integrado al tercio superior facial en Estudio 3D. */
export function crearOjoRostroMacro({
  tonoPiel = '#dc9168',
  colorPelo = '#2b1810',
  iris = {},
} = {}) {
  const grupo = new THREE.Group();
  const R_GLOBO = 0.96;

  // 1. Globo ocular de una pupila profunda + reflejo corneal orgánico
  const ojo = crearGloboOjoOrganico({ radio: R_GLOBO, ...iris });
  const pivoteGlobo = new THREE.Group();
  pivoteGlobo.add(ojo.malla);
  grupo.add(pivoteGlobo);

  // 2. Máscara facial periódica continua con piel aterciopelada y modelado 3D real (sheen cálido, cero halo blanquecino)
  const { bumpMap: bumpPiel, roughnessMap: roughPiel } = crearMapasMicroPiel();
  const matPielCara = pielSSS(tonoPiel, {
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.70,
    roughnessMap: roughPiel,
    bumpMap: bumpPiel,
    bumpScale: 0.0018,
    clearcoat: 0.0,
    sheen: 0.20,
    sheenColor: new THREE.Color('#f4b792'),
    sheenRoughness: 0.84,
  });
  const mascara = malla(construirMascaraFacial(R_GLOBO), matPielCara);
  mascara.castShadow = true;
  mascara.receiveShadow = true;
  grupo.add(mascara);

  // Luz lateral-superior sutil ligada a la pieza para acentuar el pliegue supratarsal, arco superciliar y relieve orbital
  const luzModelado = new THREE.PointLight('#fff1e2', 1.15, 6.5, 2.0);
  luzModelado.position.set(1.65, 1.95, 2.15);
  grupo.add(luzModelado);

  // 3. Párpados móviles para parpadeo fluido
  const matParpadoMovil = pielSSS(tonoPiel, {
    side: THREE.DoubleSide,
    roughness: 0.72,
    clearcoat: 0.0,
    sheen: 0.18,
    sheenColor: new THREE.Color('#f4b792'),
    sheenRoughness: 0.84,
  });
  const parpadoSupMovil = new THREE.Group();
  const mallaTapaSup = malla(new THREE.SphereGeometry(R_GLOBO + 0.022, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.56), matParpadoMovil);
  mallaTapaSup.castShadow = false;
  parpadoSupMovil.add(mallaTapaSup);
  grupo.add(parpadoSupMovil);

  const parpadoInfMovil = new THREE.Group();
  const mallaTapaInf = malla(new THREE.SphereGeometry(R_GLOBO + 0.019, 64, 24, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.45), matParpadoMovil);
  mallaTapaInf.castShadow = false;
  parpadoInfMovil.add(mallaTapaInf);
  grupo.add(parpadoInfMovil);

  // 4. Lagrimal / carúncula rosada natural anidada limpiamente dentro de la comisura interna (-X)
  const matCaruncula = mate('#c96e6a', {
    roughness: 0.40,
    clearcoat: 0.30,
    clearcoatRoughness: 0.28,
    sheen: 0.16,
    sheenColor: new THREE.Color('#f0a29a'),
  });
  const cxCar = -0.734;
  const cyCar = -0.052;
  const czCar = zSobreEsfera(R_GLOBO, cxCar, cyCar) + 0.002;
  const caruncula = bola(0.040, matCaruncula, cxCar, cyCar, czCar, 0.92, 0.56, 0.20);
  caruncula.rotation.set(0.04, 0.50, -0.06);
  caruncula.castShadow = false;
  grupo.add(caruncula);

  // Plica semilunaris: fino pliegue mucoso en media luna pegado a la esclerótica junto a la carúncula
  const matPlica = mate('#df8a84', { roughness: 0.34, clearcoat: 0.42, clearcoatRoughness: 0.24 });
  const ptsPlica = [
    [-0.706, 0.018],
    [-0.692, -0.028],
    [-0.698, -0.068],
    [-0.718, -0.098],
  ].map(([px, py]) => V3(px, py, zSobreEsfera(R_GLOBO, px, py) + 0.004));
  const plica = tubo(ptsPlica, [0.003, 0.0085, 0.0085, 0.003], matPlica, 18, 10);
  plica.castShadow = false;
  grupo.add(plica);

  // Menisco lagrimal delgado y húmedo siguiendo el borde interior del párpado inferior
  const ptsMenisco = Array.from({ length: 21 }, (_, i) => {
    const th = Math.PI * 1.06 + (i / 20) * Math.PI * 0.88;
    const [x, y] = puntoAlmendra(th);
    const z = zSobreEsfera(R_GLOBO, x, y) + 0.009;
    return V3(x * 0.996, y + 0.007, z);
  });
  const menisco = tubo(
    ptsMenisco,
    [0.0020, 0.0048, 0.0058, 0.0048, 0.0020],
    new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.03,
      transparent: true,
      opacity: 0.30,
      clearcoat: 1,
      depthWrite: false,
    }),
    36,
    10
  );
  menisco.castShadow = false;
  menisco.renderOrder = 7;
  grupo.add(menisco);

  // 5. Pestañas naturales arraigadas exactamente al borde palpebral (cero dientes de peine, cero pelos flotando en piel)
  const matPestSup = mate('#1a0e08', { roughness: 0.62, clearcoat: 0.05 });
  const matPestSup2 = mate('#2c1a10', { roughness: 0.68, clearcoat: 0.0 });
  const matPestInf = mate('#462c1e', { roughness: 0.74, clearcoat: 0.0 });
  const grupoPestanasSup = new THREE.Group();
  const grupoPestanasInf = new THREE.Group();

  // Línea oscura sutil integrada en la raíz del borde superior (se afina hasta desaparecer en comisuras)
  const ptsBasePest = Array.from({ length: 29 }, (_, i) => {
    const th = 0.035 * Math.PI + (i / 28) * Math.PI * 0.89;
    const [x, y, z] = evaluarSuperficieFacial(th, RHO_LABIO * 0.66, R_GLOBO);
    return V3(x, y - 0.001, z + 0.001);
  });
  const basePestSup = tubo(ptsBasePest, [0.0022, 0.0086, 0.0108, 0.0074, 0.0018], matPestSup, 48, 8);
  basePestSup.castShadow = false;
  grupoPestanasSup.add(basePestSup);

  // 32 racimos orgánicos de pestañas cónicas curvas con abanico progresivo hacia afuera (más largas y densas en el tercio externo)
  const numGruposSup = 32;
  for (let g = 0; g < numGruposSup; g += 1) {
    const uG = (g + 0.20 + 0.60 * azar(g * 13 + 3)) / numGruposSup; // 0 = canto externo (+X), 1 = canto nasal (-X)
    const nPelos = uG < 0.50 ? 4 : uG < 0.80 ? 3 : 2;
    const abanicoBase = mez(1.48, -0.20, Math.pow(uG, 0.70)) + (azar(g * 29 + 7) - 0.5) * 0.14;
    const perfilLargo = Math.sin(Math.pow(lim(1.0 - uG, 0.01, 0.99), 0.50) * Math.PI * 0.88) * mez(1.22, 0.44, Math.pow(uG, 1.15));
    const largoGrupo = mez(0.056, 0.275, lim(perfilLargo)) * (0.88 + 0.24 * azar(g * 17 + 11));

    for (let k = 0; k < nPelos; k += 1) {
      const id = g * 11 + k;
      const esSec = k === nPelos - 1;
      const jitterU = (k - (nPelos - 1) * 0.5) * 0.006 + (azar(id * 31 + 5) - 0.5) * 0.0038;
      const u = lim(uG + jitterU, 0.02, 0.96);
      const th = mez(0.04 * Math.PI, 0.90 * Math.PI, u);
      const rhoRaiz = RHO_LABIO * (esSec ? 0.74 : 0.66);
      const [rx, ry, rz] = evaluarSuperficieFacial(th, rhoRaiz, R_GLOBO);

      const largo = largoGrupo * (esSec ? 0.66 : 0.88 + 0.24 * azar(id * 19 + 2));
      const rBase = mez(0.0078, 0.0032, Math.pow(u, 1.05)) * (esSec ? 0.74 : 0.92 + 0.22 * azar(id * 23 + 9));
      const convergeX = (uG - u) * 4.4;
      const dirX = abanicoBase + convergeX + (azar(id * 41 + 1) - 0.5) * 0.08;
      const rizo = 0.86 + 0.26 * azar(id * 47 + 6);

      const p0 = V3(rx, ry - 0.001, rz - 0.002);
      const p1 = V3(rx + dirX * largo * 0.24, ry - largo * 0.02, rz + largo * 0.34);
      const p2 = V3(rx + dirX * largo * 0.64, ry + largo * 0.32 * rizo, rz + largo * 0.54);
      const p3 = V3(rx + dirX * largo * 1.12, ry + largo * 0.74 * rizo, rz + largo * 0.44);

      const p = tubo(
        [p0, p1, p2, p3],
        [rBase, rBase * 0.66, rBase * 0.26, 0.0003],
        esSec ? matPestSup2 : matPestSup,
        10,
        5
      );
      p.castShadow = false;
      grupoPestanasSup.add(p);
    }
  }

  // 26 pestañas inferiores muy cortas, finas y delicadas, nacidas EXACTAMENTE en el borde externo del párpado inferior
  for (let i = 0; i < 26; i += 1) {
    const uBase = (i + 0.5) / 26;
    const u = lim(uBase + (azar(i * 43 + 9) - 0.5) * 0.020, 0.03, 0.97);
    const th = mez(1.18 * Math.PI, 1.94 * Math.PI, u);
    const [rx, ry, rz] = evaluarSuperficieFacial(th, RHO_LABIO * 0.68, R_GLOBO);

    const perfilInf = Math.sin(Math.pow(u, 0.68) * Math.PI * 0.94) * mez(0.45, 1.05, u);
    const largo = mez(0.016, 0.044, lim(perfilInf)) * (0.75 + 0.42 * azar(i * 29 + 3));
    const dirX = mez(-0.18, 0.85, u) + (azar(i * 37 + 8) - 0.5) * 0.16;
    const rBase = mez(0.0014, 0.0022, lim(perfilInf)) * (0.82 + 0.28 * azar(i * 17 + 1));

    // Raíz visible exactamente en la línea palpebral inferior (nunca enterrada 7 mm atrás ni flotando en la mejilla)
    const p0 = V3(rx, ry, rz + 0.001);
    const p1 = V3(rx + dirX * largo * 0.30, ry - largo * 0.26, rz + largo * 0.32);
    const p2 = V3(rx + dirX * largo * 0.68, ry - largo * 0.62, rz + largo * 0.40);
    const p3 = V3(rx + dirX * largo * 1.02, ry - largo * 0.88, rz + largo * 0.30);

    const p = tubo([p0, p1, p2, p3], [rBase, rBase * 0.66, rBase * 0.28, 0.0003], matPestInf, 7, 5);
    p.castShadow = false;
    grupoPestanasInf.add(p);
  }
  grupo.add(grupoPestanasSup, grupoPestanasInf);

  // 6. Ceja anatómica esculpida cohesiva, fibrosa y 100 % mate (asentada sobre el arco superciliar esculpido)
  const cejaGrupo = new THREE.Group();
  const controlCeja = [
    [2.26, 0.395],
    [1.86, 0.422],
    [1.44, 0.435],
    [1.02, 0.436],
    [0.62, 0.432],
  ];
  const curvaThRho = new THREE.CatmullRomCurve3(controlCeja.map(([th, rh]) => V3(th, rh, 0)));

  const { map: texCeja, alphaMap: alphaCeja, bumpMap: bumpCeja } = crearTexturasCeja(colorPelo);
  const matBandaCeja = new THREE.MeshPhysicalMaterial({
    map: texCeja,
    alphaMap: alphaCeja,
    bumpMap: bumpCeja,
    bumpScale: 0.014,
    transparent: true,
    alphaTest: 0.02,
    depthWrite: false,
    roughness: 0.90,
    metalness: 0.0,
    clearcoat: 0.0,
    sheen: 0.14,
    sheenRoughness: 0.88,
    side: THREE.DoubleSide,
  });
  const bandaCeja = new THREE.Mesh(construirBandaCeja(curvaThRho, R_GLOBO, 48, 12), matBandaCeja);
  bandaCeja.castShadow = false;
  bandaCeja.renderOrder = 4;
  cejaGrupo.add(bandaCeja);

  // 88 hebras 3D delicadas ceñidas estrictamente dentro de la silueta de la ceja (aportan relieve sin huecos ni palitos)
  const colPeloBase = new THREE.Color(colorPelo);
  const matsPeloCeja = [
    mate(colPeloBase, { roughness: 0.88, clearcoat: 0.0 }),
    mate(colPeloBase.clone().multiplyScalar(0.78), { roughness: 0.90, clearcoat: 0.0 }),
    mate(colPeloBase.clone().lerp(new THREE.Color(tonoPiel), 0.18), { roughness: 0.88, clearcoat: 0.0 }),
  ];
  for (let i = 0; i < 88; i += 1) {
    const u = lim((i + 0.5) / 88 + (azar(i * 19 + 4) - 0.5) * 0.015, 0.02, 0.96);
    const bandaRho = mez(0.018, 0.005, Math.pow(u, 1.3)) * (0.78 + 0.28 * Math.sin(u * Math.PI * 0.85));
    const vBanda = (azar(i * 37 + 9) - 0.5) * 1.75;
    const tr0 = curvaThRho.getPoint(u);
    const th0 = tr0.x;
    const rh0 = tr0.y + vBanda * bandaRho;

    const dTh = -mez(0.042, 0.125, Math.pow(u, 0.6)) * (0.82 + 0.34 * azar(i * 43 + 7));
    const dRho = mez(0.016, -0.002, Math.pow(u, 0.5)) - vBanda * 0.008;

    const [x0, y0, z0] = evaluarSuperficieFacial(th0, rh0, R_GLOBO);
    const [x1, y1, z1] = evaluarSuperficieFacial(th0 + dTh * 0.52, rh0 + dRho * 0.52, R_GLOBO);
    const [x2, y2, z2] = evaluarSuperficieFacial(th0 + dTh, rh0 + dRho, R_GLOBO);

    const elev = 0.016 + 0.014 * (1.0 - Math.abs(vBanda) * 0.5);
    const p0 = V3(x0, y0, z0 + 0.004);
    const p1 = V3(x1, y1, z1 + elev);
    const p2 = V3(x2, y2, z2 + elev * 0.62);

    const rP = mez(0.0085, 0.0046, u) * (0.75 + 0.40 * azar(i * 71 + 5));
    const hebra = tubo([p0, p1, p2], [rP * 0.65, rP, rP * 0.20], matsPeloCeja[i % matsPeloCeja.length], 6, 5);
    hebra.castShadow = false;
    cejaGrupo.add(hebra);
  }
  grupo.add(cejaGrupo);

  const actualizar = ({
    parpadeo = 0,
    mirada = [0, 0],
    contraccionPupila = 0.26,
    modoReflejo = 'cielo',
    cejaArriba = 0,
    luzIris = 1.06,
  } = {}) => {
    const p = lim(parpadeo);
    pivoteGlobo.rotation.set(-mirada[1], mirada[0], 0);
    ojo.contraccion(contraccionPupila);
    ojo.u.uLuzIris.value = luzIris;
    ojo.u.uModoReflejo.value = modoReflejo === 'hendidura' ? 2 : modoReflejo === 'habitacion' ? 1 : 0;

    parpadoSupMovil.rotation.x = mez(-1.02, 0.14, p);
    parpadoSupMovil.visible = p > 0.015;
    parpadoInfMovil.rotation.x = mez(0.96, 0.08, p);
    parpadoInfMovil.visible = p > 0.08;

    grupoPestanasSup.rotation.x = mez(0, 0.62, p);
    grupoPestanasSup.position.y = -0.06 * p;

    const ySup = mez(0.43, -0.22, p);
    ojo.u.uParpado.value.set(ySup, mez(-0.34, -0.10, p), 0.34, mez(0.94, 0.99, p));

    cejaGrupo.position.y = cejaArriba * 0.14;
    cejaGrupo.rotation.z = cejaArriba * 0.05;
  };

  actualizar();
  return { grupo, ojo, actualizar };
}
