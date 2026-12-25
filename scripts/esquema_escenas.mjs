#!/usr/bin/env node
/**
 * Validador de esquema `escenas/1`, extractor determinista de SFX ligados a elementos
 * y cálculo de hash por beat para el Modo Fábrica de VIDEOCODE (0 tokens).
 *
 * Uso CLI:
 *   node scripts/esquema_escenas.mjs <ruta_escenas.json> [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { validarEscenasLaboratorio } from './esquema_laboratorio.mjs';
import {
  VERSION_ESQUEMA_ESCENAS,
  VERSION_FABRICA_PAPEL2D,
  MOTORES_DECLARATIVOS,
  MOTORES_ACTIVOS,
  PLANTILLAS_PAPEL2D,
  PLANTILLAS_RESERVADAS_F2,
  FONDOS_AMBIENTALES,
  PROPS_FABRICA,
  ANIMACIONES_ENTRADA,
  TRANSICIONES_PERMITIDAS,
  MODOS_MITO_TACHADO,
  MODOS_BALANZA,
  INCLINACIONES_BALANZA,
  TIPOS_MEDIDOR,
  ESCENAS_UI_MOVIL,
  REGIONES_MAPA,
  ACCIONES_CANDADO,
  TONOS_BOMBA,
  AMBIENTES_FABRICA,
  PRESETS_PERSONAJE_FABRICA,
  ACCIONES_PERSONAJE_FABRICA,
  EXPRESIONES_PERSONAJE_FABRICA,
  PROPS_EDITORIAL_FABRICA,
  PROPS_MANO_FABRICA,
  PLANOS_EDITORIAL_FABRICA,
  ATMOSFERAS_EDITORIAL_FABRICA,
  BARRIDOS_FRENTE_FABRICA,
  PRESETS_CAMARA_FABRICA,
  PLANOS_MAESTROS_PAPEL2D,
  PLANTILLAS_CLASICAS_PAPEL2D,
  ESCENARIOS_PLANO_MAESTRO,
  ACCIONES_PLANO_MAESTRO,
  PROPS_PLANO_MAESTRO,
  PROPS_DE_MANO_PLANO,
} from '../libreria/papel2d/catalogoFabrica.js';

const REGEX_ID_BEAT = /^beat_\d{2,}$/;
const REGEX_EMOJI = /[\u{1F300}-\u{1FAFF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
const MIN_SEPARACION_SFX_SEG = 0.08; // 80 ms

function normalizarTextoBusqueda(txt) {
  return String(txt || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9$]+/g, ' ')
    .trim();
}

function resolverTiempoNodoSinDom(dispararEn, anclaBeat = null, respaldoFraccion = 0.5) {
  const dur = Number.isFinite(Number(anclaBeat?.duracion)) && Number(anclaBeat.duracion) > 0
    ? Number(anclaBeat.duracion)
    : 6.0;
  const tBomba = Number.isFinite(Number(anclaBeat?.tBomba)) ? Number(anclaBeat.tBomba) : dur * 0.55;
  const limitar = (v) => Math.max(0, Math.min(dur, Number.isFinite(v) ? v : dur * respaldoFraccion));

  if (typeof dispararEn === 'number' && Number.isFinite(dispararEn)) {
    return Number(limitar(dispararEn).toFixed(3));
  }
  if (!dispararEn || typeof dispararEn !== 'object') {
    return Number(limitar(dur * respaldoFraccion).toFixed(3));
  }

  const desfase = Number.isFinite(Number(dispararEn.desfase)) ? Number(dispararEn.desfase) : 0;

  if (typeof dispararEn.palabra === 'string' && dispararEn.palabra.trim()) {
    const lista = Array.isArray(anclaBeat?.palabras) ? anclaBeat.palabras : [];
    const tokens = normalizarTextoBusqueda(dispararEn.palabra).split(' ').filter(Boolean);
    const occRaw = Number(dispararEn.ocurrencia);
    const idxOcc = Number.isFinite(occRaw) && occRaw >= 1 ? Math.floor(occRaw - 1) : 0;
    let halladas = 0;
    for (let i = 0; i <= lista.length - tokens.length && tokens.length > 0; i += 1) {
      let ok = true;
      for (let j = 0; j < tokens.length; j += 1) {
        if (!normalizarTextoBusqueda(lista[i + j]?.txt).includes(tokens[j])) {
          ok = false;
          break;
        }
      }
      if (ok) {
        if (halladas === idxOcc && Number.isFinite(Number(lista[i]?.t0))) {
          return Number(limitar(Number(lista[i].t0) + desfase).toFixed(3));
        }
        halladas += 1;
      }
    }
    if (Number.isFinite(Number(dispararEn.fraccion))) {
      return Number(limitar(dur * Number(dispararEn.fraccion) + desfase).toFixed(3));
    }
    return Number(limitar(tBomba + desfase).toFixed(3));
  }

  if (typeof dispararEn.en === 'string') {
    const mapa = {
      inicio: Math.min(0.18, dur * 0.04),
      bomba: tBomba,
      medio: dur * 0.5,
      final: Math.max(0.2, dur - 0.65),
    };
    const base = mapa[dispararEn.en.trim().toLowerCase()] ?? tBomba;
    return Number(limitar(base + desfase).toFixed(3));
  }

  if (Number.isFinite(Number(dispararEn.seg))) {
    return Number(limitar(Number(dispararEn.seg) + desfase).toFixed(3));
  }
  if (Number.isFinite(Number(dispararEn.fraccion))) {
    return Number(limitar(dur * Number(dispararEn.fraccion) + desfase).toFixed(3));
  }
  return Number(limitar(dur * respaldoFraccion + desfase).toFixed(3));
}

function serializarCanonico(valor) {
  if (valor === null || typeof valor !== 'object') return JSON.stringify(valor);
  if (Array.isArray(valor)) return `[${valor.map(serializarCanonico).join(',')}]`;
  const claves = Object.keys(valor).sort();
  return `{${claves.map((k) => `${JSON.stringify(k)}:${serializarCanonico(valor[k])}`).join(',')}}`;
}

function extraerTipoTransicion(valor) {
  if (valor === null || valor === undefined) return null;
  if (typeof valor === 'string') return valor;
  if (typeof valor === 'object' && typeof valor.tipo === 'string') return valor.tipo;
  return '__INVALIDO__';
}

function recolectarTextosBeat(beat) {
  const textos = [];
  const push = (campo, v) => {
    if (typeof v === 'string' && v.trim()) textos.push({ campo, texto: v });
  };

  if (typeof beat.titular === 'string') push('titular', beat.titular);
  else if (beat.titular && typeof beat.titular === 'object') {
    push('titular.texto', beat.titular.texto);
    push('titular.palabraAcento', beat.titular.palabraAcento);
  }

  if (typeof beat.bomba === 'string') push('bomba', beat.bomba);
  else if (beat.bomba && typeof beat.bomba === 'object') {
    push('bomba.texto', beat.bomba.texto);
  }

  const d = beat.datos || {};
  push('datos.insignia', d.insignia);
  push('datos.tituloDocumento', d.tituloDocumento);
  push('datos.subtituloDocumento', d.subtituloDocumento);
  push('datos.etiquetaPie', d.etiquetaPie);
  push('datos.afirmacion', d.afirmacion);
  push('datos.textoCortina', d.textoCortina);
  push('datos.tituloTarjeta', d.tituloTarjeta);
  push('datos.remate', d.remate);
  push('datos.etiquetaAntes', d.etiquetaAntes);
  push('datos.etiquetaDespues', d.etiquetaDespues);
  push('datos.etiqueta', d.etiqueta);
  push('datos.tituloPantalla', d.tituloPantalla);
  push('datos.subtituloPantalla', d.subtituloPantalla);

  if (d.ladoA && typeof d.ladoA === 'object') {
    push('datos.ladoA.titulo', d.ladoA.titulo);
    push('datos.ladoA.subtitulo', d.ladoA.subtitulo);
  }
  if (d.ladoB && typeof d.ladoB === 'object') {
    push('datos.ladoB.titulo', d.ladoB.titulo);
    push('datos.ladoB.subtitulo', d.ladoB.subtitulo);
  }
  if (d.notificacion && typeof d.notificacion === 'object') {
    push('datos.notificacion.remitente', d.notificacion.remitente);
    push('datos.notificacion.mensaje', d.notificacion.mensaje);
    push('datos.notificacion.etiqueta', d.notificacion.etiqueta);
  }
  if (d.boton && typeof d.boton === 'object') {
    push('datos.boton.texto', d.boton.texto);
  }
  if (Array.isArray(d.interruptores)) {
    d.interruptores.forEach((it, i) => push(`datos.interruptores[${i}].etiqueta`, it?.etiqueta));
  }
  if (Array.isArray(d.pines)) {
    d.pines.forEach((p, i) => {
      push(`datos.pines[${i}].etiqueta`, p?.etiqueta);
      push(`datos.pines[${i}].subtexto`, p?.subtexto);
    });
  }

  if (typeof d.sello === 'string') push('datos.sello', d.sello);
  else if (d.sello && typeof d.sello === 'object') push('datos.sello.texto', d.sello.texto);

  if (Array.isArray(d.pasos)) {
    d.pasos.forEach((p, i) => push(`datos.pasos[${i}].etiqueta`, p?.etiqueta));
  }
  if (Array.isArray(d.puntos)) {
    d.puntos.forEach((p, i) => {
      if (typeof p === 'string') push(`datos.puntos[${i}]`, p);
      else push(`datos.puntos[${i}].texto`, p?.texto);
    });
  }
  if (d.callout && typeof d.callout === 'object') {
    push('datos.callout.texto', d.callout.texto);
  }

  return textos;
}

function recolectarEventosSfxBeat(beat, anclaBeat = null) {
  const eventos = [];
  const idBeat = beat.id || 'beat_desconocido';
  const d = beat.datos || {};

  const agregar = (sfx, dispararEn, origenElemento, respaldoFraccion = 0.5) => {
    if (sfx === undefined || sfx === null) return;
    const palabraClave =
      dispararEn && typeof dispararEn === 'object' && typeof dispararEn.palabra === 'string'
        ? normalizarTextoBusqueda(dispararEn.palabra)
        : null;
    eventos.push({
      beatId: idBeat,
      sfx,
      tSeg: resolverTiempoNodoSinDom(dispararEn, anclaBeat, respaldoFraccion),
      origenElemento,
      palabraClave,
    });
  };

  // 1) Eventos declarados explícitamente en `beat.eventos[]`
  if (Array.isArray(beat.eventos)) {
    beat.eventos.forEach((ev, idx) => {
      if (!ev || typeof ev !== 'object') return;
      if (ev.sfx !== undefined) {
        agregar(ev.sfx, ev.dispararEn ?? ev, ev.elemento || `evento_${idx + 1}`, 0.5);
      }
    });
  }

  // 2) SFX ligados a bomba
  if (beat.bomba && typeof beat.bomba === 'object' && beat.bomba.sfx !== undefined) {
    agregar(beat.bomba.sfx, beat.bomba.dispararEn || { en: 'bomba' }, 'bomba', 0.55);
  }

  // 3) SFX ligados a sello o disparo principal de plantilla
  if (d.sello && typeof d.sello === 'object' && d.sello.sfx !== undefined) {
    agregar(d.sello.sfx, d.sello.dispararEn || d.dispararEn || { en: 'bomba' }, 'sello', 0.55);
  }
  if (d.sfxOverlay !== undefined) {
    agregar(d.sfxOverlay, d.dispararEn || { en: 'bomba' }, d.modo || 'overlay', 0.54);
  }

  // 4) SFX ligados a pasos de `cadena_pasos`
  if (Array.isArray(d.pasos)) {
    const n = d.pasos.length;
    d.pasos.forEach((p, idx) => {
      if (p && p.sfx !== undefined) {
        const frac = 0.08 + idx * (0.58 / Math.max(1, n - 1));
        agregar(p.sfx, p.dispararEn || { fraccion: frac }, `paso_${idx + 1}`, frac);
      }
    });
  }

  // 5) SFX ligados a puntos de `cierre_resumen`
  if (Array.isArray(d.puntos)) {
    const n = d.puntos.length;
    d.puntos.forEach((p, idx) => {
      if (p && typeof p === 'object' && p.sfx !== undefined) {
        const frac = 0.14 + idx * (0.52 / Math.max(1, n));
        agregar(p.sfx, p.dispararEn || { fraccion: frac }, `punto_${idx + 1}`, frac);
      }
    });
  }

  // 6) SFX ligados a `paso_candado` (accion.sfx)
  if (d.accion && typeof d.accion === 'object' && d.accion.sfx !== undefined) {
    agregar(d.accion.sfx, d.accion.dispararEn || d.dispararEn || { en: 'bomba' }, 'candado_accion', 0.56);
  }

  // 7) SFX ligados a `balanza_debate` (ladoA, ladoB, contraste/inclinación)
  if (d.ladoA && typeof d.ladoA === 'object' && d.ladoA.sfx !== undefined) {
    agregar(d.ladoA.sfx, d.ladoA.dispararEn || { fraccion: 0.12 }, 'lado_a', 0.12);
  }
  if (d.ladoB && typeof d.ladoB === 'object' && d.ladoB.sfx !== undefined) {
    agregar(d.ladoB.sfx, d.ladoB.dispararEn || { fraccion: 0.32 }, 'lado_b', 0.32);
  }
  if (d.sfxContraste !== undefined) {
    agregar(d.sfxContraste, d.dispararEn || { en: 'bomba' }, 'balanza_contraste', 0.58);
  }

  // 8) SFX ligados a `mapa_pines` (pines[].sfx)
  if (Array.isArray(d.pines)) {
    const n = d.pines.length;
    d.pines.forEach((p, idx) => {
      if (p && typeof p === 'object' && p.sfx !== undefined) {
        const frac = 0.14 + idx * (0.58 / Math.max(1, n));
        agregar(p.sfx, p.dispararEn || { fraccion: frac }, `pin_${p.region || idx + 1}`, frac);
      }
    });
  }

  // 9) SFX ligados a `medidor_impacto` (umbral.sfx)
  if (d.umbral && typeof d.umbral === 'object' && d.umbral.sfx !== undefined) {
    agregar(d.umbral.sfx, d.umbral.dispararEn || d.umbralEn || { en: 'bomba' }, 'umbral_alerta', 0.62);
  }

  // 10) SFX ligados a `ui_movil` (notificacion.sfx, interruptores[].sfx, boton.sfx)
  if (d.notificacion && typeof d.notificacion === 'object' && d.notificacion.sfx !== undefined) {
    agregar(d.notificacion.sfx, d.notificacion.dispararEn || d.dispararEn || { en: 'bomba' }, 'notificacion', 0.48);
  }
  if (Array.isArray(d.interruptores)) {
    const n = d.interruptores.length;
    d.interruptores.forEach((it, idx) => {
      if (it && typeof it === 'object' && it.sfx !== undefined) {
        const frac = 0.28 + idx * (0.44 / Math.max(1, n));
        agregar(it.sfx, it.dispararEn || d.dispararEn || { fraccion: frac }, `interruptor_${idx + 1}`, frac);
      }
    });
  }
  if (d.boton && typeof d.boton === 'object' && d.boton.sfx !== undefined) {
    agregar(d.boton.sfx, d.boton.dispararEn || d.dispararEn || { en: 'bomba' }, 'boton_accion', 0.56);
  }

  // 11) SFX ligados a `escena_editorial` (personajes[].cambioEn.sfx y callout.sfx)
  if (Array.isArray(d.personajes)) {
    d.personajes.forEach((p, idx) => {
      if (p?.cambioEn && typeof p.cambioEn === 'object' && p.cambioEn.sfx !== undefined) {
        agregar(p.cambioEn.sfx, p.cambioEn.dispararEn || { fraccion: 0.55 }, `cambio_${p.id || idx + 1}`, 0.55);
      }
    });
  }
  if (d.callout && typeof d.callout === 'object' && d.callout.sfx !== undefined) {
    agregar(d.callout.sfx, d.callout.dispararEn || { en: 'bomba' }, 'callout', 0.56);
  }

  eventos.sort((a, b) => a.tSeg - b.tSeg || a.origenElemento.localeCompare(b.origenElemento));
  return eventos;
}

/**
 * Extrae una lista determinista de eventos SFX ligados a elementos animados desde `escenasJson`.
 *
 * @param {object} escenasJson Manifiesto `escenas/1`.
 * @param {object|null} anclasPorBeat Mapa `{ beat_01: { duracion, tBomba, palabras: [...] }, ... }`.
 * @returns {Array<{ beatId: string, tSeg: number, sfx: string, origenElemento: string }>}
 */
