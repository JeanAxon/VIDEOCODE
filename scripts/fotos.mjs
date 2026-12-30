// Fotos rápidas de cualquier momento del video, para mirar y corregir mientras se dibuja. Es la ÚNICA forma de sacarlas:
// sustituye a los scripts que cada agente se fabricaba. Corre en Colab, reparte las fotos entre varias páginas y trae el resultado.
//
//   npm run fotos -- --proyecto=<id> --fotos="04:3.1,04:choques:tapa,13:2..4x6"
//
// Cada momento, separado por comas (al final admite :nombre):
//   04:3.1       segundo 3.1 del beat 4            04:choques   cuando la voz dice «choques»
//   04:2..4x6    6 fotos repartidas del 2 al 4     04           5 fotos a lo largo del beat
//   s:5.2        segundo 5.2 de toda la página     s:0..6x8     8 fotos repartidas (para muestras, sin beats)
//   v:cara_risa  vista con nombre de un banco de piezas (window.__VISTAS__)
// Opciones:
//   --pagina=banco | --pagina=muestras/oreja   otra página del proyecto en vez del video
//   --limpio                 sin rótulos ni textos, solo el dibujo
//   --recorte=x,y,ancho,alto --escala=2        acerca un detalle con más resolución (sobre 720×1280)
//   --codigo=<archivo.js>    se ejecuta en cada foto; imprime lo que devuelva. Recibe `importar('utileria/x.js')` y `foto`
//   --redibujar              con --codigo: vuelve a dibujar después, para probar un cambio sin tocar el video
//   --carpeta=<nombre>       guarda en salida/<id>/fotos/<nombre> (por defecto «ultima», que se reemplaza)
//   --png                    sin compresión (por defecto JPEG de alta calidad, que baja mucho antes)
// Qué mirar: primero la hoja, y a tamaño completo solo las fotos que haya que juzgar. Las piezas (banco, vistas y recortes) se
// abren siempre completas: su conjunto se llama «comparar» y el guardián de lecturas no pide pasar antes por él.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolverRutasProyecto, RAIZ_REPO as RAIZ } from './nucleo_proyectos.mjs';
import { abrirNavegador } from './equipo_local.mjs';
import { abrirProyecto, procesosDeRender, repartir } from './paginas_paralelas.mjs';

const MAX_FOTOS = 48;
const POR_HOJA = 8;
const MIN_POR_PAGINA = 3; // construir una escena cuesta segundos y cada foto, décimas: partir más no compensa
const OPCIONES = ['proyecto', 'fotos', 'pagina', 'limpio', 'recorte', 'escala', 'codigo', 'codigo64', 'redibujar', 'carpeta', 'png', 'local', 'confirmar-local', 'esperar-cola'];

const plano = (s) => String(s).normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
const dos = (n) => String(Number(n.toFixed(2)));
const archivoDe = (s) => s.replace(/[^\p{L}\p{N}_.-]/gu, '_');

