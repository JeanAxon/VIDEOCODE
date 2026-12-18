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
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Rango de emojis Unicode pictográficos (prohibidos en SVG/HTML por cuadros tofu en Chromium)
const REGEX_EMOJI = /[\u{1F300}-\u{1FAFF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

function limpiarComentarios(codigo) {
  return codigo
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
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
  const archivosUtileria = [];

  if (!fs.existsSync(dirUtileria)) {
    return { helpersFondo, helpersMedio, helpersHeroe, helpersFrente, helpersFx, archivosUtileria };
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

  return { helpersFondo, helpersMedio, helpersHeroe, helpersFrente, helpersFx, archivosUtileria };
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

export function auditarLintBeats({ proyecto, silencioso = false, json = false } = {}) {
  if (!proyecto) throw new Error('Indica --proyecto=<id> para ejecutar lint_beats.');
  const limites = cargarLimitesDuros();
  const rutas = resolverRutasProyecto(proyecto, RAIZ);
  const carpetaBeats = path.join(rutas.carpetaProyecto, 'beats');

  if (!fs.existsSync(carpetaBeats)) {
    return {
      version: 'lint_beats/1',
      proyecto,
      beatsRevisados: 0,
      fallos: [],
      avisos: [],
      ok: true,
    };
  }

  const tiempos = cargarTiemposProyecto(proyecto, RAIZ);
  const duracionesPorBeat = new Map();
  for (const b of tiempos?.beats || []) {
    if (b?.id && Number.isFinite(Number(b.duracionSeg))) {
      duracionesPorBeat.set(b.id, Number(b.duracionSeg));
    }
  }

  const { helpersFondo, helpersMedio, helpersHeroe, helpersFrente, helpersFx, archivosUtileria } =
    analizarHelpersUtileria(rutas.carpetaProyecto);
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

    revisarComunesArchivo({ rel, txt, limites, fallos });

    const esPapel2D = /componerBeatPapel2D|@libreria\/papel2d/.test(limpio);
    if (!esPapel2D) continue;
    beatsPapel2D++;

    const usaFx = /\bcrearFXPantalla\b/.test(limpio) || llamaAlgunHelper(limpio, helpersFx);
    if (usaFx) beatsConFxPantalla++;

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
    const escenaEditorialLimpia = usaHeroe && tieneAnimacionPropiaCurvas;
    void usaFondo;

    if (limites?.lintBeats?.exigirCapasMedioYFrente !== false && !escenaEditorialLimpia) {
      if (!usaHeroe && !usaMedio && !usaFrente) {
        fallos.push({
          regla: 'capa_medio_vacia',
          archivo: rel,
          beat: idBeat,
          mensaje: `${idBeat}: no construye contenido visual en \`capas.heroe\` ni en \`capas.medio\`/\`capas.frente\`.`,
        });
      } else {
        if (!usaMedio) {
          fallos.push({
            regla: 'capa_medio_vacia',
            archivo: rel,
            beat: idBeat,
            mensaje: `${idBeat}: \`capas.medio\` está vacía y no hay escena propia animada en \`capas.heroe\`.`,
          });
        }
        if (!usaFrente) {
          fallos.push({
            regla: 'capa_frente_vacia',
            archivo: rel,
            beat: idBeat,
            mensaje: `${idBeat}: \`capas.frente\` está vacía y no hay escena propia animada en \`capas.heroe\`.`,
          });
        }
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
    ]);
    const conteoProp = new Map();
    for (const abs of archivosBeats) {
      const limpio = limpiarComentarios(fs.readFileSync(abs, 'utf8'));
      const usadosEnBeat = new Set();
      const rx = /\b(crear[A-Z][A-Za-z0-9_]*)\s*\(/g;
      let m;
      while ((m = rx.exec(limpio)) !== null) {
        if (!IGNORAR_PROPS.has(m[1])) usadosEnBeat.add(m[1]);
      }
      for (const p of usadosEnBeat) {
        conteoProp.set(p, (conteoProp.get(p) || 0) + 1);
      }
    }
    const maxPermitido = Math.max(3, Math.floor(archivosBeats.length * 0.45));
    for (const [prop, veces] of conteoProp.entries()) {
      if (veces > maxPermitido) {
        fallos.push({
          regla: 'monotonia_hero_prop',
          archivo: `proyectos/${proyecto}/beats/`,
          mensaje: `El prop "${prop}" se repite en ${veces}/${archivosBeats.length} beats (máximo ${maxPermitido}). Cada beat o escena debe usar metáforas visuales dinámicas que representen lo que dice la narración.`,
        });
      }
    }
  }

  // Deduplicar fallos idénticos
  const vistos = new Set();
  const fallosUnicos = fallos.filter((f) => {
    const k = `${f.regla}|${f.archivo}|${f.mensaje}`;
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });

  const resultado = {
    version: 'lint_beats/1',
    proyecto,
    beatsRevisados: archivosBeats.length,
    beatsPapel2D,
    beatsConFxPantalla,
    fallos: fallosUnicos,
    avisos,
    ok: fallosUnicos.length === 0,
  };

  if (json) {
    console.log(JSON.stringify(resultado, null, 2));
  } else if (!silencioso) {
    console.log(
      `[lint_beats] ${proyecto}: ${archivosBeats.length} beat(s) revisado(s) · ` +
        `crearFXPantalla: ${beatsConFxPantalla}/${beatsPapel2D} · ${fallosUnicos.length} error(es) duro(s)`
    );
    for (const f of fallosUnicos.slice(0, 25)) {
      console.log(`  ✗ [${f.regla}] ${f.archivo}: ${f.mensaje}`);
    }
    if (fallosUnicos.length > 25) {
      console.log(`  … y ${fallosUnicos.length - 25} error(es) más.`);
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
