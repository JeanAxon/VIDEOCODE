// Quién hace cada paso de un video y quién lo revisa: el dueño (manual) o los agentes y programas (automático).
// Son dos preguntas distintas: un guion puede escribirlo un agente y revisarlo el dueño. Lo que revisa él no pasa controles de
// calidad: lo mira, lo corrige o lo aprueba (npm run revisar), y el paso siguiente espera su visto bueno.
//
// La elección se guarda en proyectos/<id>/.reparto.json y solo la pone el dueño: con la pregunta «Paso · <id> · <paso>: ...»
// (guardian_reparto.mjs) o en la ventana de `npm run paso:elegir`. En un paso manual ningún agente trabaja y sus controles no
// frenan: vale lo que el dueño hizo, vio y aprobó con `npm run manual` (hacer_manual.mjs).
// Solo usa módulos de Node: lo carga el guardián en cada acción.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OPCIONES = { Manual: 'manual', 'Automático': 'auto' };
export const PASOS = {
  guion: { estaciones: ['guion'], pregunta: '¿quién escribe el texto?', manual: 'escribes o pegas tu texto y queda aprobado' },
  imagenes: { estaciones: ['estilo', 'direccion', 'escenas'], pregunta: '¿quién pone las imágenes?', manual: 'pones tus fotos o clips en una carpeta y el programa los monta con la voz y los subtítulos' },
  voz: { estaciones: ['audio'], pregunta: '¿quién pone la voz?', manual: 'pones tu grabación en una carpeta' },
  publicacion: { estaciones: ['publicacion'], pregunta: '¿quién escribe los textos de publicación?', manual: 'los escribes tú' },
};

const leer = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const enProyecto = (id, raiz, ...x) => path.join(raiz, 'proyectos', id, ...x);
/** Qué hace el dueño cuando revisa él, y cómo se le pregunta. */
export const REVISIONES = {
  guion: { pregunta: '¿quién revisa el texto?', manual: 'lees el texto, lo corriges ahí mismo si quieres y lo apruebas' },
  imagenes: { pregunta: '¿quién revisa la imagen?', manual: 'miras los fotogramas antes del render y el video al final' },
  voz: { pregunta: '¿quién revisa la voz?', manual: 'la escuchas y la apruebas, o dices qué parte repetir' },
  publicacion: { pregunta: '¿quién revisa los textos de publicación?', manual: 'los lees, los corriges y los apruebas' },
};
export const registroDe = (id, raiz = RAIZ) => leer(enProyecto(id, raiz, '.reparto.json')) || {};
export const pasoDe = (estacion) => Object.keys(PASOS).find((p) => PASOS[p].estaciones.includes(estacion)) || null;

/** ¿Este paso lo hace el dueño? */
export const esManual = (id, paso, raiz = RAIZ) => Boolean(id) && registroDe(id, raiz).pasos?.[paso]?.quien === 'manual';

/** Quién revisa: su respuesta para ese paso o, si contestó una sola vez por todo el video («revision»), esa. null si no se sabe. */
const quienRevisa = (r, paso) => r.revisiones?.[paso]?.quien || r.pasos?.revision?.quien || null;
/** ¿Lo revisa el dueño? Lo que hace él mismo, también. */
export function revisaDueno(id, paso, raiz = RAIZ) {
  if (!id) return false;
  const r = registroDe(id, raiz);
  return r.pasos?.[paso]?.quien === 'manual' || quienRevisa(r, paso) === 'manual';
}
export const estacionManual = (id, estacion, raiz = RAIZ) => { const p = pasoDe(estacion); return Boolean(p) && esManual(id, p, raiz); };

/** ¿Ya hay trabajo hecho? A un video empezado antes de esta regla no se le pregunta por lo que ya tiene. */
function empezado(id, paso, raiz) {
  const hay = (...f) => f.some((x) => fs.existsSync(x));
  const p = (x) => enProyecto(id, raiz, x);
  const s = (x) => path.join(raiz, 'salida', id, x);
  if (paso === 'guion') return hay(p('guion.json'), p('borrador_guion.md'), p('investigacion.md'));
  if (paso === 'imagenes') return Boolean(registroDe(id, raiz).estilo) || hay(p('estilo.json'), p('storyboard.md'), p('escenas.json'), p('beats'), p('escenas'));
  if (paso === 'voz') return hay(s('audio_tiempos.json'));
  return hay(p('publicacion.md'));
}

