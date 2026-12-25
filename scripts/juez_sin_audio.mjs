// =============================================================================
// Prueba sin audio (informe, no compuerta): ¿la imagen cuenta lo mismo que la voz?
//
// Toma 2 fotogramas por frase (sin subtítulos), se los muestra a un modelo de visión
// DISTINTO del que dirigió, SIN el guion, y le pide que diga qué entiende. Después, en una
// segunda llamada, compara esa lectura con el guion frase por frase (0 = no se entiende,
// 1 = a medias, 2 = se entiende). Así el juicio depende del contexto de cada video sin
// reglas de estilo: la vara es el propio guion.
//
// Sin GEMINI_API_KEY deja la hoja de fotogramas y el prompt para revisarlos a mano.
// Uso: npm run juez:sin-audio -- --proyecto=<id>
// =============================================================================
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { RAIZ_REPO as RAIZ, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { leerStoryboard } from './juez_direccion.mjs';
import { abrirNavegador, enColab, pcProtegida } from './equipo_local.mjs';

const dibujaAqui = () => enColab() || !pcProtegida();
const MODELO = process.env.VIDEOCODE_JUEZ_MODELO || 'gemini-2.5-flash';

function claveGemini() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  for (const f of ['.env.local', '.env']) {
    const p = path.join(RAIZ, f);
    if (!fs.existsSync(p)) continue;
    const m = fs.readFileSync(p, 'utf8').match(/^GEMINI_API_KEY=(.+)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  return null;
}

/** Frases del video: las del storyboard si existe; si no, las oraciones de cada beat. */
function frasesDelVideo(anclas, storyboardMd) {
  const lim = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const out = [];
  let inicio = 0;
  const sb = storyboardMd ? leerStoryboard(storyboardMd) : [];
  for (const [id, b] of Object.entries(anclas)) {
    const ws = b.palabras || [];
    // Oraciones por puntuación de la voz.
    let ini = 0;
    for (let i = 0; i < ws.length; i += 1) {
      if (/[.!?]$/.test(ws[i].txt) || i === ws.length - 1) {
        const tramo = ws.slice(ini, i + 1);
        out.push({ beat: id, texto: tramo.map((p) => p.txt).join(' '), t0: inicio + Number(tramo[0].t0), t1: inicio + Number(tramo[tramo.length - 1].t0) + 0.4 });
        ini = i + 1;
      }
    }
    inicio += Number(b.duracion) || 0;
  }
  // Con storyboard, se anota qué imagen se prometió en cada oración (para el informe).
  for (const f of out) {
    const prom = sb.filter((r) => r.beat === f.beat && lim(f.texto).includes(lim(r.frase.split(/…/)[0]).slice(0, 18)));
    if (prom.length) f.prometido = prom.map((r) => r.frase).join(' / ');
  }
  return out;
}

async function capturar(r, tiempos, momentos, dirSalida) {
  const { createServer } = await import('vite');
  const { chromium } = await import('playwright-core');
  const fps = tiempos.fps || 30;
  const servidor = await createServer({ configFile: path.join(RAIZ, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
  let navegador;
  const archivos = [];
  try {
    await servidor.listen();
    navegador = await abrirNavegador(chromium, { carpeta: r.carpetaProyecto });
    const pagina = await navegador.newPage({ viewport: { width: 720, height: 1280 } });
    await pagina.addInitScript((d) => { window.__VIDEOCODE_AUDIO_TIEMPOS__ = d; }, tiempos);
    await pagina.goto(`http://127.0.0.1:${servidor.httpServer.address().port}/proyectos/${r.id}/index.html`, { waitUntil: 'networkidle' });
    await pagina.waitForFunction(() => window.__VIDEOCODE_LISTO__ === true, null, { timeout: 90000 });
    // Prueba ciega: nada de subtítulos.
    await pagina.addStyleTag({ content: '[data-vc-subtitulos]{display:none !important}' });
    for (const [i, t] of momentos.entries()) {
      await pagina.evaluate(([f, v]) => window.irAFrame(f, v), [Math.round(t * fps), fps]);
      const destino = path.join(dirSalida, `f${String(i + 1).padStart(2, '0')}.jpg`);
      await pagina.screenshot({ path: destino, type: 'jpeg', quality: 72 });
      archivos.push(destino);
    }
  } finally {
    await navegador?.close();
    await servidor.close();
  }
  return archivos;
}

async function gemini(clave, partes) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': clave },
    body: JSON.stringify({ contents: [{ parts: partes }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } }),
  });
  if (!res.ok) throw new Error(`Gemini respondió ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  const txt = j.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  return JSON.parse(txt);
}

export async function pruebaSinAudio(id) {
  const r = resolverRutasProyecto(id, RAIZ);
  const tiempos = JSON.parse(fs.readFileSync(path.join(r.carpetaSalida, 'audio_tiempos.json'), 'utf8'));
  const { ANCLAS } = await import(pathToFileURL(path.join(r.carpetaProyecto, 'utileria', 'anclasPalabras.js')).href);
  const rutaSb = path.join(r.carpetaProyecto, 'storyboard.md');
  const frases = frasesDelVideo(ANCLAS, fs.existsSync(rutaSb) ? fs.readFileSync(rutaSb, 'utf8') : null);
  const dir = path.join(r.carpetaSalida, 'sin_audio');
  if (!dibujaAqui()) {
    const { ejecutarEnColab } = await import('./en_colab.mjs');
    const { codigo } = await ejecutarEnColab({ ids: [r.id], sinAudio: true, comando: ['node', 'scripts/juez_sin_audio.mjs', `--proyecto=${r.id}`] });
    if (codigo !== 0) throw new Error('No se pudieron capturar los fotogramas en Colab.');
  } else {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
  }
  // Dos momentos por frase: a media frase y al terminar (lo que el espectador ve al oírla).
  const momentos = frases.flatMap((f) => [f.t0 + (f.t1 - f.t0) * 0.45, f.t1]);
  const imgs = dibujaAqui() ? await capturar(r, tiempos, momentos, dir) : momentos.map((_, i) => path.join(dir, `f${String(i + 1).padStart(2, '0')}.jpg`));
  // Hoja de contacto para revisar a mano (2 columnas por frase).
  const hoja = path.join(r.carpetaSalida, 'sin_audio_hoja.jpg');
  if (dibujaAqui()) try {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, 'f%02d.jpg'), '-vf', `scale=240:-1,tile=8x${Math.ceil(imgs.length / 8)}`, hoja]);
  } catch { /* la hoja es ayuda, no requisito */ }

  const instrucciones = [
    'Eres un espectador que mira un video corto vertical SIN AUDIO y sin subtítulos.',
    `Verás ${frases.length} momentos; cada momento tiene 2 fotogramas (A y B) en orden.`,
    'Para cada momento escribe en español, en una o dos frases, qué crees que te está contando el video en ese momento (no describas colores ni estilo: di la idea).',
    'Si no se entiende, dilo. Responde solo JSON: {"momentos":[{"n":1,"entiendo":"..."}, ...], "resumen":"de qué trata el video en una frase"}.',
  ].join('\n');
  fs.writeFileSync(path.join(dir, 'prompt.txt'), `${instrucciones}\n`);

  const clave = claveGemini();
  const rep = { version: 'juez_sin_audio/1', proyecto: r.id, modelo: clave ? MODELO : null, hoja, frases: frases.length, estado: 'pendiente', momentos: [] };
  if (!clave) {
    rep.motivo = 'Falta GEMINI_API_KEY en .env.local: revisa a mano la hoja (sin subtítulos) con el prompt de sin_audio/prompt.txt.';
  } else {
    const partes = [{ text: instrucciones }];
    frases.forEach((f, i) => {
      partes.push({ text: `Momento ${i + 1}:` });
      for (const k of [0, 1]) partes.push({ inline_data: { mime_type: 'image/jpeg', data: fs.readFileSync(imgs[i * 2 + k]).toString('base64') } });
    });
    const lectura = await gemini(clave, partes);
    const comparacion = await gemini(clave, [{
      text: [
        'Compara lo que entendió un espectador sin audio con lo que dice la voz, momento a momento.',
        'Puntúa cada momento: 2 = la imagen cuenta la misma idea; 1 = a medias o ambiguo; 0 = no se entiende o cuenta otra cosa.',
        'En "falta" di en pocas palabras qué idea de la voz no transmite la imagen (vacío si 2).',
        'Responde solo JSON: {"momentos":[{"n":1,"puntaje":2,"falta":""}, ...]}.',
        `Voz: ${JSON.stringify(frases.map((f, i) => ({ n: i + 1, voz: f.texto })))}`,
        `Lectura sin audio: ${JSON.stringify(lectura.momentos || [])}`,
      ].join('\n'),
    }]);
    rep.estado = 'hecho';
    rep.resumen = lectura.resumen || '';
    rep.momentos = frases.map((f, i) => {
      const l = (lectura.momentos || []).find((m) => Number(m.n) === i + 1) || {};
      const c = (comparacion.momentos || []).find((m) => Number(m.n) === i + 1) || {};
      return { n: i + 1, beat: f.beat, voz: f.texto, prometido: f.prometido || null, entiendo: l.entiendo || '', puntaje: Number(c.puntaje ?? 0), falta: c.falta || '' };
    });
    const suma = rep.momentos.reduce((a, m) => a + m.puntaje, 0);
    rep.puntaje = Math.round((100 * suma) / Math.max(1, 2 * rep.momentos.length));
  }
  fs.writeFileSync(path.join(r.carpetaSalida, 'juez_sin_audio.json'), `${JSON.stringify(rep, null, 2)}\n`);
  return rep;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const id = process.argv.find((a) => a.startsWith('--proyecto='))?.slice(11);
  if (!id) { console.error('Uso: npm run juez:sin-audio -- --proyecto=<id>'); process.exit(1); }
  const rep = await pruebaSinAudio(id);
  if (rep.estado !== 'hecho') {
    console.log(`[sin-audio] ${rep.frases} frases capturadas sin subtítulos → ${path.relative(RAIZ, rep.hoja)}`);
    console.log(`[sin-audio] ${rep.motivo}`);
  } else {
    console.log(`[sin-audio] ${rep.proyecto}: se entiende sin audio ${rep.puntaje}/100 (${rep.modelo}). Resumen que entendió: «${rep.resumen}»`);
    for (const m of rep.momentos.filter((x) => x.puntaje < 2)) console.log(`  ${m.puntaje === 0 ? '✗' : '~'} ${m.beat} «${m.voz.slice(0, 50)}» → entendió «${m.entiendo.slice(0, 80)}»${m.falta ? ` · falta: ${m.falta}` : ''}`);
  }
}
