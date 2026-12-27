// Modo directo (skill vc-directo): un video 3D con código propio, hecho por un solo agente en un chat nuevo.
//
//   npm run directo -- --proyecto=<id> --paso=nuevo                    carpeta, base de personajes y archivos a escribir
//   npm run directo -- --proyecto=<id> --paso=piezas --buscar=cama,cocina   piezas 3D ya hechas, con foto y medidas
//   npm run directo -- --proyecto=<id> --paso=piezas --usar=<video>/<archivo>[,...]   las copia al video y da su import
//   npm run directo -- --proyecto=directo_banco --paso=catalogo        vuelve a retratar todas las piezas (solo si hay nuevas)
//   npm run directo -- --proyecto=<id> --paso=voz                      guion, voz, mezcla y tiempo de cada palabra
//   npm run directo -- --proyecto=<id> --paso=fotos [--fotos="..."]    monta la escena y saca las fotos
//   npm run directo -- --proyecto=<id> --paso=revisar                  cruces, congelados, cuellos forzados y encuadres repetidos
//   npm run directo -- --proyecto=<id> --paso=video                    render, mezcla y nota de estética
//   npm run directo -- --proyecto=<id> --paso=medir                    tiempo y tokens de la sesión más reciente
//
// --esperar-cola se pasa a las órdenes que van a Colab. No pide permisos ni cambia guardianes: eso lo decide el dueño.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { RAIZ_REPO as RAIZ, leerJsonEstricto } from './nucleo_proyectos.mjs';
import { inventario, reutilizar } from './modo_rapido.mjs';
import { leerConsumo, costo } from './informe_gasto.mjs';
import { enColab } from './equipo_local.mjs';

const op = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=') || true]; }));
const id = String(op.proyecto || '');
if (!/^[\w-]+$/.test(id) || !op.paso) { console.error('Uso: npm run directo -- --proyecto=<id> --paso=nuevo|piezas|voz|revisar|fotos|video|medir'); process.exit(1); }
const carpeta = path.join(RAIZ, 'proyectos', id);
const salida = path.join(RAIZ, 'salida', id);
const BASE = path.join(RAIZ, '.agents', 'skills', 'vc-directo', 'base');
const cola = op['esperar-cola'] ? ['--esperar-cola'] : [];

function correr(script, ...args) {
  const r = spawnSync(process.execPath, [path.join('scripts', script), ...args], { cwd: RAIZ, stdio: 'inherit', env: op['en-pc'] ? entornoVozLocal() : process.env });
  if (r.status !== 0) { console.error(`[directo] Se detuvo en ${script}. El motivo está arriba.`); process.exit(r.status || 1); }
}
/** Con --en-pc la voz usa el modelo local (0,6B: el de Colab, 1,7B, no cabe en 4 GB) y las librerías CUDA del entorno. */
function entornoVozLocal() {
  const lib = path.join(RAIZ, '.venv_qwen3', 'lib');
  const cuda = fs.existsSync(lib) ? fs.readdirSync(lib).flatMap((v) => ['cublas', 'cudnn'].map((n) => path.join(lib, v, 'site-packages', 'nvidia', n, 'lib'))).filter((d) => fs.existsSync(d)) : [];
  return { ...process.env, VIDEOCODE_TTS_MOTOR: 'qwen3tts', VIDEOCODE_TTS_MODEL: 'Qwen/Qwen3-TTS-12Hz-0.6B-Base', LD_LIBRARY_PATH: [...cuda, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':') };
}

/** Script propio del video: en Colab, salvo que el dueño ya haya dado permiso para la PC. */
const propio = (archivo) => correr('en_colab.mjs', `--proyecto=${id}`, ...cola, '--', 'node', `proyectos/${id}/motor/${archivo}`);
// --en-pc solo cambia dónde se lanzan las órdenes: abrir el navegador allí sigue exigiendo el permiso del dueño.
const enLaPc = () => Boolean(op['en-pc']);

