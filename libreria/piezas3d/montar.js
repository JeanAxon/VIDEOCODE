// Subir a una persona a un vehículo: pedalear, montarse en la bicicleta, abordar el autobús, sentarse, ir de pie, manejar y bajar.
// Las poses se calculan en las medidas del vehículo y luego viajan con él: si el vehículo se mueve después, llama a `seguir(p)`.
// En el vehículo el frente es +X y su derecha +Z; una persona que mira al frente lleva giro = π/2.
import * as THREE from 'three';
import { V3, aV3, lim, mez, suave } from './malla.js';
import { AGARRE, escalaDe, muñecaPara } from './agarres.js';
import { POSES_MANO } from './mano.js';
import { andar } from './andar.js';
import { cuerpoDe, inclinaPie, pisaDe } from './bicicleta.js';

const FRENTE = Math.PI / 2; const tramo = (t, a, b) => suave((t - a) / (b - a));
const mezV = (a, b, k) => a.map((x, i) => mez(x, b[i], k));

/* ---------- viajar con el vehículo */
/** Posa a `p` en las medidas del vehículo (como si estuviera en el origen) y la coloca dentro de él. */
export function posarEn(p, vehiculo, pose) {
  const g = p.grupo; const padre = g.parent; g.parent = null; try { p.posar(pose); } finally { g.parent = padre; }
  g.updateMatrix(); p.montado = { vehiculo, local: g.matrix.clone() }; return seguir(p);
}
const M1 = new THREE.Matrix4(); const M2 = new THREE.Matrix4();
/** Lleva a la persona a donde esté ahora su vehículo, sin volver a posarla (cuesta casi nada: sirve para cada instante del desenfoque). */
export function seguir(p) {
  const { vehiculo: v, local } = p.montado; v.cuerpo.updateWorldMatrix(true, false); M1.multiplyMatrices(v.cuerpo.matrixWorld, local); if (p.grupo.parent) { p.grupo.parent.updateWorldMatrix(true, false); M1.premultiply(M2.copy(p.grupo.parent.matrixWorld).invert()); }
  M1.decompose(p.grupo.position, p.grupo.quaternion, p.grupo.scale); p.grupo.updateMatrixWorld(true); return p;
}

/* ---------- manos */
const BARRA = POSES_MANO[AGARRE.volante.pose]; // la mano de los personajes no trae este puño por nombre: se le pasa hecho
/** Mano cerrada sobre una barra que pasa por `punto` a lo largo de `eje`. s: 1 su izquierda, −1 su derecha. `dedos` y `palma`: hacia dónde miran, más o menos. */
export function asirBarra(p, s, punto, eje, { dedos = [1, 0, 0], palma = [0, -1, 0], codo = null } = {}) {
  const X = aV3(eje).normalize(); const Z = aV3(dedos); Z.addScaledVector(X, -Z.dot(X)).normalize(); const Y = X.clone().cross(Z); if (Y.dot(aV3(palma)) < 0) Y.negate();
  return { en: muñecaPara('volante', punto, { dedos: Z, palma: Y, lado: s > 0 ? 'I' : 'D', escala: escalaDe(p) }), dedos: Z.toArray(), palma: Y.toArray(), pose: BARRA, ...(codo ? { codo } : {}) };
}
const mezMano = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const c0 = a.codo || [0, -1, -0.3]; return { loc: b.loc, en: mezV(a.en, b.en, k), dedos: mezV(a.dedos, b.dedos, k), palma: mezV(a.palma, b.palma, k), codo: mezV(c0, b.codo || c0, k), pose: [nombre(a.pose), nombre(b.pose), k] }; };
const nombre = (x) => (Array.isArray(x) ? (x[2] > 0.5 ? x[1] : x[0]) : x || 'relajada');
/** Pasa una mano de medidas del cuerpo (`loc`) a medidas del vehículo, para poder mezclarla con un agarre. */
const aVehiculo = (p, q, pose) => { if (!q.loc) return q; const e = p.grupo.scale.y; const eje = V3(0, 1, 0); const g = (v) => aV3(v).applyAxisAngle(eje, pose.giro); return { ...q, loc: false, en: g(q.en).multiplyScalar(e).add(aV3(pose.pos)).toArray(), dedos: g(q.dedos).toArray(), palma: g(q.palma).toArray(), codo: g(q.codo || [0, -1, -0.3]).toArray() }; };
const hombroDe = (c, pos, giro, inclina, s) => { const v = V3(s * c.hombro[0], c.hombro[1] * Math.cos(inclina), c.hombro[1] * Math.sin(inclina)).applyAxisAngle(V3(0, 1, 0), giro); return v.add(aV3(pos)); };

