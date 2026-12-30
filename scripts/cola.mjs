// scripts/cola.mjs — La cola del canal: un solo siguiente paso, para no abrir videos nuevos y olvidar los que ya están (0 tokens).
//
//   npm run cola                                     qué toca ahora, qué publicar, qué terminar y qué medir
//   npm run cola -- --poner=<id>[,<id>] [--puesto=n]  lo añade (al final) o lo cambia de puesto; --primero=<id> es el puesto 1
//   npm run cola -- --quitar=<id>[,<id>]             lo saca de la cola; el video se queda en su sección
//   npm run cola -- --a-pruebas=<id>,<id> --confirmado-en-chat   el dueño los saca del plan para mejorarlos sin prisa
//   npm run cola -- --publicado=<id> [--fecha=AAAA-MM-DD]   ya está en las redes (hoy, si no se dice fecha; «no-se-sabe» si nadie lo recuerda)
//
// Hay UNA cola: esta lista, en este orden, es la que el dueño ve y cambia en la interfaz. Entran solos los videos del lazo (los que tienen predicción) que aún no se han medido y los terminados sin publicar que
// no sean anteriores al lazo. Lo que decide el dueño, aquí o en la interfaz, está en
// reglas/cola.json (scripts/registro_canal.mjs); el resto se calcula.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { leerIdeas, lineaIdea } from './ideas.mjs';
import { RAIZ, actualizarLazo, argumentos, calcularLazo, cupoLazo, diaTexto, fechaMs, leerJson, leerPrediccion, listarProyectos, retirar } from './lazo.mjs';
import { esChat } from './modo_rapido.mjs';
import { estadoPrueba, exigirOficial, marcarPrueba } from './pruebas.mjs';
import { construirPizarron } from './pizarron.mjs';
import { SIN_DIA, apartado, cambiarRegistro, hoyTexto, leerRegistro, ponerPublicado } from './registro_canal.mjs';
import { leerVersion } from './versiones.mjs';

const DIA_MS = 86_400_000;
const LEJOS = 1e15;
const TAREAS = ['medir', 'publicar', 'terminar', 'hacer']; // de más a menos urgente
const DIAS_QUIETO = 3; // sin publicar y sin que nadie lo toque: pasa solo a pruebas

/** Cuántas capturas dejó el dueño que nadie ha leído todavía. */
function capturasSinLeer(id, raiz) {
  const dir = path.join(raiz, 'proyectos', id, 'rendimiento');
  if (!fs.existsSync(dir)) return 0;
  const leidas = new Set((leerJson(path.join(dir, 'datos.json'))?.capturasLeidas || []).map((c) => c.archivo));
  return fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && !leidas.has(f)).length;
}

/**
 * `lista` es la cola, en orden: [{ id, titulo, tarea, espera, ... }], con tarea medir, publicar, terminar o hacer.
 * medir, publicar, terminar y hacer son la misma lista separada por tareas. Lo demás no está en ella: esperar (publicados que aún
 * crecen), quitados (los sacó alguien), fuera, pruebas e ideas. `libres`: videos nuevos que caben.
 */