/** Convierte lo escrito en --fotos en momentos concretos: { grupo, seg (absoluto) | vista, nombre }. */
export function leerMomentos(texto, { tiempos = null, anclas = null } = {}) {
  const salida = [];
  const mal = (t, por) => { throw new Error(`[fotos] «${t}»: ${por}`); };
  for (const trozo of String(texto || '').split(',').map((x) => x.trim()).filter(Boolean)) {
    const [donde, cuando = '', ...resto] = trozo.split(':');
    const nombre = resto.join('_').trim();
    if (donde === 'v') {
      if (!cuando) mal(trozo, 'falta el nombre de la vista');
      salida.push({ grupo: 'vistas', vista: cuando, nombre: nombre || cuando });
      continue;
    }
    let beat = null;
    if (donde !== 's') {
      if (!tiempos?.beats?.length) mal(trozo, 'el proyecto aún no tiene tiempos de voz; usa s:<segundo>');
      beat = tiempos.beats.find((b) => b.id === donde || (/^\d+$/.test(donde) && Number(/(\d+)$/.exec(b.id)?.[1]) === Number(donde)));
      if (!beat) mal(trozo, `no existe el beat «${donde}»`);
    }
    const corto = beat ? donde.replace(/^beat_/, '').padStart(2, '0') : 's';
    const poner = (t, n) => {
      if (beat && (t < 0 || t > beat.duracionSeg)) mal(trozo, `${beat.id} dura ${dos(beat.duracionSeg)} s`);
      // El último fotograma del beat, no el primero del siguiente.
      const local = beat ? Math.min(t, beat.duracionSeg - 1.01 / (tiempos.fps || 30)) : t;
      salida.push({ grupo: beat ? beat.id : 's', seg: (beat ? beat.inicioSeg : 0) + Math.max(0, local), nombre: n || `${corto}_${dos(t)}` });
    };
    const rango = /^(\d+(?:\.\d+)?)\.\.(\d+(?:\.\d+)?)x(\d+)$/.exec(cuando);
    if (rango) {
      const [a, b, n] = rango.slice(1).map(Number);
      if (n < 2 || n > MAX_FOTOS) mal(trozo, `pide entre 2 y ${MAX_FOTOS} fotos`);
      for (let i = 0; i < n; i += 1) { const t = a + ((b - a) * i) / (n - 1); poner(t, nombre && `${nombre}_${dos(t)}`); }
    } else if (/^\d+(\.\d+)?$/.test(cuando)) poner(Number(cuando), nombre);
    else if (!cuando && beat) for (const p of [0.08, 0.25, 0.5, 0.75, 0.92]) poner(beat.duracionSeg * p, '');
    else if (!cuando || !beat) mal(trozo, 'falta el segundo');
    else {
      const palabras = anclas?.[beat.id]?.palabras || [];
      const p = palabras.find((x) => plano(x.txt) === plano(cuando));
      if (!p) mal(trozo, palabras.length ? `la voz no dice eso en ${beat.id}. Dice: ${palabras.map((x) => x.txt).join(' ')}` : 'el proyecto no tiene anclas de palabras; usa el segundo');
      poner(p.t0 + 0.1, nombre || `${corto}_${cuando}`);
    }
  }
  if (!salida.length) throw new Error('[fotos] Falta --fotos="04:3.1,04:palabra,13:2..4x6"');
  if (salida.length > MAX_FOTOS) throw new Error(`[fotos] ${salida.length} fotos son demasiadas para mirarlas bien; máximo ${MAX_FOTOS}.`);
  const vistos = new Map();
  for (const m of salida) { // dos fotos nunca comparten archivo
    const base = archivoDe(m.nombre); const n = (vistos.get(base) || 0) + 1; vistos.set(base, n);
    m.nombre = n > 1 ? `${base}_${n}` : base;
  }
  return salida;
}

/** Agrupa por beat y parte los grupos grandes, para que todas las páginas trabajen. */
export function hacerTandas(momentos, paginas) {
  const grupos = new Map();
  for (const m of momentos) grupos.set(m.grupo, [...(grupos.get(m.grupo) || []), m]);
  const tope = Math.max(MIN_POR_PAGINA, Math.ceil(momentos.length / paginas));
  const tandas = [];
  for (const g of grupos.values()) {
    const orden = [...g].sort((a, b) => (a.seg ?? 0) - (b.seg ?? 0));
    const partes = Math.ceil(orden.length / tope);
    for (let i = 0; i < partes; i += 1) tandas.push(orden.slice(Math.round((i * orden.length) / partes), Math.round(((i + 1) * orden.length) / partes)));
  }
  return tandas.sort((a, b) => b.length - a.length);
}

export function leerRecorte(texto) {
  if (!texto) return null;
  const v = texto.split(',').map(Number);
  const [x, y, width, height] = v;
  if (v.length !== 4 || v.some((n) => !Number.isFinite(n)) || x < 0 || y < 0 || width < 1 || height < 1 || x + width > 720 || y + height > 1280) throw new Error('[fotos] --recorte=x,y,ancho,alto dentro de 720×1280');
  return { x, y, width, height };
}

