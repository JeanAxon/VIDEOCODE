// Puente con lo que ya existe en VIDEOCODE: personajes de cuerpo entero, piezas 3D de otros videos y dibujo 2D.
// pz = @libreria/piezas3d · d2 = @libreria/personajes2d · lugar2d = @libreria/escenarios2d
import * as pz from '@libreria/piezas3d/index.js';
import * as d2 from '@libreria/personajes2d/index.js';
import { fotografiaDe, iluminar } from '@motor/fotografias.js';
import { escenario as lugar2d } from '@libreria/escenarios2d/index.js';
import { crearCieloNoche } from '@libreria/cielo3d/index.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

let MUNDO = null; // null: los dos de medio cuerpo · 'm': mundo en metros · { svg }: plano 2D
let S2, C2, luces2, PARTIDA = null;
const PIEZAS = [], GENTE = [], PENDIENTES = [];

function iniciarMetros() {
  S2 = new T.Scene(); S2.background = new T.Color(VIDEO.fondo);
  S2.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
  C2 = new T.PerspectiveCamera(30, W / H, .03, 80);
  { const relieve = VIDEO.relieve !== false; luces2 = pz.crearLuces(S2, { relieve, ...(relieve ? { lampara: [.35, 2.25, .85] } : {}) }); } R.localClippingEnabled = true;
}
/** Algunas piezas retratan a otras (fotos en la pared): antes de crearlas, prestar(taller) de su montaje.js. */
const prestar = (taller) => Object.assign(taller, { render: R, entorno: S2.environment });
/** Mete una pieza (o lo que devuelve su función crear) en el mundo en metros. Solo se ve si el plano la nombra en mundo(). */
const pieza = (p, pos, giro = 0, escala = 1) => {
  const o = p.marco || p.grupo || p.g || p;
  if (pos) o.position.set(...pos);
  if (giro) o.rotation.y = giro;
  if (escala !== 1) o.scale.setScalar(escala);
  S2.add(o); o.visible = false; PIEZAS.push(o); return p;
};
const hombroDe = (p, i) => { const [x, y, z = 0] = p.ficha.hombro; p.torso.updateMatrix(); return v3(i ? x : -x, y, z).applyMatrix4(p.torso.matrix); };
/** Persona entera, en metros: uno del elenco, persona('hija', { ropa: 'sueter' }), o uno nuevo solo con su ficha, persona({ base: 'mujer', piel, pelo, peinado, ropa, colores, … }) (libreria/personajes3d/GUIA.md). crear: la fábrica propia de otro video. cabeza: 'cine' o 'comic'. */
function persona(tipo, { crear = pz.crearPersona, alto, cabeza = 'cine', rasgos = {}, ...opciones } = {}) {
  const p = crear(tipo, { ...opciones, cabeza, rasgos }); if (!p.cine && p.cabeza && p.expresar) pz.ponerCabezaCine(p, { estilo: cabeza, ...rasgos }); p.grupo.updateMatrixWorld(true);
  const mide = p.cabeza.getWorldPosition(v3(0, 0, 0)).y + p.ficha.R * (p.ficha.esc || 1) * 1.15; // coronilla
  p.grupo.scale.setScalar(p.grupo.scale.y * (alto || p.ficha.estatura || (p.ficha.infantil || tipo === 'nino' ? 1.2 : /^(el|vecino|hermano|papa|medico|desconocido)$/.test(tipo) ? 1.75 : 1.65)) / mide);
  if (typeof tipo !== 'string') tipo = p.ficha.nombre;
  p.nombre = tipo; p.hecho = null; p.falta = { I: 0, D: 0 }; // centímetros que le faltaron a cada brazo para llegar a lo pedido
  const posar = p.posar.bind(p); p.posar = (o = {}) => {
    p.hecho = o; const r = posar(o); if (o.piso !== null) for (const m of p.piernas || []) if (m.sombra) m.sombra.position.y = ((o.piso ?? .004) - p.grupo.position.y) / p.grupo.scale.y; /* piso: altura real, en metros; hay personajes de otros videos que no cuentan la escala */ for (const [l, i, q] of [['I', 1, o.manoI], ['D', 0, o.manoD]]) { const F = p.ficha, W = p.brazos[i].mano.position; if (!q || q.suelto) { p.falta[l] = 0; continue; } /* a un brazo que solo cuelga nadie le pidió llegar a nada */
      const P = q.loc ? v3(...q.en) : p.grupo.worldToLocal(v3(...q.en)), estirado = P.distanceTo(hombroDe(p, i)) > (F.brazo[0] + F.brazo[1]) * .99 * (q.estira || 1);
      p.falta[l] = estirado ? P.distanceTo(W) * p.grupo.scale.y * 100 : 0; } return r; };
  p.marco = new T.Group(); p.marco.add(p.grupo); GENTE.push(p); return pieza(p);
}
/** Cielo que se ve por las ventanas de una casa, según la hora: también decide qué luz rebota dentro. De día, el fondo del video. */
const CIELOS = { noche: ['#050914', '#0a1226', '#18233f', '#0b0f18'], atardecer: ['#4d6296', '#c98f7c', '#f3b27c', '#6d5348'] }, cielosHechos = {};
function cieloDe(hora) {
  const c = VIDEO.foto && CIELOS[hora]; if (!c) return undefined; if (cielosHechos[hora]) return cielosHechos[hora];
  const l = document.createElement('canvas'); l.width = 1024; l.height = 512; const g = l.getContext('2d'), d = g.createLinearGradient(0, 0, 0, 512); [0, .34, .497, .52].forEach((k, i) => d.addColorStop(k, c[i])); g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
  if (hora === 'noche') for (let i = 0; i < 260; i++) { const az = (n) => { const s = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); }; g.fillStyle = `rgba(214,226,255,${.15 + .55 * az(3) ** 3})`; g.fillRect(az(1) * 1024, az(2) * 225, 1.3, 1.3); }
  const t = new T.CanvasTexture(l); t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.SRGBColorSpace; return cielosHechos[hora] = t;
}
/** De noche, tras los vidrios, el cielo estrellado de verdad (libreria/cielo3d). */
let FUERA = null;
function cieloFuera(si) { if (si && !FUERA) S2.add((FUERA = crearCieloNoche({ nubes: .05 })).grupo); if (FUERA) FUERA.grupo.visible = si; }
/** Abre un plano en metros. luz: atardecer manana banco sol noche oscuro (o { modo, de, a, lamp }). fondo: color o textura. ver: lo que sale. */
function mundo({ luz = 'manana', fondo, ver = [], foto = globalThis.__VC_FOTO__ } = {}) {
  if (foto) FOTO_PLANO = { ...(typeof foto === 'string' ? { nombre: foto } : foto), hora: luz.modo || luz }; // foto: 'intriga', o la del beat
  fondo ??= (ver.some((p) => (p.marco || p.grupo || p.g || p).userData?.interior) && cieloDe(luz.modo || luz)) || VIDEO.fondo;
  MUNDO = 'm'; S2.environmentIntensity = luces2.poner(luz);
  S2.background = fondo.isTexture ? fondo : new T.Color(fondo); cieloFuera(Boolean(cielosHechos.noche) && fondo === cielosHechos.noche);
  for (const p of ver) {
    const o = p.marco || p.grupo || p.g || p; o.visible = true; if (!VIDEO.foto || !o.userData.interior) continue;
    if (!o.userData.vidrios) { const l = new Map(); o.traverse((q) => { const m = q.material; if (m?.isMeshPhysicalMaterial && m.transparent && m.opacity < .2) l.set(m, [m.opacity, m.envMapIntensity]); }); Object.defineProperty(o.userData, 'vidrios', { value: l, enumerable: false }); }
    const k = fondo === cielosHechos.noche ? .3 : 1; for (const [m, [a, e]] of o.userData.vidrios) { m.opacity = a * k; m.envMapIntensity = e * k; } // de noche el vidrio no vela lo oscuro de fuera
  }
}
/** Plano 2D entero (lienzo de 720 × 1280): devuelve el SVG del segundo u. */
const dibujo = (svg) => { MUNDO = { svg }; };

