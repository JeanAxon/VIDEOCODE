/**
 * Módulo de VFX y Movimiento Cinematográfico Determinista (`libreria/vfxMovimiento.js`).
 *
 * Incluye 4 sistemas reutilizables 100 % deterministas (sin Math.random() ni Date.now()):
 * 1. `crearDesintegracionFragmentos3D`: ruptura/desintegración en cubos 3D instanciados con rotación Rodrigues.
 * 2. `crearEnjambreFisico3D`: enjambre de partículas con física pre-simulada de resorte + vórtice (curl) que ensambla y explota.
 * 3. `crearEstelaLuminosa3D`: cinta luminosa aerodinámica (speed ribbon) aditiva que sigue cualquier trayectoria 3D.
 * 4. `crearMaterialRevelacionHolografica` + `calcularOndaChoqueRadial`: revelación por celdas con barrido holográfico y onda de choque.
 */
import * as THREE from 'three';

function crearRngDeterminista(semilla = 1451) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LIB_GLSL_BASE = /* glsl */ `
  float sat(float x) { return clamp(x, 0.0, 1.0); }
  float ga(float x, float w) { float k = x / max(0.0001, w); return exp(-k * k); }
  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  float ruido2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
`;

/**
 * 1. Desintegración / ruptura en fragmentos 3D instanciados (cubos con rotación Rodrigues).
 * Ideal para botones, sellos, escudos o tarjetas que se rompen en el punto de impacto.
 *
 * @param {object} [opciones={}]
 * @returns {{ malla: THREE.Mesh, uniforms: object, actualizar: (progreso: number, miraXY?: [number, number]) => void }}
 */
