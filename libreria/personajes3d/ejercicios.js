// Rutinas de ejercicio por nombre, para cualquier ficha: las posturas se calculan con las medidas de cada cuerpo, así pies y manos quedan plantados.
//   const r = ejercicio(ana, u, 'sentadilla', { en: [0, 0], giro: 0.6, t: 0.5, reps: 8 });     uso: GUIA.md de esta carpeta, «Ejercicio»
// Metros, suelo en y = `piso`. Depende solo del segundo. Empieza ya colocado (tumbado, colgado…): se llega a él con un corte.
import * as THREE from 'three';
import { centroPuño, escalaDe } from '../piezas3d/agarres.js';
import { crearDoblez } from './espalda.js';
import { resolver, aplicar, completa, altoTobillo, mezclaCara } from './deportes.js';
import { EMOCIONES } from './emociones.js';
import { nombreDeEjercicio } from './ejercicios_datos.js';

const FIRME = { ...mezclaCara(EMOCIONES.calma, EMOCIONES.determinado, 0.45), enojo: 0.12 }; // concentrado, no enfadado
const CUESTA = { ...mezclaCara(EMOCIONES.calma, EMOCIONES.esfuerzo, 0.6), enojo: 0.2 };

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)); const mez = (a, b, k) => a + (b - a) * k; const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
const X = V3(1, 0, 0); const HUECO = [0, -0.045, 0.085]; // donde la mano cerrada aprieta una barra

