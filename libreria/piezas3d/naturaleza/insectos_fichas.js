// Fichas de insectos, arañas y gusanos: volúmenes, patas, antenas, alas y colores. Uno nuevo es una ficha aquí; el motor está en insectos.js.
// Unidades propias (el cuerpo mide cerca de 0,6); `largo` es la medida real en metros. Mira hacia +Z y pisa en y = 0. x > 0 es el lado I.
import { color, ruido } from './comun.js';

const { sin, abs, max, min, exp, hypot } = Math; const lim = (x, a = 0, b = 1) => max(a, min(b, x)); const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
const mezcla = (a, b, k) => a.clone().lerp(b, lim(k)); const banda = (d, ancho, borde = 0.35) => 1 - suave((abs(d) - ancho * (1 - borde)) / (ancho * borde * 2));
/** Surco entre placas: 1 en el borde de cada anillo del abdomen. */
const surco = (z, paso, ancho = 0.16) => { const k = ((z / paso) % 1 + 1) % 1; return exp(-((min(k, 1 - k) / ancho) ** 2)); };
const P = (hueso, zona, a, ra, o = {}) => ({ hueso, zona, a, ra, k: 0.02, ...o });
const patas = (caderas, pies, [l1, l2, l3], r, o = {}) => caderas.map((c, i) => ({ cadera: c, pie: pies[i], l1: Array.isArray(l1) ? l1[i] : l1, l2: Array.isArray(l2) ? l2[i] : l2, l3, r, ...o }));

/**
 * piezas(cine) → volúmenes · cabeza: { c, r, e } de cine y natural · cuello: donde gira la cabeza · pinta(p, W, c, n) → { color, brillo, pelo, hunde }
 * patas: cadera, pie, largos y grosor · antenas: puntos desde el centro de la cabeza · alas y élitros · colores y razas.
 */