/** Fotografía del plano: { nombre, sol, hora }; la escribe `montar` o `mundo({ foto })`. La tabla y las luces, comunes a todos los modos: motor/fotografias.js. */
let FOTO_PLANO = null;

// Todo vuelve a su sitio antes de cada fotograma: así cada uno se dibuja solo, en cualquier orden.
function restaurar() {
  MUNDO = null; AZ_LUZ = 0; FOTO_PLANO = null; NITIDO = ENFOQUE = BARRE = 0; PULSO = null; for (const o of SIN_CABEZA) o.visible = true; SIN_CABEZA.length = 0; TOQUES.length = 0; USOS.length = 0; MIRAN.length = 0; for (const p of GENTE) { p.hecho = null; p.rayos?.quitar(); }
  if (!PARTIDA) { PARTIDA = []; const guarda = (o) => PARTIDA.push([o, o.parent, o.visible, o.position.clone(), o.quaternion.clone(), o.scale.clone()]);
    const cuerpos = new Set(GENTE.map((p) => p.marco)); // el cuerpo se posa entero en cada plano; tocar sus partes le borraría dientes y párpados
    for (const r of PIEZAS) if (cuerpos.has(r)) guarda(r); else r.traverse(guarda); }
  for (const [o, padre, v, p, q, e] of PARTIDA) { if (o.parent !== padre) padre.add(o); o.visible = v; o.position.copy(p); o.quaternion.copy(q); o.scale.copy(e); }
}

/**
 * Telas con peso: lo que hace una tela depende de lo que pasó antes en el plano. La primera vez que una página dibuja un plano con
 * telas, lo repasa desde su inicio sin dibujar (15 veces por segundo) para que anoten por dónde pasaron las manos y las piernas.
 */
