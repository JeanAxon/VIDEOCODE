// Lee los proyectos del disco para la interfaz. Solo mira fechas de unos pocos archivos por proyecto y recalcula
// únicamente los que cambiaron: nunca recorre salida/ entera (miles de archivos, varios GB).
import fs from 'node:fs';
import path from 'node:path';
import { leerJsonOpcional, resolverRutasProyecto } from '../scripts/nucleo_proyectos.mjs';
import { construirPizarron } from '../scripts/pizarron.mjs';
import { esPrueba, vuelveIgual } from '../scripts/pruebas.mjs';
import { SIN_DIA } from '../scripts/registro_canal.mjs';
import { leerVersion, partirId, sinCorregir } from '../scripts/versiones.mjs';
import { calcularCola, quePide } from '../scripts/cola.mjs';
import { destinosDe, faseDe } from './secciones.mjs';
import { leerTextos } from './textos_publicacion.mjs';

const fsp = fs.promises;
const VIGENCIA_MS = 1500;
const ES_IMAGEN = /\.(png|jpe?g|webp)$/i;

/** Archivos cuya fecha decide si hay que recalcular un proyecto. */
const CLAVES_PROYECTO = ['.', 'proyecto.json', 'guion.json', 'prueba.json', 'version.json', 'estilo.json', '.reparto.json', 'AVANCE.md', 'direccion.md', 'storyboard.md', 'publicacion.md', 'sonidos.json', 'idea.json', 'escenas.json', 'beats', 'escenas', 'PIZARRON.md'];
const CLAVES_SALIDA = ['.', 'audio_tiempos.json', 'qa_guion_audio.json', 'qa_resultados.json', 'cierre.json', 'gasto_real.json', 'gasto_tokens.json', 'piezas/juicio.json', 'exportes', 'styleframes', '_ver_beats_tmp', 'fotos/identificar'];
/** Señales de que un proyecto usa el flujo actual por estaciones. */
const FLUJO_ACTUAL = ['.reparto.json', 'AVANCE.md', 'direccion.md', 'estilo.json'];

const existe = (r) => fs.existsSync(r);
const fecha = async (r) => { try { return Math.round((await fsp.stat(r)).mtimeMs); } catch { return 0; } };
const listar = (dir) => { try { return fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; } };
const url = (...partes) => `/${partes.join('/').split('/').map(encodeURIComponent).join('/')}`;
const error = (mensaje, codigoHttp) => Object.assign(new Error(mensaje), { codigoHttp });

/** Tamaño de un PNG leyendo solo su cabecera. */
function medidaPng(ruta) {
  let fd;
  try {
    fd = fs.openSync(ruta, 'r');
    const b = Buffer.alloc(24);
    fs.readSync(fd, b, 0, 24, 0);
    return b.toString('latin1', 1, 4) === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null;
  } catch { return null; } finally { if (fd !== undefined) fs.closeSync(fd); }
}
const esVertical = (ruta) => { const m = medidaPng(ruta); return Boolean(m) && Math.abs(m[0] / m[1] - 9 / 16) < 0.03; };

/** El MP4 terminado; si no lleva el nombre del proyecto, el más reciente de la raíz de su salida. */
function buscarVideo(dirSalida, nombre) {
  const mp4 = listar(dirSalida).filter((e) => e.isFile() && /\.mp4$/i.test(e.name)).map((e) => e.name);
  if (!mp4.length) return null;
  const elegido = mp4.includes(`${nombre}.mp4`) ? `${nombre}.mp4` : mp4.map((n) => ({ n, m: fs.statSync(path.join(dirSalida, n)).mtimeMs })).sort((a, b) => b.m - a.m)[0].n;
  return path.join(dirSalida, elegido);
}

