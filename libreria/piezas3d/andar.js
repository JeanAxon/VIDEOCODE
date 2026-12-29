// Cómo se mueve una persona de verdad: andar, correr y subir escalones, y el paso de una pose a otra por partes (ojos, cabeza, tronco, manos).
// Todo depende solo del tiempo: el mismo segundo da la misma imagen. No sustituye a `caminar` ni a `actuar` de siempre: los videos hechos con ellos no cambian.
import * as THREE from 'three';
import { extraerCajasCompuestas } from '../fisica3d.js';
import { lim, mez, suave } from './malla.js';

const curva = (x) => { const k = lim(x); return k * k * k * (k * (k * 6 - 15) + 10); };
const azar = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Vaivén irregular entre -1 y 1: nada vivo oscila como un reloj. */
export const vaiven = (t, semilla = 0) => { const i = Math.floor(t); return mez(azar(i + semilla * 57), azar(i + 1 + semilla * 57), curva(t - i)) * 2 - 1; };
/** Segundos de los parpadeos hasta `fin`: separación irregular y alguno doble. */
export const parpadeosVivos = (semilla = 0, fin = 40) => { const r = []; for (let t = 0.5 + 1.4 * azar(semilla * 13 + 1), i = 0; t < fin; i += 1) { r.push(t); if (azar(semilla * 31 + i * 7) > 0.82) r.push(t + 0.28); t += 1.7 + 2.6 * azar(semilla * 17 + i * 3); } return r; };

/** Metros por segundo de cada ritmo, para una persona de 1,70. */
export const RITMOS = { paseo: 1.0, normal: 1.4, prisa: 1.9, trote: 2.6, corre: 3.6 };

/** Altura del suelo en (x, z): la tapa más alta de `cosas` (escalones, acera, tarima) hasta `tope` metros. Se mide una vez por escena. */
const NIVELES = new WeakMap();
export function nivelDe(cosas, piso = 0, tope = Infinity) {
  let cajas = NIVELES.get(cosas); if (!cajas) { cajas = cosas.flatMap((o) => extraerCajasCompuestas(o, { maxCajas: 256 })); NIVELES.set(cosas, cajas); }
  return (x, z, hasta = tope) => cajas.reduce((y, c) => (x >= c.min.x && x <= c.max.x && z >= c.min.z && z <= c.max.z && c.max.y <= hasta ? Math.max(y, c.max.y) : y), piso);
}

/**
 * Andar de `de` a `a` ([x, z]), pasando por `por` si hace falta. Talón primero, empuje con la punta, cadera sobre la pierna que carga, brazos contrarios y cabeza estable.
 * ritmo: nombre o m/s. Con t1 se ajusta la velocidad para llegar entonces, nunca más lento que un paseo: si sobra tiempo, llega antes y espera.
 * suelo: [objetos] que se pisan (escalones, acera). giro0, giro1: hacia dónde miraba y hacia dónde queda. brazoI, brazoD: false deja esa mano libre.
 * Devuelve lo de posar(), más { fin, anda (0 a 1), golpes: segundos de cada pisada }.
 */
