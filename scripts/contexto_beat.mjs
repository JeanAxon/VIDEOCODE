// Construye un paquete JSON compacto y acotado para editar un beat específico con IA.
// Uso CLI:
//   node scripts/contexto_beat.mjs <id_proyecto> <id_beat> [--salida=<ruta>] [--incluir-api]
//   node scripts/contexto_beat.mjs --proyecto=<id> --beat=<beat_XX> [--salida=<ruta>] [--incluir-api]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  RAIZ_REPO as RAIZ,
  cargarTiemposProyecto,
  leerJsonOpcional,
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
  validarIdBeat,
} from './nucleo_proyectos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'contexto_beat.mjs');
}

function extraerSeccionesMarkdown(texto) {
  return texto
    .split(/\r?\n/)
    .filter((linea) => /^#{1,3}\s+/.test(linea))
    .map((linea) => linea.replace(/^#+\s+/, '').trim());
}

function resumirLibreriaDisponible() {
  const dirLib = path.join(RAIZ, 'libreria');
  if (!fs.existsSync(dirLib)) return [];
  const salida = [];
  for (const archivo of fs.readdirSync(dirLib).sort()) {
    if (!archivo.endsWith('.js')) continue;
    const texto = fs.readFileSync(path.join(dirLib, archivo), 'utf8');
    const exportsEncontrados = [];
    for (const m of texto.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z0-9_]+)/gm)) {
      exportsEncontrados.push(m[1]);
    }
    salida.push({
      modulo: `@libreria/${archivo.replace(/\.js$/, '')}`,
      exports: exportsEncontrados,
    });
  }
  return salida;
}

/**
 * Construye el contexto JSON compacto de un beat para edición asistida por IA.
 */
