// El plano del campo: qué hay en cada punto (x, z) y a qué altura. Todo lo demás (malla, agua, piedras, pasto) pregunta aquí, así nada flota ni se hunde.
export const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mez = (a, b, k) => a + (b - a) * k;
const az = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * f * (f * (f * 6 - 15) + 10); g = g * g * g * (g * (g * 6 - 15) + 10); return mez(mez(az(i, j), az(i + 1, j), f), mez(az(i, j + 1), az(i + 1, j + 1), f), g); };
export const nubeRuido = (x, y, n = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < n; i += 1) { s += a * ruido(x, y); t += a; a *= 0.48; const q = x * 1.62 - y * 1.21 + 19.7; y = x * 1.21 + y * 1.62 + 7.3; x = q; } return s / t; };

/** Cómo está la tierra de una parcela. paso: metros entre surcos · alto: medio alto del lomo · moja: 0 seca, 1 empapada · planta: hileras verdes vistas de lejos. */
export const ESTADOS = {
  arada: { paso: 0.8, alto: 0.12, moja: 0.12 }, humeda: { paso: 0.8, alto: 0.11, moja: 0.75 }, regada: { paso: 0.8, alto: 0.12, moja: 0.9, agua: true },
  camas: { paso: 1.6, alto: 0.13, moja: 0.35 }, lisa: { paso: 0.8, alto: 0, moja: 0.15 }, agrietada: { paso: 0.8, alto: 0, moja: 0, grieta: 1 },
  verde: { paso: 0.8, alto: 0.09, moja: 0.3, planta: 1 }, trigo: { paso: 0.8, alto: 0.03, moja: 0, planta: 2 },
};
const LEJANAS = ['verde', 'arada', 'trigo', 'verde', 'humeda', 'trigo', 'verde'];
export const NIVEL_RIO = -0.75, NIVEL_CANAL = -0.24;

