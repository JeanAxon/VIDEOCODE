/**
 * Primitivas listas para usar del estilo «Fintech Vidrio Líquido» (`libreria/estudioFintech.js`).
 *
 * Combina tarjetas metálicas 3D biseladas (individuales o en abanico), celular 3D con pantalla
 * refractiva Liquid Glass (`libreria/vidrioLiquido.js`) y notificaciones DOM translúcidas para
 * Papel 2D Cinético e Híbrido.
 *
 * 100 % determinista, en español, sin Math.random() ni Date.now().
 */
import * as THREE from 'three';
import { impulsoAmortiguado, suaveQuintico } from '../motor/camaraPlanos.js';
import {
  actualizarOndaVidrio,
  crearMaterialVidrioLiquido,
  estiloTarjetaVidrioLiquido,
} from './vidrioLiquido.js';

function crearFormaRectRedondeado(ancho, alto, radio) {
  const x = -ancho / 2;
  const y = -alto / 2;
  const r = Math.min(radio, ancho / 2, alto / 2);
  const forma = new THREE.Shape();
  forma.moveTo(x + r, y);
  forma.lineTo(x + ancho - r, y);
  forma.quadraticCurveTo(x + ancho, y, x + ancho, y + r);
  forma.lineTo(x + ancho, y + alto - r);
  forma.quadraticCurveTo(x + ancho, y + alto, x + ancho - r, y + alto);
  forma.lineTo(x + r, y + alto);
  forma.quadraticCurveTo(x, y + alto, x, y + alto - r);
  forma.lineTo(x, y + r);
  forma.quadraticCurveTo(x, y, x + r, y);
  return forma;
}

function crearGeometriaRectRedondeadoUV(ancho, alto, radio, segmentosCurva = 28) {
  const forma = crearFormaRectRedondeado(ancho, alto, radio);
  const geom = new THREE.ShapeGeometry(forma, segmentosCurva);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + ancho * 0.5) / ancho;
    uvs[i * 2 + 1] = (pos.getY(i) + alto * 0.5) / alto;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

function crearTexturaTarjetaCanvas({
  marca = 'BANCO',
  subtitulo = 'INFINITE',
  numero = '••••  ••••  ••••  4829',
  titular = 'CUENTA PROTEGIDA',
  colorBase = '#13264D',
  colorSecundario = '#2563EB',
  colorAcento = '#4FD1FF',
  holografico = false,
} = {}) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  // Fondo degradado profundo (el brillo especular real lo aporta MeshPhysicalMaterial + clearcoat HDR)
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, colorBase);
  grad.addColorStop(0.52, colorSecundario);
  grad.addColorStop(1, colorBase);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Micro-cepillado metálico horizontal sutil
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let y = 0; y < canvas.height; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  if (holografico) {
    const holo = ctx.createLinearGradient(0, 640, 1024, 0);
    holo.addColorStop(0, 'rgba(79,209,255,0.22)');
    holo.addColorStop(0.33, 'rgba(167,139,250,0.20)');
    holo.addColorStop(0.66, 'rgba(255,97,61,0.18)');
    holo.addColorStop(1, 'rgba(34,211,166,0.22)');
    ctx.fillStyle = holo;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Halo de color sutil en esquina superior derecha
  const orb = ctx.createRadialGradient(860, 120, 16, 860, 120, 340);
  orb.addColorStop(0, colorAcento + '88');
  orb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Chip EMV metálico
  ctx.save();
  ctx.fillStyle = '#E5C37A';
  ctx.strokeStyle = '#9C7A33';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(84, 215, 128, 96, 18);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(84, 263);
  ctx.lineTo(212, 263);
  ctx.moveTo(132, 215);
  ctx.lineTo(132, 311);
  ctx.moveTo(164, 215);
  ctx.lineTo(164, 311);
  ctx.stroke();
  ctx.restore();

  // Textos
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 54px Inter, Montserrat, sans-serif';
  ctx.fillText(marca, 84, 118);

  ctx.fillStyle = 'rgba(248,250,252,0.78)';
  ctx.font = '600 26px Inter, Montserrat, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(subtitulo, 940, 112);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 44px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(numero, 84, 442);

  ctx.fillStyle = 'rgba(226,232,240,0.86)';
  ctx.font = '600 28px Inter, Montserrat, sans-serif';
  ctx.fillText(titular, 84, 545);

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  return textura;
}

