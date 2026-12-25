// Portada con el título sobre un fotograma del video aprobado, y fotogramas de control de cada exporte.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const salida = 'salida/tres_cocos';
const exportes = path.join(salida, 'exportes');
const revision = path.join(exportes, 'revision');
const fuente = 'libreria/fuentes/bricolage-grotesque-800.woff2';
fs.mkdirSync(revision, { recursive: true });

const ffmpeg = (args) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(1);
};
const texto = (t, y, color) => `drawtext=fontfile=${fuente}:text='${t}':fontsize=82:fontcolor=${color}:x=(w-text_w)/2:y=${y}`;
// El panel tapa el subtítulo del fotograma y queda dentro del cuadrado central (420 a 1500).
const filtro = [
  'drawbox=x=40:y=1297:w=1000:h=198:color=0x0E2A22:t=fill',
  'drawbox=x=40:y=1297:w=1000:h=198:color=0xF2BE45:t=6',
  texto('ACEITE, LECHE', 1312, 'white'),
  texto('Y GALLETAS DE COCO', 1404, '0xF2BE45'),
].join(',');
const png = path.join(exportes, 'tres_cocos_portada.png');
ffmpeg(['-ss', '2.7', '-i', path.join(salida, 'tres_cocos.mp4'), '-frames:v', '1', '-vf', filtro, png]);
ffmpeg(['-i', png, '-q:v', '2', path.join(exportes, 'tres_cocos_portada.jpg')]);
ffmpeg(['-i', png, '-vf', 'crop=1080:1080:0:420', path.join(revision, 'portada_cuadrada.png')]);

for (const nombre of fs.readdirSync(exportes).filter((n) => n.endsWith('.mp4'))) {
  for (const [marca, seg] of [['inicio', 0.5], ['mitad', 26.3], ['final', 52.3]]) {
    ffmpeg(['-ss', String(seg), '-i', path.join(exportes, nombre), '-frames:v', '1', path.join(revision, `${nombre.slice(0, -4)}_${marca}.png`)]);
  }
}
