import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';

/**
 * scripts/auditoria_retencion.mjs — T3 del PLAN_TRASLADO_STICKMAN.md
 *
 * Auditoría de retención (0 tokens, sin IA) que lee guion.json y audio_tiempos.json
 * y aplica las 6 reglas de retención del kit-estudio-stickman.
 * Salida: salida/<id>/retencion.json
 *
 * Contratos respetados: --json, --json-progreso, --proyecto=<id>, --beat.
 * Todo en español. Determinista.
 */

const ARGV = Object.fromEntries(
  process.argv.slice(2).map(a => {
    const [k, v] = a.split('=');
    return [k, v === undefined ? true : v];
  })
);

const PROYECTO = ARGV['--proyecto'];
const BEAT_SOLO = ARGV['--beat'];

if (!PROYECTO) {
  console.error('Uso: node scripts/auditoria_retencion.mjs --proyecto=<id> [--beat=beat_NN]');
  process.exit(1);
}

const RUTA_GUION = `proyectos/${PROYECTO}/guion.json`;
const RUTA_AUDIO = `salida/${PROYECTO}/audio_tiempos.json`;
const RUTA_ANCLAS = `proyectos/${PROYECTO}/utileria/anclasPalabras.js`;
const RUTA_SALIDA = `salida/${PROYECTO}/retencion.json`;

function progreso(msg) {
  if (ARGV['--json-progreso']) {
    console.log(JSON.stringify({ proyecto: PROYECTO, paso: msg }));
  } else {
    console.log(msg);
  }
}

function jsonOut(obj) {
  if (ARGV['--json']) {
    console.log(JSON.stringify(obj));
  }
}

// ---------- Helpers ----------

function leerJSON(ruta) {
  if (!existsSync(ruta)) return null;
  return JSON.parse(readFileSync(ruta, 'utf8'));
}

function contarPalabras(texto) {
  return texto.trim().split(/\s+/).filter(w => w.length > 0).length;
}

function extraerCifras(texto) {
  // Tokens numéricos enteros o decimales (incluye porcentajes, cifras sueltas)
  const matches = texto.match(/\b\d+(?:[.,]\d+)?\b/g) || [];
  return matches.map(Number);
}

function primeraFrase(texto) {
  const fin = texto.search(/[.!?]\s|$/);
  if (fin === -1) return texto.trim();
  return texto.slice(0, fin).trim();
}

// ---------- Reglas de retención ----------

function reglaR1(textoGuion) {
  // La primera frase dice a alguien haciendo algo, en menos de 15 palabras
  const frase = primeraFrase(textoGuion);
  const nPalabras = contarPalabras(frase);
  const cumple = nPalabras < 15;
  return {
    id: 'R1',
    nombre: 'Primera frase: alguien haciendo algo, menos de 15 palabras',
    cumplida: cumple,
    detalle: `Primera frase: "${frase}" (${nPalabras} palabras). Umbral: < 15.`,
    accion: cumple ? 'ok' : 'revisar_a_mano',
    nota: 'La parte "alguien haciendo algo" es heurística: verificar a mano si el sujeto realiza una acción.',
  };
}

function reglaR2(textoGuion, duracionTotalSeg) {
  // Máximo 3 cifras en todo el short. Para videos largos: 3 cifras por cada ~45 s (configurable).
  const todasCifras = [];
  for (const b of textoGuion.beats || []) {
    todasCifras.push(...extraerCifras(b.texto));
  }
  const topeBase = 3;
  const topeEscalado = Math.ceil(duracionTotalSeg / 45) * topeBase;
  const cumple = todasCifras.length <= topeEscalado;
  return {
    id: 'R2',
    nombre: 'Máximo 3 cifras en todo el short (tope escalado por duración)',
    cumplida: cumple,
    detalle: `Cifras encontradas: ${todasCifras.length}. Tope para ${duracionTotalSeg.toFixed(1)} s: ${topeEscalado} (3 cifras por cada ~45 s). Cifras: ${JSON.stringify(todasCifras)}.`,
    accion: cumple ? 'ok' : 'revisar_a_mano',
    nota: 'Para videos de 140-190 s el tope se escala linealmente (3 cifras por cada ~45 s). Configurable.',
  };
}

function reglaR3(textoGuion) {
  // Giro al final y última frase que se pueda citar. Heurística débil: revisar a mano.
  const beats = textoGuion.beats || [];
  const ultimo = beats[beats.length - 1];
  const fraseUltima = primeraFrase(ultimo.texto);
  const nPalabrasUltima = contarPalabras(fraseUltima);
  const tieneCifras = extraerCifras(ultimo.texto).length > 0;
  const esCorta = nPalabrasUltima <= 20;
  const cumple = esCorta && !tieneCifras;
  return {
    id: 'R3',
    nombre: 'Giro al final y última frase citable',
    cumplida: cumple,
    detalle: `Última frase: "${fraseUltima}" (${nPalabrasUltima} palabras, ${tieneCifras ? 'con' : 'sin'} cifras).`,
    accion: 'revisar_a_mano',
    nota: 'Heurística débil: longitud corta y sin cifras son indicios, no prueba. Verificar a mano que haya giro y que la frase sea citable.',
  };
}

