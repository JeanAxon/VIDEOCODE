// Control de cruces: recorre un beat entero, tiempo a tiempo, y mide en centímetros cuánto se mete una parte del cuerpo en otra, en la otra persona o en los objetos.
// Adaptado del medidor del modo directo (vc-directo, camara.js y contacto.js). No cambia el video y solo se carga con `npm run fotos … --codigo=…` (ver FICHA_ESCENAS.md).
// Falla todo lo que se hunda 1 cm o más (apoyarse es menos de 1 cm). No subir LIMITE: se corrige la pose.
import * as T from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { casa } from './casa.js';
import { MESON, TARJA } from './cocina_casa.js';
import { ANCLAS } from './anclasPalabras.js';
const ARCHIVOS = import.meta.glob('../beats/beat_*.js'); const BEATS = {}; const dos = (n) => String(n).padStart(2, '0'); // cada beat se carga solo al medirlo
export const cargarBeat = async (n) => { BEATS[n] ||= (await ARCHIVOS[`../beats/beat_${dos(n)}.js`]()).default; return BEATS[n]; };
export const CM = 0.01688; export const LIMITE = 1; const MUNECA = 75; // grados que puede doblarse una muñeca
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z); const RAYOS = [[0.31, 0.93, 0.17], [-0.29, -0.94, 0.19], [0.95, 0.21, -0.23], [-0.94, 0.27, 0.2], [0.22, -0.19, 0.96], [-0.18, 0.24, -0.95]].map((d) => V(...d).normalize());
const arboles = new WeakMap(); const cajas = new WeakMap(); const rayo = new T.Ray(); const cerca = { point: V(), distance: 0, faceIndex: 0 };
const arbol = (g) => { const v = g.attributes.position.version; let a = arboles.get(g); if (!a) { a = { b: new MeshBVH(g, { indirect: true }), v }; g.computeBoundingBox(); arboles.set(g, a); } if (a.v !== v) { a.b.refit(); g.computeBoundingBox(); a.v = v; } return a.b; };
const seVe = (o, raiz) => { for (let p = o; p && p !== raiz; p = p.parent) if (!p.visible) return false; return true; };
const mallas = (o, raiz = o) => { const r = []; o.traverse((m) => { if (m.isMesh && m.geometry.attributes.position?.count && !m.isInstancedMesh && [].concat(m.material)[0].depthWrite !== false && seVe(m, raiz)) r.push(m); }); return r; };
const caja = (m) => { arbol(m.geometry); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); };
const distancia = (p, m) => { const q = p.clone().applyMatrix4(m.matrixWorld.clone().invert()); arbol(m.geometry).closestPointToPoint(q, cerca); return cerca.point.clone().applyMatrix4(m.matrixWorld).distanceTo(p); };
/** Hondura de un punto dentro de una malla cerrada: cinco de seis rayos la cruzan un número impar de veces. */
const enCerrada = (p, m, c = caja(m)) => { if (!c.containsPoint(p)) return 0; const b = arbol(m.geometry); rayo.origin.copy(p).applyMatrix4(m.matrixWorld.clone().invert()); let n = 0; for (const d of RAYOS) { rayo.direction.copy(d); if (b.raycast(rayo, T.DoubleSide).length % 2) n += 1; } return n >= 5 ? distancia(p, m) : 0; };
/** La tarja es una hoja de acero abierta por arriba, no un bloque: su hueco es aire. Solo está «dentro» lo que queda por debajo del metal (un rayo hacia arriba lo cruza). */
const esTarja = (m) => m.geometry.type === 'BufferGeometry' && m.position.x === TARJA.x && m.position.y === MESON && m.position.z === TARJA.z;
const bajoTarja = (p, m, c) => { if (p.x < c.min.x || p.x > c.max.x || p.z < c.min.z || p.z > c.max.z || p.y > c.max.y || p.y < c.min.y - 0.3) return 0; rayo.origin.copy(p).applyMatrix4(m.matrixWorld.clone().invert()); rayo.direction.set(0, 1, 0); return arbol(m.geometry).raycast(rayo, T.DoubleSide).length % 2 ? distancia(p, m) : 0; };
const vertices = (m, n, filtro = null) => { const p = m.geometry.attributes.position; const ok = []; for (let i = 0; i < p.count; i += 1) { const v = V().fromBufferAttribute(p, i); if (!filtro || filtro(v, i)) ok.push(v); } const paso = Math.max(1, Math.floor(ok.length / n)); return ok.filter((_, i) => i % paso === 0).map((v) => v.applyMatrix4(m.matrixWorld)); };
const tramo = (m, a, b, n = 140) => { const cols = m.geometry.index.getX(2); const f = m.geometry.attributes.position.count / cols; return vertices(m, n, (_, i) => { const u = Math.floor(i / cols) / (f - 1); return u >= a && u <= b; }); };

