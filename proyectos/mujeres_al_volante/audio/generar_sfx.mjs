// Efectos propios de este video (0 tokens, sin red): los dibuja con matemáticas recorta tomas CC0 y de dominio público del banco,
// o prepara las grabaciones CC0 de audio/fuentes/.
// Uso: node proyectos/mujeres_al_volante/audio/generar_sfx.mjs  ->  escribe audio/sfx/*.wav (48 kHz, mono)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '../../..');
const SR = 48000, PI2 = Math.PI * 2;
let semilla = 7;
const azar = () => { semilla = (semilla * 1664525 + 1013904223) >>> 0; return semilla / 4294967296; };
const ruido = () => azar() * 2 - 1;
const lienzo = (seg) => new Float32Array(Math.round(seg * SR));
const tramo = (t, a, b, sube = 0.03, baja = 0.03) => Math.max(0, Math.min(1, (t - a) / sube, (b - t) / baja));

/** Golpe de un cuerpo que resuena: parciales [Hz, fuerza, caída en s] y un chasquido inicial. */
function golpe(x, t0, parciales, { fuerza = 1, clic = 0.3, clicSeg = 0.003 } = {}) {
  const fases = parciales.map(() => azar() * PI2), i0 = Math.round(t0 * SR);
  for (let i = i0; i < x.length; i += 1) {
    const t = (i - i0) / SR;
    let s = clic * ruido() * Math.exp(-t / clicSeg);
    parciales.forEach(([f, a, d], k) => { s += a * Math.sin(PI2 * f * t + fases[k]) * Math.exp(-t / d); });
    x[i] += s * fuerza * Math.min(1, t / 0.0004);
  }
  return x;
}
/** Ruido filtrado entre dos frecuencias, con volumen `env(t)`. */
function soplo(x, bajo, alto, env) {
  let a = 0, b = 0;
  for (let i = 0; i < x.length; i += 1) {
    const t = i / SR, n = ruido();
    a += (1 - Math.exp((-PI2 * alto) / SR)) * (n - a); b += (1 - Math.exp((-PI2 * bajo) / SR)) * (a - b);
    x[i] += (a - b) * env(t);
  }
  return x;
}
const VIDRIO = (e = 1) => [[1870 * e, 0.5, 0.16], [2790 * e, 1, 0.22], [4630 * e, 0.6, 0.13], [6710 * e, 0.35, 0.08], [8900 * e, 0.2, 0.05]];
const TAPA = (e = 1) => [[3300 * e, 0.8, 0.022], [5150 * e, 1, 0.028], [7600 * e, 0.6, 0.016], [1450 * e, 0.35, 0.012]];
const tapa = (x, t, fuerza = 1) => golpe(x, t, TAPA(0.88 + azar() * 0.26), { fuerza, clic: 0.5, clicSeg: 0.0015 });
const carpeta = (x, t, fuerza = 1) => { golpe(x, t, [[165, 1, 0.045], [310, 0.7, 0.03], [720, 0.35, 0.015]], { fuerza, clic: 0.9, clicSeg: 0.012 }); };
const curva = (t, pts) => { // línea por tramos [t, valor]
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i += 1) if (t < pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (t - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0]);
  return pts.at(-1)[1];
};