function escribirGuion() {
  const d = leerJsonEstricto(path.join(carpeta, 'directo.json'), 'directo.json');
  if (!Array.isArray(d.partes) || !d.partes.length) throw new Error('directo.json necesita "partes": [{ "texto", "pausa", "sfx" }]');
  const pista = d.musica || 'fondo_casita_v1';
  const voz = 'libreria/audio/voces/narrador_principal';
  const guion = {
    perfil: 'stupy_doo', estilo: 'estudio3d',
    voz: { motor: 'qwen3tts', sintetizarPorFrase: false, recortarSilencio: true, semilla: 'auto', velocidadVoz: 1, modelo: 'Qwen/Qwen3-TTS-12Hz-0.6B-Base', referenciaWav: `${voz}.wav`, referenciaJson: `${voz}.json`, textoReferencia: null, idioma: 'es', perfil: 'narrador_principal', nivelarRitmoPorBeat: false },
    musica: { pista, archivo: `libreria/audio/musica/${pista}.wav`, loop: true, volumenDb: -16, ducking: { threshold: 0.035, ratio: 4.5, attack: 15, release: 220 }, fadeInSeg: 0.25, fadeOutSeg: 0.45 },
    beats: d.partes.map((p, i) => ({
      id: `beat_${String(i + 1).padStart(2, '0')}`, titularSugerido: d.titulo || id, texto: p.texto, pausaPreSeg: 0, pausaPostSeg: p.pausa ?? 0.15,
      sfx: (p.sfx || []).map(([nombre, enSeg, volumenDb = -14]) => ({ nombre, enSeg, volumenDb, clase: 'ui', sinRotar: true })),
    })),
  };
  fs.writeFileSync(path.join(carpeta, 'guion.json'), `${JSON.stringify(guion, null, 2)}\n`);
}

function medir() {
  const dir = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects', RAIZ.replace(/[^a-zA-Z0-9]/g, '-'));
  const sesion = fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl')).sort((a, b) => fs.statSync(path.join(dir, b)).mtimeMs - fs.statSync(path.join(dir, a)).mtimeMs)[0];
  const sub = path.join(dir, sesion.slice(0, -6), 'subagents');
  const archivos = [path.join(dir, sesion), ...(fs.existsSync(sub) ? fs.readdirSync(sub).filter((f) => f.endsWith('.jsonl')).map((f) => path.join(sub, f)) : [])];
  const precios = JSON.parse(fs.readFileSync(path.join(RAIZ, 'reglas', 'precios_modelos.json'), 'utf8')).modelos;
  let tokens = 0; let usd = 0; let llamadas = 0;
  for (const f of archivos) {
    const r = leerConsumo(fs.readFileSync(f, 'utf8'));
    llamadas += r.llamadas; usd += costo(r.porModelo, precios) || 0;
    for (const v of Object.values(r.porModelo)) tokens += Object.values(v).reduce((a, b) => a + b, 0);
  }
  const primera = fs.readFileSync(path.join(dir, sesion), 'utf8').match(/"timestamp":"([^"]+)"/);
  const min = primera ? Math.round((Date.now() - Date.parse(primera[1])) / 60000) : '?';
  console.log(`[directo] sesión más reciente: ${(tokens / 1e6).toFixed(1)} M de tokens · ~${usd.toFixed(1)} USD de API · ${llamadas} llamadas · ${min} min`);
}

