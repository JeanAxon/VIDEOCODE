// Física de los objetos: caer, lanzar, rodar, deslizarse, chocar, empujar, resorte, péndulo, flotar y gas. En metros y con 9,8 m/s cada segundo.
// Cada llamada devuelve { grupo, poner(t, cuando), golpes }: el grupo se mete con pieza() y poner() va dentro del plano.
//   const jarra = pieza(caer(crearVasija(), { de: [0, 1, 0] }));   …   jarra.poner(t, { golpe: at(2, 'suelo') })
// cuando: { desde: segundo en que se suelta } o { golpe: segundo del primer choque } · lento: .3 = cámara lenta a propósito.
// El mismo segundo da siempre la misma imagen: todo sale de fórmulas o de pasos fijos, nunca del fotograma anterior.
// La pieza debe tener el origen en su base (como todas las del catálogo) y estar sin mover.
import * as T from 'three';
import { fisica } from './materiales.js';
import { lamina } from './efectos.js';

export const G = 9.8;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const az = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
/** Freno del aire de lo ligero y ancho: la velocidad de la que no pasan (m/s). */
export const AIRE = { pluma: .45, papel: .8, hoja: 1 };
const GOLPES = (globalThis.GOLPES_FISICA ??= new Map()); // para los sonidos: `revisar` los lista
let cuenta = 0;

/** Algo que se ve en el aire o bajando a propósito (un pájaro, una nube, un globo): `revisar` no lo mira. */
export const aposta = (obj) => { (obj.marco || obj.grupo || obj).userData.aposta = true; return obj; };

/* ---------- la pieza */
function medir(obj, { material, masa, relleno = .5 } = {}) {
  const o = obj.marco || obj.grupo || obj; o.updateMatrixWorld(true);
  const caja = new T.Box3().setFromObject(o), tam = caja.getSize(V()); let malla = null; o.traverse((m) => { if (!malla && m.isMesh) malla = m; });
  const mat = malla && [malla.material].flat()[0], nombre = material || mat?.userData.material || 'madera', f = fisica(nombre);
  return { o, mat, nombre, f, alto: tam.y || .1, medio: [tam.x / 2, tam.z / 2], masa: masa ?? f.densidad * Math.max(1e-6, tam.x * tam.y * tam.z) * relleno };
}
/** Semiancho de la pieza en una dirección del suelo [dx, dz]. */
const ancho = (q, [dx, dz]) => Math.abs(dx) * q.medio[0] + Math.abs(dz) * q.medio[1];

/* ---------- trayectoria: tramos de aceleración constante */
function en(tramos, u) {
  let s = tramos[0]; for (const x of tramos) if (x.t <= u) s = x;
  const k = Math.max(0, Math.min(u - s.t, s.dura ?? Infinity)), pos = [0, 1, 2].map((i) => s.p[i] + s.v[i] * k + s.a[i] * k * k / 2), vel = [0, 1, 2].map((i) => (u - s.t > (s.dura ?? Infinity) ? 0 : s.v[i] + s.a[i] * k));
  return { pos, vel };
}
/** Primer instante en (0, max] en que p + v·τ + a·τ²/2 cruza `meta` en el sentido `s`. */
function cruza(p, v, a, meta, s, max) {
  if ((p - meta) * s >= 0 && v * s > 0) return 0;
  const A = a / 2, c = p - meta;
  const r = Math.abs(A) < 1e-9 ? (Math.abs(v) < 1e-9 ? [] : [-c / v]) : (() => { const d = v * v - 4 * A * c; return d < 0 ? [] : [(-v - Math.sqrt(d)) / (2 * A), (-v + Math.sqrt(d)) / (2 * A)]; })();
  const ok = r.filter((x) => x > 1e-6 && x <= max && (v + a * x) * s > 0); return ok.length ? Math.min(...ok) : null;
}
/**
 * Camino de un cuerpo suelto: vuela, choca con el piso y las paredes según su material, y acaba deslizando o rodando hasta parar.
 * p, v: posición de la base y velocidad. paredes: [{ x: 1.5 }, { z: -1 }]. crr: resistencia al rodar (null: desliza).
 */
