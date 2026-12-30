// Lo común a todos los beats: fábrica de beats por planos, tiempos por palabra, cámara, pasos con los pies apoyados, jarra en brazos, subtítulos y rótulos. Cómo se usa: FICHA_ESCENAS.md.
import * as THREE from 'three';
import { ANCLAS } from './anclasPalabras.js';
import { crearCocina } from './cocina.js';
import { crearCasaTuya } from './casa_tuya.js';
import { manosJarra } from './agarres.js';

export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); }, mez = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
/** Subida y bajada: 0 → 1 → 0. sube, queda, baja en segundos. */
export const golpe = (t, t0, sube, queda, baja) => suave(t0, t0 + sube, t) * (1 - suave(t0 + sube + queda, t0 + sube + queda + baja, t));
/** Vaivén que se apaga (el agua tras un tirón). */
export const amortigua = (t, t0, { hz = 2.4, dura = 0.5 } = {}) => (t < t0 ? 0 : Math.sin((t - t0) * 6.283 * hz) * Math.exp(-(t - t0) / dura));
/** Segundo del beat en que la voz empieza a decir la palabra (`n`: cuál, si se repite). */
export const dice = (id, palabra, n = 0) => { const q = (s) => s.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase(), w = ANCLAS[id].palabras.filter((p) => q(p.txt) === q(palabra))[n]; if (!w) throw new Error(`[${id}] la voz no dice «${palabra}»`); return w.t0; };

let base = null, capa = null, C = null, casa11 = null, subt = null, rot = null, marcas = null;
export function iniciar(b, contenedor) { base = b; capa = document.createElement('div'); capa.style.cssText = 'position:absolute;inset:0;z-index:10000;pointer-events:none'; contenedor.appendChild(capa); subt = crearSubtitulos(); rot = crearRotulo(); marcas = new Map(); }
/** La cocina se fabrica una sola vez, con el primer beat que la pide; la casa del 11, solo si se llega al 11. */
let fijos = null; // lo que hay en la escena al nacer la cocina; lo que un beat añade después se oculta en cada fotograma y A.mundo enseña solo lo que su plano nombra
export const cocina = () => { if (!C) { C = crearCocina(base); fijos = new Set(base.escena.children); } return C; }, casaTuya = () => (casa11 ||= crearCasaTuya(cocina().A));

/**
 * beat('beat_02', (C) => ({ planos: [[0, (t, u) => {…}], [1.4, (t, u) => {…}]], rotulo: [[t0, t1, 'TEXTO']], caras: () => [C.carmen] }))
 * Cada plano: [segundo en que empieza, { tipo } (lo que se ve: PG, PM, PP, PD…; lo lee `npm run ritmo`), qué pasa]. Dentro, primero C.preparar, después las personas y al final C.camaraEn o camara().
 */
export function beat(id, construir) {
  const n = Number(id.slice(-2)); return { id, duracion: ANCLAS[id].duracion, crear() { const c = cocina(), B = construir(c); return { id, duracion: ANCLAS[id].duracion, actualizar(ctx, t) {
    let i = B.planos.length - 1; while (i > 0 && t < B.planos[i][0] - 1e-6) i -= 1; foco(null); c.corte(false); for (const o of base.escena.children) if (!fijos.has(o) && !o.isLight) o.visible = false;
    c.A.plano(n * 10 + i + 1, B.planos[i][0], B.planos[i].at(-1), t); subt(id, t); rot(B.rotulo || [], t); marcar(B.caras?.(t) || [c.carmen, c.nieto]);
  } }; } };
}
/** Beat sin hacer: la cocina vista de lejos, para que el proyecto abra. */
export const relleno = (id) => beat(id, (c) => ({ planos: [[0, (t) => { c.preparar({ t, centro: 'mesa', personas: [] }); c.camaraEn([-2.3, 1.9, 0.6 - 0.05 * t], [-3.1, 0.95, -3.6], 58); }]], rotulo: [[0, 99, 'EN OBRA']] }));