/** Un cuerpo «relleno»: todo lo que queda entre su centro (o su eje vertical) y lo último que cruza un rayo hacia fuera. Vale con ropa abierta y pelo encimado. */
function relleno(marco, lista, eje) {
  const inv = marco.matrixWorld.clone().invert(); const e = V().setFromMatrixScale(marco.matrixWorld).x; const rel = lista.map((m) => ({ m, inv: m.matrixWorld.clone().invert() })); const c = new T.Box3(); lista.forEach((m) => c.union(caja(m))); c.expandByScalar(0.01);
  return (p) => { if (!c.containsPoint(p)) return 0; const q = p.clone().applyMatrix4(inv); const o = eje ? V(0, q.y, 0) : V(); const d = q.clone().sub(o); const L = d.length(); if (L < 1e-5) return 1; d.divideScalar(L); const O = o.applyMatrix4(marco.matrixWorld); const D = d.transformDirection(marco.matrixWorld); let mejor = 0; let quien = null;
    for (const r of rel) { rayo.origin.copy(O).applyMatrix4(r.inv); const D2 = D.clone().transformDirection(r.inv); rayo.direction.copy(D2); for (const h of arbol(r.m.geometry).raycast(rayo, T.DoubleSide)) { const x = h.point.clone().applyMatrix4(r.m.matrixWorld).distanceTo(O); if (x > mejor) { mejor = x; quien = r.m; } } }
    const h = mejor - L * e; return h > 0 ? Math.min(h, distancia(p, quien)) : 0; };
}
const med = (m) => { const b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox); return { c: b.getCenter(V()), t: b.getSize(V()) }; };
/** Todo lo que se mide de una persona ya posada. */
function cuerpo(nombre, p) {
  p.grupo.updateMatrixWorld(true); const C = p.cabeza; let k = cajas.get(p); if (!k) { const pelo = []; const fijo = []; const rizos = []; const inv = C.matrixWorld.clone().invert(); C.traverse((m) => { if (m.isInstancedMesh) { const q = new T.Matrix4(); for (let i = 0; i < m.count; i += 1) { m.getMatrixAt(i, q); rizos.push(V().setFromMatrixPosition(q)); } return; } if (!m.isMesh || !m.geometry.attributes.position?.count || m.geometry.type === 'PlaneGeometry') return; const b = new T.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(inv.clone().multiply(m.matrixWorld)); const c = b.getCenter(V()); const t = b.getSize(V()); if ((Math.abs(c.x) > 0.27 && t.x < 0.13 && t.y > 0.3) || (c.z < -0.2 && t.length() < 0.95 && t.y > 0.2)) pelo.push(m); else if (t.length() > 0.13) fijo.push(m); }); k = { pelo, fijo, rizos }; cajas.set(p, k); }
  const brazo = new Set(); [...p.brazos, ...p.piernas].forEach((b) => Object.values(b).forEach((o) => o?.isObject3D && brazo.add(o))); const enTorso = []; const falda = [];
  p.torso.children.forEach((o) => { if (o !== C && o !== p.cuello) enTorso.push(...mallas(o, p.grupo)); }); p.grupo.children.forEach((o) => { if (o !== p.torso && !brazo.has(o)) falda.push(...mallas(o, p.grupo)); });
  const fijo = k.fijo.filter((m) => seVe(m, p.grupo)); const pelo = k.pelo.filter((m) => seVe(m, p.grupo)); const eC = V().setFromMatrixScale(C.matrixWorld).x; const craneo = relleno(C, fijo, false); const invC = C.matrixWorld.clone().invert(); const rz = k.rizos.map((v) => ({ d: v.clone().normalize(), L: v.length() + 0.016 }));
  const enCabeza = (q) => { let h = craneo(q); if (rz.length) { const l = q.clone().applyMatrix4(invC); const L = l.length(); if (L < 0.56) { l.divideScalar(L); let a = 0.992; let b = null; for (const r of rz) { const x = r.d.dot(l); if (x > a) { a = x; b = r; } } if (b) h = Math.max(h, (b.L - L) * eC); } } return h; };
  const manos = p.brazos.map((b) => { const ms = mallas(b.mano, p.grupo); const inv = b.mano.matrixWorld.clone().invert(); const pts = ms.flatMap((m) => vertices(m, 220)).filter((q) => q.clone().applyMatrix4(inv).z > 0.012); return { lado: b.s > 0 ? 'izq' : 'der', b, ms, pts, ante: tramo(b.carne, 0.62, 0.97), manga: tramo(b.manga, 0.45, 0.97) }; });
  const puntosC = [...fijo.flatMap((m) => vertices(m, 160)), ...k.rizos.filter((_, i) => i % 5 === 0).map((v) => v.clone().multiplyScalar(1 + 0.016 / v.length()).applyMatrix4(C.matrixWorld))]; const puntosPelo = pelo.flatMap((m) => vertices(m, 60));
  return { nombre, p, pelo, enCabeza, puntosC, puntosPelo, enTorso: relleno(p.torso, enTorso, true), torso: enTorso, puntosT: enTorso.flatMap((m) => vertices(m, 90)), enFalda: falda.length ? relleno(p.grupo, falda, true) : () => 0, piernas: p.piernas.flatMap((q) => [q.muslo, q.canilla].filter((m) => m.visible)), manos };
}
/** Piel que asoma por fuera de su propia manga, anillo por anillo. */
function asoma({ b }) {
  const m = b.carne; const p = m.geometry.attributes.position; const cols = m.geometry.index.getX(2); const n = p.count / cols; const inv = b.manga.matrixWorld.clone().invert(); const a = arbol(b.manga.geometry); let peor = 0;
  for (let i = 4; i < n - 4; i += 1) { const l = Array.from({ length: cols - 1 }, (_, j) => V().fromBufferAttribute(p, i * cols + j).applyMatrix4(m.matrixWorld).applyMatrix4(inv)); const c = l.reduce((x, y) => x.add(y), V()).divideScalar(l.length); let dentro = 0; let mal = 0;
    l.forEach((v) => { const d = v.clone().sub(c); const L = d.length(); if (L < 1e-5) return; rayo.origin.copy(c); rayo.direction.copy(d.divideScalar(L)); const h = a.raycast(rayo, T.DoubleSide); if (!h.length) return; const x = Math.max(...h.filter((q) => q.distance < L * 3).map((q) => q.distance), 0); if (!x) return; if (x < L) mal = Math.max(mal, L - x); else dentro += 1; }); if (dentro > l.length * 0.35) peor = Math.max(peor, mal); }
  return peor * V().setFromMatrixScale(m.matrixWorld).x;
}
const max = (pts, f) => { let h = 0; for (const q of pts) h = Math.max(h, f(q)); return h; };
const enMallas = (ms) => { const l = ms.map((m) => ({ m, c: caja(m), t: esTarja(m) })); return (q) => { let h = 0; for (const { m, c, t } of l) if (t) h = Math.max(h, bajoTarja(q, m, c)); else if (c.containsPoint(q)) h = Math.max(h, enCerrada(q, m, c)); return h; }; };