/** Lo mismo en los dos lados: x positiva es hacia fuera. m: mano desde el hombro (en largos de brazo); w: mano clavada en un punto (metros). */
function dos({ pie, rod, m, d, n, o, w, dw, nw, ...c }) {
  const r = { ...c }; const e = (v) => [-v[0], v[1], v[2]];
  if (pie) { const [x, y, z, a = 0, b = 0] = pie; r.pa = [x, y, z, a, b]; r.pf = [-x, y, z, -a, b]; } if (rod) { r.ra = rod; r.rf = e(rod); }
  for (const [k, v] of [['m', m], ['d', d], ['n', n], ['o', o]]) if (v) r[`${k}f`] = r[`${k}a`] = e(v); // desde el hombro, x va hacia el otro brazo
  if (w) Object.assign(r, { kf: 1, ka: 1, wa: w, wf: e(w), ga: dw, gf: e(dw), ha: nw, hf: e(nw) }); return r;
}
const GLUTEO = 1.28; const COLA = 0.75; // hondo de los glúteos, en gruesos de muslo; y cuánto sigue el faldón a los glúteos al inclinarse
/** Puntos de la cabeza por detrás, en sus medidas, y cuánto cede cada uno al apoyarse: el pelo se aplasta, la piel no. */
const CRANEOS = new WeakMap();
function craneo(p) {
  let l = CRANEOS.get(p); if (l) return l; l = []; p.cabeza.updateWorldMatrix(true, true); const inv = p.cabeza.matrixWorld.clone().invert(); const M = new THREE.Matrix4(); const pelo = p.cine?.pelo;
  const mete = (o, cede) => { if (o === pelo) cede = 0.07; if (o.isMesh && o.visible) { M.multiplyMatrices(inv, o.matrixWorld); const q = o.geometry.attributes.position; const paso = Math.max(1, Math.floor(q.count / 500)); for (let i = 0; i < q.count; i += paso) { const v = V3().fromBufferAttribute(q, i).applyMatrix4(M); if (v.z < 0 && v.y > -0.25) l.push([v, cede]); } } if (o.visible) for (const h of o.children) mete(h, cede); };
  mete(p.cabeza, 0.002); CRANEOS.set(p, l); return l;
}
/** Sin pantalón (vestido, traje de baño) los glúteos son los del cuerpo: se mide una vez cuánto bajan de más. */
const SIN_PANTALON = new WeakMap();
function medirGluteos(p, probar) {
  if (SIN_PANTALON.has(p) || p.asiento) return; SIN_PANTALON.set(p, 0); const r = probar(); if (p.asiento) return; const suelo = r.piso; let y = Infinity; const v = V3(); p.grupo.updateWorldMatrix(true, true);
  for (const m of p.grupo.children) if (m.isMesh && m.visible && !m.userData.falda && m.name !== 'sombra_apoyo' && !p.piernas.some((x) => x.sombra === m)) { const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i += 1) { v.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld); if (Math.hypot(v.x - r.cad[0], v.z - r.cad[2]) < 0.22) y = Math.min(y, v.y); } }
  if (y < Infinity) SIN_PANTALON.set(p, lim(suelo - y, -0.05, 0.08));
}
/** Sombra de contacto en el suelo: oscurece donde el cuerpo se apoya y se va al levantarse. Sin ella, quien descansa parece flotar. */
const NEGRAS = new WeakMap(); const alLocal = new THREE.Matrix4(); const enSuelo = new THREE.Matrix4();
function sombrear(p, r, giro) {
  const base = p.piernas[0].sombra; if (!base) return; let l = NEGRAS.get(p); if (!l) { l = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(base.geometry, base.material.clone()); m.renderOrder = 2; m.matrixAutoUpdate = false; m.frustumCulled = false; m.name = 'sombra_apoyo'; p.grupo.add(m); return m; }); NEGRAS.set(p, l); p.sombrasDeApoyo = l; }
  const F = p.ficha; const e = r.e; p.grupo.updateWorldMatrix(true, true); const W = (o, v) => o.localToWorld(v); const ancho = F.hombro[0] * 2 * e; const cab = F.R * (F.esc || 1) * e; const E = escalaDe(p); const muslo = F.rMuslo[0] * e; const tumbado = Math.abs(r.c.vuelco) > 0.15;
  const sitios = [[W(p.torso, V3(0, 0.02, 0)), muslo * 6.8, muslo * 6.2, muslo * 1.3], [W(p.pecho, V3(0, F.hombro[1] * 0.75, 0)), ancho * 1.75, F.hombro[1] * e * 1.5, (F.hondo || 0.8) * ancho * 0.45], [W(p.cabeza, V3()), cab * 2.3, cab * 2.3, cab * 0.95]];
  for (const m of p.brazos) sitios.push([W(m.mano, V3(0, 0, 0.09)), 0.17 * E, 0.24 * E, 0.035 * E]);
  for (const m of p.piernas) sitios.push([W(p.grupo, m.nudos.E.clone()), muslo * 2.6, muslo * 3, F.rPierna[0] * e * 1.17], [W(p.grupo, m.nudos.W.clone()).add(V3(Math.sin(giro), 0, Math.cos(giro)).multiplyScalar(r.c.vuelco > 0.15 ? 0 : 0.05 * E)), 0.20 * E, tumbado ? 0.36 * E : 0, F.tobillo * e * 1.2]);
  alLocal.copy(p.grupo.matrixWorld).invert();
  l.forEach((m, i) => { const [c, w, h, alto] = sitios[i]; const aire = c.y - r.piso - alto; const k = 1 - suave(aire / (0.10 + alto * 0.5)); m.visible = k > 0.02 && h > 0; if (!m.visible) return; m.material.opacity = base.material.opacity * k; enSuelo.makeRotationFromEuler(new THREE.Euler(-Math.PI / 2, giro, 0, 'YXZ')).scale(V3(w, h, 1)).setPosition(c.x, r.piso + 0.003 + i * 0.0002, c.z); m.matrix.multiplyMatrices(alLocal, enSuelo); m.updateMatrixWorld(true); });
}
/** Medidas en metros y ayudas para colocar el cuerpo. */
function medir(p, piso) {
  const F = p.ficha; const e = p.grupo.scale.y; const P = p.alto * e; const pierna = (F.pierna[0] + F.pierna[1]) * e; const L = (F.brazo[0] + F.brazo[1]) * e; const cad = F.cadera * e; const hx = F.hombro[0] * e; const E = escalaDe(p); const cab = F.R * (F.esc || 1) * e;
  const largo = (F.brazo[0] + F.brazo[1]); const aire = Math.max(0.05, (F.R * (F.esc || 1) * 1.02 + F.rBrazo[1] + 0.045 - F.hombro[0]) / largo); // brazos arriba: lo justo para no meterse en la cabeza
  const arriba = [aire, Math.sqrt(Math.max(0.2, 0.93 ** 2 - aire ** 2)), 0.04]; const cuelga = (() => { const q = p.reposo(1).en; return [(q[0] - F.hombro[0]) / largo + 0.02, (q[1] - F.hombro[1]) / largo, q[2] / largo]; })();
  const hombro = (vuelco, inclina = 0, curva = null) => { const v = V3(0, F.hombro[1], 0); crearDoblez(F, curva)?.punto(v); return v.applyAxisAngle(X, inclina).applyAxisAngle(X, vuelco).multiplyScalar(e); }; // del centro de la cadera al centro de los hombros
  const alza = (y, z, x = 0) => [x, y / P - 1, z / P]; // cadera en metros → canal `cad`
  const muneca = (punto, d, n) => { const D = V3(...d).normalize(); const N = V3(...n); const c = centroPuño({ en: [0, 0, 0], dedos: D.toArray(), palma: N.toArray(), escala: E, lado: -1 }, HUECO); return [punto[0] - c.x, punto[1] - c.y, punto[2] - c.z]; };
  const tobillo = (punta) => altoTobillo(p, punta) * e; const g = 0.09 * E; // g: alto del hombro sobre la palma apoyada
  /** Cuerpo recto de los tobillos a los hombros, con los hombros a `y` metros. */
  const tabla = (y, z = 0) => { const ya = tobillo(1.3); const l = pierna * 0.985; const c = lim((y - ya) / (l + F.hombro[1] * e), 0.02, 0.9); const a = Math.acos(c); const s = Math.sin(a); return { vuelco: a, cad: alza(ya + l * c, z + l * s), hz: z + (l + F.hombro[1] * e) * s, pie: [cad / P, 0, z / P, 0, 1.3], rod: [0.1, -0.4, 1] }; };
  const lomo = p.rTorso(F.hombro[1] * 0.8) * (F.hondo || 0.8) * e + (F.ropa === 'vestido' ? -0.008 : 0.006); // tumbado: del suelo al centro del pecho
  const gluteo = F.rMuslo[0] * GLUTEO * e - 0.004 + (SIN_PANTALON.get(p) || 0); // tumbado boca arriba: la cadera descansa en los glúteos y el pecho, en la espalda
  const supino = (() => { let [a, b] = [-2.0, -1.2]; for (let i = 0; i < 24; i += 1) { const v = (a + b) / 2; if (gluteo + hombro(v).y > lomo) b = v; else a = v; } return (a + b) / 2; })();
  /** Cuánto dobla el cuello para que la cabeza descanse en el suelo, con la cadera a `y` metros. */
  const nuca = (y, vuelco, curva = null) => { const C = craneo(p); const D = crearDoblez(F, curva); const v = V3(); const E1 = new THREE.Euler(0, 0, 0, 'YXZ'); const eje = V3(0, -F.R * 0.72, -0.03).multiplyScalar(F.esc || 1); const giro = V3(); /* el cuello dobla por la nuca (persona.js) */ const c = Math.cos(vuelco); const s = Math.sin(vuelco); let [a, b] = [-0.40, 0.80];
    for (let i = 0; i < 14; i += 1) { const x = (a + b) / 2; let bajo = Infinity; E1.set(x, 0, 0); giro.copy(eje).sub(v.copy(eje).applyEuler(E1)); for (const [q, cede] of C) { v.copy(q).applyEuler(E1).multiplyScalar(F.esc || 1).add(giro); v.y += F.cabezaY; v.z += 0.02; if (D) v.applyMatrix4(D.pecho); bajo = Math.min(bajo, y + (v.y * c - v.z * s) * e + cede); } if (bajo > 0) b = x; else a = x; } return (a + b) / 2; };
  return { gluteo, supino, nuca, lomo, F, e, P, L, E, pierna, cad, hx, cab, aire, arriba, cuelga, hombro, alza, muneca, tobillo, tabla, g, piso };
}
const PALMA = { llana: true, dw: [0.12, 0.10, 1], nw: [0, -1, -0.05] };
const COSTADO = { d: [-0.05, -1, 0.16], n: [-1, 0, -0.12], o: [0.25, -0.2, -1] };
const ARRIBA = { d: [0, 1, 0], n: [0, 0, 1], o: [1, 0, -0.1] };

