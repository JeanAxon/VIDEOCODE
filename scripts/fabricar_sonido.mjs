// Fabrica efectos de sonido con recetas ya hechas: quien los pide solo dice qué es, no cómo se calcula (0 tokens).
//   npm run efectos:fabricar -- --nombre=nave_encender --tipo=motor --tono=grave --forma=sube --seg=1.5 --descripcion="..."
// También desde sonidos.json: { "nombre", "descripcion", "categoria", "fabricar": { "tipo", "tono"?, "forma"?, "seg"? } }
// El mismo nombre da siempre el mismo sonido. Gritos, animales y voces no se fabrican: suenan falsos.
const SR = 48000, TAU = 2 * Math.PI;
export const TONOS = { grave: 0.6, medio: 1, agudo: 1.65 };
export const FORMAS = ['igual', 'sube', 'baja'];

function azarDe(texto) {
  let s = [...texto].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7) || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Filtro de banda que puede moverse mientras suena. */
function banda(q) {
  let a = 0, b = 0; // forma estable a cualquier frecuencia
  return (x, hz) => { const g = Math.tan((Math.PI * Math.min(hz, 16000)) / SR), v = (a + g * (x - b)) / (1 + g * (g + 1 / q)), w = b + g * v; a = 2 * v - a; b = 2 * w - b; return v; };
}
const golpeA = (x, ini, caida) => (x < ini ? 0 : Math.min(1, (x - ini) / 0.002) * Math.exp(-(x - ini) * caida));

/** Notas [segundo, Hz] que se apagan: campanitas, avisos y metales según sus armónicos. */
const notas = (k, lista, caida, arm = [1, 0.25, 0.08], ataca = 0.004) => (x) => lista.reduce((s, [t, f]) => (x < t ? s : s + arm.reduce((u, a, i) => u + a * Math.sin(TAU * f * k * (i + 1) * (x - t)), 0) * Math.min(1, (x - t) / ataca) * Math.exp(-(x - t) * caida)), 0);

