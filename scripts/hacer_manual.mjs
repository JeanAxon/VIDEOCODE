// Los pasos que hace el dueño (pasos.mjs). Cero agentes: él pone su texto, su voz o sus imágenes, y el programa hace el resto.
//
//   npm run manual -- --proyecto=<id> --paso=guion         ventana para escribir o pegar el texto (una línea en blanco separa las partes)
//   npm run manual -- --proyecto=<id> --paso=voz           toma los audios de proyectos/<id>/manual/voz/
//   npm run manual -- --proyecto=<id> --paso=imagenes      toma las fotos y clips de proyectos/<id>/manual/imagenes/ y hace el video en Colab
//   npm run manual -- --proyecto=<id> --paso=publicacion   ventana para escribir los textos de las redes
//
// Y lo que hizo un agente pero revisa el dueño. Lo mira, lo corrige si quiere y lo aprueba; hasta entonces no sigue el paso siguiente:
//   npm run revisar -- --proyecto=<id> --paso=guion|voz|publicacion     (la imagen se revisa en npm run cerrar)
//
//   Opciones: --archivo=<ruta.txt> (texto ya escrito, para guion y publicacion) · --sin-subtitulos (imagenes)
//
// Con la carpeta vacía, la crea, deja escrito qué poner y la abre. La puede lanzar un agente: la aprobación siempre la da el
// dueño en una ventana de su pantalla.
import fs from 'node:fs';
import path from 'node:path';
import { ponerFotografia } from './foto_automatica.mjs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { compilarBorradorAGuion } from './compilar_guion.mjs';
import { anotarAprobado } from './guardian_reparto.mjs';
import { leerJsonOpcional, RAIZ_REPO as RAIZ, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { PASOS, comoAprobar, enChat, esManual, esperaRevision, huellaRevision, huellaTexto, revisaDueno, textoPregunta, textoRevision } from './pasos.mjs';
import { preguntar } from './permiso_dueno.mjs';
import { actualizarPizarron } from './pizarron.mjs';
import { anotarRespuestaVisual, aprobarVideo, pendienteDe, ventanaLarga } from './revision_dueno.mjs';

const FPS = 30;
const PAUSA_SEG = 0.25; // respiro entre partes cuando cada una es un archivo
const PALABRAS_POR_PARTE = 22;
const AUDIO = /\.(wav|mp3|m4a|aac|ogg|opus|flac|wma)$/i;
const FOTO = /\.(jpe?g|png|webp|bmp)$/i;
const CLIP = /\.(mp4|mov|m4v|webm|mkv|avi)$/i;

const json = (x) => `${JSON.stringify(x, null, 2)}\n`;
const idBeat = (n) => `beat_${String(n).padStart(2, '0')}`;
const palabras = (t) => t.split(/\s+/).filter(Boolean).length;
const enOrden = (a, b) => a.localeCompare(b, 'es', { numeric: true, sensitivity: 'base' });
const abrir = () => {}; // sin ventanas emergentes: todo se ve en el chat

export function rutasManual(id, raiz = RAIZ) {
  const r = resolverRutasProyecto(id, raiz);
  const base = path.join(r.carpetaProyecto, 'manual');
  return { ...r, manual: base, texto: path.join(base, 'guion.txt'), voz: path.join(base, 'voz'), imagenes: path.join(base, 'imagenes'), montaje: path.join(base, 'montaje.json'), tiempos: path.join(r.carpetaSalida, 'audio_tiempos.json') };
}

/* ------------------------------------------------------------------ guion */

/** Texto libre → partes. Una línea en blanco separa; si no hay ninguna, se agrupan las frases. */
export function partirTexto(crudo) {
  let texto = String(crudo || '').replace(/^\uFEFF/, '').replace(/\r/g, '').trim();
  const t = /^t[ií]tulo\s*:\s*(.+)\n?/i.exec(texto);
  if (t) texto = texto.slice(t[0].length);
  const limpio = (s) => s.replace(/\s+/g, ' ').trim();
  let partes = texto.split(/\n\s*\n/).map(limpio).filter(Boolean);
  if (partes.length === 1) {
    partes = partes[0].split(/(?<=[.!?…])\s+/).reduce((l, frase) => {
      if (l.length && palabras(l.at(-1)) + palabras(frase) <= PALABRAS_POR_PARTE) l[l.length - 1] += ` ${frase}`;
      else l.push(frase);
      return l;
    }, []);
  }
  return { titulo: t ? limpio(t[1]) : '', partes };
}

/** Escribe guion.json y proyecto.json con el texto del dueño, tal cual. */
export function guardarGuion(id, crudo, raiz = RAIZ) {
  const r = rutasManual(id, raiz);
  const { titulo, partes } = partirTexto(crudo);
  if (!partes.length) throw new Error('El texto está vacío.');
  const previo = leerJsonOpcional(r.archivoGuionJson);
  const guion = compilarBorradorAGuion({ meta: {}, beats: partes.map((texto, i) => ({ id: idBeat(i + 1), texto })) });
  const nombre = titulo || previo?.titulo || id.replace(/_/g, ' ');
  // Con el mismo texto se conserva lo que añadieron otras estaciones (efectos, pausas).
  const final = huellaTexto(previo) === huellaTexto(guion) && previo?.beats?.length ? { ...previo, titulo: nombre } : { titulo: nombre, ...guion };
  fs.mkdirSync(r.manual, { recursive: true });
  if (previo && final.beats !== previo.beats) fs.writeFileSync(path.join(r.manual, 'guion_anterior.json'), json(previo));
  fs.writeFileSync(r.texto, `${String(crudo).trim()}\n`);
  fs.writeFileSync(r.archivoGuionJson, json(final));
  const manifiesto = leerJsonOpcional(r.archivoProyectoJson) || { id, perfil: guion.perfil, resolucion: { ancho: 720, alto: 1280 }, fps: FPS, estado: 'en_guion' };
  fs.writeFileSync(r.archivoProyectoJson, json({ ...manifiesto, titulo: nombre, beats: final.beats.map((b) => ({ ...(manifiesto.beats || []).find((x) => x.id === b.id), id: b.id, titulo: b.titularSugerido })) }));
  ponerFotografia(path.dirname(r.archivoProyectoJson));
  anotarAprobado(id, 'guion', { huella: huellaRevision(id, 'guion', raiz) }, raiz);
  return final;
}

/** Ventana con el texto que ya haya. Guardar es aprobar: lo escribió él. null si cerró sin guardar. */
function pedirTexto({ titulo, previo }) {
  if (enChat()) throw new Error('En Claude Code no se abren ventanas: pídele el texto en el chat, guárdalo sin cambiar una palabra y pásalo con --archivo=<ruta>.');
  const v = ventanaLarga(['--text-info', '--editable', '--width=760', '--height=620', `--title=VIDEOCODE · ${titulo}`, '--ok-label=Guardar y aprobar', '--cancel-label=Cancelar', ...(previo ? [`--filename=${previo}`] : [])]);
  if (v.falta) throw new Error('No se pudo abrir la ventana en la pantalla del dueño.');
  return v.codigo === 0 && v.texto ? v.texto : null;
}

function pasoGuion(id, op) {
  const r = rutasManual(id);
  const previo = op.archivo ? path.resolve(op.archivo) : fs.existsSync(r.texto) ? r.texto : null;
  if (previo && !fs.existsSync(previo)) throw new Error(`No existe ${op.archivo}`);
  const texto = enChat() && op.archivo ? fs.readFileSync(previo, 'utf8') : pedirTexto({ titulo: 'tu texto (línea en blanco = parte nueva · primera línea opcional «Título: ...»)', previo });
  if (!texto) return 'No se guardó nada.';
  const guion = guardarGuion(id, texto);
  const total = guion.beats.reduce((s, b) => s + palabras(b.texto), 0);
  return `Guion guardado: ${guion.beats.length} partes, ${total} palabras, unos ${Math.round(total / 2.6)} segundos.`;
}

/* ------------------------------------------------------------------ voz */

function ffmpeg(args) {
  const s = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...args], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  if (s.status !== 0) throw new Error(`No se pudo leer el audio: ${(s.stderr || s.error?.message || '').trim().split('\n').at(-1)}`);
  return s.stderr;
}
function duracion(f) {
  const s = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' });
  const d = Number(s.stdout);
  if (!(d > 0)) throw new Error(`No se puede leer ${path.basename(f)}.`);
  return d;
}

