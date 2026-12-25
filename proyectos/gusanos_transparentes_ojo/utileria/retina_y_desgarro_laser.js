// Pieza heroica 3: retina_y_desgarro_laser — Copa retiniana posterior profundamente cóncava con iluminación rasante,
// borde anatómico de 3 capas, papila óptica y arcadas vasculares embebidas en relieve, desgarro orgánico en herradura
// con lecho coroideo profundo y colgajo tisular continuo, pluma + hebras vítreas translúcidas ancladas al borde
// levantado del colgajo y haz láser verde entrando desde fuera de cuadro hasta el punto focal de fotocoagulación.
import * as THREE from 'three';
import { V3, lim, mez, azar, mate, lienzo, tubo } from './malla.js';
import { crearMaterialColageno } from './camara_vitrea_y_grumos.js';

/** Genera textura anatómica + bumpMap de relieve vascular y tisular para la copa retiniana. */
function crearTexturasFondoRetina() {
  const N = 1024;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  cCol.width = cBmp.width = N;
  cCol.height = cBmp.height = N;
  const g = cCol.getContext('2d');
  const gb = cBmp.getContext('2d');

  // Gradiente orgánico coral-ámbar a burdeos profundo en la periferia de la cavidad cóncava
  const gr = g.createRadialGradient(N * 0.36, N * 0.56, 30, N * 0.5, N * 0.5, N * 0.56);
  gr.addColorStop(0, '#ec874c');
  gr.addColorStop(0.34, '#d55932');
  gr.addColorStop(0.70, '#9f2a20');
  gr.addColorStop(0.90, '#621318');
  gr.addColorStop(1, '#36080c');
  g.fillStyle = gr;
  g.fillRect(0, 0, N, N);

  gb.fillStyle = '#808080';
  gb.fillRect(0, 0, N, N);

  // Sutil teselado coroideo orgánico
  for (let i = 0; i < 160; i += 1) {
    const x = azar(i * 13 + 1) * N;
    const y = azar(i * 29 + 5) * N;
    const r = 18 + azar(i * 41 + 9) * 58;
    const esClaro = i % 3 === 0;
    const m = g.createRadialGradient(x, y, 2, x, y, r);
    m.addColorStop(0, esClaro ? 'rgba(248, 152, 92, 0.08)' : 'rgba(92, 14, 18, 0.12)');
    m.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = m;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();

    const mb = gb.createRadialGradient(x, y, 2, x, y, r * 0.85);
    mb.addColorStop(0, esClaro ? 'rgba(175, 175, 175, 0.16)' : 'rgba(85, 85, 85, 0.16)');
    mb.addColorStop(1, 'rgba(128,128,128,0)');
    gb.fillStyle = mb;
    gb.beginPath();
    gb.arc(x, y, r * 0.85, 0, Math.PI * 2);
    gb.fill();
  }

  // Mácula / fóvea cálida en cuadrante central
  const mx = N * 0.56;
  const my = N * 0.50;
  const mac = g.createRadialGradient(mx, my, 4, mx, my, 92);
  mac.addColorStop(0, 'rgba(124, 28, 16, 0.40)');
  mac.addColorStop(0.45, 'rgba(170, 52, 24, 0.22)');
  mac.addColorStop(1, 'rgba(170, 52, 24, 0)');
  g.fillStyle = mac;
  g.beginPath();
  g.arc(mx, my, 92, 0, Math.PI * 2);
  g.fill();

  // Papila óptica (disco óptico en cuadrante inferior-izquierdo)
  const ox = N * 0.27;
  const oy = N * 0.65;
  const pap = g.createRadialGradient(ox, oy, 8, ox, oy, 76);
  pap.addColorStop(0, '#fff2c8');
  pap.addColorStop(0.30, '#f7ce84');
  pap.addColorStop(0.68, '#ea9a5d');
  pap.addColorStop(0.88, 'rgba(214, 98, 54, 0.42)');
  pap.addColorStop(1, 'rgba(214, 98, 54, 0)');
  g.fillStyle = pap;
  g.beginPath();
  g.arc(ox, oy, 76, 0, Math.PI * 2);
  g.fill();

  const pb = gb.createRadialGradient(ox, oy, 10, ox, oy, 72);
  pb.addColorStop(0, '#464646');
  pb.addColorStop(0.48, '#c2c2c2');
  pb.addColorStop(0.82, '#808080');
  pb.addColorStop(1, 'rgba(128,128,128,0)');
  gb.fillStyle = pb;
  gb.beginPath();
  gb.arc(ox, oy, 72, 0, Math.PI * 2);
  gb.fill();

  // Arcadas vasculares finas y ramificadas en color + relieve bump
  const angulos = [-2.58, -2.10, -1.58, -1.08, -0.66, -0.28, 0.16, 0.62, 1.10, 1.62, 2.18, 2.74];
  angulos.forEach((a0, idx) => {
    const esVena = idx % 2 === 0;
    const colVaso = esVena ? 'rgba(104, 10, 18, 0.78)' : 'rgba(166, 22, 26, 0.64)';
    g.lineCap = 'round';
    gb.lineCap = 'round';
    let x = ox + Math.cos(a0) * 12;
    let y = oy + Math.sin(a0) * 12;
    let a = a0;
    for (let s = 0; s < 8; s += 1) {
      const pasoL = 56 + s * 13;
      const curv = Math.sin(idx * 1.9 + s * 1.15) * 0.26 + (idx < 6 ? 0.08 : -0.06);
      const nx = x + Math.cos(a + curv) * pasoL;
      const ny = y + Math.sin(a + curv) * pasoL;
      const cx = (x + nx) * 0.5 + Math.sin(s + idx) * 16;
      const cy = (y + ny) * 0.5 - Math.cos(s + idx) * 16;
      const lw = Math.max(1.2, (esVena ? 5.6 : 3.8) * (1 - s * 0.11));

      g.strokeStyle = colVaso;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(cx, cy, nx, ny);
      g.stroke();

      gb.strokeStyle = 'rgba(230, 230, 230, 0.65)';
      gb.lineWidth = lw * 1.15;
      gb.beginPath();
      gb.moveTo(x, y);
      gb.quadraticCurveTo(cx, cy, nx, ny);
      gb.stroke();

      if (s >= 1 && s <= 5) {
        const aSub = a + (s % 2 ? 0.50 : -0.50);
        const sx1 = nx + Math.cos(aSub) * 42;
        const sy1 = ny + Math.sin(aSub) * 42;
        const sx2 = nx + Math.cos(aSub + 0.16) * 86;
        const sy2 = ny + Math.sin(aSub + 0.16) * 86;
        g.lineWidth = Math.max(1.0, lw * 0.58);
        g.beginPath();
        g.moveTo(nx, ny);
        g.quadraticCurveTo(sx1, sy1, sx2, sy2);
        g.stroke();

        gb.lineWidth = Math.max(1.0, lw * 0.65);
        gb.beginPath();
        gb.moveTo(nx, ny);
        gb.quadraticCurveTo(sx1, sy1, sx2, sy2);
        gb.stroke();
      }
      x = nx;
      y = ny;
      a += curv * 0.72;
    }
  });

  const map = new THREE.CanvasTexture(cCol);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(cBmp);
  bumpMap.anisotropy = 8;
  return { map, bumpMap };
}

