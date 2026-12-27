// Calcula una sola vez cómo cae la ropa amontonada y lo guarda en telas_bultos.js. Solo cuentas, sin navegador: node hornear_bultos.mjs
import fs from 'node:fs';
import { patronDe, alturaNucleo } from './telas.js';
import { caidaDe } from './caida.js';
const az = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }, r = {}, cupo = (p) => Buffer.from(Int16Array.from(p, (v) => Math.round(Math.max(-2, Math.min(2, v)) * 16000)).buffer).toString('base64');
/** Tela arrugada de golpe: se encoge hacia el centro con ondas distintas en cada una. */
const arrugada = (s, k, alto, en) => (x, y, h, i) => { const Y = y + .4, a = az(s, 1) * 6.28, X = x * k + .03 * Math.sin(Y * 17 + s), Z = Y * k + .03 * Math.sin(x * 19 + s * 2); return [en[0] + X * Math.cos(a) - Z * Math.sin(a), alto + .06 * Math.sin(x * 21 + s) * Math.cos(Y * 16 + s * 3) + (h ? -.02 : 0) + .012 * az(i, s), en[1] + X * Math.sin(a) + Z * Math.cos(a)]; };
/** Envuelta sobre sí misma como una pelota: si empieza suelta, la gravedad la deja plana. */
const envuelta = (s) => (x, y, h, i) => { const a = x / .137 + s * 2.1 + .25 * Math.sin(y * 14 + s), b = Math.max(-1.45, Math.min(1.45, (y + .31) / .31 * 1.35 + .18 * Math.sin(x * 17 + s * 2))), R = .142 + .022 * Math.sin(x * 23 + s) * Math.cos(y * 19 - s * 2) + (h ? -.014 : .004) + .006 * az(i, s); return [Math.sin(a) * Math.cos(b) * R * 1.12, .13 + Math.sin(b) * R * .84, Math.cos(a) * Math.cos(b) * R * .85]; };
// bolas: se aprietan entre dos manos y se dejan sobre una mesa
for (let s = 1; s <= 3; s++) {
  let ya = null; const prenda = 'camisa', patron = patronDe(prenda), radio = (t) => .165 + .22 * Math.max(0, 1 - t / 1.1);
  const c = caidaDe(patron, { cae: .7, grueso: .004, propia: .017, reposo: 1.5, brisa: 0, piso: 0, arranque: envuelta(s), moldea: (p, t) => { if (ya) for (let k = 0; k < p.length; k++) p[k] = ya[k] + (p[k] - ya[k]) * .3; /* las manos la aprietan: apenas resbala */ const R = radio(t); for (let k = 0; k < p.length; k += 3) { const x = p[k] / 1.12, y = (p[k + 1] - .13) / .84, z = p[k + 2] / .85, d = Math.hypot(x, y, z); const f = d > R ? R / d : d < .105 ? .105 / (d || 1) : 0; if (f) { p[k] *= f; p[k + 1] = .13 + (p[k + 1] - .13) * f; p[k + 2] *= f; } } ya = p.slice(); } });
  r[`bola${s}`] = { prenda, p: cupo(c.caer(0, [], [])) };
}
// montón: cada prenda cae sobre las anteriores
const N = 160, L = 2.4, M = new Float32Array(N * N), q = (v) => Math.max(0, Math.min(N - 1, Math.round((v / L + .5) * N)));
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) M[j * N + i] = alturaNucleo((i / N - .5) * L, (j / N - .5) * L);
for (let s = 0; s < 14; s++) {
  const prenda = ['tunica', 'camisa', 'trapo'][s % 3], patron = patronDe(prenda), a = s * 2.4, d = [.52, .50, .48, .50, .50, .46, .34, .33, .30, .28, .16, .14, .08, 0][s];
  const c = caidaDe(patron, { cae: .7, grueso: .004, propia: .022, reposo: 2.4, brisa: 0, roce: .75, tope: (x, y, z) => M[q(z) * N + q(x)], arranque: arrugada(s + 5, .62, 1.05, [Math.cos(a) * d, Math.sin(a) * d * .85]) });
  const p = c.caer(0, [], []); r[`monte${String(s).padStart(2, '0')}`] = { prenda, p: cupo(p) };
  const nuevo = M.slice(); for (let k = 0; k < p.length; k += 3) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) { const i = q(p[k]) + x, j = q(p[k + 2]) + y; if (i >= 0 && j >= 0 && i < N && j < N) nuevo[j * N + i] = Math.max(nuevo[j * N + i], p[k + 1] + .010 - .002 * Math.hypot(x, y)); }
  M.set(nuevo); console.log(s, prenda, 'cima', Math.max(...M).toFixed(2));
}
fs.writeFileSync(new URL('./telas_bultos.js', import.meta.url), `// Lo escribe hornear_bultos.mjs: posiciones de la ropa amontonada.\nexport const BULTOS = ${JSON.stringify(r).replaceAll('},', '},\n')};\n`);
