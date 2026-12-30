// Guardián del reparto: en un video nuevo, cada estación la hace un agente limpio.
//
// Claude Code lo ejecuta antes y después de cada acción (.claude/settings.json). Bloquea al
// coordinador si intenta hacer el trabajo de una estación, y a un agente si intenta hacer dos.
// Solo el dueño puede levantar el bloqueo:
//   - En Claude Code: respondiendo «Permitir» a una pregunta del agente (AskUserQuestion) con el texto
//       Reparto · <id> · <estación>: <razones>
//   - En cualquier programa, en la ventana que le abre esta orden (la puede lanzar el agente):
//       npm run reparto:permitir -- --proyecto=<id> --estacion=<estación> --motivo="..."
// También guarda el estilo visual: storyboard y escenas esperan a que el dueño elija uno mirando las
// muestras, con la pregunta «Estilo · <id>: ...» (skill vc-estilo) o la ventana de npm run estilo:elegir.
// Y quién hace cada paso (pasos.mjs): «Paso · <id> · <paso>: ...» con Manual o Automático. Lo manual no lo toca ningún agente.
// Y lo que aprueba en el chat lo que revisa él: «Aprobar · <id> · guion|voz|fotogramas|video|publicacion: ...».
// Ver el estado: npm run reparto -- --proyecto=<id>
//
// Y guarda la referencia de la regresión visual: solo se acepta con la respuesta «Aprobar» del dueño a la
// pregunta «Dibujos · librería: ...» (permiso_regresion.mjs) o en la ventana de npm run regresion:aprobar.
//
// Gemini, Antigravity y OpenCode usan este mismo guardián a través de guardian_universal.mjs.
//
// Si el guardián no llega a ejecutarse (otro programa, un error), `npm run cerrar` no renderiza:
// exige que cada estación tenga autor registrado o permiso.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { leerPropuestas, motivosMuestras } from './muestras_estilo.mjs';
import { ORIGINAL, poner as ponerCandado } from './candado_navegador.mjs';
import { ordenProhibida, pcProtegida } from './equipo_local.mjs';
import { CARPETA_PERMISOS, NO_INSISTAS, elegir, preguntar } from './permiso_dueno.mjs';
import { ARCHIVO_PERMISO, OPCION_APROBAR, anotarRespuesta, prepararPregunta } from './permiso_regresion.mjs';
import { actualizarPizarron } from './pizarron.mjs';
import { ARCHIVO_PRUEBA, estadoPrueba } from './pruebas.mjs';
import { MODOS, esAuto, esChat, esRapido, estilosDisponibles } from './modo_rapido.mjs';
import { anotarRespuestaVisual, pendienteDe } from './revision_dueno.mjs';
import { OPCIONES, OPCIONES_APROBAR, PASOS, REVISIONES, huellaRevision, leerPreguntaAprobar, esManual, esperaRevision, estacionManual, faltaPreguntar, faltaPreguntarRevision, leerPreguntaPaso, motivosPasos, ordenRevisar, pasoDe, revisaDueno, textoPregunta, textoRevision } from './pasos.mjs';
import { linaje } from './versiones.mjs';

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
// En modo rápido un agente cuenta la historia entera y otro hace lo mecánico: menos agentes que vuelven a leer lo mismo.
const EQUIPOS_RAPIDO = [['guion', 'direccion', 'escenas'], ['audio', 'publicacion']];
const repartir = (trabajo, raiz) => trabajo.map((t) => (esRapido(t.id, raiz) ? { ...t, estaciones: [...new Set(t.estaciones.flatMap((e) => EQUIPOS_RAPIDO.find((g) => g.includes(e)) || [e]))] } : t));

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
  if (estadoPrueba(id, raiz)) return false; // la marca la pone npm run prueba
  const { exentos } = leer(path.join(raiz, 'reglas', 'reparto.json'), { exentos: [] });
  return !linaje(id, raiz).some((x) => exentos.includes(x)); // la versión de un video anterior a la regla tampoco lo lleva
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

export const anotarModo = (id, modo, via, raiz = RAIZ) => actualizar(id, raiz, (r) => { r.modo = { modo, via, fecha: new Date().toISOString() }; });

