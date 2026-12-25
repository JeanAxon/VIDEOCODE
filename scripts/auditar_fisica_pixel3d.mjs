// Auditoría automática de física (cero interpenetraciones AABB) sobre los 864 frames de un proyecto pixel3d.
// Uso: node scripts/auditar_fisica_pixel3d.mjs --proyecto=glock18_pixel3d
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { abrirNavegador } from './equipo_local.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');

async function main() {
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { sinAudio: true });
  const argProy = process.argv.find((a) => a.startsWith('--proyecto='));
  const proyecto = argProy ? argProy.split('=')[1].trim() : 'glock18_pixel3d';
  const metaPath = path.join(RAIZ, 'proyectos', proyecto, 'proyecto.json');
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const fps = meta.fps ?? 30;
  const totalFrames = Math.round((meta.duracionSeg ?? 28.8) * fps);

  const servidor = await createServer({
    configFile: path.join(RAIZ, 'vite.config.mjs'),
    server: { port: 0, strictPort: false },
    logLevel: 'silent',
  });
  await servidor.listen();
  const puerto = servidor.httpServer.address().port;

  const navegador = await abrirNavegador(chromium, { gpu: true });
  const pagina = await navegador.newPage({ viewport: { width: 540, height: 960 } });
  await pagina.goto(`http://127.0.0.1:${puerto}/proyectos/${proyecto}/index.html?captura=1`, { waitUntil: 'networkidle' });
  await pagina.waitForFunction(() => window.VIDEOCODE_LISTO === true, null, { timeout: 15000 });

  const hallazgos = await pagina.evaluate(({ totalFrames, fps }) => {
    const mapa = {};
    let framesConChoque = 0;
    for (let f = 0; f < totalFrames; f++) {
      window.irAFrame(f, fps);
      const choques = window.AUDITAR_FISICA ? window.AUDITAR_FISICA() : [];
      if (choques.length > 0) {
        framesConChoque++;
        for (const c of choques) {
          if (!mapa[c.nombre]) {
            mapa[c.nombre] = { conteo: 0, maxPenetracion: 0, primerFrame: f, primerSeg: Number((f / fps).toFixed(2)) };
          }
          mapa[c.nombre].conteo++;
          if (c.penetracion > mapa[c.nombre].maxPenetracion) mapa[c.nombre].maxPenetracion = c.penetracion;
        }
      }
    }
    return { totalFrames, framesConChoque, detalle: mapa };
  }, { totalFrames, fps });

  await navegador.close();
  await servidor.close();

  console.log(JSON.stringify(hallazgos, null, 2));
  if (hallazgos.framesConChoque > 0) {
    process.exit(2);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
