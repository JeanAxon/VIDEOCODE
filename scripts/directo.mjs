// Modo directo (skill vc-directo): un video 3D con código propio, hecho por un solo agente en un chat nuevo.
//
//   npm run directo -- --proyecto=<id> --paso=nuevo                    carpeta, base de personajes y archivos a escribir
//   npm run directo -- --proyecto=<id> --paso=inventario               lo que ya existe para este guion, en una lista corta y una hoja numerada
//   npm run directo -- --proyecto=<id> --paso=inventario --usar=3,7,12 copia esas y deja sus import en motor/escenas.js
//   npm run directo -- --proyecto=<id> --paso=piezas --buscar=cama,cocina   buscar algo suelto, 3D o 2D, con foto y medidas
//   npm run directo -- --proyecto=<id> --paso=piezas --usar=<video>/<archivo>[,...]   las copia al video y da su import
//                                                       (--familia=mesa: todas sus variantes · --todas: también las defectuosas)
//   npm run directo -- --proyecto=<id> --paso=lecciones --sobre=tela    reglas cortas antes de dibujar algo nuevo (y --paso=leccion: directo_lecciones.mjs)
//   npm run directo -- --proyecto=<id> --paso=banco [--pieza=<archivo.js>#<crearAlgo>,...]   hoja de prueba de las piezas nuevas de ese video, de cualquier modo
//   npm run directo -- --proyecto=<id> --paso=guardar                  suma al catálogo las piezas nuevas o cambiadas de ese video (de cualquier modo)
//   npm run directo -- --proyecto=<id> --paso=aprobar --confirmado-en-chat   el dueño aprobó el video: sus piezas pasan a recomendadas
//   npm run directo -- --proyecto=<id> --paso=marcar --pieza=<video>/<archivo>#<nombre> [--motivo="..."]   defectuosa; sin motivo, se le quita
//   npm run directo -- --proyecto=directo_banco --paso=catalogo        vuelve a retratar todas las piezas de todos los videos, sin quitar ninguna
//   npm run directo -- --proyecto=directo_banco --paso=catalogo2d      vuelve a retratar lo 2D de la librería (si se le añadió algo)
//   npm run directo -- --proyecto=<id> --paso=voz                      guion, voz, mezcla y tiempo de cada palabra
//   npm run directo -- --proyecto=<id> --paso=fotos [--fotos="..."]    monta la escena y saca las fotos
//   npm run directo -- --proyecto=<id> --paso=revisar                  cruces, congelados, cuellos forzados y encuadres repetidos
//   npm run directo -- --proyecto=<id> --paso=video                    dibuja los planos que cambiaron, une, mezcla y nota de estética
//                                                       (--todo: todos · --planos=3,7: esos aunque no cambien)
//   npm run directo -- --proyecto=<id> --paso=medir                    tiempo y tokens de la sesión más reciente
//
// --esperar-cola se pasa a las órdenes que van a Colab. No pide permisos ni cambia guardianes: eso lo decide el dueño.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { avisosPausas, leerPausas } from './pausas_voz.mjs';
import { RAIZ_REPO as RAIZ, leerJsonEstricto, leerJsonOpcional, vozDeProyecto } from './nucleo_proyectos.mjs';
import { inventario, reutilizar } from './modo_rapido.mjs';
import { musicaDirecto, sonidosDirecto } from './directo_musica.mjs';
import { PISTA_MISTERIO } from './musica_misterio.mjs';
import { CARPETA, aprobar, buscar, claveDe, deFamilia, escalas, escribirCatalogo, leerCatalogo, marcar, porGuardar, sinTildes, sumar, sumar2d } from './directo_catalogo.mjs';
import { ARCHIVO, anotar, deLaSkill, elegir, escribir, leer, texto } from './directo_lecciones.mjs';
import { corto, deLibreria, informe, ponerImport, proponer } from './directo_inventario.mjs';
import { leerConsumo, costo } from './informe_gasto.mjs';
import { enColab } from './equipo_local.mjs';
import { decirAlDia } from './datos_al_dia.mjs';
import { PEDIR_ENCAJE, decidirEncaje, decirReceta, elegirReceta, guiaEncaje, textoReceta } from './recetas_gancho.mjs';