export function camino({ p, v = [0, 0, 0], piso = 0, f, paredes = [], medio = [0, 0], crr = null, roce = null, romper = true }) {
  const tramos = [], golpes = []; let t = 0, pos = [...p], vel = [...v], suelo = pos[1] <= piso + 1e-4 && vel[1] <= 0, roto = null, aplasta = null;
  const muros = paredes.map((w) => { const i = w.x !== undefined ? 0 : 2, m = w.x ?? w.z, s = m >= pos[i] ? 1 : -1; return { i, s, meta: m - s * medio[i ? 1 : 0] }; });
  for (let n = 0; n < 60; n++) {
    const h = Math.hypot(vel[0], vel[2]), mu = crr ?? roce ?? f.friccion;
    let a, dura, fin = null;
    if (suelo) {
      pos[1] = piso; vel[1] = 0;
      if (h < .02) { tramos.push({ t, p: [...pos], v: [0, 0, 0], a: [0, 0, 0] }); break; }
      a = [-vel[0] / h * mu * G, 0, -vel[2] / h * mu * G]; dura = h / (mu * G);
    } else {
      a = [0, -G, 0]; dura = (vel[1] + Math.sqrt(Math.max(0, vel[1] * vel[1] + 2 * G * (pos[1] - piso)))) / G; fin = 'piso';
    }
    for (const w of muros) { const x = cruza(pos[w.i], vel[w.i], a[w.i], w.meta, w.s, dura); if (x !== null) { dura = x; fin = w; } }
    tramos.push({ t, p: [...pos], v: [...vel], a, dura, suelo });
    pos = pos.map((q, i) => q + vel[i] * dura + a[i] * dura * dura / 2); vel = vel.map((q, i) => q + a[i] * dura); t += dura;
    if (fin === null) { vel = [0, 0, 0]; continue; }
    if (fin !== 'piso') { // pared
      const va = Math.abs(vel[fin.i]); pos[fin.i] = fin.meta;
      if (va > .5) golpes.push({ u: t, v: va, contra: 'la pared' });
      if (romper && f.choca === 'rompe' && va >= f.rompeA) { roto = { u: t, pos: [...pos], v: [...vel] }; tramos.push({ t, p: [...pos], v: [0, 0, 0], a: [0, 0, 0] }); break; }
      vel[fin.i] = -fin.s * va * f.rebote; continue;
    }
    pos[1] = piso; const vn = -vel[1];
    if (vn > .5) golpes.push({ u: t, v: vn, contra: 'el piso' });
    if (romper && f.choca === 'rompe' && vn >= f.rompeA) { roto = { u: t, pos: [...pos], v: [...vel] }; tramos.push({ t, p: [...pos], v: [0, 0, 0], a: [0, 0, 0] }); break; }
    if (f.choca === 'aplasta') { aplasta = { u: t, k: cl(vn * .09, 0, .5) }; tramos.push({ t, p: [...pos], v: [0, 0, 0], a: [0, 0, 0] }); break; }
    const h2 = Math.hypot(vel[0], vel[2]), pierde = crr === null ? Math.min(h2, f.friccion * (1 + f.rebote) * vn) : 0, k = h2 ? (h2 - pierde) / h2 : 0;
    vel = [vel[0] * k, vn * f.rebote, vel[2] * k];
    if (vel[1] < (f.choca === 'queda' ? .7 : .45)) { vel[1] = 0; suelo = true; }
  }
  return { tramos, golpes, roto, aplasta, para: tramos.at(-1).t };
}

