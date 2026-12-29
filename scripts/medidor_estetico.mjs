#!/usr/bin/env node
// Medidor estético calibrado con referencias reales (0 tokens, determinista).
//
// Idea: las compuertas existentes miden proxies (WPM, px de rótulos, ritmo). Este medidor
// aprende, de frames de videos BUENOS (referencias/ + shorts de Stupy Doo) y MALOS
// (videos propios en salida/, todos con bajo rendimiento real), qué rasgos de composición,
// color, nitidez y movimiento separan a unos de otros. Luego puntúa un proyecto 0–100
// y explica, beat por beat, en qué se parece a los videos malos.
//
// Uso:
//   node scripts/medidor_estetico.mjs --calibrar                 (re-entrena reglas/modelo_estetico.json)
//   node scripts/medidor_estetico.mjs --proyecto=<id>            (puntúa salida/<id>/<id>.mp4)
//   node scripts/medidor_estetico.mjs --proyecto=<id> --video=<ruta.mp4>
//   node scripts/medidor_estetico.mjs --proyecto=<id> --styleframes  (alerta estética temprana sobre _ver_beats_tmp)
//   node scripts/medidor_estetico.mjs --imagenes=<carpeta|a.png,b.png>   (styleframes)
//   Flags: [--json] [--sin-guardar] [--sin-hoja]
//
// Salidas:
//   reglas/modelo_estetico.json               modelo (pesos, normalización, percentiles de referencia, umbral)
//   salida/_agente/calibracion_estetica.json  puntaje por video de calibración y validación cruzada
//   salida/<id>/auditoria_estetica.json       puntaje, peores beats y motivos
//   salida/<id>/auditoria_estetica_previa.json evaluación estética temprana sobre styleframes
//   salida/<id>/estetica_peores.png           hoja con los 6 peores segundos
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');
const RUTA_MODELO = path.join(RAIZ, 'reglas', 'modelo_estetico.json');
const RUTA_CALIBRACION = path.join(RAIZ, 'salida', '_agente', 'calibracion_estetica.json');
const DIR_CACHE = path.join(RAIZ, 'salida', '_agente', 'cache_estetica');
// Sube este número si cambias cómo se calcula algún rasgo: invalida la caché de calibración.
const VERSION_RASGOS = 1;

// Resolución de análisis: suficiente para composición, barata de calcular.
const ANCHO = 180;
const ALTO = 320;
const COLS = 6;
const FILAS = 10;
const UMBRAL_CELDA_PLANA = 0.018; // gradiente medio de luma bajo el cual una celda "no dice nada"

// Rasgos con su explicación humana según el lado en que se salen del rango de las referencias.
export const RASGOS = [
  { id: 'celdas_planas', bajo: 'cuadro saturado de detalle sin respiro', alto: 'mucha superficie vacía o lisa en el cuadro' },
  { id: 'banda_plana', bajo: 'sin zonas de descanso visual', alto: 'una franja horizontal entera muerta (nada que mirar)' },
  { id: 'inferior_plano', bajo: 'tercio inferior recargado', alto: 'el tercio inferior está vacío' },
  { id: 'superior_plano', bajo: 'tercio superior recargado', alto: 'el tercio superior está vacío' },
  { id: 'foco', bajo: 'el detalle está repartido sin un foco claro', alto: 'todo el detalle en un punto, el resto muerto' },
  { id: 'nitidez', bajo: 'bordes blandos o desenfocados', alto: 'bordes duros o con ruido' },
  { id: 'colorido', bajo: 'color apagado o lavado', alto: 'color estridente' },
  { id: 'saturacion', bajo: 'saturación baja', alto: 'saturación excesiva en zonas grandes' },
  { id: 'contraste', bajo: 'luz plana, sin contraste', alto: 'contraste de luz excesivo' },
  { id: 'rango', bajo: 'rango tonal estrecho (sin negros ni luces)', alto: 'negros y blancos puros en exceso' },
  { id: 'brillo', bajo: 'imagen demasiado oscura', alto: 'imagen demasiado clara o lavada' },
  { id: 'entropia', bajo: 'pocos tonos distintos (imagen pobre)', alto: 'degradados, velos y grano que ensucian el color (las referencias usan zonas de color limpio)' },
  { id: 'detalle', bajo: 'poco detalle o textura', alto: 'exceso de detalle fino (ruido)' },
  { id: 'altura_detalle', bajo: 'el contenido se amontona arriba', alto: 'el contenido se hunde abajo' },
  { id: 'cambio_1s', bajo: 'casi nada cambia respecto al segundo anterior', alto: 'cambios bruscos en cada segundo' },
];

export function parsearArgs(argv) {
  const r = {
    calibrar: false,
    proyecto: null,
    video: null,
    imagenes: null,
    styleframes: false,
    json: false,
    sinGuardar: false,
    sinHoja: false,
    ayuda: false,
  };
  for (const a of argv) {
    if (a === '--calibrar') r.calibrar = true;
    else if (a === '--styleframes') r.styleframes = true;
    else if (a === '--json') r.json = true;
    else if (a === '--sin-guardar') r.sinGuardar = true;
    else if (a === '--sin-hoja') r.sinHoja = true;
    else if (a === '--ayuda' || a === '-h' || a === '--help') r.ayuda = true;
    else if (a.startsWith('--proyecto=')) r.proyecto = a.slice(11).trim();
    else if (a.startsWith('--video=')) r.video = a.slice(8).trim();
    else if (a.startsWith('--imagenes=')) r.imagenes = a.slice(11).split(',').map((x) => x.trim()).filter(Boolean);
  }
  return r;
}