/**
 * Dónde cortar una sola grabación: el silencio más cercano a donde tocaría cada cambio de parte según su largo.
 * Prefiere silencios largos y respeta el orden. Devuelve los segundos de corte, o null si no hay silencios suficientes.
 */
export function cortesPorSilencio(textos, total, silencios) {
  const largo = textos.map((t) => t.length);
  const suma = largo.reduce((a, b) => a + b, 0);
  const n = textos.length - 1;
  if (!n) return [];
  if (silencios.length < n) return null;
  const metas = largo.slice(0, -1).map(((a) => (x) => (a += x))(0)).map((x) => (x / suma) * total);
  const coste = (k, s) => Math.abs((s.ini + s.fin) / 2 - metas[k]) - Math.min(1.5, s.fin - s.ini) * 1.5;
  // Programación dinámica: el mejor silencio para cada corte sin repetir ni desordenar.
  let mejor = silencios.map((s, j) => (j <= silencios.length - n ? { c: coste(0, s), ruta: [j] } : null));
  for (let k = 1; k < n; k += 1) {
    let previo = null;
    mejor = silencios.map((s, j) => {
      const antes = previo;
      if (mejor[j] && (!previo || mejor[j].c < previo.c)) previo = mejor[j];
      return antes ? { c: antes.c + coste(k, s), ruta: [...antes.ruta, j] } : null;
    });
  }
  const gana = mejor.filter(Boolean).sort((a, b) => a.c - b.c)[0];
  return gana ? gana.ruta.map((j) => (silencios[j].ini + silencios[j].fin) / 2) : null;
}