/* ---------- lo común: cuándo empieza, golpes para el sonido y trozos */
function cuerpo(grupo, movidos, golpes, poner, { nombre, material, desde = 0, primero = golpes[0]?.u ?? 0, ...resto } = {}) {
  const id = ++cuenta; grupo.userData.movidos = movidos; for (const o of movidos) o.userData.fisica = { nombre };
  const r = { grupo, golpes: [], para: resto.para, poner(t, { desde: d = desde, golpe, lento = 1 } = {}) {
    const ini = golpe === undefined ? d : golpe - primero / lento;
    r.golpes = golpes.map((g) => ({ t: ini + g.u / lento, v: g.v, fuerza: cl(g.v / 5), material, que: g.contra }));
    r.golpes.forEach((g, i) => GOLPES.set(`${id}.${i}`, { ...g, nombre }));
    poner((t - ini) * lento, t); return r;
  } };
  r.poner(desde); return r;
}
/** Trozos de una pieza rota: salen del golpe con el mismo material y quedan en el piso. */
function trozos(grupo, q, roto, piso, semilla) {
  const n = 16, f = { ...q.f, choca: 'queda', rebote: .18 }, lado = Math.max(.015, Math.cbrt(q.alto * q.medio[0] * q.medio[1] * 4) * .3);
  const l = Array.from({ length: n }, (_, i) => {
    const r = lado * (.35 + .65 * az(i, semilla) ** 1.5), geo = new T.IcosahedronGeometry(r, 0), P = geo.attributes.position;
    for (let k = 0; k < P.count; k++) { const h = .65 + .7 * az(Math.round(P.getX(k) * 977 + P.getY(k) * 613 + P.getZ(k) * 331), i); P.setXYZ(k, P.getX(k) * h, P.getY(k) * h * .45, P.getZ(k) * h); }
    geo.computeVertexNormals(); const o = new T.Mesh(geo, q.mat); o.castShadow = o.receiveShadow = true; grupo.add(o);
    const w = az(i, semilla + 1) * Math.PI * 2, d = Math.sqrt(az(i, semilla + 2)), vv = (.25 + .2 * Math.abs(roto.v[1])) * (.3 + az(i, semilla + 3));
    const p = [roto.pos[0] + Math.cos(w) * d * q.medio[0], piso + r * .3 + az(i, semilla + 4) * q.alto * .5, roto.pos[2] + Math.sin(w) * d * q.medio[1]];
    const v = [roto.v[0] * .5 + Math.cos(w) * vv, .3 + az(i, semilla + 5) * vv, roto.v[2] * .5 + Math.sin(w) * vv];
    return { o, c: camino({ p, v, piso: piso + r * .28, f, romper: false }) };
  });
  return (u) => l.forEach(({ o, c }, i) => {
    o.visible = u >= 0; if (u < 0) return; const { pos } = en(c.tramos, u), vuela = Math.min(u, c.tramos.find((x) => x.suelo || !x.dura)?.t ?? c.para);
    o.position.set(...pos); o.rotation.set(vuela * (4 + 9 * az(i, 7)), az(i, 8) * 6.28, vuela * (3 + 7 * az(i, 9)));
    if (u >= (c.tramos.find((x) => x.suelo || !x.dura)?.t ?? c.para)) o.rotation.set(0, az(i, 8) * 6.28, 0);
  });
}
/** Pone la pieza según su camino: gira en el aire, rueda, se aplasta o se rompe. */
function suelto(obj, o, opciones) {
  const q = medir(obj, o), { piso = 0, rueda = false, vueltas = 0, semilla = 1, paredes = [] } = o;
  const radio = o.radio ?? q.alto / 2, crr = rueda ? (q.f.choca === 'aplasta' ? .3 : o.crr ?? .06) : null;
  const c = camino({ ...opciones(q), piso, f: q.f, paredes, medio: q.medio, crr }), grupo = new T.Group(), base = q.o.scale.clone(), giro0 = q.o.quaternion.clone(); grupo.add(q.o);
  const romper = c.roto && trozos(grupo, q, c.roto, piso, semilla);
  // camino recorrido por el suelo y por el aire: de ahí sale cuánto ha girado al rodar
  const rodado = (u) => { let x = 0, z = 0; for (const s of c.tramos) { if (s.t > u) break; const k = Math.max(0, Math.min(u - s.t, s.dura ?? 0)); x += s.v[0] * k + s.a[0] * k * k / 2; z += s.v[2] * k + s.a[2] * k * k / 2; } return [x, z]; };
  const vuelo1 = c.golpes[0]?.u || 0;
  return { q, c, grupo, poner(u) {
    const v = Math.max(0, u), { pos } = en(c.tramos, v); q.o.visible = !(c.roto && u >= c.roto.u); q.o.quaternion.copy(giro0); q.o.scale.copy(base); q.o.position.set(...pos);
    if (vueltas && vuelo1 && v < vuelo1) { const a = v / vuelo1 * vueltas * Math.PI * 2, centro = V(0, q.alto / 2, 0), R = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), a); q.o.quaternion.premultiply(R); q.o.position.add(centro).sub(centro.clone().applyQuaternion(R)); }
    if (rueda) { const [x, z] = rodado(v), d = Math.hypot(x, z); if (d > 1e-5) { const R = new T.Quaternion(); // suma de giros por tramo: vale también tras rebotar en una pared
      let resto = V(0, 0, 0); for (const s of c.tramos) { if (s.t > v) break; const k = Math.max(0, Math.min(v - s.t, s.dura ?? 0)); resto.set(s.v[0] * k + s.a[0] * k * k / 2, 0, s.v[2] * k + s.a[2] * k * k / 2); const l = resto.length(); if (l > 1e-6) R.premultiply(new T.Quaternion().setFromAxisAngle(V(resto.z / l, 0, -resto.x / l), l / radio)); }
      const centro = V(0, radio, 0); q.o.quaternion.premultiply(R); q.o.position.add(centro).sub(centro.clone().applyQuaternion(R)); } }
    if (c.aplasta && u >= c.aplasta.u) { const k = c.aplasta.k * (1 - Math.exp(-(u - c.aplasta.u) / .045)); q.o.scale.set(base.x / Math.sqrt(1 - k), base.y * (1 - k), base.z / Math.sqrt(1 - k)); }
    romper?.(c.roto ? u - c.roto.u : -1);
  } };
}

