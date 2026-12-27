// Seguro contra cuelgues en Claude Code. Lo llaman los hooks de .claude/settings.json:
//
//   antes    (PreToolUse de Bash)           frena una orden que se quedaría esperando texto para siempre
//                                           (en OpenCode, Antigravity y Gemini lo hace guardian_universal.mjs)
//   vigilar  (Stop, en segundo plano)       mientras el coordinador espera, mira si cada agente u orden sigue moviéndose;
//                                           si uno se queda quieto, sale con código 2 y Claude Code despierta al coordinador
//
// Nació el 2026-12-27: un `cat` suelto dejó quieto 40 minutos a un agente y nadie se enteró. Solo avisa: no detiene nada.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIN = 60_000;
/** Minutos sin moverse antes de avisar. Una orden normal de un agente dura 10 como mucho; Colab puede callar más. */
export const LIMITES = { subagent: 12, shell: 15 };
const REVISAR_MS = 30_000;

/* ------------------------------------------------------------------ antes de una orden */

export const AVISO_ESPERA = '[vigía] Esta orden lleva un `cat` sin archivo ni texto: se quedaría esperando para siempre. Quítalo, dale un archivo o añade `< /dev/null`, y repítela.';

/** ¿Hay un `cat` sin archivo, tubería ni texto? Espera por la entrada, que en los agentes nunca llega. */
export function esperaTexto(orden) {
  const limpia = String(orden)
    .replace(/<<-?\s*(['"]?)([\w-]+)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2[ \t]*(?=\n|$)/g, '<TEXTO $3')
    .replace(/\\\n/g, ' ')
    .replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, 'X');
  return limpia.split(/;|&&|\|\||\n|(?<![<>|&])&(?![>&])/).some((tramo) => {
    const primero = tramo.split('|')[0].trim();
    return !primero.includes('<') && /^cat(\s+-[A-Za-z]*)*(\s*\d?>>?\s*\S+)*$/.test(primero);
  });
}

/* ------------------------------------------------------------------ mientras se espera */

/** Archivo que crece cuando la tarea avanza. */
export function rastro(tarea, transcripcion) {
  const sesion = path.basename(transcripcion, '.jsonl');
  const proyecto = path.dirname(transcripcion);
  if (tarea.type === 'subagent') return path.join(proyecto, sesion, 'subagents', `agent-${tarea.id}.jsonl`);
  if (tarea.type === 'shell') return path.join('/tmp', `claude-${os.userInfo().uid}`, path.basename(proyecto), sesion, 'tasks', `${tarea.id}.output`);
  return null;
}

/** Tareas quietas más de la cuenta. Tras avisar de una, espera el doble antes de repetir. */
export function quietas(tareas, avisos, ahora = Date.now(), limites = LIMITES) {
  const r = [];
  for (const t of tareas) {
    let movida;
    try { movida = fs.statSync(t.rastro).mtimeMs; } catch { movida = t.desde; } // aún sin archivo: cuenta desde que se vigila
    const previo = avisos[t.id]?.movida === movida ? avisos[t.id].veces : 0;
    const minutos = (ahora - movida) / MIN;
    if (minutos < limites[t.type] * 2 ** previo) continue;
    avisos[t.id] = { movida, veces: previo + 1 };
    r.push({ ...t, minutos: Math.round(minutos) });
  }
  return r;
}

export const mensaje = (lista) => `[vigía] Posible cuelgue: ${lista.map((t) => `${t.type === 'subagent' ? 'el agente' : 'la orden'} «${(t.description || t.id).slice(0, 80)}» (${t.id}) lleva ${t.minutos} min sin moverse`).join('; ')}. `
  + 'Míralo ahora: qué procesos suyos siguen vivos y qué fue lo último que hizo. Si espera turno en Colab, es normal: sigue. Si está colgado, detenlo con TaskStop, recupera lo hecho y termina lo que falte; dile al dueño qué pasó en una línea. No es un mensaje del dueño.';

const leer = (ruta, si) => { try { return JSON.parse(fs.readFileSync(ruta, 'utf8')); } catch { return si; } };

/** Vigila hasta que algo se queda quieto (devuelve el aviso) o llega otro vigía más nuevo de la misma sesión (null). */
export async function vigilar(ev, { raiz = RAIZ, cada = REVISAR_MS, limites = LIMITES } = {}) {
  const dir = path.join(raiz, 'salida', '_agente', 'vigia');
  fs.mkdirSync(dir, { recursive: true });
  const turno = path.join(dir, `${path.basename(ev.session_id)}.turno`);
  const rutaAvisos = path.join(dir, `${path.basename(ev.session_id)}.json`);
  const yo = `${process.pid}_${Date.now()}_${Math.random()}`;
  fs.writeFileSync(turno, yo); // el anterior lo ve y se retira
  const desde = Date.now();
  const tareas = (ev.background_tasks || []).map((t) => ({ ...t, desde, rastro: rastro(t, ev.transcript_path) })).filter((t) => t.rastro);
  const avisos = leer(rutaAvisos, {});
  const padre = process.ppid;
  while (tareas.length) {
    if (fs.readFileSync(turno, 'utf8') !== yo || process.ppid !== padre) return null;
    const lista = quietas(tareas, avisos, Date.now(), limites);
    if (lista.length) { fs.writeFileSync(rutaAvisos, JSON.stringify(avisos)); return mensaje(lista); }
    await new Promise((r) => { setTimeout(r, cada); });
  }
  return null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ev = JSON.parse(fs.readFileSync(0, 'utf8'));
  if (process.argv[2] === 'antes') {
    if (esperaTexto(ev.tool_input?.command)) {
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: AVISO_ESPERA } }));
    }
  } else if (process.argv[2] === 'vigilar') {
    const aviso = await vigilar(ev);
    if (aviso) { console.error(aviso); process.exitCode = 2; }
  }
}
