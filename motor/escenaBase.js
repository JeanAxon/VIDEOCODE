import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { PALETA } from './materiales.js';
import { instalarRayosRapidos } from './rayosRapidos.js';

instalarRayosRapidos();

export const ANCHO_BASE = 720;
export const ALTO_BASE = 1280;

/**
 * Presets de entorno y atmósfera utilizables desde cualquier beat.
 */
export const PRESETS_ENTORNO = {
  exterior_sol: {
    fondoHex: PALETA.cespedBase,
    luzSolIntensidad: 1.72,
    luzSolColor: 0xfffdf5,
    luzHemiIntensidad: 0.88,
    mostrarCesped: true,
  },
  tormenta: {
    fondoHex: 0x6f8470,
    luzSolIntensidad: 0.95,
    luzSolColor: 0xd0dced,
    luzHemiIntensidad: 0.65,
    mostrarCesped: true,
  },
  estudio_claro: {
    fondoHex: 0xe9eef2,
    luzSolIntensidad: 1.55,
    luzSolColor: 0xffffff,
    luzHemiIntensidad: 1.05,
    mostrarCesped: false,
  },
  estudio_oscuro: {
    fondoHex: 0x1a1e24,
    luzSolIntensidad: 1.65,
    luzSolColor: 0xf4f7ff,
    luzHemiIntensidad: 0.62,
    mostrarCesped: false,
  },
  maqueta_diorama: {
    fondoHex: 0xf2ede4,
    luzSolIntensidad: 1.55,
    luzSolColor: 0xfff8eb,
    luzHemiIntensidad: 1.02,
    mostrarCesped: false,
  },
  blueprint_luminoso: {
    fondoHex: 0x163a6b,
    luzSolIntensidad: 1.75,
    luzSolColor: 0xe8f4ff,
    luzHemiIntensidad: 0.78,
    mostrarCesped: false,
  },
  clay_mate: {
    fondoHex: 0xe6efe9,
    luzSolIntensidad: 1.38,
    luzSolColor: 0xfffaf2,
    luzHemiIntensidad: 1.15,
    mostrarCesped: false,
  },
  dibujado: {
    fondoHex: 0xf0e6d2,
    luzSolIntensidad: 1.25,
    luzSolColor: 0xfff4e0,
    luzHemiIntensidad: 0.95,
    mostrarCesped: false,
    // Preset para estilo "dibujado": fondo cálido, luz suave, menos contraste.
    // Combinar con desenfoque óptico suave y grano de papel para look ilustrado.
    // Nota: el kit descartó GTAO porque manchaba alrededor de los personajes;
    // si se prueba AO, revisar ese riesgo.
  },
  estudio_fintech: {
    fondoHex: 0x071022,
    luzSolIntensidad: 2.65,
    luzSolColor: 0xf4f9ff,
    luzHemiIntensidad: 1.35,
    mostrarCesped: false,
    entornoPBR: true,
    sinContornos: true,
    desenfoqueOptico: {
      activo: true,
      modoCine: true,
      zonaNitida: 2.2,
      rangoDesenfoque: 9.0,
      radioMaxPx: 6.5,
    },
  },
};

/**
 * Crea un plano de corte transversal compatible con materiales toon (`clippingPlanes`).
 * @param {THREE.Vector3|{x:number,y:number,z:number}} normalVec3 Vector normal del plano.
 * @param {number} [constante=0] Desplazamiento escalar desde el origen.
 * @returns {THREE.Plane}
 */
export function crearPlanoCorte(normalVec3, constante = 0) {
  const normal =
    normalVec3 instanceof THREE.Vector3
      ? normalVec3.clone().normalize()
      : new THREE.Vector3(normalVec3?.x ?? 0, normalVec3?.y ?? -1, normalVec3?.z ?? 0).normalize();
  return new THREE.Plane(normal, constante);
}

/**
 * Curvas de easing deterministas estándar.
 */
export const easing = {
  lineal: (x) => x,
  easeOutCubic: (x) => 1 - Math.pow(1 - x, 3),
  easeInOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  easeOutBack: (x) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  },
  easeOutBounce: (x) => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (x < 1 / d1) return n1 * x * x;
    if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
    if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
    return n1 * (x -= 2.625 / d1) * x + 0.984375;
  },
  suaveOut: (x) => 1 - Math.pow(1 - x, 3),
  reboteSuave: (x) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  },
};

/**
 * Aplica un micro-movimiento cinematográfico 100% determinista a la cámara/rig durante un beat
 * (0 ms de costo extra de render). Ideal para dar vida a planos explicativos sin distraer.
 *
 * @param {THREE.Object3D} rigCamara Rig o cámara sobre la que se aplica el desplazamiento.
 * @param {number} progreso Progreso normalizado del beat [0..1].
 * @param {object} [opciones={}]
 */
export function aplicarMicroMovimientoCamara(rigCamara, progreso, opciones = {}) {
  if (!rigCamara) return;
  const {
    posBase = { x: 0, y: 0, z: 0 },
    rotBase = { x: 0, y: 0, z: 0 },
    paneoX = 0.14,
    respiroY = 0.05,
    dollyZ = -0.18,
    giroY = 0.035,
    curva = easing.easeInOutCubic,
  } = opciones;

  const p = Math.max(0, Math.min(1, Number(progreso) || 0));
  const f = curva(p);
  const onda = Math.sin(p * Math.PI);

  rigCamara.position.set(
    (posBase.x ?? 0) + mezclar(-paneoX * 0.5, paneoX * 0.5, f),
    (posBase.y ?? 0) + respiroY * onda,
    (posBase.z ?? 0) + mezclar(0, dollyZ, f)
  );
  rigCamara.rotation.set(
    rotBase.x ?? 0,
    (rotBase.y ?? 0) + mezclar(-giroY * 0.5, giroY * 0.5, f),
    rotBase.z ?? 0
  );
}

/**
 * Progreso normalizado [0, 1] dentro de un intervalo [inicio, fin].
 */
export function progresoTramo(t, inicio, fin, curva = easing.lineal) {
  if (fin <= inicio) return t >= fin ? 1 : 0;
  const crudo = Math.max(0, Math.min(1, (t - inicio) / (fin - inicio)));
  return curva(crudo);
}