const op = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=') || true]; }));
const id = String(op.proyecto || '');
if (!/^[\w-]+$/.test(id) || !op.paso) { console.error('Uso: npm run directo -- --proyecto=<id> --paso=nuevo|inventario|piezas|lecciones|banco|leccion|voz|revisar|fotos|video|guardar|aprobar|marcar|medir'); process.exit(1); }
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
const propio = (archivo, ...args) => correr('en_colab.mjs', `--proyecto=${id}`, ...cola, '--', 'node', `proyectos/${id}/motor/${archivo}`, ...args);
// --en-pc solo cambia dónde se lanzan las órdenes: abrir el navegador allí sigue exigiendo el permiso del dueño.
const enLaPc = () => Boolean(op['en-pc']);

function escribirGuion() {
  const d = leerJsonEstricto(path.join(carpeta, 'directo.json'), 'directo.json');
  if (!Array.isArray(d.partes) || !d.partes.length) throw new Error('directo.json necesita "partes": [{ "texto", "pausa", "sfx" }]');
  d.partes = d.partes.map((p) => ({ ...p, ...leerPausas(p.texto) }));
  const previo = leerJsonOpcional(path.join(carpeta, 'guion.json'));
  const perfilVoz = d.voz || vozDeProyecto(previo);
  const voz = `libreria/audio/voces/${perfilVoz}`;
  const cortas = d.partes.flatMap((p, i) => String(p.texto).split(/[.!?…]+/).map((f) => f.trim()).filter((f) => f && f.split(/\s+/).length < 7).map((f) => `parte ${i + 1}: «${f}»`));
  if (cortas.length) console.log(`Aviso: frases de menos de 7 palabras; la voz las dice planas. Complétalas o únelas:\n  ${cortas.join('\n  ')}`);
  const guion = {
    perfil: 'stupy_doo', estilo: 'estudio3d',
    voz: { motor: 'qwen3tts', sintetizarPorFrase: false, recortarSilencio: true, semilla: 'auto', velocidadVoz: 1, modelo: 'Qwen/Qwen3-TTS-12Hz-0.6B-Base', referenciaWav: `${voz}.wav`, referenciaJson: `${voz}.json`, textoReferencia: null, idioma: 'es', perfil: perfilVoz, nivelarRitmoPorBeat: false },
    musica: musicaDirecto(d, previo),
    beats: d.partes.map((p, i) => ({
      id: `beat_${String(i + 1).padStart(2, '0')}`, titularSugerido: d.titulo || id, texto: p.texto, ...(p.pausas ? { pausas: p.pausas } : {}), pausaPreSeg: 0, pausaPostSeg: p.pausa ?? 0.15,
      sfx: (p.sfx || []).map(([nombre, enSeg, volumenDb = -14]) => ({ nombre, enSeg, volumenDb, clase: 'ui', sinRotar: true })),
    })),
  };
  for (const a of avisosPausas(guion.beats)) console.log(`Aviso · pausas: ${a}`);
  fs.writeFileSync(path.join(carpeta, 'guion.json'), `${JSON.stringify(guion, null, 2)}\n`);
  const rutaSonidos = path.join(carpeta, 'sonidos.json');
  fs.writeFileSync(rutaSonidos, `${JSON.stringify(sonidosDirecto(d, leerJsonOpcional(rutaSonidos)), null, 2)}\n`);
  return guion;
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

/** Las piezas del catálogo con ese nombre (o esa familia), con todas sus fotos en una sola hoja. */
function verPiezas() {
  const todo = leerCatalogo();
  const todas = Boolean(op.todas);
  const familia = typeof op.familia === 'string' ? op.familia : '';
  const claves = sinTildes(typeof op.buscar === 'string' ? op.buscar : '').split(',').map((x) => x.trim()).filter(Boolean);
  const cuanto = escalas(todo);
  const escala = (e) => (cuanto(e) ? ` · escala ${cuanto(e).toFixed(2)}` : '');
  const lista = familia ? deFamilia(todo, familia, { todas }) : buscar(todo, claves, { todas }).slice(0, 30);
  if (!lista.length) { console.log(`[piezas] Nada con ese nombre${todas ? '' : ' (sin contar las defectuosas: --todas)'}. Prueba otra palabra o constrúyela tú.`); return; }
  const estado = (e) => (e.estado === 'recomendada' ? '★ ' : e.estado === 'defectuosa' ? `✗ (${e.motivo}) ` : '');
  lista.forEach((e, i) => console.log(e.dimension === '2d' ? `${i + 1}. ${estado(e)}2D ${e.nombre} → ${e.crea ? `${e.crea} ` : ''}dibujo(${e.llamada})` : `${i + 1}. ${estado(e)}${e.pieza} → ${e.llamada} · ${e.mide.join(' × ')} · base y=${e.base}${escala(e)}${e.partes ? ` · {${e.partes.join(', ')}}` : ''}${e.variantes ? ` · y ${e.variantes} variante${e.variantes > 1 ? 's' : ''} (--familia=${e.familia})` : ''}`));
  const hoja = path.join(salida, 'piezas_hoja.jpg');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'directo-'));
  fs.mkdirSync(salida, { recursive: true });
  lista.forEach((e, i) => fs.copyFileSync(path.join(CARPETA, 'fotos', e.foto), path.join(tmp, `${String(i).padStart(3, '0')}.jpg`)));
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-start_number', '0', '-i', path.join(tmp, '%03d.jpg'), '-vf', `scale=200:200,drawtext=text='%{eif\\:n+1\\:d}':x=6:y=6:fontsize=26:fontcolor=yellow:box=1:boxcolor=black,tile=6x${Math.ceil(lista.length / 6)}`, '-frames:v', '1', hoja], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  if (r.status === 0) console.log(`[piezas] Míralas en salida/${id}/piezas_hoja.jpg (mismo número). ★ = de un video que el dueño aprobó. Medidas: ancho × alto × fondo.`);
}

