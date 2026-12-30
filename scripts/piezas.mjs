// Compuerta de piezas (videos 3D y videos que replican una referencia): ¿se reconoce lo dibujado?
//
// Las demás revisiones miden color, ritmo y texto; ninguna sabe si la piel parece piel. Aquí cada pieza
// clave se captura en grande, SIN rótulos, y un agente nuevo (que no conoce el guion) dice qué ve.
// Después la compara con la referencia, si la hay.
//
//   npm run piezas -- --proyecto=<id>            captura y deja las imágenes en salida/<id>/piezas/
//   npm run piezas -- --proyecto=<id> --pieza=<a,b>   solo esas (para corregir una sin repetir todo)
//   npm run piezas -- --proyecto=<id> --estado   solo dice qué falta
//
// proyectos/<id>/piezas.json (lo escribe quien hace las escenas):
//   { "referencia": "referencias/<nombre>/video.mp4",      // o null si no hay
//     "piezas": [ { "id": "piel", "acepta": ["piel"], "beat": "beat_01", "seg": 1.0,
//                   "recorte": [0, 0.3, 1, 0.5],           // opcional: x, y, ancho, alto (0 a 1)
//                   "referencia": { "seg": 8.2, "recorte": [0, 0.2, 1, 0.6] } } ] }
//
// salida/<id>/piezas/juicio.json (lo escribe el agente que juzga; las claves son los nombres de imagen):
//   { "ciega_ab12cd34.png": { "que_es": "piel de una rodilla", "parece_otra_cosa": null,
//                             "diferencias": ["...", "..."], "grave": false } }
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO as RAIZ, leerJsonOpcional, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { esRapido } from './modo_rapido.mjs';
import { aplicaRitmo } from './auditoria_ritmo.mjs';
import { esEscena3D } from './auditoria_visual.mjs';
import { abrirNavegador, encontrarChromiumOpcional } from './equipo_local.mjs';

export const MIN_PIEZAS = 4;
// Aprobado por el dueño antes de que existiera la regla (2026-12-23). No añadas videos nuevos.
const EXENTOS = ['policoria_dos_pupilas'];
const ESTILOS_3D = ['estudio_3d', '3d_procedural'];
// Personajes de acabado liso a propósito: que su piel o su pelo parezcan de vinilo es un aviso, no un fallo
// (lo aprobó el dueño el 2026-12-23). No vale para objetos, ni con referencia, ni para el 3D realista.
const ESTILOS_MUNECO = ['estudio_3d'];
// Excepción que autorizó el dueño el 2026-12-24, solo para ese video y esas seis piezas: que «recuerden a otra cosa»
// es un aviso. Lo que no se reconoce o tiene un defecto grave sigue bloqueando. No añadas otras sin su permiso.
// El 2026-12-25 autorizó lo mismo para ocho piezas de llamada_voz_clonada.
// El 2026-12-25 autorizó lo mismo para siete piezas de estatura_hijos_pareja.
// El 2026-12-25 autorizó lo mismo para los parecidos no graves de cristiano_otras_decisiones.
const PARECIDOS_COMO_AVISO = {
  cristiano_otras_decisiones: ['cara', 'busto', 'cuerpo_frente', 'cuerpo_espaldas', 'manos_cruzadas', 'manos_cintura', 'manos_trofeo', 'podio', 'copa', 'copa_sostenida', 'balones', 'camiseta_colgada', 'mano_camiseta', 'bota_oro', 'trofeo_liga', 'camiseta_tu', 'sentado_espaldas'],
  mujeres_al_volante: ['botella', 'llaves', 'tapas', 'celular', 'susto_ella', 'guantera'],
  estatura_hijos_pareja: ['dedo_a_camara', 'dedo_sobre_hombro', 'nietos_con_bigote', 'suegra_enojo', 'suegra_triunfo', 'suegra_culpa', 'suegra_nina'],
  llamada_voz_clonada: ['desconocido', 'sueter_que_se_teje', 'tenis', 'bolsa_de_mano', 'falso_abogado', 'etiqueta_cosida', 'fajo_con_hilo', 'maletin'],
  // Autorizado por el dueño en el chat el 2026-12-29, solo para estas cinco piezas de este video.
  sarten_en_llamas: ['fuego', 'jarra_con_manos', 'papas', 'tapa_con_manopla', 'pan_con_queso'],
};