/**
 * Se suelta y cae hasta `piso` (el suelo o lo alto de una mesa). de: dónde está su base. aire: 'pluma' | 'papel' | 'hoja' cae despacio y se mece.
 * material: cómo choca (el de la pieza si es de materiales.js). vueltas: giros enteros antes de tocar. paredes, semilla.
 */
export function caer(obj, o = {}) {
  const { de = [0, 1, 0], piso = 0, aire = null, nombre = 'lo que cae', desde = 0 } = o;
  if (!aire) { const s = suelto(obj, o, () => ({ p: de })); return cuerpo(s.grupo, [s.q.o], s.c.golpes, s.poner, { nombre, material: s.q.nombre, desde, para: s.c.para }); }
  const q = medir(obj, o), vt = AIRE[aire] ?? aire, H = de[1] - piso, k = G * H / (vt * vt), Tc = k > 30 ? H / vt + vt * Math.LN2 / G : vt / G * Math.acosh(Math.exp(k)), grupo = new T.Group(), giro0 = q.o.quaternion.clone(); grupo.add(q.o); q.o.userData.medio = 'aire';
  const poner = (u) => {
    const v = cl(u, 0, Tc), baja = vt * vt / G * Math.log(Math.cosh(Math.min(30, G * v / vt))) + (G * v / vt > 30 ? vt * (v - 30 * vt / G) : 0), mece = cl((Tc - v) / .5) * cl(v / .4), w = v * 3.4;
    q.o.position.set(de[0] + Math.sin(w) * .13 * mece, Math.max(piso, de[1] - baja), de[2] + Math.sin(w * .7 + 1) * .05 * mece); q.o.quaternion.copy(giro0).premultiply(new T.Quaternion().setFromEuler(new T.Euler(Math.sin(w * .8) * .25 * mece, 0, Math.cos(w) * .5 * mece)));
  };
  return cuerpo(grupo, [q.o], [{ u: Tc, v: vt, contra: 'el piso' }], poner, { nombre, material: q.nombre, desde, para: Tc });
}
/**
 * Sale disparado desde `de`: hacia el punto `a` subiendo `alto` metros sobre `de`, o con velocidad `v` [x, y, z] en m/s. rueda: true = al caer rueda.
 */
