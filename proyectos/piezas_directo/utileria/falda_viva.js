// Falda de tela que se apoya en las piernas: no la atraviesan, cuelga de la rodilla y se puede recoger con las manos.
// Vale también para media vuelta de tela (un mandil): basta que la malla de torno no dé la vuelta entera.
import * as T from 'three';
const junta = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.max(a, b) + h * h * k / 4; };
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
  const caer = (pies, manos = null, piso = null, rodillas = null) => {
    const m = p.grupo; m.updateWorldMatrix(true, false); const bolas = [], suelo = piso === null ? -Infinity : (piso - m.position.y) / m.scale.y + .006;
    [-1, 1].forEach((s, i) => { const H = V(s * F.cadera, .01, 0), W = m.worldToLocal(V(...pies[i].slice(0, 3))), polo = rodillas ? V(...rodillas[i]).applyQuaternion(m.getWorldQuaternion(new T.Quaternion()).invert()) : V(s * .12, .25, 1), K = rodillaDe(H, W, F.pierna, polo);
      for (let q = 0; q <= 12; q++) bolas.push([H.clone().lerp(K, q / 12), F.rMuslo[0] + (F.rMuslo[2] - F.rMuslo[0]) * q / 12 + holgura, i]);
      for (let q = 1; q <= 5; q++) bolas.push([K.clone().lerp(W, q / 10), F.rPierna[0] + holgura + .002, i]); });
    const M = manos?.map((h) => m.worldToLocal(V(...(h.toArray ? h.toArray() : h))));
    const radio = (sx, cz, y, base) => { const l = [0, 0]; for (const [P, R, i] of bolas) { const t = P.y + R - y; if (t <= 0) continue; const e = y < P.y ? R : Math.sqrt(Math.max(0, R * R - (y - P.y) ** 2)), q = P.x * sx + P.z * cz + e; if (q > l[i]) l[i] = q; } return junta(junta(l[0], l[1], .09), base, .05); };
    for (let c = 0; c < col; c++) {
      const t = T0 + c / (col - 1) * TL, sx = Math.sin(t), cz = Math.cos(t); let r = 0, y = 0;
      for (let j = 0; j < filas; j++) {
        const k = c * filas + j, bx = b[k * 3], by = b[k * 3 + 1], bz = b[k * 3 + 2], h = lim(-by / .5), base = Math.hypot(bx, bz) * (1 + (vuelo - 1) * h);
        if (j === 0 || by > -.02) { r = radio(sx, cz, by, base); y = by; }
        else if (j <= borde) { const k0 = k - 1, ds = Math.hypot(by - b[k0 * 3 + 1], base - Math.hypot(b[k0 * 3], b[k0 * 3 + 2])) * largo; let lo = 0, hi = ds; for (let q = 0; q < 7; q++) { const md = (lo + hi) / 2; if (Math.hypot(md, radio(sx, cz, y - md, base) - r) < ds) lo = md; else hi = md; } y -= lo; const nr = radio(sx, cz, y, base); r += Math.min(ds, Math.max(-ds, nr - r)); }
        else { r -= .004; y += .004; }
        a.setXYZ(k, sx * r, Math.max(y, suelo), cz * r);
      }
      if (M) for (const [q, P] of M.entries()) { const s = q ? -1 : 1; if (sx * s <= 0) continue; const da = Math.atan2(sx * s, cz) - Math.atan2(P.x * s, P.z), w = Math.exp(-((da / .5) ** 2)), jg = Math.round(borde * .82), kg = c * filas + jg, dx = P.x - a.getX(kg), dy = P.y - a.getY(kg), dz = P.z - a.getZ(kg);
        for (let j = 1; j < filas; j++) { const k = c * filas + j, f = w * sua(Math.min(j, jg) / jg), y0 = a.getY(k); a.setXYZ(k, a.getX(k) + dx * f, y0 + dy * f, a.getZ(k) + dz * f); } }
    }
    if (torso) { torso.updateMatrix(); for (let k = 0; k < n; k++) { const v = V(a.getX(k), a.getY(k), a.getZ(k)), w = sua((v.y + .12) / .24); if (w > 0) { v.lerp(v.clone().applyMatrix4(torso.matrix), w); const h = Math.hypot(v.x, v.z), q = h > .02 && k % filas <= borde ? Math.max(1, radio(v.x / h, v.z / h, v.y, 0) / h) : 1; a.setXYZ(k, v.x * q, v.y, v.z * q); } } } // al inclinarse, la cintura no se hunde en los muslos
    a.needsUpdate = true; g.computeVertexNormals(); const N = g.attributes.normal; // la costura no se nota
    if (entera) for (let j = 0; j < filas; j++) { const k = (col - 1) * filas + j, v = V(N.getX(j) + N.getX(k), N.getY(j) + N.getY(k), N.getZ(j) + N.getZ(k)).normalize(); N.setXYZ(j, v.x, v.y, v.z); N.setXYZ(k, v.x, v.y, v.z); }
    N.needsUpdate = true;
  };
  return { caer, tela: fa };
}

/** La falda cae sola cada vez que se posa la persona. Devuelve la persona. */
export function faldaQueCae(p, o) {
  const viva = crearFaldaViva(p, o), posar = p.posar.bind(p), v = new T.Vector3();
  p.posar = (x = {}) => { const r = posar(x); viva.caer(p.piernas.map((q) => q.pie.getWorldPosition(v).toArray()), null, x.piso ?? null, x.rodillas); return r; }; p.posar();
  return p;
}
