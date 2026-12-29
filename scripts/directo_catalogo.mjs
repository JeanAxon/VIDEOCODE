// Catálogo de piezas 3D y 2D del modo directo: fichas, familias, qué falta guardar y búsqueda. Sin navegador: las fotos las hace catalogo/generar.mjs.
// Ninguna función quita entradas: los repetidos y las defectuosas se quedan (decisión del dueño).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';
import { importados, inventario, piezasOmitidas } from './modo_rapido.mjs';

export const CARPETA = path.join(RAIZ_REPO, '.agents', 'skills', 'vc-directo', 'catalogo');
export const claveDe = (e) => `${e.pieza}#${e.nombre}`;
export const videoDe = (pieza) => pieza.split('/')[0];
export const sinTildes = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const leerCatalogo = (dir = CARPETA) => JSON.parse(fs.readFileSync(path.join(dir, 'catalogo.json'), 'utf8'));
/** Una ficha por línea, para que git muestre solo lo que cambió. */
export function escribirCatalogo(lista, dir = CARPETA) {
  const f = path.join(dir, 'catalogo.json');
  fs.writeFileSync(`${f}.tmp`, `[\n${lista.map((e) => JSON.stringify(e)).join(',\n')}\n]\n`);
  fs.renameSync(`${f}.tmp`, f);
}

/* ---------- familia: variantes del mismo objeto */
const IGUALES = { mesita: 'mesa', tacita: 'taza', carro: 'auto', coche: 'auto', sedan: 'auto', mama: 'madre', smartphone: 'celular', engranaj: 'engranaje', carlito: 'carlitos' };
const VACIAS = new Set(['entorno', 'escena', 'escenario', 'interior', 'mundo', 'medio', 'media', 'par', 'personaje', 'rodaja', 'trozo', 'porcion', 'de', 'del', 'la', 'el', 'un', 'una']);
export function singular(p) {
  let s = p.replace(/\d+$/, '') || p;
  if (s.length > 4) s = /[aeiou][lnrdjz]es$/.test(s) ? s.slice(0, -2) : s.replace(/([aeio])s$/, '$1');
  return IGUALES[s] || s;
}
const separar = (t) => t.replace(/([a-zñ\d])([A-ZÑ])/g, '$1 $2');
export function familiaDe(nombre, nota = '') {
  const dicha = nota.match(/\bfamilia:\s*([\p{L}\d]+)/iu)?.[1];
  if (dicha) return singular(sinTildes(dicha));
  const persona = nombre.match(/^persona (\w+)$/)?.[1];
  if (persona) return singular(sinTildes(persona.replace(/(Nina|Nino|Joven|Tarde|[AB]\d?)$/, '')));
  const palabras = sinTildes(separar(nombre.replace(/^crear(?=[A-ZÑ])/, ''))).split(/[^\p{L}\d]+/u).filter(Boolean);
  return singular(palabras.find((p, i) => !VACIAS.has(p) || i === palabras.length - 1) || sinTildes(nombre));
}

/** El comentario de una línea que va justo encima de la función. */
export function comentarioDe(texto, nombre) {
  const lineas = texto.split('\n');
  const i = lineas.findIndex((l) => new RegExp(`^export (?:async )?(?:function|const) ${nombre}\\b`).test(l));
  return (lineas[i - 1] || '').match(/^\s*(?:\/\/|\/\*\*?)\s*(.+?)\s*(?:\*\/)?\s*$/)?.[1] || '';
}

/** Huella de un archivo de pieza y de todo lo suyo que importa. Los tiempos de la voz no cuentan. */
export function huellaPieza(pieza, raiz = RAIZ_REPO) {
  const base = path.join(raiz, 'proyectos', videoDe(pieza));
  const cola = [path.join(base, 'utileria', pieza.split('/').slice(1).join('/'))];
  if (!fs.existsSync(cola[0])) return null;
  const vistos = new Map();
  while (cola.length) {
    const f = cola.pop();
    if (vistos.has(f) || path.basename(f) === 'anclasPalabras.js') continue;
    const dato = fs.existsSync(f) ? fs.readFileSync(f) : Buffer.from('falta');
    vistos.set(f, dato);
    if (f.endsWith('.js')) for (const x of importados(dato.toString('utf8'))) cola.push(path.resolve(path.dirname(f), x));
  }
  const h = crypto.createHash('sha256');
  for (const f of [...vistos.keys()].sort()) h.update(path.relative(base, f)).update('\0').update(vistos.get(f)).update('\0');
  return h.digest('hex').slice(0, 16);
}

