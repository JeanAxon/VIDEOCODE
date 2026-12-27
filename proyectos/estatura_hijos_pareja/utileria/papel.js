// Muñecos de papel recortados de la servilleta: todos a la misma escala, plegables en acordeón y dibujados con la pluma del novio.
import * as THREE from 'three';
import { V3, lienzo, mate } from './malla.js';

/** Metros de escena por centímetro de estatura: la ÚNICA escala de papel del video (163 cm = 0.489). */
export const CM = 0.003;
/** Dobleces del acordeón: muchos y finos, para que plegado se lea como papel y no como un cuerpo doblado por las rodillas. */
const CUERPO = 12; const PANELES = CUERPO + 1;
/** Límites de los paneles: doce del cuello para abajo y la cabeza entera, para que la cara no se quiebre. */
const cuelloDe = (tipo) => (tipo === 'nino' || tipo === 'nina' ? 0.735 : 0.812); const limites = (tipo) => [...Array.from({ length: CUERPO + 1 }, (_, i) => (i / CUERPO) * cuelloDe(tipo)), 1];
const TINTA = '#1f4fa8'; const GRUESO = 0.0026; const ANCHO = 0.64;

/* Media silueta (x ≥ 0) con altura 1: pies en y = 0, coronilla en y = 1. */
const curvaS = (f) => { const s = new THREE.Shape(); f(s); return s.getPoints(10).map((p) => [p.x, p.y]); };
const cabezaS = (s, r, cy, cuello, yh) => { s.moveTo(0, 1); s.bezierCurveTo(r * 0.62, 1, r, cy + r * 0.62, r, cy); s.bezierCurveTo(r, cy - r * 0.66, r * 0.6, cy - r * 0.96, cuello, cy - r * 1.02); s.lineTo(cuello, yh + 0.012); };
const SILUETA = {
  adulto: (s) => { cabezaS(s, 0.084, 0.908, 0.032, 0.80); s.bezierCurveTo(0.07, 0.80, 0.115, 0.80, 0.138, 0.765); s.lineTo(0.252, 0.555); s.bezierCurveTo(0.275, 0.51, 0.222, 0.485, 0.200, 0.525); s.lineTo(0.118, 0.665); s.lineTo(0.112, 0.45); s.lineTo(0.118, 0.055); s.bezierCurveTo(0.165, 0.045, 0.165, 0, 0.13, 0); s.lineTo(0.028, 0); s.lineTo(0.020, 0.40); s.lineTo(0, 0.415); },
  adulta: (s) => { cabezaS(s, 0.084, 0.908, 0.028, 0.80); s.bezierCurveTo(0.06, 0.80, 0.095, 0.80, 0.116, 0.765); s.lineTo(0.240, 0.565); s.bezierCurveTo(0.262, 0.52, 0.212, 0.495, 0.190, 0.535); s.lineTo(0.092, 0.675); s.lineTo(0.074, 0.58); s.lineTo(0.205, 0.285); s.bezierCurveTo(0.16, 0.265, 0.11, 0.262, 0.088, 0.262); s.lineTo(0.082, 0.045); s.bezierCurveTo(0.125, 0.036, 0.125, 0, 0.095, 0); s.lineTo(0.024, 0); s.lineTo(0.022, 0.258); s.lineTo(0, 0.258); },
  /* la pediatra: el brazo del lado del niño va casi horizontal, para bajar la barra de medir */
  mide: (s) => { cabezaS(s, 0.084, 0.908, 0.028, 0.80); s.bezierCurveTo(0.06, 0.80, 0.095, 0.795, 0.120, 0.775); s.lineTo(0.280, 0.748); s.bezierCurveTo(0.318, 0.738, 0.316, 0.688, 0.278, 0.690); s.lineTo(0.092, 0.690); s.lineTo(0.074, 0.58); s.lineTo(0.205, 0.285); s.bezierCurveTo(0.16, 0.265, 0.11, 0.262, 0.088, 0.262); s.lineTo(0.082, 0.045); s.bezierCurveTo(0.125, 0.036, 0.125, 0, 0.095, 0); s.lineTo(0.024, 0); s.lineTo(0.022, 0.258); s.lineTo(0, 0.258); },
  nino: (s) => { cabezaS(s, 0.128, 0.868, 0.036, 0.72); s.bezierCurveTo(0.08, 0.72, 0.12, 0.72, 0.145, 0.68); s.lineTo(0.268, 0.485); s.bezierCurveTo(0.29, 0.435, 0.232, 0.41, 0.208, 0.455); s.lineTo(0.128, 0.585); s.lineTo(0.124, 0.38); s.lineTo(0.128, 0.065); s.bezierCurveTo(0.18, 0.055, 0.18, 0, 0.145, 0); s.lineTo(0.030, 0); s.lineTo(0.022, 0.32); s.lineTo(0, 0.335); },
  nina: (s) => { cabezaS(s, 0.128, 0.868, 0.034, 0.72); s.bezierCurveTo(0.07, 0.72, 0.11, 0.72, 0.132, 0.68); s.lineTo(0.262, 0.495); s.bezierCurveTo(0.284, 0.445, 0.228, 0.42, 0.204, 0.465); s.lineTo(0.106, 0.595); s.lineTo(0.092, 0.51); s.lineTo(0.232, 0.225); s.bezierCurveTo(0.18, 0.20, 0.12, 0.198, 0.098, 0.198); s.lineTo(0.092, 0.055); s.bezierCurveTo(0.14, 0.046, 0.14, 0, 0.108, 0); s.lineTo(0.026, 0); s.lineTo(0.024, 0.194); s.lineTo(0, 0.194); },
};
/** papa y hijo comparten silueta: lo que cambia es la estatura y el dibujo. */
const TIPOS = { papa: 'adulto', hijo: 'adulto', hombre: 'adulto', mama: 'adulta', hija: 'adulta', pediatra: 'adulta', nino: 'nino', nina: 'nina' };

