// Cierre mecánico de un video (0 tokens): todo lo que NO necesita criterio, en una sola orden.
//
// El agente decide (guion, storyboard, composición, efectos por palabra, crítica visual);
// este script solo ejecuta lo ya decidido y lo comprueba. No cambia escenas, guion ni efectos,
// no relaja umbrales y nunca usa --forzar.
//
//   npm run cerrar -- --proyecto=<id> --solo-previo   revisa todo antes del render y junta los fallos
//   npm run cerrar -- --proyecto=<id>                 previo + render + revisión final + mezcla
//   npm run cerrar -- --proyecto=<id> --simular       muestra los pasos sin ejecutar nada
// Si el dueño eligió revisar él mismo la imagen (pasos.mjs), no se corre ningún control de calidad: se le enseñan
// los fotogramas antes del render y el video al final, y aprueba en una ventana. Solo se comprueba que nada esté roto.
//
//   Opciones: --desde-cero (ignora lo ya aprobado) · --mantener-colab (no apaga la GPU al terminar)
//
// Imprime una línea por paso. El detalle queda en salida/<id>/cierre/*.txt (el limpiador borra los .log) y el resumen en
// salida/<id>/cierre.json. Si se repite, salta lo que ya está aprobado y no cambió.
//
// TODO corre en Colab: la PC comprueba los registros (estilo, dirección, reparto), envía el proyecto, muestra el avance y
// recibe los archivos. Este mismo script se ejecuta en los dos lados; enColab() dice en cuál está.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO as RAIZ, leerJsonOpcional, listarProyectos, resolverRutasProyecto, rutaRelativaRepo as rel } from './nucleo_proyectos.mjs';
import { cargarEnvLocal } from './proveedores_voz/registro.mjs';
import { enColab, pcProtegida } from './equipo_local.mjs';
import { tienePermiso } from './permiso_dueno.mjs';
import { procesosDeRender, revisionesALaVez } from './paginas_paralelas.mjs';
import { aplicaRitmo, motivosRitmo } from './auditoria_ritmo.mjs';
import { aplicaAuditoriaVisual, motivosVisual } from './auditoria_visual.mjs';
import { aplicaPiezas, motivosPiezas } from './piezas.mjs';
import { aplicaJuezDireccion, motivosJuezDireccion } from './juez_direccion.mjs';
import { motivosEstetica, puntuarStyleframesProyecto } from './medidor_estetico.mjs';
import { motivosEstilo, motivosReparto } from './guardian_reparto.mjs';
import { esRapido, motivosModo } from './modo_rapido.mjs';
import { revisarEfectos } from './efectos_sonido.mjs';
import { cargarLimitesDuros, resolverPerfilProyecto, revisarMusicaAjena } from './limites_duros.mjs';
import { informeGasto, lineasInforme } from './informe_gasto.mjs';
import { verificarCompuertasPublicacion } from './estado_plan.mjs';
import { actualizarPizarron } from './pizarron.mjs';
import { ejecutarInspeccionPrevia } from './inspector_previo.mjs';
import { esManual, revisaDueno } from './pasos.mjs';
import { aprobarFotogramas, aprobarVideo, videoAprobado } from './revision_dueno.mjs';

const MAX_LINEAS_FALLO = 12;
const INTENTOS_GPU = 3; // si Colab no tiene GPU libre, espera 5 min entre intentos
const MAX_NAVEGADORES = 3; // tope de tareas con Chromium en paralelo para evitar TimeoutError por saturación de CPU
const EXT_FUENTE = /\.(js|mjs|json|html|css)$/i;

export function parsearArgs(argv) {
  const a = { proyecto: '', soloPrevio: false, simular: false, desdeCero: false, mantenerColab: false };
  for (const x of argv) {
    if (x.startsWith('--proyecto=')) a.proyecto = x.slice(11).trim();
    else if (x === '--solo-previo') a.soloPrevio = true;
    else if (x === '--simular') a.simular = true;
    else if (x === '--desde-cero') a.desdeCero = true;
    else if (x === '--mantener-colab') a.mantenerColab = true;
    else throw new Error(`Opción desconocida: ${x}`);
  }
  if (!a.proyecto) throw new Error('Uso: npm run cerrar -- --proyecto=<id> [--solo-previo] [--simular] [--desde-cero] [--mantener-colab]');
  return a;
}

/* ------------------------------------------------------------------ dirección creativa */

