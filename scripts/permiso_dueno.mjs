// Permiso del dueño para usar la PC local (todo desde el chat, sin ventanas ni notificaciones de escritorio):
//
//   npm run permiso:local -- --confirmado-en-chat --motivo="<por qué no sirve Colab y cuánto cargará la PC>" -- <orden>
//   npm run permiso:local -- --colab-ocupado -- <orden>
//
// --colab-ocupado es el permiso permanente del dueño (2026-12-27, todos los modos): aquí se comprueba que otro trabajo tenga Colab
// y que la gráfica dedicada esté libre; si no, no se ejecuta (código 75). La voz sale entonces con el modelo local.
// En cualquier otro caso solo se ejecuta cuando el dueño lo aprobó en el chat. La orden corre en su PC con prioridad baja. El permiso es de ESE proceso
// y de los que él lance: muere con la orden y no sirve para otra.
// El candado del navegador (candado_navegador.mjs) busca el mismo permiso subiendo por los procesos padre.
// Solo usa módulos de Node: lo carga el guardián en cada acción.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bloquearIntegrada, entornoDedicada } from './gpu_dedicada.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOTIVO_MIN = 20;
export const CARPETA_PERMISOS = 'permisos_pc';
export const rutaPermisos = (raiz = RAIZ) => path.join(raiz, 'salida', '_agente', CARPETA_PERMISOS);

/* ------------------------------------------------------------------ procesos */

/** { padre, inicio } de un proceso. El inicio distingue un proceso de otro que reutilice su número. */
function proceso(pid) {
  try {
    const campos = fs.readFileSync(`/proc/${pid}/stat`, 'utf8').replace(/^[\s\S]*\) /, '').trim().split(' ');
    return { padre: Number(campos[1]), inicio: campos[19] };
  } catch { return null; }
}

function* ascendencia(pid = process.pid) {
  for (let p = pid; p > 1;) {
    const datos = proceso(p);
    if (!datos) return;
    yield { pid: p, ...datos };
    p = datos.padre;
  }
}

/** ¿Este proceso, o alguno de los que lo lanzaron, tiene el permiso del dueño? */
export function tienePermiso(raiz = RAIZ, pid = process.pid) {
  for (const p of ascendencia(pid)) {
    try { if (fs.readFileSync(path.join(rutaPermisos(raiz), String(p.pid)), 'utf8').trim() === p.inicio) return true; } catch { /* este no */ }
  }
  return false;
}

/** Da el permiso a este proceso y a sus hijos. Devuelve cómo retirarlo. */
function anotar(raiz) {
  const dir = rutaPermisos(raiz);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) { // restos de órdenes que murieron de golpe
    try { if (proceso(f)?.inicio !== fs.readFileSync(path.join(dir, f), 'utf8').trim()) fs.rmSync(path.join(dir, f), { force: true }); } catch { /* lo retiró su orden */ }
  }
  const ruta = path.join(dir, String(process.pid));
  fs.writeFileSync(ruta, `${proceso(process.pid).inicio}\n`);
  return () => fs.rmSync(ruta, { force: true });
}

const PROGRAMAS = [[/claude/i, 'Claude Code'], [/opencode/i, 'OpenCode'], [/antigravity|(?:^|\/)agy$/i, 'Antigravity'], [/gemini/i, 'Gemini'], [/codex/i, 'Codex'], [/cursor/i, 'Cursor']];

/** Qué programa pide el permiso, según quién lanzó la orden (no según lo que diga). */
export function quienPide(pid = process.pid) {
  for (const p of ascendencia(pid)) {
    const nombres = [];
    try { nombres.push(fs.readlinkSync(`/proc/${p.pid}/exe`)); } catch { /* de otro usuario */ }
    try { nombres.push(...fs.readFileSync(`/proc/${p.pid}/cmdline`, 'utf8').split('\0').slice(0, 2)); } catch { /* ya terminó */ }
    for (const [patron, nombre] of PROGRAMAS) if (nombres.some((n) => !/\s/.test(n) && patron.test(n))) return nombre;
  }
  return 'Una orden de tu terminal';
}

/* ------------------------------------------------------------------ sin ventanas de escritorio */

/** Las ventanas emergentes (zenity) están desactivadas: todo se decide en el chat. */
export function abrirVentana() {
  return { codigo: 1, texto: '', falta: true };
}

const SIN_PANTALLA = 'Las ventanas emergentes están desactivadas en VIDEOCODE: todo se pregunta y confirma directamente en el chat (sin zenity ni notificaciones).';

/** Pregunta de sí o no (solo si se inyecta una ventana simulada en pruebas). */
export function preguntar({ titulo, texto, si = 'Permitir', no = 'No permitir' }, ventana = abrirVentana) {
  const r = ventana(['--question', '--no-markup', '--default-cancel', '--width=520', '--icon=dialog-warning', `--title=VIDEOCODE · ${titulo}`, `--text=${texto}`, `--ok-label=${si}`, `--cancel-label=${no}`]);
  if (r.falta) throw new Error(`[permiso] ${SIN_PANTALLA}`);
  return r.codigo === 0;
}