/* ---------- de pie y dar pasos cortos */
const REPOSO = new WeakMap(); const manosAbajo = (p) => { if (!REPOSO.has(p)) { const a = andar(p, 1e5, { de: [0, 0], a: [0, 1] }); REPOSO.set(p, { manoI: a.manoI, manoD: a.manoD }); } return REPOSO.get(p); };
/** De pie en [x, z] sobre `piso`, igual que termina `andar`: así una cosa sigue a la otra sin salto. */
function quieta(p, [x, z], giro, piso = 0) {
  const e = p.grupo.scale.y; const c = cuerpoDe(p); const pie = (s) => [x + Math.cos(giro) * s * 0.11 * e, piso + c.tobillo, z - Math.sin(giro) * s * 0.11 * e, giro + s * 0.10, 0];
  return { pos: [x, piso + p.alto * e - 0.012 * (c.pierna / 0.86), z], giro, inclina: 0, lado: 0, tuerce: 0, cabeza: [0, 0, 0], pies: [pie(-1), pie(1)], piso: piso + 0.004, ...manosAbajo(p) };
}
/** Un paso con cada pie de la pose A a la B: primero el que va hacia allá. */
function pasito(A, B, k, alza = 0.06) {
  const d = [B.pos[0] - A.pos[0], B.pos[2] - A.pos[2]]; const der = [-Math.cos(A.giro), Math.sin(A.giro)]; const giraDer = B.giro < A.giro; const largo = Math.hypot(...d); const primero = largo > 0.12 ? (d[0] * der[0] + d[1] * der[1] > 0 ? 0 : 1) : giraDer ? 0 : 1; const q = suave(k);
  const pies = [0, 1].map((i) => { const u = i === primero ? lim(k / 0.52) : lim((k - 0.46) / 0.54); const w = suave(u); const a = A.pies[i]; const b = B.pies[i]; return [mez(a[0], b[0], w), mez(a[1], b[1], w) + alza * Math.sin(Math.PI * u), mez(a[2], b[2], w), mez(a[3], b[3], w), 0.25 * Math.sin(Math.PI * u)]; });
  return { ...B, pos: [mez(A.pos[0], B.pos[0], q), mez(A.pos[1], B.pos[1], q) - 0.018 * Math.sin(Math.PI * k), mez(A.pos[2], B.pos[2], q)], giro: mez(A.giro, B.giro, q), pies, lado: 0.03 * Math.sin(Math.PI * 2 * k) * (primero ? -1 : 1), cabeza: [0.10 * Math.sin(Math.PI * k), 0.35 * Math.sin(Math.PI * k) * Math.sign(B.giro - A.giro || 1) * lim(Math.abs(B.giro - A.giro)), 0] };
}

