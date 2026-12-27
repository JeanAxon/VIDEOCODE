// Modo directo (skill vc-directo): un video 3D con código propio, hecho por un solo agente en un chat nuevo.
//
//   npm run directo -- --proyecto=<id> --paso=nuevo                    carpeta, base de personajes y archivos a escribir
//   npm run directo -- --proyecto=<id> --paso=voz                      guion, voz, mezcla y tiempo de cada palabra
//   npm run directo -- --proyecto=<id> --paso=fotos [--fotos="..."]    monta la escena y saca las fotos
//   npm run directo -- --proyecto=<id> --paso=video                    render, mezcla y nota de estética
//   npm run directo -- --proyecto=<id> --paso=medir                    tiempo y tokens de la sesión más reciente
//
// --esperar-cola se pasa a las órdenes que van a Colab. No pide permisos ni cambia guardianes: eso lo decide el dueño.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { RAIZ_REPO as RAIZ, leerJsonEstricto } from './nucleo_proyectos.mjs';
import { leerConsumo, costo } from './informe_gasto.mjs';
import { enColab } from './equipo_local.mjs';

const op = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=') || true]; }));
const id = String(op.proyecto || '');
if (!/^[\w-]+$/.test(id) || !op.paso) { console.error('Uso: npm run directo -- --proyecto=<id> --paso=nuevo|voz|fotos|video|medir'); process.exit(1); }
const carpeta = path.join(RAIZ, 'proyectos', id);
const salida = path.join(RAIZ, 'salida', id);
const BASE = path.join(RAIZ, '.agents', 'skills', 'vc-directo', 'base');
const cola = op['esperar-cola'] ? ['--esperar-cola'] : [];

function correr(script, ...args) {
  const r = spawnSync(process.execPath, [path.join('scripts', script), ...args], { cwd: RAIZ, stdio: 'inherit' });
  if (r.status !== 0) { console.error(`[directo] Se detuvo en ${script}. El motivo está arriba.`); process.exit(r.status || 1); }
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

if (op.paso === 'nuevo') {
  if (fs.existsSync(path.join(carpeta, 'motor'))) throw new Error(`proyectos/${id}/motor ya existe: usa otro nombre`);
  fs.cpSync(BASE, path.join(carpeta, 'motor'), { recursive: true });
  console.log(`[directo] Escribe proyectos/${id}/directo.json y reescribe proyectos/${id}/motor/escenas.js`);
} else if (op.paso === 'voz') {
  escribirGuion();
  const p = `--proyecto=${id}`;
  correr('generar_audio.mjs', p, ...cola);
  correr('generar_anclas_palabras.mjs', p, ...cola);
} else if (op.paso === 'fotos') {
  if (enLaPc() || enColab()) correr('../proyectos/' + id + '/motor/preparar.mjs'); else propio('preparar.mjs');
  const fotos = typeof op.fotos === 'string' ? op.fotos : (() => {
    const fin = leerJsonEstricto(path.join(salida, 'audio_tiempos.json'), 'audio_tiempos.json').beats.at(-1).finSeg;
    return `s:1..${(fin - 1).toFixed(1)}x32`;
  })();
  correr('fotos.mjs', `--proyecto=${id}`, '--pagina=motor/web', `--fotos=${fotos}`, ...cola);
} else if (op.paso === 'video') {
  if (enLaPc() || enColab()) { correr('../proyectos/' + id + '/motor/preparar.mjs'); correr('../proyectos/' + id + '/motor/dibujar.mjs'); }
  else { propio('preparar.mjs'); propio('dibujar.mjs'); }
  const r = spawnSync(process.execPath, [path.join('scripts', 'medidor_estetico.mjs'), `--proyecto=${id}`, ...cola], { cwd: RAIZ, stdio: 'inherit' });
  if (r.status !== 0) console.log('[directo] La nota de estética es informativa: el video está en ' + `salida/${id}/${id}.mp4`);
} else if (op.paso === 'medir') medir();
else { console.error(`[directo] Paso desconocido: ${op.paso}`); process.exit(1); }