/* ------------------------------------------------------------------ manual o automático, paso a paso */

export const anotarPaso = (id, paso, quien, via, raiz = RAIZ) => actualizar(id, raiz, (r) => { r.pasos = { ...r.pasos, [paso]: { quien, via, fecha: new Date().toISOString() } }; });

export const anotarRevisa = (id, paso, quien, via, raiz = RAIZ) => actualizar(id, raiz, (r) => { r.revisiones = { ...r.revisiones, [paso]: { quien, via, fecha: new Date().toISOString() } }; });

/** Lo que el dueño hizo y aprobó él mismo en un paso manual (hacer_manual.mjs y cerrar_video.mjs). */
export const anotarAprobado = (id, paso, datos, raiz = RAIZ) => actualizar(id, raiz, (r) => { r.aprobado = { ...r.aprobado, [paso]: { ...datos, fecha: new Date().toISOString() } }; });

const siguienteDePaso = (id, paso, quien) => {
  if (quien === 'manual') return `Lo hace él. No lances ningún agente para esto: corre npm run manual -- --proyecto=${id} --paso=${paso}, que le abre lo que necesita.`;
  return paso === 'imagenes' ? 'El estilo se elige con muestras (skill vc-estilo).' : 'Sigue el recorrido normal de esa estación.';
};

const siguienteDeRevision = (id, paso, quien) => {
  if (quien !== 'manual') return 'Pasa los controles normales de esa estación.';
  return paso === 'imagenes' ? 'La revisa él: npm run cerrar le enseña los fotogramas y el video, sin controles de calidad.' : `Lo revisa él: en cuanto esté hecho, ${ordenRevisar(id, paso)}. Sin rondas de calidad antes.`;
};

/** «Aprobar · id · qué»: su visto bueno en el chat vale para lo que había al preguntar, no para lo que cambie después. */
function preguntaAprobar(ev, raiz, negar, contar) {
  const preguntas = ev.tool_input.questions || [];
  const p = preguntas.map((q) => leerPreguntaAprobar(q.question)).find(Boolean);
  if (!p) return null;
  const q = preguntas[0];
  const visual = ['fotogramas', 'video'].includes(p.que);
  if (ev.hook_event_name === 'PreToolUse') {
    if (ev.tool_input.answers) return negar('[aprobar] La respuesta la da el dueño: no la rellenes tú.');
    if (ev.agent_id) return negar('[aprobar] Esta pregunta la hace el coordinador.');
    if (p.error) return negar(`[aprobar] ${p.error}.`);
    if (preguntas.length > 1 || q.multiSelect || q.options?.length !== 2 || OPCIONES_APROBAR.some((n) => !q.options.some((o) => o.label === n))) return negar(`[aprobar] Una sola pregunta, con las opciones exactas "${OPCIONES_APROBAR.join('" y "')}".`);
    if (!fs.existsSync(carpeta(p.id, raiz)) || !(visual ? pendienteDe(p.id, raiz)?.que === p.que : esperaRevision(p.id, p.que, raiz))) return negar(`[aprobar] «${p.que}» de «${p.id}» no espera ninguna aprobación ahora.${visual ? ` Primero: npm run cerrar -- --proyecto=${p.id}` : ''}`);
    if (!visual) actualizar(p.id, raiz, (r) => { r.porAprobar = { que: p.que, huella: huellaRevision(p.id, p.que, raiz) }; });
    return null;
  }
  if (p.error) return null;
  let resp = ev.tool_response;
  if (typeof resp === 'string') { try { resp = JSON.parse(resp); } catch { resp = null; } }
  const dicho = resp?.answers?.[q.question];
  const si = dicho === 'Aprobar';
  const cambio = dicho && !OPCIONES_APROBAR.includes(dicho) ? dicho : '';
  if (visual) { if (dicho) anotarRespuestaVisual(p.id, si, cambio, raiz); }
  else if (si) {
    const visto = leerRegistro(p.id, raiz).porAprobar;
    if (visto?.que !== p.que) return contar('[aprobar] No consta qué se le enseñó: vuelve a preguntar.');
    anotarAprobado(p.id, p.que, { huella: visto.huella, via: 'chat' }, raiz);
  }
  try { actualizarPizarron(p.id, { raiz, silencioso: true }); } catch { /* informativo */ }
  if (si) return contar(`[aprobar] El dueño aprobó «${p.que}» de «${p.id}».${p.que === 'fotogramas' ? ' Repite npm run cerrar para hacer el video.' : p.que === 'video' ? ' Repite npm run cerrar para anotar el gasto; no vuelve a hacer el video.' : ''}`);
  return contar(`[aprobar] «${p.que}» de «${p.id}» sin aprobar. ${cambio ? `Pidió: "${cambio}". Corrige solo eso y vuelve a enseñárselo.` : 'Pregúntale en el chat qué quiere cambiar.'}`);
}

