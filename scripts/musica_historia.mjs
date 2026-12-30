// Música que cuenta la historia (skill vc-musica): un agente decide qué debe sentir el público en cada parte y con qué sonido se asocia;
// la voz pone el cuándo, y scripts/musica_historia.py la fabrica. Se escribe en proyectos/<id>/musica.json:
//   { "idea", "pulso": 108, "instrumentos": { "bajo", "arpegio", "acordes", "manto", "comentario", "percusion" },
//     "tramos": [{ "beat", "palabra"?, "siente", "emocion", "fuerza"?, "crece"?, "instrumentos"?, "remate"?, "calla"?, "imagen"?, "tema"? }], "tema"? }
// Con `remate`, la música calla al decirse `palabra` (o antes, desde `calla`) y el remate cae cuando esa palabra termina de sonar.
// Con `imagen` manda lo que se ve: el nombre de un efecto de ese beat o los segundos desde que empieza.
// La nota de casa sale sola del tono de quien habla; "tonica" solo si hay una razón.
// Si el proyecto no tiene musica.json, suena la pista del guion (por defecto, el fondo de Stupy Doo).
import fs from 'node:fs';
import { componerCon, mapaMisterio } from './musica_misterio.mjs';

export const PISTA_HISTORIA = 'historia';
export const PISTA_IA = 'ia';
export const MOTORES = ['sintesis', 'ia'];
/** Más constante que «Misterio»: apenas sube en las pausas, para no tirar de la atención entre frase y frase. */
export const DUCKING_HISTORIA = { duckingVozDb: -6, duckingPausaDb: -2 };
const CAMBIOS_MIN = 9, REMATES_MIN = 5;
const TABLA = JSON.parse(fs.readFileSync(new URL('../reglas/musica_emociones.json', import.meta.url), 'utf8'));
export const EMOCIONES = Object.keys(TABLA.emociones);
export const TEMAS = ['entero', 'roto', 'lento', 'triunfal'];
const NOTAS = { do: 60, 'do#': 61, re: 62, 'mib': 63, mi: 64, fa: 65, 'fa#': 66, sol: 67, lab: 68, la: 69, sib: 70, si: 71 };

/** Comprueba lo escrito y devuelve la lista de fallos, en palabras claras. */
export function revisarHistoria(h) {
  const fallos = [], uno = (de, x, donde) => { if (!de.includes(x)) fallos.push(`${donde}: «${x}» no existe. Usa: ${de.join(', ')}`); };
  const instrumentos = (x, donde) => Object.entries(x || {}).forEach(([papel, i]) => {
    uno(TABLA.papeles, papel, `${donde} · papel`);
    if (i && i !== 'nada') uno(papel === 'percusion' ? TABLA.instrumentos.percusion : TABLA.instrumentos.melodicos, i, `${donde} · ${papel}`);
  });
  if (h.motor) uno(MOTORES, h.motor, 'motor');
  if (h.prompt !== undefined && (typeof h.prompt !== 'string' || !h.prompt.trim())) fallos.push('prompt: debe ser una descripción musical de texto no vacía');
  if (h.tonica) uno(Object.keys(NOTAS), h.tonica, 'tonica');
  if (!(h.pulso >= 56 && h.pulso <= 150)) fallos.push('pulso: un número de 56 (muy lento) a 150 (muy rápido)');
  const usaIaConPrompt = h.motor === 'ia' && typeof h.prompt === 'string' && h.prompt.trim().length > 0;
  if (!usaIaConPrompt && !Object.keys(h.instrumentos || {}).length) fallos.push('instrumentos: falta la paleta del video');
  instrumentos(h.instrumentos, 'instrumentos');
  if (!h.tramos?.length) fallos.push('tramos: falta la historia');
  if (h.tema && !(h.tema.notas?.length >= 3 && h.tema.notas.length <= 6 && h.tema.tiempos?.length === h.tema.notas.length)) fallos.push('tema: de 3 a 6 "notas" y otros tantos "tiempos"');
  if ((h.tramos || []).filter((t) => t.tema).length > 4) fallos.push('tema: cuatro apariciones como mucho; si vuelve más, cansa');
  (h.tramos || []).forEach((t, i) => {
    const donde = `tramo ${i + 1} (${t.beat || 'sin beat'})`;
    uno(EMOCIONES, t.emocion, donde);
    if (!t.siente) fallos.push(`${donde}: falta "siente", lo que debe sentir el público`);
    if (t.remate) { uno(TABLA.remates, t.remate, `${donde} · remate`); if (!t.palabra && t.imagen === undefined) fallos.push(`${donde}: un remate necesita su "palabra" o su "imagen"`); }
    if (t.tema) { uno(TEMAS, t.tema, `${donde} · tema`); if (!h.tema) fallos.push(`${donde}: usa el tema, pero falta "tema" arriba`); }
    if (t.fuerza !== undefined && !(t.fuerza >= 0.3 && t.fuerza <= 1.3)) fallos.push(`${donde}: "fuerza" va de 0.3 a 1.3`);
    instrumentos(t.instrumentos, donde);
  });
  return fallos;
}

