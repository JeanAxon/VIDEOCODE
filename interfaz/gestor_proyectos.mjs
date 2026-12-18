// Gestor de proyectos para la subtarea 2A: creación, edición de beats y estado de flujo.
// Todas las rutas, variables y mensajes están en español para cumplir AGENTS.md.

import fs from 'node:fs';
import path from 'node:path';

import { actualizarMapaSilencioso } from '../scripts/actualizar_mapa.mjs';
import { crearSnapshot } from '../scripts/snapshots.mjs';

const EXPRESION_ID_PROYECTO = /^[a-z0-9][a-z0-9_-]{1,60}$/;
const COLOR_FONDO_DEFECTO = '#dee7d4';
const BEATS_POR_FILA = 8;

/** Crea un error con código HTTP para que el servidor lo propague. */
function crearError(mensaje, codigoHttp = 400) {
  const error = new Error(mensaje);
  error.codigoHttp = codigoHttp;
  return error;
}

/** Escapa texto para inyectarlo de forma segura dentro de un <title>. */
function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Escribe un JSON legible con salto de línea final. */
function escribirJson(rutaArchivo, datos) {
  fs.writeFileSync(rutaArchivo, `${JSON.stringify(datos, null, 2)}\n`, 'utf8');
}

/** Lee un JSON existente; si falta, devuelve null salvo que sea obligatorio. */
function leerJson(rutaArchivo, { obligatorio = false } = {}) {
  if (!fs.existsSync(rutaArchivo)) {
    if (obligatorio) {
      throw crearError(`No se encontró el archivo ${path.basename(rutaArchivo)}.`, 404);
    }
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(rutaArchivo, 'utf8'));
  } catch {
    throw crearError(`JSON inválido en ${path.basename(rutaArchivo)}.`, 500);
  }
}

/** Resuelve y valida el directorio de un proyecto dentro de <raiz>/proyectos. */
function resolverProyecto(raiz, idProyecto) {
  if (!idProyecto || typeof idProyecto !== 'string') {
    throw crearError('ID de proyecto inválido.', 400);
  }
  const normalizado = idProyecto.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  const partes = normalizado.split('/');
  if (
    !normalizado ||
    partes.some((parte) => !parte || parte === '.' || parte === '..' || parte.startsWith('.'))
  ) {
    throw crearError(`ID de proyecto no permitido: "${idProyecto}".`, 400);
  }

  const raizAbsoluta = path.resolve(raiz);
  const dirProyectos = path.join(raizAbsoluta, 'proyectos');
  const dirProyecto = path.resolve(dirProyectos, normalizado);
  if (!dirProyecto.startsWith(dirProyectos + path.sep)) {
    throw crearError('Ruta de proyecto fuera de los límites permitidos.', 403);
  }
  if (!fs.existsSync(dirProyecto) || !fs.statSync(dirProyecto).isDirectory()) {
    throw crearError(`Proyecto no encontrado: "${normalizado}".`, 404);
  }
  return { id: normalizado, raiz: raizAbsoluta, dirProyecto };
}

