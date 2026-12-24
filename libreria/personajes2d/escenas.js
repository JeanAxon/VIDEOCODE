// Une los personajes con el motor (@libreria/personajes2d/escenas.js).
//
// escenas.json sigue siendo la partitura del video (escenas/2 de Laboratorio 2D: actores y acciones por palabra).
// `PLANOS` dice qué beats se dibujan con personajes: { beat_01: [{ en: 'inicio', svg: (t, v) => '…' }, { en: 'falso', svg }] }.
// Cada plano entra con corte seco en su palabra y dura hasta el siguiente. Los beats que no estén en PLANOS los dibuja el
// director de Laboratorio 2D como siempre. Los subtítulos por palabra son los del director en todos los casos.
//
// En `svg(t, v)`: t = segundos desde que entró el plano · v.dur = su duración · v.p = avance 0..1 · v.s('palabra') = segundo
// del plano en que se dice esa palabra (admite 'palabra#2'; negativo si ya se dijo) · v.tBeat = segundo del beat.
import { construirBeatsLaboratorio } from '@libreria/laboratorio2d/index.js';
import { normalizar, NS_SVG } from '@libreria/laboratorio2d/estilo.js';
import { DEFS_ESCENA, K } from './trazos.js';
import { cam } from './tomas.js';

export const VERSION_PERSONAJES2D = 'personajes2d-1.0.0';
const ADELANTO = 0.04; // el corte cae un fotograma antes de la palabra
const PLANO_MIN = 0.4; // s: por debajo no se alcanza a ver
function exigir(c, m) { if (!c) throw new Error(`[personajes2d] ${m}`); }

function segundoDe(anclasBeat, clave, donde) {
  if (clave === 'inicio') return 0;
  const [palabra, vez = '1'] = String(clave).split('#');
  const dichas = (anclasBeat?.palabras || []).filter((p) => normalizar(p.txt) === normalizar(palabra));
  const hallada = dichas[Number(vez) - 1];
  exigir(hallada, `${donde}: "${clave}" no se dice en ese beat. Palabras: ${(anclasBeat?.palabras || []).map((p) => p.txt).join(' ')}`);
  return Number(hallada.t0);
}

/** Ordena los planos de un beat en segundos y comprueba que se puedan ver. */
export function programarPlanos(id, planos, anclasBeat, duracion) {
  exigir(Array.isArray(planos) && planos.length, `${id}: PLANOS.${id} debe ser una lista de planos.`);
  const lista = planos.map((p, i) => {
    exigir(typeof p.svg === 'function', `${id}, plano ${i + 1}: falta svg(t, v).`);
    exigir(p.en, `${id}, plano ${i + 1}: falta "en" (palabra de la voz o "inicio").`);
    return { ...p, ini: i === 0 ? 0 : Math.max(0, segundoDe(anclasBeat, p.en, `${id}, plano ${i + 1}`) - ADELANTO) };
  });
  return lista.map((p, i) => {
    const fin = lista[i + 1]?.ini ?? duracion;
    exigir(fin - p.ini >= PLANO_MIN, `${id}, plano ${i + 1} (en "${p.en}"): dura ${(fin - p.ini).toFixed(2)} s; mínimo ${PLANO_MIN}. Revisa el orden de las palabras o quita un corte.`);
    return { ...p, fin };
  });
}

/** Lámina a cuadro completo entre el mundo del director y sus subtítulos. */
function crearLamina() {
  const raiz = document.getElementById('laboratorio-director');
  const letras = raiz.querySelector('[data-vc-subtitulos]');
  const capa = document.createElement('div');
  capa.setAttribute('data-vc-personajes2d', VERSION_PERSONAJES2D);
  Object.assign(capa.style, { position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px', overflow: 'hidden' });
  capa.innerHTML = `<svg xmlns="${NS_SVG}" viewBox="0 0 720 1280" width="720" height="1280" style="display:block">${DEFS_ESCENA}<rect width="720" height="1280" fill="${K.noche}"/><g data-vc-plano="0"></g><rect x="-10" y="-10" width="740" height="1300" fill="url(#p2Vineta)"/><rect width="720" height="1280" fill="url(#p2Pie)"/></svg>`;
  raiz.insertBefore(capa, letras);
  const mundo = [...raiz.children].filter((c) => c !== capa && c !== letras), cuadro = capa.querySelector('[data-vc-plano]');
  // `visibility` y no `display`: el director mide sus textos aunque no se vean.
  const ver = (personajes) => { capa.style.visibility = personajes ? 'visible' : 'hidden'; for (const c of mundo) c.style.visibility = personajes ? 'hidden' : 'visible'; };
  return {
    pintar(numero, svg) { ver(true); cuadro.setAttribute('data-vc-plano', String(numero)); cuadro.innerHTML = svg; },
    ocultar() { ver(false); cuadro.innerHTML = ''; },
  };
}

/** Cámara en mano muy suave: ningún plano queda clavado. Un plano con `quieta: true` no la lleva. */
const enMano = (svg, t, p) => cam(svg, 1.012 + 0.024 * p, 360, 480, Math.sin(t * 1.1) * 2.2, Math.sin(t * 1.5 + 1) * 1.8, Math.sin(t * 0.7) * 0.12);

/** Beats listos para `crearTimeline`, igual que `construirBeatsLaboratorio` pero con los planos de personajes. */
export function construirBeatsPersonajes(escenas, anclas, PLANOS = {}) {
  const base = construirBeatsLaboratorio(escenas, anclas), ids = base.map((b) => b.id);
  for (const id of Object.keys(PLANOS)) exigir(ids.includes(id), `PLANOS.${id} no está en escenas.json (hay: ${ids.join(', ')}).`);
  let lamina = null;
  return base.map((beat) => {
    const planos = PLANOS[beat.id] && programarPlanos(beat.id, PLANOS[beat.id], anclas?.[beat.id], beat.duracion);
    return {
      ...beat,
      actualizar(ctx, tBeat, progreso) {
        beat.actualizar(ctx, tBeat, progreso);
        lamina = lamina || crearLamina();
        if (!planos) { lamina.ocultar(); return; }
        const i = Math.max(0, planos.findLastIndex((p) => tBeat >= p.ini)), plano = planos[i];
        const t = tBeat - plano.ini, dur = plano.fin - plano.ini, p = Math.min(1, t / dur);
        const svg = plano.svg(t, { dur, p, tBeat, s: (clave) => segundoDe(anclas[beat.id], clave, `${beat.id}, plano ${i + 1}`) - plano.ini });
        exigir(!/NaN|undefined|Infinity/.test(svg), `${beat.id}, plano ${i + 1}: dibujo con números rotos en t=${t.toFixed(2)} s.`);
        lamina.pintar(i + 1, plano.quieta ? svg : enMano(svg, tBeat, p));
      },
    };
  });
}
