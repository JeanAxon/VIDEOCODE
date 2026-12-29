// Genera música instrumental original con IA (MusicGen Stereo en Google Colab T4).
// Uso:
//   npm run musica:ia -- --proyecto=<id> [--salida=salida/<id>/prueba_musica_ia.wav]
//   npm run musica:ia -- --prompt="warm acoustic guitar and cello, nostalgic documentary" [--duracion=22] [--pulso=100] [--salida=salida/_muestras/ia.wav]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO, leerJsonOpcional, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { componerHistoria, mapaHistoria } from './musica_historia.mjs';

const SR = 48000;

function escribirWavEstereo(ruta, L, R) {
  const n = Math.min(L.length, R.length);
  const datos = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i += 1) {
    const l = Math.max(-1, Math.min(1, L[i]));
    const r = Math.max(-1, Math.min(1, R[i]));
    datos.writeInt16LE(Math.round(l * 32767), i * 4);
    datos.writeInt16LE(Math.round(r * 32767), i * 4 + 2);
  }
  const cab = Buffer.alloc(44);
  cab.write('RIFF', 0);
  cab.writeUInt32LE(36 + datos.length, 4);
  cab.write('WAVE', 8);
  cab.write('fmt ', 12);
  cab.writeUInt32LE(16, 16);
  cab.writeUInt16LE(1, 20);
  cab.writeUInt16LE(2, 22);
  cab.writeUInt32LE(SR, 24);
  cab.writeUInt32LE(SR * 4, 28);
  cab.writeUInt16LE(4, 32);
  cab.writeUInt16LE(16, 34);
  cab.write('data', 36);
  cab.writeUInt32LE(datos.length, 40);
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  fs.writeFileSync(ruta, Buffer.concat([cab, datos]));
}

async function main() {
  const tieneProyecto = process.argv.slice(2).some((a) => a === '--proyecto' || a.startsWith('--proyecto='));
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, tieneProyecto ? {} : { ids: ['_pruebas'] });
  let proyecto = null, prompt = null, salida = null, modelo = null, duracion = 22, pulso = 100, semilla = 17, emocion = 'curiosidad';
  for (const a of process.argv.slice(2)) {
    if (a.startsWith('--proyecto=')) proyecto = a.slice('--proyecto='.length).trim();
    if (a.startsWith('--prompt=')) prompt = a.slice('--prompt='.length).trim();
    if (a.startsWith('--salida=')) salida = a.slice('--salida='.length).trim();
    if (a.startsWith('--modelo=')) modelo = a.slice('--modelo='.length).trim();
    if (a.startsWith('--duracion=')) duracion = Math.max(5, Math.min(180, Number(a.slice('--duracion='.length)) || 22));
    if (a.startsWith('--pulso=')) pulso = Math.max(56, Math.min(150, Number(a.slice('--pulso='.length)) || 100));
    if (a.startsWith('--semilla=')) semilla = Number(a.slice('--semilla='.length)) || 17;
    if (a.startsWith('--emocion=')) emocion = a.slice('--emocion='.length).trim();
  }
  if (!proyecto && !prompt) {
    throw new Error('[musica:ia] Indica --proyecto=<id> o --prompt="descripción musical en inglés o español".');
  }

  let mapa;
  let destino;
  if (proyecto) {
    const rutas = resolverRutasProyecto(proyecto);
    const historia = leerJsonOpcional(path.join(rutas.carpetaProyecto, 'musica.json'));
    if (!historia) throw new Error(`[musica:ia] Falta proyectos/${proyecto}/musica.json (escríbelo con la skill vc-musica).`);
    const tiempos = leerJsonOpcional(path.join(rutas.carpetaSalida, 'audio_tiempos.json'));
    if (!tiempos) throw new Error(`[musica:ia] Falta salida/${proyecto}/audio_tiempos.json. Corre antes npm run audio.`);
    const cacheDir = path.join(rutas.carpetaSalida, 'cache_audio');
    mapa = mapaHistoria({
      historia: { ...historia, ...(prompt ? { prompt } : {}), ...(modelo ? { modelo_ia: modelo } : {}) },
      tiempos,
      cacheDir,
      motorForzado: 'ia',
    });
    destino = path.resolve(RAIZ_REPO, salida || `salida/${proyecto}/audio/prueba_musica_ia.wav`);
  } else {
    mapa = {
      motor: 'ia',
      prompt,
      ...(modelo ? { modelo_ia: modelo } : {}),
      total: duracion,
      final: Math.max(1, duracion - 0.7),
      pulso,
      semilla,
      cierre: 'suave',
      tramos: [{ emocion, ini: 0, suena: duracion, fin: duracion, fuerza: 1.0 }],
    };
    destino = path.resolve(RAIZ_REPO, salida || 'salida/_pruebas/audio/musica_ia.wav');
  }

  const muestras = Math.ceil(mapa.total * SR);
  const { L, R } = componerHistoria({ ...mapa, muestras });
  escribirWavEstereo(destino, L, R);
  console.log(`[musica:ia] Listo: ${path.relative(RAIZ_REPO, destino)} (${mapa.total.toFixed(1)} s)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
