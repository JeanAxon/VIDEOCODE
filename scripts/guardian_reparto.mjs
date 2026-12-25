// Guardián del reparto: en un video nuevo, cada estación la hace un agente limpio.
//
// Claude Code lo ejecuta antes y después de cada acción (.claude/settings.json). Bloquea al
// coordinador si intenta hacer el trabajo de una estación, y a un agente si intenta hacer dos.
// Solo el dueño puede levantar el bloqueo:
//   - En Claude Code: respondiendo «Permitir» a una pregunta del agente (AskUserQuestion) con el texto
//       Reparto · <id> · <estación>: <razones>
//   - En cualquier programa, desde su terminal:
//       npm run reparto:permitir -- --proyecto=<id> --estacion=<estación> --motivo="..."
// También guarda el estilo visual: storyboard y escenas esperan a que el dueño elija uno mirando las
// muestras, con la pregunta «Estilo · <id>: ...» (skill vc-estilo) o npm run estilo:elegir.
// Ver el estado: npm run reparto -- --proyecto=<id>
//
// Y guarda la referencia de la regresión visual: solo se acepta con la respuesta «Aprobar» del dueño a la
// pregunta «Dibujos · librería: ...» (permiso_regresion.mjs) o en su terminal.
//
// Si el guardián no llega a ejecutarse (otro programa, un error), `npm run cerrar` no renderiza:
// exige que cada estación tenga autor registrado o permiso.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { leerPropuestas, motivosMuestras } from './muestras_estilo.mjs';
import { ARCHIVO_PERMISO_LOCAL, anotarPermisoLocal, leerPreguntaLocal, ordenProhibida } from './equipo_local.mjs';
import { ARCHIVO_PERMISO, OPCION_APROBAR, anotarRespuesta, permisoVigente, prepararPregunta } from './permiso_regresion.mjs';
import { actualizarPizarron } from './pizarron.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ESTACIONES = ['guion', 'estilo', 'direccion', 'audio', 'escenas', 'publicacion'];
const SKILLS = { guion: 'vc-guion', estilo: 'vc-estilo', direccion: 'vc-direccion', audio: 'vc-audio', escenas: 'la del estilo elegido', publicacion: 'distribucion-multired' };