export function buscarSilencios(f) {
  const salida = ffmpeg(['-i', f, '-af', 'silencedetect=noise=-35dB:d=0.18', '-f', 'null', '-']);
  const ini = [...salida.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Number(m[1]));
  const fin = [...salida.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  return fin.map((x, i) => ({ ini: Math.max(0, ini[i]), fin: x })).filter((s) => s.ini > 0.3);
}

/** Tiempos del video a partir de lo que dura cada parte, con la misma forma que deja generar_audio.mjs. */
export function hacerTiempos(id, guion, voces) {
  let frame = 0;
  const beats = guion.beats.map((b, i) => {
    const { archivoVoz, duracionVozSeg, pausaPostSeg } = voces[i];
    const frames = Math.max(1, Math.ceil((duracionVozSeg + pausaPostSeg) * FPS));
    const beat = { id: b.id, texto: b.texto, archivoVoz, duracionVozSeg: Number(duracionVozSeg.toFixed(3)), pausaPreSeg: 0, pausaPostSeg, inicioFrame: frame, frames, inicioSeg: frame / FPS, duracionSeg: frames / FPS, finSeg: (frame + frames) / FPS };
    frame += frames;
    return beat;
  });
  return { version: 'voz_manual/1', proyecto: id, fps: FPS, duracionTotalSeg: frame / FPS, framesTotales: frame, musica: guion.musica || null, beats };
}

export function audiosDe(dir) { return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => AUDIO.test(f)).sort(enOrden) : []; }