function preguntaPaso(ev, raiz, negar, contar) {
  const lista = (ev.tool_input.questions || []).map((q) => ({ q, p: leerPreguntaPaso(q.question) }));
  if (!lista.some((x) => x.p)) return null;
  if (ev.hook_event_name === 'PreToolUse') {
    if (ev.tool_input.answers) return negar('[paso] La respuesta la da el dueño: no la rellenes tú.');
    if (ev.agent_id) return negar('[paso] Esta pregunta la hace el coordinador.');
    if (lista.some((x) => !x.p)) return negar('[paso] No mezcles esta pregunta con otras: solo pueden ir juntas varias de «Paso · ...» y «Revisión · ...».');
    const malo = lista.find((x) => x.p.error);
    if (malo) return negar(`[paso] ${malo.p.error}.`);
    if (lista.some(({ q, p }) => q.multiSelect || !fs.existsSync(carpeta(p.id, raiz)) || q.options?.length !== 2 || Object.keys(OPCIONES).some((n) => !q.options.some((o) => o.label === n)))) return negar(`[paso] Pregunta sobre un proyecto que exista, con las opciones exactas "${Object.keys(OPCIONES).join('" y "')}" y sin selección múltiple.`);
    return null;
  }
  let resp = ev.tool_response;
  if (typeof resp === 'string') { try { resp = JSON.parse(resp); } catch { resp = null; } }
  return contar(lista.filter((x) => x.p && !x.p.error).map(({ q, p }) => {
    const dicho = resp?.answers?.[q.question];
    const quien = OPCIONES[dicho];
    if (!quien) return `[paso] El dueño no eligió quién ${p.revisa ? 'revisa' : 'hace'} «${p.paso}» de «${p.id}»${dicho ? `; dijo: "${dicho}"` : ''}. Acláralo con él antes de seguir.`;
    (p.revisa ? anotarRevisa : anotarPaso)(p.id, p.paso, quien, 'pregunta', raiz);
    try { actualizarPizarron(p.id, { raiz, silencioso: true }); } catch { /* informativo */ }
    return p.revisa ? `[revisión] «${p.paso}» de «${p.id}»: ${dicho}. ${siguienteDeRevision(p.id, p.paso, quien)}` : `[paso] «${p.paso}» de «${p.id}»: ${dicho}. ${siguienteDePaso(p.id, p.paso, quien)}`;
  }).join('\n'));
}

