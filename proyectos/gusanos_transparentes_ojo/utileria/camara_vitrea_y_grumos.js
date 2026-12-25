// Pieza heroica 2: camara_vitrea_y_grumos — Corte orgánico del globo ocular con gel vítreo en 3 capas Z,
// red de colágeno/grumos 3D volumétricos y sombras proyectadas en curvatura real sobre la retina trasera.
// Eje óptico: +X (córnea/pupila) hacia -X (retina/nervio óptico). Corte abierto mirando a +Z.
import * as THREE from 'three';
import { V3, lim, azar, mate, lienzo, tubo } from './malla.js';

const VERT_COLAGENO = /* glsl */ `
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

const FRAG_COLAGENO = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vVista;
  varying vec2 vUv;
  uniform vec3 uColorBorde;
  uniform vec3 uColorNucleo;
  uniform float uOpacidad;
  uniform float uDensidad;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vVista);
    float ndv = abs(dot(N, V));
    float fres = pow(1.0 - ndv, 2.0);
    float anillo = smoothstep(0.16, 0.44, ndv) * (1.0 - smoothstep(0.44, 0.78, ndv));
    float puntas = smoothstep(0.0, 0.10, vUv.x) * (1.0 - smoothstep(0.90, 1.0, vUv.x));
    vec3 col = mix(uColorNucleo, uColorBorde, clamp(fres * 1.15, 0.0, 1.0));
    col = mix(col, vec3(0.08, 0.13, 0.22), anillo * (0.48 + 0.34 * uDensidad));
    float alpha = clamp((0.20 + 0.74 * fres + 0.40 * anillo + 0.14 * uDensidad) * puntas * uOpacidad, 0.0, 0.94);
    gl_FragColor = vec4(col, alpha);
  }
`;

