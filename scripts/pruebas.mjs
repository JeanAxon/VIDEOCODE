// Videos de prueba: se hacen fuera del plan del canal (cupo, predicción, receta, reparto y cola) y nunca se publican como prueba.
// Si al dueño le gusta uno, pasa a oficial y entra en la cola de publicar. La marca es proyectos/<id>/prueba.json.
//
//   npm run prueba -- --proyecto=<id> [--idea="..."]                 lo crea, o marca como prueba uno sin predicción
//   npm run prueba                                                   lista las pruebas
//   npm run prueba -- --proyecto=<id> --oficial --confirmado-en-chat el dueño lo quiere publicar: comprueba el video y lo pasa
//
// Arriba solo carga módulos de Node y registro_canal.mjs, que tampoco usa otros: lo carga el guardián en cada acción.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cambiarRegistro, leerRegistro } from './registro_canal.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ARCHIVO_PRUEBA = 'prueba.json';
const leer = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const ruta = (id, raiz) => path.join(raiz, 'proyectos', id, ARCHIVO_PRUEBA);
const guardar = (id, datos, raiz) => { fs.mkdirSync(path.dirname(ruta(id, raiz)), { recursive: true }); fs.writeFileSync(ruta(id, raiz), `${JSON.stringify(datos, null, 2)}\n`); };

/** 'prueba', 'oficial' (nació como prueba y el dueño la pasó) o null (video normal). */
export function estadoPrueba(id, raiz = RAIZ) {
  const p = id && leer(ruta(id, raiz));
  return p ? (p.oficial ? 'oficial' : 'prueba') : null;
}
export const esPrueba = (id, raiz = RAIZ) => estadoPrueba(id, raiz) === 'prueba';

/** Error si es una prueba: lo que prepara la publicación no trabaja con ella. */
export function exigirOficial(id, raiz = RAIZ) {
  if (esPrueba(id, raiz)) throw new Error(`[prueba] «${id}» es un video de prueba y no se publica. Si al dueño le gusta: npm run prueba -- --proyecto=${id} --oficial --confirmado-en-chat`);
}

export function marcarPrueba(id, { idea = '', motivo, raiz = RAIZ } = {}) {
  if (!/^[A-Za-z0-9][\w-]*$/.test(id || '')) throw new Error('Indica --proyecto=<id>, con letras, números y guiones bajos.');
  const dir = path.join(raiz, 'proyectos', id);
  if (estadoPrueba(id, raiz) === 'oficial') throw new Error(`«${id}» ya es oficial: para probar otra versión usa otro nombre.`);
  const prediccion = leer(path.join(dir, 'prediccion.json'));
  if ((prediccion && !prediccion.retirado) || leer(path.join(raiz, 'reglas', 'cola.json'))?.publicados?.[id]) throw new Error(`«${id}» es un video oficial: no se convierte en prueba. Usa otro nombre.`);
  if (esPrueba(id, raiz)) return;
  guardar(id, { version: 'prueba/1', idea, ...(motivo && { motivo }), creada: new Date().toISOString() }, raiz);
  if (leerRegistro(raiz).orden.includes(id)) cambiarRegistro(raiz, (r) => { r.orden = r.orden.filter((x) => x !== id); }); // sale de la cola; se puede volver a poner
}

/* El dueño pasa videos a «De prueba» y los devuelve desde la interfaz. `antes` guarda lo que eran: si el video no ha cambiado,
   al volver recuperan su estado. Si cambió, siguen el camino de cualquier prueba (pasarAOficial). */
export const leerPrueba = (id, raiz = RAIZ) => leer(ruta(id, raiz));
export const vuelveIgual = (id, videoMs, raiz = RAIZ) => { const p = leerPrueba(id, raiz); return Boolean(p?.antes) && !p.oficial && p.antes.videoMs === videoMs; };
/** Deja la marca como estaba (null: sin marca). */
export function reponerPrueba(id, marca, raiz = RAIZ) { if (marca) guardar(id, marca, raiz); else fs.rmSync(ruta(id, raiz), { force: true }); }

