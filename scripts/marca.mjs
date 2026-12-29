// Marca del dueño (su cara o su nombre, nunca juntos) en los videos, puesta por el propio motor: sin agentes y sin tokens.
//
//   npm run marca -- --proyecto=<id>                 cómo la lleva ese video
//   npm run marca -- --proyecto=<id> --modo=<modo>   lo elige el dueño: objetos | agua | ambas | ninguna
//
// objetos (lo normal): tallada o pintada en uno o dos objetos 3D de la escena; los busca motor/marcaEnObjetos.js.
// agua: marca de agua pequeña y transparente arriba, lejos de los subtítulos. Solo si el dueño la elige.
// Ajustes en reglas/marca/marca.json; las imágenes las rehace herramientas/hacer_marca.py.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MODOS_MARCA = ['objetos', 'agua', 'ambas', 'ninguna'];
const leer = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
const rutaPropia = (id, raiz) => path.join(raiz, 'proyectos', id, 'marca.json');
const ajustes = (raiz) => leer(path.join(raiz, 'reglas', 'marca', 'marca.json')) || { modo: 'ninguna' };

/** Cómo lleva la marca ese video. */
export function modoMarca(id, raiz = RAIZ) {
  const modo = (id && leer(rutaPropia(id, raiz))?.modo) || ajustes(raiz).modo;
  if (!MODOS_MARCA.includes(modo)) throw new Error(`[marca] Modo «${modo}» desconocido: ${MODOS_MARCA.join(', ')}.`);
  return modo;
}
export const enObjetos = (id, raiz = RAIZ) => ['objetos', 'ambas'].includes(modoMarca(id, raiz));
export const enAgua = (id, raiz = RAIZ) => ['agua', 'ambas'].includes(modoMarca(id, raiz));
/** Unos videos empiezan por la cara y otros por el nombre: siempre lo mismo para el mismo video. */
export const queToca = (id) => (crypto.createHash('sha256').update(String(id)).digest()[0] % 2 ? 'cara' : 'nombre');
export const opcionesObjetos = (id) => ({ empieza: queToca(id) });

const escapar = (ruta) => ruta.replace(/\\/g, '/').replace(/([\\':,;[\]])/g, '\\\\\\$1');

/** Añade la marca de agua a un filtro `-vf` cuya salida mide 1080×1920. Si el dueño no la eligió, devuelve el mismo filtro. */
export function conMarca(filtro, id, { raiz = RAIZ } = {}) {
  if (!enAgua(id, raiz)) return filtro;
  const a = ajustes(raiz); const imagen = path.join(raiz, 'reglas', 'marca', `agua_${queToca(id)}.png`);
  if (!fs.existsSync(imagen)) throw new Error(`[marca] Falta ${path.basename(imagen)}: rehazla con herramientas/hacer_marca.py.`);
  return `[in]${filtro}[vc_video];movie=${escapar(imagen)},format=rgba,colorchannelmixer=aa=${a.opacidadAgua},scale=out_color_matrix=bt709:out_range=tv,format=yuva420p[vc_marca];`
    + `[vc_video][vc_marca]overlay=(W-w)/2:${a.arribaAguaPx}:format=yuv420,format=yuv420p[out]`;
}

/** Cambia si cambia la marca: lo ya dibujado con otra no se reutiliza. `elegidos`: dónde la puso motor/marcaEnObjetos.js. */
export function huellaMarca(id, elegidos = [], raiz = RAIZ) {
  const modo = modoMarca(id, raiz); if (modo === 'ninguna') return '';
  const h = crypto.createHash('sha256').update(JSON.stringify([modo, ajustes(raiz), elegidos])); const dir = path.join(raiz, 'reglas', 'marca');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.png')).sort()) h.update(f).update(fs.readFileSync(path.join(dir, f)));
  return h.digest('hex').slice(0, 20);
}

/** Frase para quien entrega el video. */
export function contarMarca(id, elegidos, raiz = RAIZ) {
  const donde = !enObjetos(id, raiz) ? [] : elegidos?.length ? [elegidos.map((e) => `${e.forma} ${e.tinta === 'oscura' ? 'tallado' : 'pintado'} en un objeto${e.objeto ? ` («${e.objeto}»)` : ''}, a la vista hacia ${e.seVe.slice(0, 4).join(', ')} s`).join(' y ')] : ['ningún objeto 3D tiene una superficie lisa y visible donde estamparla: díselo al dueño'];
  if (enAgua(id, raiz)) donde.push('marca de agua arriba');
  return `[marca] ${donde.join(' · ') || 'este video no la lleva'}`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const op = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
  const id = op.proyecto;
  if (!id || !/^[\w-]+$/.test(id) || !fs.existsSync(path.join(RAIZ, 'proyectos', id))) { console.error('Uso: npm run marca -- --proyecto=<id> [--modo=objetos|agua|ambas|ninguna]'); process.exit(1); }
  if (op.modo !== undefined) {
    if (!MODOS_MARCA.includes(op.modo)) { console.error(`Modo desconocido. Usa ${MODOS_MARCA.join(', ')}.`); process.exit(1); }
    fs.writeFileSync(rutaPropia(id, RAIZ), `${JSON.stringify({ modo: op.modo }, null, 2)}\n`);
  }
  console.log(`[marca] ${id}: ${modoMarca(id)}`);
}