/** Punto sobre la copa esférica cóncava profunda centrada en (0, 0, R) mirando a +Z. */
function enCopa(R, x, y, deltaR = 0) {
  const rEf = R - deltaR;
  const d2 = Math.min(rEf * rEf * 0.90, x * x + y * y);
  return V3(x, y, R - Math.sqrt(rEf * rEf - d2));
}

function normalCopa(R, pt) {
  return V3(0, 0, R).sub(pt).normalize();
}

function construirCopaRetiniana(R, radioCorte, seg = 84) {
  const geo = new THREE.PlaneGeometry(radioCorte * 2, radioCorte * 2, seg, seg);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    const r = Math.hypot(x, y);
    if (r > 1e-5) {
      const m = Math.max(Math.abs(x), Math.abs(y));
      const f = m / r;
      x *= f;
      y *= f;
    }
    const pt = enCopa(R, x, y, 0);
    pos.setXYZ(i, pt.x, pt.y, pt.z);
    uv.setXY(i, 0.5 + x / (radioCorte * 2.12), 0.5 + y / (radioCorte * 2.12));
  }
  geo.computeVertexNormals();
  return geo;
}

/** Textura vascular profunda rojo vino del lecho coroideo expuesto (CERO tinte verdoso). */
function texturaLechoCoroides() {
  return lienzo(256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 12, 128, 128, 134);
    gr.addColorStop(0, '#7d1f24');
    gr.addColorStop(0.55, '#68181d');
    gr.addColorStop(0.88, '#531217');
    gr.addColorStop(1, '#3d0c11');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);

    // Vasos coroideos profundos orgánicos en rojo vino oscuro y carmesí suave
    g.lineCap = 'round';
    for (let i = 0; i < 20; i += 1) {
      g.strokeStyle = i % 2 ? 'rgba(154, 42, 46, 0.42)' : 'rgba(62, 10, 16, 0.48)';
      g.lineWidth = 2.4 + azar(i * 11) * 4.2;
      g.beginPath();
      g.moveTo(azar(i * 7) * 256, azar(i * 13) * 256);
      g.quadraticCurveTo(128 + (azar(i * 17) - 0.5) * 140, 128 + (azar(i * 23) - 0.5) * 140, azar(i * 29) * 256, azar(i * 31) * 256);
      g.stroke();
    }
  });
}

/** Textura radial muy sutil de halo seroso subretiniano (sin teñir de verde la retina). */
function texturaLiquidoSubretiniano() {
  return lienzo(256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 18, 128, 128, 120);
    gr.addColorStop(0, 'rgba(246, 188, 166, 0.20)');
    gr.addColorStop(0.55, 'rgba(230, 168, 152, 0.12)');
    gr.addColorStop(0.82, 'rgba(210, 198, 212, 0.14)');
    gr.addColorStop(1, 'rgba(210, 198, 212, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
  });
}