export function crearDesintegracionFragmentos3D(opciones = {}) {
  const {
    columnas = 36,
    filas = 16,
    ancho = 3.2,
    alto = 1.4,
    tamFragmento = 0.075,
    colorBase = 0x1d7bff,
    colorBrillo = 0x73f2ff,
    colorChispa = 0xb5ff08,
  } = opciones || {};

  const celdas = [];
  for (let j = 0; j < filas; j++) {
    for (let i = 0; i < columnas; i++) {
      const cx = i - (columnas - 1) * 0.5;
      const cy = j - (filas - 1) * 0.5;
      celdas.push(cx, cy);
    }
  }

  const geometria = new THREE.InstancedBufferGeometry().copy(new THREE.BoxGeometry(1, 1, 1));
  geometria.setAttribute('celdaLocal', new THREE.InstancedBufferAttribute(new Float32Array(celdas), 2));
  geometria.instanceCount = celdas.length / 2;

  const pasoX = ancho / Math.max(1, columnas);
  const pasoY = alto / Math.max(1, filas);

  const uniforms = {
    uProgreso: { value: 0 },
    uMira: { value: new THREE.Vector2(999, 999) },
    uPaso: { value: new THREE.Vector2(pasoX, pasoY) },
    uTamSuperficie: { value: new THREE.Vector2(ancho * 0.5, alto * 0.5) },
    uTamFrag: { value: tamFragmento },
    uColorBase: { value: new THREE.Color(colorBase) },
    uColorBrillo: { value: new THREE.Color(colorBrillo) },
    uColorChispa: { value: new THREE.Color(colorChispa) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      ${LIB_GLSL_BASE}
      attribute vec2 celdaLocal;
      uniform float uProgreso;
      uniform vec2 uMira, uPaso, uTamSuperficie;
      uniform float uTamFrag;
      uniform vec3 uColorBase, uColorBrillo, uColorChispa;
      varying vec3 vColor;
      varying vec2 vUv;

      void main() {
        vec2 pt = celdaLocal * uPaso;
        vec2 normPos = pt / max(vec2(0.001), uTamSuperficie);
        vec3 H = vec3(hash21(celdaLocal), hash21(celdaLocal.yx + 3.9), hash21(celdaLocal + 41.0));
        float nacimiento = 0.05 + 0.36 * length(normPos * vec2(1.0, 0.72)) + 0.22 * ruido2D(celdaLocal * 0.28) + 0.14 * H.x;
        float u = sat((uProgreso - nacimiento) * 1.45);
        float desvanecer = smoothstep(0.0, 0.12, u) * (1.0 - smoothstep(0.68, 1.0, u));
        if (desvanecer < 0.002) {
          gl_Position = vec4(-2.0, -2.0, 2.0, 1.0);
          return;
        }

        // Rotación Rodrigues determinista por eje propio
        vec3 eje = normalize(H - 0.5 + vec3(0.001));
        float ang = 7.8 * u * (0.55 + H.x);
        float ca = cos(ang);
        float sa = sin(ang);
        vec3 posRot = ca * position + eje * dot(eje, position) * (1.0 - ca) + cross(eje, position) * sa;
        vec3 normRot = ca * normal + eje * dot(eje, normal) * (1.0 - ca) + cross(eje, normal) * sa;

        vec2 dir = normalize(pt + vec2(0.01));
        float radio = u * (0.35 + 1.45 * H.z * H.z);
        vec3 centro = vec3(pt + dir * radio + u * (H.xy - 0.5) * 0.65, u * (0.45 + 1.85 * H.z));

        // Repulsión opcional alrededor de uMira
        vec2 rayo = centro.xy - uMira;
        float distMira = length(rayo);
        float halo = smoothstep(0.9, 0.15, distMira) * smoothstep(0.2, 0.8, uProgreso);
        centro.xy += normalize(rayo + vec2(0.001)) * halo * 0.38;

        vec3 P = centro + posRot * uTamFrag * (0.85 + 0.85 * H.y) * desvanecer;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.0);

        float destello = max(0.0, dot(normRot, normalize(vec3(-0.52, 0.64, 0.58))));
        vec3 c = mix(uColorBase, uColorBrillo, H.y);
        c = mix(c, uColorChispa, smoothstep(0.66, 0.98, H.x) * (1.0 - smoothstep(0.15, 0.82, u)));
        vColor = c * (0.48 + 0.78 * destello) + 0.22 * pow(H.z, 3.0) + 0.32 * ga(u - 0.18, 0.18);
        vUv = uv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying vec2 vUv;
      void main() {
        float borde = max(abs(vUv.x - 0.5), abs(vUv.y - 0.5));
        gl_FragColor = vec4(vColor + vec3(0.28, 0.38, 0.42) * smoothstep(0.32, 0.47, borde), 1.0);
      }
    `,
  });

  const malla = new THREE.Mesh(geometria, material);
  malla.frustumCulled = false;

  function actualizar(progreso, miraXY = null) {
    uniforms.uProgreso.value = Math.max(0, Math.min(1.4, Number(progreso) || 0));
    if (Array.isArray(miraXY) && miraXY.length >= 2) {
      uniforms.uMira.value.set(miraXY[0], miraXY[1]);
    }
  }

  return { malla, uniforms, actualizar };
}

/**
 * 2. Enjambre físico determinista con resortes + vórtice (curl) pre-simulado en snapshots.
 * Las partículas nacen en remolino, convergen formando una silueta objetivo (rejilla o esfera)
 * y luego se liberan en explosión controlada.
 *
 * @param {object} [opciones={}]
 * @returns {{ malla: THREE.Mesh, totalParticulas: number, actualizar: (tLocal: number) => void }}
 */
export function crearEnjambreFisico3D(opciones = {}) {
  const {
    cantidad = 600,
    forma = 'tarjeta', // 'tarjeta' | 'esfera'
    ancho = 2.6,
    alto = 1.65,
    radioEsfera = 1.25,
    duracion = 2.2,
    tLiberar = 1.35,
    passosPorSeg = 60,
    tasaSnapshots = 30,
    tamParticula = 0.042,
    colorA = 0x2563eb,
    colorB = 0x4fd1ff,
    semilla = 1451,
  } = opciones || {};

  const rng = crearRngDeterminista(semilla);
  const n = Math.max(16, Math.round(cantidad));
  const alvos = new Float32Array(n * 3);
  const xyz = new Float32Array(n * 3);
  const vel = new Float32Array(n * 3);
  const colores = new Float32Array(n * 3);
  const props = new Float32Array(n * 4); // (escala, tNace, tSuelta, fase)
  const params = new Float32Array(n * 4); // (invM, cosA, sinA, delta)

  const cA = new THREE.Color(colorA);
  const cB = new THREE.Color(colorB);
  const cTmp = new THREE.Color();

  for (let i = 0; i < n; i++) {
    const j = i * 3;
    const o = i * 4;
    let tx = 0;
    let ty = 0;
    let tz = 0;
    if (forma === 'esfera') {
      const u = rng();
      const v = rng();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      tx = radioEsfera * Math.sin(phi) * Math.cos(theta);
      ty = radioEsfera * Math.cos(phi);
      tz = radioEsfera * Math.sin(phi) * Math.sin(theta);
    } else {
      tx = (rng() - 0.5) * ancho;
      ty = (rng() - 0.5) * alto;
      tz = (rng() - 0.5) * 0.08;
    }

    alvos[j] = tx;
    alvos[j + 1] = ty;
    alvos[j + 2] = tz;

    const a = rng() * Math.PI * 2;
    const r = 0.6 + 1.5 * rng();
    const delta = rng();
    const w = rng();
    params[o] = 0.78 + 0.52 * w;
    params[o + 1] = Math.cos(a);
    params[o + 2] = Math.sin(a);
    params[o + 3] = delta;

    xyz[j] = tx + params[o + 1] * r * 1.15;
    xyz[j + 1] = ty + params[o + 2] * r * 1.35;
    xyz[j + 2] = tz + 1.2 + 2.4 * delta;

    vel[j] = -(tx + 1.2) * 0.5;
    vel[j + 1] = 1.6 * rng();
    vel[j + 2] = -3.8;

    cTmp.copy(cA).lerp(cB, rng());
    colores[j] = cTmp.r;
    colores[j + 1] = cTmp.g;
    colores[j + 2] = cTmp.b;

    props[o] = 0.65 + 0.7 * rng();
    props[o + 1] = 0.02 + 0.28 * rng();
    props[o + 2] = tLiberar + 0.14 * rng();
    props[o + 3] = rng();
  }

  // Pre-simulación determinista de resortes + curl en snapshots
  const snapshots = [];
  const dt = 1 / passosPorSeg;
  const pasoSnap = Math.max(1, Math.round(passosPorSeg / tasaSnapshots));
  const totalPasos = Math.ceil(duracion * tasaSnapshots + 1) * pasoSnap;

  for (let it = 0; it <= totalPasos; it++) {
    if (it % pasoSnap === 0) snapshots.push(new Float32Array(xyz));
    const ahora = it * dt;
    for (let i = 0; i < n; i++) {
      const j = i * 3;
      const o = i * 4;
      const edad = ahora - props[o + 1];
      const suelto = ahora - props[o + 2];
      if (edad < 0 || suelto > 0.95) continue;

      const tx = alvos[j];
      const ty = alvos[j + 1];
      const tz = alvos[j + 2];
      let x = xyz[j];
      let y = xyz[j + 1];
      let z = xyz[j + 2];
      let vx = vel[j];
      let vy = vel[j + 1];
      let vz = vel[j + 2];
      const invM = params[o];
      const ca = params[o + 1];
      const sa = params[o + 2];
      const q = params[o + 3];

      if (suelto >= 0) {
        if (suelto < dt) {
          const imp = invM * (1.45 + 2.4 * q);
          vx += imp * (tx + 0.3 * ca);
          vy += imp * (ty + 0.35 * sa - 0.18 * tx);
          vz += imp * (0.35 * tz + props[o + 3] * 0.65);
        }
        const drag = 0.72 + 0.15 * Math.hypot(vx, vy, vz);
        vx += (1.25 * y + 0.75 * ca - drag * vx) * dt;
        vy += (-1.15 * x + 0.78 * sa - 1.4 - drag * vy) * dt;
        vz += (-drag * vz + 0.35 * ca) * dt;
      } else {
        if (edad > 0.68) {
          xyz[j] = tx;
          xyz[j + 1] = ty;
          xyz[j + 2] = tz;
          vel[j] = vel[j + 1] = vel[j + 2] = 0;
          continue;
        }
        const rigidez = 260 * invM;
        const amort = 1.6 * Math.sqrt(rigidez);
        const curl = 32 * Math.max(0, 1 - edad * 2.6);
        vx += ((tx - x) * rigidez - vx * amort + curl * (z - tz)) * dt;
        vy += ((ty - y) * rigidez - vy * amort - curl * 0.5 * (x - tx)) * dt;
        vz += ((tz - z) * rigidez - vz * amort + curl * (x - tx)) * dt;
      }

      xyz[j] = x + vx * dt;
      xyz[j + 1] = y + vy * dt;
      xyz[j + 2] = z + vz * dt;
      vel[j] = vx;
      vel[j + 1] = vy;
      vel[j + 2] = vz;
    }
  }

  const baseGeo = forma === 'esfera' ? new THREE.OctahedronGeometry(0.8, 0) : new THREE.BoxGeometry(1, 1, 1);
  const geometria = new THREE.InstancedBufferGeometry().copy(baseGeo);
  const attrP1 = new THREE.InstancedBufferAttribute(new Float32Array(snapshots[0]), 3);
  const attrP2 = new THREE.InstancedBufferAttribute(new Float32Array(snapshots[Math.min(1, snapshots.length - 1)]), 3);
  geometria.setAttribute('aColor', new THREE.InstancedBufferAttribute(colores, 3));
  geometria.setAttribute('aProp', new THREE.InstancedBufferAttribute(props, 4));
  geometria.setAttribute('aP1', attrP1);
  geometria.setAttribute('aP2', attrP2);
  geometria.instanceCount = n;

  const uniforms = {
    uMezcla: { value: 0 },
    uReloj: { value: 0 },
    uTam: { value: tamParticula },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aP1, aP2, aColor;
      attribute vec4 aProp;
      uniform float uMezcla, uReloj, uTam;
      varying vec3 vColor;
      varying vec3 vNormal;

      void main() {
        float edad = uReloj - aProp.y;
        float suelto = uReloj - aProp.z;
        float esc = smoothstep(0.0, 0.11, edad) * (1.0 - smoothstep(0.55, 0.92, suelto));
        if (esc < 0.01) {
          gl_Position = vec4(-2.0, -2.0, 2.0, 1.0);
          return;
        }
        vec3 centro = mix(aP1, aP2, uMezcla);
        vec3 pos = centro + position * (uTam * aProp.x * esc);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        vColor = aColor;
        vNormal = normalize(normalMatrix * normal);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying vec3 vNormal;
      void main() {
        float luz = 0.55 + 0.45 * max(0.0, dot(vNormal, normalize(vec3(0.4, 0.7, 0.6))));
        gl_FragColor = vec4(vColor * luz + vec3(0.08, 0.14, 0.22) * pow(1.0 - abs(vNormal.z), 2.0), 1.0);
      }
    `,
  });

  const malla = new THREE.Mesh(geometria, material);
  malla.frustumCulled = false;

  let indicePrev = -1;
  function actualizar(tLocal) {
    const t = Math.max(0, Math.min(duracion, Number(tLocal) || 0));
    const posSnap = t * tasaSnapshots;
    const idx0 = Math.min(snapshots.length - 1, Math.floor(posSnap));
    const idx1 = Math.min(snapshots.length - 1, idx0 + 1);
    const frac = posSnap - idx0;

    if (idx0 !== indicePrev) {
      attrP1.array.set(snapshots[idx0]);
      attrP2.array.set(snapshots[idx1]);
      attrP1.needsUpdate = true;
      attrP2.needsUpdate = true;
      indicePrev = idx0;
    }
    uniforms.uMezcla.value = frac;
    uniforms.uReloj.value = t;
  }

  actualizar(0);
  return { malla, totalParticulas: n, actualizar };
}