// ---------------------------------------------------------------------------
// Extracción de frames
// ---------------------------------------------------------------------------

export function dimensionesVideo(ruta) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', ruta], { encoding: 'utf8' });
  const [w, h] = String(r.stdout || '').trim().split(',').map(Number);
  return { ancho: w || 0, alto: h || 0 };
}

/** Devuelve frames RGB (Uint8Array ANCHO*ALTO*3) a 1 fps, recortados a 9:16 por el centro. */
export function extraerFrames(ruta, { fps = 1, imagen = false } = {}) {
  // Una imagen suelta va sin `fps`: el ffmpeg 6.1 de Colab descarta ahí su único fotograma y no se puntuaba nada.
  const filtro = `${imagen ? '' : `fps=${fps},`}scale=${ANCHO}:${ALTO}:force_original_aspect_ratio=increase,crop=${ANCHO}:${ALTO}`;
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', ruta, '-vf', filtro, ...(imagen ? ['-frames:v', '1'] : []), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {
    maxBuffer: 1024 * 1024 * 1024,
  });
  if (r.status !== 0) throw new Error(`ffmpeg falló con ${ruta}: ${String(r.stderr || '').slice(0, 300)}`);
  const tam = ANCHO * ALTO * 3;
  const buf = r.stdout;
  const frames = [];
  for (let o = 0; o + tam <= buf.length; o += tam) frames.push(buf.subarray(o, o + tam));
  return frames;
}

// ---------------------------------------------------------------------------
// Rasgos por frame
// ---------------------------------------------------------------------------

function lumaDe(rgb) {
  const n = ANCHO * ALTO;
  const y = new Float32Array(n);
  for (let i = 0; i < n; i++) y[i] = (0.2126 * rgb[i * 3] + 0.7152 * rgb[i * 3 + 1] + 0.0722 * rgb[i * 3 + 2]) / 255;
  return y;
}

function miniatura(y) {
  // 45x80 promediando bloques 4x4: base para medir cambio entre segundos.
  const w = ANCHO / 4, h = ALTO / 4;
  const m = new Float32Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      let s = 0;
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) s += y[(j * 4 + dy) * ANCHO + i * 4 + dx];
      m[j * w + i] = s / 16;
    }
  return m;
}

/** Rasgos de un frame. `anterior` = miniatura del segundo previo (o null). */
export function rasgosFrame(rgb, anterior = null) {
  const y = lumaDe(rgb);
  const n = ANCHO * ALTO;
  const cw = ANCHO / COLS, ch = ALTO / FILAS;
  const gradCelda = new Float64Array(COLS * FILAS);
  const lapCelda = new Float64Array(COLS * FILAS);
  let gradTotal = 0;
  let filaPonderada = 0;
  for (let j = 1; j < ALTO - 1; j++) {
    for (let i = 1; i < ANCHO - 1; i++) {
      const k = j * ANCHO + i;
      const gx = y[k + 1] - y[k - 1];
      const gy = y[k + ANCHO] - y[k - ANCHO];
      const g = Math.abs(gx) + Math.abs(gy);
      const lap = Math.abs(4 * y[k] - y[k - 1] - y[k + 1] - y[k - ANCHO] - y[k + ANCHO]);
      const c = Math.min(FILAS - 1, Math.floor(j / ch)) * COLS + Math.min(COLS - 1, Math.floor(i / cw));
      gradCelda[c] += g;
      lapCelda[c] += lap;
      gradTotal += g;
      filaPonderada += g * (j / ALTO);
    }
  }
  const pixCelda = cw * ch;
  for (let c = 0; c < gradCelda.length; c++) {
    gradCelda[c] /= pixCelda;
    lapCelda[c] /= pixCelda;
  }
  const plana = Array.from(gradCelda, (g) => g < UMBRAL_CELDA_PLANA);
  const celdasPlanas = plana.filter(Boolean).length / plana.length;
  let rachaMax = 0, racha = 0;
  const planasPorFila = [];
  for (let f = 0; f < FILAS; f++) {
    let cnt = 0;
    for (let c = 0; c < COLS; c++) if (plana[f * COLS + c]) cnt++;
    planasPorFila.push(cnt / COLS);
    if (cnt >= COLS - 1) { racha++; rachaMax = Math.max(rachaMax, racha); } else racha = 0;
  }
  const promedio = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  const inferiorPlano = promedio(planasPorFila.slice(7));
  const superiorPlano = promedio(planasPorFila.slice(0, 3));

  const ordenadas = Array.from(gradCelda).sort((a, b) => b - a);
  const sumaCeldas = ordenadas.reduce((s, v) => s + v, 0) || 1e-9;
  const foco = ordenadas.slice(0, 6).reduce((s, v) => s + v, 0) / sumaCeldas;

  // Nitidez: en las celdas con más detalle, cuánto laplaciano hay por unidad de gradiente
  // (bordes nítidos dan picos de segunda derivada; bordes desenfocados casi no).
  const idx = Array.from(gradCelda.keys()).sort((a, b) => gradCelda[b] - gradCelda[a]).slice(0, 12);
  const nitidez = idx.reduce((s, c) => s + lapCelda[c], 0) / (idx.reduce((s, c) => s + gradCelda[c], 0) || 1e-9);

  // Color: colorido de Hasler–Süsstrunk, saturación media, contraste, rango, brillo, entropía.
  let sRg = 0, sYb = 0, sRg2 = 0, sYb2 = 0, sSat = 0, sY = 0, sY2 = 0;
  const hist = new Float64Array(32);
  for (let i = 0; i < n; i++) {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    const rg = r - g, yb = 0.5 * (r + g) - b;
    sRg += rg; sYb += yb; sRg2 += rg * rg; sYb2 += yb * yb;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    sSat += mx === 0 ? 0 : (mx - mn) / mx;
    sY += y[i]; sY2 += y[i] * y[i];
    hist[Math.min(31, Math.floor(y[i] * 32))]++;
  }
  const mRg = sRg / n, mYb = sYb / n;
  const dRg = Math.sqrt(Math.max(0, sRg2 / n - mRg * mRg));
  const dYb = Math.sqrt(Math.max(0, sYb2 / n - mYb * mYb));
  const colorido = (Math.sqrt(dRg * dRg + dYb * dYb) + 0.3 * Math.sqrt(mRg * mRg + mYb * mYb)) / 100;
  const brillo = sY / n;
  const contraste = Math.sqrt(Math.max(0, sY2 / n - brillo * brillo));
  let acum = 0, p5 = 0, p95 = 1;
  for (let b = 0; b < 32; b++) {
    const antes = acum;
    acum += hist[b] / n;
    if (antes < 0.05 && acum >= 0.05) p5 = b / 32;
    if (antes < 0.95 && acum >= 0.95) p95 = (b + 1) / 32;
  }
  let entropia = 0;
  for (const h of hist) if (h > 0) { const p = h / n; entropia -= p * Math.log2(p); }

  const mini = miniatura(y);
  let cambio = null;
  if (anterior) {
    let d = 0;
    for (let i = 0; i < mini.length; i++) d += Math.abs(mini[i] - anterior[i]);
    cambio = d / mini.length;
  }

  return {
    mini,
    oscuro: brillo < 0.04 && contraste < 0.03, // fundido a negro: no se evalúa
    rasgos: {
      celdas_planas: celdasPlanas,
      banda_plana: rachaMax / FILAS,
      inferior_plano: inferiorPlano,
      superior_plano: superiorPlano,
      foco,
      nitidez,
      colorido,
      saturacion: sSat / n,
      contraste,
      rango: p95 - p5,
      brillo,
      entropia: entropia / 5,
      detalle: gradTotal / n,
      altura_detalle: filaPonderada / (gradTotal || 1e-9),
      cambio_1s: cambio,
    },
  };
}