const CATALOGO = path.join(BASE, '..', 'catalogo');
const leerCatalogo = () => JSON.parse(fs.readFileSync(path.join(CATALOGO, 'catalogo.json'), 'utf8'));
const sinTildes = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Busca en el catálogo por nombre o descripción y junta las fotos de lo encontrado en una sola hoja. */
function buscarPiezas(texto) {
  const claves = sinTildes(texto).split(',').map((x) => x.trim()).filter(Boolean);
  const palabras = (x) => ` ${sinTildes(x.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[^\p{L}\d]+/gu, ' '))}`;
  const tiene = (x, c) => new RegExp(` ${c}(s|es)?( |$)`).test(`${palabras(x)} `); // palabra entera: «cama» no es «cámara»
  const nota = (e) => Math.max(0, ...claves.map((c) => (tiene(e.llamada, c) ? 3 : tiene(e.pieza, c) ? 2 : tiene(e.descripcion, c) ? 1 : 0)));
  const todo = leerCatalogo();
  // Cada video se modeló a su tamaño: el adulto más alto de ese video dice por cuánto multiplicar para que mida 1,75.
  const adulto = {};
  for (const e of todo) if (e.nombre.startsWith('persona ')) { const v = e.pieza.split('/')[0]; adulto[v] = Math.max(adulto[v] || 0, e.mide[1]); }
  const escala = (e) => (e.nombre.startsWith('persona ') || !adulto[e.pieza.split('/')[0]] ? '' : ` · escala ${(1.75 / adulto[e.pieza.split('/')[0]]).toFixed(2)}`);
  const lista = todo.map((e) => ({ ...e, nota: nota(e) })).filter((e) => e.nota).sort((a, b) => b.nota - a.nota).slice(0, 30);
  if (!lista.length) { console.log('[piezas] Nada con ese nombre. Prueba otra palabra o constrúyela tú.'); return; }
  lista.forEach((e, i) => console.log(`${i + 1}. ${e.pieza} → ${e.llamada} · ${e.mide.join(' × ')} · base y=${e.base}${escala(e)}${e.partes ? ` · {${e.partes.join(', ')}}` : ''}`));
  const hoja = path.join(salida, 'piezas_hoja.jpg');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'directo-'));
  fs.mkdirSync(salida, { recursive: true });
  lista.forEach((e, i) => fs.copyFileSync(path.join(CATALOGO, 'fotos', e.foto), path.join(tmp, `${String(i).padStart(3, '0')}.jpg`)));
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-start_number', '0', '-i', path.join(tmp, '%03d.jpg'), '-vf', `scale=200:200,drawtext=text='%{eif\\:n+1\\:d}':x=6:y=6:fontsize=26:fontcolor=yellow:box=1:boxcolor=black,tile=6x${Math.ceil(lista.length / 6)}`, '-frames:v', '1', hoja], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  if (r.status === 0) console.log(`[piezas] Míralas en salida/${id}/piezas_hoja.jpg (mismo número). Medidas: ancho × alto × fondo.`);
}

function usarPiezas(texto) {
  const piezas = texto.split(',').map((x) => x.trim());
  reutilizar({ id, piezas });
  const datos = leerCatalogo();
  for (const p of piezas) {
    const [video, ...resto] = p.split('/');
    const e = datos.filter((x) => x.pieza === p);
    const nombres = [...new Set(e.length ? e.map((x) => x.llamada.split('(')[0]) : inventario({ estilo: '3d', todos: true }).find((x) => x.pieza === p)?.exporta || [])];
    console.log(`import { ${nombres.join(', ')} } from '../../utileria/_reuso/${video}/utileria/${resto.join('/')}';`);
  }
  const reuso = path.join(carpeta, 'utileria', '_reuso');
  for (const video of new Set(piezas.map((p) => p.split('/')[0]))) {
    const dir = path.join(reuso, video, 'utileria');
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js') && /export const taller\b/.test(fs.readFileSync(path.join(dir, x), 'utf8')))) console.log(`import { taller } from '../../utileria/_reuso/${video}/utileria/${f}'; // y prestar(taller) al empezar escenario()`);
  }
  console.log('[piezas] Pega esas líneas arriba de escenas.js.');
}