const normal = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const leerTexto = (ruta) => { try { return fs.readFileSync(ruta, 'utf8'); } catch { return ''; } };
const rutas = (id) => {
  const r = resolverRutasProyecto(id, RAIZ);
  return { ...r, config: path.join(r.carpetaProyecto, 'piezas.json'), dir: path.join(r.carpetaSalida, 'piezas') };
};

/** Referencias que nombran los documentos del proyecto (referencias/<nombre>). */
export function referenciasCitadas(textos) {
  const halladas = new Set();
  for (const t of textos) for (const m of t.matchAll(/[Rr]eferencias\/([\w.-]+)/g)) halladas.add(m[1]);
  return [...halladas];
}

function citadasPor(r) {
  return referenciasCitadas(['AVANCE.md', 'estilo.json', 'storyboard.md'].map((f) => leerTexto(path.join(r.carpetaProyecto, f))))
    .filter((n) => fs.existsSync(path.join(RAIZ, 'referencias', n, 'video.mp4')));
}

export function admiteAcabadoMuneco(estilo, referencia) {
  return ESTILOS_MUNECO.includes(estilo) && !referencia;
}
const conMuneco = (r, cfg) => admiteAcabadoMuneco(leerJsonOpcional(path.join(r.carpetaProyecto, '.reparto.json'))?.estilo?.estilo, cfg?.referencia);

export function aplicaPiezas(id) {
  if (!aplicaRitmo(id) || EXENTOS.includes(id)) return false;
  if (esRapido(id)) return false; // sus piezas ya existían; que no haya ninguna nueva lo comprueba motivosModo en el cierre
  const r = rutas(id);
  if (fs.existsSync(r.config)) return true;
  const estilo = leerJsonOpcional(path.join(r.carpetaProyecto, '.reparto.json'))?.estilo?.estilo;
  if (ESTILOS_3D.includes(estilo) || citadasPor(r).length) return true;
  return esEscena3D(r.carpetaProyecto);
}

/** Errores de piezas.json (lista vacía = correcto). */
export function revisarConfig(cfg, citadas = []) {
  if (!cfg) return ['Falta piezas.json: declara las piezas que deben reconocerse solas (formato en scripts/piezas.mjs).'];
  const faltas = [];
  const piezas = Array.isArray(cfg.piezas) ? cfg.piezas : [];
  if (piezas.length < MIN_PIEZAS) faltas.push(`piezas.json: ${piezas.length} pieza(s); se piden ${MIN_PIEZAS} o más, las que más tiempo están en pantalla.`);
  if (new Set(piezas.map((p) => p.id)).size !== piezas.length) faltas.push('piezas.json: hay ids repetidos.');
  for (const p of piezas) {
    if (!/^[\w-]+$/.test(p.id || '')) faltas.push(`piezas.json: id no válido «${p.id}».`);
    if (!Array.isArray(p.acepta) || !p.acepta.some((x) => normal(x).trim())) faltas.push(`piezas.json, «${p.id}»: falta "acepta" (palabras con que se la reconoce).`);
    if (!p.beat || !Number.isFinite(p.seg)) faltas.push(`piezas.json, «${p.id}»: faltan "beat" y "seg".`);
    for (const rec of [p.recorte, p.referencia?.recorte]) {
      if (rec && !(Array.isArray(rec) && rec.length === 4 && rec.every(Number.isFinite) && rec[0] >= 0 && rec[1] >= 0 && rec[2] > 0 && rec[3] > 0 && rec[0] + rec[2] <= 1.001 && rec[1] + rec[3] <= 1.001)) {
        faltas.push(`piezas.json, «${p.id}»: recorte fuera de 0 a 1.`);
      }
    }
  }
  if (!cfg.referencia && citadas.length) faltas.push(`piezas.json: el proyecto cita referencias/${citadas[0]}, pero "referencia" está vacía.`);
  if (cfg.referencia && piezas.filter((p) => Number.isFinite(p.referencia?.seg)).length < 3) {
    faltas.push('piezas.json: con referencia, al menos 3 piezas llevan "referencia.seg" (el momento donde se ve esa misma pieza).');
  }
  return faltas;
}

