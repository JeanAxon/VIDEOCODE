// Plano de la casa 3D: nadie atraviesa muros ni muebles al caminar, y ningún mueble se encima ni tapa una puerta. npm run probar:casa
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CUARTOS, FUERA, DENTRO, MUEBLES, MUROS, NODOS, USOS, cuartoEn, SACA, ruta, sitio } from '../libreria/casa3d/planta.js';

const CUERPO = 0.2; // medio ancho de una persona que pasa, en metros
/** Distancia de un punto a un mueble girado. */
const lejosDe = (m, x, z) => { const c = Math.cos(m.giro), s = Math.sin(m.giro), dx = x - m.x, dz = z - m.z, a = Math.abs(dx * c - dz * s) - m.w / 2, b = Math.abs(dx * s + dz * c) - m.d / 2; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0); };
const macizos = MUROS.flatMap((m) => { const huecos = m.huecos.filter((h) => h.tipo !== 'ventana').sort((a, b) => a.en - b.en); let s = m.de; const r = []; for (const h of [...huecos, { en: m.a, ancho: 0 }]) { r.push([s, h.en - h.ancho / 2]); s = h.en + h.ancho / 2; } const g = (m.fuera ? FUERA : DENTRO) / 2; return r.map(([a, b]) => ({ id: m.id, caja: m.eje === 'x' ? [a, m.en - g, b, m.en + g] : [m.en - g, a, m.en + g, b] })); });
const lejosDeCaja = ([a, b, c, d], x, z) => Math.hypot(Math.max(a - x, x - c, 0), Math.max(b - z, z - d, 0));
/** El mismo recorrido que hace `andar`. */
const pasos = (r) => { const l = [r.de, ...r.por, r.a].map(([x, z]) => new THREE.Vector3(x, 0, z)); const v = l.length > 2 ? new THREE.CatmullRomCurve3(l, false, 'centripetal') : new THREE.LineCurve3(l[0], l[1]); return v.getSpacedPoints(Math.ceil(v.getLength() / 0.04)); };
const esquinas = (m) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const x = i * m.w / 2, z = j * m.d / 2; return [m.x + x * Math.cos(m.giro) + z * Math.sin(m.giro), m.z + z * Math.cos(m.giro) - x * Math.sin(m.giro)]; });

test('todos los muebles caben en su cuarto y no se enciman', () => {
  const l = Object.entries(MUEBLES), fallos = [];
  for (const [n, m] of l) { const [a, b, c, d] = CUARTOS[m.cuarto]; for (const [x, z] of esquinas(m)) if (x < a + 0.05 || x > c - 0.05 || z < b + 0.05 || z > d - 0.05) fallos.push(`${n} se sale de ${m.cuarto}`);
    for (const [n2, m2] of l) if (n < n2 && !m.libre && !m2.libre) for (let i = 0; i <= 8; i += 1) for (let j = 0; j <= 8; j += 1) { const u = (i / 8 - 0.5) * m.w, v = (j / 8 - 0.5) * m.d; if (lejosDe(m2, m.x + u * Math.cos(m.giro) + v * Math.sin(m.giro), m.z + v * Math.cos(m.giro) - u * Math.sin(m.giro)) < -0.02) fallos.push(`${n} y ${n2} se enciman`); } }
  assert.deepEqual([...new Set(fallos)], []);
});
test('las puertas abren sin chocar con muebles', () => {
  const fallos = []; for (const m of MUROS) for (const h of m.huecos) if (h.tipo === 'puerta') for (let k = 0; k <= 18; k += 1) for (const r of [0.3, 0.6, 1]) { const an = (k / 18) * Math.PI / 2, s = h.en + h.bisagra * h.ancho / 2 - h.bisagra * Math.cos(an) * h.ancho * r, t = m.en + h.hacia * Math.sin(an) * h.ancho * r, [x, z] = m.eje === 'x' ? [s, t] : [t, s]; for (const [n, q] of Object.entries(MUEBLES)) if (!q.libre && lejosDe(q, x, z) < 0.02) fallos.push(`${h.id} con ${n}`); }
  assert.deepEqual([...new Set(fallos)], []);
});
test('todos los caminos pasan sin atravesar muros ni muebles', () => {
  const fallos = new Map(), puntas = [...Object.keys(USOS), 'calle', 'patio', 'sala', 'cocina', 'pasillo', 'bano', 'lavadero', 'dormitorio', 'dormitorio2'];
  for (const de of puntas) for (const a of puntas) { if (de === a) continue; const r = ruta(de, a), P = pasos(r), suyos = [de, a].map((n) => USOS[n]?.mueble);
    const duerme = suyos.includes('ducha'); P.forEach((p, i) => { const orilla = Math.min(i, P.length - 1 - i) * 0.04 < 0.45;
      for (const q of macizos) { const d = lejosDeCaja(q.caja, p.x, p.z); if (d < CUERPO - 0.02) { const k = `${i < P.length / 2 ? de : a}: muro ${q.id}`; fallos.set(k, Math.min(fallos.get(k) ?? 9, +d.toFixed(2))); } }
      for (const [n, m] of Object.entries(MUEBLES)) { if (m.libre || (duerme && n === 'ducha')) continue; const fuera = suyos.includes(n) && /^silla(\d|E)/.test(n) ? SACA : 0, d = lejosDe({ ...m, x: m.x - Math.sin(m.giro) * fuera, z: m.z - Math.cos(m.giro) * fuera }, p.x, p.z), tope = orilla && suyos.includes(n) ? 0.05 : orilla ? 0.12 : CUERPO; if (d < tope) { const k = `${i < P.length / 2 ? de : a}: ${n}`; fallos.set(k, Math.min(fallos.get(k) ?? 9, +d.toFixed(2))); } } }); }
  assert.deepEqual(Object.fromEntries(fallos), {});
});
test('cada sitio está en su cuarto y las puertas del camino se saben', () => {
  for (const n of Object.keys(USOS)) { const s = sitio(n); assert.equal(cuartoEn(...s.en), MUEBLES[s.mueble].cuarto, n); assert.ok(NODOS[s.nodo], n); }
  assert.deepEqual(ruta('calle', 'lavabo').puertas, ['puerta_entrada', 'puerta_bano']); assert.deepEqual(ruta('sofa', 'refri').puertas, []);
});
