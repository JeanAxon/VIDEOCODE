// scripts/cola.mjs — La cola del canal: un solo siguiente paso, para no abrir videos nuevos y olvidar los que ya están (0 tokens).
//
//   npm run cola                                     qué toca ahora, qué publicar, qué terminar y qué medir
//   npm run cola -- --primero=<id>                   ese va antes que los demás de su grupo
//   npm run cola -- --a-pruebas=<id>,<id> --confirmado-en-chat   el dueño los saca del plan para mejorarlos sin prisa
//   npm run cola -- --publicado=<id> [--fecha=AAAA-MM-DD]   ya está en las redes (hoy, si no se dice fecha)
//
// Entran solos los videos del lazo (los que tienen predicción) que aún no se han medido y los terminados sin publicar que
// no sean anteriores al lazo. Lo que decide el dueño (orden y fechas) está en reglas/cola.json; el resto se calcula.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ, actualizarLazo, argumentos, calcularLazo, cupoLazo, diaTexto, escribir, fechaMs, leerJson, leerPrediccion, listarProyectos, retirar } from './lazo.mjs';
import { esChat } from './modo_rapido.mjs';
import { estadoPrueba, exigirOficial, marcarPrueba } from './pruebas.mjs';
import { construirPizarron } from './pizarron.mjs';

const DIA_MS = 86_400_000;
const LEJOS = 1e15;
const DIAS_QUIETO = 3; // sin publicar y sin que nadie lo toque: pasa solo a pruebas
const ruta = (raiz) => path.join(raiz, 'reglas', 'cola.json');
const leerGuardado = (raiz) => ({ version: 'cola/1', primeros: [], publicados: {}, ...leerJson(ruta(raiz)) });

/** Cuántas capturas dejó el dueño que nadie ha leído todavía. */
function capturasSinLeer(id, raiz) {
  const dir = path.join(raiz, 'proyectos', id, 'rendimiento');
  if (!fs.existsSync(dir)) return 0;
  const leidas = new Set((leerJson(path.join(dir, 'datos.json'))?.capturasLeidas || []).map((c) => c.archivo));
  return fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && !leidas.has(f)).length;
}

/** { publicar, terminar, medir, esperar, fuera, libres }: cada video sale en un solo grupo. */
export function calcularCola(raiz = RAIZ, ahora = Date.now()) {
  const { primeros, publicados } = leerGuardado(raiz);
  const { config, videos } = calcularLazo(raiz);
  const cola = { publicar: [], terminar: [], medir: [], esperar: [], fuera: [], pruebas: [], libres: cupoLazo(raiz).libres };
  for (const id of listarProyectos(raiz)) {
    if (config.exentos.includes(id)) continue;
    const oficial = estadoPrueba(id, raiz) === 'oficial'; // nació como prueba: sin predicción, pero se publica y se mide
    if (!oficial && estadoPrueba(id, raiz)) { cola.pruebas.push(id); continue; }
    const enLote = Number.isInteger(leerPrediccion(id, raiz)?.lote) && !leerPrediccion(id, raiz).retirado;
    const medida = videos.find((v) => v.id === id);
    const sinLeer = capturasSinLeer(id, raiz);
    if (sinLeer) {
      cola.medir.push({ id, sinLeer, orden: 0 });
      continue;
    }
    if (medida?.medido) continue; // ya enseñó lo que tenía que enseñar
    const publicadoMs = fechaMs(publicados[id]) ?? medida?.publicadoMs ?? null;
    if (publicadoMs !== null) {
      if (!enLote && !oficial) continue;
      const tocaMs = publicadoMs + config.diaEstable * DIA_MS;
      cola[tocaMs <= ahora ? 'medir' : 'esperar'].push({ id, publicado: diaTexto(publicadoMs), toca: diaTexto(tocaMs), orden: tocaMs });
      continue;
    }
    let p;
    try { p = construirPizarron(id, { raiz }); } catch { continue; } // carpeta que no es un video
    const video = path.join(raiz, 'salida', id, `${id}.mp4`);
    const conVideo = fs.existsSync(video);
    const ficha = { id, titulo: p.titulo, conVideo, estacion: p.estacionActiva, falta: p.accion };
    const conTextos = p.terminado || (oficial && fs.existsSync(path.join(raiz, 'proyectos', id, 'publicacion.md')));
    if ((p.mp4Listo || oficial) && conVideo) cola.publicar.push({ ...ficha, sinTextos: !conTextos, orden: fs.statSync(video).mtimeMs + (conTextos ? 0 : LEJOS) }); // con textos, ya se puede subir
    // Lo que menos cuesta, primero: lo que hace el programa solo, lo que ya tiene un video y lo que lleva más estaciones hechas.
    else if (enLote) cola.terminar.push({ ...ficha, orden: (esChat(id, raiz) ? 0 : conVideo ? 100 : 200) - (p.markdown.match(/✅/g)?.length ?? 0) });
    else cola.fuera.push(id);
  }
  const lugar = (x) => { const i = primeros.indexOf(x.id); return i < 0 ? primeros.length : i; };
  for (const grupo of ['publicar', 'terminar', 'medir', 'esperar']) cola[grupo].sort((a, b) => lugar(a) - lugar(b) || a.orden - b.orden);
  return cola;
}

