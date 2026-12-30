// Falda de tela que se apoya en las piernas: no la atraviesan, cuelga de la rodilla y se puede recoger con las manos.
// Tiene peso: se retrasa al arrancar, se pasa al frenar y vuelve. Parada, queda exactamente donde cae.
// Vale también para media vuelta de tela (un mandil): basta que la malla de torno no dé la vuelta entera.
import * as T from 'three';
import { pasadoDe, HZ, normales, RELOJ } from './caida.js';
const V = (...a) => new T.Vector3(...a), lim = (x) => Math.min(1, Math.max(0, x)), sua = (x) => { x = lim(x); return x * x * (3 - 2 * x); };

/** Rodilla de una pierna de cadera H a tobillo W (coordenadas del cuerpo). */
export function rodillaDe(H, W, [a, b], polo) {
  const d = W.clone().sub(H), l = Math.min(d.length(), (a + b) * .999), e = d.normalize(), p = polo.clone().addScaledVector(e, -polo.dot(e)).normalize(), x = (a * a - b * b + l * l) / (2 * l);
  return H.clone().addScaledVector(e, x).addScaledVector(p, Math.sqrt(Math.max(0, a * a - x * x)));
}
/**
 * crearFaldaViva(persona, {largo, vuelo}) → caer(pies, manos). Llamar después de posar. pies: los mismos que en posar.
 * tela: otra malla de torno, colgada del cuerpo. torso: si se da, la cintura sigue al torso cuando se inclina.
 * holgura: metros que se separa de la pierna (una tela sobre otra lleva más). La tela nunca baja del piso.
 * manos: [izquierda, derecha] en el mundo si recogen la tela, o null. familia: ropa
 */
