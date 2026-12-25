#!/usr/bin/env node
// Modo de pocos mensajes: el video se escribe en un chat normal (sirve la versión gratis de Claude) y aquí se revisa y se
// produce sin agentes. Por ahora, solo Laboratorio 2D: es el único estilo que se describe entero con datos.
//
//   1. npm run chat:preparar -- --tema="..." [--proyecto=<id>] [--datos=<archivo>]   deja proyectos/<id>/chat/1_pegar.txt
//   2. Se pega en el chat y la respuesta se trae con npm run chat:recibir -- --proyecto=<id>
//      Los fallos mecánicos los arregla chat_arreglos.mjs sin gastar mensajes. Si queda alguno, deja chat/2_corregir.txt para pegarlo en la misma conversación, y se repite este paso.
//   3. npm run chat:producir -- --proyecto=<id>   aprobación del dueño, voz, efectos, revisiones, video y publicación
//
// Las revisiones automáticas son las mismas de los demás modos. Lo que en ellos aprueba el dueño (datos y lectura en frío,
// fotogramas), aquí también: en una ventana en su pantalla. Ningún agente puede responderla.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  hacerBorrador, hacerEscenas, hacerGuion, hacerInvestigacion, hacerProyecto, hacerStoryboard, hojaParaRevisar, leerRespuesta, ponerEfectos, revisar, textoCorreccion, textoInicial, unir,
} from './chat_contenido.mjs';
import { arreglar, ordenarNumeros } from './chat_arreglos.mjs';
import { anotarEstilo, anotarModo } from './guardian_reparto.mjs';
import { calcularLazo, motivoPrediccion, predecir } from './lazo.mjs';
import { esChat, estilosDisponibles } from './modo_rapido.mjs';
import { abrirVentana, elegir, preguntar, quienPide } from './permiso_dueno.mjs';
import { actualizarPizarron } from './pizarron.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ESPERA_ENLACE_MS = 8000;
// Pasos del cierre que se arreglan cambiando el texto o las acciones. Los demás son técnicos.
const LO_ARREGLA_EL_CHAT = ['pre_vuelo', 'ritmo', 'visual', 'juez_direccion', 'contraste', 'estetica'];
// Reglas del QA que dependen del audio, de la aprobación o de los efectos, no de lo que escribió el chat.
const REGLAS_DE_TEXTO = new Set(['gancho_palabras', 'una_sola_operacion_mental', 'claridad_lectura_en_frio', 'descripcion_publicacion', 'conectores_giro', 'cierre_ritual', 'formula_estructura_gancho', 'formula_retencion_sin_jerga_inicio', 'formula_engagement_disparador_comentarios', 'formula_engagement_cierre_compartible', 'palabras_por_frase', 'duracion_gancho']);

const leerJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const json = (x) => `${JSON.stringify(x, null, 2)}\n`;
const hoy = () => new Date().toLocaleDateString('sv-SE');

export function rutas(id, raiz = RAIZ) {
  if (!/^[a-z0-9][a-z0-9_]*$/.test(id || '')) throw new Error('Indica el video con --proyecto=<id> (minúsculas, números y _).');
  const base = path.join(raiz, 'proyectos', id);
  const chat = path.join(base, 'chat');
  const en = (n) => path.join(chat, n);
  return { base, chat, salida: path.join(raiz, 'salida', id), pegar: en('1_pegar.txt'), respuesta: en('respuesta.txt'), corregir: en('2_corregir.txt'), leer: en('3_leer_antes_de_aprobar.txt'), datos: en('datos.json'), estado: en('estado.json') };
}

export const idDeTema = (tema) => String(tema).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((p) => p.length > 2 && !['que', 'los', 'las', 'del', 'por', 'para', 'con', 'una', 'como'].includes(p)).slice(0, 4).join('_');

/* ------------------------------------------------------------------ 1. preparar */

/** Qué tipo de video admite el lote actual, para que el chat no proponga uno ya completo. */
function repartoLibre(raiz) {
  const { config, lotes } = calcularLazo(raiz);
  const abierto = lotes.at(-1) && !lotes.at(-1).lleno ? lotes.at(-1) : null;
  const libres = Object.entries(config.reparto).filter(([tipo, max]) => (abierto?.miembros || []).filter((m) => m.prediccion.tipo === tipo).length < max).map(([t]) => t);
  return `"tipo" debe ser ${libres.map((t) => `"${t}"`).join(' o ')} (formula = repite lo que funciona; cambio = prueba una sola cosa nueva; exploratorio = tema nuevo).`;
}