export function calcularCola(raiz = RAIZ, ahora = Date.now()) {
  const registro = leerRegistro(raiz);
  const { orden, publicados, fechas, empezados } = registro;
  const { config, videos } = calcularLazo(raiz);
  const cola = { publicar: [], terminar: [], hacer: [], quitados: [], medir: [], esperar: [], fuera: [], pruebas: [], ideas: leerIdeas(raiz), libres: cupoLazo(raiz).libres };
  for (const id of listarProyectos(raiz)) {
    if (apartado(registro, id)) continue;
    const empezado = !publicados[id] && Date.parse(empezados[id]) || 0; // el dueño lo puso en producción
    const deExentos = config.exentos.includes(id);
    const oficial = estadoPrueba(id, raiz) === 'oficial' || (Boolean(leerVersion(id, raiz)) && !estadoPrueba(id, raiz)); // nació como prueba o corrige otro video: sin predicción, pero se publica y se mide
    const prueba = estadoPrueba(id, raiz) === 'prueba';
    if (prueba && !empezado) { cola.pruebas.push(id); continue; }
    if (deExentos && !empezado) continue;
    const enLote = Number.isInteger(leerPrediccion(id, raiz)?.lote) && !leerPrediccion(id, raiz).retirado;
    const medida = videos.find((v) => v.id === id);
    const sinLeer = capturasSinLeer(id, raiz);
    if (sinLeer) {
      cola.medir.push({ id, titulo: tituloDe(id, raiz), sinLeer, orden: 0 });
      continue;
    }
    if (medida?.medido) continue; // ya enseñó lo que tenía que enseñar
    if (publicados[id] === SIN_DIA && !medida?.publicadoMs) continue; // publicado sin fecha: no se sabe cuándo medirlo
    const publicadoMs = fechaMs(publicados[id]) ?? medida?.publicadoMs ?? null;
    if (publicadoMs !== null) {
      if (!enLote && !oficial) continue;
      const tocaMs = publicadoMs + config.diaEstable * DIA_MS;
      cola[tocaMs <= ahora ? 'medir' : 'esperar'].push({ id, titulo: tituloDe(id, raiz), publicado: diaTexto(publicadoMs), toca: diaTexto(tocaMs), orden: tocaMs });
      continue;
    }
    let p;
    try { p = construirPizarron(id, { raiz }); } catch { continue; } // carpeta que no es un video
    if (p.situacion === 'ensayo') { cola.fuera.push(id); continue; }
    const video = path.join(raiz, 'salida', id, `${id}.mp4`);
    const conVideo = fs.existsSync(video);
    const ficha = { id, titulo: p.titulo, fecha: fechas[id] || null, conVideo, estacion: p.estacionActiva, falta: p.accion };
    const { conTextos } = p;
    // En producción hasta que haya un video más nuevo; una prueba, hasta que pase a oficial.
    const enMarcha = empezado > 0 && (prueba || !conVideo || fs.statSync(video).mtimeMs <= empezado);
    if (!enMarcha && (p.mp4Listo || oficial) && conVideo) cola.publicar.push({ ...ficha, sinTextos: !conTextos, orden: fechas[id] ? fechaMs(fechas[id]) - LEJOS : fs.statSync(video).mtimeMs + (conTextos ? 0 : LEJOS) }); // primero los que ya tienen día; después, los que tienen textos
    // Lo que menos cuesta, primero: lo que hace el programa solo, lo que ya tiene un video y lo que lleva más estaciones hechas.
    else if (enLote || enMarcha) cola.terminar.push({ ...ficha, enMarcha, orden: (esChat(id, raiz) ? 0 : conVideo ? 100 : 200) - (p.markdown.match(/✅/g)?.length ?? 0) });
    else cola.fuera.push(id);
  }
  for (const grupo of ['publicar', 'terminar', 'medir', 'esperar']) cola[grupo].sort((a, b) => a.orden - b.orden);

  // Lo que entra solo, por tareas; después, lo que alguien añadió a mano.
  const solos = TAREAS.flatMap((tarea) => cola[tarea].map((x) => ({ ...x, tarea })));
  cola.quitados = solos.filter((x) => registro.fuera[x.id]);
  const entran = new Map(solos.filter((x) => !registro.fuera[x.id]).map((x) => [x.id, x]));
  for (const id of orden) {
    if (entran.has(id) || registro.fuera[id] || registro.archivados[id] || publicados[id] || videos.some((v) => v.id === id && v.publicadoMs !== null) || !fs.existsSync(path.join(raiz, 'proyectos', id))) continue;
    entran.set(id, anadido(id, { fecha: fechas[id] || null, raiz }));
    for (const g of ['fuera', 'pruebas']) cola[g] = cola[g].filter((x) => x !== id);
  }
  cola.lista = orden.filter((id) => entran.has(id)).map((id) => entran.get(id));
  // Lo nuevo se coloca detrás de lo que es igual o más urgente (medir, publicar, terminar, hacer), sin cambiar el orden puesto a mano.
  for (const x of entran.values()) {
    if (orden.includes(x.id)) continue;
    const i = cola.lista.findLastIndex((y) => TAREAS.indexOf(y.tarea) <= TAREAS.indexOf(x.tarea));
    cola.lista.splice(i + 1, 0, x);
  }
  for (const x of cola.lista) x.espera = x.tarea === 'hacer' && cola.libres < 1; // un video nuevo no cabe hasta medir los publicados
  for (const tarea of TAREAS) cola[tarea] = cola.lista.filter((x) => x.tarea === tarea);
  return cola;
}