/** Textura clínica suave de sello ya coagulado (tono crema-blanco de fotocoagulación real, sin halo verde). */
function texturaSelloLaser() {
  return lienzo(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 3, 64, 64, 58);
    gr.addColorStop(0.0, 'rgba(255, 248, 232, 0.90)');
    gr.addColorStop(0.32, 'rgba(250, 232, 202, 0.78)');
    gr.addColorStop(0.56, 'rgba(235, 192, 154, 0.34)');
    gr.addColorStop(0.82, 'rgba(214, 140, 102, 0.10)');
    gr.addColorStop(1.0, 'rgba(214, 140, 102, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
}

/** Material translúcido suave para la pluma y hebras vítreas (disolución progresiva sin bordes de cuchilla). */
function crearMaterialPlumaVitrea(opacidad = 0.42) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uOpacidad: { value: opacidad },
      uTiempo: { value: 0 },
      uColorBorde: { value: new THREE.Color('#d8f4ff') },
      uColorCentro: { value: new THREE.Color('#8ad2ec') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vPosV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vPosV = -mv.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vPosV;
      uniform float uOpacidad;
      uniform float uTiempo;
      uniform vec3 uColorBorde;
      uniform vec3 uColorCentro;

      void main() {
        vec3 N = normalize(vNormalV);
        vec3 V = normalize(vPosV);
        // Atenuación suave cuando se mira de canto (evita rayas blancas duras tipo papel/cuchilla)
        float ndv = abs(dot(N, V));
        float suavizadoCanto = smoothstep(0.06, 0.42, ndv);
        float fres = pow(1.0 - ndv, 1.4) * 0.45;

        float f1 = 0.5 + 0.5 * sin(vUv.x * 22.0 + sin(vUv.y * 4.5 - uTiempo * 0.8) * 1.2);
        float fib = 0.52 + 0.48 * pow(f1, 1.8);

        float ancla = smoothstep(0.0, 0.08, vUv.y);
        float disuelve = pow(1.0 - smoothstep(0.18, 1.0, vUv.y), 1.85);
        float bordeLat = smoothstep(0.0, 0.24, vUv.x) * smoothstep(1.0, 0.76, vUv.x);

        float alpha = (0.34 + fres) * suavizadoCanto * fib * ancla * disuelve * bordeLat * uOpacidad;
        vec3 col = mix(uColorCentro, uColorBorde, clamp(fres + f1 * 0.35, 0.0, 1.0));
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.82));
      }
    `,
  });
}

/** Material específico para hebras vítreas cilíndricas finas con desvanecimiento suave en el gel. */
function crearMaterialHebraVitrea(opacidad = 0.62) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uOpacidad: { value: opacidad },
      uColorBorde: { value: new THREE.Color('#e6f9ff') },
      uColorCentro: { value: new THREE.Color('#95dbf2') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vPosV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vPosV = -mv.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vPosV;
      uniform float uOpacidad;
      uniform vec3 uColorBorde;
      uniform vec3 uColorCentro;

      void main() {
        vec3 N = normalize(vNormalV);
        vec3 V = normalize(vPosV);
        float fres = pow(1.0 - abs(dot(N, V)), 1.6);
        float ancla = smoothstep(0.0, 0.08, vUv.y);
        float disuelve = pow(1.0 - smoothstep(0.08, 0.92, vUv.y), 2.3);
        float alpha = (0.30 + 0.45 * fres) * ancla * disuelve * uOpacidad;
        vec3 col = mix(uColorCentro, uColorBorde, clamp(fres * 0.72, 0.0, 1.0));
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.46));
      }
    `,
  });
}