/* ---------- sentarse */
/** Pose sentada en un asiento { en: [x, y, z] (sobre el cojín), piso }. Si los pies no llegan al suelo (niños), cuelgan. */
export function sentada(p, a, { inclina = -0.11, giro = FRENTE, t = 0, abre = 1.25 } = {}) {
  const F = p.ficha; const e = p.grupo.scale.y; const c = cuerpoDe(p); const y = a.en[1] + c.muslo * 0.92; const [f, d] = [[Math.sin(giro), Math.cos(giro)], [Math.cos(giro), -Math.sin(giro)]]; const x = a.en[0] - f[0] * 0.05; const z = a.en[2] - f[1] * 0.05; const m0 = F.pierna[0] * e; const m1 = F.pierna[1] * e; const suelo = a.piso + c.tobillo; const cuelga = y - m1 * 0.97 > suelo; const lejos = cuelga ? m0 * 0.96 : m0 * 0.92; const yT = cuelga ? y - m1 * 0.95 : suelo; const h = c.cadera * abre;
  const mano = (s) => ({ loc: true, en: [s * F.cadera * 1.10, F.rMuslo[1] + 0.040, F.pierna[0] * 0.62], dedos: [-s * 0.25, -0.12, 1], palma: [0, -1, 0], codo: [s * 0.7, -0.5, -0.7], pose: 'apoyada' });
  return { pos: [x, y + 0.002 * Math.sin(t * 1.8), z], giro, inclina: inclina + 0.012 * Math.sin(t * 1.8), lado: 0, tuerce: 0, cabeza: [-inclina * 0.8, 0, 0], pies: [-1, 1].map((s) => [x + f[0] * lejos + d[0] * s * h, yT, z + f[1] * lejos + d[1] * s * h, giro + s * 0.08, cuelga ? 0.18 : 0]), piso: a.piso + 0.004, manoI: mano(1), manoD: mano(-1) };
}
/** De pie delante del asiento (k = 0) a sentada (k = 1): se inclina, baja y se echa atrás, con los pies plantados. */
function bajaAlAsiento(p, A, B, k) {
  const q = suave(lim(k / 0.92)); const atras = suave(lim((k - 0.02) / 0.80)); const dobla = Math.sin(Math.PI * lim(k / 0.95)) ** 1.2;
  return { ...B, pos: [mez(A.pos[0], B.pos[0], atras), mez(A.pos[1], B.pos[1], q ** 1.25), mez(A.pos[2], B.pos[2], atras)], pies: B.pies.map((b, i) => mezV(A.pies[i], b, suave(lim((k - 0.1) / 0.5)))), inclina: mez(A.inclina, B.inclina, q) + 0.50 * dobla, cabeza: [mez(A.cabeza[0], B.cabeza[0], q) - 0.22 * dobla, 0, 0], manoI: mezMano(A.manoI, B.manoI, suave(lim(k / 0.8))), manoD: mezMano(A.manoD, B.manoD, suave(lim(k / 0.8))) };
}
/** Quien va sentado en un vehículo que se mece: el tronco busca la vertical, la cabeza más todavía, y el asiento lo levanta en cada bache. */
const mecer = (r, m) => { if (!m) return r; const { cabeceo = 0, ladeo = 0, golpe = 0, vaiven = 0 } = m; r.pos = [r.pos[0], r.pos[1] + 0.012 * Math.max(0, golpe), r.pos[2]]; r.lado += 0.55 * ladeo - 0.05 * vaiven; r.inclina += 0.45 * cabeceo - 0.05 * golpe; r.cabeza = [r.cabeza[0] + 0.35 * cabeceo + 0.05 * golpe, r.cabeza[1], r.cabeza[2] + 0.35 * ladeo + 0.05 * vaiven]; return r; };
const vistaDe = (r, mira, cara) => ({ ...r, cabeza: [r.cabeza[0] + (mira?.[1] || 0), r.cabeza[1] + (mira?.[0] || 0), r.cabeza[2]], cara: cara || {} });

/* ---------- bicicleta */
const caderas = new WeakMap(); const caderaEn = (p, b) => { let m = caderas.get(b); if (!m) caderas.set(b, m = new WeakMap()); if (!m.has(p)) m.set(p, b.ajustar(p)); return m.get(p); };
const enPedal = (c, b, s) => { const { angulo, en } = b.pedal(-s); const i = inclinaPie(angulo); const q = pisaDe(c); return [en.x - q.delante * Math.cos(i) + q.alto * Math.sin(i), en.y + q.delante * Math.sin(i) + q.alto * Math.cos(i), en.z, FRENTE, i]; };
const enPuno = (p, b, s) => { const { en, eje } = b.puno(-s); return asirBarra(p, s, en, eje, { dedos: [1, -0.25, 0], palma: [-0.2, -1, 0], codo: [-0.55, -0.7, -s * 0.55] }); };
const lejosDe = (c, pos, inc, q, s) => hombroDe(c, pos, FRENTE, inc, s).distanceTo(aV3(q.en)) / c.brazo;
function poseBici(p, b, t, { saluda = 0 } = {}) {
  const c = cuerpoDe(p); const h = caderaEn(p, b); const f = b.estado.fase || 0; const pies = [-1, 1].map((s) => enPedal(c, b, s)); const manos = [-1, 1].map((s) => enPuno(p, b, s)); const pos = [h[0], h[1] + 0.003 * Math.cos(f * 2), h[2]];
  // se inclina lo justo para llegar al manillar con los codos un poco doblados
  let inc = b.medidas.echado; const mas = () => Math.max(...manos.map((q, i) => (i && saluda > 0.5 ? 0 : lejosDe(c, pos, inc, q, i ? 1 : -1)))); for (let i = 0; i < 60 && mas() > 0.955; i += 1) inc += 0.012; for (let i = 0; i < 30 && mas() < 0.74 && inc > -0.05; i += 1) inc -= 0.010;
  const r = { pos, giro: FRENTE, inclina: inc + 0.006 * Math.sin(t * 2.1), lado: 0.022 * Math.sin(f), tuerce: 0.025 * Math.sin(f), cabeza: [-inc * 0.75, -(b.estado.direccion || 0) * -0.5, -0.022 * Math.sin(f)], pies, rodillas: [[1, 0.35, 0.10], [1, 0.35, -0.10]], piso: 0.004, manoD: manos[0], manoI: manos[1] };
  if (saluda > 0) { const e = p.grupo.scale.y; const S = hombroDe(c, pos, FRENTE, inc, 1); const w = 0.10 * Math.sin(t * 8.5); r.manoI = mezMano(r.manoI, { en: [S.x + 0.10 * e, S.y + c.brazo * 0.60, S.z - c.brazo * (0.52 + w)], dedos: [0.1, 1, -w * 3], palma: [1, 0, -0.35], codo: [-0.3, -1, -0.6], pose: 'abierta' }, suave(saluda)); }
  r.alcance = mas(); return r;
}
/**
 * Ya montada y pedaleando. Antes, en el mismo fotograma: bici.poner({ avance, … }) y su sitio (bici.grupo.position).
 * saluda: 0 a 1, suelta la mano izquierda. mira: [giro, inclinación] de la cabeza en radianes (+ = a su izquierda, + = abajo).
 */