/** Elegir una opción de una lista (solo si se inyecta una ventana simulada en pruebas). */
export function elegir({ titulo, texto, opciones }, ventana = abrirVentana) {
  const r = ventana(['--list', '--width=520', '--height=360', `--title=VIDEOCODE · ${titulo}`, `--text=${texto}`, '--column=Opción', '--ok-label=Elegir', '--cancel-label=Ninguna', ...opciones]);
  if (r.falta) throw new Error(`[permiso] ${SIN_PANTALLA}`);
  return r.codigo === 0 && opciones.includes(r.texto) ? r.texto : null;
}

export const NO_INSISTAS = 'El dueño no dio permiso. No insistas ni busques otra vía: hazlo en Colab o explícale el problema en el chat.';

/* ------------------------------------------------------------------ una orden en la PC */

export const NO_APLICA = 75;

/** Por qué no vale ahora el permiso permanente; null si vale. `ocupado`: colabOcupado(). `gpu`: estadoGpuLocal(). */
export function motivoNoAplica(ocupado, gpu) {
  if (!ocupado) return '[permiso] Colab no está ocupado: lanza la orden normal, que va a Colab. Si Colab falla, pregunta al dueño en el chat y usa --confirmado-en-chat.';
  if (!gpu.libre) return `[permiso] Colab está ocupado, pero la gráfica dedicada tampoco está libre (${gpu.resumen}): repite la orden normal con --esperar-cola.`;
  return null;
}

/** Pasa la señal a la orden, no a la envoltura: si muriera solo la envoltura, la orden seguiría cargando la PC. */
function detener(hijo, senal, envuelta) {
  let destinos = [];
  if (envuelta) try { destinos = fs.readFileSync(`/proc/${hijo.pid}/task/${hijo.pid}/children`, 'utf8').trim().split(' ').filter(Boolean).map(Number); } catch { /* ya terminó */ }
  if (!destinos.length) { hijo.kill(senal); return; }
  for (const pid of destinos) try { process.kill(pid, senal); } catch { /* ya terminó */ }
}

/** Si el dueño aprobó en el chat (--confirmado-en-chat), ejecuta la orden aquí. Devuelve su código de salida. */
export async function ejecutarConPermiso({ motivo, orden, confirmadoEnChat = false }, { raiz = RAIZ, ventana = abrirVentana, entorno = process.env } = {}) {
  if (!orden?.length || (motivo || '').trim().length < MOTIVO_MIN) throw new Error('Uso: npm run permiso:local -- --confirmado-en-chat --motivo="<por qué no sirve Colab y cuánto cargará la PC>" -- <orden>');
  if (!confirmadoEnChat) {
    if (ventana === abrirVentana) {
      throw new Error('[permiso] No se abren ventanas emergentes. Pide confirmación al dueño en el chat (si aún no lo dijo) y vuelve a ejecutar con --confirmado-en-chat.');
    }
    const texto = `${quienPide()} quiere usar tu PC para un trabajo pesado.\n\nMotivo: ${motivo.trim().slice(0, 400)}\n\nOrden: ${orden.join(' ').slice(0, 400)}\n\nEl permiso vale solo para esta orden. Si no respondes en 2 minutos, no se ejecuta.`;
    if (!preguntar({ titulo: 'usar tu PC', texto }, ventana)) throw new Error(`[permiso] ${NO_INSISTAS}`);
  }
  const [programa, ...argumentos] = bloquearIntegrada(orden); // en la PC solo existe la gráfica dedicada
  const envuelta = programa !== orden[0];
  const retirar = anotar(raiz);
  try {
    try { os.setPriority(10); } catch { /* sigue con la normal */ } // la heredan los hijos: la PC sigue respondiendo
    return await new Promise((listo, fallo) => {
      const hijo = spawn(programa, argumentos, { stdio: 'inherit', env: entornoDedicada(entorno) });
      for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => detener(hijo, s, envuelta));
      hijo.on('error', fallo);
      hijo.on('exit', (codigo) => listo(codigo ?? 1));
    });
  } finally { retirar(); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const corte = args.indexOf('--');
  const flags = args.slice(0, corte < 0 ? args.length : corte);
  const motivo = flags.find((a) => a.startsWith('--motivo='))?.slice(9);
  const orden = corte < 0 ? [] : args.slice(corte + 1);
  const porColabOcupado = async () => { // se cargan aquí: esos módulos cargan este
    const [{ colabOcupado }, { entornoVozLocal, estadoGpuLocal }] = await Promise.all([import('./en_colab.mjs'), import('./equipo_local.mjs')]);
    const ocupado = colabOcupado();
    const no = motivoNoAplica(ocupado, estadoGpuLocal());
    if (no) { console.error(no); return NO_APLICA; }
    console.error(`[permiso] Colab ocupado${ocupado.dueno ? ` con «${ocupado.dueno}»` : ''}: esta orden corre en la gráfica dedicada.`);
    return ejecutarConPermiso({ motivo: 'Permiso permanente del dueño: Colab está ocupado', orden, confirmadoEnChat: true }, { entorno: entornoVozLocal() });
  };
  (flags.includes('--colab-ocupado') ? porColabOcupado() : ejecutarConPermiso({ motivo, orden, confirmadoEnChat: flags.includes('--confirmado-en-chat') }))
    .then((codigo) => { process.exitCode = codigo; })
    .catch((e) => { console.error(e.message); process.exitCode = 1; });
}