/**
 * Crea una tarjeta bancaria metálica 3D biselada (proporción estándar ISO/IEC 7810 ID-1).
 *
 * @param {object} [opciones={}]
 * @returns {{ grupo: THREE.Group, mallaCuerpo: THREE.Mesh, mallaCara: THREE.Mesh }}
 */
export function crearTarjetaMetalica3D(opciones = {}) {
  const {
    ancho = 3.42,
    alto = 2.16,
    grosor = 0.06,
    radio = 0.18,
    colorBase = '#13264D',
    colorSecundario = '#2563EB',
    colorAcento = '#4FD1FF',
    marca = 'BANCO',
    subtitulo = 'INFINITE',
    numero = '••••  ••••  ••••  4829',
    titular = 'CUENTA PROTEGIDA',
    holografico = false,
  } = opciones || {};

  const grupo = new THREE.Group();
  const forma = crearFormaRectRedondeado(ancho, alto, radio);
  const bisel = 0.024;
  const geomCuerpo = new THREE.ExtrudeGeometry(forma, {
    depth: grosor,
    bevelEnabled: true,
    bevelThickness: bisel,
    bevelSize: bisel,
    bevelSegments: 8,
    curveSegments: 32,
  });
  geomCuerpo.translate(0, 0, -grosor / 2);

  // Canto metálico pulido que captura reflejos especulares nítidos en todo el bisel redondeado
  const colorBisel = new THREE.Color(colorSecundario).lerp(new THREE.Color(0xdbeafe), 0.45);
  const matCuerpo = new THREE.MeshPhysicalMaterial({
    color: colorBisel,
    metalness: 0.94,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 1.0,
    envMapIntensity: 2.6,
  });
  const mallaCuerpo = new THREE.Mesh(geomCuerpo, matCuerpo);
  mallaCuerpo.castShadow = true;
  mallaCuerpo.receiveShadow = true;
  grupo.add(mallaCuerpo);

  const textura = crearTexturaTarjetaCanvas({
    marca,
    subtitulo,
    numero,
    titular,
    colorBase,
    colorSecundario,
    colorAcento,
    holografico,
  });

  // Cara frontal con esquinas redondeadas exactas (ShapeGeometry con UVs 0..1, sin puntas cuadradas)
  const geomCara = crearGeometriaRectRedondeadoUV(ancho - 0.012, alto - 0.012, Math.max(0.04, radio - 0.008), 32);
  const matCara = new THREE.MeshPhysicalMaterial({
    map: textura,
    color: textura ? 0xffffff : new THREE.Color(colorSecundario),
    metalness: holografico ? 0.68 : 0.56,
    roughness: holografico ? 0.22 : 0.25,
    clearcoat: 0.85,
    clearcoatRoughness: 0.22,
    iridescence: holografico ? 0.75 : 0.22,
    iridescenceIOR: 1.36,
    reflectivity: 0.9,
    envMapIntensity: 1.85,
  });
  const mallaCara = new THREE.Mesh(geomCara, matCara);
  mallaCara.position.z = grosor / 2 + bisel + 0.002;
  grupo.add(mallaCara);

  return { grupo, mallaCuerpo, mallaCara };
}

/**
 * Crea un abanico de tarjetas metálicas 3D estilo comercial fintech con animación determinista.
 *
 * @param {{ tarjetas?: Array<object>, aperturaGrados?: number, separacionZ?: number }} [opciones={}]
 * @returns {{ grupo: THREE.Group, items: Array<object>, animar: (progreso: number, t?: number) => void }}
 */