function pasoVoz(id) {
  const r = rutasManual(id);
  const guion = leerJsonOpcional(r.archivoGuionJson);
  if (!guion?.beats?.length) throw new Error('Primero va el guion: la voz se reparte según sus partes.');
  const archivos = audiosDe(r.voz);
  if (!archivos.length) {
    fs.mkdirSync(r.voz, { recursive: true });
    const guia = path.join(r.voz, 'LEE_ESTO.txt');
    fs.writeFileSync(guia, `Pon aquí tu grabación, de una de estas dos formas:\n- Un solo audio con todo el texto seguido. Haz una pausa de un segundo entre parte y parte.\n- Un audio por parte, numerados: 1.mp3, 2.mp3, 3.mp3...\n\nVale wav, mp3, m4a u ogg (también un audio de WhatsApp).\n\nTEXTO PARA LEER\n\n${guion.beats.map((b, i) => `${i + 1}. ${b.texto}`).join('\n\n')}\n`);
    abrir(guia);
    abrir(r.voz);
    return `Carpeta lista: proyectos/${id}/manual/voz/. Cuando esté el audio, se repite esta orden.`;
  }
  const n = guion.beats.length;
  if (archivos.length !== n && archivos.length !== 1) throw new Error(`Hay ${archivos.length} audios y el texto tiene ${n} partes. Deja uno por parte, o uno solo con todo.`);
  const cache = path.join(r.carpetaSalida, 'cache_audio');
  fs.mkdirSync(cache, { recursive: true });
  const relativa = (i) => `salida/${id}/cache_audio/${idBeat(i + 1)}.wav`;
  let tramos; // { origen, desde, hasta }
  if (archivos.length === n) tramos = archivos.map((f) => ({ origen: path.join(r.voz, f), desde: 0, hasta: duracion(path.join(r.voz, f)) }));
  else {
    const f = path.join(r.voz, archivos[0]);
    const total = duracion(f);
    const cortes = cortesPorSilencio(guion.beats.map((b) => b.texto), total, buscarSilencios(f));
    if (!cortes) throw new Error(`No encontré ${n - 1} pausas en la grabación para separar las ${n} partes. Haz una pausa clara entre parte y parte, o pon un audio por parte.`);
    tramos = [0, ...cortes].map((desde, i) => ({ origen: f, desde, hasta: cortes[i] ?? total }));
    const m = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const lista = tramos.map((t, i) => `${m(t.desde)}  ${guion.beats[i].texto.split(' ').slice(0, 7).join(' ')}…`).join('\n');
    if (enChat()) console.log(`[manual] Así se repartió la grabación; enséñaselo en el chat:\n${lista}`);
    else if (!preguntar({ titulo: 'aprobar los cortes', texto: `Así se repartió tu grabación:\n\n${lista}\n\n¿Cada parte empieza donde toca?`, si: 'Sí, está bien', no: 'No' }, ventanaLarga)) return 'Sin aprobar. Lo más seguro es poner un audio por parte: 1.mp3, 2.mp3...';
  }
  const suelta = archivos.length === n;
  const voces = tramos.map((t, i) => {
    ffmpeg(['-v', 'error', '-ss', t.desde.toFixed(3), '-t', (t.hasta - t.desde).toFixed(3), '-i', t.origen, '-vn', '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', path.join(r.carpetaSalida, 'cache_audio', `${idBeat(i + 1)}.wav`)]);
    return { archivoVoz: relativa(i), duracionVozSeg: duracion(path.join(cache, `${idBeat(i + 1)}.wav`)), pausaPostSeg: suelta ? PAUSA_SEG : 0 };
  });
  const tiempos = hacerTiempos(id, guion, voces);
  fs.writeFileSync(r.tiempos, json(tiempos));
  for (const f of ['qa_guion_audio.json', 'diagnostico_voz.json']) fs.rmSync(path.join(r.carpetaSalida, f), { force: true }); // eran de otra voz
  anotarAprobado(id, 'voz', { huella: huellaRevision(id, 'voz') });
  return `Voz lista: ${tiempos.duracionTotalSeg.toFixed(1)} segundos en ${n} partes.${esManual(id, 'imagenes') ? '' : ` Para que las escenas sigan cada palabra: npm run anclas:palabras -- --proyecto=${id}`}`;
}

/* ------------------------------------------------------------------ imágenes */

/**
 * Reparte las fotos y clips en el tiempo. Con el número de la parte delante (1.jpg, 2a.mp4, 2b.jpg) van a su parte, y una parte
 * sin imagen alarga la anterior. Sin números, si hay una por parte van en orden; si no, se reparten por igual en todo el video.
 */
export function repartirImagenes(archivos, tiempos) {
  const lista = [...archivos].sort(enOrden);
  const { beats, framesTotales } = tiempos;
  const n = beats.length;
  const numeros = lista.map((f) => Number(/^0*(\d{1,3})(?=\D)/.exec(f)?.[1] || 0));
  const plan = [];
  const repartir = (grupo, desde, frames) => grupo.forEach((archivo, i) => {
    const a = Math.round((frames * i) / grupo.length);
    plan.push({ archivo, inicioFrame: desde + a, frames: Math.round((frames * (i + 1)) / grupo.length) - a });
  });
  if (numeros.every((x) => x >= 1 && x <= n)) {
    const conImagen = beats.map((_, i) => i).filter((i) => numeros.includes(i + 1));
    conImagen.forEach((i, k) => {
      const desde = k === 0 ? 0 : beats[i].inicioFrame;
      const hasta = k === conImagen.length - 1 ? framesTotales : beats[conImagen[k + 1]].inicioFrame;
      repartir(lista.filter((_, j) => numeros[j] === i + 1), desde, hasta - desde);
    });
  } else if (lista.length === n) beats.forEach((b, i) => plan.push({ archivo: lista[i], inicioFrame: b.inicioFrame, frames: b.frames }));
  else repartir(lista, 0, framesTotales);
  if (plan.some((p) => p.frames < 6)) throw new Error('Hay demasiadas imágenes para lo que dura el video: alguna no llegaría a verse.');
  return plan.map((p) => ({ ...p, tipo: CLIP.test(p.archivo) ? 'clip' : 'foto' }));
}

