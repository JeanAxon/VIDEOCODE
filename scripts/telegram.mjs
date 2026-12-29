// scripts/telegram.mjs — Consultar VIDEOCODE y anotar ideas desde el teléfono (0 tokens: solo lee y apunta).
//
//   npm run telegram -- --configurar     pide la clave de @BotFather, deja el bot encendido y da el código de vinculación
//   npm run telegram -- --vincular       otro código, para vincular otro teléfono o cuenta
//   npm run telegram -- --quitar         apaga el bot y borra su clave
//   npm run telegram                     lo atiende en esta terminal (el servicio hace esto solo)
//
// Solo responde a la cuenta vinculada y en chat privado. No abre puertos: es la PC la que pregunta a Telegram.
// La clave vive fuera del repositorio, en ~/.config/videocode/.
// Si un video pasa de 50 MB hace una copia ligera aquí, solo con la gráfica NVIDIA (permiso del dueño, 2026-12-28).
import { execFile, execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { leerTextos } from '../interfaz/textos_publicacion.mjs';
import { calcularCola, textoCola } from './cola.mjs';
import { anotarIdea, leerIdeas, lineaIdea, quitarIdea } from './ideas.mjs';
import { RAIZ, argumentos, listarProyectos } from './lazo.mjs';
import { construirPizarron } from './pizarron.mjs';

const CARPETA = path.join(os.homedir(), '.config', 'videocode');
const ARCHIVO_CLAVE = path.join(CARPETA, 'telegram.clave');
const ARCHIVO_ESTADO = path.join(CARPETA, 'telegram.json');
const SERVICIO = 'videocode-telegram.service';
const ARCHIVO_SERVICIO = path.join(os.homedir(), '.config', 'systemd', 'user', SERVICIO);
const HORA_MS = 3_600_000;
const INTENTOS_CODIGO = 5;
const MAX_TEXTO = 4000; // Telegram admite 4096 por mensaje
const MAX_ARCHIVO = 50 * 1024 * 1024; // tope de Telegram para lo que envía un bot
const MAX_FOTO = 10 * 1024 * 1024;
const PESO_COPIA = 46 * 1024 * 1024; // margen bajo el tope
const AUDIO_BPS = 128_000;
const ejecutar = promisify(execFile);
// El servicio no hereda ~/.local/bin en su PATH.
const programa = (n) => [path.join(os.homedir(), '.local', 'bin', n)].find((f) => fs.existsSync(f)) || n;

export const AYUDA = `/ahora — qué se está haciendo en la PC
/cola — qué toca publicar, terminar o medir
/avance — en qué paso va cada video
/ver <video> — detalle de uno y su imagen
/video <video> — el video, su portada y los textos para publicar
/textos <video> [red] — solo la portada y los textos
/idea <texto> — anotar una idea
/ideas — las ideas anotadas
/quitar <número> — borrar una idea
Basta con una parte del nombre del video.`;

const texto = (t) => [{ texto: t }];

/** El video que nombra el dueño: exacto, o el único cuyo nombre contiene lo escrito. */
function buscarVideo(pedido, raiz) {
  const ids = listarProyectos(raiz);
  const clave = pedido.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, '_');
  if (!clave) return { error: 'Di cuál: por ejemplo /ver pollo' };
  if (ids.includes(clave)) return { id: clave };
  const parecidos = ids.filter((id) => id.toLowerCase().includes(clave));
  if (parecidos.length === 1) return { id: parecidos[0] };
  if (!parecidos.length) return { error: `No encuentro ningún video con «${pedido}».` };
  return { error: `Hay varios:\n${parecidos.slice(0, 20).join('\n')}` };
}

const copiaDe = (final) => final.replace(/\.mp4$/, '_telegram.mp4');

