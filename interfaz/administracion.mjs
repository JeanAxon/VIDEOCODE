// Lo que decide el dueño sobre cada video: archivarlo, ponerlo en la cola, ponerle fecha y marcarlo como publicado.
// Se guarda aparte (salida/_administracion.json): nunca toca los archivos de producción del proyecto.
import fs from 'node:fs';
import path from 'node:path';
import { leerJsonOpcional } from '../scripts/nucleo_proyectos.mjs';

const error = (mensaje) => Object.assign(new Error(mensaje), { codigoHttp: 400 });
const esFecha = (f) => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f) && !Number.isNaN(Date.parse(f));

export function crearAdministracion({ raiz }) {
  const ruta = path.join(raiz, 'salida', '_administracion.json');
  const todos = () => leerJsonOpcional(ruta)?.videos || {};

  const cola = () => leerJsonOpcional(ruta)?.cola || [];

  function escribir(videos, orden) {
    // Si el archivo existe pero no se puede leer, no se pisa: ahí están las decisiones anteriores.
    if (fs.existsSync(ruta) && !leerJsonOpcional(ruta)) throw error('No se pudo leer lo guardado antes. No se cambió nada.');
    const tmp = `${ruta}.${process.pid}`;
    fs.mkdirSync(path.dirname(ruta), { recursive: true });
    fs.writeFileSync(tmp, JSON.stringify({ version: 'administracion/1', cola: orden, videos }, null, 2));
    fs.renameSync(tmp, ruta);
  }

  /** Cambia solo los campos recibidos; una fecha en null se borra. */
  function guardar(id, cambios) {
    const video = { ...todos()[id] };
    let orden = cola();
    for (const campo of ['archivado', 'cola', 'empezar']) if (cambios[campo] !== undefined && typeof cambios[campo] !== 'boolean') throw error('Dato no válido.');
    if (cambios.archivado !== undefined) video.archivado = cambios.archivado;
    for (const campo of ['fecha', 'publicado']) {
      if (cambios[campo] === undefined) continue;
      if (cambios[campo] === null) delete video[campo];
      else if (esFecha(cambios[campo])) video[campo] = cambios[campo];
      else throw error('Esa fecha no es válida.');
    }
    if (cambios.cola) { delete video.archivado; if (!orden.includes(id)) orden = [...orden, id]; }
    // Empezar un video de la cola: está en producción hasta que tenga un video más nuevo que esta fecha.
    if (cambios.empezar) { delete video.archivado; video.empezado = new Date().toISOString(); }
    if (cambios.cola === false || cambios.empezar || cambios.archivado || cambios.publicado) orden = orden.filter((x) => x !== id);
    escribir({ ...todos(), [id]: video }, orden);
    return video;
  }

  /** Mueve un video un puesto en la cola: -1 lo adelanta, 1 lo atrasa. `visibles` son los que se ven en ella. */
  function mover(id, paso, visibles) {
    const orden = cola().filter((x) => visibles.includes(x));
    const i = orden.indexOf(id);
    const j = i + (paso < 0 ? -1 : 1);
    if (i < 0 || j < 0 || j >= orden.length) return;
    [orden[i], orden[j]] = [orden[j], orden[i]];
    escribir(todos(), orden);
  }

  return { todos, cola, guardar, mover };
}
