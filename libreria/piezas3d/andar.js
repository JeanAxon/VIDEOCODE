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

/** Cómo apoya un pie en terreno irregular: [x, y, z, giro, cabeceo (+ punta abajo), ladeo (+ sube su lado izquierdo)]. La tierra cede un poco bajo la suela. */
function apoyo3D(h, px, pz, G, lado, bajo, e) {
  const [s, c] = [Math.sin(G), Math.cos(G)]; const x = px + c * lado * bajo; const z = pz - s * lado * bajo; const yaw = G + lado * 0.10; const [S, C] = [Math.sin(yaw), Math.cos(yaw)]; const en = (f, l) => h(x + (S * f + C * l) * e, z + (C * f - S * l) * e);
  const [t, m, p, d, i] = [en(-0.055, 0), en(0.04, 0), en(0.135, 0), en(0.04, -0.045), en(0.04, 0.045)]; const al = -lim(Math.atan((p - t) / (0.19 * e)), -0.52, 0.52); const ro = lim(Math.atan((i - d) / (0.09 * e)), -0.34, 0.34);
  const plano = (f, l) => (-Math.tan(al) * f + Math.tan(ro) * l) * e; const alza = [t - plano(-0.055, 0), m - plano(0.04, 0), p - plano(0.135, 0), d - plano(0.04, -0.045), i - plano(0.04, 0.045)]; return [x, mez(alza.reduce((a, b) => a + b, 0) / 5, Math.max(...alza), 0.6) - 0.010 * e, z, yaw, al, ro];
}
/** Dónde pisa: alarga o acorta cada paso para caer en lo más llano que tenga a mano. aspereza: 0 llano … 1 surcos hondos o piedras. */
function pisadasEn(h, via, D, zancada, e, semilla) {
  const sitios = [0]; const J = Math.max(2, Math.round(D / zancada)); let suma = 0; const apoyo = (r, lado) => { const P = via.getPointAt(lim(r / D)); const g = via.getTangentAt(lim(r / D)); return apoyo3D(h, P.x, P.z, Math.atan2(g.x, g.z), lado, 0.11 * e, e); };
  let antes = apoyo(0, -1);
  for (let j = 1; j <= J; j += 1) {
    const L = j % 2 ? 1 : -1; const r0 = sitios[j - 1]; const ideal = r0 + (D - r0) / (J - j + 1); let mejor = null;
    if (j === J) mejor = { r: D, A: apoyo(D, L) }; else for (let i = -6; i <= 6; i += 1) { const r = ideal + (i / 6) * 0.20 * e; if (r - r0 < 0.26 * e || D - r < 0.22 * e * (J - j)) continue; const A = apoyo(r, L); const coste = ((i / 6) ** 2) * 0.45 + (Math.abs(A[4]) + Math.abs(A[5])) * 1.3 + Math.abs(A[1] - antes[1]) * 2.4 + 0.12 * azar(j * 17 + i + semilla * 29); if (!mejor || coste < mejor.coste) mejor = { r, A, coste }; }
    mejor ||= { r: ideal, A: apoyo(ideal, L) }; suma += Math.abs(mejor.A[1] - antes[1]) * 3.5 + (Math.abs(mejor.A[4]) + Math.abs(mejor.A[5])) * 0.9; sitios.push(mejor.r); antes = mejor.A;
  }
  return { sitios, aspereza: lim(suma / J) };
}
/** Altura extra del pie en el aire para que ni la punta ni el talón rocen lo que hay entre una pisada y la otra. */
function librar(h, A, B, k, y, sube, e) {
  let alza = 0; const arco = (q) => Math.sin(Math.PI * lim(q) ** 0.85); for (let i = 1; i <= 7; i += 1) { const q = i / 8; const m = curva(0.12 + 0.88 * q) - curva(0.12) * (1 - q); const x = mez(A[0], B[0], m); const z = mez(A[2], B[2], m); const S = Math.sin(A[3]) * e; const C = Math.cos(A[3]) * e; const cima = Math.max(h(x, z), h(x + S * 0.13, z + C * 0.13), h(x - S * 0.05, z - C * 0.05)); alza = Math.max(alza, (cima + 0.035 * e - mez(A[1], B[1], suave(q))) / Math.max(0.3, arco(q))); }
  return Math.max(sube, alza * arco(k));
}