export function pedalear(p, bici, t, { cara = null, mira = null, saluda = 0 } = {}) { const r = poseBici(p, bici, t, { saluda }); posarEn(p, bici, vistaDe(r, mira, cara)); return r; }

/** Metros recorridos `x` segundos después de arrancar, acelerando durante T. */
export const arranque = (x, v, T = 2.6) => (x <= 0 ? 0 : x < T ? (v * x * x) / (2 * T) : v * (x - T / 2));
const FASE0 = -0.70; // al arrancar, el pedal derecho queda arriba y al frente: es el que empuja
/**
 * De pie a la izquierda de la bicicleta → pasa la pierna → pisa el pedal → arranca y sigue pedaleando. En la de paseo bajo la pierna pasa por el hueco; en las demás, por detrás.
 * Pone también la bicicleta: `via(metros)` → [x, z, giro] dice por dónde va, y `extra` son más opciones de bici.poner. velocidad en m/s; acelera: segundos en alcanzarla.
 * Devuelve { avance, montada (segundo en que ya va sentada), fin }.
 */
export function montarBici(p, bici, t, { t0 = 0, velocidad = 3.4, acelera = 2.6, via = null, extra = {}, cara = null, mira = null, saluda = 0 } = {}) {
  const c = cuerpoDe(p); const e = p.grupo.scale.y; const x = t - t0; const T = { pasa: bici.medidas.pasoLibre ? 1.0 : 1.25 }; T.pisa = T.pasa + 0.45; T.sube = T.pisa + 0.85; const avance = arranque(x - T.pisa, velocidad, acelera);
  const tumba = (bici.medidas.pasoLibre ? 0.07 : 0.20) * (1 - tramo(x, T.pasa * 0.55, T.pasa * 1.02)); bici.poner({ avance, fase0: FASE0, ladeo: tumba + 0.02 * Math.sin(x * 5) * tramo(x, T.pisa, T.pisa + 0.3) * (1 - tramo(x, T.sube, T.sube + 1.6)), ...extra }); if (via) { const [vx, vz, vg = 0] = via(avance); bici.grupo.position.x = vx; bici.grupo.position.z = vz; bici.grupo.rotation.y = vg; }
  const listo = { avance, montada: t0 + T.sube, fin: t0 + T.sube }; const R = poseBici(p, bici, t, { saluda }); if (x >= T.sube) { posarEn(p, bici, vistaDe(R, mira, cara)); return listo; }
  const { sillin, pasoLibre, trasera, tuboAlto } = bici.medidas; const xm = sillin[0] + 0.255 * (bici.medidas.R > 0.3 ? 0.7 : 0.25); /* en la infantil, más cerca del sillín: el manillar queda a la altura de los codos */ const lejos = 0.34 * (c.hombro[0] / 0.133); const chica = bici.medidas.R <= 0.3; const atras = (chica ? 0.20 : 0.34) * e / 0.593; /* espera un paso detrás del puño e inclinado hacia él: pegado, el antebrazo se le metía en el tronco */ const alto = p.alto * e; const y0 = alto - 0.014;
  const q1 = lim(x / T.pasa); const cruza = suave(lim((q1 - 0.28) / 0.66)); const apoyo = c.cadera * 0.95; const pD = 0.150; // dónde pisa a cada lado del cuadro
  // cadera
  const A = [xm - atras, y0, -lejos]; const Bq = [xm, Math.max(y0 - 0.012, 0), 0]; let pos = mezV(A, Bq, cruza); pos[1] += (pasoLibre ? 0.012 : 0.035) * Math.sin(Math.PI * q1); let inc = 0.10 + (chica ? 0.15 : 0.40) * (1 - cruza) + (pasoLibre ? 0.10 : 0.26) * Math.sin(Math.PI * q1); let lado = (pasoLibre ? 0.06 : 0.16) * Math.sin(Math.PI * lim(q1 / 0.9));
  // pie derecho: por el hueco o por detrás del sillín
  const sD = [xm - atras, c.tobillo, -lejos + apoyo]; const fD = [xm + 0.03, c.tobillo, pD]; const ruta = pasoLibre ? [sD, [xm + 0.02, 0.30 * e / 0.593, -lejos * 0.55], [xm + 0.09, Math.max(0.50, tuboAlto * 0.0 + 0.50), -0.02], [xm + 0.08, 0.33, pD * 0.95], fD] : [sD, [xm - 0.22, 0.45, -lejos * 0.95], [trasera[0] + 0.02, trasera[1] + 0.22, -0.08], [sillin[0] - 0.10, sillin[1] + 0.10, 0.24], [xm - 0.06, 0.42, pD + 0.09], fD];
  const cur = new THREE.CatmullRomCurve3(ruta.map((k) => V3(...k)), false, 'centripetal'); const qp = cur.getPoint(suave(lim(q1 / 0.94))); let pieD = [qp.x, qp.y, qp.z, FRENTE + 0.05, 0.55 * Math.sin(Math.PI * lim(q1 / 0.94))]; const plantaI = [xm - 0.01 - atras, c.tobillo, -lejos - apoyo * 0.2, FRENTE + 0.12, 0]; const plantaF = [xm - 0.01, c.tobillo, -pD, FRENTE + 0.12, 0];
  let pieI = plantaI; if (q1 >= 1) { const k = lim((x - T.pasa) / 0.40); pieI = mezV(plantaI, plantaF, suave(k)); pieI[1] += 0.03 * Math.sin(Math.PI * k); }
  let roD = [1, 0.3, 0.12 + (pasoLibre ? 0 : 0.9) * Math.sin(Math.PI * q1)]; let cab = [0.22 * Math.sin(Math.PI * lim(q1 * 1.1)), 0, 0];
  if (x > T.pasa) { const k = lim((x - T.pasa) / (T.pisa - T.pasa)); const ped = enPedal(c, bici, -1); const w = suave(k); pieD = mezV(fD.concat(FRENTE + 0.05, 0), ped, w); pieD[1] += 0.05 * Math.sin(Math.PI * k); pieD[2] += 0.035 * Math.sin(Math.PI * k); pos = [xm, Bq[1] - 0.010 * w, -0.035 * w]; inc = mez(0.10, 0.20, w); lado = -0.03 * w; cab = [0.12 * Math.sin(Math.PI * k), 0, 0]; }
  let s = 0; if (x > T.pisa) { // se levanta sobre el pedal derecho, suelta el suelo y cae en el sillín
    const k = lim((x - T.pisa) / (T.sube - T.pisa)); s = suave(k); pieD = R.pies[0]; pos = [mez(xm, R.pos[0], suave(lim((k - 0.22) / 0.78))), mez(Bq[1] - 0.010, R.pos[1], suave(lim(k / 0.74))) + 0.022 * Math.sin(Math.PI * k), mez(-0.035, 0, suave(k * 1.4))]; inc = mez(0.20, R.inclina, s) + 0.09 * Math.sin(Math.PI * k); lado = mez(-0.03, R.lado, s); cab = mezV([0, 0, 0], R.cabeza, s);
    const suelta = lim((k - 0.22) / 0.72); const w = suave(suelta); const suelo = [plantaF[0] - avance, plantaF[1], plantaF[2], plantaF[3], 0.45 * lim(k / 0.22) + 0.2 * Math.sin(Math.PI * suelta)]; suelo[1] += 0.055 * suave(lim(k / 0.22)) * (c.tobillo / 0.053) * 0.9; pieI = mezV(suelo, R.pies[1], w); pieI[2] -= 0.05 * Math.sin(Math.PI * suelta); }
  // la mano izquierda no suelta su puño; la derecha empieza en el centro del manillar y corre hasta el suyo
  const puI = enPuno(p, bici, 1); const manoI = { ...puI, codo: mezV(puI.codo, [-0.9, -0.5, -0.3], Math.sin(Math.PI * lim((x - 0.25) / 1.7))) }; /* al pasar la pierna, el codo no roza el cuerpo */ const fin = enPuno(p, bici, -1); const cen = bici.potencia(); const ini = asirBarra(p, -1, [cen.x - 0.004, cen.y, chica ? -0.16 : -0.17], [0, 0, 1], { dedos: [1, -0.25, 0], palma: [-0.2, -1, 0], codo: [-0.7, -0.5, 0.5] }); const manoD = mezMano(ini, fin, suave(lim((q1 - 0.52) / 0.40))); if (Array.isArray(manoD.pose)) manoD.pose = BARRA;
  posarEn(p, bici, vistaDe({ pos, giro: FRENTE, inclina: inc, lado, tuerce: mez(0, R.tuerce, s), cabeza: cab, pies: [pieD, pieI], rodillas: [roD, [1, 0.3, -0.12]], piso: 0.004, manoI, manoD }, mira && mezV([0, 0], mira, s), cara)); return listo;
}

