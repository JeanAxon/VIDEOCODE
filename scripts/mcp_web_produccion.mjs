// Producción de un video pedida desde un chat web (la usa mcp_web.mjs).
// Lanza la misma orden que el dueño (npm run chat:producir, o npm run auto en automático) aparte de la conexión: si se cierra el MCP, el video sigue y
// apaga Colab al acabar. La salida queda en proyectos/<id>/chat/produccion.log y de ahí se lee en qué parada está.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';

const leerJson = (archivo) => { try { return JSON.parse(fs.readFileSync(archivo, 'utf8')); } catch { return null; } };

/** Arranca la producción y devuelve su número de proceso. Con Colab ocupado espera turno: nunca pasa a la PC del dueño. */
function lanzarProduccion(id, opciones, registro, automatico) {
  const salida = fs.openSync(registro, 'w');
  try {
    const hijo = spawn(process.execPath, [path.join('scripts', 'modo_chat.mjs'), ...(automatico ? ['auto', '--desde-chat-web'] : ['producir']), `--proyecto=${id}`, ...opciones], {
      cwd: RAIZ_REPO, detached: true, stdio: ['ignore', salida, salida], env: { ...process.env, VIDEOCODE_ESPERAR_COLA: '1' },
    });
    hijo.on('error', () => {}); // sin proceso, la situación pasa sola a «fallo»
    hijo.unref();
    return hijo.pid ?? 0;
  } finally {
    fs.closeSync(salida);
  }
}

/** ¿Sigue vivo? Comprueba que sea esa producción y no otro programa que heredó el número. */
function sigueViva(pid, id) {
  try {
    const orden = fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8').split('\0');
    return orden.some((x) => x.endsWith('modo_chat.mjs')) && orden.includes(`--proyecto=${id}`);
  } catch {
    return false;
  }
}

export function crearProduccion({ id, r, automatico = false, lanzar = lanzarProduccion, viva = sigueViva }) {
  const registro = path.join(r.chat, 'produccion.log');
  const ficha = path.join(r.chat, 'produccion.json');
  const video = path.join(r.salida, `${id}.mp4`);
  const fotogramas = path.join(r.salida, 'ver_beats.png');

  const lineas = () => {
    if (!fs.existsSync(registro)) return null;
    // eslint-disable-next-line no-control-regex
    return fs.readFileSync(registro, 'utf8').replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean);
  };

  /** en_marcha, corregir, guion, fotogramas, terminado, fallo o null si no se ha empezado. */
  const situacion = () => {
    const dicho = lineas();
    if (!dicho) return { paso: null };
    const { pid = 0, inicio = Date.now() } = leerJson(ficha) || {};
    const ultima = dicho.at(-1) || 'arrancando';
    if (viva(pid, id)) return { paso: 'en_marcha', minutos: Math.round((Date.now() - inicio) / 60000), detalle: ultima.slice(0, 200) };
    const hay = (patron) => dicho.some((l) => patron.test(l));
    if (fs.existsSync(r.corregir)) return { paso: 'corregir' };
    if (hay(/^\[chat\] Video terminado:/) && fs.existsSync(video)) return { paso: 'terminado' };
    if (hay(/^\[chat\] Fotogramas listos/) && fs.existsSync(fotogramas)) return { paso: 'fotogramas' };
    if (hay(/^\[chat\] Revisa el guion completo/)) return { paso: 'guion' };
    return { paso: 'fallo', detalle: dicho.slice(-6).join('\n').slice(-900) || 'se interrumpió sin decir el motivo' };
  };

  return {
    video,
    fotogramas,
    situacion,
    empezar(opciones) {
      const pid = lanzar(id, opciones, registro, automatico);
      fs.writeFileSync(ficha, `${JSON.stringify({ pid, inicio: Date.now(), opciones })}\n`);
    },
    /** El contenido cambió: lo que diga la producción anterior ya no vale. */
    olvidar() {
      fs.rmSync(registro, { force: true });
      fs.rmSync(ficha, { force: true });
    },
  };
}
