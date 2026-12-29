// Fachadas y materiales de la ciudad. Cada fachada es un dibujo de 8 vanos × 8 pisos que se repite; el color del muro lo pone cada edificio.
import * as THREE from 'three';
import { sorteo } from './lote.js';
import { realzar } from './realce.js';

const LADO = 2048, CELDA = LADO / 8, MENOR = 2; // brillo, relieve y luces van a la mitad de resolución
const guardadas = new Map();

function lienzos() {
  const hacer = (k, fondo) => { const c = document.createElement('canvas'); c.width = c.height = LADO / k; const g = c.getContext('2d'); g.scale(1 / k, 1 / k); g.fillStyle = fondo; g.fillRect(0, 0, LADO, LADO); return { c, g }; };
  return { color: hacer(1, '#fff'), pulido: hacer(MENOR, 'rgb(0,217,0)'), luz: hacer(MENOR, '#000'), relieve: hacer(MENOR, 'rgb(128,0,0)') };
}

/** Pinta un rectángulo a la vez en color, pulido (r áspero, m metal), relieve (b) y luz nocturna (e). u: 1 no toma el color del muro. v: cuánto se ve el cuarto de atrás. */
function pincel(L, x0, y0) {
  return (x, y, w, h, { c, r, m = 0, b, e, u = 0, v = 0 } = {}) => {
    const q = [x0 + x * CELDA, y0 + y * CELDA, w * CELDA, h * CELDA], pon = (k, f) => { L[k].g.fillStyle = f; L[k].g.fillRect(...q); };
    if (c) pon('color', c); if (r !== undefined) pon('pulido', `rgb(${u * 255},${Math.round(r * 255)},${Math.round(m * 255)})`);
    if (b !== undefined) pon('relieve', `rgb(${b},${Math.round(v * 255)},0)`); if (e) pon('luz', e);
  };
}

const LUCES = ['#ffc777', '#ffb85c', '#ffd9a0', '#fff0d2', '#d9e6ff'];
const gris = (n, k = 0) => `rgb(${n + k},${n},${n - k})`;

/** Vidrio con reflejo, cortina a veces y luz encendida a veces. */
function vidrio(p, az, x, y, w, h, { prob = 0.35, cortinas = 0.5 } = {}) {
  const t = az.entero(92, 138); p(x, y, w, h, { c: `rgb(${t - 12},${t},${t + 12})`, r: 0.06, m: 0.42, b: 90, u: 1, v: 1 });
  const enc = az() < prob, luz = az.de(LUCES);
  if (enc) p(x, y, w, h, { e: luz });
  if (az() < cortinas) { const a = az.entre(0.12, 0.6), claro = az.entero(150, 200); p(x, y, w, h * a, { c: gris(claro, 8), r: 0.7, m: 0, u: 1, e: enc ? '#a8743a' : undefined }); for (let i = 1; i < 6; i += 1) p(x + w * i / 6, y, w * 0.035, h * a, { c: 'rgba(70,60,50,.28)' }); }
  p(x, y, w, h * 0.09, { c: 'rgba(0,0,0,.42)' }); p(x, y, w, h * 0.04, { c: 'rgba(0,0,0,.4)' }); p(x, y, w * 0.05, h, { c: 'rgba(0,0,0,.3)' }); // sombra del marco sobre el vidrio
}
/** Chorreo bajo las repisas y sombra bajo los salientes. */
function chorreo(p, az, x, y, w) { p(x, y, w, 0.018, { c: 'rgba(20,14,8,.38)' }); for (let i = 0; i < 7; i += 1) p(x + az() * w * 0.95, y, az.entre(0.008, 0.03), az.entre(0.04, 0.15), { c: `rgba(50,40,30,${az.entre(0.08, 0.24).toFixed(2)})` }); }