export function preparar({ id, tema, datos = '', raiz = RAIZ, via = 'terminal' }) {
  const r = rutas(id, raiz);
  if (fs.existsSync(path.join(r.base, 'guion.json'))) throw new Error(`«${id}» ya tiene guion. Usa otro nombre con --proyecto=.`);
  let orden = '';
  let reparto = '';
  try { orden = calcularLazo(raiz).pid.orden; reparto = repartoLibre(raiz); } catch { /* sin mediciones todavía */ }
  fs.mkdirSync(r.chat, { recursive: true });
  anotarModo(id, 'chat', via, raiz);
  anotarEstilo(id, estilosDisponibles(raiz).find((e) => e.id === 'laboratorio_2d'), via, raiz);
  fs.writeFileSync(r.pegar, `${textoInicial({ tema, orden, datos, reparto })}\n`);
  return r.pegar;
}

/* ------------------------------------------------------------------ 2. recibir */

/** Direcciones que no existen. Un sitio que solo rechaza programas no se da por falso. */
export async function comprobarEnlaces(fuentes, pedir = fetch) {
  const rotos = {};
  const avisos = {};
  await Promise.all([...new Set(fuentes.map((f) => f.url))].map(async (url) => {
    try {
      const { status } = await pedir(url, { redirect: 'follow', signal: AbortSignal.timeout(ESPERA_ENLACE_MS), headers: { 'user-agent': 'Mozilla/5.0' } });
      if (status === 404 || status === 410) rotos[url] = `esa página no existe (${status})`;
      else if (status >= 400) avisos[url] = 'no pude abrirla desde el programa; ábrela tú';
    } catch (e) {
      if (e?.cause?.code === 'ENOTFOUND') rotos[url] = 'ese sitio no existe';
      else avisos[url] = 'no pude abrirla desde el programa; ábrela tú';
    }
  }));
  return { rotos, avisos };
}

/** Escribe los archivos del video. Si cambió lo que el dueño ya aprobó, hay que aprobarlo de nuevo. */
export function escribirProyecto(id, datos, { raiz = RAIZ, anclas = null } = {}) {
  const r = rutas(id, raiz);
  const poner = (f, t) => fs.writeFileSync(path.join(r.base, f), t);
  const antes = leerJson(path.join(r.base, 'proyecto.json'));
  const guionAntes = leerJson(path.join(r.base, 'guion.json'));
  const guion = hacerGuion(datos);
  const nuevo = hacerProyecto(id, datos);
  const igual = guionAntes?.beats?.map((b) => b.texto).join() === guion.beats.map((b) => b.texto).join() && antes?.lecturaEnFrio === nuevo.lecturaEnFrio && leerJson(r.estado)?.fuentes === JSON.stringify(datos.fuentes);
  if (igual && antes.lecturaEnFrioRevision) Object.assign(nuevo, { lecturaEnFrioRevision: antes.lecturaEnFrioRevision, rubricaEngagement: antes.rubricaEngagement });
  poner('borrador_guion.md', hacerBorrador(datos));
  poner('guion.json', json(guion));
  poner('escenas.json', json(hacerEscenas(datos)));
  poner('storyboard.md', hacerStoryboard(datos, anclas));
  poner('investigacion.md', hacerInvestigacion(datos));
  poner('proyecto.json', json(nuevo));
  fs.writeFileSync(r.estado, json({ ...leerJson(r.estado), fuentes: JSON.stringify(datos.fuentes) }));
}

/** Anclas reales, solo si son de este mismo texto. */
async function anclasDeLaVoz(id, raiz = RAIZ) {
  const r = rutas(id, raiz);
  const f = path.join(r.base, 'utileria', 'anclasPalabras.js');
  const guion = leerJson(path.join(r.base, 'guion.json'));
  if (!fs.existsSync(f) || !guion || leerJson(r.estado)?.voz !== textos(guion)) return null;
  return (await import(`${pathToFileURL(f).href}?t=${fs.statSync(f).mtimeMs}`)).ANCLAS;
}
const textos = (guion) => guion.beats.map((b) => b.texto).join('\n');