export function extraerEventosSfxDeclarativos(escenasJson, anclasPorBeat = null) {
  if (!escenasJson || !Array.isArray(escenasJson.beats)) return [];
  const salida = [];
  for (const beat of escenasJson.beats) {
    if (!beat || typeof beat !== 'object') continue;
    const ancla = anclasPorBeat && beat.id ? anclasPorBeat[beat.id] : null;
    const evs = recolectarEventosSfxBeat(beat, ancla);
    for (const ev of evs) {
      if (typeof ev.sfx === 'string' && ev.sfx.trim()) {
        salida.push({
          beatId: ev.beatId,
          tSeg: ev.tSeg,
          sfx: ev.sfx.trim(),
          origenElemento: ev.origenElemento,
        });
      }
    }
  }
  return salida;
}

/**
 * Calcula un hash SHA-256 determinista para un beat específico dentro de `escenas.json`,
 * combinando `VERSION_FABRICA_PAPEL2D`, configuración global y el nodo exacto del beat.
 */
export function calcularHashBeatDeclarativo(escenasJson, beatId) {
  if (!escenasJson || !Array.isArray(escenasJson.beats)) {
    throw new Error('escenasJson inválido para calcular hash de beat.');
  }
  const idxBeat = escenasJson.beats.findIndex((b) => b && b.id === beatId);
  const nodoBeat = idxBeat >= 0 ? escenasJson.beats[idxBeat] : null;
  if (!nodoBeat) {
    throw new Error(`No existe el beat "${beatId}" en escenas.json.`);
  }
  const configGlobal = {
    version: escenasJson.version ?? null,
    motor: escenasJson.motor ?? null,
    tema: escenasJson.tema ?? null,
    postproceso: escenasJson.postproceso ?? null,
    paleta: escenasJson.paleta ?? null,
    fondo: escenasJson.fondo ?? null,
    semilla: escenasJson.semilla ?? null,
    subtitulos: escenasJson.subtitulos ?? null,
    portada: escenasJson.portada ?? null,
    tamanoEstable: escenasJson.tamanoEstable ?? null,
    actores: escenasJson.actores ?? null,
  };
  // En escenas/2 (plano secuencia) los actores persisten entre beats: un cambio afecta desde ese beat en adelante,
  // mientras que los beats anteriores conservan su segmento en cache_render intacto.
  const alcanceBeat = escenasJson.version === 'escenas/2'
    ? escenasJson.beats.slice(0, idxBeat + 1)
    : nodoBeat;
  const carga = `${VERSION_FABRICA_PAPEL2D}|${serializarCanonico(configGlobal)}|${serializarCanonico(alcanceBeat)}`;
  return crypto.createHash('sha256').update(carga).digest('hex');
}

