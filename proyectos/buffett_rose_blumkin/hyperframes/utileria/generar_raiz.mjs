// Genera index.html (raíz HyperFrames) desde audio_tiempos.json + las
// composiciones beat_NN.html que existan en compositions/.
// Uso: node utileria/generar_raiz.mjs   (desde hyperframes/ o desde el repo)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dirUtileria = path.dirname(fileURLToPath(import.meta.url));
const dirProyectoHf = path.resolve(dirUtileria, '..');
const dirRaizRepo = path.resolve(dirProyectoHf, '..', '..', '..');
const rutaTiempos = path.join(dirRaizRepo, 'salida', 'buffett_rose_blumkin', 'audio_tiempos.json');
const dirComposiciones = path.join(dirProyectoHf, 'compositions');

const tiempos = JSON.parse(fs.readFileSync(rutaTiempos, 'utf8'));
const beatsAudio = new Map((tiempos.beats || []).map((b) => [b.id, b]));
const duracionTotal = Math.max(
  ...[...beatsAudio.values()].map((b) => (b.inicioSeg || 0) + (b.duracionSeg || 0)),
  0
);

const existentes = fs
  .readdirSync(dirComposiciones)
  .filter((f) => /^beat_\d+\.html$/.test(f))
  .sort();

const montajes = [];
for (const archivo of existentes) {
  const id = archivo.replace('.html', '');
  const t = beatsAudio.get(id);
  if (!t) {
    console.warn(`[raiz] AVISO: ${id} no está en audio_tiempos.json; se omite`);
    continue;
  }
  montajes.push(
    `    <div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${archivo}" data-start="${t.inicioSeg.toFixed(6)}" data-duration="${t.duracionSeg.toFixed(6)}" data-track-index="1" data-track-kind="graphics" data-width="720" data-height="1280"></div>`
  );
}

const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=720, height=1280, initial-scale=1.0" />
  <title>La abuela que le abrió una tienda rival a Buffett — HyperFrames</title>
  <link rel="stylesheet" href="utileria/estilos_base.css" />
  <script src="utileria/vendor/gsap.min.js"></script>
  <script src="utileria/anclas.js"></script>
  <script src="utileria/personajes.js"></script>
  <script src="utileria/escenas.js"></script>
  <script src="utileria/componentes.js"></script>
</head>
<body style="margin: 0; background: #f3a868;">
  <div
    id="root"
    data-composition-id="main"
    data-start="0"
    data-duration="${duracionTotal.toFixed(6)}"
    data-width="720"
    data-height="1280"
  >
${montajes.join('\n')}
    <audio id="audio-mezcla" class="clip" src="assets/mezcla.wav" data-start="0" data-duration="${duracionTotal.toFixed(6)}" data-track-index="2" data-volume="1"></audio>
  </div>
  <script>
    window.__timelines = window.__timelines || {};
    window.__timelines["main"] = gsap.timeline({ paused: true });
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(dirProyectoHf, 'index.html'), html, 'utf8');
console.log(`[raiz] index.html generado: ${montajes.length} beat(s) montado(s), duración total ${duracionTotal.toFixed(3)}s`);
for (const archivo of existentes) {
  const id = archivo.replace('.html', '');
  const t = beatsAudio.get(id);
  if (t) console.log(`  ${id} @ ${t.inicioSeg.toFixed(3)}s +${t.duracionSeg.toFixed(3)}s`);
}