/** Lo que diría el QA del guion, sin esperar a la voz. */
async function fallosDeQa(id) {
  const { auditarProyecto } = await import('./auditoria_qa.mjs');
  const { revisarGuionProyecto } = await import('./pre_vuelo.mjs');
  const informe = path.join(rutas(id).salida, 'qa_guion_audio.json');
  const previo = fs.existsSync(informe) ? fs.readFileSync(informe) : null;
  const decir = [console.log, console.warn, console.error];
  let qa;
  try {
    console.log = console.warn = console.error = () => {};
    await auditarProyecto({ proyecto: id, soloGuionAudio: true, json: true });
    qa = leerJson(informe);
  } finally {
    [console.log, console.warn, console.error] = decir;
    // Este QA se hace sin voz: no debe quedar como si fuera el del audio.
    if (previo) fs.writeFileSync(informe, previo); else fs.rmSync(informe, { force: true });
  }
  const deBeat = (t) => /beat_\d+/.exec(t || '')?.[0] || null;
  return [
    ...(qa?.reglas || []).filter((x) => x.estado === 'fallo' && REGLAS_DE_TEXTO.has(x.id_regla)).map((x) => ({ beat: deBeat(x.alcance), mensaje: x.mensaje })),
    ...revisarGuionProyecto(id).map((x) => ({ beat: deBeat(x.error), mensaje: x.error })),
  ];
}

const sinRepetir = (errores) => [...new Map(errores.map((e) => [`${e.beat}|${e.mensaje}`, e])).values()];

/** Arregla lo mecánico y lo apunta en estado.json, junto con cuántas respuestas ha costado el video. */
function arreglarYAnotar(r, datos, { respuesta = null, anclas = null } = {}) {
  const estado = leerJson(r.estado) || {};
  const res = arreglar(datos, { anclas, soloImagen: !respuesta, previas: estado.anadidas || [] });
  // Lo que el chat acaba de reescribir ya no lleva los arreglos de antes.
  const nuevos = new Set((respuesta?.beats || []).map((b) => b?.n));
  const arreglos = [...(estado.arreglos || []).filter((a) => !nuevos.has(a.beat)), ...res.hechos];
  fs.writeFileSync(r.estado, json({ ...estado, respuestas: (estado.respuestas || 0) + (respuesta ? 1 : 0), arreglosTotales: (estado.arreglosTotales || 0) + res.hechos.length, arreglos: [...new Map(arreglos.map((a) => [`${a.beat}|${a.texto}`, a])).values()], anadidas: res.anadidas }));
  if (res.hechos.length) console.log(`[chat] ${res.hechos.length} arreglo(s) hechos sin gastar mensajes.`);
  return res.datos;
}

function dejarCorreccion(r, errores) {
  const estado = leerJson(r.estado) || {};
  fs.writeFileSync(r.estado, json({ ...estado, pendientes: [...(estado.pendientes || []), sinRepetir(errores).map((e) => `${e.beat || 'general'}: ${e.mensaje}`)] }));
  fs.writeFileSync(r.corregir, `${textoCorreccion(sinRepetir(errores))}\n`);
  return { ok: false, errores: sinRepetir(errores), archivo: r.corregir };
}

/** Lee la respuesta del chat, la revisa entera y escribe el proyecto. Con fallos, prepara el texto que los pide corregir. */
export async function recibir({ id, crudo, raiz = RAIZ, pedir = fetch, qa = fallosDeQa }) {
  const r = rutas(id, raiz);
  if (!esChat(id, raiz)) throw new Error(`«${id}» no es un video de pocos mensajes. Empieza con npm run chat:preparar.`);
  const previo = leerJson(r.datos);
  const respuesta = ordenarNumeros(leerRespuesta(crudo), !previo);
  const datos = arreglarYAnotar(r, unir(previo, respuesta), { respuesta });
  fs.writeFileSync(r.datos, json(datos)); // aunque tenga fallos: la corrección solo trae lo que cambia
  const { errores } = revisar(datos);
  const enlaces = Array.isArray(datos.fuentes) ? await comprobarEnlaces(datos.fuentes.filter((f) => /^https?:/.test(f?.url || '')), pedir) : { rotos: {}, avisos: {} };
  for (const [url, motivo] of Object.entries(enlaces.rotos)) errores.push({ beat: null, mensaje: `Fuente ${url}: ${motivo}. Busca una real que lo confirme y devuelve la lista "fuentes" completa; si no la hay, quita ese dato del guion y de la lista.` });
  if (errores.length) return dejarCorreccion(r, errores);

  // La predicción se registra una vez, antes de conocer resultados: una corrección no la cambia.
  if (motivoPrediccion(id, raiz)) {
    const p = datos.prediccion;
    try { predecir({ id, tipo: p.tipo, retencionPct: p.retencionPct, causa: p.causa, cambio: p.cambio }, raiz); } catch (e) {
      if (!/ya tiene \d+ video/.test(e.message)) throw e;
      return dejarCorreccion(r, [{ beat: null, mensaje: `"prediccion": ${e.message}. Elige otro tipo.` }]);
    }
  }
  escribirProyecto(id, datos, { raiz });
  const deQa = await qa(id);
  if (deQa.length) return dejarCorreccion(r, deQa);
  fs.rmSync(r.corregir, { force: true });
  fs.writeFileSync(r.leer, hojaParaRevisar(datos, enlaces.avisos, leerJson(r.estado)?.arreglos));
  return { ok: true, errores: [], archivo: r.leer };
}