/**
 * Valida un manifiesto `escenas/1` a 0 tokens.
 *
 * @param {object} escenasJson Contenido parseado de `escenas.json`.
 * @param {object} [contexto={}] `{ guionJson?, anclas? }`.
 * @returns {{ ok: boolean, errores: Array<object>, avisos: Array<object>, resumen: object }}
 */
/** Huella de la declaración de un beat: una aprobación de `custom` deja de valer si el beat cambia. */
export function huellaBeatDeclarado(beat) {
  return crypto.createHash('sha256').update(JSON.stringify(beat ?? null)).digest('hex').slice(0, 16);
}

/** Lee `aprobaciones_custom.json` del proyecto (lo escribe solo `npm run aprobar:custom`, con el dueño en terminal). */
export function leerAprobacionesCustom(dirProyecto) {
  if (!dirProyecto) return [];
  const ruta = path.join(dirProyecto, 'aprobaciones_custom.json');
  if (!fs.existsSync(ruta)) return [];
  try {
    const j = JSON.parse(fs.readFileSync(ruta, 'utf8'));
    return Array.isArray(j.aprobaciones) ? j.aprobaciones : [];
  } catch {
    return [];
  }
}

function validarPersonajePlano(decl, ruta, etiqueta, err) {
  if (decl === undefined) return;
  if (!decl || typeof decl !== 'object' || Array.isArray(decl)) {
    err('plano_maestro_personaje', `${ruta} debe ser un objeto.`, etiqueta);
    return;
  }
  if (decl.accion !== undefined && !ACCIONES_PLANO_MAESTRO.includes(decl.accion)) {
    err('plano_maestro_accion', `${ruta}.accion "${decl.accion}" inválida (${ACCIONES_PLANO_MAESTRO.join(', ')}).`, etiqueta);
  }
}