/** Portada: un cuadro del video o, si aún no hay, el primer fotograma vertical que exista. */
function buscarPortada(dirSalida, video) {
  if (video) return video;
  const carpetas = listar(dirSalida).filter((e) => e.isDirectory()).map((e) => e.name);
  const orden = [...carpetas.filter((c) => c.startsWith('styleframes')).sort(), '_ver_beats_tmp', 'beats', ...carpetas.filter((c) => /^(laminas|animacion)/.test(c)).sort(), 'muestras']
    .filter((c) => carpetas.includes(c));
  for (const c of orden) {
    const nombres = listar(path.join(dirSalida, c)).filter((e) => e.isFile() && /\.png$/i.test(e.name)).map((e) => e.name).sort();
    // En _ver_beats_tmp el 50 % del primer beat muestra más que su arranque.
    const primero = nombres.filter((n) => /_50\.png$/.test(n)).concat(nombres).slice(0, 6);
    for (const n of primero) if (esVertical(path.join(dirSalida, c, n))) return path.join(dirSalida, c, n);
  }
  // Un video antiguo sin nada de eso: de sus fotogramas redibujados, el más pesado suele ser el que más enseña.
  return fotogramas(dirSalida).map((r) => ({ r, b: fs.statSync(r).size })).sort((a, b) => b.b - a.b)[0]?.r || null;
}

/** Fotogramas redibujados para reconocer un video cuyo MP4 ya no está (npm run fotos ... --carpeta=identificar). */
function fotogramas(dirSalida) {
  const dir = path.join(dirSalida, 'fotos', 'identificar');
  return listar(dir).filter((e) => e.isFile() && /^s_.*\.jpg$/.test(e.name)).map((e) => path.join(dir, e.name)).sort();
}

/** Etapas del pizarrón con palabras del dueño: nombre corto y qué se está haciendo. */
const ETAPAS = {
  Guion: ['Guion', 'Escribiendo el guion'], Estilo: ['Estilo', 'Eligiendo el estilo visual'], Dirección: ['Plan', 'Planeando las escenas'],
  Audio: ['Voz', 'Preparando la voz y los sonidos'], Escenas: ['Escenas', 'Dibujando las escenas'], Cierre: ['Revisión', 'En la revisión final'],
  Publicación: ['Textos', 'Preparando los textos'],
};
const NOMBRE_RED = [[/facebook/i, 'Facebook'], [/tiktok/i, 'TikTok'], [/youtube|shorts/i, 'YouTube'], [/instagram/i, 'Instagram'], [/whatsapp/i, 'WhatsApp']];

/** Resume el avance sin detalles técnicos: en qué etapa va, si le toca al dueño y si solo falta terminarlo. */
function resumirAvance(pizarron) {
  const etapas = (pizarron?.estaciones || []).map((e) => { const clave = e.nombre.replace(/^\d+\w?\.\s*/, ''); return { clave, nombre: ETAPAS[clave]?.[0] || clave, estado: e.estado }; });
  const actual = etapas.find((e) => e.estado === 'curso') || etapas.find((e) => e.estado === 'pendiente');
  const pendientes = pizarron?.bloqueos.length || 0;
  return {
    etapas: etapas.map(({ clave, ...e }) => e),
    haciendo: ETAPAS[actual?.clave]?.[1] || 'En pausa',
    correcciones: pendientes > 0,
    eligeEstilo: actual?.clave === 'Estilo',
    // Flash 3D no pasa por `cerrar`, que es lo que lanza ese botón.
    puedeTerminar: !pizarron?.directo && !pizarron?.situacion && actual?.clave === 'Cierre' && !pendientes && !/^corregir/i.test(pizarron.accion),
  };
}

/**
 * Una idea es una carpeta con un plan escrito y nada producido. Lo que se lee en pantalla está en idea.json
 * ({ titulo, resumen, texto: [] }); sin ese archivo se ve solo el nombre, porque los planes son técnicos.
 */
function leerIdea(carpeta) {
  const idea = leerJsonOpcional(path.join(carpeta, 'idea.json')) || {};
  const frase = (v) => (typeof v === 'string' ? v.trim() : '');
  return { titulo: frase(idea.titulo), resumen: frase(idea.resumen), texto: Array.isArray(idea.texto) ? idea.texto.map(frase).filter(Boolean) : [] };
}
const tieneIdea = (carpeta) => listar(carpeta).some((e) => e.isFile() && (e.name === 'idea.json' || /(plan|avance).*\.md$/i.test(e.name)));