/** Material translúcido óptico para fibras de colágeno y grumos vítreos 3D. */
export function crearMaterialColageno({
  colorBorde = '#eef9ff',
  colorNucleo = '#8ecae6',
  opacidad = 0.92,
  densidad = 0.45,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColorBorde: { value: new THREE.Color(colorBorde) },
      uColorNucleo: { value: new THREE.Color(colorNucleo) },
      uOpacidad: { value: opacidad },
      uDensidad: { value: densidad },
    },
    vertexShader: VERT_COLAGENO,
    fragmentShader: FRAG_COLAGENO,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/** Construye una fibra/grumo de colágeno ramificado con volumen real (sin aspecto de semillas ni vértices picudos). */
export function crearGrumoColageno3D({
  semilla = 1,
  largo = 0.42,
  radio = 0.015,
  ramas = 2,
  anillo = false,
  material,
} = {}) {
  const g = new THREE.Group();
  const puntos = [];
  const pasos = 9;
  for (let i = 0; i < pasos; i += 1) {
    const u = i / (pasos - 1);
    const a = u * Math.PI * (anillo ? 1.82 : 1.25) + semilla * 1.7;
    const x = anillo
      ? Math.cos(a) * largo * 0.31
      : (u - 0.5) * largo + Math.sin(u * 5.2 + semilla) * largo * 0.16;
    const y = anillo
      ? Math.sin(a) * largo * 0.25 + Math.sin(u * 4.4 + semilla) * largo * 0.05
      : Math.sin(u * 4.3 + semilla * 2.1) * largo * 0.24;
    const z = Math.cos(u * 3.5 + semilla * 1.4) * largo * 0.11;
    puntos.push(V3(x, y, z));
  }
  const curva = new THREE.CatmullRomCurve3(puntos);
  const geo = new THREE.TubeGeometry(curva, 44, radio, 12, false);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const centro = V3();
  const v = V3();
  for (let i = 0; i < pos.count; i += 1) {
    const u = lim(uv.getX(i));
    curva.getPointAt(u, centro);
    v.fromBufferAttribute(pos, i).sub(centro);
    const fin = Math.sin(Math.PI * u) ** 0.50;
    const nudo = 0.68 + 0.58 * Math.exp(-(((u - 0.36) / 0.11) ** 2)) + 0.44 * Math.exp(-(((u - 0.68) / 0.09) ** 2));
    v.multiplyScalar(fin * nudo).add(centro);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const tronco = new THREE.Mesh(geo, material);
  tronco.renderOrder = 14;
  g.add(tronco);

  for (let r = 0; r < ramas; r += 1) {
    const u0 = 0.25 + r * 0.34;
    const origen = curva.getPointAt(u0);
    const ang = semilla * 2.3 + r * 2.6;
    const lR = largo * (0.36 + 0.16 * azar(semilla + r * 7.1));
    const p1 = origen.clone().add(V3(Math.cos(ang) * lR * 0.5, Math.sin(ang) * lR * 0.5, 0.03 * (r % 2 ? 1 : -1)));
    const p2 = p1.clone().add(V3(Math.cos(ang + 0.65) * lR * 0.55, Math.sin(ang + 0.65) * lR * 0.52, -0.02));
    const cR = new THREE.CatmullRomCurve3([origen, p1, p2]);
    const ramaGeo = new THREE.TubeGeometry(cR, 20, radio * 0.52, 8, false);
    const rp = ramaGeo.attributes.position;
    const ruv = ramaGeo.attributes.uv;
    for (let i = 0; i < rp.count; i += 1) {
      const uu = lim(ruv.getX(i));
      cR.getPointAt(uu, centro);
      v.fromBufferAttribute(rp, i).sub(centro).multiplyScalar(Math.pow(1 - uu, 0.55) * (0.4 + 0.6 * Math.sin(Math.PI * uu) ** 0.3)).add(centro);
      rp.setXYZ(i, v.x, v.y, v.z);
    }
    ramaGeo.computeVertexNormals();
    const ramaM = new THREE.Mesh(ramaGeo, material);
    ramaM.renderOrder = 14;
    g.add(ramaM);
  }
  return g;
}

function texturaEsclerotica() {
  return lienzo(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#f5efe7');
    gr.addColorStop(0.55, '#ede4d8');
    gr.addColorStop(1, '#dfc6b8');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(186, 68, 66, 0.24)';
    for (let i = 0; i < 30; i += 1) {
      g.lineWidth = 1.1 + (i % 3) * 0.55;
      const x0 = (i * 73) % w;
      g.beginPath();
      g.moveTo(x0, h);
      g.bezierCurveTo(
        x0 + Math.sin(i * 2.1) * 52, h * 0.72,
        x0 + Math.cos(i * 1.7) * 66, h * 0.44,
        x0 + Math.sin(i * 3.2) * 38, h * (0.18 + (i % 5) * 0.08)
      );
      g.stroke();
    }
  });
}

function texturaRetinaCorte() {
  return lienzo(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#8d2420');
    gr.addColorStop(0.32, '#c5432c');
    gr.addColorStop(0.72, '#e26b42');
    gr.addColorStop(1, '#f09356');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    // Disco óptico cálido y sutil (evita artefacto alargado en el polo UV)
    const dg = g.createRadialGradient(w * 0.5, h * 0.84, 4, w * 0.5, h * 0.84, 54);
    dg.addColorStop(0, 'rgba(255, 226, 172, 0.72)');
    dg.addColorStop(0.45, 'rgba(242, 168, 108, 0.44)');
    dg.addColorStop(1, 'rgba(226,107,66,0)');
    g.fillStyle = dg;
    g.fillRect(0, h * 0.62, w, h * 0.38);

    // Vasos retinianos suaves radiando del disco óptico
    const ramas = 16;
    for (let i = 0; i < ramas; i += 1) {
      const xBase = (i / ramas) * w + 22;
      g.strokeStyle = i % 2 ? 'rgba(132, 18, 22, 0.66)' : 'rgba(176, 30, 32, 0.50)';
      g.lineWidth = i % 2 ? 3.6 : 2.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(xBase, h * 0.96);
      let cx = xBase;
      let cy = h * 0.96;
      for (let s = 1; s <= 5; s += 1) {
        const nx = cx + Math.sin(i * 1.9 + s * 1.35) * 32;
        const ny = h * (0.96 - s * 0.16);
        g.quadraticCurveTo(cx + Math.cos(i + s) * 18, (cy + ny) * 0.5, nx, ny);
        if (s >= 2 && s <= 4) {
          g.moveTo(nx, ny);
          g.lineTo(nx + (s % 2 ? 38 : -38), ny - 32);
          g.moveTo(nx, ny);
        }
        cx = nx;
        cy = ny;
      }
      g.stroke();
    }
  });
}

function texturaIrisCorte() {
  return lienzo(256, 256, (g, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const gr = g.createRadialGradient(cx, cy, 22, cx, cy, 126);
    gr.addColorStop(0, '#c68a38');
    gr.addColorStop(0.42, '#53a2a0');
    gr.addColorStop(0.82, '#21576a');
    gr.addColorStop(1, '#0f2b38');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 92; i += 1) {
      const a = (i / 92) * Math.PI * 2;
      g.strokeStyle = i % 3 === 0 ? 'rgba(245,212,135,0.34)' : 'rgba(128,215,222,0.28)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32);
      g.lineTo(cx + Math.cos(a) * 122, cy + Math.sin(a) * 122);
      g.stroke();
    }
  });
}