/** Lo único que toca hacer ahora. Medir va antes: es lo que mejora los siguientes. */
export function siguientePaso({ medir, publicar, terminar, libres }) {
  if (medir[0]?.sinLeer) return `Lee las capturas de «${medir[0].id}», que ya están subidas: npm run rendimiento y un agente de VIDEOCODE con la skill vc-aprender.`;
  if (medir.length) return `Mira si «${medir[0].id}» ya dejó de crecer (lleva una semana publicado) y deja sus capturas en proyectos/${medir[0].id}/rendimiento/.`;
  if (publicar.length) return `Publica «${publicar[0].id}» (${publicar[0].titulo}): salida/${publicar[0].id}/${publicar[0].id}.mp4.${publicar[0].sinTextos ? ' Le faltan los textos de publicación.' : ''}`;
  if (terminar.length) return `Termina «${terminar[0].id}» (${terminar[0].titulo}).`;
  return libres > 0 ? 'No hay nada pendiente: puedes empezar un video nuevo.' : 'Sube las capturas de los publicados cuando dejen de crecer.';
}

export function textoCola(cola) {
  const grupo = (titulo, lista, linea) => (lista.length ? `\n${titulo}\n${lista.map((x, i) => `${i + 1}. ${linea(x)}`).join('\n')}\n` : '');
  return `AHORA TOCA: ${siguientePaso(cola)}
${grupo('LISTOS PARA PUBLICAR', cola.publicar, (x) => `${x.id} — ${x.titulo}${x.sinTextos ? ' (faltan los textos)' : ''}`)}${grupo('POR TERMINAR (de más a menos avanzado)', cola.terminar, (x) => `${x.id} — ${x.titulo} · ${x.conVideo ? 'hay un video hecho, falta el cierre final' : `va por: ${x.estacion}`}`)}${grupo('PARA MEDIR YA', cola.medir, (x) => (x.sinLeer ? `${x.id} — ${x.sinLeer} captura(s) subidas, falta leerlas` : `${x.id} — publicado el ${x.publicado}`))}${grupo('PUBLICADOS (sube sus capturas cuando dejen de crecer; no hace falta esperar al aviso)', cola.esperar, (x) => `${x.id} — publicado el ${x.publicado}, aviso el ${x.toca}`)}
Sitios para videos nuevos: ${cola.libres}.${cola.fuera.length ? ` Fuera de la cola quedan ${cola.fuera.length} carpetas a medias o de ensayo.` : ''}${cola.pruebas?.length ? `\nDE PRUEBA (no se publican hasta pasarlos a oficial): ${cola.pruebas.join(', ')}.` : ''}`;
}

const comprobar = (id, raiz) => {
  if (!listarProyectos(raiz).includes(id)) throw new Error(`No existe el video «${id}».`);
};

export function ponerPrimero(id, raiz = RAIZ) {
  comprobar(id, raiz);
  const g = leerGuardado(raiz);
  escribir(ruta(raiz), { ...g, primeros: [id, ...g.primeros.filter((x) => x !== id)] });
}

export function anotarPublicado(id, fecha = diaTexto(Date.now()), raiz = RAIZ) {
  comprobar(id, raiz);
  exigirOficial(id, raiz);
  const ms = /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fechaMs(fecha) : null;
  if (ms === null || diaTexto(ms) !== fecha) throw new Error('La fecha va como AAAA-MM-DD.');
  if (fecha > diaTexto(Date.now())) throw new Error('Esa fecha todavía no ha llegado: anótalo cuando esté publicado.');
  const g = leerGuardado(raiz);
  escribir(ruta(raiz), { ...g, primeros: g.primeros.filter((x) => x !== id), publicados: { ...g.publicados, [id]: fecha } });
}

/** Saca del plan un video sin publicar y lo deja como prueba: su sitio queda libre y vuelve cuando el dueño lo pase a oficial. */
export function pasarAPruebas(id, motivo, raiz = RAIZ) {
  comprobar(id, raiz);
  if (leerGuardado(raiz).publicados[id]) throw new Error(`«${id}» ya está publicado.`);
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
  const cola = calcularCola(raiz, ahora);
  const quietos = [...cola.publicar, ...cola.terminar].map((x) => x.id)
    .filter((id) => !estadoPrueba(id, raiz) && ahora - ultimoCambio(path.join(raiz, 'proyectos', id)) >= DIAS_QUIETO * DIA_MS);
  for (const id of quietos) pasarAPruebas(id, `${DIAS_QUIETO} días sin publicarse ni cambiar`, raiz);
  return quietos;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const a = argumentos(process.argv.slice(2));
    if (a.primero) ponerPrimero(a.primero);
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
