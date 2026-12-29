// El dueño ve tres modos (AGENTS.md): Flash (3D: vc-directo; 2D: «auto»), Pesado, y Automático, que elige entre los dos.
// Estos son los nombres internos que guarda cada video; «rápido» y «chat» ya no se ofrecen y siguen para lo empezado:
//   rápido: cualquier estilo, SOLO con personajes, escenarios y objetos que ya existen (librería u otros videos).
//   pesado: el de siempre; se pueden crear personajes, escenarios y objetos nuevos.
//   chat (pocos mensajes, modo_chat.mjs): un rápido sin agentes; el guion y las escenas se escriben en un chat normal.
//   auto (npm run auto, también modo_chat.mjs): lo mismo, pero lo escribe el agente y nadie aprueba nada hasta el video terminado.
//
//   npm run piezas:inventario -- [--buscar=cajero] [--estilo=2d|3d] [--todos]   qué hay para reutilizar, en cualquier modo (con --buscar: ficha, medida y foto)
//   npm run piezas:reutilizar -- --proyecto=<id> --pieza=<video>/<archivo>[,...]  copia piezas con todo lo que necesitan
//   npm run modo:elegir       -- --proyecto=<id>   ventana donde el dueño elige el modo (y el estilo, si es rápido)
//
// En Claude Code el modo lo anota el guardián cuando el dueño responde la pregunta «Modo · <id>: ...».
// Sin modo elegido, el video es pesado. Solo usa módulos de Node: lo carga el guardián en cada acción.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MODOS = { 'Rápido': 'rapido', Pesado: 'pesado' };
export const CARPETA_REUSO = '_reuso';
const REGISTRO = 'piezas_reutilizadas.json';
const CAMBIO_MAX = 0.35; // más que esto ya no es adaptar una pieza: es hacer otra
// Lo propio de cada video: tomas, tiempos, cámara y textos. No son personajes, escenarios ni objetos.
const COMPOSICION = /^(?:anclasPalabras|planos\w*|montaje|animar|marcas|poses|rotulos\w*)\.js$/i;
// El dueño no los quiere como modelo.
// Piezas hechas para reutilizarse: no son un video, así que nunca tendrán MP4 y siempre se enseñan.
const BIBLIOTECA = 'piezas_directo';
/** Fichas con foto, medida y aprobación de cada pieza: la misma biblioteca para todos los modos. */
const CATALOGO = '.agents/skills/vc-directo/catalogo/catalogo.json';
const NO_REUTILIZAR = ['tres_comidas_al_dia', 'como_sacar_punto_sutura', 'babilonia_hombre_rico'];

const leerJson = (f, defecto = null) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return defecto; } };
const leer = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const dirProyecto = (id, raiz) => path.join(raiz, 'proyectos', id);

const modoDe = (id, raiz) => leerJson(path.join(dirProyecto(id, raiz), '.reparto.json'))?.modo?.modo;
/** Automático completo: el dueño escribe el tema y el siguiente paso suyo es ver el video. */
export const esAuto = (id, raiz = RAIZ) => modoDe(id, raiz) === 'auto';
/** Los que escribe y monta modo_chat.mjs a partir de un solo JSON: pocos mensajes y automático. */
export const esChat = (id, raiz = RAIZ) => ['chat', 'auto'].includes(modoDe(id, raiz));
/** Solo usa piezas que ya existen. Los de un solo JSON también. */
export const esRapido = (id, raiz = RAIZ) => ['rapido', 'chat', 'auto'].includes(modoDe(id, raiz));

/** Los estilos que se pueden elegir sin muestras, con la forma de una propuesta de estilo.json. */
export function estilosDisponibles(raiz = RAIZ) {
  const { estilos = {}, combinaciones = {} } = leerJson(path.join(raiz, 'reglas', 'estilos.json'), {});
  const lista = Object.entries(estilos).map(([id, e]) => ({ id, nombre: e.nombre, estilo: id }));
  const personajes = combinaciones.laboratorio_con_personajes;
  if (personajes) lista.push({ id: 'laboratorio_con_personajes', nombre: 'Personajes 2D', estilo: 'laboratorio_2d', combinacion: 'laboratorio_con_personajes' });
  return lista;
}

