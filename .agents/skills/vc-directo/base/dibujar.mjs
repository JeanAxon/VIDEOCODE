// Se ejecuta en Colab: dibuja cada plano en su propio archivo (solo los que cambiaron), los une y les pone la mezcla.
//   --todo: rehace todos · --planos=3,7: rehace esos aunque no hayan cambiado
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { abrirNavegador } from '../../../scripts/equipo_local.mjs';
import { abrirProyecto, procesosDeRender } from '../../../scripts/paginas_paralelas.mjs';
import { conMarca, contarMarca, enObjetos, huellaMarca, opcionesObjetos } from '../../../scripts/marca.mjs';
import { RAIZ_REPO as RAIZ } from '../../../scripts/nucleo_proyectos.mjs';
import { GRUPO_CERRADO, TECHO } from '../../../scripts/calidad_entrega.mjs';
import { huellaDe, huellas } from './planos.mjs';

const aqui = import.meta.dirname;
const video = path.basename(path.resolve(aqui, '..'));
const salida = path.join(RAIZ, 'salida', video);
const dir = path.join(salida, 'planos');
const final = path.join(salida, `${video}.mp4`);
const rutaFicha = path.join(dir, 'planos.json');
const inicio = Date.now();
const seg = () => `${((Date.now() - inicio) / 1000).toFixed(0)} s`;
const todo = process.argv.includes('--todo');
const forzados = (process.argv.find((a) => a.startsWith('--planos=')) || '').slice(9).split(',').filter(Boolean).map(Number);
fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) if (f.startsWith('_')) fs.rmSync(path.join(dir, f)); // restos de un corte
let ficha = { testigos: {}, tardios: {}, clips: {} }; // clips: huella propia de cada plano guardado; sus cinco fotogramas de muestra van en <huella>.json
try { ficha = { ...ficha, ...JSON.parse(fs.readFileSync(rutaFicha, 'utf8')) }; } catch { /* primera vez */ }

/* ---------- página */
const servidor = await createServer({ configFile: path.join(RAIZ, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, logLevel: 'silent' });
await servidor.listen();
const origen = `http://127.0.0.1:${servidor.httpServer.address().port}`;
const navegador = await abrirNavegador(chromium, { gpu: true });
const cargados = new Set(); // archivos que la página pide de verdad: si uno cambia, cambia todo
const anotar = (url) => {
  if (!url.startsWith(origen)) return;
  const r = decodeURIComponent(new URL(url).pathname);
  const abs = r.startsWith('/@fs/') ? r.slice(4) : path.join(RAIZ, r);
  if (/^\/@(?!fs)/.test(r) || abs.includes('/node_modules/') || /\/motor\/web\/(main\.js|voz\.json)$/.test(r) || r === '/favicon.ico') return;
  cargados.add(path.relative(RAIZ, abs));
};
let marca = null; // dónde va estampada la marca del dueño: se elige una vez y se repite en cada página
const abrir = async () => { const p = await abrirPagina(); if (marca?.length) await p.evaluate(([e, o]) => window.ponerMarca(e, o), [marca, opcionesObjetos(video)]); return p; };
// Con la PC cargada, una página puede tardar minutos o recargarse a mitad: se abre otra en vez de perder la orden. Un error del código no se repite.
const abrirPagina = async (intento = 1) => {
  try { const p = await cargarPagina(); await p.evaluate(() => window.planosDelVideo().planos.length); return p; } catch (e) {
    if (intento === 3 || !/Timeout|context was destroyed|has been closed|crashed/i.test(e.message)) throw e;
    console.log(`La página no abrió (${e.message.split('\n')[0]}); intento ${intento + 1} de 3 · ${seg()}`); return abrirPagina(intento + 1);
  }
};
const cargarPagina = () => abrirProyecto(navegador, {
  esperaMs: 150000,
  url: `${origen}/proyectos/${video}/motor/web/index.html`,
  preparar: (p) => { p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('request', (q) => anotar(q.url())); },
});
const huellaArchivo = (rel) => { const f = path.join(RAIZ, rel); return fs.existsSync(f) ? huellaDe(fs.readFileSync(f, 'base64')) : 'falta'; };
const paginas = [await abrir()];
const info = await paginas[0].evaluate(() => window.planosDelVideo());
if (enObjetos(video)) {
  marca = await paginas[0].evaluate((o) => window.elegirMarca(o), opcionesObjetos(video));
  if (marca.length) await paginas[0].evaluate(([e, o]) => window.ponerMarca(e, o), [marca, opcionesObjetos(video)]);
}
console.log(`${contarMarca(video, marca)} · ${seg()}`);

/* ---------- qué cambió */
const codigo = fs.readFileSync(path.join(aqui, 'escenas.js'), 'utf8');
const montado = fs.readFileSync(path.join(aqui, 'web/main.js'), 'utf8');
if (!montado.includes(codigo)) throw new Error('main.js no lleva el escenas.js actual: corre antes preparar.mjs');
const iniciales = [...cargados].sort();
const tardioCambiado = Object.entries(ficha.tardios).some(([f, h]) => huellaArchivo(f) !== h);
const comun = [iniciales.map((f) => [f, huellaArchivo(f)]), montado.replace(codigo, () => ''),
  ['dibujar.mjs', 'planos.mjs'].map((f) => fs.readFileSync(path.join(aqui, f), 'utf8')), huellaArchivo('package-lock.json'), navegador.version(), info.grafica, huellaMarca(video, marca || [])];
const marcas = huellas({ codigo, info, comun });
const propias = huellas({ codigo, info, propia: true }).map((h) => huellaDe(h, huellaMarca(video, marca || []))); // otra marca: ningún plano guardado vale
const planos = info.planos.map((p, i) => ({ ...p, n: i + 1, huella: marcas[i], propia: propias[i], archivo: path.join(dir, `${marcas[i]}.mp4`) })).filter((p) => p.hasta > p.desde);
for (const n of forzados) if (!planos.some((p) => p.n === n)) throw new Error(`--planos: no hay plano ${n} (van de 1 a ${info.planos.length})`);
const total = planos.at(-1).hasta;
const rehacer = new Set(planos.filter((p) => todo || forzados.includes(p.n) || tardioCambiado || !fs.existsSync(p.archivo) || !ficha.testigos[p.huella]));

/* ---------- reparto entre páginas */
const tope = Math.min(4, procesosDeRender());
async function repartir(tareas, porPagina, hacer) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.max(1, Math.min(tope, Math.ceil(tareas.length / porPagina))) }, async (_, k) => {
    paginas[k] ||= await abrir();
    while (i < tareas.length) { const x = tareas[i]; i += 1; await hacer(paginas[k], x); }
  }));
}
const muestras = (p) => [0, .25, .5, .75, 1].map((k) => Math.round(p.desde + k * (p.hasta - 1 - p.desde)));
const medio = (p) => Math.floor((p.desde + p.hasta) / 2);
const guardarFicha = () => fs.writeFileSync(rutaFicha, JSON.stringify(ficha));