function texturaSombraGrumo(variante = 0) {
  return lienzo(128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    g.lineCap = 'round';
    g.filter = 'blur(4.5px)';
    g.strokeStyle = 'rgba(20, 3, 7, 0.34)';
    g.lineWidth = 22;
    g.beginPath();
    if (variante === 1) {
      g.arc(64, 64, 28, 0.3, Math.PI * 1.78);
    } else if (variante === 2) {
      g.moveTo(26, 86);
      g.bezierCurveTo(44, 34, 82, 28, 102, 66);
    } else {
      g.moveTo(22, 42);
      g.bezierCurveTo(46, 18, 70, 94, 106, 72);
    }
    g.stroke();
    g.filter = 'blur(2.0px)';
    g.strokeStyle = 'rgba(14, 2, 6, 0.64)';
    g.lineWidth = 10;
    g.stroke();
    g.fillStyle = 'rgba(14, 2, 6, 0.62)';
    g.beginPath();
    g.arc(variante === 1 ? 86 : 54, variante === 1 ? 52 : 48, 7, 0, Math.PI * 2);
    g.fill();
    g.filter = 'none';
  });
}

/** Parche curvo esférico orientado a +Z local para que lookAt(dirRetina) lo asiente EXACTAMENTE sobre la retina trasera. */
function crearParcheSombraCurvo(R, angulo = 0.22, mat) {
  // En Three.js SphereGeometry, phi=0 está en -X; rotateY(+PI/2) lo orienta a +Z para coincidir con lookAt(dir).
  const geo = new THREE.SphereGeometry(R, 14, 14, -angulo, angulo * 2, Math.PI / 2 - angulo * 0.82, angulo * 1.64);
  geo.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = 8;
  return m;
}

