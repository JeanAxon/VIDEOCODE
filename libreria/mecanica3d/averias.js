// Señales de que algo falla: humo por color, fugas y tablero con testigos. El mismo segundo `t` da siempre la misma imagen.
import * as THREE from 'three';
import { lienzo, lim, suave } from '../piezas3d/malla.js';
import { caja, juego, montar } from './materiales.js';

const az = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
/** Lo que suele indicar cada color. Es orientación para el guion: se comprueba con fuentes antes de publicarlo. */
export const HUMOS = {
  vapor: { tono: '#f7fafc', sombra: '#8fa0b0', cubre: 0.55, vida: 2.0, dice: 'refrigerante o agua que hierve' },
  blanco: { tono: '#f1f2f1', sombra: '#8b9299', cubre: 0.80, vida: 2.8, dice: 'espeso y continuo por el escape: refrigerante dentro del motor' },
  azul: { tono: '#a9bde0', sombra: '#4f6390', cubre: 0.66, vida: 2.8, dice: 'aceite que se quema' },
  negro: { tono: '#3a3836', sombra: '#0b0a0a', cubre: 0.85, vida: 2.6, dice: 'demasiado combustible' },
  gris: { tono: '#b3b1ac', sombra: '#5b5a58', cubre: 0.75, vida: 2.8, dice: 'algo se quema o un cable en corto' },
};
/**
 * Humo con volumen que nace en un punto. poner(t, { en, hacia, viento, desde, hasta, fuerza }): hacia = [x, y, z] en m/s; fuerza 0..1.
 * tam: ancho de la fumarada en metros (0.25 escape, 0.6 cofre). familia: humo
 */
