#!/usr/bin/env node
// Modo de pocos mensajes: el video se escribe en un chat normal (sirve la versión gratis de Claude) y aquí se revisa y se
// produce sin agentes. Por ahora, solo Laboratorio 2D: es el único estilo que se describe entero con datos.
//
//   1. npm run chat:preparar -- --tema="..." [--proyecto=<id>] [--datos=<archivo>]   deja proyectos/<id>/chat/1_pegar.txt
//   2. Se pega en el chat y la respuesta se trae con npm run chat:recibir -- --proyecto=<id>
//      Los fallos mecánicos los arregla chat_arreglos.mjs sin gastar mensajes. Si queda alguno, deja chat/2_corregir.txt para pegarlo en la misma conversación, y se repite este paso.
//   3. npm run chat:producir -- --proyecto=<id>   aprobación del dueño, voz, efectos, revisiones, video y publicación
//
// Modo automático (skill vc-auto): el dueño solo escribe el tema en el chat del agente y el agente escribe el JSON de una vez.
//   1. npm run auto -- --tema="..." [--tema="..."]   crea los videos, enciende Colab y dice qué leer y dónde escribir
//   2. npm run auto -- --proyecto=<id>[,<id>]        lo revisa y lo hace entero, sin parar a preguntar. Si algo falla en el texto o
//      en las acciones, dice qué: se corrige en el mismo archivo y se repite la orden. Se detiene dos veces más, sin preguntar nada:
//      con los bocetos, antes de animar, y con las hojas del video para un revisor nuevo. Se repite la misma orden y sigue.
//      (Ni una prueba ni un video pedido desde un chat web pasan por ahí: plan_flash.mjs.)
//
// Las revisiones automáticas son las mismas de los demás modos. Lo que en ellos aprueba el dueño (datos y lectura en frío,
// fotogramas), en pocos mensajes también. En automático no aprueba nada antes: queda anotado como «delegado», no como leído por él.
import { vozDeProyecto } from './nucleo_proyectos.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { conEscenas, conFotografia } from './foto_automatica.mjs';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  hacerBorrador, hacerEscenas, hacerGuion, hacerInvestigacion, hacerProyecto, hacerStoryboard, hojaParaRevisar, leerRespuesta, ponerEfectos, revisar, textoCorreccion, textoInicial, unir,
} from './chat_contenido.mjs';
import { arreglar, arreglarCamara, arreglarRitmo, ordenarNumeros } from './chat_arreglos.mjs';
import { anotarEstilo, anotarModo } from './guardian_reparto.mjs';
import { decirAlDia } from './datos_al_dia.mjs';
import { PEDIR_ENCAJE, comprobarActiva, decidirEncaje, decirReceta, elegirReceta, guiaEncaje, leerEncaje, leerReceta, textoReceta } from './recetas_gancho.mjs';
import { calcularLazo, cupoLazo, motivoPrediccion, predecir } from './lazo.mjs';
import { esAuto, esChat, estilosDisponibles } from './modo_rapido.mjs';
import { esPrueba, marcarPrueba } from './pruebas.mjs';
import { NO_APLICA, abrirVentana, elegir, preguntar, quienPide } from './permiso_dueno.mjs';
import { colabOcupado } from './en_colab.mjs';
import { actualizarPizarron } from './pizarron.mjs';
import { EJEMPLO_PLAN, comprobarEnlaces, elegirMomentos, hacerDireccion, hacerHojas, reglasPlan, ultimasIdeas } from './plan_flash.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_RESPUESTAS = 8; // en automático: a partir de aquí, corregir otra vez sale más caro que explicárselo al dueño
const DE_RED = /Timeout|ECONN|ETIMEDOUT|EAI_AGAIN|se reinici|GPU|\bcolab\b|socket/i;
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
  return { base, chat, salida: path.join(raiz, 'salida', id), pegar: en('1_pegar.txt'), respuesta: en('respuesta.txt'), entrada: en('respuesta.json'), corregir: en('2_corregir.txt'), leer: en('3_leer_antes_de_aprobar.txt'), datos: en('datos.json'), estado: en('estado.json') };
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

export function preparar({ id, tema, datos = '', raiz = RAIZ, via = 'terminal', modo = 'chat', receta = 'azar' }) {
  const r = rutas(id, raiz);
  if (fs.existsSync(path.join(r.base, 'guion.json'))) throw new Error(`«${id}» ya tiene guion. Usa otro nombre con --proyecto=.`);
  const elegida = receta && elegirReceta(id, receta, { raiz }).receta; // una prueba puede ir sin receta
  let orden = '';
  let reparto = '';
  try { orden = calcularLazo(raiz).pid.orden; reparto = repartoLibre(raiz); } catch { /* sin mediciones todavía */ }
  fs.mkdirSync(r.chat, { recursive: true });
  anotarModo(id, modo, via, raiz);
  anotarEstilo(id, estilosDisponibles(raiz).find((e) => e.id === 'laboratorio_2d'), via, raiz);
  fs.writeFileSync(r.pegar, `${textoInicial({ tema, orden, datos, reparto, receta: elegida ? textoReceta(elegida) : '' })}\n`);
  return r.pegar;
}