/* ------------------------------------------------------------------ 3. producir */

function correr(script, ...args) {
  const s = spawnSync('npm', ['run', '-s', script, '--', ...args], { cwd: RAIZ, stdio: 'inherit' });
  return s.status === 0;
}

/** La aprobación del guion queda a nombre del dueño porque la da él, en su pantalla. */
export function anotarAprobacion(id, datos, raiz = RAIZ) {
  const f = path.join(rutas(id, raiz).base, 'proyecto.json');
  const p = leerJson(f);
  p.lecturaEnFrioRevision = { revisor: 'dueño del canal', metodo: 'humano', aprobado: true, fecha: hoy() };
  p.rubricaEngagement = { nivel: 2, disparadorComentarios: datos.disparadorComentarios, razonCompartir: datos.razonCompartir, revisor: 'dueño del canal', fecha: hoy() };
  fs.writeFileSync(f, json(p));
}

const abrir = (f) => { try { spawnSync('xdg-open', [f], { stdio: 'ignore', timeout: 5000 }); } catch { /* sin visor */ } };

/** Apaga la máquina de Colab de VIDEOCODE si nadie más la usa: parada también consume la cuota gratis. */
async function apagarColab() {
  const { sesionOcupadaLocal } = await import('./en_colab.mjs');
  if (sesionOcupadaLocal()) return;
  const sesion = (process.env.VIDEOCODE_COLAB_SESSION || 'videocode').trim();
  const s = spawnSync('colab', ['status', '-s', sesion], { encoding: 'utf8', timeout: 60000 });
  if (s.status === 0 && !/Status:\s*BUSY/i.test(`${s.stdout}${s.stderr}`)) correr('colab:apagar');
}

function fallosDelCierre(r) {
  const fallos = leerJson(path.join(r.salida, 'cierre.json'))?.fallos || [];
  const tecnicos = fallos.filter((f) => !LO_ARREGLA_EL_CHAT.includes(f.paso) || f.motivos.some((m) => /Timeout|ECONN|Cannot find|SyntaxError/.test(m)));
  const errores = fallos.filter((f) => !tecnicos.includes(f)).flatMap((f) => f.motivos.map((m) => ({ beat: /beat_\d+/.exec(m)?.[0] || null, mensaje: m.replace(/\s*Ejecuta: npm run.*$/, '') })));
  return { tecnicos, errores };
}