// La tarjeta no dibuja siempre igual: el mismo instante, repetido, mueve hasta 9 de 255 y unos 400 valores en más de 4 (medido; un cambio de color tenue, 600).
// Ese ruido coincide en algún intento; un cambio de verdad, en ninguno.
// Un cambio muy tenue no llega a 4 en ningún punto, pero mueve el color medio de una zona entera: medido, .49 o más; el ruido, .35 o menos en su mejor intento.
const zona = (a, b, ancho) => {
  const suma = new Map();
  for (let j = 0; j < a.length; j += 1) { const p = Math.floor(j / 3); const k = (Math.floor(Math.floor(p / ancho) / 15) * 100 + Math.floor((p % ancho) / 15)) * 3 + j % 3; const z = suma.get(k) || [0, 0]; z[0] += a[j] - b[j]; z[1] += 1; suma.set(k, z); }
  return Math.max(...[...suma.values()].map(([s, n]) => Math.abs(s / n)));
};
const seVeIgual = async (pagina, f, antes, lado, vale) => {
  for (let i = 0; i < 8; i += 1) {
    const ahora = Buffer.from(await pagina.evaluate(async ([t, l]) => { await window.frame(t, 0); return window.testigo(...l); }, [f / 30, lado]), 'base64');
    let movidos = 0; let max = 0;
    for (let j = 0; j < ahora.length; j += 1) { const d = Math.abs(ahora[j] - antes[j]); if (d > 4) movidos += 1; if (d > max) max = d; }
    if (ahora.length === antes.length && vale(movidos, max, () => zona(ahora, antes, lado[0]))) return true;
  }
  return false;
};
// Un fotograma de cada plano guardado se compara con el de entonces: descubre lo que un plano deja cambiado a otro.
await repartir(planos.filter((p) => !rehacer.has(p)), 25, async (pagina, p) => {
  if (!await seVeIgual(pagina, medio(p), Buffer.from(ficha.testigos[p.huella], 'base64'), [54, 96], (movidos) => !movidos)) { rehacer.add(p); console.log(`plano ${p.n}: su código no cambió, pero se ve distinto; se rehace`); }
});
// Cambió algo compartido: si el código del plano es el mismo y cinco fotogramas salen iguales, vale lo ya dibujado.
const libres = new Map(Object.entries(ficha.clips).filter(([h]) => !planos.some((p) => p.huella === h) && fs.existsSync(path.join(dir, `${h}.mp4`)) && fs.existsSync(path.join(dir, `${h}.json`))));
const posibles = todo || tardioCambiado ? [] : planos.filter((p) => rehacer.has(p) && !forzados.includes(p.n)).flatMap((p) => {
  const h = [...libres].find(([, c]) => c.propia === p.propia)?.[0];
  if (!h) return [];
  const c = { ...libres.get(h), cuadros: JSON.parse(fs.readFileSync(path.join(dir, `${h}.json`), 'utf8')) }; libres.delete(h);
  return [{ p, h, c }];
});
await repartir(posibles, 6, async (pagina, { p, h, c }) => {
  for (const [i, f] of muestras(p).entries()) {
    if (!await seVeIgual(pagina, f, Buffer.from(c.cuadros[i], 'base64'), [135, 240], (movidos, max, media) => movidos <= 450 && max <= 12 && media() <= .4)) return;
  }
  fs.renameSync(path.join(dir, `${h}.json`), path.join(dir, `${p.huella}.json`));
  fs.renameSync(path.join(dir, `${h}.mp4`), p.archivo);
  ficha.testigos[p.huella] = ficha.testigos[h]; ficha.clips[p.huella] = { propia: c.propia }; delete ficha.clips[h]; delete ficha.testigos[h];
  rehacer.delete(p); guardarFicha();
});
const pendientes = planos.filter((p) => rehacer.has(p));
const fotogramas = pendientes.reduce((s, p) => s + p.hasta - p.desde, 0);
const cuales = pendientes.length === planos.length ? 'todos' : pendientes.map((p) => `${p.n} en ${(p.desde / 30).toFixed(1)} s`).join(', ');
console.log(pendientes.length ? `Rehago ${pendientes.length} de ${planos.length} planos (${cuales}): ${fotogramas} de ${total} fotogramas · ${seg()}` : `Ningún plano cambió (${planos.length}): solo uno y pongo el audio · ${seg()}`);