/** Rasgos de todos los segundos útiles de un video. */
export function rasgosVideo(ruta) {
  const frames = extraerFrames(ruta);
  const salida = [];
  let anterior = null;
  frames.forEach((rgb, seg) => {
    const r = rasgosFrame(rgb, anterior);
    anterior = r.mini;
    if (r.oscuro || r.rasgos.cambio_1s === null) return; // el primer segundo no tiene "anterior"
    salida.push({ seg, rasgos: r.rasgos });
  });
  return salida;
}

/** Igual que rasgosVideo, con caché por ruta + tamaño + fecha (la calibración solo procesa videos nuevos). */
function rasgosVideoConCache(ruta) {
  const st = fs.statSync(ruta);
  const clave = crypto.createHash('sha1').update(`${VERSION_RASGOS}|${UMBRAL_CELDA_PLANA}|${path.relative(RAIZ, ruta)}|${st.size}|${st.mtimeMs}`).digest('hex').slice(0, 16);
  const rutaCache = path.join(DIR_CACHE, `${clave}.json`);
  if (fs.existsSync(rutaCache)) return JSON.parse(fs.readFileSync(rutaCache, 'utf8'));
  const segs = rasgosVideo(ruta);
  fs.mkdirSync(DIR_CACHE, { recursive: true });
  fs.writeFileSync(rutaCache, JSON.stringify(segs), 'utf8');
  return segs;
}

// ---------------------------------------------------------------------------
// Regresión logística (L2) — interpretable, sin dependencias
// ---------------------------------------------------------------------------

function vector(rasgos, ids) {
  return ids.map((id) => Number(rasgos[id]));
}

function entrenar(X, yv, pesosMuestra, { lambda = 0.02, iter = 3000, lr = 0.3 } = {}) {
  const d = X[0].length;
  const w = new Float64Array(d);
  let b = 0;
  const sw = pesosMuestra.reduce((s, v) => s + v, 0);
  for (let t = 0; t < iter; t++) {
    const gw = new Float64Array(d);
    let gb = 0;
    for (let i = 0; i < X.length; i++) {
      let z = b;
      for (let k = 0; k < d; k++) z += w[k] * X[i][k];
      const p = 1 / (1 + Math.exp(-z));
      const e = (p - yv[i]) * pesosMuestra[i];
      for (let k = 0; k < d; k++) gw[k] += e * X[i][k];
      gb += e;
    }
    for (let k = 0; k < d; k++) w[k] -= lr * (gw[k] / sw + lambda * w[k]);
    b -= lr * (gb / sw);
  }
  return { w: Array.from(w), b };
}

