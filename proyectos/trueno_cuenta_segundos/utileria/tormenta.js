// Elenco, rayo, conteo, correa, aro del sonido y gestos del video. Nace de muestras/comun/tormenta.js.
import { crear, g, txt, centro, K, mz, sv, golpe, ida, lim, actor, elipse, respira, cuerpo } from '@libreria/personajes2d/index.js';
import { resolver, proyecta, suma, resta, unit } from '@libreria/personajes2d/esqueleto.js';
import { union, tubo, eje, n, P, trazo } from '@libreria/personajes2d/persona.js';
import { azar } from '@libreria/escenarios2d/base.js';

/** Segundo del beat 01 en que se ve el relámpago. El trueno suena 6,0 s después. */
export const RELAMPAGO = 0.2;
export const TRUENO = RELAMPAGO + 6;
export const NARANJA = '#F2552C', CREMA = '#FFF1D0';
const G = Math.PI / 180;

/* ------------------------------------------------------------ elenco */

// Punto de la cabeza (acimut, altura, relieve) → pantalla, con el mismo giro y perspectiva que la librería.
const PERFIL = [[-130, 52, 52], [-100, 79, 78], [-62, 89, 86], [-22, 90, 86], [16, 87, 85], [48, 79, 83], [150, 74, 70]];
function enCabeza(gira, cabecea) {
  const cg = Math.cos(gira * G), sg = Math.sin(gira * G), cp = Math.cos(cabecea * G), sp = Math.sin(cabecea * G);
  return (az, y, k = 1.08) => {
    const i = Math.max(1, PERFIL.findIndex((a) => a[0] >= y)), a = PERFIL[i - 1], b = PERFIL[i], u = lim((y - a[0]) / (b[0] - a[0]));
    const x = Math.sin(az * G) * mz(a[1], b[1], u) * k, z = Math.cos(az * G) * mz(a[2], b[2], u) * k, v = y * cp + z * sp, w = -y * sp + z * cp, zz = -x * sg + w * cg, p = 1100 / (1100 - zz);
    return [(x * cg + w * sg) * p, v * p, p, zz];
  };
}
// Mechones mojados: [acimut y altura de la raíz, acimut y altura de la punta, grosor]. Rompen la línea recta de la frente.
const MECHONES = [[-74, -92, -80, 128, 17], [76, -92, 82, 118, 17], [-40, -104, -66, -20, 13], [-16, -108, -54, -38, 14], [6, -110, -20, -62, 12], [28, -106, 12, -70, 10], [44, -102, 62, -18, 13]];
function pelo(gira, cabecea, C, oreja) {
  const pt = enCabeza(gira, cabecea);
  return MECHONES.map(([a0, y0, a1, y1, r], i) => {
    const largo = i < 2, c = Array.from({ length: 13 }, (_, j) => { const u = j / 12, [x, y, k, z] = pt(mz(a0, a1, u ** 0.8) + Math.sin(u * 3.1) * (i % 2 ? 5 : -5), mz(y0, y1, u), largo ? 1.16 : 1.1); return [x, y, Math.max(1.4, r * Math.sin(Math.PI * (0.42 + 0.56 * u)) ** 0.8) * k, z]; });
    if (c[8][3] < (largo ? 2 : 22) || (largo && oreja)) return '';
    const libre = c.filter(([, y]) => y > (largo ? -52 : -78)); // la raíz se funde con el pelo: solo lleva contorno lo que cuelga
    return `<path d="${union(libre)}" fill="${K.tinta}" stroke="${K.tinta}" stroke-width="8" stroke-linejoin="round"/><path d="${union(c)}" fill="${C.pelo}"/><path d="M${c.slice(2, 11).map(([x, y, q]) => `${(x + q * 0.3).toFixed(1)} ${y.toFixed(1)}`).join('L')}" fill="none" stroke="${C.peloLuz}" stroke-width="3.5" stroke-linecap="round" opacity=".75"/>`;
  }).join('');
}
/** Párpado superior: quita la mirada fija de ojos redondos. `cae` = parte del ojo que tapa (0 a 0,5). */
function parpados(gira, cabecea, C, ojo, cae) {
  if (cae < 0.02 || ojo < 0.3) return '';
  const pt = enCabeza(gira, cabecea), ry = 21 * ojo;
  return [-1, 1].map((s) => {
    const p = (u, v, k = 1.012) => pt(s * 25 + (u / 86) / G, v, k); if (pt(s * 25, -8)[3] < 20) return '';
    const corte = -(1 - 2 * cae), a0 = Math.asin(corte), arriba = Array.from({ length: 15 }, (_, i) => { const a = Math.PI - a0 + (Math.PI + 2 * a0) * (i / 14); return p(Math.cos(a) * 21.4, -8 + Math.sin(a) * ry * 1.04); }), borde = Array.from({ length: 11 }, (_, i) => { const u = 1 - i / 5, w = Math.cos(a0) * 21.8; return p(u * w, -8 + corte * ry + 3.5 * (1 - u * u) * -1); });
    const d = (v) => v.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
    return `<path d="M${d(arriba)}L${d(borde)}Z" fill="${C.pielMed}" stroke="${K.tinta}" stroke-width="3.5" stroke-linejoin="round"/><path d="M${d(borde)}" fill="none" stroke="${K.tinta}" stroke-width="6" stroke-linecap="round"/>`;
  }).join('');
}
/** Detalle de primer plano (`cabeza.cerca`): iris con luz, párpado de abajo, y pecas. */
function deCerca(gira, cabecea, C, { ojo = 1, mx = 0, my = 0, cae = 0 }) {
  const pt = enCabeza(gira, cabecea), en = (az) => (u, v, k = 1.012) => pt(az + (u / 86) / G, v, k), linea = (v) => `M${v.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`, ve = (v) => v.every((q) => q[3] > 12);
  const ojos = [-1, 1].map((s) => {
    const p = en(s * 25), ry = 21 * ojo, bajo = Array.from({ length: 9 }, (_, i) => { const u = mz(-15, 15, i / 8); return p(u, -8 + ry + 7 - (u / 15) ** 2 * 3); }); let d = ve(bajo) ? `<path d="${linea(bajo)}" fill="none" stroke="${C.pielOsc}" stroke-width="3.2" stroke-linecap="round" opacity=".8"/>` : '';
    if (ojo > 0.75 && cae < 0.4) { const r = ojo > 1.15 ? 6.8 : 9, cx = mx * 8, cy = -8 + my * 9 * Math.min(1, ojo), luna = Array.from({ length: 9 }, (_, i) => { const a = mz(0.35, 2.5, i / 8); return p(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }); if (ve(luna)) d += `<path d="${linea(luna)}" fill="none" stroke="#B5714A" stroke-width="3.6" stroke-linecap="round"/>`; }
    return d;
  }).join('');
  const pecas = [[-33, 28], [-25, 31], [-29, 38], [25, 31], [33, 28], [29, 38]].map(([az, y]) => { const [x, v, , z] = pt(az, y, 1.01); return z > 25 ? `<circle cx="${x.toFixed(1)}" cy="${v.toFixed(1)}" r="2.1" fill="${C.pielOsc}" opacity=".7"/>` : ''; }).join('');
  return ojos + pecas;
}
/** Añade `extra` al final del grupo de la cara, en las medidas de la cabeza. */
function enRostro(svg, extra) {
  const i = svg.indexOf('data-vc-rostro='); if (i < 0) return svg;
  const re = /<g[\s>]|<\/g>/g; re.lastIndex = i; let n = 1, m;
  while ((m = re.exec(svg))) { n += m[0] === '</g>' ? -1 : 1; if (!n) return svg.slice(0, m.index) + extra + svg.slice(m.index); }
  return svg;
}
/** Gestos propios de ella en `cabeza`: `cae` (párpado) y `oreja: true` (pelo por detrás de la oreja). */
function conMechones(p) {
  const encima = (c, giro) => { const ojo = c.ojo ?? 1, cab = c.cabecea || 0; return (c.cerca ? deCerca(giro, cab, p.colores, c) : '') + parpados(giro, cab, p.colores, ojo, c.cae ?? Math.max(0, Math.min(0.26, 1.26 - ojo))) + pelo(giro, cab, p.colores, c.oreja); };
  return { ...p,
    dibuja: (q = {}, o) => { const c = { luz: 0.2, ...q.cabeza }; return enRostro(p.dibuja({ ...q, cabeza: c }, o), encima(c, (q.guinada || 0) + (q.torsion || 0) + (c.gira || 0))); },
    cabeza: (q = {}, parte) => { const c = { luz: 0.2, ...q }; return enRostro(p.cabeza(c, parte), encima(c, c.gira || 0)); } };
}
export const ella = conMechones(crear({ base: 'mujer', nombre: 'ella', peinado: 'largo', mejillas: '#D27F5C', colores: { pelo: '#4A2620', peloLuz: '#9A5A44', ropa: '#F5BE45', ropaOsc: '#C98A1E', puno: '#E0A52E', pantalon: '#35509A', pantalonOsc: '#22356E', zapato: '#F2552C', zapatoOsc: '#B8391A', suela: '#7A2412' } }));
export const perro = crear({ base: 'perro', nombre: 'perro' });
export const vecino = crear({ base: 'abuelo', nombre: 'vecino', accesorio: null, encorva: 6, colores: { ropa: '#2FA39A', ropaOsc: '#1D6F69', puno: '#268A82', pantalon: '#8A6F4E', pantalonOsc: '#5F4B33' } });

/* ------------------------------------------------------------ manos y correa */

const alto = (svg) => Number(/translate\(0 (-?[\d.]+)\)">/.exec(svg)?.[1] || 0);
/** Punto de la pantalla donde agarra la mano `lado` de una persona colocada con `cuerpo`. */
export function manoEn(persona, pose, { x, y, e }, lado = 1) {
  const F = persona.ficha, a = resolver({ ...pose, incl: (pose.incl || 0) + F.encorva }, persona.huesos), b = a.brazos.find((q) => q.lado === lado), [u, v] = proyecta(suma(suma(b.muneca, b.dir, 33 * F.mano), b.palma, 13 * F.mano));
  return [x + u * e, y + (v - a.suelo) * e];
}
/** Punto de la pantalla donde está el collar del perro. */
export function collarEn(pose, { x, y, e }) {
  const s = (pose.guinada || 0) * G, sen = pose.sentado || 0, Y = ([a, b, c]) => [a * Math.cos(s) + c * Math.sin(s), b, -a * Math.sin(s) + c * Math.cos(s)], t = -sen * 42 * G;
  const L = 74, p = [0, -12, 2 * L + 6], q = [0, p[1] * Math.cos(t) + p[2] * Math.sin(t), -p[1] * Math.sin(t) + p[2] * Math.cos(t) - L], nuca = Y([0, q[1] + sen * 62, q[2]]), d = Y([0, -66, mz(34, 22, sen)]);
  const [u, v] = proyecta(suma(nuca, d, 0.2)); return [x + u * e, y + (v + alto(perro.dibuja(pose))) * e];
}
const cinta = (d, e = 1) => [K.tinta, NARANJA].map((c, i) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${(i ? 7 : 15) * e}" stroke-linecap="round"/>`).join('');
/** Ella con la correa en la mano +1 y tensada hasta `fin` [x, y] de la pantalla. */
export function conCorrea(pose, lugar, fin, { cuelga = 60, t = 0, meta = [96, 10, 50] } = {}) {
  const brazo = { meta, mano: { cierre: 1 } }, q = respira({ ...pose, brazos: [(pose.brazos || [])[0] || {}, brazo] }, t), [hx, hy] = manoEn(ella, q, lugar), dx = (fin[0] - hx) / lugar.e, dy = (fin[1] - hy) / lugar.e;
  q.brazos = [q.brazos[0], { ...brazo, objeto: { agarre: 'puno', plano: 'camara', svg: cinta(`M0 0Q${dx * 0.5} ${dy * 0.5 + cuelga} ${dx} ${dy}`) } }];
  return cuerpo(ella, q, lugar);
}
export const correaSuelta = (d, e = 0.8) => cinta(d, e);
/** Mano abierta hacia quien mira que cuenta `n` dedos (0 a 4, admite decimales). Muñeca en (x, y); la manga baja hasta `codo`. */
export function manoCuenta(persona, n, { x, y, e = 3, giro = 0, codo = [40, 190], espejo = false } = {}) {
  const C = persona.colores, T = { tinta: 3.2 }, r = (v) => () => v, base = [[-21, -52, 45], [-7, -57, 52], [8, -55, 47], [21, -47, 36]];
  const palma = [[0, 6], [0, -12], [-15, -24], [-17, -44], [0, -47], [17, -40], [15, -20], [0, -12]];
  const dedos = base.map(([a, b, l], i) => { const p = lim(n - i), piel = i % 2 ? C.pielMed : C.piel, ab = (i - 1.4) * 5; return p > 0.45 ? { atras: tubo([[a, b + 10, 0], [a + ab * 0.5, b - l * p * 0.5, 0], [a + ab, b - l * p, 0]], (t) => mz(8.6, 7.4, t), piel, { sombra: C.pielOsc, ...T }) } : { ante: tubo([[a, b - 4 - 10 * p, 0], [a * 0.9, b + 17, 0]], r(8.4), piel, { sombra: C.pielOsc, ...T }) }; });
  const d = palma.map(([a, b]) => `${a} ${b}`), cuerpoP = `<path d="M-13 12L-25 -26Q-32 -48 -25 -55Q-8 -68 12 -62Q30 -56 29 -44L25 -16L13 12Z" `;
  return g(x, y, e, tubo([[0, 26, 0], [codo[0] * 0.5, codo[1] * 0.5, 0], [codo[0], codo[1], 0]], (t) => mz(21, 30, t), C.ropa, { sombra: C.ropaOsc, tinta: 3.6 }) + tubo([[0, 0, 0], [0, 16, 0]], r(13), C.pielOsc, T)
    + tubo([[-9, 19, 0], [9, 21, 0]], r(13), C.puno, { sombra: C.ropaOsc, tinta: 3.6 }) + dedos.map((q) => q.atras || '').join('') + `${cuerpoP}fill="${C.piel}" stroke="${K.tinta}" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/><path d="M-22 -6Q2 -16 6 -46M22 -34Q6 -38 -14 -36" fill="none" stroke="${C.pielOsc}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>` + dedos.map((q) => q.ante || '').join('')
    + tubo([[-20, -10, 0], [-17, -27, 0], [-2, -35, 0], [8, -33, 0]], (t) => mz(10, 7.6, t), C.pielLuz, { sombra: C.pielMed, ...T }), giro).replace(/^<g transform="([^"]*)"/, (m, a) => `<g transform="${a}${espejo ? ' scale(-1 1)' : ''}"`);
}

/* ------------------------------------------------------------ rayo, conteo y sonido */

/** Un solo destello suave: sube rápido y se apaga despacio. */
export const destello = (tb, en = RELAMPAGO) => sv(tb, en - 0.1, en + 0.04) * (1 - sv(tb, en + 0.2, en + 0.95));
/** Rayo quebrado de (x0, y0) a (x1, y1), con ramas. `w` = grosor arriba. */
export function rayo(x0, y0, x1, y1, w = 16, { color = '#FFFFFF', halo = '#BFD6FF', semilla = 3, borde = '' } = {}) {
  const k = 7, L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  const eje = Array.from({ length: k + 1 }, (_, i) => { const u = i / k, d = i === 0 || i === k ? 0 : (i % 2 ? -1 : 1) * (0.05 + 0.06 * azar(semilla, i)) * L; return [x0 + (x1 - x0) * u + nx * d, y0 + (y1 - y0) * u + ny * d]; });
  const tira = (P, a) => { const n = P.length - 1, lado = (s) => P.map(([x, y], i) => `${(x + (s * a * (1 - i / n) * -nx) / 2).toFixed(1)} ${(y + (s * a * (1 - i / n) * -ny) / 2).toFixed(1)}`); return `M${lado(-1).join('L')}L${lado(1).reverse().join('L')}Z`; };
  const rama = (i, s) => { const [x, y] = eje[i], h = L * 0.15; return [[x, y], [x + s * h * 0.7, y + h * 0.5], [x + s * h * 0.6, y + h * 0.9], [x + s * h * 1.3, y + h * 1.5]]; };
  const d = tira(eje, w) + tira(rama(2, 1), w * 0.55) + tira(rama(4, -1), w * 0.5);
  return `<path d="${d}" fill="none" stroke="${halo}" stroke-width="${w * 1.6}" stroke-linejoin="round" opacity=".28"/>${borde ? `<path d="${d}" fill="none" stroke="${borde}" stroke-width="${w * 0.75}" stroke-linejoin="round"/>` : ''}<path d="${d}" fill="${color}" stroke="${color}" stroke-width="${w * 0.22}" stroke-linejoin="round"/>`;
}
export const segundoContado = (tb) => Math.max(0, Math.min(6, Math.floor(tb - RELAMPAGO + 1e-6)));
/** Cifra grande del conteo. */
export const cifra = (n, x, y, fs, { color = K.ambar, borde = K.tinta, p = 1 } = {}) => g(x, y, 0.55 + 0.45 * p, txt(n, 0, fs * 0.36, fs, color, `${centro} stroke="${borde}" stroke-width="${fs * 0.09}" stroke-linejoin="round" paint-order="stroke"`));
/** Número del segundo en curso; entra con golpe. */
export function conteo(tb, x, y, fs, op = {}) { const n = segundoContado(tb); return n ? actor('segundos', cifra(n, x, y, fs, { ...op, p: golpe(tb, RELAMPAGO + n - 0.02, 0.26) })) : ''; }
/** Los seis segundos como puntos, 3 y 3: huecos que se llenan de luz. `pasados` admite decimales y llena el hueco en curso. */
export const puntos = (pasados, x, y, { r = 21, p = 1, de = null } = {}) => Array.from({ length: 6 }, (_, i) => {
  const u = lim(pasados - i), lleno = lim((pasados - i - 1) / 0.3), a = x + i * r * 2.7 + (i > 2 ? r * 1.5 : 0), [cx, cy] = de ? [mz(de[0], a, p), mz(de[1], y, p) - Math.sin(p * Math.PI) * 60] : [a, y], R = r * (1 + (u >= 1 ? 0.32 * Math.sin(lleno * Math.PI) : 0)), c = `cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}"`;
  return `<circle ${c} r="${(R + 4).toFixed(1)}" fill="${K.tinta}"/><circle ${c} r="${R.toFixed(1)}" fill="#2A2745" stroke="${K.ambar}" stroke-width="5"/>` + (u > 0 ? `<circle ${c} r="${(u >= 1 ? R : R * 0.9 * u).toFixed(1)}" fill="${K.ambar}" opacity="${u >= 1 ? 1 : 0.8}"/>` : '') + (u >= 1 ? `<path d="M${(cx - R * 0.55).toFixed(1)} ${(cy - R * 0.2).toFixed(1)}A${(R * 0.6).toFixed(1)} ${(R * 0.6).toFixed(1)} 0 0 1 ${(cx - R * 0.05).toFixed(1)} ${(cy - R * 0.58).toFixed(1)}" fill="none" stroke="#FFF1D0" stroke-width="5" stroke-linecap="round"/>` : '');
}).join('');
/** Circunferencia; con `marco` [x0, y0, x1, y1] solo se dibuja el arco que cae dentro (mismos píxeles, y el juez mide lo que de verdad se ve). */
function vuelta(x, y, r, marco) {
  const N = 360, pt = (i) => [x + r * Math.cos(i * G), y + r * Math.sin(i * G)], xy = (i) => pt(i).map((v) => v.toFixed(1)).join(' '), dentro = (i) => { const [a, b] = pt(i); return a >= marco[0] && a <= marco[2] && b >= marco[1] && b <= marco[3]; };
  const fuera = marco ? Array.from({ length: N }, (_, i) => i).find((i) => !dentro(i)) : undefined;
  if (fuera === undefined) return `M${xy(0)}A${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${xy(180)}A${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${xy(0)}Z`;
  let d = '', ini = null;
  for (let i = fuera; i <= fuera + N; i += 1) { const v = dentro(i); if (v && ini === null) ini = i; if (!v && ini !== null) { d += `M${xy(ini)}A${r.toFixed(1)} ${r.toFixed(1)} 0 ${i - 1 - ini > 180 ? 1 : 0} 1 ${xy(i - 1)}`; ini = null; } }
  return d;
}
/** Marco para `aro`: el cuadro con un borde de sobra. */
export const CUADRO = [-24, -24, 744, 1304];
/** Frente del sonido: círculo de radio `r` con estelas por detrás. `marco: CUADRO` cuando se sale mucho del cuadro. */
export const aro = (x, y, r, { w = 11, o = 1, color = CREMA, relleno = '', estelas = 3, paso = 26, marco = null } = {}) => { if (r <= 0) return ''; const linea = (R, ancho, op) => `<path d="${vuelta(x, y, R, marco)}" fill="none" stroke="${color}" stroke-width="${ancho}" opacity="${op}"/>`;
  return (relleno ? `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${NARANJA}" opacity="${relleno}"/>` : '')
    + Array.from({ length: estelas }, (_, i) => r - (i + 1) * paso).filter((v) => v > 4).map((v, i) => linea(v, w * (0.55 - i * 0.13), (o * (0.42 - i * 0.12)).toFixed(2))).join('') + linea(r, w * 2.6, (o * 0.2).toFixed(2)) + linea(r, w, o); };
/** Gotas sueltas que salen de (x, y): sacudida, mojada, número que se deshace. `p` 0..1. */
export const salpica = (x, y, p, { n = 14, r = 150, s = 1, color = '#BFE8FF', semilla = 1, abre = 360, hacia = -90 } = {}) => (p <= 0 || p >= 1 ? '' : Array.from({ length: n }, (_, i) => { const a = (hacia + (azar(i, semilla) - 0.5) * abre) * G, d = r * (0.35 + 0.65 * azar(i, semilla, 2)) * (1 - (1 - p) ** 2); return elipse(x + Math.cos(a) * d, y + Math.sin(a) * d + 130 * p * p, 5 * s * (1 - p * 0.5), 8 * s * (1 - p * 0.5), color, `stroke="${K.tinta}" stroke-width="2" opacity="${(1 - p ** 3).toFixed(2)}"`); }).join(''));

/* ------------------------------------------------------------ el perro que actúa */

const CP = { pelo: '#D9954E', peloOsc: '#A5662B', claro: '#FBE6C6', oreja: '#8A4F22', sombra: '#DCC49E', ...perro.ficha.colores };
const rotaY = (a) => ([x, y, z]) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
const rotaX = (a) => ([x, y, z]) => [x, y * Math.cos(a) + z * Math.sin(a), -y * Math.sin(a) + z * Math.cos(a)];
const cambia = (svg, de, a) => { if (!de || !svg.includes(de)) { if (de) avisaPerro(); return svg; } return svg.replace(de, () => a); };
let avisado = false; function avisaPerro() { if (!avisado) { avisado = true; console.warn('[tormenta] el gesto del perro ya no calza con libreria/personajes2d/animal.js'); } }
/**
 * El perro de la librería con gestos propios en `pose.gesto` (todo 0..1): `sube` orejas al vuelo · `atras` orejas pegadas · `boca` mandíbula abierta
 * · `pupila` se achica · `pena` cejas · `erizo` lomo de punta. Repite la geometría de la cabeza y cambia solo esas piezas del dibujo.
 */
function dibujaPerro(pose) {
  const { sube = 0, atras = 0, boca = 0, pupila = 0, pena = 0, erizo = 0 } = pose.gesto || {}, c = { ...pose.cabeza, ...(boca > 0.05 ? { boca } : {}) };
  const Y = rotaY((pose.guinada || 0) * G), sen = pose.sentado || 0, L = 74, inc = rotaX(-sen * 42 * G), Q = (p) => Y(suma(sen ? suma(inc(suma(p, [0, 0, L])), [0, 0, -L]) : p, [0, sen * 62, 0]));
  const R = 42, cab = suma(Q([0, -12, L + 6]), Y([0, -66, mz(34, 22, sen)])), Rt = (p) => Y(rotaY((c.gira || 0) * G)(rotaX(-(c.cabecea || 0) * G)(p))), H = (p) => suma(cab, Rt(p)), ojo = c.ojo ?? 1, mira = c.mira || 0;
  let s = perro.dibuja({ ...pose, cabeza: c });
  if (sube || atras) [-1, 1].forEach((l) => {
    const oreja = (v) => tubo(eje(...v.map(H), 0.4), (t) => mz(9, 15, t), CP.oreja, { sombra: CP.peloOsc }), quieta = [[l * R * 0.66, -R * 0.66, -4], [l * R * 1.12, -R * 0.3, 2], [l * R * 1.16, R * 0.5, 6]];
    const vuela = [quieta[0], [l * R * 1.3, -R * 1.12, -10], [l * R * 1.72, -R * 1.72, -16]], pega = [quieta[0], [l * R * 1.02, -R * 0.42, -R * 0.62], [l * R * 0.96, R * 0.12, -R * 1.2]], m = (a, b, p) => a.map((v, k) => mz(v, b[k], p));
    s = cambia(s, oreja(quieta), oreja(quieta.map((q, k) => m(m(q, vuela[k], sube), pega[k], atras))));
  });
  if (boca > 0.05 && Rt([0, 0, 1])[2] > -0.4) {
    const a = H([0, R * 0.5, R * 0.55]), b = H([0, R * (0.62 + boca * 0.72), R * (1.3 - boca * 0.12)]), sub = Rt([0, -9, 3]);
    s = cambia(s, tubo([H([0, R * 0.7, R * 1.55]), H([0, R * (0.75 + boca * 0.5), R * 1.65])], () => 8, '#F27C8A', { tinta: 3.5 }),
      tubo([a, b], (t) => mz(17, 13, t), CP.claro, { sombra: '#DCC49E' }) + tubo([suma(a, sub), suma(b, sub)], (t) => mz(15, 10, t), '#4A1418', { tinta: 0.1 }) + (pupila > 0.5 ? '' : tubo([suma(a, sub), suma(b, sub, 0.7)], (t) => mz(9, 7.5, t), '#F27C8A', { tinta: 0.1 }))); // asustado, la lengua no asoma: con ella parece contento
  }
  const cejas = [-1, 1].map((l) => {
    const az = 36 * G * l, el = 0.3, nor = Rt([Math.sin(az) * Math.cos(el), -Math.sin(el), Math.cos(az) * Math.cos(el)]); if (nor[2] < 0.12) return '';
    const ut = unit([nor[2], 0, -nor[0]]), vt = [nor[1] * ut[2], nor[2] * ut[0] - nor[0] * ut[2], -nor[1] * ut[0]], en = (u, v, k = 1.01) => proyecta(suma(cab, unit(suma(suma(nor, ut, u / R), vt, v / R)), R * k));
    if (pupila > 0) { const ry = 11.5 * ojo, disco = (r1, r2, du) => `M ${Array.from({ length: 24 }, (_, i) => { const a = i / 12 * Math.PI; return en(du + Math.cos(a) * r1, Math.sin(a) * r2); }).map((q) => `${n(q[0])} ${n(q[1])}`).join(' L ')} Z`; s = cambia(s, P(disco(7, ry * 0.7, mira * 3), K.tinta), P(disco(mz(7, 3.6, pupila), mz(ry * 0.7, 4.6, pupila), mira * 3), K.tinta)); }
    // Ceja de pena: la punta de dentro sube.
    return pena > 0.05 ? P(union(Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = mz(-9, 10, t) * l, [u, v] = en(x, -12 * Math.max(1, ojo) - 6 - 7 * pena * (1 - t) - 2.5 * Math.sin(t * Math.PI), 1.06); return [u, v, 2.9 + 1.6 * Math.sin(t * Math.PI)]; })), '#5A2F14') : '';
  }).join('');
  const lomo = erizo > 0.05 ? Array.from({ length: 13 }, (_, i) => { const z = mz(-L - 14, L + 20, i / 12), pie = (d) => proyecta(Q([0, -24, z + d])), [x, y] = proyecta(Q([0, -35 - (15 + 8 * azar(i, 5)) * erizo, z - 15])), [a, b] = [pie(-13), pie(13)]; return P(`M${n(a[0])} ${n(a[1])}L${n(x)} ${n(y)}L${n(b[0])} ${n(b[1])}Z`, CP.pelo, trazo(K.tinta, 9)) + P(`M${n(a[0])} ${n(a[1])}L${n(x)} ${n(y)}L${n(b[0])} ${n(b[1])}Z`, CP.pelo, trazo(CP.pelo, 1)); }).join('') : '';
  s = s.replace(/^<g [^>]*>/, (m) => m + lomo);
  return s.slice(0, -4) + cejas + '</g>';
}
const enSuelo = ({ x, y, rota = 0, sx = 1, sy = 1, sube = 0 }) => ({ lleva: ([a, b]) => { const u = (a - x) * sx, v = (b - y) * sy, w = rota * G; return [x + u * Math.cos(w) - v * Math.sin(w), y - sube + u * Math.sin(w) + v * Math.cos(w)]; }, t: `translate(${x.toFixed(1)} ${(y - sube).toFixed(1)}) rotate(${rota.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})` });
/** El perro en su sitio { x, y, e, sube, rota, sx, sy }: `sube` lo despega del suelo sin mover la sombra; `sx` y `sy` lo aplastan o estiran desde las patas. */
export function perroVivo(pose, sitio, { sombra = true } = {}) {
  const { x, y, e, sube = 0 } = sitio, k = 1 - lim(sube / 260) * 0.5, a = 158 * e * k;
  return (sombra ? elipse(x, y - 2 * e, a, a * 0.11, '#05060D', `opacity="${(0.6 * k).toFixed(2)}" data-vc-apoyo="perro"`) : '') + `<g data-vc-personaje="perro" transform="${enSuelo(sitio).t}"><g transform="scale(${e})">${dibujaPerro(pose)}</g></g>`;
}
/** Collar del perro colocado con `perroVivo`. */
export const collarVivo = (pose, sitio) => enSuelo(sitio).lleva(collarEn(pose, sitio));