function pasoImagenes(id, op) {
  const r = rutasManual(id);
  const tiempos = leerJsonOpcional(r.tiempos);
  const guion = leerJsonOpcional(r.archivoGuionJson);
  if (!tiempos?.beats?.length || huellaTexto(tiempos) !== huellaTexto(guion)) throw new Error('Primero va la voz del texto actual: las imágenes se colocan según lo que dura cada parte.');
  const todos = fs.existsSync(r.imagenes) ? fs.readdirSync(r.imagenes).filter((f) => !f.startsWith('.') && f !== 'LEE_ESTO.txt') : [];
  const archivos = todos.filter((f) => FOTO.test(f) || CLIP.test(f));
  const raros = todos.filter((f) => !archivos.includes(f));
  if (raros.length) throw new Error(`No puedo usar: ${raros.join(', ')}. Pon fotos en jpg, png o webp y clips en mp4, mov o webm.`);
  if (!archivos.length) {
    fs.mkdirSync(r.imagenes, { recursive: true });
    const guia = path.join(r.imagenes, 'LEE_ESTO.txt');
    fs.writeFileSync(guia, `Pon aquí tus fotos y clips. El nombre empieza con el número de la parte:\n- 1.jpg va en la parte 1. Para varias en la misma parte: 2a.jpg, 2b.mp4, 2c.jpg.\n- Una parte sin imagen deja puesta la anterior.\n- Mejor en vertical. Los clips van sin su sonido.\n- Usa imágenes tuyas, creadas por ti o con licencia libre.\n\nPARTES\n\n${tiempos.beats.map((b, i) => `${i + 1}. (${b.duracionSeg.toFixed(1)} s) ${b.texto}`).join('\n\n')}\n`);
    abrir(guia);
    abrir(r.imagenes);
    return `Carpeta lista: proyectos/${id}/manual/imagenes/. Cuando estén las imágenes, se repite esta orden.`;
  }
  const montaje = { version: 'montaje_manual/1', subtitulos: !op['sin-subtitulos'], planos: repartirImagenes(archivos, tiempos) };
  fs.writeFileSync(r.montaje, json(montaje));
  const s = spawnSync(process.execPath, [path.join('scripts', 'montar_manual.mjs'), `--proyecto=${id}`], { cwd: RAIZ, stdio: 'inherit' });
  if (s.status !== 0) throw new Error('El video no se pudo montar. El motivo está arriba.');
  return aprobarVideo(id, huellaTexto(guion)) ? `Video terminado: salida/${id}/${path.basename(id)}.mp4` : 'El video está hecho, sin aprobar. Cambia las imágenes que quieras en la carpeta y repite esta orden.';
}

/* ------------------------------------------------------------------ publicación */

function pasoPublicacion(id, op) {
  const r = rutasManual(id);
  const f = path.join(r.carpetaProyecto, 'publicacion.md');
  const texto = enChat() && op.archivo ? fs.readFileSync(path.resolve(op.archivo), 'utf8').trim() : pedirTexto({ titulo: 'textos para publicar', previo: op.archivo ? path.resolve(op.archivo) : fs.existsSync(f) ? f : null });
  if (!texto) return 'No se guardó nada.';
  fs.writeFileSync(f, `${texto}\n`);
  anotarAprobado(id, 'publicacion', { huella: huellaRevision(id, 'publicacion') });
  return `Textos guardados. Copias para cada red: npm run exportar:redes -- --proyecto=${id}`;
}

/* ------------------------------------------------------------------ revisar lo que hizo un agente */

