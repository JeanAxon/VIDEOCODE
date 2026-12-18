// Mezcla el audio del piloto (música + SFX del audio_tiempos.json) con FFmpeg.
// Uso: node proyectos/_pruebas/piloto_10s/mezclar_audio.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '../../..');
const ID = '_pruebas/piloto_10s';
const DIR_SALIDA = path.join(RAIZ, 'salida', ID);
const RUTA_TIEMPOS = path.join(DIR_SALIDA, 'audio_tiempos.json');
const RUTA_SALIDA = path.join(DIR_SALIDA, 'mezcla.wav');

const datos = JSON.parse(fs.readFileSync(RUTA_TIEMPOS, 'utf8'));
const duracion = Number(datos.duracionTotalSeg) || 10;
const musica = datos.musica?.archivo ? path.join(RAIZ, datos.musica.archivo) : null;
if (!musica || !fs.existsSync(musica)) throw new Error('Falta la música del piloto.');

const args = ['-y'];
const filtros = [];
let entradas = 0;

args.push('-i', musica);
filtros.push(
  `[0:a]atrim=0:${duracion},asetpts=PTS-STARTPTS,volume=${datos.musica.volumenDb ?? -18}dB,` +
    `afade=t=in:st=0:d=0.35,afade=t=out:st=${Math.max(0, duracion - 0.7).toFixed(2)}:d=0.7[m]`
);
entradas += 1;

for (const sfx of datos.sfx || []) {
  const ruta = path.join(RAIZ, sfx.ruta);
  if (!fs.existsSync(ruta)) continue;
  args.push('-i', ruta);
  const ms = Math.max(0, Math.round((Number(sfx.enSeg) || 0) * 1000));
  filtros.push(`[${entradas}:a]adelay=${ms}|${ms},volume=${sfx.volumenDb ?? -8}dB[s${entradas}]`);
  entradas += 1;
}

const mezcla = Array.from({ length: entradas }, (_, i) => (i === 0 ? '[m]' : `[s${i}]`)).join('');
filtros.push(
  `${mezcla}amix=inputs=${entradas}:duration=first:normalize=0,` +
    `loudnorm=I=-14:TP=-1.5:LRA=9,alimiter=limit=0.95[out]`
);

args.push('-filter_complex', filtros.join(';'), '-map', '[out]', '-t', String(duracion), '-ar', '48000', '-ac', '2', RUTA_SALIDA);
const r = spawnSync('ffmpeg', args, { encoding: 'utf8', windowsHide: true });
if (r.status !== 0) {
  console.error(r.stderr);
  throw new Error('FFmpeg falló al mezclar el piloto.');
}
console.log(`[piloto] mezcla -> ${path.relative(RAIZ, RUTA_SALIDA)} (${duracion}s, ${entradas - 1} SFX)`);