function probabilidad(modelo, z) {
  let s = modelo.b;
  for (let k = 0; k < z.length; k++) s += modelo.w[k] * z[k];
  return 1 / (1 + Math.exp(-s));
}

function normalizar(x, media, desv) {
  return x.map((v, k) => (v - media[k]) / (desv[k] || 1));
}

function percentil(lista, p) {
  if (!lista.length) return null;
  const a = [...lista].sort((x, y) => x - y);
  const i = Math.min(a.length - 1, Math.max(0, Math.round((p / 100) * (a.length - 1))));
  return a[i];
}

// ---------------------------------------------------------------------------
// Conjunto de calibración
// ---------------------------------------------------------------------------

function listarMp4(dir, profundidad = 1) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    // `.f399.mp4` y similares son pistas parciales de yt-dlp a medio fusionar.
    if (e.isFile() && e.name.toLowerCase().endsWith('.mp4') && !/\.f\d+\.mp4$/i.test(e.name)) out.push(p);
    else if (e.isDirectory() && profundidad > 0 && !e.name.startsWith('_')) out.push(...listarMp4(p, profundidad - 1));
  }
  return out;
}

// Videos que no sirven como ejemplo limpio de su clase.
const EXCLUSIONES = [
  { patron: /\[sKcQ_GAbP3Q\]/, motivo: 'compara a propósito una versión mala (IA) con la buena: mezcla ambas clases' },
];

/** Arma el manifiesto bueno/malo. Solo videos verticales (formato del canal). */
export function armarConjunto() {
  const buenos = listarMp4(path.join(RAIZ, 'referencias'), 1); // incluye Stupy_Doo_shorts
  const malos = listarMp4(path.join(RAIZ, 'salida'), 1);
  const excluidos = [];
  const filtrar = (lista, etiqueta) =>
    lista.filter((ruta) => {
      const vetado = EXCLUSIONES.find((e) => e.patron.test(ruta));
      if (vetado) {
        excluidos.push({ ruta: path.relative(RAIZ, ruta), etiqueta, motivo: vetado.motivo });
        return false;
      }
      const { ancho, alto } = dimensionesVideo(ruta);
      if (!(alto > ancho)) {
        excluidos.push({ ruta: path.relative(RAIZ, ruta), etiqueta, motivo: `no vertical (${ancho}x${alto})` });
        return false;
      }
      return true;
    });
  return { buenos: filtrar(buenos, 'bueno'), malos: filtrar(malos, 'malo'), excluidos };
}

function grupoDe(ruta) {
  // Variantes del mismo proyecto (borrador, muestras) cuentan como un solo grupo en la validación.
  const rel = path.relative(RAIZ, ruta);
  const partes = rel.split(path.sep);
  return partes[0] === 'salida' ? `salida/${partes[1]}` : rel;
}