/** Todas las fotos del inventario en una hoja: un título por grupo y, bajo cada foto, su número y su nombre. */
function hojaInventario(lista, archivo) {
  const TITULOS = { personas: 'PERSONAS 3D', lugares: 'LUGARES 3D', objetos: 'OBJETOS 3D', '2d': '2D' };
  const LADO = 200; const COLUMNAS = 6; const limpio = (t) => t.replace(/[^\p{L}\d .,_-]/gu, '');
  const textos = []; const fotos = []; let y = 0;
  for (const [s, titulo] of Object.entries(TITULOS)) {
    const suyas = lista.filter((e) => e.seccion === s);
    if (!suyas.length) continue;
    textos.push(`drawtext=text='${titulo}':x=10:y=${y + 10}:fontsize=26:fontcolor=white`); y += 44;
    suyas.forEach((e, i) => {
      const px = (i % COLUMNAS) * LADO; const py = y + Math.floor(i / COLUMNAS) * (LADO + 30);
      fotos.push([path.join(CARPETA, 'fotos', e.foto), px, py]);
      textos.push(`drawtext=text='${limpio(`${e.n}. ${corto(e)}`).slice(0, 20)}${e.escala ? ` x${e.escala}` : ''}':x=${px + 6}:y=${py + LADO + 5}:fontsize=17:fontcolor=yellow`);
    });
    y += Math.ceil(suyas.length / COLUMNAS) * (LADO + 30) + 6;
  }
  const grafo = [`color=0x202428:s=${LADO * COLUMNAS}x${y + (y % 2)}[f0]`, ...fotos.map(([, px, py], i) => `[${i}:v]scale=${LADO - 4}:${LADO - 4}[m${i}];[f${i}][m${i}]overlay=${px + 2}:${py}[f${i + 1}]`), `[f${fotos.length}]${textos.join(',')}[f]`].join(';');
  return spawnSync('ffmpeg', ['-v', 'error', '-y', ...fotos.flatMap(([f]) => ['-i', f]), '-filter_complex', grafo, '-map', '[f]', '-frames:v', '1', '-update', '1', archivo], { stdio: 'inherit' }).status === 0;
}