export function apartarComoPrueba(id, { videoMs, raiz = RAIZ }) {
  if (esPrueba(id, raiz)) return;
  const { oficial = null, ...p } = leerPrueba(id, raiz) || { version: 'prueba/1', idea: '', creada: new Date().toISOString() };
  guardar(id, { ...p, antes: { videoMs, oficial } }, raiz);
}

/** true si el video volvió a ser lo que era. */
export function deshacerPrueba(id, { videoMs, raiz = RAIZ }) {
  if (!vuelveIgual(id, videoMs, raiz)) return false;
  const { antes, ...p } = leerPrueba(id, raiz);
  reponerPrueba(id, antes.oficial ? { ...p, oficial: antes.oficial } : null, raiz);
  return true;
}

/** Qué le falta a una prueba para publicarse. Vacío si está lista. `conGraves`: el dueño vio esos avisos y los aceptó. */
export async function faltasOficial(id, { conGraves = false, raiz = RAIZ } = {}) {
  if (!esPrueba(id, raiz)) return [`«${id}» no es un video de prueba.`];
  const salida = path.join(raiz, 'salida', id);
  if (!fs.existsSync(path.join(salida, `${id}.mp4`))) return ['Todavía no hay video.'];
  if (fs.existsSync(path.join(raiz, 'proyectos', id, 'motor', 'escenas.js'))) {
    const { motivoFreno, videoAlDia } = await import('./directo_graves.mjs');
    const freno = motivoFreno(id, { aceptados: conGraves, raiz });
    if (freno) return [freno];
    return videoAlDia(id, raiz) ? [] : ['El video es de una versión anterior: repite --paso=video.'];
  }
  const cierre = leer(path.join(salida, 'cierre.json'));
  return cierre?.fase === 'terminado' ? [] : [`No ha pasado todos los controles: npm run cerrar -- --proyecto=${id}`];
}

export async function pasarAOficial(id, opciones = {}) {
  const { raiz = RAIZ } = opciones;
  const faltas = await faltasOficial(id, opciones);
  if (faltas.length) throw new Error(`«${id}» aún no puede ser oficial.\n${faltas.join('\n')}`);
  const { antes, ...p } = leerPrueba(id, raiz);
  guardar(id, { ...p, oficial: new Date().toISOString() }, raiz);
  if (leerRegistro(raiz).empezados[id]) cambiarRegistro(raiz, (r) => { delete r.empezados[id]; }); // ya no está en producción
}

export function listarPruebas(raiz = RAIZ) {
  const dir = path.join(raiz, 'proyectos');
  return (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((id) => esPrueba(id, raiz))
    .map((id) => ({ id, idea: leer(ruta(id, raiz)).idea || '', conVideo: fs.existsSync(path.join(raiz, 'salida', id, `${id}.mp4`)) }));
}

async function principal() {
  const op = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=') || true]; }));
  if (!op.proyecto) {
    const l = listarPruebas();
    console.log(l.length ? l.map((p) => `${p.id}${p.idea ? ` — ${p.idea}` : ''} · ${p.conVideo ? 'con video' : 'sin video todavía'}`).join('\n') : 'No hay videos de prueba.');
    return;
  }
  const id = String(op.proyecto);
  if (op.oficial) {
    if (!op['confirmado-en-chat']) throw new Error('Solo el dueño pasa una prueba a oficial: cuando lo diga en el chat, añade --confirmado-en-chat.');
    await pasarAOficial(id, { conGraves: Boolean(op['con-graves']) });
    console.log(`[prueba] «${id}» ya es oficial y está en la cola de publicar (npm run cola). No ocupa sitio en el lote: se mide igual, sin predicción.`);
  } else {
    marcarPrueba(id, { idea: typeof op.idea === 'string' ? op.idea : '' });
    console.log(`[prueba] «${id}» es un video de prueba: sin cupo, predicción, receta ni reparto, y fuera de la cola.`);
  }
  const { actualizarPizarron } = await import('./pizarron.mjs');
  try { actualizarPizarron(id, { silencioso: true }); } catch { /* aún sin contenido */ }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => { console.error(`[prueba] ${e.message.replace(/^\[prueba\] /, '')}`); process.exitCode = 1; });
}