async function producir(id) {
  const r = rutas(id);
  const p = `--proyecto=${id}`;
  let datos = leerJson(r.datos);
  if (!esChat(id) || !datos || !fs.existsSync(r.leer)) throw new Error('Falta el guion revisado: npm run chat:recibir.');
  if (fs.existsSync(r.corregir)) throw new Error(`Hay una corrección pendiente: pega ${path.relative(RAIZ, r.corregir)} en el chat y usa npm run chat:recibir.`);
  const parar = (errores) => {
    dejarCorreccion(r, errores);
    abrir(r.corregir);
    console.log(`[chat] Hay ${sinRepetir(errores).length} cosa(s) que corregir. Pega ${path.relative(RAIZ, r.corregir)} en la misma conversación y usa npm run chat:recibir -- ${p}. Lo que ya está hecho se conserva.`);
    process.exitCode = 1;
  };

  if (!leerJson(path.join(r.base, 'proyecto.json'))?.lecturaEnFrioRevision?.aprobado) {
    const si = preguntar({ titulo: 'aprobar guion', texto: `«${datos.titulo}»\n\nSe abrió el texto completo con sus fuentes. ¿Lo leíste, comprobaste los datos y se entiende a la primera?\n\nAl aprobar se genera la voz y el video en Colab.`, si: 'Aprobar y producir', no: 'Todavía no', imagen: r.leer });
    if (!si) { console.log(`[chat] Sin aprobar. Léelo con calma en ${path.relative(RAIZ, r.leer)} y repite esta orden cuando quieras.`); return; }
    anotarAprobacion(id, datos);
  }

  let encendido = false;
  try {
    const guion = leerJson(path.join(r.base, 'guion.json'));
    let anclas = await anclasDeLaVoz(id);
    if (!anclas) {
      if (!fs.existsSync(path.join(r.base, 'proyecto.js')) && !correr('laboratorio:preparar', p)) throw new Error('No se pudo preparar el proyecto.');
      encendido = true;
      if (!correr('audio', p) || !correr('anclas:palabras', p)) throw new Error('No se pudo generar la voz. El motivo está arriba.');
      fs.writeFileSync(r.estado, json({ ...leerJson(r.estado), voz: textos(guion) }));
      anclas = await anclasDeLaVoz(id);
    }
    // Con la voz real cambian los tiempos: se repite la revisión antes de gastar en imagen. El texto ya aprobado no se toca.
    datos = arreglarYAnotar(r, datos, { anclas });
    fs.writeFileSync(r.datos, json(datos));
    const { errores } = revisar(datos, { anclas });
    if (errores.length) return parar(errores);
    escribirProyecto(id, datos, { anclas });
    const final = leerJson(path.join(r.base, 'guion.json'));
    const puestos = ponerEfectos(final, leerJson(path.join(r.base, 'escenas.json')), anclas);
    fs.writeFileSync(path.join(r.base, 'guion.json'), json(final));
    if (!fs.existsSync(path.join(r.base, 'sonidos.json'))) fs.writeFileSync(path.join(r.base, 'sonidos.json'), json({ necesidades: [], ambientes: [] }));
    console.log(`[chat] ${puestos} efectos de sonido colocados.`);
    if (spawnSync(process.execPath, [path.join('scripts', 'auditoria_qa.mjs'), p, '--solo-guion-audio'], { cwd: RAIZ, stdio: 'ignore' }).status !== 0) {
      const reglas = (leerJson(path.join(r.salida, 'qa_guion_audio.json'))?.reglas || []).filter((x) => x.estado === 'fallo');
      const texto = reglas.filter((x) => REGLAS_DE_TEXTO.has(x.id_regla));
      if (texto.length && texto.length === reglas.length) return parar(texto.map((x) => ({ beat: /beat_\d+/.exec(x.alcance || '')?.[0] || null, mensaje: x.mensaje })));
      throw new Error(`La voz no pasó la revisión: ${reglas.map((x) => x.mensaje).join(' | ') || 'sin informe'}`);
    }

    const cerrar = (...extra) => {
      encendido = true;
      if (correr('cerrar', p, ...extra)) return true;
      const { tecnicos, errores: delChat } = fallosDelCierre(r);
      if (delChat.length && !tecnicos.length) { parar(delChat); return false; }
      throw new Error(`El cierre se detuvo por algo que no se arregla en el chat: ${tecnicos.map((f) => `${f.paso}: ${f.motivos[0]}`).join(' | ') || 'mira el mensaje de arriba'}`);
    };
    const huella = JSON.stringify([final.beats, leerJson(path.join(r.base, 'escenas.json'))]);
    if (leerJson(r.estado)?.fotogramas !== huella) {
      if (!cerrar('--solo-previo')) return;
      const si = preguntar({ titulo: 'aprobar fotogramas', texto: `«${datos.titulo}»\n\nSe abrió la hoja con los momentos del video. ¿Se ve bien?\n\nAl aprobar se hace el video final.`, si: 'Aprobar', no: 'No me gusta', imagen: path.join(r.salida, 'ver_beats.png') });
      if (!si) { console.log(`[chat] Sin aprobar. Dile al chat qué cambiar, con tus palabras, y pídele el JSON con esos beats; después, npm run chat:recibir -- ${p}.`); return; }
      fs.writeFileSync(r.estado, json({ ...leerJson(r.estado), fotogramas: huella }));
    }
    if (!cerrar()) return;
    encendido = false; // el cierre completo ya apaga Colab
    if (!fs.existsSync(path.join(r.base, 'publicacion.md')) && !correr('paquete:publicacion', p)) throw new Error('El video está listo, pero falló el texto de publicación.');
    encendido = true;
    if (!correr('exportar:redes', p)) throw new Error('El video está listo, pero fallaron las copias para cada red.');
    const { respuestas = 0, arreglosTotales = 0 } = leerJson(r.estado) || {};
    console.log(`[chat] Video terminado: salida/${id}/${id}.mp4 · textos en proyectos/${id}/publicacion.md`);
    console.log(`[chat] Costó ${respuestas} respuesta(s) del chat; ${arreglosTotales} fallo(s) se arreglaron solos.`);
  } finally {
    if (encendido) await apagarColab();
  }
}