const rutaInventario = path.join(carpeta, 'inventario.json');
function hacerInventario() {
  const d = leerJsonEstricto(path.join(carpeta, 'directo.json'), 'directo.json');
  const r = proponer({ texto: (d.partes || []).map((p) => leerPausas(p.texto).texto).join(' \n '), necesita: d.necesita || [], catalogo: leerCatalogo() });
  const antes = fs.existsSync(rutaInventario) ? leerJsonEstricto(rutaInventario, 'inventario.json').elegidas : [];
  fs.writeFileSync(rutaInventario, `${JSON.stringify({ numeros: Object.fromEntries(r.lista.map((e) => [e.n, e.clave])), elegidas: antes }, null, 1)}\n`);
  fs.mkdirSync(salida, { recursive: true });
  if (r.lista.length && !hojaInventario(r.lista, path.join(salida, 'inventario.jpg'))) console.log('[inventario] La hoja de fotos no salió; la lista sí vale.');
  console.log(informe(r, id).join('\n'));
}
/** Copia lo elegido por número y rehace el bloque de import de escenas.js. Se suma a lo elegido antes; «-3» quita esa. */
function usarNumeros(texto) {
  if (!fs.existsSync(rutaInventario)) throw new Error('Primero --paso=inventario: los números salen de ahí.');
  const inv = leerJsonEstricto(rutaInventario, 'inventario.json');
  const pedidas = texto.split(',').map((x) => x.trim()).filter(Boolean);
  const claveNum = (x) => { const c = inv.numeros[x.replace('-', '')]; if (!c) throw new Error(`No hay un número ${x} en el último inventario.`); return c; };
  const quitar = pedidas.filter((x) => x.startsWith('-')).map(claveNum);
  const claves = [...new Set([...inv.elegidas, ...pedidas.filter((x) => !x.startsWith('-')).map(claveNum)])].filter((c) => !quitar.includes(c));
  const todo = leerCatalogo(); const cuanto = escalas(todo);
  const elegidas = claves.map((c) => { const e = todo.find((x) => claveDe(x) === c); if (!e) throw new Error(`«${c}» ya no está en el catálogo: repite --paso=inventario.`); return { ...e, clave: c, escala: cuanto(e) }; });
  const piezas = [...new Set(elegidas.filter((e) => !deLibreria(e)).map((e) => e.pieza))];
  if (piezas.length) reutilizar({ id, piezas });
  const talleres = [...new Set(piezas.map((p) => p.split('/')[0]))].flatMap((video) => archivosTaller(video).map((f) => ({ video, ruta: `../../utileria/_reuso/${video}/utileria/${f}` })));
  const web = path.join(carpeta, 'motor', 'web');
  const ocupados = fs.readdirSync(web).filter((f) => f.endsWith('.js') && f !== 'main.js').flatMap((f) => {
    const t = fs.readFileSync(path.join(web, f), 'utf8');
    return [...[...t.matchAll(/^(?:const|let|var|function|class|async function)\s+([\w$]+)/gm)].map((m) => m[1]), ...[...t.matchAll(/^import (?:\* as (\w+)|\{([^}]*)\})/gm)].flatMap((m) => m[1] || m[2].split(',').map((x) => x.trim().split(/\s+as\s+/).pop()))];
  });
  const f = path.join(carpeta, 'motor', 'escenas.js');
  const codigo = ponerImport(fs.readFileSync(f, 'utf8'), elegidas, { talleres, ocupados });
  fs.writeFileSync(f, codigo);
  fs.writeFileSync(rutaInventario, `${JSON.stringify({ ...inv, elegidas: claves }, null, 1)}\n`);
  console.log(`[inventario] ${piezas.length} archivos copiados y escenas.js al día:\n${codigo.slice(0, codigo.indexOf('// </inventario>') + 16 || 0)}`);
}
/** Archivos ya copiados de ese video que retratan a otras piezas y piden prestar(taller). */
function archivosTaller(video) {
  const dir = path.join(carpeta, 'utileria', '_reuso', video, 'utileria');
  return fs.readdirSync(dir).filter((x) => x.endsWith('.js') && /export const taller\b/.test(fs.readFileSync(path.join(dir, x), 'utf8')));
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
  for (const video of new Set(piezas.map((p) => p.split('/')[0]))) for (const f of archivosTaller(video)) console.log(`import { taller } from '../../utileria/_reuso/${video}/utileria/${f}'; // y prestar(taller) al empezar escenario()`);
  console.log('[piezas] Pega esas líneas arriba de escenas.js.');
}