/** Un video que no entra solo en la cola, pero alguien lo puso. */
function anadido(id, { fecha, raiz }) {
  const salida = path.join(raiz, 'salida', id);
  const conVideo = fs.existsSync(path.join(salida, `${id}.mp4`));
  const cierre = leerJson(path.join(salida, 'cierre.json'));
  const hay = (f) => fs.existsSync(path.join(raiz, 'proyectos', id, f));
  const terminado = conVideo && !(cierre && !cierre.ok) && estadoPrueba(id, raiz) !== 'prueba';
  let estacion = null;
  if (!terminado) try { estacion = construirPizarron(id, { raiz }).estacionActiva; } catch { /* aún sin contenido */ }
  return { id, titulo: tituloDe(id, raiz), fecha, conVideo, sinTextos: !hay('publicacion.md'), estacion, anadido: true, tarea: terminado ? 'publicar' : hay('guion.json') || hay('proyecto.json') ? 'terminar' : 'hacer' };
}

function tituloDe(id, raiz) {
  for (const f of ['guion.json', 'proyecto.json', 'idea.json']) { const t = leerJson(path.join(raiz, 'proyectos', id, f))?.titulo; if (t) return t; }
  return id;
}

/** Qué hay que hacer con un video de la cola, en pocas palabras. */
export function quePide(x) {
  if (x.tarea === 'medir') return x.sinLeer ? 'Leer sus capturas' : 'Subir sus capturas';
  if (x.tarea === 'publicar') return `Publicarlo${x.fecha ? ` el ${x.fecha}` : ''}${x.sinTextos ? ' (faltan los textos)' : ''}`;
  return x.tarea === 'terminar' ? 'Terminarlo' : 'Hacerlo';
}

/** Qué archivo se sube: la copia de Facebook; si no está o es de un video anterior, cómo hacerla. */
export function archivoParaSubir(id, raiz = RAIZ) {
  const dir = path.join('salida', id), copia = path.join(dir, 'exportes', `${id}_facebook_reels.mp4`);
  const fecha = (f) => fs.statSync(path.join(raiz, f), { throwIfNoEntry: false })?.mtimeMs ?? 0;
  if (fecha(copia) > 0 && fecha(copia) >= fecha(path.join(dir, `${id}.mp4`))) return copia;
  return `${path.join(dir, `${id}.mp4`)} (antes haz su copia para Facebook: npm run exportar:redes -- --proyecto=${id})`;
}

/** Lo único que toca hacer ahora: el primero de la cola que se pueda hacer. */
export function siguientePaso({ lista, libres }, raiz = RAIZ) {
  const x = lista.find((y) => !y.espera);
  if (!x) return libres > 0 ? 'No hay nada pendiente: puedes empezar un video nuevo.' : 'Sube las capturas de los publicados cuando dejen de crecer.';
  if (x.sinLeer) return `Lee las capturas de «${x.id}», que ya están subidas: npm run rendimiento y un agente de VIDEOCODE con la skill vc-aprender.`;
  if (x.tarea === 'medir') return `Mira si «${x.id}» ya dejó de crecer (lleva una semana publicado) y deja sus capturas en proyectos/${x.id}/rendimiento/.`;
  if (x.tarea === 'publicar') return `Publica «${x.id}» (${x.titulo}): ${archivoParaSubir(x.id, raiz)}.${x.sinTextos ? ' Le faltan los textos de publicación.' : ''}`;
  return `${x.tarea === 'terminar' ? 'Termina' : 'Haz'} «${x.id}» (${x.titulo}).`;
}

