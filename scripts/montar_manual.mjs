// Monta el video con las fotos y clips del dueño, su voz, la música y los subtítulos. Corre en Colab, sin navegador ni agentes.
// Lo llama hacer_manual.mjs, que deja el reparto en proyectos/<id>/manual/montaje.json.
//   node scripts/montar_manual.mjs --proyecto=<id>
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { conMarca } from './marca.mjs';
import { GRUPO_CERRADO, TECHO } from './calidad_entrega.mjs';
import { fileURLToPath } from 'node:url';
import { leerJsonOpcional, RAIZ_REPO as RAIZ, resolverRutasProyecto } from './nucleo_proyectos.mjs';

const ANCHO = 1080;
const ALTO = 1920;
const RECORTE_MAX = 0.35; // si llenar el cuadro cortaría más que esto, la imagen va entera sobre su propio fondo desenfocado
const PALABRAS_SUB = 4;

function correr(cmd, args) {
  const s = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  if (s.status !== 0) throw new Error(`${cmd}: ${(s.stderr || s.error?.message || '').trim().split('\n').slice(-3).join(' ')}`);
  return s.stdout;
}

/** Medidas tal como se ven: las fotos de celular guardan el giro aparte. */
function medir(ruta, tipo) {
  const j = JSON.parse(correr('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-read_intervals', '%+#1', '-show_streams', '-show_frames', '-of', 'json', ruta]));
  const s = j.streams?.[0];
  if (!s?.width) throw new Error(`No se puede leer ${path.basename(ruta)}.`);
  const giroFoto = { 3: 'hflip,vflip,', 6: 'transpose=1,', 8: 'transpose=2,' }[Number(j.frames?.[0]?.tags?.Orientation)] || '';
  const deLado = tipo === 'foto' ? giroFoto.startsWith('transpose') : [...(s.side_data_list || []), ...(j.frames?.[0]?.side_data_list || [])].some((x) => Math.abs(Number(x.rotation)) % 180 === 90) || Number(s.tags?.rotate || 0) % 180 !== 0;
  return { ancho: deLado ? s.height : s.width, alto: deLado ? s.width : s.height, giro: tipo === 'foto' ? giroFoto : '' };
}

/** Filtro que deja un plano en 1080×1920. Las fotos llevan un acercamiento suave, alternando entrar y salir. */
export function filtroPlano({ tipo, frames }, { ancho, alto, giro }, i) {
  const proporcion = ancho / alto;
  const cuadro = ANCHO / ALTO;
  const cabe = 1 - Math.min(proporcion / cuadro, cuadro / proporcion) <= RECORTE_MAX;
  const llenar = (w, h) => `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}`;
  const e = tipo === 'foto' ? 2 : 1; // el acercamiento se calcula al doble de tamaño para que no tiemble
  const [w, h] = [ANCHO * e, ALTO * e];
  const base = cabe
    ? `[0:v]${giro}${llenar(w, h)}`
    : `[0:v]${giro}split[a][b];[a]${llenar(ANCHO / 4, ALTO / 4)},gblur=sigma=12,eq=brightness=-0.12,scale=${w}:${h}[f];[b]scale=${w}:${h}:force_original_aspect_ratio=decrease[c];[f][c]overlay=(W-w)/2:(H-h)/2`;
  const z = i % 2 ? `1.08-0.08*on/${frames}` : `1+0.08*on/${frames}`;
  const mover = tipo === 'foto' ? `,zoompan=z='${z}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=${frames}:s=${ANCHO}x${ALTO}:fps=30` : ',fps=30';
  return `${base}${mover},setsar=1,format=yuv420p[v]`;
}

const hora = (s) => { const c = Math.max(0, Math.round(s * 100)); return `${Math.floor(c / 360000)}:${String(Math.floor(c / 6000) % 60).padStart(2, '0')}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`; };