/** Un instante ya posado: [{ que, cm }]. */
export function medir(C) {
  const r = []; const pon = (que, h) => { if (h > 0.0005) r.push({ que, cm: h / CM }); }; const X = C.extras; const ve = (o) => o && (o.grupo || o).visible; const enPantalla = ve(X.muro); const gente = [];
  for (const n of ['suegra', 'nuera']) if (C[n].grupo.visible || enPantalla) gente.push(cuerpo(n, C[n])); if (ve(X.equipo)) X.equipo.gente.forEach((g, i) => gente.push(cuerpo(`cientifica${i + 1}`, g.p)));
  for (const c of gente) {
    const patas = enMallas(c.piernas); const [d, i] = c.manos; const N = c.nombre;
    for (const m of c.manos) {
      for (const [k, pts] of [['mano', m.pts], ['antebrazo', m.ante]]) { const Q = `${k} ${m.lado} ${N}`; pon(`${Q} > su cabeza`, max(pts, c.enCabeza)); pon(`${Q} > su torso`, max(pts, c.enTorso)); pon(`${Q} > su falda/cadera`, max(pts, c.enFalda)); pon(`${Q} > su pierna`, max(pts, patas)); }
      pon(`manga ${m.lado} ${N} > su cabeza`, max(m.manga, c.enCabeza)); const mm = enMallas([...m.ms, m.b.carne]); pon(`mano ${m.lado} ${N} > su pelo suelto`, max(c.puntosPelo, mm)); pon(`codo ${m.lado} ${N} fuera de su manga`, asoma(m));
      const f = V(0, 0, 1).transformDirection(m.b.mano.matrixWorld); const cols = m.b.carne.geometry.index.getX(2); const centro = (u) => { const g = m.b.carne.geometry.attributes.position; const a = Math.round(u * (g.count / cols - 1)); const s = V(); for (let j = 0; j < cols - 1; j += 1) s.add(V().fromBufferAttribute(g, a * cols + j)); return s.divideScalar(cols - 1).applyMatrix4(m.b.carne.matrixWorld); }; const g = (f.angleTo(centro(0.9).sub(centro(0.72))) * 180) / Math.PI; if (g > MUNECA) r.push({ que: `muñeca ${m.lado} ${N} doblada (grados)`, cm: g, grados: true });
    }
    pon(`manos ${N} entre sí`, max([...i.pts, ...i.ante], enMallas([...d.ms, d.b.carne]))); pon(`pelo suelto ${N} > su torso`, max(c.puntosPelo, c.enTorso)); const cu = c.p.ficha.rCuello * 1.7; const inv = c.p.torso.matrixWorld.clone().invert(); pon(`cara ${N} > su torso`, max(c.puntosT.filter((q) => { const l = q.clone().applyMatrix4(inv); return Math.hypot(l.x, l.z) > cu; }), c.enCabeza));
  }
  for (const a of gente) for (const b of gente) { if (a === b || a.p.grupo.position.distanceTo(b.p.grupo.position) > 2) continue; const mb = b.manos.map((m) => [m.lado, enMallas([...m.ms, m.b.carne, m.b.manga])]); const patas = enMallas(b.piernas);
    const partes = [['cabeza', a.puntosC], ['pelo suelto', a.puntosPelo], ['torso', a.puntosT], ...a.manos.flatMap((m) => [[`mano ${m.lado}`, m.pts], [`antebrazo ${m.lado}`, m.ante], [`manga ${m.lado}`, m.manga]])];
    for (const [k, pts] of partes) { const Q = `${k} ${a.nombre} > ${b.nombre}`; pon(`${Q}: cabeza`, max(pts, b.enCabeza)); pon(`${Q}: torso`, max(pts, b.enTorso)); pon(`${Q}: falda/cadera`, max(pts, b.enFalda)); pon(`${Q}: pierna`, max(pts, patas)); mb.forEach(([l, f]) => pon(`${Q}: brazo ${l}`, max(pts, f))); } }
  if (enPantalla) { /* la pelea dentro de la pantalla: la cocina ya está oculta */ }
  const cosas = []; const mete = (n, o) => { if (ve(o)) cosas.push([n, mallas(o.grupo || o)]); }; mete('pollo', C.pollo); mete('ensalada', C.ensalada); mete('tabla', C.tabla); mete('llave', C.llave); mete('celular', X.celular); mete('muslos', X.muslos); mete('hoja', X.hojaRota); mete('cocina', C.cocina); mete('mueble', C.dentro);
  for (const [n, ms] of cosas) { const f = enMallas(ms); for (const c of gente) { for (const m of c.manos) { pon(`mano ${m.lado} ${c.nombre} > ${n}`, max(m.pts, f)); pon(`antebrazo ${m.lado} ${c.nombre} > ${n}`, max(m.ante, f)); pon(`manga ${m.lado} ${c.nombre} > ${n}`, max(m.manga, f)); if (n === 'ensalada' || n === 'hoja') { const g = enMallas([...m.ms, m.b.carne]); const cj = new T.Box3().setFromPoints([...m.pts, ...m.ante]); pon(`${n} > mano ${m.lado} ${c.nombre}`, max(ms.filter((q) => caja(q).intersectsBox(cj)).flatMap((q) => vertices(q, 400)), g)); } } pon(`cabeza ${c.nombre} > ${n}`, max([...c.puntosC, ...c.puntosPelo], f)); pon(`torso ${c.nombre} > ${n}`, max(c.puntosT, f)); if (n === 'pollo' || n === 'tabla' || n === 'muslos') pon(`${n} > cuerpo ${c.nombre}`, max(ms.flatMap((q) => vertices(q, 500)), (q) => Math.max(c.enTorso(q), c.enFalda(q), c.enCabeza(q)))); } }
  const busca = (n) => cosas.find((q) => q[0] === n)?.[1]; const P = busca('pollo'); if (P) { const f = enMallas(P); for (const n of ['ensalada', 'tabla']) if (busca(n)) { const cj = caja(P[0]); pon(`${n} > pollo`, max(busca(n).filter((q) => caja(q).intersectsBox(cj)).flatMap((q) => vertices(q, 900)), f)); pon(`pollo > ${n}`, max(vertices(P[0], 1500), enMallas(busca(n)))); } if (busca('cocina')) pon('pollo > cocina', max(vertices(P[0], 1500), enMallas(busca('cocina')))); }
  return r;
}
/** Recorre el beat `n` de `desde` a `hasta` (segundos del beat) cada `paso`. Devuelve texto: un renglón por cruce y plano, lo peor primero. `ver`: cm desde los que se anota. */
export function revisar(n, { desde = 0, hasta = null, paso = 0.1, ver = 0.7 } = {}) {
  const K = casa({ escena: new T.Scene() }); const fin = Math.min(hasta ?? 99, ANCLAS[`beat_${dos(n)}`].duracion - 0.01); const mapa = new Map(); let momentos = 0; let peor = 0;
  for (let i = Math.ceil(desde / paso - 1e-6); i * paso < fin; i += 1) { const t = i * paso; BEATS[n].actualizar({ escena: K.escena }, t); K.grupo?.updateMatrixWorld(true); K.escena.updateMatrixWorld(true); momentos += 1; for (const q of medir(K)) { if (!q.grados) peor = Math.max(peor, q.cm); if (q.cm < ver) continue; const e = mapa.get(q.que) || { cm: 0, a: t, z: t, n: 0 }; if (q.cm > e.cm) { e.cm = q.cm; e.t = t; } e.z = t; e.n += 1; mapa.set(q.que, e); } }
  return JSON.stringify({ beat: n, desde, momentos, peor: +peor.toFixed(2), cruces: [...mapa].sort((x, y) => y[1].cm - x[1].cm).map(([que, e]) => `${e.cm.toFixed(1)}${e.cm >= LIMITE ? ' MAL' : ''} · ${que} · ${e.a.toFixed(1)}–${e.z.toFixed(1)} s, peor ${e.t.toFixed(1)}`) });
}
/** Para `--codigo`: el nombre de la foto dice qué trozo mide, «c<beat>_<trozo>_<de cuántos>». */
export async function revisarFoto(foto, o = {}) { const m = /c(\d+)_(\d+)_(\d+)/.exec(typeof foto === 'string' ? foto : JSON.stringify(foto)); if (!m) return 'sin medir'; const n = +m[1]; await cargarBeat(n); const L = ANCLAS[`beat_${dos(n)}`].duracion / +m[3]; return revisar(n, { paso: /_fino/.test(String(foto)) ? 1 / 30 : 0.1, desde: L * +m[2], hasta: L * (+m[2] + 1), ...o }); }