function leerOpciones(argv) {
  const o = {};
  for (const a of argv) {
    const m = /^--([\w-]+)(?:=([\s\S]*))?$/.exec(a);
    if (!m || !OPCIONES.includes(m[1])) throw new Error(`[fotos] Opción desconocida: ${a}. Las opciones están al principio de scripts/fotos.mjs.`);
    o[m[1]] = m[2] ?? true;
  }
  for (const k of ['proyecto', 'fotos']) if (typeof o[k] !== 'string' || !o[k].trim()) throw new Error('[fotos] Uso: npm run fotos -- --proyecto=<id> --fotos="04:3.1,04:palabra,13:2..4x6"');
  o.pagina = o.pagina === undefined ? '' : String(o.pagina).replace(/\/?(index\.html)?$/, '');
  o.carpeta = o.carpeta === undefined ? 'ultima' : String(o.carpeta);
  if (o.pagina && !/^[\w-]+(\/[\w-]+)*$/.test(o.pagina)) throw new Error('[fotos] --pagina es una carpeta del proyecto, p. ej. banco o muestras/oreja');
  if (!/^[\w-]+$/.test(o.carpeta)) throw new Error('[fotos] --carpeta solo lleva letras, números, _ y -');
  o.escala = Number(o.escala ?? 1);
  if (!(o.escala >= 1 && o.escala <= 3)) throw new Error('[fotos] --escala va de 1 a 3');
  o.recorte = leerRecorte(o.recorte);
  return o;
}

async function preparar(o) {
  const r = resolverRutasProyecto(o.proyecto, RAIZ);
  if (!o.pagina && fs.existsSync(path.join(r.carpetaProyecto, 'motor', 'escenas.js'))) throw new Error(`[fotos] Este video es Flash 3D: npm run directo -- --proyecto=${r.id} --paso=fotos --donde-haya (momentos en vc-directo)`);
  if (!fs.existsSync(path.join(r.carpetaProyecto, o.pagina, 'index.html'))) throw new Error(`[fotos] No existe proyectos/${path.posix.join(r.id, o.pagina, 'index.html')}`);
  let tiempos = null;
  try { tiempos = JSON.parse(fs.readFileSync(path.join(r.carpetaSalida, 'audio_tiempos.json'), 'utf8')); } catch { /* las muestras no lo necesitan */ }
  const rutaAnclas = path.join(r.carpetaProyecto, 'utileria', 'anclasPalabras.js');
  const anclas = fs.existsSync(rutaAnclas) ? (await import(pathToFileURL(rutaAnclas).href)).ANCLAS : null;
  return { r, tiempos, momentos: leerMomentos(o.fotos, { tiempos, anclas }), dir: path.join(r.carpetaSalida, 'fotos', o.carpeta) };
}

/** Quita las fotos de la vez anterior: mezcladas con las nuevas, se acaba juzgando una imagen vieja. */
function vaciar(dir) {
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (/\.(png|jpg)$/.test(f)) fs.rmSync(path.join(dir, f));
}

const ERROR_MS = 30_000; // medir los cruces de una foto tarda 15 s como mucho
/** Tiempo de sobra: lo normal es 1 s por foto y hasta 15 s cuando además mide cruces. */
export const limiteSeg = (fotos) => Number(process.env.VIDEOCODE_FOTOS_MAX_SEG) || 180 + 30 * fotos;

/** ¿Son fotos de una pieza o de un detalle? Esas se juzgan una a una, nunca en miniatura. */
export const sonPiezas = (o, momentos) => /^banco(?:\/|$)/.test(o.pagina) || Boolean(o.recorte) || momentos.some((m) => m.vista);

async function hacerHojas(navegador, dir, hechas, ext, base) {
  const hojas = [];
  if (hechas.length < 2) return hojas;
  const total = Math.ceil(hechas.length / POR_HOJA);
  for (let h = 0; h < total; h += 1) {
    const lote = hechas.slice(h * POR_HOJA, (h + 1) * POR_HOJA);
    const col = Math.min(4, lote.length);
    const p = await navegador.newPage({ viewport: { width: col * 360, height: 640 } });
    const img = (m) => `data:image/${ext === 'png' ? 'png' : 'jpeg'};base64,${fs.readFileSync(path.join(dir, `${m.nombre}.${ext}`)).toString('base64')}`;
    await p.setContent(`<style>*{margin:0}body{background:#000;display:grid;grid-template-columns:repeat(${col},360px)}figure{position:relative}img{width:360px;display:block}b{position:absolute;left:4px;top:4px;font:18px sans-serif;color:#ff0;background:#000b;padding:2px 5px}</style>${lote.map((m) => `<figure><img src="${img(m)}"><b>${m.nombre}</b></figure>`).join('')}`);
    const nombre = total > 1 ? `${base}_${h + 1}.jpg` : `${base}.jpg`;
    await p.screenshot({ path: path.join(dir, nombre), type: 'jpeg', quality: 90, fullPage: true });
    await p.close();
    hojas.push(nombre);
  }
  return hojas;
}