/**
 * Pasa a guion.json las correcciones que el dueño escribió en la ventana. Se conservan las partes, los efectos y las pausas;
 * si quitó o añadió partes, el guion se arma de nuevo con su texto. Devuelve cuántas partes cambiaron.
 */
export function aplicarCorrecciones(id, texto, raiz = RAIZ) {
  const r = rutasManual(id, raiz);
  const guion = leerJsonOpcional(r.archivoGuionJson);
  const { titulo, partes } = partirTexto(texto);
  if (partes.length !== guion.beats.length) { guardarGuion(id, texto, raiz); return partes.length; }
  let cambios = 0;
  partes.forEach((p, i) => {
    if (p === guion.beats[i].texto.replace(/\s+/g, ' ').trim()) return;
    guion.beats[i].texto = p;
    delete guion.beats[i].segmentos; // eran trozos del texto anterior
    cambios += 1;
  });
  if (titulo) guion.titulo = titulo;
  if (cambios || titulo) fs.writeFileSync(r.archivoGuionJson, json(guion));
  anotarAprobado(id, 'guion', { huella: huellaRevision(id, 'guion', raiz) }, raiz);
  return cambios;
}

export const textoParaRevisar = (guion) => `${guion.titulo ? `Título: ${guion.titulo}\n\n` : ''}${guion.beats.map((b) => b.texto).join('\n\n')}\n`;

/** En Claude Code no se abre nada: se le enseña en el chat y contesta ahí. */
function revisarEnChat(id, paso) {
  const r = rutasManual(id);
  const ver = {
    guion: () => `Enséñale el texto completo:\n\n${textoParaRevisar(leerJsonOpcional(r.archivoGuionJson))}\nY los datos sin confirmar de investigacion.md, si los hay.`,
    voz: () => `Pásale el audio con SendUserFile: ${path.relative(RAIZ, ['mezcla.wav', 'mezcla_pro.wav'].map((f) => path.join(r.carpetaSalida, f)).find((f) => fs.existsSync(f)) || r.carpetaSalida)}`,
    publicacion: () => `Enséñale proyectos/${id}/publicacion.md en el chat.`,
  };
  return `${ver[paso]()}\n${comoAprobar(id, paso)}.`;
}

function revisarGuion(id) {
  const r = rutasManual(id);
  const guion = leerJsonOpcional(r.archivoGuionJson);
  const fuentes = path.join(r.carpetaProyecto, 'investigacion.md');
  if (fs.existsSync(fuentes)) abrir(fuentes);
  fs.mkdirSync(r.manual, { recursive: true });
  const hoja = path.join(r.manual, 'guion_por_revisar.txt');
  fs.writeFileSync(hoja, textoParaRevisar(guion));
  const texto = pedirTexto({ titulo: 'revisa el texto: corrígelo aquí mismo y apruébalo', previo: hoja });
  if (!texto) return 'Sin aprobar. Si quieres otro enfoque, dilo en el chat con tus palabras; si no, se repite esta orden.';
  const n = aplicarCorrecciones(id, texto);
  return n ? `Guion aprobado con tus correcciones (${n} parte(s)). Si ya había storyboard, hay que ponerlo de acuerdo con el texto nuevo.` : 'Guion aprobado tal como estaba.';
}

function revisarVoz(id) {
  const r = rutasManual(id);
  const audio = ['mezcla.wav', 'mezcla_pro.wav'].map((f) => path.join(r.carpetaSalida, f)).find((f) => fs.existsSync(f));
  if (!audio) throw new Error('No encuentro el audio: npm run audio lo genera.');
  if (preguntar({ titulo: 'aprobar la voz', texto: `«${id}»\n\nSe abrió la voz completa. ¿Suena bien?`, si: 'Aprobar', no: 'Repetir algo', imagen: audio }, ventanaLarga)) {
    anotarAprobado(id, 'voz', { huella: huellaRevision(id, 'voz') });
    return 'Voz aprobada.';
  }
  const v = ventanaLarga(['--entry', '--width=560', '--title=VIDEOCODE · qué repetir', '--text=¿Qué parte suena mal? Escríbelo con tus palabras.', '--ok-label=Guardar', '--cancel-label=Ahora no']);
  return v.codigo === 0 && v.texto ? `Voz sin aprobar. El dueño pidió: ${v.texto}. Repite solo esas partes (npm run audio -- --proyecto=${id} --forzar-beats=beat_XX --desfase-semilla=1) y vuelve a esta orden.` : 'Sin aprobar. Se repite esta orden cuando quiera escucharla.';
}