/** Copia esas piezas a un proyecto de paso, como las copiaría otro video, y las retrata en Colab con esa página. */
function retratarPiezas(banco, piezas, pagina, solo = []) {
  const lugares = [path.join(RAIZ, 'proyectos', banco), path.join(RAIZ, 'salida', banco)];
  const limpiar = () => { for (const d of lugares) fs.rmSync(d, { recursive: true, force: true }); };
  limpiar(); process.on('exit', limpiar);
  const web = path.join(lugares[0], 'motor', 'catalogo');
  fs.mkdirSync(web, { recursive: true });
  const fallos = [];
  const copiadas = piezas.filter((p) => { try { reutilizar({ id: banco, piezas: [p.pieza] }); return true; } catch (e) { fallos.push({ pieza: p.pieza, motivo: e.message }); return false; } });
  let nuevas = [];
  const fotos = path.join(lugares[1], 'catalogo');
  if (copiadas.length) {
    fs.writeFileSync(path.join(lugares[0], 'utileria', 'anclasPalabras.js'), "const nada = { duracion: 9, palabras: [{ txt: 'x', t0: 0, t1: 1 }] };\nexport const ANCLAS = new Proxy({}, { get: () => nada });\n");
    fs.writeFileSync(path.join(lugares[0], 'piezas_banco.json'), JSON.stringify(copiadas));
    for (const f of [pagina, 'generar.mjs']) fs.copyFileSync(path.join(CARPETA, f), path.join(web, f));
    fs.writeFileSync(path.join(web, 'solo.js'), `export const SOLO = ${JSON.stringify(solo)};\n`);
    fs.writeFileSync(path.join(web, 'index.html'), `<!doctype html><meta charset="utf-8"><script type="module" src="./${pagina}"></script>`);
    correr('en_colab.mjs', `--proyecto=${banco}`, ...cola, '--', 'node', `proyectos/${banco}/motor/catalogo/generar.mjs`, banco);
    nuevas = JSON.parse(fs.readFileSync(path.join(fotos, 'catalogo.json'), 'utf8'));
    fallos.push(...JSON.parse(fs.readFileSync(path.join(fotos, 'fallos.json'), 'utf8')));
  }
  return { copiadas, nuevas, fallos, fotos };
}

/** Banco de prueba: una hoja por pieza nueva o cambiada (o la de --pieza), antes de usarla en el video. */
function probarPiezas() {
  const pedidas = typeof op.pieza === 'string' ? op.pieza.split(',').map((x) => x.trim().replace(`${id}/`, '').split('#')) : [];
  const solo = pedidas.every((x) => x[1]) ? pedidas.map((x) => x[1]) : [];
  const piezas = pedidas.length ? inventario({ estilo: '3d', todos: true }).filter((p) => pedidas.some(([a]) => p.pieza === `${id}/${a}`)) : porGuardar({ video: id, catalogo: leerCatalogo() }).piezas;
  if (!piezas.length) throw new Error(pedidas.length ? `No existe en proyectos/${id}/utileria, o no es una pieza 3D: ${op.pieza}` : 'No hay piezas nuevas ni cambiadas. Una en concreto: --pieza=<archivo.js>#<crearAlgo>');
  const { nuevas, fallos, fotos } = retratarPiezas(`directo_prueba_${id}`, piezas, 'banco.js', solo);
  const destino = path.join(salida, 'banco'); fs.mkdirSync(destino, { recursive: true });
  for (const e of nuevas) {
    fs.copyFileSync(path.join(fotos, 'fotos', e.foto), path.join(destino, e.foto));
    console.log(`${e.nombre} · ${e.mide.join(' × ')} m${e.mueve ? ' · se mueve' : ''} · salida/${id}/banco/${e.foto}`);
    for (const a of e.avisos) console.log(`  ⚠ ${a}`);
  }
  for (const f of fallos) console.log(`  ✗ ${f.nombre || f.pieza}: ${f.motivo}`);
  console.log('[banco] Abre cada hoja y di qué parece sin leer su nombre. Corrige la falla mayor y repite: tres vueltas como mucho.');
}

