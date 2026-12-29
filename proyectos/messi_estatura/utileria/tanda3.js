// Utilería de los beats 11 a 14: la casa de hoy (sala, sofá, repisa y televisor), la cinta acostada en el césped y tres personas más.
import * as THREE from 'three';
import { ELENCO, CEJAS, M } from './persona.js';
import './elenco2.js';
import { POSES_MANO, V3, mate, paño, madera, metal, malla, caja, bola, cilindro, lienzo, tubo, peloEl } from './base3d.js';
import { peloLiso } from './pelo.js';
import { luces, pared, plano, pisoMadera } from './lugares.js';
import { pies, cara } from './escena.js';
import { camina } from './mover.js';
import { estira } from './futbol.js';
import { trota, recta, apoya, pasoDe, rueda } from './carrera.js';
import { pelota, R_PELOTA } from './objetos.js';

const HOMBRE = { ...ELENCO.papa, trama: null };
Object.assign(ELENCO, {
  /** El hijo del beat 1, en casa: la misma cara y ropa, sin tacos sobre la madera. */
  hijo_casa: { ...ELENCO.hijo, tacos: false, mediaDentro: true, piernaEntera: true, media: '#f1efe9' },
  /** El papá de siempre; la tira de botones no cuelga al agacharse o correr. */
  papa_casa: { ...ELENCO.papa, tapetaSigue: true },
  /** El primo bajito: 1,58 m, adulto joven de rizos y camiseta coral. */
  primo: { ...HOMBRE, alto: 1.58 * M, cabezas: 5.8, cara: 'el', ropa: 'larga', tela: '#cf5f48', pantalon: '#3d4a63', calzado: '#e9e6df', suela: '#8a8378', media: '#f1efe9', rManga: [0.098, 0.104, 0.106], piel: '#c98a63', labio: '#a9604a', pelo: (c) => peloEl(c, '#1d1411') },
  /** El entrenador: canas cortas y chaqueta deportiva verde. Genérico, sin parecido buscado. */
  valverde: { ...HOMBRE, alto: 1.74 * M, cara: 'recio', ropa: 'camisa', tela: '#2f6152', tapetaSigue: true, pantalon: '#2b303a', calzado: '#22262e', suela: '#d8d2c4', piel: '#d6a07c', labio: '#b0705c', iris: ELENCO.medico.iris, pelo: (c) => peloLiso(c, '#8d8983', { corte: 'entradas', bajo: 0.010, alto: 0.026, largo: 0.09, lado: 0.5, revuelo: 0.08, levanta: 0.003, varia: 0.4, n: 17000, ancho: 0.0042, seg: 5, lad: 3 }) },
  defensa_c: { ...ELENCO.defensa_a, alto: 1.84 * M, cara: 'el', piel: '#c98a62', labio: '#a9604a', pelo: (c) => peloLiso(c, '#1a1210', { corte: 'corto', alto: 0.034, largo: 0.11, lado: -0.4, revuelo: 0.12, levanta: 0.003, varia: 0.5, n: 13000, ancho: 0.0048, seg: 5, lad: 3 }) },
});
Object.assign(CEJAS, { hijo_casa: CEJAS.hijo, papa_casa: CEJAS.papa, primo: '#17100d', valverde: '#6f6a64', defensa_c: '#17110e' });