/**
 * Interpolación lineal escalar.
 */
export function mezclar(a, b, f) {
  return a + (b - a) * f;
}

/**
 * Recorre el grafo de `escena.children` (podando subárboles con `visible === false`)
 * y devuelve `true` en cuanto encuentra algún objeto renderizable visible
 * (`Mesh`, `Line`, `Points` o `Sprite`). Permite detectar escenas 2D puras sin 3D.
 * @param {THREE.Object3D|object|null|undefined} escena
 * @returns {boolean}
 */
export function escenaTieneObjetosVisibles(escena) {
  if (!escena || escena.visible === false || !Array.isArray(escena.children)) {
    return false;
  }
  const pila = [];
  for (let i = escena.children.length - 1; i >= 0; i -= 1) {
    pila.push(escena.children[i]);
  }
  while (pila.length > 0) {
    const obj = pila.pop();
    if (!obj || obj.visible === false) continue;
    if (obj.isMesh || obj.isLine || obj.isPoints || obj.isSprite) {
      return true;
    }
    if (Array.isArray(obj.children) && obj.children.length > 0) {
      for (let i = obj.children.length - 1; i >= 0; i -= 1) {
        pila.push(obj.children[i]);
      }
    }
  }
  return false;
}

function obtenerClaveFondoVacio(fondo) {
  if (fondo && fondo.isColor && typeof fondo.getHexString === 'function') {
    return fondo.getHexString();
  }
  if (fondo === null || fondo === undefined) {
    return 'null';
  }
  return null;
}

/**
 * Shader de contornos negros estilo tinta por profundidad + normales.
 * Opera después de OutputPass (en sRGB) para mantener el color #141414 exacto.
 */