export function textoCola(cola) {
  const grupo = (titulo, lista, linea) => (lista.length ? `\n${titulo}\n${lista.map((x, i) => `${i + 1}. ${linea(x)}`).join('\n')}\n` : '');
  const detalle = (x) => (x.tarea === 'terminar' ? (x.conVideo ? ' · hay un video hecho, falta el cierre final' : x.estacion ? ` · va por: ${x.estacion}` : '') : x.espera ? ' · espera sitio: antes hay que medir los publicados' : '');
  return `AHORA TOCA: ${siguientePaso(cola)}
${grupo('LA COLA (la misma que ve el dueño)', cola.lista, (x) => `${quePide(x)}: ${x.id} — ${x.titulo}${detalle(x)}`)}${grupo('PUBLICADOS (sube sus capturas cuando dejen de crecer; no hace falta esperar al aviso)', cola.esperar, (x) => `${x.id} — publicado el ${x.publicado}, aviso el ${x.toca}`)}${grupo('IDEAS ANOTADAS (sin empezar)', cola.ideas, (x) => x.texto)}
Sitios para videos nuevos: ${cola.libres === Infinity ? 'sin límite' : cola.libres}.${cola.quitados.length ? `\nQUITADOS DE LA COLA: ${cola.quitados.map((x) => x.id).join(', ')}.` : ''}${cola.fuera.length ? ` Fuera de la cola quedan ${cola.fuera.length} carpetas a medias o de ensayo.` : ''}${cola.pruebas.length ? `\nDE PRUEBA (no se publican hasta pasarlos a oficial): ${cola.pruebas.join(', ')}.` : ''}`;
}

const comprobar = (id, raiz) => {
  if (!listarProyectos(raiz).includes(id)) throw new Error(`No existe el video «${id}».`);
};

/** Añade videos a la cola o los cambia de puesto (el 1 es el primero). Sin puesto, los nuevos van al final y los que ya están no se mueven. */
export function ponerEnCola(ids, { puesto = null, raiz = RAIZ } = {}) {
  ids.forEach((id) => comprobar(id, raiz));
  if (puesto !== null && !(Number.isInteger(puesto) && puesto >= 1)) throw new Error('El puesto es un número a partir de 1.');
  const lista = calcularCola(raiz).lista.map((x) => x.id);
  const registro = leerRegistro(raiz);
  const subidos = calcularLazo(raiz).videos;
  for (const id of ids.filter((x) => !lista.includes(x) && !registro.fuera[x])) {
    if (registro.archivados[id]) throw new Error(`«${id}» está archivado: sácalo antes del archivo.`);
    if (registro.publicados[id] || subidos.some((v) => v.id === id && v.publicadoMs !== null)) throw new Error(`«${id}» ya está publicado.`);
  }
  const mueven = puesto === null ? ids.filter((id) => !lista.includes(id)) : ids;
  const resto = lista.filter((id) => !mueven.includes(id));
  resto.splice(puesto === null ? resto.length : puesto - 1, 0, ...new Set(mueven));
  cambiarRegistro(raiz, (r) => { r.orden = resto; for (const id of ids) { delete r.fuera[id]; r.movidos[id] = new Date().toISOString(); } });
}

/** Los saca de la cola sin cambiarlos de sección. No vuelven solos hasta que cambien de sección o alguien los ponga. */
export function quitarDeCola(ids, raiz = RAIZ) {
  const lista = calcularCola(raiz).lista.map((x) => x.id);
  for (const id of ids) if (!lista.includes(id)) throw new Error(`«${id}» no está en la cola.`);
  cambiarRegistro(raiz, (r) => { r.orden = lista.filter((id) => !ids.includes(id)); for (const id of ids) r.fuera[id] = true; });
}