// Cada receta recibe { k: tono, d: segundos, r: azar, va: de 0 a 1 según la forma } y devuelve la función del tiempo.
const RECETAS = {
  golpe: [0.5, 'impacto', ({ k, r }) => { let f = 0; const b = banda(1); return (x) => { f += TAU * k * (75 + 150 * Math.exp(-x * 40)) / SR; return Math.sin(f) * golpeA(x, 0, 11) + 0.8 * b(r() * 2 - 1, 1500 * k) * golpeA(x, 0, 60); }; }],
  aplastar: [0.5, 'impacto', ({ k, r }) => { const b = banda(2.5); return (x) => b(r() * 2 - 1, k * (300 + 500 * Math.abs(Math.sin(x * 43)))) * golpeA(x, 0, 8) * (0.6 + 0.4 * Math.sin(TAU * 31 * x)); }],
  crujido: [0.9, 'madera_piedra', ({ k, r }) => { const b = banda(7); let g = 0; return (x) => { if (r() < (26 + 60 * x) / SR) g = 0.4 + r(); g *= 0.9965; return b((r() * 2 - 1) * g, 620 * k); }; }],
  aire: [0.6, 'movimiento', ({ k, d, r, va }) => { const b = banda(1.6); return (x) => b(r() * 2 - 1, k * (350 + 2300 * va(x, true))) * Math.sin((Math.PI * x) / d) ** 1.6; }],
  viento: [14, 'ambiente', ({ k, r }) => { const b = banda(3); return (x) => b(r() * 2 - 1, k * (420 + 160 * Math.sin(x * 0.9) + 90 * Math.sin(x * 2.3))) * (0.75 + 0.25 * Math.sin(x * 0.7)); }],
  vapor: [1, 'liquido', ({ k, d, r, va }) => { const b = banda(0.8); return (x) => b(r() * 2 - 1, 5200 * k * (0.8 + 0.4 * va(x))) * Math.min(1, x / 0.03) * Math.min(1, ((d - x) / d) * 2.2); }],
  burbujas: [1.4, 'liquido', ({ k, d, r }) => { const l = Array.from({ length: Math.ceil(d * 11) }, () => [r() * d * 0.9, k * (300 + 700 * r()), 0.4 + 0.6 * r()]); return (x) => l.reduce((s, [t, f, v]) => (x < t || x > t + 0.12 ? s : s + v * Math.sin(TAU * f * (x - t) * (1 + 3.2 * (x - t))) * golpeA(x, t, 38)), 0); }],
  gota: [0.35, 'liquido', ({ k }) => (x) => Math.sin(TAU * 620 * k * x * (1 + 2.6 * x)) * golpeA(x, 0, 19)],
  fuego: [14, 'ambiente', ({ k, r }) => { const b = banda(0.7), c = banda(4); let g = 0; return (x) => { if (r() < 9 / SR) g = r() ** 2 * 3; g *= 0.997; return b(r() * 2 - 1, 210 * k) * (0.8 + 0.2 * Math.sin(x * 5)) + c((r() * 2 - 1) * g, 2400 * k); }; }],
  zumbido: [1.5, 'ui', ({ k, d, va }) => { let f = 0; return (x) => { f += (TAU * 100 * k * (0.7 + 0.7 * va(x))) / SR; let s = 0; for (let i = 1; i < 9; i += 1) s += Math.sin(i * f) / i; return s * Math.min(1, x / 0.05, (d - x) / 0.08) * (0.9 + 0.1 * Math.sin(TAU * 7 * x)); }; }],
  motor: [1.8, 'movimiento', ({ k, d, r, va }) => { let f = 0; const b = banda(1.2); return (x) => { f += (TAU * 34 * k * (0.5 + 1.3 * va(x))) / SR; const p = Math.max(0, Math.sin(f)) ** 6; return (p * Math.sin(3 * f) + 0.7 * p * b(r() * 2 - 1, 420 * k) + 0.5 * Math.sin(2 * f)) * Math.min(1, x / 0.06, (d - x) / 0.12); }; }],
  maquina: [2, 'metal', ({ k, r }) => { const b = banda(6), c = banda(3); return (x) => { const t = x % 0.36; return b(r() * 2 - 1, 900 * k) * golpeA(t, 0, 34) + 0.7 * c(r() * 2 - 1, 300 * k) * golpeA(t, 0.16, 26) + 0.06 * Math.sin(TAU * 100 * x); }; }],
  electricidad: [0.8, 'impacto', ({ k, r }) => { const b = banda(0.9); let g = 0; return (x) => { if (r() < 70 / SR) g = r() > 0.4 ? 1 : 0.08; return b(r() * 2 - 1, 3600 * k) * g * Math.abs(Math.sin(TAU * 60 * x)); }; }],
  metal: [1.2, 'metal', ({ k }) => (x) => [[1, 1], [2.76, 0.6], [5.4, 0.35], [8.93, 0.2]].reduce((s, [m, a]) => s + a * Math.sin(TAU * 410 * k * m * x) * golpeA(x, 0, 3.5 * Math.sqrt(m)), 0)],
  vidrio: [0.9, 'impacto', ({ k, d, r }) => { const l = Array.from({ length: 22 }, () => [r() ** 2 * d * 0.6, k * (2100 + 4200 * r()), r()]); return (x) => l.reduce((s, [t, f, v]) => (x < t ? s : s + v * Math.sin(TAU * f * (x - t)) * golpeA(x, t, 20)), 0) + (r() * 2 - 1) * golpeA(x, 0, 70); }],
  magia: [1.3, 'musical', ({ k, d, r, va }) => { const l = Array.from({ length: 18 }, (_, i) => { const t = (i / 18) * d * 0.7; return [t, 1050 * k * 2 ** ([0, 2, 4, 7, 9][Math.floor(r() * 5)] / 12 + va(t)), 0.5 + 0.5 * r()]; }); return (x) => l.reduce((s, [t, f, v]) => (x < t ? s : s + v * Math.sin(TAU * f * (x - t)) * golpeA(x, t, 7)), 0); }],
  resorte: [0.8, 'movimiento', ({ k }) => { let f = 0; return (x) => { f += (TAU * 230 * k * (1 + 0.45 * Math.exp(-x * 3) * Math.sin(TAU * 17 * x))) / SR; return (Math.sin(f) + 0.4 * Math.sin(2 * f) + 0.25 * Math.sin(3 * f)) * golpeA(x, 0, 5); }; }],
  resbalon: [0.7, 'movimiento', ({ k, d, va }) => { let f = 0; return (x) => { f += (TAU * 620 * k * 2 ** (1.3 * va(x)) * (1 + 0.015 * Math.sin(TAU * 7 * x))) / SR; return (Math.sin(f) + 0.12 * Math.sin(2 * f)) * Math.min(1, x / 0.02, (d - x) / 0.06); }; }],
  pitido: [0.25, 'ui', ({ k, d }) => (x) => (Math.sin(TAU * 990 * k * x) + 0.2 * Math.sin(TAU * 1980 * k * x)) * Math.min(1, x / 0.004, (d - x) / 0.02)],
  alarma: [1.6, 'ui', ({ k, d }) => { let f = 0; return (x) => { f += (TAU * k * (Math.floor(x * 5) % 2 ? 980 : 740)) / SR; return (Math.sin(f) + 0.33 * Math.sin(3 * f)) * Math.min(1, x / 0.01, (d - x) / 0.04); }; }],
  mar: [14, 'ambiente', ({ k, r }) => { const b = banda(0.6), c = banda(0.9); return (x) => { const ola = (0.5 + 0.5 * Math.sin(TAU * x / 7 - 1.5)) ** 2, ola2 = (0.5 + 0.5 * Math.sin(TAU * x / 4.7 + 1)) ** 2, n = r() * 2 - 1; return b(n, 260 * k) * (0.5 + 0.8 * ola) + c(n, 1500 * k * (0.7 + 0.6 * ola)) * (0.12 + 0.6 * ola + 0.25 * ola2); }; }],
  acierto: [1.1, 'ui', ({ k }) => notas(k, [[0, 659.3], [0.11, 987.8]], 5)],
  error: [0.7, 'ui', ({ k }) => { const a = notas(k, [[0, 233.1], [0.2, 174.6]], 7, [1, 0.5, 0.45, 0.2, 0.2]); return (x) => Math.tanh(1.4 * a(x)); }],
  fanfarria: [1.3, 'musical', ({ k }) => notas(k, [[0, 392], [0.13, 392], [0.26, 523.3], [0.26, 659.3], [0.26, 784]], 2.6, [1, 0.8, 0.6, 0.45, 0.3, 0.2], 0.025)],
  tictac: [2, 'ui', ({ k, d, r }) => { const cada = Math.min(0.5, d / 2), b = banda(5); return (x) => { const n = Math.floor(x / cada), t = x - n * cada, h = k * (n % 2 ? 1900 : 2500); return (b(r() * 2 - 1, h) * 2 + 0.5 * Math.sin(TAU * h * t)) * golpeA(t, 0, 130); }; }],
  latido: [1, 'impacto', ({ k }) => (x) => [[0, 1], [0.26, 0.7]].reduce((s, [t, v]) => s + v * (Math.sin(TAU * 62 * k * (x - t)) + 0.5 * Math.sin(TAU * 124 * k * (x - t))) * golpeA(x, t, 15), 0)],
  impresora: [2.6, 'papel_oficina', ({ k, r }) => { const b = banda(3), c = banda(1.2); return (x) => { const t = x % 0.62, va = t < 0.5, n = r() * 2 - 1; return (va ? b(n, k * (900 + 500 * Math.sin((Math.PI * t) / 0.5))) * Math.min(1, t / 0.03, (0.5 - t) / 0.03) * (0.7 + 0.3 * Math.sign(Math.sin(TAU * 46 * x))) : 0) + 0.8 * c(n, 420 * k) * golpeA(t, 0.52, 45) + 0.05 * Math.sin(TAU * 120 * x); }; }],
};
export const TIPOS = Object.keys(RECETAS);
export const categoriaDe = (tipo) => RECETAS[tipo]?.[1];