/** Nitidez a `d` metros de la cámara (`zona` nítida alrededor); null: todo nítido. */
export const foco = (d, { zona = 0.18, rango = 1.6, radio = 9 } = {}) => base.configurarDesenfoqueOptico?.(d === null ? { activo: false } : { activo: true, autoFoco: false, distanciaFoco: d, zonaNitida: zona, rangoDesenfoque: rango, radioMaxPx: radio });
/** Cámara por claves [[segundo, de, a, fov], …] en coordenadas de la casa, con un pulso leve de mano. Devuelve { de, a, fov }. */
export function toma(u, claves, { pulso = 0.004, golpe: g = 0 } = {}) {
  let i = 0; while (i < claves.length - 2 && u > claves[i + 1][0]) i += 1; const p = claves[i], q = claves[i + 1] || p, k = q === p ? 0 : suave(p[0], q[0], u), v = (f, s) => Math.sin(u * f + s) + 0.6 * Math.sin(u * f * 1.9 + s * 2.3);
  const de = mez(p[1], q[1], k), a = mez(p[2], q[2], k); return { de: [de[0] + pulso * v(2.1, 0), de[1] + pulso * v(2.7, 1.3) + g * 0.02 * Math.sin(u * 70), de[2] + pulso * v(1.8, 4)], a: [a[0], a[1] + g * 0.03 * Math.sin(u * 61 + 1), a[2]], fov: mez(p[3], q[3] ?? p[3], k) };
}

/** Cuerpo que cambia de sitio paso a paso: un pie se planta y el otro viaja; sirve para girar, retroceder y dar medio paso. claves: [[segundo, [x, z] de la casa, giro], …] (un paso por tramo). Devuelve { en, giro, pies } para A.gente. */
export function pasos(p, u, claves, { alza = 0.055, primero = -1 } = {}) {
  const e = p.grupo.scale.y, F = p.ficha, an = e * F.cadera * 1.1, ad = e * 0.02, K = claves.map(([t, en, giro]) => ({ t, en: C.piso(en), giro }));
  const planta = (k, q) => { const s = Math.sin(k.giro), c = Math.cos(k.giro); return [k.en[0] + c * q * an + s * ad, F.tobillo * e, k.en[1] - s * q * an + c * ad, k.giro + q * 0.1, 0]; };
  let i = 0; while (i < K.length - 2 && u > K[i + 1].t) i += 1; const a = K[i], b = K[i + 1] || a, f = b === a ? 0 : lim((u - a.t) / (b.t - a.t)), k = suave(0, 1, f), lado = i % 2 ? -primero : primero;
  const pie = (q) => { const g = q === lado ? suave(0.02, 0.56, f) : suave(0.44, 0.98, f), P = mez(planta(a, q), planta(b, q), g), largo = Math.hypot(planta(b, q)[0] - planta(a, q)[0], planta(b, q)[2] - planta(a, q)[2]) + 0.2 * Math.abs(b.giro - a.giro); P[1] += Math.min(alza, largo * 0.35) * Math.sin(Math.PI * g); return P; };
  return { en: mez(a.en, b.en, k), giro: mez(a.giro, b.giro, k), pies: [pie(-1), pie(1)] };
}
/** gente con cuerpo en movimiento: `cuerpo` manda en cada fotograma y `cambios` (cara, ve, cabeza, inclina…) se funden encima. */
export const actua = (p, u, cuerpo, cambios = []) => { const { cara, ve, ...fijo } = cuerpo; return C.A.gente(p, u, [cuerpo, ...cambios.map((c) => ({ ...fijo, ...c }))]); };
/** Jarra delante del cuerpo: `d` metros al frente, `y` altura de la base. Va en `preparar({ jarra })`. en: [x, z] del mundo. */
export const enBrazos = ({ en, giro }, { d = 0.30, y = 1.04, gira = 0, ...o } = {}) => ({ en: [en[0] + Math.sin(giro) * d, y, en[1] + Math.cos(giro) * d], giro: giro + gira, ...o });
/** Jarra contra el pecho, con el asa hacia su derecha: así el antebrazo no entra en el cuerpo. La comparten 07, 08 y 09. */
export const ABRAZO = { d: 0.225, y: 1.00, inclina: -0.06, gira: 0.95 };
/** Caras propias del video, sobre las de la librería: prisa con miedo, alarma a cámara, concentrada y soltando el aire (sin sonreír junto al fuego). */
export const CARAS = (A) => ({ prisa: A.cara('susto', 0, { ceja: 1.25, pena: 0.35, abreBoca: 0.040, boca: -0.25, dientes: 0.5 }), alarma: A.cara('susto', 0, { ceja: 0.95, pena: 0, enojo: 0.45, abreBoca: 0.048, boca: -0.15, dientes: 0.6 }), concentrada: A.cara('calma', 0, { ceja: 0.05, enojo: 0.20, boca: -0.12, ancho: 0.070, abre: 1.0 }), sopla: A.cara('calma', 0, { ceja: 0.40, enojo: 0, boca: 0, ancho: 0.034, abreBoca: 0.022, abre: 0.72, dientes: 0, ladeo: 0 }) });
/** Punto de la jarra al que mirar (h: altura desde su base; f: metros hacia el pico). Sirve antes de colocarla. */
export const enJarra = (q, j, h = 0.17, f = 0.03) => { const e = enBrazos({ en: q.en, giro: q.giro }, { ...j, d: (j.d ?? 0.3) + f }).en; return [e[0], e[1] + h, e[2]]; };
export const sujeta = (giro, o) => manosJarra(C.carmen, C.jarra, giro, o);
/** Lo que un cuerpo asustado mueve sus manos (temblor, sobresalto) respecto a donde se pidieron: el objeto que llevan debe moverse igual. */
export function desvio(p, lado, mano) { const P = p.brazos[lado === 'I' ? 1 : 0].mano.getWorldPosition(new THREE.Vector3()); return [P.x - mano.en[0], P.y - mano.en[1], P.z - mano.en[2]]; }
/** Persona con la jarra: `j`, opciones de enBrazos (las mismas que se dieron en preparar). La jarra sigue a las manos: nunca se separan. */
export function conJarra(u, q, j, cuerpo, cambios = []) { const o = enBrazos(q, j), { carmen, jarra } = C; jarra.poner(o); const m = sujeta(q.giro); actua(carmen, u, { ...q, ...cuerpo, ...m }, cambios); const d = desvio(carmen, 'D', m.manoD); jarra.poner({ ...o, en: o.en.map((v, i) => v + d[i]) }); C.corrida = d; return d; }
/** Corre con la jarra: el cuerpo lo mueve A.camina y la jarra y sus manos lo siguen. */
export function correConJarra(u, via, cara, { d = 0.32, y = 1.02, ola = 0.30, inclina = 0.05 } = {}) {
  const { A, carmen, jarra } = C, de = C.piso(via.de), a = C.piso(via.a), giro = Math.atan2(a[0] - de[0], a[1] - de[1]), o = { ...via, de, a }; A.camina(carmen, u, o, cara); const P = carmen.grupo.getWorldPosition(new THREE.Vector3()), alto = carmen.alto * carmen.grupo.scale.y, w = u * 17;
  jarra.poner(enBrazos({ en: [P.x, P.z], giro }, { d, y: y + (P.y - alto) * 0.8, inclina: inclina + 0.05 * Math.sin(w), ola: ola * Math.sin(w - 0.9) })); return A.camina(carmen, u, { ...o, ...sujeta(giro) }, cara);
}
/** Lleva una mano desde donde está hasta `meta` (lo que devuelve agarres.js) según k 0..1. Pide a la persona ya posada; vuelve a posarla con lo que devuelve. */
export function acerca(p, lado, meta, k, arco = 0.04) {
  const m = p.brazos[lado === 'I' ? 1 : 0].mano; m.updateWorldMatrix(true, false); const w = m.matrixWorld, P = new THREE.Vector3().setFromMatrixPosition(w), eje = (x, y, z) => new THREE.Vector3(x, y, z).transformDirection(w), q = (a, b) => { const r = a.clone().lerp(new THREE.Vector3(...b), k); return (r.lengthSq() < 1e-6 ? new THREE.Vector3(...b) : r.normalize()).toArray(); };
  const en = mez(P.toArray(), meta.en, k); en[1] += arco * Math.sin(Math.PI * k); return { ...meta, en, dedos: q(eje(0, 0, 1), meta.dedos), palma: q(eje(0, -1, 0), meta.palma), pose: k > 0.45 ? meta.pose : 'relajada' };
}

