// Miniaturas JPEG pequeñas guardadas en salida/_miniaturas/. Se crean de una en una, con un solo hilo y prioridad baja:
// abrir la biblioteca nunca debe cargar la PC del dueño.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const LIMITE_MS = 20000;

export function crearMiniaturas({ raiz }) {
  const carpeta = path.join(raiz, 'salida', '_miniaturas');
  const pendientes = new Map();
  const cola = []; // lo último pedido va primero: es lo que el dueño tiene delante
  let ocupada = false;

  async function avanzar() {
    if (ocupada) return;
    ocupada = true;
    while (cola.length) await cola.pop()();
    ocupada = false;
  }

  const crear = (origen, destino, ancho) => new Promise((resolver) => {
    fs.mkdirSync(carpeta, { recursive: true });
    const esVideo = /\.mp4$/i.test(origen);
    const tmp = `${destino}.${process.pid}.jpg`;
    const args = ['-y', '-hide_banner', '-loglevel', 'error', '-threads', '1', ...(esVideo ? ['-ss', '1.2'] : []), '-i', origen,
      '-frames:v', '1', '-vf', `scale='min(${ancho},iw)':-2`, '-q:v', '4', '-threads', '1', tmp];
    const [orden, params] = process.platform === 'win32' ? ['ffmpeg', args] : ['nice', ['-n', '15', 'ffmpeg', ...args]];
    const p = spawn(orden, params, { stdio: 'ignore', windowsHide: true });
    const reloj = setTimeout(() => p.kill('SIGKILL'), LIMITE_MS);
    p.on('error', () => { clearTimeout(reloj); resolver(null); });
    p.on('close', (codigo) => {
      clearTimeout(reloj);
      if (codigo !== 0 || !fs.existsSync(tmp)) { fs.rmSync(tmp, { force: true }); resolver(null); return; }
      fs.renameSync(tmp, destino);
      resolver(destino);
    });
  });

  /** Ruta del JPEG listo para enviar, o null si no se pudo crear. */
  return async function miniatura(origen, ancho = 320) {
    const { mtimeMs } = await fs.promises.stat(origen);
    const huella = crypto.createHash('sha1').update(`${path.relative(raiz, origen)}|${mtimeMs}|${ancho}`).digest('hex').slice(0, 20);
    const destino = path.join(carpeta, `${huella}.jpg`);
    if (fs.existsSync(destino)) return destino;
    if (!pendientes.has(destino)) {
      pendientes.set(destino, new Promise((bien) => {
        cola.push(async () => { const lista = await crear(origen, destino, ancho); pendientes.delete(destino); bien(lista); });
      }));
      avanzar();
    }
    return pendientes.get(destino);
  };
}