/** Cada uno: dur (s por repetición), usa (qué objeto admite) y pose(k, M, f) con k de 0 a 1 (0, la postura de salida), o claves(M) con su tiempo de 0 a 1. */
const EJERCICIOS = {
  sentadilla: { dur: 2.6, usa: 'mancuernas', pose: (k, M, f, o) => ({ ...dos({ pie: [0.23, 0, 0.02, 0.28, 0], rod: [mez(0.12, 0.5, k), 0.2, 1], ...(o.mancuernas ? { m: [mez(M.cuelga[0], 0.10, k) + 0.02, M.cuelga[1], mez(M.cuelga[2], -0.02, k)], ...COSTADO } : { m: [-0.02, mez(-0.02, 0.30, k), mez(0.94, 0.88, k)], d: [0, 0, 1], n: [0, -1, 0], o: [0.6, -0.8, 0] }) }), cad: [0, mez(-0.01, -0.47, k), mez(-0.01, -0.27, k)], inclina: 0.58 * k, curva: [-0.10 * k, 0, 0], cab: [-0.30 * k, 0, 0] }) },
  zancada: { dur: 2.4, usa: 'mancuernas', alterna: true, pose: (k, M) => ({ ...dos({ m: [M.cuelga[0] + 0.02, M.cuelga[1], M.cuelga[2]], ...COSTADO }), pf: [-0.13, 0.30 * Math.sin(Math.PI * lim(k / 0.55)) * 0.35, mez(0.015, 0.80, suave(k / 0.55)), 0, 0], pa: [0.13, 0, 0.015, 0, 1.0 * suave((k - 0.15) / 0.7)], rf: [-0.05, 0.25, 1], ra: [0.05, mez(0.25, -0.3, k), 1], cad: [0, -0.44 * suave(k / 0.92), 0.40 * k], inclina: 0.05 * k }) },
  tijera: { dur: 1.1, claves: (M) => { const pie = [0.12, 0, 0.015, 0.1, 0]; const baja = { m: M.cuelga, ...COSTADO }; const cruz = { m: [0.92, 0.08, 0.06], d: [1, 0.1, 0.05], n: [0, -0.2, 1], o: [0.2, -1, -0.2] }; const alto = { m: M.arriba, ...ARRIBA }; const abre = [0.36, 0, 0.015, 0.25, 0];
    return [{ t: 0, cad: [0, -0.05, 0], ...dos({ pie, ...baja }) }, { t: 0.25, cad: [0, 0.07, 0], ...dos({ pie: [0.24, 0.07, 0.015, 0.2, 0.45], ...cruz }) }, { t: 0.5, cad: [0, -0.09, 0], ...dos({ pie: abre, ...alto }) }, { t: 0.75, cad: [0, 0.07, 0], ...dos({ pie: [0.24, 0.07, 0.015, 0.2, 0.45], ...cruz }) }, { t: 1, cad: [0, -0.05, 0], ...dos({ pie, ...baja }) }]; }, golpes: [0.5, 1] },
  curl: { dur: 2.4, usa: 'mancuernas', pose: (k, M) => { const a = mez(0.16, 2.35, k); const y = [0, -Math.cos(a), Math.sin(a)]; return { ...dos({ m: [M.cuelga[0] + 0.03, -0.49 + 0.47 * y[1], 0.02 + 0.47 * y[2]], d: y, n: [0, Math.sin(a), Math.cos(a)], o: [0.12, -1, -0.5] }), inclina: -0.03 * k }; } },
  press: { dur: 2.6, usa: 'mancuernas', pose: (k, M) => ({ ...dos({ m: [mez(Math.max(0.30, M.aire + 0.24), M.arriba[0] + (M.aire > 0.06 ? 0.20 : 0.03), k), mez(0.12, M.arriba[1] - (M.aire > 0.06 ? 0.10 : 0), k), mez(0.10, 0.04, k)], d: [0, 1, 0], n: [-1, 0, mez(0.6, 0.05, k)], o: [1, mez(-1, -0.3, k), 0.1] }), curva: [-0.10 * k, 0, 0] }) },
  peso_muerto: { dur: 3.2, usa: 'barra', pose: (k, M, f, o) => { const r = o.barra?.disco ?? 0.225; const inclina = 1.02 * k; const h = M.hombro(0, inclina); const d = [0, -1, 0.10]; const n = [0, 0, -1]; const l = M.L * 0.945 + 0.085 * M.E; // del hombro a la barra
    const alto = M.P * 0.985 + M.hombro(0).y - l; const y = mez(Math.max(r, 0.1), 0, 0) * k + alto * (1 - k); const z = mez(0.17, 0.15, k) * M.P; const hy = Math.min(M.P * 0.985, y + l - h.y); return { ...dos({ pie: [0.15, 0, 0.0, 0.12, 0], rod: [0.12, 0.2, 1], w: M.muneca([M.hx * 1.30, y, z], d, n), dw: d, nw: n, o: [0.5, -0.2, -1] }), cad: M.alza(hy, mez(0, z - h.z - 0.02 * M.P, k)), inclina, cab: [-0.38 * k, 0, 0] }; } },
  plancha: { dur: 4, quieto: true, pose: (k, M, f) => { const A = M.tabla(M.L * 0.930 + M.g); return { ...A, ...dos({ pie: A.pie, rod: A.rod, w: [M.hx * 1.05, 0.034 * M.E, A.hz], ...PALMA, o: [0.5, 0, -1] }), cab: [-0.22, 0, 0], curva: [0.04 + 0.012 * Math.sin(f * 6.283), 0, 0] }; } },
  lagartija: { dur: 2.2, pose: (k, M) => { const A = M.tabla(M.L * 0.905 + M.g); const B = M.tabla(mez(M.L * 0.905 + M.g, M.g + 0.30 * M.L, k)); return { ...B, ...dos({ pie: B.pie, rod: B.rod, w: [M.hx * 1.28, 0.034 * M.E, mez(A.hz, A.hz, k)], ...PALMA, o: [0.75, 0.1, -0.8] }), cab: [-0.24, 0, 0] }; } },
  abdominal: { dur: 2.8, suelo: true, pose: (k, M) => ({ asienta: true, vuelco: M.supino, cad: M.alza(M.gluteo, 0), ...dos({ pie: [0.13, 0, 0.50, 0, 0], rod: [0.1, 1, 0.5], m: [-0.02, mez(0.05, 0.10, k), 0.40], d: [-0.9, 0.35, -0.2], n: [0, 0.1, -1], o: [0.9, -0.5, 0.2] }), curva: [0.75 * suave(k / 0.6), 0, 0], inclina: 0.62 * suave((k - 0.25) / 0.75), cab: [mez(M.nuca(M.gluteo, M.supino), 0.05, k), 0, 0] }) },
  abdominal_corto: { dur: 1.9, suelo: true, pose: (k, M) => ({ asienta: true, vuelco: M.supino, cad: M.alza(M.gluteo, 0), ...dos({ pie: [0.13, 0, 0.50, 0, 0], rod: [0.1, 1, 0.5], m: [-0.02, 0.05, 0.40], d: [-0.9, 0.35, -0.2], n: [0, 0.1, -1], o: [0.9, -0.5, 0.2] }), curva: [0.85 * k, 0, 0], cab: [mez(M.nuca(M.gluteo, M.supino), 0.24, k), 0, 0] }) },
  puente: { dur: 2.4, suelo: true, pose: (k, M) => { const y0 = M.lomo; const curva = [0.42 * k, 0, 0]; const v = M.supino - 0.52 * k; const z0 = M.hombro(M.supino).z; const h = M.hombro(v, 0, curva); const y = y0 - h.y; return { asienta: true, vuelco: v, curva, cad: M.alza(y, z0 - h.z), ...dos({ pie: [0.14, 0, 0.44, 0, 0], rod: [0.06, 1, 0.5], w: [M.hx * 1.55, 0.034 * M.E, z0 + M.L * 0.70], llana: true, dw: [0.15, 0.10, 1], nw: [0, -1, 0.10], o: [0.8, 0.4, -0.3] }), cab: [M.nuca(y, v, curva), 0, 0] }; } },
  gato_vaca: { dur: 4.4, pose: (k, M) => { const c = Math.cos(Math.PI * k); const cabezon = !!M.F.infantil; const curva = [c > 0 ? -0.50 * c : (cabezon ? -0.60 : -0.95) * c, 0, 0]; const y = M.F.pierna[0] * M.e * 0.985 + M.F.rPierna[0] * M.e * 1.17; const hy = M.L * 0.90 + M.g; const recto = M.hombro(1.45); const z = M.F.pierna[1] * M.e * 0.97; let v = 1.4; for (let i = 0; i < 24; i += 1) { const e = M.hombro(v, 0, curva).y - (hy - y); v += e * 1.6; } // los hombros no cambian de altura: es la espalda la que sube y baja
    return { vuelco: v, curva, cad: M.alza(y, z), ...dos({ pie: [M.cad / M.P, 0.007 / M.P, 0, 0, 2.6], rod: [0.02, -1, 0.35], w: [M.hx, 0.034 * M.E, z + recto.z * 0.97], ...PALMA, o: [0.4, 0, -1] }), cab: [cabezon ? -0.42 - 0.12 * c : c * -0.42 - 0.05, 0, 0] }; } },
  dominada: { dur: 3.0, usa: 'dominadas', pose: (k, M, f, o) => { const barra = o.dominadas?.alto ?? altoDominada(M); const d = [0, 1, 0.15]; const n = [0, 0, 1]; const curva = [-0.22 * k, 0, 0]; const vuelco = -0.10 * k; const h = M.hombro(vuelco, 0, curva); const sy = barra - M.L * mez(colgado(M)[1], 0.36, k) - 0.085 * M.E; const zh = -Math.min(mez(0.05, 0.62, k) * M.cab * 2, mez(0.1, 0.40, k) * M.L); const y = sy - h.y; const pie = (y - M.pierna * 0.95 - M.tobillo(0.7)) / M.P;
    return { vuelco, curva, cad: M.alza(y, zh - h.z), ...dos({ pie: [0.09, pie + 0.10 * k, (zh - h.z) / M.P - 0.10 - 0.06 * k, 0, 0.7], rod: [0.05, 0.1, 1], w: M.muneca([colgado(M)[0], barra - M.piso, 0], d, n), dw: d, nw: n, o: [0.8, -1, 0.15] }), cab: [-0.16 * k, 0, 0] }; } },
  burpee: { dur: 3.6, claves: (M) => { const A = M.tabla(M.L * 0.93 + M.g, 0); const z = -A.hz + 0.42 * M.P; const T = M.tabla(M.L * 0.93 + M.g, z); const pie = [0.12, 0, 0.015, 0.1, 0]; const frente = { m: [0.06, -0.10, 0.93], d: [0, -0.1, 1], n: [0, -1, -0.1], o: [0.6, -0.8, 0] }; const manos = { w: [M.hx * 1.12, 0.034 * M.E, T.hz], ...PALMA, o: [0.6, 0, -1] };
    const cuclillas = { vuelco: 0, cad: [0, -0.58, -0.09], inclina: 1.06, curva: [0.30, 0, 0], cab: [-0.30, 0, 0] }; const base = { t: 0, cad: [0, 0, 0], vuelco: 0, inclina: 0, curva: [0, 0, 0], cab: [0, 0, 0], ...dos({ pie, rod: [0.12, 0.25, 1], m: M.cuelga, ...COSTADO }), kf: 0, ka: 0 }; const suelta = { kf: 0, ka: 0 }; const encoge = dos({ pie: [0.20, 0, 0.0, 0.3, 0.45], rod: [0.85, 0.3, 1] });
    return [base, { t: 0.09, cad: [0, -0.10, -0.05], inclina: 0.12, ...dos(frente) }, { t: 0.22, ...cuclillas, ...encoge, ...dos(manos) }, { t: 0.36, vuelco: T.vuelco, cad: T.cad, inclina: 0, curva: [0.04, 0, 0], cab: [-0.22, 0, 0], ...dos({ pie: T.pie, rod: T.rod }), golpe: true }, { t: 0.46 }, { t: 0.60, ...cuclillas, ...encoge }, { t: 0.70, cad: [0, -0.30, -0.10], inclina: 0.45, curva: [0.1, 0, 0], cab: [-0.2, 0, 0], ...dos({ pie, rod: [0.12, 0.25, 1], ...frente }), ...suelta }, { t: 0.80, cad: [0, 0.26, 0], inclina: 0, curva: [-0.08, 0, 0], cab: [-0.1, 0, 0], ...dos({ pie: [0.12, 0.24, 0.0, 0.1, 0.75], m: M.arriba, ...ARRIBA }) }, { t: 0.89, cad: [0, -0.10, -0.02], ...dos({ pie, m: [0.80, -0.1, 0.35], d: [0.9, -0.2, 0.4], n: [0, -1, 0], o: [0.2, -1, -0.3] }) }, { ...base, t: 1 }]; }, golpes: [0.36, 0.89] },
};
/** Agarre de la dominada: [x de cada mano, largo de brazo en vertical]. Más abierto si la cabeza es grande. */
const colgado = (M) => { const x = Math.max(M.hx * 1.45, M.hx + (M.aire > 0.06 ? M.aire + 0.14 : 0) * M.L); return [x, Math.sqrt(0.94 ** 2 - Math.min(0.8, (x - M.hx) / M.L) ** 2)]; };
const altoDominada = (M) => M.P + M.hombro(0).y + M.L * colgado(M)[1] + 0.085 * M.E + 0.14;
export const EJERCICIOS_HECHOS = Object.keys(EJERCICIOS);
/** Altura a la que va la barra de dominadas para que esa persona cuelgue sin tocar el suelo. */
export const altoDeDominada = (p) => altoDominada(medir(p, 0));