/* ---------- qué falta guardar */
const DE_BASE = /\/(malla|mano|mano_fina|ojo|oreja|cabeza|pelo|ropa|zapato|agarres|espejo|animar|movimiento|luces|estadoEscena|gestos|fotos)\.js$/; // mejores en @libreria/piezas3d
/** Piezas 3D de un video (o de todos, sin `video`) que no están en el catálogo o cambiaron desde su foto. */
export function porGuardar({ video = '', catalogo, raiz = RAIZ_REPO, todas = false }) {
  const deLaLibreria = (p) => DE_BASE.test(p) && !p.startsWith('directo_');
  const suyas = inventario({ raiz, todos: true }).filter((p) => !video || videoDe(p.pieza) === video);
  const omitidas = video ? piezasOmitidas(video, raiz) : [];
  const piezas = [];
  for (const p of suyas) {
    if (p.dimension !== '3d') { if (p.exporta.some((n) => /^crear/.test(n))) omitidas.push({ pieza: p.pieza, motivo: 'no usa three ni las ayudas 3D (las piezas 2D van aparte)' }); continue; }
    if (deLaLibreria(p.pieza)) { if (video) omitidas.push({ pieza: p.pieza, motivo: 'la librería ya tiene una mejor' }); continue; }
    const fichas = catalogo.filter((e) => e.pieza === p.pieza);
    const huella = huellaPieza(p.pieza, raiz);
    const personas = fichas.some((e) => e.nombre.startsWith('persona '));
    const falta = !fichas.length || fichas.some((e) => e.huella !== huella) || (!personas && p.exporta.some((n) => /^crear/.test(n) && !fichas.some((e) => e.nombre === n)));
    if (falta || todas) piezas.push({ ...p, huella });
  }
  const vivas = new Set(suyas.map((p) => p.pieza));
  const perdidas = catalogo.filter((e) => (!video || videoDe(e.pieza) === video) && e.huella && !vivas.has(e.pieza) && huellaPieza(e.pieza, raiz) === null).map((e) => e.pieza);
  return { piezas, omitidas, perdidas: [...new Set(perdidas)] };
}

/**
 * Suma lo retratado al catálogo. `piezas`: lo que devolvió porGuardar; `nuevas`: fichas con foto; `fallos`: [{ pieza, nombre?, motivo }].
 * Lo que no cambió conserva su estado; lo que cambió vuelve a sin_revisar; lo que dejó de existir queda defectuoso.
 */
export function sumar({ catalogo, piezas, nuevas, fallos = [], perdidas = [], fecha, raiz = RAIZ_REPO }) {
  const lista = new Map(catalogo.map((e) => [claveDe(e), e]));
  const cambios = { nuevas: [], cambiadas: [], perdidas: [] };
  const romper = (e, motivo, huella = null) => { lista.set(claveDe(e), { ...e, estado: 'defectuosa', motivo, huella }); cambios.perdidas.push(claveDe(e)); };
  for (const p of piezas) {
    const texto = fs.readFileSync(path.join(raiz, 'proyectos', videoDe(p.pieza), 'utileria', p.pieza.split('/').slice(1).join('/')), 'utf8');
    const suyas = nuevas.filter((e) => e.pieza === p.pieza);
    for (const e of suyas) {
      const antes = lista.get(claveDe(e));
      const nota = comentarioDe(texto, e.nombre);
      const igual = antes?.huella === p.huella;
      lista.set(claveDe(e), {
        ...e, dimension: '3d', descripcion: nota || e.descripcion, video: videoDe(p.pieza),
        fecha: igual ? antes.fecha : fecha, estado: igual ? antes.estado : 'sin_revisar', ...(igual && antes.motivo ? { motivo: antes.motivo } : {}), ...(igual && antes.preferida ? { preferida: true } : {}),
        familia: (!/\bfamilia:/i.test(nota) && antes?.familia) || familiaDe(e.nombre, nota), huella: p.huella,
      });
      if (!antes) cambios.nuevas.push(claveDe(e)); else if (!igual) cambios.cambiadas.push(claveDe(e));
    }
    const hechas = new Set(suyas.map((e) => e.nombre));
    for (const e of catalogo.filter((x) => x.pieza === p.pieza && x.huella && x.huella !== p.huella && !hechas.has(x.nombre))) {
      const fallo = fallos.find((f) => f.pieza === e.pieza && f.nombre === e.nombre);
      if (fallo) romper(e, `dejó de construirse: ${fallo.motivo}`, p.huella);
      else if (suyas.length && !e.nombre.startsWith('persona ') && !p.exporta.includes(e.nombre)) romper(e, 'ya no está en su archivo', p.huella);
    }
  }
  for (const e of catalogo.filter((x) => x.huella && perdidas.includes(x.pieza))) romper(e, 'su archivo ya no existe');
  const orden = [...lista.values()].sort((a, b) => (a.pieza + a.nombre).localeCompare(b.pieza + b.nombre));
  return { catalogo: orden, cambios };
}