/** Compara lo que vio el juez con lo que debía verse. `capturas`: [{ id, imagen, conReferencia }]. */
export function revisarJuicio(piezas, capturas, juicio, { muneco = false, parecidos = [] } = {}) {
  const faltas = [];
  const sinJuzgar = [];
  for (const p of piezas) {
    const c = capturas.find((x) => x.id === p.id);
    if (!c) { faltas.push(`«${p.id}»: sin captura.`); continue; }
    const j = juicio?.[c.imagen];
    if (!j?.que_es) { sinJuzgar.push(c.imagen); continue; }
    if (!p.acepta.some((a) => normal(a).trim() && normal(j.que_es).includes(normal(a).trim()))) faltas.push(`«${p.id}» no se reconoce: el juez vio «${j.que_es}».`);
    else if (j.parece_otra_cosa && !parecidos.includes(p.id)) faltas.push(`«${p.id}» parece otra cosa: «${j.parece_otra_cosa}».`);
    if (j.acabado_muneco && !muneco) faltas.push(`«${p.id}» tiene acabado de muñeco y este video no lo admite: «${j.acabado_muneco}».`);
    const dif = Array.isArray(j.diferencias) ? j.diferencias.filter((d) => String(d).trim().length > 10) : [];
    if (c.conReferencia && dif.length < 2) faltas.push(`«${p.id}»: el juez debe anotar 2 diferencias concretas con la referencia.`);
    if (j.grave !== false && j.grave !== true) faltas.push(`«${p.id}»: falta "grave" (true o false).`);
    if (j.grave === true) faltas.push(`«${p.id}» tiene una diferencia o un defecto grave: ${dif[0] || 'ver juicio.json'}`);
  }
  if (sinJuzgar.length) faltas.push(`Sin juzgar: ${sinJuzgar.join(', ')}. Lo hace un agente NUEVO, con el encargo de salida/<id>/piezas/encargo_juez.md.`);
  return faltas;
}

/** Motivos de bloqueo (lista vacía = aprobado). */
export function motivosPiezas(id) {
  if (!aplicaPiezas(id)) return [];
  const r = rutas(id);
  const cfg = leerJsonOpcional(r.config);
  const errores = revisarConfig(cfg, citadasPor(r));
  if (errores.length) return errores;
  const informe = leerJsonOpcional(path.join(r.dir, 'capturas.json'));
  if (!informe || informe.config !== huellaConfig(cfg)) return [`Falta capturar las piezas. Ejecuta: npm run piezas -- --proyecto=${r.id}`];
  return revisarJuicio(cfg.piezas, informe.capturas, leerJsonOpcional(path.join(r.dir, 'juicio.json')), { muneco: conMuneco(r, cfg), parecidos: PARECIDOS_COMO_AVISO[r.id] });
}

/** Acabados de muñeco y parecidos perdonados por el dueño: se cuentan, pero no bloquean. */
export function avisosPiezas(id) {
  const r = rutas(id);
  const juicio = leerJsonOpcional(path.join(r.dir, 'juicio.json'));
  const capturas = leerJsonOpcional(path.join(r.dir, 'capturas.json'))?.capturas || [];
  return [
    ...capturas.filter((c) => PARECIDOS_COMO_AVISO[r.id]?.includes(c.id) && juicio?.[c.imagen]?.parece_otra_cosa)
      .map((c) => `«${c.id}», parecido aceptado por el dueño: «${juicio[c.imagen].parece_otra_cosa}».`),
    ...capturas.filter((c) => juicio?.[c.imagen]?.acabado_muneco).map((c) => `«${c.id}», acabado de muñeco: «${juicio[c.imagen].acabado_muneco}».`),
  ];
}

const huellaConfig = (cfg) => crypto.createHash('sha256').update(JSON.stringify(cfg)).digest('hex').slice(0, 16);

