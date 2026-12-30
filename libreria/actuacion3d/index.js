// GENERADO por scripts/generar_actuacion3d.mjs desde .agents/skills/vc-directo/base/web. No se edita aquí. Uso: GUIA.md de esta carpeta.
import * as T from 'three';
import * as pz from '@libreria/piezas3d/index.js';
import * as d2 from '@libreria/personajes2d/index.js';
import { escenario as lugar2d } from '@libreria/escenarios2d/index.js';
import { iluminar } from '@motor/fotografias.js';
import { crearCieloNoche } from '@libreria/cielo3d/index.js';
const v3=(x,y,z)=>new T.Vector3(x,y,z);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const back=x=>{x=cl(x);const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
const raizDe = (o) => o.marco || o.grupo || o.g || o;

/** Actores, gestos, agarres y cámara sobre la escena de cualquier video 3D. En metros. */
export function crearActuacion({ escena: S2, camara: C2, renderizador: R, luces = false, ancho: W = 1080, alto: H = 1920 }) {
const C = C2, AL = {}, MITAD = 0, VIDEO = { fondo: S2.background || '#dfe7ea' };
const luces2 = luces ? pz.crearLuces(S2, { relieve: true, lampara: [.35, 2.25, .85] }) : { poner: () => S2.environmentIntensity, seguir() {} };
R.localClippingEnabled = true;
const reset = () => restaurar();
const TAM = { detalle: 6.5, primer: 10, medio: 14, amplio: 21 };
const TAM_M = { detalle: 1.3, primer: 2.0, medio: 3.3, amplio: 5.4 }, ALTO_M = { detalle: -.06, primer: -.12, medio: -.36, amplio: -.86 };
const CA = () => (MUNDO === 'm' ? C2 : C);
const ALTO = { detalle: -.35, primer: -.75, medio: -1.25, amplio: -1.6 };
// cine: arranca con suavidad y sigue en marcha hasta el corte, sin frenar al final de cada plano
const CURVA = { suave: (k) => ss(0, 1, k), rebote: back, lineal: (k) => k, cine: (k) => (k < .25 ? 2 * k * k : k - .125) / .875, llega: (k) => 1 - (1 - k) ** 3 };

/* La cámara pesa: no copia cada cabeceo. Antes de dibujar un plano, conPasado() lo recorre y aquí se anota por dónde pasa lo que se mira;
   luego, si apenas se mueve, el encuadre queda fijo, y si se desplaza, lo acompaña con retraso cero y sin temblar. */
const TRAZOS = new Map(); let TRAZO = null, RASTREO = null;
/** Reloj de verdad mientras la acción va a cámara lenta: la cámara, los títulos y la voz lo siguen a él. Lo pone ralentizar(), de director.js. */
let REAL = null;
const QUIETO = .08, SIGMA = .32; // metros que puede moverse sin que la cámara reaccione · segundos de suavizado
/** Dónde está `clave` (persona o nombre) para la cámara. P: su sitio en este fotograma. */
function conPeso(clave, P) {
  const p = Array.isArray(P) ? P : [P.x, P.y, P.z]; if (RASTREO) { if (!RASTREO.has(clave)) RASTREO.set(clave, []); RASTREO.get(clave).push([RELOJ.u, ...p]); return p; }
  const l = TRAZO?.get(clave); if (!l || l.length < 2) return p;
  l.centro ??= [1, 2, 3].map((i) => { const v = l.map((q) => q[i]); return (Math.min(...v) + Math.max(...v)) / 2; }); l.fijo ??= l.every((q) => Math.hypot(...l.centro.map((c, i) => q[i + 1] - c)) < QUIETO); if (l.fijo) return l.centro;
  let w = 0; const r = [0, 0, 0]; for (const [t, ...q] of l) { const k = Math.exp(-(((RELOJ.u - t) / SIGMA) ** 2) / 2); w += k; q.forEach((v, i) => { r[i] += v * k; }); } return r.map((v) => v / w);
}
/** Cuánto puede cambiar algo en `dur` segundos sin pasar de `tope` por segundo. */
const sinPrisa = (cambio, dur, tope) => Math.sign(cambio) * Math.min(Math.abs(cambio), tope * dur * .875);

/** Encuadre sobre un personaje o un punto [x,y,z]. az, el y rollo en grados. */
function enc(quien, tam = 'medio', o = {}) {
  if (MUNDO === 'm') { // en metros: la persona se posa antes de pedir el encuadre
    const p = quien.cabeza ? v3(...conPeso(quien, quien.cabeza.getWorldPosition(v3(0, 0, 0)))) : v3(...quien), baja = quien.cabeza ? ALTO_M[tam] : 0;
    return { mira: [p.x, p.y + baja, p.z], d: TAM_M[tam], az: 0, el: 0, rollo: 0, fov: 30, ...o };
  }
  const mira = Array.isArray(quien) ? quien : [quien.g.position.x, quien.g.position.y + ALTO[tam], quien.g.position.z];
  return { mira, d: TAM[tam], az: 0, el: 0, rollo: 0, fov: 30, ...o };
}
function camara(s) {
  if (PULSO) { const { u, k } = PULSO, v = (n, f) => k * pz.vaiven(u * f, n); s = { ...s, az: (s.az || 0) + 1.3 * v(3, 1.1), el: (s.el || 0) + 1 * v(5, 1.3), rollo: (s.rollo || 0) + .7 * v(7, .8), mira: s.mira.map((q, i) => q + (i < 2 ? .012 * (s.d || 3) * v(11 + i * 6, 1.2) : 0)) }; }
  const r = Math.PI / 180, C = CA(), e = MUNDO === 'm' ? pz.encuadreDe(s) : { piso: null, ...s };
  C.position.set(...pz.posicionDe(e)); NITIDO = e.foco || 0;
  C.up.set(Math.sin(e.rollo * r), Math.cos(e.rollo * r), 0); C.fov = e.fov; C.lookAt(...e.mira); C.updateProjectionMatrix(); alPublico();
}
/** Metros de más que quedan nítidos detrás de quien actúa (clave `foco`). */
let NITIDO = 0;
/** Metros hasta lo único nítido (0: apagado) · estela del barrido, en anchos de pantalla · { u, k }: cámara al hombro. Los pone camaraPlano(). */
let ENFOQUE = 0, BARRE = 0, PULSO = null;
/** Ángulo del plano para la luz: uno solo por plano, así las sombras no se mueven cuando se mueve la cámara. */
let AZ_LUZ = 0;
/** De un encuadre a otro. Nunca queda quieta del todo. */
function toma(u, a, b = a, dur = 1.5, curva = 'suave') {
  AZ_LUZ = dur < .6 ? b.az : (a.az + b.az) / 2;
  const k = CURVA[curva](cl(u / dur));
  const s = {};
  for (const n of ['d', 'az', 'el', 'rollo', 'fov']) s[n] = lerp(a[n], b[n], k);
  s.mira = a.mira.map((v, i) => lerp(v, b.mira[i], k)); s.foco = lerp(a.foco || 0, b.foco || 0, k);
  s.az += u * .7;
  camara(s);
}
const acercar = (u, s, dur = 2) => toma(u, s, { ...s, d: s.d * .76 }, dur);
const alejar = (u, s, dur = 2, desde = .7) => toma(u, { ...s, d: s.d * desde }, s, dur);
/** Acercamiento de énfasis: entra deprisa, frena sin rebotar y sigue avanzando apenas. */
const golpe = (u, s, dur = 2) => { const k = CURVA.llega(cl(u / .5)), d = s.d * (1 + .16 * (1 - k) - .03 * cl(u / dur)); toma(u, { ...s, d }, { ...s, d }, dur); };
const orbitar = (u, s, grados = 30, dur = 2.5) => toma(u, { ...s, az: s.az - grados / 2 }, { ...s, az: s.az + grados / 2 }, dur);
const grua = (u, s, desde = -18, dur = 2) => toma(u, { ...s, el: desde }, s, dur);
const travelling = (u, s, dx = 2, dur = 2.5) => toma(u, { ...s, mira: [s.mira[0] - dx / 2, s.mira[1], s.mira[2]] }, { ...s, mira: [s.mira[0] + dx / 2, s.mira[1], s.mira[2]] }, dur, 'lineal');
const barrido = (u, s, lado = 1) => toma(u, { ...s, az: s.az + 35 * lado, d: s.d * 1.08 }, s, .5, 'llega');
const hombro = (u, desde, hacia, dur = 2) => {
  if (MUNDO === 'm') { // detrás del hombro de `desde`, mirando a `hacia`
    const A = v3(...conPeso(desde, cabezaDe(desde))), B = v3(...conPeso(hacia, cabezaDe(hacia))), v = B.clone().sub(A).setY(0).normalize(), l = Math.sign(A.x - B.x) || 1, D = Math.max(.5, Math.hypot(B.x - A.x, B.z - A.z)), x = .30 * (D + .95) / D, s = pz.encuadreDe({ pos: [A.x - v.x * .95 - v.z * x * l, Math.max(A.y, B.y) + .1, A.z - v.z * .95 + v.x * x * l], mira: [B.x, B.y - .12, B.z], fov: 34 }); // el hombro ocupa el borde y no la cara de quien se mira
    toma(u, s, { ...s, d: s.d * .93 }, dur); return;
  }
  const l = Math.sign(desde.g.position.x - hacia.g.position.x) || 1; const s = enc(hacia, 'primer', { az: 32 * l, d: 12 }); toma(u, s, { ...s, d: 10.6 }, dur);
};
const temblor = (u, fuerza = .14) => { const C = CA(), k = fuerza * (MUNDO === 'm' ? .2 : 1) * Math.exp(-u * 5); C.position.x += k * Math.sin(u * 71); C.position.y += k * Math.cos(u * 57); };

/* ---------- plano secuencia (mundo en metros) */
const cabezaDe = (p) => { p.marco.updateMatrixWorld(true); return p.cabeza.getWorldPosition(v3(0, 0, 0)); };
/** Desde abajo, mirando hacia arriba: agranda a quien se mira. alto: a cuánto del suelo va la cámara; o.d: a cuántos metros. */
function contrapicado(quien, tam = 'medio', { az = 0, alto = .28, d = TAM_M[tam] * .62, ...o } = {}) {
  const p = quien.cabeza ? v3(...conPeso(quien, cabezaDe(quien))) : v3(...quien), r = az * Math.PI / 180;
  return { mira: [p.x, p.y + (quien.cabeza ? ALTO_M[tam] * .5 : 0), p.z], pos: [p.x + d * Math.sin(r), alto, p.z + d * Math.cos(r)], fov: 46, ...o };
}
/** Acompaña a quien camina, por su mismo camino (así cruza las puertas con él). paso: lo que devolvió camina(). detras en metros; negativo, delante y mirándolo. lado: metros hacia su izquierda. */
function seguir(paso, { detras = 1.6, lado = 0, alto = 1.5, mira = 1.25, fov = 46, ...o } = {}) {
  const { s, en } = paso.via, C = en(s - detras), A = en(s), F = en(s + (detras > 0 ? .9 : 0)), B = en(s - detras + .3), l = Math.hypot(B[0] - C[0], B[2] - C[2]) || 1, dx = (B[0] - C[0]) / l, dz = (B[2] - C[2]) / l;
  return { pos: [C[0] + dz * lado, C[1] + alto, C[2] - dx * lado], mira: [F[0], A[1] + mira, F[2]], fov, ...o };
}
/** Primera persona: la cámara en sus ojos. mira: punto, pieza o persona; sin él, hacia donde apunta su cabeza. Las manos que se ven son las suyas (`gente`). lado: metros hacia su izquierda, fuera de la cabeza. */
function ojos(p, { mira = null, fov = 58, lado = 0, lejos = 1.2, ...o } = {}) {
  const c = cabezaDe(p), f = v3(0, 0, 1).transformDirection(p.cabeza.matrixWorld), a = mira ? PUNTO(mira).clone() : c.clone().addScaledVector(f, lejos), v = a.clone().sub(c).normalize(), izq = v3(0, 1, 0).cross(v).normalize();
  if (!lado) c.addScaledVector(v.setY(v.y * .3).normalize(), .1); c.addScaledVector(izq, lado); a.addScaledVector(izq, lado * .4);
  return { pos: c.toArray(), mira: a.toArray(), fov, ...o };
}
/** Entra en sus ojos (o sale) por un lado de la cabeza, sin atravesarla. t: cuándo está dentro (o cuándo empieza a salir). lado: 1 su izquierda, -1 su derecha. */
const entraEnOjos = (p, t, { lado = 1, dura = .6, ...o } = {}) => [{ t: t - dura, ...ojos(p, { ...o, queda: 0, lado: .42 * lado }) }, { t, ...ojos(p, o) }];
const saleDeOjos = (p, t, { lado = 1, dura = .45, ...o } = {}) => [{ t, ...ojos(p, o) }, { t: t + dura, ...ojos(p, { ...o, lado: .42 * lado }) }];
/** Cabezas apagadas porque la cámara está dentro o pegada: restaurar() las vuelve a encender. */
const SIN_CABEZA = [];
/**
 * Plano secuencia: recorrido(u, [{ t: 0, ...enc(ana, 'medio') }, { t: 3, ...seguir(paso) }, ...entraEnOjos(ana, 6), { t: 10, ...enc(ana, 'amplio', { el: 30 }) }]).
 * Cada clave dice cuándo llega; la cámara no frena entre ellas salvo que lleve `queda`. mano: pulso de cámara al hombro (0 a 1). luz: ángulo del sol (az), fijo en todo el plano.
 */
function recorrido(u, claves, { mano = .25, luz = 0 } = {}) {
  AZ_LUZ = luz; const s = pz.recorrer(u, claves);
  s.az += mano * .9 * pz.vaiven(u * .7, 3); s.el += mano * .7 * pz.vaiven(u * .8, 5); s.rollo += mano * .5 * pz.vaiven(u * .5, 7);
  const P = v3(...pz.posicionDe(s)), F = v3(...s.mira).sub(P).normalize();
  for (const p of GENTE) if (p.marco.visible) { const c = cabezaDe(p).sub(P); if (c.length() < .5 && c.dot(F) < .35 * c.length()) for (const o of [p.cabeza, p.cuello?.isObject3D ? p.cuello : null]) if (o?.visible) { o.visible = false; SIN_CABEZA.push(o); } }
  camara(s);
}
const SOLIDOS = [];
const solido = (p, nombre) => { const o = raizDe(p); o.userData.solido = nombre; SOLIDOS.push(o); return p; };
// Puente con lo que ya existe en VIDEOCODE: personajes de cuerpo entero, piezas 3D de otros videos y dibujo 2D.
// pz = @libreria/piezas3d · d2 = @libreria/personajes2d · lugar2d = @libreria/escenarios2d







let MUNDO = null; // null: los dos de medio cuerpo · 'm': mundo en metros · { svg }: plano 2D
let PARTIDA = null, CARAS = [];
const PIEZAS = [], GENTE = [], PENDIENTES = [];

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
async function cargarLetra2d() { const b = new Uint8Array(await (await fetch('/libreria/fuentes/bricolage-grotesque-800.woff2')).arrayBuffer()); let s = ''; for (const x of b) s += String.fromCharCode(x); letra2d = `data:font/woff2;base64,${btoa(s)}`; }
/** Dibujo 2D fijo como textura: fondo de mundo({ fondo }) o mapa de un plano 3D (cuadro, pantalla, cartel). Se crea en escenario(). */
function lamina(svg, w = 720, h = 1280) {
  const c = document.createElement('canvas'); c.width = w * 1.5; c.height = h * 1.5; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  PENDIENTES.push(LETRA.then(() => imagen(svg, w, h)).then((i) => { const x = c.getContext('2d'), m = c.width * .035; x.drawImage(i, -m, -m, c.width + 2 * m, c.height + 2 * m); /* el desenfoque deja el borde transparente: queda fuera */ t.needsUpdate = true; })); return t;
}
/** Fondo de un lugar 2D (ver catálogo), desenfocado para que la persona 3D destaque. */
const fondo2d = (ficha, desenfoque = 6) => lamina(desenfoque ? d2.borroso(d2.fondoFijo(ficha), desenfoque) : d2.fondoFijo(ficha));

/** En Flash la letra se carga antes de empezar; aquí la espera cada dibujo 2D. */
const LETRA = cargarLetra2d();
/* ---------- gestos con nombre y acciones con peso (personas en metros)
   Un gesto es un momento más de gente(): { t: .4, gesto: 'señalar', dura: 1.6, lado: 'D', ... }. Entra, se sostiene y vuelve a lo de antes (`queda: true`: no vuelve). */
const USOS = []; // gestos en marcha en este fotograma: `revisar` cuenta cuántas veces sale cada uno
const DEDOS = pz.POSES_MANO, CERRADO = DEDOS.uno.d[1];
const CUENTA = [DEDOS.puño, DEDOS.uno, DEDOS.dos, { d: [DEDOS.dos.d[0], [0, .05, .04, .02], [.02, .06, .05, -.16], CERRADO], p: DEDOS.dos.p }, { d: DEDOS.abierta.d, p: DEDOS.dos.p }, DEDOS.abierta];
const PUNTOS = new WeakMap();
/** Punto de la piel o del pelo (coordenadas de la cabeza) que encuentra un rayo de `desde` a `hacia`. */
function enPiel(p, clave, desde, hacia) {
  const m = PUNTOS.get(p) || new Map(); PUNTOS.set(p, m); if (m.has(clave)) return m.get(clave);
  const C = p.cabeza; C.updateWorldMatrix(true, true); const A = C.localToWorld(v3(...desde)), B = C.localToWorld(v3(...hacia)), r = new T.Raycaster(A, B.clone().sub(A).normalize(), 0, A.distanceTo(B));
  const h = r.intersectObject(C, true).find((x) => { for (let o = x.object; o && o !== C.parent; o = o.parent) if (!o.visible) return false; return true; });
  const q = h ? C.worldToLocal(h.point.clone()).toArray() : hacia; m.set(clave, q); return q;
}
/** Mano pegada a un punto de la cabeza: la sigue aunque gire o respire. q: qué parte de la mano toca (local de la mano; +x, el lado del pulgar). dedos y palma, mirando desde la cabeza. */
function enCabeza(p, s, punto, q, { dedos, palma, pose, codo }) {
  const c = pz.centroPuño({ en: [0, 0, 0], dedos, palma, escala: p.ficha.mano, lado: -s }, q), esc = p.cabeza.scale.y;
  return { loc: true, cab: 1, enCab: [punto[0] - c.x / esc, punto[1] - c.y / esc, punto[2] - c.z / esc], en: [s * .30, p.ficha.hombro[1] - .12, .38], dedos, palma, pose, codo };
}
const libre = (en, dedos, palma, pose, codo) => ({ loc: true, en, dedos, palma, pose, ...(codo && { codo }) });
/** s: 1 si actúa la izquierda, -1 la derecha. h: altura del hombro; L: largo del brazo. Devuelve { antes, llega, sigue: [[fracción de la pausa, cambios, segundos]] }. */
const GESTOS = {
  'señalar': (p, s, { h, L, M, S, o }) => {
    let d = v3(...(o.hacia || [s * .5, .05, 1])); if (o.a) d = p.marco.worldToLocal(v3(...o.a)).sub(v3(o.x, 0, o.z)).applyAxisAngle(v3(0, 1, 0), -o.giro).divideScalar(p.grupo.scale.y).sub(v3(0, p.alto, 0)).sub(S); d.normalize();
    const f = d.toArray(), en = S.clone().addScaledVector(d, L * .87).toArray(), ojo = [Math.max(-.6, Math.min(.6, Math.atan2(d.x, d.z) * .55)), d.y * .5];
    return { antes: { [M(s)]: libre([s * .24, h - .16, .26], [-s * .2, .3, .9], [-s * .5, -.8, 0], 'puño'), tuerce: -ojo[0] * .25 }, llega: { [M(s)]: libre(en, f, [-s * .25, -1, d.y], 'uno'), cabeza: [-ojo[1], ojo[0], 0], tuerce: ojo[0] * .12, inclina: .05, peso: s * .25 }, sigue: [[.35, { [M(s)]: libre(S.clone().addScaledVector(d, L * .79).toArray(), f, [-s * .25, -1, d.y], 'uno') }, .16], [.5, { [M(s)]: libre(en, f, [-s * .25, -1, d.y], 'uno') }, .18]] };
  },
  'encoger hombros': (p, s, { h }) => {
    const m = (l) => libre([l * .47, h - .30, .26], [l * .72, .12, .62], [-l * .1, 1, .12], 'abierta', [l * .35, -1, -.35]);
    return { antes: { hombros: -.012, baja: .012 }, llega: { manoI: m(1), manoD: m(-1), hombros: .062, cabeza: [.04, s * .10, s * .17], cara: CARA.duda }, sigue: [[.55, { hombros: .045, cabeza: [.06, -s * .10, s * .12] }, .4]] };
  },
  'taparse la nariz': (p, s, { M }) => {
    const n = enPiel(p, 'nariz', [0, p.ficha.nariz?.y ?? -.1, 1.2], [0, p.ficha.nariz?.y ?? -.1, 0]), punto = [n[0], n[1] - .012, n[2] - .012];
    return { antes: { cabeza: [-.10, 0, 0], hombros: .015 }, llega: { [M(s)]: enCabeza(p, s, punto, [.050, -.0275, .128], { dedos: [-s * .30, .72, -.62], palma: [-s * .95, -.1, .28], pose: pz.PINZA_CERRADA, codo: [s * .45, -1, .1] }), cabeza: [-.10, -s * .16, s * .05], inclina: -.07, hombros: .03, cara: ASCO, d: .50 }, sigue: [[.45, { cabeza: [-.06, s * .10, -s * .03] }, .4], [.75, { cabeza: [-.10, -s * .12, s * .05] }, .4]] };
  },
  'manos a la cabeza': (p) => {
    const fuera = p.ficha.infantil ? .045 : 0, m = (l) => enCabeza(p, l, enPiel(p, `sien${l}`, [l * 1.2, .52, .10], [0, .10, .0]).map((v, i) => (i ? v : v + l * fuera)), /* cabeza grande y brazo corto: sin separarla, la manga rozaba la mejilla */ [0, -.044, .10], { dedos: [-l * .50, .72, -.42], palma: [-l * .80, -.52, .05], pose: 'copa', codo: [l * 1, -.25, .25] });
    return { antes: { baja: .02, cabeza: [.08, 0, 0] }, llega: { manoI: m(1), manoD: m(-1), cabeza: [-.05, 0, 0], inclina: -.04, hombros: .02, cara: CARA.susto, d: .46 }, sigue: [[.40, { cabeza: [.03, .16, .03], inclina: .02 }, .4], [.70, { cabeza: [.03, -.16, -.03] }, .45]] };
  },
  'brazos cruzados': (p, s, { h, M }) => {
    const y = h - .20, z = (p.vestido?.radio || p.rTorso || (() => .31))(y) * p.ficha.hondo + (p.frente?.(y) || 0), a = p.ficha.rManga[0], x = p.ficha.hombro[0] * .56;
    return { antes: { inclina: .03 }, llega: { [M(-s)]: libre([s * x, y - .045, z + a * 1.25], [s * .88, .32, -.34], [0, -.2, -1], 'apoyada', [-s * .9, -.5, .35]), [M(s)]: libre([-s * x, y + .035, z + a * 2.6], [-s * .86, .22, -.46], [0, -.2, -1], 'apoyada', [s * .9, -.5, .42]), inclina: -.05, peso: s * .55, cabeza: [-.05, s * .12, s * .07], hombros: .012, cara: CARA.enojo }, sigue: [[.55, { cabeza: [-.02, -s * .08, -s * .05], peso: s * .3 }, .5]] };
  },
  'contar con los dedos': (p, s, { h, M, o, pausa }) => {
    const n = Math.min(5, o.hasta || 3), en = [s * .34, h + .02, .36], m = (i, dy = 0) => libre([en[0], en[1] + dy, en[2]], [-s * .10, 1, .10], [-s * .25, -.08, 1], CUENTA[i], [s * .5, -1, -.2]);
    return { antes: null, llega: { [M(s)]: m(0), cabeza: [.02, s * .16, 0] }, sigue: Array.from({ length: n }, (_, i) => [[i / n, { [M(s)]: m(i + 1, .035), cabeza: [.07, s * .16, -s * .04] }, .15], [(i + .45) / n, { [M(s)]: m(i + 1), cabeza: [-.01, s * (.16 - .05 * i), s * .03] }, .18]]).flat() };
  },
  ofrecer: (p, s, { h, M, o }) => {
    const m = (l) => libre([l * .20, h - .30, .58], [-l * .08, .04, 1], [-l * .12, 1, 0], { d: DEDOS.copa.d.map((d) => d.map((x, i) => (i === 3 ? x : x * .7))), p: DEDOS.abierta.p }, [l * .5, -1, -.2]), quieta = libre([-s * .06, h - .24, .34], [s * .8, .35, -.3], [0, -.1, -1], 'apoyada', [-s * .8, -.7, .1]);
    return { antes: { [M(s)]: libre([s * .22, h - .34, .26], [-s * .3, .1, .9], [-s * .3, 1, 0], 'relajada') }, llega: { [M(s)]: m(s), ...(o.dos ? { [M(-s)]: m(-s) } : { [M(-s)]: quieta }), inclina: .15, cabeza: [-.06, 0, s * .10], peso: s * .2, cara: CARA.feliz }, sigue: [[.45, { inclina: .19, cabeza: [.02, 0, s * .10] }, .3], [.65, { inclina: .14, cabeza: [-.05, 0, s * .06] }, .35]] };
  },
  rechazar: (p, s, { h, M }) => {
    const m = (z, x = .16) => libre([s * x, h + .02, z], [-s * .12, 1, .22], [-s * .05, -.22, 1], DEDOS.abierta, [s * .6, -1, -.1]);
    return { antes: { [M(s)]: m(.26), inclina: .02 }, llega: { [M(s)]: m(.52), inclina: -.10, tuerce: s * .20, cabeza: [.02, -s * .38, 0], peso: -s * .45, cara: CARA.enojo }, sigue: [[.18, { cabeza: [.02, -s * .12, 0], [M(s)]: m(.52, .10) }, .2], [.36, { cabeza: [.02, -s * .48, 0], [M(s)]: m(.52, .22) }, .2], [.56, { cabeza: [.02, -s * .18, 0], [M(s)]: m(.52, .10) }, .2], [.76, { cabeza: [.04, -s * .42, 0], [M(s)]: m(.53, .16) }, .22]] };
  },
  celebrar: (p, s, { h, L }) => {
    const m = (l, y, z = .10) => libre([l * .54, h + y, z], [-l * .12, 1, .05], [-l * .6, 0, .6], 'puño', [l * 1, -.2, .2]), pecho = (l) => libre([l * .38, h - .14, .24], [-l * .1, .8, .4], [-l * .8, 0, .3], 'puño', [l * .8, -.8, 0]);
    return { sale: .70, antes: { manoI: pecho(1), manoD: pecho(-1), baja: .045, inclina: .10, d: .30 }, llega: { manoI: m(1, L * .74), manoD: m(-1, L * .74), baja: 0, salta: .08, inclina: -.07, cabeza: [-.18, 0, 0], cara: CARA.risa, d: .34 }, sigue: [[0, { salta: 0, d: .20 }, .20], [.30, { baja: .025, manoI: m(1, L * .62, .12), manoD: m(-1, L * .62, .12), cabeza: [-.04, .06, .04] }, .24], [.80, { baja: 0, manoI: m(1, L * .72), manoD: m(-1, L * .72), cabeza: [-.12, -.08, -.05] }, .26]] };
  },
  pensar: (p, s, { h, M }) => {
    const y = -p.ficha.R * (p.ficha.cara?.alto ?? 1.1) * .84, q = enPiel(p, 'menton', [s * .05, y, 1.2], [s * .05, y, 0]), z = (p.vestido?.radio || p.rTorso || (() => .31))(h - .34) * p.ficha.hondo + (p.frente?.(h - .34) || 0);
    const m = (dy) => enCabeza(p, s, [q[0], q[1] - dy, q[2] + dy], [.0365, -.012, .180], { dedos: [-s * .22, .86, -.46], palma: [-s * .55, -.45, -.62], pose: 'uno', codo: [s * .28, -1, .30] });
    return { antes: { cabeza: [.05, 0, 0] }, llega: { [M(s)]: m(0), [M(-s)]: libre([s * .08, h - .40, z + .19], [s * .92, .08, .02], [0, .75, -.65], 'copa', [-s * 1, -.3, .35]), cabeza: [-.05, s * .20, s * .10], peso: -s * .5, cara: { ...CARA.duda, mira: [s * .30, .38] }, d: .54 }, sigue: [[.30, { [M(s)]: m(.035) }, .13], [.40, { [M(s)]: m(0) }, .13], [.55, { cabeza: [-.03, -s * .10, s * .05], cara: { ...CARA.duda, mira: [-s * .28, .34] } }, .45]] };
  },
  'limpiarse la frente': (p, s, { h, M }) => {
    const corto = p.ficha.infantil, y = p.ficha.R * (corto ? .30 : .66), q = (x0) => { const x = corto ? s * .30 + x0 * .3 : x0; return enPiel(p, `frente${x}`, [x, y, 1.2], [x, y, 0]); }, m = (x) => enCabeza(p, s, q(x), [0, .044, .075], { dedos: [-s * .96, .10, -.12 + s * x * .6], palma: [0, -.22, 1], pose: 'relajada', codo: [s * .9, .25, .35] });
    return { antes: { hombros: .02, cabeza: [.12, 0, 0] }, llega: { [M(s)]: m(-s * .10), cabeza: [.06, -s * .10, 0], cara: { ...CARA.triste, abre: .62, mira: [0, -.1] }, d: .56 }, sigue: [[0, { [M(s)]: m(s * .16), cabeza: [.02, s * .14, -s * .06] }, .36], [.46, { [M(s)]: libre([s * .48, h - .24, .36], [s * .35, -.7, .6], [0, -.6, -.7], 'relajada'), hombros: -.02, baja: .015, cabeza: [.10, s * .18, 0] }, .46]] };
  },
  saludar: (p, s, { h, M, pausa }) => {
    const m = (x) => libre([s * (.38 + .05 * x), h + .13, .20], [s * .42 * x, 1, .10], [0, -.05, 1], 'abierta', [s * .8, -1, -.15]), n = Math.max(2, Math.round(pausa / .24));
    return { antes: null, llega: { [M(s)]: m(-1), cabeza: [-.03, s * .06, s * .08], cara: CARA.feliz, peso: s * .25 }, sigue: Array.from({ length: n }, (_, i) => [i / n, { [M(s)]: m(i % 2 ? -1 : 1) }, .23]) };
  },
  aplaudir: (p, s, { h, pausa }) => {
    const m = (l, a) => libre([l * (.052 + a), h - .20 + .03 * a, .36], [-l * .22, .75, .62], [-l, .05, .05], 'abierta', [l, -.7, -.2]), n = Math.max(2, Math.round(pausa / .15) & ~1), k = (a) => ({ manoI: m(1, a), manoD: m(-1, a) });
    return { antes: null, llega: { ...k(.13), inclina: .04, cara: CARA.risa }, sigue: Array.from({ length: n }, (_, i) => [i / n, i % 2 ? { ...k(.12), cabeza: [-.02, 0, .02] } : { ...k(0), cabeza: [.03, 0, 0] }, .14]) };
  },
  explicar: (p, s, { h, M, pausa }) => { // lo que hacen las manos al conversar: una lleva la frase, la otra acompaña más tarde y más bajo
    const n = Math.max(2, Math.round(pausa / .55)), A = [[.30, -.24, .40, .5], [.42, -.18, .34, .9], [.20, -.20, .44, .1], [.36, -.30, .42, .7]], B = [[.24, -.38, .30, .3], [.30, -.33, .32, .7], [.22, -.40, .30, .2], [.34, -.34, .30, .8]];
    const m = (l, [x, y, z, a]) => libre([l * x, h + y, z], [-l * (.35 - .6 * a), .30, .9], [-l * (1 - a), a * .9, .25], a > .6 ? 'abierta' : 'relajada', [l * .6, -1, -.3]);
    return { antes: null, llega: { [M(s)]: m(s, A[0]), [M(-s)]: m(-s, B[0]), inclina: .04, cabeza: [.02, s * .06, 0] }, sigue: Array.from({ length: n }, (_, i) => { const j = (i + 1) % 4, f = i / n; return [[f, { [M(s)]: m(s, A[j]), cabeza: [j % 2 ? .06 : -.02, s * (j - 1.5) * .06, s * (j % 2 ? .05 : -.03)], tuerce: s * (j - 1.5) * .05, peso: (j - 1.5) * .25 }, .32], [f + .13 / Math.max(.6, pausa), { [M(-s)]: m(-s, B[j]) }, .36]]; }).flat() };
  },
  asentir: (p, s, { pausa }) => { const n = Math.max(2, Math.round(pausa / .22)); return { antes: null, llega: { cabeza: [-.05, 0, 0] }, sigue: Array.from({ length: n }, (_, i) => [i / n, { cabeza: [i % 2 ? -.03 : .17 * (1 - .5 * i / n), 0, s * .02] }, .20]) }; },
  negar: (p, s, { pausa }) => { const n = Math.max(3, Math.round(pausa / .24)); return { antes: null, llega: { cabeza: [.03, s * .28, 0], cara: CARA.triste }, sigue: Array.from({ length: n }, (_, i) => [i / n, { cabeza: [.03, (i % 2 ? s : -s) * .30 * (1 - .45 * i / n), 0] }, .23]) }; },
  carcajada: (p, s, { h, M, pausa }) => { // se dobla, se agarra la barriga y los hombros dan sacudidas
    const z = (p.rTorso || (() => .31))(.18) * p.ficha.hondo + (p.frente?.(.18) || 0), n = Math.max(3, Math.round(pausa / .17)), v = libre([s * .02, .20, z + .10], [-s, .1, .15], [0, 0, -1], 'apoyada', [s, -.2, .2]);
    return { antes: { inclina: -.10, cabeza: [-.16, 0, 0], hombros: .02 }, llega: { [M(s)]: v, inclina: .20, cabeza: [-.02, s * .10, s * .08], baja: .03, cara: CARA.risa }, sigue: Array.from({ length: n }, (_, i) => [i / n, { inclina: i % 2 ? .16 : .25, hombros: i % 2 ? .004 : .034, cabeza: [i % 2 ? -.10 : .05, s * .10, s * .08] }, .16]) };
  },
  'mirar la hora': (p, s, { h, M }) => { const m = libre([-s * .06, h - .22, .36], [-s * .95, .12, .10], [0, -.55, -.85], 'puño', [s, -.35, -.05]); return { antes: null, llega: { [M(s)]: m, cabeza: [.34, s * .02, 0], inclina: .05, cara: { ...CARA.duda, mira: [0, -.35] } }, sigue: [[.6, { cabeza: [.02, 0, 0], cara: CARA.susto }, .26]] }; },
  asomarse: (p, s, { h, M }) => { const otra = caido(p, -s); otra.en[1] += .09; return {
    antes: { peso: -s * .25, cabeza: [.05, 0, 0] },
    llega: { [M(-s)]: otra, peso: s * .95, lado: -s * .30, inclina: .10, cabeza: [0, -s * .10, -s * .06], [M(s)]: libre([s * .20, h - .10, .40], [-s * .15, .75, .55], [-s * .2, -.5, .85], 'apoyada'), cara: { ...CARA.susto, abreBoca: 0, dientes: 0, mira: [s * .25, .05] }, d: .55 },
    sigue: [[.35, { cabeza: [0, s * .34, -s * .06], cara: { ...CARA.susto, abreBoca: 0, dientes: 0, mira: [s * .40, 0] } }, .30], [.68, { cabeza: [.02, -s * .24, -s * .02], cara: { ...CARA.susto, abreBoca: 0, dientes: 0, mira: [-s * .35, 0] } }, .28]],
  }; },
};
const ASCO = { ...CARA.asco, mira: [.1, -.15] };
const AL_SALIR = { inclina: 0, lado: 0, tuerce: 0, cabeza: [0, 0, 0], hombros: 0, baja: 0, salta: 0, peso: 0, manoI: null, manoD: null, cara: CARA.calma };
/** Cambia cada momento con `gesto` por los suyos; al salir vuelve a lo que la persona hacía antes. */
function desplegar(p, u, claves) {
  let previa = {}; const r = [];
  for (const c of claves) {
    if (!c.gesto) { previa = { ...previa, ...c }; r.push(c); continue; }
    const { gesto, t = 0, dura = 2, lado = 'D', queda, cara: suya, hacia, a, hasta, dos: ambas, ...resto } = c, hacer = GESTOS[gesto]; if (!hacer) throw new Error(`gesto «${gesto}»: hay ${Object.keys(GESTOS).join(', ')}`);
    previa = { ...previa, ...resto }; const s = ladoDe(lado), F = p.ficha, [x, z] = previa.en || [0, 0], entra = .38, sale = .42, pausa = Math.max(.2, dura - entra - .18 - (queda ? 0 : sale));
    const g = hacer(p, s, { h: F.hombro[1], L: F.brazo[0] + F.brazo[1], S: v3(s * F.hombro[0], F.hombro[1], 0), M: (l) => (l > 0 ? 'manoI' : 'manoD'), pausa, o: { hacia, a, hasta, dos: ambas, x, z, giro: previa.giro || 0 } });
    const fuera = queda ? 0 : g.sale || sale, resta = Math.max(.2, pausa - (queda ? 0 : fuera - sale)); const pon = (t1, d, k) => { const m = { t: t1, d, ...resto, ...k }; if (suya !== undefined) m.cara = suya; else if (!m.cara) delete m.cara; r.push(m); }, tocado = new Set(), nota = (k) => Object.keys(k).forEach((q) => tocado.add(q));
    if (g.antes) { pon(t, .26, g.antes); nota(g.antes); } const T1 = t + (g.antes ? g.antes.d || .17 : 0); pon(T1, entra, g.llega); nota(g.llega);
    const T2 = T1 + (g.llega.d || entra); for (const [f, k, d] of g.sigue || []) { pon(T2 + f * resta, d, k); nota(k); }
    if (!queda) { const fin = { t: T2 + resta, d: fuera }; for (const k of tocado) if (k in AL_SALIR) fin[k] = previa[k] ?? AL_SALIR[k]; if (suya !== undefined) fin.cara = suya; r.push(fin); }
    if (u >= t && u <= t + dura) USOS.push({ p: p.nombre, gesto });
  }
  return r;
}

/* ---------- acciones con peso: el peso pasa de una pierna a otra, las rodillas amortiguan y los brazos compensan */
/** Manos a los lados de un bulto de `ancho` metros centrado en `centro`. */
function palmas(p, centro, ancho, giro = 0) {
  const e = pz.escalaDe(p), M = (l) => { const s = ladoDe(l), d = girada([s * (ancho / 2 + .044 * e), 0, 0], giro), k = girada([-s * .1, -.12, 1], giro), h = girada([-s, 0, 0], giro), q = pz.centroPuño({ en: [0, 0, 0], dedos: k, palma: h, escala: e }, [0, 0, .07]); return { en: [centro[0] + d[0] - q.x, centro[1] + d[1] - q.y, centro[2] + d[2] - q.z], dedos: k, palma: h, pose: 'apoyada', codo: girada([s, -.25, -.35], giro) }; };
  return { manoI: M('I'), manoD: M('D') };
}
/** Deja el bulto entre las dos palmas ya posadas. alto: del origen del bulto al sitio de las palmas. */
function sostener(p, obj, alto = 0, nombre) {
  const o = raizDe(obj), A = enHueco(p, 'I', [0, -.02, .07]), B = enHueco(p, 'D', [0, -.02, .07]), d = A.clone().sub(B);
  o.rotation.set(0, Math.atan2(-d.z, d.x), 0); o.position.copy(A.add(B).multiplyScalar(.5)).add(v3(0, -alto, 0)); o.updateMatrixWorld(true); toca(p, 'I', obj, nombre); toca(p, 'D', obj, nombre); return obj;
}
const RITMO = 1.16;
/** Un ciclo son dos pisadas: cuánto sube cada pie, hacia qué pierna va el peso (-1 a 1) y el rebote del último pisotón. */
const pisada = (u) => {
  const sube = (f) => { f = ((f % 1) + 1) % 1; return f < .25 ? ss(0, .25, f) : f < .31 ? 1 : f < .43 ? 1 - ((f - .31) / .12) ** 2 : 0; }, c = u / RITMO, m = ((c * 2 - .86) % 1 + 1) % 1; // cada pie cae en .43 de su vuelta
  return { D: sube(c), I: sube(c + .5), peso: Math.sin((c + .035) * Math.PI * 2), golpe: m < .08 ? m / .08 : Math.exp(-(m - .08) * 7) * Math.cos((m - .08) * 9), cual: Math.floor(c * 2) };
};
/** Pisa en el sitio (uvas, ropa, barro). fuerza: 0 quieto, 1 entero. alza: metros que sube el pie. Devuelve la pisada, para salpicar a tiempo (`golpe`, `cual`). */
function pisa(p, u, { en = [0, 0], giro = 0, piso = 0, fuerza = 1, alza = .24, cabeza = [.15, 0], cara: c = CARA.risa } = {}) {
  const e = p.grupo.scale.y, F = p.ficha, flojo = (o) => ({ ...o, D: o.D * fuerza, I: o.I * fuerza, peso: o.peso * fuerza, golpe: o.golpe * fuerza }), q = flojo(pisada(u)), tarde = flojo(pisada(u - .09)), an = e * F.cadera * 1.12, azar = Math.abs(Math.sin(q.cual * 12.9898) * 43758.5453) % 1;
  const P = (x, y, z) => { const [a, , b] = girada([x, 0, z], giro); return [en[0] + a, piso + y, en[1] + b]; };
  const pies = [[-1, q.D], [1, q.I]].map(([l, h]) => [...P(l * an + .012 * l * h, F.tobillo * e + alza * (.88 + .24 * azar) * h, .02 + .05 * h), giro + l * .14, .55 * h * (1 - .4 * h)]);
  const mano = (l, o) => ({ loc: true, en: [l * (.46 - .06 * o), .1 + .2 * o - .025 * tarde.golpe, .03 + .32 * o], dedos: [-l * (.25 + .2 * o), -.35 + .75 * o, .85], palma: [-l, -.1, .1], pose: 'relajada' }), lado = -.085 * q.peso;
  p.posar({ piso: .004, pos: P(.062 * q.peso, p.alto * e - .03 - .04 * q.golpe + .012 * Math.max(q.D, q.I), -.02), giro: giro + .05 * q.peso, inclina: .10 + .05 * Math.max(q.D, q.I) + .05 * q.golpe, lado, tuerce: -.1 * q.peso, cabeza: [cabeza[0] + .06 * tarde.golpe, cabeza[1] + .05 * tarde.peso, -lado * .8 + .03 * tarde.peso], pies, rodillas: [-1, 1].map((l) => girada([l * .22, .25, 1], giro)), manoI: mano(1, tarde.D), manoD: mano(-1, tarde.I), cara: { ...c } });
  return q;
}
/** Levanta un bulto del suelo: se agacha, agarra, hace fuerza, sube con las piernas y lo acomoda contra el cuerpo. de: centro del bulto en el suelo; hasta: altura final; ancho: lo que mide entre las palmas; pesa: 0 a 1. */
function levanta(p, u, obj, { de = [0, .15, .42], hasta = .82, ancho = .4, fondo = .3, alto = 0, giro = 0, t = .2, dura = 2.4, pesa = 1, nombre, cara: c } = {}) {
  const k = dura / 2.4, T = (x) => t + x * k, cerca = fondo / 2 + .25, F = girada([0, 0, 1], giro), pie = [de[0] - F[0] * cerca, de[2] - F[2] * cerca], D = (.62 + .2 * pesa) * k, sube = pz.curva((u - T(1)) / D), cargado = u >= T(.64), duda = pesa * .012 * Math.sin(Math.max(0, u - T(.7)) * 38) * (ss(T(.7), T(.8), u) - ss(T(1.05), T(1.25), u));
  const lejos = cerca + .02 * sube, C = [pie[0] + F[0] * lejos, de[1] + (hasta - de[1]) * sube + .02 * Math.sin(Math.PI * ss(T(1.75), T(2.2), u)) * pesa + duda * .4, pie[1] + F[2] * lejos];
  const agarre = palmas(p, C, ancho, giro), rod = [-1, 1].map((l) => girada([l * .30, .2, .9], giro)), hondo = Math.min(.43, .60 - de[1] * .9), esfuerzo = c || { ...CARA.enojo, abre: .45, abajo: .8, dientes: 1, abreBoca: .03, ancho: .1, linea: 0, pena: .5 };
  gente(p, u, [{ en: pie, giro, cara: c || CARA.calma, cabeza: [.18, 0, 0], abre: .05, rodillas: rod },
    { t: T(0), d: .62 * k, baja: hondo, inclina: .92, cabeza: [-.25, 0, 0], ...agarre },
    { t: T(.66), d: .30 * k, inclina: .84, hombros: .02 * pesa, cara: esfuerzo, peso: .25 * pesa },
    { t: T(1), d: D, seco: true, baja: .05 + .03 * pesa, inclina: .10, cabeza: [.05, 0, 0], peso: -.3 * pesa },
    { t: T(1.72), d: .45 * k, baja: .02, inclina: -.09 * pesa, cabeza: [.10, 0, 0], hombros: 0, peso: .12 * pesa, cara: c || { ...CARA.feliz, abre: .9 } }].map((m) => ({ ...m, ...(u >= T(.5) && agarre) })), { respira: .6 });
  if (cargado) sostener(p, obj, alto, nombre); else { const o = raizDe(obj); o.position.set(de[0], de[1] - alto, de[2]); o.rotation.set(0, giro, 0); }
  return obj;
}
/** Camina cargando un bulto pesado delante: pasos cortos, espalda hacia atrás y el peso sobre la pierna que pisa. */
function carga(p, u, obj, { de, a, t0 = 0, t1 = 3, altura = .82, ancho = .4, fondo = .3, alto = 0, pesa = 1, nombre, cabeza = [.06, 0, 0], cara: c = { ...CARA.enojo, abre: .7, enojo: .4, pena: .5 } } = {}) {
  const e = p.grupo.scale.y, y = p.alto * e, paso = e * (1 - .32 * pesa), r = pz.caminar(u, { de, a, t0, t1, alto: y, tobillo: p.ficha.tobillo * e, paso, separa: .13 * e, F: p.ficha }), g = r.giro, D = Math.hypot(a[0] - de[0], a[1] - de[1]), an = Math.hypot(r.pos[0] - de[0], r.pos[2] - de[1]), vivo = Math.min(1, an / .15, (D - an) / .15) || 0;
  const f = an / paso * Math.PI * 2, W = -Math.sin(f) * vivo * pesa, bote = Math.max(0, Math.cos(f * 2 - .9)) * vivo * pesa, L = girada([1, 0, 0], g), F = girada([0, 0, 1], g), pos = [r.pos[0] + L[0] * .035 * W, r.pos[1] - .035 * pesa - .018 * bote, r.pos[2] + L[2] * .035 * W];
  const C = [pos[0] + F[0] * (fondo / 2 + .20), altura - .022 * Math.max(0, Math.cos(f * 2 - 1.5)) * vivo * pesa, pos[2] + F[2] * (fondo / 2 + .20)];
  p.posar({ ...r, pos, piso: .004, inclina: -.10 * pesa + .03 * bote, lado: -.07 * W, tuerce: .05 * W, cabeza: [cabeza[0] + .05 * bote, cabeza[1], cabeza[2] + .05 * W], ...palmas(p, C, ancho, g), cara: { ...c } });
  return sostener(p, obj, alto, nombre);
}
/** Empuja algo pesado por el suelo: apoya las manos, se inclina, primero no cede y luego avanza a tirones. de y a: [x, z] del origen del objeto; fondo: de su origen a la cara que se empuja; alto: altura de las manos. */
function empuja(p, u, obj, { de, a, t0 = .7, t1 = 3.5, fondo = .3, alto = .8, ancho = .34, pesa = 1, nombre, cara: c = { ...CARA.enojo, abre: .5, abajo: .7, dientes: 1, abreBoca: .03, ancho: .1, linea: 0 } } = {}) {
  const e = p.grupo.scale.y, D = Math.hypot(a[0] - de[0], a[1] - de[1]), g = Math.atan2(a[0] - de[0], a[1] - de[1]), F = girada([0, 0, 1], g), L = girada([1, 0, 0], g), paso = e * .72, y = p.alto * e, dist = fondo + .50, atras = ([x, z]) => [x - F[0] * dist, z - F[2] * dist];
  const r = pz.caminar(u, { de: atras(de), a: atras(a), t0, t1, alto: y, tobillo: p.ficha.tobillo * e, paso, separa: .17 * e, F: p.ficha }), an = (r.pos[0] - atras(de)[0]) * F[0] + (r.pos[2] - atras(de)[1]) * F[2], vivo = Math.max(0, Math.min(1, an / .12, (D - an) / .12)), f = an / paso * Math.PI * 2;
  const s = an - .030 * pesa * Math.sin(f * 2) * vivo, W = -Math.sin(f) * vivo, fuerza = ss(t0 - .65, t0 - .15, u) * (1 - .55 * ss(t1, t1 + .35, u)), tiembla = pesa * .006 * Math.sin(u * 41) * ss(t0 - .4, t0 - .2, u) * (1 - ss(t0 + .1, t0 + .4, u));
  const O = [de[0] + F[0] * s, de[1] + F[2] * s], o = raizDe(obj); o.position.x = O[0]; o.position.z = O[1]; o.updateMatrixWorld(true);
  const E = pz.escalaDe(p), M = (l) => { const k = ladoDe(l), dd = girada([-k * .10, .93, .30], g), h = girada([0, -.30, .95], g), q = pz.centroPuño({ en: [0, 0, 0], dedos: dd, palma: h, escala: E, lado: -k }, [0, -.046, .06]); return { en: [O[0] - F[0] * fondo + L[0] * k * ancho / 2 - q.x, alto - q.y, O[1] - F[2] * fondo + L[2] * k * ancho / 2 - q.z], dedos: dd, palma: h, pose: 'apoyada', codo: girada([k * .8, -.55, -.2], g) }; };
  const pos = [r.pos[0] + L[0] * .028 * W - F[0] * .10 * fuerza, y - .05 - .10 * fuerza - .012 * Math.max(0, Math.cos(f * 2)) * vivo + tiembla, r.pos[2] + L[2] * .028 * W - F[2] * .10 * fuerza];
  const pies = r.pies.map((q, i) => { const d = (i ? .10 : -.16) * (1 - vivo) - .16; return [q[0] + F[0] * d, q[1], q[2] + F[2] * d, q[3], q[4]]; });
  p.posar({ ...r, pos, pies, giro: g, piso: .004, inclina: .30 + .34 * fuerza + .05 * Math.sin(f * 2) * vivo, lado: -.06 * W, tuerce: .06 * W, hombros: .02 * fuerza, cabeza: [-.22 + .16 * Math.max(0, Math.sin(f * 2)) * vivo, 0, .04 * W], manoI: M('I'), manoD: M('D'), cara: { ...c } });
  toca(p, 'I', obj, nombre); toca(p, 'D', obj, nombre); return obj;
}
/** Un empujón de `empujar()` (fisica.js): lleva las manos a la cara del objeto, acompaña el arranque sin mover los pies y las retira. Antes: cosa.poner(t, …). */
function empujon(p, u, cosa, { ancho = .34, cara: c = { ...CARA.enojo, abre: .5, abajo: .7 } } = {}) {
  const q = cosa.contacto(), F = [q.dir[0], 0, q.dir[1]], g = Math.atan2(F[0], F[2]), L = girada([1, 0, 0], g), e = p.grupo.scale.y, E = pz.escalaDe(p);
  const vuelve = 1 - ss(q.dura + .25, q.dura + .7, q.u), va = ss(-.45, -.02, q.u) * vuelve, fuerza = ss(-.1, q.dura * .8, q.u) * vuelve, avance = q.avance * vuelve;
  const x = q.cara[0] - F[0] * (q.avance + .60 * e) + q.atras[0], z = q.cara[2] - F[2] * (q.avance + .60 * e) + q.atras[1], y = p.alto * e - .03 - .07 * fuerza, meter = avance * .5;
  const mano = (l) => { const k = ladoDe(l), dd = girada([-k * .10, .93, .30], g), h = girada([0, -.30, .95], g), h0 = pz.centroPuño({ en: [0, 0, 0], dedos: dd, palma: h, escala: E, lado: -k }, [0, -.046, .06]);
    const toque = [q.cara[0] + L[0] * k * ancho / 2 - h0.x, q.alto - h0.y, q.cara[2] + L[2] * k * ancho / 2 - h0.z], reposo = [x + L[0] * k * .24 + F[0] * .19, 1.23 * e, z + L[2] * k * .24 + F[2] * .19];
    return { en: reposo.map((v, i) => v + (toque[i] - v) * va), dedos: dd, palma: h, pose: va > .9 ? 'apoyada' : 'relajada', codo: girada([k * .8, -.55, -.2], g) }; };
  const pies = [-1, 1].map((l) => [x + L[0] * l * .13 * e + F[0] * l * .14, p.ficha.tobillo * e, z + L[2] * l * .13 * e + F[2] * l * .14, g + l * .1, 0]); // un pie adelante: firme
  gente(p, u, [{ en: [x, z], giro: g, pos: [x + F[0] * meter, y, z + F[2] * meter], piso: .004, pies, inclina: .08 + .3 * fuerza, cabeza: [-.15 * fuerza, 0, 0], manoI: mano('I'), manoD: mano('D'), cara: c }]);
  if (q.u >= 0 && q.u <= q.dura) { toca(p, 'I', q.obj, q.nombre); toca(p, 'D', q.obj, q.nombre); }
}

/* ---------- deportes y caídas (libreria/personajes3d/deportes.js). `t`, en segundos del plano; cada una declara qué toca, para que `revisar` lo mida */
/** Lanza `bola` hacia `a` [x, y, z] y la suelta en `t`. `recoge: true`: antes la toma del suelo. Devuelve el vuelo: { suelta, llega, golpes, fin, en(t) }. */
function lanza(p, u, bola, o = {}) { const r = pz.lanza(p, u, bola, o); if (r.enMano) for (const l of r.manos) toca(p, l, bola, o.nombre || 'la pelota'); return r; }
/** Atrapa con las dos manos lo que `viene` de lanza, patea o batea, que debe ir a pz.puntoDeAtrapar(p, { en, giro }). Va después de quien la lanzó. */
function atrapa(p, u, bola, o = {}) { const r = pz.atrapa(p, u, bola, o); if (r.tiene) for (const l of ['I', 'D']) toca(p, l, bola, o.nombre || 'la pelota', 3); return r; }
/** Patea `bola`, quieta en `pelota` [x, z], hacia `a`, en el segundo `t`. Empieza dos pasos atrás, en `desde`. */
const patea = (p, u, bola, o = {}) => pz.patea(p, u, bola, o);
/** Batea lo que `viene` de lanza hacia `a`; quien lanza apunta a pz.puntoDeBateo(p, { en, lanzador }). `falla: true`: le pasa de largo. */
function batea(p, u, bate, bola, o = {}) { const r = pz.batea(p, u, bate, bola, o); for (const l of r.sujeta) toca(p, o.lado === 'I' ? (l === 'I' ? 'D' : 'I') : l, bate, 'el bate'); return r; }
/** Se cae en `t` hacia 'atras', 'frente' o 'lado' y, con `levanta`, se pone de pie. Devuelve { golpes, enSuelo, dePie, fin }. */
const cae = (p, u, o = {}) => pz.cae(p, u, o);
/** Hace un ejercicio por nombre (pz.EJERCICIOS_HECHOS) con el cuerpo centrado en `en`. mancuernas: [izquierda, derecha] · barra · dominadas · estera: las coloca. Devuelve { rep, fase, k, fin, golpes }. */
function ejercita(p, u, que, { en = [0, 0], giro = 0, piso = 0, estera = null, ...o } = {}) {
  const q = pz.DATOS_EJERCICIO[pz.nombreDeEjercicio(que)], k = q.corre * cl(p.alto * p.grupo.scale.y / .86, .4, 1.2), desde = [en[0] - Math.sin(giro) * k, en[1] - Math.cos(giro) * k];
  if (estera) { const m = raizDe(estera); m.position.set(en[0], piso, en[1]); m.rotation.y = giro; m.updateMatrixWorld(true); }
  const r = pz.ejercicio(p, u, que, { ...o, en: desde, giro, piso: piso + (estera?.alto || 0) });
  ['I', 'D'].forEach((l, i) => { if (o.mancuernas) toca(p, l, o.mancuernas[i], 'la mancuerna'); if (o.barra) toca(p, l, o.barra, 'la barra'); if (o.dominadas) toca(p, l, o.dominadas, 'la barra de dominadas'); }); return r;
}

/** Un plano: f(t, u) coloca y mueve; u es el tiempo dentro del plano. Cada fotograma sale igual en cualquier orden. */
const plano = (numero, inicio, f, t) => conPasado(numero, [inicio, f], t);
/** Espera a que terminen de cargar los fondos 2D. */
const listo = () => Promise.all(PENDIENTES);
return { persona, pieza, prestar, mundo, restaurar, cara, CARA, gente, camina, sienta, acostado, toca, juntos, asir, empuña, alOido, pellizca, pende, cuelga, lleva, aprieta, pisa, levanta, carga, empuja, empujon, lanza, atrapa, patea, batea, cae, enc, camara, toma, acercar, alejar, golpe, orbitar, grua, travelling, barrido, temblor, hombro, contrapicado, seguir, ojos, entraEnOjos, saleDeOjos, recorrido, solido, fondo2d, lamina, plano, listo };
}