/* ---------- autobús */
const SUELOS = new WeakMap();
/** Lo que se pisa, en medidas del autobús: calle o banqueta, piso bajo, escalón y tarima de atrás. */
function sueloDe(bus, acera) {
  let m = SUELOS.get(bus); if (!m) SUELOS.set(bus, m = new Map()); if (m.has(acera)) return m.get(acera);
  const { piso, tarima, escalon, largo, ancho } = bus.medidas; const w = ancho / 2 - 0.025; const losa = (x0, x1, z0, z1, y) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.1, z1 - z0)); o.position.set((x0 + x1) / 2, y - 0.05, (z0 + z1) / 2); o.updateMatrixWorld(true); return o; };
  const L = [losa(escalon[0], largo / 2 - 0.1, -w, w, piso), losa(escalon[1], escalon[0], -0.31, 0.31, (piso + tarima) / 2), losa(-largo / 2 + 0.1, escalon[1], -w, w, tarima)]; if (acera) L.push(losa(-14, 14, ancho / 2 + 0.06, 9, acera)); m.set(acera, L); return L;
}
const puertaEn = (bus, n) => { const p = bus.medidas.puertas[n]; if (!p) throw new Error(`autobús: puerta «${n}»: hay ${Object.keys(bus.medidas.puertas).join(', ')}`); return (p[0] + p[1]) / 2; };
/** Paradas desde el pasillo hasta quedar delante del asiento, mirando al frente. */
function lugares(p, a, g0) {
  const x = a.en[0] + sentadaDelante(p); const zs = a.en[2]; const s = Math.sign(zs) || 1; const gira = Math.abs(Math.sin(g0) - 1) > 0.5; const L = [[x, 0, g0]]; const alFinal = gira ? g0 + (s > 0 ? -Math.PI : Math.PI) : FRENTE + Math.round((g0 - FRENTE) / (2 * Math.PI)) * 2 * Math.PI; // de espaldas a la ventana al girar
  if (gira) L.push([x, zs * 0.12, mez(g0, alFinal, 0.55)]); const n = Math.max(1, Math.ceil((Math.abs(zs) - 0.05) / 0.48)); for (let i = 1; i <= n; i += 1) L.push([x, mez(gira ? zs * 0.12 : 0, zs, i / n), alFinal]); return L;
}
const sentadaDelante = (p) => p.ficha.pierna[0] * p.grupo.scale.y * 0.92 - 0.05;
const PASO = 0.50; const BAJA = 0.95;
/**
 * Desde la banqueta: camina, sube el escalón, va por el pasillo y se sienta. desde: [x, z] en medidas del autobús (z > 1.4 = banqueta). acera: su altura en metros (0 = calle).
 * asiento: nombre de bus.asientos («der1_ventana», «fondo3»…). Las puertas las abre quien llama: bus.poner({ puertaDelante: 1 }).
 * Devuelve { fin (ya sentada), dentro (segundo en que cruza la puerta), sentada, golpes }.
 */