export function andar(p, t, { de, a, por = [], t0 = 0, t1 = null, ritmo = 'normal', piso = 0, suelo = null, giro0 = null, giro1 = null, brazoI = true, brazoD = true } = {}) {
  const F = p.ficha; const e = p.grupo.scale.y; const pierna = (F.pierna[0] + F.pierna[1]) * e; const alto = p.alto * e; const tob = F.tobillo * e; const talla = pierna / 0.86;
  const pts = [de, ...por, a].map(([x, z]) => new THREE.Vector3(x, 0, z)); const via = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : new THREE.LineCurve3(pts[0], pts[1]); if (pts.length > 2) via.arcLengthDivisions = 240; const D = Math.max(1e-4, via.getLength());
  const ARR = 0.32; const FRE = 0.36; let v = typeof ritmo === 'number' ? ritmo : RITMOS[ritmo]; if (!v) throw new Error(`andar: ritmo «${ritmo}»: hay ${Object.keys(RITMOS).join(', ')}`);
  if (t1 !== null) v = Math.max(0.85 * talla, D / Math.max(0.3, t1 - t0 - (ARR + FRE) / 2));
  const nivel = suelo ? nivelDe(suelo, piso) : () => piso; const eje = (r) => { const P = via.getPointAt(lim(r / D)); return nivel(P.x, P.z); };
  // dónde pisa: pasos iguales o, si hay desniveles, uno por escalón, con el pie entero sobre la huella
  const zancada = (talla * (0.62 + 0.40 * (v / talla)) * (v > 2.3 * talla ? 1.12 : 1)) / 2; let sitios = [0];
  if (!suelo) { const J = Math.max(1, Math.round(D / zancada)); for (let j = 1; j <= J; j += 1) sitios.push((D * j) / J); }
  else { for (let r = 0, i = 0; r < D - 1e-3 && i < 400; i += 1) { const y0 = eje(r); let borde = null; for (let q = r + 0.02; q <= Math.min(D, r + zancada + 0.20 * e); q += 0.01) if (Math.abs(eje(q) - y0) > 0.03) { borde = q; break; } let sig = r + zancada; if (borde !== null) { const encima = borde + 0.085 * e; sig = encima - r > zancada * 1.15 ? Math.max(r + 0.12, borde - 0.21 * e) : encima; } r = sig > D - 0.14 ? D : sig; sitios.push(r); } if (sitios.length > 2 && sitios.at(-1) - sitios.at(-2) < 0.05) sitios.splice(-2, 1); v = Math.min(v, D / ((sitios.length - 1) * 0.40)); }
  const T = Math.max(D / v + (ARR + FRE) / 2, ARR + FRE); v = D / (T - (ARR + FRE) / 2); const x = lim(t - t0, 0, T);
  const recorrido = (q) => (q < ARR ? (v * q * q) / (2 * ARR) : q > T - FRE ? D - (v * (T - q) ** 2) / (2 * FRE) : v * (q - ARR / 2)); const s = recorrido(x);
  const anda = Math.min(1, x / ARR, (T - x) / FRE); const c = Math.max(0, suave(anda)); const corre = suave((v / talla - 2.0) / 0.7); const apoyo = mez(0.62, 0.38, corre);
  // fase f: en la mitad del apoyo de la pisada j el cuerpo está justo encima de ella. Empieza y acaba con los dos pies juntos.
  const J = sitios.length - 1; const L = (2 * D) / J; const nodos = [[0, Math.max(0, apoyo - 0.5) + 0.01], ...sitios.slice(1, -1).map((r, j) => [r, (j + 1) / 2 + apoyo / 2]), [D, (J + 1) / 2 + 0.01]];
  const entre = (q, i, o) => { let k = 1; while (k < nodos.length - 1 && q > nodos[k][i]) k += 1; const A = nodos[k - 1]; const B = nodos[k]; return mez(A[o], B[o], lim((q - A[i]) / (B[i] - A[i] || 1))); }; const f = entre(s, 0, 1);
  const giroEn = (q) => { const g = via.getTangentAt(lim(q / D)); return Math.atan2(g.x, g.z); }; const cerca = (g, ref) => g + Math.round((ref - g) / (2 * Math.PI)) * 2 * Math.PI;
  const rumbo = (q) => { let g = giroEn(q); if (giro0 !== null) g = mez(cerca(giro0, g), g, suave(q / Math.min(0.55 * talla, D * 0.45))); if (giro1 !== null) g = mez(g, cerca(giro1, g), suave((q - D + Math.min(0.55 * talla, D * 0.45)) / Math.min(0.55 * talla, D * 0.45))); return g; };
  const g = rumbo(s); const bajo = e * 0.11; const punta = 0.135 * e; const talon = 0.055 * e;
  /** Pisada: dónde y con cuánta inclinación está cada pie. sale: fase en la que apoya. */
  const pie = (lado, sale) => {
    const n = Math.floor(f + sale); const q = f + sale - n; const sitio = (m) => sitios[lim(Math.round((m - sale) * 2), 0, J)]; const p0 = sitio(n); const p1 = sitio(n + 1); const largo = lim((p1 - p0) / L); const ant = lim((p0 - sitio(n - 1)) / L) * (Math.abs(eje(p0) - eje(sitio(n - 1))) > 0.03 ? 0.2 : 1);
    const plantado = (r) => { const P = via.getPointAt(lim(r / D)); const G = rumbo(r); const y = nivel(P.x + Math.cos(G) * lado * bajo, P.z - Math.sin(G) * lado * bajo); return [P.x + Math.cos(G) * lado * bajo, y, P.z - Math.sin(G) * lado * bajo, G + lado * 0.10]; };
    const A = plantado(p0); let base = A; let inc; let sube = 0;
    if (q < apoyo) { const k = q / apoyo; inc = -0.34 * ant * (1 - suave(k / 0.16)) * (1 - 0.7 * corre) + mez(0.62, 0.85, corre) * largo * suave((k - 0.62) / 0.38) ** 1.3; }
    else { const k = (q - apoyo) / (1 - apoyo); const B = plantado(p1); const m = curva(0.12 + 0.88 * k) - curva(0.12) * (1 - k); base = A.map((u, i) => mez(u, B[i], m)); inc = largo * mez(mez(0.62, 0.85, corre), -0.34 * (1 - 0.7 * corre), suave(k / 0.75)); const desnivel = B[1] - A[1]; base[1] = mez(A[1], B[1], suave(desnivel > 0 ? k / 0.55 : (k - 0.35) / 0.65)); sube = largo * Math.sin(Math.PI * k ** 0.85) * (mez(0.035, 0.20, corre) * talla + Math.abs(desnivel) * 0.35); }
    // el zapato gira sobre la punta al empujar y sobre el talón al llegar: así la suela no se mete en el suelo
    const br = inc > 0 ? punta : -talon; const dz = br - br * Math.cos(inc) + tob * Math.sin(inc); const dy = tob * Math.cos(inc) + br * Math.sin(inc);
    return [base[0] + Math.sin(base[3]) * dz, base[1] + dy + sube, base[2] + Math.cos(base[3]) * dz, base[3], inc];
  };
  const pies = [pie(-1, 0), pie(1, 0.5)]; const w = f * Math.PI * 2; const cs = Math.cos(w - 0.12) * c; const lat = -Math.sin(w + 0.2) * c; const fuerza = lim(0.55 + 0.45 * (v / talla) / 1.4, 0, 1.6);
  const P = via.getPointAt(lim(s / D)); const ac = x < ARR ? 1 - x / ARR : x > T - FRE ? -(1 - (T - x) / FRE) : 0; const vivo = t > t0 && t < t0 + T ? 1 : 0;
  const dx = lat * mez(0.026, 0.012, corre) * talla; const cx = P.x + Math.cos(g) * dx; const cz = P.z - Math.sin(g) * dx;
  // altura: sube al pasar sobre la pierna de apoyo (al correr, al revés: vuela entre pisadas) y nunca más de lo que alcanza la pierna que pisa
  let media = piso; if (suelo) { let k = 1; while (k < J && s > sitios[k]) k += 1; const u = lim((s - sitios[k - 1]) / (sitios[k] - sitios[k - 1] || 1)); media = mez(eje(sitios[k - 1]), eje(sitios[k]), suave(u)); } const onda = Math.cos(w * 2 - 0.45) * c;
  let y = media + alto - 0.012 * talla - mez((0.040 + 0.008 * onda) * c, 0.075 - 0.040 * Math.sin(w * 2 - 2.2) * c, corre * c) * talla;
  if (corre < 0.5) { const sn = Math.sin(g); const co = Math.cos(g); for (const [i, l] of [[0, -1], [1, 1]]) { const h = Math.hypot(cx + co * l * F.cadera * e - pies[i][0], cz - sn * l * F.cadera * e - pies[i][2]); const m = pies[i][1] + Math.sqrt(Math.max(0.01, (pierna * 0.997) ** 2 - h * h)) - 0.01 * e; const d = y - m; y = d > 0.02 ? m : d < -0.02 ? y : y - ((d + 0.02) ** 2) / 0.08; } }
  const S = [F.hombro[0], F.hombro[1]]; const largoB = (F.brazo[0] + F.brazo[1]); const fuera = Math.max(F.hombro[0] + 0.10, (p.rTorso ? Math.max(...[0.04, 0.15, 0.3].map((k) => p.rTorso(k))) : 0) + F.rBrazo[2] + 0.065);
  const mano = (l) => { // cada brazo va con la pierna contraria, un poco después; el codo se dobla al venir adelante
    const o = Math.cos(w - 0.42) * c * l * fuerza; const th = 0.40 * o + 0.05; const la = largoB * (0.945 - 0.055 * Math.max(0, o)); const an = [l * (fuera - 0.05 * Math.max(0, o)), S[1] - la * Math.cos(th), 0.02 + la * Math.sin(th)]; const ad = Math.max(0, o);
    const co = [l * (0.25 - 0.08 * o), S[1] - 0.27 + 0.16 * o * 0.8, 0.13 + 0.21 * o]; const k = corre * c; const en = an.map((u, i) => mez(u, co[i], k)); const dA = [-l * 0.10 * ad, -Math.cos(th + 0.10 * ad), Math.sin(th + 0.08 + 0.14 * ad)]; const dC = [-l * 0.35, 0.35 + 0.4 * o, 0.9];
    return { loc: true, en, dedos: dA.map((u, i) => mez(u, dC[i], k)), palma: [-l, 0, 0.12], pose: k > 0.5 ? 'puño' : 'relajada', codo: [l * mez(0.75, 0.45, k), -0.3, -1] }; };
  const respira = 0.010 * Math.sin(t * 1.9); const rumboAntes = rumbo(Math.min(D, s + 0.35)); const mirar = lim(cerca(rumboAntes, g) - g, -0.6, 0.6) * c;
  const gi = 0.065 * cs * fuerza; const tu = -0.15 * cs * fuerza; const golpes = []; for (let n = 1; n <= J; n += 1) { const q = entre(n / 2, 1, 0); const i = q < (v * ARR) / 2 ? Math.sqrt((2 * ARR * q) / v) : q > D - (v * FRE) / 2 ? T - Math.sqrt((2 * FRE * (D - q)) / v) : q / v + ARR / 2; golpes.push(t0 + i); }
  return { pos: [cx, y, cz], giro: g + gi, pies, rodillas: [-1, 1].map((l) => [Math.sin(g) + Math.cos(g) * l * 0.08, 0.25, Math.cos(g) - Math.sin(g) * l * 0.08]), piso: piso + 0.004,
    inclina: 0.028 * c + 0.07 * ac * vivo * fuerza + 0.15 * corre * c + respira, lado: -0.030 * lat, tuerce: tu, cabeza: [-0.02 * c - 0.10 * corre * c + 0.012 * onda - 0.04 * ac * vivo, -(gi + tu) * 0.9 + mirar, 0.026 * lat],
    hombros: 0.004 * onda, ...(brazoI ? { manoI: mano(1) } : {}), ...(brazoD ? { manoD: mano(-1) } : {}), x: x / T, fin: t0 + T, anda: c, golpes };
}

