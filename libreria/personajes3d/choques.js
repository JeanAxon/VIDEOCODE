// ¿Se atraviesa alguien? El cuerpo entero como cápsulas (cabeza, tronco, brazos, manos, piernas y pies): barato, sirve en cada fotograma.
// Solo mide; no cambia el dibujo. Lo usan `revisar` (Flash 3D) y las pruebas; vale para cualquier persona de personajes3d ya posada.
import * as THREE from 'three';
import { escalaDe } from '../piezas3d/agarres.js';

const V3 = (...a) => new THREE.Vector3(...a);
const lim = (x) => Math.min(1, Math.max(0, x));
const AFUERA = 0.92; // la cápsula va un poco por dentro de la piel: rozar no es atravesar

/** [{ parte, lado, a, b, r }] en metros del mundo. lado: 'I', 'D' o ''. */
export function cuerpoDe(p) {
  const F = p.ficha; const e = p.grupo.getWorldScale(V3()).y; const G = p.grupo.matrixWorld; const T = p.torso.matrixWorld; const D = p.espalda?.doblez; const enT = (x, y) => { const v = V3(x, y, 0); if (D) D.punto(v); return v.applyMatrix4(T); }; const l = []; const E = escalaDe(p);
  const pon = (parte, lado, a, b, r) => l.push({ parte, lado, a, b, r: r * AFUERA }); const g = (v) => v.clone().applyMatrix4(G);
  const c = p.cabeza.getWorldPosition(V3()); pon('cabeza', '', c, c.clone(), F.R * (F.esc || 1) * e * 0.98);
  const R = p.vestido?.radio || p.rTorso; const hondo = F.hondo || 0.8;
  for (const y of [0.14, 0.24, 0.36, 0.48, 0.60]) { const r = R(Math.min(y, F.cuello * 0.85)); const h = r * hondo; pon('tronco', '', enT(h - r, y), enT(r - h, y), h * e); }
  p.brazos.forEach((m, i) => { if (!m.nudos) return; const lado = i ? 'I' : 'D'; const { S, E: codo, W } = m.nudos; pon('brazo', lado, g(S), g(codo), F.rBrazo[1] * e); pon('antebrazo', lado, g(codo), g(W), F.rBrazo[2] * e);
    const d = V3(0, 0, 1).transformDirection((m.mano.interior || m.mano).matrixWorld); const w = g(W); pon('mano', lado, w.clone().addScaledVector(d, 0.03 * E), w.clone().addScaledVector(d, 0.10 * E), 0.032 * E); });
  p.piernas.forEach((m, i) => { if (!m.nudos) return; const lado = i ? 'I' : 'D'; const { S, E: rod, W } = m.nudos; pon('muslo', lado, g(S), g(rod), (F.rMuslo[2] ?? F.rMuslo[1]) * e); pon('canilla', lado, g(rod), g(W), F.rPierna[1] * e);
    const w = g(W); const z = V3(0, 0, 1).transformDirection(m.pie.matrixWorld); pon('pie', lado, w.clone(), w.clone().addScaledVector(z, 0.16 * e), 0.055 * e); });
  return l;
}
/** Distancia entre dos segmentos. */
function separa(a, b, c, d) {
  const u = b.clone().sub(a); const v = d.clone().sub(c); const w = a.clone().sub(c); const A = u.dot(u); const B = u.dot(v); const C = v.dot(v); const D = u.dot(w); const F = v.dot(w); const den = A * C - B * B;
  let s = A < 1e-9 ? 0 : den > 1e-9 ? lim((B * F - C * D) / den) : 0; let t = C < 1e-9 ? 0 : lim((B * s + F) / C); s = A < 1e-9 ? 0 : lim((B * t - D) / A); t = C < 1e-9 ? 0 : lim((B * s + F) / C);
  return a.clone().addScaledVector(u, s).distanceTo(c.clone().addScaledVector(v, t));
}
/** Metros que se meten una en otra (0 si solo se rozan). */
export const mete = (x, y) => Math.max(0, x.r + y.r - separa(x.a, x.b, y.a, y.b));
export const nombreParte = (c) => { const h = ['brazo', 'antebrazo', 'muslo', 'pie'].includes(c.parte); return `${c.parte}${c.lado ? ` ${c.lado === 'I' ? 'izquierd' : 'derech'}${h ? 'o' : 'a'}` : ''}`; };

