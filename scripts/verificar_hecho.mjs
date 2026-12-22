// "Definición de hecho" de un proyecto VIDEOCODE: una sola orden que revisa
// pre-vuelo, artefactos, QA, congelamiento, riqueza visual, audio y render.
// Evita rondas de corrección tardías y el gasto de tokens que provocan.
//
// Uso CLI:
//   node scripts/verificar_hecho.mjs --proyecto=<id>
//   node scripts/verificar_hecho.mjs --proyecto=<id> --con-render
//   node scripts/verificar_hecho.mjs --proyecto=<id> --json
//   node scripts/verificar_hecho.mjs --proyecto=<id> --sin-pre-vuelo --estricto
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  RAIZ_REPO,
  resolverRutasProyecto,
  leerManifiestoProyecto,
  leerJsonOpcional,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';
import { cargarLimitesDuros, resolverPerfilProyecto } from './limites_duros.mjs';
import { ejecutarPreVuelo } from './pre_vuelo.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parsearArgs(argv) {
  const args = { proyecto: null, json: false, conRender: false, sinPreVuelo: false, sinQa: false, estricto: false };
  for (const a of argv) {
    if (a === '--json') args.json = true;
    else if (a === '--con-render') args.conRender = true;
    else if (a === '--sin-pre-vuelo') args.sinPreVuelo = true;
    else if (a === '--sin-qa') args.sinQa = true;
    else if (a === '--estricto') args.estricto = true;
    else if (a.startsWith('--proyecto=')) args.proyecto = a.slice('--proyecto='.length).trim();
    else if (!a.startsWith('--') && !args.proyecto) args.proyecto = a.trim();
  }
  return args;
}

function existe(ruta) {
  return Boolean(ruta) && fs.existsSync(ruta);
}

/**
 * Verifica la definición de hecho de un proyecto.
 */