export function crearHumoAveria({ tipo = 'vapor', tam = 0.5, n = 46 } = {}) {
  const H = HUMOS[tipo]; if (!H) throw new Error(`crearHumoAveria: no existe «${tipo}». Hay: ${Object.keys(HUMOS).join(', ')}`);
  const g = new THREE.InstancedBufferGeometry(); const b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); g.instanceCount = n; const s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i += 1) s[i] = i % 4 ? az(i, 3) : Math.floor(i / 4) / n; g.setAttribute('aSem', new THREE.InstancedBufferAttribute(s, 4));
  const u = { uT: { value: 0 }, uVida: { value: H.vida }, uDesde: { value: -99 }, uHasta: { value: 1e6 }, uFuerza: { value: 1 }, uTam: { value: tam }, uCubre: { value: H.cubre }, uEn: { value: new THREE.Vector3() }, uHacia: { value: new THREE.Vector3(0, 0.6, 0) }, uViento: { value: new THREE.Vector3() }, uTono: { value: new THREE.Color(H.tono) }, uSombra: { value: new THREE.Color(H.sombra) }, uLuz: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aSem; uniform float uT, uVida, uDesde, uHasta, uTam; uniform vec3 uEn, uHacia, uViento; varying vec2 vU; varying float vE, vA, vS;
void main(){ float c = uT / uVida + aSem.x, e = fract(c), nace = uT - e * uVida, k = floor(c); vec3 r = fract(aSem.yzw + k * vec3(.37, .71, .53)); float s = e * uVida;
  vec3 p = uEn + uHacia * (1. - exp(-s * 1.1)) / 1.1 + vec3(0., .16, 0.) * s * s * .5 + uViento * s * s * .5; float ab = uTam * (.12 + .5 * sqrt(e)); p += (r - .5) * ab * vec3(1.1, .5, 1.1) + ab * .22 * vec3(sin(s * 2.3 + r.x * 6.3), 0., cos(s * 1.9 + r.y * 6.3));
  vE = e; vS = r.x * 17. + r.z * 5.; vA = step(uDesde, nace) * step(nace, uHasta) * smoothstep(0., .07, e) * pow(1. - e, 1.35);
  float w = r.y * 6.28 + s * (r.z - .5) * .7; vec2 q = mat2(cos(w), sin(w), -sin(w), cos(w)) * position.xy * uTam * (.30 + 1.05 * pow(e, .7)) * (.8 + .4 * r.x); vU = position.xy * 2.; vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.); mv.xy += q * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying float vE, vA, vS; uniform float uFuerza, uCubre, uLuz; uniform vec3 uTono, uSombra;
float a2(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.); }
float r2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(a2(i), a2(i + vec2(1,0)), f.x), mix(a2(i + vec2(0,1)), a2(i + vec2(1,1)), f.x), f.y); }
float masa(vec2 p){ vec2 q = p * 1.6 + vS; vec2 w = vec2(r2(q + 3.1), r2(q + 8.7)) - .5; q += w * 1.2; float n = r2(q) * .5 + r2(q * 2.1 + 4.) * .3 + r2(q * 4.3 + 9.) * .2; float r = length(p + w * .35); return max(0., (1. - smoothstep(.05, .95, r)) * 1.25 + n * 1.1 - .72 - vE * .22) * smoothstep(1., .7, length(p)); }
void main(){ if (vA <= .002) discard; float d = masa(vU); if (d < .004) discard; float l = clamp(.52 + (d - masa(vU + vec2(.10, .16))) * 1.1 + vU.y * .16, 0., 1.);
  gl_FragColor = vec4(mix(uSombra, uTono, l) * uLuz, (1. - exp(-d * 2.4)) * vA * uFuerza * uCubre);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7; const grupo = new THREE.Group(); grupo.add(o); grupo.userData.efecto = { min: [-tam * 0.7, 0, -tam * 0.6], max: [tam * 0.7, tam * 2.6, tam * 0.6] }; o.userData.sinContorno = true;
  const poner = (t, { en = [0, 0, 0], hacia = [0, 0.6, 0], viento = [0, 0, 0], desde = -99, hasta = 1e6, fuerza = 1, luz = 1 } = {}) => { u.uT.value = t; u.uEn.value.set(...(en.toArray ? en.toArray() : en)); u.uHacia.value.set(...hacia); u.uViento.value.set(...viento); u.uDesde.value = desde; u.uHasta.value = hasta; u.uFuerza.value = fuerza; u.uLuz.value = luz; o.visible = fuerza > 0.004; return grupo; };
  poner(3); return { grupo, poner, dice: H.dice };
}
/** Niebla de pintura que sale de una pistola o de un aerosol. poner(t, { en, hacia, fuerza }). familia: rocío */
export function crearRocio({ color = '#1f5fa8', tam = 0.22 } = {}) { const h = crearHumoAveria({ tipo: 'vapor', tam, n: 40 }); const u = h.grupo.children[0].material.uniforms; u.uVida.value = 0.42; u.uCubre.value = 0.5; u.uTono.value.set(color).lerp(new THREE.Color('#ffffff'), 0.12); u.uSombra.value.set(color); return { grupo: h.grupo, poner: (t, { en = [0, 0, 0], hacia = [1, 0, 0], fuerza = 1, ...o } = {}) => h.poner(t, { en, hacia: hacia.map((x) => x * 1.1), fuerza, ...o }) }; }

/** Colores habituales; el refrigerante cambia según la marca. */
export const FUGAS = { aceite: { color: '#1a0f06', alfa: 0.96 }, refrigerante: { color: '#35c46a', alfa: 0.72 }, agua: { color: '#a9c4d2', alfa: 0.35 }, frenos: { color: '#c9a13a', alfa: 0.7 }, transmision: { color: '#a01218', alfa: 0.85 }, gasolina: { color: '#d8c27a', alfa: 0.4 } };
/**
 * Gotera con su charco. poner(t, { en, suelo, desde, hasta, cada, crece }): en = de dónde gotea; cada = segundos entre gotas; crece 0..1 (sin él, según las gotas caídas). familia: fuga
 */