export function crearFaldaViva(p, { largo = .6, vuelo = 1.12, tela = null, torso = null, holgura = .034 } = {}) {
  let fa = tela; if (!fa) p.grupo.traverse((o) => { if (o.geometry?.type === 'LatheGeometry') { o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.min.y < -.45) fa = o; } });
  const g = fa.geometry, a = g.attributes.position, b = a.array.slice(), n = a.count, F = p.ficha; let filas = 1; const ang = (i) => Math.atan2(b[i * 3], b[i * 3 + 2]);
  while (filas < n && Math.abs(ang(filas) - ang(0)) < 1e-4 + .02) filas++;
  filas = g.parameters.points.length; const col = n / filas, { phiStart: T0 = 0, phiLength: TL = Math.PI * 2 } = g.parameters, entera = TL > 6.2; fa.scale.set(1, 1, 1); fa.frustumCulled = false;
  { const ix = g.index, A = V(), B = V(), C = V(); let hacia = 0; for (let i = 0; i < ix.count; i += 3) { A.fromBufferAttribute(a, ix.getX(i)); B.fromBufferAttribute(a, ix.getX(i + 1)); C.fromBufferAttribute(a, ix.getX(i + 2)); hacia += B.sub(A).cross(C.sub(A)).dot(A.setY(0)); }
    if (hacia < 0) for (let i = 0; i < ix.count; i += 3) { const q = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, q); } } // la tela mira hacia fuera: del revés se hacía sombra a sí misma
  let borde = 0; for (let j = 0; j < filas; j++) if (b[j * 3 + 1] < b[borde * 3 + 1]) borde = j;
  const larga = -b[borde * 3 + 1] > F.pierna[0] + F.pierna[1] * .6, mezcla = (x, y, k) => x + (y - x) * k; // hasta el tobillo: también rodea la pantorrilla
  // --- dónde cae la tela, quieta: columna por columna
  const prepara = (pies, manos, piso, rodillas, asiento) => {
    const m = p.grupo; m.updateWorldMatrix(true, false); const bolas = [], suelo = piso === null ? -Infinity : (piso - m.position.y) / m.scale.y + .006; let dobla = 0, frente = 0;
    [-1, 1].forEach((s, i) => { const H = V(s * F.cadera, .01, 0), W = m.worldToLocal(V(...pies[i].slice(0, 3))), polo = rodillas ? V(...rodillas[i]).applyQuaternion(m.getWorldQuaternion(new T.Quaternion()).invert()) : V(s * .12, .25, 1), K = rodillaDe(H, W, F.pierna, polo); dobla += sua((K.y / F.pierna[0] + .75) / .45) / 2; frente += K.z * .36;
      for (let q = 0; q <= 12; q++) bolas.push([H.clone().lerp(K, q / 12), F.rMuslo[0] + (F.rMuslo[2] - F.rMuslo[0]) * q / 12 + holgura, i]);
      for (let q = 1; q <= (larga ? 10 : 5); q++) bolas.push([K.clone().lerp(W, q / 10), mezcla(F.rPierna[0], F.rPierna[2], larga ? lim((q - 5) / 5) : 0) + holgura + .002, i]);
      if (larga) bolas.push([W.clone().add(V(0, -.03, .11)), .062 + holgura * .5, i]); /* la punta del zapato */ });
    const E = new Float64Array(bolas.length * 4); bolas.forEach(([P, R], i) => E.set([P.x, P.y, P.z, R], i * 4)); if (torso) torso.updateMatrix(); const silla = asiento === null || !dobla ? null : [(asiento - m.position.y) / m.scale.y + .022 - (1 - dobla) * .6, frente]; // la tela de atrás descansa en el asiento, no lo atraviesa
    return { m, bolas, E, suelo, silla, M: manos?.map((h) => m.worldToLocal(V(...(h.toArray ? h.toArray() : h)))) };
  };
  const v = V(), w0 = V();
  /** Pone en `X` la columna c. La tela recorre el contorno de las piernas: baja recta y, donde una pierna estorba, la rodea por encima. */
  const columna = (c, { bolas, suelo, M, silla }, X) => {
    const t = T0 + c / (col - 1) * TL, sx = Math.sin(t), cz = Math.cos(t), nb = bolas.length, B = new Float64Array(nb * 3); bolas.forEach(([P, R], i) => { B[i * 3] = P.x * sx + P.z * cz; B[i * 3 + 1] = P.y; B[i * 3 + 2] = R; });
    const choca = (r, y) => { for (let i = 0; i < nb; i++) { const R = B[i * 3 + 2], dy = y - B[i * 3 + 1], dr = r - B[i * 3]; if (dr * dr + dy * dy < R * R - 1e-7) return true; } return false; };
    const cima = (r, y) => { let m = y; for (let i = 0; i < nb; i++) { const R = B[i * 3 + 2], dr = r - B[i * 3]; if (Math.abs(dr) < R && B[i * 3 + 1] - R < y + .02) m = Math.max(m, B[i * 3 + 1] + Math.sqrt(R * R - dr * dr)); } return m; };
    let r = 0, y = 0, ox = 0, oz = 0;
    for (let j = 0; j < filas; j++) {
      const k = c * filas + j, bx = b[k * 3], by = b[k * 3 + 1], bz = b[k * 3 + 2], base = Math.hypot(bx, bz) * (1 + (vuelo - 1) * lim(-by / .5));
      if (j === 0 || by > -.02) { v.set(bx, by, bz); if (torso) v.lerp(w0.copy(v).applyMatrix4(torso.matrix), sua((by + .10) / .16)); r = v.x * sx + v.z * cz; ox = v.x - sx * r; oz = v.z - cz * r; y = cima(r, v.y); }
      else if (j <= borde) {
        const k0 = k - 1, r1 = Math.hypot(b[k0 * 3], b[k0 * 3 + 2]), ds = Math.hypot(by - b[k0 * 3 + 1], base - r1) * largo, falta = base - r, dr = Math.max(-.12 * ds, Math.min(.5 * ds, falta)), a0 = Math.asin(dr / ds), libre = (q) => !choca(r + ds * Math.sin(a0 + q * .1), y - ds * Math.cos(a0 + q * .1));
        let q = 0; for (; q < 28; q++) if (libre(q)) break; q = Math.min(q, 27); if (q) { let l = q - 1; for (let h = 0; h < 4; h++) { const x = (l + q) / 2; if (libre(x)) q = x; else l = x; } } // afinado: sin él, la tela saltaba de escalón en escalón al andar
        const an = a0 + q * .1, y1 = y - ds * Math.cos(an), r2 = r + ds * Math.sin(an); if (silla && y1 < silla[0] && y >= silla[0] - .02 && oz + cz * r2 < silla[1]) { r += ds * (larga ? .004 : .3); y = silla[0] + (larga ? 0 : .004) * (1 + Math.sin(t * 31 + j)); } else { r = r2; y = y1; }
      } else { r -= .004; y += .004; }
      X[k * 3] = ox + sx * r; X[k * 3 + 1] = Math.max(y, suelo); X[k * 3 + 2] = oz + cz * r;
    }
    if (M) for (const [q, P] of M.entries()) { const s = q ? -1 : 1; if (sx * s <= 0) continue; const da = Math.atan2(sx * s, cz) - Math.atan2(P.x * s, P.z), w = Math.exp(-((da / .5) ** 2)), jg = Math.round(borde * .82), kg = (c * filas + jg) * 3, dx = P.x - X[kg], dy = P.y - X[kg + 1], dz = P.z - X[kg + 2];
      for (let j = 1; j < filas; j++) { const k = (c * filas + j) * 3, f = w * sua(Math.min(j, jg) / jg); X[k] += dx * f; X[k + 1] += dy * f; X[k + 2] += dz * f; } }
  };
  // --- peso: una rejilla gruesa persigue a la tela quieta, floja abajo y firme en la cintura
  const NC = entera ? 28 : 15, NF = 7, cols = Array.from({ length: NC }, (_, i) => Math.round(i / (entera ? NC : NC - 1) * (col - 1))), fils = Array.from({ length: NF }, (_, i) => Math.round((i + 1) / NF * borde)), NN = NC * NF, tosca = new Float64Array(a.array.length);
  const largoTela = Math.abs(b[borde * 3 + 1] - b[1]) || .5;
  const pasado = pasadoDe({
    nace: (q) => ({ p: q.slice(), v: new Float64Array(NN * 3), q: q.slice() }), copia: (e) => ({ p: e.p.slice(), v: e.v.slice(), q: e.q }),
    avanza: (e, q) => { const D = 1 / (HZ * 4), { p: P, v: U } = e, o = new Float64Array(NN * 3); for (let i = 0; i < NN * 3; i++) o[i] = P[i] - q[i];
      for (let c = 0; c < NC; c++) for (let f = 0; f < NF; f++) { const s = (f + 1) / NF, w = 6.283 * (1.65 + 5 * (1 - s) ** 1.2), z = .30 + .5 * (1 - s), i = (c * NF + f) * 3, iz = ((c ? c - 1 : entera ? NC - 1 : 0) * NF + f) * 3, de = ((c < NC - 1 ? c + 1 : entera ? 0 : c) * NF + f) * 3, ar = f ? i - 3 : -1;
        for (let x = 0; x < 3; x++) { const junta = (o[iz + x] + o[de + x]) / 2 - o[i + x], cuelga = (ar < 0 ? 0 : o[ar + x] * 1.12) - o[i + x], fuerza = -w * w * o[i + x] + 420 * junta + 200 * (1 - s * .5) * cuelga - 2 * z * w * U[i + x] * (x === 1 ? 1.6 : 1); U[i + x] += fuerza * D; } }
      for (let i = 0; i < NN * 3; i++) P[i] += U[i] * D;
      for (let k = 0; k < NN; k++) { const i = k * 3, tope = .21 * largoTela * ((k % NF + 1) / NF) ** 1.3 * p.grupo.scale.y, d = Math.hypot(P[i] - q[i], P[i + 1] - q[i + 1], P[i + 2] - q[i + 2]); if (d > tope) { const g_ = tope / d; for (let x = 0; x < 3; x++) { P[i + x] = q[i + x] + (P[i + x] - q[i + x]) * g_; U[i + x] *= .8; } } } },
  });
  /** Lo que una columna se aparta de su sitio se reparte con las vecinas (más cuanto más abajo): sin esto el bajo salía con dientes. Los pliegues del patrón se quedan. */
  const vueltas = entera ? col - 1 : col, ANCHO = Math.max(2, Math.round((larga ? .22 : .10) / (TL / (col - 1)))), fila = new Float64Array(vueltas), otra = new Float64Array(vueltas);
  /** 0 en la cintura, donde la tela va cosida y el cuerpo de la prenda la tapa; 1 un palmo más abajo. */
  const suelta = (j) => sua((b[1] - b[j * 3 + 1] - .05) / .13);
  const alisa = (X, { E: B }, cuanto = 1) => {
    const nb = B.length;
    const en = (i) => (entera ? (i + vueltas) % vueltas : Math.max(0, Math.min(vueltas - 1, i)));
    for (let j = 1; j < filas; j++) { const w = Math.max(1, Math.round(ANCHO * cuanto * sua(j / borde * 2.2)));
      for (let e = 0; e < 3; e++) { for (let c = 0; c < vueltas; c++) { const k = (c * filas + j) * 3 + e; fila[c] = X[k] - b[k]; }
        for (let q = 0; q < 2; q++) { let m = 0; for (let i = -w; i <= w; i++) m += fila[en(i)]; for (let c = 0; c < vueltas; c++) { otra[c] = m / (2 * w + 1); m += fila[en(c + w + 1)] - fila[en(c - w)]; } fila.set(otra); }
        for (let c = 0; c < vueltas; c++) { const k = (c * filas + j) * 3 + e; X[k] = b[k] + fila[c]; } }
      const fuerza = suelta(j); if (fuerza) for (let c = 0; c < vueltas; c++) { /* en la cintura no: ahí la tapa el cuerpo del vestido */ const k = (c * filas + j) * 3; let x = X[k], y = X[k + 1], z = X[k + 2]; for (let i = 0; i < nb; i += 4) { const R = B[i + 3] - .004, dy = y - B[i + 1]; if (dy > R || dy < -R) continue; const dx = x - B[i], dz = z - B[i + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 < R * R) { const q = R / (Math.sqrt(d2) || 1e-6); x = B[i] + dx * q; y = B[i + 1] + dy * q; z = B[i + 2] + dz * q; } } X[k] += (x - X[k]) * fuerza; X[k + 1] += (y - X[k + 1]) * fuerza; X[k + 2] += (z - X[k + 2]) * fuerza; } }
    if (entera) for (let j = 1; j < filas * 3; j++) X[(col - 1) * filas * 3 + j] = X[j];
  };
  const caer = (pies, manos = null, piso = null, rodillas = null, u = null, asiento = null) => {
    const E = prepara(pies, manos, piso, rodillas, asiento), { m, E: BO } = E, nb = BO.length, X = a.array; let mueve = null;
    if (u !== null) {
      const q = new Float64Array(NN * 3); for (let c = 0; c < NC; c++) { columna(cols[c], E, tosca); for (let f = 0; f < NF; f++) { v.fromArray(tosca, (cols[c] * filas + fils[f]) * 3).applyMatrix4(m.matrixWorld); q.set([v.x, v.y, v.z], (c * NF + f) * 3); } }
      const r = pasado(u, q); if (!r) return; // repaso del plano: basta con anotar dónde estaba
      const gira = m.getWorldQuaternion(new T.Quaternion()).invert(), e = 1 / m.scale.y; mueve = new Float32Array(NN * 3); let hay = 0;
      for (let k = 0; k < NN; k++) { const i = k * 3; v.set(r.a.p[i] + (r.b.p[i] - r.a.p[i]) * r.k - q[i], r.a.p[i + 1] + (r.b.p[i + 1] - r.a.p[i + 1]) * r.k - q[i + 1], r.a.p[i + 2] + (r.b.p[i + 2] - r.a.p[i + 2]) * r.k - q[i + 2]).applyQuaternion(gira).multiplyScalar(e); mueve.set([v.x, v.y, v.z], i); hay = Math.max(hay, Math.abs(v.x), Math.abs(v.z)); } if (hay < 1e-4) mueve = null;
    }
    for (let c = 0; c < col; c++) columna(c, E, X);
    // el pliegue de una columna se reparte con las vecinas
    alisa(X, E);
    const h = [0, 0, 0], firme = Array.from({ length: filas }, (_, j) => suelta(j)); if (mueve) for (let c = 0; c < col; c++) {
      const x = c / (col - 1) * (entera ? NC : NC - 1), c0 = Math.min(Math.floor(x), entera ? NC : NC - 2), kx = sua(x - c0) * .5 + (x - c0) * .5, A = (c0 % NC) * NF, B = ((c0 + 1) % NC) * NF;
      for (let j = 1; j < filas; j++) {
        const y = Math.min(j, borde) / borde * NF - 1, f0 = Math.max(-1, Math.min(NF - 2, Math.floor(y))), ky = Math.min(1, y - f0), k = (c * filas + j) * 3; h[0] = h[1] = h[2] = 0;
        for (let e = 0; e < 3; e++) { const a0 = f0 < 0 ? 0 : mueve[(A + f0) * 3 + e], b0 = f0 < 0 ? 0 : mueve[(B + f0) * 3 + e]; h[e] = (a0 * (1 - kx) + b0 * kx) * (1 - ky) + (mueve[(A + f0 + 1) * 3 + e] * (1 - kx) + mueve[(B + f0 + 1) * 3 + e] * kx) * ky; h[e] *= firme[j]; }
        // si la pierna estorba, la tela resbala sobre ella; lo que aun así entraría se queda donde caía quieta
        for (let i = 0; i < nb; i += 4) { const R = BO[i + 3], dy = X[k + 1] - BO[i + 1]; if (dy > R + .03 || dy < -R - .03) continue; const dx = X[k] - BO[i], dz = X[k + 2] - BO[i + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 < (R + .03) ** 2) { const s = (h[0] * dx + h[1] * dy + h[2] * dz) / d2; if (s < 0) { h[0] -= dx * s; h[1] -= dy * s; h[2] -= dz * s; } } }
        let px = 0, py = 0, pz = 0, q = 1; for (let n = 0; n < 6; n++, q *= .55) { const x = h[0] * q, y = h[1] * q, z = h[2] * q; px = X[k] + x; py = X[k + 1] + y + (x * x + z * z) / (2 * largoTela * (j / borde) + .05); pz = X[k + 2] + z; // al volarse, sube: no se estira
          let choca = false; for (let i = 0; i < nb && !choca; i += 4) { const R = BO[i + 3] - .006, dy = py - BO[i + 1]; if (dy > R || dy < -R) continue; const dx = px - BO[i], dz = pz - BO[i + 2]; choca = dx * dx + dy * dy + dz * dz < R * R; } if (!choca) break; }
        X[k] = px; X[k + 1] = Math.max(py, E.suelo); X[k + 2] = pz;
      }
    }
    if (mueve) alisa(X, E, .5);
    for (let j = 1; j <= borde; j++) { const q = 1 - .045 * (1 - suelta(j)); if (q < 1) for (let c = 0; c < col; c++) { const k = (c * filas + j) * 3; X[k] *= q; X[k + 2] *= q; } } // la cintura queda metida bajo el cuerpo de la prenda
    // el dobladillo se mete por dentro siguiendo la tela: si solo bajaba, al volarse asomaba por encima
    if (borde < filas - 1) for (let c = 0; c < col; c++) {
      const k = (c * filas + borde) * 3, i = ((c ? c - 1 : entera ? col - 2 : 0) * filas + borde) * 3, d = ((c < col - 1 ? c + 1 : entera ? 1 : c) * filas + borde) * 3; v.set(X[k - 3] - X[k], X[k - 2] - X[k + 1], X[k - 1] - X[k + 2]).normalize(); w0.set(X[d] - X[i], X[d + 1] - X[i + 1], X[d + 2] - X[i + 2]).cross(v).normalize(); if (w0.x * X[k] + w0.z * X[k + 2] > 0) w0.negate();
      for (let j = borde + 1; j < filas; j++) { const q = (c * filas + j) * 3, l = .004 * (j - borde); X[q] = X[k] + w0.x * .003 + v.x * l; X[q + 1] = X[k + 1] + w0.y * .003 + v.y * l; X[q + 2] = X[k + 2] + w0.z * .003 + v.z * l; }
    }
    a.needsUpdate = true; normales(g); const N = g.attributes.normal; // la costura no se nota
    if (entera) for (let j = 0; j < filas; j++) { const k = (col - 1) * filas + j; v.set(N.getX(j) + N.getX(k), N.getY(j) + N.getY(k), N.getZ(j) + N.getZ(k)).normalize(); N.setXYZ(j, v.x, v.y, v.z); N.setXYZ(k, v.x, v.y, v.z); }
    N.needsUpdate = true;
  };
  return { caer, tela: fa };
}

