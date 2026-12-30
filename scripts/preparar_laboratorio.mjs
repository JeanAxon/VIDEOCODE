// Prepara un proyecto para el motor Laboratorio 2D (estilo editorial oscuro).
// Crea index.html + proyecto.js (si faltan) y un escenas.json esqueleto con un beat por cada beat
// de guion.json (plantilla "objeto" con un celular de relleno, para que el modelo lo reemplace).
// Nunca sobrescribe un escenas.json existente.
// Uso: node scripts/preparar_laboratorio.mjs --proyecto=<id>
import fs from 'node:fs';
import path from 'node:path';
import { ponerFotografia } from './foto_automatica.mjs';
import { RAIZ_REPO as RAIZ, resolverRutasProyecto } from './nucleo_proyectos.mjs';

const arg = process.argv.find((a) => a.startsWith('--proyecto='));
if (!arg) {
  console.error('Uso: node scripts/preparar_laboratorio.mjs --proyecto=<id>');
  process.exit(1);
}
const id = arg.slice('--proyecto='.length);
const r = resolverRutasProyecto(id, RAIZ);
const dir = r.carpetaProyecto;
if (!fs.existsSync(dir)) {
  console.error(`[laboratorio] No existe ${path.relative(RAIZ, dir)}.`);
  process.exit(1);
}
const profundidad = path.relative(dir, RAIZ).split(path.sep).length;
const subir = Array(profundidad).fill('..').join('/');

const indexHtml = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=720, height=1280, initial-scale=1.0" />
    <link rel="icon" href="data:," />
    <title>VIDEOCODE — ${r.id}</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body { width: 720px; height: 1280px; overflow: hidden; background: #0C0C10; }
      #app { position: relative; width: 720px; height: 1280px; overflow: hidden; }
    </style>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./proyecto.js"></script>
  </body>
</html>
`;

const proyectoJs = `// Orquestador Laboratorio 2D: solo escenas.json + anclas (sin beats/). Generado por preparar_laboratorio.mjs.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConTiempos } from '@motor/timeline.js';
import { precargarFuentes, construirBeatsLaboratorio } from '@libreria/laboratorio2d/index.js';
import manifiesto from './proyecto.json';
import escenas from './escenas.json';
import { ANCLAS } from './utileria/anclasPalabras.js';
import tiemposAudio from '${subir}/salida/${r.id}/audio_tiempos.json';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');
  await precargarFuentes('/libreria/fuentes');
  const base = crearEscenaBase({ contenedor, colorFondo: 0x0c0c10, frustumAltura: 8.4, grosorContorno: 1.3 });
  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x0c0c10 });
  const beats = construirBeatsLaboratorio(escenas, ANCLAS);
  const tiemposReales = (typeof window !== 'undefined' && window.__VIDEOCODE_AUDIO_TIEMPOS__) || tiemposAudio;
  const beatsSincronizados = sincronizarBeatsConTiempos(beats, tiemposReales, manifiesto);
  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: tiemposReales?.fps || manifiesto.fps || 30,
    tiemposAudio: tiemposReales,
    manifiesto,
    postproceso: 'ninguno',
  });
  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  console.error('[laboratorio2d] error de inicio', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
`;

const escribirSiFalta = (archivo, contenido) => {
  const ruta = path.join(dir, archivo);
  if (fs.existsSync(ruta)) {
    console.log(`[laboratorio] ${archivo} ya existe: no se toca.`);
    return;
  }
  fs.writeFileSync(ruta, contenido);
  console.log(`[laboratorio] ${archivo} creado.`);
};

escribirSiFalta('index.html', indexHtml);
const rutaProyJs = path.join(dir, 'proyecto.js');
const foto = ponerFotografia(dir); // antes de crear proyecto.js: después el video ya cuenta como empezado
if (foto) console.log(foto);
if (fs.existsSync(rutaProyJs) && !fs.readFileSync(rutaProyJs, 'utf8').includes('construirBeatsLaboratorio')) {
  console.log('[laboratorio] proyecto.js existe y usa otro motor: no se toca (muévelo a mano si quieres migrar).');
} else {
  escribirSiFalta('proyecto.js', proyectoJs);
}

const rutaGuion = path.join(dir, 'guion.json');
const beatsGuion = fs.existsSync(rutaGuion) ? JSON.parse(fs.readFileSync(rutaGuion, 'utf8')).beats || [] : [];
const esqueleto = {
  version: 'escenas/1',
  motor: 'laboratorio2d',
  fondo: 'noche',
  beats: (beatsGuion.length ? beatsGuion : [{ id: 'beat_01' }]).map((b) => ({
    id: b.id,
    plantilla: 'objeto',
    datos: { objeto: { tipo: 'celular', texto: 'TEXTO', subtexto: '$0', acento: 'naranja' } },
  })),
};
escribirSiFalta('escenas.json', `${JSON.stringify(esqueleto, null, 2)}\n`);
console.log('[laboratorio] Siguiente: llena escenas.json con la skill vc-laboratorio2d y corre npm run pre:vuelo -- --proyecto=' + r.id);