/** Pulgar arriba: puño con el pulgar estirado hacia su lado (+X de la mano). */
export const PULGAR = { d: POSES_MANO.puño.d, p: [[0.92, -0.10, 0.36], [0.99, 0.02, 0.10]] };
/** Alturas del sofá: dónde se apoya quien se sienta y dónde queda el filo del respaldo. */
export const SOFA = { asiento: 0.80, respaldo: 1.50, espalda: -0.63, ancho: 3.42 };
/** SOFÁ de tres plazas. Origen en el piso, al centro; se sientan mirando a +Z. */
export function sofa(color = '#3f8480', cojines = true) {
  const g = new THREE.Group(); const t = paño(color, { rx: 14, ry: 8 }); const f = paño(new THREE.Color(color).multiplyScalar(0.86).getStyle(), { rx: 14, ry: 8 }); const s = new THREE.Group(); g.add(s); s.scale.setScalar(1.15);
  s.add(caja(2.5, 0.40, 0.95, f, 0, 0.32, 0, 0.08), caja(2.5, 0.86, 0.30, t, 0, 0.875, -0.40, 0.11)); for (const x of [-1, 1]) s.add(caja(0.32, 0.74, 0.98, t, x * 1.33, 0.44, 0, 0.12)); for (const x of [-0.61, 0.61]) s.add(caja(1.19, 0.18, 0.80, t, x, 0.605, 0.09, 0.07));
  if (cojines) for (const [x, c, r] of [[-0.92, '#e6b04c', 0.16], [0.92, '#f0e6d2', -0.16]]) { const q = caja(0.46, 0.44, 0.17, paño(c), x, 0.90, -0.15, 0.08); q.rotation.set(-0.22, 0, r); s.add(q); }
  for (const x of [-1.25, 1.25]) for (const z of [-0.35, 0.35]) s.add(cilindro(0.035, 0.028, 0.13, madera('#8a5a30'), x, 0.065, z)); return g;
}
/** REPISA doble con ocho balones dorados, cuatro por tabla. `.balones` en orden de lectura. Origen en la pared, a la altura de la tabla baja. */
export function repisaDorada() {
  const g = new THREE.Group(); g.balones = []; const e = 0.98; const mad = madera('#8a5a30', 2, 1); const molde = pelota({ dorada: true });
  for (const [f, y] of [[0, 0.62], [1, 0]]) { g.add(caja(2.36, 0.07, 0.46, mad, 0, y - 0.035, 0.23, 0.015)); for (const x of [-0.95, 0.95]) g.add(caja(0.05, 0.17, 0.30, metal(), x, y - 0.15, 0.16, 0.01)); for (let i = 0; i < 4; i += 1) { const b = molde.clone(); b.scale.setScalar(e); b.position.set(-0.81 + i * 0.54, y + R_PELOTA * e, 0.25); b.rotation.set(0.5 + i, 0.3 + f * 1.7 + i * 0.8, 0.2); g.add(b, malla(new THREE.TorusGeometry(0.085, 0.012, 10, 32), metal(), b.position.x, y + 0.012, 0.25)); g.children.at(-1).rotation.x = Math.PI / 2; g.balones.push(b); } }
  return g;
}
/** SALA de la casa de hoy: pared crema, piso de madera. La pared del fondo queda en z = −2,6. */
export function sala() {
  const g = new THREE.Group(); const zoc = mate('#f1ece0', { roughness: 0.6 }); g.add(caja(16, 7.4, 0.2, pared('#dcc9a6'), 0, 3.7, -2.7, 0.01), caja(16, 0.24, 0.05, zoc, 0, 0.12, -2.58, 0.012)); const p = pisoMadera(16, 14); p.position.z = 4.4; g.add(p);
  luces(g, { clave: '#fff1d6', kc: 2.4, de: [-3.6, 6.8, 6], contra: '#dfeaff', kk: 0.6, deContra: [4, 5, 3], cielo: '#fff4e2', suelo: '#8f6d4b', kr: 0.8, area: 4.8, sombra: 0.6 }); return g;
}
/** Cuadro de montañas, para que la pared no quede vacía. */
export function cuadro(w = 1.1, h = 0.8) { const t = lienzo(440, 320, (c) => { c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, 440, 320); c.fillStyle = '#e59a5c'; c.beginPath(); c.arc(310, 105, 38, 0, 7); c.fill(); for (const [q, y, a] of [['#8fb0a6', 180, 46], ['#5f8d88', 222, 34], ['#37605f', 262, 22]]) { c.fillStyle = q; c.beginPath(); c.moveTo(0, 320); for (let x = 0; x <= 440; x += 8) c.lineTo(x, y - a * Math.sin(x * 0.014 + y)); c.lineTo(440, 320); c.fill(); } }); const g = new THREE.Group(); g.add(caja(w, h, 0.05, madera('#7d4f2c'), 0, 0, 0, 0.012), plano(w - 0.1, h - 0.1, mate('#ffffff', { map: t, roughness: 0.8 }), 0, 0, 0.028)); return g; }
/** RAYA de cinta de color pegada en el piso, a lo largo de Z. */
export const rayaPiso = (largo = 2.6, ancho = 0.10) => { const r = caja(ancho, 0.006, largo, mate('#d8412f', { roughness: 0.6 }), 0, 0.004, 0, 0.002); r.castShadow = false; return r; };

/**
 * TELEVISOR sobre su mueble: la pantalla muestra de verdad lo que pasa en `vivo` (otra escena), como un espejo.
 * `.vivo.add(decorado)` y `.lente` (cámara 16:9). Origen en el piso; la pantalla mira a +Z y su centro queda en `.centro`.
 */