export function crearAbanicoTarjetas3D(opciones = {}) {
  const {
    tarjetas = [
      { marca: 'METAL', colorBase: '#0F172A', colorSecundario: '#1E293B', colorAcento: '#4FD1FF', holografico: false },
      { marca: 'PRO', colorBase: '#13264D', colorSecundario: '#2563EB', colorAcento: '#4FD1FF', holografico: true },
      { marca: 'CORAL', colorBase: '#3B1219', colorSecundario: '#FF613D', colorAcento: '#FFD166', holografico: false },
    ],
    aperturaGrados = 24,
    separacionZ = 0.22,
  } = opciones || {};

  const grupo = new THREE.Group();
  const items = tarjetas.map((cfg) => {
    const tarjeta = crearTarjetaMetalica3D(cfg);
    grupo.add(tarjeta.grupo);
    return tarjeta;
  });

  const centro = (items.length - 1) / 2;

  function animar(progreso, t = 0) {
    const k = suaveQuintico(Math.max(0, Math.min(1, Number(progreso) || 0)));
    const radBase = (aperturaGrados * Math.PI) / 180;
    items.forEach((item, idx) => {
      const indiceRel = idx - centro;
      item.grupo.rotation.z = -indiceRel * radBase * k;
      item.grupo.rotation.y = indiceRel * 0.14 * k + Math.sin(t * 1.1 + idx) * 0.06;
      item.grupo.rotation.x = -0.08 * k + Math.cos(t * 0.9) * 0.04;
      item.grupo.position.x = indiceRel * 0.62 * k;
      item.grupo.position.y = -Math.abs(indiceRel) * 0.16 * k;
      item.grupo.position.z = -Math.abs(indiceRel) * separacionZ;
    });
  }

  animar(0, 0);
  return { grupo, items, animar };
}

function crearTexturaPantallaFintechCanvas({
  tituloApp = 'Banca Digital',
  saldo = '$ 12,480.00',
  etiquetaAccion = 'Enviar ahora',
  destinatario = 'Transferencia inmediata',
  colorPrimario = '#2563EB',
  colorAcento = '#4FD1FF',
} = {}) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 402;
  canvas.height = 874;
  const ctx = canvas.getContext('2d');

  // Fondo nocturno fintech
  const bg = ctx.createLinearGradient(0, 0, 0, 874);
  bg.addColorStop(0, '#09152E');
  bg.addColorStop(0.5, '#0F224A');
  bg.addColorStop(1, '#071022');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 402, 874);

  // Isla superior
  ctx.fillStyle = '#020612';
  ctx.beginPath();
  ctx.roundRect(142, 18, 118, 30, 15);
  ctx.fill();

  // Encabezado
  ctx.fillStyle = 'rgba(226,232,240,0.75)';
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText(tituloApp, 30, 102);

  // Tarjeta de saldo cristalina
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(26, 128, 350, 188, 26);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 16px Inter, sans-serif';
  ctx.fillText('Saldo disponible', 50, 174);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 42px Inter, sans-serif';
  ctx.fillText(saldo, 50, 232);

  ctx.fillStyle = colorAcento;
  ctx.font = '600 16px Inter, sans-serif';
  ctx.fillText(destinatario, 50, 282);

  // Botón principal táctil
  const btn = ctx.createLinearGradient(26, 680, 376, 756);
  btn.addColorStop(0, colorPrimario);
  btn.addColorStop(1, colorAcento);
  ctx.fillStyle = btn;
  ctx.beginPath();
  ctx.roundRect(26, 684, 350, 72, 22);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(etiquetaAccion, 201, 728);

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

/**
 * Crea un smartphone 3D con pantalla refractiva Liquid Glass (`crearMaterialVidrioLiquido`).
 *
 * @param {object} [opciones={}]
 * @returns {{ grupo: THREE.Group, materialPantalla: THREE.ShaderMaterial, actualizar: (t: number, toques?: Array<object>) => void }}
 */