/**
 * Andar de `de` a `a` ([x, z]), pasando por `por` si hace falta. Talón primero, empuje con la punta, cadera sobre la pierna que carga, brazos contrarios y cabeza estable.
 * ritmo: nombre o m/s. Con t1 se ajusta la velocidad para llegar entonces, nunca más lento que un paseo: si sobra tiempo, llega antes y espera.
 * suelo: [objetos] que se pisan (escalones, acera), o una función (x, z) => altura si el terreno es irregular (`campo.altura`): entonces busca dónde pisar, acomoda la suela,
 *   levanta más el pie, dobla las rodillas, va más despacio y se equilibra con el tronco y los brazos. firme: 0 a 1, lo acostumbrado que está a ese terreno. giro0, giro1: hacia dónde miraba y hacia dónde queda. brazoI, brazoD: false deja esa mano libre.
 * Devuelve lo de posar(), más { fin, anda (0 a 1), golpes: segundos de cada pisada, via: { s: metros andados, D: largo, en(metros) } }.
 */
export function andar(p, t, { de, a, por = [], t0 = 0, t1 = null, ritmo = 'normal', piso = 0, suelo = null, giro0 = null, giro1 = null, brazoI = true, brazoD = true, firme = 0.35, semilla = 1, _pisadas = null } = {}) {
  const campo = typeof suelo === 'function' ? suelo : null; if (campo) suelo = null;
  const F = p.ficha; const e = p.grupo.scale.y; const pierna = (F.pierna[0] + F.pierna[1]) * e; const alto = p.alto * e; const tob = F.tobillo * e; const talla = pierna / 0.86;
  const pts = [de, ...por, a].map(([x, z]) => new THREE.Vector3(x, 0, z)); const via = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : new THREE.LineCurve3(pts[0], pts[1]); if (pts.length > 2) via.arcLengthDivisions = 240; const D = Math.max(1e-4, via.getLength());
  const ARR = 0.32; const FRE = 0.36; let v = typeof ritmo === 'number' ? ritmo : RITMOS[ritmo]; if (!v) throw new Error(`andar: ritmo «${ritmo}»: hay ${Object.keys(RITMOS).join(', ')}`);
  if (t1 !== null) v = Math.max(0.85 * talla, D / Math.max(0.3, t1 - t0 - (ARR + FRE) / 2));
  const nivel = campo || (suelo ? nivelDe(suelo, piso) : () => piso); const eje = (r) => { const P = via.getPointAt(lim(r / D)); return nivel(P.x, P.z); };
  // dónde pisa: pasos iguales o, si hay desniveles, uno por escalón, con el pie entero sobre la huella
  const zancada = (talla * (0.62 + 0.40 * (v / talla)) * (v > 2.3 * talla ? 1.12 : 1)) / 2; let sitios = [0]; let aspereza = 0;
  if (campo) ({ sitios, aspereza } = _pisadas || pisadasEn(campo, via, D, zancada * 0.93, e, semilla)); else if (!suelo) { const J = Math.max(1, Math.round(D / zancada)); for (let j = 1; j <= J; j += 1) sitios.push((D * j) / J); }
  else { for (let r = 0, i = 0; r < D - 1e-3 && i < 400; i += 1) { const y0 = eje(r); let borde = null; for (let q = r + 0.02; q <= Math.min(D, r + zancada + 0.20 * e); q += 0.01) if (Math.abs(eje(q) - y0) > 0.03) { borde = q; break; } let sig = r + zancada; if (borde !== null) { const encima = borde + 0.085 * e; sig = encima - r > zancada * 1.15 ? Math.max(r + 0.12, borde - 0.21 * e) : encima; } r = sig > D - 0.14 ? D : sig; sitios.push(r); } if (sitios.length > 2 && sitios.at(-1) - sitios.at(-2) < 0.05) sitios.splice(-2, 1); v = Math.min(v, D / ((sitios.length - 1) * 0.40)); }
  if (campo && t1 === null) v *= 1 - 0.34 * aspereza * (1 - 0.5 * firme);
  const T = Math.max(D / v + (ARR + FRE) / 2, ARR + FRE); v = D / (T - (ARR + FRE) / 2); const x = lim(t - t0, 0, T);
  const recorrido = (q) => (q < ARR ? (v * q * q) / (2 * ARR) : q > T - FRE ? D - (v * (T - q) ** 2) / (2 * FRE) : v * (q - ARR / 2)); const s = recorrido(x);
  const anda = Math.min(1, x / ARR, (T - x) / FRE); const c = Math.max(0, suave(anda)); const corre = suave((v / talla - 2.0) / 0.7); const apoyo = mez(0.62, 0.38, corre);
  // fase f: en la mitad del apoyo de la pisada j el cuerpo está justo encima de ella. Empieza y acaba con los dos pies juntos.
  const J = sitios.length - 1; const L = (2 * D) / J; const nodos = [[0, Math.max(0, apoyo - 0.5) + 0.01], ...sitios.slice(1, -1).map((r, j) => [r, (j + 1) / 2 + apoyo / 2]), [D, (J + 1) / 2 + 0.01]];
  const entre = (q, i, o) => { let k = 1; while (k < nodos.length - 1 && q > nodos[k][i]) k += 1; const A = nodos[k - 1]; const B = nodos[k]; return mez(A[o], B[o], lim((q - A[i]) / (B[i] - A[i] || 1))); }; const f = entre(s, 0, 1);
  /** Segundo, desde t0, en que cae la pisada n. */
  const momento = (n) => { const q = entre(n / 2, 1, 0); return q < (v * ARR) / 2 ? Math.sqrt((2 * ARR * q) / v) : q > D - (v * FRE) / 2 ? T - Math.sqrt((2 * FRE * (D - q)) / v) : q / v + ARR / 2; };
  const giroEn = (q) => { const g = via.getTangentAt(lim(q / D)); return Math.atan2(g.x, g.z); }; const cerca = (g, ref) => g + Math.round((ref - g) / (2 * Math.PI)) * 2 * Math.PI;
  const rumbo = (q) => { let g = giroEn(q); if (giro0 !== null) g = mez(cerca(giro0, g), g, suave(q / Math.min(0.55 * talla, D * 0.45))); if (giro1 !== null) g = mez(g, cerca(giro1, g), suave((q - D + Math.min(0.55 * talla, D * 0.45)) / Math.min(0.55 * talla, D * 0.45))); return g; };
  const g = rumbo(s); const bajo = e * 0.11; const punta = 0.135 * e; const talon = 0.055 * e;
  /** Pisada: dónde y con cuánta inclinación está cada pie. sale: fase en la que apoya. */
  const pie = (lado, sale) => {
    const n = Math.floor(f + sale); const q = f + sale - n; const sitio = (m) => sitios[lim(Math.round((m - sale) * 2), 0, J)]; const p0 = sitio(n); const p1 = sitio(n + 1); const largo = lim((p1 - p0) / L); const ant = lim((p0 - sitio(n - 1)) / L) * (!campo && Math.abs(eje(p0) - eje(sitio(n - 1))) > 0.03 ? 0.2 : 1);
    const plantado = (r) => { const P = via.getPointAt(lim(r / D)); const G = rumbo(r); if (campo) return apoyo3D(campo, P.x, P.z, G, lado, bajo * (1 + 0.25 * aspereza), e); const y = nivel(P.x + Math.cos(G) * lado * bajo, P.z - Math.sin(G) * lado * bajo); return [P.x + Math.cos(G) * lado * bajo, y, P.z - Math.sin(G) * lado * bajo, G + lado * 0.10]; };
    const A = plantado(p0); let base = A; let inc; let sube = 0;
    if (q < apoyo) { const k = q / apoyo; inc = -0.34 * ant * (1 - suave(k / 0.16)) * (1 - 0.7 * corre) + mez(0.62, 0.85, corre) * largo * suave((k - 0.62) / 0.38) ** 1.3; }
    else { const k = (q - apoyo) / (1 - apoyo); const B = plantado(p1); const m = curva(0.12 + 0.88 * k) - curva(0.12) * (1 - k); base = A.map((u, i) => mez(u, B[i], m)); if (!campo) { /* al girar, el pie que avanza rodea la otra pierna */ const vira = 0.05 * e * lim((Math.abs(B[3] - A[3]) - 0.08) / 0.5) * Math.sin(Math.PI * m); base[0] += Math.cos(base[3]) * lado * vira; base[2] -= Math.sin(base[3]) * lado * vira; } inc = largo * mez(mez(0.62, 0.85, corre), -0.34 * (1 - 0.7 * corre), suave(k / 0.75)); const desnivel = B[1] - A[1]; base[1] = mez(A[1], B[1], suave(desnivel > 0 ? k / 0.55 : (k - 0.35) / 0.65)); sube = largo * Math.sin(Math.PI * k ** 0.85) * (mez(0.035, 0.20, corre) * talla + Math.abs(desnivel) * 0.35); if (campo) sube = librar(campo, A, B, k, base[1], sube, e) + 0.03 * aspereza * talla * Math.sin(Math.PI * k); }
    // el zapato gira sobre la punta al empujar y sobre el talón al llegar: así la suela no se mete en el suelo
    const br = inc > 0 ? punta : -talon; const dz = br - br * Math.cos(inc) + tob * Math.sin(inc); const dy = tob * Math.cos(inc) + br * Math.sin(inc);
    if (campo) { const [, , , yaw, al, ro] = base; const z = dz * Math.cos(al) + dy * Math.sin(al); const h = dy * Math.cos(al) - dz * Math.sin(al); const l = -h * Math.sin(ro); return [base[0] + Math.sin(yaw) * z + Math.cos(yaw) * l, base[1] + h * Math.cos(ro) + sube, base[2] + Math.cos(yaw) * z - Math.sin(yaw) * l, yaw, inc + al, ro, q < apoyo ? 1 : ((k) => Math.max(suave((k - 0.62) / 0.38), 1 - suave(k / 0.22)))((q - apoyo) / (1 - apoyo))]; }
    return [base[0] + Math.sin(base[3]) * dz, base[1] + dy + sube, base[2] + Math.cos(base[3]) * dz, base[3], inc];
  };
  /** Lo que el terreno le hace al cuerpo: altura entre las dos pisadas, cuesta, golpe de cada bajada y desequilibrios que se apagan solos. */
  function equilibrio() {
    const al = (j) => { const r = sitios[lim(j, 0, J)]; const P = via.getPointAt(lim(r / D)); return apoyo3D(campo, P.x, P.z, rumbo(r), j % 2 ? 1 : -1, bajo, e); };
    let k = 1; while (k < J && s > sitios[k]) k += 1; const u = lim((s - sitios[k - 1]) / (sitios[k] - sitios[k - 1] || 1)); const [a, b] = [al(k - 1), al(k)]; const flojo = aspereza * (1 - 0.6 * firme) * Math.max(c, 0.25);
    // Altura de la cadera: en cada pisada, la que permiten las dos piernas; al pasar sobre el pie, la rodilla se dobla lo justo para no subir y bajar de golpe.
    const tobillo = (j, r = null) => (r === null ? al(j) : (() => { const P = via.getPointAt(lim(r / D)); return apoyo3D(campo, P.x, P.z, rumbo(r), j % 2 ? 1 : -1, bajo, e); })())[1] + tob; const llega = (h, d) => h + Math.sqrt(Math.max(0.01, (pierna * 0.982) ** 2 - d * d - (0.03 * e) ** 2));
    const cruda = (j) => { if (j <= 0) return llega(Math.min(tobillo(0), tobillo(1, 0)), 0); if (j > J) return llega(Math.min(tobillo(J), tobillo(J + 1, D)), 0); const q = entre(j / 2, 1, 0); return Math.min(llega(tobillo(j), sitios[j] - q), llega(tobillo(j - 1) + 0.05 * talla, q - sitios[j - 1])); };
    const pisa = (j) => (j <= 0 || j > J ? cruda(j) : Math.min(cruda(j), (cruda(j - 1) + cruda(j + 1)) / 2 + 0.05 * talla)); const sobre = (j) => Math.min(llega(tobillo(j), 0) - 0.004 * talla, (pisa(j) + pisa(j + 1)) / 2 + 0.045 * talla);
    const nudo = (i) => (i <= 0 ? [nodos[0][1], pisa(0)] : i >= 2 * J ? [nodos[J][1], pisa(J + 1)] : i % 2 ? [(i + 1) / 4, pisa((i + 1) / 2)] : [i / 4 + apoyo / 2, sobre(i / 2)]); let i0 = 0; while (i0 < 2 * J - 1 && f > nudo(i0 + 1)[0]) i0 += 1; const [n0, n1] = [nudo(i0), nudo(i0 + 1)]; const yCadera = mez(n0[1], n1[1], suave((f - n0[0]) / (n1[0] - n0[0] || 1)));
    const cuesta = (j) => lim((al(j)[1] - al(j - 1)[1]) / Math.max(0.2, sitios[lim(j, 0, J)] - sitios[lim(j - 1, 0, J)] || 1), -0.5, 0.5); const pend = mez((cuesta(k - 1) + cuesta(k)) / 2, (cuesta(k) + cuesta(k + 1)) / 2, u) * c;
    let cede = 0; let lado = 0; let corre2 = 0; let gira = 0; const brazo = [0, 0];
    for (let j = Math.max(1, k - 3); j <= Math.min(J, k + 1); j += 1) {
      const h = x - momento(j); if (h <= 0 || h > 1.6) continue; const A = al(j); const cae = Math.max(0, al(j - 1)[1] - A[1]); const L = j % 2 ? 1 : -1; const sube = suave(h / 0.10);
      cede += (0.006 * aspereza + 0.10 * cae) * sube * Math.exp(-h / 0.16) * talla; // la rodilla amortigua, más cuanto más baja
      const tropiezo = azar(j * 7 + semilla * 13) > 0.72 ? 1.9 : 1; const q = (-A[5] * 0.55 + 0.085 * L * (0.4 + azar(j * 3 + semilla * 5)) * aspereza) * tropiezo * flojo * 1.6 * sube * Math.exp(-h / 0.42); const o = Math.cos(h * 7.2);
      lado += q * o; corre2 -= q * 0.16 * o; gira += q * 0.7 * Math.sin(h * 7.2); brazo[0] += Math.max(0, q * o) * 3.2 + Math.abs(q) * 1.1; brazo[1] += Math.max(0, -q * o) * 3.2 + Math.abs(q) * 1.1;
    }
    return { yCadera, cede, corre: lim(corre2, -0.05, 0.05), lado: lim(lado, -0.2, 0.2), tuerce: lim(gira, -0.2, 0.2), brazo: brazo.map((q) => Math.min(q, 0.75)), inclina: 0.045 * aspereza * c + 0.24 * pend, mira: c * aspereza * (0.20 + 0.09 * vaiven(t * 0.45, semilla)) };
  }
  const pies = [pie(-1, 0), pie(1, 0.5)]; const B = campo ? equilibrio() : null; const w = f * Math.PI * 2; const cs = Math.cos(w - 0.12) * c; const lat = -Math.sin(w + 0.2) * c * (1 + 0.6 * aspereza); const fuerza = lim(0.55 + 0.45 * (v / talla) / 1.4, 0, 1.6);
  const P = via.getPointAt(lim(s / D)); /* se inclina al arrancar y se echa atrás al frenar: entra y sale de cero, sin tirón */ const loma = (k) => Math.sin(Math.PI * lim(k)) ** 2; const ac = x < ARR ? loma(x / ARR) : x > T - FRE ? -loma((T - x) / FRE) : 0;
  const dx = lat * mez(0.026, 0.012, corre) * talla; const cx = P.x + Math.cos(g) * dx; const cz = P.z - Math.sin(g) * dx;
  // altura: sube al pasar sobre la pierna de apoyo (al correr, al revés: vuela entre pisadas) y nunca más de lo que alcanza la pierna que pisa
  let media = piso; if (suelo) { let k = 1; while (k < J && s > sitios[k]) k += 1; const u = lim((s - sitios[k - 1]) / (sitios[k] - sitios[k - 1] || 1)); media = mez(eje(sitios[k - 1]), eje(sitios[k]), suave(u)); } const onda = Math.cos(w * 2 - 0.45) * c;
  let y = media + alto - 0.012 * talla - mez((0.040 + 0.008 * onda) * c, 0.075 - 0.040 * Math.sin(w * 2 - 2.2) * c, corre * c) * talla;
  if (B) y = B.yCadera - B.cede;
  if (corre < 0.5) { const sn = Math.sin(g); const co = Math.cos(g); for (const [i, l] of [[0, -1], [1, 1]]) { const peso = campo ? pies[i][6] : 1; if (!peso) continue; const h = Math.hypot(cx + co * l * F.cadera * e - pies[i][0], cz - sn * l * F.cadera * e - pies[i][2]); const m = pies[i][1] + Math.sqrt(Math.max(0.01, (pierna * 0.997) ** 2 - h * h)) - 0.01 * e; const d = y - m; y -= peso * (d > 0.02 ? d : d < -0.02 ? 0 : ((d + 0.02) ** 2) / 0.08); } }
  if (B && _pisadas) return y;
  if (B) { const o = { de, a, por, t0, t1, ritmo, piso, suelo: campo, giro0, giro1, firme, semilla, _pisadas: { sitios, aspereza } }; y = 0.32 * y + 0.23 * (andar(p, t - 0.03, o) + andar(p, t + 0.03, o)) + 0.11 * (andar(p, t - 0.06, o) + andar(p, t + 0.06, o)); } // el peso del cuerpo redondea los tirones
  const S = [F.hombro[0], F.hombro[1]]; const largoB = (F.brazo[0] + F.brazo[1]); const fuera = Math.max(F.hombro[0] + 0.10, (p.rTorso ? Math.max(...[0.04, 0.15, 0.3].map((k) => p.rTorso(k))) : 0) + F.rBrazo[2] + 0.065);
  const mano = (l) => { // cada brazo va con la pierna contraria, un poco después; el codo se dobla al venir adelante
    const o = Math.cos(w - 0.42) * c * l * fuerza; const th = 0.40 * o + 0.05; const la = largoB * (0.945 - 0.055 * Math.max(0, o)); const an = [l * (fuera - 0.05 * Math.max(0, o)), S[1] - la * Math.cos(th), 0.02 + la * Math.sin(th)]; const ad = Math.max(0, o);
    const zc = 0.13 + 0.21 * o; const co = [l * Math.max(0.25 - 0.08 * o, (fuera - 0.03) * (1 - 0.55 * suave((zc - 0.10) / 0.25))), S[1] - 0.27 + 0.16 * o * 0.8, zc]; /* al correr, el puño rodea el tronco: no lo cruza */ const k = corre * c; const en = an.map((u, i) => mez(u, co[i], k)); const dA = [-l * 0.10 * ad, -Math.cos(th + 0.10 * ad), Math.sin(th + 0.08 + 0.14 * ad)]; const dC = [-l * 0.35, 0.35 + 0.4 * o, 0.9];
    return { loc: true, en, dedos: dA.map((u, i) => mez(u, dC[i], k)), palma: [-l, 0, 0.12], pose: k > 0.5 ? 'puño' : 'relajada', codo: [l * mez(0.75, 0.85, k), -0.3, -1] }; };
  /** Punto del camino a r metros del inicio, [x, y, z]; antes y después sigue recto. Lo usa la cámara que acompaña. */
  const enVia = (r) => { const q = lim(r, 0, D), A = via.getPointAt(q / D), g2 = giroEn(q); return [A.x + Math.sin(g2) * (r - q), campo ? [-0.8, -0.4, 0, 0.4, 0.8].reduce((h, d) => h + campo(A.x + Math.sin(g2) * (r - q + d), A.z + Math.cos(g2) * (r - q + d)) / 5, 0) : piso, A.z + Math.cos(g2) * (r - q)]; };
  const respira = 0.010 * Math.sin(t * 1.9); const rumboAntes = rumbo(Math.min(D, s + 0.35)); const mirar = lim(cerca(rumboAntes, g) - g, -0.6, 0.6) * c;
  const gi = 0.065 * cs * fuerza; const tu = -0.15 * cs * fuerza; const golpes = []; for (let n = 1; n <= J; n += 1) golpes.push(t0 + momento(n));
  if (B) { // en terreno irregular el cuerpo se vence hacia un lado, corrige, y los brazos se abren para equilibrar
    const m = (l) => { const q = mano(l); const ab = 0.16 * aspereza * c + B.brazo[l > 0 ? 0 : 1]; const dx = q.en[0] - l * F.hombro[0]; const dy = q.en[1] - S[1]; q.en = [l * F.hombro[0] + dx * Math.cos(ab) - l * dy * Math.sin(ab), S[1] + dy * Math.cos(ab) + l * dx * Math.sin(ab) * 0.4, q.en[2] + 0.05 * ab]; q.dedos = [q.dedos[0] + l * Math.sin(ab) * 0.9, q.dedos[1] * Math.cos(ab), q.dedos[2]]; q.palma = [-l * Math.cos(ab), -Math.sin(ab), 0.12]; return q; };
    return { pos: [cx + Math.cos(g) * B.corre * talla, y, cz - Math.sin(g) * B.corre * talla], giro: g + gi, pies, rodillas: [-1, 1].map((l) => [Math.sin(g) + Math.cos(g) * l * 0.14, 0.25, Math.cos(g) - Math.sin(g) * l * 0.14]), piso: null,
      inclina: 0.028 * c + 0.07 * ac * fuerza + 0.15 * corre * c + respira + B.inclina, lado: -0.030 * lat + B.lado, tuerce: tu + B.tuerce, cabeza: [-0.02 * c + 0.012 * onda - 0.04 * ac - B.inclina * 0.5 + B.mira, -(gi + tu + B.tuerce) * 0.9 + mirar, 0.026 * lat - B.lado * 0.7], hombros: 0.004 * onda + 0.008 * aspereza * c,
      ...(brazoI ? { manoI: m(1) } : {}), ...(brazoD ? { manoD: m(-1) } : {}), x: x / T, fin: t0 + T, anda: c, golpes, aspereza, via: { s, D, en: enVia } };
  }
  return { pos: [cx, y, cz], giro: g + gi, pies, rodillas: [-1, 1].map((l) => [Math.sin(g) + Math.cos(g) * l * 0.08, 0.25, Math.cos(g) - Math.sin(g) * l * 0.08]), piso: piso + 0.004,
    inclina: 0.028 * c + 0.07 * ac * fuerza + 0.15 * corre * c + respira, lado: -0.030 * lat, tuerce: tu, cabeza: [-0.02 * c - 0.10 * corre * c + 0.012 * onda - 0.04 * ac, -(gi + tu) * 0.9 + mirar, 0.026 * lat],
    hombros: 0.004 * onda, ...(brazoI ? { manoI: mano(1) } : {}), ...(brazoD ? { manoD: mano(-1) } : {}), x: x / T, fin: t0 + T, anda: c, golpes, via: { s, D, en: enVia } };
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