export function lanzar(obj, o = {}) {
  const { de = [0, 1, 0], a, alto = .4, piso = 0, nombre = 'lo lanzado', desde = 0 } = o;
  let v = o.v;
  if (!v) { const sube = Math.sqrt(2 * G * alto), T1 = sube / G + Math.sqrt(2 * Math.max(.001, de[1] + alto - a[1]) / G); v = [(a[0] - de[0]) / T1, sube, (a[2] - de[2]) / T1]; }
  const s = suelto(obj, o, () => ({ p: de, v }));
  return cuerpo(s.grupo, [s.q.o], s.c.golpes, s.poner, { nombre, material: s.q.nombre, desde, para: s.c.para });
}
const porElSuelo = (obj, o, rueda, nombre) => {
  const { de = [0, 0, 0], hacia = [1, 0], v = 2, piso = de[1], desde = 0, sobre } = o, l = Math.hypot(...hacia) || 1;
  const s = suelto(obj, { ...o, piso, rueda }, (q) => ({ p: [de[0], piso, de[2]], v: [hacia[0] / l * v, 0, hacia[1] / l * v], roce: sobre ? Math.sqrt(q.f.friccion * fisica(sobre).friccion) : null }));
  return cuerpo(s.grupo, [s.q.o], s.c.golpes, s.poner, { nombre: o.nombre || nombre, material: s.q.nombre, desde, para: s.c.para });
};
/** Rueda por el suelo desde `de` hacia [dx, dz] a `v` m/s hasta parar. radio: el de la bola o el rollo (media altura). paredes: rebota. */
export const rodar = (obj, o = {}) => porElSuelo(obj, o, true, 'lo que rueda');
/** Se desliza y frena por el roce. sobre: material del suelo. */
export const deslizar = (obj, o = {}) => porElSuelo(obj, o, false, 'lo que se desliza');

/* ---------- dos cuerpos */
const esPersona = (x) => Boolean(x.brazos);
/** Una pieza que desliza desde su sitio con velocidad v (m/s) por el suelo a partir del segundo relativo u0. A una persona solo se le suma el desplazamiento. */
function deslizante(q, sitio, v, u0, mu) {
  const h = Math.hypot(v[0], v[1]), dura = h / (mu * G) || 0;
  return (u) => { const k = cl(u - u0, 0, dura), d = h ? [v[0] / h * (h * k - mu * G * k * k / 2), v[1] / h * (h * k - mu * G * k * k / 2)] : [0, 0]; q.o.position.set(sitio[0] + d[0], sitio[1], sitio[2] + d[1]); };
}
/**
 * `a` llega deslizando desde `de` a `v` m/s y choca con `b`, quieto en `en`: se reparten la velocidad según sus masas (masa, en kg, o por material).
 * masaA, masaB, materialA, materialB, sobre (material del suelo).
 */
export function chocar(a, b, { de = [-1, 0, 0], en: sitio = [0, 0, 0], v = 2.5, sobre, masaA, masaB, materialA, materialB, desde = 0, nombre = 'lo que choca' } = {}) {
  const A = medir(a, { masa: masaA, material: materialA }), B = medir(b, { masa: masaB, material: materialB }), dx = sitio[0] - de[0], dz = sitio[2] - de[2], D = Math.hypot(dx, dz) || 1, dir = [dx / D, dz / D];
  const muDe = (q) => (sobre ? Math.sqrt(q.f.friccion * fisica(sobre).friccion) : q.f.friccion), muA = muDe(A), muB = muDe(B), d = Math.max(0, D - ancho(A, dir) - ancho(B, dir)), v2 = v * v - 2 * muA * G * d;
  if (v2 <= 0) throw new Error(`chocar: con v = ${v} no llega (se para ${(d - v * v / (2 * muA * G)).toFixed(2)} m antes). Sube v a más de ${Math.sqrt(2 * muA * G * d).toFixed(1)}.`);
  const vi = Math.sqrt(v2), tc = (v - vi) / (muA * G), e = Math.min(A.f.rebote, B.f.rebote), m1 = A.masa, m2 = B.masa, u1 = (m1 - e * m2) / (m1 + m2) * vi, u2 = m1 * (1 + e) / (m1 + m2) * vi;
  const punto = [de[0] + dir[0] * d, de[1], de[2] + dir[1] * d], antes = deslizante(A, de, [dir[0] * v, dir[1] * v], 0, muA);
  const luegoA = deslizante(A, punto, [dir[0] * u1, dir[1] * u1], tc, muA), luegoB = deslizante(B, sitio, [dir[0] * u2, dir[1] * u2], tc, muB), grupo = new T.Group(); grupo.add(A.o, B.o);
  return cuerpo(grupo, [A.o, B.o], [{ u: tc, v: vi, contra: 'otro objeto' }], (u) => { if (u < tc) antes(u); else luegoA(u); luegoB(u); }, { nombre, material: A.nombre, desde, para: tc + Math.max(Math.abs(u1) / (muA * G), u2 / (muB * G)) });
}
/**
 * Un empujón entre `a` y `b` (acción y reacción): los dos salen en sentidos contrarios, y el más pesado menos. impulso en N·s (masa × m/s).
 * a puede ser una persona: la empuja con las manos (cosa.poner(t, …) y después empujon(persona, t, cosa)) y se queda firme,
 * porque sus pies agarran. resbala: true (hielo, en el aire): sale hacia atrás (masaA, por defecto 70 kg).
 */
