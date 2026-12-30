// Despachador único de hooks para Claude Code (.claude/settings.json).
// Ejecuta en un solo proceso Node las comprobaciones de vigia, guardian_reparto y guardian_lecturas,
// reduciendo de 5 procesos Node por comando Bash a 2 (PreToolUse y PostToolUse).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { atenderHook } from './guardian_reparto.mjs';
import { atenderLecturas } from './guardian_lecturas.mjs';
import { AVISO_ESPERA, esperaTexto } from './vigia.mjs';

const ES_REPARTO = /^(Write|Edit|NotebookEdit|Bash|AskUserQuestion|mcp__filesystem__.*|mcp__desktop-commander__.*)$/;
const ES_LECTURAS_PRE = /^(Read|Bash|mcp__filesystem__read_.*|mcp__desktop-commander__read_.*)$/;
const ES_LECTURAS_POST = /^(Read|Bash|Write|Edit)$/;

/** Combina dos respuestas de hook de Claude Code priorizando cualquier bloqueo (`deny`). */
function combinarRespuestas(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  const oa = a.hookSpecificOutput || {};
  const ob = b.hookSpecificOutput || {};
  if (oa.permissionDecision === 'deny') return a;
  if (ob.permissionDecision === 'deny') return b;
  const textos = [oa.additionalContext, ob.additionalContext].filter(Boolean);
  if (!textos.length) return a;
  return {
    hookSpecificOutput: {
      ...oa,
      ...ob,
      additionalContext: textos.join('\n'),
    },
  };
}

/** Atiende un evento PreToolUse, PostToolUse o PreCompact de Claude Code. */
export function atenderEventoClaude(ev) {
  if (!ev || typeof ev !== 'object') return null;
  const tipo = ev.hook_event_name;
  const herramienta = String(ev.tool_name || '');

  if (tipo === 'PreCompact') {
    return atenderLecturas(ev);
  }

  if (tipo === 'PreToolUse') {
    if (herramienta === 'Bash' && esperaTexto(ev.tool_input?.command || '')) {
      return {
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'deny',
          permissionDecisionReason: AVISO_ESPERA,
        },
      };
    }
    const rReparto = ES_REPARTO.test(herramienta) ? atenderHook(ev) : null;
    if (rReparto?.hookSpecificOutput?.permissionDecision === 'deny') return rReparto;
    const rLecturas = ES_LECTURAS_PRE.test(herramienta) ? atenderLecturas(ev) : null;
    return combinarRespuestas(rReparto, rLecturas);
  }

  if (tipo === 'PostToolUse') {
    const rReparto = ES_REPARTO.test(herramienta) ? atenderHook(ev) : null;
    const rLecturas = ES_LECTURAS_POST.test(herramienta) ? atenderLecturas(ev) : null;
    return combinarRespuestas(rReparto, rLecturas);
  }

  return null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const ev = JSON.parse(fs.readFileSync(0, 'utf8'));
    const res = atenderEventoClaude(ev);
    if (res) process.stdout.write(JSON.stringify(res));
  } catch (e) {
    console.error(`[guardian-claude] ${e.message}`);
  }
}
