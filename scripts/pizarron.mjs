// Pizarrón automático por proyecto (0 tokens, sin navegador ni red): proyectos/<id>/PIZARRON.md
//
// Resume en ~45 líneas el estado real de un proyecto (estaciones, compuertas, fallos activos,
// últimas decisiones del dueño y receta exacta de contexto mínimo) para que cualquier modelo
// retome un video inconcluso sin arrastrar historial ni leer archivos basura.
//
//   npm run pizarron -- --proyecto=<id>   actualiza e imprime proyectos/<id>/PIZARRON.md
//   npm run pizarron -- --inconclusos     actualiza y lista los videos activos sin terminar
//   npm run pizarron -- --todos           actualiza todos los proyectos del repositorio
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO as RAIZ, leerJsonOpcional, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { diaTexto, fechaMs, leerConfig, leerJson, motivoPrediccion, publicacionPrincipal } from './lazo.mjs';
import { esPrueba, estadoPrueba } from './pruebas.mjs';
import { huellaVideo, motivoFreno } from './directo_graves.mjs';
import { SIN_DIA, apartado, leerRegistro as leerRegistroCanal } from './registro_canal.mjs';
import { leerVersion } from './versiones.mjs';
import { aplicaReparto, leerRegistro, motivosEstilo, motivosReparto } from './guardian_reparto.mjs';
import { esAuto, esChat, esRapido } from './modo_rapido.mjs';
import { PASOS, REVISIONES, esManual, esperaRevision, faltaPreguntar, faltaPreguntarRevision, huellaTexto, ordenRevisar, pasoDe, revisaDueno, textoPregunta, textoRevision } from './pasos.mjs';

const MAX_DECISIONES = 3;
const MAX_FALLOS = 8;
const TANDA_BEATS = 4;

const leerTexto = (ruta) => (fs.existsSync(ruta) && fs.statSync(ruta).isFile() ? fs.readFileSync(ruta, 'utf8') : null);
const existe = (ruta) => fs.existsSync(ruta);