export function empujar(a, b, { deA, deB = [0, 0, 0], hacia, impulso = 60, masaA, masaB, materialA, materialB, sobre = 'madera', resbala = false, dura = .25, desde = 0, nombre = 'lo empujado' } = {}) {
  const persona = esPersona(a), B = medir(b, { masa: masaB, material: materialB }), A = persona ? { o: a.marco, masa: masaA ?? 70, f: fisica('goma') } : medir(a, { masa: masaA, material: materialA });
  const sitioA = persona ? [0, 0, 0] : deA || [deB[0] - .6, deB[1], deB[2]], l = hacia ? Math.hypot(...hacia) : 0;
  const dir = l ? [hacia[0] / l, hacia[1] / l] : (() => { const x = deB[0] - (deA?.[0] ?? deB[0] - 1), z = deB[2] - (deA?.[2] ?? deB[2]), n = Math.hypot(x, z) || 1; return [x / n, z / n]; })();
  const mu = (q) => Math.sqrt(q.f.friccion * fisica(sobre).friccion), va = -impulso / A.masa, vb = impulso / B.masa;
  const firme = persona && !resbala, pa = firme ? () => {} : deslizante(A, sitioA, [dir[0] * va, dir[1] * va], 0, mu(A)), grupo = new T.Group(); grupo.add(B.o); if (!persona) grupo.add(A.o);
  // con una persona el objeto arranca pegado a las manos durante `dura` s y luego sigue solo
  const Te = persona ? dura : 0, lleva = vb * Te / 2, suelto = deslizante(B, [deB[0] + dir[0] * lleva, deB[1], deB[2] + dir[1] * lleva], [dir[0] * vb, dir[1] * vb], Te, mu(B));
  const pb = (u) => { if (u >= Te) return suelto(u); const d = u > 0 ? vb * u * u / (2 * Te) : 0; B.o.position.set(deB[0] + dir[0] * d, deB[1], deB[2] + dir[1] * d); };
  let ahora = 0;
  const r = cuerpo(grupo, persona ? [B.o] : [A.o, B.o], [{ u: 0, v: Math.abs(vb), contra: 'el empujón' }], (u) => { ahora = u; pa(u); pb(u); }, { nombre, material: B.nombre, desde, para: Te + Math.max(Math.abs(va), vb) / (.3 * G) });
  /** Dónde está la cara que se empuja, para las manos de la persona (empujon). */
  r.contacto = () => { const d = Te ? vb * cl(ahora, 0, Te) ** 2 / (2 * Te) : 0, h = ancho(B, dir); return { u: ahora, dura: Te, dir, avance: d, cara: [deB[0] + dir[0] * (d - h), deB[1], deB[2] + dir[1] * (d - h)], alto: Math.min(1.05, B.alto * .85), obj: B.o, nombre, atras: persona && resbala ? [a.marco.position.x, a.marco.position.z] : [0, 0] }; };
  return r;
}

/* ---------- resorte y péndulo */
const hilo = (mat, r) => { const g = new T.CylinderGeometry(r, r, 1, 8).translate(0, -.5, 0), o = new T.Mesh(g, mat); o.castShadow = true; return o; };
const METAL = () => new T.MeshStandardMaterial({ color: '#9aa1a8', metalness: .7, roughness: .35 });
/**
 * Cuelga de un resorte en `ancla` y oscila, cada vez menos. largo: resorte en reposo; estira: cuánto se baja antes de soltar.
 * periodo: segundos de cada vaivén (lo pesado, más lento) · amortigua: cuánto frena.
 */