/** Lista archivos de un directorio, opcionalmente de forma recursiva y filtrados por extensión. */
function listarArchivos(dirBase, extensiones = null, recursivo = false) {
  if (!dirBase || !fs.existsSync(dirBase)) return [];
  const permitidas = extensiones ? new Set(extensiones.map((ext) => ext.toLowerCase())) : null;
  const encontrados = [];

  function recorrer(dirActual) {
    let entradas = [];
    try {
      entradas = fs.readdirSync(dirActual, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entrada of entradas) {
      if (entrada.name.startsWith('.')) continue;
      const ruta = path.join(dirActual, entrada.name);
      if (entrada.isDirectory()) {
        if (recursivo && entrada.name !== '.snapshots') recorrer(ruta);
      } else if (entrada.isFile()) {
        if (!permitidas || permitidas.has(path.extname(entrada.name).toLowerCase())) {
          encontrados.push(ruta);
        }
      }
    }
  }

  recorrer(dirBase);
  return encontrados.sort((a, b) => a.localeCompare(b, 'es'));
}

/** Devuelve el mtimeMs real de un archivo, o null si no existe. */
function mtimeSeguro(rutaArchivo) {
  try {
    const estadisticas = fs.statSync(rutaArchivo);
    return estadisticas.isFile() ? estadisticas.mtimeMs : null;
  } catch {
    return null;
  }
}

/** Máximo mtimeMs de una lista de archivos, o null si ninguno existe. */
function maximoMtime(rutasArchivo) {
  let maximo = null;
  for (const ruta of rutasArchivo) {
    const valor = mtimeSeguro(ruta);
    if (valor !== null && (maximo === null || valor > maximo)) maximo = valor;
  }
  return maximo;
}

/** Nombres de archivos más recientes que una marca de tiempo de referencia. */
function archivosMasRecientes(rutasArchivo, referenciaMs) {
  if (referenciaMs === null) return [];
  return rutasArchivo
    .filter((ruta) => {
      const valor = mtimeSeguro(ruta);
      return valor !== null && valor > referenciaMs;
    })
    .map((ruta) => path.basename(ruta));
}

/** Normaliza un ID de beat recibido por API o por URL. */
function normalizarIdBeat(valor) {
  const texto = String(valor ?? '')
    .trim()
    .replace(/\.js$/i, '')
    .toLowerCase();
  if (!/^beat_[a-z0-9_-]+$/.test(texto)) {
    throw crearError(`ID de beat inválido: "${String(valor ?? '')}".`, 400);
  }
  return texto;
}

/** Extrae el número de un ID beat_NN; si no hay número, devuelve null. */
function numeroBeat(idBeat) {
  const coincidencia = /^beat_(\d+)$/.exec(String(idBeat));
  return coincidencia ? Number.parseInt(coincidencia[1], 10) : null;
}

/** Convierte beat_07 en el identificador exportado beat07. */
function identificadorBeat(idBeat) {
  const numero = numeroBeat(idBeat);
  if (numero !== null) return `beat${String(numero).padStart(2, '0')}`;
  return `beat${String(idBeat).replace(/[^a-z0-9]/gi, '')}`;
}

/** Calcula el siguiente ID libre beat_NN a partir de archivos y manifiesto. */
function siguienteIdBeat(dirBeats, manifiesto) {
  const ids = new Set((manifiesto?.beats || []).map((beat) => beat?.id).filter(Boolean));
  for (const ruta of listarArchivos(dirBeats, ['.js'], false)) {
    ids.add(path.basename(ruta, '.js'));
  }
  let maximo = 0;
  for (const id of ids) {
    const numero = numeroBeat(id);
    if (numero !== null && numero > maximo) maximo = numero;
  }
  return `beat_${String(maximo + 1).padStart(2, '0')}`;
}

/** Inserta un elemento justo después de un ID o al final de la lista. */
function insertarBeat(lista, despuesDeBeat, elemento) {
  const indice = despuesDeBeat ? lista.findIndex((beat) => beat?.id === despuesDeBeat) : -1;
  if (indice >= 0) lista.splice(indice + 1, 0, elemento);
  else lista.push(elemento);
}

/** Recalcula la duración total del manifiesto a partir de sus beats. */
function recalcularDuracion(manifiesto) {
  const total = (manifiesto.beats || []).reduce((suma, beat) => {
    const valor = Number(beat?.duracionSeg);
    return suma + (Number.isFinite(valor) && valor > 0 ? valor : 0);
  }, 0);
  return Math.round(total * 100) / 100;
}

/** Genera el bloque del guion para un beat plantilla. */
function crearBloqueGuion(idBeat, texto) {
  return {
    id: idBeat,
    texto,
    pausaPreSeg: 0.08,
    pausaPostSeg: 0.3,
    duracionMinSeg: 3,
    sfx: [{ nombre: 'pop_titulo', enSeg: 0.04, volumenDb: -6 }],
  };
}

/** Genera el código de un beat toon determinista con la API de la subtarea 2A. */
function crearContenidoBeat(idBeat, titulo, duracionSeg) {
  const identificador = identificadorBeat(idBeat);
  const numero = numeroBeat(idBeat) ?? 1;
  const tituloSeguro = String(titulo || `ESCENA ${numero}`).replace(/'/g, "\\'");

  return `import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras, PALETA } from '@motor/materiales.js';
import { easing } from '@motor/escenaBase.js';

// Beat ${numero} — geometría toon determinista creada por la subtarea 2A.
const ID_BEAT = '${idBeat}';
const TITULO_BEAT = '${tituloSeguro}';
const COLOR_PRINCIPAL = PALETA?.verde ?? PALETA?.cespedBase ?? 0x8fbf7a;
const COLOR_ALT = PALETA?.rojo ?? PALETA?.alerta ?? 0xd9603f;
let grupoBeat = null;
let mallaBeat = null;

function crearGeometria(numeroBeat) {
  if (numeroBeat % 3 === 0) return new THREE.IcosahedronGeometry(0.85, 0);
  if (numeroBeat % 3 === 1) return new THREE.BoxGeometry(1.3, 1.3, 1.3);
  return new THREE.CylinderGeometry(0.7, 0.7, 1.5, 8);
}

function obtenerDestino(ctx) {
  return ctx?.escena || ctx?.grupo || ctx?.base?.escena || null;
}

function montarBeat(ctx) {
  if (grupoBeat) return;
  grupoBeat = new THREE.Group();
  mallaBeat = new THREE.Mesh(
    crearGeometria(${numero}),
    crearMaterialToon(${numero} % 2 === 0 ? COLOR_PRINCIPAL : COLOR_ALT)
  );
  mallaBeat.position.set(0, 0.4, 0);
  agregarAristasNegras(mallaBeat);
  grupoBeat.add(mallaBeat);
  const destino = obtenerDestino(ctx);
  if (destino?.add) destino.add(grupoBeat);
}

function desmontarBeat(ctx) {
  const destino = obtenerDestino(ctx);
  if (destino?.remove && grupoBeat) destino.remove(grupoBeat);
  if (mallaBeat) {
    if (mallaBeat.geometry?.dispose) mallaBeat.geometry.dispose();
    if (mallaBeat.material?.dispose) mallaBeat.material.dispose();
  }
  grupoBeat = null;
  mallaBeat = null;
}

export const ${identificador} = {
  id: '${idBeat}',
  duracion: ${duracionSeg},
  montar(ctx) {
    montarBeat(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    if (!grupoBeat) montarBeat(ctx);
    void tLocal;
    void ID_BEAT;
    const avance = easing.easeInOutCubic(Math.min(1, Math.max(0, progreso)));
    grupoBeat.rotation.y = avance * Math.PI * 2;
    mallaBeat.position.y = 0.4 + Math.sin(avance * Math.PI) * 0.35;
    mallaBeat.scale.setScalar(0.9 + avance * 0.1);
    if (typeof ctx?.hud?.mostrarTitulo === 'function') {
      ctx.hud.mostrarTitulo(TITULO_BEAT);
    }
  },
  desmontar(ctx) {
    desmontarBeat(ctx);
  },
};
`;
}

/** Da formato al array `beats` de proyecto.js respetando el orden indicado. */
function formatearArrayBeats(idsBeats) {
  const identificadores = idsBeats.map((idBeat) => identificadorBeat(idBeat));
  const filas = [];
  for (let i = 0; i < identificadores.length; i += BEATS_POR_FILA) {
    filas.push(`  ${identificadores.slice(i, i + BEATS_POR_FILA).join(', ')}`);
  }
  return `const beats = [\n${filas.join(',\n')}\n];`;
}

/** Reescribe importaciones y array de beats en proyecto.js a partir del orden dado. */
function sincronizarProyectoJs(contenido, idsBeats) {
  const importaciones = idsBeats.map(
    (idBeat) => `import ${identificadorBeat(idBeat)} from './beats/${idBeat}.js';`
  );

  let resultado = contenido.replace(
    /^import[ \t]+beat\w+[ \t]+from[ \t]+'\.\/beats\/[^']+\.js';[ \t]*\r?\n/gm,
    ''
  );

  const marcaManifiesto = /^(import manifiesto from '\.\/proyecto\.json';[ \t]*\r?\n)/m;
  if (marcaManifiesto.test(resultado)) {
    const bloqueImportaciones = importaciones.length ? `${importaciones.join('\n')}\n` : '';
    resultado = resultado.replace(marcaManifiesto, `$1${bloqueImportaciones}`);
  } else if (importaciones.length) {
    resultado = `${importaciones.join('\n')}\n${resultado}`;
  }

  const bloqueBeats = formatearArrayBeats(idsBeats);
  if (/const beats = \[[\s\S]*?\];/.test(resultado)) {
    resultado = resultado.replace(/const beats = \[[\s\S]*?\];/, bloqueBeats);
  } else {
    resultado = `${resultado.trimEnd()}\n\n${bloqueBeats}\n`;
  }
  return resultado;
}

/** Genera el proyecto.js inicial a partir de los beats del manifiesto. */
function crearContenidoProyectoJs(idsBeats, colorFondo) {
  const valorColor = Number.parseInt(colorFondo.slice(1), 16);
  const colorNumerico = `0x${valorColor.toString(16).padStart(6, '0')}`;
  const plantilla = `import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');

// Escena base cel-shaded 720x1280 con el fondo configurado al crear el proyecto.
const base = crearEscenaBase({
  contenedor,
  colorFondo: ${colorNumerico},
  frustumAltura: 10.0,
  grosorContorno: 1.4,
});

const hud = crearHUD({ contenedor });

const beats = [];

const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
  fpsPorDefecto: manifiesto.fps || 30,
});

// Exposición de solo lectura para QA automatizado
window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
`;
  return sincronizarProyectoJs(plantilla, idsBeats);
}

/**
 * Devuelve los entornos, voces y músicas disponibles en la raíz del repositorio.
 */
export function obtenerRecursosGlobales(raiz) {
  const raizAbsoluta = path.resolve(raiz);
  const aRelativa = (rutaAbsoluta) =>
    path.relative(raizAbsoluta, rutaAbsoluta).split(path.sep).join('/');

  const entornos = [
    {
      id: 'estudioMate',
      nombre: 'Estudio Mate Verde Claro',
      colorFondoHex: '#dee7d4',
    },
    {
      id: 'estudioClaro',
      nombre: 'Estudio Claro',
      colorFondoHex: '#e9eef2',
    },
    {
      id: 'maderaCalida',
      nombre: 'Madera Cálida',
      colorFondoHex: '#d9ccb8',
    },
    {
      id: 'tallerIndustrial',
      nombre: 'Taller Industrial',
      colorFondoHex: '#cfd6dc',
    },
    {
      id: 'nocheDisco',
      nombre: 'Noche Disco',
      colorFondoHex: '#1a1e24',
    },
  ];

  const voces = [];
  const rutasVocesVistas = new Set();
  const carpetasVoces = [
    path.join(raizAbsoluta, 'referencias'),
    path.join(raizAbsoluta, 'libreria', 'audio', 'voces'),
    path.join(raizAbsoluta, 'Stupy_Doo_dataset', 'voice_top15'),
  ];
  for (const carpeta of carpetasVoces) {
    for (const ruta of listarArchivos(carpeta, ['.wav'], true)) {
      const rutaRelativa = aRelativa(ruta);
      if (rutasVocesVistas.has(rutaRelativa)) continue;
      rutasVocesVistas.add(rutaRelativa);
      voces.push({ nombre: path.basename(ruta, '.wav'), rutaRelativa });
    }
  }
  voces.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  const musicas = [];
  const rutasMusicasVistas = new Set();
  const carpetasMusicas = [
    { ruta: path.join(raizAbsoluta, 'referencias', 'analisis'), recursivo: false },
    { ruta: path.join(raizAbsoluta, 'libreria', 'audio', 'musica'), recursivo: true },
    { ruta: path.join(raizAbsoluta, 'libreria', 'audio'), recursivo: false },
  ];
  for (const { ruta: carpeta, recursivo } of carpetasMusicas) {
    for (const ruta of listarArchivos(carpeta, ['.wav', '.mp3'], recursivo)) {
      const rutaRelativa = aRelativa(ruta);
      if (rutasMusicasVistas.has(rutaRelativa)) continue;
      rutasMusicasVistas.add(rutaRelativa);
      musicas.push({
        nombre: path.basename(ruta, path.extname(ruta)),
        rutaRelativa,
      });
    }
  }
  musicas.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  return { ok: true, entornos, voces, musicas };
}

/**
 * Crea un proyecto nuevo con beats plantilla, guion y escena determinista.
 */
export function crearProyectoNuevo(raiz, opciones = {}) {
  const raizAbsoluta = path.resolve(raiz);
  const id = typeof opciones.id === 'string' ? opciones.id.trim() : '';
  if (!EXPRESION_ID_PROYECTO.test(id)) {
    throw crearError(
      'El ID debe tener entre 2 y 61 caracteres: minúsculas, dígitos, guion o guion bajo, empezando por minúscula o dígito.'
    );
  }

  const dirProyectos = path.join(raizAbsoluta, 'proyectos');
  const dirProyecto = path.join(dirProyectos, id);
  if (fs.existsSync(dirProyecto)) {
    throw crearError(`Ya existe un proyecto con ID "${id}".`, 409);
  }

  const titulo = typeof opciones.titulo === 'string' ? opciones.titulo.trim() : '';
  if (!titulo) throw crearError('Se requiere un título para el proyecto.');

  const descripcion =
    typeof opciones.descripcion === 'string' ? opciones.descripcion.trim() : '';
  const colorFondo =
    typeof opciones.colorFondo === 'string' && opciones.colorFondo.trim()
      ? opciones.colorFondo.trim()
      : COLOR_FONDO_DEFECTO;
  if (!/^#[0-9a-fA-F]{6}$/.test(colorFondo)) {
    throw crearError('El color de fondo debe tener el formato #RRGGBB.');
  }

  let cantidadBeats = opciones.cantidadBeats ?? 4;
  if (typeof cantidadBeats === 'string' && cantidadBeats.trim()) {
    cantidadBeats = Number(cantidadBeats);
  }
  if (!Number.isInteger(cantidadBeats) || cantidadBeats < 1 || cantidadBeats > 20) {
    throw crearError('La cantidad de beats debe ser un entero entre 1 y 20.');
  }

  const vozReferenciaWav =
    typeof opciones.vozReferenciaWav === 'string' && opciones.vozReferenciaWav.trim()
      ? opciones.vozReferenciaWav.trim()
      : null;
  const musicaArchivo =
    typeof opciones.musicaArchivo === 'string' && opciones.musicaArchivo.trim()
      ? opciones.musicaArchivo.trim()
      : null;

  fs.mkdirSync(path.join(dirProyecto, 'beats'), { recursive: true });
  fs.mkdirSync(path.join(dirProyecto, 'utileria'), { recursive: true });

  // index.html: se reutiliza la plantilla real del proyecto de referencia.
  const rutaPlantilla = path.join(dirProyectos, 'ruedas_tren_v2', 'index.html');
  let html = fs.readFileSync(rutaPlantilla, 'utf8');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>VIDEOCODE — ${escaparHtml(titulo)}</title>`);
  html = html.replace(/background:\s*#[0-9a-fA-F]{6}\s*;/i, `background: ${colorFondo};`);
  fs.writeFileSync(path.join(dirProyecto, 'index.html'), html, 'utf8');

  const beatsManifiesto = [];
  const beatsGuion = [];
  for (let numero = 1; numero <= cantidadBeats; numero += 1) {
    const idBeat = `beat_${String(numero).padStart(2, '0')}`;
    const tituloBeat = `ESCENA ${numero}`;
    beatsManifiesto.push({
      id: idBeat,
      archivo: `beats/${idBeat}.js`,
      duracionSeg: 4,
      titulo: tituloBeat,
    });
    beatsGuion.push(
      crearBloqueGuion(idBeat, `Narración inicial del beat ${numero}.`)
    );
    fs.writeFileSync(
      path.join(dirProyecto, 'beats', `${idBeat}.js`),
      crearContenidoBeat(idBeat, tituloBeat, 4),
      'utf8'
    );
  }

  const manifiesto = {
    id,
    titulo,
    descripcion,
    resolucion: { ancho: 720, alto: 1280 },
    fps: 30,
    duracionSeg: recalcularDuracion({ beats: beatsManifiesto }),
    estado: 'borrador',
    beats: beatsManifiesto,
  };
  escribirJson(path.join(dirProyecto, 'proyecto.json'), manifiesto);

  const guion = {
    version: 'guion/1',
    proyecto: id,
    voz: {
      motor: 'qwen3tts',
      modelo: 'Qwen/Qwen3-TTS-12Hz-0.6B-Base',
      referenciaWav: vozReferenciaWav,
      idioma: 'es',
    },
    ...(musicaArchivo ? { musica: { archivo: musicaArchivo, volumenDb: -12 } } : {}),
    beats: beatsGuion,
  };
  escribirJson(path.join(dirProyecto, 'guion.json'), guion);

  fs.writeFileSync(
    path.join(dirProyecto, 'proyecto.js'),
    crearContenidoProyectoJs(beatsManifiesto.map((beat) => beat.id), colorFondo),
    'utf8'
  );

  actualizarMapaSilencioso();
  return { ok: true, id };
}

/**
 * Agrega un beat nuevo (o clona uno existente) al proyecto indicado.
 */
export function agregarBeat(raiz, idProyecto, opciones = {}) {
  const { dirProyecto } = resolverProyecto(raiz, idProyecto);
  const rutaManifiesto = path.join(dirProyecto, 'proyecto.json');
  const manifiesto = leerJson(rutaManifiesto, { obligatorio: true });
  if (!Array.isArray(manifiesto.beats)) manifiesto.beats = [];

  const dirBeats = path.join(dirProyecto, 'beats');
  fs.mkdirSync(dirBeats, { recursive: true });
  const idBeat = siguienteIdBeat(dirBeats, manifiesto);
  const numero = numeroBeat(idBeat) ?? 1;

  let duracionSeg = opciones.duracionSeg ?? 4;
  if (typeof duracionSeg === 'string' && duracionSeg.trim()) duracionSeg = Number(duracionSeg);
  if (!Number.isFinite(duracionSeg) || duracionSeg <= 0 || duracionSeg > 60) {
    throw crearError('La duración del beat debe ser un número entre 0 y 60 segundos.');
  }
  duracionSeg = Math.round(duracionSeg * 100) / 100;

  const titulo = typeof opciones.titulo === 'string' && opciones.titulo.trim()
    ? opciones.titulo.trim()
    : `ESCENA ${numero}`;
  const texto = typeof opciones.texto === 'string' && opciones.texto.trim()
    ? opciones.texto.trim()
    : `Narración inicial del beat ${numero}.`;
  const despuesDeBeat = opciones.despuesDeBeat ? normalizarIdBeat(opciones.despuesDeBeat) : null;

  let duplicadoGuion = null;
  if (opciones.duplicarDe) {
    const idOrigen = normalizarIdBeat(opciones.duplicarDe);
    const rutaOrigen = path.join(dirBeats, `${idOrigen}.js`);
    if (fs.existsSync(rutaOrigen) && fs.statSync(rutaOrigen).isFile()) {
      const contenidoOrigen = fs.readFileSync(rutaOrigen, 'utf8');
      const contenidoClon = contenidoOrigen
        .replace(/export const beat\d+/g, `export const ${identificadorBeat(idBeat)}`)
        .split(`'${idOrigen}'`)
        .join(`'${idBeat}'`);
      fs.writeFileSync(path.join(dirBeats, `${idBeat}.js`), contenidoClon, 'utf8');

      const rutaGuion = path.join(dirProyecto, 'guion.json');
      const guionOrigen = leerJson(rutaGuion);
      const bloqueOrigen = guionOrigen?.beats?.find((beat) => beat?.id === idOrigen);
      if (bloqueOrigen) {
        duplicadoGuion = JSON.parse(JSON.stringify(bloqueOrigen));
        duplicadoGuion.id = idBeat;
      }
    }
  }

  if (!fs.existsSync(path.join(dirBeats, `${idBeat}.js`))) {
    fs.writeFileSync(
      path.join(dirBeats, `${idBeat}.js`),
      crearContenidoBeat(idBeat, titulo, duracionSeg),
      'utf8'
    );
  }

  const nuevoBeat = {
    id: idBeat,
    archivo: `beats/${idBeat}.js`,
    duracionSeg,
    titulo,
  };
  insertarBeat(manifiesto.beats, despuesDeBeat, nuevoBeat);
  manifiesto.duracionSeg = recalcularDuracion(manifiesto);
  escribirJson(rutaManifiesto, manifiesto);

  const rutaGuion = path.join(dirProyecto, 'guion.json');
  const guion = leerJson(rutaGuion);
  if (guion) {
    if (!Array.isArray(guion.beats)) guion.beats = [];
    const bloque = duplicadoGuion || crearBloqueGuion(idBeat, texto);
    insertarBeat(guion.beats, despuesDeBeat, bloque);
    escribirJson(rutaGuion, guion);
  }

  const rutaProyectoJs = path.join(dirProyecto, 'proyecto.js');
  if (fs.existsSync(rutaProyectoJs)) {
    const contenido = fs.readFileSync(rutaProyectoJs, 'utf8');
    fs.writeFileSync(
      rutaProyectoJs,
      sincronizarProyectoJs(contenido, manifiesto.beats.map((beat) => beat.id)),
      'utf8'
    );
  }

  actualizarMapaSilencioso();
  return { ok: true, idBeat };
}

/**
 * Reordena los beats del proyecto conservando la integridad de todos sus archivos.
 */
export async function reordenarBeats(raiz, idProyecto, nuevoOrden) {
  const { id, dirProyecto } = resolverProyecto(raiz, idProyecto);
  if (!Array.isArray(nuevoOrden) || nuevoOrden.some((valor) => typeof valor !== 'string')) {
    throw crearError('El nuevo orden debe ser una lista de IDs de beat.');
  }

  const rutaManifiesto = path.join(dirProyecto, 'proyecto.json');
  const manifiesto = leerJson(rutaManifiesto, { obligatorio: true });
  const beatsActuales = Array.isArray(manifiesto.beats) ? manifiesto.beats : [];
  const idsActuales = beatsActuales.map((beat) => beat.id);
  const ordenNormalizado = nuevoOrden.map((valor) => normalizarIdBeat(valor));
  const sonIguales =
    idsActuales.length === ordenNormalizado.length &&
    idsActuales.every((idBeat) => ordenNormalizado.includes(idBeat));
  if (!sonIguales) {
    throw crearError('El nuevo orden debe contener exactamente los mismos beats del proyecto.');
  }

  await crearSnapshot({
    proyecto: id,
    etiqueta: 'auto_reordenar',
    descripcion: 'Antes de reordenar beats',
  });

  const porId = new Map(beatsActuales.map((beat) => [beat.id, beat]));
  manifiesto.beats = ordenNormalizado.map((idBeat) => porId.get(idBeat));
  escribirJson(rutaManifiesto, manifiesto);

  const rutaGuion = path.join(dirProyecto, 'guion.json');
  const guion = leerJson(rutaGuion);
  if (guion && Array.isArray(guion.beats)) {
    const bloquesPorId = new Map(guion.beats.map((bloque) => [bloque?.id, bloque]));
    guion.beats = ordenNormalizado.map((idBeat) => bloquesPorId.get(idBeat)).filter(Boolean);
    escribirJson(rutaGuion, guion);
  }

  const rutaProyectoJs = path.join(dirProyecto, 'proyecto.js');
  if (fs.existsSync(rutaProyectoJs)) {
    const contenido = fs.readFileSync(rutaProyectoJs, 'utf8');
    fs.writeFileSync(
      rutaProyectoJs,
      sincronizarProyectoJs(contenido, ordenNormalizado),
      'utf8'
    );
  }

  actualizarMapaSilencioso();
  return { ok: true, orden: ordenNormalizado };
}

/**
 * Elimina un beat del proyecto, con snapshot previo y recálculo de duración.
 */
export async function eliminarBeat(raiz, idProyecto, idBeatEntrada) {
  const { id, dirProyecto } = resolverProyecto(raiz, idProyecto);
  const idBeat = normalizarIdBeat(idBeatEntrada);
  const rutaManifiesto = path.join(dirProyecto, 'proyecto.json');
  const manifiesto = leerJson(rutaManifiesto, { obligatorio: true });
  const beatsActuales = Array.isArray(manifiesto.beats) ? manifiesto.beats : [];
  if (beatsActuales.length <= 1) {
    throw crearError('No se puede eliminar el único beat del proyecto.');
  }
  if (!beatsActuales.some((beat) => beat?.id === idBeat)) {
    throw crearError(`El beat "${idBeat}" no existe en el proyecto.`, 404);
  }

  await crearSnapshot({
    proyecto: id,
    etiqueta: 'auto_eliminar_beat',
    descripcion: `Antes de eliminar ${idBeat}`,
  });

  const archivoBeat = path.join(dirProyecto, 'beats', `${idBeat}.js`);
  if (fs.existsSync(archivoBeat)) fs.unlinkSync(archivoBeat);

  manifiesto.beats = beatsActuales.filter((beat) => beat?.id !== idBeat);
  manifiesto.duracionSeg = recalcularDuracion(manifiesto);
  escribirJson(rutaManifiesto, manifiesto);

  const rutaGuion = path.join(dirProyecto, 'guion.json');
  const guion = leerJson(rutaGuion);
  if (guion && Array.isArray(guion.beats)) {
    guion.beats = guion.beats.filter((bloque) => bloque?.id !== idBeat);
    escribirJson(rutaGuion, guion);
  }

  const rutaProyectoJs = path.join(dirProyecto, 'proyecto.js');
  if (fs.existsSync(rutaProyectoJs)) {
    const contenido = fs.readFileSync(rutaProyectoJs, 'utf8');
    const patronImport = new RegExp(
      `^import[^\\n]*from[ \\t]+'\\.\\/beats\\/${idBeat}\\.js';[ \\t]*\\r?\\n`,
      'm'
    );
    const sinImport = contenido.replace(patronImport, '');
    fs.writeFileSync(
      rutaProyectoJs,
      sincronizarProyectoJs(sinImport, manifiesto.beats.map((beat) => beat.id)),
      'utf8'
    );
  }

  actualizarMapaSilencioso();
  return { ok: true, eliminado: idBeat };
}

/**
 * Compara mtimeMs de fuentes y salidas para describir el flujo de trabajo del proyecto.
 */
export function calcularEstadoFlujoProyecto(raiz, idProyecto) {
  const { dirProyecto, raiz: raizAbsoluta } = resolverProyecto(raiz, idProyecto);
  const dirSalida = path.join(raizAbsoluta, 'salida', idProyecto);

  const rutaGuion = path.join(dirProyecto, 'guion.json');
  const rutaManifiesto = path.join(dirProyecto, 'proyecto.json');
  const rutaProyectoJs = path.join(dirProyecto, 'proyecto.js');
  const rutasBeats = listarArchivos(path.join(dirProyecto, 'beats'), ['.js'], false);
  const rutasUtileria = listarArchivos(path.join(dirProyecto, 'utileria'), null, true);
  const rutasEscena = [rutaManifiesto, rutaProyectoJs, ...rutasBeats, ...rutasUtileria].filter(
    (ruta) => mtimeSeguro(ruta) !== null
  );

  const rutaMezcla = path.join(dirSalida, 'mezcla.wav');
  const rutaTiempos = path.join(dirSalida, 'audio_tiempos.json');
  const rutaQa = path.join(dirSalida, 'qa_resultados.json');
  const rutasMp4 = listarArchivos(dirSalida, ['.mp4'], true);

  const mtimeGuion = mtimeSeguro(rutaGuion);
  const mtimeMezcla = mtimeSeguro(rutaMezcla);
  const mtimeTiempos = mtimeSeguro(rutaTiempos);
  const mtimeQa = mtimeSeguro(rutaQa);
  const mtimeMp4 = maximoMtime(rutasMp4);
  const qa = leerJson(rutaQa);
  const estadoQa = qa?.resumen?.estado_general || null;

  function etapa(numero, id, etiqueta, estado, detalle) {
    return { id, numero, etiqueta, estado, detalle };
  }

  const etapas = [];

  if (mtimeGuion === null) {
    etapas.push(etapa(1, 'guion', 'Guion', 'pendiente', 'Falta guion.json.'));
  } else if (mtimeMezcla === null || mtimeTiempos === null) {
    etapas.push(
      etapa(1, 'guion', 'Guion', 'pendiente', 'El guion aún no tiene audio generado.')
    );
  } else if (mtimeGuion > Math.min(mtimeMezcla, mtimeTiempos)) {
    etapas.push(
      etapa(1, 'guion', 'Guion', 'desactualizado', 'guion.json es más reciente que el audio.')
    );
  } else {
    etapas.push(etapa(1, 'guion', 'Guion', 'listo', 'Guion sincronizado con el audio.'));
  }

  const referenciaEscena = maximoMtime([rutaQa, ...rutasMp4]);
  const cambiosEscena = archivosMasRecientes(rutasEscena, referenciaEscena);
  if (referenciaEscena === null) {
    etapas.push(
      etapa(2, 'escena', 'Escena', 'pendiente', 'Aún no hay QA ni video generado para la escena.')
    );
  } else if (cambiosEscena.length) {
    etapas.push(
      etapa(
        2,
        'escena',
        'Escena',
        'desactualizado',
        `Cambios sin regenerar: ${cambiosEscena.join(', ')}.`
      )
    );
  } else {
    etapas.push(etapa(2, 'escena', 'Escena', 'listo', 'Fuentes de escena actualizadas.'));
  }

  const referenciaAudio = mtimeMezcla === null || mtimeTiempos === null
    ? null
    : Math.min(mtimeMezcla, mtimeTiempos);
  const cambiosAudio = mtimeGuion === null ? [] : archivosMasRecientes([rutaGuion], referenciaAudio);
  if (referenciaAudio === null || mtimeGuion === null) {
    etapas.push(
      etapa(3, 'audio', 'Audio', 'pendiente', 'Faltan mezcla.wav o audio_tiempos.json.')
    );
  } else if (cambiosAudio.length) {
    etapas.push(
      etapa(3, 'audio', 'Audio', 'desactualizado', 'El guion cambió después del audio.')
    );
  } else {
    etapas.push(etapa(3, 'audio', 'Audio', 'listo', 'Audio generado a partir del guion actual.'));
  }

  const fuentesQa = [...rutasEscena, rutaGuion, rutaMezcla, rutaTiempos].filter(
    (ruta) => mtimeSeguro(ruta) !== null
  );
  const cambiosQa = archivosMasRecientes(fuentesQa, mtimeQa);
  if (mtimeQa === null) {
    etapas.push(etapa(4, 'qa', 'QA', 'pendiente', 'Falta qa_resultados.json.'));
  } else if (estadoQa === 'fallo') {
    etapas.push(
      etapa(
        4,
        'qa',
        'QA',
        'fallo',
        `QA con ${qa?.resumen?.reglas_fallo ?? 0} regla(s) fallida(s).`
      )
    );
  } else if (estadoQa === 'alerta') {
    etapas.push(
      etapa(
        4,
        'qa',
        'QA',
        'alerta',
        `QA con ${qa?.resumen?.reglas_alerta ?? 0} alerta(s) pendiente(s).`
      )
    );
  } else if (cambiosQa.length) {
    etapas.push(
      etapa(
        4,
        'qa',
        'QA',
        'desactualizado',
        `Fuentes modificadas tras el QA: ${cambiosQa.slice(0, 3).join(', ')}.`
      )
    );
  } else {
    etapas.push(etapa(4, 'qa', 'QA', 'listo', 'QA vigente sobre las fuentes actuales.'));
  }

  const fuentesRender = [...fuentesQa, rutaQa].filter((ruta) => mtimeSeguro(ruta) !== null);
  const cambiosRender = archivosMasRecientes(fuentesRender, mtimeMp4);
  if (mtimeMp4 === null) {
    etapas.push(etapa(5, 'render', 'Render', 'pendiente', 'No hay archivos MP4 generados.'));
  } else if (cambiosRender.length) {
    etapas.push(
      etapa(
        5,
        'render',
        'Render',
        'desactualizado',
        `Fuentes más recientes que el video: ${cambiosRender.slice(0, 3).join(', ')}.`
      )
    );
  } else if (estadoQa === 'fallo' || estadoQa === 'alerta') {
    etapas.push(
      etapa(5, 'render', 'Render', 'alerta', 'El video existe, pero el QA no está aprobado.')
    );
  } else {
    etapas.push(etapa(5, 'render', 'Render', 'listo', 'Video actualizado respecto a sus fuentes.'));
  }

  const pendiente = etapas.find((item) => item.estado !== 'listo');
  const siguientePaso = pendiente
    ? { id: pendiente.id, etiqueta: pendiente.etiqueta, motivo: pendiente.detalle }
    : {
        id: 'entregar',
        etiqueta: 'Entregar video',
        motivo: 'Todas las etapas están actualizadas.',
      };

  return { etapas, siguientePaso };
}