/** Segundos del susto, contados desde el trueno. */
const SALTA = 0.08, CAE = 0.47, HUYE = 0.55, LLEGA = 1.0, ASOMA = 1.2;
/** Del trueno en adelante (`u` s): se aplasta, salta con todo abierto, cae, huye al galope detrás de ella y asoma temblando. Devuelve pose, sitio (sobre `casa`) y avance 0..1 hacia el escondite `refugio`. */
export function sustoPerro(u, casa, refugio) {
  const cae = sv(u, 0, 0.06) * (1 - sv(u, SALTA, SALTA + 0.07)), h = lim((u - SALTA) / (CAE - SALTA)), alto = 4 * h * (1 - h), aire = sv(u, SALTA, SALTA + 0.08) * (1 - sv(u, CAE - 0.07, CAE)), golpea = ida(u, CAE - 0.02, CAE + 0.03, CAE + 0.04, HUYE + 0.06);
  const corre = lim((u - HUYE) / (LLEGA - HUYE)) ** 0.85, va = ida(u, HUYE - 0.03, HUYE + 0.05, LLEGA - 0.08, LLEGA + 0.04), queda = sv(u, LLEGA - 0.04, LLEGA + 0.16), mira = sv(u, ASOMA, ASOMA + 0.3), w = (u - HUYE) * 2 * Math.PI * 4.6, tiembla = queda * Math.sin(u * 82), agacha = Math.max(cae, golpea, queda * mz(1, 0.72, mira));
  const pata = (f, lado) => { const d = w + (f > 0 ? 0 : 2.5) + lado * 0.45; return { balanceo: aire * (f > 0 ? 58 - lado * 14 : -56 + lado * 12) + va * 50 * Math.sin(d) + tiembla * 1.6 * (lado ? 1 : -1), dobla: agacha * 66 + aire * (lado ? 26 : 6) + va * 46 * Math.max(0, Math.cos(d)) }; };
  const pose = { guinada: mz(mz(48, -70, sv(u, CAE - 0.05, HUYE + 0.03)), 46, queda), patas: [pata(1, 0), pata(1, 1), pata(-1, 0), pata(-1, 1)], cola: aire * 0.9 * Math.sin(u * 40) + va * 0.3 - queda, cabeza: { gira: mz(14, 0, sv(u, 0, 0.1)) - 26 * aire + 26 * queda * (1 - mira) + tiembla * 1.4 - 30 * mira, cabecea: mz(-10, -6, aire) + 14 * golpea + 6 * va + mz(20, -4, mira) * queda, ojo: mz(1, 1.72, sv(u, 0.02, 0.1)) - 0.36 * mira },
    gesto: { sube: Math.max(aire, va * (0.35 + 0.35 * Math.sin(w * 1))), atras: Math.max(cae, queda * 0.4, va * 0.3), boca: aire + va * 0.5, pupila: sv(u, 0.02, 0.1) * (1 - 0.35 * mira), pena: sv(u, 0.02, 0.12), erizo: sv(u, 0.06, 0.16) * (1 - 0.65 * sv(u, 1.1, 1.8)) } };
  const sitio = { e: casa.e, y: casa.y, x: mz(casa.x + 14 * aire, refugio, corre) + 52 * mira + tiembla * 1.8, sube: alto * 165 + va * 16 * Math.abs(Math.sin(w)), rota: -13 * aire * (1 - 1.5 * h) + va * 7 * Math.sin(w + 0.8) + tiembla * 0.5, sx: 1 + 0.12 * cae - 0.06 * aire + 0.16 * golpea + 0.1 * va, sy: 1 - 0.2 * cae + 0.12 * aire * (1 - h) - 0.2 * golpea - 0.05 * va };
  return { pose, sitio, corre, aire, detras: u > HUYE + 0.12 };
}
/** Carrera de persona: rodilla arriba, talón atrás y los dos pies en el aire en cada zancada. `sube` = salto que se resta a la `y`. `fase` en ciclos. */
export function correr(fase, { guinada = 72 } = {}) {
  const w = fase * 2 * Math.PI, S = Math.sin(w), pierna = (s) => { const f = S * s, sube = Math.max(0, Math.cos(w) * s); return { flex: 20 + 50 * f, dobla: 12 + 92 * sube ** 1.2 + 44 * Math.max(0, f), abd: 1, pie: f > 0 ? 10 * f : 30 * f - 18 * sube }; }, brazo = (s) => ({ flex: 4 + 46 * S * s, abd: 10, giro: 8, dobla: 92, mano: { cierre: 0.9 } });
  return { guinada, incl: 15, torsion: -10 * S, piernas: [pierna(1), pierna(-1)], brazos: [brazo(-1), brazo(1)], sube: 34 * Math.abs(S) ** 1.4 };
}
/** Galope del perro: delanteras y traseras por pares. `va` 0..1 = cuánto corre. */
export function galope(fase, va = 1) {
  const w = fase * 2 * Math.PI, pata = (del, lado) => { const d = w + (del ? 0 : 2.5) + lado * 0.45; return { balanceo: va * 50 * Math.sin(d), dobla: va * 48 * Math.max(0, Math.cos(d)) }; }, est = Math.sin(w + 0.3);
  return { pose: { guinada: 76, patas: [pata(1, 0), pata(1, 1), pata(0, 0), pata(0, 1)], cola: 0.35 * va, cabeza: { cabecea: 6 * va * Math.sin(w) - 4 }, gesto: { sube: va * (0.4 + 0.35 * est), atras: 0.25 * va, boca: 0.4 * va, pupila: 0, pena: 0, erizo: 0 } }, sube: va * 20 * Math.abs(Math.sin(w)), rota: va * 7 * Math.sin(w + 0.8), sx: 1 + 0.1 * va * Math.max(0, est), sy: 1 - 0.05 * va * Math.max(0, est) };
}
/** Agua que levantan las patas al despegar, al caer y en cada zancada. */
export const chapoteo = (u, casa, refugio) => salpica(casa.x, casa.y - 6, (u - SALTA) / 0.4, { n: 9, r: 90, s: 0.9, semilla: 4, abre: 190 }) + salpica(casa.x, casa.y - 4, (u - CAE + 0.02) / 0.5, { n: 18, r: 170, s: 1.25, semilla: 9, abre: 200 })
  + [0.15, 0.4, 0.65, 0.9].map((k, i) => salpica(mz(casa.x, refugio, k) + 50, casa.y, (u - mz(HUYE, LLEGA, k)) / 0.36, { n: 7, r: 95, s: 0.9, semilla: 12 + i, abre: 100, hacia: -50 })).join('');
/** Rayitas de sobresalto alrededor de (x, y). `p` 0..1. */
export const sobresalto = (x, y, r, p) => (p <= 0 || p >= 1 ? '' : [-150, -120, -90, -60, -30].map((a, i) => { const d0 = r + 30 * p, d1 = d0 + (i % 2 ? 30 : 44) * Math.sin(Math.PI * Math.min(1, p * 1.2 + 0.12)), q = (d) => `${(x + Math.cos(a * G) * d).toFixed(1)} ${(y + Math.sin(a * G) * d).toFixed(1)}`; return [[K.tinta, 15], [CREMA, 7]].map(([c, w]) => `<path d="M${q(d0)}L${q(d1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${(1 - p ** 4).toFixed(2)}"/>`).join(''); }).join(''));