const RELOJ = (globalThis.RELOJ_TELA ??= { plano: 0, repaso: null, hay: false }), PASADO = new Map();
function conPasado(n, [inicio, f], t) {
  const hacer = (u, k) => { reset(); AL.f = null; REAL = null; RELOJ.u = u; RELOJ.repaso = k; try { f(inicio + u, u); } finally { RELOJ.repaso = null; } };
  const dueño = n; n += MITAD * 1e3; if (RELOJ.plano !== n) { RELOJ.plano = n; PASADO.delete(n); } // las telas solo recuerdan un plano
  const u = Math.max(0, t - inicio); let k = PASADO.get(n);
  if (typeof shots !== 'undefined' && !TRAZOS.has(n)) { // por dónde pasa lo que mira la cámara: una vez por plano y página (en los demás modos no se sabe cuánto dura el plano)
    const dura = Math.max(.1, (shots[dueño + 1]?.[0] ?? VO.dur) - inicio), N = Math.max(2, Math.ceil(dura / .15)); RASTREO = new Map(); PASADO.delete(n); k = undefined;
    try { for (let i = 0; i <= N; i++) { hacer(dura * i / N, 0); if (MUNDO !== 'm') break; } TRAZOS.set(n, RASTREO); } finally { RASTREO = null; }
  }
  TRAZO = TRAZOS.get(n);
  if (k === undefined) { RELOJ.hay = false; hacer(0, 0); k = RELOJ.hay ? 0 : Infinity; const cabezas = () => GENTE.filter((p) => p.marco.visible).map((p) => { p.marco.updateWorldMatrix(true, true); return p.cabeza.getWorldPosition(v3(0, 0, 0)); }); CARAS = cabezas(); if (VIDEO.foto && !RELOJ.hay) { hacer(Math.max(0, (shots[dueño + 1]?.[0] ?? VO.dur) - inicio - .05), 0); CARAS.push(...cabezas()); } /* dónde empieza y dónde acaba cada quien */ } // la ventana de luz se coloca una vez por plano
  for (; k < Math.floor(u * 15 + 1e-6); ) hacer(++k / 15, k);
  PASADO.set(n, k); hacer(u, null); if (RELOJ.repaso === null) RELOJ.u = null;
  if (MUNDO === 'm') { luces2.seguir(AZ_LUZ); iluminar(luces2, S2, FOTO_PLANO, AZ_LUZ); }
}

/* ---------- actuación en metros */
const CARA = {
  dentista: { ceja: .3, boca: .1, ancho: .095, abreBoca: .115, dientes: 1, detalle: 1 }, // boca muy abierta para acercarse a los dientes
  ...pz.EMOCIONES, // caras, porte y temblor: libreria/personajes3d/emociones.js
};
const LISA = { ceja: 0, pena: 0, enojo: 0, cejaI: 0, cejaD: 0, abre: 1, abajo: 0, boca: 0, ancho: .06, abreBoca: 0, ladeo: 0, linea: 0, dientes: 0, mira: [0, 0], nariz: 0, encias: 0, lengua: 0, detalle: 0, ...pz.SIN_PORTE }; // sin esto, una cara nueva arrastraba el ceño de la anterior
/** Cara con la boca al ritmo de la voz: cara('enojo', habla(t)). */
const cara = (nombre, voz = 0, extras = {}) => { const c = CARA[nombre]; if (!c) throw new Error(`cara «${nombre}»: hay ${Object.keys(CARA).join(', ')}`); return { ...pz.conVoz(c, voz), ...extras }; };
/** Brazo caído al lado del cuerpo, por fuera de la ropa que lleve. va: cuánto adelanta la mano al caminar. */
function caido(p, s, va = 0) {
  const F = p.ficha, R = p.vestido?.radio || p.rTorso, c = R ? Math.max(...[-.05, .04, .15].map((y) => R(y))) : Math.max(...F.torso.filter((q) => q[0] < .3).map((q) => q[1])), x = Math.max(F.hombro[0] + .03, c + F.rBrazo[2] + .043); // cuelga pegado al cuerpo; la tela sobresale hasta 3 cm de R
  return { loc: true, suelto: true, en: [s * x, F.hombro[1] - (F.brazo[0] + F.brazo[1]) * (.965 - .25 * Math.abs(va)), .045 + va], dedos: [-s * .05, -1, .16 + 1.6 * va], palma: [-s, 0, -.12], pose: 'relajada', codo: [s * .45, -.2, -.9] };
}
/**
 * Actuación por momentos: gente(p, u, [{ en: [x, z], giro, cara, manoI, manoD, inclina, cabeza }, { t: .6, cara: ... }, { t: 1, gesto: 'señalar' }]).
 * Cada momento hereda el anterior. sienta: altura del asiento. Las manos sin `loc` van en metros del mundo.
 * ve: 'camara' (mira al público), otra persona, una pieza o [x, y, z]: los ojos llegan primero y el cuello acompaña; null lo suelta.
 * La emoción de `cara` pone también el porte y los brazos libres; lo que se escribe manda. brazos: false los deja caídos.
 * peso: -1 a 1, sobre qué pierna carga (+: su izquierda) · baja: metros que dobla las rodillas · salta: metros que despega · abre: pies más separados · hombros: cuánto los sube.
 */