export function crearDatos({ raiz, rendimiento, administracion }) {
  const dirProyectos = path.join(raiz, 'proyectos');
  const dirSalida = path.join(raiz, 'salida');
  const cache = new Map(); // id → { firma, base }
  let lectura = { t: 0, promesa: null };

  /** Rutas de un proyecto que existe de verdad; valida el id. */
  function rutas(id) {
    let r;
    try { r = resolverRutasProyecto(id, raiz); } catch (e) { throw error(e.message, 400); }
    if (!existe(r.carpetaProyecto)) throw error(`No existe el proyecto «${id}».`, 404);
    return r;
  }

  function calcularBase(id) {
    const r = resolverRutasProyecto(id, raiz);
    const p = r.carpetaProyecto;
    const s = r.carpetaSalida;
    const manifiesto = leerJsonOpcional(r.archivoProyectoJson) || {};
    const guion = leerJsonOpcional(r.archivoGuionJson);
    const tiempos = leerJsonOpcional(r.archivoAudioTiempos);
    const cierre = leerJsonOpcional(path.join(s, 'cierre.json'));
    const real = leerJsonOpcional(path.join(s, 'gasto_real.json'));
    const video = buscarVideo(s, r.nombreBase);
    const version = leerVersion(id, raiz);
    // Una versión recién creada aún no tiene imagen: enseña la del video del que viene.
    const salidaPrevia = version && path.join(dirSalida, version.de);
    const portada = buscarPortada(s, video) || (version ? buscarPortada(salidaPrevia, buscarVideo(salidaPrevia, version.de)) : null);
    const { base, numero } = partirId(id); // el número se añade al título en leerTodo, donde se conocen las demás versiones
    const flujoActual = FLUJO_ACTUAL.some((f) => existe(path.join(p, f))) || Boolean(cierre);

    let pizarron = null;
    if (flujoActual) {
      try { pizarron = construirPizarron(id, { raiz }); } catch (e) { console.error(`[interfaz] ${id}: ${e.message}`); }
    }
    const idea = !guion && !existe(r.archivoProyectoJson) && !existe(path.join(p, 'index.html')) ? leerIdea(p) : null;
    const beats = guion?.beats?.length || manifiesto.beats?.length || 0;
    return {
      id,
      titulo: `${guion?.titulo || manifiesto.titulo || idea?.titulo || base.replace(/_/g, ' ')}${esPrueba(id, raiz) ? ' (prueba)' : ''}`,
      familia: base,
      numero,
      version: version ? { de: version.de, nota: version.nota } : null,
      // Un MP4 con el cierre en rojo es un intento anterior: el video sigue en curso.
      esIdea: Boolean(idea),
      prueba: esPrueba(id, raiz),
      resumen: idea?.resumen || '',
      estado: idea ? 'idea' : video && !(cierre && !cierre.ok) ? 'listo' : flujoActual ? 'en_curso' : video ? 'listo' : 'archivo',
      partes: beats,
      duracionSeg: tiempos?.duracionTotalSeg || manifiesto.duracionSeg || (guion?.beats || []).reduce((t, b) => t + (b.duracionMinSeg || 0), 0),
      video: video ? url('salida', path.relative(dirSalida, video)) : null,
      vuelve: vuelveIgual(id, video ? fs.statSync(video).mtimeMs : 0, raiz),
      videoMs: video ? fs.statSync(video).mtimeMs : 0,
      inicio: String(guion?.beats?.[0]?.texto || '').slice(0, 160),
      rutaPortada: portada,
      tokens: real?.tokens || 0,
      usd: real?.usd || 0,
      ...resumirAvance(pizarron),
    };
  }

  async function firmar(id) {
    const p = path.join(dirProyectos, id);
    const s = path.join(dirSalida, id);
    return Promise.all([...CLAVES_PROYECTO.map((c) => fecha(path.join(p, c))), ...CLAVES_SALIDA.map((c) => fecha(path.join(s, c)))]);
  }

  async function leerTodo() {
    const ids = (await fsp.readdir(dirProyectos, { withFileTypes: true }))
      .filter((e) => e.isDirectory() && !/^[._]|^test_/.test(e.name)).map((e) => e.name);
    const lista = await Promise.all(ids.map(async (id) => {
      const fechas = await firmar(id);
      const carpeta = path.join(dirProyectos, id);
      if (!fechas[1] && !fechas[2] && !existe(path.join(carpeta, 'index.html')) && !tieneIdea(carpeta)) return null;
      const firma = fechas.join();
      const previo = cache.get(id);
      if (previo?.firma === firma) return previo.base;
      let base;
      try { base = calcularBase(id); } catch { return null; } // carpeta que no es un proyecto válido
      // La fecha del pizarrón y de la carpeta no cuentan como trabajo: se tocan solas.
      base.actualizado = Math.max(...fechas.slice(1, CLAVES_PROYECTO.length - 1), ...fechas.slice(CLAVES_PROYECTO.length + 1));
      base.portada = base.rutaPortada ? `${url('portada', id)}?v=${(await fecha(base.rutaPortada)).toString(36)}` : null;
      cache.set(id, { firma, base });
      await new Promise(setImmediate); // deja responder otras peticiones entre proyecto y proyecto
      return base;
    }));
    const proyectos = lista.filter(Boolean);
    const { porProyecto } = rendimiento.calcular(proyectos.filter((p) => !p.esIdea));
    const familias = Map.groupBy(proyectos, (p) => p.familia);
    const decisiones = administracion.leer();
    const cola = new Map(calcularCola(raiz).lista.map((x, i) => [x.id, { puesto: i + 1, tarea: x.tarea, pide: quePide({ ...x, fecha: null }), espera: x.espera }]));
    const fichas = proyectos.map(({ estado, videoMs, vuelve, familia, ...base }) => {
      const r = porProyecto.get(base.id);
      const d = decisiones(base.id);
      const hechos = { estado, videoMs, vuelve, prueba: base.prueba, conVideo: Boolean(base.video), enFacebook: Boolean(r) };
      const fase = faseDe({ ...hechos, d });
      return { ...base, porCorregir: Boolean(base.version) && !videoMs && sinCorregir(base.id, raiz), hechos, fase, destinos: destinosDe(hechos), cola: cola.get(base.id) || null, fecha: d.fecha || null, publicado: (d.publicado !== SIN_DIA && d.publicado) || r?.fecha || null, marcado: Boolean(d.publicado), reel: r ? { visualizaciones: r.visualizaciones, dinero: r.dinero, enlace: r.enlace, fecha: r.fecha, segPromedio: r.segPromedio, duracionSeg: r.duracionSeg, compartidos: r.compartidos } : null };
    }).sort((a, b) => b.actualizado - a.actualizado);
    // Con varias versiones, el número va delante del título: al final, las tarjetas lo cortan. `versiones` son todas, en orden.
    const porId = new Map(fichas.map((p) => [p.id, p]));
    for (const familia of familias.values()) {
      const versiones = familia.map((p) => porId.get(p.id)).sort((a, b) => a.numero - b.numero);
      if (versiones.length < 2 && versiones[0].numero < 2) continue;
      for (const p of versiones) p.versiones = versiones.map(({ id, numero, fase }) => ({ id, numero, fase }));
      for (const p of versiones) p.titulo = `Versión ${p.numero} · ${p.titulo}`;
    }
    return fichas;
  }

  /** Lista completa. Varias peticiones seguidas comparten una sola lectura. */
  function biblioteca() {
    if (!lectura.promesa || Date.now() - lectura.t > VIGENCIA_MS) {
      lectura = { t: Date.now(), promesa: leerTodo() };
      lectura.promesa.catch(() => { lectura.promesa = null; });
    }
    return lectura.promesa;
  }

  function guionDe(r) {
    const guion = leerJsonOpcional(r.archivoGuionJson);
    if (!Array.isArray(guion?.beats)) return null;
    const tiempos = new Map((leerJsonOpcional(r.archivoAudioTiempos)?.beats || []).map((b) => [b.id, b]));
    return {
      version: fs.statSync(r.archivoGuionJson).mtimeMs,
      beats: guion.beats.map((b) => {
        const t = tiempos.get(b.id);
        const voz = path.join(r.carpetaCacheAudio, `${b.id}.wav`);
        return {
          id: String(b.id),
          texto: b.texto || '',
          titular: typeof b.titularSugerido === 'string' ? b.titularSugerido : null,
          inicioSeg: t?.inicioSeg ?? null,
          duracionSeg: t?.duracionSeg ?? null,
          voz: existe(voz) ? `${url('salida', path.relative(dirSalida, voz))}?v=${Math.round(fs.statSync(voz).mtimeMs).toString(36)}` : null,
          vozVieja: Boolean(t && typeof t.texto === 'string' && t.texto.trim() !== (b.texto || '').trim()),
        };
      }),
    };
  }

  /** Archivos para publicar: el video de cada red y las portadas. */
  function descargasDe(r) {
    const nombres = listar(path.join(r.carpetaSalida, 'exportes')).filter((e) => e.isFile()).map((e) => e.name).sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
    const enlace = (n) => url('salida', r.id, 'exportes', n);
    const videos = {};
    for (const n of nombres.filter((x) => /\.mp4$/i.test(x))) { const red = NOMBRE_RED.find(([re]) => re.test(n.replace(r.id, '')))?.[1]; if (red) videos[red] ||= enlace(n); }
    // La misma portada suele estar en PNG y JPG: basta con una, y las redes prefieren JPG.
    const portadas = nombres.filter((n) => ES_IMAGEN.test(n) && /portada/i.test(n)).filter((n, _, todas) => !/\.png$/i.test(n) || !todas.includes(n.replace(/\.png$/i, '.jpg')));
    const final = portadas.filter((n) => /final/i.test(n));
    return { videos, portadas: (final.length ? final : portadas).map(enlace) };
  }

  async function detalle(id) {
    const r = rutas(id);
    const ficha = (await biblioteca()).find((p) => p.id === r.id);
    if (!ficha) throw error(`«${id}» no tiene archivos de proyecto.`, 404);
    let textos = [];
    try { textos = leerTextos(fs.readFileSync(path.join(r.carpetaProyecto, 'publicacion.md'), 'utf8')); } catch { /* aún no se han escrito */ }
    const muestras = path.join(r.carpetaSalida, 'muestras', 'comparacion.png');
    return { ficha, idea: ficha.esIdea ? leerIdea(r.carpetaProyecto) : null, fotogramas: ficha.video ? [] : fotogramas(r.carpetaSalida).map((f) => url('salida', path.relative(dirSalida, f))), guion: guionDe(r), textos, ...descargasDe(r), muestras: ficha.eligeEstilo && existe(muestras) ? url('salida', path.relative(dirSalida, muestras)) : null };
  }

  /**
   * Cambia texto o titular de algunos beats. Conserva el resto del archivo, guarda antes una copia y se niega
   * si otro programa lo modificó mientras se editaba.
   */
  function guardarGuion(id, { version, cambios }, respaldar) {
    const r = rutas(id);
    if (!Array.isArray(cambios) || !cambios.length) throw error('No hay cambios que guardar.', 400);
    if (!existe(r.archivoGuionJson)) throw error('Este proyecto no tiene guion.json.', 404);
    if (fs.statSync(r.archivoGuionJson).mtimeMs !== version) throw error('El guion cambió en el disco mientras lo editabas. Copia tu texto, recarga y vuelve a aplicarlo.', 409);
    const crudo = fs.readFileSync(r.archivoGuionJson, 'utf8');
    const guion = JSON.parse(crudo.replace(/^\uFEFF/, ''));
    for (const c of cambios) {
      const beat = guion.beats.find((b) => String(b.id) === c?.id);
      if (!beat) throw error(`El guion no tiene el beat «${c?.id}».`, 400);
      if (c.texto !== undefined) {
        if (typeof c.texto !== 'string' || !c.texto.trim()) throw error(`Ninguna parte del guion puede quedar vacía.`, 400);
        beat.texto = c.texto.replace(/\s+/g, ' ').trim();
      }
      if (c.titular !== undefined) {
        if (typeof c.titular !== 'string' || typeof beat.titularSugerido !== 'string') throw error(`No se puede cambiar el titular de ${c.id}.`, 400);
        beat.titularSugerido = c.titular.trim();
      }
    }
    respaldar(r.id);
    const tmp = `${r.archivoGuionJson}.${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(guion, null, 2) + (crudo.endsWith('\n') ? '\n' : ''));
    fs.renameSync(tmp, r.archivoGuionJson);
    olvidar();
    return guionDe(r);
  }

  const olvidar = () => { lectura = { t: 0, promesa: null }; };
  /** Imagen de portada según la última lectura, sin volver a mirar todos los proyectos. */
  const rutaPortada = async (id) => (cache.has(id) ? cache.get(id).base : (await biblioteca()).find((p) => p.id === id))?.rutaPortada || null;
  return { biblioteca, rutaPortada, detalle, guardarGuion, olvidar, rutas };
}
