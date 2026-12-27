#!/usr/bin/env node
/**
 * Descarga un video o audio de referencia (YouTube, Facebook, TikTok, Instagram, etc.)
 * usando yt-dlp directamente a Referencias/<nombre>/ con metadatos limpios
 * y actualiza el índice de referencias sin gastar tokens de agentes.
 *
 * Uso:
 *   npm run descargar:referencia -- --url="https://..." --nombre="canal_ejemplo"
 *   npm run descargar:referencia -- --url="https://..." --nombre="clip" --solo-audio
 *   npm run descargar:referencia -- --url="https://..." --nombre="clip" --calidad=720 --sin-indice
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function leerArgs(argv) {
  const args = {
    url: "",
    nombre: "",
    calidad: "1080",
    soloAudio: false,
    sinIndice: false,
    extraerAudioWav: true,
  };
  for (const a of argv) {
    if (a.startsWith("--url=")) args.url = a.slice(6).trim();
    else if (a.startsWith("--nombre=")) args.nombre = a.slice(9).trim();
    else if (a.startsWith("--calidad=")) args.calidad = a.slice(10).trim();
    else if (a === "--solo-audio") args.soloAudio = true;
    else if (a === "--sin-indice") args.sinIndice = true;
    else if (a === "--sin-wav") args.extraerAudioWav = false;
  }
  return args;
}

function sanitizarNombre(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "") || "referencia";
}

function localizarYtDlp() {
  const candidatos = [
    path.join(RAIZ, ".venv_qwen3", "bin", "yt-dlp"),
    path.join(process.env.HOME || "", ".local", "bin", "yt-dlp"),
    "yt-dlp",
  ];
  for (const bin of candidatos) {
    const res = spawnSync(bin, ["--version"], { encoding: "utf8" });
    if (res.status === 0) return bin;
  }
  return null;
}

const args = leerArgs(process.argv.slice(2));
if (!args.url) {
  console.error("Uso: npm run descargar:referencia -- --url=\"https://...\" --nombre=\"mi_ref\" [--calidad=720] [--solo-audio] [--sin-indice]");
  process.exit(1);
}

const bin = localizarYtDlp();
if (!bin) {
  console.error("[descargar:referencia] No se encontró yt-dlp. Instálalo en .venv_qwen3/bin/pip install yt-dlp.");
  process.exit(1);
}

const nombreLimpio = sanitizarNombre(args.nombre || `ref_${Date.now()}`);
const dirDestino = path.join(RAIZ, "Referencias", nombreLimpio);
fs.mkdirSync(dirDestino, { recursive: true });

const plantilla = path.join(dirDestino, "video.%(ext)s");
const flags = [
  "--no-playlist",
  "--js-runtimes", "node", // sin motor de JavaScript, YouTube responde 403
  "--write-info-json",
  "--write-thumbnail",
  "--convert-thumbnails", "jpg",
  "-o", plantilla,
];

if (args.soloAudio) {
  flags.push("-x", "--audio-format", "wav", "--audio-quality", "0");
} else {
  const h = Number.parseInt(args.calidad, 10) || 1080;
  flags.push(
    "-f", `bv*[height<=${h}][ext=mp4]+ba[ext=m4a]/b[height<=${h}][ext=mp4]/b`,
    "--merge-output-format", "mp4",
  );
}
flags.push(args.url);

console.log(`[descargar:referencia] Ejecutando yt-dlp (${bin}) -> Referencias/${nombreLimpio}/`);
const dl = spawnSync(bin, flags, { stdio: "inherit" });
if (dl.status !== 0) {
  console.error(`[descargar:referencia] yt-dlp terminó con código ${dl.status}.`);
  process.exit(dl.status || 1);
}

// Extraer pista WAV mono/estéreo lista para análisis de audio/Whisper si se descargó video
const mp4 = path.join(dirDestino, "video.mp4");
if (!args.soloAudio && args.extraerAudioWav && fs.existsSync(mp4)) {
  const wav = path.join(dirDestino, "audio.wav");
  const ff = spawnSync("ffmpeg", ["-y", "-i", mp4, "-vn", "-acodec", "pcm_s16le", "-ar", "48000", wav], { stdio: "pipe" });
  if (ff.status === 0) {
    console.log(`[descargar:referencia] Audio extraído: Referencias/${nombreLimpio}/audio.wav`);
  }
}

// Actualizar índice compacto de referencias si corresponde
if (!args.sinIndice) {
  const idx = spawnSync("npm", ["run", "referencias:indice"], { cwd: RAIZ, stdio: "inherit" });
  if (idx.status !== 0) {
    console.warn("[descargar:referencia] Aviso: referencias:indice devolvió error no fatal.");
  }
}

console.log(`[descargar:referencia] Listo en: ${dirDestino}`);