/** Copia de menos de 50 MB junto al original. Sin NVIDIA falla: nunca codifica con la CPU ni con la integrada. */
export async function copiaLigera(final) {
  const { stdout } = await ejecutar(programa('ffprobe'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', final], { timeout: 60_000 });
  const segundos = Number(stdout);
  if (!(segundos > 0)) throw new Error('no pude leer cuánto dura el video');
  const bps = Math.min(12_000_000, Math.floor((PESO_COPIA * 8) / segundos - AUDIO_BPS));
  const destino = copiaDe(final);
  const parcial = `${destino}.parcial`;
  try {
    await ejecutar(programa('ffmpeg'), ['-hide_banner', '-loglevel', 'error', '-y', '-hwaccel', 'cuda', '-i', final,
      '-c:v', 'h264_nvenc', '-preset', 'p5', '-b:v', String(bps), '-maxrate', String(bps), '-bufsize', String(bps * 2), '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', String(AUDIO_BPS), '-movflags', '+faststart', '-f', 'mp4', parcial], { timeout: 300_000 });
    if (fs.statSync(parcial).size > MAX_ARCHIVO) throw new Error('la copia sigue pasando de 50 MB');
    fs.renameSync(parcial, destino);
  } finally {
    fs.rmSync(parcial, { force: true });
  }
  return destino;
}

const imagenDe = (id, raiz) => ['ver_beats.png', 'hoja_contacto.png', path.join('muestras', 'comparacion.png'), 'frame_0.png']
  .map((f) => path.join(raiz, 'salida', id, f))
  .find((f) => fs.existsSync(f) && fs.statSync(f).size <= MAX_FOTO);

function ver(pedido, raiz) {
  const { id, error } = buscarVideo(pedido, raiz);
  if (error) return texto(error);
  const p = construirPizarron(id, { raiz });
  const marcas = { hecho: '✅', curso: '⏳', pendiente: '⬜' };
  const lineas = [
    `${p.titulo} (${id})`, p.estadoGlobal, '',
    ...p.estaciones.map((e) => `${marcas[e.estado]} ${e.nombre}`),
    ...(p.bloqueos.length ? ['', 'Fallos:', ...p.bloqueos.slice(0, 5).map((b) => `- ${b}`)] : []),
    '', `Sigue: ${p.accion}`,
  ];
  const imagen = imagenDe(id, raiz);
  return [{ texto: lineas.join('\n') }, ...(imagen ? [{ foto: imagen }] : [])];
}

/** La portada elegida; si no hay, el primer fotograma del video. */
function portadaDe(id, raiz) {
  const dir = path.join(raiz, 'salida', id, 'exportes');
  const hay = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /portada.*\.(png|jpe?g)$/i.test(f)) : [];
  const elegida = ['_portada_final.', '_portada.jpg', '_portada.'].map((m) => hay.find((f) => f.includes(m))).find(Boolean);
  return [...(elegida ? [path.join(dir, elegida)] : []), path.join(raiz, 'salida', id, 'frame_0.png')]
    .find((f) => fs.existsSync(f) && fs.statSync(f).size <= MAX_FOTO);
}

/** Portada y textos de publicación, cada texto en su mensaje para copiarlo de un toque. */
function paraPublicar(id, raiz, red = '') {
  const portada = portadaDe(id, raiz);
  const archivo = path.join(raiz, 'proyectos', id, 'publicacion.md');
  const redes = fs.existsSync(archivo) ? leerTextos(fs.readFileSync(archivo, 'utf8')) : [];
  const textos = redes.filter((r) => r.red.toLowerCase().startsWith(red))
    .flatMap((r) => r.partes.map((p) => ({ etiqueta: `${r.red} · ${p.tipo}`, copiar: p.texto })));
  return [
    ...(portada ? [{ foto: portada }] : []),
    ...(textos.length ? textos : texto(redes.length ? `No hay textos para «${red}».` : `«${id}» todavía no tiene textos de publicación.`)),
  ];
}

/** El MP4 final si cabe en Telegram; si no, un exporte o copia que quepa; si no hay, pide hacer la copia. */
function archivoVideo(final) {
  if (fs.statSync(final).size <= MAX_ARCHIVO) return [{ video: final }];
  const dir = path.join(path.dirname(final), 'exportes');
  const ligero = [copiaDe(final), ...(fs.existsSync(dir) ? fs.readdirSync(dir) : []).map((f) => path.join(dir, f))]
    .filter((f) => f.endsWith('.mp4') && fs.existsSync(f))
    .map((ruta) => ({ ruta, datos: fs.statSync(ruta) }))
    // Un exporte anterior al video final sería de otra versión.
    .filter((x) => x.datos.size <= MAX_ARCHIVO && x.datos.mtimeMs >= fs.statSync(final).mtimeMs)
    .sort((a, b) => b.datos.size - a.datos.size)[0];
  if (ligero) return [{ video: ligero.ruta }];
  return [{ comprimir: final }];
}

function video(pedido, raiz) {
  const { id, error } = buscarVideo(pedido, raiz);
  if (error) return texto(error);
  const final = path.join(raiz, 'salida', id, `${id}.mp4`);
  if (!fs.existsSync(final)) return texto(`«${id}» todavía no tiene video.`);
  return [...archivoVideo(final), ...paraPublicar(id, raiz)];
}

function textos(pedido, raiz) {
  const [, nombre, red = ''] = pedido.match(/^(.*?)(?:\s+(facebook|tiktok|youtube|instagram))?$/i) || [];
  const { id, error } = buscarVideo(nombre ?? pedido, raiz);
  return error ? texto(error) : paraPublicar(id, raiz, red.toLowerCase());
}

function avance(raiz) {
  const cola = calcularCola(raiz);
  const lineas = [];
  // Flash no está en el plan: sale si se tocó en el último día (los ensayos no).
  const sueltos = cola.fuera.filter((id) => !/^(directo_|piezas_directo)/.test(id) && Date.now() - cambioDe(id, raiz) < 24 * HORA_MS);
  // Y el que tenga una orden corriendo, aunque ya no esté en la cola (un video que se rehace).
  const listados = new Set([...cola.terminar, ...cola.publicar].map((x) => x.id));
  const vivos = ordenesVivas(raiz).map((o) => o.split(' · ')[1]).filter((id) => listarProyectos(raiz).includes(id));
  const extra = [...new Set([...sueltos, ...vivos])].filter((id) => !listados.has(id) && !id.startsWith('directo_banco_'));
  for (const x of [...cola.terminar, ...extra.map((id) => ({ id, suelto: true }))]) {
    let p;
    try { p = construirPizarron(x.id, { raiz }); } catch { continue; }
    if (x.suelto && p.terminado) continue;
    const hechas = p.estaciones.filter((e) => e.estado === 'hecho').length;
    lineas.push(`• ${x.id}: ${hechas} de ${p.estaciones.length} pasos, va por ${p.estacionActiva}`);
  }
  for (const x of cola.publicar) lineas.push(`• ${x.id}: terminado, sin publicar`);
  return texto(lineas.length ? lineas.join('\n') : 'No hay videos a medias en el plan.');
}

/** Órdenes de VIDEOCODE que corren ahora mismo en esta PC (también las que esperan a Colab). */
function ordenesVivas(raiz) {
  const vistas = new Set();
  let pids = [];
  try { pids = fs.readdirSync('/proc').filter((n) => /^\d+$/.test(n)); } catch { return []; }
  for (const pid of pids) {
    try {
      const args = fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8').split('\0');
      if (fs.readlinkSync(`/proc/${pid}/cwd`) !== raiz) continue;
      const guion = args.map((a) => a.match(/(?:^|\/)scripts\/([\w-]+)\.(?:mjs|py)$/)?.[1]).find(Boolean);
      if (!guion || ['telegram', 'vigia'].includes(guion)) continue;
      const proyecto = args.find((a) => a.startsWith('--proyecto='))?.slice(11);
      vistas.add(proyecto ? `${guion} · ${proyecto}` : guion);
    } catch { /* el proceso terminó o es de otro usuario */ }
  }
  return [...vistas];
}

/** Último archivo que cambió en una carpeta (la pizarra se reescribe sola y no cuenta). */
function ultimoCambio(dir, hondo = 2) {
  let ms = 0;
  let entradas = [];
  try { entradas = fs.readdirSync(dir, { withFileTypes: true }); } catch { return 0; }
  for (const e of entradas) {
    if (e.name.startsWith('.') || e.name.startsWith('_') || e.name === 'PIZARRON.md' || e.name === 'rendimiento.json' || e.name.endsWith('_telegram.mp4')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (hondo > 0) ms = Math.max(ms, ultimoCambio(p, hondo - 1)); }
    else if (e.isFile()) ms = Math.max(ms, fs.statSync(p).mtimeMs);
  }
  return ms;
}

const cambioDe = (id, raiz) => Math.max(ultimoCambio(path.join(raiz, 'proyectos', id)), ultimoCambio(path.join(raiz, 'salida', id), 0));

const hace = (ms) => {
  const min = Math.max(0, Math.round((Date.now() - ms) / 60_000));
  return min < 60 ? `hace ${min} min` : `hace ${Math.round(min / 60)} h`;
};

function ahora(raiz) {
  const ordenes = ordenesVivas(raiz);
  const tocados = listarProyectos(raiz)
    .filter((id) => !id.startsWith('directo_banco_'))
    .map((id) => ({ id, ms: cambioDe(id, raiz) }))
    .filter((x) => Date.now() - x.ms < 24 * HORA_MS)
    .sort((a, b) => b.ms - a.ms)
    .slice(0, 8);
  return texto([
    ordenes.length ? `Corriendo ahora:\n${ordenes.map((o) => `• ${o}`).join('\n')}` : 'No hay ninguna orden corriendo ahora.',
    tocados.length ? `Con cambios en las últimas 24 h:\n${tocados.map((x) => `• ${x.id}, ${hace(x.ms)}`).join('\n')}` : 'Ningún video cambió en las últimas 24 h.',
  ].join('\n\n'));
}

/** Lo que se contesta a un mensaje ya autorizado: lista de { texto | foto | video | comprimir }. */
export function responder(mensaje, raiz = RAIZ) {
  const [, orden = '', resto = ''] = String(mensaje).trim().match(/^\/?([^\s:@]+)(?:@\w+)?:?\s*([\s\S]*)$/) || [];
  const dato = resto.trim();
  try {
    switch (orden.toLowerCase()) {
      case 'ahora': return ahora(raiz);
      case 'cola': return texto(textoCola(calcularCola(raiz)));
      case 'avance': return avance(raiz);
      case 'ver': return ver(dato, raiz);
      case 'video': return video(dato, raiz);
      case 'textos': return textos(dato, raiz);
      case 'idea': {
        if (!dato) return texto('Escríbela detrás: /idea por qué se raya la sartén');
        const idea = anotarIdea(dato, raiz);
        return texto(`${idea.repetida ? 'Ya la tenías' : 'Anotada'} con el número ${idea.n}.`);
      }
      case 'ideas': {
        const ideas = leerIdeas(raiz);
        return texto(ideas.length ? ideas.map(lineaIdea).join('\n') : 'No hay ideas anotadas.');
      }
      case 'quitar': return texto(`Quitada: ${quitarIdea(dato, raiz).texto}`);
      default: return texto(AYUDA);
    }
  } catch (error) {
    return texto(`No pude: ${error.message}`);
  }
}

export const nuevoCodigo = (ahoraMs = Date.now()) => ({ codigo: String(crypto.randomInt(100_000, 1_000_000)), caduca: ahoraMs + HORA_MS, intentos: 0 });

/** Decide qué hacer con un mensaje de Telegram. Devuelve { estado, respuestas }; a un desconocido no se le contesta nada. */
export function atender(mensaje, estado, raiz = RAIZ, ahoraMs = Date.now()) {
  const chat = mensaje?.chat;
  if (chat?.type !== 'private' || typeof mensaje.text !== 'string') return { estado, respuestas: [] };
  const pedido = mensaje.text.trim().match(/^\/vincular\s+(\d+)$/)?.[1];
  const v = estado.vinculo;
  if (pedido && v && ahoraMs < v.caduca && v.intentos < INTENTOS_CODIGO) {
    if (pedido === v.codigo) return { estado: { ...estado, chat: chat.id, vinculo: null }, respuestas: texto(`Vinculado. Esto es lo que puedo hacer:\n\n${AYUDA}`) };
    return { estado: { ...estado, vinculo: { ...v, intentos: v.intentos + 1 } }, respuestas: [] };
  }
  if (chat.id !== estado.chat) return { estado, respuestas: [] };
  return { estado, respuestas: responder(mensaje.text, raiz) };
}

// ── Conexión con Telegram ────────────────────────────────────────────────────

const leerEstado = () => { try { return JSON.parse(fs.readFileSync(ARCHIVO_ESTADO, 'utf8')); } catch { return {}; } };
function guardarPrivado(archivo, contenido) {
  fs.mkdirSync(CARPETA, { recursive: true, mode: 0o700 });
  const tmp = `${archivo}.${process.pid}`;
  fs.writeFileSync(tmp, contenido, { mode: 0o600 });
  fs.renameSync(tmp, archivo);
}
const guardarEstado = (e) => guardarPrivado(ARCHIVO_ESTADO, `${JSON.stringify(e)}\n`);
const leerClave = () => { try { return fs.readFileSync(ARCHIVO_CLAVE, 'utf8').trim(); } catch { return ''; } };

/** La clave va en la dirección: ningún error puede enseñarla. */
async function llamar(clave, metodo, cuerpo, plazoMs = 30_000) {
  let datos;
  try {
    const esFormulario = cuerpo instanceof FormData;
    const r = await fetch(`https://api.telegram.org/bot${clave}/${metodo}`, {
      method: 'POST',
      headers: esFormulario ? undefined : { 'content-type': 'application/json' },
      body: esFormulario ? cuerpo : JSON.stringify(cuerpo ?? {}),
      signal: AbortSignal.timeout(plazoMs),
    });
    datos = await r.json();
  } catch (error) {
    throw new Error(`sin conexión con Telegram (${String(error.cause?.code || error.name)})`);
  }
  if (!datos.ok) throw Object.assign(new Error(`Telegram dice: ${datos.description}`), { codigo: datos.error_code });
  return datos.result;
}

const enHtml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function enviar(clave, chat, respuesta) {
  if (respuesta.comprimir) {
    await enviar(clave, chat, { texto: 'El video pasa de 50 MB: preparo una copia ligera, dame un momento.' });
    let copia;
    try {
      copia = await copiaLigera(respuesta.comprimir);
    } catch (error) {
      console.error(`[telegram] copia ligera: ${error.stderr || error.message}`);
      await enviar(clave, chat, { texto: 'No pude hacer la copia con la gráfica NVIDIA. El original sigue en la PC.' });
      return;
    }
    await enviar(clave, chat, { video: copia });
    return;
  }
  if (respuesta.copiar) { // el recuadro <pre> trae en Telegram su botón de copiar
    await llamar(clave, 'sendMessage', { chat_id: chat, parse_mode: 'HTML', text: `<b>${enHtml(respuesta.etiqueta)}</b>\n<pre>${enHtml(respuesta.copiar.slice(0, 3500))}</pre>` });
    return;
  }
  if (respuesta.texto) {
    for (let i = 0; i < respuesta.texto.length; i += MAX_TEXTO) await llamar(clave, 'sendMessage', { chat_id: chat, text: respuesta.texto.slice(i, i + MAX_TEXTO) });
    return;
  }
  const [metodo, campo, archivo] = respuesta.foto ? ['sendDocument', 'document', respuesta.foto] : ['sendVideo', 'video', respuesta.video];
  const formulario = new FormData();
  formulario.set('chat_id', String(chat));
  formulario.set(campo, await fs.openAsBlob(archivo), path.basename(archivo));
  await llamar(clave, metodo, formulario, 300_000);
}

async function escuchar() {
  const clave = leerClave();
  if (!clave) throw new Error('Falta la clave. Corre: npm run telegram -- --configurar');
  console.log('[telegram] escuchando');
  let pausa = 5;
  for (;;) {
    try {
      const novedades = await llamar(clave, 'getUpdates', { offset: leerEstado().desde || 0, timeout: 50, allowed_updates: ['message'] }, 70_000);
      pausa = 5;
      for (const n of novedades) {
        // Se relee en cada mensaje: --vincular puede haber dejado un código nuevo.
        const { estado, respuestas } = atender(n.message, leerEstado());
        guardarEstado({ ...estado, desde: n.update_id + 1 });
        for (const r of respuestas) {
          try { await enviar(clave, n.message.chat.id, r); } catch (error) { console.error(`[telegram] no se envió: ${error.message}`); }
        }
      }
    } catch (error) {
      if (error.codigo === 401) throw new Error('Telegram no reconoce la clave. Corre: npm run telegram -- --configurar');
      console.error(`[telegram] ${error.message}; reintento en ${pausa} s`);
      await new Promise((listo) => setTimeout(listo, pausa * 1000));
      pausa = Math.min(pausa * 2, 300);
    }
  }
}

// ── Instalación ──────────────────────────────────────────────────────────────

function preguntarOculto(pregunta) {
  return new Promise((listo, fallo) => {
    const { stdin, stdout } = process;
    if (!stdin.isTTY) { fallo(new Error('Córrelo en una terminal: la clave se escribe a mano y no se ve.')); return; }
    stdout.write(pregunta);
    let valor = '';
    stdin.setRawMode(true);
    stdin.setEncoding('utf8');
    stdin.resume();
    const alTeclear = (trozo) => {
      for (const c of trozo) {
        if (c === '\u0003') { stdin.setRawMode(false); process.exit(130); }
        if (c === '\r' || c === '\n') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off('data', alTeclear);
          stdout.write('\n');
          listo(valor.replace(/\x1b\[20[01]~/g, '').trim());
          return;
        }
        if (c === '\u007f') valor = valor.slice(0, -1);
        else valor += c;
      }
    };
    stdin.on('data', alTeclear);
  });
}

const systemctl = (...a) => execFileSync('systemctl', ['--user', ...a], { stdio: ['ignore', 'ignore', 'inherit'] });
const entreComillas = (s) => `"${s.replace(/[\\"]/g, '\\$&').replace(/%/g, '%%')}"`;

function instalarServicio() {
  fs.mkdirSync(path.dirname(ARCHIVO_SERVICIO), { recursive: true });
  fs.writeFileSync(ARCHIVO_SERVICIO, `[Unit]
Description=VIDEOCODE en Telegram

[Service]
WorkingDirectory=${RAIZ.replace(/%/g, '%%')}
ExecStart=${entreComillas(process.execPath)} ${entreComillas(path.join(RAIZ, 'scripts', 'telegram.mjs'))}
Restart=always
RestartSec=30

[Install]
WantedBy=default.target
`);
  systemctl('daemon-reload');
  systemctl('enable', SERVICIO);
  systemctl('restart', SERVICIO);
}

function darCodigo(nombreBot) {
  const vinculo = nuevoCodigo();
  guardarEstado({ ...leerEstado(), vinculo });
  console.log(`\nAhora, en tu teléfono, abre ${nombreBot ? `@${nombreBot}` : 'tu bot'} y envíale (vale una hora):\n\n  /vincular ${vinculo.codigo}\n`);
}

async function configurar() {
  const clave = await preguntarOculto('Pega la clave que te dio @BotFather (no se verá) y pulsa Entrar: ');
  if (!/^\d+:[\w-]{30,}$/.test(clave)) throw new Error('Eso no parece una clave de bot: es un número, dos puntos y letras.');
  const bot = await llamar(clave, 'getMe');
  guardarPrivado(ARCHIVO_CLAVE, `${clave}\n`);
  guardarEstado({});
  instalarServicio();
  console.log(`Bot encendido. Se enciende solo cada vez que entres en la PC.`);
  darCodigo(bot.username);
}

function quitar() {
  try { systemctl('disable', '--now', SERVICIO); } catch { /* no estaba instalado */ }
  for (const f of [ARCHIVO_SERVICIO, ARCHIVO_CLAVE, ARCHIVO_ESTADO]) fs.rmSync(f, { force: true });
  console.log('Bot apagado y clave borrada.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = argumentos(process.argv.slice(2));
  const tarea = a.configurar ? configurar() : a.quitar ? Promise.resolve().then(quitar) : a.vincular ? Promise.resolve().then(() => darCodigo()) : escuchar();
  tarea.catch((error) => {
    console.error(`[telegram] ${error.message}`);
    process.exitCode = 1;
  });
}