export function televisor({ w = 2.6, y = 2.12 } = {}) {
  const g = new THREE.Group(); const h = (w * 9) / 16; const negro = mate('#15181d', { roughness: 0.45 }); g.centro = y; g.w = w; g.h = h; g.vivo = new THREE.Scene(); g.vivo.background = new THREE.Color('#0b1a35'); g.lente = new THREE.PerspectiveCamera(24, 16 / 9, 0.1, 140);
  const pieza = new THREE.WebGLRenderTarget(1600, 900, { type: THREE.HalfFloatType, samples: 4 }); const luz = malla(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: pieza.texture }), 0, y, 0.043); luz.castShadow = luz.receiveShadow = false; g.pantalla = luz;
  g.add(caja(w + 0.09, h + 0.09, 0.08, negro, 0, y, 0, 0.02), luz); const Y0 = y - h / 2 - 0.045; const top = Y0 - 0.07; for (const x of [-0.8, 0.8]) g.add(caja(0.08, 0.08, 0.34, negro, x, top + 0.035, 0, 0.012));
  const m = madera('#96643c', 2, 1); g.add(caja(w + 0.5, 0.07, 0.62, m, 0, top - 0.035, 0, 0.015), caja(w + 0.4, top - 0.22, 0.54, mate('#f0e8d8', { roughness: 0.6 }), 0, (top + 0.08) / 2, 0, 0.02)); for (const x of [-0.5, 0.5]) g.add(caja(0.02, top - 0.30, 0.01, mate('#b9ad98'), x * (w + 0.4) / 1.5, (top + 0.08) / 2, 0.272, 0.002));
  let dentro = false; luz.onBeforeRender = (r, escena) => { if (dentro) return; dentro = true; const antes = r.getRenderTarget(); g.vivo.environment = escena.environment; g.vivo.environmentIntensity = 0.32; g.vivo.updateMatrixWorld(true); r.setRenderTarget(pieza); r.clear(); r.render(g.vivo, g.lente); r.setRenderTarget(antes); dentro = false; };
  return g;
}
/** Pasa el estadio a la pantalla (con sus actores) o lo devuelve al mundo. Va después de `entrar`. */
export function emite(e, actores) { const s = e.sets.estadio; e.tele.vivo.add(s); s.visible = true; for (const a of e.actores) if (actores.includes(a)) { const o = a.grupo || a; o.visible = true; s.add(o); } }
export const alCampo = (e) => { if (e.sets.estadio.parent !== e.raiz) e.raiz.add(e.sets.estadio); };
/** La jugada que se ve en el televisor: tres detrás de la pelota, a la izquierda; Messi, solo y andando, a la derecha. u: segundos (de −1,8 a 0,6: después chocan). bola: 0 la deja quieta. */
export function jugadaTele(e, u = 0, bola = 1) {
  const { messi, a, b, c, balon, tele } = e; for (const [p, x, z, r, pie] of [[a, -3.75, -0.55, 1.45, 'I'], [b, -0.72, -0.95, -1.35, 'D'], [c, -2.45, -2.55, 0.10, 'I']]) { const L = pasoDe(p); const s = apoya(L, pie); p.posar(trota(p, { via: recta(x, z, r, s), s: s + 1.15 * u, L, inclina: 0.24, cabeza: [0.22, 0, 0], cara: cara('valiente') })); }
  const rb = 0.15; rueda(balon, recta(-2.28, -0.45, rb), 0.55 * u * bola); anda(messi, 2.45, -1.0, -0.5, 0.8 * u); tele.lente.position.set(0, 8.6, 13.6); tele.lente.lookAt(0, 0.75, -0.6); tele.lente.updateProjectionMatrix(); tele.lente.updateMatrixWorld(true);
}
/** Messi andando: pasa por (x, z) con rumbo r, con un pie a punto de apoyar. ds: distancia andada desde ahí. */
export function anda(p, x, z, r, ds = 0, mas = {}) { const L = 0.80; const s = 4.55 * L; const q = camina(p, { desde: [x - Math.sin(r) * s, z - Math.cos(r) * s], rumbo: r, total: 40, s: s + ds, L, sep: 0.10, brazos: 0.20 }); return p.posar({ ...estira(p, q), cara: cara('sereno'), ...mas }); }
/** Sentado en el sofá. x, z: dónde queda la cadera; giro: 0 mira a +Z. lejos: cuánto estira las piernas. */
export function sentar(p, x, z, giro = 0, { lejos = 0.86, abre = 0.20, alza = 0, ...mas } = {}) {
  const u = [Math.sin(giro), Math.cos(giro)]; const v = [Math.cos(giro), -Math.sin(giro)]; const E = p.escala; const y = alza + SOFA.asiento + 0.125 * E * (p.ficha.menton > 0.8 ? 1 : 0.8); const pt = (s, d) => [x + v[0] * s * abre + u[0] * d, z + v[1] * s * abre + u[1] * d, giro + s * 0.18];
  const muslo = (s) => ({ loc: true, en: [s * 0.17, 0.175, 0.30], dedos: [-s * 0.18, -0.12, 1], palma: [0, -1, -0.1], codo: [s * 0.8, -0.1, -0.7], pose: 'relajada' });
  return { pos: [x, y, z], giro, pies: pies(p, pt(-1, lejos), pt(1, lejos)), manoI: muslo(1), manoD: muslo(-1), ...mas };
}
/** CINTA acostada en el césped: tira amarilla sin números que pasa por los puntos [x, z]. `.via(k)`: punto y rumbo a lo largo (0 a 1). */
export function cintaPiso(puntos, { ancho = 0.17, y = 0.085, n = 220 } = {}) {
  const c = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => V3(x, y, z)), false, 'centripetal'); const largo = c.getLength(); const P = []; const U = []; const I = [];
  for (let i = 0; i <= n; i += 1) { const q = c.getPointAt(i / n); const t = c.getTangentAt(i / n); for (const s of [-1, 1]) { P.push(q.x - t.z * s * (ancho / 2), y + 0.004 * Math.sin(i * 0.21), q.z + t.x * s * (ancho / 2)); U.push((s + 1) / 2, (i / n) * largo / 0.36); } if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const geo = new THREE.BufferGeometry(); geo.setIndex(I); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.computeVertexNormals();
  const tex = lienzo(170, 360, (q) => { q.fillStyle = '#ffc91f'; q.fillRect(0, 0, 170, 360); q.fillStyle = '#e3a90c'; q.fillRect(0, 0, 8, 360); q.fillRect(162, 0, 8, 360); q.fillStyle = '#1b1a16'; for (let i = 0; i < 10; i += 1) q.fillRect(0, i * 36, i ? 34 : 62, i ? 4 : 7); }); tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8;
  const m = malla(geo, mate('#ffffff', { map: tex, roughness: 1, specularIntensity: 0.1, side: THREE.DoubleSide })); const g = new THREE.Group(); g.add(m); g.largo = largo; /** Cuánto se ha desenrollado, de 0 a 1. */ g.hasta = (k) => { geo.setDrawRange(0, Math.round(Math.max(0, Math.min(1, k)) * n) * 6); m.visible = k > 0; return g; }; g.via = (k) => { const q = c.getPointAt(k); const t = c.getTangentAt(k); return [q.x, q.z, Math.atan2(t.x, t.z)]; }; return g;
}
/** Hueco encendido entre dos defensas: óvalo de luz dorada sobre el césped. */
export function huecoLuz(x, z, r = 0.75) { const t = lienzo(256, 256, (c) => { const f = c.createRadialGradient(128, 128, 10, 128, 128, 126); f.addColorStop(0, 'rgba(255,232,130,.95)'); f.addColorStop(0.6, 'rgba(255,206,60,.55)'); f.addColorStop(1, 'rgba(255,200,40,0)'); c.fillStyle = f; c.fillRect(0, 0, 256, 256); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.10, z); m.renderOrder = 1; return m; }
/** Estallido de burbuja: aro fino y gotas doradas que se abren y se apagan. `.pon(k)`, de 0 a 1. */
export function pompa(r = 0.2) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, depthWrite: false }); const aro = new THREE.Mesh(new THREE.TorusGeometry(r, 0.010, 8, 48), m); const gotas = Array.from({ length: 9 }, () => new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), m)); g.add(aro, ...gotas); g.pon = (k) => { g.visible = k > 0 && k < 1; if (!g.visible) return; const f = 1 - (1 - k) ** 2; m.opacity = 1 - k * k; aro.scale.setScalar(1 + 0.45 * f); gotas.forEach((q, i) => { const a = (i / 9) * 2 * Math.PI + 0.3; const d = r * (0.95 + (0.75 + 0.25 * (i % 3)) * f); q.position.set(Math.cos(a) * d, Math.sin(a) * d - 0.06 * k * k, 0); q.scale.setScalar(1 - 0.7 * k); }); }; return g; }
/** Un balón de la repisa: k de 0 (no está) a 1; crece desde la tabla. */
export function dorado(b, k) { b.userData.y ??= b.position.y; b.visible = k > 0.01; b.scale.setScalar(0.98 * Math.max(0.01, k)); b.position.y = b.userData.y - R_PELOTA * 0.98 * (1 - k); }
