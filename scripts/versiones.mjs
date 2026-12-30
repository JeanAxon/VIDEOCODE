// Versiones de un video: una copia con otro nombre (<id>_v2, <id>_v3…) para corregirla sin tocar la anterior.
//
//   npm run version:nueva -- --proyecto=<id> [--nota="qué corregir"]
//
// Lleva guion, escenas, piezas y la voz ya grabada; no lleva el MP4, las revisiones, las capturas ni la predicción, que son del
// video anterior. Queda «En producción» (la copia de una prueba sigue siendo prueba). La ficha es proyectos/<id>/version.json.
//
// Arriba solo carga módulos de Node y registro_canal.mjs, que tampoco usa otros: lo carga el guardián en cada acción.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cambiarRegistro } from './registro_canal.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FICHA = 'version.json';
const leer = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const escribir = (f, x) => fs.writeFileSync(f, `${JSON.stringify(x, null, 2)}\n`);

/** { de, numero, nota, creada }, o null si no se creó como versión de otro. */
export const leerVersion = (id, raiz = RAIZ) => (id ? leer(path.join(raiz, 'proyectos', id, FICHA)) : null);

/** El video y todos aquellos de los que viene, del más nuevo al más antiguo. */
export function linaje(id, raiz = RAIZ) {
  const l = [id];
  for (let v = leerVersion(id, raiz); v?.de && !l.includes(v.de); v = leerVersion(v.de, raiz)) l.push(v.de);
  return l;
}

/** «pollo_v2» → { base: 'pollo', numero: 2 }; sin número, o con «_original», es la 1. */
export function partirId(id) {
  const m = /^(.+)_v(\d+)$/.exec(id);
  return m ? { base: m[1], numero: Number(m[2]) } : { base: id.replace(/_original$/, ''), numero: 1 };
}

/** ¿Sigue tal como se copió? Mientras nadie cambie nada, lo que toca es pedir las correcciones. El estado que se escribe solo no cuenta. */
export function sinCorregir(id, raiz = RAIZ) {
  const desde = Date.parse(leerVersion(id, raiz)?.creada);
  if (!desde) return false;
  const cambio = (dir) => fs.readdirSync(dir, { withFileTypes: true }).some((e) => {
    if (/^(PIZARRON\.md|\.reparto\.json.*|version\.json|prueba\.json|\.snapshots|rendimiento)$/.test(e.name)) return false;
    const f = path.join(dir, e.name);
    return e.isDirectory() ? cambio(f) : fs.statSync(f).mtimeMs > desde;
  });
  return !cambio(path.join(raiz, 'proyectos', id));
}

// Del proyecto no se copia lo que cuenta la vida del video anterior: resultados, predicción, respaldos y estado.
const NO_PROYECTO = new Set(['.snapshots', 'rendimiento', 'rasgos.json', 'prediccion.json', 'receta_gancho.json', 'prueba.json', 'PIZARRON.md', FICHA]);
// De la salida, solo lo que evita repetir trabajo caro: voz, muestras y piezas juzgadas. El video y sus revisiones se hacen de nuevo.
const SI_SALIDA = ['audio_tiempos.json', 'qa_guion_audio.json', 'diagnostico_voz.json', 'auditoria_audio.json', 'cache_audio', 'mezcla.wav', 'mezcla_base.wav', 'mezcla_efectos.json', 'efectos_mezcla.json', 'muestras', 'piezas'];
const ES_TEXTO = /\.(m?js|json|md|html|css|txt|py|svg)$/i;

const huella = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 24); // la misma que guardian_reparto.mjs

/**
 * Cambia el nombre interno dentro de los textos copiados; «pollo» no toca «pollo_naranja». Si es una palabra corriente, solo donde
 * seguro que es el nombre (rutas, órdenes e identificadores): el guion también puede decir «pollo».
 */
function renombrar(dir, de, a) {
  const re = de.includes('_') ? new RegExp(`(?<![\\w-])${de}(?![\\w-])`, 'g')
    : new RegExp(`(?<=proyectos/|salida/|--proyecto=|["'\`]?\\b(?:id|proyecto)["'\`]?\\s*[:=]\\s*["'\`])${de}(?![\\w-])(?=["'\`/.\\s)]|$)`, 'g');
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) renombrar(f, de, a);
    else if (e.isFile() && ES_TEXTO.test(e.name)) {
      const t = fs.readFileSync(f, 'utf8');
      const n = t.replace(re, a);
      if (n !== t) fs.writeFileSync(f, n);
    }
  }
}

