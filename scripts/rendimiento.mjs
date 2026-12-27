// scripts/rendimiento.mjs — Una sola pasada por las capturas de rendimiento de todos los videos.
//
// El dueño suelta sus capturas en proyectos/<id>/rendimiento/ (cualquier nombre). Luego:
//   1) npm run rendimiento               crea las carpetas, refresca el CSV y lista SOLO las capturas nuevas
//                                        en salida/_aprendizaje/lote_capturas.json, con los campos en null.
//   2) La IA abre todas esas capturas en un único mensaje y rellena los campos que se vean.
//   3) npm run rendimiento -- --guardar  valida, guarda en proyectos/<id>/rendimiento/datos.json
//                                        y reescribe RENDIMIENTO.md.
//   npm run rendimiento -- --reconocer=<idReel>=fuera|<proyecto> --confirmado-en-chat   de qué video es un reel que el sistema no reconoce
// Cada captura se reconoce por su contenido: nunca se vuelve a leer una ya procesada.
// Los ingresos no se copian: el repositorio es público.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { RAIZ, actualizarLazo, argumentos, diaTexto, escribir, esDirecto, fechaMs, leerJson, listarProyectos, num, publicacionPrincipal } from './lazo.mjs';

const IMAGEN = /\.(png|jpe?g|webp|heic|pdf)$/i;
const RUTA_LOTE = (raiz) => path.join(raiz, 'salida', '_aprendizaje', 'lote_capturas.json');
const ENTEROS = ['vistas', 'compartidos', 'comentarios', 'guardados', 'reacciones'];
const PORCENTAJES = ['retencionPct', 'ret3sPct', 'ret20sPct'];
const SEGUNDOS = ['duracionSeg', 'segundosMedios', 'mayorCaidaSeg'];
const LEIDOS = [...ENTEROS, ...PORCENTAJES, 'segundosMedios', 'mayorCaidaSeg'];

const huella = (ruta) => crypto.createHash('sha1').update(fs.readFileSync(ruta)).digest('hex').slice(0, 16);