/** Motivo para no dejar trabajar en un paso que hace el dueño, o que aún no se le ha preguntado. */
function motivoPaso(t, agente, raiz) {
  const est = DUENA[t.archivo] || t.estaciones[0];
  const paso = pasoDe(est);
  if (!paso) return null;
  const alCoordinador = agente ? ' Detente y devuélveselo al coordinador.' : '';
  if (estacionManual(t.id, est, raiz)) {
    // El guion escrito por el dueño lo completan después otras estaciones (efectos y pausas), sin cambiar el texto.
    const loCompletan = t.archivo && huella(t.id, t.archivo, raiz) && t.estaciones.some((e) => !estacionManual(t.id, e, raiz));
    return loCompletan ? null : `[paso] «${paso}» de «${t.id}» lo hace el dueño, no un agente: npm run manual -- --proyecto=${t.id} --paso=${paso}. Si cambió de idea, pregúntaselo con "${textoPregunta(t.id, paso)}".${alCoordinador}`;
  }
  // Un paso no empieza sobre algo que el dueño todavía no ha aprobado.
  const antes = { voz: ['guion'], imagenes: ['guion', 'voz'] }[paso] || [];
  const espera = ['estilo', 'direccion'].includes(est) ? null : antes.find((p) => esperaRevision(t.id, p, raiz)); // planear sí se puede
  if (espera) return `[revisión] «${espera}» de «${t.id}» espera el visto bueno del dueño: ${ordenRevisar(t.id, espera)}.${alCoordinador}`;
  const hace = faltaPreguntar(t.id, paso, raiz);
  if (!hace && !faltaPreguntarRevision(t.id, paso, raiz)) return null;
  const preguntas = [hace && textoPregunta(t.id, paso), textoRevision(t.id, paso)].filter(Boolean).map((x) => `"${x}"`).join(' y ');
  return `[paso] Antes de «${paso}» de «${t.id}», confirma con el dueño en el chat quién lo hace y quién lo revisa (si aún no lo dijo) y regístralo con \`npm run paso:elegir -- --proyecto=${t.id} --paso=${paso} --quien=<auto|manual> --revisa=<auto|manual>\` (o en Claude Code con AskUserQuestion: ${preguntas}).${alCoordinador}`;
}

/**
 * «Modo · <id>: ...» con las opciones Rápido y Pesado. En la misma ventana puede ir «Estilo · <id>: ...» con los nombres de los
 * estilos: si elige Rápido, vale sin muestras, porque las piezas ya se han visto en otros videos.
 */
function preguntaModo(ev, raiz, negar, contar) {
  const preguntas = ev.tool_input.questions || [];
  const de = (tema) => preguntas.map((q) => ({ q, id: new RegExp(`^\\s*${tema}\\s*[·:|-]\\s*([\\w-]+)\\s*:`, 'i').exec(q.question || '')?.[1] })).find((x) => x.id);
  const modo = de('modo');
  if (!modo) return ev.hook_event_name === 'PreToolUse' ? negar('[modo] Usa el formato "Modo · <id>: ¿cómo lo producimos?".') : null;
  const { id } = modo;
  const estilo = de('estilo');
  const estilos = estilosDisponibles(raiz);
  if (ev.hook_event_name === 'PreToolUse') {
    if (ev.tool_input.answers) return negar('[modo] La respuesta la da el dueño: no la rellenes tú.');
    if (ev.agent_id) return negar('[modo] Esta pregunta la hace el coordinador.');
    if (!fs.existsSync(carpeta(id, raiz)) || modo.q.multiSelect || Object.keys(MODOS).some((n) => !modo.q.options?.some((o) => o.label === n))) return negar(`[modo] Pregunta sobre un proyecto que exista, con las opciones exactas "${Object.keys(MODOS).join('" y "')}" y sin selección múltiple.`);
    if (estilo && (estilo.id !== id || estilo.q.multiSelect || !estilo.q.options?.every((o) => estilos.some((e) => e.nombre === o.label)))) return negar(`[modo] La pregunta de estilo es del mismo proyecto y ofrece solo: ${estilos.map((e) => `"${e.nombre}"`).join(', ')}.`);
    if (preguntas.length > (estilo ? 2 : 1)) return negar('[modo] Pregunta el modo solo, o junto al estilo.');
    return null;
  }
  let resp = ev.tool_response;
  if (typeof resp === 'string') { try { resp = JSON.parse(resp); } catch { resp = null; } }
  const elegido = MODOS[resp?.answers?.[modo.q.question]];
  if (!elegido) return contar(`[modo] El dueño no eligió modo para «${id}»: sin elección, el video es pesado.`);
  anotarModo(id, elegido, 'pregunta', raiz);
  let nota = elegido === 'rapido' ? 'Sigue la skill vc-rapido: solo piezas que ya existen.' : 'Sigue vc-producir-video; el estilo se elige con muestras (vc-estilo).';
  if (elegido === 'rapido' && estilo) {
    const e = estilos.find((x) => x.nombre === resp.answers[estilo.q.question]);
    if (e) anotarEstilo(id, e, 'pregunta', raiz);
    nota += e ? ` Estilo: «${e.nombre}».` : ' No eligió estilo: pregúntalo de nuevo.';
  }
  try { actualizarPizarron(id, { raiz, silencioso: true }); } catch { /* informativo */ }
  return contar(`[modo] El dueño eligió ${elegido} para «${id}». ${nota}`);
}