function seccion(md, titulo) {
  const lineas = md.split(/\r?\n/);
  const normal = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const i = lineas.findIndex((l) => /^##\s/.test(l) && normal(l).includes(normal(titulo)));
  if (i < 0) return null;
  const fin = lineas.findIndex((l, k) => k > i && /^##\s/.test(l));
  return lineas.slice(i + 1, fin < 0 ? undefined : fin).join('\n').trim();
}

/** Filas de datos de una tabla Markdown, como listas de celdas. */
function filasTabla(texto) {
  const filas = (texto || '').split(/\r?\n/).filter((l) => /^\s*\|.*\|\s*$/.test(l));
  return filas.slice(2).map((l) => l.trim().slice(1, -1).split('|').map((c) => c.trim()));
}

/**
 * Comprueba que el trabajo creativo se hizo (no si es bueno: eso lo juzga el dueño).
 * Sin esta compuerta, `direccion.md` se omitía aunque la skill lo pidiera.
 */
export function revisarDireccion(md, idsProyectos = [], idActual = '') {
  if (!md) return ['Falta direccion.md. Escríbelo con la skill vc-direccion antes de animar.'];
  const faltas = [];
  const llena = (c) => c && !/^[-—–.…?]+$/.test(c);

  const enfoque = seccion(md, 'Enfoque propio');
  if (!enfoque) faltas.push('direccion.md: falta la sección "## Enfoque propio".');
  else if (!idsProyectos.some((id) => id !== idActual && enfoque.includes(id))) {
    faltas.push('direccion.md, "Enfoque propio": nombra al menos un video anterior (su id) y di en qué se diferencia este.');
  }

  const alternativas = filasTabla(seccion(md, 'Alternativas'));
  const completas = alternativas.filter((f) => f.length >= 4 && llena(f[0]) && f.slice(1, -1).filter(llena).length >= 2 && llena(f.at(-1)));
  if (completas.length < 3) faltas.push(`direccion.md, "Alternativas": ${completas.length} frase(s) clave con 2 o más ideas y la elegida; se piden 3.`);

  const criticas = filasTabla(seccion(md, 'Crítica visual')).filter((f) => f.length >= 3 && f.every(llena));
  if (criticas.length < 3) faltas.push(`direccion.md, "Crítica visual": ${criticas.length} observación(es) con su corrección; se piden 3, mirando los fotogramas.`);
  return faltas;
}

/** En modo rápido basta el storyboard: qué se ve en cada frase y con qué pieza que ya existe. */
export function revisarStoryboardRapido(md) {
  const filas = (md || '').split(/\r?\n/).filter((l) => /^\s*\|.*\|\s*$/.test(l)).slice(2);
  return filas.length >= 3 ? [] : [`storyboard.md: ${filas.length} fila(s); en modo rápido hace falta una por frase importante (skill vc-rapido).`];
}

function motivosDireccion(id) {
  if (revisaDueno(id, 'imagenes')) return []; // lo juzga el dueño mirando los fotogramas
  if (esRapido(id)) {
    const sb = path.join(resolverRutasProyecto(id, RAIZ).carpetaProyecto, 'storyboard.md');
    return revisarStoryboardRapido(fs.existsSync(sb) ? fs.readFileSync(sb, 'utf8') : '');
  }
  if (id.startsWith('_pruebas') || !aplicaJuezDireccion(id)) return [];
  const ruta = path.join(resolverRutasProyecto(id, RAIZ).carpetaProyecto, 'direccion.md');
  const ids = listarProyectos({ raiz: RAIZ }).map((p) => (typeof p === 'string' ? p : p.id)).filter(Boolean);
  return revisarDireccion(fs.existsSync(ruta) ? fs.readFileSync(ruta, 'utf8') : null, ids, id);
}

/* ------------------------------------------------------------------ huella de fuentes */

function recorrer(dir, omitir, salida = []) {
  if (!fs.existsSync(dir)) return salida;
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((x, y) => (x.name < y.name ? -1 : 1))) {
    if (e.name.startsWith('.') || omitir.has(e.name)) continue;
    const ruta = path.join(dir, e.name);
    if (e.isDirectory()) recorrer(ruta, omitir, salida);
    else if (EXT_FUENTE.test(e.name)) salida.push(ruta);
  }
  return salida;
}

/** Cambia si cambia algo que se ve o se oye en el video (los .md no cuentan). */
function huellaFuentes(r) {
  const omitir = new Set(['cache_render', 'cache_audio', 'node_modules', 'audio', 'piezas.json']); // piezas.json solo sirve para revisar
  const h = crypto.createHash('sha256');
  const propios = recorrer(r.carpetaProyecto, omitir);
  const subLibrerias = new Set();
  const dirLib = path.join(RAIZ, 'libreria');
  for (const f of propios) {
    if (!/\.(js|mjs|json)$/.test(f) || !fs.existsSync(f)) continue;
    const txt = fs.readFileSync(f, 'utf8');
    for (const m of txt.matchAll(/(?:@libreria|libreria)\/([a-z0-9_-]+)/gi)) subLibrerias.add(m[1]);
    if (f.endsWith('escenas.json')) subLibrerias.add('laboratorio2d');
  }
  let archivosLib;
  if (subLibrerias.size > 0 && fs.existsSync(dirLib)) {
    const raizLib = fs.readdirSync(dirLib, { withFileTypes: true })
      .filter((e) => !e.isDirectory() && EXT_FUENTE.test(e.name))
      .map((e) => path.join(dirLib, e.name));
    archivosLib = [
      ...raizLib,
      ...[...subLibrerias].sort().flatMap((sub) => recorrer(path.join(dirLib, sub), omitir)),
    ];
  } else {
    const omitirLib = new Set([...omitir, 'papel2d', 'editorial2d']);
    archivosLib = recorrer(dirLib, omitirLib);
  }
  const archivos = [
    ...propios,
    ...archivosLib,
    ...recorrer(path.join(RAIZ, 'motor'), omitir),
    path.join(r.carpetaSalida, 'audio_tiempos.json'),
  ];
  for (const f of archivos) if (fs.existsSync(f)) h.update(path.relative(RAIZ, f)).update(fs.readFileSync(f));
  return h.digest('hex');
}

/* ------------------------------------------------------------------ ejecución */

const hijos = new Set();

function crearSemaforo(maximo) {
  let activos = 0;
  const espera = [];
  return async (tarea) => {
    if (activos >= maximo) await new Promise((r) => espera.push(r));
    activos += 1;
    try {
      return await tarea();
    } finally {
      activos -= 1;
      espera.shift()?.();
    }
  };
}

/** Ejecuta un script del repo, guarda toda su salida en un log y devuelve código + texto. */
function correr(comando, args, rutaLog) {
  return new Promise((ok) => {
    const p = spawn(comando, args, { cwd: RAIZ, stdio: ['ignore', 'pipe', 'pipe'] });
    hijos.add(p);
    let texto = '';
    const anotar = (d) => { texto += d; };
    p.stdout.setEncoding('utf8').on('data', anotar);
    p.stderr.setEncoding('utf8').on('data', anotar);
    const cerrar = (codigo) => {
      hijos.delete(p);
      fs.writeFileSync(rutaLog, `$ ${comando} ${args.join(' ')}\n${texto}\n[código ${codigo}]\n`);
      ok({ codigo, texto });
    };
    p.on('error', (e) => { texto += e.message; cerrar(1); });
    p.on('close', cerrar);
  });
}

/** Las líneas que explican el fallo; si no hay ninguna reconocible, el final del log. */
export function resumirFallo(texto) {
  const lineas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const claves = lineas.filter((l) => /✗|\bfall[oó]|error|bloqueado|falta\b|congelad|^- /i.test(l) && !/\b0 (fallos?|error)/i.test(l));
  return [...new Set(claves.length ? claves : lineas.slice(-6))].slice(0, MAX_LINEAS_FALLO).map((l) => (l.length > 240 ? `${l.slice(0, 239)}…` : l));
}

/** El navegador no llegó a cargar a tiempo: suele ser la máquina cargada por las demás comprobaciones, no el video. */
export const esTiempoAgotado = (texto) => /TimeoutError|Timeout \d+ms exceeded/.test(texto);

const probar = (cmd, args) => spawnSync(cmd, args, { cwd: RAIZ, encoding: 'utf8', timeout: 60000 });
const nodo = (script, ...args) => [process.execPath, [path.join('scripts', script), ...args]];

function datosMp4(ruta) {
  const s = probar('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'json', ruta]);
  if (s.status !== 0) return null;
  const j = JSON.parse(s.stdout);
  const v = j.streams.find((x) => x.codec_type === 'video');
  return { duracion: Number(j.format.duration), ancho: v?.width, alto: v?.height, audio: j.streams.some((x) => x.codec_type === 'audio') };
}

const md5Video = (ruta) => probar('ffmpeg', ['-v', 'error', '-i', ruta, '-map', '0:v', '-c', 'copy', '-f', 'md5', '-']).stdout?.trim();

/** Lo que solo se puede comprobar en la PC: registros de quién hizo qué y qué eligió el dueño. */
function faltasDeRegistro(id) {
  return [['estilo', motivosEstilo(id)], ['direccion', motivosDireccion(id)], ['reparto', motivosReparto(id)], ['modo', motivosModo(id)]]
    .filter(([, motivos]) => motivos.length).map(([paso, motivos]) => ({ paso, motivos }));
}

/** Desde la PC: envía el cierre completo a Colab (o lo hace aquí si la instalación es local) y después hace los registros. */
async function cerrarDesdeLaPc(args, r) {
  const id = r.id;
  const remoto = pcProtegida() && !tienePermiso();
  const dirLog = path.join(r.carpetaSalida, 'cierre');
  fs.mkdirSync(dirLog, { recursive: true });
  fs.writeFileSync(path.join(dirLog, 'registros.json'), `${JSON.stringify(faltasDeRegistro(id), null, 2)}\n`);
  let sesionOcupadaFn = () => false;
  const lanzar = async (a) => {
    let bien;
    if (remoto) {
      const modColab = await import('./en_colab.mjs');
      sesionOcupadaFn = modColab.sesionOcupadaLocal;
      const opciones = [a.soloPrevio && '--solo-previo', a.desdeCero && '--desde-cero'].filter(Boolean);
      const { codigo } = await modColab.ejecutarEnColab({ ids: [id], comando: ['node', 'scripts/cerrar_video.mjs', `--proyecto=${id}`, ...opciones], intentosGpu: INTENTOS_GPU });
      bien = codigo === 0;
    } else bien = (await cerrarAqui(a)).ok;
    try { actualizarPizarron(id, { raiz: RAIZ, silencioso: true }); } catch { /* informativo */ }
    return bien;
  };
  const revisaElDueno = revisaDueno(id, 'imagenes');
  if (revisaElDueno && !args.soloPrevio && !(await aprobarFotogramas(id, () => huellaFuentes(r), () => lanzar({ ...args, soloPrevio: true })))) return { ok: false };
  const yaAprobado = revisaElDueno && !args.soloPrevio && !args.desdeCero && videoAprobado(id, huellaFuentes(r));
  const ok = yaAprobado || await lanzar(args);
  if (!ok || args.soloPrevio) return { ok };
  if (revisaElDueno && !yaAprobado && !aprobarVideo(id, huellaFuentes(r))) return { ok: false };

  // Registros: útiles, pero un fallo aquí no invalida el video.
  for (const [nombre, cmd] of [['aprendizajes', nodo('aprendizajes.mjs')]]) {
    const s = await correr(...cmd, path.join(dirLog, `${nombre}.txt`));
    if (s.codigo !== 0) console.log(`  ⚠ ${nombre} · no se actualizó; ver ${rel(path.join(dirLog, `${nombre}.txt`))}`);
  }
  // Gasto real: solo informa, para comparar videos. Sin topes, por decisión del dueño.
  try {
    const gasto = informeGasto(id);
    if (gasto) {
      fs.writeFileSync(path.join(r.carpetaSalida, 'gasto_real.json'), `${JSON.stringify(gasto, null, 2)}\n`);
      console.log(`  Gasto: ${lineasInforme(gasto).join('\n  ')}`);
    }
  } catch (e) { console.log(`  ⚠ gasto · sin informe: ${e.message}`); }
  try { actualizarPizarron(id, { raiz: RAIZ, silencioso: true }); } catch { /* informativo */ }
  if (remoto && !args.mantenerColab) {
    const sesion = (process.env.VIDEOCODE_COLAB_SESSION || 'videocode').trim();
    if (sesionOcupadaFn(sesion)) {
      console.log('  ⚠ colab · otro proceso local tomó turno en la sesión; no se apaga');
    } else {
      const s = probar('colab', ['status', '-s', sesion]);
      if (/Status:\s*BUSY/i.test(`${s.stdout || ''}${s.stderr || ''}`)) console.log('  ⚠ colab · sigue ocupado con otro trabajo; no se apaga');
      else console.log(probar('colab', ['stop', '-s', sesion]).status === 0 ? '  ✓ colab apagado' : '  ⚠ colab · no se pudo apagar; ejecuta npm run colab:apagar');
    }
  }
  return { ok: true };
}

export async function cerrarVideo(args) {
  if (enColab() || args.simular) return cerrarAqui(args);
  const r = resolverRutasProyecto(args.proyecto, RAIZ);
  if (!fs.existsSync(r.carpetaProyecto)) throw new Error(`No existe proyectos/${r.id}`);
  if (esManual(r.id, 'imagenes')) throw new Error(`Las imágenes de «${r.id}» las pone el dueño: el video se hace con npm run manual -- --proyecto=${r.id} --paso=imagenes`);
  if (!fs.existsSync(path.join(r.carpetaSalida, 'audio_tiempos.json'))) throw new Error(`Falta salida/${r.id}/audio_tiempos.json: cierra antes la estación de audio (vc-audio).`);
  return cerrarDesdeLaPc(args, r);
}

async function cerrarAqui(args) {
  cargarEnvLocal();
  const r = resolverRutasProyecto(args.proyecto, RAIZ);
  const id = r.id;
  if (!fs.existsSync(r.carpetaProyecto)) throw new Error(`No existe proyectos/${id}`);
  const tiempos = leerJsonOpcional(path.join(r.carpetaSalida, 'audio_tiempos.json'));
  if (!tiempos?.beats?.length) throw new Error(`Falta salida/${id}/audio_tiempos.json: cierra antes la estación de audio (vc-audio).`);

  const p = `--proyecto=${id}`;
  const enSalida = (n) => path.join(r.carpetaSalida, n);
  const dirLog = enSalida('cierre');
  const rutaEstado = enSalida('cierre.json');
  const mp4 = enSalida(`${path.basename(id)}.mp4`);
  const guion = leerJsonOpcional(path.join(r.carpetaProyecto, 'guion.json'));
  const manifiesto = leerJsonOpcional(path.join(r.carpetaProyecto, 'proyecto.json'));
  const reducido = manifiesto?.movimientoReducido === true;
  const juzgaElDueno = revisaDueno(id, 'imagenes'); // solo se comprueba que nada esté roto
  const mezclaFinal = enSalida(reducido ? 'mezcla_pro_movimiento_reducido.wav' : 'mezcla_pro.wav');

  const motivosQa = () => {
    const qa = leerJsonOpcional(enSalida('qa_resultados.json'));
    if (!qa?.resumen) return ['QA completo sin informe.'];
    if (!qa.resumen.reglas_fallo) return [];
    return (qa.reglas || []).filter((x) => x.estado === 'fallo').map((x) => `${x.id_regla}: ${x.mensaje || 'sin detalle'}`);
  };

  const motivosEfectos = () => {
    const { limitesEfectivos } = resolverPerfilProyecto({ guion, proyectoJson: manifiesto, limites: cargarLimitesDuros(), proyectoId: id });
    return revisarEfectos({ proyecto: id, guion, tiempos, dirProyecto: r.carpetaProyecto, dirSalida: r.carpetaSalida, limites: limitesEfectivos?.audioObjetivo, reducido }).errores;
  };

  // `motivos` lee el informe que deja el script: el código de salida solo no basta (qa sale con 0 aunque falle).
  const medicionesPrevias = [
    { id: 'pre_vuelo', cmd: nodo('pre_vuelo.mjs', p), navegador: false },
    { id: 'ritmo', cmd: nodo('auditoria_ritmo.mjs', p), motivos: () => motivosRitmo(id), aplica: aplicaRitmo(id), navegador: true },
    { id: 'visual', cmd: nodo('auditoria_visual.mjs', p), motivos: () => motivosVisual(id), aplica: aplicaAuditoriaVisual(id), navegador: true },
    { id: 'piezas', cmd: nodo('piezas.mjs', p), motivos: () => motivosPiezas(id), aplica: aplicaPiezas(id), navegador: true },
    { id: 'juez_direccion', cmd: nodo('juez_direccion.mjs', p), motivos: () => motivosJuezDireccion(id), aplica: aplicaJuezDireccion(id), navegador: true },
    // Antes del render: un contraste fallido descubierto después obliga a renderizar dos veces.
    { id: 'contraste', cmd: nodo('auditoria_contraste.mjs', p), navegador: true },
  ];
  if (juzgaElDueno) for (const x of medicionesPrevias) if (x.id !== 'pre_vuelo') x.aplica = false;
  const pasoVerBeats = {
    id: 'ver_beats',
    cmd: nodo('ver_beats.mjs', p, `--beats=1..${tiempos.beats.length}`),
    navegador: true,
  };
  const pasosEnOrden = [
    pasoVerBeats,
    { id: 'mezcla', cmd: nodo('mezcla_pro.mjs', p), motivos: juzgaElDueno ? undefined : motivosEfectos, navegador: false },
    { id: 'preview', cmd: nodo('render_preview.mjs', p), aplica: !juzgaElDueno, navegador: true }, // el QA mide color y contraste sobre preview.png
    { id: 'qa', cmd: nodo('auditoria_qa.mjs', p), motivos: motivosQa, aplica: !juzgaElDueno, navegador: false },
  ];

  if (args.simular) {
    const previos = [...medicionesPrevias, ...pasosEnOrden].filter((x) => x.aplica !== false).map((x) => x.id);
    console.log(`[cerrar] ${id} (simulación, no se ejecuta nada)`);
    console.log(`  Previo: estilo → direccion → reparto → ${previos.join(' → ')} → compuertas`);
    if (juzgaElDueno && !args.soloPrevio) console.log('  Revisión del dueño: aprueba los fotogramas → render → comprobar MP4 → mezcla definitiva → aprueba el video');
    else if (!args.soloPrevio) console.log('  Render y final: render → comprobar MP4 → (estética ∥ auditar video) → mezcla definitiva en el MP4 → audio → registro → apagar Colab');
    return { ok: true, simulado: true };
  }

  fs.mkdirSync(dirLog, { recursive: true });
  const candado = path.join(dirLog, '.en_marcha');
  const pidPrevio = fs.existsSync(candado) ? Number(fs.readFileSync(candado, 'utf8')) : 0;
  if (pidPrevio) {
    let vivo = true;
    try { process.kill(pidPrevio, 0); } catch { vivo = false; }
    if (vivo) throw new Error(`Ya hay un cierre en marcha para ${id} (proceso ${pidPrevio}).`);
  }
  fs.writeFileSync(candado, String(process.pid));
  const interrumpir = () => {
    for (const h of hijos) h.kill('SIGTERM');
    fs.rmSync(candado, { force: true });
    process.exit(130);
  };
  process.once('SIGINT', interrumpir);
  process.once('SIGTERM', interrumpir);

  const inicio = Date.now();
  const huella = huellaFuentes(r);
  const previo = args.desdeCero ? {} : leerJsonOpcional(rutaEstado) || {};
  const aprobadosPrevios = previo.huella === huella ? { ...(previo.aprobados || {}) } : {};
  if (!aprobadosPrevios.ver_beats && previo.huella === huella && previo.aprobados) {
    let tandasPreviasOk = tiempos.beats.length > 0;
    for (let a = 1; a <= tiempos.beats.length; a += 6) {
      const b = Math.min(a + 5, tiempos.beats.length);
      if (!previo.aprobados[`ver_beats_${a}_${b}`]) { tandasPreviasOk = false; break; }
    }
    const congPrevio = leerJsonOpcional(enSalida('ver_beats_congelamiento.json'));
    const faltaLoopUnificado = tiempos.beats.length > 6 && congPrevio?.declaraBucle === true && congPrevio?.loop_diff_hero == null;
    if (tandasPreviasOk && !faltaLoopUnificado) aprobadosPrevios.ver_beats = true;
  }
  const estado = {
    version: 'cierre/1', proyecto: id, ok: false, fase: 'previo', huella,
    aprobados: aprobadosPrevios,
    render: previo.render || null, fallos: [],
  };
  const guardar = () => fs.writeFileSync(rutaEstado, `${JSON.stringify({ ...estado, actualizado: new Date().toISOString() }, null, 2)}\n`);
  const linea = (marca, nombre, extra = '') => console.log(`  ${marca} ${nombre}${extra ? ` · ${extra}` : ''}`);
  const fallar = (paso, motivos) => {
    estado.fallos.push({ paso, motivos });
    linea('✗', paso);
    for (const m of motivos.slice(0, MAX_LINEAS_FALLO)) console.log(`      ${m}`);
    guardar();
    return false;
  };
  const terminar = (ok, mensaje) => {
    estado.ok = ok;
    guardar();
    if (!enColab()) { try { actualizarPizarron(id, { raiz: RAIZ, silencioso: true }); } catch { /* informativo */ } }
    console.log(`[cerrar] ${mensaje} · ${Math.round((Date.now() - inicio) / 1000)} s · ${rel(rutaEstado)}`);
    return { ok, estado };
  };

  const maxTrabajos = revisionesALaVez();
  const conCupoTotal = crearSemaforo(maxTrabajos);
  const conCupoNavegador = crearSemaforo(Math.min(MAX_NAVEGADORES, maxTrabajos));
  const porRepetir = []; // tiempos agotados: se repiten solos al final, sin gastar otra ronda del agente
  const ejecutar = async (paso, { ultima = false } = {}) => {
    if (paso.aplica === false) return true;
    if (estado.aprobados[paso.id] && !(paso.motivos?.() || []).length) { linea('=', paso.id, 'sin cambios'); return true; }
    let t = Date.now();
    const lanzar = () => {
      t = Date.now();
      return correr(...paso.cmd, path.join(dirLog, `${paso.id}.txt`));
    };
    // Sin orden propia: su informe ya lo dejó otro paso y aquí solo se juzga.
    const { codigo, texto } = paso.cmd
      ? await (paso.navegador ? conCupoNavegador(() => conCupoTotal(lanzar)) : conCupoTotal(lanzar))
      : { codigo: 0, texto: '' };
    const motivos = paso.motivos?.() || [];
    if (codigo !== 0 || motivos.length) {
      // «Falta el informe» solo es un síntoma: si el script se rompió, la causa está en su salida.
      const utiles = motivos.filter((m) => !/^Falta\b/.test(m));
      if (!ultima && estado.fase === 'previo' && codigo !== 0 && !utiles.length && esTiempoAgotado(texto)) {
        porRepetir.push(paso);
        linea('…', paso.id, 'tiempo agotado; se repite al final, con la máquina libre');
        return false;
      }
      return fallar(paso.id, utiles.length || codigo === 0 ? motivos : resumirFallo(texto));
    }
    estado.aprobados[paso.id] = true;
    guardar();
    linea('✓', paso.id, paso.cmd ? `${Math.round((Date.now() - t) / 1000)} s` : 'en la misma pasada');
    return true;
  };

  try {
    console.log(`[cerrar] ${id} · revisión previa`);
    for (const f of leerJsonOpcional(path.join(dirLog, 'registros.json')) || []) fallar(f.paso, f.motivos);

    // Las mediciones previas con navegador comparten 1 solo Vite + 1 solo Chromium vía inspector_previo.mjs,
    // mientras `mezcla` (sin navegador) corre en paralelo con ellas.
    // El QA espera a todo lo que lee (capturas, mezcla y vista previa) y se repite si algo de eso se repitió.
    const [mezcla, preview, pasoQa] = pasosEnOrden.slice(1);
    const rehacerQa = [pasoVerBeats, mezcla, preview].some((x) => !estado.aprobados[x.id]);
    const alertasTempranas = [];
    const { aviso: avisoMusica } = revisarMusicaAjena(guion.musica);
    if (avisoMusica) { alertasTempranas.push(`musica_ajena: ${avisoMusica}`); linea('⚠', 'musica_ajena', avisoMusica); }
    let esteticaPreviaEvaluada = false;
    const evaluarEsteticaPrevia = () => {
      if (juzgaElDueno || esteticaPreviaEvaluada || !estado.aprobados.ver_beats) return;
      esteticaPreviaEvaluada = true;
      try {
        const infPrevia = puntuarStyleframesProyecto({ proyecto: id });
        if (infPrevia && infPrevia.puntaje < infPrevia.umbral) {
          const peores = (infPrevia.beats || [])
            .filter((b) => b.puntaje != null)
            .sort((a, b) => a.puntaje - b.puntaje)
            .slice(0, 3)
            .map((b) => `${b.beat} (${b.puntaje}: ${(b.motivos || []).join('; ') || 'sin motivo dominante'})`)
            .join(' · ');
          const detalle = `${infPrevia.puntaje}/100 < umbral ${infPrevia.umbral}${peores ? ` · peores: ${peores}` : ''}`;
          alertasTempranas.push(`estetica_previa: ${detalle}`);
          linea('⚠', 'estetica_previa', detalle);
        }
      } catch (e) {
        // No interrumpe el cierre previo (la compuerta es la estética del MP4), pero no medir se dice: no es un 0 ni un aprobado.
        const detalle = `no se pudo medir: ${e.message.split('\n')[0]}`;
        alertasTempranas.push(`estetica_previa: ${detalle}`);
        linea('⚠', 'estetica_previa', detalle);
      }
    };
    const [preVuelo, ...resto] = medicionesPrevias;
    await ejecutar(preVuelo);

    const pasosNavegadorPrevios = [...resto, pasoVerBeats, preview];
    const mapaPasosNav = new Map(pasosNavegadorPrevios.map((paso) => [paso.id, paso]));
    const pasosPendientesNavegador = [];
    for (const paso of pasosNavegadorPrevios) {
      if (paso.aplica === false) continue;
      if (estado.aprobados[paso.id] && !(paso.motivos?.() || []).length) {
        linea('=', paso.id, 'sin cambios');
        continue;
      }
      pasosPendientesNavegador.push(paso);
    }

    // Ritmo y legibilidad miran los mismos fotogramas: si faltan las dos, se dibujan una sola vez.
    const [ritmo, visual] = ['ritmo', 'visual'].map((x) => pasosPendientesNavegador.find((paso) => paso.id === x));
    const juntas = Boolean(ritmo && visual);

    const procesarResultadoInspector = (res, { ultima = false } = {}) => {
      if (res.ok) {
        estado.aprobados[res.id] = true;
        guardar();
        linea('✓', res.id, res.enMismaPasada ? 'en la misma pasada' : `${res.duracionSeg} s`);
        if (res.id === 'ver_beats') evaluarEsteticaPrevia();
        return true;
      }
      if (!ultima && estado.fase === 'previo' && res.tiempoAgotado) {
        const pasoOriginal = mapaPasosNav.get(res.id);
        if (pasoOriginal) porRepetir.push(pasoOriginal);
        linea('…', res.id, 'tiempo agotado; se repite al final, con la máquina libre');
        return false;
      }
      const motivos = res.motivos?.length ? res.motivos : resumirFallo(res.texto || '');
      return fallar(res.id, motivos);
    };

    await Promise.all([
      ejecutar(mezcla),
      ejecutarInspeccionPrevia({
        proyecto: id,
        pasosPendientes: pasosPendientesNavegador,
        dirLog,
        totalBeats: tiempos.beats.length,
        juntasRitmoVisual: juntas,
        onPasoTerminado: (res) => procesarResultadoInspector(res, { ultima: false }),
      }),
    ]);
    evaluarEsteticaPrevia();
    if (rehacerQa) delete estado.aprobados.qa;
    await ejecutar(pasoQa);
    const repetidos = porRepetir.splice(0);
    const repetidosNav = repetidos.filter((x) => x.navegador);
    const repetidosOtros = repetidos.filter((x) => !x.navegador);
    if (repetidosNav.length) {
      const juntasRep = ['ritmo', 'visual'].every((x) => repetidosNav.some((paso) => paso.id === x));
      await ejecutarInspeccionPrevia({
        proyecto: id,
        pasosPendientes: repetidosNav,
        dirLog,
        totalBeats: tiempos.beats.length,
        juntasRitmoVisual: juntasRep,
        concurrencia: 1,
        onPasoTerminado: (res) => procesarResultadoInspector(res, { ultima: true }),
      });
    }
    for (const paso of repetidosOtros) await ejecutar(paso, { ultima: true });
    evaluarEsteticaPrevia();
    // El QA lee lo que dejan las capturas y la vista previa: si alguna se repitió, él también.
    const qa = pasosEnOrden.at(-1);
    if (repetidos.some((x) => x !== qa && pasosEnOrden.includes(x))) {
      delete estado.aprobados.qa;
      estado.fallos = estado.fallos.filter((f) => f.paso !== 'qa');
      await ejecutar(qa, { ultima: true });
    }

    if (!estado.fallos.length) {
      try { await verificarCompuertasPublicacion({ proyecto: id, comando: 'cerrar' }); }
      catch (e) { fallar('compuertas', e.message.split('\n').slice(1).map((l) => l.trim())); }
    }
    const alertasQa = juzgaElDueno ? [] : (leerJsonOpcional(enSalida('qa_resultados.json'))?.reglas || []).filter((x) => x.estado === 'alerta');
    estado.alertas = [
      ...alertasTempranas,
      ...alertasQa.map((x) => `${x.id_regla}${x.alcance ? ` (${x.alcance})` : ''}: ${x.mensaje || ''}`),
    ];
    if (alertasQa.length) linea('⚠', `${alertasQa.length} alerta(s) de QA`, alertasQa.slice(0, 6).map((x) => x.id_regla).join(', '));

    if (estado.fallos.length) return terminar(false, `DETENIDO antes del render: ${estado.fallos.length} paso(s) por corregir`);
    if (args.soloPrevio) return terminar(true, 'Revisión previa en verde. Falta el render');

    // --- Render: solo se repite si cambió algo que se ve.
    estado.fase = 'render';
    console.log(`[cerrar] ${id} · render y final`);
    if (estado.render?.huella === huella && fs.existsSync(mp4)) linea('=', 'render', 'el MP4 ya corresponde a estas escenas');
    else {
      const t = Date.now();
      const argsRender = args.desdeCero
        ? [p, `--workers=${procesosDeRender()}`]
        : [p, '--incremental', `--workers=${procesosDeRender()}`];
      const { codigo, texto } = await correr(...nodo('render_video.mjs', ...argsRender), path.join(dirLog, 'render.txt'));
      if (codigo !== 0 || !fs.existsSync(mp4) || fs.statSync(mp4).mtimeMs < t - 1000) {
        fallar('render', resumirFallo(texto));
        return terminar(false, 'DETENIDO en el render');
      }
      for (const x of ['estetica', 'auditar_video', 'audio']) delete estado.aprobados[x]; // eran del MP4 anterior
      estado.render = { huella, fecha: new Date().toISOString() };
      guardar();
      linea('✓', 'render', `${Math.round((Date.now() - t) / 1000)} s`);
    }

    // --- Revisión del MP4 y mezcla definitiva.
    estado.fase = 'final';
    const esperada = Math.max(...tiempos.beats.map((b) => b.inicioSeg + b.duracionSeg));
    const datos = datosMp4(mp4);
    if (!datos || Math.abs(datos.duracion - esperada) > 0.5 || !(datos.alto > datos.ancho)) {
      estado.render = null; // un MP4 cortado no debe reutilizarse
      fallar('mp4', [datos ? `MP4 de ${datos.duracion.toFixed(2)} s y ${datos.ancho}×${datos.alto}; se esperaban ${esperada.toFixed(2)} s en vertical.` : 'El MP4 no se puede leer.']);
      return terminar(false, 'DETENIDO: el MP4 no está completo');
    }
    linea('✓', 'mp4', `${datos.duracion.toFixed(1)} s, ${datos.ancho}×${datos.alto}`);

    const argsAuditarVideo = estado.aprobados.contraste ? [p, '--reusar-contraste'] : [p];
    const [okEstetica, okVideo] = await Promise.all([
      ejecutar({ id: 'estetica', cmd: nodo('medidor_estetico.mjs', p, `--video=${rel(mp4)}`), motivos: () => motivosEstetica(id), aplica: !juzgaElDueno, navegador: false }),
      ejecutar({ id: 'auditar_video', cmd: nodo('auditoria_video.mjs', ...argsAuditarVideo), aplica: !juzgaElDueno, navegador: !estado.aprobados.contraste }),
    ]);
    if (!okEstetica || !okVideo) return terminar(false, 'DETENIDO: el video no pasó la revisión final');

    // El render usa la mezcla previa; aquí se pone la definitiva sin volver a codificar la imagen.
    const { codigo, texto } = await correr(...nodo('mezcla_pro.mjs', p, '--publicar'), path.join(dirLog, 'mezcla_publicar.txt'));
    if (codigo !== 0) { fallar('mezcla_final', resumirFallo(texto)); return terminar(false, 'DETENIDO al publicar la mezcla'); }
    const temporal = enSalida('_cierre_tmp.mp4');
    const mux = probar('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-i', mezclaFinal, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', temporal]);
    const huellaImagen = md5Video(mp4);
    if (mux.status !== 0 || !huellaImagen || huellaImagen !== md5Video(temporal)) {
      fs.rmSync(temporal, { force: true });
      fallar('mezcla_final', [mux.stderr?.trim() || 'La imagen cambió al poner la mezcla; se conserva el MP4 anterior.']);
      return terminar(false, 'DETENIDO al poner la mezcla');
    }
    // La imagen es idéntica: se conserva la fecha para que la nota estética, que solo juzga imagen, siga vigente.
    const { atime, mtime } = fs.statSync(mp4);
    fs.utimesSync(temporal, atime, mtime);
    fs.renameSync(temporal, mp4);
    linea('✓', 'mezcla_final', 'dentro del MP4, imagen intacta');
    await ejecutar({ id: 'audio', cmd: nodo('auditar_audio.mjs', p), aplica: !juzgaElDueno });

    if (estado.fallos.length) return terminar(false, 'MP4 generado, pero la auditoría de audio falló');
    if (juzgaElDueno) { // «terminado» lo pone su visto bueno, en su PC (revision_dueno.mjs)
      console.log(`  Video: ${rel(mp4)}`);
      return terminar(true, `${guion?.titulo || id}: video hecho. Falta que el dueño lo apruebe`);
    }
    estado.fase = 'terminado';
    console.log(`  Video: ${rel(mp4)}\n  Mira: ${rel(enSalida('hoja_contacto.png'))} y ${rel(enSalida('estetica_peores.png'))}`);
    return terminar(true, `${guion?.titulo || id}: LISTO. Falta que el dueño lo vea y escuche`);
  } finally {
    fs.rmSync(candado, { force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { ok } = await cerrarVideo(parsearArgs(process.argv.slice(2)));
    if (!ok) process.exitCode = 1;
  } catch (e) {
    console.error(`[cerrar] ERROR: ${e.message}`);
    process.exitCode = 1;
  }
}