export function crearCelularFintech3D(opciones = {}) {
  const {
    ancho = 2.04,
    alto = 4.38,
    grosor = 0.22,
    radio = 0.32,
    colorChasis = '#0F172A',
    pantalla = {},
  } = opciones || {};

  const grupo = new THREE.Group();
  const forma = crearFormaRectRedondeado(ancho, alto, radio);
  const geomChasis = new THREE.ExtrudeGeometry(forma, {
    depth: grosor,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 18,
  });
  geomChasis.translate(0, 0, -grosor / 2);

  const matChasis = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorChasis).lerp(new THREE.Color(0x64748b), 0.25),
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 2.4,
  });
  const chasis = new THREE.Mesh(geomChasis, matChasis);
  chasis.castShadow = true;
  chasis.receiveShadow = true;
  grupo.add(chasis);

  const texturaPantalla = crearTexturaPantallaFintechCanvas(pantalla);
  const materialPantalla = crearMaterialVidrioLiquido(texturaPantalla, {
    anchoLogico: 402,
    altoLogico: 874,
    brilloVidrio: 0.72,
  });

  const geomPantalla = crearGeometriaRectRedondeadoUV(ancho - 0.14, alto - 0.14, Math.max(0.08, radio - 0.07), 28);
  const mallaPantalla = new THREE.Mesh(geomPantalla, materialPantalla);
  mallaPantalla.position.z = grosor / 2 + 0.038;
  grupo.add(mallaPantalla);

  function actualizar(t, toques = []) {
    actualizarOndaVidrio(materialPantalla, t, toques);
  }

  return { grupo, chasis, mallaPantalla, materialPantalla, actualizar };
}

/**
 * Crea una notificación flotante DOM con estética Liquid Glass para Papel 2D Cinético o Híbrido,
 * con animación determinista de entrada y micro-rebote físico (`impulsoAmortiguado`).
 *
 * @param {object} [opciones={}]
 * @returns {{ elemento: HTMLElement, actualizar: (t: number, tEntrada?: number) => void }}
 */
export function crearNotificacionVidrioDOM(opciones = {}) {
  const {
    app = 'BANCO',
    tiempo = 'ahora',
    mensaje = 'Transferencia recibida',
    monto = '$ 100.00',
    anchoPx = 610,
    colorAcento = '#4FD1FF',
  } = opciones || {};

  const contenedor = document.createElement('div');
  Object.assign(contenedor.style, estiloTarjetaVidrioLiquido({ radio: 26, opacidadFondo: 0.24, desenfoquePx: 20 }), {
    width: `${anchoPx}px`,
    padding: '22px 26px',
    boxSizing: 'border-box',
    color: '#FFFFFF',
    fontFamily: "'Inter', 'Montserrat', system-ui, sans-serif",
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    willChange: 'transform, opacity',
  });

  const filaSup = document.createElement('div');
  Object.assign(filaSup.style, {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '20px',
    fontWeight: '700',
    letterSpacing: '0.02em',
  });
  const nodoApp = document.createElement('span');
  nodoApp.textContent = app;
  nodoApp.style.color = colorAcento;
  const nodoTiempo = document.createElement('span');
  nodoTiempo.textContent = tiempo;
  nodoTiempo.style.opacity = '0.72';
  nodoTiempo.style.fontWeight = '500';
  filaSup.append(nodoApp, nodoTiempo);

  const filaInf = document.createElement('div');
  Object.assign(filaInf.style, {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: '12px',
    fontSize: '26px',
    fontWeight: '600',
  });
  const nodoMensaje = document.createElement('span');
  nodoMensaje.textContent = mensaje;
  const nodoMonto = document.createElement('span');
  nodoMonto.textContent = monto;
  Object.assign(nodoMonto.style, {
    fontWeight: '800',
    color: '#FFFFFF',
    whiteSpace: 'nowrap',
  });
  filaInf.append(nodoMensaje, nodoMonto);

  contenedor.append(filaSup, filaInf);

  function actualizar(t, tEntrada = 0) {
    const dt = t - tEntrada;
    if (dt <= 0) {
      contenedor.style.opacity = '0';
      contenedor.style.transform = 'translateY(-36px) scale(0.94)';
      return;
    }
    const k = suaveQuintico(Math.min(1, dt / 0.42));
    const rebote = impulsoAmortiguado(dt, 0.28, 0.34);
    const y = (1 - k) * -36 + rebote * 6;
    const escala = 0.94 + 0.06 * k + rebote * 0.015;
    contenedor.style.opacity = k.toFixed(3);
    contenedor.style.transform = `translateY(${y.toFixed(2)}px) scale(${escala.toFixed(4)})`;
  }

  return { elemento: contenedor, actualizar };
}