export function calibrar({ silencioso = false } = {}) {
  const log = (...a) => { if (!silencioso) console.log(...a); };
  const { buenos, malos, excluidos } = armarConjunto();
  if (buenos.length < 5 || malos.length < 5) throw new Error(`Muy pocos videos para calibrar (buenos=${buenos.length}, malos=${malos.length}).`);
  log(`[estetica] Calibrando con ${buenos.length} buenos y ${malos.length} malos (${excluidos.length} excluidos).`);

  const ids = RASGOS.map((r) => r.id);
  const videos = [];
  for (const [lista, etiqueta] of [[buenos, 1], [malos, 0]]) {
    for (const ruta of lista) {
      const segs = rasgosVideoConCache(ruta);
      if (segs.length < 5) continue;
      videos.push({ ruta: path.relative(RAIZ, ruta), grupo: grupoDe(ruta), etiqueta, segs });
      log(`  ${etiqueta ? 'bueno' : 'malo '} ${segs.length.toString().padStart(4)} s  ${path.relative(RAIZ, ruta)}`);
    }
  }

  const construir = (subset) => {
    const filas = [];
    for (const v of subset) for (const s of v.segs) filas.push({ x: vector(s.rasgos, ids), y: v.etiqueta, v });
    const media = ids.map((_, k) => filas.reduce((a, f) => a + f.x[k], 0) / filas.length);
    const desv = ids.map((_, k) => Math.sqrt(filas.reduce((a, f) => a + (f.x[k] - media[k]) ** 2, 0) / filas.length) || 1);
    // Cada video pesa lo mismo y cada clase pesa lo mismo, sin importar duraciones.
    const nPorClase = [0, 1].map((c) => new Set(subset.filter((v) => v.etiqueta === c).map((v) => v.ruta)).size);
    const pesos = filas.map((f) => 1 / f.v.segs.length / nPorClase[f.y]);
    const m = entrenar(filas.map((f) => normalizar(f.x, media, desv)), filas.map((f) => f.y), pesos);
    return { ...m, media, desv };
  };
  const puntuarCon = (m, v) => 100 * (v.segs.reduce((a, s) => a + probabilidad(m, normalizar(vector(s.rasgos, ids), m.media, m.desv)), 0) / v.segs.length);

  // Validación cruzada agrupada (5 pliegues por proyecto/video): mide si generaliza a videos no vistos.
  const grupos = [...new Set(videos.map((v) => v.grupo))].sort();
  const pliegueDe = (g) => parseInt(crypto.createHash('sha1').update(g).digest('hex').slice(0, 6), 16) % 5;
  const puntajesCV = new Map();
  for (let f = 0; f < 5; f++) {
    const entreno = videos.filter((v) => pliegueDe(v.grupo) !== f);
    const prueba = videos.filter((v) => pliegueDe(v.grupo) === f);
    if (!prueba.length || new Set(entreno.map((v) => v.etiqueta)).size < 2) continue;
    const m = construir(entreno);
    for (const v of prueba) puntajesCV.set(v.ruta, puntuarCon(m, v));
  }
  const cvBuenos = videos.filter((v) => v.etiqueta === 1).map((v) => puntajesCV.get(v.ruta)).filter((x) => x != null);
  const cvMalos = videos.filter((v) => v.etiqueta === 0).map((v) => puntajesCV.get(v.ruta)).filter((x) => x != null);
  let pares = 0, ganados = 0;
  for (const a of cvBuenos) for (const b of cvMalos) { pares++; ganados += a > b ? 1 : a === b ? 0.5 : 0; }
  const auc = pares ? ganados / pares : null;

  const modelo = construir(videos);
  const puntajes = videos.map((v) => ({ ruta: v.ruta, etiqueta: v.etiqueta ? 'bueno' : 'malo', puntaje: +puntuarCon(modelo, v).toFixed(1), puntajeCV: puntajesCV.has(v.ruta) ? +puntajesCV.get(v.ruta).toFixed(1) : null }));

  // Umbral: el que maximiza la exactitud balanceada en validación cruzada (cada clase pesa igual).
  let umbral = 50, mejor = -1;
  for (const t of [...cvBuenos, ...cvMalos].sort((a, b) => a - b)) {
    const ba = cvBuenos.filter((x) => x >= t).length / cvBuenos.length + cvMalos.filter((x) => x < t).length / cvMalos.length;
    if (ba > mejor) { mejor = ba; umbral = t; }
  }
  umbral = +umbral.toFixed(1);
  const aciertos =
    cvBuenos.filter((x) => x >= umbral).length + cvMalos.filter((x) => x < umbral).length;

  // Percentiles de referencia (solo buenos) para explicar cada rasgo en lenguaje humano.
  const referencia = {};
  ids.forEach((id) => {
    const vals = videos.filter((v) => v.etiqueta === 1).flatMap((v) => v.segs.map((s) => s.rasgos[id]));
    referencia[id] = { p10: +percentil(vals, 10).toFixed(4), p50: +percentil(vals, 50).toFixed(4), p90: +percentil(vals, 90).toFixed(4) };
  });

  const salidaModelo = {
    version: 'modelo_estetico/1',
    generado: new Date().toISOString(),
    analisis: { ancho: ANCHO, alto: ALTO, fps: 1, celdas: [COLS, FILAS], umbralCeldaPlana: UMBRAL_CELDA_PLANA },
    rasgos: ids,
    media: modelo.media.map((v) => +v.toFixed(6)),
    desv: modelo.desv.map((v) => +v.toFixed(6)),
    pesos: modelo.w.map((v) => +v.toFixed(5)),
    sesgo: +modelo.b.toFixed(5),
    umbral,
    validacion: {
      metodo: 'validación cruzada de 5 pliegues agrupada por proyecto',
      auc: auc == null ? null : +auc.toFixed(3),
      exactitudVideos: +(aciertos / (cvBuenos.length + cvMalos.length)).toFixed(3),
      buenos: cvBuenos.length,
      malos: cvMalos.length,
    },
    referencia,
    conjunto: {
      buenos: videos.filter((v) => v.etiqueta === 1).map((v) => v.ruta),
      malos: videos.filter((v) => v.etiqueta === 0).map((v) => v.ruta),
      excluidos,
    },
  };
  fs.writeFileSync(RUTA_MODELO, `${JSON.stringify(salidaModelo, null, 2)}\n`, 'utf8');
  fs.mkdirSync(path.dirname(RUTA_CALIBRACION), { recursive: true });
  fs.writeFileSync(RUTA_CALIBRACION, `${JSON.stringify({ generado: salidaModelo.generado, validacion: salidaModelo.validacion, umbral, puntajes }, null, 2)}\n`, 'utf8');

  log(`\n[estetica] Validación cruzada: AUC ${salidaModelo.validacion.auc} · exactitud por video ${(salidaModelo.validacion.exactitudVideos * 100).toFixed(0)} % · umbral ${umbral}`);
  log('[estetica] Pesos (positivo = se parece a las referencias buenas):');
  ids
    .map((id, k) => [id, modelo.w[k]])
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .forEach(([id, w]) => log(`  ${w >= 0 ? '+' : '-'}${Math.abs(w).toFixed(2)}  ${id}`));
  log(`[estetica] Modelo guardado en ${path.relative(RAIZ, RUTA_MODELO)}`);
  return salidaModelo;
}

// ---------------------------------------------------------------------------
// Puntuación de un proyecto
// ---------------------------------------------------------------------------

export function cargarModelo() {
  if (!fs.existsSync(RUTA_MODELO)) return null;
  return JSON.parse(fs.readFileSync(RUTA_MODELO, 'utf8'));
}

function beatsDelProyecto(proyecto) {
  const ruta = path.join(RAIZ, 'salida', proyecto, 'audio_tiempos.json');
  if (!fs.existsSync(ruta)) return [];
  try {
    const a = JSON.parse(fs.readFileSync(ruta, 'utf8'));
    return (a.beats || []).map((b) => ({ id: b.id, desde: Number(b.inicioSeg), hasta: Number(b.finSeg) }));
  } catch {
    return [];
  }
}