async function sacar(o, { r, tiempos, momentos, dir }) {
  const inicio = performance.now();
  const { createServer } = await import('vite');
  const { chromium } = await import('playwright-core');
  const codigo = o.codigo64 ? Buffer.from(o.codigo64, 'base64').toString('utf8') : null;
  const ext = o.png ? 'png' : 'jpg';
  const fps = tiempos?.fps || 30;
  fs.mkdirSync(dir, { recursive: true });
  vaciar(dir);
  const errores = new Map();
  const anotar = (t) => errores.set(t, (errores.get(t) || 0) + 1);
  // Un error de una escena puede dejar la página esperando para siempre: si tras él no sale ninguna foto, se corta y se enseña.
  let avance = 0;
  let relojError = null;
  const vigilarError = (e) => {
    // Un error de sintaxis impide que la página llegue a cargar: no hay nada que esperar.
    if (e?.name === 'SyntaxError') { console.error(`[fotos] Cortado: la página no carga.\n${[...errores.keys()].join('\n')}`); process.exit(1); }
    const antes = avance;
    relojError ||= setTimeout(() => {
      relojError = null;
      if (avance !== antes) return;
      console.error(`[fotos] Cortado: la página falló y no avanza.\n${[...errores.keys()].join('\n')}`);
      process.exit(1);
    }, ERROR_MS);
  };
  const servidor = await createServer({ configFile: path.join(RAIZ, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, logLevel: 'silent' });
  let navegador = null;
  try {
    await servidor.listen();
    navegador = await abrirNavegador(chromium, { carpeta: r.carpetaProyecto, ...(o.pagina ? { gpu: true } : {}) });
    const base = `http://127.0.0.1:${servidor.httpServer.address().port}/proyectos/${r.id}`;
    const url = `${base}/${o.pagina ? `${o.pagina}/` : ''}index.html`;
    const abrir = async () => {
      const p = await abrirProyecto(navegador, { url, tiempos, deviceScaleFactor: o.escala, preparar: async (q) => {
        q.on('pageerror', (e) => { anotar((e.stack || e.message).slice(0, 700)); vigilarError(e); });
        q.on('console', (m) => { if (m.type() === 'error' && !/favicon\.ico/.test(m.location().url)) anotar(`${m.text().slice(0, 400)}${/Failed to load/.test(m.text()) ? ` ${m.location().url}` : ''}`); });
      } }).catch((e) => { throw new Error(`${e.message.split('\n')[0]}\n${[...errores.keys()].join('\n')}`); });
      if (o.limpio) await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
      return p;
    };
    const paginas = Math.min(6, procesosDeRender());
    const hechas = (await repartir(hacerTandas(momentos, paginas), abrir, async (p, tanda) => {
      for (const m of tanda) {
        const t = performance.now();
        const seg = m.vista ? await p.evaluate(([v, tt]) => {
          const x = window.__VISTAS__?.[v];
          if (!x) throw new Error(`no existe la vista «${v}». Hay: ${Object.keys(window.__VISTAS__ || {}).join(', ') || 'ninguna'}`);
          return (tt?.find((b) => b.id === x.beat)?.inicioSeg ?? 0) + x.seg;
        }, [m.vista, tiempos?.beats || null]) : m.seg;
        const ir = () => p.evaluate(([f, v]) => window.irAFrame(f, v), [Math.round(seg * fps), fps]);
        await ir();
        if (codigo) {
          m.dato = await p.evaluate(async ([js, raiz, foto]) => {
            const importar = (x) => import(/* @vite-ignore */ `${raiz}/${x}`);
            return new Function('importar', 'foto', `return (async () => {${js}\n})()`)(importar, foto);
          }, [codigo, base, m.nombre]);
          if (o.redibujar) await ir();
        }
        await p.screenshot({ path: path.join(dir, `${m.nombre}.${ext}`), ...(ext === 'png' ? {} : { type: 'jpeg', quality: 95 }), ...(o.recorte ? { clip: o.recorte } : {}) });
        m.ms = performance.now() - t;
        avance += 1;
      }
      return tanda;
    }, paginas)).flat();
    const orden = momentos.filter((m) => hechas.includes(m));
    if (codigo) fs.writeFileSync(path.join(dir, 'datos.json'), JSON.stringify(Object.fromEntries(orden.map((m) => [m.nombre, m.dato ?? null])))); // entero: en pantalla se recorta
    const piezas = sonPiezas(o, momentos);
    const hojas = await hacerHojas(navegador, dir, orden, ext, piezas ? 'comparar' : 'hoja');
    const rel = path.relative(RAIZ, dir).split(path.sep).join('/');
    for (const m of orden) console.log(`${rel}/${m.nombre}.${ext} · ${(m.ms / 1000).toFixed(1)} s${m.dato === undefined || m.dato === null ? '' : ` · ${JSON.stringify(m.dato).slice(0, 3000)}`}`);
    for (const h of hojas) console.log(`${rel}/${h} · ${piezas ? 'solo para comparar: abre cada foto completa' : 'MÍRALA PRIMERO; después abre completas solo las fotos que haya que juzgar'}`);
    for (const [t, n] of errores) console.log(`ERROR de la página${n > 1 ? ` (×${n})` : ''}: ${t}`);
    console.log(`[fotos] ${orden.length} foto(s) en ${((performance.now() - inicio) / 1000).toFixed(0)} s`);
    return errores.size === 0;
  } finally {
    clearTimeout(relojError);
    await navegador?.close();
    await servidor.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.includes('--donde-haya')) { // como en `directo`: la gráfica de la PC si Colab está ocupado; si no, Colab con turno
      const { spawnSync } = await import('node:child_process'), yo = ['scripts/fotos.mjs', ...process.argv.slice(2).filter((a) => !/^--(donde-haya|esperar-cola)$/.test(a))], lanzar = (a) => spawnSync(process.execPath, a, { cwd: RAIZ, stdio: 'inherit' }).status ?? 1;
      const local = lanzar(['scripts/permiso_dueno.mjs', '--colab-ocupado', '--', 'node', ...yo]); process.exit(local === 75 ? lanzar([...yo, '--esperar-cola']) : local);
    }
    const o = leerOpciones(process.argv.slice(2));
    const plan = await preparar(o); // antes de enviar: un beat o una palabra mal escritos se avisan al instante y sin gastar Colab
    if (typeof o.codigo === 'string') {
      o.codigo64 = fs.readFileSync(path.resolve(o.codigo)).toString('base64');
      process.argv = [...process.argv.filter((a) => !a.startsWith('--codigo=')), `--codigo64=${o.codigo64}`];
    }
    vaciar(plan.dir);
    await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { sinAudio: true, devolver: [path.relative(RAIZ, plan.dir).split(path.sep).join('/')] });
    // Si una página se queda pensando para siempre, se corta aquí (en la PC y en Colab): al salir, Playwright cierra el navegador.
    const limite = limiteSeg(plan.momentos.length);
    // unref: si la página falla, la orden acaba en el acto; antes este reloj la dejaba viva hasta 19 minutos, con Colab ocupado.
    const reloj = setTimeout(() => { console.error(`[fotos] Cortado: más de ${limite} s para ${plan.momentos.length} foto(s). Alguna escena no termina de dibujarse o de medirse; pide menos momentos para encontrar cuál.`); process.exit(124); }, limite * 1000).unref();
    process.exitCode = (await sacar(o, plan)) ? 0 : 1;
    clearTimeout(reloj);
  } catch (e) { console.error(e.message.split('\n').filter((x) => !/UtilityScript|eval at evaluate/.test(x)).slice(0, 12).join('\n')); process.exitCode = 1; }
}