function seccionMd(md, titulo) {
  if (!md) return null;
  const lineas = md.split(/\r?\n/);
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const i = lineas.findIndex((l) => /^##\s/.test(l) && norm(l).includes(norm(titulo)));
  if (i < 0) return null;
  const fin = lineas.findIndex((l, k) => k > i && /^##\s/.test(l));
  return lineas.slice(i + 1, fin < 0 ? undefined : fin).join('\n').trim();
}

function filasTablaMd(texto) {
  const filas = (texto || '').split(/\r?\n/).filter((l) => /^\s*\|.*\|\s*$/.test(l));
  return filas.slice(2).map((l) => l.trim().slice(1, -1).split('|').map((c) => c.trim()));
}

function estadoDireccion(md) {
  if (!md) return { existe: false, enfoque: false, alternativas: 0, criticas: 0 };
  const llena = (c) => Boolean(c) && !/^[-—–.…?]+$/.test(c);
  const enfoque = Boolean(seccionMd(md, 'Enfoque propio'));
  const alternativas = filasTablaMd(seccionMd(md, 'Alternativas'))
    .filter((f) => f.length >= 4 && llena(f[0]) && f.slice(1, -1).filter(llena).length >= 2 && llena(f.at(-1))).length;
  const criticas = filasTablaMd(seccionMd(md, 'Crítica visual'))
    .filter((f) => f.length >= 3 && f.every(llena)).length;
  return { existe: true, enfoque, alternativas, criticas };
}

/** Extrae solo las últimas decisiones o acuerdos del dueño desde AVANCE.md, sin arrastrar el diario entero. */
export function extraerDecisionesRecientes(mdAvance, max = MAX_DECISIONES) {
  if (!mdAvance) return [];
  const bloques = [];
  let tituloActual = '';
  let citaActual = '';
  let notaActual = '';
  const guardar = () => {
    if (!tituloActual) return;
    const relevante = Boolean(citaActual) || /\b(aprobad|rechazad|autorizad|corregir|decisi[oó]n|estilo elegido|excepci[oó]n|encargo)/i.test(tituloActual);
    if (relevante) {
      const resumen = citaActual || notaActual;
      bloques.push(`**${tituloActual}:** ${resumen || 'registrado en AVANCE.md'}`);
    }
  };
  for (const cruda of mdAvance.split(/\r?\n/)) {
    const l = cruda.trim();
    if (/^#{2,3}\s+/.test(l)) {
      guardar();
      tituloActual = l.replace(/^#{2,3}\s+/, '').trim();
      citaActual = '';
      notaActual = '';
    } else if (!citaActual && l.startsWith('>')) {
      citaActual = l.replace(/^>\s*/, '').trim();
    } else if (!notaActual && l.startsWith('- ') && !/^-\s*\[[ xX]\]/.test(l)) {
      notaActual = l.slice(2).trim();
    }
  }
  guardar();
  return bloques.slice(-max).reverse().map((b) => (b.length > 200 ? `${b.slice(0, 199)}…` : b));
}

function resolverSkillVisual({ reparto, estiloJson, escenasJson, tieneBeatsJs, tieneEscenasJs, dirProyecto }) {
  const clave = reparto?.estilo?.estilo || estiloJson?.estilo || escenasJson?.motor || '';
  if (clave === 'laboratorio_2d' || clave === 'laboratorio2d') return { nombre: reparto?.estilo?.nombre || estiloJson?.nombre || 'Laboratorio 2D', skill: 'vc-laboratorio2d', modo: 'laboratorio2d' };
  if (clave === 'estudio_3d' || clave === 'estudio3d') return { nombre: reparto?.estilo?.nombre || estiloJson?.nombre || 'Estudio 3D', skill: 'vc-estudio3d', modo: 'estudio3d' };
  if (/3d|procedural|three/i.test(clave)) return { nombre: reparto?.estilo?.nombre || estiloJson?.nombre || '3D Procedural', skill: 'video-3d-procedural-remotion', modo: '3d_procedural' };
  if (tieneBeatsJs || tieneEscenasJs) {
    const archivos = ['proyecto.js', ...(tieneEscenasJs ? fs.readdirSync(path.join(dirProyecto, 'escenas')).filter((f) => f.endsWith('.js')).map((f) => `escenas/${f}`) : [])];
    const usaEstudio = archivos.some((f) => (leerTexto(path.join(dirProyecto, f)) || '').includes('@libreria/estudio3d'));
    return {
      nombre: reparto?.estilo?.nombre || estiloJson?.nombre || (usaEstudio ? 'Estudio 3D' : '3D / Imperativo'),
      skill: usaEstudio ? 'vc-estudio3d' : 'video-3d-procedural-remotion',
      modo: '3d',
    };
  }
  if (escenasJson) return { nombre: 'Declarativo 2D', skill: 'vc-laboratorio2d', modo: 'declarativo2d' };
  return { nombre: 'Sin elegir', skill: 'vc-estilo', modo: 'pendiente' };
}

function contarEscenas(dirProyecto, idsGuion) {
  const escenasJson = leerJsonOpcional(path.join(dirProyecto, 'escenas.json'));
  const dirBeats = path.join(dirProyecto, 'beats');
  const dirEscenas = path.join(dirProyecto, 'escenas');
  const beatsJs = existe(dirBeats)
    ? fs.readdirSync(dirBeats).filter((f) => /^beat_\d+\.js$/.test(f)).map((f) => f.slice(0, -3)).sort()
    : [];
  const escenasJs = existe(dirEscenas)
    ? fs.readdirSync(dirEscenas).filter((f) => f.endsWith('.js')).sort()
    : [];
  if (Array.isArray(escenasJson?.beats) && escenasJson.beats.length > 0) {
    const hechos = escenasJson.beats.map((b) => b?.id).filter(Boolean);
    const faltan = idsGuion.filter((b) => !hechos.includes(b));
    return { tipo: `escenas.json (${escenasJson.version || 'declarativo'})`, hechos, faltan, escenasJson, beatsJs, escenasJs };
  }
  if (beatsJs.length > 0) {
    const faltan = idsGuion.length ? idsGuion.filter((b) => !beatsJs.includes(b)) : [];
    return { tipo: 'beats/*.js', hechos: beatsJs, faltan, escenasJson, beatsJs, escenasJs };
  }
  if (escenasJs.length > 0) {
    return { tipo: `escenas/${escenasJs[0]}`, hechos: idsGuion.length ? idsGuion : escenasJs, faltan: [], escenasJson, beatsJs, escenasJs };
  }
  return { tipo: 'sin escenas', hechos: [], faltan: idsGuion, escenasJson, beatsJs, escenasJs };
}

function beatsCitadosEnTexto(texto) {
  const encontrados = new Set();
  for (const m of String(texto || '').matchAll(/\bbeat_(\d{1,2})\b|\bb(\d{2})\b/gi)) {
    const n = Number(m[1] ?? m[2]);
    if (Number.isInteger(n) && n > 0) encontrados.add(`beat_${String(n).padStart(2, '0')}`);
  }
  return [...encontrados].sort();
}

/** Flash 3D (vc-directo): tiene sus propios pasos y no pasa por `cerrar`. */
const esDirecto3d = (pDir) => existe(path.join(pDir, 'directo.json')) || existe(path.join(pDir, 'motor', 'escenas.js'));

/** Lo que ya no hay que producir: { clave, texto }, o null si el video sigue vivo. */
function situacionDe(id, raiz, directo) {
  const registro = leerRegistroCanal(raiz);
  const anotado = registro.publicados[id];
  const ms = fechaMs(anotado) ?? fechaMs(publicacionPrincipal(id, raiz)?.fecha) ?? fechaMs(leerJson(path.join(raiz, 'proyectos', id, 'rendimiento', 'datos.json'))?.publicado);
  if (anotado || ms !== null) return { clave: 'publicado', texto: `PUBLICADO${anotado !== SIN_DIA && ms !== null ? ` el ${diaTexto(ms)}` : ''}` };
  if (apartado(registro, id)) return { clave: 'archivado', texto: 'ARCHIVADO por el dueño' };
  if (registro.empezados[id]) return null; // el dueño lo puso en producción
  if (/^(directo_|piezas_directo)/.test(id) && estadoPrueba(id, raiz) !== 'oficial') return { clave: 'ensayo', texto: 'ENSAYO · no se publica' };
  // Flash 3D nació con el plan: un nombre antiguo rehecho así es un video nuevo.
  if (!directo && !registro.orden.includes(id) && leerConfig(raiz)?.exentos?.includes(id)) return { clave: 'antiguo', texto: 'ANTIGUO · fuera del plan' };
  return null;
}

/** Construye los datos estructurados y el Markdown compacto del pizarrón de un proyecto. */
export function construirPizarron(id, { raiz = RAIZ } = {}) {
  const r = resolverRutasProyecto(id, raiz);
  if (!existe(r.carpetaProyecto)) throw new Error(`No existe proyectos/${r.id}`);
  const pDir = r.carpetaProyecto;
  const sDir = r.carpetaSalida;

  const proyectoJson = leerJsonOpcional(r.archivoProyectoJson);
  const guion = leerJsonOpcional(r.archivoGuionJson);
  const estiloJson = leerJsonOpcional(path.join(pDir, 'estilo.json'));
  const reparto = leerRegistro(r.id, raiz);
  const conReparto = aplicaReparto(r.id, raiz);
  const tiempos = leerJsonOpcional(path.join(sDir, 'audio_tiempos.json'));
  const qaAudio = leerJsonOpcional(path.join(sDir, 'qa_guion_audio.json'));
  const qaFull = leerJsonOpcional(path.join(sDir, 'qa_resultados.json'));
  const cierre = leerJsonOpcional(path.join(sDir, 'cierre.json'));
  const gasto = leerJsonOpcional(path.join(sDir, 'gasto_real.json'));
  const sonidos = leerJsonOpcional(path.join(pDir, 'sonidos.json'));
  const juicioPiezas = leerJsonOpcional(path.join(sDir, 'piezas', 'juicio.json'));

  const idsGuion = Array.isArray(guion?.beats) ? guion.beats.map((b) => String(b.id)) : [];
  const totalBeats = idsGuion.length || tiempos?.beats?.length || proyectoJson?.beats?.length || 0;
  const duracionSeg = tiempos?.beats?.length
    ? Math.max(...tiempos.beats.map((b) => (Number(b.inicioSeg) || 0) + (Number(b.duracionSeg) || 0)))
    : Number(tiempos?.duracionTotalSeg) || 0;
  const totalSfxGuion = Array.isArray(guion?.sfx)
    ? guion.sfx.length
    : (guion?.beats || []).reduce((acc, b) => acc + (Array.isArray(b?.sfx) ? b.sfx.length : 0), 0);

  const infoEscenas = contarEscenas(pDir, idsGuion);
  const visual = resolverSkillVisual({
    reparto,
    estiloJson,
    escenasJson: infoEscenas.escenasJson,
    tieneBeatsJs: infoEscenas.beatsJs.length > 0,
    tieneEscenasJs: infoEscenas.escenasJs.length > 0,
    dirProyecto: pDir,
  });

  const tieneInv = existe(path.join(pDir, 'investigacion.md'));
  const tieneStoryboard = existe(path.join(pDir, 'storyboard.md'));
  const dirInfo = estadoDireccion(leerTexto(path.join(pDir, 'direccion.md')));
  const tieneFicha = existe(path.join(pDir, 'FICHA_ESCENAS.md'));
  const tieneMp4 = existe(path.join(sDir, `${path.basename(r.id)}.mp4`));
  const tienePublicacion = existe(path.join(pDir, 'publicacion.md'));
  const tieneExportes = existe(path.join(sDir, 'exportes')) && fs.readdirSync(path.join(sDir, 'exportes')).some((f) => f.endsWith('.mp4'));

  // 1. Estados por estación
  const directo = esDirecto3d(pDir);
  const prueba = esPrueba(r.id, raiz);
  const situacionBase = situacionDe(r.id, raiz, directo);
  // Publicado o antiguo, pero con un texto o una voz nuevos esperando al dueño: se está rehaciendo y sigue vivo.
  const rehaciendo = ['publicado', 'antiguo'].includes(situacionBase?.clave) && ['guion', 'voz'].some((p) => esperaRevision(r.id, p, raiz));
  const situacion = rehaciendo ? null : situacionBase;
  const okGuion = Boolean(guion && idsGuion.length > 0);
  // Con el estilo elegido y sin escenas todavía, no hay motor que comparar. Al cerrar, el guardián lo comprueba igual.
  const faltasEstilo = directo || reparto?.estilo && !infoEscenas.hechos.length ? [] : conReparto ? motivosEstilo(r.id, raiz) : [];
  const manual = (p) => esManual(r.id, p, raiz);
  const revisa = (p) => revisaDueno(r.id, p, raiz);
  const okEstilo = directo || manual('imagenes') || (conReparto ? Boolean(reparto?.estilo) && faltasEstilo.length === 0 : Boolean(reparto?.estilo || estiloJson || infoEscenas.hechos.length));
  const rapido = esRapido(r.id, raiz);
  const deChat = esChat(r.id, raiz);
  const okDireccionPrevia = rapido || revisa('imagenes') ? tieneStoryboard : tieneStoryboard && dirInfo.existe && dirInfo.enfoque && dirInfo.alternativas >= 3;
  const okCriticaVisual = rapido || revisa('imagenes') || !dirInfo.existe || dirInfo.criticas >= 3;
  const estadoQaAudio = qaAudio?.resumen?.estado_general;
  // La grabación del dueño vale mientras diga el texto actual.
  const okAudio = Boolean(tiempos?.beats?.length) && (manual('voz') ? huellaTexto(tiempos) === huellaTexto(guion) : !qaAudio || estadoQaAudio === 'aprobado' || !qaAudio?.resumen?.reglas_fallo);
  const escenasCompletas = manual('imagenes') ? cierre?.fase === 'terminado' : totalBeats > 0 && infoEscenas.hechos.length >= totalBeats && infoEscenas.faltan.length === 0;
  const okEscenas = escenasCompletas && ( !conReparto || !dirInfo.existe || okCriticaVisual );
  const planListo = !existe(path.join(pDir, 'plan.json')) || prueba || existe(path.join(pDir, 'direccion_flash.md'));
  const bocetosListos = !existe(path.join(pDir, 'plan.json')) || prueba || existe(path.join(sDir, 'fotos', 'bocetos'));
  const tieneHistoria = existe(path.join(pDir, 'historia.json'));
  const graves = directo ? leerJsonOpcional(path.join(sDir, 'revision_graves.json')) : null;
  // Los videos hechos antes de existir ese registro no dicen de qué versión son: se dan por buenos.
  const mp4AlDia = directo && tieneMp4 && (!graves?.video || graves.video === huellaVideo(r.id, raiz));
  const okCierre = directo ? mp4AlDia : cierre?.fase === 'terminado' && cierre?.ok === true && tieneMp4;
  const okPublicacion = tienePublicacion;
  // Lo que falta para poder publicar, con el video ya hecho. Una prueba no se publica: con el video está completa.
  const faltaPublicar = prueba ? [] : [
    ...(okPublicacion ? [] : ['textos']),
    ...(okPublicacion && esperaRevision(r.id, 'publicacion', raiz) ? ['revisión de los textos'] : []),
    ...(tieneExportes ? [] : ['copias para cada red']),
  ];

  // 2. Fallos y bloqueos activos
  const bloqueos = [];
  if (faltasEstilo.length && okGuion && (tieneStoryboard || infoEscenas.hechos.length)) {
    for (const m of faltasEstilo) bloqueos.push(`[estilo] ${m}`);
  }
  if (qaAudio?.resumen?.reglas_fallo) {
    for (const reg of (qaAudio.reglas || []).filter((x) => x.estado === 'fallo').slice(0, 3)) {
      bloqueos.push(`[qa_audio] \`${reg.id_regla}\`: ${reg.mensaje || 'fallo en guion/audio'}`);
    }
  }
  if (Array.isArray(cierre?.fallos) && cierre.fallos.length) {
    for (const f of cierre.fallos) {
      for (const m of (f.motivos || []).slice(0, 3)) bloqueos.push(`[${f.paso}] ${m}`);
    }
  } else if (qaFull?.resumen?.reglas_fallo && !okCierre) {
    for (const reg of (qaFull.reglas || []).filter((x) => x.estado === 'fallo').slice(0, 3)) {
      bloqueos.push(`[qa] \`${reg.id_regla}\`: ${reg.mensaje || 'fallo de QA'}`);
    }
  }
  if (directo && !okCierre && graves?.graves?.length) {
    for (const g of graves.graves.slice(0, MAX_FALLOS)) bloqueos.push(`[grave] ${g}`);
  }
  if (!directo && !okCriticaVisual && dirInfo.existe && escenasCompletas && !okCierre) {
    bloqueos.push(`[direccion] Falta completar "## Crítica visual" en \`direccion.md\` (${dirInfo.criticas}/3 observaciones mirando fotogramas).`);
  }
  const faltasRep = !directo && conReparto && escenasCompletas && !okCierre ? motivosReparto(r.id, raiz).filter((x) => !x.startsWith('Rehazlo')) : [];
  for (const m of faltasRep.slice(0, 3)) bloqueos.push(`[reparto] ${m}`);

  // 3. Receta determinista de siguiente paso (contexto mínimo estricto)
  let paso = null;
  const pizarronRel = `proyectos/${r.id}/PIZARRON.md`;

  if (directo && !okCierre) {
    const orden = (p) => `\`npm run directo -- --proyecto=${r.id} --paso=${p}\``;
    const archivo = (f) => (existe(path.join(pDir, f)) ? [`proyectos/${r.id}/${f}`] : []);
    const escribir = [...archivo('directo.json'), ...archivo('plan.json')];
    const dibujar = [...archivo('historia.json'), ...archivo('motor/escenas.js')];
    const freno = motivoFreno(r.id, { raiz });
    const [estacion, accion, leer] = !existe(path.join(pDir, 'directo.json')) && !okGuion ? ['guion', 'Escribir `directo.json` (guion por partes)', escribir]
      : !planListo ? ['guion', `Corregir \`directo.json\` y \`plan.json\` con ${orden('plan')} hasta que no pida nada`, escribir]
        : existe(path.join(pDir, 'storyboard.json')) && !(existe(path.join(pDir, 'storyboard_flash.md')) && existe(path.join(pDir, 'storyboard_revision.json'))) ? ['direccion', `Escribir \`storyboard.json\` (qué pasa en cada plano), pasar ${orden('storyboard')} y su revisor`, [...escribir, ...archivo('storyboard.json')]]
          : !tiempos?.beats?.length ? ['audio', `Grabar la voz: ${orden('voz')}`, escribir]
          : !tieneHistoria ? ['direccion', `Escribir \`historia.json\` y comprobarlo con ${orden('historia')}`, [...escribir, ...dibujar]]
            : !bocetosListos ? ['escenas', `Colocar la escena sin animar y sacar los bocetos: ${orden('bocetos')}`, dibujar]
              : !freno || (prueba && graves?.huella === huellaVideo(r.id, raiz)) ? ['cierre', `Hacer el video: ${orden('video')}`, dibujar]
                : graves?.graves?.length ? ['escenas', `Corregir los avisos graves y repetir ${orden('revisar')}`, dibujar]
                  : ['escenas', `Terminar las escenas y revisarlas: ${orden('revisar')}; después, ${orden('video')}`, dibujar];
    paso = { estacion, modelo: 'Opus / Pro (un solo agente)', skill: 'vc-directo', accion, leer: [pizarronRel, ...leer] };
  } else if (prueba && okCierre) {
    paso = {
      estacion: 'terminado (prueba)',
      modelo: 'ninguno: decide el dueño',
      skill: 'ninguna',
      accion: 'Video de prueba hecho: no hay nada pendiente. Solo si el dueño dice que le gusta se pasa a oficial',
      leer: [pizarronRel],
    };
  } else if (!directo && !okGuion) {
    paso = {
      estacion: 'guion',
      modelo: 'Opus / Pro (creativo)',
      skill: tieneInv ? 'vc-guion (+ voz-canal)' : 'vc-investigar → vc-guion (+ voz-canal)',
      accion: motivoPrediccion(r.id, raiz) ? 'Leer `RENDIMIENTO.md` y fijar la receta del gancho (`npm run receta`), registrar la predicción con `npm run lazo -- --predecir …`; después, investigar y escribir el guion' : tieneInv ? 'Redactar y compilar `guion.json` con `pre:vuelo` en verde' : 'Investigar fuentes verificadas (`investigacion.md`) y compilar `guion.json`',
      leer: [pizarronRel, 'RENDIMIENTO.md', 'APRENDIZAJES.md', ...(tieneInv ? [`proyectos/${r.id}/investigacion.md`] : []), ...(existe(path.join(pDir, 'borrador_guion.md')) ? [`proyectos/${r.id}/borrador_guion.md`] : [])],
    };
  } else if (!okEstilo) {
    paso = {
      estacion: 'estilo',
      modelo: 'Opus / Pro (visual)',
      skill: 'vc-estilo',
      accion: faltasEstilo.length ? faltasEstilo[0] : 'Generar muestras del gancho (`comparacion.png`) y preguntar estilo al dueño',
      leer: [pizarronRel, `proyectos/${r.id}/guion.json`, 'reglas/CATALOGO_ESTILOS.md'],
    };
  } else if (!directo && !okAudio) {
    paso = {
      estacion: 'audio',
      modelo: 'Sonnet / Flash (mecánico)',
      skill: 'vc-audio',
      accion: tiempos?.beats?.length ? 'Corregir fallos de `qa_guion_audio.json` y regenerar tramos afectados' : 'Sintetizar voz en Colab, generar anclas y aprobar `qa_guion_audio.json`',
      leer: [pizarronRel, `proyectos/${r.id}/guion.json`],
    };
  } else if (!directo && !okDireccionPrevia && !escenasCompletas) {
    paso = {
      estacion: 'direccion',
      modelo: 'Opus / Pro (creativo)',
      skill: 'vc-direccion',
      accion: 'Completar `storyboard.md` y `direccion.md` (Enfoque propio + ≥3 Alternativas) antes de animar',
      leer: [pizarronRel, `proyectos/${r.id}/guion.json`, ...(tieneInv ? [`proyectos/${r.id}/investigacion.md`] : []), ...(tieneStoryboard ? [`proyectos/${r.id}/storyboard.md`] : []), ...(dirInfo.existe ? [`proyectos/${r.id}/direccion.md`] : [])],
    };
  } else if (!directo && !escenasCompletas) {
    const tanda = infoEscenas.faltan.slice(0, TANDA_BEATS);
    const rango = tanda.length ? `${tanda[0]}..${tanda.at(-1)}` : 'siguiente tanda';
    const ultimoHecho = infoEscenas.beatsJs.at(-1);
    paso = {
      estacion: 'escenas',
      modelo: 'Opus / Pro (creativo/visual)',
      skill: visual.skill,
      accion: infoEscenas.hechos.length === 0
        ? `Construir utilería/escenas iniciales (${rango}), capturar styleframes y actualizar FICHA_ESCENAS.md`
        : `Construir tanda ${rango} (${tanda.length} beats), validar con ver:beats y actualizar FICHA_ESCENAS.md`,
      leer: [
        pizarronRel,
        ...(tieneFicha ? [`proyectos/${r.id}/FICHA_ESCENAS.md`] : []),
        ...(dirInfo.existe ? [`proyectos/${r.id}/direccion.md`] : []),
        ...(tieneStoryboard ? [`proyectos/${r.id}/storyboard.md`] : []),
        ...(ultimoHecho ? [`proyectos/${r.id}/beats/${ultimoHecho}.js`] : []),
        ...(existe(path.join(sDir, 'ver_beats.png')) ? [`salida/${r.id}/ver_beats.png`] : []),
      ],
    };
  } else if (!directo && totalSfxGuion === 0 && sonidos) {
    paso = {
      estacion: 'escenas',
      modelo: 'Sonnet / Flash (mecánico)',
      skill: 'vc-sonidos',
      accion: 'Conectar efectos de `sonidos.json` en `guion.json` (`efectos:cubrir`) y verificar mezcla',
      leer: [pizarronRel, `proyectos/${r.id}/sonidos.json`, `proyectos/${r.id}/guion.json`],
    };
  } else if (!okCriticaVisual && !okCierre) {
    paso = {
      estacion: 'escenas',
      modelo: 'Opus / Pro (crítica visual)',
      skill: visual.skill,
      accion: 'Mirar `ver_beats.png` a tamaño completo, completar ≥3 filas en "## Crítica visual" de `direccion.md` y aplicar mejoras',
      leer: [pizarronRel, `proyectos/${r.id}/direccion.md`, ...(existe(path.join(sDir, 'ver_beats.png')) ? [`salida/${r.id}/ver_beats.png`] : []), ...(tieneFicha ? [`proyectos/${r.id}/FICHA_ESCENAS.md`] : [])],
    };
  } else if (!okCierre) {
    const fallosCierre = cierre?.fallos || [];
    if (!fallosCierre.length) {
      paso = {
        estacion: 'coordinador (cierre)',
        modelo: 'Sonnet / Flash (sin subagente)',
        skill: 'ninguna (`npm run cerrar`)',
        accion: cierre?.fase === 'previo' && cierre?.ok
          ? `Revisión previa en verde: tras aprobación de styleframes del dueño, lanzar \`npm run cerrar -- --proyecto=${r.id}\` en segundo plano`
          : `Ejecutar \`npm run cerrar -- --proyecto=${r.id} --solo-previo\` en segundo plano para auditar todas las compuertas`,
        leer: [pizarronRel],
      };
    } else {
      const pasosFallidos = fallosCierre.map((f) => f.paso);
      const textoFallos = fallosCierre.flatMap((f) => f.motivos || []).join(' ');
      const beatsAfectados = beatsCitadosEnTexto(textoFallos);
      const soloAudio = pasosFallidos.every((p) => p === 'mezcla' || p === 'mezcla_final' || p === 'audio');
      const esJuezPiezas = pasosFallidos.includes('piezas') && existe(path.join(sDir, 'piezas', 'encargo_juez.md')) && !juicioPiezas;
      if (esJuezPiezas) {
        paso = {
          estacion: 'juez de piezas (agente limpio a ciegas)',
          modelo: 'Opus / Pro (visión)',
          skill: 'ninguna (juicio a ciegas)',
          accion: `Abrir un subagente limpio que siga únicamente \`salida/${r.id}/piezas/encargo_juez.md\``,
          leer: [`salida/${r.id}/piezas/encargo_juez.md`],
        };
      } else if (soloAudio) {
        paso = {
          estacion: 'audio',
          modelo: 'Sonnet / Flash (mecánico)',
          skill: 'vc-audio',
          accion: `Corregir fallo de ${pasosFallidos.join(', ')} y repetir \`npm run cerrar -- --proyecto=${r.id}\``,
          leer: [pizarronRel, `proyectos/${r.id}/guion.json`, ...(sonidos ? [`proyectos/${r.id}/sonidos.json`] : [])],
        };
      } else {
        const rutasBeats = beatsAfectados
          .map((b) => `proyectos/${r.id}/beats/${b}.js`)
          .filter((rel) => existe(path.join(raiz, rel)))
          .slice(0, 4);
        const lecturaEscena = rutasBeats.length
          ? rutasBeats
          : existe(path.join(pDir, 'escenas.json'))
            ? [`proyectos/${r.id}/escenas.json`]
            : infoEscenas.escenasJs.length
              ? [`proyectos/${r.id}/escenas/${infoEscenas.escenasJs[0]}`]
              : [];
        const imgFallo = pasosFallidos.includes('estetica') && existe(path.join(sDir, 'estetica_peores.png'))
          ? [`salida/${r.id}/estetica_peores.png`]
          : existe(path.join(sDir, 'preview.png'))
            ? [`salida/${r.id}/preview.png`]
            : [];
        paso = {
          estacion: 'escenas',
          modelo: 'Opus / Pro (creativo/visual)',
          skill: visual.skill,
          accion: `Corregir únicamente ${pasosFallidos.join(', ')}${beatsAfectados.length ? ` (${beatsAfectados.join(', ')})` : ''} y relanzar \`npm run cerrar -- --proyecto=${r.id}\``,
          leer: [pizarronRel, ...(tieneFicha ? [`proyectos/${r.id}/FICHA_ESCENAS.md`] : []), ...imgFallo, ...lecturaEscena],
        };
      }
    }
  } else if (!okPublicacion || !tieneExportes) {
    paso = {
      estacion: 'publicacion',
      modelo: 'Sonnet / Flash (mecánico)',
      skill: 'distribucion-multired + ffmpeg-postrender',
      accion: !okPublicacion
        ? 'Generar `publicacion.md` (copys multired, comentario fijado min 1, aviso legal) y exportes por plataforma'
        : 'Generar exportes FFmpeg y portada en `salida/<id>/exportes/`',
      leer: [pizarronRel, `proyectos/${r.id}/guion.json`, `proyectos/${r.id}/proyecto.json`],
    };
  } else {
    paso = {
      estacion: 'terminado (aprendizaje post-publicación)',
      modelo: 'Sonnet / Flash',
      skill: 'vc-aprender',
      accion: 'Video cerrado. Cuando el video deje de crecer, el dueño deja sus capturas en `rendimiento/` y con eso queda medido; luego una sola pasada para todos los videos: `npm run rendimiento`',
      leer: [pizarronRel, 'RENDIMIENTO.md'],
    };
  }

  if (!directo && esAuto(r.id, raiz) && !(okCierre && (okPublicacion || prueba))) {
    const chat = (f) => existe(path.join(pDir, 'chat', f));
    const porCorregir = chat('2_corregir.txt');
    const escrito = chat('respuesta.json') || (chat('3_leer_antes_de_aprobar.txt') && !porCorregir);
    const orden = `\`npm run auto -- --proyecto=${r.id}\``;
    const instrucciones = `proyectos/${r.id}/chat/${porCorregir ? '2_corregir.txt' : '1_pegar.txt'}`;
    paso = {
      estacion: 'automático (un solo agente)',
      modelo: 'Opus / Pro',
      skill: 'vc-auto',
      accion: escrito ? `Correr ${orden}: sigue donde iba, hasta el video terminado` : `Escribir en \`proyectos/${r.id}/chat/respuesta.json\` lo que pide \`${instrucciones}\` y correr ${orden}`,
      leer: escrito ? [pizarronRel] : [pizarronRel, instrucciones],
    };
  } else if (deChat && !(okCierre && (okPublicacion || prueba))) {
    const pendiente = existe(path.join(pDir, 'chat', '2_corregir.txt')) ? `pegar \`proyectos/${r.id}/chat/2_corregir.txt\` en la misma conversación y usar \`npm run chat:recibir -- --proyecto=${r.id}\`` : existe(path.join(pDir, 'chat', '3_leer_antes_de_aprobar.txt')) ? `leer \`proyectos/${r.id}/chat/3_leer_antes_de_aprobar.txt\` y usar \`npm run chat:producir -- --proyecto=${r.id}\`` : `pegar \`proyectos/${r.id}/chat/1_pegar.txt\` en un chat y usar \`npm run chat:recibir -- --proyecto=${r.id}\``;
    paso = { estacion: 'dueño (pocos mensajes)', modelo: 'ninguno: no se lanzan agentes', skill: 'vc-chat', accion: `El dueño debe ${pendiente}`, leer: [pizarronRel] };
  } else if (rapido && !okCierre) {
    paso.skill = `vc-rapido (+ ${paso.estacion === 'escenas' ? visual.skill : paso.skill})`;
    if (paso.estacion === 'guion') paso.accion += '. En la misma tanda, `storyboard.md` solo con piezas que ya existen';
    if (paso.estacion === 'estilo') Object.assign(paso, { skill: 'vc-rapido', accion: 'Preguntar el estilo al dueño, sin muestras', leer: [pizarronRel] });
    if (paso.estacion === 'escenas' && !escenasCompletas) paso.accion = 'Traer las piezas con `npm run piezas:reutilizar`, construir todas las escenas que faltan y capturar los fotogramas';
    if (paso.estacion === 'direccion') paso.accion = 'Completar `storyboard.md` solo con piezas que ya existen (`npm run piezas:inventario`)';
  }

  // Quién hace el paso que toca: si falta preguntarlo, eso es lo primero; si es del dueño, no se lanza ningún agente.
  const pasoActual = pasoDe(paso.estacion) || (/^coordinador \(cierre\)/.test(paso.estacion) ? 'imagenes' : null);
  const porRevisar = ['guion', 'voz', 'publicacion'].find((p) => esperaRevision(r.id, p, raiz));
  if (pasoActual && !deChat && !directo) {
    if (porRevisar && !(porRevisar === 'publicacion' && !okCierre)) {
      paso = { estacion: 'dueño (revisión)', modelo: 'ninguno: no se lanzan agentes', skill: 'ninguna', accion: `El dueño revisa «${porRevisar}» (${REVISIONES[porRevisar].manual}): \`${ordenRevisar(r.id, porRevisar)}\``, leer: [pizarronRel] };
    } else if (faltaPreguntar(r.id, pasoActual, raiz) || faltaPreguntarRevision(r.id, pasoActual, raiz)) {
      paso = { estacion: paso.estacion, modelo: 'ninguno: es una decisión del dueño en el chat', skill: 'ninguna', accion: `Si el dueño aún no lo indicó en el chat, pregúntale quién lo hace y quién lo revisa (${[faltaPreguntar(r.id, pasoActual, raiz) && `«${textoPregunta(r.id, pasoActual)}» (Manual: ${PASOS[pasoActual].manual})`, `«${textoRevision(r.id, pasoActual)}» (Manual: ${REVISIONES[pasoActual].manual})`].filter(Boolean).join(' y ')}) y regístralo con \`npm run paso:elegir -- --proyecto=${r.id} --paso=${pasoActual} --quien=<auto|manual> --revisa=<auto|manual>\`. Si ya lo dijo en el chat, regístralo directo sin volver a preguntar`, leer: [pizarronRel] };
    } else if (manual(pasoActual)) {
      paso = { estacion: paso.estacion, modelo: 'ninguno: no se lanzan agentes', skill: 'ninguna', accion: pasoActual === 'publicacion' && okPublicacion ? `Hacer las copias para cada red: \`npm run exportar:redes -- --proyecto=${r.id}\`` : `Lo hace el dueño: \`npm run manual -- --proyecto=${r.id} --paso=${pasoActual}\``, leer: [pizarronRel] };
    }
  }

  if (/^coordinador \(cierre\)/.test(paso.estacion) && revisa('imagenes')) paso.accion = `Lanzar \`npm run cerrar -- --proyecto=${r.id}\` en segundo plano: sin controles de calidad, el dueño aprueba los fotogramas y el video en el chat`;

  const terminado = okCierre && !faltaPublicar.length;
  const estadoGlobal = situacion?.texto
    ?? (terminado ? (prueba ? 'PRUEBA CON VIDEO · no se publica' : 'TERMINADO')
      : okCierre ? `VIDEO LISTO · falta: ${faltaPublicar.join(' y ')}`
        : `${rehaciendo ? `NUEVA VERSIÓN EN CURSO (${situacionBase.texto.toLowerCase()})` : 'EN CURSO'} · ${paso.estacion}`);
  // `estacionActiva` conserva la estación real: un publicado puede estar rehaciéndose y Telegram lo cuenta.
  const estacionActiva = paso.estacion;
  if (situacion) {
    const guionRel = okGuion ? [`proyectos/${r.id}/guion.json`] : [];
    paso = {
      estacion: situacion.clave,
      modelo: 'ninguno: no se lanzan agentes',
      skill: situacion.clave === 'publicado' ? 'vc-aprender (solo si hay capturas sin leer)' : 'ninguna',
      accion: situacion.clave === 'publicado'
        ? 'No hay nada que producir. Cuando el video deje de crecer, el dueño deja sus capturas en `rendimiento/` y se corre `npm run rendimiento`'
        : `No hay nada pendiente: solo se retoma si el dueño lo pide${directo || situacion.clave === 'ensayo' ? '' : '. Entonces, la tabla de estaciones dice por dónde iba'}`,
      leer: [pizarronRel, ...guionRel],
    };
  }

  const marca = (ok, enCurso = false) => (ok ? '✅' : enCurso ? '⏳' : '⬜');
  const aprobadosCierre = Object.keys(cierre?.aprobados || {}).filter((k) => cierre.aprobados[k]);
  const fallosCierreNombres = (cierre?.fallos || []).map((f) => f.paso);

  const filasEstaciones = [
    ['1. Guion', marca(okGuion, paso.estacion === 'guion'), okGuion ? `\`guion.json\` (${totalBeats} beats, ${totalSfxGuion} SFX)${tieneInv ? ' · `investigacion.md` ✓' : ''}` : 'Falta compilar `guion.json`'],
    ['1b. Estilo', marca(okEstilo, paso.estacion === 'estilo'), reparto?.estilo ? `«${reparto.estilo.nombre}» (\`${reparto.estilo.estilo}\`${reparto.estilo.combinacion ? ` + \`${reparto.estilo.combinacion}\`` : ''})` : estiloJson?.nombre ? `«${estiloJson.nombre}»` : 'Sin estilo elegido por el dueño'],
    ['2. Dirección', marca(okDireccionPrevia, paso.estacion === 'direccion'), dirInfo.existe ? `\`storyboard.md\` ${tieneStoryboard ? '✓' : '✗'} · \`direccion.md\` (enfoque ${dirInfo.enfoque ? '✓' : '✗'}, alt ${dirInfo.alternativas}/3, crítica ${dirInfo.criticas}/3)` : 'Faltan `storyboard.md` y `direccion.md`'],
    ['3. Audio', marca(okAudio, paso.estacion === 'audio'), tiempos?.beats?.length ? `${duracionSeg.toFixed(1)} s · QA audio: ${estadoQaAudio || 'sin informe'}${sonidos ? ' · `sonidos.json` ✓' : ''}` : 'Falta sintetizar voz (`audio_tiempos.json`)'],
    ['4. Escenas', marca(okEscenas, paso.estacion === 'escenas'), `${infoEscenas.hechos.length}/${totalBeats || '?'} beats (${infoEscenas.tipo})${tieneFicha ? ' · `FICHA_ESCENAS.md` ✓' : ''}${infoEscenas.faltan.length ? ` · faltan: ${infoEscenas.faltan.slice(0, 5).join(', ')}${infoEscenas.faltan.length > 5 ? '…' : ''}` : ''}`],
    ['5. Cierre', marca(okCierre, Boolean(cierre) && !okCierre), okCierre ? `MP4 cerrado (\`salida/${r.id}/${path.basename(r.id)}.mp4\`)` : cierre ? `Fase \`${cierre.fase}\`${aprobadosCierre.length ? ` · OK (${aprobadosCierre.length}): ${aprobadosCierre.slice(0, 6).join(', ')}${aprobadosCierre.length > 6 ? '…' : ''}` : ''}${fallosCierreNombres.length ? ` · **Falla:** ${fallosCierreNombres.join(', ')}` : ''}` : 'Aún no se ha corrido `npm run cerrar`'],
    ['6. Publicación', marca(okPublicacion, paso.estacion === 'publicacion'), okPublicacion ? `\`publicacion.md\` ✓${tieneExportes ? ' · `exportes/` ✓' : ' · faltan exportes MP4'}` : 'Pendiente (`publicacion.md`)'],
  ];

  if (directo) {
    const fila = (n, ok, detalle) => { filasEstaciones[n] = [filasEstaciones[n][0], ok, detalle]; };
    const si = (x) => (x ? '✓' : '✗');
    fila(0, marca(okGuion && planListo, estacionActiva === 'guion'), `${okGuion ? `\`guion.json\` (${totalBeats} partes, ${totalSfxGuion} SFX)` : 'Falta el guion'}${planListo ? '' : ' · falta aprobar `plan.json`'}`);
    fila(1, '✅', 'Flash 3D: no se pregunta');
    fila(2, marca(tieneHistoria || okCierre, estacionActiva === 'direccion'), `\`historia.json\` ${si(tieneHistoria)}`);
    fila(3, marca(Boolean(tiempos?.beats?.length), estacionActiva === 'audio'), tiempos?.beats?.length ? `${duracionSeg.toFixed(1)} s` : 'Falta grabar la voz');
    fila(4, marca(okCierre || (Boolean(graves?.huella) && !motivoFreno(r.id, { raiz })), estacionActiva === 'escenas'), `\`motor/escenas.js\`${graves?.graves ? ` · última revisión: ${graves.graves.length} graves, ${graves.leves?.length || 0} leves` : ' · sin revisión anotada'}`);
    fila(5, marca(okCierre, estacionActiva === 'cierre'), okCierre ? `MP4 hecho (\`salida/${r.id}/${path.basename(r.id)}.mp4\`)` : tieneMp4 ? 'El MP4 es de una versión anterior' : 'Falta hacer el video');
  }
  if (prueba) filasEstaciones[6] = ['6. Publicación', '⬜', 'De prueba: no se publica'];

  const version = leerVersion(r.id, raiz);
  const decisiones = extraerDecisionesRecientes(leerTexto(path.join(pDir, 'AVANCE.md')));
  const titulo = guion?.titulo || proyectoJson?.titulo || r.id;
  const lineaGasto = gasto?.tokens
    ? `\n- **Gasto acumulado:** ${(gasto.tokens / 1e6).toFixed(1)} M tokens${typeof gasto.usd === 'number' ? ` (~${gasto.usd.toFixed(1)} USD API)` : ''}${gasto.recargado ? ` · recargado ${(gasto.recargado / 1e6).toFixed(1)} M` : ''}`
    : '';

  const lineas = [
    `# PIZARRON — ${r.id}`,
    '',
    '> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=' + r.id + '`).',
    '',
    `- **Título:** ${titulo}`,
    ...(version ? [`- **Versión ${version.numero} de \`${version.de}\`:** ya trae el guion, la voz y las escenas; corrige solo lo pedido y no toques el original.${version.nota ? ` **El dueño pide:** ${version.nota.replace(/\s+/g, ' ')}` : ''}`] : []),
    ...(esPrueba(r.id, raiz) ? ['- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=' + r.id + ' --oficial --confirmado-en-chat`'] : []),
    ...(directo ? ['- **Modo:** Flash 3D (un solo agente, sin preguntas; no pasa por `npm run cerrar`)'] : reparto?.modo ? [`- **Modo:** ${esAuto(r.id, raiz) ? 'Flash 2D (el dueño solo ve el video terminado)' : deChat ? 'pocos mensajes (sin agentes)' : rapido ? 'rápido (solo piezas que ya existen)' : 'pesado'}`] : []),
    ...(reparto?.pasos && !directo ? [`- **Quién hace y quién revisa:** ${Object.keys(PASOS).filter((p) => reparto.pasos[p]).map((p) => `${p}: lo hace ${manual(p) ? 'el dueño' : 'un agente'}, lo revisa ${revisa(p) ? 'el dueño' : 'un control automático'}`).join(' · ')}`] : []),
    `- **Estado:** **${estadoGlobal}** · ${totalBeats} beats${duracionSeg ? ` (${duracionSeg.toFixed(1)} s)` : ''} · **Estilo:** ${directo ? 'Flash 3D' : visual.nombre} · **Skill visual:** \`${directo ? 'vc-directo' : visual.skill}\`${lineaGasto}`,
    '',
    '## Estaciones',
    '| Estación | Estado | Detalle |',
    '|---|---|---|',
    ...filasEstaciones.map(([e, m, d]) => `| ${e} | ${m} | ${d} |`),
    '',
    '## Bloqueos y fallos activos',
    ...(bloqueos.length ? bloqueos.slice(0, MAX_FALLOS).map((b) => `- ${b}`) : ['- Ningún fallo registrado en las compuertas corridas hasta ahora.']),
    ...(decisiones.length ? ['', '## Últimas decisiones del dueño (extracto de AVANCE.md)', ...decisiones.map((d) => `- ${d}`)] : []),
    '',
    '## Siguiente paso (contexto mínimo obligatorio)',
    `- **Estación:** \`${paso.estacion}\` · **Modelo recomendado:** \`${paso.modelo}\``,
    `- **Skill única a cargar:** \`${paso.skill}\``,
    `- **Acción exacta:** ${paso.accion}`,
    `- **Lee SOLO:** ${paso.leer.map((x) => `\`${x}\``).join(', ')}`,
    '- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.',
    '',
  ];

  return {
    id: r.id,
    titulo,
    estadoGlobal,
    situacion: situacion?.clave || null,
    directo,
    terminado,
    conTextos: okPublicacion,
    mp4Listo: okCierre,
    estacionActiva,
    modeloRecomendado: paso.modelo,
    skillActiva: paso.skill,
    accion: paso.accion,
    leerSolo: paso.leer,
    bloqueos,
    // Para la interfaz web: las mismas filas de la tabla, sin tener que leer el Markdown.
    estaciones: filasEstaciones.map(([nombre, marcaEstacion, detalle]) => ({ nombre, estado: { '✅': 'hecho', '⏳': 'curso' }[marcaEstacion] || 'pendiente', detalle })),
    markdown: lineas.join('\n'),
  };
}

/** Escribe proyectos/<id>/PIZARRON.md solo si su contenido cambió (no invalida cachés de lectura). */
export function actualizarPizarron(id, { raiz = RAIZ, silencioso = false } = {}) {
  const r = resolverRutasProyecto(id, raiz);
  if (!existe(r.carpetaProyecto)) return null;
  const datos = construirPizarron(r.id, { raiz });
  const destino = path.join(r.carpetaProyecto, 'PIZARRON.md');
  const previo = leerTexto(destino);
  if (previo !== datos.markdown) {
    const tmp = `${destino}.${process.pid}`;
    fs.writeFileSync(tmp, datos.markdown, 'utf8');
    fs.renameSync(tmp, destino);
  }
  if (!silencioso) console.log(`[pizarrón] ${r.id} → ${datos.estadoGlobal} | ${datos.accion}`);
  return datos;
}

/** Proyectos activos del flujo actual que siguen inconclusos (omite archivo histórico ya cerrado/sin flujo vivo). */
export function listarInconclusos({ raiz = RAIZ } = {}) {
  const dirProyectos = path.join(raiz, 'proyectos');
  if (!existe(dirProyectos)) return [];
  const salida = [];
  for (const e of fs.readdirSync(dirProyectos, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (!e.isDirectory() || e.name.startsWith('_') || e.name.startsWith('.')) continue;
    const id = e.name;
    const pDir = path.join(dirProyectos, id);
    const sDir = path.join(raiz, 'salida', id);
    const esFlujoVivo = ['.reparto.json', 'AVANCE.md', 'direccion.md', 'estilo.json', 'PIZARRON.md'].some((f) => existe(path.join(pDir, f)))
      || existe(path.join(sDir, 'cierre.json'));
    if (!esFlujoVivo) continue;
    const datos = actualizarPizarron(id, { raiz, silencioso: true });
    if (datos && !datos.terminado && !datos.situacion) salida.push(datos);
  }
  return salida;
}

function ejecutarCli(argv) {
  const proy = argv.find((a) => a.startsWith('--proyecto='))?.slice(11).trim();
  const todos = argv.includes('--todos');
  const inconclusos = argv.includes('--inconclusos') || (!proy && !todos);

  if (proy) {
    const d = actualizarPizarron(proy, { silencioso: true });
    if (!d) throw new Error(`No existe proyectos/${proy}`);
    process.stdout.write(d.markdown);
    return;
  }
  if (todos) {
    const dir = path.join(RAIZ, 'proyectos');
    const ids = fs.readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('_') && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    for (const id of ids) actualizarPizarron(id);
    console.log(`[pizarrón] ${ids.length} proyecto(s) actualizados.`);
    return;
  }
  if (inconclusos) {
    const lista = listarInconclusos();
    console.log(`[pizarrón] ${lista.length} proyecto(s) inconcluso(s):`);
    for (const d of lista) {
      console.log(`  • ${d.id.padEnd(28)} | ${d.estadoGlobal.padEnd(26)} | ${d.modeloRecomendado.split(' ')[0].padEnd(6)} | ${d.accion}`);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    ejecutarCli(process.argv.slice(2));
  } catch (e) {
    console.error(`[pizarrón] ERROR: ${e.message}`);
    process.exitCode = 1;
  }
}