/** Devuelve el sonido en estéreo a 48 kHz. */
export function fabricar({ nombre = 'x', tipo, tono = 'medio', forma, seg }) {
  if (!RECETAS[tipo]) throw new Error(`${nombre}: no sé fabricar «${tipo}». Puedo: ${TIPOS.join(', ')}. Gritos, animales y voces se buscan, no se fabrican.`);
  if (!TONOS[tono]) throw new Error(`${nombre}: tono ${Object.keys(TONOS).join(', ')}.`);
  if (forma && !FORMAS.includes(forma)) throw new Error(`${nombre}: forma ${FORMAS.join(', ')}.`);
  const [base, , receta] = RECETAS[tipo], d = Number(seg) || base;
  if (!(d >= 0.05 && d <= 20)) throw new Error(`${nombre}: "seg" va de 0.05 a 20.`);
  const va = (x, arco = false) => (forma === 'sube' ? x / d : forma === 'baja' ? 1 - x / d : arco ? Math.sin((Math.PI * x) / d) : 0.5);
  const n = Math.round(d * SR), suena = receta({ k: TONOS[tono], d, r: azarDe(nombre), va }), L = new Float32Array(n), R = new Float32Array(n), h = Math.round(0.011 * SR);
  for (let i = 0; i < n; i += 1) { const s = suena(i / SR); L[i] += s; R[i] += s; if (i + h < n) { L[i + h] += 0.14 * s; R[i + h] -= 0.14 * s; } } // un reflejo corto le quita lo plano
  let pico = 0;
  for (let i = 0; i < n; i += 1) { const g = Math.min(1, (n - 1 - i) / 480); L[i] *= g; R[i] *= g; pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i])); }
  for (let i = 0; i < n; i += 1) { L[i] *= 0.8 / pico; R[i] *= 0.8 / pico; }
  return { L, R, n };
}