/** Día escrito en el nombre del archivo (Screenshot_20261225-…), o null. */
export function diaDelNombre(nombre) {
  const m = nombre.match(/(20\d{2})[-_.]?(0[1-9]|1[0-2])[-_.]?(0[1-9]|[12]\d|3[01])(?!\d{3})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

/** Día de la captura: el del nombre o, si no lo trae, el del archivo. */
export const diaCaptura = (ruta) => diaDelNombre(path.basename(ruta)) || diaTexto(fs.statSync(ruta).mtimeMs);

export function crearCarpetas(raiz = RAIZ) {
  let nuevas = 0;
  for (const id of listarProyectos(raiz)) {
    const dir = path.join(raiz, 'proyectos', id, 'rendimiento');
    if (!fs.existsSync(dir)) { fs.mkdirSync(dir); nuevas += 1; }
  }
  return nuevas;
}

export function preparar(raiz = RAIZ) {
  const anteriores = new Map((leerJson(RUTA_LOTE(raiz))?.videos || []).map((v) => [`${v.proyecto}|${v.fecha}`, v]));
  const videos = [];
  for (const id of listarProyectos(raiz)) {
    const dir = path.join(raiz, 'proyectos', id, 'rendimiento');
    if (!fs.existsSync(dir)) continue;
    const datos = leerJson(path.join(dir, 'datos.json'));
    const vistas = new Set((datos?.capturasLeidas || []).map((c) => c.huella));
    const porDia = new Map();
    for (const nombre of fs.readdirSync(dir).filter((n) => IMAGEN.test(n)).sort()) {
      const ruta = path.join(dir, nombre);
      const h = huella(ruta);
      if (vistas.has(h)) continue;
      vistas.add(h);
      const dia = diaCaptura(ruta);
      porDia.set(dia, [...(porDia.get(dia) || []), `proyectos/${id}/rendimiento/${nombre}`]);
    }
    const pub = publicacionPrincipal(id, raiz);
    for (const [fecha, capturas] of porDia) {
      const previo = anteriores.get(`${id}|${fecha}`);
      videos.push({
        proyecto: id, fecha,
        publicado: diaTexto(fechaMs(pub?.fecha ?? datos?.publicado)),
        duracionSeg: num(pub?.duracionSeg ?? datos?.duracionSeg),
        ...Object.fromEntries(LEIDOS.map((c) => [c, null])),
        nota: null, ilegible: false,
        ...previo, capturas,
        // La fecha pudo faltar la primera vez y llegar luego con el reporte.
        publicado: previo?.publicado ?? diaTexto(fechaMs(pub?.fecha ?? datos?.publicado)),
      });
    }
  }
  const ruta = RUTA_LOTE(raiz);
  if (videos.length) {
    escribir(ruta, {
      instrucciones: 'Abre todas las capturas en un solo mensaje. Escribe solo lo que se vea, como número (97727, no "97,727" ni "97 mil"); lo que no se vea queda en null. ' +
        'publicado: AAAA-MM-DD. ret3sPct: reproducciones de 3 s ÷ visualizaciones × 100. ret20sPct: «Porcentaje de visualización de 20 segundos» (si sale «--», déjalo sin poner y escribe en nota: Facebook no da los 20 s). mayorCaidaSeg: segundo donde la curva cae más. nota: dato útil en menos de 120 letras. ' +
        'Si no se puede leer nada: ilegible true. No copies ingresos.',
      videos,
    });
  } else if (fs.existsSync(ruta)) fs.rmSync(ruta);
  return videos;
}

export function validar(v) {
  const e = [];
  for (const c of [...ENTEROS, ...PORCENTAJES, ...SEGUNDOS]) {
    const x = v[c];
    if (x === null || x === undefined) continue;
    if (typeof x !== 'number' || !Number.isFinite(x) || x < 0) e.push(`${c} debe ser un número positivo o null`);
    else if (ENTEROS.includes(c) && !Number.isInteger(x)) e.push(`${c} debe ser entero`);
    else if (PORCENTAJES.includes(c) && x > 100) e.push(`${c} pasa de 100`);
  }
  if (v.duracionSeg && v.mayorCaidaSeg > v.duracionSeg) e.push('mayorCaidaSeg es mayor que la duración');
  if (!v.ilegible && LEIDOS.every((c) => v[c] === null || v[c] === undefined)) e.push('sin datos todavía');
  if (!v.ilegible && !/^\d{4}-\d{2}-\d{2}$/.test(v.publicado || '')) e.push('falta publicado (AAAA-MM-DD)');
  if (v.nota && String(v.nota).length > 120) e.push('nota pasa de 120 letras');
  return e;
}

export function guardar(raiz = RAIZ) {
  const lote = leerJson(RUTA_LOTE(raiz));
  if (!lote) throw new Error('No hay un lote legible en salida/_aprendizaje/lote_capturas.json. Corre primero: npm run rendimiento');
  const ids = new Set(listarProyectos(raiz));
  const guardados = [];
  const pendientes = [];
  for (const v of lote.videos) {
    const errores = ids.has(v.proyecto) ? validar(v) : ['el proyecto no existe'];
    if (errores.length) { pendientes.push({ v, errores }); continue; }
    const dir = path.join(raiz, 'proyectos', v.proyecto, 'rendimiento');
    const datos = leerJson(path.join(dir, 'datos.json')) || { version: 'rendimiento_capturas/1', proyecto: v.proyecto, publicado: null, duracionSeg: null, capturasLeidas: [], lecturas: [] };
    if (!v.ilegible) {
      datos.publicado = v.publicado;
      datos.duracionSeg = v.duracionSeg ?? datos.duracionSeg;
      let lectura = datos.lecturas.find((l) => l.fecha === v.fecha);
      if (!lectura) datos.lecturas.push(lectura = { fecha: v.fecha });
      for (const c of [...LEIDOS, 'nota']) if (v[c] !== null && v[c] !== undefined) lectura[c] = v[c];
      datos.lecturas.sort((a, b) => a.fecha.localeCompare(b.fecha));
    }
    for (const rel of v.capturas) {
      const ruta = path.join(dir, path.basename(rel));
      if (fs.existsSync(ruta)) datos.capturasLeidas.push({ archivo: path.basename(rel), huella: huella(ruta) });
    }
    escribir(path.join(dir, 'datos.json'), datos);
    guardados.push(v.proyecto);
  }
  if (pendientes.length) escribir(RUTA_LOTE(raiz), { ...lote, videos: pendientes.map((p) => p.v) });
  else fs.rmSync(RUTA_LOTE(raiz));
  return { guardados, pendientes };
}

/** Lo que dijo el dueño sobre un reel: de qué proyecto es, o «fuera» si no se hizo aquí. */
export function reconocer(texto, raiz = RAIZ) {
  const [reel, video] = String(texto).split('=').map((x) => x.trim());
  if (!/^\d+$/.test(reel || '') || !video) throw new Error('Uso: --reconocer=<idReel>=fuera o --reconocer=<idReel>=<proyecto>');
  if (video !== 'fuera' && !listarProyectos(raiz).includes(video)) throw new Error(`No existe el proyecto «${video}».`);
  const ruta = path.join(raiz, 'reglas', 'publicaciones_proyecto.json');
  const datos = leerJson(ruta) || { version: 'publicaciones/1', publicaciones: {} };
  datos.publicaciones[reel] = video === 'fuera' ? null : video;
  escribir(ruta, datos);
  return { reel, video };
}

/** Refresca los datos del CSV con los scripts que ya existen. Devuelve si salió bien. */
export function refrescarCsv() {
  let bien = true;
  for (const [script, ...args] of [['aprendizajes.mjs', '--silencioso'], ['congelar_rasgos.mjs', '--todos', '--json']]) {
    const r = spawnSync(process.execPath, [path.join(RAIZ, 'scripts', script), ...args], { cwd: RAIZ, encoding: 'utf8' });
    if (r.status !== 0) { bien = false; console.error(`[rendimiento] ${script} falló: ${String(r.stderr).trim().split('\n').at(-1)}`); }
  }
  return bien;
}

if (esDirecto(import.meta.url)) {
  try {
    const a = argumentos(process.argv.slice(2));
    if (a.reconocer) {
      if (!a['confirmado-en-chat']) throw new Error('De qué video es un reel lo dice el dueño: con su respuesta en el chat, añade --confirmado-en-chat.');
      const { reel, video } = reconocer(a.reconocer);
      refrescarCsv();
      console.log(`[rendimiento] El reel ${reel} ${video === 'fuera' ? 'se hizo fuera: no cuenta para ningún proyecto' : `es de ${video}`}.`);
    } else if (a.guardar) {
      const { guardados, pendientes } = guardar();
      console.log(`[rendimiento] Guardados: ${guardados.join(', ') || 'ninguno'}`);
      for (const p of pendientes) console.error(`[rendimiento] Pendiente ${p.v.proyecto} (${p.v.fecha}): ${p.errores.join('; ')}`);
      if (pendientes.length) process.exitCode = 1;
    } else {
      const nuevas = crearCarpetas();
      if (nuevas) console.log(`[rendimiento] ${nuevas} carpetas creadas: proyectos/<id>/rendimiento/`);
      refrescarCsv();
      const videos = preparar();
      if (videos.length) {
        console.log(`[rendimiento] ${videos.length} lectura(s) por rellenar en salida/_aprendizaje/lote_capturas.json. Abre en un solo mensaje:`);
        for (const v of videos) for (const c of v.capturas) console.log(`  ${c}`);
        console.log('[rendimiento] Después: npm run rendimiento -- --guardar');
      } else console.log('[rendimiento] No hay capturas nuevas.');
    }
    const { pid, estables, videos } = actualizarLazo();
    console.log(`[rendimiento] RENDIMIENTO.md: ${videos.length} videos, ${estables.length} estables.\n[lazo] ${pid.orden}`);
  } catch (e) {
    console.error(`[rendimiento] ${e.message}`);
    process.exitCode = 1;
  }
}