/** Pasa de la pose `a` a la `b` como un cuerpo: primero los ojos, luego la cara y la cabeza, después el tronco y al final las manos, que van en arco. k: 0 a 1; `mezcla`: la de animar.js. */
export function pasar(a, b, k, mezcla) {
  if (k <= 0) return a; if (k >= 1) return b; const K = (i, f) => curva(((k - i) / (f - i)) ** 0.88 || 0); const r = mezcla(a, b, K(0.02, 1));
  r.cara = mezcla(a.cara, b.cara, K(0, 0.55)); if (a.cara?.mira && b.cara?.mira) r.cara.mira = mezcla(a.cara.mira, b.cara.mira, curva(k / 0.26)); r.cabeza = mezcla(a.cabeza, b.cabeza, K(0.02, 0.74));
  const tr = K(0.05, 0.92); for (const q of ['inclina', 'lado', 'tuerce']) r[q] = mez(a[q] || 0, b[q] || 0, tr);
  for (const [q, l] of [['manoI', 1], ['manoD', -1]]) { const A = a[q]; const B = b[q]; if (!A || !B) continue; const x = lim((k - 0.10) / 0.90); const u = x - 1; const m = lim(1 + 1.35 * u ** 3 + 0.35 * u * u, 0, 1.03); const M = mezcla(A, B, m < 1 ? m : 0.99999); const d = Math.hypot(...A.en.map((v, i) => v - B.en[i])); const arco = 4 * x * (1 - x) * Math.min(0.13, d * 0.24) * (1 - Math.max(A.fija || 0, B.fija || 0) * 0.5);
    M.en = [M.en[0] + l * arco * 0.45, M.en[1], M.en[2] + arco * 0.9]; M.pose = mezcla(A.pose, B.pose, K(0.22, 1)); r[q] = M; }
  return r;
}

