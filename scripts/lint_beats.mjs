#!/usr/bin/env node
/**
 * Lint duro de beats y utilería para VIDEOCODE (0 tokens).
 * Integrado en `pre:vuelo` y en el bloqueo de render / mezcla:pro --publicar.
 *
 * Uso:
 *   node scripts/lint_beats.mjs --proyecto=<id> [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cargarLimitesDuros } from './limites_duros.mjs';
import {
  RAIZ_REPO as RAIZ,
  cargarTiemposProyecto,
  detectarModoDeclarativo,
  leerEscenasProyecto,
  leerJsonOpcional,
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';
import { validarEscenasJson } from './esquema_escenas.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Rango de emojis Unicode pictográficos (prohibidos en SVG/HTML por cuadros tofu en Chromium)
const REGEX_EMOJI = /[\u{1F300}-\u{1FAFF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

function limpiarComentarios(codigo) {
  return codigo
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

/**
 * Reemplaza comentarios por espacios conservando saltos de línea para mantener
 * intactos los índices y números de línea originales.
 */
function enmascararComentarios(codigo) {
  return codigo
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:])\/\/.*$/gm, (m, pre) => pre + ' '.repeat(m.length - pre.length));
}

function lineaDesdeIndice(codigo, indice) {
  if (!Number.isFinite(indice) || indice < 0) return 1;
  let linea = 1;
  for (let i = 0; i < indice && i < codigo.length; i++) {
    if (codigo[i] === '\n') linea++;
  }
  return linea;
}

/**
 * Extrae el bloque `{ ... }` que contiene la posición `posDentro`.
 */
function extraerObjetoContenedor(codigo, posDentro) {
  let prof = 0;
  let inicio = -1;
  for (let i = posDentro; i >= 0; i--) {
    const ch = codigo[i];
    if (ch === '}') prof++;
    else if (ch === '{') {
      if (prof === 0) {
        inicio = i;
        break;
      }
      prof--;
    }
  }
  if (inicio === -1) return null;
  let profFin = 1;
  for (let i = inicio + 1; i < codigo.length; i++) {
    const ch = codigo[i];
    if (ch === '{') profFin++;
    else if (ch === '}') {
      profFin--;
      if (profFin === 0) {
        return { texto: codigo.slice(inicio, i + 1), inicio, fin: i + 1 };
      }
    }
  }
  return null;
}

/**
 * Busca una clave de propiedad en el primer nivel de un objeto literal `{ ... }`.
 * Devuelve el índice relativo dentro de `textoObj` o -1.
 */
function buscarPropiedadNivelSuperior(textoObj, nombreProp) {
  const rx = new RegExp(`(^|[,{\\s])${nombreProp}\\s*:`, 'g');
  let m;
  while ((m = rx.exec(textoObj)) !== null) {
    const posClave = m.index + m[1].length;
    let profLlave = 0;
    let profCorchete = 0;
    let profParen = 0;
    for (let i = 0; i < posClave; i++) {
      const c = textoObj[i];
      if (c === '{') profLlave++;
      else if (c === '}') profLlave--;
      else if (c === '[') profCorchete++;
      else if (c === ']') profCorchete--;
      else if (c === '(') profParen++;
      else if (c === ')') profParen--;
    }
    if (profLlave === 1 && profCorchete === 0 && profParen === 0) {
      return posClave;
    }
  }
  return -1;
}

/**
 * Extrae los argumentos de nivel superior de una llamada a función comenzando en el `(` de apertura.
 */
function extraerArgumentosLlamada(codigo, posParenAbre) {
  const args = [];
  let profParen = 0;
  let profLlave = 0;
  let profCorchete = 0;
  let comilla = null;
  let inicioArg = posParenAbre + 1;
  for (let i = posParenAbre; i < codigo.length; i++) {
    const c = codigo[i];
    if (comilla) {
      if (c === '\\') { i++; continue; }
      if (c === comilla) comilla = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      comilla = c;
      continue;
    }
    if (c === '(') profParen++;
    else if (c === ')') {
      profParen--;
      if (profParen === 0) {
        const seg = codigo.slice(inicioArg, i).trim();
        if (seg.length > 0 || args.length > 0) args.push({ texto: seg, inicio: inicioArg });
        return args;
      }
    } else if (c === '{') profLlave++;
    else if (c === '}') profLlave--;
    else if (c === '[') profCorchete++;
    else if (c === ']') profCorchete--;
    else if (c === ',' && profParen === 1 && profLlave === 0 && profCorchete === 0) {
      args.push({ texto: codigo.slice(inicioArg, i).trim(), inicio: inicioArg });
      inicioArg = i + 1;
    }
  }
  return args;
}

function extraerBloqueRender(codigo) {
  const m = codigo.match(/\brender\s*\([^)]*\)\s*\{/);
  if (!m) return null;
  const inicio = m.index + m[0].length;
  let profundidad = 1;
  for (let i = inicio; i < codigo.length; i++) {
    const ch = codigo[i];
    if (ch === '{') profundidad++;
    else if (ch === '}') {
      profundidad--;
      if (profundidad === 0) return codigo.slice(inicio, i);
    }
  }
  return codigo.slice(inicio);
}

