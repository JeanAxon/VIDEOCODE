// Esqueleto 3D del personaje: huesos de largo fijo, bisagras con límites y proyección con perspectiva.
// Ejes: x derecha, y abajo, z hacia la cámara. Origen en la cadera. Guiñada 0 = mira a cámara, 90 = mira a la derecha.
// Lado −1 / +1 = hombro en −x / +x cuando mira a cámara. Es función pura de la pose: admite saltar a cualquier fotograma.
export const HUESOS = Object.freeze({ hombroX: 62, hombroY: -218, cadera: 25, brazo: 98, antebrazo: 88, muslo: 150, pierna: 142, pie: 46, cuelloY: -250, cabezaY: -350 });
export const LIMITES = Object.freeze({ codo: [4, 145], rodilla: [2, 140], hombroFlex: [-50, 175], hombroAbd: [-12, 170], caderaFlex: [-30, 115] });
const FOCO = 1500, G = Math.PI / 180;
export const acota = (v, [a, b]) => Math.max(a, Math.min(b, v));
export const suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const resta = (a, b) => suma(a, b, -1);
export const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const largo = (a) => Math.hypot(...a);
export const unit = (a) => { const l = largo(a) || 1; return a.map((v) => v / l); };
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Componente de v perpendicular al eje, normalizada. */
export const perp = (v, eje) => unit(suma(v, eje, -punto(v, eje)));
const rx = (a) => ([x, y, z]) => [x, y * Math.cos(a) + z * Math.sin(a), -y * Math.sin(a) + z * Math.cos(a)];
const ry = (a) => ([x, y, z]) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
const rz = (a) => ([x, y, z]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
export const proyecta = ([x, y, z]) => { const s = FOCO / (FOCO - z); return [x * s, y * s, s]; };

/** Dos huesos por IK: el codo cae siempre del lado del polo y nunca se pasa de sus límites. */
function ik(a, meta, l1, l2, polo, lim) {
  const dist = (flex) => Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos(flex * G));
  const v = resta(meta, a), eje = unit(v), tope = dist(lim[0]), suave = 16, d0 = largo(v);
  // Cerca del brazo estirado la meta se alcanza con suavidad: evita el tirón del codo.
  const d = Math.max(dist(lim[1]), d0 > tope - suave ? tope - suave * Math.exp(-(d0 - tope + suave) / suave) : d0);
  const x = (l1 * l1 + d * d - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return [suma(suma(a, eje, x), perp(polo, eje), h), suma(a, eje, d)];
}
/** Dos huesos por ángulos (cinemática directa). `signo` +1 dobla hacia delante (codo), −1 hacia atrás (rodilla). */
function fk(a, { flex = 0, abd = 0, giro = 0, dobla = 0 }, l1, l2, lado, signo) {
  const f = flex * G, b = abd * G, r = giro * G, c = dobla * G;
  const d = [lado * Math.sin(b), Math.cos(b) * Math.cos(f), Math.cos(b) * Math.sin(f)];
  const frente = perp([-lado * Math.sin(r), -Math.sin(f) * Math.cos(r), Math.cos(f) * Math.cos(r)], d);
  const m = suma(a, d, l1);
  return [m, suma(m, suma(d.map((v) => v * Math.cos(c)), frente, signo * Math.sin(c)), l2)];
}

/**
 * Resuelve una pose. brazos/piernas son [lado −1, lado +1].
 * Brazo: { flex, abd, giro, dobla } o { meta:[x,y,z], polo } en ejes del pecho (`mundo: true` = ejes de la escena); mano: { cierre 0..1, abre 0..1, dir, pulgar, tuerce }.
 */
export function resolver({ guinada = 0, incl = 0, ladeo = 0, torsion = 0, brazos = [{}, {}], piernas = [{}, {}], cabeza = {} } = {}, H = HUESOS) {
  const Y = ry(guinada * G), T = (v) => Y(rz(ladeo * G)(rx(incl * G)(ry(torsion * G)(v)))), inv = (v) => [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => punto(v, T(e))), art = { T, Y, guinada, torsion, brazos: [], piernas: [] };
  [-1, 1].forEach((lado, i) => {
    const q = brazos[i] || {}, hombro = [lado * H.hombroX, H.hombroY, 0];
    let codo, muneca;
    if (q.meta) [codo, muneca] = ik(hombro, q.mundo ? inv(q.meta) : q.meta, H.brazo, H.antebrazo, q.polo || [lado * 0.7, 0.5, -0.8], LIMITES.codo);
    else [codo, muneca] = fk(hombro, { flex: acota(q.flex ?? 4, LIMITES.hombroFlex), abd: acota(q.abd ?? 9, LIMITES.hombroAbd), giro: q.giro ?? 12, dobla: acota(q.dobla ?? 16, LIMITES.codo) }, H.brazo, H.antebrazo, lado, 1);
    const m = q.mano || {}, dir = unit(m.dir || resta(muneca, codo)), pulgar = perp(m.pulgar || [-lado * 0.25, -0.2, 1], dir), palma = cruz(dir, pulgar).map((v) => -lado * v);
    art.brazos.push({ lado, hombro: T(hombro), codo: T(codo), muneca: T(muneca), dir: T(dir), pulgar: T(pulgar), palma: T(palma), cierre: m.cierre ?? 0.35, abre: m.abre ?? 0.25, dedos: m.dedos, senala: m.senala, objeto: q.objeto, tinta: q.tinta });
  });
  [-1, 1].forEach((lado, i) => {
    const q = piernas[i] || {}, a = [lado * H.cadera, 0, 0];
    const [rod, tob] = fk(a, { flex: acota(q.flex ?? 2, LIMITES.caderaFlex), abd: q.abd ?? 3, dobla: acota(q.dobla ?? 4, LIMITES.rodilla) }, H.muslo, H.pierna, lado, -1);
    const pt = (q.pie ?? 0) * G, dp = [lado * 0.16, -Math.sin(pt), Math.cos(pt)];
    art.piernas.push({ lado, cadera: Y(a), rodilla: Y(rod), tobillo: Y(tob), punta: Y(suma(tob, unit(dp), H.pie)), planta: Y([0, Math.cos(pt), Math.sin(pt)]) });
  });
  art.manos = art.brazos.map((b) => proyecta(suma(b.muneca, b.dir, 34))[1]); art.cuello = T([0, H.cuelloY, 0]); const er = cabeza.erguida || 0, c0 = T([0, H.cabezaY, 6 + Math.min(20, Math.abs(incl)) * 0.4]), c1 = suma(art.cuello, Y([0, (H.cabezaY - H.cuelloY) * 0.72, (H.cuelloY - H.cabezaY) * 0.42]));
  art.cabeza = c0.map((v, i) => v + (c1[i] - v) * er); // erguida 1 = mira al frente aunque el tronco esté horizontal
  art.cabGuinada = guinada + torsion + (cabeza.gira || 0);
  art.suelo = Math.max(...art.manos, ...art.piernas.map((p) => proyecta(p.rodilla)[1] + 22 * (H.grosor || 1)), ...art.piernas.flatMap((p) => [p.tobillo, p.punta].map((v) => { const w = suma(v, p.planta, 26 * (H.grosor || 1)); return proyecta(w)[1]; })));
  return art;
}

/** Ciclo de caminata: brazos y piernas en contrafase. fase 0..1; enojo 0..1 endurece codos y cierra puños. */
export function caminar(fase, { enojo = 0, guinada = 90 } = {}) {
  const w = fase * 2 * Math.PI, mez = (a, b) => a + (b - a) * enojo;
  const pierna = (s) => { const f = Math.sin(w) * s, sube = Math.max(0, Math.cos(w) * s); return { flex: 4 + 25 * f, dobla: 7 + 52 * sube ** 1.4 + (f < 0 ? -f * 9 : 0), pie: f > 0 ? 14 * f * (1 - sube) : -Math.abs(f) * 26 - sube * 14, abd: 1 }; };
  const brazo = (s) => { const f = Math.sin(w) * s; return { flex: mez(2, -4) + mez(24, 32) * f, abd: mez(8, 13), giro: mez(12, 8), dobla: mez(22, 48) + 14 * f, mano: { cierre: mez(0.45, 1), abre: 0.1 } }; };
  return { guinada, incl: mez(3, 8), torsion: -Math.sin(w) * 7, piernas: [pierna(1), pierna(-1)], brazos: [brazo(-1), brazo(1)] };
}
/** Interpola dos poses (mismas claves): se mueven ángulos y metas, nunca el largo de los huesos. */
export function mezclar(a, b, p) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * p;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => mezclar(v, b[i], p));
  if (a && b && typeof a === 'object' && typeof b === 'object') return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, k in a && k in b ? mezclar(a[k], b[k], p) : (k in b ? b[k] : a[k])]));
  return p < 0.5 ? a : b;
}
/** Gateo (bebés): tronco horizontal, brazo y rodilla contrarios avanzan juntos. */
export function gatear(fase, { guinada = 90 } = {}) {
  const f = Math.sin(fase * 2 * Math.PI), c = Math.cos(fase * 2 * Math.PI);
  const br = (s) => ({ flex: 84 + 16 * f * s, abd: 4, giro: 0, dobla: 6 + 16 * Math.max(0, c * s), mano: { cierre: 0.15, abre: 0.6, dir: [0, 0.35, 1], pulgar: [-s * 0.2, 1, 0] } }), pi = (s) => ({ flex: 4 + 16 * f * s, abd: 7, dobla: 92 + 8 * f * s, pie: -70 });
  return { guinada, incl: 78, cabeza: { erguida: 1 }, brazos: [br(1), br(-1)], piernas: [pi(-1), pi(1)] };
}