export function construirContextoBeat({ proyecto, beat, incluirContenidoApi = false } = {}) {
  if (!proyecto || typeof proyecto !== 'string' || !proyecto.trim()) {
    throw new Error('Debes indicar el identificador de proyecto (<id_proyecto>).');
  }
  if (!beat || typeof beat !== 'string' || !beat.trim()) {
    throw new Error('Debes indicar el identificador de beat (<id_beat>, ej. beat_01).');
  }

  const rutas = resolverRutasProyecto(proyecto, RAIZ);
  const idProyecto = rutas.id;
  const idBeat = validarIdBeat(beat);

  const carpetaProyecto = rutas.carpetaProyecto;
  if (!fs.existsSync(carpetaProyecto)) {
    throw new Error(`No existe el proyecto: proyectos/${idProyecto}`);
  }

  const manifiesto = leerJsonOpcional(rutas.archivoProyectoJson);
  const guion = leerJsonOpcional(rutas.archivoGuionJson);
  const tiempos = cargarTiemposProyecto(idProyecto, RAIZ);
  const qa = leerJsonOpcional(rutas.archivoQa);

  const entradaManifiesto = (manifiesto?.beats || []).find((b) => String(b.id) === idBeat) || null;
  const rutaCodigoBeat = rutas.rutaCodigoBeat(idBeat, entradaManifiesto?.archivo || null);
  const existeCodigo = fs.existsSync(rutaCodigoBeat);
  const contenidoCodigo = existeCodigo ? fs.readFileSync(rutaCodigoBeat, 'utf8') : null;

  // Tramo de guion.json
  const listaGuion = Array.isArray(guion?.beats) ? guion.beats : [];
  const indiceGuion = listaGuion.findIndex((b) => String(b.id) === idBeat);
  const tramoGuion = indiceGuion >= 0 ? listaGuion[indiceGuion] : null;

  // Tramo de audio_tiempos.json (o respaldo proyecto.json)
  const listaTiempos = Array.isArray(tiempos?.beats) ? tiempos.beats : [];
  const indiceTiempo = listaTiempos.findIndex((b) => String(b.id) === idBeat);
  const tramoTiempo = indiceTiempo >= 0 ? listaTiempos[indiceTiempo] : null;
  const sfxBeatResueltos = (tiempos?.sfx || []).filter((s) => s.beatId === idBeat);

  const listaReferenciaIds =
    listaGuion.length > 0
      ? listaGuion.map((b) => String(b.id))
      : listaTiempos.map((b) => String(b.id));
  const posId = listaReferenciaIds.indexOf(idBeat);
  const beatAnterior = posId > 0 ? listaReferenciaIds[posId - 1] : null;
  const beatSiguiente =
    posId >= 0 && posId < listaReferenciaIds.length - 1 ? listaReferenciaIds[posId + 1] : null;

  // Alertas y reglas filtradas desde qa_resultados.json
  const reglasQa = Array.isArray(qa?.reglas) ? qa.reglas : [];
  const reglasBeat = reglasQa.filter((r) => r.alcance === idBeat);
  const alertasBeat = reglasBeat.filter((r) => r.estado !== 'aprobado');
  const fallosGlobales = reglasQa
    .filter((r) => r.alcance === 'global' && r.estado === 'fallo')
    .map((r) => ({
      id_regla: r.id_regla,
      valor_actual: r.valor_actual,
      objetivo: r.objetivo,
      mensaje: r.mensaje,
    }));

  // Preview del beat y preview general
  const rutaPreviewBeat = rutas.rutaPreviewBeat(idBeat);
  const rutaPreviewProyecto = rutas.archivoPreview;

  // Referencia a reglas/API_MOTOR.md
  const rutaApiMotor = path.join(RAIZ, 'reglas', 'API_MOTOR.md');
  const existeApi = fs.existsSync(rutaApiMotor);
  const textoApi = existeApi ? fs.readFileSync(rutaApiMotor, 'utf8') : null;

  return {
    version: 'contexto_beat/1',
    generadoEn: new Date().toISOString(),
    proyecto: idProyecto,
    beat: idBeat,
    tituloProyecto: manifiesto?.titulo || idProyecto,
    tituloBeat: entradaManifiesto?.titulo || null,
    fps: tiempos?.fps || manifiesto?.fps || 30,
    resolucion: manifiesto?.resolucion || { ancho: 720, alto: 1280 },
    vecinos: {
      anterior: beatAnterior,
      siguiente: beatSiguiente,
    },
    codigo: {
      archivo: rutaRelativa(rutaCodigoBeat),
      existe: existeCodigo,
      lineas: contenidoCodigo ? contenidoCodigo.split(/\r?\n/).length : 0,
      contenido: contenidoCodigo,
    },
    guion: tramoGuion
      ? {
          disponible: true,
          voz: guion?.voz
            ? {
                modelo: guion.voz.modelo || null,
                idioma: guion.voz.idioma || 'es',
              }
            : null,
          tramo: tramoGuion,
        }
      : {
          disponible: false,
          voz: null,
          tramo: null,
        },
    tiempos: {
      fuente: tiempos?.fuente || null,
      tramo: tramoTiempo
        ? {
            id: tramoTiempo.id,
            inicioSeg: tramoTiempo.inicioSeg,
            finSeg: tramoTiempo.finSeg,
            duracionSeg: tramoTiempo.duracionSeg,
            duracionVozSeg: tramoTiempo.duracionVozSeg,
            inicioFrame: tramoTiempo.inicioFrame,
            frames: tramoTiempo.frames,
            archivoVoz: tramoTiempo.archivoVoz,
            hash: tramoTiempo.hash,
          }
        : null,
      sfxResueltos: sfxBeatResueltos,
    },
    qa: {
      disponible: Boolean(qa),
      resumenGlobal: qa?.resumen || null,
      formulaStupyDoo: qa?.formula_stupy_doo || null,
      alertasBeat,
      reglasBeat,
      fallosGlobales,
    },
    libreriaDisponible: resumirLibreriaDisponible(),
    preview: {
      ruta: rutaRelativa(rutaPreviewBeat),
      existe: fs.existsSync(rutaPreviewBeat),
      rutaProyecto: rutaRelativa(rutaPreviewProyecto),
      existeProyecto: fs.existsSync(rutaPreviewProyecto),
    },
    referenciaApi: {
      ruta: rutaRelativa(rutaApiMotor),
      existe: existeApi,
      secciones: textoApi ? extraerSeccionesMarkdown(textoApi) : [],
      ...(incluirContenidoApi && textoApi ? { contenido: textoApi } : {}),
    },
  };
}

function parsearArgs(argv) {
  const posicionales = [];
  const flags = {};
  for (const arg of argv) {
    if (arg === '--incluir-api') {
      flags[arg] = true;
      continue;
    }
    const idx = arg.indexOf('=');
    if (arg.startsWith('--') && idx !== -1) {
      flags[arg.slice(0, idx)] = arg.slice(idx + 1).trim();
    } else if (!arg.startsWith('--')) {
      posicionales.push(arg.trim());
    }
  }
  return {
    proyecto: flags['--proyecto'] || posicionales[0] || null,
    beat: flags['--beat'] || posicionales[1] || null,
    salida: flags['--salida'] || null,
    incluirContenidoApi: flags['--incluir-api'] === true,
  };
}

function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  try {
    const contexto = construirContextoBeat({
      proyecto: args.proyecto,
      beat: args.beat,
      incluirContenidoApi: args.incluirContenidoApi,
    });
    const textoJson = `${JSON.stringify(contexto, null, 2)}\n`;
    if (args.salida) {
      const rutaDestino = path.isAbsolute(args.salida)
        ? args.salida
        : path.resolve(RAIZ, args.salida);
      fs.mkdirSync(path.dirname(rutaDestino), { recursive: true });
      fs.writeFileSync(rutaDestino, textoJson, 'utf8');
      console.error(`[contexto_beat] Escrito en ${rutaRelativa(rutaDestino)}`);
    } else {
      process.stdout.write(textoJson);
    }
  } catch (error) {
    console.error('[contexto_beat] Error:', error.message);
    process.exitCode = 1;
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
