#!/usr/bin/env node
/**
 * congelar_rasgos.mjs
 * -------------------
 * Cierra dos huecos del bucle de aprendizaje (Estación 6, skill `vc-aprender`):
 *
 *  1. RASGOS CONGELADOS. Guarda en `proyectos/<id>/rasgos.json` los rasgos medibles del guion
 *     (duración, palabras, WPM, SFX, forma del gancho), la predicción registrada en
 *     `proyecto.json` y el estado de QA. `salida/` no se versiona y se limpia: esto sí se conserva.
 *
 *  2. LECTURAS DEL RENDIMIENTO. `npm run aprendizajes` sobrescribe `salida/<id>/rendimiento.json`
 *     en cada corrida, así que hoy no queda historia (no se puede separar Día 2 de Día 7).
 *     Cada vez que este script corre añade a `lecturas[]` la lectura actual, solo si cambió
 *     alguna cifra respecto a la anterior.
 *
 * Los rasgos se congelan una sola vez (si ya hay rasgos con guion, no se tocan sin `--forzar`).
 * Las etiquetas heurísticas vienen de `metricas_publicacion.mjs` (no son puertas de limites_duros).
 * No modifica ningún otro archivo del proyecto. No usa red ni IA (0 tokens).
 *
 * Uso:
 *   node scripts/congelar_rasgos.mjs --proyecto=<id>
 *   node scripts/congelar_rasgos.mjs --todos [--simular] [--json]
 *   node scripts/congelar_rasgos.mjs --proyecto=<id> --forzar     (recalcula los rasgos congelados)
 *
 * Códigos de salida: 0 correcto · 1 uso incorrecto o nada que procesar · 2 hubo errores.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { clasificar } from './metricas_publicacion.mjs';

const DIR_SCRIPT = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(DIR_SCRIPT, '..');
const DIR_PROYECTOS = path.join(REPO, 'proyectos');
const DIR_SALIDA = path.join(REPO, 'salida');

const MAX_LECTURAS = 60;
const ID_VALIDO = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;
const CLAVES_COMPARAR = ['vistas', 'retencionPct', 'compartidos', 'comentarios', 'guardados'];

const ARGV = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const i = a.indexOf('=');
    return i >= 0 ? [a.slice(0, i), a.slice(i + 1)] : [a, true];
  })
);
const SOLO = typeof ARGV['--proyecto'] === 'string' ? ARGV['--proyecto'] : null;
const TODOS = Boolean(ARGV['--todos']);
const FORZAR = Boolean(ARGV['--forzar']);
const SIMULAR = Boolean(ARGV['--simular'] || ARGV['--dry-run']);
const SALIDA_JSON = Boolean(ARGV['--json']);
const AYUDA = Boolean(ARGV['--ayuda'] || ARGV['--help']);

function registrar(texto) {
  if (SALIDA_JSON) console.error(texto);
  else console.log(texto);
}

function leerJson(ruta) {
  try {
    return JSON.parse(fs.readFileSync(ruta, 'utf8'));
  } catch {
    return null;
  }
}

/** Distingue "no existe" de "existe pero está corrupto" para no pisar un archivo ilegible. */
function leerJsonEstricto(ruta) {
  if (!fs.existsSync(ruta)) return { existe: false, datos: null, error: null };
  try {
    return { existe: true, datos: JSON.parse(fs.readFileSync(ruta, 'utf8')), error: null };
  } catch (e) {
    return { existe: true, datos: null, error: e.message };
  }
}

