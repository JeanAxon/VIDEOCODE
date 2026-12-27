// Se ejecuta en Colab: dibuja el video completo en varias páginas a la vez y le pone la mezcla.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { abrirNavegador } from '../../../scripts/equipo_local.mjs';
import { abrirProyecto, procesosDeRender } from '../../../scripts/paginas_paralelas.mjs';
import { RAIZ_REPO as RAIZ } from '../../../scripts/nucleo_proyectos.mjs';

const video = path.basename(path.resolve(import.meta.dirname, '..'));
const salida = path.join(RAIZ, 'salida', video);
const tmp = path.join(salida, 'tramos');
const inicio = Date.now();
fs.mkdirSync(tmp, { recursive: true });
const servidor = await createServer({ configFile: path.join(RAIZ, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, logLevel: 'silent' });
await servidor.listen();
const url = `http://127.0.0.1:${servidor.httpServer.address().port}/proyectos/${video}/motor/web/index.html`;
const navegador = await abrirNavegador(chromium, { gpu: true });
const abrir = () => abrirProyecto(navegador, { url, preparar: (p) => p.on('pageerror', (e) => console.log('ERR', e.message)) });
const primera = await abrir();
const total = Math.floor((await primera.evaluate(() => window.duracion)) * 30);
const partes = Math.min(4, procesosDeRender());
const paginas = [primera];
for (let i = 1; i < partes; i += 1) paginas.push(await abrir());
console.log(`${total} fotogramas en ${partes} páginas`);

await Promise.all(paginas.map(async (p, i) => {
  const desde = Math.floor((total * i) / partes);
  const hasta = Math.floor((total * (i + 1)) / partes);
  const cod = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', path.join(tmp, `${i}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = desde; f < hasta; f += 1) {
    const datos = await p.evaluate((t) => window.frame(t, 0.92), f / 30);
    if (!cod.stdin.write(Buffer.from(datos.split(',')[1], 'base64'))) await new Promise((s) => { cod.stdin.once('drain', s); });
  }
  cod.stdin.end();
  await new Promise((s) => { cod.on('close', s); });
}));

fs.writeFileSync(path.join(tmp, 'lista.txt'), paginas.map((_, i) => `file '${i}.mp4'`).join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'lista.txt'), '-i', path.join(salida, 'mezcla.wav'),
  '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(salida, `${video}.mp4`)], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
// Hojas a 2 fotogramas por segundo: así se ve el movimiento sin abrir el video.
const hojas = path.join(salida, 'hojas');
fs.rmSync(hojas, { recursive: true, force: true });
fs.mkdirSync(hojas, { recursive: true });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(salida, `${video}.mp4`), '-vf', "fps=2,scale=216:-1,drawtext=text='%{pts\\:hms}':x=4:y=4:fontsize=16:fontcolor=yellow:box=1:boxcolor=black,tile=8x4", '-q:v', '3', path.join(hojas, 'h_%d.jpg')], { stdio: 'inherit' });
console.log(`video listo en ${((Date.now() - inicio) / 1000).toFixed(0)} s`);
await navegador.close();
await servidor.close();