function dibujo(tipo, puntos, otros = puntos) {
  const W = 656; const H = 1024; const X = (x) => (x / ANCHO + 0.5) * W; const Y = (y) => (1 - y) * H; const infantil = tipo === 'nino' || tipo === 'nina'; const r = infantil ? 0.128 : 0.084; const cy = infantil ? 0.868 : 0.908; const u = r / 0.084;
  return lienzo(W, H, (g) => {
    // servilleta de papel: blanco cálido, con el doblez del centro y los del acordeón apenas marcados
    g.fillStyle = '#f3efe6'; g.fillRect(0, 0, W, H); { const f = g.createLinearGradient(0, 0, W, 0); for (const [k, q] of [[0, 0.05], [0.47, 0], [0.496, 0.13], [0.5, 0.20], [0.504, 0.02], [1, 0.04]]) f.addColorStop(k, `rgba(96,84,62,${q})`); g.fillStyle = f; g.fillRect(0, 0, W, H); }
    g.globalAlpha = 0.16; g.globalCompositeOperation = 'soft-light'; g.drawImage(arrugado().image, 0, 0, W, W); g.drawImage(arrugado().image, 0, W, W, W); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (const b of limites(tipo).slice(1, -1)) { const y = Y(b); g.fillStyle = 'rgba(96,84,62,.085)'; g.fillRect(0, y - 1.5, W, 3); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, y + 1.5, W, 2); }
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = TINTA; const linea = (ps, w = 7) => { g.lineWidth = w; g.beginPath(); ps.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); };
    const curva = (a, c, b, w = 7) => { g.lineWidth = w; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.quadraticCurveTo(X(c[0]), Y(c[1]), X(b[0]), Y(b[1])); g.stroke(); }; const punto = (x, y, q) => { g.beginPath(); g.arc(X(x), Y(y), q, 0, 7); g.fill(); };
    // contorno a pluma, por dentro del corte
    for (const s of [-1, 1]) linea((s > 0 ? otros : puntos).map(([x, y], i) => [s * x, y + 0.0012 * Math.sin(i * 1.7)]), 17);
    // cara
    for (const s of [-1, 1]) punto(s * 0.030 * u, cy + 0.004, 7.5 * u); curva([-0.026 * u, cy - 0.034 * u], [0, cy - 0.056 * u], [0.026 * u, cy - 0.034 * u], 6);
    const flequillo = (alto) => { g.beginPath(); g.moveTo(X(-r), Y(cy + alto)); g.quadraticCurveTo(X(-r * 0.3), Y(cy + alto + r * 0.35), X(r * 0.35), Y(cy + alto + r * 0.55)); g.quadraticCurveTo(X(r * 0.8), Y(cy + alto + r * 0.3), X(r), Y(cy + alto - r * 0.1)); g.lineTo(X(r), Y(1.02)); g.lineTo(X(-r), Y(1.02)); g.closePath(); g.fill(); };
    if (tipo === 'papa') { flequillo(r * 0.32); g.lineWidth = 11; for (const s of [-1, 1]) curva([0, cy - 0.018], [s * 0.022, cy - 0.012], [s * 0.040, cy - 0.028], 12); linea([[0, 0.78], [0, 0.45]], 6); for (const y of [0.72, 0.63, 0.54]) punto(0.016, y, 6); g.fillRect(X(-0.108), Y(0.452), X(0.108) - X(-0.108), 15); }
    if (tipo === 'hombre') { flequillo(r * 0.32); linea([[-0.108, 0.445], [0.108, 0.445]], 9); }
    if (tipo === 'hijo') { flequillo(r * 0.16); for (const y of [0.70, 0.645, 0.59]) linea([[-0.108, y], [0.108, y]], 12); linea([[-0.108, 0.445], [0.108, 0.445]], 8); }
    if (tipo === 'nino') { flequillo(r * 0.10); for (const y of [0.60, 0.53]) linea([[-0.118, y], [0.118, y]], 13); linea([[-0.118, 0.375], [0.118, 0.375]], 9); }
    if (tipo === 'mama' || tipo === 'hija' || tipo === 'pediatra') { flequillo(r * 0.30); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(s * r), Y(cy + 0.05)); g.quadraticCurveTo(X(s * r * 0.60), Y(cy), X(s * r * 0.74), Y(cy - 0.078)); g.lineTo(X(s * r * 1.1), Y(cy - 0.07)); g.closePath(); g.fill(); } }
    if (tipo === 'mama' || tipo === 'hija') { linea([[-0.075, 0.582], [0.075, 0.582]], 13); for (const [x, y] of [[-0.10, 0.36], [-0.03, 0.42], [0.04, 0.34], [0.10, 0.40], [0.0, 0.50], [-0.05, 0.31], [0.13, 0.32]]) punto(x, y, 7.5); }
    if (tipo === 'nina') { flequillo(r * 0.12); linea([[-0.092, 0.512], [0.092, 0.512]], 13); for (const [x, y] of [[-0.12, 0.28], [-0.04, 0.36], [0.05, 0.27], [0.12, 0.31], [0.0, 0.44]]) punto(x, y, 8); }
    if (tipo === 'pediatra') { linea([[0, 0.74], [0, 0.28]], 6); for (const s of [-1, 1]) { linea([[s * 0.03, 0.80], [0, 0.735]], 6); curva([s * 0.038, 0.80], [s * 0.060, 0.70], [0.012, 0.665], 10); } curva([0.012, 0.665], [0.03, 0.60], [0.052, 0.612], 10); punto(0.054, 0.605, 14); linea([[-0.10, 0.44], [-0.045, 0.44], [-0.045, 0.375], [-0.115, 0.375]], 6); linea([[0.045, 0.44], [0.10, 0.44]], 6); }
    g.strokeStyle = 'rgba(110,104,92,.30)'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke();
  });
}