/** Subtítulos de pocas palabras, repartidos según el largo de cada una dentro de su parte. */
export function hacerSubtitulos(beats) {
  const lineas = [];
  for (const b of beats) {
    const grupos = [];
    for (const p of b.texto.split(/\s+/).filter(Boolean)) {
      const g = grupos.at(-1);
      if (!g || g.length >= PALABRAS_SUB || /[.!?…,;:]$/.test(g.at(-1))) grupos.push([p]); else g.push(p);
    }
    const textos = grupos.map((g) => g.join(' '));
    const total = textos.reduce((s, t) => s + t.length + 1, 0);
    let t = b.inicioSeg + (b.pausaPreSeg || 0);
    for (const x of textos) {
      const fin = t + (b.duracionVozSeg * (x.length + 1)) / total;
      lineas.push(`Dialogue: 0,${hora(t)},${hora(fin)},S,,0,0,0,,${x.replace(/[{}\\]/g, '')}`);
      t = fin;
    }
  }
  return `[Script Info]\nScriptType: v4.00+\nPlayResX: ${ANCHO}\nPlayResY: ${ALTO}\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: S,Liberation Sans,100,&H00FFFFFF,&H00000000,&H80000000,-1,1,8,2,2,70,70,460,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n${lineas.join('\n')}\n`;
}

async function montar(id) {
  const r = resolverRutasProyecto(id, RAIZ);
  const manual = path.join(r.carpetaProyecto, 'manual');
  const montaje = leerJsonOpcional(path.join(manual, 'montaje.json'));
  const tiempos = leerJsonOpcional(path.join(r.carpetaSalida, 'audio_tiempos.json'));
  if (!montaje?.planos?.length || !tiempos?.beats?.length) throw new Error(`Falta el reparto de imágenes: npm run manual -- --proyecto=${id} --paso=imagenes`);
  const { mezclarPro } = await import('./mezcla_pro.mjs');
  const { rutaPro } = await mezclarPro({ proyecto: id });

  const tmp = fs.mkdtempSync(path.join(r.carpetaSalida, '.montaje_'));
  try {
    montaje.planos.forEach((p, i) => {
      const ruta = path.join(manual, 'imagenes', p.archivo);
      const entrada = p.tipo === 'foto' ? ['-noautorotate', '-i', ruta] : ['-stream_loop', '-1', '-i', ruta];
      correr('ffmpeg', ['-v', 'error', '-nostdin', '-y', ...entrada, '-filter_complex', filtroPlano(p, medir(ruta, p.tipo), i), '-map', '[v]', '-frames:v', String(p.frames), '-r', '30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', path.join(tmp, `${i}.mp4`)]);
      console.log(`[montaje] ${i + 1}/${montaje.planos.length} · ${p.archivo}`);
    });
    fs.writeFileSync(path.join(tmp, 'lista.txt'), montaje.planos.map((_, i) => `file '${i}.mp4'`).join('\n'));
    fs.writeFileSync(path.join(tmp, 's.ass'), hacerSubtitulos(tiempos.beats));
    const filtro = montaje.subtitulos === false ? 'null' : `ass=${path.relative(RAIZ, path.join(tmp, 's.ass'))}`;
    const conLogo = conMarca(filtro, id); // solo la de agua, si la eligió
    const final = path.join(tmp, 'final.mp4');
    const s = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'lista.txt'), '-i', rutaPro, '-map', '0:v', '-map', '1:a', '-vf', conLogo, '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', ...TECHO, ...GRUPO_CERRADO.x264, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-t', String(tiempos.duracionTotalSeg), '-movflags', '+faststart', final], { cwd: RAIZ, encoding: 'utf8' });
    if (s.status !== 0) throw new Error(`No se pudo unir el video: ${(s.stderr || '').trim().split('\n').slice(-3).join(' ')}`);
    const dura = Number(correr('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', final]));
    if (Math.abs(dura - tiempos.duracionTotalSeg) > 0.5) throw new Error(`El video salió de ${dura.toFixed(1)} s y debía durar ${tiempos.duracionTotalSeg.toFixed(1)} s.`);
    fs.renameSync(final, path.join(r.carpetaSalida, `${path.basename(id)}.mp4`));
    console.log(`[montaje] Video de ${dura.toFixed(1)} s con ${montaje.planos.length} imágenes.`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url);
  try { await montar(process.argv.find((a) => a.startsWith('--proyecto='))?.slice(11)); } catch (e) { console.error(`[montaje] ERROR: ${e.message}`); process.exitCode = 1; }
}
