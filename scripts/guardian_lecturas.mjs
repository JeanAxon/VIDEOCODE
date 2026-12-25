// Guardián de lecturas: evita que un agente pague dos veces por lo mismo, sin quitarle nada que necesite.
//
// Claude Code lo ejecuta antes y después de Read y Bash (.claude/settings.json).
//   1) Relectura: si el agente ya vio ese tramo y el archivo no cambió, avisa y no lo deja pasar.
//      Repetir la MISMA orden pasa siempre: si perdió ese contexto o lo necesita, lo vuelve a leer.
//   2) Archivos enormes completos: propone la vía corta. También pasa al repetir.
//   3) Esperas largas dentro de un subagente: su caché dura 5 min, así que esperar un control de 10 min
//      obliga a pagar otra vez todo su contexto. Esos controles los lanza el coordinador.
//   4) Tandas: al sexto beat editado recuerda cerrar la ficha. Solo es un aviso.
// No hay ningún límite de tokens. Un error aquí nunca detiene el trabajo.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TODO = Number.MAX_SAFE_INTEGER;
const GRANDE = 24_000; // bytes
const AVANCE_LARGO = 6_000; // bytes (~120 líneas de diario histórico)
const QA_GRANDE = 12_000; // bytes (decenas de reglas ya aprobadas)
const BEATS_POR_TANDA = 5;
const PASOS_ALERTA_SUBAGENTE = 42;
const PASOS_TOPE_SUBAGENTE = 60;
const ESPERA_MAX_SEG = 240;
const LARGOS = /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*(?:timeout\s+\S+\s+)?(?:npm run (?:-s |--silent )*(?:cerrar|ritmo|render[\w:]*)(?![\w:-])|node\s+[^\s;&|]*(?:cerrar_video|auditoria_ritmo|render_video|render_colab)\.mjs)([^\n;&|]*)/;

/* ------------------------------------------------------------------ memoria de cada agente */

