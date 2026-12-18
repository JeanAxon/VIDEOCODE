// Props, vehículos, pistas paramétricas y letreros 3D estilizados (libreria/estudio3d/props3d.js).
// 100% determinista con PRNG Mulberry32 con semilla y evaluación pura por tiempo/progreso.
import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';
import { crearMaterialEstilizado, crearTexturaPintada, agregarTinta } from './materiales3d.js';

const FUENTE_PROP = '"Montserrat", "Bahnschrift", "Futura Md BT", "Segoe UI", system-ui, sans-serif';

// ============================================================================
// Utilidades deterministas internas
// ============================================================================

function crearPrng(semilla = 1337) {
  let a = (Number(semilla) >>> 0) || 1;
  return function siguiente() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashCadena(texto = '') {
  const s = String(texto);
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function acotar(valor, min, max) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function aColorHex(valor, respaldo = '#3ad6c8') {
  try {
    return `#${new THREE.Color(valor).getHexString()}`;
  } catch {
    return respaldo;
  }
}

function aplicarTintaSegura(objetivo, opciones = {}) {
  if (!objetivo || typeof agregarTinta !== 'function') return;
  try {
    agregarTinta(objetivo, opciones);
  } catch {
    // Respaldo silencioso si la firma difiere en algún sub-nodo no-malla.
  }
}

function crearMaterialSeguro(opciones = {}) {
  if (typeof crearMaterialEstilizado === 'function') {
    try {
      return crearMaterialEstilizado(opciones);
    } catch {
      // Respaldo estándar calibrado.
    }
  }
  return new THREE.MeshStandardMaterial({
    color: opciones.color ?? 0xffffff,
    map: opciones.map ?? null,
    roughness: opciones.roughness ?? opciones.rugosidad ?? 0.58,
    metalness: opciones.metalness ?? opciones.metalicidad ?? 0.08,
    emissive: opciones.emissive ?? opciones.emisivo ?? 0x000000,
    emissiveIntensity: opciones.emissiveIntensity ?? opciones.intensidadEmisiva ?? 0,
    transparent: Boolean(opciones.transparent ?? opciones.transparente),
    opacity: opciones.opacity ?? opciones.opacidad ?? 1,
    side: opciones.side ?? THREE.FrontSide,
  });
}

function crearTexturaPintadaSegura(tipo, opciones = {}) {
  if (typeof crearTexturaPintada === 'function') {
    try {
      const tex = crearTexturaPintada(tipo, opciones);
      if (tex) return tex;
    } catch {
      // Continuamos al respaldo procedural local.
    }
  }
  return crearTexturaMaderaCanvas(opciones.colorBase || '#8b5e3c', opciones.semilla || 42);
}

// ============================================================================
// Texturas procedurales pintadas en Canvas 2D
// ============================================================================

function crearTexturaCarroceriaCanvas({ colorBase = '#3ad6c8', colorAcento = '#f5f1dc', etiqueta = '', estilo = 'sedan', semilla = 101 } = {}) {
  const rng = crearPrng(semilla);
  return crearTexturaLienzo(512, 512, (c, w, h) => {
    // Degradado sutil de pintura automotriz estilizada
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, colorBase);
    grad.addColorStop(0.65, colorBase);
    grad.addColorStop(1, '#18222a');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);

    // Pinceladas suaves de grano sutil
    c.globalAlpha = 0.06;
    for (let i = 0; i < 90; i += 1) {
      c.fillStyle = rng() > 0.5 ? '#ffffff' : '#000000';
      c.fillRect(rng() * w, rng() * h, 18 + rng() * 48, 2 + rng() * 4);
    }
    c.globalAlpha = 1;

    // Franja decorativa lateral o racing
    if (estilo === 'hot_rod') {
      c.fillStyle = colorAcento;
      c.fillRect(w * 0.38, 0, w * 0.08, h);
      c.fillRect(w * 0.54, 0, w * 0.08, h);
    } else {
      c.fillStyle = colorAcento;
      c.fillRect(0, h * 0.52, w, h * 0.075);
      c.fillStyle = '#1b2028';
      c.fillRect(0, h * 0.52, w, 4);
      c.fillRect(0, h * 0.595 - 4, w, 4);
    }

    // Líneas estilizadas de paneles/puertas
    c.strokeStyle = 'rgba(20, 24, 30, 0.35)';
    c.lineWidth = 4;
    c.strokeRect(24, 24, w - 48, h - 48);

    // Etiqueta / número opcional
    if (etiqueta) {
      c.save();
      c.fillStyle = '#fffaf0';
      c.strokeStyle = '#1b2028';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(w * 0.5, h * 0.34, 62, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      c.fillStyle = '#1b2028';
      c.font = `900 44px ${FUENTE_PROP}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(etiqueta).slice(0, 6).toUpperCase(), w * 0.5, h * 0.345);
      c.restore();
    }
  });
}

function crearTexturaParabrisasCanvas() {
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#9be7ff');
    grad.addColorStop(0.5, '#4aa3d6');
    grad.addColorStop(1, '#1e4b6e');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);

    // Reflejos diagonales estilo Pixar/cartoon
    c.fillStyle = 'rgba(255, 255, 255, 0.38)';
    c.beginPath();
    c.moveTo(w * 0.14, 0);
    c.lineTo(w * 0.34, 0);
    c.lineTo(w * 0.08, h);
    c.lineTo(-w * 0.08, h);
    c.closePath();
    c.fill();

    c.fillStyle = 'rgba(255, 255, 255, 0.22)';
    c.beginPath();
    c.moveTo(w * 0.44, 0);
    c.lineTo(w * 0.52, 0);
    c.lineTo(w * 0.28, h);
    c.lineTo(w * 0.2, h);
    c.closePath();
    c.fill();
  });
}

function crearTexturaMaderaCanvas(colorBase = '#8b5e3c', semilla = 77) {
  const rng = crearPrng(semilla);
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    c.fillStyle = colorBase;
    c.fillRect(0, 0, w, h);

    // Tablones y vetas
    for (let i = 0; i < 42; i += 1) {
      const y = rng() * h;
      c.strokeStyle = rng() > 0.45 ? 'rgba(42, 24, 12, 0.26)' : 'rgba(255, 224, 186, 0.14)';
      c.lineWidth = 1.5 + rng() * 4;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(w * 0.33, y + (rng() - 0.5) * 14, w * 0.66, y + (rng() - 0.5) * 14, w, y + (rng() - 0.5) * 8);
      c.stroke();
    }

    // Líneas de juntas y clavos
    c.fillStyle = 'rgba(28, 16, 8, 0.45)';
    for (let y = 64; y < h; y += 64) {
      c.fillRect(0, y, w, 3);
      for (let x = 24; x < w; x += 104) {
        c.beginPath();
        c.arc(x, y - 10, 3.2, 0, Math.PI * 2);
        c.fill();
      }
    }
  });
}

function crearTexturaAnillosToconCanvas(semilla = 212) {
  const rng = crearPrng(semilla);
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    c.fillStyle = '#e7c697';
    c.fillRect(0, 0, w, h);

    for (let r = 112; r >= 10; r -= 11) {
      c.strokeStyle = r % 22 === 0 ? '#b68552' : '#cfa06b';
      c.lineWidth = 3.5;
      c.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.2; a += 0.25) {
        const rr = r + Math.sin(a * 3 + r * 0.2) * 2.5 + (rng() - 0.5) * 1.2;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (a === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.stroke();
    }

    // Grietas radiales sutiles
    c.strokeStyle = '#6f4624';
    c.lineWidth = 2.5;
    for (let i = 0; i < 4; i += 1) {
      const ang = i * 1.55 + 0.4;
      c.beginPath();
      c.moveTo(cx + Math.cos(ang) * 14, cy + Math.sin(ang) * 14);
      c.lineTo(cx + Math.cos(ang) * 108, cy + Math.sin(ang) * 108);
      c.stroke();
    }
  });
}

function crearTexturaGloboCanvas(paleta = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f7f4ea']) {
  return crearTexturaLienzo(512, 256, (c, w, h) => {
    const gajos = 10;
    const anchoGajo = w / gajos;
    for (let i = 0; i < gajos; i += 1) {
      c.fillStyle = paleta[i % paleta.length];
      c.fillRect(i * anchoGajo, 0, anchoGajo + 1, h);
    }

    // Franja ecuatorial ornamental
    c.fillStyle = '#fff9ec';
    c.fillRect(0, h * 0.44, w, h * 0.12);
    c.fillStyle = '#1d2430';
    c.fillRect(0, h * 0.44, w, 4);
    c.fillRect(0, h * 0.56 - 4, w, 4);

    // Rombos en la banda central
    c.fillStyle = '#ef476f';
    for (let x = 16; x < w; x += 32) {
      c.beginPath();
      c.moveTo(x, h * 0.465);
      c.lineTo(x + 9, h * 0.5);
      c.lineTo(x, h * 0.535);
      c.lineTo(x - 9, h * 0.5);
      c.closePath();
      c.fill();
    }
  });
}

function crearTexturaTejasCanvas(colorBase = '#b84232', semilla = 309) {
  const rng = crearPrng(semilla);
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    c.fillStyle = colorBase;
    c.fillRect(0, 0, w, h);

    const filas = 8;
    const cols = 6;
    const fh = h / filas;
    const cw = w / cols;
    for (let f = 0; f < filas; f += 1) {
      const desfase = (f % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col += 1) {
        const x = col * cw + desfase;
        const y = f * fh;
        const tono = Math.round((rng() - 0.5) * 18);
        c.fillStyle = tono >= 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
        c.fillRect(x + 2, y + 2, cw - 4, fh - 4);
        c.strokeStyle = 'rgba(25, 14, 12, 0.35)';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(x + cw * 0.5, y + fh * 0.72, cw * 0.46, 0, Math.PI);
        c.stroke();
      }
    }
  });
}

function crearTexturaRelojCanvas() {
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    c.fillStyle = '#fff9eb';
    c.beginPath();
    c.arc(cx, cy, 118, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 10;
    c.strokeStyle = '#242933';
    c.stroke();

    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
      const r1 = i % 3 === 0 ? 84 : 94;
      c.lineWidth = i % 3 === 0 ? 7 : 4;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      c.lineTo(cx + Math.cos(a) * 106, cy + Math.sin(a) * 106);
      c.stroke();
    }

    // Manecillas (10:10 clásica de estudio)
    c.lineCap = 'round';
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx - 46, cy - 34);
    c.stroke();

    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + 62, cy - 42);
    c.stroke();

    c.fillStyle = '#c83e37';
    c.beginPath();
    c.arc(cx, cy, 10, 0, Math.PI * 2);
    c.fill();
  });
}

// ============================================================================
// Sub-componentes reutilizables
// ============================================================================

function crearRuedaEstilizada({ radio = 0.42, ancho = 0.26, bandaBlanca = true, deportiva = false } = {}) {
  const grupo = new THREE.Group();

  const matGoma = crearMaterialSeguro({ color: 0x22262e, roughness: 0.85, metalness: 0.05 });
  const matCromo = crearMaterialSeguro({ color: 0xe6edf5, roughness: 0.18, metalness: 0.88 });
  const matCentro = crearMaterialSeguro({ color: deportiva ? 0xd9383a : 0x3b4554, roughness: 0.35, metalness: 0.65 });

  // Neumático
  const geoLlanta = new THREE.CylinderGeometry(radio, radio, ancho, 20);
  geoLlanta.rotateZ(Math.PI * 0.5);
  const llanta = new THREE.Mesh(geoLlanta, matGoma);
  llanta.castShadow = true;
  llanta.receiveShadow = true;
  grupo.add(llanta);

  // Banda blanca retro
  if (bandaBlanca) {
    const matBlanco = crearMaterialSeguro({ color: 0xf7f3e6, roughness: 0.65, metalness: 0.02 });
    const geoBanda = new THREE.CylinderGeometry(radio * 0.78, radio * 0.78, ancho + 0.014, 18);
    geoBanda.rotateZ(Math.PI * 0.5);
    grupo.add(new THREE.Mesh(geoBanda, matBlanco));
  }

  // Rin cromado
  const geoRin = new THREE.CylinderGeometry(radio * 0.58, radio * 0.58, ancho + 0.028, 18);
  geoRin.rotateZ(Math.PI * 0.5);
  grupo.add(new THREE.Mesh(geoRin, matCromo));

  // Tapacubo central abombado
  const geoTapa = new THREE.SphereGeometry(radio * 0.28, 12, 10);
  geoTapa.scale(0.55, 1, 1);
  const tapaIzq = new THREE.Mesh(geoTapa, matCentro);
  tapaIzq.position.x = ancho * 0.5;
  const tapaDer = new THREE.Mesh(geoTapa, matCentro);
  tapaDer.position.x = -ancho * 0.5;
  grupo.add(tapaIzq, tapaDer);

  // Rayos / birlos para que el giro sea claramente visible al rodar
  const geoRayo = new THREE.BoxGeometry(ancho + 0.04, radio * 0.96, radio * 0.14);
  const numRayos = deportiva ? 5 : 4;
  for (let i = 0; i < numRayos; i += 1) {
    const rayo = new THREE.Mesh(geoRayo, matCromo);
    rayo.rotation.x = (i / numRayos) * Math.PI;
    grupo.add(rayo);
  }

  return grupo;
}

// ============================================================================
// 1. crearVehiculo3D
// ============================================================================

/**
 * Construye un vehículo 3D estilizado (estilo Pixar/cartoon) con texturas pintadas,
 * ruedas con rines cromados, faros, parabrisas, contorno `agregarTinta` y control
 * determinista de rodadura `girarRuedas(angulo)`.
 *
 * @param {'sedan_clasico'|'hot_rod'|'camioneta'|'carrito_montana'} [tipo='sedan_clasico']
 * @param {object} [opciones={}]
 */
export function crearVehiculo3D(
  tipo = 'sedan_clasico',
  { color = 0x3ad6c8, colorTecho = 0xf5f1dc, etiqueta = '' } = {}
) {
  const grupo = new THREE.Group();
  grupo.name = `vehiculo_${tipo}`;

  const carroceriaGrupo = new THREE.Group();
  grupo.add(carroceriaGrupo);

  const hexPrincipal = aColorHex(color, '#3ad6c8');
  const hexTecho = aColorHex(colorTecho, '#f5f1dc');
  const texCarroceria = crearTexturaCarroceriaCanvas({
    colorBase: hexPrincipal,
    colorAcento: hexTecho,
    etiqueta,
    estilo: tipo,
    semilla: hashCadena(`${tipo}_${hexPrincipal}_${etiqueta}`),
  });
  const texVidrio = crearTexturaParabrisasCanvas();

  const matCarroceria = crearMaterialSeguro({ color: 0xffffff, map: texCarroceria, roughness: 0.34, metalness: 0.18 });
  const matTecho = crearMaterialSeguro({ color: colorTecho, roughness: 0.42, metalness: 0.08 });
  const matCromo = crearMaterialSeguro({ color: 0xecf2f8, roughness: 0.16, metalness: 0.9 });
  const matOscuro = crearMaterialSeguro({ color: 0x20252e, roughness: 0.72, metalness: 0.15 });
  const matVidrio = crearMaterialSeguro({ color: 0xffffff, map: texVidrio, roughness: 0.14, metalness: 0.32 });
  const matFaro = crearMaterialSeguro({
    color: 0xfff7d6,
    emissive: 0xffe48f,
    emissiveIntensity: 0.85,
    roughness: 0.15,
  });
  const matTrasero = crearMaterialSeguro({
    color: 0xe63946,
    emissive: 0xc1121f,
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });

  const ruedas = [];
  const faros = [];

  const agregarFarosPares = (y, zFrente, zAtras, sepX, radio = 0.17) => {
    for (const lado of [-1, 1]) {
      const aro = new THREE.Mesh(new THREE.TorusGeometry(radio, 0.032, 10, 18), matCromo);
      aro.position.set(lado * sepX, y, zFrente);
      const foco = new THREE.Mesh(new THREE.SphereGeometry(radio * 0.88, 12, 10), matFaro);
      foco.scale.set(1, 1, 0.45);
      foco.position.set(lado * sepX, y, zFrente + 0.01);
      carroceriaGrupo.add(aro, foco);
      faros.push(foco);

      if (zAtras !== null) {
        const luzTrasera = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.08), matTrasero);
        luzTrasera.position.set(lado * sepX, y - 0.02, zAtras);
        carroceriaGrupo.add(luzTrasera);
      }
    }
  };

  if (tipo === 'hot_rod') {
    // Chasis alargado y perfil bajo
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 4.15), matCarroceria);
    cuerpo.position.set(0, 0.68, 0.05);
    cuerpo.castShadow = true;
    carroceriaGrupo.add(cuerpo);

    // Morro afinado
    const morro = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.54, 1.45), matCarroceria);
    morro.position.set(0, 0.72, 1.52);
    morro.rotation.x = 0.06;
    carroceriaGrupo.add(morro);

    // Cabina retrasada estilo hot rod
    const cabina = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.72, 1.52), matTecho);
    cabina.position.set(0, 1.32, -0.68);
    cabina.castShadow = true;
    carroceriaGrupo.add(cabina);

    const parabrisas = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.52, 0.12), matVidrio);
    parabrisas.position.set(0, 1.32, 0.08);
    parabrisas.rotation.x = -0.34;
    carroceriaGrupo.add(parabrisas);

    const ventanaLat = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.44, 1.15), matVidrio);
    ventanaLat.position.set(0, 1.32, -0.68);
    carroceriaGrupo.add(ventanaLat);

    // Motor supercharger cromado expuesto en el capó
    const bloqueMotor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.48, 0.92), matCromo);
    bloqueMotor.position.set(0, 1.14, 1.32);
    const tomaAire = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.56), matOscuro);
    tomaAire.position.set(0, 1.44, 1.42);
    carroceriaGrupo.add(bloqueMotor, tomaAire);

    // Escapes laterales cromados
    for (const lado of [-1, 1]) {
      const escape = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.25, 10), matCromo);
      escape.rotation.x = Math.PI * 0.5;
      escape.position.set(lado * 0.96, 0.48, 0.1);
      carroceriaGrupo.add(escape);
    }

    // Alerón trasero
    const aleron = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.1, 0.36), matTecho);
    aleron.position.set(0, 1.24, -1.96);
    aleron.rotation.x = 0.18;
    carroceriaGrupo.add(aleron);

    agregarFarosPares(0.74, 2.24, -2.04, 0.56, 0.16);

    // Ruedas traseras grandes + delanteras más compactas
    const posRuedas = [
      { x: -0.96, y: 0.4, z: 1.42, r: 0.4, w: 0.26 },
      { x: 0.96, y: 0.4, z: 1.42, r: 0.4, w: 0.26 },
      { x: -1.02, y: 0.54, z: -1.25, r: 0.54, w: 0.38 },
      { x: 1.02, y: 0.54, z: -1.25, r: 0.54, w: 0.38 },
    ];
    for (const p of posRuedas) {
      const rueda = crearRuedaEstilizada({ radio: p.r, ancho: p.w, bandaBlanca: false, deportiva: true });
      rueda.position.set(p.x, p.y, p.z);
      grupo.add(rueda);
      ruedas.push(rueda);
    }
  } else if (tipo === 'camioneta') {
    const texMaderaCaja = crearTexturaPintadaSegura('madera', { colorBase: '#8f5f3b', semilla: 91 });
    const matMadera = crearMaterialSeguro({ color: 0xffffff, map: texMaderaCaja, roughness: 0.78 });

    // Base chasis
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.72, 4.45), matCarroceria);
    base.position.set(0, 0.84, 0);
    base.castShadow = true;
    carroceriaGrupo.add(base);

    // Cabina frontal
    const cabina = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.95, 1.75), matTecho);
    cabina.position.set(0, 1.62, 0.52);
    cabina.castShadow = true;
    carroceriaGrupo.add(cabina);

    // Parabrisas y ventanas
    const parabrisas = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.66, 0.12), matVidrio);
    parabrisas.position.set(0, 1.64, 1.42);
    parabrisas.rotation.x = -0.18;
    const ventLat = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.58, 1.32), matVidrio);
    ventLat.position.set(0, 1.64, 0.52);
    carroceriaGrupo.add(parabrisas, ventLat);

    // Caja trasera con suelo de madera y barandas
    const pisoCaja = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.14, 1.85), matMadera);
    pisoCaja.position.set(0, 1.24, -1.24);
    carroceriaGrupo.add(pisoCaja);

    for (const lado of [-1, 1]) {
      const pared = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 1.92), matCarroceria);
      pared.position.set(lado * 0.95, 1.42, -1.24);
      const rielMadera = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 1.92), matMadera);
      rielMadera.position.set(lado * 0.95, 1.74, -1.24);
      carroceriaGrupo.add(pared, rielMadera);
    }

    // Parachoques cromados robustos y parrilla
    const parachoquesF = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 0.28), matCromo);
    parachoquesF.position.set(0, 0.56, 2.3);
    const parachoquesT = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 0.24), matCromo);
    parachoquesT.position.set(0, 0.56, -2.28);
    const parrilla = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.1), matCromo);
    parrilla.position.set(0, 0.88, 2.25);
    carroceriaGrupo.add(parachoquesF, parachoquesT, parrilla);

    agregarFarosPares(0.92, 2.25, -2.25, 0.72, 0.18);

    const posRuedas = [
      [-1.08, 0.5, 1.38],
      [1.08, 0.5, 1.38],
      [-1.08, 0.5, -1.32],
      [1.08, 0.5, -1.32],
    ];
    for (const [x, y, z] of posRuedas) {
      const rueda = crearRuedaEstilizada({ radio: 0.5, ancho: 0.34, bandaBlanca: false });
      rueda.position.set(x, y, z);
      grupo.add(rueda);
      ruedas.push(rueda);
    }
  } else if (tipo === 'carrito_montana') {
    // Vagón aerodinámico de montaña rusa
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.56, 2.38), matCarroceria);
    base.position.set(0, 0.52, 0);
    base.castShadow = true;
    carroceriaGrupo.add(base);

    // Nariz frontal redondeada
    const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 12), matCarroceria);
    nariz.scale.set(1.02, 0.44, 0.75);
    nariz.position.set(0, 0.56, 1.12);
    carroceriaGrupo.add(nariz);

    // Parachoques frontal de goma
    const defensa = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.09, 10, 18, Math.PI), matOscuro);
    defensa.rotation.x = Math.PI * 0.5;
    defensa.position.set(0, 0.46, 1.12);
    carroceriaGrupo.add(defensa);

    // Parabrisas deflector aerodinámico
    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.34, 0.1), matVidrio);
    visor.position.set(0, 0.96, 0.78);
    visor.rotation.x = -0.58;
    carroceriaGrupo.add(visor);

    // Asiento acolchado y respaldo alto
    const matAsiento = crearMaterialSeguro({ color: colorTecho, roughness: 0.65 });
    const asiento = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.24, 1.15), matAsiento);
    asiento.position.set(0, 0.78, -0.15);
    const respaldo = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.82, 0.24), matAsiento);
    respaldo.position.set(0, 1.16, -0.82);
    respaldo.rotation.x = -0.16;
    carroceriaGrupo.add(asiento, respaldo);

    // Barra de seguridad cromada con almohadilla
    const barraSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.32, 10), matCromo);
    barraSeg.rotation.z = Math.PI * 0.5;
    barraSeg.position.set(0, 1.02, 0.26);
    const almohadilla = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.86, 10), matOscuro);
    almohadilla.rotation.z = Math.PI * 0.5;
    almohadilla.position.set(0, 1.02, 0.26);
    carroceriaGrupo.add(barraSeg, almohadilla);

    agregarFarosPares(0.58, 1.62, -1.2, 0.46, 0.13);

    // 4 ruedas guía de acero bajo el vagón
    const posRuedas = [
      [-0.64, 0.22, 0.76],
      [0.64, 0.22, 0.76],
      [-0.64, 0.22, -0.76],
      [0.64, 0.22, -0.76],
    ];
    for (const [x, y, z] of posRuedas) {
      const rueda = crearRuedaEstilizada({ radio: 0.22, ancho: 0.16, bandaBlanca: false });
      rueda.position.set(x, y, z);
      grupo.add(rueda);
      ruedas.push(rueda);
    }
  } else {
    // 'sedan_clasico' (por defecto) — estilo retro Pixar redondeado
    const chasis = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.74, 4.18), matCarroceria);
    chasis.position.set(0, 0.74, 0);
    chasis.castShadow = true;
    chasis.receiveShadow = true;
    carroceriaGrupo.add(chasis);

    // Capó abombado frontal
    const capo = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.24, 1.36), matCarroceria);
    capo.position.set(0, 1.12, 1.24);
    capo.rotation.x = 0.08;
    carroceriaGrupo.add(capo);

    // Cabina y techo en color contrastante
    const cabina = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.78, 2.02), matTecho);
    cabina.position.set(0, 1.48, -0.22);
    cabina.castShadow = true;
    carroceriaGrupo.add(cabina);

    // Moldura de techo redondeada
    const techoSup = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.16, 1.84), matTecho);
    techoSup.position.set(0, 1.9, -0.22);
    carroceriaGrupo.add(techoSup);

    // Parabrisas delantero y trasero
    const parabrisasF = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.58, 0.1), matVidrio);
    parabrisasF.position.set(0, 1.48, 0.8);
    parabrisasF.rotation.x = -0.28;
    const parabrisasT = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.52, 0.1), matVidrio);
    parabrisasT.position.set(0, 1.48, -1.24);
    parabrisasT.rotation.x = 0.3;
    const ventLat = new THREE.Mesh(new THREE.BoxGeometry(1.73, 0.52, 1.56), matVidrio);
    ventLat.position.set(0, 1.48, -0.22);
    carroceriaGrupo.add(parabrisasF, parabrisasT, ventLat);

    // Parachoques cromados y parrilla vintage
    const defensaF = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.2, 0.24), matCromo);
    defensaF.position.set(0, 0.46, 2.16);
    const defensaT = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.2, 0.24), matCromo);
    defensaT.position.set(0, 0.46, -2.16);
    const parrilla = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.32, 0.1), matCromo);
    parrilla.position.set(0, 0.78, 2.11);
    carroceriaGrupo.add(defensaF, defensaT, parrilla);

    // Espejos laterales
    for (const lado of [-1, 1]) {
      const espejo = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), matCromo);
      espejo.scale.set(1.2, 0.8, 0.7);
      espejo.position.set(lado * 1.02, 1.24, 0.62);
      carroceriaGrupo.add(espejo);
    }

    agregarFarosPares(0.82, 2.11, -2.12, 0.68, 0.18);

    // 4 ruedas con banda blanca retro
    const posRuedas = [
      [-0.98, 0.42, 1.28],
      [0.98, 0.42, 1.28],
      [-0.98, 0.42, -1.28],
      [0.98, 0.42, -1.28],
    ];
    for (const [x, y, z] of posRuedas) {
      const rueda = crearRuedaEstilizada({ radio: 0.42, ancho: 0.26, bandaBlanca: true });
      rueda.position.set(x, y, z);
      grupo.add(rueda);
      ruedas.push(rueda);
    }
  }

  aplicarTintaSegura(carroceriaGrupo, { grosor: 0.028, color: 0x181c22 });

  return {
    grupo,
    carroceria: carroceriaGrupo,
    ruedas,
    faros,
    /**
     * Asigna de forma determinista el ángulo de giro (radianes) de todas las ruedas.
     */
    girarRuedas(angulo = 0) {
      const a = Number.isFinite(angulo) ? angulo : 0;
      for (const r of ruedas) {
        r.rotation.x = a;
      }
    },
    /**
     * Inclina ligeramente la carrocería (suspensión al acelerar/frenar/curvar).
     */
    establecerSuspension(pitch = 0, roll = 0, reboteY = 0) {
      carroceriaGrupo.rotation.x = Number.isFinite(pitch) ? pitch : 0;
      carroceriaGrupo.rotation.z = Number.isFinite(roll) ? roll : 0;
      carroceriaGrupo.position.y = Number.isFinite(reboteY) ? reboteY : 0;
    },
  };
}

// ============================================================================
// 2. crearPistaParametrica3D
// ============================================================================

function normalizarPuntosVec3(puntosVec3) {
  if (!Array.isArray(puntosVec3) || puntosVec3.length < 2) {
    return [
      new THREE.Vector3(-8, 1.5, 0),
      new THREE.Vector3(-2, 4.2, -2),
      new THREE.Vector3(4, 2.2, 2),
      new THREE.Vector3(10, 3.5, 0),
    ];
  }
  return puntosVec3.map((p) => {
    if (p instanceof THREE.Vector3) return p.clone();
    if (Array.isArray(p)) return new THREE.Vector3(Number(p[0]) || 0, Number(p[1]) || 0, Number(p[2]) || 0);
    if (p && typeof p === 'object') return new THREE.Vector3(Number(p.x) || 0, Number(p.y) || 0, Number(p.z) || 0);
    return new THREE.Vector3();
  });
}

function calcularMarcoEnCurva(curva, u) {
  const uAcotado = acotar(u, 0, 1);
  const posicion = curva.getPointAt(uAcotado);
  const tangente = curva.getTangentAt(uAcotado).normalize();
  const arribaMundo = Math.abs(tangente.y) > 0.96 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
  const lateral = new THREE.Vector3().crossVectors(arribaMundo, tangente).normalize();
  const normal = new THREE.Vector3().crossVectors(tangente, lateral).normalize();
  return { posicion, tangente, lateral, normal };
}

/**
 * Construye una pista paramétrica 3D (montaña rusa de celosía, puente de madera o monorriel tubo)
 * con pilares opcionales y posicionador determinista `posicionar(obj, u, desfase)`.
 */
export function crearPistaParametrica3D(
  puntosVec3,
  { estilo = 'celosia', colorMetal = 0x2f3640, colorSoportes = 0x7c5c3e, conPilares = true, muestras = 110 } = {}
) {
  const grupo = new THREE.Group();
  grupo.name = `pista_${estilo}`;

  const puntos = normalizarPuntosVec3(puntosVec3);
  const curva = new THREE.CatmullRomCurve3(puntos, false, 'catmullrom', 0.5);
  const nMuestras = Math.max(16, Math.round(Number(muestras) || 110));

  const matMetal = crearMaterialSeguro({ color: colorMetal, roughness: 0.36, metalness: 0.72 });
  const matAceroClaro = crearMaterialSeguro({ color: 0xd0d8e2, roughness: 0.25, metalness: 0.82 });
  const matSoporte = crearMaterialSeguro({ color: colorSoportes, roughness: 0.72, metalness: 0.14 });
  const matZapata = crearMaterialSeguro({ color: 0x8f969e, roughness: 0.88, metalness: 0.05 });

  const ptsIzq = [];
  const ptsDer = [];
  const ptsEspina = [];
  const anchoVia = estilo === 'madera' ? 1.55 : 1.18;
  const profundidadEspina = 0.58;

  for (let i = 0; i <= nMuestras; i += 1) {
    const u = i / nMuestras;
    const { posicion, lateral, normal } = calcularMarcoEnCurva(curva, u);
    ptsIzq.push(posicion.clone().addScaledVector(lateral, -anchoVia * 0.5));
    ptsDer.push(posicion.clone().addScaledVector(lateral, anchoVia * 0.5));
    ptsEspina.push(posicion.clone().addScaledVector(normal, -profundidadEspina));
  }

  const curvaIzq = new THREE.CatmullRomCurve3(ptsIzq);
  const curvaDer = new THREE.CatmullRomCurve3(ptsDer);
  const curvaEspina = new THREE.CatmullRomCurve3(ptsEspina);

  if (estilo === 'tubo') {
    // Monorriel / tubo grueso con riel guía superior y anillos periódicos
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, nMuestras, 0.34, 12, false), matMetal);
    tubo.castShadow = true;
    tubo.receiveShadow = true;
    grupo.add(tubo);

    const ptsGuia = [];
    for (let i = 0; i <= nMuestras; i += 1) {
      const { posicion, normal } = calcularMarcoEnCurva(curva, i / nMuestras);
      ptsGuia.push(posicion.clone().addScaledVector(normal, 0.36));
    }
    const rielGuia = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsGuia), nMuestras, 0.08, 8, false),
      matAceroClaro
    );
    grupo.add(rielGuia);

    const pasoAnillo = Math.max(4, Math.floor(nMuestras / 24));
    const geoAnillo = new THREE.TorusGeometry(0.39, 0.055, 8, 16);
    for (let i = 0; i <= nMuestras; i += pasoAnillo) {
      const { posicion, tangente, normal, lateral } = calcularMarcoEnCurva(curva, i / nMuestras);
      const anillo = new THREE.Mesh(geoAnillo, matSoporte);
      anillo.position.copy(posicion);
      const m = new THREE.Matrix4().makeBasis(lateral, normal, tangente);
      anillo.quaternion.setFromRotationMatrix(m);
      grupo.add(anillo);
    }
  } else if (estilo === 'madera') {
    const texMadera = crearTexturaPintadaSegura('madera', {
      colorBase: aColorHex(colorSoportes, '#7c5c3e'),
      semilla: 515,
    });
    const matMadera = crearMaterialSeguro({ color: 0xffffff, map: texMadera, roughness: 0.78 });

    // Rieles metálicos delgados sobre vigas de madera
    const rielIzq = new THREE.Mesh(new THREE.TubeGeometry(curvaIzq, nMuestras, 0.075, 8, false), matAceroClaro);
    const rielDer = new THREE.Mesh(new THREE.TubeGeometry(curvaDer, nMuestras, 0.075, 8, false), matAceroClaro);
    rielIzq.castShadow = true;
    rielDer.castShadow = true;
    grupo.add(rielIzq, rielDer);

    // Tablones / durmientes
    const geoTablon = new THREE.BoxGeometry(anchoVia + 0.55, 0.14, 0.34);
    const pasoTablon = Math.max(2, Math.floor(nMuestras / 42));
    for (let i = 0; i <= nMuestras; i += pasoTablon) {
      const { posicion, tangente, normal, lateral } = calcularMarcoEnCurva(curva, i / nMuestras);
      const tablon = new THREE.Mesh(geoTablon, matMadera);
      tablon.position.copy(posicion).addScaledVector(normal, -0.1);
      const m = new THREE.Matrix4().makeBasis(lateral, normal, tangente);
      tablon.quaternion.setFromRotationMatrix(m);
      tablon.castShadow = true;
      tablon.receiveShadow = true;
      grupo.add(tablon);
    }
  } else {
    // 'celosia' (por defecto) — rieles gemelos + espina inferior + costillas triangulares
    const rielIzq = new THREE.Mesh(new THREE.TubeGeometry(curvaIzq, nMuestras, 0.095, 10, false), matAceroClaro);
    const rielDer = new THREE.Mesh(new THREE.TubeGeometry(curvaDer, nMuestras, 0.095, 10, false), matAceroClaro);
    const espina = new THREE.Mesh(new THREE.TubeGeometry(curvaEspina, nMuestras, 0.14, 10, false), matMetal);
    rielIzq.castShadow = true;
    rielDer.castShadow = true;
    espina.castShadow = true;
    grupo.add(rielIzq, rielDer, espina);

    // Costillas triangulares que conectan ambos rieles con la espina central
    const geoTravesano = new THREE.BoxGeometry(anchoVia + 0.12, 0.08, 0.12);
    const largoDiag = Math.hypot(anchoVia * 0.5, profundidadEspina);
    const geoDiag = new THREE.CylinderGeometry(0.045, 0.045, largoDiag, 6);
    const angDiag = Math.atan2(anchoVia * 0.5, profundidadEspina);
    const pasoCostilla = Math.max(2, Math.floor(nMuestras / 36));

    for (let i = 0; i <= nMuestras; i += pasoCostilla) {
      const { posicion, tangente, normal, lateral } = calcularMarcoEnCurva(curva, i / nMuestras);
      const costilla = new THREE.Group();
      costilla.position.copy(posicion);
      const m = new THREE.Matrix4().makeBasis(lateral, normal, tangente);
      costilla.quaternion.setFromRotationMatrix(m);

      const trav = new THREE.Mesh(geoTravesano, matMetal);
      costilla.add(trav);

      const diagIzq = new THREE.Mesh(geoDiag, matMetal);
      diagIzq.position.set(-anchoVia * 0.25, -profundidadEspina * 0.5, 0);
      diagIzq.rotation.z = angDiag;
      const diagDer = new THREE.Mesh(geoDiag, matMetal);
      diagDer.position.set(anchoVia * 0.25, -profundidadEspina * 0.5, 0);
      diagDer.rotation.z = -angDiag;

      costilla.add(diagIzq, diagDer);
      grupo.add(costilla);
    }
  }

  // Pilares de soporte hasta el suelo (y = 0)
  if (conPilares) {
    const numPilares = Math.max(3, Math.min(14, Math.round(curva.getLength() / 4.2)));
    for (let i = 1; i < numPilares; i += 1) {
      const u = i / numPilares;
      const { posicion } = calcularMarcoEnCurva(curva, u);
      const altoPilar = posicion.y - (estilo === 'celosia' ? profundidadEspina : 0.18);
      if (altoPilar <= 0.35) continue;

      const columna = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, altoPilar, 10), matSoporte);
      columna.position.set(posicion.x, altoPilar * 0.5, posicion.z);
      columna.castShadow = true;
      columna.receiveShadow = true;
      grupo.add(columna);

      const zapata = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.28, 10), matZapata);
      zapata.position.set(posicion.x, 0.14, posicion.z);
      zapata.receiveShadow = true;
      grupo.add(zapata);
    }
  }

  aplicarTintaSegura(grupo, { grosor: 0.02, color: 0x16191f });

  /**
   * Posiciona y orienta determinísticamente un objeto 3D (o fachada `{ grupo }`) sobre la curva.
   */
  function posicionar(obj, u = 0, desfase = 0.45) {
    const nodo = obj?.grupo || obj;
    const marco = calcularMarcoEnCurva(curva, u);
    let arriba = 0.45;
    let lateral = 0;
    let adelante = 0;

    if (typeof desfase === 'number' && Number.isFinite(desfase)) {
      arriba = desfase;
    } else if (desfase instanceof THREE.Vector3) {
      lateral = desfase.x;
      arriba = desfase.y;
      adelante = desfase.z;
    } else if (desfase && typeof desfase === 'object') {
      arriba = Number.isFinite(desfase.arriba) ? desfase.arriba : Number.isFinite(desfase.y) ? desfase.y : 0.45;
      lateral = Number.isFinite(desfase.lateral) ? desfase.lateral : Number.isFinite(desfase.x) ? desfase.x : 0;
      adelante = Number.isFinite(desfase.adelante) ? desfase.adelante : Number.isFinite(desfase.z) ? desfase.z : 0;
    }

    const posFinal = marco.posicion
      .clone()
      .addScaledVector(marco.normal, arriba)
      .addScaledVector(marco.lateral, lateral)
      .addScaledVector(marco.tangente, adelante);

    if (nodo && nodo.position && nodo.quaternion) {
      nodo.position.copy(posFinal);
      const matriz = new THREE.Matrix4().makeBasis(marco.lateral, marco.normal, marco.tangente);
      nodo.quaternion.setFromRotationMatrix(matriz);
    }

    return { ...marco, posicion: posFinal };
  }

  return { grupo, curva, posicionar };
}

// ============================================================================
// 3. crearLetrero3D
// ============================================================================

function crearTexturaLetreroCanvas(texto, { estilo = 'colgante', fondo = '#f7efe0', colorTexto = '#b82525', borde = '#b82525', anchoPx = 1024, altoPx = 256 } = {}) {
  return crearTexturaLienzo(anchoPx, altoPx, (c, w, h) => {
    const esBlueprint = estilo === 'blueprint';
    const esSenal = estilo === 'senal_vial';

    const bg = esBlueprint ? '#123e73' : esSenal ? '#f7c92a' : fondo;
    const fg = esBlueprint ? '#eef6ff' : esSenal ? '#181c22' : colorTexto;
    const br = esBlueprint ? '#7cc4ff' : esSenal ? '#181c22' : borde;

    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    if (esBlueprint) {
      // Cuadrícula técnica de plano arquitectónico
      c.strokeStyle = 'rgba(154, 212, 255, 0.22)';
      c.lineWidth = 2;
      for (let x = 0; x <= w; x += 32) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, h);
        c.stroke();
      }
      for (let y = 0; y <= h; y += 32) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }
      c.strokeStyle = 'rgba(220, 240, 255, 0.65)';
      c.lineWidth = 6;
      c.strokeRect(18, 18, w - 36, h - 36);
      c.lineWidth = 2;
      c.strokeRect(30, 30, w - 60, h - 60);
    } else {
      // Marco doble y remaches en las esquinas
      c.strokeStyle = br;
      c.lineWidth = Math.max(10, Math.round(Math.min(w, h) * 0.055));
      c.strokeRect(14, 14, w - 28, h - 28);

      c.lineWidth = 4;
      c.strokeRect(32, 32, w - 64, h - 64);

      c.fillStyle = br;
      for (const [rx, ry] of [
        [46, 46],
        [w - 46, 46],
        [46, h - 46],
        [w - 46, h - 46],
      ]) {
        c.beginPath();
        c.arc(rx, ry, 7, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Auto-ajuste de texto centrado
    const contenido = String(texto || '').trim() || 'ESTUDIO 3D';
    const margenX = esSenal ? w * 0.24 : w * 0.1;
    const anchoDisp = w - margenX * 2;
    let fs = Math.round(h * (esSenal ? 0.24 : 0.44));
    c.textAlign = 'center';
    c.textBaseline = 'middle';

    while (fs > 22) {
      c.font = `900 ${fs}px ${FUENTE_PROP}`;
      if (c.measureText(contenido).width <= anchoDisp) break;
      fs -= 4;
    }

    c.fillStyle = fg;
    c.fillText(contenido, w * 0.5, h * 0.52);
  });
}

/**
 * Crea un letrero 3D con textura tipográfica nítida en Canvas 2D.
 * Soporta `'colgante'`, `'arco'`, `'senal_vial'` y `'blueprint'`.
 */
export function crearLetrero3D(
  texto,
  {
    estilo = 'colgante',
    ancho = 5.5,
    alto = 1.1,
    fondo = '#f7efe0',
    colorTexto = '#b82525',
    borde = '#b82525',
  } = {}
) {
  const grupo = new THREE.Group();
  grupo.name = `letrero_${estilo}`;

  const esSenal = estilo === 'senal_vial';
  const esBlueprint = estilo === 'blueprint';

  const anchoPx = esSenal ? 512 : 1024;
  const altoPx = esSenal ? 512 : Math.max(256, Math.round((alto / Math.max(0.5, ancho)) * 1024));

  const tex = crearTexturaLetreroCanvas(texto, { estilo, fondo, colorTexto, borde, anchoPx, altoPx });
  const matCara = crearMaterialSeguro({ color: 0xffffff, map: tex, roughness: 0.42, metalness: 0.06 });
  const matMarco = crearMaterialSeguro({
    color: esBlueprint ? 0x8b5e3c : esSenal ? 0x22262e : borde,
    roughness: 0.55,
    metalness: esBlueprint ? 0.05 : 0.28,
  });
  const matMetal = crearMaterialSeguro({ color: 0x3b424d, roughness: 0.35, metalness: 0.72 });

  let mallaTablero = null;

  if (estilo === 'senal_vial') {
    const lado = Math.min(Math.max(1.2, alto * 1.45), 2.4);
    const posteAlto = 3.2;
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, posteAlto, 10), matMetal);
    poste.position.y = posteAlto * 0.5;
    poste.castShadow = true;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.22, 10), matMarco);
    base.position.y = 0.11;
    grupo.add(poste, base);

    const rombo = new THREE.Mesh(new THREE.BoxGeometry(lado, lado, 0.1), [
      matMarco,
      matMarco,
      matMarco,
      matMarco,
      matCara,
      matMarco,
    ]);
    rombo.position.set(0, posteAlto - 0.1, 0.09);
    rombo.rotation.z = Math.PI * 0.25;
    rombo.castShadow = true;
    grupo.add(rombo);
    mallaTablero = rombo;
  } else if (estilo === 'blueprint') {
    const anchoTab = Math.max(2.6, ancho * 0.75);
    const altoTab = Math.max(1.8, alto * 1.8);

    // Caballete de madera en A
    const texMadera = crearTexturaPintadaSegura('madera', { colorBase: '#8c5f3c', semilla: 604 });
    const matMadera = crearMaterialSeguro({ color: 0xffffff, map: texMadera, roughness: 0.75 });

    for (const lado of [-1, 1]) {
      const pata = new THREE.Mesh(new THREE.BoxGeometry(0.14, altoTab + 1.5, 0.14), matMadera);
      pata.position.set(lado * (anchoTab * 0.34), (altoTab + 1.3) * 0.5, 0.05);
      pata.rotation.z = lado * 0.11;
      pata.rotation.x = -0.14;
      pata.castShadow = true;
      grupo.add(pata);
    }
    const pataTrasera = new THREE.Mesh(new THREE.BoxGeometry(0.14, altoTab + 1.4, 0.14), matMadera);
    pataTrasera.position.set(0, (altoTab + 1.2) * 0.5, -0.78);
    pataTrasera.rotation.x = 0.36;
    grupo.add(pataTrasera);

    const repisa = new THREE.Mesh(new THREE.BoxGeometry(anchoTab + 0.3, 0.12, 0.28), matMadera);
    repisa.position.set(0, 1.15, 0.2);
    grupo.add(repisa);

    const tablero = new THREE.Mesh(new THREE.BoxGeometry(anchoTab, altoTab, 0.12), [
      matMadera,
      matMadera,
      matMadera,
      matMadera,
      matCara,
      matMadera,
    ]);
    tablero.position.set(0, 1.15 + altoTab * 0.5, 0.1);
    tablero.rotation.x = -0.14;
    tablero.castShadow = true;
    grupo.add(tablero);
    mallaTablero = tablero;
  } else if (estilo === 'arco') {
    const alturaPoste = 3.8;
    const sepPostes = ancho * 0.5 + 0.32;

    for (const lado of [-1, 1]) {
      const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, alturaPoste, 12), matMetal);
      poste.position.set(lado * sepPostes, alturaPoste * 0.5, 0);
      poste.castShadow = true;
      const zapata = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.68), matMarco);
      zapata.position.set(lado * sepPostes, 0.18, 0);
      grupo.add(poste, zapata);
    }

    const vigaSup = new THREE.Mesh(new THREE.BoxGeometry(ancho + 1.0, 0.22, 0.26), matMetal);
    vigaSup.position.set(0, alturaPoste + 0.08, 0);
    grupo.add(vigaSup);

    const tablero = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, 0.18), [
      matMarco,
      matMarco,
      matMarco,
      matMarco,
      matCara,
      matCara,
    ]);
    tablero.position.set(0, alturaPoste - alto * 0.55, 0);
    tablero.castShadow = true;
    grupo.add(tablero);
    mallaTablero = tablero;
  } else {
    // 'colgante' (por defecto)
    const tablero = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, 0.16), [
      matMarco,
      matMarco,
      matMarco,
      matMarco,
      matCara,
      matCara,
    ]);
    tablero.castShadow = true;
    grupo.add(tablero);
    mallaTablero = tablero;

    const largoCable = 1.15;
    for (const lado of [-1, 1]) {
      const x = lado * (ancho * 0.38);
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, largoCable, 8), matMetal);
      cable.position.set(x, alto * 0.5 + largoCable * 0.5, 0);
      const argolla = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 14), matMetal);
      argolla.position.set(x, alto * 0.5 + 0.04, 0);
      grupo.add(cable, argolla);
    }
  }

  aplicarTintaSegura(grupo, { grosor: 0.022, color: 0x16191f });

  function actualizarTexto(nuevoTexto) {
    const nuevaTex = crearTexturaLetreroCanvas(nuevoTexto, { estilo, fondo, colorTexto, borde, anchoPx, altoPx });
    if (matCara.map && typeof matCara.map.dispose === 'function') {
      matCara.map.dispose();
    }
    matCara.map = nuevaTex;
    matCara.needsUpdate = true;
  }

  return { grupo, mallaTablero, actualizarTexto };
}

// ============================================================================
// 4. crearPropEscena3D
// ============================================================================

/**
 * Fábrica de props de escena 3D pulidos listos para usar:
 * `'telescopio_farol'`, `'tocon_mazo'`, `'globo_flotante'`,
 * `'grua_construccion'`, `'andamio_madera'`, `'estacion_techada'`.
 */
export function crearPropEscena3D(tipo, opciones = {}) {
  const grupo = new THREE.Group();
  grupo.name = `prop_${tipo}`;

  const matMadera = crearMaterialSeguro({
    color: 0xffffff,
    map: crearTexturaPintadaSegura('madera', { colorBase: opciones.colorMadera || '#8c5e3c', semilla: hashCadena(tipo) }),
    roughness: 0.78,
  });
  const matMetalOscuro = crearMaterialSeguro({ color: 0x2e343e, roughness: 0.42, metalness: 0.72 });
  const matLaton = crearMaterialSeguro({ color: 0xd9a84e, roughness: 0.24, metalness: 0.85 });
  const matLuzCalida = crearMaterialSeguro({
    color: 0xfff3c4,
    emissive: 0xffc857,
    emissiveIntensity: 1.0,
    roughness: 0.18,
  });

  const extras = {};

  if (tipo === 'telescopio_farol') {
    // Trípode de madera con pivote de latón
    for (let i = 0; i < 3; i += 1) {
      const ang = (i / 3) * Math.PI * 2;
      const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 1.85, 8), matMadera);
      pata.position.set(Math.cos(ang) * 0.36, 0.86, Math.sin(ang) * 0.36);
      pata.rotation.z = Math.cos(ang) * 0.28;
      pata.rotation.x = -Math.sin(ang) * 0.28;
      pata.castShadow = true;
      grupo.add(pata);
    }

    const pivote = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), matLaton);
    pivote.position.y = 1.72;
    grupo.add(pivote);

    // Tubo del telescopio de latón
    const tuboGrupo = new THREE.Group();
    tuboGrupo.position.y = 1.82;
    tuboGrupo.rotation.x = -0.34;
    const tuboPrincipal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.085, 1.55, 14), matLaton);
    tuboPrincipal.rotation.x = Math.PI * 0.5;
    const lente = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.125, 0.05, 14),
      crearMaterialSeguro({ color: 0x7bdff2, roughness: 0.12, metalness: 0.3 })
    );
    lente.rotation.x = Math.PI * 0.5;
    lente.position.z = 0.78;
    tuboGrupo.add(tuboPrincipal, lente);
    grupo.add(tuboGrupo);

    // Farol lateral sobre poste clásico
    const posteFarol = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.8, 10), matMetalOscuro);
    posteFarol.position.set(1.1, 1.4, -0.3);
    const brazo = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.06), matMetalOscuro);
    brazo.position.set(0.85, 2.75, -0.3);
    const vidrioFarol = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 8), matLuzCalida);
    vidrioFarol.position.set(0.6, 2.48, -0.3);
    const sombreroFarol = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 8), matMetalOscuro);
    sombreroFarol.position.set(0.6, 2.72, -0.3);
    grupo.add(posteFarol, brazo, vidrioFarol, sombreroFarol);

    extras.telescopio = tuboGrupo;
  } else if (tipo === 'tocon_mazo') {
    const texAnillos = crearTexturaAnillosToconCanvas(212);
    const matAnillos = crearMaterialSeguro({ color: 0xffffff, map: texAnillos, roughness: 0.82 });
    const matCorteza = crearMaterialSeguro({
      color: 0xffffff,
      map: crearTexturaMaderaCanvas('#614027', 313),
      roughness: 0.9,
    });

    const tocon = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.82, 0.92, 16), [
      matCorteza,
      matAnillos,
      matCorteza,
    ]);
    tocon.position.y = 0.46;
    tocon.castShadow = true;
    tocon.receiveShadow = true;
    grupo.add(tocon);

    // Mazo apoyado / clavado con ángulo expresivo
    const mazo = new THREE.Group();
    mazo.position.set(0.12, 0.96, 0.04);
    mazo.rotation.z = -0.36;
    mazo.rotation.y = 0.25;

    const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.35, 10), matMadera);
    mango.position.y = 0.55;
    const cabeza = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 12), matMetalOscuro);
    cabeza.rotation.z = Math.PI * 0.5;
    cabeza.position.y = 1.12;
    const banda = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.14, 12), matLaton);
    banda.rotation.z = Math.PI * 0.5;
    banda.position.y = 1.12;
    mazo.add(mango, cabeza, banda);
    grupo.add(mazo);
    extras.mazo = mazo;
  } else if (tipo === 'globo_flotante') {
    const texGlobo = crearTexturaGloboCanvas(opciones.paleta);
    const matGlobo = crearMaterialSeguro({ color: 0xffffff, map: texGlobo, roughness: 0.45 });
    const matMimbre = crearMaterialSeguro({
      color: 0xffffff,
      map: crearTexturaMaderaCanvas('#b8894c', 419),
      roughness: 0.86,
    });

    const envolvente = new THREE.Mesh(new THREE.SphereGeometry(1.45, 22, 16), matGlobo);
    envolvente.scale.set(1, 1.18, 1);
    envolvente.position.y = 3.2;
    envolvente.castShadow = true;
    grupo.add(envolvente);

    const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.42, 14), matMetalOscuro);
    cuello.position.y = 1.56;
    grupo.add(cuello);

    const canasta = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.68, 0.86), matMimbre);
    canasta.position.y = 0.42;
    canasta.castShadow = true;
    grupo.add(canasta);

    // 4 cuerdas tensoras
    for (const [cx, cz] of [
      [-0.36, -0.36],
      [0.36, -0.36],
      [-0.36, 0.36],
      [0.36, 0.36],
    ]) {
      const cuerda = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.92, 6), matLaton);
      cuerda.position.set(cx, 1.12, cz);
      grupo.add(cuerda);
    }

    extras.animar = (t = 0) => {
      grupo.position.y = Math.sin(t * 1.4) * 0.22;
      grupo.rotation.z = Math.sin(t * 0.95) * 0.05;
    };
  } else if (tipo === 'grua_construccion') {
    const matAmarillo = crearMaterialSeguro({ color: opciones.color || 0xf4b928, roughness: 0.4, metalness: 0.38 });
    const matConcreto = crearMaterialSeguro({ color: 0x9aa2ab, roughness: 0.9 });

    // Base y torre vertical
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 1.6), matConcreto);
    base.position.y = 0.225;
    grupo.add(base);

    const alturaTorre = 6.2;
    for (const [px, pz] of [
      [-0.36, -0.36],
      [0.36, -0.36],
      [-0.36, 0.36],
      [0.36, 0.36],
    ]) {
      const mastil = new THREE.Mesh(new THREE.BoxGeometry(0.12, alturaTorre, 0.12), matAmarillo);
      mastil.position.set(px, alturaTorre * 0.5 + 0.4, pz);
      mastil.castShadow = true;
      grupo.add(mastil);
    }

    // Travesaños de celosía de la torre
    for (let y = 1.0; y < alturaTorre; y += 0.95) {
      const aro = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.09, 0.82), matAmarillo);
      aro.position.y = y;
      grupo.add(aro);
    }

    // Conjunto giratorio superior (cabina + pluma + contrapeso + gancho)
    const plumaGrupo = new THREE.Group();
    plumaGrupo.position.y = alturaTorre + 0.4;
    grupo.add(plumaGrupo);

    const cabina = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.96, 1.05), matAmarillo);
    cabina.position.set(0.55, 0.15, 0.4);
    const vidrioCab = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.52, 0.72),
      crearMaterialSeguro({ color: 0xffffff, map: crearTexturaParabrisasCanvas(), roughness: 0.15 })
    );
    vidrioCab.position.set(0.55, 0.22, 0.52);
    plumaGrupo.add(cabina, vidrioCab);

    const pluma = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 7.6), matAmarillo);
    pluma.position.set(0, 0.7, 1.9);
    pluma.castShadow = true;
    plumaGrupo.add(pluma);

    const contrapeso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 1.2), matConcreto);
    contrapeso.position.set(0, 0.65, -2.0);
    plumaGrupo.add(contrapeso);

    const cableGancho = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6), matMetalOscuro);
    cableGancho.position.set(0, -0.7, 4.4);
    const gancho = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 8, 14, Math.PI * 1.4), matMetalOscuro);
    gancho.position.set(0, -1.95, 4.4);
    plumaGrupo.add(cableGancho, gancho);

    extras.pluma = plumaGrupo;
    extras.ajustarGancho = (progresoCable = 0.5, giroPluma = 0) => {
      const p = acotar(progresoCable, 0.15, 1);
      plumaGrupo.rotation.y = Number.isFinite(giroPluma) ? giroPluma : 0;
      cableGancho.scale.y = p;
      cableGancho.position.y = 0.45 - p * 1.2;
      gancho.position.y = 0.45 - p * 2.45;
    };
  } else if (tipo === 'andamio_madera') {
    const ancho = 3.2;
    const fondo = 1.25;
    const alto = 2.8;

    for (const [px, pz] of [
      [-ancho * 0.5, -fondo * 0.5],
      [ancho * 0.5, -fondo * 0.5],
      [-ancho * 0.5, fondo * 0.5],
      [ancho * 0.5, fondo * 0.5],
    ]) {
      const poste = new THREE.Mesh(new THREE.BoxGeometry(0.14, alto, 0.14), matMadera);
      poste.position.set(px, alto * 0.5, pz);
      poste.castShadow = true;
      grupo.add(poste);
    }

    // Plataforma de tablones
    for (let i = -2; i <= 2; i += 1) {
      const tablon = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.35, 0.1, 0.22), matMadera);
      tablon.position.set(0, alto - 0.35, i * 0.25);
      tablon.castShadow = true;
      tablon.receiveShadow = true;
      grupo.add(tablon);
    }

    // Crucetas traseras en X
    const largoX = Math.hypot(ancho, alto * 0.78);
    for (const signo of [-1, 1]) {
      const diag = new THREE.Mesh(new THREE.BoxGeometry(largoX, 0.09, 0.08), matMadera);
      diag.position.set(0, alto * 0.44, -fondo * 0.5);
      diag.rotation.z = signo * Math.atan2(alto * 0.78, ancho);
      grupo.add(diag);
    }

    // Cubeta de pintura decorativa arriba
    const cubeta = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.15, 0.32, 12),
      crearMaterialSeguro({ color: 0xe63946, roughness: 0.45 })
    );
    cubeta.position.set(0.85, alto - 0.14, 0.1);
    grupo.add(cubeta);
  } else if (tipo === 'estacion_techada') {
    const texTejas = crearTexturaTejasCanvas(opciones.colorTecho || '#b84232', 707);
    const matTejas = crearMaterialSeguro({ color: 0xffffff, map: texTejas, roughness: 0.72 });
    const matPiedra = crearMaterialSeguro({ color: 0xbfc5cc, roughness: 0.88 });
    const matReloj = crearMaterialSeguro({ color: 0xffffff, map: crearTexturaRelojCanvas(), roughness: 0.35 });

    // Plataforma elevada
    const plataforma = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 2.8), matPiedra);
    plataforma.position.y = 0.21;
    plataforma.receiveShadow = true;
    grupo.add(plataforma);

    // 4 columnas
    for (const [cx, cz] of [
      [-2.35, -1.05],
      [2.35, -1.05],
      [-2.35, 1.05],
      [2.35, 1.05],
    ]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.0, 10), matMetalOscuro);
      col.position.set(cx, 1.9, cz);
      col.castShadow = true;
      grupo.add(col);
    }

    // Techo a dos aguas
    for (const signo of [-1, 1]) {
      const fald = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.18, 1.95), matTejas);
      fald.position.set(0, 3.72, signo * 0.84);
      fald.rotation.x = signo * 0.36;
      fald.castShadow = true;
      grupo.add(fald);
    }

    // Banca de madera
    const asiento = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.56), matMadera);
    asiento.position.set(0, 0.88, -0.55);
    const respaldo = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.46, 0.1), matMadera);
    respaldo.position.set(0, 1.18, -0.8);
    grupo.add(asiento, respaldo);

    // Reloj de estación y farolillos cálidos
    const reloj = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 18), [
      matMetalOscuro,
      matReloj,
      matReloj,
    ]);
    reloj.rotation.x = Math.PI * 0.5;
    reloj.position.set(0, 2.95, 1.05);
    grupo.add(reloj);

    for (const lado of [-1, 1]) {
      const foco = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), matLuzCalida);
      foco.position.set(lado * 1.6, 3.1, 0.9);
      grupo.add(foco);
    }
  } else {
    // Prop genérico estilizado de respaldo (caja de utilería de madera con esquineros metálicos)
    const caja = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), matMadera);
    caja.position.y = 0.55;
    caja.castShadow = true;
    grupo.add(caja);
  }

  aplicarTintaSegura(grupo, { grosor: 0.022, color: 0x16191f });

  return { grupo, ...extras };
}