/** Copia todas las piezas 3D a un proyecto de paso, las retrata en Colab y guarda fotos y medidas junto a la skill. */
function hacerCatalogo() {
  const web = path.join(carpeta, 'motor', 'catalogo');
  fs.mkdirSync(web, { recursive: true });
  const DE_BASE = /\/(malla|mano|mano_fina|ojo|oreja|cabeza|pelo|ropa|zapato|agarres|espejo|animar|movimiento|luces|estadoEscena|gestos|fotos)\.js$/; // mejores en @libreria/piezas3d
  const piezas = inventario({ estilo: '3d', todos: true }).filter((p) => !DE_BASE.test(p.pieza) && !p.pieza.startsWith('directo_'));
  for (const p of piezas) { try { reutilizar({ id, piezas: [p.pieza] }); } catch (e) { console.log(`sin copiar: ${p.pieza} (${e.message.slice(0, 90)})`); } }
  fs.writeFileSync(path.join(carpeta, 'utileria', 'anclasPalabras.js'), "const nada = { duracion: 9, palabras: [{ txt: 'x', t0: 0, t1: 1 }] };\nexport const ANCLAS = new Proxy({}, { get: () => nada });\n");
  fs.writeFileSync(path.join(carpeta, 'piezas_banco.json'), JSON.stringify(piezas));
  for (const f of ['pagina.js', 'generar.mjs']) fs.copyFileSync(path.join(CATALOGO, f), path.join(web, f));
  fs.writeFileSync(path.join(web, 'index.html'), '<!doctype html><meta charset="utf-8"><script type="module" src="./pagina.js"></script>');
  propio('catalogo/generar.mjs');
  guardarCatalogo();
}
function guardarCatalogo() {
  const de = path.join(salida, 'catalogo');
  fs.rmSync(path.join(CATALOGO, 'fotos'), { recursive: true, force: true });
  fs.cpSync(path.join(de, 'fotos'), path.join(CATALOGO, 'fotos'), { recursive: true });
  fs.copyFileSync(path.join(de, 'catalogo.json'), path.join(CATALOGO, 'catalogo.json'));
  console.log(`[catálogo] ${leerCatalogo().length} piezas con foto`);
}

if (op.paso === 'nuevo') {
  if (fs.existsSync(path.join(carpeta, 'motor'))) throw new Error(`proyectos/${id}/motor ya existe: usa otro nombre`);
  fs.cpSync(BASE, path.join(carpeta, 'motor'), { recursive: true });
  console.log(`[directo] Escribe proyectos/${id}/directo.json y reescribe proyectos/${id}/motor/escenas.js`);
} else if (op.paso === 'piezas') {
  if (typeof op.usar === 'string') usarPiezas(op.usar); else buscarPiezas(typeof op.buscar === 'string' ? op.buscar : '');
} else if (op.paso === 'catalogo') {
  if (op.guardar) guardarCatalogo(); else hacerCatalogo();
} else if (op.paso === 'voz') {
  escribirGuion();
  const p = `--proyecto=${id}`;
  correr('generar_audio.mjs', p, ...cola, ...(op.forzar ? ['--forzar'] : []));
  correr('generar_anclas_palabras.mjs', p, ...cola);
} else if (op.paso === 'fotos') {
  if (enLaPc() || enColab()) correr('../proyectos/' + id + '/motor/preparar.mjs'); else propio('preparar.mjs');
  const fotos = typeof op.fotos === 'string' ? op.fotos : (() => {
    const fin = leerJsonEstricto(path.join(salida, 'audio_tiempos.json'), 'audio_tiempos.json').beats.at(-1).finSeg;
    return `s:1..${(fin - 1).toFixed(1)}x32`;
  })();
  correr('fotos.mjs', `--proyecto=${id}`, '--pagina=motor/web', `--fotos=${fotos}`, ...cola);
} else if (op.paso === 'revisar') {
  if (enLaPc() || enColab()) correr('../proyectos/' + id + '/motor/preparar.mjs'); else propio('preparar.mjs');
  correr('fotos.mjs', `--proyecto=${id}`, '--pagina=motor/web', '--fotos=s:1', `--codigo=proyectos/${id}/motor/revisar_pagina.js`, '--carpeta=control', ...cola);
} else if (op.paso === 'video') {
  if (enLaPc() || enColab()) { correr('../proyectos/' + id + '/motor/preparar.mjs'); correr('../proyectos/' + id + '/motor/dibujar.mjs'); }
  else { propio('preparar.mjs'); propio('dibujar.mjs'); }
  const r = spawnSync(process.execPath, [path.join('scripts', 'medidor_estetico.mjs'), `--proyecto=${id}`, ...cola], { cwd: RAIZ, stdio: 'inherit' });
  if (r.status !== 0) console.log('[directo] La nota de estética es informativa: el video está en ' + `salida/${id}/${id}.mp4`);
} else if (op.paso === 'medir') medir();
else { console.error(`[directo] Paso desconocido: ${op.paso}`); process.exit(1); }