const rutaMemoria = (ev, dir) => path.join(dir, `${`${ev.session_id || 'sesion'}_${ev.agent_id || 'principal'}`.replace(/[^\w-]/g, '_')}.json`);
const leerMemoria = (ruta) => { try { return JSON.parse(fs.readFileSync(ruta, 'utf8')); } catch { return { vistos: {}, avisados: {}, beats: [] }; } };
function guardarMemoria(ruta, m) {
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  const tmp = `${ruta}.${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(m));
  fs.renameSync(tmp, ruta);
}
const version = (archivo) => { try { const s = fs.statSync(archivo); return s.isFile() ? { v: `${s.mtimeMs}:${s.size}`, bytes: s.size } : null; } catch { return null; } };

/* ------------------------------------------------------------------ qué lee cada orden */

const partir = (s) => [...s.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]);

/**
 * Lecturas de una orden de Bash: [{ archivo, desde, hasta }], o null si hace algo más que leer.
 * Ante la duda devuelve null: es mejor dejar pasar una relectura que frenar un trabajo.
 */
export function lecturasBash(orden, cwd) {
  if (/[|<>`]|\$\(|(?<!&)&(?!&)|\$\w/.test(orden)) return null;
  let base = cwd;
  const salida = [];
  for (const parte of orden.split(/&&|;|\n/).map((x) => x.trim()).filter(Boolean)) {
    const [cmd, ...args] = partir(parte);
    if (cmd === 'cd' && args.length === 1) { base = path.resolve(base, args[0]); continue; }
    if (cmd === 'echo') continue;
    let archivos;
    let tramo = [1, TODO];
    if (cmd === 'cat') archivos = args;
    else if (cmd === 'sed' && args[0] === '-n') {
      const m = /^(\d+)(?:,(\d+))?p$/.exec(args[1] || '');
      if (!m) return null;
      tramo = [Number(m[1]), Number(m[2] || m[1])];
      archivos = args.slice(2);
    } else if (cmd === 'head') {
      const m = /^(?:-n\s*)?-?(\d+)$/.exec(args.slice(0, args[0] === '-n' ? 2 : 1).join(' '));
      if (!m) return null;
      tramo = [1, Number(m[1])];
      archivos = args.slice(args[0] === '-n' ? 2 : 1);
    } else return null;
    if (!archivos.length || archivos.some((a) => a.startsWith('-') || /[*?[{~]/.test(a))) return null;
    for (const a of archivos) salida.push({ archivo: path.resolve(base, a), desde: tramo[0], hasta: tramo[1] });
  }
  return salida.length ? salida : null;
}

function lecturasDe(ev) {
  const e = ev.tool_input || {};
  if (ev.tool_name === 'Read') {
    if (!e.file_path || e.pages) return null;
    const desde = Math.max(1, Number(e.offset) || 1);
    return [{ archivo: path.resolve(ev.cwd || '.', e.file_path), desde, hasta: e.limit ? desde + Number(e.limit) - 1 : TODO }];
  }
  return ev.tool_name === 'Bash' ? lecturasBash(String(e.command || ''), ev.cwd || process.cwd()) : null;
}

const yaVisto = (m, l) => {
  const a = m.vistos[l.archivo];
  return Boolean(a) && a.v === version(l.archivo)?.v && a.tramos.some(([x, y]) => x <= l.desde && y >= l.hasta);
};

function viaCorta(archivo, bytes) {
  if (/\/(?:\.snapshots|_ver_beats_tmp|piezas_previas|cache_render|cache_audio)\//.test(archivo)) {
    return 'es un respaldo o temporal antiguo (basura de contexto): lee `proyectos/<id>/PIZARRON.md` y solo los artefactos vigentes';
  }
  const mAvance = /\/proyectos\/([\w-]+)\/AVANCE\.md$/.exec(archivo);
  if (mAvance && bytes >= AVANCE_LARGO) {
    return `arrastra historial viejo: lee \`proyectos/${mAvance[1]}/PIZARRON.md\` (~45 líneas con estado y últimas decisiones) o solo el final con \`tail -n 35 proyectos/${mAvance[1]}/AVANCE.md\``;
  }
  const mQa = /\/salida\/([\w-]+)\/(qa_resultados|qa_guion_audio)\.json$/.exec(archivo);
  if (mQa && bytes >= QA_GRANDE) {
    return `contiene decenas de reglas aprobadas: lee \`proyectos/${mQa[1]}/PIZARRON.md\` o filtra solo los fallos con \`grep -n -C 3 '"fallo"' salida/${mQa[1]}/${mQa[2]}.json\``;
  }
  if (bytes < GRANDE) return null;
  if (/\/utileria\/anclasPalabras\.js$/.test(archivo)) return 'usa `node scripts/contexto_beat.mjs <id> <beat>`, que da solo las anclas de ese beat';
  if (/\/libreria\/.+\.js$/.test(archivo)) return 'busca la función en `reglas/API_LIBRERIA.md` y lee solo su tramo con `grep -n` y `sed -n`';
  return null;
}

/* ------------------------------------------------------------------ decisión */

export function atenderLecturas(ev, dir = path.join(os.tmpdir(), 'videocode_lecturas')) {
  const negar = (motivo) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: motivo } });
  const ruta = rutaMemoria(ev, dir);
  const entrada = ev.tool_input || {};

  if (ev.hook_event_name === 'PreToolUse') {
    if (ev.agent_id && ev.tool_name === 'Bash') {
      const orden = String(entrada.command || '');
      const largo = LARGOS.exec(orden);
      if (largo && !/--simular\b/.test(largo[1])) return negar('[lecturas] Ese control tarda más de 5 minutos y, mientras esperas, tu contexto caduca y se paga entero otra vez. No lo lances tú: termina con los controles cortos (ver:beats por tanda, pre:vuelo), entrega tu informe y di qué falta comprobar. El coordinador lo ejecuta con `npm run cerrar -- --proyecto=<id> --solo-previo` y, si algo falla, encarga solo esos fallos.');
      const espera = [...orden.matchAll(/(?:^|[;&|(\n]|\bdo\b)\s*sleep\s+(\d+)(m?)/g)].reduce((s, x) => s + Number(x[1]) * (x[2] ? 60 : 1), 0);
      if (espera >= ESPERA_MAX_SEG) return negar('[lecturas] No esperes tanto dentro de un subagente: su contexto caduca a los 5 minutos y se paga entero otra vez. Entrega lo hecho y di qué queda por comprobar.');
    }
    const lecturas = lecturasDe(ev);
    if (!lecturas) return null;
    const m = leerMemoria(ruta);
    const clave = JSON.stringify(lecturas);
    const repetida = lecturas.every((l) => yaVisto(m, l));
    const enorme = lecturas.map((l) => ({ l, via: l.desde === 1 && l.hasta === TODO ? viaCorta(l.archivo.replace(/\\/g, '/'), version(l.archivo)?.bytes || 0) : null })).find((x) => x.via);
    if (!repetida && !enorme) return null;
    const estado = lecturas.map((l) => version(l.archivo)?.v).join();
    if (m.avisados[clave] === estado) { delete m.avisados[clave]; guardarMemoria(ruta, m); return null; } // la segunda vez pasa
    m.avisados[clave] = estado;
    guardarMemoria(ruta, m);
    const nombres = [...new Set(lecturas.map((l) => path.basename(l.archivo)))].join(', ');
    return negar(repetida
      ? `[lecturas] Ya leíste ${nombres} en esta sesión y no ha cambiado: úsalo de tu contexto. Si ya no lo tienes a la vista o de verdad lo necesitas, repite la misma orden y pasará.`
      : `[lecturas] ${path.basename(enorme.l.archivo)} es muy grande: ${enorme.via}. Si necesitas el archivo completo, repite la misma orden y pasará.`);
  }

  if (ev.hook_event_name !== 'PostToolUse') return null;
  const m = leerMemoria(ruta);
  let avisoPasos = null;
  const conAviso = () => (avisoPasos ? { hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: avisoPasos } } : null);
  if (ev.agent_id) {
    m.pasos = (m.pasos || 0) + 1;
    if (m.pasos === PASOS_ALERTA_SUBAGENTE || m.pasos === PASOS_TOPE_SUBAGENTE) {
      avisoPasos = `[lecturas] Llevas ${m.pasos} llamadas en este subagente: cada paso vuelve a pagar todo tu historial acumulado. Termina el ajuste actual, actualiza FICHA_ESCENAS.md y entrega al coordinador para continuar en un subagente limpio.`;
    }
    guardarMemoria(ruta, m);
  }
  if (/^(Write|Edit)$/.test(ev.tool_name) && ev.agent_id) {
    const b = /proyectos\/[\w-]+\/beats\/([^/]+)\.js$/.exec(String(entrada.file_path || '').replace(/\\/g, '/'))?.[1];
    if (!b || m.beats.includes(b)) return conAviso();
    m.beats.push(b);
    guardarMemoria(ruta, m);
    if (m.beats.length !== BEATS_POR_TANDA + 1) return conAviso();
    return { hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: `[lecturas] Ya vas por ${m.beats.length} escenas. Si estás construyendo, termina esta, actualiza FICHA_ESCENAS.md y entrega: otro agente sigue con contexto limpio. Si son arreglos sueltos, continúa.` } };
  }
  const lecturas = lecturasDe(ev);
  if (!lecturas) return conAviso();
  const resp = ev.tool_response;
  const texto = typeof resp === 'string' ? resp : JSON.stringify(resp || {});
  // Una salida recortada no se vio entera: no cuenta como leída.
  if (/persisted-output|persistedOutputPath":"|Output too large|\btruncated\b/.test(texto.slice(0, 1500) + texto.slice(-1500))) return conAviso();
  if (ev.tool_name === 'Bash' && (resp?.interrupted || texto.length > 30_000)) return conAviso();
  for (const l of lecturas) {
    const v = version(l.archivo)?.v;
    if (!v) continue;
    let tramo = [l.desde, l.hasta];
    const f = ev.tool_name === 'Read' ? resp?.file : null;
    if (f?.numLines && f.totalLines) tramo = [f.startLine || 1, (f.startLine || 1) + f.numLines - 1 >= f.totalLines ? TODO : (f.startLine || 1) + f.numLines - 1];
    const antes = m.vistos[l.archivo];
    m.vistos[l.archivo] = { v, tramos: [...(antes?.v === v ? antes.tramos : []), tramo] };
  }
  guardarMemoria(ruta, m);
  return conAviso();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const r = atenderLecturas(JSON.parse(fs.readFileSync(0, 'utf8')));
    if (r) process.stdout.write(JSON.stringify(r));
  } catch (e) { console.error(`[lecturas] ${e.message}`); }
}