function archivosJs(dir, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith('.')) return [];
    const ruta = path.join(dir, e.name);
    if (e.isDirectory()) return archivosJs(ruta, base);
    return e.name.endsWith('.js') ? [path.relative(base, ruta).split(path.sep).join('/')] : [];
  });
}

/* ------------------------------------------------------------------ inventario */

const tipoDe = (archivo) => (/persona|elenco|cabeza|cuerpo|pelo|cara|mano|agarre|oreja|ojo|animal|perro|gato/i.test(archivo) ? 'personaje' : /lugar|escenari|fondo|calle|sala|casa|banco_|interior/i.test(archivo) ? 'escenario' : 'objeto');

function descripcion(texto) {
  const comentarios = [];
  for (const l of texto.split('\n')) {
    if (!l.startsWith('//')) break;
    comentarios.push(l.replace(/^\/\/\s?/, '').trim());
  }
  const d = comentarios.join(' ') || 'sin descripción';
  return d.length > 170 ? `${d.slice(0, 169)}…` : d;
}

const RESERVADO = (archivo) => COMPOSICION.test(path.basename(archivo)) || /^(?:banco\w*|escena)\.js$/.test(archivo);
/** Archivos con piezas (`crearAlgo`) que el inventario se salta por su nombre. */
export const piezasOmitidas = (id, raiz = RAIZ) => archivosJs(path.join(dirProyecto(id, raiz), 'utileria'))
  .filter((a) => !a.startsWith(`${CARPETA_REUSO}/`) && RESERVADO(a) && /^export (?:async )?(?:function|const) crear/m.test(leer(path.join(dirProyecto(id, raiz), 'utileria', a))))
  .map((a) => ({ pieza: `${id}/${a}`, motivo: 'ese nombre de archivo está reservado: cámbialo' }));

/** Piezas de los videos ya cerrados (con `todos`, de cualquiera que tenga utilería). */
export function inventario({ raiz = RAIZ, buscar = '', estilo = '', todos = false } = {}) {
  const dir = path.join(raiz, 'proyectos');
  const normal = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const piezas = [];
  // Lo aprobado en el catálogo sale siempre, aunque su video no tenga MP4.
  const aprobadas = new Set((leerJson(path.join(raiz, CATALOGO)) || []).filter((e) => e.estado === 'recomendada').map((e) => e.pieza));
  for (const id of fs.readdirSync(dir).sort()) {
    if (id.startsWith('_') || NO_REUTILIZAR.includes(id)) continue;
    const fase = leerJson(path.join(raiz, 'salida', id, 'cierre.json'))?.fase;
    const tieneMp4 = fs.existsSync(path.join(raiz, 'salida', id, `${id}.mp4`));
    const cerrado = todos || id === BIBLIOTECA || ['final', 'terminado'].includes(fase) || tieneMp4;
    const imagen = ['hoja_contacto.png', 'ver_beats.png'].map((f) => `salida/${id}/${f}`).find((f) => fs.existsSync(path.join(raiz, f))) || null;
    const utileria = path.join(dir, id, 'utileria');
    for (const archivo of archivosJs(utileria)) {
      if (RESERVADO(archivo) || archivo.startsWith(`${CARPETA_REUSO}/`) || (!cerrado && !aprobadas.has(`${id}/${archivo}`))) continue;
      const texto = leer(path.join(utileria, archivo));
      const dimension = /from 'three'|@libreria\/\w+3d|\/motor\/web\/formas\.js'/.test(texto) ? '3d' : '2d';
      const exporta = [...texto.matchAll(/^export (?:async )?(?:function|const|class) ([\wñáéíóúÑ]+)/gm)].map((m) => m[1]);
      if (!exporta.length || (estilo && dimension !== estilo)) continue;
      const pieza = { pieza: `${id}/${archivo}`, tipo: tipoDe(archivo), dimension, descripcion: descripcion(texto), exporta, imagen };
      if (buscar && !normal(`${pieza.pieza} ${pieza.descripcion} ${exporta.join(' ')}`).includes(normal(buscar))) continue;
      piezas.push(pieza);
    }
  }
  return piezas;
}

