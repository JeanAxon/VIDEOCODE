/**
 * Primitiva reutilizable de efecto «Vidrio Líquido» (Liquid Glass) y ondas de refracción táctil
 * para pantallas de celular, tarjetas y botones UI en VIDEOCODE.
 *
 * Incluye dos modos 100 % deterministas:
 * - WebGL / Three.js: `crearMaterialVidrioLiquido` + `actualizarOndaVidrio` (shader GLSL físico)
 * - 2D (Canvas / Papel 2D Cinético): `dibujarOndaVidrioCanvas` + `estiloTarjetaVidrioLiquido`
 *
 * Todo en español. Sin Math.random() ni Date.now().
 */
import * as THREE from 'three';

const FRAGMENT_VIDRIO_LIQUIDO = /* glsl */ `
  uniform sampler2D tPanel;
  uniform vec2 uTamLogico;
  uniform vec4 uOnda; // (xPx, yPx, tiempoDesdeToque, intensidad)
  uniform float uBrilloVidrio;
  uniform vec3 uTinteBorde;

  varying vec2 vUv;

  float gaussiana(float x, float ancho) {
    float k = x / max(0.0001, ancho);
    return exp(-k * k);
  }

  vec2 aPantalla(vec2 uv) {
    return vec2(uv.x, 1.0 - uv.y) * uTamLogico;
  }

  vec2 aUvPanel(vec2 pos) {
    return vec2(pos.x / max(1.0, uTamLogico.x), 1.0 - pos.y / max(1.0, uTamLogico.y));
  }

  vec2 refractarToque(vec2 s, out vec3 luz) {
    luz = vec3(0.0);
    float tiempo = uOnda.z;
    if (tiempo < 0.0 || uOnda.w <= 0.001) return s;

    vec2 offset = s - uOnda.xy;
    float r = length(offset);
    float fuerza = uOnda.w;
    vec2 normal = offset / max(r, 0.001);

    float radio = mix(18.0, 582.0, 1.0 - pow(max(0.0, 1.0 - tiempo / 0.735), 1.45));
    float onda = (r - radio) / (11.5 + radio * 0.057);
    float estela = (r - radio * 0.74 - 2.0) / (10.0 + radio * 0.043);
    float envolvente =
      smoothstep(0.0, 0.049, tiempo) *
      (1.0 - smoothstep(0.14, 0.61, tiempo)) *
      fuerza / (1.0 + 0.0015 * radio);

    float cresta = onda * gaussiana(onda, 1.0) * 2.42 - 0.44 * estela * gaussiana(estela, 1.0) * 2.44;
    float impulso = gaussiana(r, 74.0) * gaussiana(tiempo - 0.085, 0.081);
    float pendiente = cresta * envolvente;
    float gota = impulso * fuerza;
    float cara = dot(normal, normalize(vec2(-0.57, -0.9)));

    luz += vec3(0.21, 0.46, 0.55) * (gaussiana(onda - 0.05, 0.74) + 0.28 * gaussiana(estela, 0.77)) * envolvente * (0.52 + 0.38 * cara);
    luz += uTinteBorde * pow(abs(pendiente), 2.26) * (0.045 + 0.43 * abs(cara));
    luz += vec3(0.31, 0.65, 0.96) * gota * 0.34;
    luz -= vec3(0.18, 0.24, 0.305) * gaussiana(onda + 0.98, 0.51) * envolvente;

    return s + normal * (pendiente * mix(6.9, 8.7, smoothstep(0.43, 1.0, fuerza)) + gota * r * 0.25);
  }

  void main() {
    vec2 pos = aPantalla(vUv);
    vec3 luzOnda;
    vec2 posRefractada = refractarToque(pos, luzOnda);
    vec2 uvFinal = clamp(aUvPanel(posRefractada), vec2(0.00002), vec2(0.99998));
    vec4 base = texture2D(tPanel, uvFinal);

    // Reflejo especular diagonal sutil tipo cristal
    float diag = smoothstep(0.38, 0.52, vUv.x * 0.65 + vUv.y * 0.35) * (1.0 - smoothstep(0.52, 0.72, vUv.x * 0.65 + vUv.y * 0.35));
    vec3 color = base.rgb + luzOnda + vec3(diag * 0.07 * uBrilloVidrio);

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), base.a);
  }
`;

const VERTEX_VIDRIO_LIQUIDO = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Crea un `THREE.ShaderMaterial` con refracción táctil estilo «Liquid Glass» para pantallas 3D.
 *
 * @param {THREE.Texture} texturaPanel Textura de la pantalla (CanvasTexture o imagen).
 * @param {{ anchoLogico?: number, altoLogico?: number, brilloVidrio?: number, tinteBorde?: number }} [opciones={}]
 * @returns {THREE.ShaderMaterial}
 */