const ShaderContornos = {
  uniforms: {
    tDiffuse: { value: null },
    tNormales: { value: null },
    tProfundidad: { value: null },
    uResolucion: { value: new THREE.Vector2(ANCHO_BASE, ALTO_BASE) },
    uGrosor: { value: 1.35 },
    uUmbralProfundidad: { value: 0.012 },
    uUmbralNormal: { value: 0.35 },
    uColorContorno: { value: new THREE.Color(PALETA.contorno) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D tNormales;
    uniform sampler2D tProfundidad;
    uniform vec2 uResolucion;
    uniform float uGrosor;
    uniform float uUmbralProfundidad;
    uniform float uUmbralNormal;
    uniform vec3 uColorContorno;

    varying vec2 vUv;

    void main() {
      vec4 colorBase = texture2D(tDiffuse, vUv);
      vec2 paso = uGrosor / uResolucion;

      vec2 uvIzq = vUv + vec2(-paso.x, 0.0);
      vec2 uvDer = vUv + vec2( paso.x, 0.0);
      vec2 uvArr = vUv + vec2(0.0,  paso.y);
      vec2 uvAba = vUv + vec2(0.0, -paso.y);

      float dC   = texture2D(tProfundidad, vUv).r;
      float dIzq = texture2D(tProfundidad, uvIzq).r;
      float dDer = texture2D(tProfundidad, uvDer).r;
      float dArr = texture2D(tProfundidad, uvArr).r;
      float dAba = texture2D(tProfundidad, uvAba).r;

      // Detección de silueta externa (salto contra fondo vacío d == 1.0)
      float ocupadoC = step(dC, 0.9999);
      float bordeSilueta =
        abs(ocupadoC - step(dIzq, 0.9999)) +
        abs(ocupadoC - step(dDer, 0.9999)) +
        abs(ocupadoC - step(dArr, 0.9999)) +
        abs(ocupadoC - step(dAba, 0.9999));

      // Detección de saltos de profundidad internos (solapamientos)
      float gradProf =
        abs(dC - dIzq) + abs(dC - dDer) + abs(dC - dArr) + abs(dC - dAba);
      float bordeProf = smoothstep(uUmbralProfundidad, uUmbralProfundidad * 2.2, gradProf);

      // Detección de cambios bruscos de normal (aristas internas / perforaciones)
      vec3 nC   = texture2D(tNormales, vUv).rgb;
      vec3 nIzq = texture2D(tNormales, uvIzq).rgb;
      vec3 nDer = texture2D(tNormales, uvDer).rgb;
      vec3 nArr = texture2D(tNormales, uvArr).rgb;
      vec3 nAba = texture2D(tNormales, uvAba).rgb;

      float gradNorm =
        length(nC - nIzq) + length(nC - nDer) + length(nC - nArr) + length(nC - nAba);
      float bordeNorm = smoothstep(uUmbralNormal, uUmbralNormal * 1.8, gradNorm) * ocupadoC;

      float factorBorde = clamp(max(max(bordeSilueta, bordeProf), bordeNorm), 0.0, 1.0);
      vec3 colorFinal = mix(colorBase.rgb, uColorContorno, factorBorde);

      gl_FragColor = vec4(colorFinal, colorBase.a);
    }
  `,
};

/**
 * Shader de desenfoque óptico de profundidad de campo (Depth of Field / Bokeh determinista
 * en espiral de ángulo áureo de 32 muestras) + bloom selectivo, viñeta óptica y grano fílmico opcionales.
 * Mantiene el sujeto enfocado 100% nítido y desenfoca suavemente el fondo lejano y el primer plano fuera de foco.
 */
const ShaderDesenfoqueOptico = {
  uniforms: {
    tDiffuse: { value: null },
    tProfundidadCompleta: { value: null },
    uResolucion: { value: new THREE.Vector2(ANCHO_BASE, ALTO_BASE) },
    uActivo: { value: 0.0 },
    uEsPerspectiva: { value: 0.0 },
    uCerca: { value: 0.2 },
    uLejos: { value: 160.0 },
    uDistanciaFoco: { value: 8.5 },
    uZonaNitida: { value: 2.6 },
    uRangoDesenfoque: { value: 10.0 },
    uRadioMaxPx: { value: 5.5 },
    uBloomIntensidad: { value: 0.0 },
    uVinetaIntensidad: { value: 0.0 },
    uGranoIntensidad: { value: 0.0 },
    uTiempo: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D tProfundidadCompleta;
    uniform vec2 uResolucion;
    uniform float uActivo;
    uniform float uEsPerspectiva;
    uniform float uCerca;
    uniform float uLejos;
    uniform float uDistanciaFoco;
    uniform float uZonaNitida;
    uniform float uRangoDesenfoque;
    uniform float uRadioMaxPx;
    uniform float uBloomIntensidad;
    uniform float uVinetaIntensidad;
    uniform float uGranoIntensidad;
    uniform float uTiempo;

    varying vec2 vUv;

    float hashOptico(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float linealizar(float d) {
      if (uEsPerspectiva > 0.5) {
        float zNdc = d * 2.0 - 1.0;
        return (2.0 * uCerca * uLejos) / (uLejos + uCerca - zNdc * (uLejos - uCerca));
      }
      return mix(uCerca, uLejos, d);
    }

    float calcularCoc(float zLin) {
      // Solo desenfocamos suavemente lo que está detrás (fondo) o muy pegado delante de la lente
      float delta = abs(zLin - uDistanciaFoco);
      float coc = clamp((delta - uZonaNitida) / max(0.001, uRangoDesenfoque), 0.0, 1.0);
      return coc * coc;
    }

    void main() {
      vec4 centro = texture2D(tDiffuse, vUv);
      bool sinEfectos =
        uActivo < 0.5 &&
        uBloomIntensidad < 0.001 &&
        uVinetaIntensidad < 0.001 &&
        uGranoIntensidad < 0.001;
      if (sinEfectos) {
        gl_FragColor = centro;
        return;
      }

      vec3 rgb = centro.rgb;

      // 1. Bokeh óptico en espiral de ángulo áureo (32 muestras deterministas)
      if (uActivo > 0.5) {
        float dCentro = texture2D(tProfundidadCompleta, vUv).r;
        float zCentro = dCentro >= 0.9999 ? uLejos : linealizar(dCentro);
        float cocCentro = calcularCoc(zCentro);
        float radioPx = cocCentro * uRadioMaxPx;

        if (radioPx > 0.35) {
          vec3 acum = centro.rgb;
          float pesoTotal = 1.0;
          float giro = hashOptico(floor(gl_FragCoord.xy)) * 0.63;

          for (int i = 0; i < 32; i++) {
            float j = float(i) + 0.5;
            float ang = j * 2.3999632 + giro;
            float dist = radioPx * sqrt(j / 32.0);
            vec2 uvM = clamp(vUv + (dist * vec2(cos(ang), sin(ang))) / uResolucion, vec2(0.001), vec2(0.999));
            float dM = texture2D(tProfundidadCompleta, uvM).r;
            float zM = dM >= 0.9999 ? uLejos : linealizar(dM);
            // Evitar que el sujeto nítido sangre hacia el fondo desenfocado
            float puerta = smoothstep(uDistanciaFoco - uZonaNitida * 0.6, uDistanciaFoco + uZonaNitida * 0.9, zM);
            puerta = mix(puerta, 1.0, step(zCentro, uDistanciaFoco));
            vec3 muestra = texture2D(tDiffuse, uvM).rgb;
            float brilloM = max(muestra.r, max(muestra.g, muestra.b));
            float peso = puerta * (0.925 + 0.51 * smoothstep(0.68, 1.0, brilloM));
            acum += muestra * peso;
            pesoTotal += peso;
          }

          rgb = mix(centro.rgb, acum / pesoTotal, smoothstep(0.35, 1.25, radioPx));
        }
      }

      // 2. Halo/bloom selectivo en altas luces (8 muestras en anillo doble)
      if (uBloomIntensidad > 0.001) {
        vec3 halo = vec3(0.0);
        float escalaRes = uResolucion.y / 1080.0;
        for (int j = 0; j < 8; j++) {
          float ang = 6.2831853 * float(j) / 8.0;
          vec2 dir = vec2(cos(ang), sin(ang)) * escalaRes / uResolucion;
          vec3 m1 = texture2D(tDiffuse, clamp(vUv + dir * 6.0, vec2(0.001), vec2(0.999))).rgb;
          vec3 m2 = texture2D(tDiffuse, clamp(vUv + dir * 18.0, vec2(0.001), vec2(0.999))).rgb;
          float lum1 = dot(m1, vec3(0.245, 0.68, 0.075));
          float lum2 = dot(m2, vec3(0.245, 0.68, 0.075));
          halo += m1 * smoothstep(0.64, 1.0, lum1) * 0.075;
          halo += m2 * smoothstep(0.68, 1.0, lum2) * 0.05;
        }
        float lumBase = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
        rgb += halo * uBloomIntensidad * (1.0 - smoothstep(0.45, 0.98, lumBase)) * (1.0 - rgb * 0.48);
      }

      // 3. Viñeta óptica suave
      if (uVinetaIntensidad > 0.001) {
        vec2 p = vUv - 0.5;
        float d2 = dot(p, p);
        rgb *= (1.0 + 0.02 * uVinetaIntensidad - 0.22 * uVinetaIntensidad * d2);
      }

      // 4. Micro-grano fílmico determinista
      if (uGranoIntensidad > 0.001) {
        float g = hashOptico(gl_FragCoord.xy + fract(uTiempo * 9.0) * 53.0) - 0.5;
        rgb += g * uGranoIntensidad;
      }

      gl_FragColor = vec4(clamp(rgb, 0.0, 1.0), centro.a);
    }
  `,
};

/**
 * Inicializa la escena base cel-shaded 720x1280 con cámara ortográfica o perspectiva,
 * luces duras, post-procesado de contornos negros, desenfoque óptico (DoF) y control determinista por frame.
 * @param {object} [opciones={}]
 */
export function crearEscenaBase(opciones = {}) {
  const {
    contenedor = typeof document !== 'undefined' ? document.getElementById('app') || document.body : null,
    ancho = ANCHO_BASE,
    alto = ALTO_BASE,
    colorFondo = PALETA.cespedBase,
    frustumAltura = 10,
    grosorContorno = 1.35,
    tipoCamara = 'ortografica',
    fov = 34,
    desenfoqueOptico = null,
    solo2d = false,
  } = opciones;

  // Escena
  const escena = new THREE.Scene();
  escena.background = new THREE.Color(colorFondo);

  // Cámara 9:16 (ortográfica por defecto para retrocompatibilidad, o perspectiva cinematográfica)
  const aspecto = ancho / alto;
  const esPerspectiva = tipoCamara === 'perspectiva';
  const mitadAlto = frustumAltura / 2;
  const mitadAncho = mitadAlto * aspecto;
  const camara = esPerspectiva
    ? new THREE.PerspectiveCamera(fov, aspecto, 0.2, 160)
    : new THREE.OrthographicCamera(
        -mitadAncho,
        mitadAncho,
        mitadAlto,
        -mitadAlto,
        0.1,
        120
      );

  // Rig de cámara con interpolación determinista y encuadre centro-bajo (40%–72% en 9:16)
  const rigCamara = {
    posicion: new THREE.Vector3(10, 10.5, 10),
    objetivo: new THREE.Vector3(0, 1.15, 0),
    zoom: 1.02,
    aplicar() {
      camara.position.copy(this.posicion);
      camara.lookAt(this.objetivo);
      camara.zoom = this.zoom;
      camara.updateProjectionMatrix();
      camara.updateMatrixWorld(true);
    },
    /**
     * Oscilación casi imperceptible y 100% determinista en función de t
     * para dar micro-vida a la cámara sin sensación de foto fija.
     * @param {number} t Tiempo global en segundos.
     * @param {number} [intensidad=1.0] Multiplicador de amplitud.
     */
    derivaSutil(t, intensidad = 1.0) {
      const dx = Math.sin(t * 1.15) * 0.065 * intensidad;
      const dy = Math.cos(t * 0.85) * 0.045 * intensidad;
      const dz = Math.sin(t * 0.72 + 1.1) * 0.055 * intensidad;
      const dZoom = Math.sin(t * 0.95) * 0.008 * intensidad;

      camara.position.set(
        this.posicion.x + dx,
        this.posicion.y + dy,
        this.posicion.z + dz
      );
      camara.lookAt(this.objetivo);
      camara.zoom = this.zoom + dZoom;
      camara.updateProjectionMatrix();
      camara.updateMatrixWorld(true);
    },
    /**
     * Interpola suavemente entre dos estados de cámara.
     */
    interpolar(estadoA, estadoB, factor) {
      this.posicion.lerpVectors(estadoA.posicion, estadoB.posicion, factor);
      this.objetivo.lerpVectors(estadoA.objetivo, estadoB.objetivo, factor);
      this.zoom = mezclar(estadoA.zoom, estadoB.zoom, factor);
      this.aplicar();
    },
  };
  rigCamara.aplicar();

  // Iluminación cel-shaded con sombras duras y contraste de volumen marcado
  const luzHemisferica = new THREE.HemisphereLight(0xf5faff, 0x86b358, 0.88);
  escena.add(luzHemisferica);

  const luzSol = new THREE.DirectionalLight(0xfffdf5, 1.72);
  luzSol.position.set(10, 14, 9);
  luzSol.castShadow = true;
  luzSol.shadow.mapSize.width = 2048;
  luzSol.shadow.mapSize.height = 2048;
  luzSol.shadow.camera.near = 1;
  luzSol.shadow.camera.far = 45;
  const radioSombra = 7.5;
  luzSol.shadow.camera.left = -radioSombra;
  luzSol.shadow.camera.right = radioSombra;
  luzSol.shadow.camera.top = radioSombra;
  luzSol.shadow.camera.bottom = -radioSombra;
  luzSol.shadow.bias = -0.0003;
  luzSol.shadow.normalBias = 0.008;
  luzSol.shadow.radius = 0.6; // Sombra muy nítida sobre vigas y césped
  escena.add(luzSol);
  escena.add(luzSol.target);

  // Modo ultraligero solo 2D: sin contexto WebGLRenderer, EffectComposer ni WebGLRenderTarget.
  if (solo2d) {
    const colorInicialCss = `#${escena.background.getHexString()}`;
    const domElement =
      typeof document !== 'undefined'
        ? document.createElement('div')
        : { id: 'lienzo-3d', style: {} };
    domElement.id = 'lienzo-3d';
    domElement.style.display = 'block';
    domElement.style.width = `${ancho}px`;
    domElement.style.height = `${alto}px`;
    domElement.style.background = colorInicialCss;
    if (contenedor && typeof contenedor.appendChild === 'function') {
      contenedor.appendChild(domElement);
    }

    let ultimoFondoCss = colorInicialCss;
    function sincronizarFondoSolo2d() {
      const colorCss =
        escena.background?.isColor && typeof escena.background.getHexString === 'function'
          ? `#${escena.background.getHexString()}`
          : 'transparent';
      if (colorCss !== ultimoFondoCss) {
        ultimoFondoCss = colorCss;
        if (domElement?.style) {
          domElement.style.background = colorCss;
        }
      }
    }

    const renderizadorSolo2d = {
      domElement,
      solo2d: true,
      setPixelRatio() {},
      setSize(w, h) {
        if (domElement?.style) {
          if (Number.isFinite(Number(w))) domElement.style.width = `${w}px`;
          if (Number.isFinite(Number(h))) domElement.style.height = `${h}px`;
        }
      },
      render() {
        sincronizarFondoSolo2d();
      },
      dispose() {},
    };

    const compositorSolo2d = {
      renderToScreen: true,
      setPixelRatio() {},
      setSize() {},
      render() {
        sincronizarFondoSolo2d();
      },
    };

    const paseContornosSolo2d = {
      enabled: false,
      uniforms: {
        uResolucion: { value: new THREE.Vector2(ancho, alto) },
        uGrosor: { value: 0 },
      },
    };

    const paseDesenfoqueSolo2d = {
      enabled: false,
      uniforms: {
        uResolucion: { value: new THREE.Vector2(ancho, alto) },
        uActivo: { value: 0.0 },
        uBloomIntensidad: { value: 0.0 },
        uVinetaIntensidad: { value: 0.0 },
        uGranoIntensidad: { value: 0.0 },
        uTiempo: { value: 0.0 },
      },
    };

    function renderizarSolo2d() {
      sincronizarFondoSolo2d();
    }

    let callbackActualizarSolo2d = null;
    function registrarBucleSolo2d(fnActualizar, opcionesBucle = {}) {
      const { diferirListo = false } = opcionesBucle || {};
      callbackActualizarSolo2d = fnActualizar;

      if (typeof window !== 'undefined') {
        window.irAFrame = (frame, fps = 30) => {
          const t = frame / fps;
          paseDesenfoqueSolo2d.uniforms.uTiempo.value = t;
          if (callbackActualizarSolo2d) {
            callbackActualizarSolo2d(t, frame, fps);
          }
          renderizarSolo2d();
        };
      }

      if (diferirListo) {
        if (typeof window !== 'undefined') {
          window.__VIDEOCODE_LISTO__ = false;
        }
        return;
      }

      const omitirFrameInicial =
        typeof window !== 'undefined' && window.__VIDEOCODE_OMITIR_FRAME_INICIAL__ === true;
      if (!omitirFrameInicial && typeof window !== 'undefined' && typeof window.irAFrame === 'function') {
        window.irAFrame(0, 30);
      }
      if (typeof window !== 'undefined') {
        window.__VIDEOCODE_LISTO__ = true;
      }
    }

    function configurarEntornoSolo2d(config = {}) {
      const entrada = typeof config === 'string' ? { preset: config } : config || {};
      const basePreset =
        entrada.preset && PRESETS_ENTORNO[entrada.preset]
          ? PRESETS_ENTORNO[entrada.preset]
          : {};
      const cfg = { ...basePreset, ...entrada };

      if (cfg.fondoHex !== undefined) {
        escena.background = new THREE.Color(cfg.fondoHex);
        sincronizarFondoSolo2d();
      }
      if (cfg.luzSolIntensidad !== undefined) {
        luzSol.intensity = cfg.luzSolIntensidad;
      }
      if (cfg.luzSolColor !== undefined) {
        luzSol.color.set(cfg.luzSolColor);
      }
      if (cfg.luzHemiIntensidad !== undefined) {
        luzHemisferica.intensity = cfg.luzHemiIntensidad;
      }
      if (cfg.mostrarCesped !== undefined) {
        const cespedObj = escena.getObjectByName('grupo_cesped');
        if (cespedObj) {
          cespedObj.visible = Boolean(cfg.mostrarCesped);
        }
      }
      if (cfg.niebla !== undefined) {
        if (!cfg.niebla) {
          escena.fog = null;
        } else {
          const colorNiebla = cfg.niebla.colorHex ?? cfg.fondoHex ?? PALETA.cielo;
          escena.fog = new THREE.Fog(colorNiebla, cfg.niebla.cerca ?? 14, cfg.niebla.lejos ?? 42);
        }
      }
    }

    return {
      escena,
      camara,
      rigCamara,
      renderizador: renderizadorSolo2d,
      compositor: compositorSolo2d,
      luzSol,
      luzHemisferica,
      paseContornos: paseContornosSolo2d,
      paseDesenfoque: paseDesenfoqueSolo2d,
      ancho,
      alto,
      solo2d: true,
      configurarEntorno: configurarEntornoSolo2d,
      configurarEntornoPBR() {},
      configurarDesenfoqueOptico() {},
      configurarMotionBlur() {},
      crearPlanoCorte,
      renderizar: renderizarSolo2d,
      registrarBucle: registrarBucleSolo2d,
    };
  }

  // Renderizador WebGL determinista
  const renderizador = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderizador.setPixelRatio(1);
  renderizador.setSize(ancho, alto, false);
  renderizador.outputColorSpace = THREE.SRGBColorSpace;
  renderizador.toneMapping = THREE.NoToneMapping;
  renderizador.localClippingEnabled = true;
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFShadowMap;

  renderizador.domElement.id = 'lienzo-3d';
  renderizador.domElement.style.display = 'block';
  renderizador.domElement.style.width = `${ancho}px`;
  renderizador.domElement.style.height = `${alto}px`;
  if (contenedor && typeof contenedor.appendChild === 'function') {
    contenedor.appendChild(renderizador.domElement);
  }

  // Render target auxiliar para normales + profundidad (para shader de contornos)
  const texturaProfundidad = new THREE.DepthTexture(ancho, alto);
  texturaProfundidad.type = THREE.UnsignedIntType;
  texturaProfundidad.minFilter = THREE.NearestFilter;
  texturaProfundidad.magFilter = THREE.NearestFilter;

  const targetContornos = new THREE.WebGLRenderTarget(ancho, alto, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthTexture: texturaProfundidad,
  });

  // Render target de profundidad completa (incluye suelo, colinas, árboles y nubes para DoF óptico)
  const texturaProfundidadCompleta = new THREE.DepthTexture(ancho, alto);
  texturaProfundidadCompleta.type = THREE.UnsignedIntType;
  texturaProfundidadCompleta.minFilter = THREE.NearestFilter;
  texturaProfundidadCompleta.magFilter = THREE.NearestFilter;

  const targetProfundidadCompleta = new THREE.WebGLRenderTarget(ancho, alto, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthTexture: texturaProfundidadCompleta,
  });

  const materialNormal = new THREE.MeshNormalMaterial();

  // Compositor de post-procesado con MSAA 4x en WebGL 2 (evita bordes escalonados/pixelados)
  const esWebGL2 = Boolean(renderizador.capabilities?.isWebGL2);
  const targetCompositor = new THREE.WebGLRenderTarget(ancho, alto, {
    samples: esWebGL2 ? 4 : 0,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
  });
  const compositor = new EffectComposer(renderizador, targetCompositor);
  compositor.setPixelRatio(1);
  compositor.setSize(ancho, alto);

  const paseEscena = new RenderPass(escena, camara);
  compositor.addPass(paseEscena);

  const paseSalida = new OutputPass();
  compositor.addPass(paseSalida);

  const paseContornos = new ShaderPass(ShaderContornos);
  paseContornos.uniforms.tNormales.value = targetContornos.texture;
  paseContornos.uniforms.tProfundidad.value = texturaProfundidad;
  paseContornos.uniforms.uResolucion.value.set(ancho, alto);
  paseContornos.uniforms.uGrosor.value = grosorContorno;
  compositor.addPass(paseContornos);

  const paseDesenfoque = new ShaderPass(ShaderDesenfoqueOptico);
  paseDesenfoque.uniforms.tProfundidadCompleta.value = texturaProfundidadCompleta;
  paseDesenfoque.uniforms.uResolucion.value.set(ancho, alto);
  paseDesenfoque.uniforms.uEsPerspectiva.value = esPerspectiva ? 1.0 : 0.0;
  paseDesenfoque.uniforms.uCerca.value = camara.near;
  paseDesenfoque.uniforms.uLejos.value = camara.far;
  compositor.addPass(paseDesenfoque);

  let dofAutoFoco = true;
  let configMotionBlur = { submuestras: 1, obturador: 0.54 };
  let recursosAcumulacion = null;

  function asegurarRecursosAcumulacion() {
    if (recursosAcumulacion) return recursosAcumulacion;
    const soportaFloat = renderizador.extensions.has('EXT_color_buffer_float');
    const targetAcum = new THREE.WebGLRenderTarget(ancho, alto, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: soportaFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
    });
    const camaraOrto = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometriaPlano = new THREE.PlaneGeometry(2, 2);

    const materialAcum = new THREE.ShaderMaterial({
      uniforms: {
        tEntrada: { value: null },
        uPeso: { value: 1.0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tEntrada;
        uniform float uPeso;
        varying vec2 vUv;
        void main() {
          vec4 c = texture2D(tEntrada, vUv);
          gl_FragColor = vec4(c.rgb * uPeso, c.a * uPeso);
        }
      `,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    });
    const escenaAcum = new THREE.Scene();
    escenaAcum.add(new THREE.Mesh(geometriaPlano, materialAcum));

    const materialCopia = new THREE.ShaderMaterial({
      uniforms: { tEntrada: { value: targetAcum.texture } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tEntrada;
        varying vec2 vUv;
        void main() { gl_FragColor = vec4(clamp(texture2D(tEntrada, vUv).rgb, 0.0, 1.0), 1.0); }
      `,
      depthTest: false,
      depthWrite: false,
    });
    const escenaCopia = new THREE.Scene();
    escenaCopia.add(new THREE.Mesh(geometriaPlano, materialCopia));

    recursosAcumulacion = { targetAcum, camaraOrto, materialAcum, escenaAcum, escenaCopia };
    return recursosAcumulacion;
  }

  function configurarMotionBlur(cfg = {}) {
    if (!cfg || typeof cfg !== 'object') return;
    if (cfg.submuestras !== undefined) {
      const n = Math.max(1, Math.min(16, Math.round(Number(cfg.submuestras) || 1)));
      configMotionBlur.submuestras = n;
    }
    if (cfg.obturador !== undefined) {
      const o = Math.max(0.05, Math.min(1.0, Number(cfg.obturador) || 0.54));
      configMotionBlur.obturador = o;
    }
  }

  function configurarDesenfoqueOptico(cfg = {}) {
    if (!cfg) return;
    if (cfg.modoCine) {
      if (cfg.bloomIntensidad === undefined) paseDesenfoque.uniforms.uBloomIntensidad.value = 0.28;
      if (cfg.vinetaIntensidad === undefined) paseDesenfoque.uniforms.uVinetaIntensidad.value = 0.75;
      if (cfg.granoIntensidad === undefined) paseDesenfoque.uniforms.uGranoIntensidad.value = 0.011;
    }
    if (cfg.activo !== undefined) paseDesenfoque.uniforms.uActivo.value = cfg.activo ? 1.0 : 0.0;
    if (cfg.autoFoco !== undefined) dofAutoFoco = Boolean(cfg.autoFoco);
    if (cfg.distanciaFoco !== undefined) paseDesenfoque.uniforms.uDistanciaFoco.value = cfg.distanciaFoco;
    if (cfg.zonaNitida !== undefined) paseDesenfoque.uniforms.uZonaNitida.value = cfg.zonaNitida;
    if (cfg.rangoDesenfoque !== undefined) paseDesenfoque.uniforms.uRangoDesenfoque.value = cfg.rangoDesenfoque;
    if (cfg.radioMaxPx !== undefined) paseDesenfoque.uniforms.uRadioMaxPx.value = cfg.radioMaxPx;
    if (cfg.bloomIntensidad !== undefined) paseDesenfoque.uniforms.uBloomIntensidad.value = Math.max(0, Number(cfg.bloomIntensidad) || 0);
    if (cfg.vinetaIntensidad !== undefined) paseDesenfoque.uniforms.uVinetaIntensidad.value = Math.max(0, Number(cfg.vinetaIntensidad) || 0);
    if (cfg.granoIntensidad !== undefined) paseDesenfoque.uniforms.uGranoIntensidad.value = Math.max(0, Number(cfg.granoIntensidad) || 0);
  }

  if (desenfoqueOptico) {
    configurarDesenfoqueOptico(desenfoqueOptico);
  }

  let ultimoFondoVacioPintado = null;

  /**
   * Renderiza el pase de normales/profundidad excluyendo objetos marcados con `sinContorno`
   * (como el césped o las líneas EdgesGeometry), opcionalmente captura profundidad completa
   * para el desenfoque óptico (DoF) y luego ejecuta el compositor principal.
   * En escenas 2D puras (sin objetos 3D visibles ni post-proceso WebGL), omite los pases
   * WebGL/MSAA redundantes conservando exactitud bit-a-bit del fondo sólido.
   */
  function renderizar() {
    const tiene3D = escenaTieneObjetosVisibles(escena);
    const tienePostWebGL =
      paseDesenfoque.uniforms.uActivo.value > 0.5 ||
      paseDesenfoque.uniforms.uBloomIntensidad.value > 0.0001 ||
      paseDesenfoque.uniforms.uGranoIntensidad.value > 0.0001 ||
      paseDesenfoque.uniforms.uVinetaIntensidad.value > 0.0001;

    if (!tiene3D && !tienePostWebGL) {
      const claveFondo = obtenerClaveFondoVacio(escena.background);
      if (
        compositor.renderToScreen &&
        claveFondo !== null &&
        claveFondo === ultimoFondoVacioPintado
      ) {
        return;
      }

      // Pintar una sola vez el color sólido exacto a través de OutputPass sin sombras ni contornos.
      const sombrasVacio = renderizador.shadowMap;
      const sombrasVacioPrev = [sombrasVacio.autoUpdate, sombrasVacio.needsUpdate];
      const contornosVacioPrev = paseContornos.enabled;
      const desenfoqueVacioPrev = paseDesenfoque.enabled;

      sombrasVacio.autoUpdate = false;
      sombrasVacio.needsUpdate = false;
      paseContornos.enabled = false;
      paseDesenfoque.enabled = false;

      try {
        compositor.render();
      } finally {
        [sombrasVacio.autoUpdate, sombrasVacio.needsUpdate] = sombrasVacioPrev;
        paseContornos.enabled = contornosVacioPrev;
        paseDesenfoque.enabled = desenfoqueVacioPrev;
      }

      ultimoFondoVacioPintado = compositor.renderToScreen ? claveFondo : null;
      return;
    }

    ultimoFondoVacioPintado = null;

    // Seguir suavemente al objetivo de cámara con el frustum de sombras del sol en mundos amplios
    luzSol.position.set(rigCamara.objetivo.x + 10, 14, rigCamara.objetivo.z + 9);
    luzSol.target.position.set(rigCamara.objetivo.x, 0, rigCamara.objetivo.z);
    luzSol.target.updateMatrixWorld();

    const fondoOriginal = escena.background;
    const nieblaOriginal = escena.fog;
    const colorLimpiezaPrev = new THREE.Color();
    renderizador.getClearColor(colorLimpiezaPrev);
    const alphaLimpiezaPrev = renderizador.getClearAlpha();

    // Los pases de normales no usan sombras: se calculan una sola vez, en el pase de color.
    const sombras = renderizador.shadowMap;
    const sombrasPrev = [sombras.autoUpdate, sombras.needsUpdate];
    sombras.autoUpdate = false;
    sombras.needsUpdate = false;

    // 1. Pase de profundidad completa si el desenfoque óptico (DoF) está activo
    if (paseDesenfoque.uniforms.uActivo.value > 0.5) {
      if (dofAutoFoco) {
        paseDesenfoque.uniforms.uDistanciaFoco.value = camara.position.distanceTo(rigCamara.objetivo);
      }
      escena.background = null;
      escena.fog = null;
      escena.overrideMaterial = materialNormal;
      renderizador.setRenderTarget(targetProfundidadCompleta);
      renderizador.setClearColor(0x000000, 0);
      renderizador.clear(true, true, false);
      renderizador.render(escena, camara);
    }

    // 2. Pase de normales/profundidad excluyendo objetos `sinContorno` para los contornos negros.
    // Con grosor 0 no se vería nada: se ahorra dibujar toda la escena otra vez.
    const ocultados = [];
    const contornosPedidos = paseContornos.enabled;
    paseContornos.enabled = contornosPedidos && paseContornos.uniforms.uGrosor.value > 0;
    if (paseContornos.enabled) {
      escena.traverse((obj) => {
        if (obj.userData && obj.userData.sinContorno && obj.visible) {
          obj.visible = false;
          ocultados.push(obj);
        }
      });

      escena.background = null;
      escena.fog = null;
      escena.overrideMaterial = materialNormal;

      renderizador.setRenderTarget(targetContornos);
      renderizador.setClearColor(0x000000, 0);
      renderizador.clear(true, true, false);
      renderizador.render(escena, camara);
    }

    // Restaurar estado para el pase de color
    [sombras.autoUpdate, sombras.needsUpdate] = sombrasPrev;
    renderizador.setRenderTarget(null);
    renderizador.setClearColor(colorLimpiezaPrev, alphaLimpiezaPrev);
    escena.overrideMaterial = null;
    escena.background = fondoOriginal;
    escena.fog = nieblaOriginal;
    for (const obj of ocultados) {
      obj.visible = true;
    }

    compositor.render();
    paseContornos.enabled = contornosPedidos;
  }

  let callbackActualizar = null;

  /**
   * Registra la función determinista `actualizar(t)` y expone `window.irAFrame(frame, fps)`.
   * @param {(t: number, frame: number, fps: number) => void} fnActualizar
   * @param {{ diferirListo?: boolean }} [opcionesBucle={}]
   */
  function registrarBucle(fnActualizar, opcionesBucle = {}) {
    const { diferirListo = false } = opcionesBucle || {};
    callbackActualizar = fnActualizar;
    if (typeof window !== 'undefined') window.__VIDEOCODE_ESCENA__ = { escena, camara }; // para motor/marcaEnObjetos.js

    window.irAFrame = (frame, fps = 30) => {
      const cfgGlobal =
        typeof window !== 'undefined' && window.__VIDEOCODE_MOTION_BLUR__
          ? window.__VIDEOCODE_MOTION_BLUR__
          : null;
      const submuestras = Math.max(
        1,
        Math.min(16, Math.round(Number(cfgGlobal?.submuestras ?? configMotionBlur.submuestras) || 1))
      );
      const obturador = Math.max(
        0.05,
        Math.min(1.0, Number(cfgGlobal?.obturador ?? configMotionBlur.obturador) || 0.54)
      );

      if (submuestras <= 1) {
        const t = frame / fps;
        paseDesenfoque.uniforms.uTiempo.value = t;
        if (callbackActualizar) {
          callbackActualizar(t, frame, fps);
        }
        renderizar();
        return;
      }

      // Acumulación temporal determinista (Motion Blur real por ángulo de obturador)
      const rec = asegurarRecursosAcumulacion();
      const autoClearPrev = renderizador.autoClear;
      const compositorToScreenPrev = compositor.renderToScreen;
      compositor.renderToScreen = false;
      rec.materialAcum.uniforms.uPeso.value = 1.0 / submuestras;

      try {
        for (let k = 0; k < submuestras; k++) {
          const desplazamiento = ((k + 0.5) / submuestras - 0.5) * obturador;
          const frameSub = Math.max(0, frame + desplazamiento);
          const tSub = frameSub / fps;
          paseDesenfoque.uniforms.uTiempo.value = tSub;
          if (callbackActualizar) {
            callbackActualizar(tSub, frameSub, fps);
          }
          renderizar();

          rec.materialAcum.uniforms.tEntrada.value = compositor.readBuffer.texture;
          renderizador.setRenderTarget(rec.targetAcum);
          renderizador.autoClear = false;
          if (k === 0) {
            renderizador.setClearColor(0x000000, 0);
            renderizador.clear(true, false, false);
          }
          renderizador.render(rec.escenaAcum, rec.camaraOrto);
        }

        renderizador.setRenderTarget(null);
        renderizador.clear(true, false, false);
        renderizador.render(rec.escenaCopia, rec.camaraOrto);
      } finally {
        compositor.renderToScreen = compositorToScreenPrev;
        renderizador.autoClear = autoClearPrev;
      }
    };

    if (diferirListo) {
      if (typeof window !== 'undefined') {
        window.__VIDEOCODE_LISTO__ = false;
      }
      return;
    }

    const omitirFrameInicial =
      typeof window !== 'undefined' && window.__VIDEOCODE_OMITIR_FRAME_INICIAL__ === true;
    if (!omitirFrameInicial && typeof window !== 'undefined' && typeof window.irAFrame === 'function') {
      // Estado inicial en t = 0
      window.irAFrame(0, 30);
    }
    if (typeof window !== 'undefined') {
      window.__VIDEOCODE_LISTO__ = true;
    }
  }

  let envMapPBRCache = null;

  /**
   * Genera un mapa de entorno PBR procedural de estudio (softbox superior + paneles cian/coral)
   * mediante `THREE.PMREMGenerator` (0 archivos HDR externos, 0 ms por frame).
   * Hace que metales y vidrio (`MeshStandardMaterial` / `MeshPhysicalMaterial`) tengan reflejos realistas.
   */
  function configurarEntornoPBR(activo = true, opciones = {}) {
    if (!activo) {
      escena.environment = null;
      return;
    }
    if (!envMapPBRCache) {
      const {
        colorTecho = 0xffffff,
        colorIzq = 0x5ce1ff,
        colorDer = 0xff7b54,
        colorFondo = 0x09142b,
      } = opciones || {};
      const pmrem = new THREE.PMREMGenerator(renderizador);
      pmrem.compileEquirectangularShader();
      const sala = new THREE.Scene();
      sala.background = new THREE.Color(colorFondo);

      const panel = (color, intensidad, w, h, x, y, z, rx = 0, ry = 0) => {
        const colHdr = new THREE.Color(color).multiplyScalar(intensidad);
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ color: colHdr, side: THREE.DoubleSide, toneMapped: false })
        );
        m.position.set(x, y, z);
        m.rotation.set(rx, ry, 0);
        sala.add(m);
      };
      // Softbox cenital HDR principal (reflejo amplio y sedoso estilo estudio comercial)
      panel(colorTecho, 3.6, 18, 18, 0, 7.8, 0, Math.PI / 2, 0);
      // Softbox frontal amplio inclinado (brillo suave sin punto quemado)
      panel(0xf4f9ff, 2.8, 18, 8.0, -1.0, 3.5, 9.0, 0.25, Math.PI - 0.15);
      // Paneles laterales frío (cian) y cálido (coral) para recortes vivos en cantos metálicos
      panel(colorIzq, 3.2, 14, 9, -8.5, 2, 3.0, 0, Math.PI / 2);
      panel(colorDer, 2.8, 12, 8, 8.5, 1.5, 1.5, 0, -Math.PI / 2);
      // Relleno frontal inferior suave
      panel(0x7dd3fc, 1.5, 14, 5, 0, -4.5, 8.0, -0.35, Math.PI);

      const rt = pmrem.fromScene(sala, 0.04);
      envMapPBRCache = rt.texture;
      pmrem.dispose();
    }
    escena.environment = envMapPBRCache;
    if (opciones?.intensidad !== undefined && 'environmentIntensity' in escena) {
      escena.environmentIntensity = Math.max(0, Number(opciones.intensidad) || 1);
    }
  }

  /**
   * Configura fondo, iluminación y visibilidad del césped desde cualquier beat.
   * Acepta el nombre de un preset ("exterior_sol", "tormenta", "estudio_claro", "estudio_oscuro", "estudio_fintech")
   * o un objeto de configuración parcial (con `preset` opcional como base).
   */
  function configurarEntorno(config = {}) {
    const entrada = typeof config === 'string' ? { preset: config } : config || {};
    const basePreset =
      entrada.preset && PRESETS_ENTORNO[entrada.preset]
        ? PRESETS_ENTORNO[entrada.preset]
        : {};
    const cfg = { ...basePreset, ...entrada };

    if (cfg.fondoHex !== undefined) {
      escena.background = new THREE.Color(cfg.fondoHex);
    }
    if (cfg.luzSolIntensidad !== undefined) {
      luzSol.intensity = cfg.luzSolIntensidad;
    }
    if (cfg.luzSolColor !== undefined) {
      luzSol.color.set(cfg.luzSolColor);
    }
    if (cfg.luzHemiIntensidad !== undefined) {
      luzHemisferica.intensity = cfg.luzHemiIntensidad;
    }
    if (cfg.mostrarCesped !== undefined) {
      const cespedObj = escena.getObjectByName('grupo_cesped');
      if (cespedObj) {
        cespedObj.visible = Boolean(cfg.mostrarCesped);
      }
    }
    if (cfg.niebla !== undefined) {
      if (!cfg.niebla) {
        escena.fog = null;
      } else {
        const colorNiebla = cfg.niebla.colorHex ?? cfg.fondoHex ?? PALETA.cielo;
        escena.fog = new THREE.Fog(colorNiebla, cfg.niebla.cerca ?? 14, cfg.niebla.lejos ?? 42);
      }
    }
    if (cfg.entornoPBR !== undefined) {
      configurarEntornoPBR(Boolean(cfg.entornoPBR), typeof cfg.entornoPBR === 'object' ? cfg.entornoPBR : {});
    }
    if (cfg.sinContornos !== undefined) {
      paseContornos.enabled = !cfg.sinContornos;
    }
    if (cfg.desenfoqueOptico !== undefined) {
      configurarDesenfoqueOptico(cfg.desenfoqueOptico);
    }
  }

  return {
    escena,
    camara,
    rigCamara,
    renderizador,
    compositor,
    luzSol,
    luzHemisferica,
    paseContornos,
    paseDesenfoque,
    ancho,
    alto,
    configurarEntorno,
    configurarEntornoPBR,
    configurarDesenfoqueOptico,
    configurarMotionBlur,
    crearPlanoCorte,
    renderizar,
    registrarBucle,
  };
}