/** Imagen de una lección, reducida: de una foto o de un segundo de un video. */
function fotoLeccion(origen, destino) {
  const [, f, seg] = String(origen).match(/^(.*?)(?:@([\d.]+))?$/); const abs = path.resolve(RAIZ, f);
  if (!fs.existsSync(abs)) throw new Error(`No existe ${f}`);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...(seg ? ['-ss', seg] : []), '-i', abs, '-frames:v', '1', '-vf', "scale='min(480,iw)':-2", '-update', '1', path.join(path.dirname(ARCHIVO), destino)], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('No se pudo guardar la foto de la lección.');
  return destino;
}
function guardarLeccion() {
  let lista = leer(); const n = Number(op.numero), hay = lista.find((l) => l.numero === n);
  if (op.numero && !hay) throw new Error(`No hay una lección ${op.numero}.`);
  if (hay && op.quitar) { lista = lista.filter((l) => l !== hay); for (const f of [hay.mal, hay.bien]) if (f) fs.rmSync(path.join(path.dirname(ARCHIVO), f), { force: true }); escribir(lista); console.log(`[leccion] Quitada la ${n}. Quedan ${lista.length}.`); return; }
  let l = hay;
  if (!l) ({ lista, leccion: l } = anotar(lista, { dice: op.dice, regla: op.regla, temas: op.temas, video: id, fecha: new Date().toLocaleDateString('sv') }));
  const con = { ...l };
  if (typeof op.foto === 'string') con.mal = fotoLeccion(op.foto, `dueno_${l.numero}_mal.jpg`);
  if (typeof op.bien === 'string') con.bien = fotoLeccion(op.bien, `dueno_${l.numero}_bien.jpg`);
  escribir(lista.map((x) => (x === l ? con : x)));
  console.log(`[leccion] ${con.numero}. ${con.regla}${con.veces > 1 ? ` (ya van ${con.veces} veces)` : ''}`);
}

/**
 * Suma al catálogo las piezas nuevas o cambiadas de un video (o vuelve a retratar las de todos). Se construyen en un proyecto
 * de paso, copiadas como las copiaría otro video: si ahí salen, son reutilizables. No quita ninguna entrada.
 */