function motivosDe(modelo, z, rasgos) {
  // Contribución de cada rasgo hacia "malo". Primero los que además se salen del rango p10–p90
  // de las referencias; si ninguno se sale, los dos que más restan (siempre hay un porqué).
  const todos = modelo.rasgos
    .map((id, k) => ({ id, aporte: modelo.pesos[k] * z[k], valor: rasgos[id], ref: modelo.referencia[id] }))
    .filter((m) => m.aporte < -0.15)
    .sort((a, b) => a.aporte - b.aporte);
  const fuera = todos.filter((m) => m.valor < m.ref.p10 || m.valor > m.ref.p90);
  const elegidos = fuera.length ? fuera.slice(0, 3) : todos.slice(0, 2);
  return elegidos.map((m) => ({
    rasgo: m.id,
    explicacion: RASGOS.find((r) => r.id === m.id)?.[m.valor < m.ref.p50 ? 'bajo' : 'alto'] || m.id,
    valor: +m.valor.toFixed(3),
    referencias: `${m.ref.p10}–${m.ref.p90}`,
  }));
}

function hojaPeores(rutaVideo, segundos, rutaPng) {
  if (!segundos.length) return false;
  const sel = segundos.map((s) => `eq(n\\,${s})`).join('+');
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', rutaVideo, '-vf', `fps=1,select='${sel}',scale=240:-2,tile=${segundos.length}x1:padding=6:color=black`, '-frames:v', '1', rutaPng]);
  return r.status === 0;
}

export function puntuarProyecto({ proyecto, video = null, guardar = true, hoja = true } = {}) {
  const modelo = cargarModelo();
  if (!modelo) throw new Error('No existe reglas/modelo_estetico.json. Ejecuta: node scripts/medidor_estetico.mjs --calibrar');
  const rutaVideo = video ? path.resolve(video) : path.join(RAIZ, 'salida', proyecto, `${proyecto}.mp4`);
  if (!fs.existsSync(rutaVideo)) throw new Error(`No existe el video ${path.relative(RAIZ, rutaVideo)}. Renderiza primero (o pasa --video=).`);

  const segs = rasgosVideo(rutaVideo).map((s) => {
    const z = normalizar(vector(s.rasgos, modelo.rasgos), modelo.media, modelo.desv);
    const p = probabilidad({ w: modelo.pesos, b: modelo.sesgo }, z);
    return { seg: s.seg, puntaje: +(100 * p).toFixed(1), motivos: motivosDe(modelo, z, s.rasgos) };
  });
  const puntaje = +(segs.reduce((a, s) => a + s.puntaje, 0) / (segs.length || 1)).toFixed(1);

  const beats = beatsDelProyecto(proyecto).map((b) => {
    const dentro = segs.filter((s) => s.seg >= b.desde && s.seg < b.hasta);
    const conteo = new Map();
    for (const s of dentro) for (const m of s.motivos) conteo.set(m.explicacion, (conteo.get(m.explicacion) || 0) + 1);
    return {
      beat: b.id,
      desde: +b.desde.toFixed(2),
      hasta: +b.hasta.toFixed(2),
      puntaje: dentro.length ? +(dentro.reduce((a, s) => a + s.puntaje, 0) / dentro.length).toFixed(1) : null,
      motivos: [...conteo.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t),
    };
  });

  const peores = [...segs].sort((a, b) => a.puntaje - b.puntaje).slice(0, 6).sort((a, b) => a.seg - b.seg);
  const informe = {
    version: 'auditoria_estetica/1',
    proyecto,
    video: path.relative(RAIZ, rutaVideo),
    generado: new Date().toISOString(),
    modelo: { generado: modelo.generado, auc: modelo.validacion.auc, umbral: modelo.umbral },
    puntaje,
    aprobado: puntaje >= modelo.umbral,
    beats,
    peoresSegundos: peores,
  };

  if (guardar && proyecto) {
    const dir = path.join(RAIZ, 'salida', proyecto);
    fs.mkdirSync(dir, { recursive: true });
    if (hoja) informe.hojaPeores = hojaPeores(rutaVideo, peores.map((s) => s.seg), path.join(dir, 'estetica_peores.png')) ? `salida/${proyecto}/estetica_peores.png` : null;
    fs.writeFileSync(path.join(dir, 'auditoria_estetica.json'), `${JSON.stringify(informe, null, 2)}\n`, 'utf8');
  }
  return informe;
}