const gente = (p, u, claves, o = {}) => alFinal(p, () => genteDe(p, u, claves, o));
const alFinal = (p, f) => (p.peinarAlFinal ? p.peinarAlFinal(f) : f());
function genteDe(p, u, claves, o) {
  let v = { en: [0, 0], giro: 0, sienta: null, peso: 0, baja: 0, salta: 0, abre: 0, manoI: null, manoD: null, emo: null, brazos: true }; const cambios = [];
  const mano = (q, s) => (q === undefined ? undefined : { cab: 0, enCab: [0, 0, 0], ...(q || caido(p, s)) }); // cab: 1 si va pegada a la cabeza
  const lista = desplegar(p, u, claves).map((c, n) => {
    const { en, sienta, peso, baja, salta, abre, ve, brazos, ...r } = c; if (n) r.d ??= .36; v = { en: en || v.en, giro: c.giro ?? v.giro, sienta: sienta === undefined ? v.sienta : sienta, peso: peso ?? v.peso, baja: baja ?? v.baja, salta: salta ?? v.salta, abre: abre ?? v.abre, brazos: brazos ?? v.brazos, manoI: r.manoI === undefined ? v.manoI : r.manoI, manoD: r.manoD === undefined ? v.manoD : r.manoD, emo: r.cara ? r.cara.emo || null : v.emo };
    if (r.cara && (!n || v.emo !== cambios.at(-1)?.emo)) cambios.push({ t: n ? c.t || 0 : -9, emo: v.emo });
    const deEmocion = (k, s) => (v[k] || v.sienta !== null || !v.brazos ? null : pz.brazosDe(p, v.emo, s, caido(p, s))); for (const [k, s] of [['manoI', 1], ['manoD', -1]]) if (v[k] === null) r[k] = deEmocion(k, s);
    for (const k of ['manoI', 'manoD']) { const m = mano(n ? r[k] : r[k] ?? null, k === 'manoI' ? 1 : -1); if (m) r[k] = m; else delete r[k]; } if (!n) r.hombros ??= 0; if (r.cara) r.cara = { ...LISA, ...r.cara };
    const [x, z] = v.en, sn = Math.sin(v.giro), cs = Math.cos(v.giro), F = p.ficha, e = p.grupo.scale.y, s = v.sienta !== null, ad = e * (s ? F.pierna[0] * .92 : .02), an = e * (s ? .16 : F.cadera * 1.1) + v.abre, y = s ? v.sienta + .17 * e : p.alto * e - v.baja + v.salta - .035 * e * Math.abs(v.peso), dx = s ? 0 : v.peso * F.cadera * e * .62;
    return { pos: [x + cs * dx, y, z - sn * dx], giro: v.giro, ceñida: s, asiento: s ? v.sienta : null, piso: .004, pies: [-1, 1].map((q) => [x + cs * q * an + sn * ad, F.tobillo * e + (s ? 0 : v.salta), z - sn * q * an + cs * ad, v.giro + q * .1, 0]), rodillas: [-1, 1].map((q) => s ? [sn + cs * q * .1, .8, cs - sn * q * .1] : [sn + cs * q * .12, .25, cs - sn * q * .12]), ...r };
  });
  const pegada = (r) => { // la mano que toca la cara va detrás de la cabeza ya girada
    const ult = cambios.filter((c) => c.t <= u).at(-1); r = pz.encarnar(r, { t: u, desde: ult ? u - ult.t : Infinity, semilla: GENTE.indexOf(p) * .37, cuerpo: v.sienta === null ? 1 : .75 });
    r = o.luego?.(r) || r; const van = ['manoI', 'manoD'].filter((k) => r[k]?.cab > .001); if (!van.length) return r;
    p.posar(r); const G = p.grupo.matrixWorld.clone().invert().multiply(p.cabeza.matrixWorld), giro = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(G)); r = { ...r };
    for (const k of van) { const m = r[k], c = m.cab, P = v3(...m.enCab).applyMatrix4(G), A = v3(...m.en).lerp(P, c); A.z += .16 * 4 * c * (1 - c); r[k] = { ...m, en: A.toArray(), dedos: v3(...m.dedos).lerp(v3(...m.dedos).applyQuaternion(giro), c).toArray(), palma: v3(...m.palma).lerp(v3(...m.palma).applyQuaternion(giro), c).toArray() }; }
    return r;
  };
  // al cambiar de emoción se parpadea: es lo que hace cualquiera
  const r = pz.actuar(p, u, sinTiron(p, lista), { parpadea: [...pz.parpadeosVivos(GENTE.indexOf(p), u + 1), ...cambios.slice(1).filter((c) => c.emo !== 'susto' && c.emo !== 'sorpresa').map((c) => c.t + .02)], fase: GENTE.indexOf(p) * .37, natural: true, ...o, luego: pegada });
  const ven = claves.filter((c, n) => c.ve !== undefined && (!n || (c.t || 0) <= u)).slice(-2); if (ven.length) { const f = { p, pasos: ven.map((c) => ({ a: c.ve, k: claves[0] === c ? 1 : pz.curva((u - (c.t || 0)) / .30) })), cuello: !(r.manoI?.cab > .001 || r.manoD?.cab > .001) }; MIRAN.push(f); if (!ven.some((c) => c.ve === 'camara')) buscar(f); }
  return r;
}
/** Segundos que pide un cambio de pose para que la mano no salga disparada: cuanto más lejos va, más tarda. Lo que ya toca algo no cambia. */
function sinTiron(p, lista) {
  const F = p.ficha, e = p.grupo.scale.y, S = {}, donde = (m) => (m.cab > .5 ? [m.en[0], F.hombro[1] + .40, .20] : m.en), VEL = 3.4, ARCO = .64; // m/s · lo que añade el arco de `pegada` (.16 × 4) cuando la mano va a la cara o sale de ella
  lista.forEach((c, n) => { let d = 0; for (const k of ['manoI', 'manoD']) { let m = c[k]; if (!m) continue; if (!m.loc) { S[k] = null; continue; } const q = donde(m), base = S[k]?.base; if (m.cab > .5 && base) m = c[k] = { ...m, en: base }; /* a la cara la lleva `pegada`: si además se mueve `en`, avanza el doble */ q.base = m.en; q.cara = m.cab > .5; if (S[k]) d = Math.max(d, Math.hypot(...q.map((v, i) => v - S[k][i]), q.cara !== S[k].cara ? ARCO : 0) * e); S[k] = q; } const a = lista[n - 1], suelta = (m) => !m || m.loc; if (n > 1 && a.largo && suelta(c.manoI) && suelta(c.manoD)) c.t = Math.max(c.t || 0, a.t + a.d * .55); /* el momento siguiente espera a que la mano casi llegue: si no, las dos prisas se suman */
    if (n && !c.seco) { const pide = d * 3.72 / VEL; c.largo = pide > (c.d ?? .36); c.d = Math.max(c.d ?? .36, pide); } }); return lista;
}
/** Miradas de este fotograma. Las que van a la cámara se resuelven cuando la cámara ya está puesta. */
const MIRAN = [];
const PUNTO = (a) => (a === 'camara' ? CA().position : a.cabeza ? a.cabeza.getWorldPosition(v3(0, 0, 0)) : Array.isArray(a) ? v3(...a) : raizDe(a).getWorldPosition(v3(0, 0, 0)));
function buscar({ p, pasos, cuello, luego }) {
  const [a, b] = pasos.length > 1 ? pasos : [null, pasos[0]], A = a?.a && PUNTO(a.a), B = b.a && PUNTO(b.a);
  if (A && B) p.mirar(A.lerp ? A.clone().lerp(B, b.k) : B, { cuello }); else if (B) p.mirar(B, { k: b.k, cuello }); else if (A) p.mirar(A, { k: 1 - b.k, cuello }); luego?.();
}
const alPublico = () => { if (MUNDO === 'm') for (const f of MIRAN) if (f.pasos.some((q) => q.a === 'camara')) buscar(f); };
/**
 * Camina o corre: camina(p, u, { de: [x, z], a: [x, z], ritmo: 'normal' }). ritmo: paseo normal prisa trote corre, o m/s. por: [[x, z]…] para rodear algo; suelo: [escalera]: pisa sus escalones; giro1: hacia dónde queda.
 * Cara: una, o varias con su segundo, [[0, cara('calma')], [3, cara('susto')]]: el cuerpo pasa de una emoción a otra sin tirón.
 * Con t1 se ajusta para llegar entonces (nunca a cámara lenta: si sobra tiempo, llega y espera). manoI, manoD: brazo ocupado. Devuelve { fin, golpes }: cuándo llega y cada pisada, para el sonido.
 */
