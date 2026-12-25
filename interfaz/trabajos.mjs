// Trabajos que se lanzan desde la interfaz. Lista cerrada: el navegador solo elige una clave, nunca una orden.
// Lo pesado ya va a Colab por sí mismo (scripts/en_colab.mjs); aquí solo se muestra su avance.
import { spawn } from 'node:child_process';
import path from 'node:path';
import readline from 'node:readline';

const MAX_LINEAS = 600;
const ANSI = /\u001b\[[0-9;?]*[A-Za-z]/g;

export const TRABAJOS = {
  terminar: { nombre: 'Terminar el video', orden: (id) => [process.execPath, [path.join('scripts', 'cerrar_video.mjs'), `--proyecto=${id}`]] },
};

const error = (mensaje, codigoHttp) => Object.assign(new Error(mensaje), { codigoHttp });

export function crearTrabajos({ raiz, alTerminar = () => {} }) {
  const oyentes = new Set();
  let actual = null; // último trabajo, en marcha o terminado
  let proceso = null;
  let relojes = [];

  const emitir = (evento, datos) => { for (const o of oyentes) o(evento, datos); };
  const resumen = () => actual && { ...actual, lineas: undefined };
  const enMarcha = () => actual?.estado === 'en_marcha';

  function anotar(trabajo, texto) {
    const limpio = texto.replace(ANSI, '').trimEnd();
    if (!limpio) return;
    trabajo.lineas.push(limpio);
    if (trabajo.lineas.length > MAX_LINEAS) trabajo.lineas.shift();
    emitir('linea', limpio);
  }

  /** Avisa al grupo completo: el script puede tener procesos hijos (envío a Colab, FFmpeg). */
  function senal(nombre) {
    if (!proceso?.pid) return;
    try { if (process.platform === 'win32') proceso.kill(nombre); else process.kill(-proceso.pid, nombre); } catch { /* ya terminó */ }
  }

  function lanzar(clave, id = null) {
    const t = Object.hasOwn(TRABAJOS, clave) ? TRABAJOS[clave] : null;
    if (!t) throw error('Ese trabajo no existe.', 400);
    if (!id) throw error('Falta el proyecto.', 400);
    if (enMarcha()) throw error(`Ya hay un trabajo en marcha: ${actual.nombre}. Espera a que termine o detenlo.`, 409);
    const [orden, args] = t.orden(id);
    const este = { n: Date.now(), clave, nombre: t.nombre, proyecto: id, estado: 'en_marcha', inicio: Date.now(), fin: null, codigo: null, lineas: [] };
    actual = este;
    proceso = spawn(orden, args, { cwd: raiz, stdio: ['ignore', 'pipe', 'pipe'], detached: process.platform !== 'win32', windowsHide: true });
    emitir('trabajo', resumen());
    for (const flujo of [proceso.stdout, proceso.stderr]) readline.createInterface({ input: flujo, crlfDelay: Infinity }).on('line', (l) => anotar(este, l));
    const terminar = (codigo) => {
      if (este.estado !== 'en_marcha') return;
      relojes.forEach(clearTimeout);
      relojes = [];
      Object.assign(este, { estado: este.deteniendo ? 'detenido' : codigo === 0 ? 'bien' : 'fallo', fin: Date.now(), codigo });
      proceso = null;
      alTerminar(este);
      emitir('trabajo', resumen());
    };
    proceso.on('error', (e) => { anotar(este, `No se pudo iniciar: ${e.message}`); terminar(-1); });
    proceso.on('close', terminar);
    return resumen();
  }

  function detener() {
    if (!enMarcha() || actual.deteniendo) return;
    actual.deteniendo = true;
    emitir('trabajo', resumen());
    senal('SIGINT'); // en_colab.mjs y cerrar_video.mjs lo usan para cortar también el trabajo remoto
    relojes = [setTimeout(() => senal('SIGTERM'), 10000), setTimeout(() => senal('SIGKILL'), 20000)];
  }

  return {
    lanzar, detener, enMarcha,
    actual: () => actual && { ...actual },
    escuchar(o) { oyentes.add(o); return () => oyentes.delete(o); },
  };
}