/**
 * Crea un `THREE.ShaderMaterial` para texto 3D extruido o logotipos SVG con borde Fresnel
 * y barrido metálico de luz determinista (`actualizar(t)`).
 *
 * @param {{ colorOscuro?: number, colorClaro?: number, colorBorde?: number, velocidadBarrido?: number }} [opciones={}]
 * @returns {{ material: THREE.ShaderMaterial, actualizar: (t: number) => void }}
 */
export function crearMaterialTextoFresnel3D(opciones = {}) {
  const {
    colorOscuro = 0x061032,
    colorClaro = 0x1b4de0,
    colorBorde = 0x7dcfff,
    velocidadBarrido = 2.2,
  } = opciones || {};

  const uniforms = {
    uTiempo: { value: 0 },
    uVelocidad: { value: velocidadBarrido },
    uColorOscuro: { value: new THREE.Color(colorOscuro) },
    uColorClaro: { value: new THREE.Color(colorClaro) },
    uColorBorde: { value: new THREE.Color(colorBorde) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vVista;
      varying vec3 vLocal;
      void main() {
        vLocal = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vVista = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTiempo, uVelocidad;
      uniform vec3 uColorOscuro, uColorClaro, uColorBorde;
      varying vec3 vNormal, vVista, vLocal;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vVista);
        float grad = clamp(0.42 + vLocal.y * 0.45 + 0.12 * vLocal.x, 0.0, 1.0);
        float barrido = exp(-pow(abs(vLocal.x + 2.4 - uTiempo * uVelocidad), 2.0) * 1.8);
        float fresnel = pow(1.0 - abs(dot(n, v)), 3.0);
        vec3 col = mix(uColorOscuro, uColorClaro, grad);
        col += barrido * uColorBorde * 0.55;
        col += fresnel * mix(vec3(0.75, 0.88, 1.0), uColorBorde, 0.6) * 0.65;
        col += vec3(0.05, 0.08, 0.14) * (1.0 - abs(n.z));
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }
    `,
  });

  return {
    material,
    actualizar: (t) => {
      uniforms.uTiempo.value = Number(t) || 0;
    },
  };
}

/**
 * Crea un titular 2D DOM con efecto de barrido de brillo metálico/vítreo determinista
 * y entrada física suave (ideal para Papel 2D Cinético e Híbrido).
 *
 * @param {string} texto
 * @param {{ tamPx?: number, colorBase?: string, colorBrillo?: string, anchoMaxPx?: number }} [opciones={}]
 * @returns {{ elemento: HTMLElement, actualizar: (t: number, tEntrada?: number) => void }}
 */
export function crearTitularBrilloMetalicoDOM(texto, opciones = {}) {
  const {
    tamPx = 68,
    colorBase = '#E2EEFF',
    colorBrillo = '#FFFFFF',
    anchoMaxPx = 640,
  } = opciones || {};

  const el = document.createElement('div');
  el.textContent = String(texto || '');
  Object.assign(el.style, {
    maxWidth: `${anchoMaxPx}px`,
    fontFamily: "'Inter', 'Montserrat', system-ui, sans-serif",
    fontSize: `${tamPx}px`,
    fontWeight: '900',
    lineHeight: '1.04',
    letterSpacing: '-0.03em',
    textAlign: 'center',
    backgroundImage: `linear-gradient(110deg, ${colorBase} 0%, ${colorBase} 38%, ${colorBrillo} 50%, ${colorBase} 62%, ${colorBase} 100%)`,
    backgroundSize: '240% 100%',
    backgroundPosition: '120% 0%',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
    filter: 'drop-shadow(0 8px 24px rgba(7, 16, 34, 0.45))',
    willChange: 'transform, opacity, background-position',
  });

  function actualizar(t, tEntrada = 0) {
    const dt = t - tEntrada;
    if (dt <= 0) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(28px) scale(0.95)';
      return;
    }
    const k = suaveQuintico(Math.min(1, dt / 0.38));
    const rebote = impulsoAmortiguado(dt, 0.22, 0.32);
    const barridoPos = 120 - Math.min(1, dt / 1.15) * 140;
    el.style.opacity = k.toFixed(3);
    el.style.transform = `translateY(${((1 - k) * 28 - rebote * 4).toFixed(2)}px) scale(${(0.95 + 0.05 * k).toFixed(4)})`;
    el.style.backgroundPosition = `${barridoPos.toFixed(1)}% 0%`;
  }

  return { elemento: el, actualizar };
}

/**
 * Convierte coordenadas geográficas (latitud, longitud en grados) a un `THREE.Vector3`
 * sobre una esfera de radio `r`.
 */
export function latLonAVector3(latGrados, lonGrados, radio = 1) {
  const phi = ((90 - latGrados) * Math.PI) / 180;
  const theta = ((lonGrados + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radio * Math.sin(phi) * Math.cos(theta),
    radio * Math.cos(phi),
    radio * Math.sin(phi) * Math.sin(theta)
  );
}

/**
 * Crea un globo terráqueo 3D con textura de relieve (Natural Earth `/libreria/texturas/planeta_relieve.png`),
 * atmósfera Fresnel y ruta luminosa geodésica animada entre dos ciudades (ej. São Paulo -> Lisboa
 * o Quito -> Madrid).
 *
 * @param {object} [opciones={}]
 * @returns {{ grupo: THREE.Group, actualizar: (progresoRuta: number, t?: number) => void, puntoEnRuta: (u: number) => THREE.Vector3 }}
 */
export function crearGloboRutas3D(opciones = {}) {
  const {
    radio = 2.0,
    origenLatLon = [-0.1807, -78.4678], // Quito
    destinoLatLon = [40.4168, -3.7038], // Madrid
    alturaArco = 0.65,
    colorOceano = 0x0b1f4a,
    colorAtmosfera = 0x4fd1ff,
    colorRuta = 0x73f2ff,
    urlTextura = '/libreria/texturas/planeta_relieve.png',
  } = opciones || {};

  const grupo = new THREE.Group();

  let mapaTextura = null;
  if (typeof window !== 'undefined' && urlTextura) {
    try {
      mapaTextura = new THREE.TextureLoader().load(urlTextura);
      mapaTextura.colorSpace = THREE.SRGBColorSpace;
    } catch {
      mapaTextura = null;
    }
  }

  const esfera = new THREE.Mesh(
    new THREE.SphereGeometry(radio, 64, 48),
    new THREE.ShaderMaterial({
      uniforms: {
        tMapa: { value: mapaTextura },
        uTieneMapa: { value: mapaTextura ? 1.0 : 0.0 },
        uColorOceano: { value: new THREE.Color(colorOceano) },
        uColorTierra: { value: new THREE.Color(0x1d4ed8) },
        uColorCosta: { value: new THREE.Color(colorAtmosfera) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormal, vVista;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vVista = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tMapa;
        uniform float uTieneMapa;
        uniform vec3 uColorOceano, uColorTierra, uColorCosta;
        varying vec2 vUv;
        varying vec3 vNormal, vVista;
        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vVista);
          float luz = 0.38 + 0.68 * max(0.0, dot(n, normalize(vec3(0.45, 0.55, 0.7))));
          float fresnel = pow(1.0 - max(0.0, dot(n, v)), 3.0);
          vec3 base = uColorOceano;
          if (uTieneMapa > 0.5) {
            vec4 tex = texture2D(tMapa, vUv);
            // Natural Earth relief map: canal rojo separa tierra de océano
            float tierra = smoothstep(0.18, 0.42, tex.r);
            float costa = smoothstep(0.14, 0.24, tex.r) * (1.0 - smoothstep(0.24, 0.36, tex.r));
            base = mix(uColorOceano, uColorTierra * (0.75 + 0.45 * tex.r), tierra);
            base += uColorCosta * costa * 0.55;
          }
          vec3 col = base * luz + uColorCosta * fresnel * 0.45;
          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
      `,
    })
  );
  grupo.add(esfera);

  // Halo atmosférico Fresnel
  const atmosfera = new THREE.Mesh(
    new THREE.SphereGeometry(radio * 1.045, 48, 36),
    new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(colorAtmosfera) } },
      vertexShader: /* glsl */ `
        varying vec3 vNormal, vVista;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vVista = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying vec3 vNormal, vVista;
        void main() {
          float f = pow(1.0 - max(0.0, dot(normalize(vNormal), normalize(vVista))), 2.8);
          gl_FragColor = vec4(uColor * f * 1.15, f * 0.72);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  grupo.add(atmosfera);

  // Arco geodésico entre origen y destino
  const pA = latLonAVector3(origenLatLon[0], origenLatLon[1], radio * 1.006);
  const pB = latLonAVector3(destinoLatLon[0], destinoLatLon[1], radio * 1.006);
  const puntoMedio = pA.clone().add(pB).normalize().multiplyScalar(radio + alturaArco);
  const curva = new THREE.QuadraticBezierCurve3(pA, puntoMedio, pB);

  const segmentosArco = 72;
  const puntosCurva = curva.getPoints(segmentosArco);
  const geomArco = new THREE.BufferGeometry().setFromPoints(puntosCurva);
  const matArco = new THREE.LineBasicMaterial({ color: colorRuta, transparent: true, opacity: 0.92 });
  const lineaArco = new THREE.Line(geomArco, matArco);
  grupo.add(lineaArco);

  // Pines y pulso viajero
  const matPin = new THREE.MeshBasicMaterial({ color: colorRuta });
  const pinA = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), matPin);
  pinA.position.copy(pA);
  const pinB = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), matPin);
  pinB.position.copy(pB);
  const pulso = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  pulso.position.copy(pA);
  grupo.add(pinA, pinB, pulso);

  function actualizar(progresoRuta, t = 0) {
    const u = Math.max(0, Math.min(1, Number(progresoRuta) || 0));
    const cantidad = Math.max(2, Math.round(u * segmentosArco) + 1);
    geomArco.setDrawRange(0, cantidad);
    pulso.position.copy(curva.getPoint(u));
    const esc = 0.85 + 0.35 * Math.sin(t * 7.0);
    pulso.scale.setScalar(u > 0.005 ? esc : 0.001);
  }

  actualizar(0, 0);
  return {
    grupo,
    esfera,
    actualizar,
    puntoEnRuta: (u) => curva.getPoint(Math.max(0, Math.min(1, Number(u) || 0))),
  };
}

/**
 * Interpolador de paleta de iluminación de estudio por keyframes (`[t, profundo, medio, alto, acento]`).
 * Permite transicionar suavemente el clima lumínico entre beats sin cortes bruscos.
 *
 * @param {Array<[number, string, string, string, string]>} [claves]
 * @returns {{ evaluar: (t: number) => { profundo: THREE.Color, medio: THREE.Color, alto: THREE.Color, acento: THREE.Color }, aplicarABase: (base: object, t: number) => object }}
 */
export function crearIluminacionDinamica(claves = null) {
  const tablaBase =
    Array.isArray(claves) && claves.length >= 2
      ? claves
      : [
          [0.0, '#06091B', '#0B1A4D', '#245EFF', '#2D4CF0'],
          [3.5, '#191662', '#355CEE', '#A0DDFF', '#E42BA7'],
          [7.0, '#083B80', '#2858AE', '#8BE4FF', '#1E43F4'],
          [11.0, '#040820', '#0A1754', '#25378D', '#4FD1FF'],
        ];

  const nodos = tablaBase.map(([t, c0, c1, c2, c3]) => ({
    t: Number(t) || 0,
    colores: [new THREE.Color(c0), new THREE.Color(c1), new THREE.Color(c2), new THREE.Color(c3)],
  }));

  function evaluar(t) {
    const tiempo = Number(t) || 0;
    let i = 0;
    while (i < nodos.length - 2 && nodos[i + 1].t < tiempo) i++;
    const a = nodos[i];
    const b = nodos[i + 1];
    const u = Math.max(0, Math.min(1, (tiempo - a.t) / Math.max(1e-5, b.t - a.t)));
    const s = suaveQuintico(u);
    return {
      profundo: a.colores[0].clone().lerp(b.colores[0], s),
      medio: a.colores[1].clone().lerp(b.colores[1], s),
      alto: a.colores[2].clone().lerp(b.colores[2], s),
      acento: a.colores[3].clone().lerp(b.colores[3], s),
    };
  }

  function aplicarABase(base, t) {
    const estado = evaluar(t);
    if (base?.escena) base.escena.background = estado.profundo.clone();
    if (base?.luzSol?.color) base.luzSol.color.copy(estado.alto);
    if (base?.luzHemisferica?.color) base.luzHemisferica.color.copy(estado.medio);
    return estado;
  }

  return { evaluar, aplicarABase };
}

/**
 * Crea un cursor vectorial redondeado con sombra suave y animación determinista de clic (*squash*)
 * para demos de apps bancarias/móviles en Papel 2D Cinético o Híbrido.
 *
 * @param {{ tamPx?: number, colorRelleno?: string, colorBorde?: string }} [opciones={}]
 * @returns {{ elemento: HTMLElement, actualizar: (x: number, y: number, presion?: number, rotGrados?: number) => void }}
 */
export function crearCursorFintechDOM(opciones = {}) {
  const { tamPx = 54, colorRelleno = '#FFFFFF', colorBorde = '#0F172A' } = opciones || {};
  const contenedor = document.createElement('div');
  Object.assign(contenedor.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: `${tamPx}px`,
    height: `${tamPx}px`,
    pointerEvents: 'none',
    transformOrigin: '18% 12%',
    filter: 'drop-shadow(0 10px 16px rgba(7, 16, 34, 0.42))',
    willChange: 'transform',
  });
  contenedor.innerHTML = `<svg viewBox="0 0 48 48" width="${tamPx}" height="${tamPx}" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 6.5C10 4.6 12.1 3.5 13.7 4.6L38.2 21.8C39.8 22.9 39.2 25.4 37.3 25.8L25.4 28.1L20.4 39.1C19.6 40.9 17 40.6 16.6 38.7L10 6.5Z" fill="${colorRelleno}" stroke="${colorBorde}" stroke-width="2.6" stroke-linejoin="round"/></svg>`;

  function actualizar(x, y, presion = 0, rotGrados = 0) {
    const p = Math.max(0, Math.min(1, Number(presion) || 0));
    const escala = 1 - 0.16 * p;
    const rot = (Number(rotGrados) || 0) - 6 * p;
    contenedor.style.transform = `translate3d(${(Number(x) || 0).toFixed(2)}px, ${(Number(y) || 0).toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${escala.toFixed(4)})`;
  }

  return { elemento: contenedor, actualizar };
}