/** Motivos para no cerrar por el estilo: sin elegir, o el video se hizo en otro. */
export function motivosEstilo(id, raiz = RAIZ) {
  if (!aplicaReparto(id, raiz) || terminado(id, raiz) || estacionManual(id, 'estilo', raiz)) return [];
  const { estilo } = leerRegistro(id, raiz);
  if (!estilo) return [esRapido(id, raiz) ? 'El dueño no ha elegido el estilo: pregúntaselo como dice la skill vc-rapido.' : 'El dueño no ha elegido el estilo: muestras con la skill vc-estilo.'];
  const esLab = leer(path.join(carpeta(id, raiz), 'escenas.json'), {}).motor === 'laboratorio2d';
  if (esLab !== (estilo.estilo === 'laboratorio_2d')) return [`El dueño eligió «${estilo.nombre}» y el video está hecho ${esLab ? 'en Laboratorio 2D' : 'con otro motor'}.`];
  return [];
}

function preguntaEstilo(ev, raiz, negar, contar) {
  const q = (ev.tool_input.questions || []).find((x) => /^\s*estilo\b/i.test(x.question || ''));
  if (!q) return null;
  const id = /^\s*estilo\s*[·:|-]\s*([\w-]+)\s*:/i.exec(q.question)?.[1];
  if (!id || !fs.existsSync(carpeta(id, raiz))) return negar('[estilo] Usa el formato "Estilo · <id>: ¿cuál prefieres?" con un proyecto que exista.');
  const rapido = esRapido(id, raiz);
  const propuestas = rapido ? estilosDisponibles(raiz) : leerPropuestas(id, raiz).propuestas;
  if (ev.hook_event_name === 'PreToolUse') {
    if (ev.tool_input.answers) return negar('[estilo] La respuesta la da el dueño: no la rellenes tú.');
    if (rapido) return !q.multiSelect && q.options?.every((o) => propuestas.some((p) => p.nombre === o.label)) ? null : negar(`[estilo] En modo rápido ofrece solo: ${propuestas.map((p) => `"${p.nombre}"`).join(', ')}.`);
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

function preguntaLocal(ev, negar) {
  if (ev.hook_event_name !== 'PreToolUse' || !(ev.tool_input.questions || []).some((q) => /^\s*equipo local\b/i.test(q.question || ''))) return null;
  return negar('[equipo-local] Si Colab está ocupado no hace falta preguntar: `npm run permiso:local -- --colab-ocupado -- <orden>`. Si falla, confirma con el dueño directamente en el chat (sin ventanas emergentes) y ejecuta `npm run permiso:local -- --confirmado-en-chat --motivo="<por qué no sirve Colab y cuánto cargará la PC>" -- <orden>`.');
}

/** Lo que sostiene el candado no se toca a mano: los permisos dados, el navegador original y el ajuste que protege la PC. */
function tocaCandado(orden, destinos, entrada, raiz) {
  // Código escrito en la orden que cargue estos módulos podría responder por el dueño.
  if (/\b(?:import|from|require)\b[^\n;]*(?:permiso_dueno|candado_navegador|permiso_regresion|guardian_reparto)\.mjs/.test(orden)) return true;
  if (!pcProtegida(raiz)) return false;
  const soloMira = /^\s*(?:cd \S+\s*(?:&&|;)\s*)?(?:ls|cat|head|grep|rg|git (?:status|diff|log|add|commit))\b[^;&|>\n]*$/.test(orden);
  if (!soloMira && [CARPETA_PERMISOS, ORIGINAL].some((x) => orden.includes(x))) return true;
  if (destinos.some((d) => d.includes(`/${CARPETA_PERMISOS}/`) || d.includes('/ms-playwright/'))) return true;
  const texto = [entrada.content, entrada.new_string, entrada.old_string].join('\n');
  return escribeEnBash(orden, '.env.local') || (destinos.some((d) => d.endsWith('.env.local')) && (entrada.content !== undefined || /VIDEOCODE_RENDER_COLAB/.test(texto)));
}

/* ------------------------------------------------------------------ decisión */

/** null si se permite; si no, el motivo que lee el agente. Con `reparto: false` solo se vigila la elección de estilo. */
export function decidir({ trabajo, agente, tipo, raiz = RAIZ, reparto = true }) {
  let propias = null;
  for (const t of trabajo) {
    if (!aplicaReparto(t.id, raiz) || esChat(t.id, raiz) || (t.comando && !fs.existsSync(carpeta(t.id, raiz)))) continue;
    const motivo = motivoPaso(t, agente, raiz);
    if (motivo) return motivo;
  }
  for (const t of repartir(trabajo, raiz)) {
    if (!aplicaReparto(t.id, raiz)) continue;
    // Un comando sobre un proyecto que no existe no produce nada: es un ejemplo citado en un texto.
    if (t.comando && !fs.existsSync(carpeta(t.id, raiz))) continue;
    const r = leerRegistro(t.id, raiz);
    if (esperaEstilo(t) && !r.estilo && !terminado(t.id, raiz)) return `[estilo] «${t.id}» aún no tiene estilo registrado. Si el dueño ya lo dijo en el chat, regístralo con \`npm run estilo:elegir -- --proyecto=${t.id} --estilo="<nombre>"\`; si aún no eligió, ${esRapido(t.id, raiz) ? 'pregúntale en el chat qué estilo prefiere' : `enséñale muestras con vc-estilo y pregúntale en el chat`}. ${agente ? 'Detente y devuélveselo al coordinador.' : ''}`;
    if (!reparto) continue; // el programa no dice qué agente actúa: lo comprobará `npm run cerrar`
    if (t.estaciones.some((e) => permitido(r, e))) continue;
    // Con el video terminado los ajustes son directos; la publicación aún debe hacerla su agente.
    if (terminado(t.id, raiz) && (!t.estaciones.includes('publicacion') || r.archivos['publicacion.md'])) continue;
    const nombre = t.archivo || `la estación ${t.estaciones[0]}`;
    if (esAuto(t.id, raiz)) return `[auto] «${t.id}» es automático: ${nombre} lo escribe el programa. Escribe solo proyectos/${t.id}/chat/respuesta.json (entero, o las partes que haya que corregir) y corre npm run auto -- --proyecto=${t.id}.`;
    if (esChat(t.id, raiz)) return `[chat] «${t.id}» se hace con pocos mensajes y sin agentes: ${nombre} sale de la respuesta que pega el dueño (npm run chat:recibir) y de npm run chat:producir. No lo hagas tú. Si algo no se puede resolver así, explícaselo al dueño y pregúntale si pasa a otro modo.`;
    const est = DUENA[t.archivo] || t.estaciones[0];
    const pedir = agente ? 'Si de verdad no se puede repartir, no busques otra vía: detente y devuelve las razones al coordinador, que pedirá permiso al dueño en el chat.' : `Si de verdad no puedes repartirlo, NO busques otra vía: confírmalo con el dueño en el chat (si aún no dio permiso) y regístralo con \`npm run reparto:permitir -- --proyecto=${t.id} --estacion=${est} --motivo="<razones>"\`.`;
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
  for (const t of repartir(trabajo, raiz)) {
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
      if (!autor.limpio && !t.estaciones.some((e) => permitido(r, e) || estacionManual(t.id, e, raiz))) avisos.push(`${t.archivo || t.estaciones[0]} de «${t.id}»`);
    });
  }
  return avisos;
}

/** Motivos para no cerrar un video (vacío = reparto cumplido o permitido). */
export function motivosReparto(id, raiz = RAIZ) {
  if (!aplicaReparto(id, raiz) || terminado(id, raiz)) return [];
  if (esChat(id, raiz)) return []; // no trabajan agentes: lo escribe modo_chat.mjs con la respuesta que pegó el dueño
  const r = leerRegistro(id, raiz);
  const libre = (e) => permitido(r, e) || estacionManual(id, e, raiz); // lo hizo el dueño, o dio permiso
  const faltas = motivosPasos(id, raiz);
  for (const [archivo, estaciones] of Object.entries(ARCHIVOS)) {
    if (archivo === 'publicacion.md' || estaciones.some(libre)) continue;
    const h = huella(id, archivo, raiz);
    if (!h) continue;
    const a = r.archivos[archivo];
    const est = DUENA[archivo];
    if (!a) faltas.push(`${archivo}: no consta qué agente lo hizo (estación «${est}»).`);
    else if (!a.limpio) faltas.push(`${archivo}: lo hizo el coordinador o un agente de otra estación, sin permiso (estación «${est}»).`);
    else if (a.huella !== h) faltas.push(`${archivo}: cambió después sin que conste el autor (estación «${est}»).`);
  }
  if (!libre('audio') && !r.acciones.audio?.limpio) faltas.push('audio: no consta un agente propio para la voz.');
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
    const local = preguntaLocal(ev, negar);
    if (local) return local;
    const aprobar = preguntaAprobar(ev, raiz, negar, contar);
    if (aprobar) return aprobar;
    const paso = preguntaPaso(ev, raiz, negar, contar);
    if (paso) return paso;
    // Si pregunta el modo, el estilo que va en la misma ventana ya queda atendido.
    if ((entrada.questions || []).some((q) => /^\s*modo\s*[·:|-]/i.test(q.question || ''))) return preguntaModo(ev, raiz, negar, contar);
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
    const lee = /read|get_|list|search|tree/.test(String(herramienta).split('__').pop());
    const orden = String(entrada.command || (/^mcp__/.test(herramienta) && entrada.input) || '');
    const registro = `/${path.basename(rutaRegistro('x', raiz))}`;
    const destinos = [entrada.file_path, entrada.path, entrada.destination].map((x) => String(x || ''));
    if ((destinos.some((x) => x.endsWith(registro)) && !/read|get_/.test(herramienta)) || escribeEnBash(orden, registro)) return negar('[reparto] El registro del reparto no se edita a mano: lo escribe el guardián.');
    if ((destinos.some((x) => /(?:^|\/)proyectos\/[\w-]+\/PIZARRON\.md$/.test(x.replace(/\\/g, '/'))) && !/read|get_/.test(herramienta)) || escribeEnBash(orden, 'PIZARRON.md')) return negar('[pizarrón] PIZARRON.md se genera solo (0 tokens) y no se edita a mano. Usa `npm run pizarron -- --proyecto=<id>` si necesitas refrescarlo.');
    if ((!lee && destinos.some((x) => x.replace(/\\/g, '/').endsWith(`/${ARCHIVO_PRUEBA}`))) || escribeEnBash(orden, `/${ARCHIVO_PRUEBA}`)) return negar('[prueba] La marca de prueba no se escribe a mano: usa npm run prueba.');
    const enLaPc = ordenProhibida(orden, ev.cwd || raiz, raiz);
    if (enLaPc) return negar(enLaPc);
    if (!lee && tocaCandado(orden, destinos, entrada, raiz)) return negar('[candado] Los permisos, el navegador cerrado y .env.local no se cambian a mano: eso saltaría el permiso del dueño. Si hace falta usar su PC: npm run permiso:local.');
    const protegidos = [ARCHIVO_PERMISO, 'reglas/regresion_visual/'];
    if (protegidos.some((x) => (!lee && destinos.some((d) => d.replace(/\\/g, '/').includes(x))) || escribeEnBash(orden, x)) || COPIA_A_REFERENCIA.test(orden)) return negar('[dibujos] La referencia y su permiso no se editan a mano: pregunta al dueño con "Dibujos · librería: ...".');
    const motivo = decidir({ trabajo: trabajoDe(herramienta, entrada), agente, tipo, raiz, reparto: !ev.sin_autor });
    return motivo ? negar(motivo) : null;
  }
  if (evento === 'PostToolUse') {
    const mencionado = trabajoDe(herramienta, entrada, { soloMencion: true });
    const avisos = ev.sin_autor ? [] : registrar({ trabajo: mencionado, agente, tipo, raiz });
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
      ponerCandado(); // si Playwright actualizó su Chromium, vuelve a cerrarlo
      const r = atenderHook(JSON.parse(fs.readFileSync(0, 'utf8')));
      if (r) process.stdout.write(JSON.stringify(r));
    } catch (e) { console.error(`[reparto] ${e.message}`); } // un error aquí no debe parar el trabajo: `cerrar` lo comprobará
    return;
  }
  const op = Object.fromEntries([accion, ...resto].filter((x) => x?.startsWith('--')).map((x) => { const [k, ...v] = x.slice(2).split('='); return [k, v.join('=')]; }));
  if (!op.proyecto || !fs.existsSync(carpeta(op.proyecto, RAIZ))) throw new Error('Indica un proyecto que exista: --proyecto=<id>');
  if (accion === 'permitir') {
    const p = leerPregunta(`Reparto · ${op.proyecto} · ${op.estacion}: ${op.motivo || ''}`);
    if (p.error) throw new Error(p.error);
    anotarPermiso(p, 'chat', RAIZ);
    try { actualizarPizarron(op.proyecto, { silencioso: true }); } catch { /* informativo */ }
    console.log(`[reparto] Permiso anotado desde el chat para «${p.estacion}» de «${p.id}».`);
    return;
  }
  if (accion === 'paso') {
    const pasos = op.paso === 'todos' ? Object.keys(PASOS) : PASOS[op.paso] ? [op.paso] : null;
    if (!pasos) throw new Error(`Indica --paso= con uno de: ${Object.keys(PASOS).join(', ')} o todos`);
    const normalizar = (v) => {
      const s = String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      if (s === 'manual') return 'manual';
      if (s === 'auto' || s === 'automatico') return 'auto';
      return null;
    };
    const quien = normalizar(op.quien);
    if (!quien) throw new Error('Indica --quien=auto|manual (y opcionalmente --revisa=auto|manual) según lo que dijo el dueño en el chat.');
    const revisa = op.revisa ? normalizar(op.revisa) : (quien === 'manual' ? 'manual' : 'auto');
    if (!revisa) throw new Error('Indica --revisa=auto|manual.');
    for (const paso of pasos) {
      anotarPaso(op.proyecto, paso, quien, 'chat');
      if (quien === 'auto') {
        anotarRevisa(op.proyecto, paso, revisa, 'chat');
        console.log(`[revisión] ${paso}: ${revisa}. ${siguienteDeRevision(op.proyecto, paso, revisa)}`);
      }
      console.log(`[paso] ${paso}: ${quien}. ${siguienteDePaso(op.proyecto, paso, quien)}`);
    }
    try { actualizarPizarron(op.proyecto, { silencioso: true }); } catch { /* informativo */ }
    return;
  }
  const r = leerRegistro(op.proyecto);
  const m = [...motivosEstilo(op.proyecto), ...motivosReparto(op.proyecto)];
  console.log(`[reparto] ${op.proyecto}: ${!aplicaReparto(op.proyecto) ? 'exento' : m.length ? 'INCOMPLETO' : 'CUMPLIDO'} · ${Object.keys(r.agentes).length} agente(s) · ${r.permisos.length} permiso(s)`);
  console.log(`  modo: ${r.modo?.modo || 'pesado (sin elegir)'}`);
  if (r.pasos) console.log(`  pasos: ${Object.keys(PASOS).filter((p) => r.pasos[p]).map((p) => `${p} (hace: ${esManual(op.proyecto, p) ? 'el dueño' : 'automático'}, revisa: ${revisaDueno(op.proyecto, p) ? 'el dueño' : 'automático'})`).join(' · ')}`);
  if (r.estilo) console.log(`  estilo elegido (${r.estilo.via}): ${r.estilo.nombre} · ${r.estilo.estilo}${r.estilo.combinacion ? ` + ${r.estilo.combinacion}` : ''}`);
  for (const x of m) console.log(`  ✗ ${x}`);
  for (const p of r.permisos) console.log(`  permiso «${p.estacion}» (${p.via}): ${p.motivo}`);
  if (m.length) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => { console.error(`[reparto] ERROR: ${e.message}`); process.exitCode = 1; });
}