function numero(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

function redondear(valor, decimales = 1) {
  return Number.isFinite(valor) ? Number(valor.toFixed(decimales)) : null;
}

/** Facebook exporta "MM/DD/YYYY HH:mm" (p. ej. 12/16/2026 09:53). Devuelve milisegundos UTC o null. */
function parsearFechaFB(texto) {
  const m = String(texto || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  const [, mes, dia, anio, hh = '0', mm = '0'] = m;
  const ms = Date.UTC(Number(anio), Number(mes) - 1, Number(dia), Number(hh), Number(mm));
  return Number.isFinite(ms) ? ms : null;
}

/** Ventana de lectura según la regla de vc-aprender: Día 0–1 no concluye; Día 2 filtra; Día 7 es estable. */
function ventanaDeLectura(dias) {
  if (!Number.isFinite(dias)) return 'sin_fecha';
  if (dias < 2) return 'prematura';
  if (dias < 7) return 'dia2';
  return 'dia7';
}

function estadoQa(json) {
  return json?.estado_general ?? json?.resumen?.estado_general ?? null;
}

function idsConRendimiento() {
  if (!fs.existsSync(DIR_SALIDA)) return [];
  return fs
    .readdirSync(DIR_SALIDA, { withFileTypes: true })
    .filter(
      (e) =>
        e.isDirectory() &&
        !e.name.startsWith('_') &&
        fs.existsSync(path.join(DIR_SALIDA, e.name, 'rendimiento.json'))
    )
    .map((e) => e.name)
    .sort();
}

function construirLectura(pub, generadoEn, ahoraIso) {
  const vistas = numero(pub.vistas) ?? 0;
  const guardados = numero(pub.guardados) ?? 0;
  const base = {
    vistas,
    retencionPct: numero(pub.retencionPct),
    segundosMedios: numero(pub.segundosMedios),
    compartidos: numero(pub.compartidos),
    comentarios: numero(pub.comentarios),
    guardados,
    reacciones: numero(pub.reacciones),
    compartidosPor1k: numero(pub.compartidosPor1k),
    comentariosPor1k: numero(pub.comentariosPor1k),
    guardadosPor1k: vistas > 0 ? redondear((guardados / vistas) * 1000, 2) : 0,
  };
  const msPublicacion = parsearFechaFB(pub.fecha);
  const msGenerado = generadoEn ? Date.parse(generadoEn) : NaN;
  const diasAlGenerar =
    msPublicacion !== null && Number.isFinite(msGenerado)
      ? redondear((msGenerado - msPublicacion) / 86400000, 1)
      : null;
  return {
    leidoEn: ahoraIso,
    datosGeneradosEn: generadoEn || null,
    diasAlGenerar,
    ventana: ventanaDeLectura(diasAlGenerar),
    ...base,
    etiquetas: clasificar(base),
  };
}

function construirCongelado({ guion, tiempos, proyecto, principal, calificaciones, qaCompleto, qaGuionAudio, totalPublicaciones }) {
  const beats = Array.isArray(guion?.beats) ? guion.beats : [];
  let rasgos = null;
  if (guion) {
    const palabras = beats.reduce(
      (acc, b) => acc + String(b?.texto || '').split(/\s+/).filter(Boolean).length,
      0
    );
    const sfx = beats.reduce((acc, b) => acc + (Array.isArray(b?.sfx) ? b.sfx.length : 0), 0);

    const candidatos = [
      [numero(tiempos?.duracionTotalSeg ?? tiempos?.duracion_total_seg), 'audio_tiempos.json'],
      [numero(principal.duracionSeg), 'duracion publicada (rendimiento.json)'],
      [numero(proyecto?.duracionSeg), 'proyecto.json (estimada)'],
    ];
    const elegido = candidatos.find(([valor]) => valor !== null && valor > 0);
    const duracionSeg = elegido ? elegido[0] : null;
    const hook = String(beats[0]?.texto || '');

    rasgos = {
      duracionSeg,
      fuenteDuracion: elegido ? elegido[1] : null,
      beats: beats.length || null,
      palabras: palabras || null,
      wpm: duracionSeg && palabras ? redondear((palabras / duracionSeg) * 60, 1) : null,
      sfx: sfx || null,
      sfxPorMin: duracionSeg && sfx ? redondear((sfx / duracionSeg) * 60, 1) : null,
      hookTexto: hook || null,
      hookPalabras: hook ? hook.split(/\s+/).filter(Boolean).length : null,
      hookNumeros: (hook.match(/\d/g) || []).length,
      hookSegundaPersona: /\b(tu|tus|te|ti)\b/i.test(hook) ? 1 : 0,
      hookPregunta: hook.includes('?') ? 1 : 0,
      arquetipo:
        typeof proyecto?.arquetipo === 'string' && proyecto.arquetipo.trim()
          ? proyecto.arquetipo.trim()
          : null,
    };
  }

  return {
    publicacion: {
      idPublicacion: principal.idPublicacion ?? null,
      fecha: principal.fecha ?? null,
      enlace: principal.enlace ?? null,
      titulo: String(principal.titulo || '').split('\n')[0].slice(0, 120) || null,
      duracionPublicadaSeg: numero(principal.duracionSeg),
      publicacionesEnRendimiento: totalPublicaciones,
    },
    rasgos,
    prediccion: {
      ideaCentral: proyecto?.ideaCentral ?? proyecto?.rubricaEngagement?.ideaCentral ?? null,
      rubricaEngagement: proyecto?.rubricaEngagement ?? null,
    },
    calidad: {
      calificacionGlobal: numero(calificaciones?.global),
      qaCompleto: estadoQa(qaCompleto),
      qaGuionAudio: estadoQa(qaGuionAudio),
    },
    fuentes: {
      guion: Boolean(guion),
      audio_tiempos: Boolean(tiempos),
      proyecto_json: Boolean(proyecto),
      calificaciones: Boolean(calificaciones),
      qa_resultados: Boolean(qaCompleto),
      qa_guion_audio: Boolean(qaGuionAudio),
    },
  };
}

function procesar(id) {
  if (!ID_VALIDO.test(id) || id.includes('..')) {
    return { id, accion: 'omitido', motivo: 'id de proyecto inválido' };
  }
  const dirProyecto = path.join(DIR_PROYECTOS, id);
  if (!fs.existsSync(dirProyecto) || !fs.statSync(dirProyecto).isDirectory()) {
    return { id, accion: 'omitido', motivo: 'no existe proyectos/<id>/' };
  }

  const rendimiento = leerJson(path.join(DIR_SALIDA, id, 'rendimiento.json'));
  const publicaciones = Array.isArray(rendimiento?.publicaciones) ? rendimiento.publicaciones : [];
  if (!publicaciones.length) {
    return { id, accion: 'omitido', motivo: 'sin salida/<id>/rendimiento.json con publicaciones (corre npm run aprendizajes)' };
  }
  const principal = [...publicaciones].sort((a, b) => (numero(b.vistas) || 0) - (numero(a.vistas) || 0))[0];

  const destino = path.join(dirProyecto, 'rasgos.json');
  const previo = leerJsonEstricto(destino);
  if (previo.error && !FORZAR) {
    return { id, accion: 'omitido', motivo: `rasgos.json ilegible (${previo.error}); revísalo o usa --forzar` };
  }
  const anterior = previo.datos && typeof previo.datos === 'object' ? previo.datos : null;

  const congelar = FORZAR || !anterior || !anterior.fuentes?.guion;
  let congelado;
  if (congelar) {
    congelado = construirCongelado({
      guion: leerJson(path.join(dirProyecto, 'guion.json')),
      tiempos: leerJson(path.join(DIR_SALIDA, id, 'audio_tiempos.json')),
      proyecto: leerJson(path.join(dirProyecto, 'proyecto.json')),
      principal,
      calificaciones: leerJson(path.join(DIR_SALIDA, id, 'calificaciones.json')),
      qaCompleto: leerJson(path.join(DIR_SALIDA, id, 'qa_resultados.json')),
      qaGuionAudio: leerJson(path.join(DIR_SALIDA, id, 'qa_guion_audio.json')),
      totalPublicaciones: publicaciones.length,
    });
  } else {
    congelado = {
      publicacion: anterior.publicacion ?? null,
      rasgos: anterior.rasgos ?? null,
      prediccion: anterior.prediccion ?? null,
      calidad: anterior.calidad ?? null,
      fuentes: anterior.fuentes ?? null,
    };
  }

  const ahoraIso = new Date().toISOString();
  const lecturas = Array.isArray(anterior?.lecturas) ? [...anterior.lecturas] : [];
  const lectura = construirLectura(principal, principal.datosHasta || rendimiento.generadoEn, ahoraIso);
  const ultima = lecturas[lecturas.length - 1];
  const lecturaNueva = !ultima || CLAVES_COMPARAR.some((k) => ultima[k] !== lectura[k]);
  if (lecturaNueva) lecturas.push(lectura);
  while (lecturas.length > MAX_LECTURAS) lecturas.shift();

  const firma = (c) => JSON.stringify([c?.publicacion, c?.rasgos, c?.prediccion, c?.calidad, c?.fuentes]);
  const cambioCongelado = congelar && firma(congelado) !== firma(anterior);

  let accion;
  if (!anterior) accion = 'creado';
  else if (cambioCongelado || lecturaNueva) accion = 'actualizado';
  else accion = 'sin_cambios';

  if (accion !== 'sin_cambios' && !SIMULAR) {
    const doc = {
      version: 'rasgos/1',
      proyecto: id,
      creadoEn: anterior?.creadoEn ?? ahoraIso,
      actualizadoEn: ahoraIso,
      nota:
        'rasgos/prediccion/calidad se congelan una vez (usa --forzar para recalcular). ' +
        'lecturas[] acumula el rendimiento: ventana prematura = Día 0-1, no concluye; dia2 filtra; dia7 es estable. ' +
        'Las etiquetas son heurísticas del canal (APRENDIZAJES.md), no puertas de limites_duros.json.',
      ...congelado,
      lecturas,
    };
    const temporal = `${destino}.tmp`;
    fs.writeFileSync(temporal, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
    fs.renameSync(temporal, destino);
  }

  return {
    id,
    accion,
    simulado: SIMULAR,
    lecturaNueva,
    lecturasTotales: lecturas.length,
    ventana: lecturaNueva ? lectura.ventana : ultima?.ventana ?? null,
    vistas: principal.vistas ?? null,
    retencionPct: numero(principal.retencionPct),
    sinGuion: !congelado.fuentes?.guion,
  };
}

function mostrarAyuda() {
  registrar(
    [
      'congelar_rasgos.mjs — congela rasgos del guion y acumula lecturas de rendimiento por proyecto.',
      '',
      '  --proyecto=<id>   procesa un proyecto',
      '  --todos           procesa todos los salida/<id>/rendimiento.json',
      '  --forzar          recalcula los rasgos congelados (las lecturas previas se conservan)',
      '  --simular         no escribe nada, solo informa',
      '  --json            un objeto JSON por stdout; mensajes humanos a stderr',
      '',
      'Escribe únicamente proyectos/<id>/rasgos.json.',
    ].join('\n')
  );
}

function main() {
  if (AYUDA) {
    mostrarAyuda();
    return 0;
  }
  if (!SOLO && !TODOS) {
    mostrarAyuda();
    return 1;
  }
  if (SOLO && TODOS) {
    console.error('Usa --proyecto=<id> o --todos, no ambos.');
    return 1;
  }

  const ids = TODOS ? idsConRendimiento() : [SOLO];
  if (!ids.length) {
    console.error('No hay salida/<id>/rendimiento.json. Corre primero: npm run aprendizajes');
    return 1;
  }

  const resultados = [];
  let errores = 0;
  for (const id of ids) {
    let resultado;
    try {
      resultado = procesar(id);
    } catch (e) {
      resultado = { id, accion: 'error', motivo: e.message };
    }
    if (resultado.accion === 'error') errores += 1;
    resultados.push(resultado);
    if (resultado.accion === 'omitido' || resultado.accion === 'error') {
      registrar(`[congelar_rasgos] ${id}: ${resultado.accion} — ${resultado.motivo}`);
    } else {
      const extra = resultado.lecturaNueva ? ` · lectura nueva (${resultado.ventana})` : '';
      const aviso = resultado.sinGuion ? ' · sin guion.json (solo lecturas)' : '';
      registrar(
        `[congelar_rasgos] ${id}: ${resultado.accion}${resultado.simulado ? ' (simulado)' : ''}` +
          ` · ${resultado.vistas ?? 's/d'} vistas · ret ${resultado.retencionPct ?? 's/d'} %${extra}${aviso}`
      );
    }
  }

  const resumen = resultados.reduce((acc, r) => ({ ...acc, [r.accion]: (acc[r.accion] || 0) + 1 }), {});
  registrar(`[congelar_rasgos] resumen: ${JSON.stringify(resumen)}`);
  if (SALIDA_JSON) console.log(JSON.stringify({ resumen, resultados }));
  if (errores) return 2;
  if (resultados.every((r) => r.accion === 'omitido')) return 1;
  return 0;
}

process.exit(main());