const SFX = {
  brindis_vidrio: () => { const x = lienzo(0.8); golpe(x, 0, VIDRIO(1), { clic: 0.5 }); return golpe(x, 0.028, VIDRIO(1.13), { fuerza: 0.6 }); },
  brindis_fiesta: () => { const x = lienzo(0.7); [[0, 0.9, 1], [0.035, 1.17, 0.7], [0.08, 1.04, 0.5]].forEach(([t, e, f]) => golpe(x, t, VIDRIO(e).map(([a, b, d]) => [a, b, d * 0.7]), { fuerza: f })); return x; },
  botella_cofre: () => { const x = lienzo(0.55); golpe(x, 0, [[215, 1, 0.09], [342, 0.8, 0.07], [560, 0.6, 0.05], [1130, 0.3, 0.03]], { clic: 0.5 }); return golpe(x, 0.002, VIDRIO(0.86).map(([a, b, d]) => [a, b, d * 0.3]), { fuerza: 0.6, clic: 0 }); },
  tapa_clava: () => { const x = lienzo(0.4); tapa(x, 0, 1); return golpe(x, 0, [[240, 1, 0.06], [410, 0.8, 0.05], [690, 0.4, 0.03]], { fuerza: 0.8, clic: 0.2 }); },
  tapas_siete: () => { const x = lienzo(1.05); for (let i = 0; i < 7; i += 1) tapa(x, i * 0.145, 0.7 + i * 0.05); return x; },
  tapas_tres: () => { const x = lienzo(0.62); for (let i = 0; i < 3; i += 1) tapa(x, i * 0.23, 0.9); return x; },
  tapas_cuelgan_tres: () => { const x = lienzo(0.8); [0, 0.3, 0.6].forEach((t) => { tapa(x, t, 1); tapa(x, t + 0.055, 0.4); }); return x; },
  tapas_cuelgan_dos: () => { const x = lienzo(0.5); [0, 0.32].forEach((t) => { tapa(x, t, 1); tapa(x, t + 0.05, 0.4); }); return x; },
  tapas_barrido: () => { const x = lienzo(0.6); soplo(x, 900, 3800, (t) => 1.1 * tramo(t, 0, 0.38, 0.06, 0.2)); for (let i = 0; i < 16; i += 1) tapa(x, 0.05 + azar() * 0.42, 0.35 + azar() * 0.5); return x; },
  tapas_ruedan: () => { const x = lienzo(1.35); let t = 0; while (t < 0.95) { tapa(x, t, 0.12 + 0.2 * azar()); t += 0.018 + 0.026 * azar(); } [0.62, 0.78, 0.9, 0.98, 1.04, 1.08, 1.11, 1.13].forEach((s, i) => tapa(x, s, 0.9 - i * 0.09)); return x; },
  rocio_dedo: () => { const x = lienzo(1.35); for (const [a, b] of [[0, 0.40], [0.72, 1.26]]) soplo(x, 1400, 4200, (t) => tramo(t, a, b, 0.05, 0.08) * (0.7 + 0.3 * Math.sin(PI2 * 31 * t))); return x; },
  carpetas_siete: () => { const x = lienzo(2.7); for (let i = 0; i < 6; i += 1) carpeta(x, i * 0.23, 0.75 + 0.2 * azar()); carpeta(x, 2.25, 1); return golpe(x, 2.25, [[1250, 0.6, 0.02], [2300, 0.6, 0.016], [3900, 0.4, 0.01]], { clic: 1, clicSeg: 0.01 }); },
  pasos_tres: () => { const x = lienzo(0.85); [0, 0.3, 0.6].forEach((t, i) => { golpe(x, t, [[190, 1, 0.03], [430, 0.7, 0.02], [1150, 0.5, 0.01]], { fuerza: 0.8 + 0.1 * i, clic: 0.6, clicSeg: 0.006 }); golpe(x, t + 0.07, [[620, 0.5, 0.012], [1700, 0.4, 0.008]], { fuerza: 0.5, clic: 0.6, clicSeg: 0.01 }); }); return x; },
  asiento_riel: () => { const x = lienzo(0.55); soplo(x, 300, 1800, (t) => 0.8 * tramo(t, 0, 0.24, 0.02, 0.02)); for (let t = 0; t < 0.22; t += 0.03) golpe(x, t, [[940, 0.5, 0.008], [2100, 0.4, 0.006]], { fuerza: 0.5 }); return golpe(x, 0.24, [[260, 1, 0.05], [610, 0.8, 0.035], [1480, 0.5, 0.02]], { clic: 0.6 }); },
  viento_llaves: () => { const x = lienzo(2.0); return soplo(x, 350, 1500, (t) => curva(t, [[0, 0], [0.4, 0.5], [1.2, 0.5], [1.5, 0.55], [2, 0]])); },
  teclas_mensaje: () => { const x = lienzo(0.84); for (let i = 0; i < 8; i += 1) golpe(x, i * 0.105, [[1750 + 90 * (i % 3), 1, 0.009], [3400, 0.5, 0.006]], { fuerza: 0.8 + 0.2 * azar(), clic: 0.4, clicSeg: 0.002 }); return x; },
  linea_carril: () => { const x = lienzo(0.4); [0, 0.13].forEach((t, i) => golpe(x, t, [[130, 1, 0.05], [290, 0.8, 0.04], [520, 0.5, 0.025]], { fuerza: 1 - i * 0.25, clic: 0.4, clicSeg: 0.008 })); return x; },
  celular_apoya: () => golpe(lienzo(0.22), 0, [[420, 0.5, 0.03], [980, 1, 0.022], [2350, 0.8, 0.014], [4100, 0.4, 0.008]], { clic: 0.5 }),
  luz_enciende: () => { const x = lienzo(0.2); golpe(x, 0, [[1350, 0.7, 0.012], [2900, 1, 0.012], [5200, 0.6, 0.008]], { clic: 0.6 }); return golpe(x, 0.045, [[1100, 0.5, 0.012], [2500, 0.6, 0.01]], { fuerza: 0.6 }); },
  celular_desliza: () => soplo(lienzo(0.5), 700, 2600, (t) => tramo(t, 0, 0.47, 0.06, 0.2)),
  // Los tres siguientes reemplazan tomas CC BY del banco. Van al final: la semilla de cada efecto depende de su lugar en la lista.
  guantera_abre: () => { const x = lienzo(0.35); // pestillo de plástico que suelta (dos chasquidos), roce de la bisagra y tapa que baja con golpe sordo
    golpe(x, 0, [[780, 0.7, 0.009], [1640, 1, 0.007], [2900, 0.6, 0.005]], { fuerza: 0.75, clic: 0.5, clicSeg: 0.002 });
    golpe(x, 0.027, [[610, 0.8, 0.012], [1310, 0.8, 0.008], [2350, 0.4, 0.005]], { fuerza: 0.6, clic: 0.4, clicSeg: 0.003 });
    soplo(x, 300, 1600, (t) => 0.35 * tramo(t, 0.035, 0.15, 0.03, 0.03));
    golpe(x, 0.14, [[138, 0.35, 0.04], [262, 0.9, 0.034], [430, 1, 0.026], [790, 0.5, 0.014]], { fuerza: 0.8, clic: 0.5, clicSeg: 0.007 });
    return golpe(x, 0.205, [[236, 1, 0.025], [450, 0.6, 0.016]], { fuerza: 0.22, clic: 0.3, clicSeg: 0.005 }); },
  toque_enviar: () => golpe(lienzo(0.14), 0, [[310, 0.7, 0.016], [690, 1, 0.012], [1480, 0.5, 0.007], [2600, 0.2, 0.004]], { clic: 0.35, clicSeg: 0.0025 }), // yema del dedo en el vidrio
  llaves_mesa: () => { const x = lienzo(0.5); // choques finos: parciales sin relación armónica, distintos en cada choque y muy cortos, para que no suene a campana
    [[0, 1], [0.017, 0.6], [0.049, 0.45], [0.082, 0.3], [0.131, 0.5], [0.146, 0.35], [0.198, 0.75], [0.213, 0.9], [0.241, 0.5], [0.287, 0.6], [0.301, 0.4], [0.352, 0.3], [0.409, 0.18]].forEach(([t, f]) => {
      const e = 0.82 + azar() * 0.4;
      golpe(x, t, [2870, 4130, 5390, 6980, 8240, 10100].map((hz) => [hz * e * (0.95 + azar() * 0.1), 0.3 + azar() * 0.7, 0.006 + azar() * 0.016]), { fuerza: f, clic: 0.6, clicSeg: 0.0015 }); });
    [[0, 0.8], [0.213, 0.6], [0.301, 0.3]].forEach(([t, f]) => golpe(x, t, [[340, 1, 0.022], [720, 0.7, 0.013], [1260, 0.3, 0.008]], { fuerza: f, clic: 0 })); // la madera de la mesa
    return soplo(x, 1800, 6000, (t) => 0.22 * tramo(t, 0.01, 0.42, 0.03, 0.2)); }, // roce al girar
  vibra_pulso: () => { const x = lienzo(0.43), arm = [0.55, 0.8, 1, 0.75, 0.5, 0.3, 0.18, 0.1].map((a) => [a, azar() * PI2]); let fase = 0; // motor de celular: arranca, se sostiene con leve temblor y se frena
    const env = (t) => tramo(t, 0, 0.42, 0.012, 0.07);
    for (let i = 0; i < x.length; i += 1) { const t = i / SR;
      fase += (PI2 * curva(t, [[0, 135], [0.04, 168], [0.35, 168], [0.43, 145]]) * (1 + 0.012 * Math.sin(PI2 * 11 * t))) / SR;
      let v = 0; arm.forEach(([a, p], k) => { v += a * Math.sin((k + 1) * fase + p); });
      x[i] = 0.4 * v * env(t) * (1 + 0.15 * Math.sin(PI2 * 23 * t)); }
    for (let t = 0.004; t < 0.38; t += (1 / 168) * (azar() < 0.25 ? 2 : 1)) golpe(x, t, [[920, 0.6, 0.003], [1850, 1, 0.002], [3100, 0.5, 0.0015]], { fuerza: (0.25 + 0.3 * azar()) * env(t), clic: 0.4, clicSeg: 0.001 }); // traqueteo contra el plástico
    return x; },
};