export function resorte(obj, { ancla = [0, 1.5, 0], largo = .5, estira = .2, periodo, amortigua = .9, vueltas = 11, radio = .045, desde = 0, nombre = 'lo del resorte', ...o } = {}) {
  const q = medir(obj, o), P = periodo ?? cl(.45 * Math.cbrt(q.masa), .5, 1.6), w = 2 * Math.PI / P, grupo = new T.Group();
  const pts = Array.from({ length: vueltas * 16 + 1 }, (_, i) => { const a = i / 16 * Math.PI * 2; return V(Math.cos(a) * radio, -i / (vueltas * 16), Math.sin(a) * radio); });
  const espiral = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), vueltas * 16, .006, 6), METAL()); espiral.castShadow = true; espiral.position.set(...ancla); grupo.add(espiral, q.o); q.o.userData.medio = 'colgado';
  const poner = (u) => { const v = Math.max(0, u), L = largo + estira * Math.exp(-amortigua * v) * (Math.cos(w * v) + amortigua / w * Math.sin(w * v)); espiral.scale.set(1, L, 1); q.o.position.set(ancla[0], ancla[1] - L - q.alto, ancla[2]); };
  return cuerpo(grupo, [q.o], [], poner, { nombre, material: q.nombre, desde, para: 4 / amortigua });
}
/** Ángulo de un péndulo a pasos fijos de 1/240 s (vale para ángulos grandes). */
export function oscilacion(largo, a0, amortigua = .12) {
  const h = 1 / 240, l = [[a0, 0]];
  return (u) => { const k = Math.max(0, u) / h, n = Math.floor(k); while (l.length <= n + 1) { let [a, v] = l.at(-1); v += (-G / largo * Math.sin(a) - amortigua * v) * h; a += v * h; l.push([a, v]); } return l[n][0] + (l[n + 1][0] - l[n][0]) * (k - n); };
}
/** Cuelga de `punto` con una cuerda de `largo` metros y se mece desde `angulo` grados. plano: 'x' (de lado a lado) o 'z' (hacia la cámara). */
export function pendulo(obj, { punto = [0, 1.6, 0], largo = .8, angulo = 40, amortigua = .12, plano = 'x', desde = 0, nombre = 'el péndulo', ...o } = {}) {
  const q = medir(obj, o), ang = oscilacion(largo + q.alto / 2, angulo * Math.PI / 180, amortigua), grupo = new T.Group(), cuerda = hilo(new T.MeshStandardMaterial({ color: '#6b5138', roughness: .9 }), .005), giro0 = q.o.quaternion.clone();
  cuerda.position.set(...punto); cuerda.scale.y = largo; grupo.add(cuerda, q.o); q.o.userData.medio = 'colgado';
  const poner = (u) => { const a = ang(u), R = new T.Quaternion().setFromAxisAngle(plano === 'x' ? V(0, 0, 1) : V(1, 0, 0), plano === 'x' ? a : -a); cuerda.quaternion.copy(R); q.o.quaternion.copy(giro0).premultiply(R); q.o.position.copy(V(0, -largo - q.alto, 0).applyQuaternion(R).add(V(...punto))); };
  return cuerpo(grupo, [q.o], [], poner, { nombre, material: q.nombre, desde, para: 6 });
}

/* ---------- flotar o hundirse */
/** Altura de la base a pasos fijos: empuje del líquido según lo sumergido, y su freno. */
export function inmersion({ y0, agua, fondo, alto, densidad, liquido = 1000 }) {
  const h = 1 / 240, l = [[y0, 0]];
  return (u) => { const k = Math.max(0, u) / h, n = Math.floor(k); while (l.length <= n + 1) { let [y, v] = l.at(-1); const s = cl((agua - y) / alto); v += (-G + G * liquido / densidad * s - s * (2.6 * v + 9 * v * Math.abs(v))) * h; y += v * h; if (y < fondo) { y = fondo; v = 0; } l.push([y, v]); } return l[n][0] + (l[n + 1][0] - l[n][0]) * (k - n); };
}
/**
 * Cae (o empieza) sobre un líquido y flota o se hunde según su densidad (kg/m³; el agua, 1000: madera y corcho flotan, roca y metal se hunden).
 * en: [x, z] · agua: altura de la superficie · fondo: del recipiente · de: altura de la base al soltar. densidad: la de algo hueco (una botella: 300).
 */
