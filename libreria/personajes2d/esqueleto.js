// Esqueleto 3D del personaje: huesos de largo fijo, bisagras con límites y proyección con perspectiva.
// Ejes: x derecha, y abajo, z hacia la cámara. Origen en la cadera. Guiñada 0 = mira a cámara, 90 = mira a la derecha.
// Lado −1 / +1 = hombro en −x / +x cuando mira a cámara. Es función pura de la pose: admite saltar a cualquier fotograma.
import { movil, mancuernaMano } from './piezas.js';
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
export function resolver({ guinada = 0, cuerpoIncl = 0, incl = 0, ladeo = 0, torsion = 0, brazos = [{}, {}], piernas = [{}, {}], cabeza = {} } = {}, H = HUESOS) {
  const Y = ry(guinada * G), C = cuerpoIncl ? (v) => Y(rx(cuerpoIncl * G)(v)) : Y, T = (v) => Y(rz(ladeo * G)(rx((cuerpoIncl + incl) * G)(ry(torsion * G)(v)))), inv = (v) => [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => punto(v, T(e))), art = { T, Y, C, guinada, cuerpoIncl, torsion, brazos: [], piernas: [] };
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
    art.piernas.push({ lado, cadera: C(a), rodilla: C(rod), tobillo: C(tob), punta: C(suma(tob, unit(dp), H.pie)), planta: C([0, Math.cos(pt), Math.sin(pt)]) });
  });
  art.manos = art.brazos.map((b) => proyecta(suma(b.muneca, b.dir, 34))[1]); art.cuello = T([0, H.cuelloY, 0]); const er = cabeza.erguida || 0, c0 = T([0, H.cabezaY, 6 + Math.min(20, Math.abs(incl)) * 0.4]), c1 = suma(art.cuello, Y([0, (H.cabezaY - H.cuelloY) * 0.72, (H.cuelloY - H.cabezaY) * 0.42]));
  art.cabeza = c0.map((v, i) => v + (c1[i] - v) * er); // erguida 1 = mira al frente aunque el tronco esté horizontal
  art.cabGuinada = guinada + torsion + (cabeza.gira || 0);
  const wG = H.grosor || 1, apoyoExtra = cuerpoIncl
    ? [
      proyecta(C([0, 0, 0]))[1] + 31 * wG,
      ...art.brazos.map((b) => proyecta(b.codo)[1] + 19 * wG),
      ...[-40, -110, -175, -214].map((y) => proyecta(T([0, y * (H.cuelloY / HUESOS.cuelloY), (cuerpoIncl < 0 ? -36 : 36) * wG]))[1]),
      ...(cuerpoIncl < 0 ? [proyecta(art.cabeza)[1] + Math.abs(H.cabezaY - H.cuelloY) * 0.84] : []),
    ]
    : [];
  art.suelo = Math.max(...art.manos, ...apoyoExtra, ...art.piernas.map((p) => proyecta(p.rodilla)[1] + 22 * wG), ...art.piernas.flatMap((p) => [p.tobillo, p.punta].map((v) => { const w = suma(v, p.planta, 26 * wG); return proyecta(w)[1]; })));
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
/** Postura sentada (silla, mesa, carro, banca): muslos al frente y rodillas a ~90°. `cruza` (−1..1) adelanta una pierna; `brazos`: `'regazo' | 'mesa' | 'libre'`. */
export function sentar({ guinada = 0, incl = 4, ladeo = 0, torsion = 0, cruza = 0, brazos = 'regazo', cabeza = {} } = {}) {
  const c = Math.max(-1, Math.min(1, cruza));
  const pI = { flex: 88 + c * 6, abd: 5 - Math.abs(c) * 3, dobla: 88 - c * 6, pie: 2 };
  const pD = { flex: 88 - c * 6, abd: 5 - Math.abs(c) * 3, dobla: 88 + c * 6, pie: 2 };
  const b = Array.isArray(brazos)
    ? brazos
    : brazos === 'mesa'
      ? [{ flex: 38, abd: 14, giro: 18, dobla: 78, mano: { cierre: 0.25, abre: 0.2 } }, { flex: 38, abd: 14, giro: 18, dobla: 78, mano: { cierre: 0.25, abre: 0.2 } }]
      : brazos === 'regazo'
        ? [{ flex: 18, abd: 10, giro: 26, dobla: 66, mano: { cierre: 0.3, abre: 0.2 } }, { flex: 18, abd: 10, giro: 26, dobla: 66, mano: { cierre: 0.3, abre: 0.2 } }]
        : [{}, {}];
  return { guinada, incl, ladeo, torsion, piernas: [pI, pD], brazos: b, cabeza };
}

const ciclo01 = (fase) => 0.5 - 0.5 * Math.cos(fase * Math.PI);