/** Motivos de bloqueo para las compuertas (vacío si aprueba o si no hay medición aplicable). */
export function motivosEstetica(proyecto) {
  const modelo = cargarModelo();
  const rutaMp4 = path.join(RAIZ, 'salida', proyecto, `${proyecto}.mp4`);
  const rutaInf = path.join(RAIZ, 'salida', proyecto, 'auditoria_estetica.json');
  if (!modelo || !fs.existsSync(rutaMp4)) return [];
  if (!fs.existsSync(rutaInf)) return [`Falta la auditoría estética. Ejecuta: npm run auditar:estetica -- --proyecto=${proyecto}`];
  const inf = JSON.parse(fs.readFileSync(rutaInf, 'utf8'));
  if (fs.statSync(rutaMp4).mtimeMs > fs.statSync(rutaInf).mtimeMs + 1000)
    return [`La auditoría estética es anterior al último render. Ejecuta: npm run auditar:estetica -- --proyecto=${proyecto}`];
  if (inf.puntaje >= modelo.umbral) return [];
  const peores = (inf.beats || []).filter((b) => b.puntaje != null).sort((a, b) => a.puntaje - b.puntaje).slice(0, 3);
  return [
    `Estética ${inf.puntaje}/100 por debajo del umbral ${modelo.umbral} (calibrado con referencias buenas vs videos propios). ` +
      `Peores beats: ${peores.map((b) => `${b.beat} (${b.puntaje}: ${b.motivos.join('; ') || 'sin motivo dominante'})`).join(' · ')}. ` +
      `Mira salida/${proyecto}/estetica_peores.png.`,
  ];
}

/**
 * Decodifica múltiples imágenes estáticas en lotes con un solo proceso ffmpeg por lote (ANCHO×ALTO RGB24),
 * con respaldo individual automático si algún archivo del lote falla.
 */