function camina(p, u, { manoI, manoD, ...o }, c = CARA.calma) {
  const caras = Array.isArray(c) ? c : [[0, c]], n = GENTE.indexOf(p), m = pz.andar(p, u, { ...o, suelo: typeof o.suelo === 'function' ? o.suelo : o.suelo && (SUELOS.get(o.suelo[0]) || SUELOS.set(o.suelo[0], o.suelo.map(raizDe)).get(o.suelo[0])) }), k = pz.parpadeosVivos(n, u + 1).reduce((a, t) => Math.max(a, pz.pulso(u, t, .17)), 0);
  const con = (cual) => {
    const f = { ...LISA, ...cual }; for (const q of ['abre', 'abreI', 'abreD']) if (f[q] != null) f[q] *= 1 - k;
    const t0 = o.t0 || 0, quieto = u >= m.fin ? u - m.fin : t0 - u; // parado antes y después: vivo, no congelado; entra poco a poco, sin tirón
    const r = m.anda || quieto <= 0 ? m : pz.vida({ ...m, cara: f, asiento: null }, u, { semilla: n * .37, escala: p.grupo.scale.y, fuerza: pz.curva(quieto / .9) });
    return pz.encarnar({ ...r, cara: r.cara || f }, { t: u, semilla: n * .37, cuerpo: .75 });
  };
  let i = 0; while (i < caras.length - 1 && u >= caras[i + 1][0]) i++;
  const x = i ? (u - caras[i][0]) / .6 : 1, r = x < 1 ? pz.pasar(con(caras[i - 1][1]), con(caras[i][1]), x, pz.mezclar) : con(caras[i][1]);
  p.posar({ ...r, ...(manoI && { manoI }), ...(manoD && { manoD }) }); return m;
}
const SUELOS = new Map();
/** Mano que descansa sobre el muslo de quien está sentado. alto: altura del asiento; l: 1 izquierda, -1 derecha. */
function enMuslo(p, alto, l) {
  const e = p.grupo.scale.y, F = p.ficha, H = [0, alto + .17 * e, 0];
  // el muslo ya sentado, visto de lado [z, y]: la palma descansa sobre él y los dedos siguen su caída, sin pasar de la rodilla
  const [a1, b1] = F.pierna, tz = a1 * .92, ty = F.tobillo - H[1] / e - .01, dl = Math.min(Math.hypot(tz, ty), (a1 + b1) * .999), x1 = (a1 * a1 - b1 * b1 + dl * dl) / (2 * dl), h1 = Math.sqrt(Math.max(0, a1 * a1 - x1 * x1)), kz = (tz * x1 - ty * h1) / dl / a1, ky = (ty * x1 + tz * h1) / dl / a1, lm = a1 * .46, sobre = F.rMuslo[1] + .030;
  return { loc: true, en: [l * (F.cadera + .01), .01 + ky * lm + kz * sobre, kz * lm - ky * sobre], dedos: [-l * .10, ky - .06, kz], palma: [0, -kz, ky], pose: 'apoyada', codo: [l * 1, -.3, -.6] };
}
/** Se sienta y se levanta: hombros adelante, cadera atrás y abajo, manos a los muslos. en: [x, z] de la cadera ya sentado; alto: altura del asiento; t: cuándo empieza; levanta: cuándo se levanta. Los pies no se mueven. */
function sienta(p, u, { en = [0, 0], giro = 0, alto = .45, t = .3, dura = 1.0, levanta: sube = Infinity, cara: c = CARA.calma, luego: mas = [] } = {}) {
  const e = p.grupo.scale.y, F = p.ficha, ad = e * F.pierna[0] * .92, L = girada([1, 0, 0], giro), Z = girada([0, 0, 1], giro), H = [en[0], alto + .17 * e, en[1]], pie = [en[0] + Z[0] * ad, en[1] + Z[2] * ad], de = p.alto * e - .02, A = [pie[0] - Z[0] * .02, de, pie[1] - Z[2] * .02];
  const pies = [-1, 1].map((q) => [pie[0] + L[0] * q * .13 * e, F.tobillo * e, pie[1] + L[2] * q * .13 * e, giro + q * .12, 0]), rod = [-1, 1].map((q) => girada([q * .14, .5, 1], giro));
  const muslo = (l) => enMuslo(p, alto, l), suelta = (l) => caido(p, l), delante = (l) => ({ loc: true, en: [l * .24, .16, .34], dedos: [-l * .1, -.4, 1], palma: [-l * .3, -1, 0], pose: 'relajada', codo: [l, -.5, -.5] });
  const m = (h, z) => [A[0] + (H[0] - A[0]) * z, A[1] + (H[1] - A[1]) * h, A[2] + (H[2] - A[2]) * z], q = (a, y) => ({ pos: a, piso: .004, ...y }), D = dura;
  const pasos = [q(A, { giro, pies, rodillas: rod, inclina: 0, lado: 0, tuerce: 0, cabeza: [0, 0, 0], cara: { ...LISA, ...c }, manoI: suelta(1), manoD: suelta(-1) }),
    { t, d: D * .45, ...q(m(.30, .62), { inclina: .50, cabeza: [-.05, 0, 0], manoI: delante(1), manoD: delante(-1) }) }, { t: t + D * .36, d: D * .46, ...q(m(1.03, 1), { inclina: .24, cabeza: [-.02, 0, 0] }) }, { t: t + D * .74, d: D * .42, asiento: alto, ...q(H, { inclina: -.02, manoI: muslo(1), manoD: muslo(-1) }) },
    ...mas.map(({ t: a, ...r }) => ({ t: a, d: .36, ...r, ...(r.cara && { cara: { ...LISA, ...r.cara } }) })),
    ...(sube < 1e6 ? [{ t: sube, d: D * .38, ...q(m(1, .96), { inclina: .58, cabeza: [-.18, 0, 0], manoI: muslo(1), manoD: muslo(-1) }) }, { t: sube + D * .30, d: D * .48, ...q(m(.25, .30), { inclina: .34, manoI: delante(1), manoD: delante(-1) }) }, { t: sube + D * .62, d: D * .46, ...q(A, { inclina: 0, cabeza: [0, 0, 0], manoI: suelta(1), manoD: suelta(-1) }) }] : [])];
  return pz.actuar(p, u, pasos, { natural: true, parpadea: pz.parpadeosVivos(GENTE.indexOf(p), u + 1), fase: GENTE.indexOf(p) * .37, luego: (r) => pz.encarnar(r, { t: u, semilla: GENTE.indexOf(p) * .37, cuerpo: .7 }) });
}
/* ---------- manos que sujetan de verdad. lado: 'I' o 'D'. Cada una coloca y además declara el contacto, para que `revisar` lo mida */
const TOQUES = [], JUNTOS = new Set();
/** Esta mano toca este objeto en este fotograma. margen: centímetros que se perdonan (2; en ropa blanda, 6). */
const toca = (p, lado, obj, nombre, margen = 2) => { TOQUES.push({ p, lado, obj, nombre: nombre || raizDe(obj).userData.solido || 'lo que sujeta', margen }); p.peinar?.(raizDe(obj)); return obj; };
/** Dos objetos marcados con solido() que van metidos uno en otro a propósito (tapa y frasco): no avisa. */
const juntos = (a, b) => JUNTOS.add([raizDe(a).id, raizDe(b).id].sort().join('-'));
const HUECO = [0, -.052, .08], BORDE = [.045, -.05, .094]; // dentro de la mano: rodeando algo y pellizcando un canto
const girada = ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)];
const ladoDe = (lado) => (lado === 'I' ? 1 : -1);
const enHueco = (p, lado, q = HUECO) => p.enMano ? p.enMano(lado, q) : (() => { const h = p.brazos[lado === 'I' ? 1 : 0].mano; h.updateWorldMatrix(true, true); return h.interior.localToWorld(v3(...q)); })();
/** Mano cerrada cuyo hueco cae en `punto` [x, y, z]: va en manoI o manoD. dedos y palma, relativos al `giro` de la persona. */
function asir(p, lado, punto, { giro = 0, dedos = [-ladoDe(lado) * .35, -.1, 1], palma = [-ladoDe(lado), -.15, -.2], pose = 'agarre', codo } = {}) {
  const D = girada(dedos, giro), P = girada(palma, giro), c = pz.centroPuño({ en: [0, 0, 0], dedos: D, palma: P, escala: pz.escalaDe(p), lado: -ladoDe(lado) }, HUECO);
  return { en: [punto[0] - c.x, punto[1] - c.y, punto[2] - c.z], dedos: D, palma: P, pose, ...(codo && { codo: girada(codo, giro) }) };
}
/** Tras gente(): mete el mango de `obj` en la mano ya posada. en: punto del mango (local); eje: hacia dónde sale el objeto por el lado del pulgar (local). */
function empuña(p, lado, obj, { en = [0, 0, 0], eje = [0, 1, 0], rueda = 0, nombre } = {}) {
  const o = raizDe(obj), A = enHueco(p, lado, [HUECO[0] - .05, HUECO[1], HUECO[2]]), B = enHueco(p, lado, [HUECO[0] + .05, HUECO[1], HUECO[2]]);
  o.quaternion.setFromUnitVectors(v3(...eje).normalize(), B.sub(A).normalize()).multiply(new T.Quaternion().setFromAxisAngle(v3(...eje).normalize(), rueda));
  o.position.copy(enHueco(p, lado)).sub(v3(...en).multiply(o.scale).applyQuaternion(o.quaternion)); o.updateMatrixWorld(true); return toca(p, lado, obj, nombre);
}
/** Cuerpo de una persona como cápsulas, para que la tela suelta se apoye en él. */
function bultoDe(p) {
  const F = p.ficha, e = p.grupo.scale.y, l = [], R = p.vestido?.radio || p.rTorso, une = (m, a, b, r) => { a.applyMatrix4(m); b.applyMatrix4(m); l.push([a.x, a.y, a.z, b.x, b.y, b.z, r * e]); };
  if (R) for (const y of [.04, .2, .36, .52]) { const r = R(Math.min(y, F.cuello * .85)), h = r * (F.hondo || .8); une(p.torso.matrixWorld, v3(h - r, y, 0), v3(r - h, y, 0), h + .012); const f = p.frente?.(y) || 0; if (f > .02) une(p.torso.matrixWorld, v3((h - r) * .5, y, f), v3((r - h) * .5, y, f), h * .92); }
  p.piernas.forEach((q, i) => { const H = v3((i ? 1 : -1) * F.cadera, .01, 0), W = q.pie.position?.lengthSq() ? q.pie.position.clone() : v3(H.x, -F.pierna[0] - F.pierna[1], 0), K = p.rodillasDe?.[i]?.clone() || H.clone().lerp(W, .5), g = p.vestido ? .035 : .012; une(p.grupo.matrixWorld, H, K.clone(), F.rMuslo[1] + g); une(p.grupo.matrixWorld, K, W, F.rPierna[0] + g * .5); });
  return l;
}
/** Habla por teléfono: gente(p, u, claves) con `cel` apoyado en la oreja de ese lado. La mano y el aparato siguen a la cabeza, también cuando mira a alguien o al público, y el pelo se aplasta debajo. */
function alOido(p, u, cel, claves = [{}], { lado = 'D', nombre = 'el teléfono' } = {}) {
  return alFinal(p, () => {
  gente(p, u, claves); const k = `mano${lado}`, o = raizDe(cel), B = medidas(o), f = MIRAN.findLast((q) => q.p === p);
  const pegar = () => alFinal(p, () => { const a = pz.alOido(p, lado, B); p.posar({ ...p.hecho, [k]: a.mano }); if (f) { const { luego, ...q } = f; buscar(q); } const m = p.brazos[lado === 'I' ? 1 : 0].mano.getWorldPosition(v3(0, 0, 0)), falta = m.sub(v3(...a.mano.en)); /* si el brazo no llega, el aparato se queda en la mano */
    o.quaternion.copy(a.giro); o.position.copy(a.centro).add(falta).sub(v3(B.cx, B.cy, B.cz).applyQuaternion(a.giro)); o.updateMatrixWorld(true); p.peinar?.(o); });
  pegar(); toca(p, lado, cel, nombre); if (f) f.luego = pegar; return cel; });
}
const MEDIDAS = new WeakMap();
/** Ancho, alto, grueso y centro propios de un objeto, sin su giro. */
function medidas(r) {
  if (MEDIDAS.has(r)) return MEDIDAS.get(r); const q = r.quaternion.clone(), p = r.position.clone(); r.quaternion.identity(); r.position.set(0, 0, 0); r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r); r.quaternion.copy(q); r.position.copy(p); r.updateMatrixWorld(true);
  const c = { ancho: b.max.x - b.min.x, alto: b.max.y - b.min.y, grueso: b.max.z - b.min.z, cx: (b.max.x + b.min.x) / 2, cy: (b.max.y + b.min.y) / 2, cz: (b.max.z + b.min.z) / 2 }; MEDIDAS.set(r, c); return c;
}
/** Mano que pellizca una tela en `punto` [x, y, z]: va en manoI o manoD; después de gente(), pende(p, lado, tela). */
const pellizca = (p, lado, punto, { giro = 0, dedos = [-ladoDe(lado) * .2, -.3, .93], palma = [0, -.95, -.3] } = {}) => pz.agarrarCanto(p, ladoDe(lado), punto, { dedos: girada(dedos, giro), palma: girada(palma, giro) });
/** Tras gente(): la tela (telas.js) cuelga de esa mano, con su peso. por: de cuál de sus agarres. */
function pende(p, lado, prenda, { por = 0, nombre = 'la tela' } = {}) {
  prenda.sujetar(RELOJ.u, prenda.agarres.map((_, i) => (i === por ? enHueco(p, lado, BORDE).toArray() : null)), bultoDe(p)); return toca(p, lado, prenda.tela, nombre);
}
/** Prenda o tela colgada de las dos manos, delante del cuerpo. centro: punto medio entre ellas; ancho: lo que las separa. prenda.agarres: [izquierda, derecha] en local. claves: las de gente(), sin manos. */
function cuelga(p, u, prenda, centro, ancho, claves = [{}], { nombre = 'la tela' } = {}) {
  const [a, b] = prenda.agarres.map((q) => v3(q[0], q[1], q[2] || 0)), o = raizDe(prenda); let giro = 0;
  gente(p, u, claves.map((c) => { giro = c.giro ?? giro; const M = (l) => { const s = ladoDe(l), d = girada([s * ancho / 2, 0, 0], giro); return pz.agarrarCanto(p, s, centro.map((v, i) => v + d[i]), { dedos: girada([-s * .2, -.3, .93], giro), palma: girada([0, -.95, -.3], giro) }); }; return { ...c, manoI: M('I'), manoD: M('D') }; }));
  const A = enHueco(p, 'I', BORDE), B = enHueco(p, 'D', BORDE); if (prenda.viva) { prenda.sujetar(RELOJ.u, [A.toArray(), B.toArray()], bultoDe(p)); toca(p, 'I', prenda.tela, nombre); toca(p, 'D', prenda.tela, nombre); return prenda; }
  const X = A.clone().sub(B), e = X.length() / a.distanceTo(b); X.normalize(); const Y = v3(0, 1, 0).addScaledVector(X, -X.y).normalize();
  o.scale.setScalar(e); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, X.clone().cross(Y))); o.position.copy(A.add(B).multiplyScalar(.5)).sub(a.add(b).multiplyScalar(.5 * e).applyQuaternion(o.quaternion)); o.updateMatrixWorld(true);
  toca(p, 'I', prenda.tela || o, nombre); toca(p, 'D', prenda.tela || o, nombre); return prenda;
}
/** Bulto, caja u olla entre las dos palmas. ancho: lo que mide de lado a lado; alto: del origen del objeto al sitio de las palmas. */
function lleva(p, u, obj, centro, ancho, claves = [{}], { alto = 0, nombre } = {}) {
  let giro = 0; gente(p, u, claves.map((c) => { giro = c.giro ?? giro; const { codo: _i, ...I } = palmas(p, centro, ancho, giro).manoI, { codo: _d, ...D } = palmas(p, centro, ancho, giro).manoD; return { ...c, manoI: I, manoD: D }; }));
  return sostener(p, obj, alto, nombre);
}
/** Yema del índice en `punto` (un botón): va en manoI o manoD. Declara tú el momento en que llega: if (u > .5) toca(p, 'D', boton). */
const aprieta = (p, lado, punto, { giro = 0, dedos = [0, -.1, 1], palma = [0, -1, -.1] } = {}) => { const D = girada(dedos, giro), P = girada(palma, giro); return { en: pz.conIndice(punto, D, P, { escala: pz.escalaDe(p), lado: -ladoDe(lado) }).toArray(), dedos: D, palma: P, pose: 'uno' }; };

