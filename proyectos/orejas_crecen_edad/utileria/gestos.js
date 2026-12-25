// Los gestos de Julián: cada uno es una lista de músculos. `mueve` desplaza cualquier punto de la cara (piel, cejas, pestañas).
import { lim, mez, paso } from './escultor.js';
import { OJO, R_PARPADO, MEDIO_OJO, BOCA, PLIEGUES, bordeArriba, bordeAbajo, lineaBoca, perfilBoca, desenrolla, surco } from './anatomia_cabeza.js';

const REPOSO = { parpado: 0, parpadoAbajo: 0, ceja: 0, cejaDentro: 0, cejaIzq: 0.05, junta: 0, mandibula: 0, labios: 1, sonrisa: 0, tensa: 0, redonda: 0, mejilla: 0, mira: [0, 0], cabeza: [0, 0, 0] };
// parpado: radianes que sube (+) o baja (−). ceja, junta, sonrisa…: 0 a 1. labios: 1 cerrados, 0 separados. mira: [de lado, arriba]. cabeza: [cabeceo, giro, ladeo].
export const GESTOS = {
  reposo: {},
  sorpresa: { parpado: 0.2, parpadoAbajo: -0.05, ceja: 1.3, cejaDentro: 0.1, mandibula: 0.21, labios: 0, redonda: 1.1, mira: [0.0, 0.02] },
  triunfo: { parpado: -0.08, parpadoAbajo: 0.1, ceja: 0.25, cejaIzq: 0.55, sonrisa: 0.95, mejilla: 0.75, labios: 1.05, mira: [0.0, -0.1], cabeza: [0.13, 0, 0.05] },
  susto: { parpado: 0.24, parpadoAbajo: -0.07, ceja: 0.75, cejaDentro: 0.9, junta: 0.9, mandibula: 0.1, labios: 0, tensa: 1, mira: [0.32, -0.04], cabeza: [0.05, 0, -0.03] },
  risa: { parpado: -0.1, parpadoAbajo: 0.51, ceja: 0.12, cejaDentro: 0.12, mandibula: 0.23, labios: 0, sonrisa: 1.25, mejilla: 1.35, mira: [0, -0.02], cabeza: [0.15, 0, 0.09] },
};
export const gesto = (g) => ({ ...REPOSO, ...(typeof g === 'string' ? GESTOS[g] : g) });
const G = (p, z, c, r) => Math.exp(-(((p[0] - c[0]) / r[0]) ** 2 + ((p[1] - c[1]) / r[1]) ** 2 + ((z - c[2]) / r[2]) ** 2));
const EJE = [-1.0, 0.3];
/** Cuánto sigue cada punto a la mandíbula: el labio de abajo la sigue en arco, así la boca abierta es redonda hasta la comisura. */
export function pesoMandibula(p) {
  const z = Math.abs(p[2]); const f = z < BOCA.ancho ? perfilBoca(z) : 0; const b = BOCA.medio * f; const abajo = 0.18 + 0.82 * f; const arriba = 0.18 * Math.min(1, z / BOCA.ancho) ** 2; const d = lineaBoca(Math.min(z, BOCA.ancho)) + Math.max(0, p[0] + 8.4) * 0.6 - p[1];
  const w = d > b ? mez(abajo, 1, paso(0, 2.0, d - b)) : d < -b ? arriba * paso(1.2, 0, -d - b) : mez(arriba, abajo, b ? (d + b) / (2 * b) : 0.5); return w * paso(-13.5, -9.6, p[1]) * paso(-2.45, -5.2, p[0]);
}
/** Devuelve el punto movido. `n` (normal) solo hace falta para hundir arrugas. */
export function mueve(p, g, n = null) {
  if (p[0] > 1.2 || p[1] > 9.5) return p; const z = Math.abs(p[2]); const l = p[2] < 0 ? -1 : 1; let [x, y] = p; let w = z; const adelante = paso(-3.5, -6, p[0]);
  const eoj = [p[0] - OJO[0], p[1] - OJO[1], z - OJO[2]]; const r = Math.hypot(...eoj);
  if (r > 1.25 && r < 2.3 && eoj[0] < 0.3) { // los párpados giran alrededor del globo
    const el = Math.atan2(eoj[1], -eoj[0]); const u = lim(eoj[2] / MEDIO_OJO, -1, 1); const f = Math.sqrt(1 - u * u) * paso(2.3, 1.75, r); const medio = (bordeArriba(u) + bordeAbajo(u)) / 2; const a = el > medio ? g.parpado * f * paso(bordeArriba(u) + 0.62, bordeArriba(u) + 0.04, el) : g.parpadoAbajo * f * paso(bordeAbajo(u) - 0.65, bordeAbajo(u) - 0.04, el);
    if (a) { const R = Math.hypot(eoj[0], eoj[1]); x += OJO[0] - R * Math.cos(el + a) - p[0]; y += OJO[1] + R * Math.sin(el + a) - p[1]; }
    const aprieta = paso(0.25, 0.5, g.parpadoAbajo - g.parpado) * f; if (aprieta) { const bajo = paso(0.02, 0.26, bordeAbajo(u) - el); let h = 0.15 * paso(2.1, 1.5, r) * bajo; for (const [d, k] of [[0.17, 0.08], [0.37, 0.09], [0.58, 0.06]]) h += k * Math.exp(-(((el - bordeAbajo(u) + d - 0.05 * Math.sin(u * 3)) / 0.05) ** 2)); h *= aprieta; x += h * Math.cos(el + a) * f; y -= h * Math.sin(el + a) * f; } // risa: el párpado se hunde y se arruga, no se infla
  }
  if (adelante > 0) {
    const sube = g.ceja + (l > 0 ? g.cejaIzq : 0); const dentro = G(p, z, [-9.0, 3.9, 1.2], [2.5, 1.35, 1.15]); const centro = G(p, z, [-8.8, 4.2, 3.0], [2.5, 1.35, 1.3]); const fuera = G(p, z, [-7.6, 4.0, 4.8], [2.5, 1.35, 1.3]); const freno = 1 - 0.85 * G(p, z, [-8.7, 2.15, 3.2], [3, 0.95, 2]);
    y += freno * (sube * (0.5 * dentro + 0.62 * centro + 0.5 * fuera) + g.cejaDentro * (0.5 * dentro - 0.12 * fuera) - g.junta * 0.06 * dentro); w -= g.junta * 0.32 * dentro * freno;
    if (n) { const a = desenrolla(p[0], p[2]); let h = 0; for (const f of PLIEGUES.frente) h += Math.exp(-(((p[1] - f - 0.12 * Math.sin(a * 0.9 + f)) / 0.13) ** 2)) * paso(5.6, 3.4, a); h *= 0.085 * lim(sube + g.cejaDentro * 0.6); if (g.junta) h += 0.08 * g.junta * Math.exp(-(((z - 0.45) / 0.12) ** 2 + ((p[1] - 4.0) / 0.7) ** 2)); const risa = lim(g.sonrisa); for (const s of PLIEGUES.patas) h += 0.06 * risa * surco(a, p[1], s, 0.12); if (p[1] < 0) h += 0.14 * risa * surco(a, p[1], PLIEGUES.mejilla, 0.26); x -= n[0] * h; y -= n[1] * h; w -= Math.abs(n[2]) * h; }
    const cara = G(p, z, [-7.6, -1.3, 3.9], [2.4, 1.5, 1.6]); const alza = Math.max(g.mejilla, 0) * cara; y += 0.55 * alza; x -= 0.4 * alza; w += 0.2 * alza; const bajoOjo = Math.max(g.mejilla, 0) * G(p, z, [-8.1, 0.1, 3.6], [2, 0.8, 1.7]); y += 0.3 * bajoOjo; x -= 0.22 * bajoOjo;
    const comisura = G(p, z, [-8.35, -4.5, 2.5], [2.4, 1.35, 1.25]); const parejo = l > 0 ? 1.05 : 0.9; y += g.sonrisa * parejo * 0.82 * comisura; w += g.sonrisa * parejo * 0.6 * comisura; x += g.sonrisa * 0.3 * comisura; y -= g.tensa * 0.3 * comisura; w += g.tensa * 0.5 * comisura; if (g.redonda) { const B = Math.exp(-(((p[1] + 4.6) / 2.1) ** 2)) * paso(6.4, 1.4, z); w -= g.redonda * 0.3 * z * B; x -= g.redonda * 0.35 * B * paso(2.8, 0, z); } // la «o» encoge toda la boca, no solo la comisura
    if (z < BOCA.ancho && p[1] < -2.6 && p[1] > -7.4 && p[0] < -6.2) { // labios: se juntan en su propia línea
      const f = perfilBoca(z); const s = p[1] - lineaBoca(z); const b = BOCA.medio * f; const arriba = s > 0; const k = paso(arriba ? 1.5 : 2.2, 0, Math.max(0, Math.abs(s) - b)); y += g.labios * k * b * (arriba ? -0.42 : 1.58) * 1.03; if (arriba) y += k * f * (0.4 * g.sonrisa * (1 - Math.min(1, g.labios)) + 0.16 * g.redonda); else { y -= k * f * g.tensa * 0.28; if (g.labios > 0.5) y += k * f * 0.0; }
    }
  }
  if (g.mandibula) { const k = pesoMandibula(p); if (k > 0) { const a = g.mandibula * k; const X = x - EJE[0]; const Y = y - EJE[1]; const c = Math.cos(a); const s = Math.sin(a); x = EJE[0] + X * c - Y * s; y = EJE[1] + X * s + Y * c; } }
  return [x, y, w * l];
}
export const giroMandibula = (g) => ({ eje: EJE, angulo: g.mandibula });
export { REPOSO, R_PARPADO };