let mancha = null; const sombraSuave = () => (mancha ||= lienzo(128, 128, (g) => { const f = g.createRadialGradient(64, 64, 4, 64, 64, 64); f.addColorStop(0, 'rgba(52,18,8,.72)'); f.addColorStop(0.45, 'rgba(52,18,8,.48)'); f.addColorStop(1, 'rgba(52,18,8,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); }));

/** Recorta un polígono con una recta horizontal: signo +1 deja lo de arriba. */
function cortar(P, y, signo) { const r = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; const da = (a[1] - y) * signo; const db = (b[1] - y) * signo; if (da >= 0) r.push(a); if (da * db < 0) { const k = da / (da - db); r.push([a[0] + (b[0] - a[0]) * k, y]); } }); return r; }

/** Arrugas del papel: planos suaves separados por quiebres rectos. Solo relieve, sin puntos ni motas. */
let quiebres = null; const arrugado = () => { if (quiebres) return quiebres; const azar = (i) => { const v = Math.sin(i * 37.7 + 5.1) * 9341.37; return v - Math.floor(v); }; quiebres = lienzo(512, 512, (g) => { g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); g.filter = 'blur(3px)'; for (let i = 0; i < 26; i += 1) { g.save(); g.translate(512 * azar(i), 512 * azar(i + 50)); g.rotate(6.283 * azar(i + 90)); const an = 70 + 130 * azar(i + 7); const f = g.createLinearGradient(0, 0, an, 0); const c = i % 2 ? 255 : 0; f.addColorStop(0, `rgba(${c},${c},${c},.20)`); f.addColorStop(1, `rgba(${c},${c},${c},0)`); g.fillStyle = f; const l = 90 + 200 * azar(i + 31); g.fillRect(0, -l / 2, an, l); g.restore(); } }); quiebres.colorSpace = THREE.NoColorSpace; return quiebres; };

/**
 * Muñeco de papel de `cm` centímetros. Queda de pie con los pies en y = 0 y mirando a +Z.
 *   .estatura(cm)        cambia la altura estirando el recorte (muñecos distintos)
 *   .plegar(k)           0 = abierto, 1 = doblado en acordeón (para salir de la servilleta)
 *   .hundir(k)           sale de la hoja o se mete en ella sin deformarse
 *   .plegarHasta(cm)     el mismo papel pliega lo justo para medir eso: 178 → 158 sin deformarse
 */
export function crearMuneco(tipo, { cm = 163, raya = 0.40 } = {}) {
  const izq = curvaS(SILUETA[TIPOS[tipo]]); const der = tipo === 'pediatra' ? curvaS(SILUETA.mide) : izq; const tex = dibujo(tipo, izq, der);
  // la luz que deja pasar el papel: un poco de su propio color incluso en la cara en sombra
  const cara = mate('#ffffff', { map: tex, roughness: 1, specularIntensity: 0.15, side: THREE.DoubleSide, bumpMap: arrugado(), bumpScale: 6, emissive: new THREE.Color('#fff3df'), emissiveMap: tex, emissiveIntensity: 0.05 }); const canto = mate('#ffffff', { roughness: 1, specularIntensity: 0.1, side: THREE.DoubleSide, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.12 });
  // malla: celdas finas por panel (cara y revés) y un canto que sigue el corte; cada vértice guarda x, y, lado del grueso y panel
  const V = [[], []]; const SUB = 3; const XS = [0, 0.03, 0.06, 0.09, 0.12, 0.15, 0.18, 0.21, 0.24, 0.32]; const B0 = limites(tipo); const hf = 1 - cuelloDe(tipo);
  const cortarX = (P, x, signo) => cortar(P.map(([a, b]) => [b, a]), x, signo).map(([a, b]) => [b, a]);
  for (const s of [-1, 1]) for (let i = 0; i < PANELES; i += 1) for (let j = 0; j < SUB; j += 1) {
    const media = s > 0 ? der : izq; const cerrada = [...media, [0, 1]];
    const y0 = B0[i] + ((B0[i + 1] - B0[i]) * j) / SUB; const y1 = B0[i] + ((B0[i + 1] - B0[i]) * (j + 1)) / SUB; const tira = cortar(cortar(cerrada, y0, 1), y1, -1);
    for (let k = 0; k < XS.length - 1; k += 1) { const P = cortarX(cortarX(tira, XS[k], 1), XS[k + 1], -1).filter((p, n, a) => n === 0 || Math.hypot(p[0] - a[n - 1][0], p[1] - a[n - 1][1]) > 1e-6); if (P.length < 3) continue; const c = P.map(([x, y]) => new THREE.Vector2(x, y)); for (const t of THREE.ShapeUtils.triangulateShape(c, [])) for (const d of [0.5, -0.5]) for (const q of (s * d > 0 ? t : [t[0], t[2], t[1]])) V[0].push([s * c[q].x, c[q].y, d, i]); }
    for (let k = 0; k < media.length - 1; k += 1) { let [a, b] = [media[k], media[k + 1]]; const lo = Math.min(a[1], b[1]); const hi = Math.max(a[1], b[1]); if (hi <= y0 || lo >= y1) { if (!(hi === lo && lo >= y0 && lo < y1)) continue; } const en = (y) => { const r = (y - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * r, y]; }; if (hi > lo) { const A = a[1] < y0 ? en(y0) : a[1] > y1 ? en(y1) : a; const B = b[1] < y0 ? en(y0) : b[1] > y1 ? en(y1) : b; a = A; b = B; } for (const [p, d] of [[a, 0.5], [b, 0.5], [a, -0.5], [a, -0.5], [b, 0.5], [b, -0.5]]) V[1].push([s * p[0], p[1], d, i]); }
  }
  const grupo = new THREE.Group(); const piezas = V.map((v, q) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v.length * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(v.length * 3), 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(v.flatMap(([x, y]) => [x / ANCHO + 0.5, y]), 2)); const m = new THREE.Mesh(geo, q ? canto : cara); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; grupo.add(m); return { geo, v, m }; });
  // sombra de contacto: crece con lo que ocupa el papel sobre la mesa
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: sombraSuave() })); sombra.rotation.x = -Math.PI / 2; sombra.renderOrder = 1; grupo.add(sombra);
  const est = { cm, ang: 0, sale: 1 }; const fase = cm * 0.7 + tipo.length;
  const poner = () => {
    const h = est.cm * CM; const c = Math.cos(est.ang); const sn = Math.sin(est.ang); // la altura total es la misma de siempre; la cabeza solo se recuesta al final, casi cerrado del todo
    const cCab = Math.max(c, Math.min(1, c + (1 - c) * ((c - 0.15) / 0.27))); const cCue = (c - hf * cCab) / (1 - hf); const sCab = Math.sqrt(1 - cCab ** 2); const sCue = Math.sqrt(Math.max(0, 1 - cCue ** 2)); const cuello = 1 - hf; const l = cuello / CUERPO;
    // la hoja no es una tabla: los brazos se comban, la cabeza cae un poco y todo ondula sin cambiar la altura
    const punto = (x, y, i, o, ex = 1) => { const ax = Math.abs(x); const u = y - i * l; const zig = i === CUERPO ? (y - cuello) * sCab : (i % 2 ? l - u : u) * sCue; const yy = i === CUERPO ? cuello * cCue + (y - cuello) * cCab : y * cCue; const comba = 0.95 * Math.max(0, ax - 0.09) ** 1.6 * (x > 0 ? 1 : -0.45) + 0.016 * Math.sin(y * 5.2 + fase) + 0.007 * Math.sin(x * 15 + y * 9 + fase) - 0.05 * Math.max(0, y - 0.8) ** 1.2; return o.set(x * h * Math.cos(raya), yy * h, (zig + (ax - 0.08) * Math.sin(raya) + comba * ex) * h); };
    const P = V3(); const A = V3(); const B = V3(); const N = V3(); const e = 0.002;
    piezas.forEach(({ geo, v }, q) => { const p = geo.attributes.position; const nn = geo.attributes.normal; v.forEach(([x, y, d, i], k) => { punto(x, y, i, P, 3); const sx = x >= 0 ? 1 : -1; punto(x + sx * e, y, i, A, 3).sub(P).multiplyScalar(sx); punto(x, y + e, i, B, 3).sub(P); N.crossVectors(A, B).normalize(); /* la luz exagera la comba; la forma no */ punto(x, y, i, P); p.setXYZ(k, P.x + N.x * d * GRUESO, P.y + N.y * d * GRUESO * (y > 0.001 && y < 0.999 ? 1 : 0), P.z + N.z * d * GRUESO); if (q) nn.setXYZ(k, N.x * 0.3 + Math.sign(x) * 0.9, 0.3, N.z * 0.3); else { const f = d > 0 ? 1 : -1; nn.setXYZ(k, N.x * f, N.y * f, N.z * f); } }); p.needsUpdate = nn.needsUpdate = true; });
    const pie = TIPOS[tipo].startsWith('adult') ? 0.40 : 0.46; sombra.visible = est.sale > 0.02; sombra.scale.set(pie * h * (0.5 + 0.5 * est.sale), (0.24 + 0.05 * sn) * h, 1); sombra.position.set(0, 0.0015, (0.03 + 0.02 * sn) * h);
    return grupo;
  };
  grupo.estatura = (v) => { est.cm = v; return poner(); };
  grupo.plegar = (k) => { est.ang = Math.min(1, Math.max(0, k)) * 1.42; return poner(); };
  grupo.plegarHasta = (v) => { est.ang = Math.acos(Math.min(1, v / est.cm)); return poner(); };
  /** 0 = entero sobre la mesa, 1 = todo bajo ella: sale de la hoja como de una ranura y nunca se ve aplastado. */
  grupo.hundir = (k) => { est.sale = 1 - k; for (const q of piezas) q.m.position.y = -k * est.cm * CM * 1.03; poner(); return grupo; };
  grupo.alto = () => est.cm * CM * Math.cos(est.ang); grupo.coronilla = () => grupo.localToWorld(V3(0, grupo.alto(), 0));
  grupo.colocar = (x, y, z, giro = 0) => { grupo.position.set(x, y, z); grupo.rotation.y = giro; return grupo; };
  poner(); return grupo;
}