/** Recortes de tomas del banco: [archivo, desde, hasta]. Todas CC0, dominio público o sintetizadas por el proyecto. */
const RECORTES = {
  llaves_corta_1: ['banco_ampliado/llaves_tintinear_03', 0, 0.27],
  llaves_corta_2: ['banco_ampliado/llaves_tintinear_03', 1.13, 1.42],
  llaves_corta_3: ['banco_ampliado/llaves_tintinear_03', 1.42, 1.75],
  llaves_corta_4: ['banco_ampliado/llaves_tintinear_03', 0.73, 1.03],
  motor_arranca: ['banco_ampliado/auto_arrancar_01', 0, 1.5],
};

/** Grabaciones reales de `fuentes/` (Freesound, CC0; autores en `sonidos.json`). */
function grabacion(archivo, filtro) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(AQUI, 'fuentes', archivo), '-af', filtro, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1e9 });
  if (r.status !== 0) throw new Error(r.stderr.toString());
  return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + (r.stdout.length & ~3)));
}
/** Recorre la grabación del motor más rápido o más lento (`marcha(t)`): sube y baja de vueltas sin cortes. */
function conMarcha(origen, desdeSeg, seg, marcha, vol) {
  const x = lienzo(seg); let pos = desdeSeg * SR;
  for (let i = 0; i < x.length; i += 1) {
    const t = i / SR, k = Math.floor(pos), f = pos - k;
    x[i] = (origen[k] * (1 - f) + origen[k + 1] * f) * vol(t); pos += marcha(t);
  }
  return x;
}
// Al altavoz de un teléfono no le llegan los graves: se recortan y se realza el cuerpo del motor.
const MOTOR = 'highpass=f=100:poles=2,equalizer=f=420:t=q:w=0.7:g=11,lowpass=f=2600';
const REALES = {
  motor_maniobra: () => conMarcha(grabacion('motor_cabina_877217.mp3', MOTOR), 27, 8.233, // beat 03: ella entra y sale (0.92 a 3.40); después, los dos carros
    (t) => curva(t, [[0.9, 0.8], [1.1, 1.2], [1.38, 0.85], [1.5, 1.25], [1.8, 0.85], [1.95, 1.3], [2.5, 0.85], [3.4, 0.8], [3.5, 1.05], [5.5, 1], [6.36, 0.75], [6.6, 1.1], [7.3, 1.05], [7.7, 0.75]]),
    (t) => tramo(t, 0.92, 3.42, 0.06, 0.08) + 0.6 * tramo(t, 3.40, 7.80, 0.1, 0.3) * curva(t, [[5.1, 1], [5.3, 0.4], [5.75, 0.4], [6, 1]])),
  motor_viaje: () => { const B12 = 6.5667, B13 = 13.1; // una sola toma del beat 11 al 13: no hay costura entre beats
    return conMarcha(grabacion('motor_cabina_877217.mp3', MOTOR), 25.5, 21.1667,
      (t) => curva(t, [[3.9, 0.8], [5.2, 1], [B12 + 3.2, 1], [B12 + 3.4, 0.75], [B13 - 0.1, 0.75], [B13 + 0.1, 1], [B13 + 3.88, 1], [B13 + 4.4, 0.72], [B13 + 8, 0.72]]),
      (t) => curva(t, [[3.7, 0], [4.5, 1], [B12 + 3.2, 1], [B12 + 3.4, 0.5], [B13 - 0.1, 0.5], [B13 + 0.1, 1], [B13 + 3.88, 1], [B13 + 4.45, 0.45], [B13 + 7.1, 0.45], [B13 + 7.7, 0]])); },
  frenazo_llantas: () => { const x = grabacion('llantas_233558.mp3', 'adeclip,highpass=f=250').slice(Math.round(0.06 * SR), Math.round(0.84 * SR)); return x.map((v, i) => v * tramo(i / SR, 0, 0.78, 0.015, 0.3)); },
  guantera_cierra: () => { const x = grabacion('guantera_629319.mp3', 'highpass=f=70').slice(Math.round(0.60 * SR), Math.round(1.05 * SR)); return x.map((v, i) => v * tramo(i / SR, 0, 0.45, 0.004, 0.12)); },
  // Un solo fondo para todo el video, en silencio salvo cuando la pareja está fuera, a la salida de la fiesta: [desde, hasta, volumen] en segundos del video.
  fiesta_lejana: () => { const x = grabacion('fiesta_lejana_240310.mp3', 'highpass=f=180:poles=2,lowpass=f=4200,afftdn=nr=8:nf=-60').slice(2.5 * SR, Math.round(117.2 * SR));
    const FUERA = [[0, 5.47, 1], [5.47, 7.60, 1.6], [7.60, 11.98, 1], [19.30, 31.04, 1], [34.70, 40.09, 1], [43.80, 47.0, 1], [53.86, 65.37, 1], [72.29, 75.85, 1], [111.53, 114.65, 1]];
    return x.map((v, i) => { const t = i / SR; let g = 0; for (const [a, b, n] of FUERA) g = Math.max(g, n * tramo(t, a - 0.06, b + 0.06, 0.12, b === 47.0 ? 0.5 : b > 114 ? 0.9 : 0.12)); return v * g; }); },
};

