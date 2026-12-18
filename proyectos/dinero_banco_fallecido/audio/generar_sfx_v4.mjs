// Generador determinista de los 18 SFX v4 (§6.5) en WAV 48 000 Hz / 16 bit / estéreo.
// Ruido LCG con semillas distintas por canal (L/R decorrelacionados en barridos/ruido).
// Normalización a pico objetivo 0.70 (-3.1 dBFS, cumple ≤ -3 dBFS), fundidos 1.5 ms / 9 ms.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR_AUDIO = path.dirname(fileURLToPath(import.meta.url));
const DIR_SFX = path.join(DIR_AUDIO, 'sfx');
const SR = 48000;
const PICO_OBJETIVO = 0.70; // ≈ -3.1 dBFS

fs.mkdirSync(DIR_SFX, { recursive: true });

function crearLCG(semilla) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s / 0x100000000) * 2 - 1;
  };
}

function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Filtro paso-banda simple biquad (actualizable por muestra o bloque). */
function filtrarBanda(buf, fIni, fFin, q = 1.4) {
  const out = new Float32Array(buf.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < buf.length; i += 1) {
    const u = i / Math.max(1, buf.length - 1);
    const fc = Math.max(40, Math.min(SR * 0.45, fIni * Math.pow(fFin / Math.max(40, fIni), u)));
    const w0 = (2 * Math.PI * fc) / SR;
    const alpha = Math.sin(w0) / (2 * q);
    const b0 = alpha;
    const b2 = -alpha;
    const a0 = 1 + alpha;
    const a1 = -2 * Math.cos(w0);
    const a2 = 1 - alpha;
    const x0 = buf[i];
    const y0 = (b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x0; y2 = y1; y1 = y0;
    out[i] = y0;
  }
  return out;
}

function escribirWavEstereo(ruta, L, R) {
  const n = L.length;
  // Fundidos 1.5 ms entrada / 9 ms salida
  const fadeIn = Math.min(n, Math.round(SR * 0.0015));
  const fadeOut = Math.min(n, Math.round(SR * 0.009));
  let pico = 1e-6;
  for (let i = 0; i < n; i += 1) {
    let g = 1;
    if (i < fadeIn) g = i / fadeIn;
    if (i >= n - fadeOut) g = Math.min(g, (n - 1 - i) / fadeOut);
    L[i] *= g;
    R[i] *= g;
    pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
  }
  const escala = PICO_OBJETIVO / pico;
  const bytesDatos = n * 4;
  const buf = Buffer.alloc(44 + bytesDatos);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + bytesDatos, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(bytesDatos, 40);
  for (let i = 0; i < n; i += 1) {
    const vl = Math.max(-1, Math.min(1, L[i] * escala));
    const vr = Math.max(-1, Math.min(1, R[i] * escala));
    buf.writeInt16LE(Math.round(vl * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(vr * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(ruta, buf);
}

function crearPar(durSeg) {
  const n = Math.round(durSeg * SR);
  return { n, L: new Float32Array(n), R: new Float32Array(n) };
}

function copiarConDesfase(mono, delayMs = 0.25) {
  const d = Math.round((delayMs / 1000) * SR);
  const L = new Float32Array(mono);
  const R = new Float32Array(mono.length);
  for (let i = 0; i < mono.length; i += 1) {
    R[i] = i >= d ? mono[i - d] : 0;
  }
  return { L, R };
}

const RECETAS = {
  bomba_riser_hit() {
    const { n, L, R } = crearPar(0.40);
    const nL = new Float32Array(n);
    const nR = new Float32Array(n);
    const rngL = crearLCG(101), rngR = crearLCG(202);
    const iPico = Math.round(0.27 * SR);
    for (let i = 0; i < iPico; i += 1) {
      const env = Math.pow(i / iPico, 2.2);
      nL[i] = rngL() * env;
      nR[i] = rngR() * env;
    }
    const fL = filtrarBanda(nL, 400, 5000, 1.8);
    const fR = filtrarBanda(nR, 400, 5000, 1.8);
    let fase = 0;
    for (let i = 0; i < n; i += 1) {
      const t = i / SR;
      if (i < iPico) {
        const u = i / iPico;
        const f = 220 * Math.pow(4, u);
        fase += (2 * Math.PI * f) / SR;
        const tono = Math.sin(fase) * Math.pow(u, 2.0) * 0.22;
        L[i] = fL[i] * 0.45 + tono;
        R[i] = fR[i] * 0.45 + tono;
      } else {
        const dt = (i - iPico) / SR;
        const fHit = 70 + 120 * Math.exp(-dt / 0.04);
        fase += (2 * Math.PI * fHit) / SR;
        const sub = Math.sin(fase) * Math.exp(-dt / 0.065) * 0.9;
        const aire = (dt < 0.025 ? (1 - dt / 0.025) * 0.45 : 0);
        const snap = Math.exp(-dt / 0.008) * 0.6;
        L[i] = sub + rngL() * aire + rngL() * snap * 0.35;
        R[i] = sub + rngR() * aire + rngR() * snap * 0.35;
      }
    }
    return { L, R };
  },
  barrido_papel() {
    const { n } = crearPar(0.38);
    const rngL = crearLCG(303), rngR = crearLCG(404);
    const rL = new Float32Array(n), rR = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      const t = i / SR;
      const env = Math.sin((i / n) * Math.PI) * (0.75 + 0.25 * Math.sin(2 * Math.PI * 90 * t));
      rL[i] = rngL() * env;
      rR[i] = rngR() * env;
    }
    return { L: filtrarBanda(rL, 1200, 4000, 1.3), R: filtrarBanda(rR, 1200, 4000, 1.3) };
  },
  rasgado_ticket() {
    const { n } = crearPar(0.42);
    const rngL = crearLCG(505), rngR = crearLCG(606);
    const rL = new Float32Array(n), rR = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      const t = i / SR;
      const diente = 0.55 + 0.45 * Math.pow(Math.abs(Math.sin((Math.PI * t) / 0.018)), 3);
      const env = (1 - (i / n) * 0.4) * diente * Math.min(1, t / 0.02);
      rL[i] = rngL() * env;
      rR[i] = rngR() * env;
    }
    return { L: filtrarBanda(rL, 2200, 5800, 1.5), R: filtrarBanda(rR, 2200, 5800, 1.5) };
  },
  sello_goma() {
    const { n } = crearPar(0.30);
    const mono = new Float32Array(n);
    const rng = crearLCG(707);
    const sq = new Float32Array(n);
    let fase = 0;
    for (let i = 0; i < n; i += 1) {
      const t = i / SR;
      const dt = Math.max(0, t - 0.02);
      if (t >= 0.02) {
        const f = 60 + 35 * Math.exp(-dt / 0.03);
        fase += (2 * Math.PI * f) / SR;
        const golpe = Math.sin(fase) * Math.exp(-dt / 0.055) * 0.9;
        const madera = (Math.sin(2 * Math.PI * 310 * dt) * 0.25 + Math.sin(2 * Math.PI * 540 * dt) * 0.15) * Math.exp(-dt / 0.04);
        mono[i] = golpe + madera;
        if (dt < 0.045) sq[i] = rng() * Math.exp(-dt / 0.018);
      }
    }
    const sqF = filtrarBanda(sq, 650, 1350, 1.6);
    for (let i = 0; i < n; i += 1) mono[i] += sqF[i] * 0.5;
    return copiarConDesfase(mono, 0.25);
  },
  pagina_voltea() {
    const { n } = crearPar(0.40);
    const rngL = crearLCG(808), rngR = crearLCG(909);
    const rL = new Float32Array(n), rR = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      const u = i / n;
      const env = Math.sin(u * Math.PI) * (u > 0.72 ? 1.35 : 0.85);
      rL[i] = rngL() * env;
      rR[i] = rngR() * env;
    }
    return { L: filtrarBanda(rL, 1500, 4800, 1.4), R: filtrarBanda(rR, 1500, 4800, 1.4) };
  },
  puerta_boveda() {
    const { n } = crearPar(0.90);
    const mono = new Float32Array(n);
    let fase = 0;
    for (let i = 0; i < n; i += 1) {
      const t = i / SR;
      let v = 0;
      if (t >= 0.12) {
        const dt = t - 0.12;
        const f = 38 + 17 * Math.exp(-dt / 0.12);
        fase += (2 * Math.PI * f) / SR;
        v += Math.sin(fase) * Math.exp(-dt / 0.22) * 0.9;
        v += (Math.sin(2 * Math.PI * 140 * dt) * 0.35 + Math.sin(2 * Math.PI * 230 * dt) * 0.22 + Math.sin(2 * Math.PI * 390 * dt) * 0.14) * Math.exp(-dt / 0.32);
      }
      for (const tc of [0.52, 0.61, 0.70]) {
        if (t >= tc && t < tc + 0.04) {
          const dt = t - tc;
          v += (Math.sin(2 * Math.PI * 1180 * dt) + Math.sin(2 * Math.PI * 1820 * dt) * 0.5) * Math.exp(-dt / 0.008) * 0.35;
        }
      }
      mono[i] = v;
    }
    return copiarConDesfase(mono, 0.3);
  },
  tictac_reloj() {
    const { n, L, R } = crearPar(1.0);
    [0.0, 0.33, 0.66].forEach((tc, idx) => {
      const f1 = idx % 2 === 0 ? 2400 : 1950;
      const pan = idx % 2 === 0 ? -0.25 : 0.25;
      const gL = Math.cos(((pan + 1) * Math.PI) / 4);
      const gR = Math.sin(((pan + 1) * Math.PI) / 4);
      const i0 = Math.round(tc * SR);
      const dur = Math.round(0.025 * SR);
      for (let j = 0; j < dur && i0 + j < n; j += 1) {
        const dt = j / SR;
        const v = (Math.sin(2 * Math.PI * f1 * dt) * 0.6 + Math.sin(2 * Math.PI * 1100 * dt) * 0.4) * Math.exp(-dt / 0.0045);
        L[i0 + j] += v * gL;
        R[i0 + j] += v * gR;
      }
    });
    return { L, R };
  },
  tecla_maquina() {
    const { n } = crearPar(1.20);
    const mono = new Float32Array(n);
    const rng = crearLCG(1212);
    for (let k = 0; k < 20; k += 1) {
      const tc = k * (1.08 / 20);
      const i0 = Math.round(tc * SR);
      const gain = Math.pow(10, ((hash01(k * 17) - 0.5) * 4) / 20);
      for (let j = 0; j < Math.round(0.03 * SR) && i0 + j < n; j += 1) {
        const dt = j / SR;
        const clic = rng() * Math.exp(-dt / 0.0025) * 0.55;
        const cuerpo = Math.sin(2 * Math.PI * 180 * dt) * Math.exp(-dt / 0.009) * 0.45;
        mono[i0 + j] += (clic + cuerpo) * gain;
      }
    }
    return copiarConDesfase(mono, 0.2);
  },
  odometro_rodar() {
    const { n } = crearPar(0.70);
    const mono = new Float32Array(n);
    let tClic = 0.01;
    let k = 0;
    while (tClic < 0.66) {
      const u = tClic / 0.66;
      const rate = 40 - 31 * u;
      const i0 = Math.round(tClic * SR);
      for (let j = 0; j < Math.round(0.012 * SR) && i0 + j < n; j += 1) {
        const dt = j / SR;
        mono[i0 + j] += Math.sin(2 * Math.PI * (1400 + (k % 3) * 180) * dt) * Math.exp(-dt / 0.0025) * 0.55;
      }
      tClic += 1 / Math.max(8, rate);
      k += 1;
    }
    for (let i = 0; i < n; i += 1) {
      const t = i / SR;
      mono[i] += Math.sin(2 * Math.PI * 300 * t) * (1 - t / 0.7) * 0.14;
      if (t >= 0.67) {
        const dt = t - 0.67;
        mono[i] += Math.sin(2 * Math.PI * 620 * dt) * Math.exp(-dt / 0.009) * 0.85;
      }
    }
    return copiarConDesfase(mono, 0.2);
  },
  glitch_error() {
    const { n, L, R } = crearPar(0.28);
    const rngL = crearLCG(1414), rngR = crearLCG(1515);
    for (let i = 0; i < n; i += 1) {
      const t = i / SR;
      const f = t < 0.12 ? 1800 : 900;
      const sq = Math.sin(2 * Math.PI * f * t) >= 0 ? 0.5 : -0.5;
      const crL = Math.round((sq + rngL() * 0.45) * 8) / 8;
      const crR = Math.round((sq + rngR() * 0.45) * 8) / 8;
      const env = Math.sin((i / n) * Math.PI);
      L[i] = crL * env;
      R[i] = crR * env;
    }
    return { L, R };
  },
  hielo_crujir() {
    const { n, L, R } = crearPar(0.55);
    const rngL = crearLCG(1616), rngR = crearLCG(1717);
    [0.05, 0.13, 0.22, 0.34, 0.44].forEach((tc, idx) => {
      const i0 = Math.round(tc * SR);
      for (let j = 0; j < Math.round(0.06 * SR) && i0 + j < n; j += 1) {
        const dt = j / SR;
        const env = Math.exp(-dt / 0.01);
        const cr = (Math.sin(2 * Math.PI * (4200 + idx * 240) * dt) * 0.4 + Math.sin(2 * Math.PI * 5600 * dt) * 0.3) * Math.exp(-dt / 0.035);
        L[i0 + j] += rngL() * env * 0.5 + cr;
        R[i0 + j] += rngR() * env * 0.5 + cr;
      }
    });
    return { L: filtrarBanda(L, 3000, 6800, 1.2), R: filtrarBanda(R, 3000, 6800, 1.2) };
  },
  tachon_marcador() {
    const { n } = crearPar(0.22);
    const rngL = crearLCG(1818), rngR = crearLCG(1919);
    const rL = new Float32Array(n), rR = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      const t = i / SR;
      const mod = 0.7 + 0.3 * Math.sin(2 * Math.PI * 38 * t);
      const env = Math.sin((i / n) * Math.PI) * mod;
      rL[i] = rngL() * env;
      rR[i] = rngR() * env;
    }
    return { L: filtrarBanda(rL, 2000, 5000, 1.8), R: filtrarBanda(rR, 2000, 5000, 1.8) };
  },
  solari_flip() {
    const { n } = crearPar(0.60);
    const mono = new Float32Array(n);
    const rng = crearLCG(2020);
    for (let k = 0; k < 6; k += 1) {
      const tc = k * (1 / 12);
      const i0 = Math.round(tc * SR);
      const f = k === 5 ? 680 : 920 + (k % 2) * 90;
      for (let j = 0; j < Math.round(0.035 * SR) && i0 + j < n; j += 1) {
        const dt = j / SR;
        mono[i0 + j] += (Math.sin(2 * Math.PI * f * dt) * 0.65 + rng() * 0.35) * Math.exp(-dt / 0.006);
      }
    }
    return copiarConDesfase(mono, 0.22);
  },
  succion_boveda() {
    const { n } = crearPar(1.10);
    const rngL = crearLCG(2121), rngR = crearLCG(2222);
    const rL = new Float32Array(n), rR = new Float32Array(n);
    let fase = 0;
    for (let i = 0; i < n; i += 1) {
      const u = i / n;
      const env = Math.pow(u, 1.8);
      rL[i] = rngL() * env;
      rR[i] = rngR() * env;
    }
    const fL = filtrarBanda(rL, 3500, 220, 1.6);
    const fR = filtrarBanda(rR, 3500, 220, 1.6);
    for (let i = 0; i < n; i += 1) {
      const u = i / n;
      const f = 600 * Math.pow(90 / 600, u);
      fase += (2 * Math.PI * f) / SR;
      const tono = Math.sin(fase) * Math.pow(u, 1.7) * 0.45;
      let plop = 0;
      if (u > 0.94) {
        const dt = (i - Math.round(0.94 * n)) / SR;
        plop = Math.sin(2 * Math.PI * 130 * dt) * Math.exp(-dt / 0.015) * 0.9;
      }
      fL[i] = fL[i] * 0.65 + tono + plop;
      fR[i] = fR[i] * 0.65 + tono + plop;
    }
    return { L: fL, R: fR };
  },
  confeti_pop() {
    const { n, L, R } = crearPar(0.70);
    let fase = 0;
    for (let i = 0; i < Math.round(0.12 * SR); i += 1) {
      const t = i / SR;
      if (t >= 0.03) {
        const dt = t - 0.03;
        const f = 200 + 320 * Math.min(1, dt / 0.04);
        fase += (2 * Math.PI * f) / SR;
        const pop = Math.sin(fase) * Math.exp(-dt / 0.022) * 0.95;
        L[i] += pop;
        R[i] += pop;
      }
    }
    for (let k = 0; k < 24; k += 1) {
      const tc = 0.06 + hash01(k * 19 + 3) * 0.56;
      const freq = 3000 + hash01(k * 23 + 7) * 6000;
      const pan = (hash01(k * 31 + 11) - 0.5) * 1.4;
      const gL = Math.max(0.2, 0.7 - pan * 0.4);
      const gR = Math.max(0.2, 0.7 + pan * 0.4);
      const i0 = Math.round(tc * SR);
      for (let j = 0; j < Math.round(0.025 * SR) && i0 + j < n; j += 1) {
        const dt = j / SR;
        const v = Math.sin(2 * Math.PI * freq * dt) * Math.exp(-dt / 0.005) * 0.25;
        L[i0 + j] += v * gL;
        R[i0 + j] += v * gR;
      }
    }
    return { L, R };
  },
  moneda_cae() {
    const { n } = crearPar(0.60);
    const mono = new Float32Array(n);
    [
      { t: 0.0, g: 1.0 },
      { t: 0.19, g: 0.65 },
      { t: 0.34, g: 0.4 },
    ].forEach(({ t: tc, g }) => {
      const i0 = Math.round(tc * SR);
      for (let j = 0; j < Math.round(0.24 * SR) && i0 + j < n; j += 1) {
        const dt = j / SR;
        const env = Math.exp(-dt / 0.065) * g;
        mono[i0 + j] += (Math.sin(2 * Math.PI * 2900 * dt) * 0.5 + Math.sin(2 * Math.PI * 4100 * dt) * 0.35 + Math.sin(2 * Math.PI * 5700 * dt) * 0.2) * env;
      }
    });
    return copiarConDesfase(mono, 0.25);
  },
  whoosh_corto() {
    const { n } = crearPar(0.18);
    const rngL = crearLCG(2424), rngR = crearLCG(2525);
    const rL = new Float32Array(n), rR = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      const env = Math.sin((i / n) * Math.PI);
      rL[i] = rngL() * env;
      rR[i] = rngR() * env;
    }
    return { L: filtrarBanda(rL, 600, 4000, 1.3), R: filtrarBanda(rR, 600, 4000, 1.3) };
  },
  latido_grave() {
    const { n } = crearPar(0.50);
    const mono = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      const t = i / SR;
      const sub = Math.sin(2 * Math.PI * 50 * t) * Math.exp(-t / 0.11) * 0.9;
      const armonico = Math.sin(2 * Math.PI * 110 * t) * Math.exp(-t / 0.14) * 0.22;
      mono[i] = sub + armonico;
    }
    return { L: mono, R: new Float32Array(mono) };
  },
};

const forzar = process.argv.includes('--forzar');
let generados = 0;
for (const [nombre, fn] of Object.entries(RECETAS)) {
  const ruta = path.join(DIR_SFX, `${nombre}.wav`);
  if (!forzar && fs.existsSync(ruta)) continue;
  const { L, R } = fn();
  escribirWavEstereo(ruta, L, R);
  generados += 1;
}
console.log(`[sfx_v4] Listo: ${Object.keys(RECETAS).length} SFX en ${DIR_SFX} (generados: ${generados})`);