/**
 * Analiza los archivos de `utileria/*.js` (excepto anclasPalabras.js) para detectar
 * qué funciones auxiliares pueblan `capas.medio` y `capas.frente` o usan `crearFXPantalla`.
 */
function analizarHelpersUtileria(carpetaProyecto) {
  const dirUtileria = path.join(carpetaProyecto, 'utileria');
  const helpersFondo = new Set();
  const helpersMedio = new Set();
  const helpersHeroe = new Set();
  const helpersFrente = new Set();
  const helpersFx = new Set();
  const helpersUtileriaCompartida = new Set();
  const archivosUtileria = [];

  if (!fs.existsSync(dirUtileria)) {
    return { helpersFondo, helpersMedio, helpersHeroe, helpersFrente, helpersFx, helpersUtileriaCompartida, archivosUtileria };
  }

  for (const nombre of fs.readdirSync(dirUtileria)) {
    if (!nombre.endsWith('.js') || nombre === 'anclasPalabras.js') continue;
    const abs = path.join(dirUtileria, nombre);
    const txt = fs.readFileSync(abs, 'utf8');
    archivosUtileria.push({ abs, rel: rutaRelativa(abs), txt });

    // Extraer funciones exportadas y comprobar qué capas tocan en su cuerpo
    const rxFn = /export\s+function\s+([A-Za-z0-9_$]+)\s*\([^)]*\)\s*\{/g;
    let m;
    while ((m = rxFn.exec(txt)) !== null) {
      const fnNombre = m[1];
      helpersUtileriaCompartida.add(fnNombre);
      let prof = 1;
      let i = m.index + m[0].length;
      for (; i < txt.length && prof > 0; i++) {
        if (txt[i] === '{') prof++;
        else if (txt[i] === '}') prof--;
      }
      const cuerpo = txt.slice(m.index + m[0].length, i);
      if (/\bcapas\.fondo\b/.test(cuerpo)) helpersFondo.add(fnNombre);
      if (/\bcapas\.medio\b/.test(cuerpo)) helpersMedio.add(fnNombre);
      if (/\bcapas\.heroe\b/.test(cuerpo)) helpersHeroe.add(fnNombre);
      if (/\bcapas\.frente\b/.test(cuerpo)) helpersFrente.add(fnNombre);
      if (/\bcrearFXPantalla\b/.test(cuerpo)) helpersFx.add(fnNombre);
    }
  }

  return { helpersFondo, helpersMedio, helpersHeroe, helpersFrente, helpersFx, helpersUtileriaCompartida, archivosUtileria };
}

/**
 * Huella estructural normalizada del beat para detectar beats copiados/pegados idénticos
 * (cambiando solo ID, número de beat, semilla o cadena de titular).
 */