/** ¿Falta preguntarle al dueño quién hace este paso? Los videos de pocos mensajes tienen su propio recorrido. */
export function faltaPreguntar(id, paso, raiz = RAIZ) {
  if (!leer(path.join(raiz, 'reglas', 'reparto.json'))?.preguntarPasos || !fs.existsSync(enProyecto(id, raiz))) return false;
  const r = registroDe(id, raiz);
  if (r.modo?.modo === 'chat' || r.pasos?.[paso] || esManual(id, paso, raiz)) return false;
  return !empezado(id, paso, raiz);
}

/** ¿Se sabe quién lo hace, pero no quién lo revisa? */
export function faltaPreguntarRevision(id, paso, raiz = RAIZ) {
  const r = registroDe(id, raiz);
  return r.pasos?.[paso]?.quien === 'auto' && !quienRevisa(r, paso);
}

/** Cómo se pregunta: el texto es el mismo en el guardián, el pizarrón y las skills. */
export const textoPregunta = (id, paso) => `Paso · ${id} · ${paso}: ${PASOS[paso].pregunta}`;
export const textoRevision = (id, paso) => `Revisión · ${id} · ${paso}: ${REVISIONES[paso].pregunta}`;

/** Lee «Paso · id · paso: ...» o «Revisión · id · paso: ...». Devuelve { id, paso, revisa }, { error } o null si la pregunta no es de esto. */
export function leerPreguntaPaso(texto) {
  if (!/^\s*(?:paso|revisi[oó]n)\s*[·:|-]/i.test(texto || '')) return null;
  const m = /^\s*(?:paso|revisi[oó]n)\s*[·:|-]\s*([\w-]+)\s*[·|:-]\s*([\wáéíóú]+)\s*:/i.exec(texto);
  const paso = m?.[2].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return m && PASOS[paso] ? { id: m[1], paso, revisa: /^\s*revisi/i.test(texto) } : { error: `usa el formato "Paso · <id> · <paso>: ..." o "Revisión · <id> · <paso>: ..." con un paso de: ${Object.keys(PASOS).join(', ')}` };
}

/* ------------------------------------------------------------------ controles que no frenan un paso manual */

// Reglas de auditoria_qa.mjs que juzgan cómo está escrito el texto o cómo suena la voz, no si el video funciona.
const REGLAS_QA = {
  guion: ['gancho_palabras', 'una_sola_operacion_mental', 'claridad_lectura_en_frio', 'lectura_en_frio_revisada', 'engagement_rubrica_3_niveles', 'descripcion_publicacion', 'conectores_giro', 'cierre_ritual', 'formula_estructura_gancho', 'formula_cantidad_frases', 'formula_retencion_sin_jerga_inicio', 'formula_retencion_reenganches_arco', 'formula_engagement_disparador_comentarios', 'formula_engagement_cierre_compartible', 'palabras_por_frase', 'palabras_totales', 'duracion_total', 'duracion_gancho', 'ritmo_wpm', 'pausa_maxima', 'pausa_media', 'pausas_largas_revelacion', 'beat_duracion_extrema', 'beat_pausa_excesiva'],
  voz: ['ritmo_wpm', 'duracion_total', 'duracion_gancho', 'pausa_maxima', 'pausa_media', 'pausas_largas_revelacion', 'beat_duracion_extrema', 'beat_pausa_excesiva'],
};
/** Reglas del QA que decide el dueño porque ese paso lo revisa él. */
export const reglasDelDueno = (id, raiz = RAIZ) => new Set(['guion', 'voz'].filter((p) => revisaDueno(id, p, raiz)).flatMap((p) => REGLAS_QA[p]));
/** Lo mismo para pre_vuelo.mjs: los errores técnicos sí se siguen avisando. */
export const REGLAS_PREVUELO_DE_TEXTO = new Set(['lazo_sin_prediccion', 'guion_palabras_fuera_rango', 'guion_duracion_proyectada']);