/**
 * 3. Estela luminosa aerodinámica (speed ribbon) aditiva que sigue cualquier trayectoria 3D.
 *
 * @param {object} [opciones={}]
 * @returns {{ malla: THREE.Mesh, actualizar: (t: number, muestrearPunto: (tPasado: number) => THREE.Vector3, intensidad?: number) => void }}
 */
export function crearEstelaLuminosa3D(opciones = {}) {
  const {
    segmentos = 48,
    anchoCinta = 0.26,
    ventanaSeg = 0.42,
    colorNucleo = 0xd9ffff,
    colorHalo = 0x1c9dff,
  } = opciones || {};

  const n = Math.max(8, Math.round(segmentos));
  const posiciones = new Float32Array((n + 1) * 6);
  const uvs = [];
  const indices = [];
  for (let i = 0; i <= n; i++) {
    uvs.push(i / n, -1, i / n, 1);
    const j = i * 2;
    if (i < n) indices.push(j, j + 1, j + 2, j + 2, j + 1, j + 3);
  }

  const geometria = new THREE.BufferGeometry();
  const attrPos = new THREE.BufferAttribute(posiciones, 3).setUsage(THREE.DynamicDrawUsage);
  geometria.setAttribute('position', attrPos);
  geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometria.setIndex(indices);

  const uniforms = {
    uTiempo: { value: 0 },
    uNivel: { value: 1 },
    uColorNucleo: { value: new THREE.Color(colorNucleo) },
    uColorHalo: { value: new THREE.Color(colorHalo) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vFaixa;
      void main() {
        vFaixa = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${LIB_GLSL_BASE}
      varying vec2 vFaixa;
      uniform float uTiempo, uNivel;
      uniform vec3 uColorNucleo, uColorHalo;
      void main() {
        float u = vFaixa.x;
        float x = vFaixa.y;
        float calor = smoothstep(1.0, 0.0, u);
        float ondula = ruido2D(vec2(14.0 * u - uTiempo * 8.0, x * 2.0 + uTiempo * 2.8));
        float nucleo = ga(x, 0.17 + 0.04 * ondula);
        float halo = ga(x, 0.52);
        float flanco = ga(abs(x) - 0.4 + 0.04 * sin(u * 16.0 - uTiempo * 6.0), 0.055);
        vec3 col = uColorHalo * (0.48 * halo + 0.22 * flanco) + uColorNucleo * nucleo * (0.45 + 0.75 * calor);
        col *= uNivel * calor * calor * smoothstep(0.0, 0.04, u);
        gl_FragColor = vec4(col, 0.0);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    side: THREE.DoubleSide,
  });

  const malla = new THREE.Mesh(geometria, material);
  malla.frustumCulled = false;
  malla.renderOrder = 3;

  const tangente = new THREE.Vector3();
  const lateral = new THREE.Vector3();
  const arriba = new THREE.Vector3(0, 1, 0);

  function actualizar(t, muestrearPunto, intensidad = 1) {
    uniforms.uTiempo.value = t;
    uniforms.uNivel.value = Math.max(0, Number(intensidad) || 0);
    if (typeof muestrearPunto !== 'function') return;

    const pts = [];
    for (let i = 0; i <= n; i++) {
      const tp = Math.max(0, t - (i / n) * ventanaSeg);
      pts.push(muestrearPunto(tp));
    }

    for (let i = 0; i <= n; i++) {
      const p = pts[i];
      const pSig = pts[Math.min(n, i + 1)];
      const pAnt = pts[Math.max(0, i - 1)];
      tangente.subVectors(pAnt, pSig);
      if (tangente.lengthSq() < 1e-8) tangente.set(0, 0, 1);
      else tangente.normalize();

      lateral.crossVectors(tangente, arriba);
      if (lateral.lengthSq() < 1e-6) lateral.set(1, 0, 0);
      else lateral.normalize();

      const ahusado = (1 - (i / n) * 0.78) * anchoCinta * 0.5;
      const baseIdx = i * 6;
      posiciones[baseIdx] = p.x - lateral.x * ahusado;
      posiciones[baseIdx + 1] = p.y - lateral.y * ahusado;
      posiciones[baseIdx + 2] = p.z - lateral.z * ahusado;
      posiciones[baseIdx + 3] = p.x + lateral.x * ahusado;
      posiciones[baseIdx + 4] = p.y + lateral.y * ahusado;
      posiciones[baseIdx + 5] = p.z + lateral.z * ahusado;
    }
    attrPos.needsUpdate = true;
  }

  return { malla, uniforms, actualizar };
}

/**
 * 4A. Material de revelación holográfica por celdas + barrido luminoso de escáner.
 * Ideal para materializar tarjetas, gráficas o pantallas al aterrizar en escena.
 *
 * @param {THREE.Texture|null} textura
 * @param {{ celdasX?: number, celdasY?: number, colorBorde?: number }} [opciones={}]
 * @returns {THREE.ShaderMaterial}
 */
export function crearMaterialRevelacionHolografica(textura, opciones = {}) {
  const { celdasX = 48, celdasY = 76, colorBorde = 0x4fd1ff } = opciones || {};
  return new THREE.ShaderMaterial({
    uniforms: {
      tMapa: { value: textura || null },
      uTieneMapa: { value: textura ? 1.0 : 0.0 },
      uProgreso: { value: 1.0 },
      uCeldas: { value: new THREE.Vector2(celdasX, celdasY) },
      uColorBorde: { value: new THREE.Color(colorBorde) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${LIB_GLSL_BASE}
      uniform sampler2D tMapa;
      uniform float uTieneMapa, uProgreso;
      uniform vec2 uCeldas;
      uniform vec3 uColorBorde;
      varying vec2 vUv;

      void main() {
        vec2 celda = floor(vUv * uCeldas);
        vec2 uvCelda = (celda + 0.5) / uCeldas;
        float umbral = 0.78 * (1.0 - uvCelda.y) + 0.14 * uvCelda.x + 0.08 * hash21(celda);
        float dt = uProgreso - umbral;
        if (dt < 0.0) discard;

        vec4 base = uTieneMapa > 0.5 ? texture2D(tMapa, vUv) : vec4(0.08, 0.18, 0.42, 1.0);
        float destello = ga(dt, 0.065) * (0.55 + 0.45 * hash21(celda));
        float borde = smoothstep(0.45, 0.5, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
        vec3 col = base.rgb + uColorBorde * (destello * 0.9 + borde * 0.35 * ga(dt, 0.22));
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), base.a);
      }
    `,
    transparent: true,
  });
}

/**
 * 4B. Calcula el desplazamiento/intensidad de una onda de choque radial al impactar un punto.
 * Útil para deformar superficies 3D, anillos o escalas de elementos cercanos al impacto.
 *
 * @param {number} distancia Distancia al punto de impacto
 * @param {number} t Tiempo actual en segundos
 * @param {number} tImpacto Instante del impacto en segundos
 * @param {number} [velocidad=4.8] Velocidad de propagación de la onda
 * @returns {number}
 */
export function calcularOndaChoqueRadial(distancia, t, tImpacto, velocidad = 4.8) {
  const dt = t - tImpacto;
  if (dt < -0.02 || dt > 0.7) return 0;
  const x = distancia - velocidad * dt;
  const k =
    Math.max(0, Math.min(1, (dt + 0.012) / 0.039)) *
    (1 - Math.max(0, Math.min(1, (dt - 0.19) / 0.34)));
  const v = x / (0.075 + 0.03 * distancia);
  return (
    k *
    (0.085 * Math.exp(-v * v) -
      0.044 * Math.exp(-Math.pow((x + 0.1) / 0.126, 2)) +
      0.038 * Math.exp(-Math.pow((x + 0.258) / 0.087, 2)) -
      0.17 * Math.exp(-(distancia * distancia) / 0.103 - (dt * dt) / 0.0074))
  );
}