/* ---------- dibujo: bloques cortos repartidos; cada plano se codifica en orden */
const BLOQUE = 6;
// setparams: el ffmpeg de Colab convierte el color, pero deja escrita la etiqueta vieja; sin ella, los planos de la PC y los de Colab no casan.
const CODIFICAR = ['-vf', conMarca('scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709', video), '-c:v', 'libx264', '-crf', '15', '-preset', 'veryfast', ...TECHO, ...GRUPO_CERRADO.x264, '-video_track_timescale', '15360'];
function abrirPlano(p) {
  const tmp = path.join(dir, `_${p.huella}.mp4`);
  const cod = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', ...CODIFICAR, tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  cod.stdin.on('error', () => {}); // si ffmpeg cae, lo dice su código de salida
  p.cuadros = {};
  p.cola = new Map();
  p.sigue = p.desde;
  p.hecho = new Promise((ok, mal) => {
    cod.on('error', mal);
    cod.on('close', (c) => (c === 0 ? ok() : mal(new Error(`ffmpeg falló en el plano ${p.n}`))));
  }).then(() => { fs.renameSync(tmp, p.archivo); ficha.testigos[p.huella] = p.testigo; ficha.clips[p.huella] = { propia: p.propia }; fs.writeFileSync(path.join(dir, `${p.huella}.json`), JSON.stringify(muestras(p).map((f) => p.cuadros[f]))); guardarFicha(); });
  p.hecho.catch(() => {}); // el error se recoge al esperar a todos
  p.poner = (f, datos) => {
    p.cola.set(f, datos);
    for (; p.cola.has(p.sigue); p.sigue += 1) { cod.stdin.write(p.cola.get(p.sigue)); p.cola.delete(p.sigue); }
    if (p.sigue === p.hasta) cod.stdin.end();
  };
}
const bloques = pendientes.flatMap((p) => Array.from({ length: Math.ceil((p.hasta - p.desde) / BLOQUE) }, (_, i) => ({ p, a: p.desde + i * BLOQUE, z: Math.min(p.hasta, p.desde + (i + 1) * BLOQUE) })));
await repartir(bloques, 4, async (pagina, { p, a, z }) => {
  if (!p.cola) abrirPlano(p);
  for (let f = a; f < z; f += 1) {
    const [datos, testigo, fino] = await pagina.evaluate(async ([t, m, n]) => [await window.frame(t, 0.95), m ? window.testigo() : null, n ? window.testigo(135, 240) : null], [f / 30, f === medio(p), muestras(p).includes(f)]);
    if (testigo) p.testigo = testigo;
    if (fino) p.cuadros[f] = fino;
    p.poner(f, Buffer.from(datos.split(',')[1], 'base64'));
  }
});
await Promise.all(pendientes.map((p) => p.hecho));
await navegador.close();
await servidor.close();
const dibujado = seg();