export function flotar(obj, { en: sitio = [0, 0], agua = .5, fondo = 0, de, densidad, liquido = 1000, desde = 0, nombre = 'lo que flota', ...o } = {}) {
  const q = medir(obj, o), rho = densidad ?? q.f.densidad, y0 = de ?? agua, y = inmersion({ y0, agua, fondo, alto: q.alto, densidad: rho, liquido }), grupo = new T.Group(), giro0 = q.o.quaternion.clone(); grupo.add(q.o); q.o.userData.medio = 'liquido';
  const toca = y0 > agua ? Math.sqrt(2 * (y0 - agua) / G) : 0, flota = rho < liquido;
  const poner = (u) => { const v = Math.max(0, u), mece = flota ? cl((v - toca) / .3) : 0; q.o.position.set(sitio[0], y(v) + Math.sin(v * 2.3) * .006 * mece, sitio[1]); q.o.quaternion.copy(giro0).premultiply(new T.Quaternion().setFromEuler(new T.Euler(Math.sin(v * 1.7) * .03 * mece, 0, Math.sin(v * 2.9) * .09 * mece * Math.exp(-(v - toca) / 1.5)))); };
  return cuerpo(grupo, [q.o], toca ? [{ u: toca, v: G * toca, contra: 'el agua' }] : [], poner, { nombre, material: q.nombre, desde, para: toca + 3 });
}

/* ---------- gas */
/**
 * Gas que sale de `de` y llena un espacio: `ligero` sube al techo y baja llenando; `pesado` se arrastra por el suelo y sube.
 * caja: { x: [min, max], y: [suelo, techo], z: [min, max] } · .poner(t, { desde, hasta }): entre esos segundos sale.
 */
export function crearGas({ de = [0, .2, 0], caja = { x: [-1, 1], y: [0, 2], z: [-.5, .5] }, peso = 'ligero', tono = '#dfe8ea', sombra = '#7d93a0', cantidad = .34, n = 46, tam = .5 } = {}) {
  const grupo = new T.Group(), L = Array.from({ length: n }, (_, i) => { const l = lamina({ ancho: tam, alto: tam, tono, sombra, fuerza: 1, bola: true, hebras: 0, semilla: .17 + i * .23 }); grupo.add(l.o); return l; });
  const [y0, y1] = caja.y, sube = peso === 'ligero', mezcla = (r, k) => r[0] + (r[1] - r[0]) * k;
  const poner = (t, { desde = 0, hasta = desde + 4 } = {}) => L.forEach((l, i) => {
    const nace = desde + (hasta - desde) * i / n, u = t - nace; l.o.visible = u > 0; if (u <= 0) return;
    const capa = cl(i / n + (az(i, 4) - .5) * .18), meta = sube ? y1 - tam * .2 - capa * (y1 - y0 - tam * .4) : y0 + tam * .2 + capa * (y1 - y0 - tam * .4), k = 1 - Math.exp(-u / (sube ? .7 : 1)), h = 1 - Math.exp(-Math.max(0, u - .3) / 1.6);
    l.o.position.set(de[0] + (mezcla(caja.x, az(i, 1)) - de[0]) * h + Math.sin(u * .8 + i) * .04, de[1] + (meta - de[1]) * k + Math.sin(u * 1.1 + i * 2) * .025, de[2] + (mezcla(caja.z, az(i, 2)) - de[2]) * h);
    l.u.uTam.value = .35 + .9 * h; l.u.uT.value = t + i; l.u.uEdad.value = .25 + .2 * h; l.u.uFuerza.value = cantidad * cl(u / .35);
  });
  poner(3); grupo.userData.efecto = { min: [caja.x[0], y0, caja.z[0]], max: [caja.x[1], y1, caja.z[1]] }; for (const o of grupo.children) o.userData.sinContorno = true;
  return { grupo, poner };
}

// Física rígida sin traspasos (Rapier3D pre-simulado con CCD) y apoyo/separación por cajas compuestas (@libreria/fisica3d.js).
export {
  MATERIALES_FISICA,
  extraerCajasCompuestas,
  asentarSobre,
  separarSinTraspasar,
  auditarTraspasos,
  iniciarFisica3D,
  crearMundoFisico,
  simularEscenaFisica,
} from '@libreria/fisica3d.js';