/* ---------- letras */
const LETRA = 'font-family:"Montserrat","Poppins","Inter",system-ui,sans-serif;font-weight:900;color:#fff;-webkit-text-stroke:10px #1a0d08;paint-order:stroke fill;text-align:center;';
/** Subtítulo de una línea; la palabra que suena va en ámbar. */
function crearSubtitulos() {
  const d = document.createElement('div'); d.dataset.vcSubtitulo = ''; d.className = 'subtitulo'; d.style.cssText = `position:absolute;left:48px;width:624px;top:880px;white-space:nowrap;font-size:52px;line-height:1.2;${LETRA}`; capa.appendChild(d); const grupos = {};
  const partir = (id) => { const r = []; let g = null; for (const w of ANCLAS[id].palabras) { const largo = g ? g.w.map((x) => x.txt).join(' ').length + 1 + w.txt.length : 0; if (!g || largo > 17 || w.t0 - g.w.at(-1).t1 > 0.25 || /[.,;:?!]$/.test(g.w.at(-1).txt)) r.push(g = { w: [] }); g.w.push(w); } r.forEach((x, i) => { x.t0 = x.w[0].t0; x.t1 = Math.min(r[i + 1]?.w[0].t0 ?? 99, x.w.at(-1).t1 + 0.35); }); return r; };
  return (id, t) => { const g = (grupos[id] ||= partir(id)).find((x) => t >= x.t0 - 0.001 && t < x.t1); d.style.display = g ? 'block' : 'none'; if (!g) return; let k = g.w.length - 1; while (k > 0 && t < g.w[k].t0) k -= 1; d.innerHTML = g.w.map((w, i) => `<span style="color:${i === k ? '#ffbe4a' : '#fff'}">${w.txt.replace(/[.,;:]$/, '')}</span>`).join(' '); d.style.transform = `scale(${(0.92 + 0.08 * suave(0, 0.12, t - g.t0)).toFixed(3)})`; };
}
/** Rótulo grande del tercio superior: [[desde, hasta, texto]]. */
function crearRotulo() {
  const d = document.createElement('div'); d.className = 'rotulo'; d.style.cssText = `position:absolute;left:40px;width:640px;top:112px;font-size:82px;line-height:1;letter-spacing:.01em;${LETRA}-webkit-text-stroke:14px #1a0d08;`; capa.appendChild(d);
  return (lista, t) => { const q = lista.find((x) => t >= x[0] && t < x[1]); d.style.display = q ? 'block' : 'none'; if (!q) return; d.innerHTML = q[2]; const k = lim((t - q[0]) / 0.24), s = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, sale = suave(q[1] - 0.14, q[1], t) * (q[1] < 90 ? 1 : 0); d.style.transform = `scale(${(0.6 + 0.4 * s).toFixed(3)})`; d.style.opacity = (lim(k * 3) * (1 - sale)).toFixed(3); };
}
/** Marca caras y bocas en pantalla para `auditar:visual` y para no taparlas con letras. */
function marcar(gente) {
  const cam = base.camara, v = new THREE.Vector3(), vistos = new Set(); for (const p of gente) { if (!p?.marco?.visible) continue; p.cabeza.updateWorldMatrix(true, false); p.caja ||= (() => { const b = new THREE.Box3(), inv = p.cabeza.matrixWorld.clone().invert(), q = new THREE.Box3(); p.cabeza.traverse((o) => { if (o.isMesh && o.geometry?.attributes.position) { o.geometry.computeBoundingBox(); q.copy(o.geometry.boundingBox).applyMatrix4(inv.clone().multiply(o.matrixWorld)); b.union(q); } }); return b; })();
    const b = p.caja, ancho = (b.max.x - b.min.x) / 2, c = [(b.max.x + b.min.x) / 2, b.min.y + ancho * 1.05, b.max.z * 0.7], P = v.set(...c).applyMatrix4(p.cabeza.matrixWorld).clone(), f = new THREE.Vector3(0, 0, 1).transformDirection(p.cabeza.matrixWorld), al = cam.position.clone().sub(P), d = al.length(); if (f.dot(al) / d < 0.15) continue;
    const q = P.clone().project(cam); if (q.z > 1 || Math.abs(q.x) > 1.1 || Math.abs(q.y) > 1.1) continue; const px = 640 / (Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * d), r = ancho * p.cabeza.matrixWorld.getMaxScaleOnAxis() * px * 0.86, x = 360 + q.x * 360, y = 640 - q.y * 640, bo = v.set(c[0], b.min.y + ancho * 0.55, b.max.z * 0.85).applyMatrix4(p.cabeza.matrixWorld).project(cam); vistos.add(p);
    let m = marcas.get(p); if (!m) { m = document.createElement('div'); m.dataset.vcPersonaje = p.ficha?.nombre || 'persona'; m.innerHTML = `<div data-vc-rostro="${m.dataset.vcPersonaje}" style="position:absolute"></div><div data-vc-boca="${m.dataset.vcPersonaje}" style="position:absolute"></div>`; capa.appendChild(m); marcas.set(p, m); }
    m.style.display = 'block'; const pon = (e, X, Y, w, h) => { Object.assign(e.style, { left: `${X - w}px`, top: `${Y - h}px`, width: `${2 * w}px`, height: `${2 * h}px` }); }; pon(m.children[0], x, y, r, r * 1.1); pon(m.children[1], 360 + bo.x * 360, 640 - bo.y * 640, r * 0.4, r * 0.18);
  } for (const [p, m] of marcas) if (!vistos.has(p)) m.style.display = 'none';
}