/* ------------------------------------------------------------------ 2. recibir */

/** Escribe los archivos del video. Si cambió lo que el dueño ya aprobó, hay que aprobarlo de nuevo. */
export function escribirProyecto(id, datos, { raiz = RAIZ, anclas = null } = {}) {
  const r = rutas(id, raiz);
  const poner = (f, t) => fs.writeFileSync(path.join(r.base, f), t);
  const antes = leerJson(path.join(r.base, 'proyecto.json'));
  const guionAntes = leerJson(path.join(r.base, 'guion.json'));
  if (guionAntes) datos = { ...datos, voz: vozDeProyecto(guionAntes) };
  const guion = hacerGuion(datos);
  const nuevo = hacerProyecto(id, datos);
  const igual = guionAntes?.beats?.map((b) => b.texto).join() === guion.beats.map((b) => b.texto).join() && antes?.lecturaEnFrio === nuevo.lecturaEnFrio && leerJson(r.estado)?.fuentes === JSON.stringify(datos.fuentes);
  if (igual && antes.lecturaEnFrioRevision) Object.assign(nuevo, { lecturaEnFrioRevision: antes.lecturaEnFrioRevision, rubricaEngagement: antes.rubricaEngagement });
  poner('borrador_guion.md', hacerBorrador(datos));
  poner('guion.json', json(guion));
  poner('escenas.json', json(hacerEscenas(datos)));
  poner('storyboard.md', hacerStoryboard(datos, anclas));
  poner('investigacion.md', hacerInvestigacion(datos));
  if (datos.plan) poner('direccion_flash.md', hacerDireccion(datos.plan));
  poner('proyecto.json', json(conFotografia(nuevo, guion, { previo: antes, empezado: Boolean(antes) && conEscenas(r.base) })));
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
const textos = (guion) => guion.beats.map((b) => b.texto + (b.pausas ? JSON.stringify(b.pausas) : '')).join('\n');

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

/** En automático, cuando ya se corrigió demasiadas veces: se para y se cuenta, en vez de seguir gastando. */
/** Un cambio pedido con el video ya terminado empieza cuenta nueva. */
export const agotado = (estado) => (estado?.respuestas || 0) - (estado?.respuestasAlTerminar || 0) >= MAX_RESPUESTAS;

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
  const { errores } = revisar(datos, { conPlan: Boolean(leerJson(r.estado)?.conPlan) });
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

// «audio» no está: no hace cola, y en la PC saldría con el modelo pequeño.
const HACEN_COLA = new Set(['anclas:palabras', 'cerrar', 'exportar:redes', 'fotos']);
let sinEsperar = false; // en automático, si otro trabajo tiene Colab, la orden va a la PC (permiso permanente del dueño)

function correr(script, ...args) {
  if (sinEsperar && HACEN_COLA.has(script) && colabOcupado()) {
    const l = spawnSync(process.execPath, [path.join('scripts', 'permiso_dueno.mjs'), '--colab-ocupado', '--', 'npm', 'run', '-s', script, '--', ...args], { cwd: RAIZ, stdio: 'inherit' });
    if (l.status !== NO_APLICA) return l.status === 0;
  }
  const s = spawnSync('npm', ['run', '-s', script, '--', ...args], { cwd: RAIZ, stdio: 'inherit' });
  return s.status === 0;
}

/** La aprobación del guion queda a nombre del dueño si la da él. En automático nadie lo leyó antes: se anota como delegado. */
export function anotarAprobacion(id, datos, raiz = RAIZ, { delegado = false } = {}) {
  const revisor = delegado ? 'modo automático' : 'dueño del canal';
  const f = path.join(rutas(id, raiz).base, 'proyecto.json');
  const p = leerJson(f);
  p.lecturaEnFrioRevision = { revisor, metodo: delegado ? 'delegado' : 'humano', aprobado: true, fecha: hoy() };
  p.rubricaEngagement = { nivel: 2, disparadorComentarios: datos.disparadorComentarios, razonCompartir: datos.razonCompartir, revisor, fecha: hoy() };
  fs.writeFileSync(f, json(p));
}

/** Apaga la máquina de Colab de VIDEOCODE si nadie más la usa: parada también consume la cuota gratis. */
async function apagarColab() {
  const { sesionOcupadaLocal } = await import('./en_colab.mjs');
  if (sesionOcupadaLocal()) return;
  const sesion = (process.env.VIDEOCODE_COLAB_SESSION || 'videocode').trim();
  const s = spawnSync('colab', ['status', '-s', sesion], { encoding: 'utf8', timeout: 60000 });
  if (s.status === 0 && !/Status:\s*BUSY/i.test(`${s.stdout}${s.stderr}`)) spawnSync('colab', ['stop', '-s', sesion], { stdio: 'inherit', timeout: 60000 }); // esta sesión, no otra
}

const PISTAS_JUEZ = [
  [/apagados/, 'para que quepan los dos la cámara se aleja tanto que el texto se borra. En vez de conectar o viajar entre actores grandes, resalta o acerca solo el que importa'],
  [/no está en cuadro/, 'la cámara todavía está en otro actor. Deja en esa frase solo a este actor y lo que tiene al lado, o adelántalo dos o tres palabras. Si son puntos con menos de seis piezas, se ven demasiado chicos: usa una cifra o un objeto'],
  [/no aparece en pantalla/, 'pon esa cifra a la vista en esa palabra (cambiar, contar o subrayar la fila que la lleva)'],
  [/no se lee|muy pequeño/, 'acércate a él con subrayar o camara=acercar, o quita una acción de otro actor en esa palabra'],
];

/** El juez resume cuatro fallos en una línea: aquí salen todos, cada uno en su beat y con cómo se arregla. */
export function motivosDelJuez(informe) {
  const fallos = (informe?.fallos || []).map((m) => ({ beat: /beat_\d+/.exec(m)?.[0] || null, mensaje: m, tabla: m.startsWith('storyboard') }));
  const dichas = new Set(); // cada pista, una sola vez
  const directos = new Set(fallos.filter((f) => !f.tabla).map((f) => f.beat));
  return fallos
    .filter((f) => !f.tabla || !directos.has(f.beat)) // la tabla repite lo que ya dijo la acción
    .map(({ beat, mensaje }) => {
      let pista = PISTAS_JUEZ.find(([busca]) => busca.test(mensaje))?.[1];
      if (dichas.has(pista)) pista = null; else dichas.add(pista);
      return { beat, mensaje: `${mensaje.replace(/^(storyboard )?beat_\d+ /, '').replace(/\.$/, '')}${pista ? `. Arreglo (vale para todos los iguales): ${pista}` : ''}` };
    });
}

function fallosDelCierre(r) {
  const fallos = leerJson(path.join(r.salida, 'cierre.json'))?.fallos || [];
  const tecnicos = fallos.filter((f) => !LO_ARREGLA_EL_CHAT.includes(f.paso) || f.motivos.some((m) => /Timeout|ECONN|Cannot find|SyntaxError/.test(m)));
  const errores = fallos.filter((f) => !tecnicos.includes(f)).flatMap((f) => {
    const delJuez = f.paso === 'juez_direccion' ? motivosDelJuez(leerJson(path.join(r.salida, 'juez_direccion.json'))) : [];
    return delJuez.length ? delJuez : f.motivos.map((m) => ({ beat: /beat_\d+/.exec(m)?.[0] || null, mensaje: m.replace(/\s*Ejecuta: npm run.*$/, '') }));
  });
  return { tecnicos, errores };
}

/** Si lo único que falla es que la cámara no llega o se queda quieta, lo corrige y lo guarda. Repetir la revisión cuesta un minuto y ningún mensaje. */
function encuadrarSolo(r, datos, anclas) {
  const pasos = new Set((leerJson(path.join(r.salida, 'cierre.json'))?.fallos || []).map((f) => f.paso));
  const informe = (nombre) => leerJson(path.join(r.salida, nombre))?.fallos || [];
  const arreglos = { juez_direccion: (d) => arreglarCamara(d, informe('juez_direccion.json')), ritmo: (d) => arreglarRitmo(d, informe('ritmo_visual.json'), anclas) };
  if (!pasos.size || [...pasos].some((x) => !arreglos[x])) return false;
  const res = { datos, hechos: [] };
  for (const paso of pasos) {
    const x = arreglos[paso](res.datos);
    if (!x) return false; // o todo o nada: a medias habría que repetir igual
    res.datos = x.datos;
    res.hechos.push(...x.hechos);
  }
  const estado = leerJson(r.estado) || {};
  fs.writeFileSync(r.datos, json(res.datos));
  fs.writeFileSync(r.estado, json({ ...estado, arreglosTotales: (estado.arreglosTotales || 0) + res.hechos.length, arreglos: [...(estado.arreglos || []), ...res.hechos] }));
  console.log(`[auto] ${res.hechos.length} momento(s) corregidos solos; repito la revisión.`);
  return true;
}

/** Fotos de los momentos clave, una por beat elegido, antes de hacer el video. Devuelve false si no salieron. */
function sacarBocetos(id, datos) {
  const tiempos = leerJson(path.join(rutas(id).salida, 'audio_tiempos.json'))?.beats || [];
  const momentos = elegirMomentos(tiempos.map((b, i) => ({ foto: `${b.id.slice(5)}:${(b.duracionSeg * 0.6).toFixed(2)}`, importa: ['giro', 'cierre'].includes(datos.plan.mapa[i]?.tipo) })));
  return momentos.length > 0 && correr('fotos', `--proyecto=${id}`, `--fotos=${momentos.map((m) => m.foto).join(',')}`, '--carpeta=bocetos');
}

/** El guion con su segundo, como lo lee el revisor. */
const guionConHora = (id) => {
  const r = rutas(id);
  const tiempos = leerJson(path.join(r.salida, 'audio_tiempos.json')).beats;
  return leerJson(path.join(r.base, 'guion.json')).beats.map((b, i) => ({ seg: tiempos[i].inicioSeg, texto: b.texto }));
};

/** Devuelve 'terminado', 'corregir' (hay algo que reescribir), 'espera' (falta que el dueño apruebe) o, en Flash 2D, 'bocetos' y 'revisor'. */
async function producir(id, { aprobarGuion = false, aprobarFotogramas = false, auto = false, apagar = true, rondas = 0, mirar = false } = {}) {
  const r = rutas(id);
  const p = `--proyecto=${id}`;
  let datos = leerJson(r.datos);
  if (!esChat(id) || !datos || !fs.existsSync(r.leer)) throw new Error('Falta el guion revisado: npm run chat:recibir.');
  if (fs.existsSync(r.corregir)) throw new Error(`Hay una corrección pendiente: pega ${path.relative(RAIZ, r.corregir)} en el chat y usa npm run chat:recibir.`);
  const parar = (errores) => {
    dejarCorreccion(r, errores);
    if (auto) decirCorreccion(id, errores);
    else console.log(`[chat] Hay ${sinRepetir(errores).length} cosa(s) que corregir. Pega ${path.relative(RAIZ, r.corregir)} en la misma conversación y usa npm run chat:recibir -- ${p}. Lo que ya está hecho se conserva.`);
    process.exitCode = 1;
    return 'corregir';
  };

  if (!leerJson(path.join(r.base, 'proyecto.json'))?.lecturaEnFrioRevision?.aprobado) {
    if (!aprobarGuion && !auto) {
      console.log(`[chat] Revisa el guion completo en ${path.relative(RAIZ, r.leer)}. Cuando el dueño lo apruebe en el chat, corre: npm run chat:producir -- ${p} --aprobar-guion`);
      return 'espera';
    }
    anotarAprobacion(id, datos, RAIZ, { delegado: auto && !aprobarGuion });
  }

  let encendido = false;
  try {
    const guion = leerJson(path.join(r.base, 'guion.json'));
    let anclas = await anclasDeLaVoz(id);
    if (!anclas) {
      if (!fs.existsSync(path.join(r.base, 'proyecto.js')) && !correr('laboratorio:preparar', p)) throw new Error('No se pudo preparar el proyecto.');
      encendido = true;
      const voz = () => correr('audio', p) && correr('anclas:palabras', p); // lo ya generado se conserva: repetir solo hace lo que falta
      if (!voz() && !(auto && voz())) throw new Error('No se pudo generar la voz. El motivo está arriba.');
      fs.writeFileSync(r.estado, json({ ...leerJson(r.estado), voz: textos(guion) }));
      anclas = await anclasDeLaVoz(id);
    }
    // Con la voz real cambian los tiempos: se repite la revisión antes de gastar en imagen. El texto ya aprobado no se toca.
    datos = arreglarYAnotar(r, datos, { anclas });
    fs.writeFileSync(r.datos, json(datos));
    const { errores } = revisar(datos, { anclas, conPlan: Boolean(leerJson(r.estado)?.conPlan) });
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

    const conPlan = auto && mirar && Boolean(leerJson(r.estado)?.conPlan);
    if (conPlan && !leerJson(r.estado).bocetos) {
      encendido = true;
      const salieron = sacarBocetos(id, datos);
      fs.writeFileSync(r.estado, json({ ...leerJson(r.estado), bocetos: salieron ? 'hechos' : 'fallaron' }));
      if (salieron) return 'bocetos';
      console.log('[auto] Los bocetos no salieron (motivo arriba); sigo con el video. Dilo al entregar.');
    }

    // Colab queda encendido hasta el final: las copias para cada red también se hacen allí.
    const cerrar = (...extra) => {
      encendido = true;
      if (correr('cerrar', p, '--mantener-colab', ...extra)) return true;
      let { tecnicos, errores: delChat } = fallosDelCierre(r);
      if (auto && !delChat.length && tecnicos.every((f) => f.motivos.some((m) => DE_RED.test(m)))) {
        console.log('[auto] Fallo de red o de la máquina: lo repito una vez.');
        if (correr('cerrar', p, '--mantener-colab', ...extra)) return true;
        ({ tecnicos, errores: delChat } = fallosDelCierre(r));
      }
      if (auto && !tecnicos.length && rondas < 2 && encuadrarSolo(r, datos, anclas)) return null;
      if (delChat.length && !tecnicos.length) { parar(delChat); return false; }
      throw new Error(`El cierre se detuvo por algo que no se arregla en el chat: ${tecnicos.map((f) => `${f.paso}: ${f.motivos[0]}`).join(' | ') || 'mira el mensaje de arriba'}`);
    };
    const huella = JSON.stringify([final.beats, leerJson(path.join(r.base, 'escenas.json'))]);
    if (!auto && leerJson(r.estado)?.fotogramas !== huella) {
      if (!cerrar('--solo-previo')) return 'corregir';
      if (!aprobarFotogramas) {
        console.log(`[chat] Fotogramas listos en salida/${id}/ver_beats.png. Enséñalos al dueño en el chat y, cuando apruebe, corre: npm run chat:producir -- ${p} --aprobar-fotogramas`);
        return 'espera';
      }
      fs.writeFileSync(r.estado, json({ ...leerJson(r.estado), fotogramas: huella }));
    }
    const cerrado = cerrar();
    if (cerrado === null) return await producir(id, { auto, apagar, mirar, rondas: rondas + 1 });
    if (!cerrado) return 'corregir';
    if (conPlan && !leerJson(r.estado).revisor) {
      hacerHojas(id, guionConHora(id));
      fs.writeFileSync(r.estado, json({ ...leerJson(r.estado), revisor: 'pedido' }));
      return 'revisor';
    }
    if (esPrueba(id)) {
      console.log(`[prueba] Video terminado: salida/${id}/${id}.mp4. Los textos y las copias para redes se hacen al pasarlo a oficial.`);
      return 'terminado';
    }
    // Si el video cambió después, los textos se rehacen, salvo que el dueño los haya retocado.
    const textosRedes = path.join(r.base, 'publicacion.md');
    const contenido = () => (fs.existsSync(textosRedes) ? fs.readFileSync(textosRedes, 'utf8') : null);
    if (contenido() !== null && contenido() === leerJson(r.estado)?.publicacion) fs.rmSync(textosRedes);
    if (contenido() === null) {
      if (!correr('paquete:publicacion', p)) throw new Error('El video está listo, pero falló el texto de publicación.');
      fs.writeFileSync(r.estado, json({ ...leerJson(r.estado), publicacion: contenido() }));
    }
    if (!correr('exportar:redes', p)) throw new Error('El video está listo, pero fallaron las copias para cada red.');
    const { respuestas = 0, arreglosTotales = 0 } = leerJson(r.estado) || {};
    console.log(`[chat] Video terminado: salida/${id}/${id}.mp4 · textos en proyectos/${id}/publicacion.md`);
    console.log(`[chat] Costó ${respuestas} respuesta(s) del chat; ${arreglosTotales} fallo(s) se arreglaron solos.`);
    return 'terminado';
  } finally {
    if (encendido && apagar) await apagarColab();
  }
}

/* ------------------------------------------------------------------ automático */

function decirCorreccion(id, errores) {
  const lista = sinRepetir(errores);
  const beats = [...new Set(lista.map((e) => e.beat).filter(Boolean))].map((b) => Number(b.slice(5))).sort((a, b) => a - b);
  console.log(`[auto] «${id}»: ${lista.length} cosa(s) que corregir.`);
  for (const e of lista) console.log(`  - ${e.beat ? `beat ${Number(e.beat.slice(5))}` : 'general'}: ${e.mensaje}`);
  console.log(`[auto] Escribe en proyectos/${id}/chat/respuesta.json SOLO lo que cambia (${beats.length ? `"beats" con ${beats.join(', ')} completos, y ` : ''}los campos o actores señalados) y repite: npm run auto -- --proyecto=${id}`);
}

/** Lo que el agente escribe de una vez. Con varios temas, las reglas se dicen una sola vez. */
export function textoAuto(videos, { orden = '', datos = '', reparto = '', conPlan = true, ideas = [] } = {}) {
  const uno = videos.length === 1;
  const receta = videos.some((v) => !v.receta) ? '' : uno ? textoReceta(videos[0].receta) : `Cada video lleva su propia receta del arranque:\n${videos.map((v) => `${v.id} → ${textoReceta(v.receta)}`).join('\n')}`;
  const tema = uno ? videos[0].tema : `son ${videos.length} videos distintos, uno por archivo:\n${videos.map((v) => `- ${v.id}: ${v.tema}`).join('\n')}`;
  const plan = conPlan ? `

# 4. La planeación (campo "plan", junto a los demás)

${reglasPlan()}
${ideas.length ? `- Ideas visuales de los últimos videos, para no repetirlas: ${ideas.join(' · ')}\n` : ''}
"plan": ${JSON.stringify(EJEMPLO_PLAN)}
Si corriges un texto y el plan deja de coincidir, devuelve también "plan" entero.` : '';
  return `${textoInicial({ tema, orden, datos, reparto, receta })}${plan}

DÓNDE SE ESCRIBE
${videos.map((v) => `- proyectos/${v.id}/chat/respuesta.json`).join('\n')}
Solo el JSON, sin nada alrededor. ${uno ? '' : 'Que no se parezcan entre sí: otra idea visual, otro arranque y otros protagonistas en cada uno. '}Después: npm run auto -- --proyecto=${videos.map((v) => v.id).join(',')}`;
}

/** Enciende y prepara la máquina mientras se escribe el guion: así la voz empieza en cuanto esté. Si falla, la voz lo hará sola. */
async function encenderColab() {
  const { sesionOcupadaLocal } = await import('./en_colab.mjs');
  if (sesionOcupadaLocal()) return; // otro video la está usando: ya está encendida
  const dir = path.join(RAIZ, 'salida', '_agente');
  fs.mkdirSync(dir, { recursive: true });
  const registro = fs.openSync(path.join(dir, 'auto_colab.txt'), 'w');
  spawn(process.execPath, [path.join('scripts', 'calentar_colab.mjs')], { cwd: RAIZ, detached: true, stdio: ['ignore', registro, registro] }).unref();
}

export async function prepararAuto(temas, { proyecto = '', datos = '', raiz = RAIZ, via = 'terminal', recetas = ['azar'], encaje = [], prueba = false } = {}) {
  if (encaje.length && encaje.length !== temas.length) throw new Error('Pon un --encaja="..." por cada --tema, en el mismo orden.');
  encaje.forEach(leerEncaje); // se comprueban todos antes de crear nada
  if (![1, temas.length].includes(recetas.length)) throw new Error('--receta lleva una sola receta para todos o una por tema, en el mismo orden y separadas por comas.');
  for (const x of recetas) if (x && x !== 'azar') comprobarActiva(x);
  if (proyecto && temas.length > 1) throw new Error('Con varios temas, el nombre de cada video se pone solo: quita --proyecto.');
  const { libres, faltan } = cupoLazo(raiz);
  if (!prueba && temas.length > libres) throw new Error(`Caben ${libres} video(s) nuevo(s) y pediste ${temas.length}: antes hay que medir los publicados (${faltan.join(', ')}). El dueño deja sus capturas, cuando dejen de crecer, en proyectos/<id>/rendimiento/ y se corre npm run rendimiento.`);
  const usados = new Set();
  const videos = temas.map((tema) => {
    const base = proyecto || idDeTema(tema);
    let id = base;
    for (let n = 2; usados.has(id) || (!proyecto && fs.existsSync(path.join(raiz, 'proyectos', id))); n += 1) id = `${base}_${n}`;
    usados.add(id);
    return { id, tema: tema.trim() };
  });
  for (const [i, v] of videos.entries()) {
    v.receta = encaje.length ? await decidirEncaje(encaje[i], raiz) : recetas[recetas.length === 1 ? 0 : i];
    if (prueba) marcarPrueba(v.id, { idea: v.tema, raiz });
    preparar({ ...v, datos, raiz, via, modo: 'auto' });
    v.receta = leerReceta(v.id, raiz)?.receta; // la que quedó anotada
    const { estado } = rutas(v.id, raiz);
    fs.writeFileSync(estado, json({ ...leerJson(estado), tema: v.tema, pedido: new Date().toISOString(), conPlan: !prueba }));
  }
  let orden = '';
  let reparto = '';
  try { orden = calcularLazo(raiz).pid.orden; reparto = repartoLibre(raiz); } catch { /* sin mediciones todavía */ }
  // En un archivo y no en pantalla: las salidas largas de una orden se recortan y se perderían reglas.
  const texto = textoAuto(videos, { orden, datos, reparto, conPlan: !prueba, ideas: ultimasIdeas(raiz, videos.map((v) => v.id)) });
  for (const v of videos) fs.writeFileSync(rutas(v.id, raiz).pegar, `${texto}\n`);
  return { videos, texto };
}

/** Lee lo que escribió el agente, si hay algo nuevo. Devuelve true si el guion está listo para producir. */
export async function recibirAuto(id, { raiz = RAIZ, ...pruebas } = {}) {
  const r = rutas(id, raiz);
  if (!esAuto(id, raiz)) throw new Error(`«${id}» no es un video automático. Empieza con npm run auto -- --tema="...".`);
  if (!fs.existsSync(r.entrada)) {
    // Lo pendiente puede ser algo que el programa sabe arreglar: entonces no hace falta que nadie escriba.
    const datos = fs.existsSync(r.corregir) && leerJson(r.datos);
    const anclas = datos ? await anclasDeLaVoz(id, raiz) : null;
    if (anclas && encuadrarSolo(r, datos, anclas)) { fs.rmSync(r.corregir); return true; }
    if (fs.existsSync(r.corregir)) throw new Error(`Falta la corrección en proyectos/${id}/chat/respuesta.json. Lo que hay que cambiar está en proyectos/${id}/chat/2_corregir.txt.`);
    if (!fs.existsSync(r.leer)) throw new Error(`Falta proyectos/${id}/chat/respuesta.json.`);
    return true; // se interrumpió después de escribirlo: sigue donde iba
  }
  if (agotado(leerJson(r.estado))) throw new Error(`«${id}» ya se corrigió ${MAX_RESPUESTAS} veces y sigue fallando. Para aquí y explícale al dueño qué no se resuelve (proyectos/${id}/chat/2_corregir.txt).`);
  const crudo = fs.readFileSync(r.entrada, 'utf8');
  leerRespuesta(crudo); // mal escrito: se queda donde está para arreglarlo
  fs.renameSync(r.entrada, r.respuesta);
  const res = await recibir({ id, crudo, raiz, ...pruebas });
  if (!res.ok) decirCorreccion(id, res.errores);
  return res.ok;
}

/** Paradas que no son fallos: se mira algo y se repite la misma orden, sin preguntar al dueño. */
const SIGUE = {
  bocetos: (ids) => `[auto] BOCETOS, antes de animar. Abre ${ids.map((id) => `salida/${id}/fotos/bocetos/hoja.jpg`).join(' y ')}, enséñasela al dueño en el chat y NO esperes respuesta. Si algo no se reconoce, está vacío o tapa un texto, corrige esas partes en chat/respuesta.json. Después repite: npm run auto -- --proyecto=${ids.join(',')}`,
  revisor: (ids) => `[auto] REVISOR. Por cada video, un agente nuevo (general-purpose, sonnet): «Sigue .agents/skills/vc-directo/base/revisor.md con las hojas de salida/<id>/hojas/». Videos: ${ids.join(', ')}. Corrige en chat/respuesta.json, en una sola ronda, lo que se vea roto o no se entienda; con o sin cambios, repite: npm run auto -- --proyecto=${ids.join(',')}`,
};

/** `apagarSiempre`: lo pidió un chat web, que puede tardar horas en corregir: la máquina no se queda encendida esperándolo. */
async function auto(ids, { mantenerColab = false, apagarSiempre = false } = {}) {
  // Nadie está mirando: con Colab ocupado se usa la gráfica de la PC y, si tampoco está libre, se espera turno.
  sinEsperar = true;
  process.env.VIDEOCODE_ESPERAR_COLA = '1';
  const inicio = Date.now();
  const fin = {};
  // Primero todos los textos (segundos, sin máquina): lo que haya que reescribir se sabe ya, no cuando le toque el turno.
  for (const id of ids) {
    try { fin[id] = (await recibirAuto(id)) ? 'listo' : 'corregir'; } catch (e) { fin[id] = 'detenido'; console.error(`[auto] «${id}»: ${e.message}`); }
  }
  for (const id of ids.filter((x) => fin[x] === 'listo')) {
    console.log(`[auto] «${id}» · voz, imagen y video`);
    try { fin[id] = await producir(id, { auto: true, apagar: false, mirar: !apagarSiempre }); } catch (e) { fin[id] = 'detenido'; console.error(`[auto] «${id}»: ${e.message}`); }
    const { estado } = rutas(id);
    if (fin[id] === 'terminado') {
      const e = leerJson(estado) || {};
      fs.writeFileSync(estado, json({ ...e, terminado: e.terminado || new Date().toISOString(), respuestasAlTerminar: e.respuestas || 0 }));
    }
    anotarEnPizarron(id);
  }
  // Si queda algo por corregir, la máquina sigue encendida: la corrección llega en un minuto.
  if (!mantenerColab && (apagarSiempre || !Object.values(fin).some((x) => SIGUE[x] || x === 'corregir'))) await apagarColab();
  console.log(`\n[auto] ${Math.round((Date.now() - inicio) / 60000)} min`);
  for (const id of ids) {
    const e = leerJson(rutas(id).estado) || {};
    const total = e.terminado && e.pedido ? ` · ${Math.round((Date.parse(e.terminado) - Date.parse(e.pedido)) / 60000)} min desde que se pidió` : '';
    console.log(fin[id] === 'terminado' ? `  ✓ ${id}: salida/${id}/${id}.mp4${total} · mira salida/${id}/hoja_contacto.png${esPrueba(id) ? ' · es una prueba: no se publica' : ` · textos en proyectos/${id}/publicacion.md`}` : SIGUE[fin[id]] ? `  … ${id}: ${fin[id] === 'bocetos' ? 'voz y bocetos listos' : `video hecho, salida/${id}/${id}.mp4; falta el revisor`}` : `  ✗ ${id}: ${fin[id] === 'corregir' ? 'falta corregir lo de arriba' : 'se detuvo; el motivo está arriba'}`);
  }
  for (const [paso, decir] of Object.entries(SIGUE)) {
    const suyos = ids.filter((id) => fin[id] === paso);
    if (suyos.length) console.log(`\n${decir(suyos)}`);
  }
  process.exitCode = Object.values(fin).every((x) => x === 'terminado' || SIGUE[x]) ? 0 : 1;
}

/* ------------------------------------------------------------------ CLI */

const anotarEnPizarron = (id) => { try { actualizarPizarron(id, { raiz: RAIZ, silencioso: true }); } catch { /* informativo */ } };

/** Una concreta solo vale si la nombró el dueño. Un agente dice con --encaja cuáles van con el tema; desde su terminal, el dueño no tiene que saberlo: se sortea. */
function recetasPedidas(op, resto) {
  if (!op.receta && quienPide() !== 'Una orden de tu terminal') throw new Error(`${PEDIR_ENCAJE}\n${guiaEncaje()}`);
  const recetas = (op.receta || 'azar').split(',').map((x) => x.trim()).filter(Boolean);
  if (recetas.some((x) => x !== 'azar') && !resto.includes('--confirmado-en-chat')) throw new Error('Una receta concreta solo la elige el dueño: si la nombró él en el chat, añade --confirmado-en-chat. Si no, usa --encaja.');
  return recetas;
}
const decirRecetas = (ids) => { for (const id of ids) if (leerReceta(id)) console.log(decirReceta(id, leerReceta(id))); };
/** Los --encaja de la orden, uno por tema y en el mismo orden. */
const encajes = (resto) => resto.filter((x) => x.startsWith('--encaja=')).map((x) => x.slice(9));

async function principal() {
  const [accion, ...resto] = process.argv.slice(2);
  const op = Object.fromEntries(resto.filter((x) => x.startsWith('--')).map((x) => { const [k, ...v] = x.slice(2).split('='); return [k, v.join('=')]; }));
  if (accion === 'preparar') {
    if (!op.tema?.trim()) throw new Error('Falta el tema: npm run chat:preparar -- --tema="qué hacer si..."');
    const id = op.proyecto || idDeTema(op.tema);
    rutas(id);
    const [encaje] = encajes(resto);
    if (encaje || op.receta || quienPide() === 'Una orden de tu terminal') decirAlDia();
    const receta = encaje ? await decidirEncaje(encaje) : recetasPedidas(op, resto)[0];
    const programa = quienPide();
    const deAgente = programa !== 'Una orden de tu terminal';
    const archivo = preparar({ id, tema: op.tema.trim(), datos: op.datos ? fs.readFileSync(op.datos, 'utf8') : '', via: deAgente ? 'chat' : 'terminal', receta });
    anotarEnPizarron(id);
    decirRecetas([id]);
    console.log(`[chat] Listo. Copia todo el texto de proyectos/${id}/chat/1_pegar.txt en un chat nuevo de Claude, con la búsqueda web activada.\n[chat] Cuando responda: npm run chat:recibir -- --proyecto=${id} --archivo=<ruta>`);
  } else if (accion === 'recibir') {
    const r = rutas(op.proyecto);
    if (!esChat(op.proyecto)) throw new Error(`«${op.proyecto}» no es un video de pocos mensajes. Empieza con npm run chat:preparar.`);
    const crudo = op.archivo ? fs.readFileSync(op.archivo, 'utf8') : '';
    if (!crudo) throw new Error('No se abren ventanas emergentes. Guarda la respuesta en un archivo y pásalo con --archivo=<ruta>.');
    fs.writeFileSync(r.respuesta, crudo);
    const res = await recibir({ id: op.proyecto, crudo });
    anotarEnPizarron(op.proyecto);
    const archivo = path.relative(RAIZ, res.archivo);
    if (res.ok) console.log(`[chat] El guion y las escenas pasaron la revisión. Lee ${archivo} y, si te gusta: npm run chat:producir -- --proyecto=${op.proyecto} --aprobar-guion`);
    else {
      console.log(`[chat] ${res.errores.length} cosa(s) que corregir. Pega ${archivo} en la misma conversación y repite esta orden con la nueva respuesta.`);
      for (const e of res.errores.slice(0, 12)) console.log(`  - ${e.beat ? `${e.beat}: ` : ''}${e.mensaje}`);
      process.exitCode = 1;
    }
  } else if (accion === 'producir') {
    try { await producir(op.proyecto, { aprobarGuion: resto.includes('--aprobar-guion'), aprobarFotogramas: resto.includes('--aprobar-fotogramas') }); } finally { anotarEnPizarron(op.proyecto); }
  } else if (accion === 'auto') {
    const temas = resto.filter((x) => x.startsWith('--tema=')).map((x) => x.slice(7).trim()).filter(Boolean);
    if (temas.length) {
      const encaje = encajes(resto);
      const prueba = resto.includes('--prueba');
      const recetas = encaje.length ? ['azar'] : prueba && !op.receta ? [null] : recetasPedidas(op, resto);
      decirAlDia();
      const { videos, texto } = await prepararAuto(temas, { proyecto: op.proyecto, datos: op.datos ? fs.readFileSync(op.datos, 'utf8') : '', via: quienPide() === 'Una orden de tu terminal' ? 'terminal' : 'chat', recetas, encaje, prueba });
      for (const v of videos) anotarEnPizarron(v.id);
      decirRecetas(videos.map((v) => v.id));
      if (!resto.includes('--desde-chat-web')) await encenderColab();
      console.log(`[auto] Lee entero ${path.relative(RAIZ, rutas(videos[0].id).pegar)} (es lo único que necesitas) y escribe:\n${videos.map((v) => `  proyectos/${v.id}/chat/respuesta.json`).join('\n')}\n[auto] Después: npm run auto -- --proyecto=${videos.map((v) => v.id).join(',')}`);
    } else if (op.proyecto) await auto([...new Set(op.proyecto.split(',').map((x) => x.trim()).filter(Boolean))], { mantenerColab: resto.includes('--mantener-colab'), apagarSiempre: resto.includes('--desde-chat-web') });
    else throw new Error('Uso: npm run auto -- --tema="..." [--tema="..."] y después npm run auto -- --proyecto=<id>[,<id>]');
  } else throw new Error('Acciones: preparar, recibir, producir, auto.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => { console.error(`[chat] ${e.message}`); process.exitCode = 1; });
}