/** Acostado: en = [x, altura de la superficie, z] de los pies; la cabeza queda hacia -z (gira con `giro`). postura: arriba | abajo | lado. */
function acostado(p, u, { en = [0, 0, 0], giro = 0, postura = 'arriba', encoge = 0 } = {}, claves = [{}]) {
  const rueda = { arriba: 0, lado: Math.PI / 2, abajo: Math.PI }[postura], M = p.marco, F = p.ficha, e = p.grupo.scale.y;
  const q = (x, y) => new T.Quaternion().setFromEuler(new T.Euler(x, y, 0));
  M.quaternion.copy(q(0, giro)).multiply(q(-Math.PI / 2, 0)).multiply(q(0, rueda));
  M.position.set(en[0], en[1] + e * (postura === 'lado' ? F.hombro[0] + .05 : .19), en[2]); M.updateMatrixWorld(true);
  const pie = (l) => M.localToWorld(v3(l * F.cadera * e, e * (F.tobillo + encoge * .5), -encoge * .15 * e)).toArray();
  pz.actuar(p, u, claves.map((c) => ({ pos: [0, p.alto * e, 0], giro: 0, rodillas: [[-.05, 0, 1], [.05, 0, 1]], ...c })), { luego: (r) => ({ ...r, pies: [pie(-1), pie(1)], piso: null }) });
}