export function subirAutobus(p, bus, t, { t0 = 0, puerta = 'delante', asiento = 'der1_pasillo', desde = null, acera = 0.16, ritmo = 'normal', cara = null, mira = null } = {}) {
  const a = bus.asiento(asiento); const xd = puertaEn(bus, puerta); const x = a.en[0] + sentadaDelante(p); const s = Math.sign(x - xd) || -1; const de = desde || [xd + 0.25, 2.7]; const orden = { de, por: [[xd, 1.30], [xd, 0.62], [xd + s * 0.30, 0.12], [xd + s * 0.75, 0]], a: [x, 0], t0, ritmo, suelo: sueloDe(bus, acera), piso: 0 };
  if (Math.abs(x - xd) < 0.95) orden.por = [[xd, 1.30], [xd, 0.62], [mez(xd, x, 0.5), 0.14]]; const w = andar(p, t, orden); const L = lugares(p, a, s * FRENTE); const fin = w.fin + (L.length - 1) * PASO + BAJA; const r = llegar(p, a, L, t - w.fin, w, t);
  posarEn(p, bus, vistaDe(r, mira, cara)); return { fin, dentro: t0 + (w.fin - t0) * lim(1.5 / (1.5 + Math.abs(x - xd))), sentada: t >= fin, golpes: w.golpes };
}
/** x: segundos desde que llegó al pasillo junto a su asiento. */
function llegar(p, a, L, x, w, t) {
  if (x <= 0) return w; const S = sentada(p, a, { t }); const P = L.map(([lx, lz, g]) => quieta(p, [lx, lz], g, a.piso)); const n = P.length - 1; const i = Math.floor(x / PASO); if (i < n) return pasito(P[i], P[i + 1], x / PASO - i);
  const giro = P[n].giro; S.giro = giro; S.pies.forEach((q) => { q[3] += giro - FRENTE; }); const k = (x - n * PASO) / BAJA; return k < 1 ? bajaAlAsiento(p, P[n], S, k) : S;
}
/** Se levanta, sale al pasillo, camina a la puerta y baja a la banqueta. Es subirAutobus al revés. Devuelve { fin, fuera }. */
export function bajarAutobus(p, bus, t, { t0 = 0, puerta = 'medio', asiento = 'der1_pasillo', hasta = null, acera = 0.16, ritmo = 'normal', cara = null, mira = null } = {}) {
  const a = bus.asiento(asiento); const xd = puertaEn(bus, puerta); const x = a.en[0] + sentadaDelante(p); const s = Math.sign(xd - x) || 1; const L = lugares(p, a, s * FRENTE).map((q, i, l) => (l[0][2] === FRENTE || i ? q : q)); const n = L.length - 1; const sale = t0 + n * PASO + BAJA; const fin = hasta || [xd - 0.3, 2.8];
  const orden = { de: [x, 0], por: Math.abs(x - xd) < 0.95 ? [[mez(x, xd, 0.6), 0.14], [xd, 0.62], [xd, 1.30]] : [[xd - s * 0.75, 0], [xd - s * 0.30, 0.12], [xd, 0.62], [xd, 1.30]], a: fin, t0: sale, ritmo, suelo: sueloDe(bus, acera), piso: 0 }; const w = andar(p, t, orden); const r = t < sale ? llegar(p, a, L, sale - t, w, t) : w;
  posarEn(p, bus, vistaDe(r, mira, cara)); return { fin: w.fin, fuera: t >= w.fin, golpes: w.golpes };
}
/** Sentada como pasajera. */
/** Sentada hacia atrás, con una mano en cada palanca del brazo excavador: máquina.poner({ asiento: 1 }). */
export function operarBrazo(p, maquina, t, { cara = null, mira = null } = {}) {
  const o = maquina.operador; const r = sentada(p, o, { t, giro: FRENTE + Math.PI, inclina: 0.04, abre: 1.3 }); const c = cuerpoDe(p); const giro = (maquina.estado.brazo?.giro || 0) * 0.5;
  const manos = [-1, 1].map((s) => { const q = o.palancas.find((x) => x.lado === s); return asirBarra(p, s, q.en, [0, 1, 0], { dedos: [-0.6, 0, s * 0.8], palma: [-0.3, 0, s], codo: [0.5, -1, s * 0.5] }); });
  const mas = () => Math.max(...manos.map((q, i) => hombroDe(c, r.pos, r.giro, r.inclina, i ? 1 : -1).distanceTo(aV3(q.en)) / c.brazo)); for (let i = 0; i < 40 && mas() > 0.96; i += 1) r.inclina += 0.012; r.cabeza = [-r.inclina * 0.8, giro, 0]; r.manoD = manos[0]; r.manoI = manos[1]; r.alcance = mas(); posarEn(p, maquina, vistaDe(r, mira, cara)); return r;
}
export function viajarSentado(p, bus, t, { asiento = 'der1_ventana', cara = null, mira = null } = {}) { const v = bus.estado.vaiven || 0; const r = sentada(p, bus.asiento(asiento), { t }); r.lado = -0.03 * v; mecer(r, bus.estado.mece); posarEn(p, bus, vistaDe(r, mira, cara)); return r; }
/** De pie en el pasillo, agarrada de un poste (índice de bus.postes) y mirando a la ventana de ese lado. */
export function viajarDePie(p, bus, t, { poste = 1, cara = null, mira = null } = {}) {
  const q = bus.postes[poste]; const c = cuerpoDe(p); const e = p.grupo.scale.y; const s = Math.sign(q.z); const giro = s > 0 ? 0 : Math.PI; const der = [-Math.cos(giro), Math.sin(giro)]; const lejos = c.brazo * 0.62; const x = q.x - der[0] * (c.hombro[0] + 0.05); const z = q.z - s * lejos; const r = quieta(p, [x, z], giro, q.piso); const v = bus.estado.vaiven || 0; r.pies = [-1, 1].map((l) => { const h = 0.17 * e; return [x + Math.cos(giro) * l * h, q.piso + c.tobillo, z - Math.sin(giro) * l * h, giro + l * 0.18, 0]; }); r.pos[1] -= 0.012; r.lado = 0.035 * v; r.inclina = 0.02 + 0.006 * Math.sin(t * 1.8);
  r.manoD = asirBarra(p, -1, [q.x, r.pos[1] + c.hombro[1] - 0.03, q.z], [0, 1, 0], { dedos: [0, 0, s], palma: [der[0], 0, der[1]], codo: [der[0] * 0.8, -1, 0] }); posarEn(p, bus, vistaDe(r, mira, cara)); return r;
}
/** Al volante: las manos van a los lados del aro y lo siguen al girar. */
export function conducir(p, bus, t, { cara = null, mira = null } = {}) {
  const { en, r: radio, eje } = bus.chofer.volante; const c = cuerpoDe(p); const r = sentada(p, bus.chofer, { t, inclina: 0.02, abre: 1.6 }); mecer(r, bus.estado.mece); const inc0 = r.inclina - 0.02; const d = (bus.estado.direccion || 0) * 1.4; const N = aV3(eje); const f = V3(1, 0, 0); f.addScaledVector(N, -f.dot(N)).normalize(); const l = f.clone().cross(N).normalize(); // l: su derecha
  const manos = [-1, 1].map((s) => { const a = -s * 1.45 - d * 0.6; const rad = f.clone().multiplyScalar(Math.cos(a)).addScaledVector(l, Math.sin(a)); const pt = aV3(en).addScaledVector(rad, radio); return asirBarra(p, s, pt, N.clone().cross(rad), { dedos: [0.75 * 1, 0.1, 0].map((x, i) => x + rad.getComponent(i) * 0.9), palma: N.clone().negate(), codo: [-0.4, -1, -s * 0.5] }); });
  const mas = () => Math.max(...manos.map((q, i) => lejosDe(c, r.pos, r.inclina, q, i ? 1 : -1))); for (let i = 0; i < 40 && mas() > 0.96; i += 1) r.inclina += 0.012; r.cabeza = bus.estado.mece ? [r.cabeza[0] + 0.016 - (r.inclina - inc0) * 0.8, d * 0.5, r.cabeza[2]] : [-r.inclina * 0.8, d * 0.5, 0]; r.manoD = manos[0]; r.manoI = manos[1]; r.alcance = mas(); posarEn(p, bus, vistaDe(r, mira, cara)); return r;
}