export const ponerPrimero = (id, raiz = RAIZ) => ponerEnCola([id], { puesto: 1, raiz });

export function anotarPublicado(id, fecha = hoyTexto(), raiz = RAIZ) {
  comprobar(id, raiz);
  exigirOficial(id, raiz);
  cambiarRegistro(raiz, (r) => ponerPublicado(r, id, fecha));
}

/** Saca del plan un video sin publicar y lo deja como prueba: su sitio queda libre y vuelve cuando el dueño lo pase a oficial. */
export function pasarAPruebas(id, motivo, raiz = RAIZ) {
  comprobar(id, raiz);
  if (leerRegistro(raiz).publicados[id]) throw new Error(`«${id}» ya está publicado.`);
  if (estadoPrueba(id, raiz)) throw new Error(`«${id}» ya es de prueba o se pasó a oficial.`);
  const p = leerPrediccion(id, raiz);
  if (p && !p.retirado) retirar(id, raiz); // se niega si ya tiene resultados
  marcarPrueba(id, { motivo, raiz });
}

/** Último cambio de verdad: la pizarra se reescribe sola y no cuenta. */
function ultimoCambio(dir) {
  let ms = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) ms = Math.max(ms, ultimoCambio(p));
    else if (e.isFile() && e.name !== 'PIZARRON.md') ms = Math.max(ms, fs.statSync(p).mtimeMs);
  }
  return ms;
}

/** Los del plan que siguen sin publicar y nadie toca hace días pasan solos a pruebas (decisión del dueño, 2026-12-27). */
export function apartarQuietos(raiz = RAIZ, ahora = Date.now()) {
  const { movidos } = leerRegistro(raiz);
  const cola = calcularCola(raiz, ahora);
  const quietos = [...cola.publicar, ...cola.terminar, ...cola.quitados.filter((x) => x.tarea !== 'medir')].filter((x) => !x.enMarcha && !x.anadido && !(x.fecha >= diaTexto(ahora))).map((x) => x.id) // los que él puso en marcha o con día esperan
    .filter((id) => !estadoPrueba(id, raiz) && ahora - Math.max(Date.parse(movidos[id]) || 0, ultimoCambio(path.join(raiz, 'proyectos', id))) >= DIAS_QUIETO * DIA_MS);
  for (const id of quietos) pasarAPruebas(id, `${DIAS_QUIETO} días sin publicarse ni cambiar`, raiz);
  return quietos;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const a = argumentos(process.argv.slice(2));
    const lista = (t) => String(t).split(',').map((x) => x.trim()).filter(Boolean);
    if (a.primero) ponerPrimero(a.primero);
    if (a.poner) ponerEnCola(lista(a.poner), { puesto: a.puesto === undefined ? null : Number(a.puesto) });
    if (a.quitar) quitarDeCola(lista(a.quitar));
    if (a.publicado) anotarPublicado(a.publicado, a.fecha);
    if (a['a-pruebas']) {
      if (!a['confirmado-en-chat']) throw new Error('Solo el dueño saca un video del plan: cuando lo diga en el chat, añade --confirmado-en-chat.');
      for (const id of String(a['a-pruebas']).split(',')) pasarAPruebas(id.trim(), 'el dueño quiere mejorarlo antes de publicarlo');
    }
    const quietos = apartarQuietos();
    if (quietos.length) console.log(`Pasan a pruebas por llevar ${DIAS_QUIETO} días sin publicarse ni cambiar: ${quietos.join(', ')}.\n`);
    if (quietos.length || a['a-pruebas']) actualizarLazo();
    console.log(textoCola(calcularCola()));
  } catch (error) {
    console.error(`[cola] ${error.message}`);
    process.exitCode = 1;
  }
}
