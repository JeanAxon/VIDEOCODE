// Lo que decide el dueño sobre cada video: publicado, archivado, empezado, su sitio en la cola y con día para publicarse.
// `movidos` es la última vez que lo cambió de sección o lo puso en la cola a mano.
// Un solo archivo (reglas/cola.json) para la interfaz, la cola, el lazo, Telegram y los agentes: nadie guarda esto aparte.
// Solo usa módulos de Node: lo cargan tanto la cola como el lazo.
import fs from 'node:fs';
import path from 'node:path';

/** Se publicó, pero nadie recuerda el día. */
export const SIN_DIA = 'no-se-sabe';
const VACIO = { version: 'cola/3', orden: [], fuera: {}, publicados: {}, archivados: {}, fechas: {}, empezados: {}, movidos: {} };
const ruta = (raiz) => path.join(raiz, 'reglas', 'cola.json');

export function leerRegistro(raiz) {
  let texto;
  try { texto = fs.readFileSync(ruta(raiz), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return structuredClone(VACIO); throw e; }
  // Si no se entiende, no se sigue: escribir encima borraría las decisiones anteriores.
  try {
    // Antes había dos listas (primeros y porProducir): ahora hay una sola cola, `orden`; `fuera` es lo que se quitó de ella.
    const { primeros = [], porProducir = [], ...r } = JSON.parse(texto);
    return { ...structuredClone(VACIO), ...r, orden: [...new Set([...(r.orden || []), ...primeros, ...porProducir])], version: VACIO.version };
  } catch { throw new Error('No se pudo leer lo guardado en reglas/cola.json. No se cambió nada.'); }
}

/** Lee, aplica `cambiar(registro)` y guarda de una vez. */
export function cambiarRegistro(raiz, cambiar) {
  const r = leerRegistro(raiz);
  cambiar(r);
  const tmp = `${ruta(raiz)}.tmp_${process.pid}`;
  fs.mkdirSync(path.dirname(tmp), { recursive: true });
  fs.writeFileSync(tmp, `${JSON.stringify(r, null, 2)}\n`);
  fs.renameSync(tmp, ruta(raiz));
  return r;
}

export const esDia = (f) => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f) && !Number.isNaN(Date.parse(f)) && new Date(f).toISOString().startsWith(f);
export const hoyTexto = () => new Date().toLocaleDateString('sv');

/** Deja un video como publicado y lo saca de todo lo pendiente. */
export function ponerPublicado(r, id, dia) {
  if (dia !== SIN_DIA && !esDia(dia)) throw new Error('La fecha va como AAAA-MM-DD.');
  if (dia !== SIN_DIA && dia > hoyTexto()) throw new Error('Esa fecha todavía no ha llegado: anótalo cuando esté publicado.');
  r.publicados[id] = dia;
  r.orden = r.orden.filter((x) => x !== id);
  for (const campo of ['fuera', 'archivados', 'fechas', 'empezados']) delete r[campo][id];
}

/** Archivado sin haberse publicado: no se termina, no se mide y no ocupa sitio en el plan. */
export const apartado = (r, id) => r.archivados[id] === true && !r.publicados[id];