// Qué estaciones pueden tocar cada archivo. guion.json lo ajustan también audio (pausas) y
// escenas (efectos por palabra); la crítica visual de direccion.md la escribe escenas.
const ARCHIVOS = {
  'investigacion.md': ['guion'],
  'borrador_guion.md': ['guion'],
  'guion.json': ['guion', 'audio', 'escenas'],
  'estilo.json': ['estilo'],
  'storyboard.md': ['direccion'],
  'direccion.md': ['direccion', 'escenas'],
  'escenas.json': ['escenas'],
  'guion_visual.md': ['escenas'],
  'publicacion.md': ['publicacion'],
};
const DUENA = { 'investigacion.md': 'guion', 'borrador_guion.md': 'guion', 'guion.json': 'guion', 'estilo.json': 'estilo', 'storyboard.md': 'direccion', 'direccion.md': 'direccion', 'escenas.json': 'escenas', 'guion_visual.md': 'escenas', 'publicacion.md': 'publicacion' };
const COMANDOS = [
  [/\bcompilar[:_]guion\b/, 'guion.json', ['guion']],
  [/\bnpm run (?:-s |--silent )*audio\b|\bgenerar_audio\.mjs\b/, null, ['audio']],
  [/\bestilo:(?:preparar|muestras)\b|\bmuestras_estilo\.mjs["']?\s+(?:preparar|dibujar)/, null, ['estilo']],
  [/\bpreparar_laboratorio\.mjs\b|\blaboratorio:preparar\b/, 'escenas.json', ['escenas']],
  [/\bpaquete[:_]publicacion\b/, 'publicacion.md', ['publicacion']],
];
const MOTIVO_MIN = 40;

/* ------------------------------------------------------------------ registro por proyecto */

const carpeta = (id, raiz) => path.join(raiz, 'proyectos', id);
const rutaRegistro = (id, raiz) => path.join(carpeta(id, raiz), '.reparto.json');
const leer = (ruta, defecto) => { try { return JSON.parse(fs.readFileSync(ruta, 'utf8')); } catch { return defecto; } };
export const leerRegistro = (id, raiz = RAIZ) => leer(rutaRegistro(id, raiz), { version: 'reparto/1', agentes: {}, archivos: {}, acciones: {}, permisos: [] });

function actualizar(id, raiz, cambio) {
  if (!fs.existsSync(carpeta(id, raiz))) return;
  const candado = `${rutaRegistro(id, raiz)}.lock`;
  // Varios agentes escriben a la vez; el candado dura milisegundos y uno viejo se ignora.
  for (let i = 0; i < 100; i += 1) {
    try { fs.mkdirSync(candado); break; } catch {
      try { if (Date.now() - fs.statSync(candado).mtimeMs > 3000) fs.rmdirSync(candado); } catch { /* ya no está */ }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
    }
  }
  try {
    const r = leerRegistro(id, raiz);
    cambio(r);
    const tmp = `${rutaRegistro(id, raiz)}.${process.pid}`;
    fs.writeFileSync(tmp, `${JSON.stringify(r, null, 2)}\n`);
    fs.renameSync(tmp, rutaRegistro(id, raiz));
  } finally { try { fs.rmdirSync(candado); } catch { /* ya no está */ } }
}

const huella = (id, archivo, raiz) => {
  try { return crypto.createHash('sha256').update(fs.readFileSync(path.join(carpeta(id, raiz), archivo))).digest('hex').slice(0, 24); } catch { return null; }
};

/** Los proyectos anteriores a la regla y las pruebas no llevan reparto. */
export function aplicaReparto(id, raiz = RAIZ) {
  if (!id || id.startsWith('_') || /[^\w-]/.test(id)) return false;
  return !leer(path.join(raiz, 'reglas', 'reparto.json'), { exentos: [] }).exentos.includes(id);
}

const terminado = (id, raiz) => leer(path.join(raiz, 'salida', id, 'cierre.json'), {}).fase === 'terminado';
const permitido = (r, estacion) => r.permisos.some((p) => p.estacion === estacion);

/* ------------------------------------------------------------------ qué toca cada acción */

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function escribeEnBash(orden, archivo) {
  const a = escapar(archivo);
  const ruta = `["']?[^\\s"'|;&<>]*${a}["']?`;
  return [
    new RegExp(`>{1,2}\\s*${ruta}(?![\\w.])`),
    new RegExp(`\\btee\\b[^|;&\\n]*${a}`),
    new RegExp(`\\b(?:sed|perl)\\b[^|;&\\n]*\\s-\\w*i[^|;&\\n]*${a}`),
    new RegExp(`\\b(?:cp|mv|rsync|install)\\b[^|;&\\n]*\\s${ruta}\\s*(?:$|[|;&\\n)])`),
    new RegExp(`\\b(?:rm|truncate)\\b[^|;&\\n]*${a}`),
  ].some((x) => x.test(orden))
    || (orden.includes(archivo) && /write_text|writeFile|\.write\(|json\.dump\(|open\([^)]*["'][wa]\+?["']/.test(orden));
}

/** Devuelve [{ id, archivo|null, estaciones }] con el trabajo de estación que haría la acción. */
export function trabajoDe(herramienta, entrada, { soloMencion = false } = {}) {
  const salida = [];
  const anotar = (id, archivo, estaciones, extra) => {
    if (!salida.some((x) => x.id === id && x.archivo === archivo)) salida.push({ id, archivo, estaciones, ...extra });
  };
  const porRuta = (ruta) => {
    const m = /(?:^|\/)proyectos\/([^/]+)\/(.+)$/.exec(String(ruta || '').replace(/\\/g, '/'));
    if (!m) return;
    if (ARCHIVOS[m[2]]) anotar(m[1], m[2], ARCHIVOS[m[2]]);
    else if (m[2].startsWith('beats/')) anotar(m[1], null, ['escenas']);
    else if (m[2].startsWith('muestras/')) anotar(m[1], null, ['estilo']);
  };
  if (/^(Write|Edit|NotebookEdit)$/.test(herramienta)) porRuta(entrada.file_path || entrada.notebook_path);
  else if (/^mcp__/.test(herramienta)) {
    const orden = entrada.command || entrada.input;
    if (orden) return trabajoDe('Bash', { command: orden }, { soloMencion });
    if (!/read|list|get_|search|tree/.test(herramienta.split('__').pop())) {
      for (const k of ['path', 'file_path', 'destination']) porRuta(entrada[k]);
    }
  } else if (herramienta === 'Bash') {
    const completa = String(entrada.command || '');
    // Los archivos de una muestra se llaman igual que los del video (escenas.json), pero son de «estilo».
    const orden = completa.replace(/[^\s"'|;&<>=()]*\/?muestras\/[^\s"'|;&<>()]*/g, '_muestra');
    for (const m of completa.matchAll(/proyectos\/([\w-]+)\/muestras\//g)) if (escribeEnBash(orden, '_muestra')) anotar(m[1], null, ['estilo']);
    const ids = new Set();
    for (const m of orden.matchAll(/proyectos\/([\w-]+)|--proyecto[= ]["']?([\w-]+)/g)) ids.add(m[1] || m[2]);
    for (const id of ids) {
      for (const [archivo, estaciones] of Object.entries(ARCHIVOS)) {
        if (soloMencion ? orden.includes(archivo) : escribeEnBash(orden, archivo)) anotar(id, archivo, estaciones);
      }
      if (/>{1,2}\s*["']?[^\s"'|;&]*\/beats\//.test(orden)) anotar(id, null, ['escenas']);
      for (const [patron, archivo, estaciones] of COMANDOS) if (patron.test(orden)) anotar(id, archivo, estaciones, { comando: true });
    }
  }
  return salida;
}

/* ------------------------------------------------------------------ estilo elegido por el dueño */

const esperaEstilo = (t) => ['storyboard.md', 'direccion.md', 'escenas.json', 'guion_visual.md'].includes(t.archivo) || (!t.archivo && t.estaciones[0] === 'escenas');

export const anotarEstilo = (id, p, via, raiz = RAIZ) => actualizar(id, raiz, (r) => {
  r.estilo = { propuesta: p.id, nombre: p.nombre, estilo: p.estilo, combinacion: p.combinacion || null, via, fecha: new Date().toISOString() };
});

/** Motivos para no cerrar por el estilo: sin elegir, o el video se hizo en otro. */
export function motivosEstilo(id, raiz = RAIZ) {
  if (!aplicaReparto(id, raiz) || terminado(id, raiz)) return [];
  const { estilo } = leerRegistro(id, raiz);
  if (!estilo) return ['El dueño no ha elegido el estilo: muestras con la skill vc-estilo.'];
  const esLab = leer(path.join(carpeta(id, raiz), 'escenas.json'), {}).motor === 'laboratorio2d';
  if (esLab !== (estilo.estilo === 'laboratorio_2d')) return [`El dueño eligió «${estilo.nombre}» y el video está hecho ${esLab ? 'en Laboratorio 2D' : 'con otro motor'}.`];
  return [];
}

function preguntaEstilo(ev, raiz, negar, contar) {
  const q = (ev.tool_input.questions || []).find((x) => /^\s*estilo\b/i.test(x.question || ''));
  if (!q) return null;
  const id = /^\s*estilo\s*[·:|-]\s*([\w-]+)\s*:/i.exec(q.question)?.[1];
  if (!id || !fs.existsSync(carpeta(id, raiz))) return negar('[estilo] Usa el formato "Estilo · <id>: ¿cuál prefieres?" con un proyecto que exista.');
  const { propuestas } = leerPropuestas(id, raiz);
  if (ev.hook_event_name === 'PreToolUse') {
    if (ev.tool_input.answers) return negar('[estilo] La respuesta la da el dueño: no la rellenes tú.');
    const faltas = motivosMuestras(id, raiz);
    if (faltas.length) return negar(`[estilo] Aún no se puede preguntar: ${faltas.join(' ')}`);
    const sobran = propuestas.filter((p) => !q.options?.some((o) => o.label === p.nombre));
    if (q.multiSelect || sobran.length) return negar(`[estilo] La pregunta es de una sola respuesta y debe ofrecer, con su nombre exacto: ${propuestas.map((p) => `"${p.nombre}"`).join(', ')}.`);
    return null;
  }
  let resp = ev.tool_response;
  if (typeof resp === 'string') { try { resp = JSON.parse(resp); } catch { resp = null; } }
  const dicho = resp?.answers?.[q.question];
  const p = propuestas.find((x) => x.nombre === dicho);
  if (!p) return contar(`[estilo] El dueño no eligió ninguna muestra de «${id}»${dicho ? `; dijo: "${dicho}"` : ''}. Haz muestras nuevas con lo que pidió y vuelve a preguntar.`);
  anotarEstilo(id, p, 'pregunta', raiz);
  try { actualizarPizarron(id, { raiz, silencioso: true }); } catch { /* informativo */ }
  return contar(`[estilo] El dueño eligió «${p.nombre}» para «${id}». Ya se puede hacer el storyboard; escenas usa solo la skill de ese estilo.`);
}

/* ------------------------------------------------------------------ dibujos de la librería aprobados por el dueño */

// Copiar, mover o borrar en la carpeta de referencia (copiar desde ella sí se puede).
const COPIA_A_REFERENCIA = /\b(?:cp|mv|rsync|install)\b[^|;&\n]*\s["']?[^\s"'|;&]*reglas\/regresion_visual(?:\/[^\s"'|;&]*)?["']?\s*(?:$|[|;&\n)])|\brm\b[^|;&\n]*reglas\/regresion_visual(?:[/\s"']|$)/;

function preguntaDibujos(ev, raiz, negar, contar) {
  const q = (ev.tool_input.questions || []).find((x) => /^\s*dibujos\s*[·:|-]\s*librer[ií]a\b/i.test(x.question || ''));
  if (!q) return null;
  if (ev.hook_event_name === 'PreToolUse') {
    if (ev.tool_input.answers) return negar('[dibujos] La respuesta la da el dueño: no la rellenes tú.');
    if (ev.agent_id) return negar('[dibujos] Esta pregunta la hace el coordinador, después de enseñar la imagen al dueño.');
    if (ev.tool_input.questions.length > 1 || q.multiSelect || ![OPCION_APROBAR, 'No aprobar'].every((n) => q.options?.some((o) => o.label === n))) return negar(`[dibujos] Pregúntalo solo, con las opciones exactas "${OPCION_APROBAR}" y "No aprobar" y sin selección múltiple.`);
    const falta = prepararPregunta(raiz);
    return falta ? negar(`[dibujos] Aún no se puede preguntar: ${falta}`) : null;
  }
  let resp = ev.tool_response;
  if (typeof resp === 'string') { try { resp = JSON.parse(resp); } catch { resp = null; } }
  return contar(anotarRespuesta(resp?.answers?.[q.question], raiz)
    ? '[dibujos] El dueño aprobó estos fotogramas. Corre una vez npm run regresion:aprobar; el permiso no sirve para otros.'
    : '[dibujos] Sin aprobación: la referencia no cambia. Corrige lo que pidió el dueño, o repite la revisión si la librería cambió mientras respondía.');
}

/* ------------------------------------------------------------------ permiso para usar la PC del dueño */

function preguntaLocal(ev, raiz, negar, contar) {
  const lista = (ev.tool_input.questions || []).map((q) => ({ q, p: leerPreguntaLocal(q.question) })).filter((x) => x.p);
  if (!lista.length) return null;
  const [{ q, p }] = lista;
  if (ev.hook_event_name === 'PreToolUse') {
    if (ev.tool_input.answers) return negar('[equipo-local] La respuesta la da el dueño: no la rellenes tú.');
    if (p.error) return negar(`[equipo-local] Pregunta incompleta: ${p.error}.`);
    if (ev.tool_input.questions.length > 1 || q.multiSelect || !['Permitir', 'No permitir'].every((n) => q.options?.some((o) => o.label === n))) return negar('[equipo-local] Pregúntalo solo, con las opciones exactas "Permitir" y "No permitir" y sin selección múltiple.');
    return null;
  }
  let resp = ev.tool_response;
  if (typeof resp === 'string') { try { resp = JSON.parse(resp); } catch { resp = null; } }
  if (resp?.answers?.[q.question] !== 'Permitir') return contar('[equipo-local] Sin permiso: no uses la PC del dueño. Hazlo en Colab.');
  anotarPermisoLocal(p, raiz);
  return contar(`[equipo-local] El dueño permitió «${p.que}» en su PC. Repite la orden una sola vez con --local, antes de 30 minutos.`);
}

/* ------------------------------------------------------------------ decisión */

/** null si se permite; si no, el motivo que lee el agente. */
export function decidir({ trabajo, agente, tipo, raiz = RAIZ }) {
  let propias = null;
  for (const t of trabajo) {
    if (!aplicaReparto(t.id, raiz)) continue;
    // Un comando sobre un proyecto que no existe no produce nada: es un ejemplo citado en un texto.
    if (t.comando && !fs.existsSync(carpeta(t.id, raiz))) continue;
    const r = leerRegistro(t.id, raiz);
    if (esperaEstilo(t) && !r.estilo && !terminado(t.id, raiz)) return `[estilo] «${t.id}» aún no tiene estilo elegido por el dueño. Antes del storyboard y las escenas: muestras con la skill vc-estilo (estación «estilo») y la pregunta "Estilo · ${t.id}: ...". ${agente ? 'Detente y devuélveselo al coordinador.' : ''}`;
    if (t.estaciones.some((e) => permitido(r, e))) continue;
    // Con el video terminado los ajustes son directos; la publicación aún debe hacerla su agente.
    if (terminado(t.id, raiz) && (!t.estaciones.includes('publicacion') || r.archivos['publicacion.md'])) continue;
    const nombre = t.archivo || `la estación ${t.estaciones[0]}`;
    const est = DUENA[t.archivo] || t.estaciones[0];
    const pedir = agente ? 'Si de verdad no se puede repartir, no busques otra vía: detente y devuelve las razones al coordinador, que pedirá permiso al dueño.' : `Si de verdad no puedes repartirlo, NO busques otra vía: pide permiso al dueño con AskUserQuestion. Pregunta exacta: "Reparto · ${t.id} · ${est}: <por qué no se puede repartir y qué costaría>"; opciones "Permitir" y "No, repártelo".`;
    if (!agente) return `[reparto] El coordinador no puede escribir ${nombre} de «${t.id}»: es trabajo de la estación «${est}». Lánzala con Agent (subagent_type "general-purpose", skill ${SKILLS[est]}) usando el encargo de vc-producir-video. ${pedir}`;
    if (tipo === 'fork') return `[reparto] Un agente "fork" copia toda la conversación, así que no es una sesión limpia. Usa subagent_type "general-purpose" para «${est}» de «${t.id}». ${pedir}`;
    const antes = r.agentes[agente]?.estaciones || ESTACIONES;
    propias = (propias || antes).filter((e) => antes.includes(e) && t.estaciones.includes(e));
    if (!propias.length) return `[reparto] Este agente ya hace la estación «${antes.join('/')}» de «${t.id}» y ${nombre} es de «${est}». Termina lo tuyo y devuelve el informe: el coordinador abrirá otro agente. ${pedir}`;
  }
  return null;
}

/** Anota quién hizo el trabajo. Devuelve avisos si algo se hizo saltándose el reparto. */
export function registrar({ trabajo, agente, tipo, raiz = RAIZ }) {
  const avisos = [];
  for (const t of trabajo) {
    if (!aplicaReparto(t.id, raiz)) continue;
    actualizar(t.id, raiz, (r) => {
      const h = t.archivo ? huella(t.id, t.archivo, raiz) : null;
      if (t.archivo && r.archivos[t.archivo]?.huella === h) return; // solo lo leyó
      const limpio = Boolean(agente) && tipo !== 'fork';
      const autor = { autor: limpio ? agente : 'coordinador', limpio, fecha: new Date().toISOString() };
      if (limpio) {
        const antes = r.agentes[agente]?.estaciones || ESTACIONES;
        const quedan = antes.filter((e) => t.estaciones.includes(e));
        if (quedan.length) r.agentes[agente] = { estaciones: quedan };
        else autor.limpio = false;
      }
      if (t.archivo) r.archivos[t.archivo] = { ...autor, huella: h };
      else r.acciones[t.estaciones[0]] = autor;
      if (!autor.limpio && !t.estaciones.some((e) => permitido(r, e))) avisos.push(`${t.archivo || t.estaciones[0]} de «${t.id}»`);
    });
  }
  return avisos;
}

/** Motivos para no cerrar un video (vacío = reparto cumplido o permitido). */
export function motivosReparto(id, raiz = RAIZ) {
  if (!aplicaReparto(id, raiz) || terminado(id, raiz)) return [];
  const r = leerRegistro(id, raiz);
  const faltas = [];
  for (const [archivo, estaciones] of Object.entries(ARCHIVOS)) {
    if (archivo === 'publicacion.md' || estaciones.some((e) => permitido(r, e))) continue;
    const h = huella(id, archivo, raiz);
    if (!h) continue;
    const a = r.archivos[archivo];
    const est = DUENA[archivo];
    if (!a) faltas.push(`${archivo}: no consta qué agente lo hizo (estación «${est}»).`);
    else if (!a.limpio) faltas.push(`${archivo}: lo hizo el coordinador o un agente de otra estación, sin permiso (estación «${est}»).`);
    else if (a.huella !== h) faltas.push(`${archivo}: cambió después sin que conste el autor (estación «${est}»).`);
  }
  if (!permitido(r, 'audio') && !r.acciones.audio?.limpio) faltas.push('audio: no consta un agente propio para la voz.');
  if (faltas.length) faltas.push('Rehazlo con el agente de su estación, o explica las razones al dueño y pídele permiso (ver vc-producir-video).');
  return faltas;
}

/* ------------------------------------------------------------------ permiso del dueño */

/** Lee «Reparto · id · estación: razones». Devuelve { id, estacion, motivo } o { error }; null si no es de reparto. */
export function leerPregunta(texto) {
  if (!/^\s*reparto\b/i.test(texto || '')) return null;
  const m = /^\s*reparto\s*[·:|-]\s*([\w-]+)\s*[·|:-]\s*([\wó]+)\s*:\s*([\s\S]+)$/i.exec(texto);
  const estacion = m?.[2].toLowerCase().replace('ó', 'o');
  if (!m || !ESTACIONES.includes(estacion)) return { error: `usa el formato "Reparto · <id> · <estación>: <razones>" con una estación de: ${ESTACIONES.join(', ')}` };
  if (m[3].trim().length < MOTIVO_MIN) return { error: 'explica las razones: por qué no se puede repartir y qué costaría en tokens o calidad' };
  return { id: m[1], estacion, motivo: m[3].trim() };
}

const anotarPermiso = (p, via, raiz) => actualizar(p.id, raiz, (r) => r.permisos.push({ estacion: p.estacion, motivo: p.motivo, via, fecha: new Date().toISOString() }));

/* ------------------------------------------------------------------ entrada de Claude Code */

export function atenderHook(ev, raiz = RAIZ) {
  const { hook_event_name: evento, tool_name: herramienta, tool_input: entrada = {}, agent_id: agente, agent_type: tipo } = ev;
  const negar = (motivo) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: motivo } });
  const contar = (texto) => ({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: texto } });

  if (herramienta === 'AskUserQuestion') {
    const dibujos = preguntaDibujos(ev, raiz, negar, contar);
    if (dibujos) return dibujos;
    const local = preguntaLocal(ev, raiz, negar, contar);
    if (local) return local;
    const estilo = preguntaEstilo(ev, raiz, negar, contar);
    if (estilo) return estilo;
    const lista = (entrada.questions || []).map((q) => ({ q, p: leerPregunta(q.question) })).filter((x) => x.p);
    if (!lista.length) return null;
    if (evento === 'PreToolUse') {
      if (entrada.answers) return negar('[reparto] La respuesta la da el dueño: no la rellenes tú.');
      const malo = lista.find((x) => x.p.error);
      if (malo) return negar(`[reparto] Pregunta de permiso incompleta: ${malo.p.error}.`);
      if (lista.some(({ q, p }) => q.multiSelect || !q.options?.some((o) => o.label === 'Permitir') || !fs.existsSync(carpeta(p.id, raiz)))) return negar('[reparto] La pregunta debe ofrecer "Permitir" y "No, repártelo", sin selección múltiple, sobre un proyecto que exista.');
      return null;
    }
    let resp = ev.tool_response;
    if (typeof resp === 'string') { try { resp = JSON.parse(resp); } catch { resp = null; } }
    return contar(lista.map(({ q, p }) => {
      if (resp?.answers?.[q.question] !== 'Permitir') return `[reparto] Sin permiso para «${p.estacion}» de «${p.id}»: repártelo como pide vc-producir-video.`;
      anotarPermiso(p, 'pregunta', raiz);
      try { actualizarPizarron(p.id, { raiz, silencioso: true }); } catch { /* informativo */ }
      return `[reparto] El dueño permitió hacer «${p.estacion}» de «${p.id}» sin repartir. Vale solo para esa estación.`;
    }).join('\n'));
  }

  if (evento === 'PreToolUse') {
    // Se mira dónde se escribe, no si el texto lo nombra (la documentación también lo cita).
    const orden = String(entrada.command || (/^mcp__/.test(herramienta) && entrada.input) || '');
    const registro = `/${path.basename(rutaRegistro('x', raiz))}`;
    const destinos = [entrada.file_path, entrada.path, entrada.destination].map((x) => String(x || ''));
    if ((destinos.some((x) => x.endsWith(registro)) && !/read|get_/.test(herramienta)) || escribeEnBash(orden, registro)) return negar('[reparto] El registro del reparto no se edita a mano: lo escribe el guardián.');
    if ((destinos.some((x) => /(?:^|\/)proyectos\/[\w-]+\/PIZARRON\.md$/.test(x.replace(/\\/g, '/'))) && !/read|get_/.test(herramienta)) || escribeEnBash(orden, 'PIZARRON.md')) return negar('[pizarrón] PIZARRON.md se genera solo (0 tokens) y no se edita a mano. Usa `npm run pizarron -- --proyecto=<id>` si necesitas refrescarlo.');
    if (/(?:^|[;&|(\n])\s*(?:npm run [^`\n]*reparto:permitir|node [^`\n]*guardian_reparto\.mjs["']?\s+permitir)/.test(orden)) return negar('[reparto] Ese comando es del dueño, en su terminal. Tú pide permiso con AskUserQuestion.');
    if (/(?:^|[;&|(\n])\s*(?:npm run [^`\n]*estilo:elegir|node [^`\n]*muestras_estilo\.mjs["']?\s+elegir)/.test(orden)) return negar('[estilo] Elegir es del dueño. Tú pregúntale con AskUserQuestion.');
    const enLaPc = ordenProhibida(orden, ev.cwd || raiz, raiz);
    if (enLaPc) return negar(enLaPc);
    if (destinos.some((d) => d.endsWith(ARCHIVO_PERMISO_LOCAL)) || escribeEnBash(orden, ARCHIVO_PERMISO_LOCAL)) return negar('[equipo-local] El permiso no se escribe a mano: lo da el dueño con su botón.');
    const protegidos = [ARCHIVO_PERMISO, 'reglas/regresion_visual/'];
    const lee = /read|get_|list|search|tree/.test(String(herramienta).split('__').pop());
    if (protegidos.some((x) => (!lee && destinos.some((d) => d.replace(/\\/g, '/').includes(x))) || escribeEnBash(orden, x)) || COPIA_A_REFERENCIA.test(orden)) return negar('[dibujos] La referencia y su permiso no se editan a mano: pregunta al dueño con "Dibujos · librería: ...".');
    if (/(?:^|[;&|(\n])\s*(?:npm run [^`\n]*regresion:aprobar|node [^`\n]*regresion_visual\.mjs["']?\s+[^`\n]*--aprobar)/.test(orden) && !permisoVigente(raiz)) return negar('[dibujos] Aprobar es del dueño. Enséñale la imagen de regresion:visual y pregúntale con AskUserQuestion: "Dibujos · librería: ...", opciones "Aprobar" y "No aprobar".');
    const motivo = decidir({ trabajo: trabajoDe(herramienta, entrada), agente, tipo, raiz });
    return motivo ? negar(motivo) : null;
  }
  if (evento === 'PostToolUse') {
    const mencionado = trabajoDe(herramienta, entrada, { soloMencion: true });
    const avisos = registrar({ trabajo: mencionado, agente, tipo, raiz });
    const idsTocados = new Set(mencionado.map((t) => t.id));
    for (const d of [entrada.file_path, entrada.path, entrada.destination]) {
      const m = /(?:^|\/)proyectos\/([\w-]+)\//.exec(String(d || '').replace(/\\/g, '/'));
      if (m && !m[1].startsWith('_')) idsTocados.add(m[1]);
    }
    for (const idProy of idsTocados) {
      try { actualizarPizarron(idProy, { raiz, silencioso: true }); } catch { /* informativo */ }
    }
    if (avisos.length) return contar(`[reparto] Se cambió ${avisos.join(', ')} sin respetar el reparto. npm run cerrar no renderizará hasta que lo haga el agente de esa estación o el dueño dé permiso.`);
  }
  return null;
}

/* ------------------------------------------------------------------ CLI */

async function principal() {
  const [accion, ...resto] = process.argv.slice(2);
  if (accion === 'hook') {
    try {
      const r = atenderHook(JSON.parse(fs.readFileSync(0, 'utf8')));
      if (r) process.stdout.write(JSON.stringify(r));
    } catch (e) { console.error(`[reparto] ${e.message}`); } // un error aquí no debe parar el trabajo: `cerrar` lo comprobará
    return;
  }
  const op = Object.fromEntries([accion, ...resto].filter((x) => x?.startsWith('--')).map((x) => { const [k, ...v] = x.slice(2).split('='); return [k, v.join('=')]; }));
  if (!op.proyecto || !fs.existsSync(carpeta(op.proyecto, RAIZ))) throw new Error('Indica un proyecto que exista: --proyecto=<id>');
  if (accion === 'permitir') {
    if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('Solo el dueño, en una terminal interactiva.');
    const p = leerPregunta(`Reparto · ${op.proyecto} · ${op.estacion}: ${op.motivo || ''}`);
    if (p.error) throw new Error(p.error);
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const r = await rl.question(`Permitir «${p.estacion}» sin repartir en ${p.id}.\nMotivo: ${p.motivo}\nEscribe el id del proyecto para confirmar: `);
    rl.close();
    if (r.trim() !== p.id) throw new Error('No coincide; no se dio permiso.');
    anotarPermiso(p, 'terminal', RAIZ);
    console.log('[reparto] Permiso anotado.');
    return;
  }
  const r = leerRegistro(op.proyecto);
  const m = [...motivosEstilo(op.proyecto), ...motivosReparto(op.proyecto)];
  console.log(`[reparto] ${op.proyecto}: ${!aplicaReparto(op.proyecto) ? 'exento' : m.length ? 'INCOMPLETO' : 'CUMPLIDO'} · ${Object.keys(r.agentes).length} agente(s) · ${r.permisos.length} permiso(s)`);
  if (r.estilo) console.log(`  estilo elegido (${r.estilo.via}): ${r.estilo.nombre} · ${r.estilo.estilo}${r.estilo.combinacion ? ` + ${r.estilo.combinacion}` : ''}`);
  for (const x of m) console.log(`  ✗ ${x}`);
  for (const p of r.permisos) console.log(`  permiso «${p.estacion}» (${p.via}): ${p.motivo}`);
  if (m.length) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => { console.error(`[reparto] ERROR: ${e.message}`); process.exitCode = 1; });
}