const DIBUJOS = {
  ladrillo(p, az) {
    const hil = 36; p(0, 0, 1, 1, { c: gris(196, 4), r: 0.92, b: 118 });
    for (let f = 0; f < hil; f += 1) for (let k = -1; k < 11; k += 1) { const n = az.entero(212, 252), x = Math.max(0, (k + (f % 2) * 0.5) / 11), fin = Math.min(1, (k + (f % 2) * 0.5 + 0.93) / 11); if (fin > x) p(x, f / hil, fin - x, 0.78 / hil, { c: gris(n, 3), b: 138 }); }
    p(0.25, 0.13, 0.5, 0.075, { c: '#efe8da', r: 0.85, b: 170, u: 1 }); p(0.23, 0.795, 0.54, 0.045, { c: '#efe8da', r: 0.85, b: 200, u: 1 });
    p(0.28, 0.205, 0.44, 0.59, { c: '#e9e4da', r: 0.5, b: 150, u: 1 });
    vidrio(p, az, 0.31, 0.235, 0.38, 0.255); vidrio(p, az, 0.31, 0.515, 0.38, 0.255, { cortinas: 0.15 }); chorreo(p, az, 0.24, 0.84, 0.52); p(0.24, 0.205, 0.52, 0.015, { c: 'rgba(20,14,8,.4)' });
  },
  estuco(p, az) {
    p(0, 0, 1, 1, { c: '#f6f3ee', r: 0.93, b: 128 }); for (let i = 0; i < 26; i += 1) p(az() * 0.9, az() * 0.95, az.entre(0.03, 0.1), az.entre(0.01, 0.05), { c: gris(az.entero(238, 250), 3) });
    p(0, 0.955, 1, 0.045, { c: '#e2dcd2', b: 165 });
    p(0.24, 0.16, 0.52, 0.7, { c: '#f7f1e4', r: 0.9, b: 175, u: 1 }); p(0.29, 0.21, 0.42, 0.62, { c: '#8a6e54', r: 0.6, b: 120, u: 1 });
    for (const x of [0.31, 0.51]) { vidrio(p, az, x, 0.23, 0.18, 0.3); vidrio(p, az, x, 0.555, 0.18, 0.255, { cortinas: 0.2 }); } chorreo(p, az, 0.25, 0.86, 0.5); p(0.24, 0.16, 0.52, 0.012, { c: 'rgba(40,28,16,.3)' });
  },
  oficinas(p, az) {
    p(0, 0, 1, 1, { c: '#ece9e3', r: 0.88, b: 150 }); p(0, 0.97, 1, 0.03, { c: '#bdb8ae', b: 90 }); p(0, 0.17, 1, 0.02, { c: '#a9a59c', b: 80 });
    for (let i = 0; i < 2; i += 1) vidrio(p, az, i / 2, 0.19, 0.5, 0.51, { prob: 0.42, cortinas: 0.35 });
    for (const x of [0, 0.485, 0.985]) p(x, 0.19, x === 0.485 ? 0.03 : 0.015, 0.51, { c: '#8f8d87', r: 0.45, m: 0.6, b: 160, u: 1 }); chorreo(p, az, 0, 0.7, 1); p(0, 0.19, 1, 0.03, { c: 'rgba(0,0,0,.4)' });
  },
  vidrio(p, az) {
    for (let i = 0; i < 2; i += 1) { const n = az.entero(176, 214); p(i / 2, 0, 0.5, 1, { c: `rgb(${n - 14},${n},${n + 10})`, r: az.entre(0.06, 0.13), m: 0.8, b: 128, v: 0.45 }); if (az() < 0.36) p(i / 2, 0.02, 0.5, 0.74, { e: az.de(LUCES) }); }
    p(0, 0.78, 1, 0.22, { c: '#7f8f9b', r: 0.3, m: 0.7 }); p(0, 0.765, 1, 0.022, { c: '#dfe5e8', r: 0.35, m: 0.8, b: 190 });
    for (const x of [0, 0.488]) p(x, 0, 0.024, 1, { c: '#dfe5e8', r: 0.35, m: 0.8, b: 200, e: '#000' });
  },
  piedra(p, az) {
    p(0, 0, 1, 1, { c: '#f3ede1', r: 0.88, b: 170 }); for (let i = 0; i < 4; i += 1) p(0, i / 4, 1, 0.007, { c: '#d9d1c2', b: 140 });
    for (const x of [0.14, 0.56]) { p(x, 0, 0.3, 1, { c: '#a59c8c', r: 0.6, m: 0.2, b: 95 }); p(x + 0.03, 0.86, 0.24, 0.1, { c: '#8c8373', b: 115 }); vidrio(p, az, x + 0.035, 0.16, 0.23, 0.62, { prob: 0.38 }); chorreo(p, az, x, 0.96, 0.3); }
  },
  /** Planta baja: cada fila del dibujo es un tipo de local. */
  local(p, az, col, fila) {
    p(0, 0, 1, 1, { c: '#e8e3da', r: 0.8, b: 150 }); p(0, 0.05, 1, 0.17, { c: ['#29323a', '#f4efe4', '#3d2b22', '#26443b'][fila % 4], r: 0.6, b: 185 });
    p(0.06, 0.26, 0.88, 0.7, { c: ['#23282c', '#7a5a3c', '#e8e4dc', '#1f2f2a'][fila % 4], r: 0.45, m: 0.3, b: 170 });
    if (col % 4 === 1) { p(0.24, 0.3, 0.52, 0.66, { c: ['#3b2a20', '#8a3b2a', '#2f4a5a', '#5a4630'][fila % 4], r: 0.55, b: 110 }); p(0.3, 0.34, 0.4, 0.34, { c: '#2c3a44', r: 0.1, m: 0.3, e: '#ffc777' }); p(0.7, 0.64, 0.025, 0.09, { c: '#d8b65a', r: 0.3, m: 0.9 }); return; }
    p(0.1, 0.3, 0.8, 0.54, { c: '#5d6f7b', r: 0.06, m: 0.3, b: 90, v: 1, e: az() < 0.85 ? az.de(LUCES) : undefined });
    p(0.1, 0.3, 0.8, 0.03, { c: 'rgba(0,0,0,.45)' }); if (az() < 0.5) p(0.16, 0.7, 0.24, 0.05, { c: '#e9e2d0', v: 0, b: 90, r: 0.6 }); p(0.06, 0.9, 0.88, 0.06, { c: 'rgba(0,0,0,.25)' });
    p(0.49, 0.3, 0.02, 0.54, { c: '#23282c', b: 170, e: '#000' });
  },
};