function guardarPiezas(video) {
  const { piezas, omitidas, perdidas } = porGuardar({ video, catalogo: leerCatalogo(), todas: !video });
  const { copiadas, nuevas, fallos, fotos } = retratarPiezas(`directo_banco_${video || 'todos'}`, piezas, 'pagina.js');
  const hoy = new Date(); const fecha = [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  // Se vuelve a leer: otro chat pudo sumar las suyas mientras Colab trabajaba.
  const r = sumar({ catalogo: leerCatalogo(), piezas: copiadas, nuevas, fallos, perdidas, fecha });
  for (const e of nuevas) fs.copyFileSync(path.join(fotos, 'fotos', e.foto), path.join(CARPETA, 'fotos', e.foto));
  escribirCatalogo(r.catalogo);
  const { cambios } = r;
  console.log(`[guardar] ${cambios.nuevas.length} nuevas · ${cambios.cambiadas.length} cambiadas · ${r.catalogo.length} en el catálogo`);
  for (const [titulo, l] of [['+', cambios.nuevas], ['cambió', cambios.cambiadas], ['✗ ya no sirve', cambios.perdidas]]) for (const x of l) console.log(`  ${titulo} ${x}`);
  const graves = fallos.filter((f) => !f.nombre || /^(crear|persona )/.test(f.nombre));
  for (const f of graves) console.log(`  NO SE GUARDÓ ${f.pieza}${f.nombre ? `#${f.nombre}` : ''}: ${f.motivo}`);
  if (fallos.length > graves.length) console.log(`  (${fallos.length - graves.length} funciones que no empiezan por «crear» no son piezas y se dejaron fuera)`);
  for (const o of omitidas) console.log(`  SE SALTÓ ${o.pieza}: ${o.motivo}`);
}

/** Fotografía en Colab lo 2D de la librería y lo pone al día en el catálogo. Lo 3D no se toca. */
async function catalogo2d() {
  const { lista2d, dibujar2d, letra, DEFS } = await import('../.agents/skills/vc-directo/catalogo/lista2d.mjs');
  const banco = 'directo_banco_2d';
  const lugares = [path.join(RAIZ, 'proyectos', banco), path.join(RAIZ, 'salida', banco)];
  const limpiar = () => { for (const d of lugares) fs.rmSync(d, { recursive: true, force: true }); };
  limpiar(); process.on('exit', limpiar);
  fs.mkdirSync(path.join(lugares[0], 'motor'), { recursive: true });
  const fichas = lista2d().map((e) => ({ ...e, foto: `2d_${e.grupo}__${e.nombre}.jpg` }));
  const lista = fichas.map((e) => { const linea = dibujar2d(e); return { foto: e.foto, svg: e.retrato || linea, entero: e.grupo === 'lugar' }; });
  fs.writeFileSync(path.join(lugares[0], 'fichas2d.json'), JSON.stringify({ lista, defs: DEFS, letra: letra() }));
  fs.copyFileSync(path.join(CARPETA, 'retratar2d.mjs'), path.join(lugares[0], 'motor', 'retratar2d.mjs'));
  correr('en_colab.mjs', `--proyecto=${banco}`, ...cola, '--', 'node', `proyectos/${banco}/motor/retratar2d.mjs`, banco);
  const fotos = path.join(lugares[1], 'catalogo');
  const fallos = JSON.parse(fs.readFileSync(path.join(fotos, 'fallos.json'), 'utf8'));
  const buenas = fichas.filter((e) => !fallos.some((x) => x.foto === e.foto));
  for (const e of buenas) fs.copyFileSync(path.join(fotos, 'fotos', e.foto), path.join(CARPETA, 'fotos', e.foto));
  const hoy = new Date();
  const catalogo = sumar2d(leerCatalogo(), buenas.map(({ retrato, ...e }) => e), [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()].map((n) => String(n).padStart(2, '0')).join('-'));
  escribirCatalogo(catalogo);
  console.log(`[catalogo2d] ${buenas.length} fichas 2D · ${catalogo.length} en el catálogo`);
  for (const f of fallos) console.log(`  NO SE GUARDÓ ${f.foto}: ${f.motivo}`);
}

if (op.paso === 'nuevo') {
  if (fs.existsSync(path.join(carpeta, 'motor'))) throw new Error(`proyectos/${id}/motor ya existe: usa otro nombre`);
  const pedida = typeof op.receta === 'string' ? op.receta : '';
  if (!pedida && typeof op.encaja !== 'string') { console.error(`[receta] ${PEDIR_ENCAJE}\n${guiaEncaje()}`); process.exit(1); }
  if (pedida && pedida !== 'azar' && !op['confirmado-en-chat']) throw new Error('Una receta concreta solo la elige el dueño: si la nombró él, añade --confirmado-en-chat. Si no, usa --encaja.');
  const orden = decirAlDia();
  const elegida = elegirReceta(id, pedida || await decidirEncaje(op.encaja));
  fs.cpSync(BASE, path.join(carpeta, 'motor'), { recursive: true });
  console.log(`[directo] Escribe proyectos/${id}/directo.json y reescribe proyectos/${id}/motor/escenas.js`);
  console.log(`${decirReceta(id, elegida)}\nCada «beat» es aquí una parte.\n${textoReceta(elegida.receta)}${orden ? `\nLo que más necesita mejorar el canal ahora: ${orden}` : ''}`);
} else if (op.paso === 'piezas') {
  if (typeof op.usar === 'string') usarPiezas(op.usar); else verPiezas();
} else if (op.paso === 'inventario') {
  if (typeof op.usar === 'string') usarNumeros(op.usar); else hacerInventario();
} else if (op.paso === 'catalogo') guardarPiezas('');
else if (op.paso === 'catalogo2d') await catalogo2d();
else if (op.paso === 'banco') probarPiezas();
else if (op.paso === 'lecciones') console.log(texto(elegir(leer(), deLaSkill(), typeof op.sobre === 'string' ? op.sobre : '')));
else if (op.paso === 'leccion') guardarLeccion();
else if (op.paso === 'guardar') {
  if (!fs.existsSync(carpeta)) throw new Error(`No existe proyectos/${id}`);
  guardarPiezas(id);
} else if (op.paso === 'aprobar') {
  if (!op['confirmado-en-chat']) { console.error('[aprobar] Solo cuando el dueño apruebe el video en el chat: añade --confirmado-en-chat.'); process.exit(1); }
  const faltan = porGuardar({ video: id, catalogo: leerCatalogo() }).piezas;
  const { catalogo, aprobadas } = aprobar(leerCatalogo(), id);
  escribirCatalogo(catalogo);
  console.log(`[aprobar] ${aprobadas.length} piezas de ${id} quedan recomendadas.${faltan.length ? ` Sin guardar todavía: ${faltan.map((p) => p.pieza).join(', ')} (--paso=guardar y repite).` : ''}`);
} else if (op.paso === 'marcar') {
  escribirCatalogo(marcar(leerCatalogo(), String(op.pieza || ''), typeof op.motivo === 'string' ? op.motivo : ''));
  console.log(`[marcar] ${op.pieza}: ${typeof op.motivo === 'string' ? `defectuosa (${op.motivo})` : 'sin_revisar'}`);
} else if (op.paso === 'voz') {
  const guion = escribirGuion();
  const p = `--proyecto=${id}`;
  correr('generar_audio.mjs', p, ...cola, ...(op.forzar ? ['--forzar'] : []));
  correr('generar_anclas_palabras.mjs', p, ...cola);
  // «Misterio» necesita saber cuándo se dice cada palabra: se compone ahora y sustituye a la mezcla provisional.
  if (guion.musica.pista === PISTA_MISTERIO && !guion.beats.some((b) => b.pausas)) correr('mezcla_pro.mjs', p, `--salida=salida/${id}/mezcla.wav`, ...cola);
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
  const cuales = [...(op.todo ? ['--todo'] : []), ...(typeof op.planos === 'string' ? [`--planos=${op.planos}`] : [])];
  if (enLaPc() || enColab()) { correr('../proyectos/' + id + '/motor/preparar.mjs'); correr('../proyectos/' + id + '/motor/dibujar.mjs', ...cuales); }
  else { propio('preparar.mjs'); propio('dibujar.mjs', ...cuales); }
  const r = spawnSync(process.execPath, [path.join('scripts', 'medidor_estetico.mjs'), `--proyecto=${id}`, ...cola], { cwd: RAIZ, stdio: 'inherit' });
  if (r.status !== 0) console.log('[directo] La nota de estética es informativa: el video está en ' + `salida/${id}/${id}.mp4`);
  const faltan = porGuardar({ video: id, catalogo: leerCatalogo() });
  if (faltan.piezas.length || faltan.omitidas.length) console.log(`[directo] Piezas sin guardar: ${[...faltan.piezas, ...faltan.omitidas].map((p) => p.pieza).join(', ')}. Al terminar el video: --paso=guardar`);
} else if (op.paso === 'medir') medir();
else { console.error(`[directo] Paso desconocido: ${op.paso}`); process.exit(1); }
