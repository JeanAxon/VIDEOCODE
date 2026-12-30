// Abrigo largo abierto: cuerpo entallado, solapas, cuello, mangas y un faldón con peso que se abre y se mueve al andar.
import * as T from 'three';
import { crearPersona } from './persona.js';
import { crearFaldaViva, ahora } from './falda_viva.js';
import { tejer, medirTelas, orillar } from './tejidos.js';
import { boton } from './ropa.js';
import { normales, RELOJ } from './caida.js';
import { crearTubo } from './malla.js';
import { lienzoTela, trazo, plegar as poner, mapaManga, pintarPliegues } from './pliegues.js';
const V = (...a) => new T.Vector3(...a), lim = (x) => Math.min(1, Math.max(0, x)), sua = (x) => { x = lim(x); return x * x * (3 - 2 * x); }, mez = (a, b, k) => a + (b - a) * k;
const malla = (g, m, padre) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; padre.add(o); return o; };

/** Paño del abrigo, con otro color por dentro (el forro). */
function pañoDoble(color, forro, o = {}) {
  const m = tejer('algodon', color, { side: T.DoubleSide, ...o }), antes = m.onBeforeCompile, clave = m.customProgramCacheKey(), u = { value: new T.Color(forro) };
  m.onBeforeCompile = (s, r) => { antes(s, r); s.uniforms.uForro = u; s.fragmentShader = `uniform vec3 uForro;\n${s.fragmentShader.replace('#include <roughnessmap_fragment>', 'if (!gl_FrontFacing) diffuseColor.rgb = uForro;\n#include <roughnessmap_fragment>')}`; };
  m.customProgramCacheKey = () => `${clave} forro`; return m;
}
/** ponerAbrigo(p, { color, forro, largo }) → p. largo: 1 = rodilla. fuerza: de los pliegues pintados. asiento: [ancho, lo que sobresale por delante de la cadera], en metros, para que la tela rodee la silla. familia: abrigo */
export function ponerAbrigo(p, { color = '#a87a4c', forro = '#6d2f35', largo = 1.36, fuerza = .5, asiento = [.62, .23] } = {}) {
  const F = p.ficha, H = F.hondo, YC = .06, AB = .46, G = .024, SUBE = Math.PI * 2 - AB * 2;
  /* ---- la camisa que tapa el abrigo se quita: al correr asomaba por la cintura */
  { const q = V(); p.torso.updateMatrixWorld(true); const inv = p.torso.matrixWorld.clone().invert(), M = new T.Matrix4();
    p.torso.traverse((o) => { const ix = o.geometry?.index, a = o.geometry?.attributes.position; if (!ix || !a || p.cabeza.getObjectById(o.id)) return; M.multiplyMatrices(inv, o.matrixWorld); const tapa = Array.from({ length: a.count }, (_, i) => { q.fromBufferAttribute(a, i).applyMatrix4(M); return q.y < .30 && Math.abs(Math.atan2(q.x, q.z)) > AB + (q.y < .10 ? .14 : .34); }), l = [];
      for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!t.every((k) => tapa[k])) l.push(...t); } if (l.length < ix.count) o.geometry.setIndex(l); }); }
  /* ---- cuerpo: el perfil del torso, separado de la camisa */
  const perfil = new T.SplineCurve(F.torso.map(([x, y]) => new T.Vector2(x, y))).getPoints(160).filter((q) => q.y >= YC && q.x >= F.rCuello * 1.18);
  const fuera = perfil.map((q, i) => { const a = perfil[Math.max(0, i - 1)], b = perfil[Math.min(perfil.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.y - a.y) / d, -(b.x - a.x) / d]; });
  const largoP = [0]; for (let i = 1; i < perfil.length; i++) largoP.push(largoP[i - 1] + perfil[i].distanceTo(perfil[i - 1])); const LP = largoP.at(-1);
  const enP = (v) => { const s = lim(v) * LP; let i = 1; while (i < perfil.length - 1 && largoP[i] < s) i++; const k = (s - largoP[i - 1]) / (largoP[i] - largoP[i - 1] || 1); return [mez(perfil[i - 1].x, perfil[i].x, k), mez(perfil[i - 1].y, perfil[i].y, k), mez(fuera[i - 1][0], fuera[i][0], k), mez(fuera[i - 1][1], fuera[i][1], k)]; };
  /** Punto del abrigo: ángulo, v (0 cintura, 1 cuello) y separación extra. */
  const S = (a, v, e = 0) => { const [r, y, nx, ny] = enP(v), g = G + e, R = r + nx * g, z = r * H + nx * g; return V(Math.sin(a) * R, y + ny * g, Math.cos(a) * z); };
  const abre = (v) => AB + .06 * sua(v * 1.6);
  const hoja = (fn, n, m, mt, padre) => { const g = new T.PlaneGeometry(1, 1, n, m), q = g.attributes.position; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const w = fn(i / n, 1 - j / m); q.setXYZ(j * (n + 1) + i, w.x, w.y, w.z); } g.computeVertexNormals(); return malla(g, mt, padre); };
  const raya = (c, W, Hh, puntos, ancho, f = 1) => trazo(c, puntos.map(([u, v]) => [u * W, (1 - v) * Hh]), ancho, { fuerza: fuerza * f, luz: .4 });
  const mapaCuerpo = lienzoTela(2048, 1024, (c, W, h) => { for (const e of [0, 1]) { const q = (l) => l.map(([u, v]) => [e ? 1 - u : u, v]), s = e ? -1 : 1;
    for (const [l, a, f] of [[[[.20, .66], [.13, .55], [.05, .50]], -34, 1], [[[.21, .58], [.15, .42], [.08, .33]], -30, .9], [[[.27, .30], [.19, .20 + .05 * e], [.07, .24 + .06 * e]], 28, 1], [[[.29, .18], [.20, .09], [.09, .12]], -24, .9], [[[.29, .72], [.315, .58], [.34, .42 + .08 * e]], 30, .75], [[[.31, .34 - .05 * e], [.36, .27 - .05 * e], [.42 + .04 * e, .29 - .05 * e]], -24, .7], [[[.32, .20], [.36, .16], [.40, .17]], 18, .5 * e]]) raya(c, W, h, q(l), a * s, f); } }), costuraCuerpo = lienzoTela(2048, 1024, (c, W, h) => {
    c.strokeStyle = 'rgba(40,20,30,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, h); c.stroke(); }, '#ffffff');
  const cuerpo = poner(pañoDoble(color, forro, { map: costuraCuerpo }), mapaCuerpo); hoja((u, v) => { const o = abre(v); return S(mez(o, Math.PI * 2 - o, u), v); }, 140, 60, cuerpo, p.torso);
  const liso = pañoDoble(new T.Color(color).multiplyScalar(.93), color);
  /* ---- solapas y cuello */
  const bordes = [], V0 = .16, V1 = .74;
  for (const s of [-1, 1]) {
    const an = (v) => .60 * sua(v / .92) ** .8 * (1 - .10 * v), pt = (u, v, e = 0) => { const x = mez(V0, V1, v); return S(s * (abre(x) - .015 + an(v) * u), x, .008 + .014 * Math.sin(Math.PI * Math.min(1, u * 1.6 + .12)) * (1 - u) + .004 * u + e); };
    hoja((u, v) => pt(s > 0 ? u : 1 - u, v), 16, 30, liso, p.torso);
    bordes.push([...Array.from({ length: 16 }, (_, i) => pt(1, i / 15)), ...Array.from({ length: 6 }, (_, i) => pt(1 - (i + 1) / 6, 1))]);
  }
  { const rn = F.rCuello * 1.16 + .026, y0 = F.cuello - .012, A0 = .56, P = (q, k) => {
      const lejos = Math.min(q, 1 - q) * 2, a = mez(A0, Math.PI * 2 - A0, q), alto = y0 + .030 + .016 * lejos, cima = V(Math.sin(a) * rn, alto, Math.cos(a) * rn * .94); if (k < .25) return V(cima.x, mez(y0 - .03, alto, k / .25), cima.z);
      const t = (k - .25) / .75, cae = S(a + (q < .5 ? 1 : -1) * .16 * (1 - lejos) ** 3 * t, 1 - t * mez(.27, .19, sua(lejos * 2.2)), .016), w = sua(t * 1.7), r = cima.lerp(cae, w); const b = .012 * Math.sin(Math.PI * Math.min(1, t * 2)); return r.add(V(Math.sin(a) * b, b * .8, Math.cos(a) * b)); };
    hoja((q, k) => P(q, 1 - k), 110, 26, liso, p.torso); bordes.push([...Array.from({ length: 6 }, (_, i) => P(0, .4 + i * .12)), ...Array.from({ length: 41 }, (_, i) => P(i / 40, 1)), ...Array.from({ length: 6 }, (_, i) => P(1, 1 - i * .12))]); }
  for (const l of bordes) malla(new T.TubeGeometry(new T.CatmullRomCurve3(l, false, 'centripetal'), 150, .0042, 8), liso, p.torso);
  /* ---- trabilla de la espalda y botones */
  const atras = (u, v) => S(Math.PI + (u - .5) * 1.5, .035 + v * .085, .008 + .004 * Math.sin(Math.PI * v)); hoja(atras, 40, 8, liso, p.torso);
  const pon = (a, v, r, e) => { const b = boton(r, '#4a2a1a'), q = S(a, v, e); b.position.copy(q); b.lookAt(q.clone().add(V(Math.sin(a), 0, Math.cos(a) / H))); p.torso.add(b); };
  for (const s of [-1, 1]) pon(Math.PI + s * .62, .078, .017, .014); pon(abre(.1) + .13, .10, .017, .003); pon(abre(.02) + .13, -.0, .017, .003);
  /* ---- faldón: tela con peso, abierta por delante */
  const L = F.pierna[0] * largo, FIL = 40, COL = 150, pts = Array.from({ length: FIL }, (_, i) => new T.Vector2(1, YC - i / (FIL - 1) * (L + YC))); pts.push(new T.Vector2(1, -L + .004), new T.Vector2(1, -L + .008));
  const g = new T.LatheGeometry(pts, COL, AB, SUBE), b = g.attributes.position, filas = pts.length, r0 = enP(0);
  for (let i = 0; i < b.count; i++) { const y = b.getY(i), a = Math.atan2(b.getX(i), b.getZ(i)), k = (YC - y) / (L + YC), cae = sua(k * 1.5), R = r0[0] + r0[2] * G + .030 * sua(k * 5) + .075 * k, Z = r0[0] * H + r0[2] * G + .045 * sua(k * 5) + .105 * k, o = .016 * cae * (Math.sin(a * 8 + .7 * Math.sin(a * 3)) + .35 * Math.sin(a * 15 + 1)); const top = i % filas === 0, m = top ? -.003 : 0; b.setXYZ(i, Math.sin(a) * (R + o + m), top ? r0[1] + r0[3] * G + .014 : y, Math.cos(a) * (Z + o + m)); } // la primera fila sube por dentro del cuerpo: sin rendija
  const mapaFalda = lienzoTela(2048, 1536, (c, W, h) => {
    const X = (u, l) => l.map(([du, v]) => [(u + du) * W, v * h]); // v: 0 cintura, 1 bajo
    [.07, .17, .27, .38, .47, .55, .64, .74, .84, .93].forEach((u, i) => { const s = i % 2 ? 1 : -1; trazo(c, X(u, [[0, .02 + .03 * (i % 3)], [.006 * s, .22], [.014 * s, .46 + .05 * (i % 3)]]), 34 * s, { fuerza: fuerza * .95, luz: .4, cierra: .3 }); trazo(c, X(u + .035, [[.004 * s, .99], [0, .75], [-.008 * s, .42 + .06 * (i % 2)]]), -46 * s, { fuerza: fuerza * 1.05, luz: .4, cierra: .2 }); });
  }), costuraFalda = lienzoTela(2048, 1536, (c, W, h) => { // costura y bolsillos, aparte: quedan aunque la ropa vaya sin pliegues
    c.strokeStyle = 'rgba(40,20,30,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, h); c.stroke(); // costura de atrás
    for (const u of [.15, .85]) { const w = .092 * W, x = u * W - w / 2, y = .15 * h; c.fillStyle = 'rgba(58,34,72,.30)'; c.fillRect(x - 2, y + 10, w + 8, .070 * h); c.fillStyle = '#f8f8f8'; c.fillRect(x, y, w, .062 * h); c.strokeStyle = 'rgba(40,20,30,.6)'; c.lineWidth = 3; c.strokeRect(x, y, w, .062 * h); c.setLineDash([10, 7]); c.lineWidth = 2; c.strokeRect(x + 9, y + 2, w - 18, .062 * h - 12); c.setLineDash([]); }
  }, '#ffffff');
  { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - Math.min(1, (i % filas) / (FIL - 1))); }
  const tela = malla(g, poner(pañoDoble(color, forro, { orilla: 'x', map: costuraFalda }), mapaFalda), p.grupo); orillar(tela, (i) => [Math.max(0, 1 - (i % filas) / (FIL - 1)) * (L + YC)]);
  const quieta = b.array.slice(), viva = crearFaldaViva(p, { largo: 1, vuelo: 1, tela, torso: p.torso, holgura: .040 });
  // cantos de delante, de la solapa al bajo
  const cantos = [0, 1].map(() => { const t = crearTubo(liso, { seg: 110, lados: 8 }); t.frustumCulled = false; p.grupo.add(t); return t; }), w = V(), n = V();
  /** Piernas como tramos [desde, hasta, radio, radio] en el espacio del cuerpo. */
  const tramos = () => p.piernas.flatMap((m, i) => { const H0 = V(m.s * F.cadera, .01, 0), K = p.rodillasDe[i], W = m.pie.position; return [[H0, K, F.rMuslo[0] * .84, F.rPierna[0] * 1.01], [K, W, F.rPierna[0] * 1.01, F.rPierna[2] * 1.10]]; });
  /** Cuánto entra un punto en la pierna (metros, positivo = dentro), y hacia dónde sale. */
  const dentroDe = (q, l, sale) => { let peor = -9; for (const [A, B, ra, rb] of l) { const ux = B.x - A.x, uy = B.y - A.y, uz = B.z - A.z, k = lim(((q.x - A.x) * ux + (q.y - A.y) * uy + (q.z - A.z) * uz) / (ux * ux + uy * uy + uz * uz)), dx = q.x - A.x - ux * k, dy = q.y - A.y - uy * k, dz = q.z - A.z - uz * k, d = Math.hypot(dx, dy, dz) || 1e-6, e = mez(ra, rb, k) - d; if (e > peor) { peor = e; sale.set(dx / d, dy / d, dz / d); } } return peor; };
  /** Los bordes de delante caen en una sola curva: sin esto, al adelantar la rodilla hacían ganchos. */
  const BORDE = 34, col0 = new Float64Array(FIL * 3), col1 = new Float64Array(FIL * 3), sal = V(), pto = V();
  let sentada = false, asientoY = null, apoyo = 0;
  const alisarBordes = () => {
    const X = b.array, l = tramos();
    for (let c = 0; c <= COL; c++) {
      const cerca = 1 - sua(Math.min(c, COL - c) / BORDE); if (cerca <= 0) continue; const o = c * filas * 3, bajo = [X[o + (FIL - 1) * 3], X[o + (FIL - 1) * 3 + 1], X[o + (FIL - 1) * 3 + 2]];
      for (let i = 0; i < FIL * 3; i++) col0[i] = X[o + i] - quieta[o + i];
      for (let vez = 0; vez < 3; vez++) { for (let j = 0; j < FIL; j++) for (let e = 0; e < 3; e++) { let m = 0, n_ = 0; for (let q = -6; q <= 6; q++) { const r = j + q; if (r < 0) continue; const a = r >= FIL ? 2 * col0[(FIL - 1) * 3 + e] - col0[(2 * (FIL - 1) - r) * 3 + e] : col0[r * 3 + e], w_ = 7 - Math.abs(q); m += a * w_; n_ += w_; } col1[j * 3 + e] = m / n_; } col0.set(col1); }
      for (let j = 4; j < FIL; j++) { const k = cerca * sua((j - 3) / 6); pto.set(mez(X[o + j * 3], quieta[o + j * 3] + col0[j * 3], k), mez(X[o + j * 3 + 1], quieta[o + j * 3 + 1] + col0[j * 3 + 1], k), mez(X[o + j * 3 + 2], quieta[o + j * 3 + 2] + col0[j * 3 + 2], k)); const e = dentroDe(pto, l, sal) + .016; if (e > 0) pto.addScaledVector(sal, e); if (asientoY !== null && X[o + j * 3 + 1] > asientoY - .012) pto.y = Math.max(pto.y, asientoY); /* lo que descansa en el asiento no baja por él */ pto.toArray(X, o + j * 3); }
      if (!sentada) { const yo = X[o + (FIL - 1) * 3 + 1], ve = X[((c < COL / 2 ? BORDE : COL - BORDE) * filas + FIL - 1) * 3 + 1] - .010, falta = ve - yo; if (falta > 0) for (let j = 6; j < FIL; j++) X[o + j * 3 + 1] += falta * sua((j - 6) / (FIL - 7)); } // la esquina no cuelga en punta
      for (let j = FIL; j < filas; j++) for (let e = 0; e < 3; e++) X[o + j * 3 + e] += X[o + (FIL - 1) * 3 + e] - bajo[e]; // el dobladillo va con el bajo
    }
  };
  /** Repaso de todo el paño: ninguna rodilla lo cruza, y los vecinos acompañan para que no quede un pico. */
  const sacar = new Float64Array((COL + 1) * FIL), copia = new Float64Array(sacar.length), rumbo = new Float64Array(sacar.length * 3);
  const despegar = () => {
    const X = b.array, l = tramos(); let hay = false; sacar.fill(0);
    for (let c = 0; c <= COL; c++) for (let j = 3; j < FIL; j++) { const i = (c * filas + j) * 3, k = c * FIL + j, e = dentroDe(pto.set(X[i], X[i + 1], X[i + 2]), l, sal) + .010; if (e > -.03) { sal.toArray(rumbo, k * 3); if (e > 0) { sacar[k] = e; hay = true; } } else rumbo.fill(0, k * 3, k * 3 + 3); }
    if (!hay) return; copia.set(sacar);
    for (let vez = 0; vez < 4; vez++) { const antes_ = sacar.slice(); for (let c = 0; c <= COL; c++) for (let j = 3; j < FIL; j++) { const k = c * FIL + j; let m = antes_[k], n_ = 1; if (c) { m += antes_[k - FIL]; n_++; } if (c < COL) { m += antes_[k + FIL]; n_++; } if (j > 3) { m += antes_[k - 1]; n_++; } if (j < FIL - 1) { m += antes_[k + 1]; n_++; } sacar[k] = Math.max(copia[k], m / n_); } }
    for (let c = 0; c <= COL; c++) { const f = [0, 0, 0]; for (let j = 3; j < FIL; j++) { const k = c * FIL + j, i = (c * filas + j) * 3; for (let e = 0; e < 3; e++) { f[e] = sacar[k] * rumbo[k * 3 + e]; X[i + e] += f[e]; } } for (let j = FIL; j < filas; j++) for (let e = 0; e < 3; e++) X[(c * filas + j) * 3 + e] += f[e]; }
  };
  /** Sentado: la tela que quedaría dentro del asiento sale por el lado más cercano (encima, costado o delante). */
  const rodear = () => {
    if (asientoY === null) return; const X = b.array, e = p.grupo.scale.y, ax = asiento[0] / 2 / e + .014, az = asiento[1] / e + .014;
    for (let i = 0; i < b.count; i++) { const o = i * 3, x = X[o], arriba = asientoY - X[o + 1], lado = ax - Math.abs(x), del = az - X[o + 2]; if (arriba <= 0 || lado <= 0 || del <= 0) continue; const m = Math.min(arriba, lado, del); if (m > .09 * apoyo) continue; if (m === arriba) X[o + 1] = asientoY; else if (m === lado) X[o] = Math.sign(x) * ax; else X[o + 2] = az; }
  };
  /** Para medir: vértices del faldón dentro de una pierna y cuánto entra el peor, en milímetros. */
  p.medirAbrigo = () => { const l = tramos(); let n_ = 0, peor = 0; for (let i = 0; i < b.count; i++) { const e = dentroDe(pto.fromBufferAttribute(b, i), l, sal); if (e > 0) { n_++; peor = Math.max(peor, e); } } 
    let manos = 0, hondo = 0; const inv = p.grupo.matrixWorld.clone().invert(); // puntos de la mano por dentro de la tela
    for (const m of p.brazos) m.mano.traverse((o) => { if (!o.isMesh || !o.visible) return; const q = o.geometry.attributes.position, M = inv.clone().multiply(o.matrixWorld); for (let i = 0; i < q.count; i += 3) { w.fromBufferAttribute(q, i).applyMatrix4(M); if (w.y > YC) continue; let a = Math.atan2(w.x, w.z); if (a < 0) a += Math.PI * 2; const c = Math.round((a - AB) / SUBE * COL); if (c < 0 || c > COL) continue; let j = 0; while (j < FIL - 1 && b.getY(c * filas + j) > w.y) j++; const e = Math.hypot(b.getX(c * filas + j), b.getZ(c * filas + j)) - Math.hypot(w.x, w.z); if (e > 0) { manos++; hondo = Math.max(hondo, e); } } });
    return { manos, mano_mm: +(hondo * p.grupo.scale.y * 1000).toFixed(1), dentro: n_, de: b.count, peor_mm: +(peor * p.grupo.scale.y * 1000).toFixed(1) }; };
  const coser = () => {
    if (RELOJ.repaso !== null) return; const M = p.torso.matrix;
    for (let j = 0; j < FIL; j++) { const y = quieta[j * 3 + 1], k = sua((y - YC + .15) / .13); if (!k) break; for (let c = 0; c <= COL; c++) { const i = c * filas + j; w.fromArray(quieta, i * 3).applyMatrix4(M); b.setXYZ(i, mez(b.getX(i), w.x, k), mez(b.getY(i), w.y, k), mez(b.getZ(i), w.z, k)); } }
    alisarBordes(); despegar(); rodear(); b.needsUpdate = true; normales(g); const N = g.attributes.normal; // en la cintura, la misma luz que el cuerpo
    for (let c = 0; c <= COL; c++) { const a = AB + c / COL * SUBE; n.set(Math.sin(a) * H, 0, Math.cos(a)).normalize().transformDirection(M); for (let j = 0; j < 4; j++) { const i = c * filas + j, k = 1 - j / 4; w.fromBufferAttribute(N, i).lerp(n, k).normalize(); N.setXYZ(i, w.x, w.y, w.z); } }
    cantos.forEach((t, q) => { const c = q ? COL : 0, l = []; for (let i = 0; i <= 8; i++) { const v = mez(V0 + .04, .02, i / 8), o = abre(v); l.push(S(q ? Math.PI * 2 - o : o, v).applyMatrix4(M)); } for (let j = 1; j < FIL; j += 2) l.push(V().fromBufferAttribute(b, c * filas + j)); t.poner(l, [.0055, .0055]); });
  };
  /* ---- mangas, por encima de las de la camisa */
  const mManga = poner(tejer('algodon', color, { side: T.DoubleSide }), mapaManga(), fuerza / .5), mangas = [-1, 1].map(() => { const t = crearTubo(mManga, { seg: 64, lados: 48, tapa: [1, -.3], alLargo: true }); p.grupo.add(t); return t; });
  p.capas.push({ manga(s, via, gros, pliegue) { const l = via.map((q) => q.clone()), f = l.at(-1); f.addScaledVector(f.clone().sub(via.at(-2)).normalize(), .035); const mas = [.018, .018, .019, .021, .024, .022]; mangas[s < 0 ? 0 : 1].poner(l, gros.map((r, i) => r + mas[i]), (u, d) => pliegue(u, d) * 1.15 + .004 * Math.exp(-(((u - .985) / .012) ** 2))); }, puño() {} });
  /* ---- los brazos caídos se apartan de la tela */
  const radio = (y) => (y > YC ? p.rTorso(Math.min(y, F.cuello * .95)) + G + (p.frente?.(y) || 0) * .55 : r0[0] + G + .03) + .006; p.vestido = { radio, bajo: () => r0[0] + G + .05 };
  const antes = p.posar.bind(p), v = V(); 
  /** La mano que cuelga pasa por fuera del faldón: su sitio mínimo es el ancho de la tela a esa altura. */
  const aparta = (q, s) => { q ||= { loc: true, en: [s * (F.hombro[0] + .12), F.hombro[1] - (F.brazo[0] + F.brazo[1]) * .93, .07], dedos: [0, -1, .12], palma: [-s, 0, .1] }; if (!q.loc || q.en[1] > .12) return q; const [x, y, z] = q.en, k = z / .50, min = Math.abs(k) < 1 ? .482 * Math.sqrt(1 - k * k) : 0; return Math.abs(x) >= min ? q : { ...q, en: [s * min, y + .012, z] }; };
  p.posar = (o = {}) => { sentada = o.asiento != null && (!o.pos || o.pos[1] - o.asiento < .28 * p.grupo.scale.y); asientoY = null; if (!sentada) o = { ...o, manoI: aparta(o.manoI, 1), manoD: aparta(o.manoD, -1) }; const r = antes(o), pies = p.piernas.map((m) => m.pie.getWorldPosition(v).toArray()); if (o.asiento != null) { const sobre = (p.grupo.position.y - o.asiento) / p.grupo.scale.y; apoyo = 1 - sua((sobre - .18) / .10); if (apoyo > 0) asientoY = .022 - sobre; } /* de pie ya no hay silla, aunque la pose la siga nombrando */ viva.caer(pies, null, o.piso ?? null, o.rodillas, ahora(), o.asiento ?? null); coser(); return r; };
  p.posar(); medirTelas(p.grupo); if (p.pliegues !== 1) p.plegar?.(); return p;
}
/** Persona de hoy con los pliegues pintados en su ropa. familia: pliegues */
export const crearConPliegues = (tipo = 'madre', { fuerza = .5, ...o } = {}) => pintarPliegues(crearPersona(tipo, { ...o, ropa: 'camisa' }), { fuerza });
/** Persona de hoy con abrigo largo abierto. familia: abrigo */
export const crearConAbrigo = (tipo = 'madre', { fuerza = .5, abrigo = {}, ...o } = {}) => ponerAbrigo(crearConPliegues(tipo, { ...o, fuerza }), { fuerza, ...abrigo });