function ffmpeg(...args) {
  const x = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { encoding: 'utf8' });
  if (x.error || x.status !== 0) throw new Error(`ffmpeg: ${x.error?.message || x.stderr.trim()}`);
}
/**
 * ¿Son la misma imagen para cualquier ojo? La tarjeta gráfica redondea distinto unos pocos píxeles cada vez que se abre
 * Chrome (hasta 100 de 921.600, 7 niveles de 255). Sin esto, repetir la captura sin tocar nada anularía el juicio y
 * gastaría otro agente. El margen es mínimo a propósito: cualquier cambio de verdad lo supera.
 */
export function igualALaVista(a, b) {
  const leer = (f) => {
    const x = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 256 * 1024 * 1024 });
    const m = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f], { encoding: 'utf8' });
    return x.status === 0 && m.status === 0 ? { px: x.stdout, tam: m.stdout.trim() } : null;
  };
  const [x, y] = [leer(a), leer(b)];
  if (!x?.px.length || !y || x.tam !== y.tam || x.px.length !== y.px.length) return false;
  let distintos = 0;
  for (let i = 0; i < x.px.length; i += 3) {
    const d = Math.max(Math.abs(x.px[i] - y.px[i]), Math.abs(x.px[i + 1] - y.px[i + 1]), Math.abs(x.px[i + 2] - y.px[i + 2]));
    if (d > 12) return false;
    if (d) distintos += 1;
  }
  return distintos <= x.px.length / 3 / 1000;
}

const filtroRecorte = (rec) => (rec ? `crop=iw*${rec[2]}:ih*${rec[3]}:iw*${rec[0]}:ih*${rec[1]}` : 'null');

export const encargo = (id, capturas, muneco = false) => `# Encargo para el juez de piezas (agente nuevo)

No leas nada más de este proyecto: ni guion, ni storyboard, ni código, ni piezas.json. Si ya hay un \`juicio.json\`, no lo abras: es de otro juez y el tuyo lo sustituye entero. Tu valor es no saber qué debería verse.

**Paso 1, a ciegas.** Abre UNA POR UNA, a tamaño completo:
${capturas.map((c) => `- salida/${id}/piezas/${c.imagen}`).join('\n')}

Escribe de cada una${capturas.some((c) => c.conReferencia) ? ', antes de pasar al paso 2' : ', antes de abrir la siguiente'}:
- \`que_es\`: qué objeto o material es, como se lo dirías a alguien por teléfono.
- \`parece_otra_cosa\`: si recuerda a otro material u objeto (madera, plástico, semillas, maniquí), dilo. Si no, \`null\`.
${muneco ? `- \`acabado_muneco\`: los personajes son muñecos de dibujo 3D a propósito. Si lo único raro es que su piel o su pelo parecen de vinilo, plastilina o porcelana, anótalo aquí y no en \`parece_otra_cosa\`. Solo vale para piel y pelo: los objetos, y las formas mal hechas (dedos como bolitas, cortes, piezas sueltas, un agarre que no sujeta), van en \`parece_otra_cosa\` o en \`grave\`. Si no hay nada, \`null\`.
` : ''}${capturas.some((c) => c.conReferencia) ? `
**Paso 2, contra la referencia.** Abre los pares (izquierda: referencia; derecha: lo nuestro):
${capturas.filter((c) => c.conReferencia).map((c) => `- salida/${id}/piezas/${c.par}  →  ${c.imagen}`).join('\n')}

- \`diferencias\`: las 2 o más diferencias que más se notan en forma, textura, unión entre partes, sombra y escala. No hables de márgenes ni de textos.
- No cambies lo que escribiste a ciegas.
` : `- \`diferencias\`: los defectos que ves, comparando con el objeto real que conoces.`}
- \`grave\`: true si un espectador lo notaría en 2 segundos (material equivocado, partes sueltas o flotando, juntas visibles, manos sin dedos).

Guarda \`salida/${id}/piezas/juicio.json\` con esta forma, una entrada por imagen:

\`\`\`json
{ "${capturas[0].imagen}": { "que_es": "...", "parece_otra_cosa": null,${muneco ? ' "acabado_muneco": null,' : ''} "diferencias": ["...", "..."], "grave": false } }
\`\`\`

No arregles nada ni suavices el juicio para que pase.
`;