/* ---------- 2D */
let letra2d = '';
const svgEntero = (svg, w = 720, h = 1280) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 1.5}" height="${h * 1.5}"><style>@font-face{font-family:'Bricolage Grotesque';src:url(${letra2d});font-weight:800}</style>${d2.DEFS_ESCENA}${svg}</svg>`;
const imagen = async (svg, w, h) => { const i = new Image(); i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgEntero(svg, w, h))}`; await i.decode().catch(() => { throw new Error('dibujo 2D con SVG roto (etiqueta sin cerrar o número NaN)'); }); return i; };
async function cargarLetra2d() { const b = new Uint8Array(await (await fetch('f.woff2')).arrayBuffer()); let s = ''; for (const x of b) s += String.fromCharCode(x); letra2d = `data:font/woff2;base64,${btoa(s)}`; }
/** Dibujo 2D fijo como textura: fondo de mundo({ fondo }) o mapa de un plano 3D (cuadro, pantalla, cartel). Se crea en escenario(). */
function lamina(svg, w = 720, h = 1280) {
  const c = document.createElement('canvas'); c.width = w * 1.5; c.height = h * 1.5; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  PENDIENTES.push(imagen(svg, w, h).then((i) => { const x = c.getContext('2d'), m = c.width * .035; x.drawImage(i, -m, -m, c.width + 2 * m, c.height + 2 * m); /* el desenfoque deja el borde transparente: queda fuera */ t.needsUpdate = true; })); return t;
}
/** Fondo de un lugar 2D (ver catálogo), desenfocado para que la persona 3D destaque. */
const fondo2d = (ficha, desenfoque = 6) => lamina(desenfoque ? d2.borroso(d2.fondoFijo(ficha), desenfoque) : d2.fondoFijo(ficha));