/** Shader óptico para cristalino biconvexo de vidrio transparente (Fresnel fino + reflejo especular suave). */
function crearMaterialCristalinoOptico() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColorCuerpo: { value: new THREE.Color('#aee4ff') },
      uColorBorde: { value: new THREE.Color('#f0fbff') },
      uLuzDir: { value: new THREE.Vector3(0.38, 0.72, 0.58).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      uniform vec3 uColorCuerpo;
      uniform vec3 uColorBorde;
      uniform vec3 uLuzDir;
      void main() {
        vec3 N = normalize(vN);
        vec3 V = normalize(vV);
        if (!gl_FrontFacing) N = -N;
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fres = pow(1.0 - ndv, 2.1);
        vec3 H = normalize(uLuzDir + V);
        float spec = pow(max(dot(N, H), 0.0), 34.0) * 0.46;
        float spec2 = pow(max(dot(N, normalize(vec3(-0.32, -0.52, 0.78) + V)), 0.0), 22.0) * 0.16;
        vec3 col = mix(uColorCuerpo, uColorBorde, clamp(fres * 0.88 + 0.16, 0.0, 1.0));
        col += vec3(0.95, 0.99, 1.0) * (spec + spec2);
        // Vidrio óptico cristalino (~0.18 en cuerpo, ~0.58 en borde Fresnel)
        float alpha = clamp(0.16 + 0.42 * fres + spec * 0.50 + spec2 * 0.24, 0.0, 0.66);
        gl_FragColor = vec4(col, alpha);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/** Shader suave para haz óptico volumétrico (desvanece en bordes y extremos, cero aristas geométricas). */
function crearMaterialHazSuave({
  opacidad = 0.20,
  color = '#9ce6ff',
  bordePow = 2.8,
  fadeIni = 0.16,
  fadeFin = 0.22,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacidad: { value: opacidad },
      uBordePow: { value: bordePow },
      uFadeIni: { value: fadeIni },
      uFadeFin: { value: fadeFin },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      uniform vec3 uColor;
      uniform float uOpacidad;
      uniform float uBordePow;
      uniform float uFadeIni;
      uniform float uFadeFin;
      void main() {
        float ndv = abs(dot(normalize(vN), normalize(vV)));
        float borde = pow(smoothstep(0.06, 0.98, ndv), uBordePow);
        float fIni = uFadeIni > 0.001 ? smoothstep(0.0, uFadeIni, vUv.y) : 1.0;
        float fFin = uFadeFin > 0.001 ? (1.0 - smoothstep(1.0 - uFadeFin, 1.0, vUv.y)) : 1.0;
        gl_FragColor = vec4(uColor, borde * fIni * fFin * uOpacidad);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}

/** Construye la pieza heroica `camara_vitrea_y_grumos` en corte anatómico orgánico con 3 capas Z y sombras. */
export function crearCamaraVitreaYGrumos() {
  const grupo = new THREE.Group();
  const R_EXT = 1.62;
  const R_INT = 1.44;
  const THETA_CORNEA = 0.50;

  // 1. Esclerótica externa con capilares finos
  const esclera = new THREE.Mesh(
    new THREE.SphereGeometry(R_EXT, 72, 52, Math.PI, Math.PI, THETA_CORNEA, Math.PI - THETA_CORNEA),
    new THREE.MeshPhysicalMaterial({
      map: texturaEsclerotica(),
      roughness: 0.34,
      clearcoat: 0.42,
      clearcoatRoughness: 0.26,
      side: THREE.FrontSide,
    })
  );
  esclera.rotation.z = -Math.PI / 2;
  esclera.castShadow = true;
  esclera.receiveShadow = true;
  grupo.add(esclera);

  // 2. Retina interna vascularizada (cóncava mirando a +Z; opaca para que nada exterior traspase)
  const matRetina = new THREE.MeshStandardMaterial({
    map: texturaRetinaCorte(),
    roughness: 0.48,
    metalness: 0.03,
    emissive: new THREE.Color('#42100a'),
    emissiveIntensity: 0.34,
    side: THREE.BackSide,
  });
  const retina = new THREE.Mesh(
    new THREE.SphereGeometry(R_INT, 72, 52, Math.PI, Math.PI, THETA_CORNEA + 0.04, Math.PI - (THETA_CORNEA + 0.04)),
    matRetina
  );
  retina.rotation.z = -Math.PI / 2;
  grupo.add(retina);

  // 3. Borde de corte anatómico con volumen biselado en 3 capas reales (esclerótica + coroides + retina)
  const angIni = THETA_CORNEA;
  const angLargo = Math.PI * 2 - THETA_CORNEA * 2;
  [
    { r: 1.576, grosor: 0.048, col: '#efe6da', rough: 0.40 },
    { r: 1.504, grosor: 0.030, col: '#5c1724', rough: 0.52 },
    { r: 1.454, grosor: 0.024, col: '#e26a46', rough: 0.44 },
  ].forEach((c, idx) => {
    const toro = new THREE.Mesh(
      new THREE.TorusGeometry(c.r, c.grosor, 14, 72, angLargo),
      new THREE.MeshStandardMaterial({ color: c.col, roughness: c.rough })
    );
    toro.rotation.z = angIni;
    toro.scale.set(1, 1, 0.42);
    toro.position.z = 0.002 * idx;
    grupo.add(toro);
  });

  // 4. Nervio óptico esculpido saliendo por la parte posterior (-X)
  const perfilNervio = [
    [0.0, 0.0], [0.54, 0.0], [0.42, 0.18], [0.31, 0.44], [0.28, 0.80], [0.26, 1.15],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const nervio = new THREE.Mesh(
    new THREE.LatheGeometry(perfilNervio, 36),
    new THREE.MeshPhysicalMaterial({ color: '#e6bda6', roughness: 0.50, clearcoat: 0.18 })
  );
  nervio.rotation.z = Math.PI / 2 + 0.14;
  nervio.position.set(-1.50, -0.14, -0.22);
  grupo.add(nervio);

  // 5. Córnea abombada transparente SELLADA HERMÉTICAMENTE al limbo escleral (0 huecos en todo el arco)
  // Geometría exacta: centro (0.948, 0, 0), radio de línea media 0.872 -> pasa exactamente por la línea media
  // escleral (1.383, ±0.756) en theta = 1.048 rad y se solapa 0.09 rad dentro de la pared escleral.
  const X_CORNEA = 0.948;
  const R_CORNEA_MID = 0.872;
  const R_CORNEA_EXT = 0.912;
  const cornea = new THREE.Mesh(
    new THREE.SphereGeometry(R_CORNEA_EXT, 56, 36, Math.PI, Math.PI, 0, 1.13),
    new THREE.MeshPhysicalMaterial({
      color: '#dcf5ff',
      roughness: 0.04,
      metalness: 0,
      transparent: true,
      opacity: 0.24,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  cornea.rotation.z = -Math.PI / 2;
  cornea.position.set(X_CORNEA, 0, 0);
  cornea.renderOrder = 9;
  grupo.add(cornea);

  // Borde de corte corneal continuo fundido con el grosor exacto del toro escleral (0.048 en limbo -> 0.028 en ápice)
  const ptsFiloCornea = [];
  const radsFiloCornea = [];
  const segFilo = 24;
  const angLimbo = 1.075;
  for (let i = 0; i <= segFilo; i += 1) {
    const u = i / segFilo;
    const a = -angLimbo + u * angLimbo * 2;
    ptsFiloCornea.push(V3(X_CORNEA + Math.cos(a) * R_CORNEA_MID, Math.sin(a) * R_CORNEA_MID, 0));
    const bordeFactor = Math.pow(Math.abs(a) / angLimbo, 2.2);
    radsFiloCornea.push(0.028 + 0.020 * bordeFactor);
  }
  const filoCornea = tubo(
    ptsFiloCornea,
    radsFiloCornea,
    new THREE.MeshPhysicalMaterial({
      color: '#cceffb',
      roughness: 0.12,
      transparent: true,
      opacity: 0.84,
      clearcoat: 1,
    }),
    48,
    14
  );
  filoCornea.scale.set(1, 1, 0.42);
  filoCornea.position.z = 0.002;
  grupo.add(filoCornea);

  // Remates suaves del limbo en el plano de corte (funden esclerótica blanca con el arranque corneal)
  const matLimboCorte = new THREE.MeshStandardMaterial({ color: '#ece5db', roughness: 0.36 });
  for (const s of [-1, 1]) {
    const junta = new THREE.Mesh(new THREE.SphereGeometry(0.050, 16, 14), matLimboCorte);
    junta.scale.set(1.15, 1.0, 0.44);
    junta.position.set(1.383, s * 0.756, 0.001);
    grupo.add(junta);
  }

  // 6. Iris turquesa con dos hojas claramente separadas (pupila abierta ~38–40% de la altura del cristalino) + cuerpo ciliar + cristalino óptico
  const R_PUPILA = 0.20;
  const R_IRIS_EXT = 0.74;
  const irisGrupo = new THREE.Group();
  irisGrupo.position.set(1.34, 0, 0);

  const texIris = texturaIrisCorte();
  const matIrisFondo = new THREE.MeshStandardMaterial({
    map: texIris,
    color: '#5fb4c0',
    roughness: 0.40,
    side: THREE.DoubleSide,
  });
  // Hojas 3D superior e inferior recortadas al sector de cada hoja (jamás cruzan la apertura pupilar central)
  const angCortePupila = Math.asin(R_PUPILA / R_IRIS_EXT) + 0.14;
  const arcoHoja = Math.PI / 2 - angCortePupila;
  const irisSup3D = new THREE.Mesh(
    new THREE.RingGeometry(R_PUPILA + 0.02, R_IRIS_EXT, 28, 1, angCortePupila, arcoHoja),
    matIrisFondo
  );
  irisSup3D.rotation.y = Math.PI / 2;
  const irisInf3D = new THREE.Mesh(
    new THREE.RingGeometry(R_PUPILA + 0.02, R_IRIS_EXT, 28, 1, -Math.PI / 2, arcoHoja),
    matIrisFondo
  );
  irisInf3D.rotation.y = Math.PI / 2;

  const matLabioIris = mate('#3496a4', { roughness: 0.34, clearcoat: 0.28 });
  const labioSup = tubo(
    [V3(-0.02, R_IRIS_EXT, 0.004), V3(0.015, 0.47, 0.006), V3(0.032, R_PUPILA, 0.005)],
    [0.044, 0.040, 0.025],
    matLabioIris,
    16,
    12
  );
  const labioInf = tubo(
    [V3(-0.02, -R_IRIS_EXT, 0.004), V3(0.015, -0.47, 0.006), V3(0.032, -R_PUPILA, 0.005)],
    [0.044, 0.040, 0.025],
    matLabioIris,
    16,
    12
  );
  // Puntas pupilares redondeadas de las dos hojas del iris
  const puntaSup = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 12), matLabioIris);
  puntaSup.position.set(0.032, R_PUPILA, 0.005);
  const puntaInf = puntaSup.clone();
  puntaInf.position.y = -R_PUPILA;

  const matCiliar = mate('#7a2232', { roughness: 0.54 });
  const ciliarSup = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), matCiliar);
  ciliarSup.scale.set(1.15, 0.68, 0.58);
  ciliarSup.position.set(-0.06, 0.72, -0.03);
  const ciliarInf = ciliarSup.clone();
  ciliarInf.position.y = -0.72;
  irisGrupo.add(irisSup3D, irisInf3D, labioSup, labioInf, puntaSup, puntaInf, ciliarSup, ciliarInf);
  grupo.add(irisGrupo);

  // Cristalino biconvexo transparente de vidrio óptico (deja ver claramente el interior y la profundidad)
  const R_CRIST_Y = 0.50;
  const R_CRIST_X = 0.21;
  const matCristalino = crearMaterialCristalinoOptico();
  const cristalino = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 48, 32, Math.PI, Math.PI),
    matCristalino
  );
  cristalino.scale.set(R_CRIST_X, R_CRIST_Y, R_CRIST_Y * 0.96);
  cristalino.position.set(1.01, 0, 0);
  cristalino.renderOrder = 7;
  grupo.add(cristalino);

  // Cara sagital translúcida con suave brillo óptico de vidrio (da cuerpo cristalino sin volverse blanco opaco)
  const formaCrist = new THREE.Shape();
  formaCrist.absellipse(0, 0, R_CRIST_X, R_CRIST_Y, 0, Math.PI * 2, false, 0);
  const tapaCrist = new THREE.Mesh(
    new THREE.ShapeGeometry(formaCrist, 48),
    new THREE.MeshPhysicalMaterial({
      color: '#c8f0ff',
      roughness: 0.08,
      transparent: true,
      opacity: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  tapaCrist.position.set(1.01, 0, 0.002);
  tapaCrist.renderOrder = 7;
  grupo.add(tapaCrist);

  // Contorno Fresnel fino de corte del cristalino en el plano sagital
  const ptsContornoCrist = [];
  for (let i = 0; i <= 40; i += 1) {
    const a = (i / 40) * Math.PI * 2;
    ptsContornoCrist.push(V3(1.01 + Math.cos(a) * R_CRIST_X, Math.sin(a) * R_CRIST_Y, 0.004));
  }
  const contornoCrist = tubo(
    ptsContornoCrist,
    Array(ptsContornoCrist.length).fill(0.0065),
    new THREE.MeshPhysicalMaterial({
      color: '#e2f8ff',
      roughness: 0.06,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1,
      depthWrite: false,
    }),
    44,
    10
  );
  contornoCrist.renderOrder = 8;
  grupo.add(contornoCrist);

  const matZonula = new THREE.MeshBasicMaterial({ color: '#c7ecff', transparent: true, opacity: 0.26, depthWrite: false });
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k += 1) {
      const zOff = -0.02 - k * 0.08;
      const yC = s * (R_CRIST_Y - 0.02 - k * 0.02);
      const yCil = s * (0.72 - k * 0.035);
      const zon = tubo([V3(1.01, yC, zOff), V3(1.26, yCil, zOff - 0.02)], [0.0036, 0.0036], matZonula, 6, 5);
      zon.castShadow = false;
      grupo.add(zon);
    }
  }

  // 7. Gel vítreo translúcido volumétrico + membrana hialoidea deformable
  const matGel = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color('#7cd8ff') },
      uOpacidad: { value: 0.16 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vPos;
      void main() {
        vPos = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vPos;
      uniform vec3 uColor; uniform float uOpacidad;
      void main() {
        float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.3);
        float haloBorde = smoothstep(0.96, 1.38, length(vPos.xy));
        float alpha = clamp(uOpacidad * (0.06 + 0.96 * fres + 0.34 * haloBorde), 0.0, 0.38);
        gl_FragColor = vec4(mix(uColor, vec3(0.94, 0.99, 1.0), fres * 0.65), alpha);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const gelGrupo = new THREE.Group();
  const gelVolumen = new THREE.Mesh(
    new THREE.SphereGeometry(1.37, 52, 38, Math.PI, Math.PI, 0.74, Math.PI - 0.74),
    matGel
  );
  gelVolumen.rotation.z = -Math.PI / 2;
  gelVolumen.renderOrder = 3;

  // Tapa del gel con fosa patelar orgánica detrás del cristalino (sin cuña recta de CircleGeometry)
  const formaGel = new THREE.Shape();
  const angGel = 0.74;
  formaGel.absarc(0, 0, 1.365, angGel, Math.PI * 2 - angGel, false);
  const gxF = 1.365 * Math.cos(angGel);
  const gyF = 1.365 * Math.sin(angGel);
  formaGel.bezierCurveTo(gxF - 0.20, -gyF * 0.56, gxF - 0.24, gyF * 0.56, gxF, gyF);
  const gelTapa = new THREE.Mesh(
    new THREE.ShapeGeometry(formaGel, 56),
    new THREE.MeshPhysicalMaterial({
      color: '#88deff',
      roughness: 0.08,
      transparent: true,
      opacity: 0.04,
      clearcoat: 1,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  gelTapa.position.z = -0.02;
  gelTapa.renderOrder = 4;

  const membranaHialoidea = new THREE.Mesh(
    new THREE.TorusGeometry(1.365, 0.013, 10, 64, Math.PI * 2 - 1.48),
    new THREE.MeshBasicMaterial({ color: '#9eeaff', transparent: true, opacity: 0.40, depthWrite: false })
  );
  membranaHialoidea.rotation.z = 0.74;
  membranaHialoidea.position.z = 0.012;
  membranaHialoidea.renderOrder = 5;
  gelGrupo.add(gelVolumen, gelTapa, membranaHialoidea);
  grupo.add(gelGrupo);

  // 8. Haz óptico continuo suave: entra por córnea y pupila abierta, se refracta en el cristalino
  //    y converge suavemente hacia la mácula/polo posterior (y ≈ +0.16, evitando el nervio óptico en y = -0.14).
  const matHazExt = crearMaterialHazSuave({ opacidad: 0.20, color: '#9ce6ff', bordePow: 2.8, fadeIni: 0.22, fadeFin: 0.0 });
  const matHazInt = crearMaterialHazSuave({ opacidad: 0.20, color: '#9ce6ff', bordePow: 2.8, fadeIni: 0.0, fadeFin: 0.26 });
  const matHazNucleoExt = crearMaterialHazSuave({ opacidad: 0.09, color: '#e6f9ff', bordePow: 3.4, fadeIni: 0.22, fadeFin: 0.0 });
  const matHazNucleoInt = crearMaterialHazSuave({ opacidad: 0.09, color: '#e6f9ff', bordePow: 3.4, fadeIni: 0.0, fadeFin: 0.28 });
  const hazGrupo = new THREE.Group();

  const crearSegmentoHaz = (pIni, pFin, rIni, rFin, mat) => {
    const dir = pFin.clone().sub(pIni);
    const largo = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rFin, rIni, largo, 32, 1, true), mat);
    m.position.copy(pIni).add(pFin).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.normalize());
    m.renderOrder = 10;
    return m;
  };

  // Tramo exterior->cristalino (continuo sin corte en la pupila) y tramo cristalino->mácula
  const pExt = V3(2.85, 0.0, -0.04);
  const pCris = V3(1.01, 0.0, -0.05);
  const pMacula = V3(-1.36, 0.16, -0.16);

  hazGrupo.add(
    crearSegmentoHaz(pExt, pCris, 0.28, 0.185, matHazExt),
    crearSegmentoHaz(pExt, pCris, 0.14, 0.095, matHazNucleoExt),
    crearSegmentoHaz(pCris, pMacula, 0.185, 0.088, matHazInt),
    crearSegmentoHaz(pCris, pMacula, 0.095, 0.042, matHazNucleoInt)
  );
  grupo.add(hazGrupo);

  // 9. TRES CAPAS Z de fibras de colágeno y grumos 3D + sombras curvas proyectadas sobre la retina trasera
  const texSombras = [texturaSombraGrumo(0), texturaSombraGrumo(1), texturaSombraGrumo(2)];

  // Capa Z1 (cerca de cámara: microfibrillas tenues)
  const matCapaCerca = crearMaterialColageno({ colorBorde: '#f2fbff', colorNucleo: '#a5dff5', opacidad: 0.54, densidad: 0.22 });
  const capaCerca = [
    { pos: [0.30, 0.42, -0.10], esc: 0.72, s: 2.1, r: 1 },
    { pos: [-0.26, -0.44, -0.12], esc: 0.68, s: 5.7, r: 1 },
    { pos: [0.06, -0.08, -0.14], esc: 0.62, s: 8.4, r: 1 },
  ].map((d) => {
    const m = crearGrumoColageno3D({ semilla: d.s, largo: 0.34 * d.esc, radio: 0.0085, ramas: d.r, material: matCapaCerca });
    m.position.set(...d.pos);
    grupo.add(m);
    return { m, ...d };
  });

  // Capa Z2 (plano medio héroe: grumos fibrosos nítidos con sombras proyectadas REALES en la retina trasera -X)
  const matCapaMedia = crearMaterialColageno({ colorBorde: '#ffffff', colorNucleo: '#8fdcff', opacidad: 0.96, densidad: 0.65 });
  const heroesMedia = [
    { pos: [0.18, 0.24, -0.34], esc: 1.12, s: 1.9, anillo: false, ramas: 2, vSom: 0 },
    { pos: [-0.12, -0.16, -0.42], esc: 1.04, s: 4.8, anillo: true, ramas: 2, vSom: 1 },
    { pos: [0.34, -0.26, -0.32], esc: 0.90, s: 7.5, anillo: false, ramas: 2, vSom: 2 },
    { pos: [-0.04, 0.46, -0.46], esc: 0.92, s: 11.3, anillo: false, ramas: 1, vSom: 2 },
    { pos: [-0.26, 0.08, -0.52], esc: 0.96, s: 15.6, anillo: false, ramas: 2, vSom: 0 },
  ].map((d) => {
    const m = crearGrumoColageno3D({
      semilla: d.s,
      largo: 0.40 * d.esc,
      radio: 0.0155,
      ramas: d.ramas,
      anillo: d.anillo,
      material: matCapaMedia,
    });
    m.position.set(...d.pos);
    grupo.add(m);

    const matSom = new THREE.MeshBasicMaterial({
      map: texSombras[d.vSom],
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const sombra = crearParcheSombraCurvo(R_INT - 0.022, 0.19 * d.esc, matSom);
    grupo.add(sombra);
    return { m, sombra, ...d };
  });

  // Capa Z3 (fondo profundo + lluvia escalable)
  const matCapaFondo = crearMaterialColageno({ colorBorde: '#e8d7ce', colorNucleo: '#3c212b', opacidad: 0.84, densidad: 0.82 });
  const capaFondo = Array.from({ length: 18 }, (_, i) => {
    const s = 31.4 + i * 2.13;
    const m = crearGrumoColageno3D({
      semilla: s,
      largo: 0.24 * (0.65 + 0.55 * azar(s * 2.1)),
      radio: 0.011,
      ramas: i % 2,
      anillo: i % 5 === 2,
      material: matCapaFondo,
    });
    const x0 = -0.75 + azar(s * 1.3) * 1.15;
    const y0 = (azar(s * 2.9) - 0.5) * 1.35;
    const z0 = -0.68 - azar(s * 4.3) * 0.42;
    m.position.set(x0, y0, z0);
    m.rotation.set((azar(s * 5.1) - 0.5) * 0.5, (azar(s * 6.2) - 0.5) * 0.5, azar(s * 7.3) * Math.PI * 2);
    grupo.add(m);
    return { m, x0, y0, z0, s };
  });

  // Fibras orgánicas curvadas ancladas a la retina trasera (sin aspecto de rayas rectas)
  const anclaRetina = V3(-1.04, 0.82, -0.46);
  const matAncla = crearMaterialColageno({ colorBorde: '#d4f6ff', colorNucleo: '#7fd6f5', opacidad: 0.55, densidad: 0.25 });
  const fibrasAncla = [
    [V3(-0.34, 0.24, -0.34), V3(-0.62, 0.46, -0.36), V3(-0.84, 0.68, -0.42), anclaRetina],
    [V3(-0.22, 0.14, -0.32), V3(-0.54, 0.44, -0.35), V3(-0.76, 0.74, -0.40), V3(-0.92, 0.94, -0.44)],
    [V3(-0.44, 0.12, -0.38), V3(-0.72, 0.34, -0.40), V3(-0.96, 0.54, -0.44), V3(-1.14, 0.72, -0.48)],
  ].map((pts, i) => {
    const f = tubo(pts, [0.008 - i * 0.001, 0.005, 0.004, 0.006], matAncla, 24, 8);
    f.castShadow = false;
    f.renderOrder = 13;
    grupo.add(f);
    return f;
  });

  const origenLuz = V3(1.06, 0, -0.06);
  const tmpDir = V3();
  const tmpPos = V3();

  const actualizar = (t = 0, {
    encogimiento = 0.18,
    densidadGrumos = 0.25,
    inercia = [0, 0],
    intensidadHaz = 1.0,
    traccion = 0.25,
  } = {}) => {
    const enc = lim(encogimiento);
    const dens = lim(densidadGrumos);

    const escalaGel = 1.0 - 0.11 * enc;
    gelGrupo.scale.setScalar(escalaGel);
    gelGrupo.position.x = 0.16 * enc;
    const iHaz = lim(intensidadHaz, 0, 1.5);
    matHazExt.uniforms.uOpacidad.value = 0.20 * iHaz;
    matHazInt.uniforms.uOpacidad.value = 0.20 * iHaz;
    matHazNucleoExt.uniforms.uOpacidad.value = 0.09 * iHaz;
    matHazNucleoInt.uniforms.uOpacidad.value = 0.09 * iHaz;

    capaCerca.forEach((h, i) => {
      const w = t * (0.55 + i * 0.12) + i * 2.1;
      h.m.position.set(
        h.pos[0] + inercia[0] * 0.16 + Math.sin(w) * 0.05,
        h.pos[1] + inercia[1] * 0.16 + Math.cos(w * 0.8) * 0.04,
        h.pos[2]
      );
      h.m.rotation.z = Math.sin(w * 0.5) * 0.22;
    });

    heroesMedia.forEach((h, idx) => {
      const w = t * (0.70 + idx * 0.13) + idx * 1.8;
      const fx = h.pos[0] + inercia[0] * 0.24 + Math.sin(w * 0.8) * 0.075;
      const fy = h.pos[1] + inercia[1] * 0.24 + Math.cos(w * 0.65) * 0.068;
      const fz = h.pos[2] + Math.sin(w * 0.5) * 0.035;
      h.m.position.set(fx, fy, fz);
      h.m.rotation.set(Math.sin(w * 0.4) * 0.18, Math.cos(w * 0.45) * 0.22, Math.sin(w * 0.55) * 0.28);

      // Intersección rayo óptico (pupila +X -> grumo) con la esfera retiniana trasera (-X)
      tmpDir.set(fx, fy, fz).sub(origenLuz).normalize();
      const b = 2 * origenLuz.dot(tmpDir);
      const c = origenLuz.lengthSq() - (R_INT - 0.02) ** 2;
      const disc = Math.max(0, b * b - 4 * c);
      const dist = (-b + Math.sqrt(disc)) * 0.5;
      tmpPos.copy(origenLuz).addScaledVector(tmpDir, dist).normalize();
      if (tmpPos.z > -0.14) {
        tmpPos.z = -0.14;
        tmpPos.normalize();
      }
      h.sombra.position.set(0, 0, 0);
      h.sombra.lookAt(tmpPos);
      h.sombra.material.opacity = 0.72 * lim(intensidadHaz, 0.25, 1.2);
    });

    const activos = Math.max(3, Math.round(dens * capaFondo.length));
    capaFondo.forEach((it, idx) => {
      it.m.visible = idx < activos;
      if (!it.m.visible) return;
      const w = t * (0.85 + (idx % 5) * 0.12) + it.s;
      it.m.position.set(
        it.x0 + inercia[0] * 0.12 + Math.sin(w * 0.7) * 0.04,
        it.y0 + inercia[1] * 0.12 + Math.cos(w * 0.6) * 0.04,
        it.z0
      );
    });

    matAncla.uniforms.uOpacidad.value = lim(0.16 + traccion * 0.58, 0, 0.78);
    fibrasAncla.forEach((f) => { f.visible = traccion > 0.02; });
  };

  actualizar(0);
  return { grupo, anclaRetina, actualizar };
}