/** Subir escaleras: paso alto alternado con elevación de rodilla, tronco inclinado y braceo activo. */
export function poseSubirEscalera(fase = 0, { guinada = 78 } = {}) {
  const w = fase * 2 * Math.PI;
  const pierna = (s) => {
    const f = Math.sin(w) * s, pasa = Math.max(0, Math.cos(w) * s);
    return { flex: 26 + 44 * f + 6 * pasa, dobla: 45 + 37 * f + 12 * pasa, pie: f > 0 ? 12 * f : -12 * Math.abs(f), abd: 2 };
  };
  const brazo = (s) => {
    const f = Math.sin(w) * s;
    return { flex: 12 + 34 * f, abd: 10, giro: 10, dobla: 58 + 18 * f, mano: { cierre: 0.65, abre: 0.1 } };
  };
  return { guinada, incl: 14 + 3 * Math.cos(w * 2), torsion: -Math.sin(w) * 10, piernas: [pierna(1), pierna(-1)], brazos: [brazo(-1), brazo(1)] };
}

/** Abdominales de perfil sobre colchoneta: `fase` 0..1 o continua (0 abajo, 1 crunch); `agotado: true` desploma el cuerpo. */
export function poseAbdominal(fase = 0, { agotado = false, guinada = 90 } = {}) {
  const f = agotado ? 0 : ciclo01(fase), cuerpoIncl = -86;
  const piernas = [{ flex: 50, abd: 4, dobla: 101, pie: -86 }, { flex: 50, abd: 4, dobla: 101, pie: -86 }];
  if (agotado) {
    const brazoCaido = (l) => ({ meta: [l * 98, -74, -22], polo: [l * 0.9, -0.2, 0.25], mano: { cierre: 0.1, abre: 0.65 } });
    return { guinada, cuerpoIncl, incl: 5, piernas, brazos: [brazoCaido(-1), brazoCaido(1)], cabeza: { cabecea: -8, ojo: 0.08, ceja: 0.8, boca: 'abierta', sudor: 1 } };
  }
  const brazoNuca = (l) => ({ meta: [l * 46, -304, -50], polo: [l * 0.85, -0.1, 0.9], mano: { cierre: 0.45, abre: 0.15 } });
  return { guinada, cuerpoIncl, incl: 6 + 42 * f, piernas, brazos: [brazoNuca(-1), brazoNuca(1)], cabeza: { cabecea: 8 + 14 * f, ojo: 1, ceja: -0.35 - 0.5 * f, boca: f > 0.55 ? 'dientes' : 'seria', sudor: 0.35 + 0.65 * f } };
}

/** Sentadilla profunda: `fase` 0..1 o continua (0 de pie, 1 abajo) con pies firmes; admite `mancuernas` u `objetoIzq`/`objetoDer`. */
export function poseSentadilla(fase = 0, { mancuernas = false, guinada = 35, objetoIzq = null, objetoDer = null } = {}) {
  const f = ciclo01(fase), mz = (a, b) => a + (b - a) * f;
  const izq = objetoIzq || (mancuernas ? mancuernaMano(1, -32 * f) : null);
  const der = objetoDer || (mancuernas ? mancuernaMano(1, -32 * f) : null);
  const conPeso = Boolean(izq || der);
  const brazo = (obj) => conPeso
    ? { flex: mz(4, -28), abd: 14, giro: 8, dobla: mz(12, 16), mano: { cierre: 0.72, abre: 0.05 }, ...(obj ? { objeto: { svg: obj, agarre: 'puno', plano: 'camara' } } : {}) }
    : { flex: mz(6, 56), abd: mz(10, 6), giro: 10, dobla: mz(14, 18), mano: { cierre: 0.25, abre: 0.3 } };
  const pierna = { flex: mz(2, 78), abd: mz(7, 14), dobla: mz(4, 98), pie: 0 };
  return { guinada, incl: mz(2, 32), piernas: [pierna, pierna], brazos: [brazo(izq), brazo(der)], cabeza: { cabecea: mz(0, -14), ojo: 1, ceja: -0.25 - 0.45 * f, boca: f > 0.6 ? 'dientes' : 'seria' } };
}

