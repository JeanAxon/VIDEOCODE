// Edificios y casas con volumen real: se calculan en metros y se proyectan con la cámara. (x, z) = centro de la fachada.
import { TINTA, azar, claro, degradado, lim, mezcla, mz, n, oscuro, trazo } from './base.js';
const NOCHE = ['#FFD772', '#FFC45A', '#FFE7A8'];
/** Dibujante de una caja: caras visibles, fachadas y rótulos con la luz de la escena. */
function taller(A, C, z) {
  const w = C.grueso(z), T = A.c(TINTA, z * 1.2);
  const pol = (P, color, g = w, dz = 0, e = '') => trazo(C.ruta(P), color.startsWith('url') ? color : A.c(color, z + dz), g, T, e);
  const cara = (P, color, g = w) => { if (P.some((q) => !C.ve(q[2]))) return pol(P, color, g); const q = P.map(C.pto), a = q.reduce((s, v, i) => { const u = q[(i + 1) % q.length]; return s + v[0] * u[1] - u[0] * v[1]; }, 0); return a < 0 ? pol(P, color, g) : ''; };
  /** Caja con la base en y0. Solo se dibujan las caras que mira la cámara; `vuelo` = cuánto sobresale por debajo. */
  const caja = (x0, x1, y0, y1, z0, z1, c, g = w, vuelo = z1 - z0) => (C.x < x0 ? pol([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], oscuro(c, 0.32), g) : '') + (C.x > x1 ? pol([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], oscuro(c, 0.32), g) : '') + (C.alto > y1 ? pol([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], claro(c, 0.15), g) : '') + (C.alto < y0 ? pol([[x0, y0, z0], [x1, y0, z0], [x1, y0, z0 + vuelo], [x0, y0, z0 + vuelo]], oscuro(c, 0.45), g) : '') + pol([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], c, g);
  const texto = (t, x, y, alto, color, zz, ancho = 99) => { if (!C.ve(zz)) return ''; const [a, b, e] = C.pto([x, y, zz]), f = Math.min(alto, (ancho * 1.62) / t.length); return e * f < 5 ? '' : `<text data-vc-ambiente="letrero" x="${n(a)}" y="${n(b)}" font-size="${n(f * e)}" text-anchor="middle" fill="${color}" font-family="'Bricolage Grotesque','Archivo',sans-serif" font-weight="800">${t}</text>`; };
  return { w, T, pol, cara, caja, texto };
}
/** Rejilla de ventanas sobre una cara. `F(u, v)` da el punto 3D; todo un piso comparte rutas para que pese poco. */
function ventanas(F, W, y0, plantas, alto, tipo, K, A, C, z, sem) {
  const cols = Math.max(1, Math.round(W / (tipo === 'vidrio' ? 1.9 : 2.7))), a = W / cols, on = ['', '', ''], R = { off: '', brillo: '', marco: '', losa: '', reja: '' }, rec = (u, v, w, h) => C.ruta([F(u, v), F(u + w, v), F(u + w, v + h), F(u, v + h)]);
  for (let p = 0; p < plantas; p++) {
    const v = y0 + p * alto;
    if (tipo === 'franja') { for (let i = 0; i < cols; i++) { const d = rec(a * i + (i ? 0.04 : 0.35), v + alto * 0.34, a - (i === 0 || i === cols - 1 ? 0.39 : 0.08), alto * 0.44); if (azar(sem + i, p, 4) < A.luces) on[Math.floor(azar(i, p, sem) * 3)] += d; else R.off += d; } continue; }
    for (let i = 0; i < cols; i++) {
      const fw = tipo === 'vidrio' ? 0.93 : tipo === 'balcon' ? 0.62 : 0.52, w = a * fw, u = a * i + (a - w) / 2, h = alto * (tipo === 'vidrio' ? 0.9 : tipo === 'balcon' ? 0.66 : 0.5), b = v + alto * (tipo === 'vidrio' ? 0.05 : tipo === 'balcon' ? 0.06 : 0.28);
      const d = tipo === 'arco' ? C.ruta([F(u, b), F(u + w, b), F(u + w, b + h * 0.72), ...[0.25, 0.5, 0.75].map((k) => F(u + w * (0.5 + 0.5 * Math.cos(k * Math.PI)), b + h * (0.72 + 0.34 * Math.sin(k * Math.PI)))), F(u, b + h * 0.72)]) : rec(u, b, w, h);
      if (azar(sem + i, p, 4) < A.luces) on[Math.floor(azar(i, p, sem) * 3)] += d; else { R.off += d; if (tipo !== 'arco' && azar(i, p, 9) < 0.75) R.brillo += C.ruta([F(u + w * 0.12, b + h * 0.5), F(u + w * 0.5, b + h * 0.95), F(u + w * 0.72, b + h * 0.95), F(u + w * 0.12, b + h * 0.26)]); }
      if (tipo === 'cuadrada') { R.marco += rec(u - w * 0.1, b - alto * 0.06, w * 1.2, alto * 0.06); }
      if (tipo === 'balcon') { R.losa += rec(u - a * 0.12, v, w + a * 0.24, alto * 0.06); R.reja += rec(u - a * 0.1, v + alto * 0.06, w + a * 0.2, alto * 0.26); }
    }
  }
  const g = C.grueso(z) * 0.6, T = A.c(TINTA, z * 1.2);
  return trazo(R.off, A.c(K.vidrio, z), g, T) + trazo(R.brillo, A.c(claro(K.vidrio, 0.4), z), 0, T, 'opacity=".6"') + on.map((d, i) => trazo(d, A.brilla(NOCHE[i], z), g, T)).join('') + trazo(R.reja, A.c(oscuro(K.color, 0.4), z), g, T, 'fill-opacity=".72"') + trazo(R.losa + R.marco, A.c(claro(K.color, 0.35), z), g, T);
}
/** Edificio. Ficha: ancho fondo plantas color ventana techo local letrero toldo semilla. */
export function edificio(q, A, C, t = 0) {
  const { x = 0, z = 20, ancho = 12, fondo = 11, plantas = 6, alto = 3.1, color = '#C9785A', vidrio = '#5E8FC4', ventana = 'cuadrada', techo = 'cornisa', local = null, letrero = '', toldo = '#F2552C', semilla = 1, y0 = 0, adorno = true } = q;
  const x0 = x - ancho / 2, x1 = x + ancho / 2, baja = local ? 3.8 : y0 ? 0 : 3.5, H = y0 + baja + plantas * alto, D = taller(A, C, z), K = { color, vidrio }; let s = '';
  // Lo que asoma por encima va primero: la azotea lo tapa.
  if (techo === 'escalon') s += edificio({ ...q, y0: H, z: z + fondo * 0.18, fondo: fondo * 0.62, ancho: ancho * 0.62, plantas: Math.max(1, Math.round(plantas * 0.35)), techo: 'antena', local: null, letrero: '' }, A, C, t);
  if (techo === 'antena') { const h = Math.min(9, 2 + plantas * 0.35), zz = z + fondo * 0.4; s += D.caja(x - 0.12, x + 0.12, H, H + h, zz, zz + 0.2, '#8792B8') + D.caja(x - 0.9, x + 0.9, H + h * 0.55, H + h * 0.55 + 0.12, zz, zz + 0.1, '#8792B8'); if (C.ve(zz)) { const [a, b, e] = C.pto([x, H + h, zz]); s += `<circle cx="${n(a)}" cy="${n(b)}" r="${n(Math.max(1.5, e * 0.22))}" fill="#FF4B3A" opacity="${(0.55 + 0.45 * Math.sin(t * 3 + semilla)).toFixed(2)}"/>`; } }
  if (techo === 'tanque') { const zz = z + fondo * 0.35, a = x0 + ancho * 0.3; s += D.caja(a - 1.1, a - 0.9, H, H + 1.6, zz, zz + 0.2, '#5B4A3A') + D.caja(a + 0.9, a + 1.1, H, H + 1.6, zz, zz + 0.2, '#5B4A3A') + D.pol([[a - 1.4, H + 1.5, zz], [a + 1.4, H + 1.5, zz], [a + 1.4, H + 3.9, zz], [a, H + 5, zz], [a - 1.4, H + 3.9, zz]], '#9A6B45') + D.pol([[a - 1.4, H + 3.9, zz], [a + 1.4, H + 3.9, zz], [a, H + 5, zz]], '#6E4A30'); }
  s += D.caja(x0, x1, y0, H, z, z + fondo, color);
  const lado = C.x < x0 ? x0 : C.x > x1 ? x1 : null;
  if (lado !== null && adorno) s += ventanas((u, v) => [lado, v, z + u], fondo, y0 + baja, plantas, alto, ventana === 'balcon' ? 'cuadrada' : ventana, { color: oscuro(color, 0.32), vidrio: oscuro(vidrio, 0.3) }, A, C, z + fondo / 2, semilla + 40);
  s += ventanas((u, v) => [x0 + u, v, z], ancho, y0 + baja, plantas, alto, ventana, K, A, C, z, semilla);
  if (techo !== 'liso') s += D.caja(x0 - 0.3, x1 + 0.3, H - 0.35, H + 0.45, z - 0.3, z + fondo + 0.3, claro(color, 0.22), D.w, 0.3);
  if (local) s += bajo({ ...q, x0, x1, z, local, letrero, toldo, color, vidrio }, A, C, D);
  else if (!y0) { const u = Math.min(1.1, ancho * 0.14), v = ancho / 2 - u - 0.9; s += D.pol([[x0, 0, z - 0.02], [x1, 0, z - 0.02], [x1, 3.3, z - 0.02], [x0, 3.3, z - 0.02]], oscuro(color, 0.22)) + (v > 1 ? [x0 + 0.3, x + u + 0.6].map((a) => ventanas((p, q) => [a + p, q, z - 0.03], v, 0, 1, 3.2, 'cuadrada', K, A, C, z, semilla + a)).join('') : '') + D.caja(x - u - 0.2, x + u + 0.2, 0, 2.7, z - 0.15, z, claro(color, 0.3)) + D.pol([[x - u, 0, z - 0.16], [x + u, 0, z - 0.16], [x + u, 2.45, z - 0.16], [x - u, 2.45, z - 0.16]], A.luces ? '#C99A4A' : '#3C4C78') + D.pol([[x - 0.03, 0, z - 0.17], [x + 0.03, 0, z - 0.17], [x + 0.03, 2.45, z - 0.17], [x - 0.03, 2.45, z - 0.17]], '#20274B'); }
  return s;
}
/** Planta baja comercial: vitrina, puerta, rótulo y toldo que sale de la fachada. */
function bajo({ x0, x1, z, local, letrero, toldo, color, vidrio }, A, C, D) {
  const W = x1 - x0, v = A.luces ? '#FFDf8E'.toUpperCase() : claro(vidrio, 0.35), pv = (P) => trazo(C.ruta(P), A.luces ? A.brilla(v, z) : A.c(v, z), D.w, D.T), q = (a, b, c, d, zz) => [[a, c, zz], [b, c, zz], [b, d, zz], [a, d, zz]], p0 = x0 + W * 0.66, p1 = Math.min(x1 - 0.4, p0 + 1.3);
  let s = D.pol(q(x0, x1, 0, 3.6, z - 0.02), oscuro(color, 0.38)) + pv(q(x0 + 0.5, p0 - 0.4, 0.65, 2.6, z - 0.04)) + pv(q(p0, p1, 0.05, 2.6, z - 0.04)) + D.pol(q(p0 + 0.12, p0 + 0.2, 1, 1.5, z - 0.06), '#20274B', D.w * 0.5) + D.pol(q(x0 + W * 0.33, x0 + W * 0.33 + 0.08, 0.65, 2.6, z - 0.05), '#20274B', 0);
  if (local === 'toldo') { const k = Math.max(4, Math.round(W / 0.9)); for (let i = 0; i < k; i++) { const a = mz(x0 + 0.2, x1 - 0.2, i / k), b = mz(x0 + 0.2, x1 - 0.2, (i + 1) / k), c = i % 2 ? '#F7F5EF' : toldo; s += D.pol([[a, 2.95, z], [b, 2.95, z], [b, 2.45, z - 1.2], [a, 2.45, z - 1.2]], c, D.w * 0.7) + D.pol([[a, 2.45, z - 1.2], [b, 2.45, z - 1.2], [b, 2.2, z - 1.2], [(a + b) / 2, 2.1, z - 1.2], [a, 2.2, z - 1.2]], oscuro(c, 0.14), D.w * 0.7); } }
  s += D.caja(x0 + 0.2, x1 - 0.2, 3, 3.75, z - 0.2, z, local === 'toldo' ? '#20274B' : toldo);
  return s + (letrero ? D.texto(letrero, (x0 + x1) / 2, 3.18, 0.56, A.luces ? '#FFF3C9' : A.c('#F7F5EF', z), z - 0.2, W - 0.8) : '');
}
/** Casa. Ficha: ancho fondo plantas color techo colorTecho puerta contraventanas porche garaje chimenea cerca. */
export function casa(q, A, C, t = 0) {
  const { x = 0, z = 12, ancho = 8, fondo = 7, plantas = 1, color = '#F1D9A8', techo = 'dosaguas', colorTecho: ct = '#B5472F', puerta = '#2F7F8C', contraventanas = null, porche = false, garaje = false, chimenea = false, inclina = 0.7, semilla = 1 } = q, nieva = A.clima === 'nieve';
  const colorTecho = nieva ? mezcla(ct, '#F4F8FF', 0.85) : ct, x0 = x - ancho / 2, x1 = x + ancho / 2, AL = 2.8, H = 0.25 + plantas * AL, al = 0.5, D = taller(A, C, z), rec = (a, b, c, d, zz) => [[a, c, zz], [b, c, zz], [b, d, zz], [a, d, zz]]; let s = '';
  const zm = z + fondo / 2, hf = ancho / 2 * inclina, hl = Math.min(fondo / 2 * inclina * 1.15, 3.4), cum = H + (techo === 'frontal' ? hf : techo === 'plano' ? 0.4 : hl);
  const chim = () => { if (!chimenea) return ''; const a = x0 + ancho * 0.76, y1 = cum + 0.9, zz = techo === 'frontal' ? zm : zm + 0.2; let u = D.caja(a - 0.35, a + 0.35, H, y1, zz, zz + 0.7, '#A6604A') + D.caja(a - 0.45, a + 0.45, y1, y1 + 0.2, zz - 0.1, zz + 0.8, '#7C4536'); if (C.ve(zz)) for (let i = 0; i < 5; i++) { const f = ((t * 0.22 + i / 5) % 1), [px, py, e] = C.pto([a + f * f * 1.8 + Math.sin(f * 7 + i) * 0.15, y1 + 0.3 + f * 3, zz]); u = `<circle cx="${n(px)}" cy="${n(py)}" r="${n(e * (0.18 + f * 0.5))}" fill="${A.c('#E6E9F2', z)}" opacity="${(0.55 * (1 - f)).toFixed(2)}"/>` + u; } return u; };
  s += chim() + D.caja(x0, x1, 0, H, z, z + fondo, color);
  // Techo: cada agua es un plano 3D y solo se ve si mira a la cámara.
  const izq = C.x < x0, der = C.x > x1, X0 = x0 - al, X1 = x1 + al, Z0 = z - al, Z1 = z + fondo + al, cae = 0.12;
  if (techo === 'plano') s += D.caja(x0 - 0.35, x1 + 0.35, H, H + 0.45, z - 0.5, z + fondo + 0.3, colorTecho, D.w, 0.5);
  else if (techo === 'frontal') {
    const b = H - al * inclina, bajo = oscuro(colorTecho, 0.5); s += D.pol([[X0, b, Z0], [x, H + hf, Z0], [x, H + hf, z], [X0, b, z]], bajo) + D.pol([[X1, b, Z0], [x, H + hf, Z0], [x, H + hf, z], [X1, b, z]], bajo) + D.pol([[x0, H, z], [x1, H, z], [x, H + hf, z]], color, 0);
    if (izq) s += D.pol([[X0, b, Z0], [x, H + hf, Z0], [x, H + hf, Z1], [X0, b, Z1]], oscuro(colorTecho, 0.18)); if (der) s += D.pol([[X1, b, Z0], [x, H + hf, Z0], [x, H + hf, Z1], [X1, b, Z1]], oscuro(colorTecho, 0.18));
    s += D.pol([[X0, b, Z0], [x, H + hf, Z0], [X1, b, Z0], [X1, b + 0.34, Z0], [x, H + hf + 0.42, Z0], [X0, b + 0.34, Z0]], colorTecho); const [cx, cy, e] = C.pto([x, H + hf * 0.42, z]); if (C.ve(z)) s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(e * 0.42)}" fill="${A.luces > 0.3 ? A.brilla('#FFD772', z) : A.c('#5E8FC4', z)}" stroke="${D.T}" stroke-width="${n(D.w)}"/><path d="M${n(cx - e * 0.42)} ${n(cy)}h${n(e * 0.84)}M${n(cx)} ${n(cy - e * 0.42)}v${n(e * 0.84)}" stroke="${D.T}" stroke-width="${n(D.w * 0.7)}"/>`;
  } else if (techo === 'dosaguas' || techo === 'cuatroaguas') {
    const m = techo === 'cuatroaguas' ? Math.min(ancho * 0.3, fondo / 2) : 0, r0 = [X0 + m, H + hl, zm], r1 = [X1 - m, H + hl, zm], b = H - cae;
    if (!m) { if (izq) s += D.pol([[x0, H, z], [x0, H + hl - 0.3, zm], [x0, H, z + fondo]], oscuro(color, 0.32)); if (der) s += D.pol([[x1, H, z], [x1, H + hl - 0.3, zm], [x1, H, z + fondo]], oscuro(color, 0.32)); }
    else { if (izq) s += D.pol([[X0, b, Z0], r0, [X0, b, Z1]], oscuro(colorTecho, 0.3)); if (der) s += D.pol([[X1, b, Z0], r1, [X1, b, Z1]], oscuro(colorTecho, 0.3)); }
    s += D.pol([[X0, b, Z0], [X1, b, Z0], r1, r0], colorTecho); let d = ''; for (let i = 1; i < 5; i++) { const k = i / 5, a = (p, r) => p.map((v, j) => mz(v, r[j], k)), [u, v] = C.pto(a([X0, b, Z0], r0)), [o, p] = C.pto(a([X1, b, Z0], r1)); d += `M${n(u)} ${n(v)}L${n(o)} ${n(p)}`; }
    if (C.ve(Z0)) s += `<path d="${d}" stroke="${A.c(oscuro(colorTecho, 0.35), z)}" stroke-width="${n(D.w * 0.8)}" fill="none"/>`; s += D.pol(rec(X0, X1, b - 0.2, b + 0.02, Z0), oscuro(colorTecho, 0.3));
  } else throw new Error(`techo de casa desconocido: ${techo}`);
  // Fachada
  const vent = (a, b, w = 1.25, h = 1.25, k = 0) => { const on = azar(semilla, a, b + k) < A.luces * 1.35, r = rec(a - w / 2, a + w / 2, b, b + h, z - 0.02); return (contraventanas ? D.pol(rec(a - w / 2 - 0.5, a - w / 2 - 0.02, b - 0.05, b + h + 0.05, z - 0.02), contraventanas) + D.pol(rec(a + w / 2 + 0.02, a + w / 2 + 0.5, b - 0.05, b + h + 0.05, z - 0.02), contraventanas) : '') + trazo(C.ruta(r), on ? A.brilla('#FFD772', z) : A.c('#6FA3D4', z), D.w, D.T) + D.pol(rec(a - 0.03, a + 0.03, b, b + h, z - 0.03), '#F7F5EF', D.w * 0.4) + D.pol(rec(a - w / 2, a + w / 2, b + h * 0.5 - 0.03, b + h * 0.5 + 0.03, z - 0.03), '#F7F5EF', D.w * 0.4) + D.caja(a - w / 2 - 0.14, a + w / 2 + 0.14, b - 0.14, b, z - 0.12, z, '#F7F5EF', D.w * 0.8); };
  const gx = garaje ? x1 - 1.75 : x1, util = gx - (garaje ? 1.6 : 0) - x0, px = garaje ? x0 + util * 0.68 : x0 + util / 2;
  if (garaje) { s += D.pol(rec(gx - 1.4, gx + 1.4, 0, 2.3, z - 0.02), '#E9ECF5'); for (let i = 1; i < 4; i++) s += D.pol(rec(gx - 1.4, gx + 1.4, i * 0.57, i * 0.57 + 0.04, z - 0.03), '#9AA5C4', 0); }
  const slots = garaje ? [x0 + util * 0.27] : ancho > 6 ? [x0 + util * 0.2, x0 + util * 0.8] : [x0 + util * 0.2, x0 + util * 0.8].map((v) => v); s += slots.map((a) => vent(a, 1.05, Math.min(1.25, ancho * 0.17))).join('');
  for (let p = 1; p < plantas; p++) { const k = ancho > 7 ? 3 : 2; for (let i = 0; i < k; i++) s += vent(x0 + ancho * (i + 0.5) / k, 0.25 + p * AL + 0.8, 1.1, 1.25, p); }
  s += D.caja(px - 0.68, px + 0.68, 0, 0.18, z - 0.5, z, '#B9BFD2') + D.pol(rec(px - 0.58, px + 0.58, 0.18, 2.36, z - 0.02), '#F7F5EF') + D.pol(rec(px - 0.46, px + 0.46, 0.18, 2.26, z - 0.03), puerta) + trazo(C.ruta(rec(px - 0.28, px + 0.28, 1.45, 2.05, z - 0.04)), A.luces > 0.3 ? A.brilla('#FFD772', z) : A.c('#A9D2F2', z), D.w * 0.7, D.T) + D.pol(rec(px + 0.26, px + 0.36, 1.05, 1.15, z - 0.05), '#F5BE45', D.w * 0.5);
  if (porche) { const a = px - 1.7, b = px + 1.7, zp = z - 1.6; s += D.pol([[a - 0.2, 2.62, zp - 0.2], [b + 0.2, 2.62, zp - 0.2], [b, 3.15, z], [a, 3.15, z]], oscuro(colorTecho, 0.1)) + D.pol(rec(a - 0.2, b + 0.2, 2.42, 2.64, zp - 0.2), '#F7F5EF') + [a, b].map((k) => D.caja(k - 0.09, k + 0.09, 0, 2.42, zp, zp + 0.18, '#F7F5EF')).join(''); }
  return s;
}
/** Perfil de ciudad lejano: una sola orden genera toda la línea de edificios. */
export function ciudad({ z = 90, cantidad = 16, alto = 14, semilla = 3, colores = ['#8E7BB5', '#C98A7A', '#7F9CC9', '#B9A07E', '#6E8FA8'], x = 0, ancho = null } = {}, A, C, t = 0) {
  const W = ancho ?? (C.derecha(z) - C.izquierda(z)) * 1.5, tipos = ['cuadrada', 'franja', 'vidrio', 'cuadrada'], tej = ['cornisa', 'antena', 'escalon', 'liso', 'tanque'];
  return Array.from({ length: cantidad }, (_, i) => { const a = W / cantidad, r = (k) => azar(semilla, i, k); return { x: x - W / 2 + a * (i + 0.5), z: z + r(1) * z * 0.35, ancho: a * (0.8 + r(2) * 0.55), fondo: 12, plantas: Math.max(3, Math.round(alto * (0.45 + r(3) * 0.8))), color: colores[Math.floor(r(4) * colores.length)], ventana: tipos[Math.floor(r(5) * 4)], techo: tej[Math.floor(r(6) * 5)], semilla: semilla + i, adorno: false }; }).sort((p, q) => q.z - p.z).map((q) => edificio(q, A, C, t)).join('');
}