export function crearMaterialVidrioLiquido(texturaPanel, opciones = {}) {
  const {
    anchoLogico = 402,
    altoLogico = 874,
    brilloVidrio = 0.65,
    tinteBorde = 0x7dcfff,
  } = opciones || {};

  return new THREE.ShaderMaterial({
    uniforms: {
      tPanel: { value: texturaPanel || null },
      uTamLogico: { value: new THREE.Vector2(anchoLogico, altoLogico) },
      uOnda: { value: new THREE.Vector4(0, 0, -1, 0) },
      uBrilloVidrio: { value: brilloVidrio },
      uTinteBorde: { value: new THREE.Color(tinteBorde) },
    },
    vertexShader: VERTEX_VIDRIO_LIQUIDO,
    fragmentShader: FRAGMENT_VIDRIO_LIQUIDO,
    transparent: true,
  });
}

/**
 * Actualiza el uniform `uOnda` de un material de vidrio líquido a partir de una lista
 * de toques `[{ t, x, y, intensidad?, velocidad? }]`.
 *
 * @param {THREE.ShaderMaterial} material Material creado con `crearMaterialVidrioLiquido`.
 * @param {number} t Tiempo actual en segundos.
 * @param {Array<{ t: number, x: number, y: number, intensidad?: number, velocidad?: number }>} toques
 * @param {number} [duracionOnda=0.78] Ventana activa de cada onda en segundos.
 */
export function actualizarOndaVidrio(material, t, toques = [], duracionOnda = 0.78) {
  const onda = material?.uniforms?.uOnda?.value;
  if (!onda) return;
  onda.set(0, 0, -1, 0);
  if (!Array.isArray(toques)) return;
  for (const toque of toques) {
    if (!toque) continue;
    const inicio = Number(toque.t) || 0;
    if (t >= inicio && t < inicio + duracionOnda) {
      const vel = Number(toque.velocidad) || 1;
      const intensidad = Number(toque.intensidad ?? 0.65);
      onda.set(Number(toque.x) || 0, Number(toque.y) || 0, (t - inicio) * vel, intensidad);
    }
  }
}

/**
 * Dibuja una onda táctil estilo «Liquid Glass» directamente sobre un contexto 2D (`CanvasRenderingContext2D`).
 * Ideal para mockups de celular y tarjetas interactivas en Papel 2D Cinético.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x Centro X del toque en píxeles.
 * @param {number} y Centro Y del toque en píxeles.
 * @param {number} progreso Progreso normalizado [0..1] de la onda.
 * @param {{ radioMax?: number, intensidad?: number, colorBorde?: string, colorNucleo?: string }} [opciones={}]
 */
export function dibujarOndaVidrioCanvas(ctx, x, y, progreso, opciones = {}) {
  if (!ctx) return;
  const p = Math.max(0, Math.min(1, Number(progreso) || 0));
  if (p <= 0 || p >= 1) return;

  const {
    radioMax = 140,
    intensidad = 0.85,
    colorBorde = '125, 207, 255',
    colorNucleo = '255, 255, 255',
  } = opciones || {};

  const radio = 14 + (radioMax - 14) * (1 - Math.pow(1 - p, 1.45));
  const env = Math.min(1, p / 0.08) * Math.pow(1 - p, 1.35) * intensidad;
  if (env <= 0.005) return;

  ctx.save();
  // Halo interior suave (impulso táctil)
  if (p < 0.35) {
    const kImp = Math.sin((p / 0.35) * Math.PI) * intensidad * 0.38;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radio * 0.65);
    grad.addColorStop(0, `rgba(${colorNucleo}, ${kImp.toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(${colorBorde}, ${(kImp * 0.55).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${colorBorde}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radio * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cresta principal de refracción
  ctx.strokeStyle = `rgba(${colorBorde}, ${(env * 0.85).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.5, 4.5 * (1 - p * 0.65));
  ctx.beginPath();
  ctx.arc(x, y, radio, 0, Math.PI * 2);
  ctx.stroke();

  // Estela secundaria (doble anillo especular)
  if (radio > 26) {
    ctx.strokeStyle = `rgba(${colorNucleo}, ${(env * 0.45).toFixed(3)})`;
    ctx.lineWidth = Math.max(1, 2.2 * (1 - p * 0.6));
    ctx.beginPath();
    ctx.arc(x, y, radio * 0.76, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Devuelve un objeto de estilos CSS listo para aplicar a tarjetas/notificaciones DOM
 * con estética «Liquid Glass» (compatible con Chromium headless y Playwright).
 *
 * @param {{ radio?: number, opacidadFondo?: number, desenfoquePx?: number }} [opciones={}]
 */
export function estiloTarjetaVidrioLiquido(opciones = {}) {
  const { radio = 24, opacidadFondo = 0.22, desenfoquePx = 18 } = opciones || {};
  return {
    background: `linear-gradient(135deg, rgba(255,255,255,${(opacidadFondo + 0.12).toFixed(2)}) 0%, rgba(210,235,255,${opacidadFondo.toFixed(2)}) 100%)`,
    backdropFilter: `blur(${desenfoquePx}px) saturate(145%)`,
    WebkitBackdropFilter: `blur(${desenfoquePx}px) saturate(145%)`,
    border: '1.5px solid rgba(255, 255, 255, 0.48)',
    borderRadius: `${radio}px`,
    boxShadow:
      '0 14px 36px rgba(10, 20, 48, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.65), inset 0 -1px 0 rgba(125, 207, 255, 0.22)',
  };
}