/** Lagartija en plancha recta de perfil: `fase` 0..1 o continua (0 brazos extendidos, 1 pecho bajo). */
export function poseLagartija(fase = 0, { guinada = 90 } = {}) {
  const f = ciclo01(fase), cuerpoIncl = 74.5 + 9.5 * f;
  const a = cuerpoIncl * G, ca = Math.cos(a), sa = Math.sin(a);
  const ySuelo = 318 * ca + 46 * sa, yMun = ySuelo - 10, zMun = 216 * sa;
  const metaY = yMun * ca - zMun * sa, metaZ = yMun * sa + zMun * ca;
  const brazo = (l) => ({
    meta: [l * 72, metaY, metaZ],
    polo: [l * 0.72, 0.85, -0.45],
    mano: { dir: [0, -sa, ca], pulgar: [-l, 0, 0], cierre: 0.08, abre: 0.45 },
  });
  return {
    guinada,
    cuerpoIncl,
    incl: 0,
    piernas: [{ flex: 0, abd: 2, dobla: 2, pie: 0 }, { flex: 0, abd: 2, dobla: 2, pie: 0 }],
    brazos: [brazo(-1), brazo(1)],
    cabeza: { cabecea: -18 - 6 * f, ojo: 1, ceja: -0.4 - 0.4 * f, boca: f > 0.65 ? 'dientes' : 'seria', sudor: f > 0.5 ? (f - 0.5) * 1.4 : 0 },
  };
}

/** Postura lateral/supina para cama: `dormido` cierra ojos con respiración suave, `celular` levanta brazo con pantalla e `inquieto` 0..1 agita cuerpo. */
export function poseAcostado({ dormido = false, celular = false, inquieto = 0, guinada = 90, t = 0, objetoCelular = null } = {}) {
  const inq = Math.max(0, Math.min(1, inquieto)), ladoCam = guinada < 0 ? 1 : -1;
  const resp = dormido ? Math.sin(t * 1.3) * 1.4 : Math.sin(t * 1.8) * 0.7;
  const cuerpoIncl = -85;
  const incl = (celular ? 14 : dormido ? 5 : 8) + resp + inq * 3 * Math.cos(t * 1.7);
  const brazoCel = {
    meta: [ladoCam * 22, -315, 132],
    polo: [ladoCam * 0.75, 0.85, -0.2],
    mano: { dir: [0, -0.5, 0.85], pulgar: [-ladoCam, 0, 0], cierre: 0.4, abre: 0.1 },
    objeto: { svg: objetoCelular || movil(0, true), agarre: 'pinza', plano: 'camara', rot: guinada >= 0 ? -28 : 28 },
  };
  const brazoPecho = { flex: 20 + inq * 10 * Math.sin(t * 2.1), abd: 10 + inq * 6, giro: 25, dobla: 65, mano: { cierre: 0.25, abre: 0.2 } };
  const brazoLado = { flex: 8 + inq * 14 * Math.cos(t * 2.3), abd: 14, giro: 18, dobla: 34 + inq * 20, mano: { cierre: 0.2, abre: 0.2 } };
  const brazos = ladoCam < 0 ? [celular ? brazoCel : brazoPecho, brazoLado] : [brazoLado, celular ? brazoCel : brazoPecho];
  const flexP = 6 + 18 * inq * (0.5 + 0.5 * Math.sin(t * 1.8));
  const doblaP = 10 + 36 * inq * (0.5 + 0.5 * Math.sin(t * 1.8));
  const cabeza = {
    gira: inq * 28 * Math.sin(t * 1.5),
    cabecea: (celular ? 14 : dormido ? 4 : 6) + inq * 10 * Math.cos(t * 2.3),
    ojo: dormido ? 0 : 1,
    ceja: dormido ? 0 : inq * 0.65,
    boca: dormido ? 'calma' : inq > 0.55 ? 'seria' : 'calma',
    luz: celular ? 0.72 : dormido ? 0.3 : 0.45,
  };
  return { guinada, cuerpoIncl, incl, ladeo: inq * 6 * Math.sin(t * 1.7 + 0.8), torsion: inq * 14 * Math.sin(t * 2.1), piernas: [{ flex: flexP, abd: 5, dobla: doblaP, pie: -12 }, { flex: flexP * 0.75 + 2, abd: 5, dobla: doblaP * 0.75 + 2, pie: -10 }], brazos, cabeza };
}

/** Estiramiento matutino erguido: ambos brazos arriba abriendo el pecho (compatible con `boca: 'sonrisa'`). */
export function poseEstirar(fase = 1, { guinada = 0 } = {}) {
  const f = ciclo01(fase), mz = (a, b) => a + (b - a) * f;
  const brazo = { flex: mz(4, 0), abd: mz(10, 148), giro: 0, dobla: mz(18, 10), mano: { cierre: mz(0.35, 0.05), abre: mz(0.2, 0.75) } };
  const pierna = { flex: 0, abd: mz(3, 6), dobla: 2, pie: 0 };
  return { guinada, incl: mz(0, -8), piernas: [pierna, pierna], brazos: [brazo, brazo], cabeza: { cabecea: mz(0, -10), ojo: 1, ceja: 0.1, boca: f > 0.35 ? 'sonrisa' : 'calma' } };
}