/** Baja, aguanta un instante, sube y descansa. */
const vaiven = (f) => (f < 0.46 ? suave(f / 0.44) : f < 0.54 ? 1 : 1 - suave((f - 0.54) / 0.38));
const raizDe = (o) => o.marco || o.grupo || o;
/** Centro y eje (hacia el pulgar) del hueco de una mano ya resuelta. */
function hueco(p, m) { const q = (dx) => centroPuño({ en: m.en.toArray(), dedos: m.dedos.toArray(), palma: m.palma.toArray(), escala: escalaDe(p), lado: -m.s }, [HUECO[0] + dx, HUECO[1], HUECO[2]]); return { c: q(0), eje: q(0.04).sub(q(-0.04)).normalize() }; }
function sujeta(obj, centro, eje) { const o = raizDe(obj); if (eje.x + 0.3 * eje.z < 0) eje = eje.clone().negate(); o.quaternion.setFromUnitVectors(X, eje); o.position.copy(centro); o.updateMatrixWorld(true); }

/**
 * Hace `nombre` a partir del segundo t. reps: cuántas (null: sin parar); ritmo: 2 el doble de rápido; cansa: 0 a 1, cuánto se frena y le cuesta hacia el final.
 * mancuernas: [una, otra] · barra · dominadas: los objetos (piezas3d/gimnasio.js); los coloca en las manos. piso: alto de la colchoneta.
 * Devuelve { rep, fase (0..1 dentro de la repetición), k (0 salida, 1 fondo), fin, golpes: [segundos] }.
 */