/* ---------- unir */
const lista = path.join(dir, '_lista.txt');
const nuevo = path.join(dir, '_final.mp4');
fs.writeFileSync(lista, planos.map((p) => `file '${path.basename(p.archivo)}'`).join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista, '-i', path.join(salida, 'mezcla.wav'),
  '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9,apad', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-t', String(total / 30), '-movflags', '+faststart', nuevo], { stdio: 'inherit' });
const tiempos = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time', '-of', 'csv=p=0', nuevo], { encoding: 'utf8' }).split('\n').map(parseFloat).filter(Number.isFinite).sort((a, b) => a - b);
const roto = tiempos.findIndex((t, i) => Math.abs(t - tiempos[0] - i / 30) > .002);
if (tiempos.length !== total || roto >= 0) throw new Error(`La unión no cuadra: ${tiempos.length} fotogramas de ${total}${roto >= 0 ? `, salto en ${tiempos[roto]} s` : ''}. El video anterior sigue como estaba.`);
fs.renameSync(nuevo, final);
fs.rmSync(lista);

/* ---------- limpieza: solo se guardan los planos del video tal como está */
const vivos = new Set(planos.map((p) => p.huella));
for (const f of fs.readdirSync(dir)) if (f !== 'planos.json' && /\.(mp4|json)$/.test(f) && !vivos.has(f.replace(/\.\w+$/, ''))) fs.rmSync(path.join(dir, f));
ficha.testigos = Object.fromEntries(Object.entries(ficha.testigos).filter(([h]) => vivos.has(h)));
ficha.clips = Object.fromEntries(Object.entries(ficha.clips).filter(([h]) => vivos.has(h)));
const tardios = new Set([...cargados].filter((f) => !iniciales.includes(f))); // pedidos a mitad del dibujo
if (pendientes.length < planos.length) for (const f of Object.keys(ficha.tardios)) tardios.add(f);
ficha.tardios = Object.fromEntries([...tardios].map((f) => [f, huellaArchivo(f)]));
guardarFicha();

// Hojas para el revisor, de 8 fotogramas grandes: h_* (uno por segundo), cortes_* (cómo acaba un plano | cómo empieza el siguiente) y, tras corregir, cambios_*.
const hojas = path.join(salida, 'hojas');
fs.rmSync(hojas, { recursive: true, force: true });
fs.mkdirSync(hojas, { recursive: true });
const hora = (color, extra = '') => `drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=26:fontcolor=${color}:box=1:boxcolor=black${extra}`;
const hoja = (nombre, filtro) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', final, '-vf', filtro, '-fps_mode', 'vfr', '-q:v', '3', path.join(hojas, `${nombre}_%d.jpg`)], { stdio: 'inherit' });
const GRANDE = 'scale=400:-1';
hoja('h', `select='not(mod(n-15,30))',${GRANDE},${hora('yellow')},tile=4x2`);
const deCorte = planos.slice(1).flatMap((p) => [p.desde - 1, p.desde]);
if (deCorte.length) hoja('cortes', `select='${deCorte.map((f) => `eq(n,${f})`).join('+')}',${GRANDE},${hora('yellow')},tile=2x1,tile=2x2:margin=10:padding=26:color=white`);
// Los planos rehechos (hora en amarillo) y su vecino de cada lado (en blanco), a 2 por segundo.
if (pendientes.length && pendientes.length < planos.length) {
  const entre = (l) => l.map((p) => `between(t,${(p.desde / 30 - .001).toFixed(3)},${(p.hasta / 30 - .01).toFixed(3)})`).join('+');
  const cerca = planos.filter((p, i) => [planos[i - 1], p, planos[i + 1]].some((x) => rehacer.has(x)));
  hoja('cambios', `fps=2,select='${entre(cerca)}',${GRANDE},${hora('white')},${hora('yellow', `:enable='${entre(pendientes)}'`)},tile=4x2`);
}
fs.writeFileSync(path.join(hojas, 'guion.txt'), `${info.voz.subtitulos.map((g) => `${g.palabras[0][1].toFixed(1)} s · ${g.palabras.map((p) => p[0]).join(' ')}`).join('\n')}\n`);
console.log(`video listo en ${seg()} (dibujado a los ${dibujado}): ${pendientes.length} de ${planos.length} planos rehechos`);