/** Crea la versión siguiente y devuelve su id. Si algo falla, no queda nada a medias. */
export function crearVersion(id, { nota = '', raiz = RAIZ } = {}) {
  if (!/^[A-Za-z0-9][\w-]*$/.test(id || '')) throw new Error('Indica --proyecto=<id>.');
  const proyectos = path.join(raiz, 'proyectos');
  const salidas = path.join(raiz, 'salida');
  const origen = path.join(proyectos, id);
  if (!fs.existsSync(origen)) throw new Error(`No existe el video «${id}».`);
  if (!['guion.json', 'proyecto.json', 'directo.json'].some((f) => fs.existsSync(path.join(origen, f)))) throw new Error('Todavía no hay nada hecho de lo que sacar otra versión.');

  const { base } = partirId(id);
  // También cuentan las de la papelera: así, al recuperar una, no choca con otra del mismo número.
  const usados = [proyectos, salidas, path.join(salidas, '_papelera')].flatMap((d) => (fs.existsSync(d) ? fs.readdirSync(d) : [])).map((n) => n.replace(/^\d+__/, '')).map(partirId).filter((x) => x.base === base).map((x) => x.numero);
  const numero = Math.max(1, ...usados) + 1;
  const nuevo = `${base}_v${numero}`;
  const destino = path.join(proyectos, nuevo);
  const destinoSalida = path.join(salidas, nuevo);
  const tmpProyecto = path.join(proyectos, `.version_${process.pid}_${nuevo}`); // con punto delante: nadie lo toma por un video
  const tmpSalida = path.join(salidas, `.version_${process.pid}_${nuevo}`);
  const puestos = [];
  try {
    fs.cpSync(origen, tmpProyecto, { recursive: true, preserveTimestamps: true, verbatimSymlinks: true, filter: (f) => { const r = path.relative(origen, f); return !NO_PROYECTO.has(r) && !r.endsWith('.lock'); } });
    fs.mkdirSync(tmpSalida, { recursive: true });
    for (const f of SI_SALIDA) if (fs.existsSync(path.join(salidas, id, f))) fs.cpSync(path.join(salidas, id, f), path.join(tmpSalida, f), { recursive: true, preserveTimestamps: true });

    const rutaReparto = path.join(tmpProyecto, '.reparto.json');
    const iguales = Object.entries(leer(rutaReparto)?.archivos || {}).filter(([f, a]) => fs.existsSync(path.join(tmpProyecto, f)) && huella(path.join(tmpProyecto, f)) === a.huella).map(([f]) => f);
    renombrar(tmpProyecto, id, nuevo);
    renombrar(tmpSalida, id, nuevo);
    // Quién hizo cada archivo sigue siendo cierto: solo cambió el nombre interno.
    if (iguales.length) {
      const r = leer(rutaReparto);
      for (const f of iguales) r.archivos[f].huella = huella(path.join(tmpProyecto, f));
      escribir(rutaReparto, r);
    }

    const prueba = leer(path.join(origen, 'prueba.json'));
    const sigueDePrueba = Boolean(prueba) && !prueba.oficial;
    const creada = new Date().toISOString();
    if (sigueDePrueba) escribir(path.join(tmpProyecto, 'prueba.json'), { version: 'prueba/1', idea: prueba.idea || '', creada });
    escribir(path.join(tmpProyecto, FICHA), { version: 'version/1', de: id, numero, nota: String(nota).trim(), creada });

    fs.renameSync(tmpSalida, destinoSalida);
    puestos.push(destinoSalida);
    fs.renameSync(tmpProyecto, destino);
    puestos.push(destino);
    if (!sigueDePrueba) cambiarRegistro(raiz, (r) => { r.empezados[nuevo] = creada; r.movidos[nuevo] = creada; });
  } catch (e) {
    for (const d of [tmpProyecto, tmpSalida, ...puestos]) fs.rmSync(d, { recursive: true, force: true });
    throw e;
  }
  return nuevo;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const op = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=') || true]; }));
    const nuevo = crearVersion(typeof op.proyecto === 'string' ? op.proyecto : '', { nota: typeof op.nota === 'string' ? op.nota : '' });
    // sin await: pizarron.mjs importa este archivo y, esperándolo aquí, no terminaría ninguno de los dos
    import('./pizarron.mjs').then(({ actualizarPizarron }) => actualizarPizarron(nuevo, { silencioso: true })).catch(() => { /* informativo */ });
    console.log(`[version] «${nuevo}» lista; «${op.proyecto}» no cambió. Empieza por su pizarrón, corrige solo lo pedido y vuelve a hacer el video.`);
  } catch (e) { console.error(`[version] ${e.message}`); process.exitCode = 1; }
}