/** Validación de los planos maestros: solo datos, nada de coordenadas ni escalas (las pone el motor). */
function validarPlanoMaestro(beat, etiqueta, err, warn, textoGuion) {
  const d = beat.datos;
  if (!d || typeof d !== 'object' || Array.isArray(d)) {
    err('plano_maestro_datos', `"${beat.plantilla}" requiere un objeto "datos".`, etiqueta);
    return;
  }
  const prohibidas = ['x', 'y', 'escala', 'zoom', 'yOjos', 'camara'];
  const buscar = (o, ruta) => {
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if (prohibidas.includes(k)) {
        err('plano_maestro_coordenadas', `${ruta}.${k}: los planos maestros no aceptan coordenadas, escalas ni cámara; el encuadre lo resuelve el motor.`, etiqueta);
      }
      if (v && typeof v === 'object') buscar(v, `${ruta}.${k}`);
    }
  };
  buscar(d, 'datos');
  if (d.escenario !== undefined && !ESCENARIOS_PLANO_MAESTRO.includes(d.escenario)) {
    err('plano_maestro_escenario', `datos.escenario "${d.escenario}" inválido (${ESCENARIOS_PLANO_MAESTRO.join(', ')}).`, etiqueta);
  }
  if (d.objeto !== undefined) {
    if (!d.objeto || !PROPS_PLANO_MAESTRO.includes(d.objeto.prop)) {
      err('plano_maestro_objeto', `datos.objeto.prop "${d.objeto?.prop}" inválido (${PROPS_PLANO_MAESTRO.join(', ')}).`, etiqueta);
    }
    for (const [k, max] of [['texto', 10], ['subtexto', 8]]) {
      if (d.objeto?.[k] !== undefined && String(d.objeto[k]).length > max) {
        err('plano_maestro_texto_largo', `datos.objeto.${k} tiene más de ${max} caracteres: no cabe legible en el objeto.`, etiqueta);
      }
    }
  }
  if (beat.plantilla === 'objeto_heroe' && !d.objeto) {
    err('plano_maestro_objeto', '"objeto_heroe" requiere datos.objeto.', etiqueta);
  }
  if (beat.plantilla === 'objeto_heroe' && d.objeto?.prop && !PROPS_DE_MANO_PLANO.includes(d.objeto.prop)) {
    err('plano_maestro_objeto_mano', `"objeto_heroe" muestra el objeto en las manos: usa uno de ${PROPS_DE_MANO_PLANO.join(', ')}.`, etiqueta);
  }
  if (beat.plantilla === 'situacion_cercana') {
    validarPersonajePlano(d.personaje, 'datos.personaje', etiqueta, err);
    if (d.lado !== undefined && !['izquierda', 'derecha'].includes(d.lado)) {
      err('plano_maestro_lado', `datos.lado "${d.lado}" inválido (izquierda, derecha).`, etiqueta);
    }
  }
  if (beat.plantilla === 'dos_personas') {
    validarPersonajePlano(d.izquierda, 'datos.izquierda', etiqueta, err);
    validarPersonajePlano(d.derecha, 'datos.derecha', etiqueta, err);
    if (d.reacciona !== undefined && !['izquierda', 'derecha'].includes(d.reacciona)) {
      err('plano_maestro_reacciona', `datos.reacciona "${d.reacciona}" inválido (izquierda, derecha).`, etiqueta);
    }
  }
  if (beat.plantilla === 'comparacion') {
    validarPersonajePlano(d.personaje, 'datos.personaje', etiqueta, err);
    for (const lado of ['antes', 'despues']) {
      const L = d[lado];
      if (L === undefined) continue;
      validarPersonajePlano(L, `datos.${lado}`, etiqueta, err);
      if (L?.etiqueta !== undefined && String(L.etiqueta).length > 10) {
        err('plano_maestro_texto_largo', `datos.${lado}.etiqueta tiene más de 10 caracteres.`, etiqueta);
      }
      if (L?.escenario !== undefined && !ESCENARIOS_PLANO_MAESTRO.includes(L.escenario)) {
        err('plano_maestro_escenario', `datos.${lado}.escenario "${L.escenario}" inválido.`, etiqueta);
      }
      if (L?.objeto !== undefined && !PROPS_PLANO_MAESTRO.includes(L.objeto?.prop)) {
        err('plano_maestro_objeto', `datos.${lado}.objeto.prop "${L.objeto?.prop}" inválido.`, etiqueta);
      }
    }
  }
  if (beat.plantilla === 'dato_grande') {
    validarPersonajePlano(d.personaje, 'datos.personaje', etiqueta, err);
    const v = d.dato?.valor;
    if (v === undefined || String(v).length === 0 || String(v).length > 8) {
      err('plano_maestro_dato', '"dato_grande" requiere datos.dato.valor de 1 a 8 caracteres (ej. "$1,250", "73%").', etiqueta);
    }
    if (d.dato?.unidad !== undefined && String(d.dato.unidad).length > 14) {
      err('plano_maestro_texto_largo', 'datos.dato.unidad tiene más de 14 caracteres.', etiqueta);
    }
  }
  if (beat.plantilla === 'lugar') {
    validarPersonajePlano(d.personaje, 'datos.personaje', etiqueta, err);
  }
  if (d.golpe !== undefined) {
    const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ$%]/g, ' ');
    if (textoGuion && !norm(textoGuion).split(/\s+/).includes(norm(d.golpe).trim())) {
      warn('plano_maestro_golpe', `datos.golpe "${d.golpe}" no aparece en el texto del beat: el corte caerá al 45 %.`, etiqueta);
    }
  }
}

