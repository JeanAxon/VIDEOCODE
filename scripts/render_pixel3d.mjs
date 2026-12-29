// Renderizador determinista para proyectos @libreria/pixel3d (1080x1920, 30 fps, pixel-art exacto).
// Uso: node scripts/render_pixel3d.mjs --proyecto=glock18_pixel3d [--solo-preview]
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { conMarca } from './marca.mjs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { abrirNavegador } from './equipo_local.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = { proyecto: 'glock18_pixel3d', soloPreview: false };
  for (const a of argv) {
    if (a === '--solo-preview') args.soloPreview = true;
    else if (a.startsWith('--proyecto=')) args.proyecto = a.split('=')[1].trim();
  }
  return args;
}

async function main() {
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url);
  const { proyecto, soloPreview } = parseArgs(process.argv.slice(2));
  const dirProyecto = path.join(RAIZ, 'proyectos', proyecto);
  const dirSalida = path.join(RAIZ, 'salida', proyecto);
  const metaPath = path.join(dirProyecto, 'proyecto.json');
  const meta = fs.existsSync(metaPath)
    ? JSON.parse(fs.readFileSync(metaPath, 'utf8'))
    : { duracionSeg: 28.8, fps: 30, ancho: 1080, alto: 1920 };

  const duracion = meta.duracionSeg ?? 28.8;
  const fps = meta.fps ?? 30;
  const ancho = meta.ancho ?? 1080;
  const alto = meta.alto ?? 1920;
  const totalFrames = Math.round(duracion * fps);

  fs.mkdirSync(dirSalida, { recursive: true });

  // Levantar Vite temporal
  const servidor = await createServer({
    configFile: path.join(RAIZ, 'vite.config.mjs'),
    server: { port: 0, strictPort: false },
    logLevel: 'silent',
  });
  await servidor.listen();
  const puerto = servidor.httpServer.address().port;
  const url = `http://127.0.0.1:${puerto}/proyectos/${proyecto}/index.html?captura=1`;

  const navegador = await abrirNavegador(chromium, { gpu: true });

  const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 1 });
  const pagina = await contexto.newPage();

  const errores = [];
  pagina.on('pageerror', (e) => errores.push(String(e)));
  pagina.on('console', (m) => {
    if (m.type() === 'error') errores.push(m.text());
  });

  await pagina.goto(url, { waitUntil: 'networkidle' });
  await pagina.waitForFunction(() => window.VIDEOCODE_LISTO === true, null, { timeout: 15000 });

  if (soloPreview) {
    // Capturar 12 frames clave (mosaico 4x3) para inspección visual rápida
    const dirPrev = path.join(dirSalida, '_preview_frames');
    fs.mkdirSync(dirPrev, { recursive: true });
    const muestras = [0, 1.0, 2.5, 3.6, 5.5, 7.2, 8.8, 10.6, 13.8, 16.8, 20.3, 24.0];
    for (let i = 0; i < muestras.length; i++) {
      const fr = Math.round(muestras[i] * fps);
      await pagina.evaluate(({ f, fps }) => window.irAFrame(f, fps), { f: fr, fps });
      const b64 = await pagina.evaluate(() => {
        const c = document.querySelector('canvas');
        return c.toDataURL('image/png').split(',')[1];
      });
      fs.writeFileSync(path.join(dirPrev, `m_${String(i).padStart(2, '0')}.png`), Buffer.from(b64, 'base64'));
    }

    const mosaicoPath = path.join(dirSalida, 'preview_mosaico.jpg');
    spawnSync('ffmpeg', [
      '-y', '-i', path.join(dirPrev, 'm_%02d.png'),
      '-vf', 'scale=360:640:flags=neighbor,tile=4x3',
      mosaicoPath,
    ], { stdio: 'inherit' });

    await navegador.close();
    await servidor.close();
    if (errores.length) {
      console.error('[render_pixel3d] Errores en consola:', errores);
      process.exit(1);
    }
    console.log(`[render_pixel3d] Preview mosaico generado: ${mosaicoPath}`);
    return;
  }

  // Render completo pipeando PNGs directos a FFmpeg (sin escribir 864 archivos temporales)
  const audioPath = path.join(dirSalida, 'mezcla.wav');
  const tieneAudio = fs.existsSync(audioPath);
  const mp4Path = path.join(dirSalida, `${proyecto}.mp4`);

  const ffArgs = [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'png',
    '-framerate', String(fps),
    '-i', '-',
  ];
  if (tieneAudio) {
    ffArgs.push('-i', audioPath, '-c:a', 'aac', '-b:a', '192k', '-shortest');
  }
  ffArgs.push(
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '16',
    '-vf', conMarca('scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', proyecto),
    '-colorspace', 'bt709',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    mp4Path
  );

  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (d) => { ffErr += d.toString(); });

  const t0 = Date.now();
  for (let f = 0; f < totalFrames; f++) {
    await pagina.evaluate(({ f, fps }) => window.irAFrame(f, fps), { f, fps });
    const b64 = await pagina.evaluate(() => {
      const c = document.querySelector('canvas');
      return c.toDataURL('image/png').split(',')[1];
    });
    const buf = Buffer.from(b64, 'base64');
    if (!ff.stdin.write(buf)) {
      await new Promise((res) => ff.stdin.once('drain', res));
    }
    if ((f + 1) % 120 === 0 || f === totalFrames - 1) {
      const pct = (((f + 1) / totalFrames) * 100).toFixed(1);
      const seg = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`[render_pixel3d] ${f + 1}/${totalFrames} (${pct}%) en ${seg}s`);
    }
  }
  ff.stdin.end();

  await new Promise((resolve, reject) => {
    ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`FFmpeg fallo (${code}): ${ffErr}`))));
  });

  await navegador.close();
  await servidor.close();

  if (errores.length) {
    console.error('[render_pixel3d] Errores de página:', errores);
    process.exit(1);
  }
  console.log(`[render_pixel3d] MP4 listo: ${mp4Path}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