/** Pone la historia en segundos con las palabras de la voz. */
export function mapaHistoria({ historia, tiempos, anclas = null, voz = null, efectos = [], cacheDir = null, motorForzado = null }) {
  const efectiva = motorForzado ? { ...historia, motor: motorForzado } : historia;
  const fallos = revisarHistoria(efectiva);
  if (fallos.length) throw new Error(`[historia] musica.json\n- ${fallos.join('\n- ')}`);
  const enImagen = (t) => {
    if (t.imagen === undefined) return undefined;
    const b = tiempos.beats.find((x) => x.id === t.beat);
    if (typeof t.imagen === 'number') return (b?.inicioSeg || 0) + t.imagen;
    const e = efectos.find((x) => x.beatId === t.beat && corto(x.nombre) === corto(t.imagen));
    if (!e) throw new Error(`[historia] musica.json · en ${t.beat} no suena el efecto «${t.imagen}». Usa uno de ese beat o los segundos desde que empieza.`);
    return e.tAbs;
  };
  const minutos = Math.max(0.5, tiempos.beats.reduce((x, b) => Math.max(x, (b.inicioSeg || 0) + (b.duracionSeg || 0)), 0) / 60), remates = efectiva.tramos.filter((t) => t.remate && t.remate !== 'nada').length;
  const topeCambios = Math.ceil(CAMBIOS_MIN * minutos), topeRemates = Math.ceil(REMATES_MIN * minutos);
  if (efectiva.tramos.length > topeCambios || remates > topeRemates) {
    throw new Error(`[historia] musica.json distrae de lo que se dice: ${efectiva.tramos.length} cambios y ${remates} remates en ${minutos.toFixed(1)} min; tope ${topeCambios} y ${topeRemates}. Quédate con los que de verdad cambian lo que se siente.`);
  }
  const escritos = efectiva.tramos.map((t, guia) => ({ energia: t.emocion, beat: t.beat, palabra: t.palabra, calla: t.calla, golpe: Boolean(t.remate), en: enImagen(t), guia }));
  const m = mapaMisterio({ tiempos, anclas, escritos, voz, validas: EMOCIONES, pulsoSeg: 60 / efectiva.pulso, aplazar: true });
  const puestos = new Set(m.tramos.map((t) => t.guia)), perdidos = efectiva.tramos.filter((_, i) => !puestos.has(i)); // nada se pierde en silencio
  if (perdidos.length) console.warn(`[historia] Sin sitio, a menos de 1 s de otro: ${perdidos.map((t) => `${t.emocion} en ${t.beat}`).join(', ')}`);
  const semilla = [...String(tiempos.proyecto || efectiva.idea || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7); // cada video, sus propias variaciones
  const motor = efectiva.motor || 'sintesis';
  return {
    version: PISTA_HISTORIA,
    motor,
    ...(efectiva.prompt ? { prompt: efectiva.prompt } : {}),
    ...(efectiva.modelo_ia ? { modelo_ia: efectiva.modelo_ia } : {}),
    ...(cacheDir ? { cache_dir: cacheDir } : {}),
    total: m.total, final: m.final, ...(efectiva.tonica ? { tonica: NOTAS[efectiva.tonica] } : {}), pulso: efectiva.pulso, semilla, instrumentos: efectiva.instrumentos || {}, ...(efectiva.tema ? { tema: efectiva.tema } : {}), cierre: efectiva.cierre || 'boom',
    tramos: m.tramos.map(({ energia: _e, guia = 0, ...t }) => {
      const { emocion, siente, fuerza, crece, instrumentos, remate, tema, imagen } = efectiva.tramos[guia];
      return { ...t, emocion, siente, ...(fuerza ? { fuerza } : {}), ...(crece ? { crece } : {}), ...(tema ? { tema } : {}), ...(imagen !== undefined ? { imagen } : {}), ...(instrumentos ? { instrumentos } : {}), ...(remate ? { remate } : t.ini === 0 ? { remate: efectiva.arranque || 'boom' } : {}) };
    }),
  };
}

const corto = (n) => String(n || '').split('/').pop().replace(/\.wav$/i, '');
const SUENA_A_MUSICA = /fanfarria|trompeta|redoble|tension_subir|riser|acorde|melodia|musica|triunfo|violin|piano|arpa|gong/;
const FUERTE = /golpe|impacto|explosion|bomba|trueno|martillo|sello|portazo/;

/** Efectos que se estorban con la música: los que hacen su mismo papel y los golpes casi encima de un remate, pero descuadrados. */
export function choquesHistoria({ tramos, efectos }) {
  const avisos = [];
  for (const e of efectos) {
    const n = corto(e.nombre), t = e.tAbs, cual = `${n} (${e.beatId}, ${t.toFixed(1)} s)`;
    const actual = tramos.filter((x) => x.ini <= t + 0.05).at(-1), cerca = tramos.find((x) => x.remate && x.remate !== 'nada' && x.ini > 0 && Math.abs(x.ini - t) < 0.9);
    if (cerca && corto(cerca.imagen) === n) continue; // puesto a propósito: suenan a la vez
    if (SUENA_A_MUSICA.test(n)) avisos.push(`${cual} hace el papel de la música${actual ? `, que ahí suena a ${actual.emocion}` : ''}: quítalo o cámbialo por algo que se vea`);
    else if (FUERTE.test(n) && cerca && Math.abs(cerca.ini - t) > 0.06) avisos.push(`${cual} cae a ${Math.abs(cerca.ini - t).toFixed(2)} s del remate: júntalos con "imagen" o separa uno`);
  }
  return avisos;
}

export const componerHistoria = ({ muestras, voz = null, version: _v, ...mapa }) => componerCon(mapa.motor === 'ia' ? 'musica_ia.py' : 'musica_historia.py', mapa, { muestras, voz });