export function validarEscenasJson(escenasJson, { guionJson = null, anclas = null, dirProyecto = null } = {}) {
  const errores = [];
  const avisos = [];

  const err = (regla, mensaje, beat = null) => errores.push({ regla, beat, mensaje });
  const warn = (regla, mensaje, beat = null) => avisos.push({ regla, beat, mensaje });

  if (!escenasJson || typeof escenasJson !== 'object' || Array.isArray(escenasJson)) {
    err('esquema_raiz', 'El contenido de escenas.json debe ser un objeto JSON.');
    return { ok: false, errores, avisos, resumen: { totalBeats: 0, totalSfx: 0 } };
  }

  // escenas/2 = director de plano secuencia del Laboratorio 2D (validación propia).
  if (escenasJson.version === 'escenas/2' && escenasJson.motor === 'laboratorio2d') {
    return validarEscenasLaboratorio(escenasJson, { guionJson, anclas });
  }
  if (escenasJson.version !== VERSION_ESQUEMA_ESCENAS) {
    err(
      'version_esquema',
      `version debe ser "${VERSION_ESQUEMA_ESCENAS}" (recibido: ${JSON.stringify(escenasJson.version)}).`
    );
  }

  // Motor Laboratorio 2D (estilo editorial oscuro): validación propia, solo datos.
  if (escenasJson.motor === 'laboratorio2d') {
    const r = validarEscenasLaboratorio(escenasJson, { guionJson, anclas });
    return { ...r, errores: [...errores, ...r.errores], ok: errores.length === 0 && r.ok };
  }

  if (!MOTORES_ACTIVOS.includes(escenasJson.motor)) {
    const nota = MOTORES_DECLARATIVOS.includes(escenasJson.motor)
      ? ' (reservado para fases futuras; solo "papel2d" está activo hoy)'
      : '';
    err('motor_invalido', `motor "${escenasJson.motor}" no soportado${nota}.`);
  }

  if (escenasJson.fondo !== undefined && !FONDOS_AMBIENTALES.includes(escenasJson.fondo)) {
    err(
      'fondo_invalido',
      `fondo global "${escenasJson.fondo}" inválido. Permitidos: ${FONDOS_AMBIENTALES.join(', ')}.`
    );
  }

  if (!Array.isArray(escenasJson.beats) || escenasJson.beats.length === 0) {
    err('beats_vacios', 'escenas.json debe incluir un arreglo no vacío "beats".');
    return { ok: false, errores, avisos, resumen: { totalBeats: 0, totalSfx: 0 } };
  }

  const idsVistos = new Set();
  let totalSfx = 0;

  escenasJson.beats.forEach((beat, indice) => {
    const etiqueta = beat?.id || `beats[${indice}]`;

    if (!beat || typeof beat !== 'object') {
      err('beat_invalido', `Elemento en índice ${indice} no es un objeto.`, etiqueta);
      return;
    }

    // ID único y formato beat_XX
    if (typeof beat.id !== 'string' || !REGEX_ID_BEAT.test(beat.id)) {
      err('id_beat_formato', `ID "${beat.id}" debe cumplir formato beat_XX (ej. beat_01).`, etiqueta);
    } else if (idsVistos.has(beat.id)) {
      err('id_beat_duplicado', `ID de beat duplicado: "${beat.id}".`, beat.id);
    } else {
      idsVistos.add(beat.id);
    }

    // Plantilla permitida
    if (!PLANTILLAS_PAPEL2D.includes(beat.plantilla)) {
      const esF2 = PLANTILLAS_RESERVADAS_F2.includes(beat.plantilla);
      err(
        'plantilla_invalida',
        `Plantilla "${beat.plantilla}" no permitida${esF2 ? ' (reservada para Fase 2)' : ''}. Permitidas: ${PLANTILLAS_PAPEL2D.join(', ')}.`,
        etiqueta
      );
    }

    // Proyectos nuevos: solo planos maestros. Las plantillas clásicas (fondo plano/pizarra) quedan
    // para proyectos marcados `"legado": true`, y `custom` exige aprobación del dueño por beat.
    if (escenasJson.legado !== true) {
      if (PLANTILLAS_CLASICAS_PAPEL2D.includes(beat.plantilla)) {
        err(
          'plantilla_clasica_retirada',
          `"${beat.plantilla}" está retirada para proyectos nuevos (puntúa bajo en el juez estético). Usa un plano maestro: ${PLANOS_MAESTROS_PAPEL2D.join(', ')}.`,
          etiqueta
        );
      }
      if (beat.plantilla === 'custom') {
        const aprob = leerAprobacionesCustom(dirProyecto);
        const huella = huellaBeatDeclarado(beat);
        if (!aprob.some((a) => a.beat === beat.id && a.huella === huella)) {
          err(
            'custom_sin_aprobacion',
            `Beat "custom" sin aprobación del dueño (o cambió desde que se aprobó). Muestra el styleframe y pide al dueño: npm run aprobar:custom -- --proyecto=<id> --beat=${beat.id}`,
            etiqueta
          );
        }
      }
    }
    if (PLANOS_MAESTROS_PAPEL2D.includes(beat.plantilla)) {
      const textoGuion = Array.isArray(guionJson?.beats)
        ? guionJson.beats.find((b) => b.id === beat.id)?.texto || null
        : null;
      validarPlanoMaestro(beat, etiqueta, err, warn, textoGuion);
    }

    // Fondo por beat
    if (beat.fondo !== undefined && !FONDOS_AMBIENTALES.includes(beat.fondo)) {
      err(
        'fondo_invalido',
        `fondo "${beat.fondo}" inválido. Permitidos: ${FONDOS_AMBIENTALES.join(', ')}.`,
        etiqueta
      );
    }

    // Transiciones y regla dura de beat_01 sin cortinilla de entrada
    if (beat.transicion && typeof beat.transicion === 'object') {
      const tipoEntra = extraerTipoTransicion(beat.transicion.entra);
      const tipoSale = extraerTipoTransicion(beat.transicion.sale);

      if (tipoEntra === 'X5' || tipoSale === 'X5') {
        err('transicion_x5_prohibida', 'La transición "X5" está prohibida en VIDEOCODE.', etiqueta);
      } else {
        if (beat.transicion.entra !== undefined && !TRANSICIONES_PERMITIDAS.includes(tipoEntra)) {
          err('transicion_invalida', `transicion.entra "${tipoEntra}" no permitida.`, etiqueta);
        }
        if (beat.transicion.sale !== undefined && !TRANSICIONES_PERMITIDAS.includes(tipoSale)) {
          err('transicion_invalida', `transicion.sale "${tipoSale}" no permitida.`, etiqueta);
        }
      }

      if ((indice === 0 || beat.id === 'beat_01') && tipoEntra !== null) {
        err(
          'beat01_entra_prohibido',
          `beat_01 debe tener transicion.entra = null (u omitida) para mostrar Frame 0 al 100 %; recibido "${tipoEntra}".`,
          etiqueta
        );
      }
    }

    // Validar bomba.tono si se declara
    if (beat.bomba && typeof beat.bomba === 'object' && beat.bomba.tono !== undefined) {
      if (!TONOS_BOMBA.includes(beat.bomba.tono)) {
        err(
          'bomba_tono_invalido',
          `bomba.tono "${beat.bomba.tono}" inválido. Permitidos: ${TONOS_BOMBA.join(', ')}.`,
          etiqueta
        );
      }
    }

    // Props y animaciones en datos
    const d = beat.datos || {};
    const validarProp = (nombreProp, campo) => {
      if (nombreProp !== undefined && !PROPS_FABRICA[nombreProp]) {
        err(
          'prop_invalido',
          `${campo} "${nombreProp}" no existe en PROPS_FABRICA.`,
          etiqueta
        );
      }
    };
    const validarAnim = (anim, campo) => {
      if (anim !== undefined && !ANIMACIONES_ENTRADA.includes(anim)) {
        err(
          'animacion_invalida',
          `${campo} "${anim}" no existe en ANIMACIONES_ENTRADA.`,
          etiqueta
        );
      }
    };

    validarProp(d.prop, 'datos.prop');
    validarProp(d.propRemate, 'datos.propRemate');
    validarAnim(d.animacion, 'datos.animacion');

    if (beat.plantilla === 'mito_tachado' && d.modo !== undefined && !MODOS_MITO_TACHADO.includes(d.modo)) {
      err('modo_mito_invalido', `datos.modo "${d.modo}" inválido (usa tachon_x o cortina_bloqueo).`, etiqueta);
    }

    // Validaciones específicas de las 5 plantillas Fase 2
    if (beat.plantilla === 'paso_candado') {
      const pasoAct = Number(d.pasoActual);
      const totalP = Number(d.totalPasos);
      if (Number.isFinite(pasoAct) && Number.isFinite(totalP) && (pasoAct < 1 || pasoAct > totalP)) {
        err(
          'paso_candado_rango_invalido',
          `datos.pasoActual (${pasoAct}) debe estar entre 1 y datos.totalPasos (${totalP}).`,
          etiqueta
        );
      }
      const tipoAcc = typeof d.accion === 'object' ? d.accion?.tipo : d.accion;
      if (tipoAcc !== undefined && !ACCIONES_CANDADO.includes(tipoAcc)) {
        err('accion_candado_invalida', `datos.accion "${tipoAcc}" inválida (usa abrir o cerrar).`, etiqueta);
      }
    }

    if (beat.plantilla === 'balanza_debate') {
      if (d.modo !== undefined && !MODOS_BALANZA.includes(d.modo)) {
        err('modo_balanza_invalido', `datos.modo "${d.modo}" inválido (usa ${MODOS_BALANZA.join(' o ')}).`, etiqueta);
      }
      if (d.inclinacion !== undefined && !INCLINACIONES_BALANZA.includes(d.inclinacion)) {
        err(
          'inclinacion_balanza_invalida',
          `datos.inclinacion "${d.inclinacion}" inválida (usa ${INCLINACIONES_BALANZA.join(', ')}).`,
          etiqueta
        );
      }
      validarProp(d.ladoA?.prop, 'datos.ladoA.prop');
      validarProp(d.ladoB?.prop, 'datos.ladoB.prop');
    }

    if (beat.plantilla === 'mapa_pines') {
      if (Array.isArray(d.pines)) {
        if (d.pines.length < 2 || d.pines.length > 4) {
          err('mapa_pines_cantidad', `datos.pines debe tener entre 2 y 4 pines (recibido: ${d.pines.length}).`, etiqueta);
        }
        d.pines.forEach((p, i) => {
          if (!p || !REGIONES_MAPA.includes(p.region)) {
            err(
              'region_mapa_invalida',
              `datos.pines[${i}].region "${p?.region}" inválida. Permitidas: ${REGIONES_MAPA.join(', ')}.`,
              etiqueta
            );
          }
        });
      }
    }

    if (beat.plantilla === 'medidor_impacto') {
      if (d.tipoMedidor !== undefined && !TIPOS_MEDIDOR.includes(d.tipoMedidor)) {
        err(
          'tipo_medidor_invalido',
          `datos.tipoMedidor "${d.tipoMedidor}" inválido (usa ${TIPOS_MEDIDOR.join(', ')}).`,
          etiqueta
        );
      }
    }

    if (beat.plantilla === 'ui_movil') {
      if (d.escenaPantalla !== undefined && !ESCENAS_UI_MOVIL.includes(d.escenaPantalla)) {
        err(
          'escena_ui_movil_invalida',
          `datos.escenaPantalla "${d.escenaPantalla}" inválida (usa ${ESCENAS_UI_MOVIL.join(', ')}).`,
          etiqueta
        );
      }
    }

    // Validar beat.camara.preset si se declara
    if (beat.camara && typeof beat.camara === 'object' && beat.camara.preset !== undefined) {
      if (!PRESETS_CAMARA_FABRICA.includes(beat.camara.preset)) {
        err(
          'camara_preset_invalido',
          `beat.camara.preset "${beat.camara.preset}" inválido. Permitidos: ${PRESETS_CAMARA_FABRICA.join(', ')}.`,
          etiqueta
        );
      }
    }

    // Validaciones específicas de `escena_editorial`
    if (beat.plantilla === 'escena_editorial') {
      if (d.ambiente !== undefined && !AMBIENTES_FABRICA.includes(d.ambiente)) {
        err('ambiente_editorial_invalido', `datos.ambiente "${d.ambiente}" inválido (${AMBIENTES_FABRICA.join(', ')}).`, etiqueta);
      }
      if (d.atmosfera !== undefined && !ATMOSFERAS_EDITORIAL_FABRICA.includes(d.atmosfera)) {
        err('atmosfera_editorial_invalida', `datos.atmosfera "${d.atmosfera}" inválida (${ATMOSFERAS_EDITORIAL_FABRICA.join(', ')}).`, etiqueta);
      }
      if (d.barridoFrente !== undefined && !BARRIDOS_FRENTE_FABRICA.includes(d.barridoFrente)) {
        err('barrido_frente_invalido', `datos.barridoFrente "${d.barridoFrente}" inválido (${BARRIDOS_FRENTE_FABRICA.join(', ')}).`, etiqueta);
      }
      if (d.camaraEditorial && typeof d.camaraEditorial === 'object') {
        for (const lado of ['desde', 'hasta']) {
          const p = d.camaraEditorial[lado]?.plano;
          if (p !== undefined && !PLANOS_EDITORIAL_FABRICA.includes(p)) {
            err('plano_editorial_invalido', `datos.camaraEditorial.${lado}.plano "${p}" inválido (${PLANOS_EDITORIAL_FABRICA.join(', ')}).`, etiqueta);
          }
        }
      }
      if (Array.isArray(d.props)) {
        d.props.forEach((sp, i) => {
          if (!sp || !PROPS_EDITORIAL_FABRICA.includes(sp.tipo)) {
            err('prop_editorial_invalido', `datos.props[${i}].tipo "${sp?.tipo}" inválido (${PROPS_EDITORIAL_FABRICA.join(', ')}).`, etiqueta);
          }
        });
      }
      if (!Array.isArray(d.personajes) || d.personajes.length < 1 || d.personajes.length > 3) {
        err('personajes_editorial_cantidad', `datos.personajes debe tener entre 1 y 3 personajes.`, etiqueta);
      } else {
        d.personajes.forEach((p, i) => {
          if (!PRESETS_PERSONAJE_FABRICA.includes(p?.preset)) {
            err('preset_personaje_invalido', `datos.personajes[${i}].preset "${p?.preset}" inválido (${PRESETS_PERSONAJE_FABRICA.join(', ')}).`, etiqueta);
          }
          if (p?.accion !== undefined && !ACCIONES_PERSONAJE_FABRICA.includes(p.accion)) {
            err('accion_personaje_invalida', `datos.personajes[${i}].accion "${p.accion}" inválida (${ACCIONES_PERSONAJE_FABRICA.join(', ')}).`, etiqueta);
          }
          if (p?.expresion !== undefined && !EXPRESIONES_PERSONAJE_FABRICA.includes(p.expresion)) {
            err('expresion_personaje_invalida', `datos.personajes[${i}].expresion "${p.expresion}" inválida (${EXPRESIONES_PERSONAJE_FABRICA.join(', ')}).`, etiqueta);
          }
          if (p?.propMano?.tipo !== undefined && !PROPS_MANO_FABRICA.includes(p.propMano.tipo)) {
            err('prop_mano_invalido', `datos.personajes[${i}].propMano.tipo "${p.propMano.tipo}" inválido (${PROPS_MANO_FABRICA.join(', ')}).`, etiqueta);
          }
          if (p?.cambioEn?.accion !== undefined && !ACCIONES_PERSONAJE_FABRICA.includes(p.cambioEn.accion)) {
            err('accion_personaje_invalida', `datos.personajes[${i}].cambioEn.accion "${p.cambioEn.accion}" inválida.`, etiqueta);
          }
          if (p?.cambioEn?.expresion !== undefined && !EXPRESIONES_PERSONAJE_FABRICA.includes(p.cambioEn.expresion)) {
            err('expresion_personaje_invalida', `datos.personajes[${i}].cambioEn.expresion "${p.cambioEn.expresion}" inválida.`, etiqueta);
          }
          if (p?.cambioEn?.propMano?.tipo !== undefined && !PROPS_MANO_FABRICA.includes(p.cambioEn.propMano.tipo)) {
            err('prop_mano_invalido', `datos.personajes[${i}].cambioEn.propMano.tipo "${p.cambioEn.propMano.tipo}" inválido.`, etiqueta);
          }
          if (p?.xHasta !== undefined && (!Number.isFinite(Number(p.xHasta)) || Number(p.xHasta) < 0 || Number(p.xHasta) > 720)) {
            err('x_hasta_invalido', `datos.personajes[${i}].xHasta debe ser numérico entre 0 y 720.`, etiqueta);
          }
          const idsEscena = new Set(d.personajes.map((o) => o?.id).filter(Boolean));
          for (const [campoM, valM] of [
            [`datos.personajes[${i}].mirarA`, p?.mirarA],
            [`datos.personajes[${i}].cambioEn.mirarA`, p?.cambioEn?.mirarA],
          ]) {
            if (valM !== undefined && valM !== 'camara' && valM !== 'prop' && !idsEscena.has(valM)) {
              err('mirar_a_invalido', `${campoM} "${valM}" inválido (usa "camara", "prop" o el id de otro personaje).`, etiqueta);
            }
          }
        });
      }
      if (d.callout && typeof d.callout === 'object' && d.callout.tono !== undefined && !TONOS_BOMBA.includes(d.callout.tono)) {
        err('callout_tono_invalido', `datos.callout.tono "${d.callout.tono}" inválido (${TONOS_BOMBA.join(', ')}).`, etiqueta);
      }
    }

    if (Array.isArray(d.pasos)) {
      d.pasos.forEach((p, i) => {
        validarProp(p?.prop, `datos.pasos[${i}].prop`);
        validarAnim(p?.animacion, `datos.pasos[${i}].animacion`);
      });
    }

    // Emojis Unicode prohibidos en textos visibles
    for (const { campo, texto } of recolectarTextosBeat(beat)) {
      const m = texto.match(REGEX_EMOJI);
      if (m) {
        err(
          'emoji_unicode_prohibido',
          `Emoji Unicode "${m[0]}" prohibido en ${campo} (genera tofu en Chromium).`,
          etiqueta
        );
      }
    }

    // Prohibir `beat.sfx` suelto fuera de eventos de elementos
    if (beat.sfx !== undefined) {
      err(
        'sfx_fuera_de_elemento',
        'No declares "sfx" a nivel raíz del beat; decláralo dentro de eventos de elementos (ej. eventos[].sfx o datos.sello.sfx).',
        etiqueta
      );
    }

    // Validar SFX declarados en elementos y evitar colisiones < 80 ms
    const anclaBeat = anclas && beat.id ? anclas[beat.id] : null;
    const evsSfx = recolectarEventosSfxBeat(beat, anclaBeat);
    for (const ev of evsSfx) {
      if (typeof ev.sfx !== 'string' || !ev.sfx.trim()) {
        err('sfx_nombre_invalido', `SFX inválido en "${ev.origenElemento}": debe ser una cadena no vacía.`, etiqueta);
      } else {
        totalSfx += 1;
      }
    }
    for (let i = 1; i < evsSfx.length; i += 1) {
      const prev = evsSfx[i - 1];
      const act = evsSfx[i];
      // Si ambos eventos dependen de palabras ancla distintas y aún no se cargaron anclas reales,
      // evitar falsa colisión sobre el respaldo común de tBomba (3.3 s).
      const ambosPalabraSinAnclas =
        !anclaBeat &&
        prev.palabraClave &&
        act.palabraClave &&
        prev.palabraClave !== act.palabraClave;
      if (!ambosPalabraSinAnclas && Math.abs(act.tSeg - prev.tSeg) < MIN_SEPARACION_SFX_SEG) {
        err(
          'sfx_colision_temporal',
          `Dos SFX coinciden en < 80 ms (${prev.origenElemento}@${prev.tSeg}s y ${act.origenElemento}@${act.tSeg}s).`,
          etiqueta
        );
      }
    }
  });

  // Correspondencia con guion.json si se proporciona
  if (guionJson && Array.isArray(guionJson.beats)) {
    const idsGuion = guionJson.beats.map((b) => String(b.id));
    const idsEscenas = escenasJson.beats.map((b) => String(b?.id || ''));
    if (idsGuion.length !== idsEscenas.length) {
      err(
        'coherencia_guion_cantidad',
        `escenas.json tiene ${idsEscenas.length} beats pero guion.json tiene ${idsGuion.length}.`
      );
    } else {
      const desajustes = [];
      for (let i = 0; i < idsGuion.length; i += 1) {
        if (idsGuion[i] !== idsEscenas[i]) desajustes.push(`${idsEscenas[i]}≠${idsGuion[i]}`);
      }
      if (desajustes.length > 0) {
        err('coherencia_guion_ids', `IDs desalineados con guion.json: ${desajustes.slice(0, 6).join(', ')}.`);
      }
    }
  } else if (guionJson) {
    warn('guion_sin_beats', 'guionJson proporcionado no contiene arreglo beats.');
  }

  return {
    ok: errores.length === 0,
    errores,
    avisos,
    resumen: {
      version: escenasJson.version,
      motor: escenasJson.motor,
      totalBeats: escenasJson.beats.length,
      totalSfx,
    },
  };
}