/* ------------------------------------------------------------------ CLI */

const anotarEnPizarron = (id) => { try { actualizarPizarron(id, { raiz: RAIZ, silencioso: true }); } catch { /* informativo */ } };

async function principal() {
  const [accion, ...resto] = process.argv.slice(2);
  const op = Object.fromEntries(resto.filter((x) => x.startsWith('--')).map((x) => { const [k, ...v] = x.slice(2).split('='); return [k, v.join('=')]; }));
  if (accion === 'preparar') {
    if (!op.tema?.trim()) throw new Error('Falta el tema: npm run chat:preparar -- --tema="qué hacer si..."');
    const id = op.proyecto || idDeTema(op.tema);
    rutas(id);
    // El modo lo elige el dueño: si la orden la lanza un agente, se lo pregunta en su pantalla.
    const programa = quienPide();
    const deAgente = programa !== 'Una orden de tu terminal';
    if (deAgente && elegir({ titulo: 'elegir modo', texto: `${programa} quiere preparar «${id}» para hacerlo con pocos mensajes, en Laboratorio 2D.\n\nTema: ${op.tema}`, opciones: ['Pocos mensajes', 'Otro modo'] }) !== 'Pocos mensajes') throw new Error('El dueño no eligió este modo. No insistas.');
    const archivo = preparar({ id, tema: op.tema.trim(), datos: op.datos ? fs.readFileSync(op.datos, 'utf8') : '', via: deAgente ? 'ventana' : 'terminal' });
    anotarEnPizarron(id);
    if (!deAgente) abrir(archivo);
    console.log(`[chat] Listo. Copia todo el texto de proyectos/${id}/chat/1_pegar.txt en un chat nuevo de Claude, con la búsqueda web activada.\n[chat] Cuando responda: npm run chat:recibir -- --proyecto=${id}`);
  } else if (accion === 'recibir') {
    const r = rutas(op.proyecto);
    if (!esChat(op.proyecto)) throw new Error(`«${op.proyecto}» no es un video de pocos mensajes. Empieza con npm run chat:preparar.`);
    let crudo = op.archivo ? fs.readFileSync(op.archivo, 'utf8') : '';
    if (!crudo) {
      const v = abrirVentana(['--text-info', '--editable', '--width=760', '--height=560', '--title=VIDEOCODE · pega aquí la respuesta del chat', '--ok-label=Revisar', '--cancel-label=Cancelar'], { esperaS: 1800 });
      if (v.falta) throw new Error(`No se pudo abrir la ventana. Guarda la respuesta en un archivo y usa --archivo=<ruta>.`);
      if (v.codigo !== 0 || !v.texto) throw new Error('No pegaste ninguna respuesta.');
      crudo = v.texto;
    }
    fs.writeFileSync(r.respuesta, crudo);
    const res = await recibir({ id: op.proyecto, crudo });
    anotarEnPizarron(op.proyecto);
    if (quienPide() === 'Una orden de tu terminal') abrir(res.archivo);
    const archivo = path.relative(RAIZ, res.archivo);
    if (res.ok) console.log(`[chat] El guion y las escenas pasaron la revisión. Lee ${archivo} y, si te gusta: npm run chat:producir -- --proyecto=${op.proyecto}`);
    else {
      console.log(`[chat] ${res.errores.length} cosa(s) que corregir. Pega ${archivo} en la misma conversación y repite esta orden con la nueva respuesta.`);
      for (const e of res.errores.slice(0, 12)) console.log(`  - ${e.beat ? `${e.beat}: ` : ''}${e.mensaje}`);
      process.exitCode = 1;
    }
  } else if (accion === 'producir') {
    try { await producir(op.proyecto); } finally { anotarEnPizarron(op.proyecto); }
  } else throw new Error('Acciones: preparar, recibir, producir.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => { console.error(`[chat] ${e.message}`); process.exitCode = 1; });
}
