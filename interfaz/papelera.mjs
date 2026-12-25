// Eliminar proyectos sin perderlos: pasan a salida/_papelera/<fecha>__<id>/ y desde ahí se recuperan o se borran del todo.
import fs from 'node:fs';
import path from 'node:path';
import { leerJsonOpcional } from '../scripts/nucleo_proyectos.mjs';

const fsp = fs.promises;
const VIGENCIA_MS = 10 * 60000;
const error = (mensaje, codigoHttp = 400) => Object.assign(new Error(mensaje), { codigoHttp });

/** Peso de una carpeta en bytes, sin seguir enlaces simbólicos. */
async function pesar(dir) {
  let total = 0;
  let entradas;
  try { entradas = await fsp.readdir(dir, { withFileTypes: true }); } catch { return 0; }
  for (const e of entradas) {
    const ruta = path.join(dir, e.name);
    if (e.isDirectory()) total += await pesar(ruta);
    else if (e.isFile()) try { total += (await fsp.stat(ruta)).size; } catch { /* se borró mientras tanto */ }
  }
  return total;
}

export function crearPapelera({ raiz }) {
  const dirProyectos = path.join(raiz, 'proyectos');
  const dirSalida = path.join(raiz, 'salida');
  const dirPapelera = path.join(dirSalida, '_papelera');
  const pesos = new Map(); // id → { t, bytes }

  async function peso(id) {
    const previo = pesos.get(id);
    if (previo && Date.now() - previo.t < VIGENCIA_MS) return previo.bytes;
    const bytes = await pesar(path.join(dirProyectos, id)) + await pesar(path.join(dirSalida, id));
    pesos.set(id, { t: Date.now(), bytes });
    return bytes;
  }

  async function espacio(ids) {
    const r = {};
    for (const id of ids) r[id] = await peso(id);
    return r;
  }

  function lista() {
    let claves = [];
    try { claves = fs.readdirSync(dirPapelera); } catch { /* vacía */ }
    return claves.map((clave) => ({ clave, ...leerJsonOpcional(path.join(dirPapelera, clave, 'ficha.json')) })).filter((f) => f.id)
      .sort((a, b) => b.eliminado.localeCompare(a.eliminado));
  }

  /**
   * De los proyectos pedidos, cuáles usa el código de otro video o la librería (los comentarios no cuentan).
   */
  async function enUso(ids) {
    const patrones = ids.map((id) => [id, new RegExp(`['"\`/]${id}['"\`/]`)]);
    const usos = new Map();
    const mirar = async (dir, dueno) => {
      let entradas;
      try { entradas = await fsp.readdir(dir, { withFileTypes: true }); } catch { return; }
      for (const e of entradas) {
        const ruta = path.join(dir, e.name);
        if (e.isDirectory()) {
          if (!/^(node_modules|\.snapshots|archivo)$/.test(e.name)) await mirar(ruta, dueno || (dir === dirProyectos && !e.name.startsWith('_') ? e.name : null));
          continue;
        }
        if (!e.isFile() || !/\.(m?js|html)$/.test(e.name)) continue;
        const texto = await fsp.readFile(ruta, 'utf8');
        for (const [id, re] of patrones) {
          if (usos.has(id) || dueno === id || !texto.includes(id)) continue;
          if (texto.split('\n').some((l) => !/^\s*(\/\/|\*|\/\*|#)/.test(l) && re.test(l))) usos.set(id, dueno);
        }
      }
    };
    await mirar(dirProyectos, null);
    for (const d of [path.join(raiz, 'libreria'), path.join(raiz, 'motor')]) await mirar(d, null);
    return usos;
  }

  /** Lleva proyectos a la papelera. Los que otro necesita se quedan y se explica por qué. */
  async function tirar(videos, tituloDe) {
    const usos = await enUso(videos.map((v) => v.id));
    const quitados = [];
    const bloqueados = [];
    for (const { id, titulo } of videos) {
      if (usos.has(id)) {
        const otro = usos.get(id);
        bloqueados.push({ id, titulo, motivo: otro ? `lo usa «${tituloDe(otro) || otro}»` : 'VIDEOCODE usa sus dibujos' });
        continue;
      }
      const bytes = await peso(id);
      const eliminado = new Date().toISOString();
      const destino = path.join(dirPapelera, `${eliminado.replace(/\D/g, '')}__${id}`);
      const origen = path.join(dirProyectos, id);
      const salida = path.join(dirSalida, id);
      fs.mkdirSync(destino, { recursive: true });
      fs.writeFileSync(path.join(destino, 'ficha.json'), JSON.stringify({ id, titulo, eliminado, bytes }, null, 2));
      try { fs.renameSync(origen, path.join(destino, 'proyecto')); } catch (e) { fs.rmSync(destino, { recursive: true }); throw e; }
      try { if (fs.existsSync(salida)) fs.renameSync(salida, path.join(destino, 'salida')); } catch (e) {
        fs.renameSync(path.join(destino, 'proyecto'), origen);
        fs.rmSync(destino, { recursive: true });
        throw e;
      }
      pesos.delete(id);
      quitados.push(id);
    }
    return { quitados, bloqueados };
  }

  function buscar(clave) {
    const f = lista().find((x) => x.clave === clave);
    if (!f) throw error('Ese video ya no está en la papelera.', 404);
    return f;
  }

  function recuperar(clave) {
    const { id } = buscar(clave);
    const dir = path.join(dirPapelera, clave);
    const origen = path.join(dirProyectos, id);
    const salida = path.join(dirSalida, id);
    const conSalida = fs.existsSync(path.join(dir, 'salida'));
    if (fs.existsSync(origen) || (conSalida && fs.existsSync(salida))) throw error('Ya existe otro video con ese mismo nombre interno. No se cambió nada.', 409);
    fs.renameSync(path.join(dir, 'proyecto'), origen);
    if (conSalida) fs.renameSync(path.join(dir, 'salida'), salida);
    fs.rmSync(dir, { recursive: true });
  }

  /** Borrado definitivo: solo de lo que ya está en la papelera. */
  async function borrar(claves) {
    if (!Array.isArray(claves) || !claves.length) throw error('No hay nada que borrar.');
    for (const f of claves.map(buscar)) await fsp.rm(path.join(dirPapelera, f.clave), { recursive: true });
  }

  return { espacio, lista, tirar, recuperar, borrar };
}
