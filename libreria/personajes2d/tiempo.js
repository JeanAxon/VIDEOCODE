// Curvas de tiempo para actuar (@libreria/personajes2d/tiempo.js): funciones puras del instante `t`, en segundos.
export const mz = (a, b, p) => a + (b - a) * p;
export const lim = (v) => Math.min(1, Math.max(0, v));
/** Avance 0..1 suave entre a y b. */
export const sv = (t, a, b) => { const p = lim((t - a) / (b - a)); return p * p * (3 - 2 * p); };
/** Avance con golpe: llega rápido, rebasa un poco y vuelve. */
export const golpe = (t, a, d = 0.32) => { const p = lim((t - a) / d); return p === 0 ? 0 : 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2; };
/** Ida y vuelta: sube de a a b y baja de c a d. */
export const ida = (t, a, b, c, d) => sv(t, a, b) * (1 - sv(t, c, d));
/** Apertura del ojo: 1 abierto; se cierra un instante en cada `k`. */
export const parpadea = (t, ...ks) => ks.reduce((v, k) => Math.min(v, lim(Math.abs(t - k) / 0.075)), 1);
export const temblor = (t, amp, f = 11) => amp * (Math.sin(t * f * 6.283) * 0.6 + Math.sin(t * f * 1.73 * 6.283 + 1) * 0.4);
/** Nadie se queda de piedra: respiración y giros mínimos de cabeza sobre cualquier pose. `fase` distinta por persona. */
export function respira(pose, t, fase = 0) {
  const c = pose.cabeza || {};
  return { ...pose, incl: (pose.incl || 0) + Math.sin(t * 2.1 + fase) * 0.45, cabeza: { ...c, cabecea: (c.cabecea || 0) + Math.sin(t * 1.7 + fase) * 1.3, gira: (c.gira || 0) + Math.sin(t * 0.9 + fase * 2) * 1.8 } };
}
/** Trayecto sin saltos: promedia el punto `f(t)` → [x, y] en una ventana corta. */
export const suave = (f, t, v = 0.13) => { let x = 0, y = 0; for (let i = -6; i <= 6; i += 1) { const p = f(t + (i / 6) * v); x += p[0] / 13; y += p[1] / 13; } return [x, y]; };
/** Apertura de boca 0..1 sincronizada a las palabras de `anclas[beat]` entre `de` y `a` (un pulso por sílaba). */
export function habla(anclas, beat, t, de = 0, a = 999) {
  const fuente = beat ? anclas?.[beat] : anclas;
  if (!fuente?.palabras) return 0;
  for (const p of fuente.palabras) {
    if (p.t0 >= de && p.t0 < a && t >= p.t0 && t < p.t1) {
      const s = Math.max(1, (p.txt.match(/[aeiouáéíóú]+/gi) || []).length);
      return Math.abs(Math.sin((Math.PI * s * (t - p.t0)) / Math.max(0.04, p.t1 - p.t0)));
    }
  }
  return 0;
}
/** Valor listo para `cabeza.boca` (`[base, abierta, k]`) sincronizado con la voz. */
export const bocaVoz = (anclas, beat, t, { base = 'calma', abierta = 'abierta', de = 0, a = 999, fuerza = 0.85 } = {}) => [base, abierta, lim(habla(anclas, beat, t, de, a) * fuerza)];