function extraerFramesImagenesLote(rutas, tamanoLote = 24) {
  if (!Array.isArray(rutas) || rutas.length === 0) return [];
  if (rutas.length === 1) {
    const [rgb] = extraerFrames(rutas[0], { imagen: true });
    return [rgb || null];
  }
  const tam = ANCHO * ALTO * 3;
  const salida = [];
  for (let inicio = 0; inicio < rutas.length; inicio += tamanoLote) {
    const lote = rutas.slice(inicio, inicio + tamanoLote);
    if (lote.length === 1) {
      const [rgb] = extraerFrames(lote[0], { imagen: true });
      salida.push(rgb || null);
      continue;
    }
    let decodificadoEnLote = false;
    if (lote.every((ruta) => fs.existsSync(ruta))) {
      const entradas = lote.flatMap((ruta) => ['-i', ruta]);
      const ramas = lote
        .map(
          (_, i) =>
            `[${i}:v]scale=${ANCHO}:${ALTO}:force_original_aspect_ratio=increase,crop=${ANCHO}:${ALTO},format=rgb24,setsar=1[v${i}]`
        )
        .join(';');
      const union = `${lote.map((_, i) => `[v${i}]`).join('')}concat=n=${lote.length}:v=1:a=0,setpts=N/25/TB`;
      const r = spawnSync(
        'ffmpeg',
        ['-v', 'error', ...entradas, '-filter_complex', `${ramas};${union}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
        { maxBuffer: 256 * 1024 * 1024 }
      );
      if (r.status === 0 && r.stdout && r.stdout.length === lote.length * tam) {
        for (let i = 0; i < lote.length; i += 1) {
          salida.push(r.stdout.subarray(i * tam, (i + 1) * tam));
        }
        decodificadoEnLote = true;
      }
    }
    if (!decodificadoEnLote) {
      for (const ruta of lote) {
        const [rgb] = extraerFrames(ruta, { imagen: true });
        salida.push(rgb || null);
      }
    }
  }
  return salida;
}

/**
 * Puntúa imágenes sueltas (styleframes). Sin segundo anterior, `cambio_1s` se fija en la media del
 * modelo (aporte neutro): el puntaje juzga solo composición y color, nunca el movimiento.
 */
export function puntuarImagenes(rutas) {
  const modelo = cargarModelo();
  if (!modelo) throw new Error('No existe reglas/modelo_estetico.json. Ejecuta: node scripts/medidor_estetico.mjs --calibrar');
  if (!Array.isArray(rutas) || rutas.length === 0) return [];
  const kCambio = modelo.rasgos.indexOf('cambio_1s');
  const fotogramas = extraerFramesImagenesLote(rutas);
  return rutas.map((ruta, idx) => {
    const rgb = fotogramas[idx];
    if (!rgb) return { imagen: path.relative(RAIZ, ruta), puntaje: null, motivos: [] };
    const { rasgos } = rasgosFrame(rgb, null);
    rasgos.cambio_1s = modelo.media[kCambio];
    const z = normalizar(vector(rasgos, modelo.rasgos), modelo.media, modelo.desv);
    const p = probabilidad({ w: modelo.pesos, b: modelo.sesgo }, z);
    return { imagen: path.relative(RAIZ, ruta), puntaje: +(100 * p).toFixed(1), motivos: motivosDe(modelo, z, rasgos).map((m) => m.explicacion) };
  });
}

/**
 * Evaluación estética temprana sobre los styleframes de mitad de beat (`salida/<id>/_ver_beats_tmp/beat_*_50.png`)
 * antes de renderizar el MP4 completo. Informa qué beats están sucios o pobres sin bloquear por `cambio_1s`.
 */
export function puntuarStyleframesProyecto({ proyecto, guardar = true } = {}) {
  if (!proyecto) throw new Error('Indica --proyecto=<id>');
  const modelo = cargarModelo();
  if (!modelo) throw new Error('No existe reglas/modelo_estetico.json. Ejecuta: node scripts/medidor_estetico.mjs --calibrar');
  const dirProyectoSalida = path.join(RAIZ, 'salida', proyecto);
  const dirTmp = path.join(dirProyectoSalida, '_ver_beats_tmp');
  if (!fs.existsSync(dirTmp)) {
    throw new Error(`No existe ${path.relative(RAIZ, dirTmp)}. Ejecuta primero: npm run ver:beats -- --proyecto=${proyecto}`);
  }
  const archivos = fs
    .readdirSync(dirTmp)
    .filter((f) => /^beat_\d+_50\.png$/i.test(f))
    .sort((a, b) => {
      const na = Number(a.match(/^beat_(\d+)_50\.png$/i)?.[1] ?? 0);
      const nb = Number(b.match(/^beat_(\d+)_50\.png$/i)?.[1] ?? 0);
      return na - nb || a.localeCompare(b);
    });
  if (archivos.length === 0) {
    throw new Error(`No hay capturas beat_*_50.png en ${path.relative(RAIZ, dirTmp)}. Ejecuta primero: npm run ver:beats -- --proyecto=${proyecto}`);
  }
  const rutas = archivos.map((f) => path.join(dirTmp, f));
  const evaluados = puntuarImagenes(rutas);
  const beats = archivos.map((archivo, idx) => ({
    beat: archivo.replace(/_50\.png$/i, ''),
    imagen: evaluados[idx].imagen,
    puntaje: evaluados[idx].puntaje,
    motivos: evaluados[idx].motivos,
  }));
  const conPuntaje = beats.filter((b) => b.puntaje != null);
  if (conPuntaje.length === 0) throw new Error(`ffmpeg no pudo leer ninguna de las ${beats.length} capturas de ${path.relative(RAIZ, dirTmp)}.`);
  const puntaje = +(conPuntaje.reduce((acum, b) => acum + b.puntaje, 0) / conPuntaje.length).toFixed(1);
  const informe = {
    version: 'auditoria_estetica_previa/1',
    proyecto,
    generado: new Date().toISOString(),
    puntaje,
    umbral: modelo.umbral,
    aprobado: puntaje >= modelo.umbral,
    beats,
  };
  if (guardar) {
    fs.mkdirSync(dirProyectoSalida, { recursive: true });
    fs.writeFileSync(path.join(dirProyectoSalida, 'auditoria_estetica_previa.json'), `${JSON.stringify(informe, null, 2)}\n`, 'utf8');
  }
  return informe;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function principal() {
  const a = parsearArgs(process.argv.slice(2));
  if (a.ayuda || (!a.calibrar && !a.proyecto && !a.imagenes)) {
    console.log(`Medidor estético calibrado con referencias (0 tokens)

  node scripts/medidor_estetico.mjs --calibrar
  node scripts/medidor_estetico.mjs --proyecto=<id> [--video=ruta.mp4] [--json] [--sin-guardar] [--sin-hoja]
  node scripts/medidor_estetico.mjs --proyecto=<id> --styleframes [--json] [--sin-guardar]
  node scripts/medidor_estetico.mjs --imagenes=<carpeta|a.png,b.png> [--json]   (styleframes; no juzga movimiento)`);
    return;
  }
  if (a.calibrar) {
    calibrar();
    return;
  }
  if (a.styleframes) {
    if (!a.proyecto) throw new Error('Indica --proyecto=<id> junto con --styleframes.');
    const inf = puntuarStyleframesProyecto({ proyecto: a.proyecto, guardar: !a.sinGuardar });
    if (a.json) {
      console.log(JSON.stringify(inf, null, 2));
    } else {
      console.log(`[estetica:styleframes] ${a.proyecto}: ${inf.puntaje}/100 (umbral ${inf.umbral}) → ${inf.aprobado ? 'APROBADO' : 'AVISO TEMPRANO'}`);
      for (const b of inf.beats) console.log(`  ${b.beat}  ${String(b.puntaje ?? '—').padStart(5)}  ${b.motivos.join('; ')}`);
    }
    return;
  }
  if (a.imagenes) {
    const rutas = a.imagenes.flatMap((r) =>
      fs.statSync(r).isDirectory() ? fs.readdirSync(r).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort().map((f) => path.join(r, f)) : [r]
    );
    const res = puntuarImagenes(rutas);
    if (a.json) console.log(JSON.stringify(res, null, 2));
    else for (const r of res) console.log(`${String(r.puntaje).padStart(5)}  ${r.imagen}  ${r.motivos.join('; ')}`);
    return;
  }
  const inf = puntuarProyecto({ proyecto: a.proyecto, video: a.video, guardar: !a.sinGuardar, hoja: !a.sinHoja });
  if (a.json) {
    console.log(JSON.stringify(inf, null, 2));
  } else {
    console.log(`[estetica] ${a.proyecto}: ${inf.puntaje}/100 (umbral ${inf.modelo.umbral}) → ${inf.aprobado ? 'APROBADO' : 'FALLO'}`);
    for (const b of inf.beats) console.log(`  ${b.beat}  ${String(b.puntaje ?? '—').padStart(5)}  ${b.motivos.join('; ')}`);
    if (inf.hojaPeores) console.log(`  Peores segundos: ${inf.hojaPeores}`);
  }
  if (!inf.aprobado) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--calibrar')) (await import('./equipo_local.mjs')).exigirPermisoLocal('calibrar la estética con todas las referencias');
  else await (await import('./en_colab.mjs')).pasarAColab(import.meta.url);
  try {
    principal();
  } catch (e) {
    console.error(`[estetica] ERROR: ${e.message}`);
    process.exitCode = 1;
  }
}