function huellaEstructuralBeat(limpio) {
  return limpio
    .replace(/\bbeat_\d{2}\b/g, 'beat_NN')
    .replace(/\bbeat\d{2}\b/g, 'beatNN')
    .replace(/\bnumero\s*:\s*\d+/g, 'numero: N')
    .replace(/\bsemilla\s*:\s*\d+/g, 'semilla: N')
    .replace(/(titular\s*:\s*['"])[^'"]*(['"])/g, '$1$2')
    .replace(/(palabraAcento\s*:\s*['"])[^'"]*(['"])/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}

function llamaAlgunHelper(codigo, conjuntoHelpers) {
  for (const h of conjuntoHelpers) {
    if (new RegExp(`\\b${h}\\s*\\(`).test(codigo)) return true;
  }
  return false;
}

function revisarComunesArchivo({ rel, txt, limites, fallos }) {
  const limpio = limpiarComentarios(txt);

  // 1) APIs no deterministas prohibidas
  const apis = limites?.lintBeats?.prohibirApisNoDeterministas || [
    'Math.random',
    'Date.now',
    'performance.now',
    'requestAnimationFrame',
  ];
  for (const api of apis) {
    const rx = new RegExp(`\\b${api.replace('.', '\\.')}\\b`);
    if (rx.test(limpio)) {
      fallos.push({
        regla: 'api_no_determinista',
        archivo: rel,
        mensaje: `Usa API no determinista prohibida "${api}". Reemplaza por funciones puras de t y hash01(semilla).`,
      });
    }
  }

  // 2) CSS transition prohibido
  if (/\.style\.transition\s*=|['"`][^'"`]*\btransition\s*:\s*[^'"`]+['"`]/i.test(limpio)) {
    fallos.push({
      regla: 'css_transition_prohibido',
      archivo: rel,
      mensaje: 'Usa CSS `transition` (no determinista en captura frame a frame). Anima únicamente con `tramo(t, ...)` o funciones puras de `t`.',
    });
  }

  // 3) Emojis Unicode en SVG/HTML
  const matchEmoji = limpio.match(REGEX_EMOJI);
  if (matchEmoji) {
    fallos.push({
      regla: 'emoji_unicode_prohibido',
      archivo: rel,
      mensaje: `Contiene emoji Unicode "${matchEmoji[0]}" (produce cuadros tofu en Chromium de render). Dibuja el icono en SVG limpio.`,
    });
  }

  // 4) Transición X5 prohibida
  if (limites?.lintBeats?.prohibirTransicionX5 !== false) {
    if (/['"]X5['"]/.test(limpio)) {
      fallos.push({
        regla: 'transicion_x5_prohibida',
        archivo: rel,
        mensaje: 'Usa la transición prohibida `X5`. Usa únicamente `X1`, `X2`, `X3`, `X4`, `X6` o `X6_INICIAL`.',
      });
    }
  }
}

export function auditarLintBeats({ proyecto, dirProyecto = null, silencioso = false, json = false } = {}) {
  if (!proyecto && !dirProyecto) throw new Error('Indica --proyecto=<id> para ejecutar lint_beats.');
  const limites = cargarLimitesDuros();
  const carpetaProyecto = dirProyecto
    ? path.resolve(dirProyecto)
    : resolverRutasProyecto(proyecto, RAIZ).carpetaProyecto;
  const etiquetaProyecto = proyecto || path.basename(carpetaProyecto);
  const carpetaBeats = path.join(carpetaProyecto, 'beats');

  // Modo Fábrica declarativo (`escenas.json`): valida esquema a 0 tokens y audita beats custom si existen.
  if (detectarModoDeclarativo(carpetaProyecto)) {
    const escenas = leerEscenasProyecto(carpetaProyecto);
    const guionJson = leerJsonOpcional(path.join(carpetaProyecto, 'guion.json'));
    const relEscenas = rutaRelativa(path.join(carpetaProyecto, 'escenas.json'));
    const fallos = [];
    const avisos = [];

    if (!escenas) {
      fallos.push({
        regla: 'escenas_json_invalido',
        archivo: relEscenas,
        mensaje: 'escenas.json no pudo parsearse como JSON válido.',
      });
    } else {
      const resEsq = validarEscenasJson(escenas, { guionJson, dirProyecto: carpetaProyecto });
      for (const e of resEsq.errores) {
        fallos.push({ regla: e.regla, archivo: relEscenas, beat: e.beat || undefined, mensaje: e.mensaje });
      }
      for (const a of resEsq.avisos) {
        avisos.push({ regla: a.regla, archivo: relEscenas, beat: a.beat || undefined, mensaje: a.mensaje });
      }
    }

    // Si existen archivos en `beats/` para beats `custom`, revisar reglas comunes (determinismo, emojis, X5)
    if (fs.existsSync(carpetaBeats)) {
      const archivosCustom = fs
        .readdirSync(carpetaBeats)
        .filter((f) => /^beat_\d+\.js$/.test(f))
        .sort();
      for (const nombre of archivosCustom) {
        const abs = path.join(carpetaBeats, nombre);
        const txt = fs.readFileSync(abs, 'utf8');
        revisarComunesArchivo({ rel: rutaRelativa(abs), txt, limites, fallos });
      }
    }

    const totalBeats = Array.isArray(escenas?.beats) ? escenas.beats.length : 0;
    const resultado = {
      version: 'lint_beats/1',
      proyecto: etiquetaProyecto,
      modo: 'declarativo',
      beatsRevisados: totalBeats,
      fallos,
      avisos,
      ok: fallos.length === 0,
    };
    if (!silencioso) {
      if (json) {
        console.log(JSON.stringify(resultado, null, 2));
      } else {
        console.log(
          `[lint_beats] ${etiquetaProyecto} (declarativo): ${totalBeats} beat(s) revisado(s) · ` +
            `${fallos.length} fallo(s) · ${avisos.length} aviso(s)`
        );
      }
    }
    return resultado;
  }

  if (!fs.existsSync(carpetaBeats)) {
    return {
      version: 'lint_beats/1',
      proyecto: etiquetaProyecto,
      beatsRevisados: 0,
      fallos: [],
      avisos: [],
      ok: true,
    };
  }

  const tiempos = proyecto ? cargarTiemposProyecto(proyecto, RAIZ) : null;
  const guionJson = leerJsonOpcional(path.join(carpetaProyecto, 'guion.json'));
  const textoVozPorBeat = new Map();
  for (const b of guionJson?.beats || []) {
    if (b?.id && typeof b.texto === 'string') {
      textoVozPorBeat.set(b.id, b.texto);
    }
  }
  const duracionesPorBeat = new Map();
  for (const b of tiempos?.beats || []) {
    if (b?.id && Number.isFinite(Number(b.duracionSeg))) {
      duracionesPorBeat.set(b.id, Number(b.duracionSeg));
    }
  }

  const {
    helpersFondo,
    helpersMedio,
    helpersHeroe,
    helpersFrente,
    helpersFx,
    helpersUtileriaCompartida,
    archivosUtileria,
  } = analizarHelpersUtileria(carpetaProyecto);
  const existeAnclasPalabras = fs.existsSync(path.join(carpetaProyecto, 'utileria', 'anclasPalabras.js'));
  const archivosBeats = fs
    .readdirSync(carpetaBeats)
    .filter((f) => /^beat_\d+\.js$/.test(f))
    .sort()
    .map((f) => path.join(carpetaBeats, f));

  const fallos = [];
  const avisos = [];
  let beatsPapel2D = 0;
  let beatsConFxPantalla = 0;
  const mapaHuellas = new Map();

  // Revisar utilería por reglas comunes (determinismo, emojis, CSS transition, X5)
  for (const u of archivosUtileria) {
    revisarComunesArchivo({ rel: u.rel, txt: u.txt, limites, fallos });
  }

  const xProhibido = limites?.zonasSeguras?.prohibidoShorts?.xMin ?? 674;
  const yProhibido = limites?.zonasSeguras?.prohibidoShorts?.yMin ?? 980;
  const durMinLargo = limites?.lintBeats?.duracionMinBeatLargoSeg ?? 5.0;

  for (const abs of archivosBeats) {
    const rel = rutaRelativa(abs);
    const idBeat = path.basename(abs, '.js');
    const txt = fs.readFileSync(abs, 'utf8');
    const limpio = limpiarComentarios(txt);
    const enmascarado = enmascararComentarios(txt);

    revisarComunesArchivo({ rel, txt, limites, fallos });

    const esPapel2D = /componerBeatPapel2D|componerEscenaCine|@libreria\/papel2d/.test(limpio);
    if (!esPapel2D) continue;
    beatsPapel2D++;

    const esEscenaCine = /\bcomponerEscenaCine\b/.test(limpio);
    const usaFx =
      /\bcrearFXPantalla\b|\bcrearFXGolpeCine\b/.test(limpio) || llamaAlgunHelper(limpio, helpersFx);
    if (usaFx) beatsConFxPantalla++;

    // Aviso anti-See-Say: detectar titulares/bombas Y exceso de sellos/píldoras/medallones/tarjetas en componerEscenaCine
    const textoVoz = textoVozPorBeat.get(idBeat) || '';
    const normalizarTexto = (s) =>
      String(s)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const vozNorm = textoVoz ? normalizarTexto(textoVoz) : '';
    if (vozNorm) {
      const rxLetrero = /\b(?:titular|bomba)\s*:\s*(?:\{[^}]*\btexto\s*:\s*)?['"`]([^'"`]{8,})['"`]/g;
      let ml;
      while ((ml = rxLetrero.exec(enmascarado)) !== null) {
        const letreroNorm = normalizarTexto(ml[1]);
        const palabras = letreroNorm.split(' ').filter(Boolean);
        if (palabras.length >= 3 && vozNorm.includes(letreroNorm)) {
          const linea = lineaDesdeIndice(txt, ml.index);
          avisos.push({
            regla: 'posible_see_say',
            archivo: rel,
            linea,
            beat: idBeat,
            mensaje: `${idBeat} (L${linea}): el letrero "${ml[1]}" repite literalmente lo que dice la voz (síndrome See-Say). Si es un beat narrativo, usa \`componerEscenaCine\` y actúa la acción en pantalla sin rotularla.`,
          });
        }
      }
    }

    if (esEscenaCine) {
      const rxOverlayCine =
        /\b(crear(?:Sello|Etiqueta|Pildora|Medallon|Cartel|Rotulo|Badge|Pegatina|Tarjeta|GloboDialogo)[A-Za-z0-9_]*)\s*\(/g;
      const overlaysEnBeat = [];
      let mo;
      while ((mo = rxOverlayCine.exec(enmascarado)) !== null) {
        const nombreFn = mo[1];
        const linea = lineaDesdeIndice(txt, mo.index);
        const posParen = enmascarado.indexOf('(', mo.index);
        const args = posParen >= 0 ? extraerArgumentosLlamada(enmascarado, posParen) : [];
        const bloqueArgs = args.map((a) => a.texto).join(' ');
        const textosOverlay = [];
        const rxTxtProp = /\b(?:texto|titulo|subtitulo|etiqueta|linea1|linea2)\s*:\s*['"`]([^'"`]+)['"`]/g;
        let mt;
        while ((mt = rxTxtProp.exec(bloqueArgs)) !== null) {
          textosOverlay.push(mt[1]);
        }
        const textoCombinado = textosOverlay.join(' ').trim();
        overlaysEnBeat.push({ nombreFn, linea, textoCombinado });

        if (vozNorm && textoCombinado) {
          const normOv = normalizarTexto(textoCombinado);
          const palabrasOv = normOv.split(' ').filter((w) => w.length >= 3);
          const coincidencias = palabrasOv.filter((w) => new RegExp(`\\b${w}\\b`).test(vozNorm));
          if (
            (palabrasOv.length >= 2 && vozNorm.includes(normOv)) ||
            (palabrasOv.length >= 2 && coincidencias.length >= 2)
          ) {
            avisos.push({
              regla: 'posible_see_say',
              archivo: rel,
              linea,
              beat: idBeat,
              mensaje: `${idBeat} (L${linea}): \`${nombreFn}\` inyecta texto superpuesto "${textoCombinado}" en \`componerEscenaCine\` repitiendo la narración (See-Say). Actúa el concepto visualmente en lugar de rotularlo.`,
            });
          }
        }
      }
      if (overlaysEnBeat.length >= 2) {
        const primero = overlaysEnBeat[0];
        avisos.push({
          regla: 'posible_see_say',
          archivo: rel,
          linea: primero.linea,
          beat: idBeat,
          mensaje: `${idBeat} (L${primero.linea}): exceso de ${overlaysEnBeat.length} sellos/píldoras/medallones/tarjetas superpuestos (${[...new Set(overlaysEnBeat.map((x) => x.nombreFn))].join(', ')}) dentro de \`componerEscenaCine\`. Reduce rótulos y prioriza acción diegética.`,
        });
      }
    }

    // Validación estática obligatoria 1: modo 'holandes' usando `angulo` en lugar de `rot`
    const rxHolandes = /\bmodo\s*:\s*['"]holandes['"]/g;
    let mHol;
    while ((mHol = rxHolandes.exec(enmascarado)) !== null) {
      const obj = extraerObjetoContenedor(enmascarado, mHol.index);
      if (obj) {
        const posAngulo = buscarPropiedadNivelSuperior(obj.texto, 'angulo');
        if (posAngulo !== -1) {
          const linea = lineaDesdeIndice(txt, obj.inicio + posAngulo);
          fallos.push({
            regla: 'camara_holandes_angulo_invalido',
            archivo: rel,
            linea,
            beat: idBeat,
            mensaje: `${idBeat} (L${linea}): \`camara\` con \`modo: 'holandes'\` usa \`angulo\`, pero la llave canónica en \`cine.js\` es \`rot: [gradosIni, gradosFin]\`.`,
          });
        }
      }
    }

    // Validación estática obligatoria 2: modo 'tracking' usando `x` en lugar de `desde` / `hasta`
    const rxTracking = /\bmodo\s*:\s*['"]tracking['"]/g;
    let mTrk;
    while ((mTrk = rxTracking.exec(enmascarado)) !== null) {
      const obj = extraerObjetoContenedor(enmascarado, mTrk.index);
      if (obj) {
        const posX = buscarPropiedadNivelSuperior(obj.texto, 'x');
        if (posX !== -1) {
          const linea = lineaDesdeIndice(txt, obj.inicio + posX);
          fallos.push({
            regla: 'camara_tracking_x_invalido',
            archivo: rel,
            linea,
            beat: idBeat,
            mensaje: `${idBeat} (L${linea}): \`camara\` con \`modo: 'tracking'\` usa \`x\`, pero la API canónica en \`cine.js\` exige \`desde: [x0, y0], hasta: [x1, y1]\`.`,
          });
        }
      }
    }

    // Validación estática obligatoria 3: llamadas a reaccionar(t, 'string') en lugar de objeto de opciones
    const rxReaccionar = /\.reaccionar\s*\(/g;
    let mReac;
    while ((mReac = rxReaccionar.exec(enmascarado)) !== null) {
      const posParen = enmascarado.indexOf('(', mReac.index);
      const args = extraerArgumentosLlamada(enmascarado, posParen);
      if (args.length >= 2) {
        const arg2 = args[1].texto;
        const esStringDirecto = /^['"`]/.test(arg2);
        const esTernarioString = /\?[^:]*['"`][^'"`]*['"`]\s*:\s*['"`]/.test(arg2);
        const esPrimitivoInvalido = /^(?:\d|true\b|false\b|null\b)/.test(arg2);
        if (esStringDirecto || esTernarioString || esPrimitivoInvalido) {
          const linea = lineaDesdeIndice(txt, args[1].inicio);
          fallos.push({
            regla: 'reaccionar_firma_invalida',
            archivo: rel,
            linea,
            beat: idBeat,
            mensaje: `${idBeat} (L${linea}): llamada inválida \`reaccionar(t, ${arg2})\`. Usa la firma canónica \`reaccionar(t, { expresion: '...', tInicio: ... })\`.`,
          });
        }
      }
    }

    // Validación estática obligatoria 4: beats multi-plano con anclasPalabras.js que cortan por proporciones fijas sin tiempoPalabra(...)
    if (esEscenaCine && existeAnclasPalabras) {
      const cortesProporcionales = [
        ...enmascarado.matchAll(/\b(?:desde|hasta)\s*:\s*\([^)]*\)\s*=>\s*[^,\n}]*\bduracion\s*\*\s*0?\.\d+/g),
      ];
      const usaTiempoPalabra = /\btiempoPalabra\s*\(/.test(enmascarado);
      if (cortesProporcionales.length > 0 && !usaTiempoPalabra) {
        const linea = lineaDesdeIndice(txt, cortesProporcionales[0].index);
        fallos.push({
          regla: 'cortes_sin_tiempo_palabra',
          archivo: rel,
          linea,
          beat: idBeat,
          mensaje: `${idBeat} (L${linea}): beat multi-plano con \`anclasPalabras.js\` disponible divide cortes por proporciones fijas (\`duracion * ...\`) sin invocar \`tiempoPalabra(...)\`. Sincroniza los cortes con las palabras clave habladas.`,
        });
      }
    }

    const huella = huellaEstructuralBeat(limpio);
    if (huella.length > 120) {
      if (!mapaHuellas.has(huella)) mapaHuellas.set(huella, []);
      mapaHuellas.get(huella).push(idBeat);
    }

    const cuerpoRender = extraerBloqueRender(limpio) || '';
    const tieneAnimacionPropiaCurvas =
      /\b(?:tramo|mezcla|anticiparSalida|llegadaConPeso|respirarSutil|oscilacion|aplicarEntrada2D)\s*\(|\bMath\.(?:sin|cos)\s*\(|\.[a-zA-Z0-9_$]+\s*\([^)]*\b(?:t|tLocal|progreso)\b/.test(
        cuerpoRender
      );

    // Escena editorial limpia: si puebla capas.heroe (escena/acción física propia) y anima en render,
    // no obligar a fabricar relleno en capas.medio o widgets/partículas artificiales en capas.frente.
    const usaFondo = /\b(?:capas\.fondo|capaFondo)\b/.test(limpio) || llamaAlgunHelper(limpio, helpersFondo);
    const usaHeroe =
      /\bcapas\.heroe\b/.test(limpio) ||
      llamaAlgunHelper(limpio, helpersHeroe) ||
      /\bobjeto\s*\(|<svg\b/i.test(limpio);
    const usaMedio = /\bcapas\.medio\b/.test(limpio) || llamaAlgunHelper(limpio, helpersMedio);
    const usaFrente = /\bcapas\.frente\b/.test(limpio) || llamaAlgunHelper(limpio, helpersFrente);
    const escenaEditorialLimpia = (usaHeroe && tieneAnimacionPropiaCurvas) || esEscenaCine;
    void usaFondo;

    if (limites?.lintBeats?.exigirCapasMedioYFrente !== false && !escenaEditorialLimpia) {
      // No obligar a poblar `capas.frente` (evita incentivar siluetas oscuras desenfocadas artificiales).
      if (!usaHeroe && !usaMedio) {
        fallos.push({
          regla: 'capa_medio_vacia',
          archivo: rel,
          beat: idBeat,
          mensaje: `${idBeat}: no construye contenido visual en \`capas.heroe\` ni en \`capas.medio\`.`,
        });
      }
    }

    // Regla: Beat que depende solo de animar() genérico (función libre, no método .animar()) sin animación propia
    const llamaAnimarGenerico = /(?<![.\w])animar\s*\(/.test(cuerpoRender);
    if (llamaAnimarGenerico) {
      // Quitar llamadas a animar(...) libre para ver si queda animación real propia
      const sinAnimar = cuerpoRender.replace(/(?<![.\w])animar\s*\([^)]*\)\s*;?/g, '').trim();
      const tieneAnimacionPropia =
        /\b(?:tramo|anticiparSalida|llegadaConPeso|respirarSutil|oscilacion|aplicarEntrada2D)\s*\(|\bMath\.(?:sin|cos)\s*\(|\.[a-zA-Z0-9_$]+\s*\([^)]*\b(?:t|tLocal|progreso)\b/.test(
          sinAnimar
        );
      if (!tieneAnimacionPropia) {
        fallos.push({
          regla: 'solo_animar_generico',
          archivo: rel,
          beat: idBeat,
          mensaje: `${idBeat}: depende únicamente de \`animar()\` genérico sin animación propia después de \`tBomba + 0.9 s\` (imagen congelada). Añade 3 fases reales (entrada, transformación en tBomba y vida continua hasta \`duracion\`).`,
        });
      }
    }

    // Regla: tramo() con extremos 0..1 en beats de >= 5 s (confusión t en segundos vs progreso 0..1)
    const durBeat = duracionesPorBeat.get(idBeat) ?? 6.0;
    if (durBeat >= durMinLargo) {
      const extremosTramo = [...cuerpoRender.matchAll(/\btramo\s*\(\s*(?:t|tLocal)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)/g)].map(
        (m) => ({ a: Number(m[1]), b: Number(m[2]) })
      );
      if (extremosTramo.length >= 2) {
        const maxFin = Math.max(...extremosTramo.map((x) => x.b));
        const tieneAlgoPostUno =
          /\btBomba\b|\bduracion\b|\bMath\.(?:sin|cos)\s*\(|\b(?:respirarSutil|oscilacion)\s*\(|\b\.animar\s*\(\s*t\b/.test(
            cuerpoRender
          );
        if (maxFin <= 1.0 && !tieneAlgoPostUno) {
          fallos.push({
            regla: 'tramo_escala_0_1_en_beat_largo',
            archivo: rel,
            beat: idBeat,
            mensaje: `${idBeat} (${durBeat.toFixed(1)} s): todos los \`tramo(t, a, b)\` terminan en <= ${maxFin} s. En \`render(o, t, ctx)\`, \`t\` está en SEGUNDOS (0..${durBeat.toFixed(1)}), no en 0..1.`,
          });
        }
      }
    }

    // Regla: Prohibido repetir/rebobinar la acción narrativa del héroe en bucle (% 1) durante todo el beat
    if (/\b(?:t|tLocal)\b[^;\n]*%\s*1\b/.test(cuerpoRender)) {
      avisos.push({
        regla: 'bucle_repetitivo_en_beat',
        archivo: rel,
        beat: idBeat,
        mensaje: `${idBeat}: usa \`% 1\` sobre el tiempo en \`render()\` (riesgo de repetir/rebobinar la acción principal durante todo el beat). La acción narrativa debe ocurrir UNA sola vez (Fase A → Fase B en tBomba → Fase C consecuencia viva), reservando ciclos solo para partículas o textura de fondo.`,
      });
    }

    // Regla: Contenido fuera de zonas seguras (x > 674 o y > 980) en llamadas explícitas de posicionamiento
    const rxCoords = /(?:poner|animar|etiquetaVertical|crearGrupoPapel)\s*\([^)]*?(?:\bx\s*:\s*(\d+(?:\.\d+)?)|,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?))/g;
    let mc;
    while ((mc = rxCoords.exec(cuerpoRender + '\n' + limpio)) !== null) {
      const bloqueMatch = mc[0];
      const mx = bloqueMatch.match(/\bx\s*:\s*(\d+(?:\.\d+)?)/);
      const my = bloqueMatch.match(/\by\s*:\s*(\d+(?:\.\d+)?)/);
      if (mx && Number(mx[1]) > xProhibido) {
        fallos.push({
          regla: 'fuera_zona_segura_x',
          archivo: rel,
          beat: idBeat,
          mensaje: `${idBeat}: coordenada x=${mx[1]} invade la zona prohibida Shorts (x > ${xProhibido}). Mueve el elemento a x <= ${xProhibido}.`,
        });
      }
      if (my && Number(my[1]) > yProhibido) {
        fallos.push({
          regla: 'fuera_zona_segura_y',
          archivo: rel,
          beat: idBeat,
          mensaje: `${idBeat}: coordenada y=${my[1]} invade la zona prohibida Shorts (y > ${yProhibido}). Mueve el elemento a y <= ${yProhibido}.`,
        });
      }
    }
  }

  // Regla a nivel de proyecto: presencia mínima de crearFXPantalla en proyectos Papel 2D
  if (beatsPapel2D > 0) {
    const minPct = limites?.lintBeats?.minPorcentajeBeatsConFXPantalla ?? 0.25;
    const pctReal = beatsConFxPantalla / beatsPapel2D;
    if (pctReal < minPct) {
      fallos.push({
        regla: 'falta_fx_pantalla',
        archivo: `proyectos/${proyecto}/beats/`,
        mensaje: `Solo ${beatsConFxPantalla}/${beatsPapel2D} beats (${Math.round(pctReal * 100)}%) usan \`crearFXPantalla\` (mínimo obligatorio: ${Math.round(minPct * 100)}%). Importa \`crearFXPantalla\` de \`@libreria/fxPantalla.js\` en los beats clave para flash/lineasImpacto en \`tBomba\`.`,
      });
    }
  }

  // Regla a nivel de proyecto: anti-copiado literal entre beats y anti-monotonía de helpers `crear*`
  for (const grupoIdenticos of mapaHuellas.values()) {
    if (grupoIdenticos.length >= 2) {
      fallos.push({
        regla: 'beats_identicos',
        archivo: `proyectos/${proyecto}/beats/`,
        mensaje: `Beats copiados/pegados idénticos (${grupoIdenticos.join(', ')}). Cada beat debe construir su propia escena o acción física.`,
      });
    }
  }

  if (archivosBeats.length >= 6) {
    const IGNORAR_PROPS = new Set([
      'crearRejillaPuntos', 'crearManchaPapel', 'crearNumeroFantasma',
      'crearFXPantalla', 'crearParticulas', 'crearAnillo', 'crearRayas',
      'crearTitular', 'crearBomba', 'crearSubtitulos', 'crearTexto', 'crearPegatina',
      'crearOdometro', 'crearFlipSolari', 'crearGrupoPapel',
      'crearCapa2D', 'crearGestorEscena', 'crearFondo',
      'crearBeatTinta', 'crearPersonajeTinta', 'crearPropTinta', 'crearCamaraTinta',
      'crearPersonajeCine', 'crearEscenarioCine', 'crearPropEstudio',
      'crearGloboDialogo2D', 'crearTrazoAnimado', 'crearOndaChoque2D',
      'crearDestelloEstrella', 'crearClima2D', 'crearLineasVelocidad2D',
      'crearEscenarioExteriorBanco', 'crearEscenarioSalaBanco',
      'crearLuces',
    ]);
    const esEscenografiaBase = (nombre) =>
      /^crear(?:Escenario|Fondo|Ambiente|Cielo|Interior|Exterior|Calle|Sala|Cocina|Habitacion|Oficina)/.test(nombre);
    const conteoProp = new Map();
    let beatsConSiluetaFrente = 0;
    for (const abs of archivosBeats) {
      const limpio = limpiarComentarios(fs.readFileSync(abs, 'utf8'));
      const usadosEnBeat = new Set();
      const rx = /\b(crear[A-Z][A-Za-z0-9_]*)\s*\(/g;
      let m;
      while ((m = rx.exec(limpio)) !== null) {
        const fn = m[1];
        if (fn === 'crearSiluetaPrimerPlano') {
          usadosEnBeat.add(fn);
          continue;
        }
        // No penalizar utilería compartida del proyecto (`utileria/*.js`) ni escenografía base
        if (IGNORAR_PROPS.has(fn) || helpersUtileriaCompartida.has(fn) || esEscenografiaBase(fn)) continue;
        usadosEnBeat.add(fn);
      }
      if (usadosEnBeat.has('crearSiluetaPrimerPlano')) {
        beatsConSiluetaFrente++;
        usadosEnBeat.delete('crearSiluetaPrimerPlano');
      }
      for (const p of usadosEnBeat) {
        conteoProp.set(p, (conteoProp.get(p) || 0) + 1);
      }
    }
    if (beatsConSiluetaFrente > Math.max(2, Math.floor(archivosBeats.length * 0.35))) {
      avisos.push({
        regla: 'abuso_silueta_primer_plano',
        archivo: `proyectos/${proyecto}/beats/`,
        mensaje: `\`crearSiluetaPrimerPlano\` se usa en ${beatsConSiluetaFrente}/${archivosBeats.length} beats. \`capas.frente\` ya no es obligatoria; evita añadir manchas oscuras desenfocadas artificiales si no aportan un plano OTS real.`,
      });
    }
    const maxPermitido = Math.max(3, Math.floor(archivosBeats.length * 0.45));
    for (const [prop, veces] of conteoProp.entries()) {
      if (veces > maxPermitido) {
        fallos.push({
          regla: 'monotonia_hero_prop',
          archivo: `proyectos/${proyecto}/beats/`,
          mensaje: `El prop genérico "${prop}" se repite en ${veces}/${archivosBeats.length} beats (máximo ${maxPermitido}). Cada beat o escena debe usar metáforas visuales dinámicas que representen lo que dice la narración.`,
        });
      }
    }
  }

  // Deduplicar fallos y avisos idénticos
  const vistos = new Set();
  const fallosUnicos = fallos.filter((f) => {
    const k = `${f.regla}|${f.archivo}|${f.linea || ''}|${f.mensaje}`;
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
  const vistosAvisos = new Set();
  const avisosUnicos = avisos.filter((a) => {
    const k = `${a.regla}|${a.archivo}|${a.linea || ''}|${a.mensaje}`;
    if (vistosAvisos.has(k)) return false;
    vistosAvisos.add(k);
    return true;
  });

  const resultado = {
    version: 'lint_beats/1',
    proyecto,
    beatsRevisados: archivosBeats.length,
    beatsPapel2D,
    beatsConFxPantalla,
    fallos: fallosUnicos,
    avisos: avisosUnicos,
    ok: fallosUnicos.length === 0,
  };

  if (json) {
    console.log(JSON.stringify(resultado, null, 2));
  } else if (!silencioso) {
    console.log(
      `[lint_beats] ${proyecto}: ${archivosBeats.length} beat(s) revisado(s) · ` +
        `crearFXPantalla: ${beatsConFxPantalla}/${beatsPapel2D} · ${fallosUnicos.length} error(es) duro(s) · ${avisosUnicos.length} aviso(s)`
    );
    for (const f of fallosUnicos.slice(0, 30)) {
      const loc = f.linea ? `${f.archivo}:${f.linea}` : f.archivo;
      console.log(`  ✗ [${f.regla}] ${loc}: ${f.mensaje}`);
    }
    if (fallosUnicos.length > 30) {
      console.log(`  … y ${fallosUnicos.length - 30} error(es) más.`);
    }
    for (const a of avisosUnicos.slice(0, 20)) {
      const loc = a.linea ? `${a.archivo}:${a.linea}` : a.archivo;
      console.log(`  ⚠ [${a.regla}] ${loc}: ${a.mensaje}`);
    }
    if (avisosUnicos.length > 20) {
      console.log(`  … y ${avisosUnicos.length - 20} aviso(s) más.`);
    }
  }

  return resultado;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  let proyecto = null;
  let json = false;
  for (const a of args) {
    if (a.startsWith('--proyecto=')) proyecto = a.slice('--proyecto='.length).trim();
    if (a === '--json') json = true;
  }
  if (!proyecto) {
    console.error('Uso: node scripts/lint_beats.mjs --proyecto=<id> [--json]');
    process.exit(1);
  }
  const res = auditarLintBeats({ proyecto, json });
  if (!res.ok) process.exit(1);
}