/* ------------------------------------------------------------------ reutilizar */

export function importados(texto) {
  const patron = /(?:\bfrom\s*|\bimport\s*\(?\s*|new URL\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g;
  return [...new Set([...texto.matchAll(patron)].map((m) => m[1].split('?')[0]))];
}

/** Copia piezas de otros videos, con todo lo que importan, a utileria/_reuso/<video>/. Devuelve lo copiado. */
export function reutilizar({ id, piezas, raiz = RAIZ }) {
  const destino = dirProyecto(id, raiz);
  if (!/^[\w-]+$/.test(id || '') || !fs.existsSync(destino)) throw new Error('Indica un proyecto que exista: --proyecto=<id>');
  const plan = new Map(); // destino relativo → { origen } o { puente }
  for (const pieza of piezas) {
    const [video, ...resto] = pieza.split('/');
    if (NO_REUTILIZAR.includes(video)) throw new Error(`El dueño no quiere «${video}» como modelo.`);
    const base = dirProyecto(video, raiz);
    const cola = [path.join(base, 'utileria', resto.join('/'))];
    if (video === id || !/^[\w-]+$/.test(video) || !resto.length || !fs.existsSync(cola[0]) || !fs.statSync(cola[0]).isFile()) throw new Error(`No existe la pieza «${pieza}». Mira npm run piezas:inventario.`);
    while (cola.length) {
      const f = cola.pop();
      const rel = path.relative(base, f);
      if (rel.startsWith('..')) throw new Error(`${pieza} usa un archivo de fuera de su video: ${path.relative(raiz, f)}`);
      const a = path.join('utileria', CARPETA_REUSO, video, rel);
      if (plan.has(a)) continue;
      if (path.basename(f) === 'anclasPalabras.js') { // los tiempos de la voz son los del video nuevo
        const hasta = path.relative(path.dirname(a), path.join('utileria', 'anclasPalabras.js')).split(path.sep).join('/');
        plan.set(a, { puente: `// Los tiempos de la voz son los de este video.\nexport * from '${hasta}';\n` });
        continue;
      }
      if (!fs.existsSync(f)) throw new Error(`${pieza} necesita ${path.relative(raiz, f)}, que no existe.`);
      plan.set(a, { origen: f });
      if (f.endsWith('.js')) for (const x of importados(leer(f))) cola.push(path.resolve(path.dirname(f), x));
    }
  }
  const rutaRegistro = path.join(destino, REGISTRO);
  const registro = leerJson(rutaRegistro, { version: 'piezas_reutilizadas/1', archivos: {} });
  const copiados = [];
  for (const [a, { origen, puente }] of plan) {
    const abs = path.join(destino, a);
    const clave = a.split(path.sep).join('/');
    if (fs.existsSync(abs) && registro.archivos[clave]) continue; // ya estaba, quizá adaptada: no se pisa
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    if (puente) fs.writeFileSync(abs, puente);
    else fs.copyFileSync(origen, abs);
    registro.archivos[clave] = origen ? path.relative(raiz, origen).split(path.sep).join('/') : 'puente';
    copiados.push(clave);
  }
  fs.writeFileSync(rutaRegistro, `${JSON.stringify(registro, null, 2)}\n`);
  return copiados;
}

/** Parte de la pieza (0 a 1) que ya no es como la original. */
export function cambio(original, actual) {
  const lineas = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean);
  const antes = new Set(lineas(original));
  const ahora = lineas(actual);
  return ahora.length ? ahora.filter((l) => !antes.has(l)).length / ahora.length : 0;
}

/** Motivos para no cerrar un video rápido: piezas nuevas, o reutilizadas que se rehicieron. */
export function motivosModo(id, raiz = RAIZ) {
  if (!esRapido(id, raiz)) return [];
  const base = dirProyecto(id, raiz);
  const { archivos = {} } = leerJson(path.join(base, REGISTRO), {});
  const faltas = [];
  for (const rel of archivosJs(path.join(base, 'utileria')).map((f) => `utileria/${f}`)) {
    const origen = archivos[rel];
    if (!origen) {
      if (rel.includes(`/${CARPETA_REUSO}/`) || !COMPOSICION.test(path.basename(rel))) faltas.push(`${rel}: es una pieza nueva y el modo rápido solo usa las que ya existen (npm run piezas:inventario).`);
    } else if (origen !== 'puente' && fs.existsSync(path.join(raiz, origen))) {
      const c = cambio(leer(path.join(raiz, origen)), leer(path.join(base, rel)));
      if (c > CAMBIO_MAX) faltas.push(`${rel}: cambió el ${Math.round(c * 100)} % de ${origen}; en modo rápido solo se adapta (máximo ${CAMBIO_MAX * 100} %).`);
    }
  }
  if (faltas.length) faltas.push('Si el video necesita de verdad una pieza nueva, pregúntale al dueño si lo pasa a modo pesado: «Modo · <id>: ...».');
  return faltas;
}

/* ------------------------------------------------------------------ CLI */

/** Lo que hay en la biblioteca con ese nombre, con su foto y cómo traerlo a cualquier modo. */
async function buscarEnCatalogo(claves, estilo) {
  const { CARPETA, buscar, deFamilia, escalas, leerCatalogo } = await import('./directo_catalogo.mjs');
  const catalogo = leerCatalogo(), escala = escalas(catalogo);
  const lista = buscar(catalogo.filter((e) => (!estilo || e.dimension === estilo) && !NO_REUTILIZAR.includes(e.video)), claves.split(/[\s,]+/).filter(Boolean)).slice(0, 14);
  for (const e of lista) {
    const k = escala(e), otras = e.variantes ? deFamilia(catalogo, e.familia).filter((x) => x.dimension === e.dimension && x.foto !== e.foto).map((x) => `${x.nombre} (${x.pieza})`) : [];
    console.log(`${e.preferida ? '★ ' : ''}${e.nombre} [${e.dimension}] ${e.descripcion.slice(0, 140)}`);
    console.log(`    ${e.dimension === '2d' ? `usa: ${e.llamada}` : `mide ${e.mide.join(' × ')}${k && k !== 1 ? ` · para metros, escala ${k}` : ''} · usa: ${e.llamada} de ${e.pieza}`}${otras.length ? `\n    también: ${otras.slice(0, 12).join(', ')}` : ''}\n    foto: ${path.relative(RAIZ, path.join(CARPETA, 'fotos', e.foto))}`);
  }
  console.log(lista.length ? '\n[inventario] 3D de un video: npm run piezas:reutilizar -- --proyecto=<id> --pieza=<video>/<archivo.js>. Lo de libreria/ se importa con @libreria/... Movimientos, gestos y agarres: libreria/actuacion3d/GUIA.md. Por archivos: añade --archivos.' : `[inventario] Nada con «${claves}». Prueba otra palabra, o la lista entera sin --buscar.`);
}

async function principal() {
  const [accion, ...resto] = process.argv.slice(2);
  const op = Object.fromEntries(resto.filter((x) => x.startsWith('--')).map((x) => { const [k, ...v] = x.slice(2).split('='); return [k, v.join('=') || true]; }));
  const texto = (k) => (typeof op[k] === 'string' ? op[k] : '');
  if (['inventario', 'reutilizar'].includes(accion)) { // los movimientos de Flash 3D, al día para los demás modos
    const { ponerAlDia } = await import('./generar_actuacion3d.mjs');
    try { if (ponerAlDia()) console.log('[actuacion] libreria/actuacion3d puesta al día.'); } catch (e) { console.error(e.message); }
  }
  if (accion === 'inventario' && op.buscar && !op.archivos) { await buscarEnCatalogo(texto('buscar'), texto('estilo').toLowerCase()); return; }
  if (accion === 'inventario') {
    const lista = inventario({ buscar: texto('buscar'), estilo: texto('estilo').toLowerCase(), todos: Boolean(op.todos) });
    let video = '';
    for (const p of lista) {
      const v = p.pieza.split('/')[0];
      if (v !== video) { video = v; console.log(`\n${v}${p.imagen ? ` · así se ve: ${p.imagen}` : ''}`); }
      console.log(`  ${p.pieza} [${p.tipo} ${p.dimension}] ${p.descripcion}\n    da: ${p.exporta.slice(0, 8).join(', ')}${p.exporta.length > 8 ? ` y ${p.exporta.length - 8} más` : ''}`);
    }
    console.log(`\n[inventario] ${lista.length} pieza(s)${op.todos ? '' : ' de videos cerrados o con MP4; con --todos, de todos los videos'}. Además, la librería: libreria/piezas3d/GUIA.md, libreria/personajes2d/GUIA.md, libreria/escenarios2d/GUIA.md y reglas/API_LIBRERIA.md.`);
    return;
  }
  if (accion === 'reutilizar') {
    const copiados = reutilizar({ id: texto('proyecto'), piezas: texto('pieza').split(',').map((x) => x.trim()).filter(Boolean) });
    console.log(copiados.length ? `[reutilizar] ${copiados.length} archivo(s):\n  ${copiados.join('\n  ')}` : '[reutilizar] Ya estaban todas.');
    return;
  }
  if (accion !== 'elegir') throw new Error('Acciones: inventario, reutilizar, elegir.');
  const id = texto('proyecto');
  if (!/^[\w-]+$/.test(id) || !fs.existsSync(dirProyecto(id, RAIZ))) throw new Error('Indica un proyecto que exista: --proyecto=<id>');
  const { anotarEstilo, anotarModo } = await import('./guardian_reparto.mjs');
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const modoRaw = norm(texto('modo'));
  const modo = modoRaw === 'rapido' ? 'rapido' : modoRaw === 'pesado' ? 'pesado' : modoRaw === 'chat' ? 'chat' : null;
  if (modoRaw === 'flash') throw new Error('Flash no se registra aquí: en 3D empieza con `npm run directo` (skill vc-directo) y en 2D con `npm run auto` (skill vc-auto).');
  if (!modo) throw new Error('Indica --modo=rapido|pesado|chat (y opcionalmente --estilo="<nombre>") según lo que dijo el dueño en el chat.');
  anotarModo(id, modo, 'chat');
  console.log(`[modo] ${modo} (registrado desde el chat).`);
  const estiloArg = texto('estilo');
  if (estiloArg) {
    const estilos = estilosDisponibles();
    const e = estilos.find((x) => norm(x.nombre) === norm(estiloArg) || norm(x.id) === norm(estiloArg) || norm(x.estilo) === norm(estiloArg));
    if (!e) throw new Error(`Estilo no encontrado: «${estiloArg}». Disponibles: ${estilos.map((x) => x.nombre).join(', ')}`);
    anotarEstilo(id, e, 'chat');
    console.log(`[estilo] El dueño eligió «${e.nombre}» (desde el chat).`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => { console.error(`[modo] ERROR: ${e.message}`); process.exitCode = 1; });
}