export const INSECTOS = {
  hormiga: {
    largo: 0.006, cabeza: { cine: { c: [0, 0.275, 0.17], r: 0.098, e: [1.06, 1, 0.94] }, natural: { c: [0, 0.235, 0.155], r: 0.062, e: [1, 0.86, 1.14] } }, cuello: [0, 0.225, 0.095], ojo: { k: 0.4, az: 27, el: 14 }, iris: ['#7a4a1e', '#241005'],
    piezas: () => [P('torso', 'torax', [0, 0.215, 0.055], 0.048, { b: [0, 0.2, -0.035], rb: 0.037, k: 0.03 }), P('torso', 'torax', [0, 0.187, -0.085], 0.017, { k: 0.02 }), P('torso', 'torax', [0, 0.204, -0.1], 0.02, { e: [1, 1.3, 0.7], k: 0.02 }),
      P('abdomen', 'abdomen', [0, 0.198, -0.128], 0.016, { b: [0, 0.198, -0.17], rb: 0.03, k: 0.03 }), P('abdomen', 'abdomen', [0, 0.203, -0.23], 0.083, { e: [1, 0.94, 1.24], k: 0.03 }), P('abdomen', 'abdomen', [0, 0.187, -0.325], 0.02, { k: 0.04 })],
    abdomen: [0, 0.195, -0.115], mandibulas: { cine: 0.62, natural: 0.72 },
    pinta: (p, W, c) => { const s = (W.abdomen || 0) * surco(p.z + 0.012, 0.058, 0.1); return { color: mezcla(mezcla(c.base, c.oscuro, (W.abdomen || 0) * 0.75), c.claro, s * 0.45), brillo: 0.86, hunde: s * 0.0035, pelo: 0 }; },
    patas: patas([[0.034, 0.18, 0.068], [0.036, 0.176, 0.018], [0.032, 0.176, -0.036]], [[0.165, 0, 0.21], [0.222, 0, 0.005], [0.19, 0, -0.215]], [[0.135, 0.145, 0.16], [0.14, 0.15, 0.18], 0.066], 0.0125),
    antenas: { puntos: [[0.042, 0.072, 0.036], [0.085, 0.14, 0.03], [0.132, 0.2, 0.03], [0.185, 0.215, 0.075], [0.225, 0.185, 0.13], [0.238, 0.162, 0.155]], radios: [0.0085, 0.0075, 0.0085, 0.007, 0.0085, 0.0095, 0.007] },
    colores: { base: '#8a3a1c', oscuro: '#3c140a', claro: '#c9763f', pata: '#7a3018' }, razas: { roja: {}, negra: { base: '#3a2b28', oscuro: '#171011', claro: '#80675c', pata: '#2c201e' }, dorada: { base: '#c98232', oscuro: '#8a4a16', claro: '#f0bf72', pata: '#b06c28' } },
  },
  cucaracha: {
    largo: 0.038, cabeza: { cine: { c: [0, 0.125, 0.225], r: 0.08, e: [1.08, 1, 0.86] }, natural: { c: [0, 0.082, 0.2], r: 0.045, e: [1, 1.1, 0.7] } }, cuello: [0, 0.1, 0.155], ojo: { k: 0.42, az: 27, el: 16 }, iris: ['#6b7a2a', '#1f2408'],
    piezas: () => [P('torso', 'torax', [0, 0.088, 0.06], 0.1, { e: [1.05, 0.44, 0.9], k: 0.03 }), P('torso', 'escudo', [0, 0.118, 0.118], 0.108, { e: [1.14, 0.34, 0.74], k: 0.012 }),
      P('abdomen', 'abdomen', [0, 0.082, -0.06], 0.112, { e: [1.08, 0.4, 1.2], k: 0.03 }), P('abdomen', 'abdomen', [0, 0.078, -0.21], 0.092, { e: [1.05, 0.4, 1.35], k: 0.05 }), P('abdomen', 'cerco', [0.035, 0.085, -0.315], 0.0085, { b: [0.068, 0.098, -0.395], rb: 0.004, par: true, central: true, k: 0.01 })],
    abdomen: [0, 0.085, 0.0],
    pinta: (p, W, c) => { const e = W.escudo || 0; const s = (W.abdomen || 0) * surco(p.z, 0.05, 0.12); const mancha = e * suave(1.25 - hypot((abs(p.x) - 0.045) / 0.04, (p.z - 0.112) / 0.042)); const orilla = e * suave((hypot(p.x / 0.123, (p.z - 0.118) / 0.08) - 0.78) / 0.2); return { color: mezcla(mezcla(mezcla(c.base, c.claro, orilla * 0.9), c.oscuro, mancha * 0.9), c.oscuro, s * 0.6), brillo: 0.9, hunde: s * 0.004, pelo: 0 }; },
    patas: patas([[0.052, 0.062, 0.1], [0.06, 0.058, 0.035], [0.056, 0.058, -0.045]], [[0.185, 0, 0.27], [0.268, 0, 0.03], [0.235, 0, -0.3]], [[0.105, 0.13, 0.165], [0.115, 0.15, 0.205], 0.07], 0.0145, { espinas: 7 }),
    antenas: { puntos: [[0.035, 0.062, 0.03], [0.08, 0.14, 0.05], [0.18, 0.215, 0.08], [0.31, 0.225, 0.08], [0.45, 0.16, 0.02]], radios: [0.0085, 0.006, 0.0048, 0.0036, 0.0024] },
    elitros: { c: [0, 0.086, -0.115], r: [0.136, 0.062, 0.29], punta: 0.55, eje: [0.02, 0.13, 0.1], abre: 0.8, pinta: (u, v, c) => { const n = abs(sin((u * 5.5 + v * 1.1) * 3.1416)) ** 14; const f = ruido(u * 26, v * 5, 26, 5, 3); return mezcla(mezcla(c.ala, c.claro, 0.5 * suave((u - 0.72) / 0.25) + 0.12 * f), c.oscuro, n * 0.28 + 0.35 * suave((v - 0.75) / 0.3)); }, brillo: 0.82 },
    alas: [{ tipo: 'membrana', eje: [0.045, 0.125, 0.045], largo: 0.36, ancho: 0.2, escondida: true, barre: 0.35, tinte: '#d9a35e' }],
    colores: { base: '#7e3a14', oscuro: '#32120a', claro: '#cf8f45', pata: '#8f4a1c', ala: '#84390f' }, razas: { americana: {}, oriental: { base: '#33191a', oscuro: '#120708', claro: '#5d302a', pata: '#3e1f1a', ala: '#2b1311' }, alemana: { base: '#a06a30', oscuro: '#3a200f', claro: '#dcb273', pata: '#b98548', ala: '#a26d33' } },
  },
  mariquita: { caraOscura: true,
    largo: 0.008, cabeza: { cine: { c: [0, 0.142, 0.222], r: 0.083, e: [1.1, 1, 0.86] }, natural: { c: [0, 0.105, 0.2], r: 0.05, e: [1.25, 0.8, 0.8] } }, cuello: [0, 0.115, 0.165], ojo: { k: 0.42, az: 27, el: 14 }, iris: ['#3c7a4a', '#0c2412'], labio: '#c8565a',
    piezas: () => [P('torso', 'torax', [0, 0.092, 0.08], 0.09, { e: [1.15, 0.6, 1], k: 0.03 }), P('torso', 'escudo', [0, 0.132, 0.13], 0.1, { e: [1.24, 0.72, 0.56], k: 0.02 }), P('abdomen', 'abdomen', [0, 0.085, -0.045], 0.15, { e: [1, 0.4, 1.12], k: 0.03 })],
    abdomen: [0, 0.085, 0.05],
    pinta: (p, W, c) => { const e = (W.escudo || 0) * suave((abs(p.x) - 0.052 - 0.1 * (0.15 - p.z)) / 0.014) * suave((p.y - 0.098) / 0.02); const h = (W.cabeza || 0) * banda(hypot(abs(p.x) - 0.085, p.y - 0.158, (p.z - 0.2) * 0.6), 0.02); return { color: mezcla(c.oscuro, c.blanco, max(e, h)), brillo: 0.88, hunde: (W.abdomen || 0) * surco(p.z, 0.05) * 0.003, pelo: 0 }; },
    patas: patas([[0.062, 0.075, 0.105], [0.078, 0.07, 0.03], [0.07, 0.07, -0.05]], [[0.17, 0, 0.19], [0.232, 0, 0.02], [0.196, 0, -0.165]], [0.085, 0.082, 0.045], 0.0135),
    antenas: { puntos: [[0.05, 0.05, 0.05], [0.085, 0.09, 0.085], [0.11, 0.11, 0.125], [0.118, 0.105, 0.15]], radios: [0.0065, 0.0055, 0.0065, 0.013, 0.01], oscura: true },
    elitros: { c: [0, 0.092, -0.042], r: [0.182, 0.172, 0.202], punta: 0.18, eje: [0.02, 0.17, 0.11], abre: 1, manchas: [[0, 0.17, 0.05], [0.42, 0.33, 0.046], [0.42, 0.62, 0.05], [0.84, 0.5, 0.036]], brillo: 1 },
    alas: [{ tipo: 'membrana', eje: [0.05, 0.16, 0.06], largo: 0.36, ancho: 0.15, escondida: true, barre: 0.25, tinte: '#c9b48a' }],
    colores: { base: '#c9150f', oscuro: '#141013', claro: '#ff5a35', pata: '#17120f', ala: '#c9150f', blanco: '#f4efe2' }, razas: { roja: {}, amarilla: { ala: '#e8a50c', claro: '#ffd45a' }, naranja: { ala: '#e2590c', claro: '#ff9a4a' } },
  },
  escarabajo: { caraOscura: true,
    largo: 0.022, cabeza: { cine: { c: [0, 0.152, 0.235], r: 0.082, e: [1.1, 0.98, 0.88] }, natural: { c: [0, 0.105, 0.225], r: 0.05, e: [1.2, 0.7, 1] } }, cuello: [0, 0.12, 0.175], ojo: { k: 0.42, az: 27, el: 14 }, iris: ['#b98a2a', '#3a2408'], labio: '#c8565a',
    piezas: (cine) => [P('torso', 'torax', [0, 0.095, 0.08], 0.095, { e: [1.15, 0.62, 1], k: 0.03 }), P('torso', 'escudo', [0, 0.13, 0.12], 0.112, { e: [1.2, 0.76, 0.66], k: 0.02 }), P('abdomen', 'abdomen', [0, 0.085, -0.08], 0.14, { e: [1, 0.42, 1.3], k: 0.03 }), P('cabeza', 'cabeza', [0, cine ? 0.225 : 0.13, cine ? 0.27 : 0.26], 0.02, { b: [0, cine ? 0.292 : 0.215, cine ? 0.315 : 0.31], rb: 0.007, k: 0.03 })],
    abdomen: [0, 0.085, 0.04],
    pinta: (p, W, c) => ({ color: mezcla(mezcla(c.oscuro, c.base, (W.escudo || 0) * 0.85), c.oscuro, (W.escudo || 0) * banda(p.x, 0.004) * 0.6), brillo: 0.95, hunde: (W.abdomen || 0) * surco(p.z, 0.05) * 0.003, pelo: 0 }),
    patas: patas([[0.066, 0.078, 0.11], [0.08, 0.072, 0.025], [0.072, 0.072, -0.07]], [[0.185, 0, 0.22], [0.25, 0, 0.02], [0.215, 0, -0.21]], [0.095, 0.095, 0.055], 0.0165, { espinas: 4 }),
    antenas: { puntos: [[0.052, 0.04, 0.05], [0.09, 0.07, 0.085], [0.12, 0.085, 0.12], [0.128, 0.08, 0.145]], radios: [0.007, 0.006, 0.007, 0.0145, 0.01], oscura: true },
    elitros: { c: [0, 0.092, -0.085], r: [0.172, 0.152, 0.228], punta: 0.22, eje: [0.02, 0.165, 0.09], abre: 1, pinta: (u, v, c) => mezcla(c.ala, c.oscuro, 0.55 * abs(sin(u * 3.1416 * 5)) ** 10), hunde: (u) => 0.0028 * abs(sin(u * 3.1416 * 5)) ** 10, brillo: 1 },
    alas: [{ tipo: 'membrana', eje: [0.05, 0.15, 0.04], largo: 0.38, ancho: 0.16, escondida: true, barre: 0.25, tinte: '#c9b48a' }], metalico: 0.55,
    colores: { base: '#1f7a4a', oscuro: '#101a16', claro: '#6fd08a', pata: '#15241d', ala: '#1c8a52' }, razas: { esmeralda: {}, negro: { base: '#25222a', ala: '#2a2630', oscuro: '#0d0c0f', pata: '#141216' }, cobre: { base: '#8a4a1c', ala: '#9a541f', oscuro: '#241008', pata: '#33180c' } },
  },
  arana: {
    largo: 0.016, cabeza: { cine: { c: [0, 0.222, 0.125], r: 0.09, e: [1.04, 0.92, 0.9] }, natural: { c: [0, 0.2, 0.115], r: 0.06, e: [1.05, 0.85, 1] } }, cuello: [0, 0.2, 0.06], ojo: { k: 0.4, az: 24, el: 8 }, ojitos: true, iris: ['#3f6f8a', '#0c1c26'], pelo: { densidad: 420, hilos: 9000 },
    piezas: () => [P('torso', 'torax', [0, 0.19, 0.035], 0.084, { e: [1, 0.68, 1.12], k: 0.03 }), P('torso', 'torax', [0, 0.196, -0.055], 0.018, { b: [0, 0.2, -0.075], k: 0.02 }), P('abdomen', 'abdomen', [0, 0.236, -0.185], 0.128, { e: [1, 0.92, 1.2], k: 0.02 }), P('abdomen', 'hilera', [0.014, 0.205, -0.335], 0.011, { b: [0.018, 0.198, -0.362], rb: 0.006, par: true, central: true, k: 0.012 })],
    abdomen: [0, 0.2, -0.07], hilera: [0, 0.2, -0.362],
    pinta: (p, W, c, n, r) => { const a = W.abdomen || 0; if (r === 'viuda') { const y = p.y - 0.165; const reloj = a * suave((-n.y - 0.2) / 0.2) * suave((0.045 * lim(abs(p.z + 0.175) / 0.05, 0.22) + 0.006 - abs(p.x)) / 0.008) * suave((0.062 - abs(p.z + 0.175)) / 0.01); const lomo = a * suave((n.y - 0.1) / 0.3) * suave((0.016 + 0.012 * sin(p.z * 90) - abs(p.x)) / 0.008) * suave((-0.21 - p.z) / 0.02); return { color: mezcla(c.base, c.marca, max(reloj, lomo) * (y < 9 ? 1 : 0)), brillo: 1, pelo: 0 }; }
      const lomo = a * suave((n.y + 0.1) / 0.5); const hoja = suave((0.034 + 0.024 * abs(sin((p.z + 0.04) * 34)) - abs(p.x)) / 0.012); const raya = suave((0.009 - abs(p.x)) / 0.008) * suave((p.z + 0.27) / 0.05); const t = (W.torax || 0) * banda(abs(p.x) - 0.045, 0.02); return { color: mezcla(mezcla(mezcla(c.base, c.oscuro, lomo * hoja * 0.8), c.claro, lomo * raya * 0.95), c.oscuro, t * 0.55), brillo: 0.35, pelo: 0.012 + a * 0.012 - (W.hilera || 0) * 0.02 }; },
    patas: patas([[0.056, 0.182, 0.098], [0.068, 0.18, 0.056], [0.068, 0.18, 0.012], [0.056, 0.182, -0.03]], [[0.2, 0, 0.4], [0.355, 0, 0.19], [0.36, 0, -0.06], [0.235, 0, -0.36]], [[0.215, 0.2, 0.19, 0.215], [0.225, 0.21, 0.2, 0.23], 0.085], 0.0165, { pelo: 0.012, anillos: true }),
    antenas: { nombre: 'palpos', puntos: [[0.054, -0.042, 0.05], [0.078, -0.055, 0.1], [0.078, -0.1, 0.128], [0.07, -0.135, 0.122]], radios: [0.014, 0.013, 0.012, 0.015, 0.009], quietas: 0.35 },
    colores: { base: '#8c6239', oscuro: '#3d2412', claro: '#ecd3a2', pata: '#8c6239', marca: '#d4180f' }, razas: { jardin: {}, tarantula: { base: '#38261f', oscuro: '#170e0c', claro: '#7a4d34', pata: '#38261f', anillo: '#d0692a' }, viuda: { base: '#141114', oscuro: '#0a090a', claro: '#3a3238', pata: '#141114', sinPelo: true } },
  },
  mariposa: { caraOscura: true,
    largo: 0.03, cabeza: { cine: { c: [0, 0.182, 0.112], r: 0.058, e: [1.04, 1, 0.92] }, natural: { c: [0, 0.158, 0.088], r: 0.026, e: [1.1, 1, 1] } }, cuello: [0, 0.158, 0.068], ojo: { k: 0.43, az: 27, el: 12 }, iris: ['#6a4aa0', '#1c1034'], labio: '#c8565a', pelo: { densidad: 900, hilos: 5000 }, fino: 0.7,
    piezas: () => [P('torso', 'torax', [0, 0.15, 0.045], 0.036, { b: [0, 0.147, 0.0], rb: 0.032, e: [1, 1.05, 1], k: 0.02 }), P('abdomen', 'abdomen', [0, 0.145, -0.035], 0.024, { b: [0, 0.133, -0.11], rb: 0.023, k: 0.02 }), P('abdomen', 'abdomen', [0, 0.133, -0.11], 0.023, { b: [0, 0.118, -0.205], rb: 0.011, k: 0.02 })],
    abdomen: [0, 0.147, -0.02],
    pinta: (p, W, c) => { const a = W.abdomen || 0; const s = a * surco(p.z, 0.026, 0.14); const punto = (W.torax || 0) * banda(hypot(abs(p.x) - 0.026, p.y - 0.165, (p.z - 0.045) * 0.7), 0.007); return { color: mezcla(mezcla(c.oscuro, c.cuerpo, a * 0.35 + s * 0.3), c.blanco, punto), brillo: 0.25, hunde: s * 0.0015, pelo: 0.004 + (W.torax || 0) * 0.011 }; },
    patas: patas([[0.018, 0.127, 0.052], [0.02, 0.122, 0.026], [0.018, 0.122, 0.0]], [[0.068, 0, 0.115], [0.1, 0, 0.03], [0.08, 0, -0.065]], [0.078, 0.082, 0.032], 0.0052),
    antenas: { puntos: [[0.018, 0.044, 0.028], [0.045, 0.1, 0.062], [0.075, 0.155, 0.1], [0.098, 0.195, 0.128], [0.105, 0.208, 0.137]], radios: [0.0032, 0.0028, 0.0028, 0.003, 0.0075, 0.0055] },
    alas: [{ tipo: 'mariposa', cual: 'delantera', eje: [0.017, 0.168, 0.042] }, { tipo: 'mariposa', cual: 'trasera', eje: [0.017, 0.163, 0.018] }], trompa: true,
    colores: { base: '#1c1512', oscuro: '#17110f', claro: '#f7a13a', pata: '#1a1310', ala: '#e8700f', cuerpo: '#4a3426', borde: '#140d0a', blanco: '#fbf4e6' }, razas: { monarca: {}, azul: { ala: '#1467d8', claro: '#58c4ff', borde: '#070b16', cuerpo: '#31343f' }, amarilla: { ala: '#f0c20f', claro: '#fff08a', borde: '#2a2010', cuerpo: '#6a5a2a' }, blanca: { ala: '#f1ede0', claro: '#ffffff', borde: '#3a3632', cuerpo: '#6a665c' }, rosa: { ala: '#d8367e', claro: '#ff9ac2', borde: '#260a1a', cuerpo: '#4a2a3a' } },
  },
  abeja: {
    largo: 0.014, cabeza: { cine: { c: [0, 0.21, 0.158], r: 0.088, e: [1.06, 1, 0.86] }, natural: { c: [0, 0.185, 0.135], r: 0.055, e: [1.15, 1.05, 0.7] } }, cuello: [0, 0.195, 0.095], ojo: { k: 0.42, az: 27, el: 13 }, iris: ['#6a3a12', '#1f0d04'], pelo: { densidad: 620, hilos: 9000 },
    piezas: () => [P('torso', 'torax', [0, 0.196, 0.035], 0.074, { e: [1, 0.96, 1.02], k: 0.02 }), P('abdomen', 'abdomen', [0, 0.185, -0.05], 0.03, { b: [0, 0.182, -0.085], rb: 0.06, k: 0.02 }), P('abdomen', 'abdomen', [0, 0.178, -0.13], 0.08, { b: [0, 0.158, -0.245], rb: 0.042, k: 0.04 }), P('abdomen', 'aguijon', [0, 0.147, -0.285], 0.008, { b: [0, 0.142, -0.318], rb: 0.0022, k: 0.012 })],
    abdomen: [0, 0.187, -0.04],
    pinta: (p, W, c) => { const a = W.abdomen || 0; const k = (((p.z + 0.004 - (p.y - 0.17) * 0.12) / 0.05) % 1 + 1) % 1; const raya = a * suave((0.24 - abs(k - 0.5)) / 0.03); const punta = suave((-0.24 - p.z) / 0.03); return { color: (W.aguijon || 0) > 0.5 ? c.oscuro : mezcla(c.base, c.oscuro, max(raya, a * punta)), brillo: 0.3 + a * 0.42, hunde: a * surco(p.z, 0.05, 0.08) * 0.0025, pelo: (W.torax || 0) * 0.022 + a * (1 - punta) * 0.006 + (W.cabeza || 0) * 0.005 }; },
    patas: patas([[0.044, 0.142, 0.075], [0.05, 0.136, 0.03], [0.046, 0.138, -0.018]], [[0.125, 0, 0.175], [0.178, 0, 0.025], [0.15, 0, -0.145]], [[0.095, 0.1, 0.105], [0.095, 0.1, 0.115], 0.05], 0.0125, { polen: true }),
    antenas: { puntos: [[0.028, 0.055, 0.058], [0.044, 0.105, 0.085], [0.056, 0.135, 0.1], [0.07, 0.13, 0.145], [0.078, 0.108, 0.18]], radios: [0.0065, 0.006, 0.007, 0.0072, 0.0078, 0.006] },
    alas: [{ tipo: 'membrana', eje: [0.036, 0.25, 0.045], largo: 0.29, ancho: 0.105, barre: 1.15, alza: 0.1 }, { tipo: 'membrana', eje: [0.038, 0.238, 0.012], largo: 0.2, ancho: 0.075, barre: 1.08, alza: 0.02 }],
    colores: { base: '#e39a16', oscuro: '#21130a', claro: '#ffd166', pata: '#2a190e' }, razas: { miel: {}, abejorro: { base: '#f2b90a', oscuro: '#100c0a' } },
  },
  mosca: {
    largo: 0.008, cabeza: { cine: { c: [0, 0.205, 0.15], r: 0.09, e: [1.12, 0.98, 0.84] }, natural: { c: [0, 0.18, 0.13], r: 0.06, e: [1.2, 1, 0.72] } }, cuello: [0, 0.185, 0.09], ojo: { k: 0.47, az: 31, el: 14 }, iris: ['#b3261a', '#3a0705'], labio: '#8f2a2a', pelo: { densidad: 420, hilos: 3200 },
    piezas: () => [P('torso', 'torax', [0, 0.182, 0.025], 0.078, { e: [1, 0.95, 1.12], k: 0.02 }), P('abdomen', 'abdomen', [0, 0.172, -0.115], 0.085, { e: [1, 0.88, 1.18], k: 0.025 }), P('torso', 'balancin', [0.066, 0.17, -0.045], 0.004, { b: [0.098, 0.166, -0.062], rb: 0.008, par: true, central: true, k: 0.008 })],
    abdomen: [0, 0.178, -0.04],
    pinta: (p, W, c, n) => { const t = W.torax || 0; const a = W.abdomen || 0; const r = t * suave((n.y - 0.1) / 0.3) * max(banda(abs(p.x) - 0.014, 0.007), banda(abs(p.x) - 0.042, 0.008)); const s = a * surco(p.z, 0.05, 0.12); return { color: mezcla(mezcla(mezcla(c.base, c.verde, a * 0.75), c.oscuro, max(r * 0.9, s * 0.7)), c.claro, (W.balancin || 0) * 0.8), brillo: 0.55 + a * 0.4, hunde: s * 0.003, pelo: (t * 0.008 + a * 0.005) * (1 - min(1, (W.balancin || 0) * 3)) }; },
    patas: patas([[0.044, 0.13, 0.075], [0.052, 0.125, 0.025], [0.046, 0.126, -0.028]], [[0.135, 0, 0.18], [0.2, 0, 0.02], [0.165, 0, -0.16]], [[0.095, 0.105, 0.11], [0.1, 0.11, 0.12], 0.055], 0.0115, { espinas: 4 }),
    antenas: { puntos: [[0.012, 0.074, 0.046], [0.022, 0.1, 0.062], [0.032, 0.112, 0.082]], radios: [0.006, 0.0075, 0.006], quietas: 0.2 },
    alas: [{ tipo: 'membrana', eje: [0.05, 0.225, 0.01], largo: 0.3, ancho: 0.125, barre: 1.1, alza: 0.12 }], metalico: 0.25,
    colores: { base: '#5b5f66', oscuro: '#17181b', claro: '#e8dcb8', pata: '#1c1b1e', verde: '#3a4a48' }, razas: { casera: {}, verde: { base: '#1f8a4c', verde: '#22a35a', oscuro: '#0c2a18' }, azul: { base: '#2b4f9a', verde: '#2f62c0', oscuro: '#0c1830' } },
  },
  mosquito: {
    largo: 0.006, cabeza: { cine: { c: [0, 0.31, 0.105], r: 0.06, e: [1.05, 1, 0.92] }, natural: { c: [0, 0.285, 0.085], r: 0.028, e: [1, 1, 1] } }, cuello: [0, 0.3, 0.052], ojo: { k: 0.44, az: 29, el: 14 }, iris: ['#8a2430', '#2a070c'], labio: '#a83a40', fino: 0.72,
    piezas: () => [P('torso', 'torax', [0, 0.31, 0.0], 0.046, { e: [0.92, 1.05, 1.1], k: 0.02 }), P('abdomen', 'abdomen', [0, 0.3, -0.05], 0.018, { b: [0, 0.27, -0.17], rb: 0.026, k: 0.02 }), P('abdomen', 'abdomen', [0, 0.27, -0.17], 0.026, { b: [0, 0.236, -0.3], rb: 0.013, k: 0.02 })],
    abdomen: [0, 0.303, -0.035], pico: 0.2,
    pinta: (p, W, c, n) => { const a = W.abdomen || 0; const k = (((p.z + 0.01) / 0.036) % 1 + 1) % 1; const b = a * suave((0.13 - abs(k - 0.5)) / 0.04) * suave((n.y + 0.5) / 0.4); const l = (W.torax || 0) * max(banda(abs(p.x) - 0.026, 0.005), banda(p.x, 0.003)) * suave(n.y / 0.3); return { color: mezcla(c.base, c.blanco, max(b, l)), brillo: 0.5, lleno: a, pelo: 0 }; },
    patas: patas([[0.026, 0.278, 0.024], [0.028, 0.274, 0.002], [0.026, 0.276, -0.022]], [[0.25, 0, 0.23], [0.35, 0, 0.005], [0.27, 0, -0.36]], [[0.26, 0.27, 0.3], [0.25, 0.26, 0.31], 0.13], 0.0062, { anillos: true }),
    antenas: { puntos: [[0.022, 0.05, 0.022], [0.055, 0.1, 0.05], [0.092, 0.135, 0.085], [0.125, 0.145, 0.12]], radios: [0.006, 0.0032, 0.0026, 0.002], plumas: true },
    alas: [{ tipo: 'membrana', eje: [0.022, 0.348, -0.004], largo: 0.31, ancho: 0.068, barre: 1.32, alza: 0.04 }],
    colores: { base: '#2f2622', oscuro: '#15100e', claro: '#cbbba0', pata: '#231b18', blanco: '#f1ece0', anillo: '#f1ece0' }, razas: { tigre: {}, comun: { base: '#8a6a48', oscuro: '#4a3522', blanco: '#b99a72', pata: '#6a4e34', anillo: '#6a4e34' } },
  },
  gusano: {
    largo: 0.12, cadena: { n: 18, de: -0.46, a: 0.36, radio: (u) => 0.043 * (0.42 + 0.58 * suave(u * 5)) * (1 + 0.06 * suave((u - 0.6) * 9) * suave((0.8 - u) * 9)) }, onda: { largo: 0.42, sube: 0.004, zancada: 0.05 }, culebrea: 0.05, cabeza: { cine: { c: [0, 0.075, 0.42], r: 0.068, e: [1, 0.98, 1.02] }, natural: { c: [0, 0.04, 0.4], r: 0.036, e: [0.95, 0.95, 1.5] } }, ojo: { k: 0.44, az: 27, el: 11 }, iris: ['#5a3a20', '#1c0f06'], fino: 0.85,
    pinta: (p, W, c) => { const s = surco(p.z, 0.021, 0.2) * (1 - (W.cabeza || 0)); const cl = suave((p.z - 0.075) / 0.012) * suave((0.175 - p.z) / 0.012); return { color: mezcla(mezcla(mezcla(c.base, c.claro, suave((0.035 - p.y) / 0.03) * 0.5), c.anillo, cl * 0.75), c.oscuro, s * 0.34 * (1 - cl * 0.7)), brillo: 0.78, hunde: s * 0.0024 * (1 - cl), pelo: 0 }; },
    colores: { base: '#c96a5e', oscuro: '#8a3a38', claro: '#eba592', anillo: '#e58f74' }, razas: { tierra: {}, manzana: { base: '#9cc23c', oscuro: '#5f8a1e', claro: '#d6e88a', anillo: '#9cc23c' }, palido: { base: '#ead9b4', oscuro: '#b99a6a', claro: '#fbf2da', anillo: '#ead9b4' } },
  },
  oruga: {
    largo: 0.045, cadena: { n: 13, de: -0.42, a: 0.3, bola: true, alto: 0.03, radio: (u) => 0.074 * (0.72 + 0.28 * suave(u * 4)) }, onda: { largo: 0.36, sube: 0.034, zancada: 0.06 }, culebrea: 0.012, cabeza: { cine: { c: [0, 0.142, 0.37], r: 0.092, e: [1.04, 1, 0.94] }, natural: { c: [0, 0.1, 0.355], r: 0.058, e: [1, 1.05, 0.85] } }, ojo: { k: 0.42, az: 27, el: 13 }, iris: ['#5a3a20', '#1c0f06'], pelo: { densidad: 260, hilos: 7000 },
    pinta: (p, W, c, n, r) => { const k = (((p.z + 0.42) / 0.06) % 1 + 1) % 1; const cab = W.cabeza || 0; if (r === 'monarca') { const d = abs(k - 0.5); return { color: cab > 0.5 ? mezcla(c.oscuro, c.claro, banda(abs(p.x) - 0.056, 0.011)) : mezcla(c.oscuro, mezcla(c.claro, c.blanco, suave((d - 0.3) / 0.05)), suave((d - 0.1) / 0.06)), brillo: 0.6, pelo: 0 }; }
      const punto = banda(hypot(abs(p.x) - 0.05, (k - 0.5) * 0.06, max(0, 0.02 - n.y * 0.02)), 0.012) * suave((n.y + 0.1) / 0.3); const raya = banda(p.y - 0.075, 0.011) * suave((abs(n.x) - 0.5) / 0.2); return { color: mezcla(mezcla(mezcla(c.base, c.claro, raya * 0.9 + suave((0.045 - p.y) / 0.04) * 0.4), c.marca, punto * (1 - cab)), c.oscuro, (1 - cab) * surco(p.z + 0.42, 0.06, 0.09) * 0.35), brillo: 0.6, pelo: r === 'peluda' ? 0.05 * (1 - cab) * suave((p.y - 0.03) / 0.03) : 0 }; },
    antenas: { puntos: [[0.03, 0.075, 0.03], [0.045, 0.12, 0.055], [0.055, 0.145, 0.075], [0.056, 0.15, 0.08]], radios: [0.0075, 0.006, 0.007, 0.014, 0.012] },
    colores: { base: '#6fae2c', oscuro: '#2f5a14', claro: '#e2ec8a', marca: '#e8641c', pata: '#3a2a1c', blanco: '#fbf6e4' }, razas: { verde: {}, monarca: { oscuro: '#17130f', claro: '#f4c81a', base: '#f4c81a', caraOscura: true }, peluda: { base: '#8a4a1c', oscuro: '#2a140a', claro: '#e09a4a', marca: '#2a140a' } },
  },
};