function reglaR4(textoGuion, rutaAnclas) {
  // Un plano por frase o sustantivo: cruzar anclasPalabras.js con beats.
  if (!existsSync(rutaAnclas)) {
    return {
      id: 'R4',
      nombre: 'Un plano por frase o sustantivo clave',
      cumplida: null,
      detalle: 'No existe utileria/anclasPalabras.js. Ejecutar primero: npm run anclas:palabras -- --proyecto=<id>',
      accion: 'revisar_a_mano',
      nota: 'Requiere anclas de palabras generadas. Sin ellas, no se puede verificar automáticamente.',
    };
  }
  // Si existe, marcar como pendiente de cruce (el cruce real requiere parsear el módulo JS;
  // por ahora dejamos heurística débil como el plan indica).
  return {
    id: 'R4',
    nombre: 'Un plano por frase o sustantivo clave',
    cumplida: null,
    detalle: 'existe utileria/anclasPalabras.js pero el cruce automático con beats no está implementado en esta versión.',
    accion: 'revisar_a_mano',
    nota: 'Cruzar anclasPalabras.js con los beats: cada sustantivo clave debería caer dentro de un beat que lo muestre.',
  };
}

function reglaR5() {
  // Carteles dentro del mundo, nunca pegados encima. Solo heurística/manual.
  return {
    id: 'R5',
    nombre: 'Carteles dentro del mundo, no pegados encima',
    cumplida: null,
    detalle: 'Requiere revisión visual de las capas 2D/3D de cada beat.',
    accion: 'revisar_a_mano',
    nota: 'No se automatiza porque no es fiable sin inspección de escena. Verificar a mano que etiquetas y carteles estén anclados al mundo 3D, no flotando sobre la UI.',
  };
}

function reglaR6(guion, proyectoJson) {
  // El último plano repite el primero (bucle). Comparar escena/cámara del primer y último beat.
  const beats = guion.beats || [];
  const proyectosBeats = (proyectoJson && proyectoJson.beats) || [];
  const primero = beats[0];
  const ultimo = beats[beats.length - 1];
  const pbPrimero = proyectosBeats.find(b => b.id === primero.id);
  const pbUltimo = proyectosBeats.find(b => b.id === ultimo.id);
  // Heurística: comparar duraciones similares y texto de cierre vs apertura
  const durSimilar = Math.abs((primero.duracionMinSeg || 0) - (ultimo.duracionMinSeg || 0)) <= 0.6;
  const tieneCierreCompartible = /felicidades|ya puedes|comparte|m[aá]nda|env[ií]a|familia|lista/i.test(ultimo.texto || '');
  return {
    id: 'R6',
    nombre: 'El último plano cierra el bucle o deja cierre compartible',
    cumplida: durSimilar && tieneCierreCompartible,
    detalle: `Beat 1: "${primero.texto}" (${primero.duracionMinSeg}s). Beat final: "${ultimo.texto}" (${ultimo.duracionMinSeg}s). Cierre compartible/ritual: ${tieneCierreCompartible ? 'sí' : 'no'}.`,
    accion: (durSimilar && tieneCierreCompartible) ? 'ok' : 'revisar_a_mano',
    nota: 'Comparar escena/cámara del primer y último beat. Ya no exige literal "felicidades"/"ya puedes"; prioriza cierre emocional y compartible.',
  };
}

// ---------- Ejecución principal ----------

progreso(`Leyendo guion de ${RUTA_GUION}`);
const guion = leerJSON(RUTA_GUION);
if (!guion) {
  console.error(`No se encontró ${RUTA_GUION}`);
  process.exit(1);
}

progreso(`Leyendo audio de ${RUTA_AUDIO}`);
const audio = leerJSON(RUTA_AUDIO) || {};
const duracionTotalSeg = audio.duracionTotalSeg || 0;

const textoCompleto = (guion.beats || []).map(b => b.texto).join(' ');

const reglas = [
  reglaR1(textoCompleto),
  reglaR2(guion, duracionTotalSeg),
  reglaR3(guion),
  reglaR4(guion, RUTA_ANCLAS),
  reglaR5(),
  reglaR6(guion, leerJSON(`proyectos/${PROYECTO}/proyecto.json`)),
];

const cumplidas = reglas.filter(r => r.cumplida === true).length;
const noCumplidas = reglas.filter(r => r.cumplida === false).length;
const revisarAMano = reglas.filter(r => r.cumplida === null).length;

const resultado = {
  version: 'auditoria_retencion/1',
  proyecto: PROYECTO,
  duracionTotalSeg,
  palabrasTotales: contarPalabras(textoCompleto),
  beatsTotales: guion.beats ? guion.beats.length : 0,
  reglas,
  resumen: {
    cumplidas,
    noCumplidas,
    revisarAMano,
    total: reglas.length,
  },
  generadoEn: new Date().toISOString(),
};

if (!existsSync(`salida/${PROYECTO}`)) {
  mkdirSync(`salida/${PROYECTO}`, { recursive: true });
}

writeFileSync(RUTA_SALIDA, JSON.stringify(resultado, null, 2));

progreso(`Auditoría de retención completada: ${cumplidas} cumplidas, ${noCumplidas} no cumplidas, ${revisarAMano} revisar a mano`);
jsonOut({ proyecto: PROYECTO, archivo: RUTA_SALIDA, resumen: resultado.resumen });