/** Vida de quien está quieto: respira, cambia el peso, los ojos saltan de un punto a otro y las manos no quedan clavadas. Las manos que tocan algo (`fija`) no se mueven. */
export function vida(r, t, { semilla = 0, fuerza = 1, escala = 1 } = {}) {
  if (!fuerza) return r; const s = Math.sin(t * 1.75 + semilla * 2.1); const n = (v, i) => vaiven(t * v + semilla * 3.7, i + semilla * 11) * fuerza; const q = { ...r };
  q.inclina = r.inclina + 0.009 * s * fuerza + 0.010 * n(0.42, 1); q.lado = r.lado + 0.010 * n(0.33, 2); q.tuerce = r.tuerce + 0.022 * n(0.37, 3); q.hombros = (r.hombros || 0) + 0.0045 * s * fuerza; q.cabeza = [r.cabeza[0] - 0.008 * s * fuerza + 0.026 * n(0.55, 4), r.cabeza[1] + 0.045 * n(0.45, 5), r.cabeza[2] + 0.022 * n(0.40, 6)];
  let dx = 0; let dz = 0; if (r.pies && r.asiento == null) { dx = 0.013 * n(0.30, 7) * escala; dz = 0.007 * n(0.38, 8) * escala; const g = r.giro; q.pos = [r.pos[0] + Math.cos(g) * dx + Math.sin(g) * dz, r.pos[1] - Math.abs(dx) * 0.15, r.pos[2] - Math.sin(g) * dx + Math.cos(g) * dz]; }
  for (const [k, l] of [['manoI', 9], ['manoD', 13]]) { const m = r[k]; if (!m) continue; const f = m.fija || 0; const libre = (1 - f) * (1 - (m.cab || 0)); q[k] = { ...m, en: [m.en[0] - (dx / escala) * f + 0.006 * n(0.6, l) * libre, m.en[1] + 0.005 * n(0.5, l + 1) * libre + (Math.abs(dx) * 0.15 / escala) * f, m.en[2] - (dz / escala) * f + 0.008 * n(0.55, l + 2) * libre] }; }
  if (r.cara?.mira) { const paso = 1.15; const i = Math.floor((t + semilla) / paso); const u = lim(((t + semilla) / paso - i) * paso / 0.07); const pt = (j) => (azar(j * 3 + semilla * 5) > 0.45 ? [0.17 * (azar(j * 5 + semilla) * 2 - 1), 0.09 * (azar(j * 7 + semilla) * 2 - 1)] : [0, 0]); const A = pt(i - 1); const B = pt(i); q.cara = { ...r.cara, mira: r.cara.mira.map((v, j) => v + mez(A[j], B[j], suave(u)) * fuerza) }; }
  return q;
}