export function crearPlano({ semilla = 1, rio = true, anchoRio = 11, canal = 'tierra', relieve = 1, parcelas = ['arada', 'regada', 'humeda', 'camas'], parcela = [36, 44], camino = true } = {}) {
  for (const p of parcelas) if (!ESTADOS[p]) throw new Error(`[campo3d] Estado de parcela «${p}» no existe: ${Object.keys(ESTADOS).join(', ')}`);
  const S = semilla * 37.7, [aP, lP] = parcela, xCanal = -17, x0 = -14, xCam = x0 + aP + 3.6, x1 = xCam + 3.6, fin = x1 + aP, fila = lP + 7, tope = 8 * fila;
  const cx = (z) => -40 + 8 * Math.sin(z / 47 + S) + 3.5 * Math.sin(z / 21 + S * 2) - 8 * Math.sin(S) - 3.5 * Math.sin(S * 2);
  const medio = (z) => anchoRio / 2 * (0.85 + 0.4 * ruido(z / 16, S));
  const estadoDe = (col, k) => { const n = Math.abs(k) * 2 - (k < 0 ? 1 : 0), i = n * 2 + col; return k >= -1 && k <= 0 || i < parcelas.length ? parcelas[i % parcelas.length] : LEJANAS[Math.floor(az(col + semilla * 9, k + 40) * LEJANAS.length)]; };
  /** Distancia al centro del río, corregida por la curva. */
  const alRio = (x, z) => { const d = (cx(z + 1) - cx(z - 1)) / 2; return Math.abs(x - cx(z)) / Math.sqrt(1 + d * d); };
  /** Zanja con fondo plano, talud y bordo. Devuelve la altura y deja en `o` cuánto es zanja. */
  const zanja = (d, k, h) => { const hondo = 0.68 * k, t = suave(0.32 * k, 0.95 * k, d), b = suave(0.85 * k, 1.2 * k, d) * (1 - suave(1.35 * k, 2.2 * k, d)); return mez(-hondo, h, t) + 0.17 * k * b; };

  /** Rellena `o` con la altura sin surcos y lo que cubre el suelo. */
  function punto(x, z, o = {}) {
    const dr = rio ? alRio(x, z) : 1e4, llano = suave(-24, -20, x) * (1 - suave(fin + 1, fin + 9, x)) * (1 - suave(tope, tope + 12, Math.abs(z)));
    let h = 0; o.tierra = o.grava = o.camino = o.concreto = o.amp = o.fase = o.moja = o.planta = o.grieta = 0; o.tono = 0.5; o.paso = 0.8; o.agua = false; o.parcela = false;
    if (llano < 1) {
      const lado = x < 0 ? (-x - 56) / 130 : (x - fin - 12) / 130, k = Math.max(suave(0, 1, lado), suave(tope + 40, tope + 260, Math.abs(z)) * 0.7), r = Math.hypot(x, z * 0.85), lejos = suave(380, 1900, r);
      h = (nubeRuido(x / 24 + S, z / 24) - 0.5) * 0.9;
      if (k > 0) h += k * relieve * suave(9, 85, dr) * (3 + 34 * nubeRuido(x / 150 + S, z / 150 + 3, 5) ** 1.6 + 1.6 * nubeRuido(x / 17, z / 17 + S, 3));
      if (lejos > 0) { const c = 1 - Math.abs(2 * nubeRuido(x / 640 + S + 5, z / 640, 6) - 1); h += lejos * relieve * (40 + 330 * c * c) * suave(20, 620, dr); }
      h *= 1 - llano;
    }
    if (rio && dr < 40) {
      const w = medio(z), t = dr / w, orilla = nubeRuido(x / 3.1, z / 3.1 + S, 3) - 0.5, playa = 1.75 + 1.1 * ruido(z / 23 + 4, (x > cx(z) ? 7 : 2) + S);
      const lecho = -1.75 + 1.05 * suave(0, 1.0, t) + 0.35 * suave(1, playa, t) + orilla * 0.28; h = mez(lecho, h, suave(1.02, playa, t));
      o.grava = 1 - suave(playa * 0.6, playa * 1.02, t + orilla * 0.7); o.moja = 1 - suave(NIVEL_RIO, NIVEL_RIO + 0.22, h);
    }
    if (canal) {
      const duro = canal === 'concreto' ? 1 : 0, dc = Math.abs(x - xCanal) + (duro ? 0 : 0.34 * (nubeRuido(z / 1.5, x > xCanal ? 3 : 9, 3) - 0.5));
      if (Math.abs(z) < tope && dc < 3) { h = zanja(dc, 1.25, h); const d = 1 - suave(0.95, 1.3, dc); if (duro) o.concreto = 1 - suave(1.28, 1.36, dc); else o.tierra = Math.max(o.tierra, d); o.moja = Math.max(o.moja, 1 - suave(NIVEL_CANAL, NIVEL_CANAL + 0.16, h)); }
      if (x > xCanal && x < fin + 2 && Math.abs(z) < tope) {
        const k = Math.round(z / fila - 0.5), da = Math.abs(z - (k + 0.5) * fila), tapa = camino ? suave(2.7, 3.0, Math.abs(x - xCam)) : 1, f = tapa * (1 - suave(fin - 1, fin + 1.5, x));
        if (da < 2.2 && f > 0) { const q = zanja(da, 0.86, 0); const dentro = dc < 1.0 ? Math.min(h, q) : dc < 2.9 ? (da < 0.8 ? Math.min(h, q) : h) : q; h = mez(h, dentro, f); o.tierra = Math.max(o.tierra, (1 - suave(0.7, 0.95, da)) * f * (1 - o.concreto)); o.moja = Math.max(o.moja, f * (1 - suave(NIVEL_CANAL, NIVEL_CANAL + 0.14, h))); }
      }
    }
    if (llano > 0.5) {
      const m = camino ? Math.abs(x - xCam) : 99; if (m < 3 && Math.abs(z) < tope) { const q = 1 - suave(1.75, 2.25, m + 0.5 * (nubeRuido(x, z, 2) - 0.5)); o.camino = q * (1 - 0.95 * (1 - suave(0.12, 0.42, m + 0.55 * (nubeRuido(x * 1.6, z * 0.5 + 8, 3) - 0.35)))); h -= 0.055 * q * Math.exp(-(((m - 0.85) / 0.24) ** 2)); h += 0.03 * q * (nubeRuido(x * 1.4, z * 0.7, 2) - 0.5); }
      const k = Math.round(z / fila), dz = Math.abs(z - k * fila), col = x < xCam ? 0 : 1, ini = col ? x1 : x0, dx = Math.abs(x - ini - aP / 2), borde = Math.min(aP / 2 - dx, lP / 2 - dz);
      if (borde > -0.6 && Math.abs(k) < 8) {
        const n = estadoDe(col, k), e = ESTADOS[n], dentro = suave(-0.35, 0.25, borde + 0.6 * (nubeRuido(x * 1.3, z * 1.3, 2) - 0.5)); o.tierra = Math.max(o.tierra, dentro); o.parcela = dentro > 0.5; o.agua = Boolean(e.agua); o.paso = e.paso;
        o.fase = x - ini + 0.07 * (nubeRuido(x * 0.35, z * 0.35 + S, 2) - 0.5); o.amp = e.alto * suave(0.1, 0.55, aP / 2 - dx) * suave(0.5, 2.0, lP / 2 - dz) * (0.8 + 0.4 * ruido(x * 0.9 + 9, z * 0.9));
        o.moja = Math.max(o.moja, e.moja * dentro); o.planta = (e.planta || 0) * suave(0.6, 1.2, borde); o.grieta = (e.grieta || 0) * dentro; o.tono = az(col + 5, k + 77 + semilla); h += dentro * 0.05 * (nubeRuido(x * 1.9, z * 1.9, 3) - 0.5);
      }
    }
    o.h = h; o.rio = dr; return o;
  }
  const lomo = (o) => { const a = o.fase * 6.283185 / o.paso; return o.amp * (Math.cos(a) - (o.paso > 1 ? 0.22 : 0.1) * Math.cos(3 * a)); };
  const q = {}, altura = (x, z) => { punto(x, z, q); return q.h + (q.amp ? lomo(q) : 0); };
  return { punto, lomo, altura, cx, medio, alRio, estadoDe, rio, canal, camino, semilla, medidas: { x0, x1, xCam, xCanal, fin, fila, tope, aP, lP } };
}