/** Captura cada pieza en grande y sin rótulos; con referencia, arma el par izquierda/derecha. */
export async function capturarPiezas(id, solo = null, { entornoCompartido = null } = {}) {
  const r = rutas(id);
  const cfg = leerJsonOpcional(r.config);
  const errores = revisarConfig(cfg, citadasPor(r));
  if (errores.length) throw new Error(errores.join('\n'));
  const video = cfg.referencia && path.join(RAIZ, cfg.referencia.replace(/^Referencias\//, 'referencias/')); // los proyectos antiguos la citan con mayúscula
  if (video && !fs.existsSync(video)) throw new Error(`No existe la referencia: ${cfg.referencia}`);
  const tiempos = JSON.parse(fs.readFileSync(path.join(r.carpetaSalida, 'audio_tiempos.json'), 'utf8'));
  const fps = tiempos.fps || 30;
  fs.mkdirSync(r.dir, { recursive: true });
  const desconocida = solo?.find((x) => !cfg.piezas.some((p) => p.id === x));
  if (desconocida) throw new Error(`piezas.json no tiene «${desconocida}». Hay: ${cfg.piezas.map((p) => p.id).join(', ')}`);
  // Se conservan las demás solo si piezas.json es el mismo; si cambió, no se sabe a qué corresponden.
  const previo = leerJsonOpcional(path.join(r.dir, 'capturas.json'));
  const capturas = solo && previo?.config === huellaConfig(cfg) ? previo.capturas.filter((c) => !solo.includes(c.id)) : [];
  const pedidas = capturas.length ? cfg.piezas.filter((p) => solo.includes(p.id)) : cfg.piezas;

  const esCompartido = Boolean(entornoCompartido?.url && entornoCompartido?.navegador);
  let servidor = null;
  let navegador = entornoCompartido?.navegador || null;
  let url = entornoCompartido?.url || null;
  let pagina = null;
  try {
    if (!esCompartido) {
      const { createServer } = await import('vite');
      const { chromium } = await import('playwright-core');
      servidor = await createServer({ configFile: path.join(RAIZ, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
      await servidor.listen();
      // El mismo Chromium que usa `cerrar`: con otro, la misma pieza sale distinta y se pierde el juicio.
      const ejecutable = encontrarChromiumOpcional(chromium);
      navegador = await abrirNavegador(chromium, { ...(ejecutable ? { executablePath: ejecutable } : {}), carpeta: r.carpetaProyecto });
      url = `http://127.0.0.1:${servidor.httpServer.address().port}/proyectos/${r.id}/index.html`;
    }
    pagina = await navegador.newPage({ viewport: { width: 720, height: 1280 } });
    await pagina.addInitScript((d) => { window.__VIDEOCODE_AUDIO_TIEMPOS__ = d; }, tiempos);
    await pagina.goto(url, { waitUntil: 'domcontentloaded' });
    await pagina.waitForFunction(() => window.__VIDEOCODE_LISTO__ === true, null, { timeout: 90000 });
    // En 3D los rótulos son HTML encima del lienzo: se ocultan para que no delaten la respuesta.
    if (await pagina.evaluate(() => Boolean(document.querySelector('canvas')))) {
      await pagina.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
    }
    for (const p of pedidas) {
      const beat = tiempos.beats.find((b) => b.id === p.beat);
      if (!beat || p.seg < 0 || p.seg > beat.duracionSeg) throw new Error(`«${p.id}»: ${p.beat} no llega al segundo ${p.seg}.`);
      await pagina.evaluate(([f, v]) => window.irAFrame(f, v), [Math.round((beat.inicioSeg + p.seg) * fps), fps]);
      const cruda = path.join(r.dir, '_cruda.png');
      const recortada = path.join(r.dir, '_recortada.png');
      await pagina.screenshot({ path: cruda });
      ffmpeg('-i', cruda, '-vf', filtroRecorte(p.recorte), '-frames:v', '1', recortada);
      // El nombre sale del contenido: si la pieza cambia, el juicio anterior deja de valer. No revela qué es.
      const anterior = previo?.capturas?.find((c) => c.id === p.id)?.imagen;
      const sigueIgual = anterior && fs.existsSync(path.join(r.dir, anterior)) && igualALaVista(path.join(r.dir, anterior), recortada);
      const imagen = sigueIgual ? anterior : `ciega_${crypto.createHash('sha256').update(p.id).update(fs.readFileSync(recortada)).digest('hex').slice(0, 10)}.png`;
      if (sigueIgual) fs.rmSync(recortada); else fs.renameSync(recortada, path.join(r.dir, imagen));
      fs.rmSync(cruda);
      const conReferencia = Boolean(video && Number.isFinite(p.referencia?.seg));
      const par = conReferencia ? `par_${imagen.slice(6)}` : null;
      if (par) {
        ffmpeg('-ss', String(p.referencia.seg), '-i', video, '-i', path.join(r.dir, imagen), '-filter_complex',
          `[0:v]${filtroRecorte(p.referencia.recorte)},scale=-2:1000,setsar=1[a];[1:v]scale=-2:1000,setsar=1,pad=iw+16:ih:16:0:white[b];[a][b]hstack`,
          '-frames:v', '1', path.join(r.dir, par));
      }
      capturas.push({ id: p.id, imagen, par, conReferencia });
    }
  } finally {
    if (pagina) {
      try { await pagina.close?.(); } catch { /* mejor esfuerzo */ }
    }
    if (!esCompartido) {
      await navegador?.close();
      await servidor?.close();
    }
  }
  // Al final y no al principio: si la captura se corta, siguen las de antes con su juicio.
  const vigentes = new Set(capturas.flatMap((c) => [c.imagen, c.par]));
  for (const f of fs.readdirSync(r.dir)) if (/^(ciega_|par_).*\.png$/.test(f) && !vigentes.has(f)) fs.rmSync(path.join(r.dir, f));
  const mezcladas = [...capturas].sort((a, b) => (a.imagen < b.imagen ? -1 : 1));
  fs.writeFileSync(path.join(r.dir, 'capturas.json'), `${JSON.stringify({ version: 'piezas/1', proyecto: r.id, config: huellaConfig(cfg), capturas }, null, 2)}\n`);
  fs.writeFileSync(path.join(r.dir, 'encargo_juez.md'), encargo(r.id, mezcladas, conMuneco(r, cfg)));
  return capturas;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const id = process.argv.find((a) => a.startsWith('--proyecto='))?.slice(11);
  if (!id) { console.error('Uso: npm run piezas -- --proyecto=<id> [--pieza=<a,b>] [--estado]'); process.exit(1); }
  try {
    if (!process.argv.includes('--estado')) {
    await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { sinAudio: true });
      const solo = process.argv.find((a) => a.startsWith('--pieza='))?.slice(8).split(',').filter(Boolean);
      const c = await capturarPiezas(id, solo?.length ? solo : null);
      for (const x of c.filter((y) => solo?.includes(y.id))) console.log(`[piezas] «${x.id}» → salida/${id}/piezas/${x.par || x.imagen}`);
      if (solo?.length) process.exit(0); // corrigiendo una pieza: el juicio viene cuando estén todas
      console.log(`[piezas] ${c.length} capturas en salida/${id}/piezas/. Juez: un agente nuevo con salida/${id}/piezas/encargo_juez.md`);
    }
    const motivos = motivosPiezas(id);
    for (const a of avisosPiezas(id)) console.log(`[piezas] aviso · ${a}`);
    if (motivos.length) { console.error(`[piezas] ${id}: pendiente`); for (const m of motivos) console.error(`- ${m}`); process.exit(1); }
    console.log(`[piezas] ${id}: ${aplicaPiezas(id) ? 'todas se reconocen' : 'no aplica a este video'}`);
  } catch (e) { console.error(`[piezas] ${e.message}`); process.exit(1); }
}
