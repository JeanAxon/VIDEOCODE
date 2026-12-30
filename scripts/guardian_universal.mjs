// El mismo guardián (guardian_reparto.mjs) para los programas que no son Claude Code. Traduce la acción que anuncia cada uno,
// la consulta y responde {"decision":"deny","reason":"..."} o {}. Lo llama guardian.sh desde:
//   Gemini CLI   → .gemini/settings.json          Antigravity (app, IDE y terminal) → .agents/hooks.json
//   OpenCode     → .opencode/plugins/guardian.js
// Si algo falla antes de una acción, la frena: en estos programas un control roto dejaría pasar todo.
//
// Antigravity y OpenCode dicen si actúa el coordinador o un subagente, así que cumplen el reparto entero. Gemini CLI no lo dice:
// allí no se bloquea por reparto (pararía todo el trabajo) y lo comprueba `npm run cerrar`, que no renderiza sin autor o permiso.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { poner as ponerCandado } from './candado_navegador.mjs';
import { atenderHook } from './guardian_reparto.mjs';
import { AVISO_ESPERA, esperaTexto } from './vigia.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Cada herramienta, con el nombre y los campos que entiende el guardián. */
function traducir(nombre, e = {}) {
  const ruta = e.file_path ?? e.filePath ?? e.Path ?? e.TargetFile ?? e.AbsolutePath ?? e.path;
  if (/^(run_shell_command|run_command|bash|shell)$/.test(nombre)) return [{ tool_name: 'Bash', tool_input: { command: String(e.command ?? e.CommandLine ?? '') }, cwd: e.dir_path || e.Cwd || e.workdir }];
  if (nombre === 'manage_task') return e.Input ? [{ tool_name: 'Bash', tool_input: { command: String(e.Input) } }] : [];
  if (/^(write_file|write_to_file|write)$/.test(nombre)) return [{ tool_name: 'Write', tool_input: { file_path: ruta, content: String(e.content ?? e.Content ?? e.CodeContent ?? '') } }];
  if (/^(replace|edit_file|replace_file_content|multi_replace_file_content|edit|multiedit)$/.test(nombre)) return [{ tool_name: 'Edit', tool_input: { file_path: ruta, new_string: JSON.stringify(e) } }];
  if (/^(apply_)?patch$/.test(nombre)) {
    const parche = String(e.patchText ?? e.patch ?? e.input ?? '');
    return [...parche.matchAll(/^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$/gm)].map((m) => ({ tool_name: 'Edit', tool_input: { file_path: m[1].trim(), new_string: parche } }));
  }
  if (nombre === 'call_mcp_tool') {
    const args = typeof e.Arguments === 'string' ? JSON.parse(e.Arguments) : e.Arguments;
    return [{ tool_name: `mcp__${e.ServerName}__${e.ToolName}`, tool_input: args || {} }];
  }
  // OpenCode llama a las de un servidor «servidor_herramienta»; Gemini y Antigravity, «mcp_servidor_herramienta».
  const mcp = /^(?:mcp_)?(filesystem|desktop-commander)_(.+)$/.exec(nombre) || /^mcp_([^_]+)_(.+)$/.exec(nombre);
  return mcp ? [{ tool_name: `mcp__${mcp[1]}__${mcp[2]}`, tool_input: e }] : [];
}

const PROGRAMAS = {
  gemini: (ev) => ({ antes: ev.hook_event_name === 'BeforeTool', nombre: ev.tool_name, entrada: ev.tool_input, cwd: ev.cwd, sin_autor: true }),
  antigravity: (ev) => ({
    antes: ev.hookEventName !== 'PostToolUse', nombre: ev.toolCall.name, entrada: ev.toolCall.args, cwd: ev.cwd,
    agent_id: ev.rootConversationId && ev.rootConversationId !== ev.conversationId ? ev.conversationId : undefined,
  }),
  opencode: (ev) => ({ antes: ev.antes, nombre: ev.herramienta, entrada: ev.entrada, cwd: ev.cwd, agent_id: ev.padre ? ev.sesion : undefined, sin_autor: ev.padre === undefined }),
};

/** Motivo para frenar la acción, o null. */
export function consultar(programa, evento, raiz = RAIZ) {
  const { antes, nombre, entrada, cwd, agent_id, sin_autor } = PROGRAMAS[programa](evento);
  if (!nombre) throw new Error('el programa no dijo qué herramienta va a usar');
  for (const accion of traducir(nombre, entrada)) {
    // manage_task escribe en un programa que ya está abierto: ahí un `cat` no es una orden nueva.
    if (antes && nombre !== 'manage_task' && accion.tool_name === 'Bash' && esperaTexto(accion.tool_input.command)) return AVISO_ESPERA;
    const base = accion.cwd ? path.resolve(cwd || raiz, accion.cwd) : cwd || raiz;
    const { file_path: ruta } = accion.tool_input;
    if (ruta) accion.tool_input.file_path = path.resolve(base, ruta);
    const r = atenderHook({ ...accion, cwd: base, hook_event_name: antes ? 'PreToolUse' : 'PostToolUse', agent_id, agent_type: agent_id && 'subagente', sin_autor }, raiz);
    if (antes && r?.hookSpecificOutput?.permissionDecision === 'deny') return r.hookSpecificOutput.permissionDecisionReason;
  }
  return null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let motivo = null;
  try {
    const programa = process.argv[2];
    const evento = JSON.parse(fs.readFileSync(0, 'utf8'));
    const info = PROGRAMAS[programa]?.(evento);
    // Solo verifica el candado de Chromium antes de ejecutar shell (evita lecturas en disco en Edit/Write/PostToolUse).
    if (info?.antes && /^(run_shell_command|run_command|bash|shell)$/.test(String(info.nombre || ''))) ponerCandado();
    motivo = consultar(programa, evento);
  } catch (e) { motivo = `[guardián] No se pudo comprobar la acción (${e.message}), así que no se ejecuta. Avisa al dueño.`; }
  process.stdout.write(JSON.stringify(motivo ? { decision: 'deny', reason: motivo } : {}));
}