export async function verificarHecho({ proyecto, conRender = false, sinPreVuelo = false, sinQa = false, estricto = false } = {}) {
  if (!proyecto) throw new Error('Debes indicar --proyecto=<id>.');
  const rutas = resolverRutasProyecto(proyecto);
  const manifiesto = leerManifiestoProyecto(proyecto, { obligatorio: false });
  const limites = cargarLimitesDuros();
  const umbralRiqueza = 80;
  const items = [];

  const agregar = (id, ok, detalle, { aviso = false } = {}) => {
    items.push({ id, estado: ok ? 'ok' : aviso ? 'aviso' : 'fallo', detalle });
  };

  // 1) Estructura del proyecto
  agregar('index_html', existe(path.join(rutas.carpetaProyecto, 'index.html')), 'index.html del proyecto');
  agregar('proyecto_js', existe(path.join(rutas.carpetaProyecto, 'proyecto.js')), 'proyecto.js del proyecto');
  agregar('guion_json', existe(path.join(rutas.carpetaProyecto, 'guion.json')), 'guion.json del proyecto');

  const beatsManifiesto = Array.isArray(manifiesto?.beats) ? manifiesto.beats : [];
  agregar('beats_declarados', beatsManifiesto.length > 0, `${beatsManifiesto.length} beat(s) en proyecto.json`);
  // Modo Fábrica (`escenas/1`): los beats se declaran en escenas.json; `beats/*.js` solo
  // existe para beats ★ custom opcionales, así que no se exige un archivo por beat.
  const rutaEscenas = path.join(rutas.carpetaProyecto, 'escenas.json');
  const escenasDecl = existe(rutaEscenas) ? leerJsonOpcional(rutaEscenas) : null;
  const idsEscenas = new Set((Array.isArray(escenasDecl?.beats) ? escenasDecl.beats : []).map((b) => b?.id).filter(Boolean));
  const beatsFaltantes = beatsManifiesto
    .filter((b) =>
      escenasDecl
        ? !idsEscenas.has(b.id)
        : !existe(path.join(rutas.carpetaProyecto, b.archivo || `beats/${b.id}.js`))
    )
    .map((b) => b.id);
  agregar(
    'beats_archivos',
    beatsFaltantes.length === 0,
    beatsFaltantes.length
      ? `faltan: ${beatsFaltantes.join(', ')}`
      : escenasDecl
        ? 'beats declarados en escenas.json (Modo Fábrica)'
        : 'todos los beats existen'
  );

  // 2) Pre-vuelo (sintaxis, imports, JSON, límites del guion y lint de beats)
  let preVuelo = null;
  if (!sinPreVuelo) {
    preVuelo = await ejecutarPreVuelo({ proyecto, silencioso: true, estricto });
    agregar('pre_vuelo', preVuelo.ok, `${preVuelo.errores} error(es) · ${preVuelo.avisosTotal} aviso(s)`);
  }

  // 3) Audio
  const rutaTiempos = path.join(rutas.carpetaSalida, 'audio_tiempos.json');
  agregar('audio_tiempos', existe(rutaTiempos), rutaRelativa(rutaTiempos));
  const rutaMezcla = path.join(rutas.carpetaSalida, 'mezcla.wav');
  const rutaMezclaPro = path.join(rutas.carpetaSalida, 'mezcla_pro.wav');
  agregar('mezcla_audio', existe(rutaMezcla) || existe(rutaMezclaPro), existe(rutaMezclaPro) ? 'mezcla_pro.wav' : 'mezcla.wav');

  // 4) QA
  const rutaQa = path.join(rutas.carpetaSalida, 'qa_resultados.json');
  const qa = sinQa ? null : leerJsonOpcional(rutaQa);
  if (sinQa) {
    agregar('qa', false, 'QA omitida a propósito (piloto/prueba)', { aviso: true });
  } else if (qa?.resumen) {
    const estado = String(qa.resumen.estado_general || 'sin_estado');
    agregar('qa', estado === 'aprobado', `estado=${estado} · ${qa.resumen.puertas_aprobadas}/${qa.resumen.puertas_totales} puertas`, {
      aviso: estado === 'alerta',
    });
  } else {
    agregar('qa', false, `falta ${rutaRelativa(rutaQa)} (corre npm run qa)`);
  }

  // 5) Congelamiento y riqueza visual
  const rutaVer = path.join(rutas.carpetaSalida, 'ver_beats_congelamiento.json');
  const ver = leerJsonOpcional(rutaVer);
  if (ver) {
    const congelados = Array.isArray(ver.beats) ? ver.beats.filter((b) => b.congelado).map((b) => b.id) : [];
    agregar('congelamiento', congelados.length === 0, congelados.length ? `congelados: ${congelados.join(', ')}` : 'sin beats congelados');
    const puntaje = Number(ver.riqueza?.puntaje);
    if (Number.isFinite(puntaje)) {
      agregar('riqueza_visual', puntaje >= umbralRiqueza, `${puntaje}/100 (mínimo ${umbralRiqueza})`);
    } else {
      agregar('riqueza_visual', false, 'sin medición de riqueza: vuelve a correr npm run ver:beats', { aviso: true });
    }
    // Variedad de composición: detectar pares de beats visualmente repetitivos.
    const paresSimilares = Array.isArray(ver.riqueza?.paresSimilares) ? ver.riqueza.paresSimilares : [];
    const beatsRepetitivos = Array.isArray(ver.riqueza?.beatsRepetitivos) ? ver.riqueza.beatsRepetitivos : [];
    agregar(
      'variedad_composicion',
      paresSimilares.length === 0,
      paresSimilares.length === 0
        ? 'Sin pares de beats visualmente repetitivos'
        : `${paresSimilares.length} par(es) similares: ${paresSimilares.slice(0, 6).map((p) => `${p.beatA}↔${p.beatB} (${p.similitud})`).join(', ')}`
    );
  } else {
    agregar('congelamiento', false, `falta ${rutaRelativa(rutaVer)} (corre npm run ver:beats)`);
  }

  // 6) Render final (opcional)
  const rutaMp4 = path.join(rutas.carpetaSalida, `${path.basename(proyecto)}.mp4`);
  if (conRender) agregar('render_mp4', existe(rutaMp4), rutaRelativa(rutaMp4));

  // 6b) Auditorías post-render (solo perfil estricto; proyectos legados exentos salvo opt-in).
  const guionProyecto = leerJsonOpcional(rutas.archivoGuionJson);
  const perfilProyecto = resolverPerfilProyecto({
    proyectoId: proyecto,
    guion: guionProyecto,
    proyectoJson: manifiesto,
    limites,
  });
  if (conRender && !perfilProyecto.esLegado) {
    const cmdAuditoria = `npm run auditar:video -- --proyecto=${proyecto}`;
    const rutaFrame0 = path.join(rutas.carpetaSalida, 'frame_0.png');
    const rutaHoja = path.join(rutas.carpetaSalida, 'hoja_contacto.png');
    const hojaJson = leerJsonOpcional(path.join(rutas.carpetaSalida, 'hoja_contacto.json'));
    agregar(
      'hoja_contacto',
      existe(rutaFrame0) && existe(rutaHoja),
      existe(rutaFrame0) && existe(rutaHoja)
        ? `frame_0.png + hoja_contacto.png (${hojaJson?.cuadros ?? '?'} cuadros)`
        : `faltan frame_0.png y/o hoja_contacto.png. Ejecuta: ${cmdAuditoria}`
    );

    const flashes = leerJsonOpcional(path.join(rutas.carpetaSalida, 'auditoria_flashes.json'));
    if (!flashes?.resumen) {
      agregar('auditoria_flashes', false, `falta auditoria_flashes.json. Ejecuta: ${cmdAuditoria}`);
    } else {
      agregar(
        'auditoria_flashes',
        flashes.resumen.aprobado === true,
        flashes.resumen.aprobado === true
          ? `${flashes.resumen.flashesPorSegundoMax}/s máx (límite ${flashes.muestreo?.maxFlashesPorSegundoPermitido ?? 3}/s)`
          : `${flashes.motivos?.join(' ') || 'flashes excesivos'}`
      );
    }

    const similitud = leerJsonOpcional(path.join(rutas.carpetaSalida, 'auditoria_similitud_visual.json'));
    if (!similitud?.resumen) {
      agregar('auditoria_similitud_visual', false, `falta auditoria_similitud_visual.json. Ejecuta: ${cmdAuditoria}`);
    } else {
      agregar(
        'auditoria_similitud_visual',
        similitud.resumen.aprobado === true,
        similitud.resumen.aprobado === true
          ? `${similitud.resumen.beatsAnalizados} beats · 0 pares consecutivos similares`
          : `${similitud.resumen.paresSimilaresConsecutivos} par(es) consecutivos similares (${similitud.motivos?.[0] || 'revisar informe'})`
      );
    }

    const contraste = leerJsonOpcional(path.join(rutas.carpetaSalida, 'auditoria_contraste.json'));
    if (!contraste?.resumen) {
      agregar('auditoria_contraste', false, `falta auditoria_contraste.json. Ejecuta: ${cmdAuditoria}`);
    } else {
      agregar(
        'auditoria_contraste',
        contraste.resumen.aprobado === true,
        contraste.resumen.aprobado === true
          ? `0 violaciones · mínimo ${contraste.resumen.contrasteMinimo ?? 'n/d'}:1`
          : `${contraste.resumen.violacionesUnicas} violación(es) de contraste (mín. ${contraste.resumen.contrasteMinimo ?? 'n/d'}:1)`
      );
    }
  }

  // 7) Medición de gasto (informativa)
  const rutaGasto = path.join(rutas.carpetaSalida, 'gasto_tokens.json');
  agregar('gasto_registrado', existe(rutaGasto), existe(rutaGasto) ? 'gasto_tokens.json presente' : 'sin registro de gasto', {
    aviso: true,
  });

  const fallos = items.filter((i) => i.estado === 'fallo');
  const avisos = items.filter((i) => i.estado === 'aviso');
  return {
    version: 'verificar_hecho/1',
    proyecto,
    ok: fallos.length === 0,
    resumen: { total: items.length, ok: items.length - fallos.length - avisos.length, avisos: avisos.length, fallos: fallos.length },
    items,
    preVuelo: preVuelo ? { ok: preVuelo.ok, errores: preVuelo.errores, avisos: preVuelo.avisosTotal } : null,
  };
}

async function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  try {
    const informe = await verificarHecho(args);
    if (args.json) {
      console.log(JSON.stringify(informe, null, 2));
    } else {
      console.log(`[hecho] ${informe.proyecto}: ${informe.ok ? 'LISTO' : 'NO LISTO'} (${informe.resumen.fallos} fallo(s), ${informe.resumen.avisos} aviso(s))`);
      for (const item of informe.items) {
        const marca = item.estado === 'ok' ? '✓' : item.estado === 'aviso' ? '⚠' : '✗';
        console.log(`  ${marca} ${item.id}: ${item.detalle}`);
      }
      if (!informe.ok) console.log('[hecho] Corrige los ✗ antes de dar el proyecto por terminado.');
    }
    if (!informe.ok) process.exitCode = 1;
  } catch (error) {
    console.error('[hecho] Error:', error.message);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.join(__dirname, 'verificar_hecho.mjs')) {
  await ejecutarCLI();
}