const REVISAR = { guion: revisarGuion, voz: revisarVoz, publicacion: (id) => pasoPublicacion(id, {}) };

/* ------------------------------------------------------------------ CLI */

const HACER = { guion: pasoGuion, voz: pasoVoz, imagenes: pasoImagenes, publicacion: pasoPublicacion };

function principal() {
  const op = Object.fromEntries(process.argv.slice(2).filter((x) => x.startsWith('--')).map((x) => { const [k, ...v] = x.slice(2).split('='); return [k, v.join('=') || true]; }));
  const id = op.proyecto;
  if (typeof id !== 'string' || !/^[\w-]+$/.test(id) || !fs.existsSync(path.join(RAIZ, 'proyectos', id))) throw new Error('Indica un proyecto que exista: --proyecto=<id>');
  if (op.revisar) {
    if (op.paso === 'fotogramas' || op.paso === 'video') {
      const pend = pendienteDe(id, RAIZ);
      if (op.aprobar) {
        if (pend?.que !== op.paso) throw new Error(`«${op.paso}» de «${id}» no tiene una revisión pendiente. Corre primero npm run cerrar -- --proyecto=${id}.`);
        anotarRespuestaVisual(id, true, '', RAIZ);
        console.log(`[revisión] «${op.paso}» de «${id}» aprobado desde el chat.`);
        return;
      }
      if (op.cambio) {
        if (pend?.que !== op.paso) throw new Error(`«${op.paso}» de «${id}» no tiene una revisión pendiente.`);
        anotarRespuestaVisual(id, false, String(op.cambio), RAIZ);
        console.log(`[revisión] Cambio anotado para «${op.paso}» de «${id}»: ${op.cambio}`);
        return;
      }
      throw new Error(`La imagen se revisa en el chat al cerrar: npm run cerrar -- --proyecto=${id} (y luego --aprobar o --cambio="...").`);
    }
    if (op.paso === 'imagenes') throw new Error(`La imagen se revisa en el chat al cerrar: npm run cerrar -- --proyecto=${id}`);
    if (!REVISAR[op.paso]) throw new Error(`Indica --paso= con uno de: ${Object.keys(REVISAR).join(', ')}, fotogramas, video`);
    if (!revisaDueno(id, op.paso)) throw new Error(`«${op.paso}» de «${id}» no lo revisa el dueño.`);
    const h = huellaRevision(id, op.paso);
    if (!h) throw new Error(`Todavía no hay nada que revisar en «${op.paso}» de «${id}».`);
    if (op.aprobar) {
      anotarAprobado(id, op.paso, { huella: h, via: 'chat' });
      console.log(`[revisión] «${op.paso}» de «${id}» aprobado desde el chat.`);
      try { actualizarPizarron(id, { raiz: RAIZ }); } catch { /* informativo */ }
      return;
    }
    console.log(`[revisión] ${esperaRevision(id, op.paso) ? `${revisarEnChat(id, op.paso)}\nO regístralo cuando el dueño apruebe en el chat: npm run revisar -- --proyecto=${id} --paso=${op.paso} --aprobar` : 'Ya está aprobado y no ha cambiado.'}`);
    try { actualizarPizarron(id, { raiz: RAIZ }); } catch { /* informativo */ }
    return;
  }
  if (!HACER[op.paso]) throw new Error(`Indica --paso= con uno de: ${Object.keys(HACER).join(', ')}`);
  if (!esManual(id, op.paso)) throw new Error(`«${op.paso}» de «${id}» no está en manual. Lo elige el dueño: "${textoPregunta(id, op.paso)}" o npm run paso:elegir -- --proyecto=${id} --paso=${op.paso} (${PASOS[op.paso].manual}).`);
  console.log(`[manual] ${HACER[op.paso](id, op)}`);
  try { actualizarPizarron(id, { raiz: RAIZ }); } catch { /* informativo */ }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { principal(); } catch (e) { console.error(`[manual] ${e.message}`); process.exitCode = 1; }
}
