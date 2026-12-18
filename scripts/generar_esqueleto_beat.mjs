// Genera esqueletos deterministas de beats a partir de guion.json + ANCLAS.
// Objetivo: que el LLM solo dibuje la ilustración propia de cada beat en lugar
// de reescribir imports, cámara, transiciones y subtítulos (ahorro real de tokens).
//
// Uso CLI:
//   node scripts/generar_esqueleto_beat.mjs --proyecto=<id> --beat=beat_07
//   node scripts/generar_esqueleto_beat.mjs --proyecto=<id> --modo=papel2d|3d|hibrido --todos
//   node scripts/generar_esqueleto_beat.mjs --proyecto=<id> --todos --forzar
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import {
  resolverRutasProyecto,
  leerGuionProyecto,
  leerManifiestoProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';
import { sincronizarEstadoPlanSilencioso } from './estado_plan.mjs';
import { asegurarSnapshotAntesDeReescribir } from './snapshots.mjs';

const PALETAS = ['C.durazno', 'C.lila', 'C.menta', 'C.cielo', 'C.rosa'];
const TRANSICIONES = ['X1', 'X2', 'X3', 'X4', 'X6'];
const DIRECCIONES = ['der', 'izq', 'arriba', 'abajo'];
const MODOS_VALIDOS = new Set(['papel2d', '3d', 'hibrido']);

function parsearArgs(argv) {
  const args = { proyecto: null, beat: null, modo: null, todos: false, forzar: false, simular: false, json: false };
  for (const a of argv) {
    if (a === '--todos') args.todos = true;
    else if (a === '--forzar') args.forzar = true;
    else if (a === '--simular' || a === '--dry-run') args.simular = true;
    else if (a === '--json') args.json = true;
    else if (a.startsWith('--proyecto=')) args.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--beat=')) args.beat = a.slice('--beat='.length).trim();
    else if (a.startsWith('--modo=')) args.modo = a.slice('--modo='.length).trim().toLowerCase();
  }
  return args;
}

function numeroDeBeat(idBeat) {
  const m = String(idBeat).match(/(\d+)/);
  return m ? Number.parseInt(m[1], 10) : 1;
}

function idValido(idBeat) {
  return /^beat_\d{2}$/.test(String(idBeat));
}

function escaparTexto(texto) {
  return String(texto || '').replace(/\r?\n/g, ' ').replace(/\*\//g, '* /').trim();
}

function elegirPalabraAcento(texto) {
  const palabras = String(texto || '')
    .replace(/[¿?¡!.,;:()"']/g, ' ')
    .split(/\s+/)
    .filter((p) => p.length >= 5);
  if (!palabras.length) return '';
  return palabras.sort((a, b) => b.length - a.length)[0];
}

/** Inspecciona los beats existentes para respetar la firma local del proyecto. */
function detectarFirmas(carpetaBeats, idsBeats) {
  const conjunto = idsBeats
    .map((id) => {
      const ruta = path.join(carpetaBeats, `${id}.js`);
      return fs.existsSync(ruta) ? fs.readFileSync(ruta, 'utf8') : '';
    })
    .join('\n');
  return {
    sfxLocal: /sfxEn\(\s*\d+\s*\)/.test(conjunto),
    subtitulosLocal: /crearSubtitulos\([^)]*['"]beat_\d{2}['"]/.test(conjunto),
  };
}

function construirEsqueletoPapel2d({ idBeat, n, item, A, firma, usaAnclas, modulosLocal }) {
  const exportId = `beat${String(n).padStart(2, '0')}`;
  const fondo = PALETAS[(n - 1) % PALETAS.length];
  const transicion = TRANSICIONES[(n - 1) % TRANSICIONES.length];
  const direccion = DIRECCIONES[(n - 1) % DIRECCIONES.length];
  const titular = escaparTexto(item.titularSugerido || A?.titular || 'TITULAR DEL BEAT');
  const palabra = elegirPalabraAcento(titular);
  const texto = escaparTexto(item.texto || '');
  const duracionFallback = Number(item.duracionMinSeg) || 5;

  const esLocal = modulosLocal instanceof Set;
  const tiene = (nombre) => !esLocal || modulosLocal.has(`${nombre}.js`);

  // Imports: en modo local cada helper vive en su propio módulo; en modo librería todo viene del índice.
  const lineasImport = [];
  if (esLocal) {
    lineasImport.push(
      `import { ${['C', 'ease', 'tramo', 'mezcla', 'obtenerPapel'].join(', ')} } from '../utileria/papel2d.js';`
    );
    lineasImport.push(
      `import { montarVelosProtectores, anticiparSalida, llegadaConPeso, respirarSutil } from '@libreria/papel2d/index.js';`
    );
    if (tiene('fx2d')) lineasImport.push(`import { sfxEn } from '../utileria/fx2d.js';`);
    if (tiene('texto2d')) lineasImport.push(`import { crearTitular, crearSubtitulos } from '../utileria/texto2d.js';`);
    if (tiene('camara2d')) lineasImport.push(`import { camaraCapas } from '../utileria/camara2d.js';`);
    if (tiene('transiciones2d')) lineasImport.push(`import { transicionBeat } from '../utileria/transiciones2d.js';`);
  } else {
    lineasImport.push(
      `import { C, ease, tramo, mezcla, anticiparSalida, llegadaConPeso, respirarSutil, obtenerPapel, montarVelosProtectores, sfxEn, crearTitular, crearSubtitulos, camaraCapas, transicionBeat } from '@libreria/papel2d/index.js';`
    );
  }
  if (usaAnclas) lineasImport.push(`import { ANCLAS } from '../utileria/anclasPalabras.js';`);

  const lineaAnclas = usaAnclas
    ? `const A = ANCLAS.${idBeat} || { duracion: ${duracionFallback}, titular: '${titular.replace(/'/g, "\\'")}' };\nconst SFX = ${tiene('fx2d') || !esLocal ? (firma.sfxLocal ? `sfxEn(${n})` : `sfxEn(ANCLAS, ${n})`) : '{}'};`
    : `const A = { duracion: ${duracionFallback}, titular: '${titular.replace(/'/g, "\\'")}' }; // TODO: genera anclas con npm run anclas:palabras\nconst SFX = {};`;

  const puedeTitular = tiene('texto2d');
  const puedeSubtitulos = tiene('texto2d');
  const puedeCamara = tiene('camara2d');
  const puedeTransicion = tiene('transiciones2d');

  const bloqueTitular = puedeTitular
    ? `  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '${titular.replace(/'/g, "\\'")}',
    palabraAcento: '${palabra.replace(/'/g, "\\'")}',
    colorAcento: C.verde,
  });`
    : `  // TODO titular: el proyecto local no expone crearTitular; impórtalo desde @libreria/papel2d.`;
  const bloqueSubtitulos = puedeSubtitulos
    ? `  const subtitulos = ${
        firma.subtitulosLocal ? `crearSubtitulos(esc.ui.subtitulos, '${idBeat}')` : 'crearSubtitulos(esc.ui.subtitulos, A)'
      };`
    : `  // TODO subtítulos: el proyecto local no expone crearSubtitulos.`;
  const retorno = [puedeTitular ? 'titular' : null, puedeSubtitulos ? 'subtitulos' : null].filter(Boolean);
  const bloqueRender = [
    puedeTitular ? '  o.titular.poner(t);' : null,
    puedeSubtitulos ? '  o.subtitulos.poner(t);' : null,
  ]
    .filter(Boolean)
    .join('\n');
  const tGolpe = (0.30 + ((n * 0.13) % 0.45)).toFixed(2);
  const zoomFinal = (1.04 + (n % 3) * 0.015).toFixed(3);
  const bloqueCamara = puedeCamara
    ? `    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, ${zoomFinal}],
      rot: [-0.5, 0.5],
      pullBack: true,
      punch: [{ t: ${tGolpe}, amp: 0.07 }],
      sacudidas: [[${tGolpe}, 0.12, 9]],
    });`
    : '    // TODO cámara: importa camaraCapas desde @libreria/papel2d.';
  const bloqueTransicion = puedeTransicion
    ? `    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: '${transicion}', dir: '${direccion}' },
      sale: { tipo: '${TRANSICIONES[n % TRANSICIONES.length]}', color: C.violeta, dir: '${DIRECCIONES[n % DIRECCIONES.length]}' },
    });`
    : '    // TODO transición: importa transicionBeat desde @libreria/papel2d.';

  return `// ${idBeat} — «${titular}» · esqueleto generado por scripts/generar_esqueleto_beat.mjs
// GUION: "${texto}"
// TAREA IA: reemplaza solo los bloques TODO. Imports, cámara, transición y subtítulos ya están resueltos.
${lineasImport.join('\n')}

${lineaAnclas}

function construir(esc) {
  const { fondo, medio, heroe, frente } = esc.capas;
  void fondo; void medio; void heroe; void frente;

  // Velos protectores siempre encima de escena/mundo (ui.velos, zIndex 15), nunca en capas.medio.
  const velos = esc.ui?.velos ? montarVelosProtectores(esc.ui.velos, { color: ${fondo} }) : null;
  void velos;
${bloqueTitular}
${bloqueSubtitulos}

  // TODO ilustración (Fase 2): máximo 2–3 elementos activos, foco único al 100%, 0 tarjetitas HUD de relleno.
  // Si extraes helpers compartidos a utileria/, nómbralos montar*/armar*/dibujar* (sin prefijo crear*).
  return { ${retorno.join(', ')} };
}

function render(o, t) {
  void ease; void anticiparSalida; void llegadaConPeso; void respirarSutil;
  // TODO animación (Fase 2): acción física muda (anticipación -> movimiento principal -> hold de lectura).
  // FASE A: entrada legible. FASE B en tGolpe: golpe visual + FX de pantalla (crearFXPantalla).
  // FASE C: movimiento continuo hasta A.duracion con curvas deterministas puras de t.
${bloqueRender || '  void o; void t;'}
}

export const ${exportId} = {
  id: '${idBeat}',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(${n}, ${fondo}, construir, progreso);
    render(esc.api, tLocal);
${bloqueCamara}
${bloqueTransicion}
  },
};
`;
}

function construirEsqueletoPapel2dLibreria({ idBeat, n, item, A, usaAnclas }) {
  const exportId = `beat${String(n).padStart(2, '0')}`;
  const fondo = PALETAS[(n - 1) % PALETAS.length];
  const titular = escaparTexto(item.titularSugerido || A?.titular || 'TITULAR DEL BEAT');
  const palabra = elegirPalabraAcento(titular);
  const texto = escaparTexto(item.texto || '');
  const duracionFallback = Number(A?.duracion || item.duracionMinSeg || 5);
  const impAnclas = usaAnclas ? `import { ANCLAS } from '../utileria/anclasPalabras.js';\n` : '';
  const argAnclas = usaAnclas
    ? 'ANCLAS'
    : `{ ${idBeat}: { duracion: ${duracionFallback}, titular: '${titular.replace(/'/g, "\\'")}' } }`;

  return `// ${idBeat} — «${titular}» · esqueleto Papel 2D generado por scripts/generar_esqueleto_beat.mjs
// GUION: "${texto}"
// TAREA IA: rellena SOLO construir() y render(). Titular, velos (ui.velos zIndex 15), subtítulos, cámara y transición ya están resueltos.
import {
  C,
  ease,
  tramo,
  mezcla,
  anticiparSalida,
  llegadaConPeso,
  respirarSutil,
  componerBeatPapel2D,
  secuenciaTransiciones,
} from '@libreria/papel2d/index.js';
import { aplicarEntrada2D } from '@libreria/ritmo.js';
${impAnclas}
export const ${exportId} = componerBeatPapel2D({
  numero: ${n},
  anclas: ${argAnclas},
  fondo: ${fondo},
  velos: true,
  titular: { texto: '${titular.replace(/'/g, "\\'")}', palabraAcento: '${palabra.replace(/'/g, "\\'")}', colorAcento: C.verde },
  transicion: secuenciaTransiciones(${n - 1}, { semilla: ${n * 17} }),
  construir({ capas }) {
    const { fondo: capaFondo, medio, heroe, frente } = capas;
    void capaFondo; void medio; void heroe; void frente;
    // TODO ilustración (Fase 2): máximo 2–3 elementos activos, foco único al 100%, 0 tarjetitas HUD de relleno.
    // Los velos protectores (y:0..248 y y:855..1030) se montan en ui.velos (zIndex 15), nunca en capas.medio.
    // Para helpers en utileria/, usa prefijos montar*/armar*/dibujar* (sin prefijo crear* para evitar falsos positivos en lint:beats).
    return {};
  },
  render(o, t, { sfx, duracion }) {
    void o; void t; void sfx; void duracion; void ease; void tramo; void mezcla;
    void anticiparSalida; void llegadaConPeso; void respirarSutil; void aplicarEntrada2D;
    // TODO animación (Fase 2): acción física muda (anticipación -> movimiento principal -> hold de lectura con respirarSutil) como función pura de t.
  },
});
`;
}

function construirEsqueleto3D({ idBeat, n, item, A, usaAnclas, hibrido = false }) {
  const exportId = `beat${String(n).padStart(2, '0')}`;
  const titular = escaparTexto(item.titularSugerido || A?.titular || 'TITULAR DEL BEAT');
  const texto = escaparTexto(item.texto || '');
  const duracion = Number(A?.duracion || item.duracionMinSeg || 5);
  const impAnclas = usaAnclas ? `import { ANCLAS } from '../utileria/anclasPalabras.js';\n` : '';
  const impHibrido = hibrido
    ? `import { crearFXPantalla } from '@libreria/fxPantalla.js';\nimport { crearCapa2D } from '@libreria/capas2d.js';\n`
    : '';
  const lineaSincro = usaAnclas
    ? `const sincro = crearSincronizadorAnclas(ANCLAS, '${idBeat}');`
    : `const sincro = crearSincronizadorAnclas({ ${idBeat}: { duracion: ${duracion} } }, '${idBeat}');`;
  const bloqueHibrido = hibrido
    ? `    const fx = crearFXPantalla(null, { ctx });\n    const capa2d = gestor.obtener('capa2d') || gestor.registrarOverlay('capa2d', crearCapa2D());\n    void fx; void capa2d;\n`
    : '';

  return `// ${idBeat} — «${titular}» · esqueleto ${hibrido ? 'híbrido (3D+2D)' : '3D'} generado por scripts/generar_esqueleto_beat.mjs
// GUION: "${texto}"
// TAREA IA: rellena solo la utilería y animación del beat; escena, cámara y zona segura ya están cableadas.
import { crearGestorEscena } from '@libreria/estadoEscena.js';
import { aplicarAtmosfera, fijarCamara3D, coreografiaCamara3D } from '@libreria/camara3d.js';
import { crearSincronizadorAnclas, ventanaOpacidad } from '@libreria/ritmo.js';
import { proyectarEtiquetaSegura } from '@libreria/zonaSegura.js';
import { etiquetar } from '@motor/revisor.js';
${impHibrido}${impAnclas}
${lineaSincro}

export const ${exportId} = {
  id: '${idBeat}',
  duracion: sincro.duracion,
  actualizar(ctx, tLocal, progreso) {
    const gestor = crearGestorEscena(ctx);
    gestor.reiniciar(ctx);
    aplicarAtmosfera(ctx, 'estudio_claro');
${bloqueHibrido}    coreografiaCamara3D(ctx, { tipo: 'dolly', progreso, tLocal, pos: [0, 3.2, 9.5], objetivo: [0, 1.0, 0], zoom: 1.05 });
    ctx.hud.mostrarTitularPop('${titular.replace(/'/g, "\\'")}', 'negro', tLocal, 0.12);

    // TODO escena ${hibrido ? '3D + overlays 2D' : '3D'}: activa tus props en gestor y anima como función pura de tLocal/progreso.
    // Etiqueta el sujeto principal y piezas clave para activar revisor_3d_encuadre en ver:beats:
    //   etiquetar(mallaHeroe, { nombre: 'sujeto_principal', prioridad: 'alta', objeto: 'sujeto_principal' });
    void etiquetar; void fijarCamara3D; void ventanaOpacidad; void proyectarEtiquetaSegura;
  },
};
`;
}

function detectarModoProyecto({ modoSolicitado, rutas, guion, manifiesto, carpetaUtileria, carpetaBeats, idsExistentes }) {
  if (modoSolicitado) {
    if (!MODOS_VALIDOS.has(modoSolicitado)) {
      throw new Error(`Modo inválido "${modoSolicitado}". Usa --modo=papel2d|3d|hibrido.`);
    }
    return { modo: modoSolicitado, papel2dLocal: modoSolicitado === 'papel2d' && fs.existsSync(path.join(carpetaUtileria, 'papel2d.js')) };
  }

  const papel2dLocal = fs.existsSync(path.join(carpetaUtileria, 'papel2d.js'));
  if (papel2dLocal) return { modo: 'papel2d', papel2dLocal: true };

  const metaEstilo = String(guion?.estilo || guion?.modo || manifiesto?.estilo || manifiesto?.modo || '').toLowerCase();
  if (metaEstilo.includes('papel2d') || metaEstilo.includes('papel_2d')) return { modo: 'papel2d', papel2dLocal: false };
  if (metaEstilo.includes('hibrido') || metaEstilo.includes('híbrido')) return { modo: 'hibrido', papel2dLocal: false };

  const muestras = [];
  const rutaProyectoJs = path.join(rutas.carpetaProyecto, 'proyecto.js');
  if (fs.existsSync(rutaProyectoJs)) muestras.push(fs.readFileSync(rutaProyectoJs, 'utf8'));
  for (const id of idsExistentes.slice(0, 6)) {
    const rb = path.join(carpetaBeats, `${id}.js`);
    if (fs.existsSync(rb)) muestras.push(fs.readFileSync(rb, 'utf8'));
  }
  const codigo = muestras.join('\n');
  if (/@libreria\/papel2d|papel2d\s*:\s*true/.test(codigo)) {
    return { modo: 'papel2d', papel2dLocal: false };
  }
  if (/@libreria\/(fxPantalla|capas2d)/.test(codigo) && /from\s+['"]three['"]|@motor\/escenaBase/.test(codigo)) {
    return { modo: 'hibrido', papel2dLocal: false };
  }
  return { modo: '3d', papel2dLocal: false };
}

function resolverAnclas(rutas) {
  const rutaAnclas = path.join(rutas.carpetaProyecto, 'utileria', 'anclasPalabras.js');
  if (!fs.existsSync(rutaAnclas)) return { usaAnclas: false, ANCLAS: null, rutaAnclas: null };
  return { usaAnclas: true, ANCLAS: null, rutaAnclas };
}

async function cargarAnclas(rutaAnclas) {
  if (!rutaAnclas) return null;
  try {
    const modulo = await import(`${pathToFileURL(rutaAnclas).href}?t=${Date.now()}`);
    return modulo.ANCLAS || null;
  } catch {
    return null;
  }
}

/**
 * Genera los esqueletos faltantes de un proyecto (uno o todos).
 */
export async function generarEsqueletos({ proyecto, beat = null, modo = null, todos = false, forzar = false, simular = false } = {}) {
  if (!proyecto) throw new Error('Debes indicar --proyecto=<id>.');
  const rutas = resolverRutasProyecto(proyecto);
  const guion = leerGuionProyecto(proyecto, { obligatorio: true });
  const manifiesto = leerManifiestoProyecto(proyecto, { obligatorio: false });
  const guionBeats = Array.isArray(guion.beats) ? guion.beats : [];
  if (!guionBeats.length) throw new Error(`El guion de ${proyecto} no tiene beats.`);

  const carpetaBeats = path.join(rutas.carpetaProyecto, 'beats');
  fs.mkdirSync(carpetaBeats, { recursive: true });

  const carpetaUtileria = path.join(rutas.carpetaProyecto, 'utileria');
  const modulosLocal = new Set(
    fs.existsSync(carpetaUtileria) ? fs.readdirSync(carpetaUtileria).filter((f) => f.endsWith('.js')) : []
  );
  const { usaAnclas, rutaAnclas } = resolverAnclas(rutas);
  const ANCLAS = await cargarAnclas(rutaAnclas);
  const idsExistentes = guionBeats.map((b) => b.id).filter(Boolean);
  const firma = detectarFirmas(carpetaBeats, idsExistentes);
  const { modo: modoResuelto, papel2dLocal } = detectarModoProyecto({
    modoSolicitado: modo,
    rutas,
    guion,
    manifiesto,
    carpetaUtileria,
    carpetaBeats,
    idsExistentes,
  });

  const objetivos = todos ? guionBeats : guionBeats.filter((b) => b.id === beat);
  if (!objetivos.length) {
    throw new Error(`El beat "${beat}" no existe en guion.json (ids: ${idsExistentes.join(', ')}).`);
  }

  if (forzar && !simular) {
    asegurarSnapshotAntesDeReescribir({ proyecto, motivo: 'pre_esqueleto_forzar' });
  }

  const creados = [];
  const omitidos = [];
  for (const item of objetivos) {
    const idBeat = item.id;
    if (!idValido(idBeat)) {
      omitidos.push({ beat: idBeat, motivo: 'id inválido (se espera beat_NN).' });
      continue;
    }
    const n = numeroDeBeat(idBeat);
    const rutaBeat = path.join(carpetaBeats, `${idBeat}.js`);
    if (fs.existsSync(rutaBeat) && !forzar) {
      omitidos.push({ beat: idBeat, motivo: 'ya existe (usa --forzar para sobrescribir).' });
      continue;
    }

    let contenido;
    if (modoResuelto === 'papel2d') {
      contenido = papel2dLocal
        ? construirEsqueletoPapel2d({
            idBeat,
            n,
            item,
            A: ANCLAS?.[idBeat] || null,
            firma,
            usaAnclas,
            modulosLocal,
          })
        : construirEsqueletoPapel2dLibreria({ idBeat, n, item, A: ANCLAS?.[idBeat] || null, usaAnclas });
    } else {
      contenido = construirEsqueleto3D({
        idBeat,
        n,
        item,
        A: ANCLAS?.[idBeat] || null,
        usaAnclas,
        hibrido: modoResuelto === 'hibrido',
      });
    }

    if (!simular) fs.writeFileSync(rutaBeat, contenido, 'utf8');
    creados.push({ ruta: rutaRelativa(rutaBeat), contenido: simular ? contenido : undefined });
  }

  if (!simular && creados.length > 0) {
    sincronizarEstadoPlanSilencioso(proyecto);
  }

  return {
    version: 'esqueleto_beats/2',
    proyecto,
    modo: modoResuelto,
    anclas: usaAnclas,
    simulado: simular,
    creados: creados.map((c) => c.ruta),
    omitidos,
    vistaPrevia: simular ? creados[0]?.contenido || null : null,
  };
}

async function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  if (!args.proyecto) {
    console.error('[esqueleto] Error: debes indicar --proyecto=<id> (y --beat=beat_NN o --todos).');
    process.exitCode = 1;
    return;
  }
  if (!args.beat && !args.todos) {
    console.error('[esqueleto] Error: indica --beat=beat_NN o --todos.');
    process.exitCode = 1;
    return;
  }
  try {
    const resultado = await generarEsqueletos(args);
    if (args.json) {
      console.log(JSON.stringify(resultado, null, 2));
    } else {
      console.log(
        `[esqueleto] ${resultado.proyecto} (${resultado.modo}): ${resultado.creados.length} creado(s), ` +
          `${resultado.omitidos.length} omitido(s).${resultado.simulado ? ' [SIMULACIÓN: no se escribió nada]' : ''}`
      );
      for (const ruta of resultado.creados) console.log(`  ✓ ${ruta}`);
      for (const o of resultado.omitidos) console.log(`  · ${o.beat}: ${o.motivo}`);
      if (resultado.vistaPrevia) {
        console.log('--- vista previa ---');
        console.log(resultado.vistaPrevia.split('\n').slice(0, 45).join('\n'));
        console.log('--- fin vista previa ---');
      }
      if (resultado.creados.length && !resultado.simulado) {
        console.log('[esqueleto] Siguiente: pide al agente rellenar solo los bloques TODO y valida con npm run ver:beats.');
      }
    }
  } catch (error) {
    console.error('[esqueleto] Error fatal:', error.message);
    process.exitCode = 1;
  }
}

if (Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  ejecutarCLI();
}