function fachada(estilo) {
  if (guardadas.has(estilo)) return guardadas.get(estilo);
  const L = lienzos(), az = sorteo(estilo.length * 97 + estilo.charCodeAt(0));
  for (let f = 0; f < 8; f += 1) for (let c = 0; c < 8; c += 1) DIBUJOS[estilo](pincel(L, c * CELDA, f * CELDA), az, c, f);
  const tex = (q, srgb) => { const t = new THREE.CanvasTexture(q.c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const t = { map: tex(L.color, true), pulido: tex(L.pulido), bumpMap: tex(L.relieve), emissiveMap: tex(L.luz, true) };
  guardadas.set(estilo, t); return t;
}

function ondas() {
  if (guardadas.has('ondas')) return guardadas.get('ondas');
  const N = 256, h = new Float32Array(N * N), az = sorteo(5), o = Array.from({ length: 26 }, () => { const a = az.entre(0, 6.283), f = az.entre(2, 15); return [Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), az.entre(0, 6.283), 1 / (2 + f)]; });
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) h[y * N + x] = o.reduce((s, [i, j, f, k]) => s + Math.sin((x * i + y * j) / N * 6.28318 + f) * k, 0);
  const d = new Uint8Array(N * N * 4), en = (x, y) => h[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) { const n = new THREE.Vector3((en(x - 1, y) - en(x + 1, y)) * 3, (en(x, y - 1) - en(x, y + 1)) * 3, 1).normalize(); d.set([n.x * 127 + 128, n.y * 127 + 128, n.z * 127 + 128, 255], (y * N + x) * 4); }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; guardadas.set('ondas', t); return t;
}
function halo() {
  if (guardadas.has('halo')) return guardadas.get('halo');
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.4, 'rgba(255,255,255,.32)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); guardadas.set('halo', t); return t;
}

export const ESTILOS = Object.keys(DIBUJOS).filter((x) => x !== 'local');
const NOCHE = { ladrillo: 1.5, estuco: 1.5, oficinas: 1.35, vidrio: 1.1, piedra: 1.4, local: 2.2 };

/** Juego de materiales. `luces(k)`: 0 de día, 1 de noche. */
export function crearMateriales({ realce = true } = {}) {
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o }), M = {};
  for (const e of Object.keys(DIBUJOS)) { const t = fachada(e); M[e] = std({ map: t.map, roughnessMap: t.pulido, metalnessMap: t.pulido, roughness: 1, metalness: 1, bumpMap: t.bumpMap, bumpScale: 1.5, emissiveMap: t.emissiveMap, emissive: '#ffffff', emissiveIntensity: 0 }); M[e].onBeforeCompile = (q) => { q.fragmentShader = q.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= mix(vColor.rgb, vec3(1.), texture2D(roughnessMap, vRoughnessMapUv).r);'); }; M[e].customProgramCacheKey = () => 'fachada'; }
  M.liso = std({ roughness: 0.88 }); M.metal = std({ roughness: 0.42, metalness: 0.65 }); M.pintado = std({ roughness: 0.34, metalness: 0.1 }); M.hoja = std({ roughness: 0.95 });
  M.asfalto = std({ roughness: 0.93 }); M.asfalto.userData.plano = true;
  M.pintura = std({ roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); M.pintura.userData.plano = true;
  M.agua = std({ roughness: 0.1, metalness: 0.15, normalMap: ondas(), normalScale: new THREE.Vector2(0.24, 0.24) }); M.agua.userData.plano = true;
  M.foco = std({ roughness: 0.4, emissive: '#ffd08a', emissiveIntensity: 0 }); M.foco.userData.plano = true;
  M.charco = new THREE.MeshBasicMaterial({ map: halo(), color: '#ffc48a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexColors: true });
  M.charco.userData.plano = M.charco.userData.brilla = true; M.charco.visible = false;
  const dia = { value: 1 }; if (realce) for (const [k, t] of [...ESTILOS.map((e) => [e, 'fachada']), ['local', 'local'], ['liso', 'suelo'], ['asfalto', 'asfalto'], ['hoja', 'hoja'], ['metal', 'simple'], ['pintado', 'simple'], ['pintura', 'asfalto']]) realzar(M[k], t, dia);
  return { M, luces(k) { dia.value = 1 - k; for (const e in NOCHE) M[e].emissiveIntensity = NOCHE[e] * k; M.foco.emissiveIntensity = 7 * k; M.charco.opacity = 0.42 * k; M.agua.roughness = 0.1 + 0.2 * k; M.charco.visible = k > 0.01; }, agua(t) { const n = M.agua.normalMap.offset; n.set((t * 0.013) % 1, (t * 0.021) % 1); } };
}
