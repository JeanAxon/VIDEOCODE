// La ventana de permiso del dueño. Es igual para todos los programas de agentes (Claude Code, Gemini, Antigravity, OpenCode…):
// la abre la propia orden en la pantalla del dueño, así que ningún agente puede responderla desde su chat.
//
//   npm run permiso:local -- --motivo="<por qué no sirve Colab y cuánto cargará la PC>" -- <orden>
//
// Si el dueño pulsa «Permitir», la orden corre en su PC con prioridad baja. El permiso es de ESE proceso y de los que él lance:
// muere con la orden y no sirve para otra. Sin respuesta en 2 minutos, sin pantalla o al cerrar la ventana, es un no.
// El candado del navegador (candado_navegador.mjs) busca el mismo permiso subiendo por los procesos padre.
// Solo usa módulos de Node: lo carga el guardián en cada acción.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ZENITY = '/usr/bin/zenity';
const ESPERA_S = 120;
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

/* ------------------------------------------------------------------ ventana */

/** Abre la ventana con zenity y espera. { codigo: 0 si aceptó, texto, falta: no se pudo abrir }. */
export function abrirVentana(argumentos, { esperaS = ESPERA_S } = {}) {
  const correr = `/run/user/${os.userInfo().uid}`;
  const env = { ...process.env, XDG_RUNTIME_DIR: process.env.XDG_RUNTIME_DIR || correr, DBUS_SESSION_BUS_ADDRESS: process.env.DBUS_SESSION_BUS_ADDRESS || `unix:path=${correr}/bus` };
  if (!env.WAYLAND_DISPLAY && !env.DISPLAY && fs.existsSync(`${correr}/wayland-0`)) env.WAYLAND_DISPLAY = 'wayland-0';
  const r = spawnSync(ZENITY, [...argumentos, `--timeout=${esperaS}`], { env, encoding: 'utf8', timeout: (esperaS + 15) * 1000, stdio: ['ignore', 'pipe', 'pipe'] });
  const sinPantalla = /cannot open display|failed to open display/i.test(r.stderr || '');
  return { codigo: r.status, texto: (r.stdout || '').trim(), falta: Boolean(r.error) || sinPantalla || ![0, 1, 5].includes(r.status) };
}

const mostrar = (imagen) => { try { spawn('xdg-open', [imagen], { detached: true, stdio: 'ignore' }).on('error', () => {}).unref(); } catch { /* sin visor */ } };
const SIN_PANTALLA = 'No se pudo abrir la ventana de permiso en la pantalla del dueño (hace falta Linux con escritorio y zenity, fuera de un snap). Sin ventana no hay permiso.';

/** Pregunta de sí o no. true solo si el dueño pulsa el botón de aceptar. */
export function preguntar({ titulo, texto, si = 'Permitir', no = 'No permitir', imagen = null }, ventana = abrirVentana) {
  if (imagen) mostrar(imagen);
  const r = ventana(['--question', '--no-markup', '--default-cancel', '--width=520', '--icon=dialog-warning', `--title=VIDEOCODE · ${titulo}`, `--text=${texto}`, `--ok-label=${si}`, `--cancel-label=${no}`]);
  if (r.falta) throw new Error(`[permiso] ${SIN_PANTALLA}`);
  return r.codigo === 0;
}

/** El dueño elige una opción de una lista. null si no eligió. */
export function elegir({ titulo, texto, opciones, imagen = null }, ventana = abrirVentana) {
  if (imagen) mostrar(imagen);
  const r = ventana(['--list', '--width=520', '--height=360', `--title=VIDEOCODE · ${titulo}`, `--text=${texto}`, '--column=Opción', '--ok-label=Elegir', '--cancel-label=Ninguna', ...opciones]);
  if (r.falta) throw new Error(`[permiso] ${SIN_PANTALLA}`);
  return r.codigo === 0 && opciones.includes(r.texto) ? r.texto : null;
}

export const NO_INSISTAS = 'El dueño no dio permiso. No insistas ni busques otra vía: hazlo en Colab o explícale el problema en el chat.';

/* ------------------------------------------------------------------ una orden en la PC */

/** Pregunta y, si el dueño acepta, ejecuta la orden aquí. Devuelve su código de salida. */
export async function ejecutarConPermiso({ motivo, orden }, { raiz = RAIZ, ventana = abrirVentana } = {}) {
  if (!orden?.length || (motivo || '').trim().length < MOTIVO_MIN) throw new Error('Uso: npm run permiso:local -- --motivo="<por qué no sirve Colab y cuánto cargará la PC>" -- <orden>');
  const texto = `${quienPide()} quiere usar tu PC para un trabajo pesado.\n\nMotivo: ${motivo.trim().slice(0, 400)}\n\nOrden: ${orden.join(' ').slice(0, 400)}\n\nEl permiso vale solo para esta orden. Si no respondes en 2 minutos, no se ejecuta.`;
  if (!preguntar({ titulo: 'usar tu PC', texto }, ventana)) throw new Error(`[permiso] ${NO_INSISTAS}`);
  const retirar = anotar(raiz);
  try {
    try { os.setPriority(10); } catch { /* sigue con la normal */ } // la heredan los hijos: la PC sigue respondiendo
    return await new Promise((listo, fallo) => {
      const hijo = spawn(orden[0], orden.slice(1), { stdio: 'inherit' });
      for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => hijo.kill(s));
      hijo.on('error', fallo);
      hijo.on('exit', (codigo) => listo(codigo ?? 1));
    });
  } finally { retirar(); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const corte = args.indexOf('--');
  const motivo = args.slice(0, corte < 0 ? args.length : corte).find((a) => a.startsWith('--motivo='))?.slice(9);
  ejecutarConPermiso({ motivo, orden: corte < 0 ? [] : args.slice(corte + 1) })
    .then((codigo) => { process.exitCode = codigo; })
    .catch((e) => { console.error(e.message); process.exitCode = 1; });
}