export function crearFuga({ liquido = 'aceite', radio = 0.22, semilla = 1 } = {}) {
  const L = FUGAS[liquido]; if (!L) throw new Error(`crearFuga: no existe «${liquido}». Hay: ${Object.keys(FUGAS).join(', ')}`);
  const mat = new THREE.MeshPhysicalMaterial({ color: L.color, roughness: 0.06, clearcoat: 1, transparent: true, opacity: L.alfa, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); const P = [0, 0, 0]; const N = [0, 1, 0]; const I = []; const A = 72; const B = [0.55, 0.88, 0.97, 1]; const Y = [0.0035, 0.0032, 0.0018, 0.0002];
  B.forEach((k, j) => { for (let i = 0; i < A; i += 1) { const w = (i / A) * Math.PI * 2; const r = k * (1 + 0.13 * Math.sin(w * 2 + semilla) + 0.09 * Math.sin(w * 3 + semilla * 2.3) + 0.05 * Math.sin(w * 7 + semilla * 5.1)); P.push(Math.cos(w) * r, Y[j], Math.sin(w) * r); const t = [0, 0.05, 0.5, 0.75][j]; N.push(Math.cos(w) * t, 1 - t * 0.5, Math.sin(w) * t); const c = 1 + j * A + i; const d = 1 + j * A + ((i + 1) % A); if (!j) I.push(0, d, c); else I.push(c, c - A, d, d, c - A, d - A); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.normalizeNormals(); const charco = new THREE.Mesh(g, mat); charco.receiveShadow = true; charco.renderOrder = 3;
  const gotaG = new THREE.SphereGeometry(0.0055, 14, 12); { const p = gotaG.attributes.position; for (let i = 0; i < p.count; i += 1) if (p.getY(i) > 0) { const k = p.getY(i) / 0.0055; p.setXYZ(i, p.getX(i) * (1 - 0.65 * k), p.getY(i) * 2, p.getZ(i) * (1 - 0.65 * k)); } gotaG.computeVertexNormals(); } const gotaM = mat.clone(); gotaM.opacity = Math.max(0.8, L.alfa); gotaM.depthWrite = true; const gotas = [0, 1, 2].map(() => new THREE.Mesh(gotaG, gotaM)); const grupo = new THREE.Group(); grupo.add(charco, ...gotas); grupo.userData.efecto = { min: [-radio * 1.1, 0, -radio * 1.1], max: [radio * 1.1, 0.3, radio * 1.1] };
  const poner = (t, { en = [0, 0.3, 0], suelo = 0, desde = 0, hasta = 1e6, cada = 0.7, crece = null } = {}) => { const [x, y, z] = en.toArray ? en.toArray() : en; const u = t - desde; const cae = Math.sqrt((2 * Math.max(0.01, y - suelo)) / 9.8); const n = Math.max(0, (Math.min(t, hasta) - desde - cae) / cada); const k = crece ?? (u > cae ? 1 - Math.exp(-(n + 0.4) / 16) : 0); charco.visible = k > 0.002; charco.position.set(x, suelo, z); const r = radio * Math.sqrt(k); charco.scale.set(r, Math.min(1, 0.4 + k), r); gotas.forEach((o, i) => { const q = Math.floor(u / cada) - i; const e = u - q * cada; const sale = q >= 0 && q * cada + desde < hasta; const cuelga = i === 0 ? 0 : -cada; const c = e + cuelga; if (i === 0) { const f = lim(e / cada); o.visible = sale; o.position.set(x, y - 0.006 * f, z); o.scale.setScalar(0.2 + 0.8 * suave(f)); } else { const h = 0.5 * 9.8 * (e - cada) ** 2; o.visible = sale && c >= 0 && h < y - suelo; o.position.set(x, y - 0.006 - h, z); o.scale.set(1, 1 + Math.min(0.5, c), 1); } }); return grupo; };
  poner(6); return { grupo, poner };
}

/* ---------- tablero */
const DIBUJOS = {
  temperatura(g) { g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 8); g.stroke(); g.beginPath(); g.arc(0, 14, 9, 0, 7); g.fill(); for (const y of [-26, -14, -2]) { g.beginPath(); g.moveTo(3, y); g.lineTo(14, y); g.stroke(); } g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * 14, 20); g.quadraticCurveTo(s * 21, 13, s * 27, 20); g.quadraticCurveTo(s * 32, 25, s * 37, 20); } g.moveTo(-34, 33); for (let i = 0; i < 4; i += 1) g.quadraticCurveTo(-34 + i * 17 + 8.5, i % 2 ? 40 : 26, -34 + (i + 1) * 17, 33); g.stroke(); },
  aceite(g) { g.beginPath(); g.moveTo(-26, -4); g.lineTo(-10, -4); g.lineTo(-6, -8); g.lineTo(12, -8); g.lineTo(34, -18); g.lineTo(16, 14); g.lineTo(-18, 14); g.lineTo(-18, 0); g.lineTo(-30, -6); g.stroke(); g.beginPath(); g.moveTo(3, -8); g.lineTo(3, -16); g.moveTo(-5, -16); g.lineTo(11, -16); g.stroke(); g.beginPath(); g.arc(35, 4, 4.5, 0, 7); g.fill(); },
  bateria(g) { g.strokeRect(-30, -14, 60, 34); g.fillRect(-23, -22, 12, 8); g.fillRect(11, -22, 12, 8); g.beginPath(); g.moveTo(-22, 3); g.lineTo(-10, 3); g.moveTo(10, 3); g.lineTo(22, 3); g.moveTo(16, -3); g.lineTo(16, 9); g.stroke(); },
  motor(g) { g.beginPath(); for (const [i, p] of [[-22, -10], [-8, -10], [-4, -16], [14, -16], [14, -8], [22, -4], [22, 0], [29, 0], [29, -8], [34, -8], [34, 16], [29, 16], [29, 8], [22, 8], [16, 20], [-10, 20], [-18, 12], [-22, 12]].entries()) if (i) g.lineTo(...p); else g.moveTo(...p); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(5, -16); g.lineTo(5, -24); g.moveTo(-6, -24); g.lineTo(16, -24); g.moveTo(-22, 2); g.lineTo(-32, 2); g.moveTo(-32, -8); g.lineTo(-32, 12); g.stroke(); },
  llanta(g) { g.beginPath(); g.moveTo(-16, -26); g.bezierCurveTo(-34, -6, -30, 14, -20, 22); g.lineTo(20, 22); g.bezierCurveTo(30, 14, 34, -6, 16, -26); g.stroke(); g.beginPath(); for (let i = -2; i < 3; i += 1) { g.moveTo(i * 9, 22); g.lineTo(i * 9, 29); } g.stroke(); g.fillRect(-3, -20, 6, 22); g.beginPath(); g.arc(0, 11, 4, 0, 7); g.fill(); },
  frenos(g) { g.beginPath(); g.arc(0, 0, 20, 0, 7); g.stroke(); for (const s of [0, Math.PI]) { g.beginPath(); g.arc(0, 0, 30, s - 0.8, s + 0.8); g.stroke(); } g.fillRect(-3, -12, 6, 15); g.beginPath(); g.arc(0, 10, 4, 0, 7); g.fill(); },
};
export const TESTIGOS = { temperatura: '#ff3226', aceite: '#ff3226', bateria: '#ff3226', frenos: '#ff3226', motor: '#ffae1a', llanta: '#ffae1a' };
/** Tablero de instrumentos. poner({ temperatura 0..1, rpm, velocidad, gasolina 0..1, testigos: ['motor', 'aceite'...], brillo }). familia: tablero */
export function crearTableroAvisos({ ancho = 0.36 } = {}) {
  const W = 1200; const H = 480; const tex = lienzo(W, H, () => {}); const pantalla = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); const M = juego({ mugre: 0.05 }); const h = (ancho * H) / W;
  const grupo = montar([[M.negro, caja(ancho + 0.035, h + 0.035, 0.03, 0, h / 2 + 0.018, -0.017, 0.014), caja(ancho + 0.05, 0.014, 0.075, 0, h + 0.036, 0.015, 0.006), caja(ancho * 0.6, 0.012, 0.06, 0, 0.004, -0.02, 0.004)]], 'tablero'); const p = new THREE.Mesh(new THREE.PlaneGeometry(ancho, h), pantalla); p.position.set(0, h / 2 + 0.018, 0.0005); grupo.add(p); let antes = '';
  const reloj = (g, x, y, r, k, marcas, unidad, { desde = 0.75, vuelta = 1.5, rojo = 2, numero = null } = {}) => { g.save(); g.translate(x, y); const f = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r); f.addColorStop(0, '#1d2229'); f.addColorStop(1, '#0a0c0f'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); const an = (q) => Math.PI * (desde + vuelta * q); g.lineWidth = r * 0.05; g.strokeStyle = '#3b444e'; g.beginPath(); g.arc(0, 0, r * 0.95, an(0), an(1)); g.stroke(); if (rojo < 1) { g.strokeStyle = '#ff3226'; g.beginPath(); g.arc(0, 0, r * 0.95, an(rojo), an(1)); g.stroke(); } marcas.forEach((m, i) => { const q = i / (marcas.length - 1); const w = an(q); g.strokeStyle = '#eef2f5'; g.lineWidth = 4; g.beginPath(); g.moveTo(Math.cos(w) * r * 0.90, Math.sin(w) * r * 0.90); g.lineTo(Math.cos(w) * r * 0.79, Math.sin(w) * r * 0.79); g.stroke(); g.fillStyle = q >= rojo ? '#ff5a4e' : '#eef2f5'; g.font = `700 ${r * 0.17}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, Math.cos(w) * r * 0.62, Math.sin(w) * r * 0.62); }); g.fillStyle = '#93a0ac'; g.font = `600 ${r * 0.12}px sans-serif`; g.fillText(unidad, 0, r * 0.36); if (numero !== null) { g.fillStyle = '#fff'; g.font = `800 ${r * 0.24}px sans-serif`; g.fillText(numero, 0, r * 0.62); } g.rotate(an(lim(k))); g.fillStyle = '#ff5a2a'; g.beginPath(); g.moveTo(-r * 0.12, -r * 0.028); g.lineTo(r * 0.82, -r * 0.010); g.lineTo(r * 0.82, r * 0.010); g.lineTo(-r * 0.12, r * 0.028); g.fill(); g.fillStyle = '#2a3038'; g.beginPath(); g.arc(0, 0, r * 0.10, 0, 7); g.fill(); g.restore(); };
  const poner = ({ temperatura = 0.45, rpm = 850, velocidad = 0, gasolina = 0.6, testigos = [], brillo = 1 } = {}) => {
    for (const x of testigos) if (!TESTIGOS[x]) throw new Error(`tablero: no existe el testigo «${x}». Hay: ${Object.keys(TESTIGOS).join(', ')}`); const e = [temperatura, rpm / 8000, velocidad / 200, gasolina].map((x) => Math.round(x * 400) / 400); const k = JSON.stringify([e, testigos]); pantalla.color.setScalar(brillo); if (k === antes) return grupo; antes = k;
    tex.repintar((g) => { g.fillStyle = '#07090b'; g.fillRect(0, 0, W, H); reloj(g, 225, 235, 195, e[1], [0, 1, 2, 3, 4, 5, 6, 7, 8], 'rpm × 1000', { rojo: 0.8 }); reloj(g, 975, 235, 195, e[2], [0, 40, 80, 120, 160, 200], 'km/h', { numero: Math.round(velocidad) }); reloj(g, 505, 130, 92, e[0], ['C', '', 'H'], 'TEMP', { desde: 1, vuelta: 1, rojo: 0.82 }); reloj(g, 695, 130, 92, e[3], ['E', '', 'F'], 'GAS.', { desde: 1, vuelta: 1 }); Object.entries(TESTIGOS).forEach(([n, c], i) => { const si = testigos.includes(n); g.save(); g.translate(487 + (i % 3) * 113, 268 + Math.floor(i / 3) * 104); g.strokeStyle = g.fillStyle = si ? c : '#20262d'; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; if (si) { g.shadowColor = c; g.shadowBlur = 22; } g.scale(1.12, 1.12); DIBUJOS[n](g); g.restore(); }); }); return grupo;
  };
  poner({ temperatura: 0.95, testigos: ['temperatura', 'motor'] }); return { grupo, poner };
}