const EXTREMO = new Set(['mano', 'antebrazo']);
/** ¿Tiene sentido mirar estas dos partes del mismo cuerpo? Las que nacen juntas o se tocan al doblarse, no. */
function ajenas(x, y) {
  if (x.parte === y.parte && x.lado === y.lado) return false; const s = new Set([x.parte, y.parte]); const mismo = x.lado === y.lado;
  if (EXTREMO.has(x.parte) || EXTREMO.has(y.parte)) { if (mismo && !['muslo', 'canilla', 'pie'].some((q) => s.has(q))) return false; return true; }
  if (!mismo && x.lado && y.lado) return !s.has('brazo') && (s.has('canilla') || s.has('pie'));
  return s.has('cabeza') && (s.has('muslo') || s.has('canilla'));
}
const juntar = (l) => { const m = new Map(); for (const q of l) if (!m.has(q.que) || m.get(q.que).h < q.h) m.set(q.que, q); return [...m.values()].sort((a, b) => b.h - a.h); };
/** Partes del mismo cuerpo que se atraviesan: [{ que, h }], h en metros. */
export function consigo(p, desde = 0.03, C = cuerpoDe(p)) { const l = []; C.forEach((x, i) => { for (const y of C.slice(i + 1)) if (ajenas(x, y)) { const h = mete(x, y); if (h >= desde) l.push({ que: `${nombreParte(x)} con ${nombreParte(y)}`, h }); } }); return juntar(l); }
/** Partes de dos personas que se atraviesan. Un apretón de manos o una mano en el hombro no cuentan. */
export function conOtro(p, q, desde = 0.03, A = cuerpoDe(p), B = cuerpoDe(q)) { const l = []; for (const x of A) for (const y of B) { const h = mete(x, y); const manos = x.parte === 'mano' || y.parte === 'mano'; if (h >= desde + (manos ? 0.015 : 0)) l.push({ que: `${nombreParte(x)} y ${nombreParte(y)}`, h }); } return juntar(l); }
/** Un objeto suelto o sujeto que se mete en el cuerpo. puntos: superficie del objeto en el mundo; salvo: lados que lo sujetan ('I', 'D'). */
export function conCosa(p, puntos, { desde = 0.03, salvo = [], C = cuerpoDe(p) } = {}) {
  const l = []; const eje = V3(); const v = V3(); for (const c of C) { if (salvo.includes(c.lado) && ['mano', 'antebrazo'].includes(c.parte)) continue; eje.copy(c.b).sub(c.a); const L = eje.lengthSq(); let h = 0; for (const q of puntos) { const k = L < 1e-9 ? 0 : lim(v.copy(q).sub(c.a).dot(eje) / L); h = Math.max(h, c.r - v.copy(c.a).addScaledVector(eje, k).distanceTo(q)); } if (h >= desde) l.push({ que: nombreParte(c), h }); }
  return juntar(l);
}
/** Cuánto se hunde el cuerpo en un suelo plano, por partes. */
export function enElSuelo(p, piso = 0, desde = 0.02, C = cuerpoDe(p)) { return juntar(C.map((c) => ({ que: nombreParte(c), h: piso - (Math.min(c.a.y, c.b.y) - c.r) })).filter((q) => q.h >= desde && !q.que.startsWith('pie'))); }
/** Articulaciones más allá de lo que dobla un cuerpo: [{ que, grados }]. */
export function forzadas(p, { muneca = 105, cuello = 62 } = {}) {
  const l = []; const G = (x) => Math.round((x * 180) / Math.PI);
  p.brazos.forEach((m, i) => { if (!m.nudos) return; const d = V3(0, 0, 1).transformDirection((m.mano.interior || m.mano).matrixWorld); const f = m.nudos.W.clone().sub(m.nudos.E).transformDirection(p.grupo.matrixWorld); const a = G(d.angleTo(f)); if (a > muneca) l.push({ que: `muñeca ${i ? 'izquierda' : 'derecha'}`, grados: a }); });
  const r = p.cabeza.rotation; const a = G(Math.max(Math.abs(r.y) * 0.85, Math.abs(r.x), Math.abs(r.z) * 1.2)); if (a > cuello) l.push({ que: 'cuello', grados: a });
  p.piernas.forEach((m, i) => { if (!m.nudos) return; const { S, E: rod, W } = m.nudos; const dobla = rod.clone().sub(S).angleTo(W.clone().sub(rod)); if (dobla < 0.45) return; const sale = rod.clone().sub(S.clone().add(W).multiplyScalar(0.5)).normalize(); const z = V3(0, 0, 1); if (sale.dot(z) < -0.35 && sale.y < 0.2) l.push({ que: `rodilla ${i ? 'izquierda' : 'derecha'} al revés`, grados: G(dobla) }); });
  return l;
}
