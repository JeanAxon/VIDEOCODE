// Plan vivo AUTOGENERADO de `cuenta_congelada`: deduce el estado real desde el disco
// y reescribe las zonas automáticas de TRASPASO_cuenta_congelada.md. No gasta tokens.
//
// Uso (desde cualquier carpeta):
//   node proyectos/cuenta_congelada/actualizar_estado.mjs              → recalcula y escribe una vez
//   node proyectos/cuenta_congelada/actualizar_estado.mjs --vigilar    → lo mantiene fresco en segundo plano
//   node proyectos/cuenta_congelada/actualizar_estado.mjs --visto=1-4  → marca "revisado con visión" (actos 1–4, 5-8, 9-12, 13-16, 17-21)
//   node proyectos/cuenta_congelada/actualizar_estado.mjs --visto=mp4  → marca el MP4 como verificado fotograma a fotograma
//   node proyectos/cuenta_congelada/actualizar_estado.mjs --visto=qa   → el autor acepta las puertas de QA en fallo
//   node proyectos/cuenta_congelada/actualizar_estado.mjs --json       → imprime el estado para scripts
//
// Regla: las zonas entre <!-- AUTO:...:INICIO --> y <!-- AUTO:...:FIN --> NO se editan a mano; este script las reemplaza.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR_PROYECTO = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(DIR_PROYECTO, '..', '..');
const ID = 'cuenta_congelada';
const DIR_SALIDA = path.join(RAIZ, 'salida', ID);
const RUTA_MD = path.join(DIR_PROYECTO, 'TRASPASO_cuenta_congelada.md');
const RUTA_MARCAS = path.join(DIR_PROYECTO, '.estado_plan.json');
const RUTA_MUSICA = path.join(RAIZ, 'libreria', 'audio', 'musica', 'fondo_hielo_v1.wav');
const RUTA_MAPA = path.join(RAIZ, 'MAPA_PROYECTO.md');
const TOTAL_BEATS = 21;

const ACTOS = [
  { id: '1-4', nombre: 'Acto 1 · gancho (beats 1–4)', cmd: 'node scripts/ver_beats.mjs --proyecto=cuenta_congelada --beats=1..4' },
  { id: '5-8', nombre: 'Acto 2 · por qué (beats 5–8)', cmd: 'node scripts/ver_beats.mjs --proyecto=cuenta_congelada --beats=5..8' },
  { id: '9-12', nombre: 'Acto 3 · peligro (beats 9–12)', cmd: 'node scripts/ver_beats.mjs --proyecto=cuenta_congelada --beats=9..12' },
  { id: '13-16', nombre: 'Acto 4 · deshielo (beats 13–16)', cmd: 'node scripts/ver_beats.mjs --proyecto=cuenta_congelada --beats=13..16' },
  { id: '17-21', nombre: 'Actos 5–6 · país y cierre (beats 17–21)', cmd: 'node scripts/ver_beats.mjs --proyecto=cuenta_congelada --beats=17..21' },
];

function parsearArgs(argv) {
  const out = { vigilar: false, json: false, visto: null };
  for (const a of argv) {
    if (a === '--vigilar') out.vigilar = true;
    else if (a === '--json') out.json = true;
    else if (a.startsWith('--visto=')) out.visto = a.slice('--visto='.length).trim().toLowerCase();
  }
  return out;
}

function leerMarcas() {
  try { return JSON.parse(fs.readFileSync(RUTA_MARCAS, 'utf8')); } catch { return { visto: {} }; }
}

function guardarMarcas(marcas) {
  fs.writeFileSync(RUTA_MARCAS, JSON.stringify(marcas, null, 2) + '\n', 'utf8');
}