/** Construye un colgajo retiniano blando con volumen orgánico suave (sin doblez afilado ni aspecto de papel). */
function construirColgajoOrganico() {
  const NX = 28;
  const NY = 24;
  const bordeApexLocal = [];

  const evaluarSuperficie = (u, v, cara = 1) => {
    const s = u * 2 - 1; // -1..1
    const ancho = mez(0.21, 0.095, Math.pow(v, 1.18)) * (1.0 + 0.04 * Math.sin(v * 6.5 + 0.3));
    const sesgo = 0.022 * Math.pow(v, 1.30) + 0.006 * Math.sin(v * 4.5);
    const irregularidad = Math.abs(s) > 0.70 ? 0.006 * Math.sin(v * 11.0 + s * 3.0) : 0;

    const x = s * ancho + sesgo + irregularidad;
    const arcoPunta = (1.0 - s * s * 0.36) + 0.02 * Math.sin(s * 3.2 + 0.6);
    const y = v * 0.28 * arcoPunta;

    // Elevación suave y blanda (tejido levemente retraído con contorno acolchado, sin pliegue brusco)
    const elevacion = Math.pow(v, 1.55) * 0.072;
    const abombadoSuave = (1.0 - s * s) * Math.sin(v * Math.PI) * 0.014;
    const grosorBorde = Math.sqrt(Math.max(0.0, 1.0 - s * s)) * Math.sin(Math.min(1, v * 1.12) * Math.PI * 0.88);
    const espesor = 0.004 + 0.011 * grosorBorde;
    const z = 0.005 + elevacion + abombadoSuave + cara * espesor;
    return V3(x, y, z);
  };

  const posiciones = [];
  const colores = [];
  const indices = [];
  const stride = NX + 1;
  const countCapa = stride * (NY + 1);

  const cBase = new THREE.Color('#cf532e');
  const cBorde = new THREE.Color('#df734c');
  const cEnv = new THREE.Color('#9a2e1e');
  const cEnvBorde = new THREE.Color('#bf5034');
  const cTmp = new THREE.Color();

  // Capa superior (cara = +1) y capa inferior (cara = -1) unidas en un volumen blando cerrado
  for (let capa = 0; capa < 2; capa += 1) {
    const cara = capa === 0 ? 1 : -1;
    for (let j = 0; j <= NY; j += 1) {
      const v = j / NY;
      for (let i = 0; i <= NX; i += 1) {
        const u = i / NX;
        const s = u * 2 - 1;
        const pt = evaluarSuperficie(u, v, cara);
        posiciones.push(pt.x, pt.y, pt.z);

        const borde = Math.max(Math.pow(Math.abs(s), 2.4), Math.pow(v, 2.0));
        if (capa === 0) {
          cTmp.copy(cBase).lerp(cBorde, borde * 0.55);
          colores.push(cTmp.r, cTmp.g, cTmp.b);
          if (j === NY) bordeApexLocal.push(pt.clone());
        } else {
          cTmp.copy(cEnv).lerp(cEnvBorde, borde * 0.50);
          colores.push(cTmp.r, cTmp.g, cTmp.b);
        }
      }
    }
  }

  for (let j = 0; j < NY; j += 1) {
    for (let i = 0; i < NX; i += 1) {
      const a = j * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
      const a2 = countCapa + a;
      const b2 = countCapa + b;
      const c2 = countCapa + c;
      const d2 = countCapa + d;
      indices.push(a2, d2, b2, a2, c2, d2);
    }
  }

  // Costura suave alrededor del borde rasgado (izquierdo, derecho y ápice)
  for (let j = 0; j < NY; j += 1) {
    const l0 = j * stride;
    const l1 = (j + 1) * stride;
    indices.push(l0, l1, countCapa + l1, l0, countCapa + l1, countCapa + l0);
    const r0 = j * stride + NX;
    const r1 = (j + 1) * stride + NX;
    indices.push(r0, countCapa + r1, r1, r0, countCapa + r0, countCapa + r1);
  }
  for (let i = 0; i < NX; i += 1) {
    const t0 = NY * stride + i;
    const t1 = t0 + 1;
    indices.push(t0, countCapa + t1, t1, t0, countCapa + t0, countCapa + t1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return { geo, bordeApexLocal };
}

/** Construye una pluma translúcida curva que brota suavemente del borde levantado del colgajo hacia el vítreo anterior. */
function crearPlumaVitrea(mat, segAncho = 16, segLargo = 14) {
  const geo = new THREE.PlaneGeometry(1, 1, segAncho, segLargo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false;
  mesh.renderOrder = 13;
  mesh.frustumCulled = false;

  mesh.actualizarDesdeBorde = (ptsBorde, traccion, t) => {
    const pos = geo.attributes.position;
    const nB = ptsBorde.length - 1;
    for (let j = 0; j <= segLargo; j += 1) {
      const v = j / segLargo;
      for (let i = 0; i <= segAncho; i += 1) {
        const u = i / segAncho;
        const s = u * 2 - 1;
        const fIdx = u * nB;
        const i0 = Math.min(nB, Math.floor(fIdx));
        const i1 = Math.min(nB, i0 + 1);
        const ancla = ptsBorde[i0].clone().lerp(ptsBorde[i1], fIdx - i0);

        // Se eleva principalmente en +Y y +Z (hacia el centro vítreo, suavemente abombada para no quedar de canto)
        const abombado = (1.0 - s * s) * 0.08 * v;
        const alcanceZ = (0.58 + 0.24 * traccion) * Math.pow(v, 1.05);
        const alcanceY = (0.36 + 0.16 * traccion) * Math.pow(v, 0.92);
        const abanicoX = s * 0.16 * Math.pow(v, 0.90) - 0.10 * v;
        const onda = Math.sin(u * 4.5 + v * 3.8 - t * 1.2) * 0.016 * v;

        const idx = j * (segAncho + 1) + i;
        pos.setXYZ(idx, ancla.x + abanicoX + onda, ancla.y + alcanceY, ancla.z + alcanceZ + abombado);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };

  return mesh;
}

/** Construye una hebra vítrea translúcida fina con desvanecimiento longitudinal suave. */
function crearHebraVitreaFina(mat) {
  const seg = 22;
  const lados = 7;
  const geo = new THREE.CylinderGeometry(1, 1, 1, lados, seg, true);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false;
  mesh.renderOrder = 14;
  mesh.frustumCulled = false;

  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const uv = geo.attributes.uv;
  const ancho = lados + 1;

  mesh.ponerCurva = (pts, r0, r1) => {
    const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    let N = V3(0, 1, 0);
    for (let i = 0; i <= seg; i += 1) {
      const v = i / seg;
      const P = curva.getPoint(v);
      const T = curva.getTangent(v);
      if (i === 0) {
        N = Math.abs(T.y) < 0.9 ? V3(0, 1, 0) : V3(1, 0, 0);
      }
      N.addScaledVector(T, -N.dot(T)).normalize();
      const B = T.clone().cross(N);
      const r = mez(r0, r1, Math.pow(v, 0.72));
      for (let j = 0; j <= lados; j += 1) {
        const a = (j / lados) * Math.PI * 2;
        const dx = N.x * Math.cos(a) + B.x * Math.sin(a);
        const dy = N.y * Math.cos(a) + B.y * Math.sin(a);
        const dz = N.z * Math.cos(a) + B.z * Math.sin(a);
        const q = i * ancho + j;
        pos.setXYZ(q, P.x + dx * r, P.y + dy * r, P.z + dz * r);
        nor.setXYZ(q, dx, dy, dz);
        uv.setXY(q, 0.5, v);
      }
    }
    pos.needsUpdate = true;
    nor.needsUpdate = true;
    uv.needsUpdate = true;
    geo.computeBoundingSphere();
  };

  return mesh;
}

/** Construye la pieza heroica `retina_y_desgarro_laser`. */
export function crearRetinaYDesgarroLaser() {
  const grupo = new THREE.Group();
  const R_COPA = 1.96;
  const RADIO_BORDE = 1.60;
  const TX = 0.24;
  const TY = 0.16;
  const zBorde = enCopa(R_COPA, RADIO_BORDE, 0, 0).z;

  // 1. Casquete exterior de esclerótica + borde de corte anatómico de 3 capas
  const capEsclera = new THREE.Mesh(
    construirCopaRetiniana(R_COPA + 0.16, RADIO_BORDE + 0.08, 52),
    mate('#ece2d5', { roughness: 0.48, clearcoat: 0.20, side: THREE.DoubleSide })
  );
  capEsclera.position.z = -0.14;
  grupo.add(capEsclera);

  [
    { r: RADIO_BORDE + 0.056, g: 0.052, col: '#ece2d5', z: zBorde - 0.025 },
    { r: RADIO_BORDE + 0.008, g: 0.032, col: '#54121f', z: zBorde + 0.005 },
    { r: RADIO_BORDE - 0.026, g: 0.025, col: '#d9623b', z: zBorde + 0.024 },
  ].forEach((c) => {
    const aro = new THREE.Mesh(
      new THREE.TorusGeometry(c.r, c.g, 16, 92),
      new THREE.MeshStandardMaterial({ color: c.col, roughness: 0.48 })
    );
    aro.position.z = c.z;
    aro.scale.set(1, 1, 0.72);
    grupo.add(aro);
  });

  // 2. Superficie principal cóncava vascularizada con relieve bump y brillo satinado orgánico (sin hotspots duros)
  const { map: texRetina, bumpMap: bumpRetina } = crearTexturasFondoRetina();
  const matRetina = new THREE.MeshPhysicalMaterial({
    map: texRetina,
    bumpMap: bumpRetina,
    bumpScale: 0.026,
    roughness: 0.50,
    clearcoat: 0.24,
    clearcoatRoughness: 0.44,
    emissive: new THREE.Color('#280705'),
    emissiveIntensity: 0.08,
    side: THREE.DoubleSide,
  });
  const retinaBase = new THREE.Mesh(construirCopaRetiniana(R_COPA, RADIO_BORDE - 0.015, 84), matRetina);
  retinaBase.receiveShadow = true;
  grupo.add(retinaBase);

  // Troncos vasculares 3D anclados EXACTAMENTE en el centro vascular del disco óptico (0 extremos cortados flotando)
  // Coincidencia exacta con crearTexturasFondoRetina(): ox=0.27, oy=0.65 (v=0.35) sobre radioCorte = RADIO_BORDE - 0.015
  const radioCopa = RADIO_BORDE - 0.015;
  const papX = (0.27 - 0.5) * radioCopa * 2.12;
  const papY = (0.35 - 0.5) * radioCopa * 2.12;
  const matVena3D = mate('#720d17', { roughness: 0.38, clearcoat: 0.28, clearcoatRoughness: 0.40 });
  const matArteria3D = mate('#a81c22', { roughness: 0.40, clearcoat: 0.26, clearcoatRoughness: 0.42 });
  const troncos = [
    // Arcada temporal superior (emerge suavemente desde la copa papilar, se curva pegada a la concavidad y se afina)
    {
      mat: matVena3D,
      r: [0.0055, 0.0096, 0.0084, 0.0064, 0.0042, 0.0020, 0.0006],
      pts: [
        [papX - 0.008, papY + 0.006, 0.0005],
        [papX + 0.03, papY + 0.16, 0.0046],
        [-0.66, -0.06, 0.0046],
        [-0.38, 0.48, 0.0042],
        [0.10, 0.86, 0.0032],
        [0.64, 0.90, 0.0018],
        [1.10, 0.68, 0.0004],
      ],
    },
    {
      mat: matArteria3D,
      r: [0.0046, 0.0076, 0.0066, 0.0050, 0.0032, 0.0015, 0.0005],
      pts: [
        [papX + 0.012, papY + 0.010, 0.0005],
        [papX + 0.09, papY + 0.18, 0.0044],
        [-0.55, 0.02, 0.0044],
        [-0.24, 0.58, 0.0038],
        [0.24, 0.94, 0.0028],
        [0.78, 0.96, 0.0016],
        [1.16, 0.78, 0.0004],
      ],
    },
    // Arcada temporal inferior (emerge suavemente desde la copa papilar)
    {
      mat: matVena3D,
      r: [0.0055, 0.0094, 0.0080, 0.0060, 0.0036, 0.0018, 0.0006],
      pts: [
        [papX + 0.006, papY - 0.010, 0.0005],
        [papX + 0.14, papY - 0.15, 0.0046],
        [-0.44, -0.78, 0.0044],
        [0.06, -0.94, 0.0040],
        [0.58, -0.84, 0.0030],
        [1.02, -0.54, 0.0018],
        [1.26, -0.16, 0.0004],
      ],
    },
    {
      mat: matArteria3D,
      r: [0.0046, 0.0074, 0.0062, 0.0044, 0.0026, 0.0013, 0.0005],
      pts: [
        [papX + 0.014, papY - 0.003, 0.0005],
        [papX + 0.19, papY - 0.09, 0.0042],
        [-0.32, -0.68, 0.0040],
        [0.20, -0.82, 0.0034],
        [0.74, -0.68, 0.0022],
        [1.02, -0.46, 0.0012],
        [1.16, -0.30, 0.0004],
      ],
    },
    // Ramas nasales emergiendo de la copa papilar
    {
      mat: matVena3D,
      r: [0.0050, 0.0078, 0.0058, 0.0032, 0.0007],
      pts: [
        [papX - 0.012, papY + 0.004, 0.0005],
        [papX - 0.14, papY + 0.12, 0.0042],
        [-1.04, -0.20, 0.0036],
        [-1.22, 0.24, 0.0022],
        [-1.32, 0.66, 0.0004],
      ],
    },
    {
      mat: matArteria3D,
      r: [0.0042, 0.0064, 0.0046, 0.0024, 0.0006],
      pts: [
        [papX - 0.010, papY - 0.010, 0.0005],
        [papX - 0.14, papY - 0.12, 0.0038],
        [-1.04, -0.76, 0.0032],
        [-1.22, -0.95, 0.0018],
        [-1.34, -1.04, 0.0004],
      ],
    },
  ];
  troncos.forEach((tr) => {
    const pts3 = tr.pts.map(([vx, vy, dR]) => enCopa(R_COPA, vx, vy, dR));
    const vMesh = tubo(pts3, tr.r, tr.mat, 36, 8);
    vMesh.castShadow = false;
    grupo.add(vMesh);
  });

  // Iluminación rasante interna amplia y suave (modela la concavidad 3D sin producir manchas especulares circulares)
  const luzRasanteCalida = new THREE.PointLight('#ffd6ae', 2.8, 12.0, 1.15);
  luzRasanteCalida.position.set(-2.35, 1.65, 2.75);
  const luzContraProfunda = new THREE.PointLight('#4d1020', 0.45, 9.0, 1.3);
  luzContraProfunda.position.set(1.90, -1.45, 1.80);
  grupo.add(luzRasanteCalida, luzContraProfunda);

  // 3. Desgarro retiniano orgánico en herradura (asimétrico, profundo y mate, jamás bolita brillante ni «boca»)
  const puntoDesgarro = enCopa(R_COPA, TX, TY, 0.007);
  const normD = normalCopa(R_COPA, puntoDesgarro);
  const grupoDesgarro = new THREE.Group();
  grupoDesgarro.position.copy(puntoDesgarro);
  grupoDesgarro.lookAt(puntoDesgarro.clone().add(normD));
  grupoDesgarro.rotateZ(-0.46);
  grupo.add(grupoDesgarro);

  const matBolsa = new THREE.MeshBasicMaterial({
    map: texturaLiquidoSubretiniano(),
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const bolsaLiquido = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.72), matBolsa);
  bolsaLiquido.position.set(0.02, 0.05, 0.003);
  bolsaLiquido.renderOrder = 6;
  grupoDesgarro.add(bolsaLiquido);

  // Silueta orgánica en herradura para el lecho coroideo rojo vino profundo (sin tinte verdoso)
  const formaLecho = new THREE.Shape();
  formaLecho.moveTo(-0.22, -0.16);
  formaLecho.bezierCurveTo(-0.25, -0.01, -0.17, 0.16, -0.05, 0.23);
  formaLecho.bezierCurveTo(0.03, 0.26, 0.12, 0.24, 0.17, 0.16);
  formaLecho.bezierCurveTo(0.23, 0.07, 0.25, -0.04, 0.21, -0.13);
  formaLecho.bezierCurveTo(0.13, -0.03, 0.04, 0.02, -0.03, 0.01);
  formaLecho.bezierCurveTo(-0.11, 0.00, -0.18, -0.06, -0.22, -0.16);
  const lechoCoroides = new THREE.Mesh(
    new THREE.ShapeGeometry(formaLecho, 36),
    mate('#ffffff', {
      map: texturaLechoCoroides(),
      roughness: 0.74,
      clearcoat: 0.08,
      clearcoatRoughness: 0.52,
      emissive: '#4a0e13',
      emissiveIntensity: 0.44,
    })
  );
  lechoCoroides.position.z = 0.008;
  lechoCoroides.renderOrder = 7;
  grupoDesgarro.add(lechoCoroides);

  // Labio rasgado orgánico y blando (borde retinal levemente engrosado que se funde en los cuernos)
  const bordeHerradura = tubo(
    [
      V3(-0.22, -0.15, 0.005),
      V3(-0.20, -0.01, 0.010),
      V3(-0.08, 0.18, 0.014),
      V3(0.04, 0.24, 0.015),
      V3(0.15, 0.18, 0.014),
      V3(0.22, 0.02, 0.010),
      V3(0.21, -0.12, 0.005),
    ],
    [0.0018, 0.008, 0.011, 0.012, 0.011, 0.007, 0.0018],
    mate('#de6a44', { roughness: 0.50, clearcoat: 0.16 }),
    36,
    10
  );
  grupoDesgarro.add(bordeHerradura);

  // Colgajo retiniano 3D blando y acolchado (tejido levemente retraído, sin doblez de papel)
  const pivoteColgajo = new THREE.Group();
  pivoteColgajo.position.set(0.0, -0.14, 0.008);
  const { geo: geoColgajo, bordeApexLocal } = construirColgajoOrganico();
  const colgajo = new THREE.Mesh(
    geoColgajo,
    mate('#ffffff', {
      vertexColors: true,
      roughness: 0.56,
      clearcoat: 0.14,
      clearcoatRoughness: 0.48,
      sheen: 0.30,
      sheenColor: new THREE.Color('#ffcca6'),
    })
  );
  colgajo.castShadow = true;
  colgajo.receiveShadow = true;
  pivoteColgajo.add(colgajo);
  grupoDesgarro.add(pivoteColgajo);

  // 4. Velo vítreo ultra-tenue + solo 3 hebras vítreas finísimas, curvas y muy translúcidas que se disuelven
  const matPluma = crearMaterialPlumaVitrea(0.09);
  const matHebra = crearMaterialHebraVitrea(0.32);
  const plumaTraccion = crearPlumaVitrea(matPluma, 14, 12);
  grupoDesgarro.add(plumaTraccion);

  const hebrasFinas = [
    { uAncla: 0.24, dirX: -0.22, dirY: 0.34, curvaX: -0.06, curvaY: 0.05, alcance: 0.52, radio: 0.0019, fase: 0.4 },
    { uAncla: 0.52, dirX: -0.04, dirY: 0.40, curvaX: 0.05, curvaY: -0.03, alcance: 0.58, radio: 0.0022, fase: 1.9 },
    { uAncla: 0.78, dirX: 0.16, dirY: 0.30, curvaX: -0.05, curvaY: 0.05, alcance: 0.48, radio: 0.0017, fase: 3.4 },
  ].map((cfg) => {
    const h = crearHebraVitreaFina(matHebra);
    grupoDesgarro.add(h);
    return { h, ...cfg };
  });

  // Arco opcional de 7 anclajes vítreo-retinianos (para Beat 6)
  const matFibraArco = crearMaterialColageno({
    colorBorde: '#dcf6ff',
    colorNucleo: '#8fd8f2',
    opacidad: 0.68,
    densidad: 0.24,
  });
  const grupoArco7 = new THREE.Group();
  const puntosArco7 = Array.from({ length: 7 }, (_, i) => {
    const u = (i - 3) / 3;
    const x = u * 0.94;
    const y = 0.74 - u * u * 0.28;
    const base = enCopa(R_COPA, x, y, 0.014);
    const esSeptimo = i === 6;
    const nodo = new THREE.Mesh(
      new THREE.SphereGeometry(esSeptimo ? 0.048 : 0.032, 18, 14),
      mate(esSeptimo ? '#ff3b30' : '#96e4ff', {
        roughness: 0.24,
        emissive: esSeptimo ? '#ff2418' : '#2898c8',
        emissiveIntensity: esSeptimo ? 0.9 : 0.45,
        transparent: true,
        opacity: 0.90,
      })
    );
    nodo.position.copy(base);
    const hebra = tubo(
      [base, base.clone().add(V3(0.03 * u, 0.08, 0.32)), base.clone().add(V3(-u * 0.14, 0.16, 0.66))],
      [0.008, 0.005, 0.007],
      matFibraArco,
      16,
      8
    );
    hebra.castShadow = false;
    grupoArco7.add(nodo, hebra);
    return { nodo, hebra, esSeptimo };
  });
  grupoArco7.visible = false;
  grupo.add(grupoArco7);

  // 5. Corona clínica ordenada de micro-sellos de fotocoagulación (crema-blanco suave, sin teñido verde)
  const texSello = texturaSelloLaser();
  const sellos = [];
  const anillos = [
    { rx: 0.44, ry: 0.36, n: 11, r: 0.074 },
    { rx: 0.57, ry: 0.46, n: 13, r: 0.068 },
  ];
  anillos.forEach((an) => {
    for (let i = 0; i < an.n; i += 1) {
      const a = mez(-0.48, Math.PI + 0.48, i / (an.n - 1));
      const wx = TX + Math.cos(a) * an.rx;
      const wy = TY + Math.sin(a) * an.ry - 0.03;
      const posCopa = enCopa(R_COPA, wx, wy, 0.016);
      const normP = normalCopa(R_COPA, posCopa);

      const gSello = new THREE.Group();
      gSello.position.copy(posCopa);
      gSello.lookAt(posCopa.clone().add(normP));

      const matSello = new THREE.MeshBasicMaterial({
        map: texSello,
        transparent: true,
        opacity: 0.86,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const disco = new THREE.Mesh(new THREE.PlaneGeometry(an.r, an.r), matSello);
      disco.renderOrder = 10;
      gSello.add(disco);
      grupo.add(gSello);
      sellos.push({ gSello, matSello, posMundo: posCopa, normMundo: normP });
    }
  });

  // 6. Haz láser verde esmeralda delgado y clínico desde FUERA DE CUADRO hasta el punto activo único
  const origenLaser = V3(-2.5, 3.8, 5.8);
  const grupoHaz = new THREE.Group();
  const matHazHalo = new THREE.MeshBasicMaterial({
    color: '#00dc5c',
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const matHazMedio = new THREE.MeshBasicMaterial({
    color: '#18f574',
    transparent: true,
    opacity: 0.40,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const matHazNucleo = new THREE.MeshBasicMaterial({
    color: '#e8fff2',
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });

  const conoHalo = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.009, 1, 20, 1, true), matHazHalo);
  const conoMedio = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.0042, 1, 18, 1, true), matHazMedio);
  const conoNucleo = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0018, 1, 14, 1, true), matHazNucleo);
  conoHalo.renderOrder = 15;
  conoMedio.renderOrder = 16;
  conoNucleo.renderOrder = 17;
  grupoHaz.add(conoHalo, conoMedio, conoNucleo);
  grupo.add(grupoHaz);

  // Destello verde esmeralda compacto reservado únicamente para el punto activo
  const texDestello = lienzo(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 2, 64, 64, 60);
    gr.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    gr.addColorStop(0.22, 'rgba(130, 255, 182, 0.90)');
    gr.addColorStop(0.50, 'rgba(8, 224, 96, 0.38)');
    gr.addColorStop(0.78, 'rgba(0, 200, 82, 0.08)');
    gr.addColorStop(1, 'rgba(0, 200, 82, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
  const impactoLaser = new THREE.Mesh(
    new THREE.PlaneGeometry(0.115, 0.115),
    new THREE.MeshBasicMaterial({
      map: texDestello,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  impactoLaser.renderOrder = 18;
  grupo.add(impactoLaser);

  // Luz verde muy contenida (alcance corto para iluminar solo el punto activo sin teñir la retina ni el desgarro)
  const luzVerde = new THREE.PointLight('#0ce462', 0.22, 0.42, 2.2);
  grupo.add(luzVerde);

  const ejeY = V3(0, 1, 0);

  const actualizar = (t = 0, {
    traccion = 0.72,
    aperturaDesgarro = 0.85,
    nivelLiquido = 0.58,
    progresoLaser = 0.78,
    intensidadHaz = 1.0,
    modoArco7 = false,
  } = {}) => {
    const tr = lim(traccion);
    const ap = lim(aperturaDesgarro);
    const liq = lim(nivelLiquido);
    const pLas = lim(progresoLaser);

    pivoteColgajo.rotation.x = mez(0.03, 0.20, ap);
    pivoteColgajo.rotation.y = mez(0.0, -0.04, ap);
    pivoteColgajo.updateMatrix();
    bordeHerradura.scale.set(0.78 + 0.22 * ap, 0.78 + 0.22 * ap, 1);
    lechoCoroides.scale.set(0.76 + 0.24 * ap, 0.76 + 0.24 * ap, 1);
    lechoCoroides.visible = ap > 0.04;
    bordeHerradura.visible = ap > 0.04;

    bolsaLiquido.visible = liq > 0.02;
    bolsaLiquido.scale.setScalar(0.70 + 0.34 * liq);
    matBolsa.opacity = 0.12 + 0.18 * liq;

    const mostrarTraccion = tr > 0.02;
    plumaTraccion.visible = mostrarTraccion;
    matPluma.uniforms.uTiempo.value = t;
    matPluma.uniforms.uOpacidad.value = 0.04 + 0.07 * tr;
    matHebra.uniforms.uOpacidad.value = 0.14 + 0.24 * tr;

    if (mostrarTraccion) {
      const ptsBorde = bordeApexLocal.map((pt) => pt.clone().applyMatrix4(pivoteColgajo.matrix));
      plumaTraccion.actualizarDesdeBorde(ptsBorde, tr, t);

      const nB = ptsBorde.length - 1;
      hebrasFinas.forEach((f) => {
        f.h.visible = true;
        const fIdx = f.uAncla * nB;
        const i0 = Math.min(nB, Math.floor(fIdx));
        const i1 = Math.min(nB, i0 + 1);
        const p0 = ptsBorde[i0].clone().lerp(ptsBorde[i1], fIdx - i0);
        const onda = Math.sin(t * 1.3 + f.fase) * 0.018;
        const p1 = p0.clone().add(V3(f.dirX * 0.24 + f.curvaX * 0.7 + onda, f.dirY * 0.34 + f.curvaY * 0.6, f.alcance * 0.32));
        const p2 = p0.clone().add(V3(f.dirX * 0.62 - f.curvaX * 0.55 - onda * 0.6, f.dirY * 0.74 - f.curvaY * 0.4, f.alcance * 0.66));
        const p3 = p0.clone().add(V3(f.dirX * 1.04 + f.curvaX * 0.3, f.dirY * 1.06, f.alcance));
        f.h.ponerCurva([p0, p1, p2, p3], f.radio, 0.0004);
      });
    } else {
      hebrasFinas.forEach((f) => {
        f.h.visible = false;
      });
    }

    grupoArco7.visible = Boolean(modoArco7);
    if (modoArco7) {
      puntosArco7.forEach((p, idx) => {
        if (!p.esSeptimo) {
          p.hebra.position.z = 0.18 * tr;
          p.nodo.scale.setScalar(1 - 0.3 * tr);
        } else {
          p.nodo.scale.setScalar(1.05 + 0.22 * Math.sin(t * 8 + idx));
        }
      });
    }

    const visibles = Math.round(pLas * sellos.length);
    sellos.forEach((s, idx) => {
      const activo = idx < visibles;
      s.gSello.visible = activo;
      if (!activo) return;
      const reciente = idx === visibles - 1 ? 1.0 : 0.66;
      s.matSello.opacity = (0.66 + 0.30 * reciente) * (0.92 + 0.08 * Math.sin(t * 9 + idx));
    });

    const mostrarHaz = pLas > 0.02 && intensidadHaz > 0.02 && visibles > 0;
    grupoHaz.visible = mostrarHaz;
    impactoLaser.visible = mostrarHaz;
    luzVerde.intensity = mostrarHaz ? 0.22 * intensidadHaz : 0;
    if (mostrarHaz) {
      const selloActivo = sellos[Math.min(sellos.length - 1, Math.max(0, visibles - 1))];
      const blanco = selloActivo.posMundo;
      const delta = origenLaser.clone().sub(blanco);
      const dist = delta.length();
      const dir = delta.normalize();

      grupoHaz.position.copy(blanco).add(origenLaser).multiplyScalar(0.5);
      grupoHaz.quaternion.setFromUnitVectors(ejeY, dir);
      grupoHaz.scale.set(1, dist, 1);

      impactoLaser.position.copy(blanco).addScaledVector(selloActivo.normMundo, 0.008);
      impactoLaser.lookAt(blanco.clone().add(selloActivo.normMundo));
      impactoLaser.scale.setScalar(0.92 + 0.14 * Math.sin(t * 14));

      luzVerde.position.copy(blanco).addScaledVector(selloActivo.normMundo, 0.05);
      const ih = lim(intensidadHaz);
      matHazHalo.opacity = 0.15 * ih;
      matHazMedio.opacity = 0.40 * ih;
      matHazNucleo.opacity = 0.94 * ih;
    }
  };

  actualizar(0);
  return { grupo, puntoDesgarro, actualizar };
}