/** Huella del texto que dice la voz: si cambia, lo aprobado por el dueño ya no vale. */
export function huellaTexto(guion) {
  return crypto.createHash('sha256').update((guion?.beats || []).map((b) => b.texto).join('\n')).digest('hex').slice(0, 24);
}
export const guionDe = (id, raiz = RAIZ) => leer(enProyecto(id, raiz, 'guion.json'));

/** Lo que el dueño aprueba en cada paso. Si cambia, su visto bueno ya no vale. null si todavía no hay nada que revisar. */
export function huellaRevision(id, paso, raiz = RAIZ) {
  if (paso === 'guion') { const g = guionDe(id, raiz); return g?.beats?.length ? huellaTexto(g) : null; }
  if (paso === 'voz') {
    const t = leer(path.join(raiz, 'salida', id, 'audio_tiempos.json'));
    return t?.beats?.length ? huellaTexto({ beats: t.beats.map((b) => ({ texto: `${b.texto}|${b.hash || ''}|${b.duracionVozSeg}` })) }) : null;
  }
  if (paso === 'publicacion') { try { return huellaTexto({ beats: [{ texto: fs.readFileSync(enProyecto(id, raiz, 'publicacion.md'), 'utf8') }] }); } catch { return null; } }
  return null; // la imagen se aprueba dentro de npm run cerrar (revision_dueno.mjs)
}

/** ¿Está hecho y espera el visto bueno del dueño? Lo que hizo él mismo ya lo aprobó al guardarlo. */
export function esperaRevision(id, paso, raiz = RAIZ) {
  if (!revisaDueno(id, paso, raiz) || (esManual(id, paso, raiz) && paso !== 'guion')) return false;
  const h = huellaRevision(id, paso, raiz);
  return Boolean(h) && registroDe(id, raiz).aprobado?.[paso]?.huella !== h;
}
/** En Claude Code el dueño ve y aprueba en el chat: no se le abren ventanas ni programas. En lo demás, ventana. */
export const enChat = () => Boolean(process.env.CLAUDECODE);
/** Lo que se aprueba en el chat, y cómo se pregunta. La respuesta la anota el guardián. */
export const APROBABLES = { guion: '¿apruebas el texto?', voz: '¿apruebas la voz?', fotogramas: '¿se ven bien?', video: '¿apruebas el video terminado?', publicacion: '¿apruebas los textos?' };
export const OPCIONES_APROBAR = ['Aprobar', 'Cambiar algo'];
export const textoAprobar = (id, que) => `Aprobar · ${id} · ${que}: ${APROBABLES[que]}`;
export const comoAprobar = (id, que) => `Pregunta con AskUserQuestion: "${textoAprobar(id, que)}", opciones "${OPCIONES_APROBAR.join('" y "')}"`;
export function leerPreguntaAprobar(texto) {
  const m = /^\s*aprobar\s*·\s*([\w-]+)\s*·\s*(\w+)\s*:/i.exec(texto || '');
  if (!m) return /^\s*aprobar\s*·/i.test(texto || '') ? { error: 'usa el formato "Aprobar · <id> · <qué>: ..."' } : null;
  return APROBABLES[m[2].toLowerCase()] ? { id: m[1], que: m[2].toLowerCase() } : { error: `se aprueba uno de: ${Object.keys(APROBABLES).join(', ')}` };
}
export const ordenRevisar = (id, paso) => `npm run revisar -- --proyecto=${id} --paso=${paso}`;

/** Motivos para no cerrar: falta el visto bueno del dueño, o algo cambió después de que lo diera. */
export function motivosPasos(id, raiz = RAIZ) {
  return ['guion', 'voz'].filter((p) => esperaRevision(id, p, raiz)).map((p) => `${p}: falta que lo apruebe el dueño, o cambió después de que lo aprobara: ${ordenRevisar(id, p)}`);
}