export function ejercicio(p, u, nombre, { en = [0, 0], giro = 0, piso = 0, t = 0, reps = null, ritmo = 1, cansa = 0.4, lado = 'D', cara = null, mancuernas = null, barra = null, dominadas = null } = {}) {
  const Q = EJERCICIOS[nombreDeEjercicio(nombre)]; if (!Q) throw new Error(`ejercicio: no existe «${nombre}». Hay: ${EJERCICIOS_HECHOS.join(', ')}`);
  const dur = Q.dur / ritmo; const N = reps ?? 8; const dura = (i) => dur * (1 + (reps ? 0.35 * cansa * lim(i / Math.max(1, N - 1)) ** 2 : 0)); let rep = 0; let empieza = t; if (u > t) while ((reps === null || rep < reps) && u >= empieza + dura(rep)) { empieza += dura(rep); rep += 1; }
  let fin = null; const golpes = []; if (reps !== null) { let x = t; for (let i = 0; i < reps; i += 1) { for (const g of Q.golpes || []) golpes.push(x + g * dura(i)); x += dura(i); } fin = x; } else for (const g of Q.golpes || []) golpes.push(empieza + g * dur);
  if (Q.suelo && !p.asiento && !SIN_PANTALON.has(p)) medirGluteos(p, () => { const r = aplicar(p, resolver(p, completa([{ t: 0, ...Q.pose(0, medir(p, piso), 0, {}), emo: FIRME }], p), 0, { en, giro, piso, lado }), u); p.rellenarCadera?.(GLUTEO); return r; });
  const acabo = reps !== null && rep >= reps; const fase = u <= t || acabo ? 0 : (u - empieza) / dura(rep); const M = medir(p, piso); const o = { mancuernas, barra, dominadas }; const cansado = reps ? lim((rep + fase) / N) * cansa : 0; const k = Q.quieto ? 0 : vaiven(fase);
  const cual = Q.alterna && rep % 2 ? (lado === 'D' ? 'I' : 'D') : lado; let claves; let x; const puño = mancuernas || barra || Q.usa === 'dominadas' ? { posef: 'agarre', posea: 'agarre' } : {}; const fuerza = Q.quieto ? lim(0.4 + cansado) : lim(suave((fase - 0.42) / 0.12) * suave((0.97 - fase) / 0.12) + cansado);
  if (Q.claves) { claves = Q.claves(M).map((c) => ({ ...c, ...puño, emo: FIRME })); x = fase; } else { const c = { ...Q.pose(k, M, fase, o), ...puño }; claves = [{ t: 0, ...c, emo: FIRME }, { t: 1, emo: CUESTA }]; x = 0.22 * fuerza; }
  if (cara) for (const c of claves) c.emo = cara; if (cansado > 0.2 && !Q.claves) { const q = claves[0]; q.hombros = (q.hombros || 0) + 0.004 * (cansado - 0.2) * Math.sin(u * 41); } // al final, tiembla
  const R = resolver(p, completa(claves, p), x, { en, giro, piso, lado: cual }); R.cola = COLA * Math.max(0, R.c.inclina); const r = aplicar(p, R, u);
  p.rellenarCadera?.(Q.suelo ? GLUTEO + 0.10 : 0); sombrear(p, r, giro); const { f, a } = r.manos; if (mancuernas) [f, a].forEach((m) => { const h = hueco(p, m); sujeta(mancuernas[m.s > 0 ? 0 : 1], h.c, h.eje); });
  if (barra) { const [A, B] = [hueco(p, f).c, hueco(p, a).c]; const eje = B.clone().sub(A).normalize(); sujeta(barra, A.lerp(B, 0.5), eje); }
  if (dominadas) { const m = raizDe(dominadas); m.position.set(en[0], piso, en[1]); m.rotation.y = giro; m.updateMatrixWorld(true); }
  return { rep: Math.min(rep, N), fase, k, fin, golpes, acabo };
}