/** Marca como revisados los actos indicados ("1-4", "5", "17-21", "todo") u otras evidencias ("mp4", "qa"). */
function marcarVisto(espec) {
  const marcas = leerMarcas();
  marcas.visto = marcas.visto || {};
  const ahora = new Date().toISOString();
  if (espec === 'todo') {
    for (const a of ACTOS) marcas.visto[a.id] = ahora;
  } else if (espec === 'mp4' || espec === 'qa') {
    marcas.visto[espec] = ahora;
  } else {
    const m = /^(\d+)(?:-(\d+))?$/.exec(espec);
    if (!m) throw new Error(`--visto no reconocido: "${espec}". Usa 1-4, 5-8, 9-12, 13-16, 17-21, todo, mp4 o qa.`);
    const d = Number(m[1]);
    const h = Number(m[2] || m[1]);
    const acto = ACTOS.find((a) => {
      const [ad, ah] = a.id.split('-').map(Number);
      return d <= ah && h >= ad;
    });
    if (!acto) throw new Error(`--visto=${espec} no coincide con ningún acto.`);
    marcas.visto[acto.id] = ahora;
  }
  guardarMarcas(marcas);
}

function procesosRelevantes() {
  const ps = "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | ForEach-Object { $_.CommandLine }";
  try {
    const r = spawnSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8', timeout: 20000 });
    const lineas = String(r.stdout || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const proyectoDe = (l) => (l.match(/--proyecto=(\S+)/) || [null, '?'])[1];
    const audio = lineas.filter((l) => l.includes('generar_audio.mjs'));
    const render = lineas.filter((l) => l.includes('render_video.mjs'));
    return {
      ttsMio: audio.filter((l) => proyectoDe(l) === ID).length,
      renderMio: render.filter((l) => proyectoDe(l) === ID).length,
      renderAjeno: render.filter((l) => proyectoDe(l) !== ID).map(proyectoDe),
      ttsAjeno: audio.filter((l) => proyectoDe(l) !== ID).length,
    };
  } catch {
    return { ttsMio: 0, renderMio: 0, renderAjeno: [], ttsAjeno: 0, desconocido: true };
  }
}

function calcularEstado({ conProcesos = true } = {}) {
  const stat = (r) => { try { return fs.statSync(r); } catch { return null; } };
  const existe = (r) => Boolean(stat(r));
  const mtime = (r) => { const s = stat(r); return s ? s.mtimeMs : 0; };
  const json = (r) => { try { return JSON.parse(fs.readFileSync(r, 'utf8')); } catch { return null; } };
  const marca = (ms) => new Date(ms).toLocaleString('es-EC', { hour12: false });

  // --- fuentes del proyecto (lo que obliga a re-renderizar si cambia)
  const rutasFuentes = [];
  for (const f of ['proyecto.js', 'proyecto.json', 'guion.json', 'index.html']) rutasFuentes.push(path.join(DIR_PROYECTO, f));
  const dirBeats = path.join(DIR_PROYECTO, 'beats');
  const dirUtileria = path.join(DIR_PROYECTO, 'utileria');
  const lista = (d) => (existe(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.js')).sort().map((f) => path.join(d, f)) : []);
  const rutasBeats = lista(dirBeats);
  const rutasUtileria = lista(dirUtileria);
  const maxMtime = (rutas) => rutas.reduce((m, r) => Math.max(m, mtime(r)), 0);
  const fuenteReciente = Math.max(maxMtime(rutasFuentes), maxMtime(rutasBeats), maxMtime(rutasUtileria));

  // --- evidencias
  const guion = json(path.join(DIR_PROYECTO, 'guion.json'));
  const nGuion = guion && Array.isArray(guion.beats) ? guion.beats.length : 0;
  const statMusica = stat(RUTA_MUSICA);

  const tiempos = json(path.join(DIR_SALIDA, 'audio_tiempos.json'));
  const beatsTiempos = tiempos && Array.isArray(tiempos.beats) ? tiempos.beats : [];
  const dirCache = path.join(DIR_SALIDA, 'cache_audio');
  const wavs = existe(dirCache) ? fs.readdirSync(dirCache).filter((f) => /^beat_\d+\.wav$/.test(f)).length : 0;
  const vocesListas = beatsTiempos.filter((b) => b.archivoVoz && existe(path.join(RAIZ, b.archivoVoz))).length;
  const statMezcla = stat(path.join(DIR_SALIDA, 'mezcla.wav'));
  const ttsListo = beatsTiempos.length === TOTAL_BEATS && vocesListas === TOTAL_BEATS && Boolean(statMezcla) && statMezcla.size > 1000;

  let anclas = null;
  const rutaAnclas = path.join(dirUtileria, 'anclasPalabras.js');
  try {
    const src = fs.readFileSync(rutaAnclas, 'utf8');
    anclas = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
  } catch { anclas = null; }
  const nAnclas = anclas ? Object.keys(anclas).length : 0;
  const anclasFresco = Boolean(anclas) && mtime(rutaAnclas) >= mtime(path.join(DIR_SALIDA, 'audio_tiempos.json'));
  const beatsAnclas = anclas ? Object.values(anclas) : [];
  const conBomba = beatsAnclas.filter((b) => typeof b.tBomba === 'number' && (b.palabras || []).some((p) => p.clave === 'bomba')).length;
  const bombasListo = nAnclas === TOTAL_BEATS && conBomba === TOTAL_BEATS;

  const rutaQa = path.join(DIR_SALIDA, 'qa_resultados.json');
  const qa = json(rutaQa);
  const qaFresco = Boolean(qa) && mtime(rutaQa) >= mtime(rutaAnclas) && mtime(rutaQa) >= maxMtime(rutasBeats);
  const resumenQa = qa && qa.resumen ? qa.resumen : null;
  const puntajeQa = qa && qa.formula_stupy_doo ? qa.formula_stupy_doo.puntaje_100 : null;
  const puertasFallo = qa && Array.isArray(qa.reglas) ? qa.reglas.filter((r) => r.es_puerta && r.estado === 'fallo') : [];
  const marcas = leerMarcas().visto || {};

  const mtimeUtileria = maxMtime(rutasUtileria);
  const revision = ACTOS.map((a) => {
    const [d, h] = a.id.split('-').map(Number);
    const propios = rutasBeats.filter((r) => {
      const n = Number((r.match(/beat_(\d+)\.js$/) || [null, 0])[1]);
      return n >= d && n <= h;
    });
    const visto = marcas[a.id] || 0;
    return {
      ...a,
      listo: propios.length === h - d + 1 && visto > 0 && visto >= maxMtime(propios),
      utileriaPosterior: visto > 0 && mtimeUtileria > visto,
    };
  });

  const rutaMp4 = path.join(DIR_SALIDA, `${ID}.mp4`);
  const statMp4 = stat(rutaMp4);
  const mp4Existe = Boolean(statMp4) && statMp4.size > 100000;
  const mp4Fresco = mp4Existe && statMp4.mtimeMs >= Math.max(fuenteReciente, mtime(path.join(DIR_SALIDA, 'mezcla.wav')), mtime(path.join(DIR_SALIDA, 'audio_tiempos.json')));
  const mp4Visto = mp4Fresco && (marcas.mp4 || 0) >= statMp4.mtimeMs;
  const mezclaPro = existe(path.join(DIR_SALIDA, 'mezcla_base.wav')) && existe(path.join(DIR_SALIDA, 'mezcla_pro.wav')) && mtime(path.join(DIR_SALIDA, 'mezcla_pro.wav')) >= mtime(rutaAnclas);
  const tokens = existe(path.join(DIR_SALIDA, 'gasto_tokens.json'));
  let enMapa = false;
  try { enMapa = fs.readFileSync(RUTA_MAPA, 'utf8').includes(`| \`${ID}\``); } catch { enMapa = false; }

  const proc = conProcesos ? procesosRelevantes() : { ttsMio: 0, renderMio: 0, renderAjeno: [], ttsAjeno: 0 };
  const relojAdelantado = fuenteReciente > Date.now() + 60000;

  const CMD = {
    tts: 'node scripts/generar_audio.mjs --proyecto=cuenta_congelada',
    anclas: 'npm run anclas:palabras -- --proyecto=cuenta_congelada',
    bombas: 'node proyectos/cuenta_congelada/utileria/definir_bombas.mjs',
    qa: 'node scripts/auditoria_qa.mjs --proyecto=cuenta_congelada',
    mezcla: 'npm run mezcla:pro -- --proyecto=cuenta_congelada --publicar',
    render: 'node scripts/render_video.mjs --proyecto=cuenta_congelada --incremental',
    tokens: 'node scripts/registrar_tokens.mjs --proyecto=cuenta_congelada --fase=creacion --modelo=<modelo> --tokens-in=<N> --tokens-out=<N> --nota="cuenta_congelada"',
    mapa: 'node scripts/actualizar_mapa.mjs',
  };

  const pasos = [];
  const add = (id, etiqueta, listo, evidencia, accion, comando = '') => pasos.push({ id, etiqueta, listo: Boolean(listo), evidencia, accion, comando });

  add('A1', 'Guion nuevo de 21 beats', nGuion === TOTAL_BEATS, `${nGuion}/${TOTAL_BEATS} beats en guion.json`, 'Editar guion.json (registrar el cambio en NOTAS).');
  add('A2', 'Música nueva (huella sonora distinta)', Boolean(statMusica) && statMusica.size > 1000000, statMusica ? `fondo_hielo_v1.wav · ${(statMusica.size / 1048576).toFixed(1)} MB` : 'falta fondo_hielo_v1.wav', 'python scripts/generar_fondo_hielo.py (con el venv de TTS si el python del sistema no tiene numpy).');
  add('A3', 'Voz TTS completa', ttsListo, ttsListo ? `21/21 voces · mezcla.wav base lista` : `${wavs}/21 wavs en cache_audio${proc.ttsMio ? ' · TTS EN CURSO' : ' · TTS detenido'}`, 'Lanzar el TTS (reanuda por caché de hashes; ~2,5 min por beat).', CMD.tts);
  add('A4', 'Anclas de palabras alineadas', anclasFresco && nAnclas === TOTAL_BEATS, anclas ? `${nAnclas} beats${anclasFresco ? ' · al día' : ' · MÁS ANTIGUAS que el audio: regenerar'}` : 'falta anclasPalabras.js', 'Alinear palabra por palabra con faster_whisper.', CMD.anclas);
  add('A5', 'Palabras bomba marcadas (tBomba)', bombasListo && anclasFresco, anclas ? `${conBomba}/${TOTAL_BEATS} beats con bomba` : 'sin anclas', 'Correr el post-proceso de anclas (siempre después del paso A4).', CMD.bombas);
  for (const r of revision) {
    add('B', `Revisión visual: ${r.nombre}`, r.listo, r.listo ? `revisado ${marca(marcas[r.id])}` : 'sin revisar (o beats cambiados después de revisar)', 'Correr el ver:beats del acto, ABRIR ver_beats.png con visión, corregir lo que falle y marcar con --visto.', r.cmd);
  }
  add('C1', 'QA de guion ejecutado', qaFresco, qa ? `Stupy Doo ${puntajeQa ?? 'N/D'}/100 · puertas ${resumenQa ? resumenQa.puertas_aprobadas : '?'}/${resumenQa ? resumenQa.puertas_totales : '?'} · en fallo: ${puertasFallo.length ? puertasFallo.map((r) => r.nombre).join('; ') : 'ninguna'}` : 'sin qa_resultados.json', 'Ejecutar la auditoría QA.', CMD.qa);
  add('C2', 'Puertas de QA en fallo resueltas o aceptadas', qaFresco && (puertasFallo.length === 0 || Boolean(marcas.qa)), !qaFresco ? 'pendiente (primero C1)' : puertasFallo.length === 0 ? 'sin puertas en fallo' : marcas.qa ? `aceptadas por el autor ${marca(marcas.qa)}` : `${puertasFallo.length} puerta(s) en fallo pendientes`, 'Corregir guion/pausas o, si el autor lo acepta, marcar con --visto=qa.', '');
  add('C3', 'Mezcla profesional publicada', mezclaPro, mezclaPro ? 'mezcla_pro.wav publicado en mezcla.wav' : 'mezcla base sin masterizar', 'Masterizar a −14 LUFS / ≤ −1,5 dBTP.', CMD.mezcla);
  add('C4', 'MP4 renderizado y al día', mp4Fresco, mp4Existe ? `${(statMp4.size / 1048576).toFixed(1)} MB · ${marca(statMp4.mtimeMs)}${mp4Fresco ? '' : ' · DESACTUALIZADO respecto al código'}` : 'sin MP4', 'Lanzar el render incremental (antes: comprobar que no hay otro render activo).', CMD.render);
  add('C5', 'MP4 verificado fotograma a fotograma', mp4Visto, mp4Visto ? `verificado ${marca(marcas.mp4)}` : 'sin verificar', 'Extraer 5–6 fotogramas con ffmpeg, mirarlos y marcar con --visto=mp4.', `ffmpeg -ss <segundo> -i salida/cuenta_congelada/${ID}.mp4 -frames:v 1 -y frame.png`);
  add('C6', 'Gasto de tokens registrado y mapa actualizado', tokens && enMapa, `${tokens ? 'tokens ok' : 'falta gasto_tokens'} · ${enMapa ? 'mapa ok' : 'falta mapa'}`, 'Registrar el gasto real de la sesión y refrescar el mapa.', `${CMD.tokens}  y  ${CMD.mapa}`);

  const siguiente = pasos.find((p) => !p.listo) || null;
  const listos = pasos.filter((p) => p.listo).length;
  const alertas = [];
  if (proc.ttsMio && !ttsListo) alertas.push(`TTS de este proyecto EN CURSO (${wavs}/21 wavs). No lanzar otro a la vez; esperar.`);
  if (!proc.ttsMio && !ttsListo && wavs > 0 && wavs < TOTAL_BEATS) alertas.push('El TTS quedó a medias: relanzar (reanuda por caché).');
  if (proc.renderMio) alertas.push('Render de este proyecto EN CURSO: no editar beats/utilería hasta que termine.');
  if (proc.renderAjeno.length) alertas.push(`Hay otro render activo en el repo (${[...new Set(proc.renderAjeno)].join(', ')}): no lanzar un segundo render (GPU compartida).`);
  if (proc.ttsAjeno) alertas.push(`Otro TTS ajeno activo (${proc.ttsAjeno}): la GPU va más lenta, es normal.`);
  for (const r of revision) if (r.utileriaPosterior && r.listo) alertas.push(`La utilería compartida cambió después de revisar ${r.id}: revisar si afecta a ese acto.`);
  if (mp4Existe && !mp4Fresco) alertas.push('El MP4 está DESACTUALIZADO respecto al código/audio: repetir el render incremental.');
  if (relojAdelantado) alertas.push('Hay archivos del proyecto con hora FUTURA (reloj del equipo adelantado): las comparaciones de frescura pueden mentir.');

  return { pasos, siguiente, alertas, proc, wavs, listos, total: pasos.length, generado: new Date() };
}

function textoPlan(e) {
  const filas = e.pasos.map((p) => `| ${p.listo ? '[x]' : '[ ]'} | ${p.id} | ${p.etiqueta} | ${p.listo ? 'LISTO' : 'PENDIENTE'} | ${p.evidencia} |`);
  return [
    '<!-- AUTO:PLAN:INICIO -->',
    '> **Zona autogenerada** por `actualizar_estado.mjs` — no editar a mano. Cada casilla se deduce de evidencia real en disco.',
    '',
    `Progreso: **${e.listos}/${e.total} pasos listos** · Actualizado: ${e.generado.toLocaleString('es-EC', { hour12: false })}`,
    '',
    '| Hecho | Id | Paso | Estado | Evidencia |',
    '|---|---|---|---|---|',
    ...filas,
    '',
    '<!-- AUTO:PLAN:FIN -->',
  ].join('\n');
}

function textoEstado(e) {
  const s = e.siguiente;
  const lineas = [
    '<!-- AUTO:ESTADO:INICIO -->',
    '## 8. ESTADO ACTUAL (autogenerado)',
    '',
    `_(actualizado automáticamente: ${e.generado.toLocaleString('es-EC', { hour12: false })} — refrescar con \`node proyectos/cuenta_congelada/actualizar_estado.mjs\`)_`,
    '',
    `**Progreso: ${e.listos}/${e.total} pasos listos.**`,
    '',
    '**Para el modelo que retoma (3 líneas):**',
    '1. Ejecuta el "siguiente paso" de abajo tal cual (o espera si hay algo EN CURSO).',
    '2. Lo que revise con visión márcalo con `--visto=…` (eso apaga su casilla solo). Si corriges código, el sistema vuelve a pedir la revisión del acto afectado.',
    '3. No edites este archivo a mano salvo la sección 9 (NOTAS). Nada más que recordar: el estado vive en el disco.',
    '',
    '### ▶ SIGUIENTE PASO',
    '',
  ];
  if (!s) {
    lineas.push('**Todo listo: el video está renderizado y verificado.** Pendiente solo la publicación (decisión del autor).');
  } else {
    lineas.push(`**${s.id} — ${s.etiqueta}.** ${s.accion}`);
    if (s.comando) lineas.push('', '```bash', s.comando, '```');
  }
  lineas.push('', '### Orden de los pasos restantes', '');
  const restantes = e.pasos.filter((p) => !p.listo);
  lineas.push(restantes.length ? restantes.map((p) => `${p.id} · ${p.etiqueta} — ${p.evidencia}`).join('\n\n') : '—');
  lineas.push('', '### Alertas vigentes', '');
  lineas.push(e.alertas.length ? e.alertas.map((a) => `- ⚠ ${a}`).join('\n') : '- Ninguna.');
  lineas.push('', '### Cómo marcar revisiones hechas (1 comando, 0 tokens)', '', '```bash',
    `node proyectos/cuenta_congelada/actualizar_estado.mjs --visto=1-4     # acto revisado con visión (también 5-8, 9-12, 13-16, 17-21, todo)`,
    'node proyectos/cuenta_congelada/actualizar_estado.mjs --visto=mp4    # MP4 verificado fotograma a fotograma',
    'node proyectos/cuenta_congelada/actualizar_estado.mjs --visto=qa     # el autor acepta las puertas de QA en fallo',
    '```', '', '<!-- AUTO:ESTADO:FIN -->');
  return lineas.join('\n');
}

function reemplazarZona(md, nombre, nuevo) {
  const ini = `<!-- AUTO:${nombre}:INICIO -->`;
  const fin = `<!-- AUTO:${nombre}:FIN -->`;
  const re = new RegExp(`${ini.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${fin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
  if (re.test(md)) return md.replace(re, nuevo);
  return `${md.replace(/\s*$/, '')}\n\n${nuevo}\n`;
}

function escribirMd(e) {
  let md = '';
  try { md = fs.readFileSync(RUTA_MD, 'utf8'); } catch { md = '# TRASPASO — `cuenta_congelada`\n'; }
  const nuevo = reemplazarZona(reemplazarZona(md, 'PLAN', textoPlan(e)), 'ESTADO', textoEstado(e));
  if (nuevo !== md) fs.writeFileSync(RUTA_MD, nuevo, 'utf8');
  return nuevo !== md;
}

function main() {
  const args = parsearArgs(process.argv.slice(2));
  if (args.visto) marcarVisto(args.visto);
  const estado = calcularEstado();
  if (args.json) {
    console.log(JSON.stringify({ generado: estado.generado, listos: estado.listos, total: estado.total, wavs: estado.wavs, siguiente: estado.siguiente, alertas: estado.alertas, pasos: estado.pasos }, null, 2));
    return;
  }
  escribirMd(estado);
  const s = estado.siguiente;
  console.log(`[estado_plan] ${estado.listos}/${estado.total} listos · siguiente: ${s ? `${s.id} ${s.etiqueta}` : 'ninguno'}`);
  if (args.vigilar) {
    let anterior = JSON.stringify(estado.pasos) + JSON.stringify(estado.alertas);
    let ticks = 0;
    const bucle = () => {
      ticks += 1;
      const e = calcularEstado({ conProcesos: ticks % 4 === 0 });
      const firma = JSON.stringify(e.pasos) + JSON.stringify(e.alertas);
      if (firma !== anterior) {
        anterior = firma;
        escribirMd(e);
        const sig = e.siguiente;
        console.log(`[estado_plan] ${new Date().toLocaleTimeString('es-EC', { hour12: false })} ${e.listos}/${e.total} listos · siguiente: ${sig ? `${sig.id} ${sig.etiqueta}` : 'ninguno'}`);
      }
      setTimeout(bucle, 2000);
    };
    console.log('[estado_plan] vigilando en segundo plano (Ctrl+C para detener)…');
    setTimeout(bucle, 2000);
  }
}

main();