/** El dueño aprobó el video: sus piezas propias pasan a recomendadas. Las defectuosas no. */
export function aprobar(catalogo, video, archivo = '') {
  const aprobadas = [];
  return { catalogo: catalogo.map((e) => { if (e.video !== video || e.estado === 'defectuosa' || (archivo && !claveDe(e).startsWith(`${video}/${archivo}#`))) return e; aprobadas.push(claveDe(e)); return { ...e, estado: 'recomendada', preferida: true }; }), aprobadas };
}
/** El dueño aprobó toda la biblioteca de una vez. Las defectuosas siguen fuera; las que ya había aprobado viendo su video quedan `preferida` y salen primero. */
export function aprobarTodo(catalogo) {
  const aprobadas = [];
  return { catalogo: catalogo.map((e) => { if (e.estado !== 'sin_revisar') return e; aprobadas.push(claveDe(e)); return { ...e, estado: 'recomendada' }; }), aprobadas };
}
/** Marca una pieza (<video>/<archivo.js>#<nombre>) como defectuosa; sin motivo, vuelve a sin_revisar. */
export function marcar(catalogo, clave, motivo = '') {
  const e = catalogo.find((x) => claveDe(x) === clave || claveDe(x) === clave.replace('#', '#persona '));
  if (!e) throw new Error(`No está «${clave}» en el catálogo. Se escribe <video>/<archivo.js>#<nombre>, como sale en --buscar.`);
  return catalogo.map((x) => { if (x !== e) return x; const { motivo: _, preferida: __, ...r } = x; return motivo ? { ...r, estado: 'defectuosa', motivo } : { ...r, estado: 'sin_revisar' }; });
}

/* ---------- lo 2D de la librería y las escalas */
/** Cambia las fichas 2D del catálogo por las recién retratadas; las 3D no se tocan. Una ya marcada como defectuosa lo sigue siendo. */
export function sumar2d(catalogo, nuevas, fecha) {
  const antes = new Map(catalogo.map((e) => [claveDe(e), e]));
  const fichas = nuevas.map((e) => {
    const a = antes.get(claveDe(e));
    return { ...e, video: 'libreria', fecha: a?.fecha || fecha, estado: a?.estado || 'sin_revisar', ...(a?.motivo ? { motivo: a.motivo } : {}), ...(a?.preferida ? { preferida: true } : {}), familia: familiaDe(e.nombre.replace(/^pose(?=[A-Z])/, '')) };
  });
  return [...catalogo.filter((e) => e.dimension !== '2d').map((e) => ({ ...e, dimension: '3d' })), ...fichas].sort((a, b) => (a.pieza + a.nombre).localeCompare(b.pieza + b.nombre));
}
/** Cada video se modeló a su tamaño (piezas_directo junta varios, así que no se sabe): su adulto más alto dice por cuánto multiplicar para que mida 1,75. Null si no se sabe o no hace falta. */
export function escalas(catalogo) {
  const adulto = {};
  for (const e of catalogo) if (e.nombre.startsWith('persona ') && e.video !== 'piezas_directo') adulto[e.video] = Math.max(adulto[e.video] || 0, e.mide[1]);
  return (e) => (e.dimension === '2d' || e.nombre.startsWith('persona ') || !adulto[e.video] ? null : Number((1.75 / adulto[e.video]).toFixed(2)));
}

/* ---------- búsqueda */
const palabras = (x) => ` ${sinTildes(separar(x).replace(/[^\p{L}\d]+/gu, ' '))} `;
const tiene = (x, c) => new RegExp(` ${c.replace(/[^\p{L}\d ]/gu, '')}(s|es)?(?= )`, 'u').test(palabras(x)); // palabra entera: «cama» no es «cámara»
/** Primero lo que se llama así (y ahí, lo recomendado); al final, lo que solo lo menciona en su archivo o descripción. De cada familia, la mejor. */
export function buscar(catalogo, claves, { todas = false } = {}) {
  const buenas = catalogo.filter((e) => todas || e.estado !== 'defectuosa');
  const nota = (e) => Math.max(0, ...claves.map((c) => (e.familia === singular(c) ? 4 : tiene(e.llamada, c) ? 3 : tiene(e.pieza, c) ? 2 : tiene(e.descripcion, c) ? 1 : 0)));
  const lista = ordenar(buenas.map((e) => ({ ...e, nota: nota(e) })).filter((e) => e.nota));
  const vistas = new Map();
  const grupo = (e) => `${e.dimension === '2d' ? '2d' : '3d'} ${e.familia}`; // una taza 2D no tapa a la 3D
  for (const e of lista) if (!vistas.has(grupo(e))) vistas.set(grupo(e), { ...e, variantes: buenas.filter((x) => grupo(x) === grupo(e)).length - 1 });
  const unas = [...vistas.values()];
  return [...unas.filter((e) => e.nota > 2), ...unas.filter((e) => e.nota < 3).slice(0, 8)]; // de lo que solo coincide de lado, poco
}
const ordenar = (l) => l.sort((a, b) => (b.nota > 2) - (a.nota > 2) || Boolean(b.preferida) - Boolean(a.preferida) || (b.estado === 'recomendada') - (a.estado === 'recomendada') || (a.estado === 'defectuosa') - (b.estado === 'defectuosa') || b.nota - a.nota || b.fecha.localeCompare(a.fecha));
export function deFamilia(catalogo, familia, { todas = false } = {}) {
  const f = singular(sinTildes(familia));
  return ordenar(catalogo.filter((e) => e.familia === f && (todas || e.estado !== 'defectuosa')).map((e) => ({ ...e, nota: 4 })));
}