function guardar(nombre, x) {
  let pico = 1e-6; for (const v of x) pico = Math.max(pico, Math.abs(v));
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  const cola = Math.min(x.length, SR * 0.02);
  for (let i = 0; i < x.length; i += 1) b.writeInt16LE(Math.round((x[i] / pico) * 0.8 * Math.min(1, (x.length - 1 - i) / cola) * 32767), 44 + i * 2);
  fs.writeFileSync(path.join(AQUI, 'sfx', `${nombre}.wav`), b);
}

fs.mkdirSync(path.join(AQUI, 'sfx'), { recursive: true });
let i = 0;
for (const [nombre, hacer] of Object.entries(SFX)) { semilla = 1000 + 97 * (i += 1); guardar(nombre, hacer()); }
for (const [nombre, hacer] of Object.entries(REALES)) guardar(nombre, hacer());
for (const [nombre, [archivo, desde, hasta]] of Object.entries(RECORTES)) {
  const baja = nombre === 'motor_arranca' ? 0.7 : 0.05;
  const r = spawnSync('ffmpeg', ['-v', 'error', '-ss', String(desde), '-t', String(hasta - desde), '-i', path.join(RAIZ, 'libreria/audio/sfx', `${archivo}.wav`), '-ac', '1', '-ar', String(SR), '-af', `afade=t=in:d=0.004,afade=t=out:st=${hasta - desde - baja}:d=${baja}`, '-f', 'f32le', '-'], { maxBuffer: 1e8 });
  if (r.status !== 0) throw new Error(r.stderr.toString());
  guardar(nombre, new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + (r.stdout.length & ~3))));
}
console.log(`${Object.keys(SFX).length + Object.keys(RECORTES).length + Object.keys(REALES).length} efectos en ${path.relative(RAIZ, path.join(AQUI, 'sfx'))}`);