/** Segundo del plano que se está dibujando (lo pone piezas.js), o null fuera del modo directo: ahí la tela cae quieta. */
export const ahora = () => globalThis.RELOJ_TELA?.u ?? null;
/** La falda cae sola cada vez que se posa la persona. Devuelve la persona. */
export function faldaQueCae(p, o) {
  const viva = crearFaldaViva(p, o), posar = p.posar.bind(p), v = new T.Vector3();
  p.posar = (x = {}) => { const r = posar(x); viva.caer(p.piernas.map((q) => q.pie.getWorldPosition(v).toArray()), null, x.piso ?? null, x.rodillas, ahora(), x.asiento ?? null); return r; }; p.posar();
  return p;
}
/**
 * El bajo de una camisa o un suéter se sube al muslo cuando la rodilla se levanta, en vez de dejar que lo atraviese.
 * partes: mallas del torso que llegan a la cadera. Llamar con la persona ya posada y las rodillas de cada pierna (coordenadas del cuerpo).
 */
export function faldonDe(p, partes, holgura = .012) {
  const F = p.ficha, l = partes.map((o) => ({ o, b: o.geometry.attributes.position.array.slice(), n: o.geometry.attributes.normal.array.slice() })), M = new T.Matrix4(), I = new T.Matrix4(), v = V(), e = V(), arr = V(), blando = .05; let movido = false;
  return (rodillas) => {
    if (RELOJ.repaso !== null) return;
    const alza = rodillas.some((K) => K.y > -F.pierna[0] * .985 || p.torso.rotation.x > .08 || Math.abs(p.torso.rotation.y) > .05); if (!alza && !movido) return; movido = alza;
    const ejes = rodillas.map((K, i) => { const H = V((i ? 1 : -1) * F.cadera, .01, 0), d = K.clone().sub(H), L = d.length(); return [H, d.normalize(), L]; });
    for (const { o, b, n } of l) {
      const a = o.geometry.attributes.position; if (!alza) { a.array.set(b); a.needsUpdate = true; o.geometry.attributes.normal.array.set(n); o.geometry.attributes.normal.needsUpdate = true; continue; }
      o.updateMatrix(); M.multiplyMatrices(p.torso.matrix, o.matrix); I.copy(M).invert();
      for (let i = 0; i < a.count; i++) {
        v.fromArray(b, i * 3).applyMatrix4(M); if (v.y > .24) { a.setXYZ(i, b[i * 3], b[i * 3 + 1], b[i * 3 + 2]); continue; }
        for (const [[H, d, L], lado] of ejes.map((q, i) => [q, i ? 1 : -1])) {
          const cx = Math.abs(v.x) < F.cadera ? H.x + (v.x - H.x) * .25 : v.x; e.copy(v).setX(cx).sub(H); const t = Math.min(L, Math.max(0, e.dot(d))), R = F.rMuslo[0] + (F.rMuslo[2] - F.rMuslo[0]) * t / L + holgura; e.addScaledVector(d, -t); // entre los dos muslos la tela hace puente
          if (Math.abs(v.x) < F.cadera && lado * v.x < 0) continue; arr.set(0, 1, .35).addScaledVector(d, -(d.y + .35 * d.z)).normalize(); const q = e.length(), sube = e.dot(arr);
          if (q < R + blando) { const s = R + blando * (q / (R + blando)) ** 2, encima = sua((sube / R + .95) / .5) * sua((d.z - .10) / .45) * sua((R + blando - q) / (blando * .8)) /* solo en la pierna que sube: en la de apoyo arrugaba el costado */, sale = -sube + Math.sqrt(Math.max(0, sube * sube - q * q + s * s)); v.addScaledVector(arr, sale * encima); v.addScaledVector(e.multiplyScalar(1 / (q || 1e-6)), (s - q) * (1 - encima)); } }
        v.x += Math.sign(v.x) * .010 * sua((Math.abs(v.x) - F.cadera * .6) / .10) * Math.exp(-((v.y / .10) ** 2)); // al girar el tronco, la cadera asomaba por el costado
        v.applyMatrix4(I); a.setXYZ(i, v.x, v.y, v.z);
      }
      a.needsUpdate = true; normales(o.geometry);
    }
  };
}