// --- CLI directo ---
const esEjecucionDirecta =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (esEjecucionDirecta) {
  const args = process.argv.slice(2);
  const flagJson = args.includes('--json');
  const rutaArg = args.find((a) => !a.startsWith('--'));
  if (!rutaArg) {
    console.error('Uso: node scripts/esquema_escenas.mjs <ruta_escenas.json> [--json]');
    process.exit(1);
  }
  const abs = path.resolve(rutaArg);
  const contenido = JSON.parse(fs.readFileSync(abs, 'utf8').replace(/^\uFEFF/, ''));
  const dir = path.dirname(abs);
  const rutaGuion = path.join(dir, 'guion.json');
  const guionJson = fs.existsSync(rutaGuion)
    ? JSON.parse(fs.readFileSync(rutaGuion, 'utf8').replace(/^\uFEFF/, ''))
    : null;

  const res = validarEscenasJson(contenido, { guionJson, dirProyecto: dir });
  if (flagJson) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(
      `[esquema_escenas] ${path.relative(process.cwd(), abs)} · ok=${res.ok} · ` +
        `beats=${res.resumen.totalBeats} · sfx=${res.resumen.totalSfx} · ` +
        `errores=${res.errores.length} · avisos=${res.avisos.length}`
    );
    for (const e of res.errores) {
      console.error(`  ✗ [${e.regla}]${e.beat ? ` (${e.beat})` : ''} ${e.mensaje}`);
    }
    for (const a of res.avisos) {
      console.warn(`  ! [${a.regla}]${a.beat ? ` (${a.beat})` : ''} ${a.mensaje}`);
    }
  }
  process.exit(res.ok ? 0 : 2);
}
