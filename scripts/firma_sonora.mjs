// Firma sonora del canal: el motivo «Salto» en tres versiones, compuesto a la medida de cada video.
//   salto_intriga (dinero y fraudes) · salto_calida (familia e historia) · salto_juguetona (curiosidades y recetas)
// Aprobada por el dueño el 2026-12-26. Los videos nuevos usan el fondo de Stupy Doo; «Misterio» (musica_misterio.mjs) entra por aquí si el dueño la pide.
// «Salto» queda para quien la nombre en su guion. La música sigue al guion por momentos:
//   gancho    → motivo completo
//   duda      → aparece el problema: motivo sin su última nota
//   respuesta → la música calla un instante y el motivo se completa
// Los momentos salen de proyectos/<id>/sonidos.json ("musica": [{ "momento", "beat", "palabra"? }]) o, si no están, del texto.
// Determinista: el mismo guion y los mismos tiempos dan siempre el mismo audio.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { PISTA_MISTERIO, componerMisterio, mapaMisterio } from './musica_misterio.mjs';
import { PISTA_HISTORIA, PISTA_IA, choquesHistoria, componerHistoria, mapaHistoria } from './musica_historia.mjs';
import { RAIZ_REPO, leerJsonOpcional } from './nucleo_proyectos.mjs';

const SR = 48000;
const TAU = Math.PI * 2;
export const PULSOS = { salto_intriga: 0.56, salto_calida: 0.62, salto_juguetona: 0.46 }; // segundos por pulso
export const MOMENTOS = ['gancho', 'duda', 'respuesta'];
/** [nota MIDI, entrada en pulsos, duración en pulsos]: La, Do, Sol y Fa. Sin la cuarta queda en duda. No cambiar: es la marca. */
export const SALTO = [[69, 0, 0.5], [72, 0.5, 0.5], [79, 1, 1], [77, 2, 1.8]];
const NIVEL_RMS_DB = -15.65; // el de fondo_adictivo_v1: con el mismo volumenDb suenan igual de fuerte
const SILENCIO_SEG = 0.46; // hueco antes de cada respuesta
const TRAMO_MIN_SEG = 3.2;

/** Pistas que se componen a la medida del guion en vez de repetirse desde un archivo. */
export const esFirma = (pista) => pista === PISTA_MISTERIO || pista === PISTA_HISTORIA || pista === PISTA_IA || Object.hasOwn(PULSOS, String(pista || ''));
const plano = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const soloLetras = (s) => plano(s).replace(/[^a-z0-9$%]/g, '');

/* ------------------------------------------------------------------ momentos del guion */

const EMPIEZA_DUDA = /^(pero|sin embargo|aunque|el problema|lo malo|hasta que|nadie|casi todos|la mayoria|tampoco|todavia|parece|cuidado)\b/;
const EMPIEZA_RESPUESTA = new RegExp('^(?:(?:entonces|por eso|asi que|la solucion|la clave|el truco|en cambio|mejor|ahora si|desde hoy)\\b'
  + '|(?:camina|cambia|usa|pon|haz|llama|revisa|pide|guarda|deja|protege|busca|evita|anota|espera|toma|corta|suma|mide|mezcla|elige|cuelga|bloquea|cubre|prueba|duerme|come|bebe)(?:se|me|te)?(?:l[oae]s?)?\\b)');
const TRAMO_LARGO_SEG = 18; // sin señales en el texto, a partir de aquí la música busca el siguiente cambio de beat

/** Frases con su segundo absoluto; con anclas usa la palabra exacta y sin ellas reparte por letras. */
function frasesDe(guion, tiempos, anclas) {
  const textos = new Map((guion?.beats || []).map((b) => [b.id, b.texto]));
  const salida = [];
  for (const b of tiempos?.beats || []) {
    const frases = String(textos.get(b.id) || b.texto || '').split(/(?<=[.!?])\s+/).filter(Boolean);
    const palabras = anclas?.[b.id]?.palabras || [];
    const total = frases.join(' ').length || 1, pre = Number(b.pausaPreSeg) || 0, voz = Number(b.duracionVozSeg) || Math.max(0, b.duracionSeg - pre);
    let letras = 0, cuenta = 0;
    frases.forEach((f, i) => {
      const n = f.split(/\s+/).filter(Boolean).length;
      const t = i === 0 && !palabras.length ? pre : palabras[cuenta]?.t0 ?? pre + (voz * letras) / total;
      salida.push({ beat: b.id, texto: plano(f), t: b.inicioSeg + t, primera: i === 0, ultima: i === frases.length - 1 });
      letras += f.length + 1; cuenta += n;
    });
  }
  return salida;
}

/**
 * Tramos de la música: [{ momento, desde, hasta }] sin huecos de más de SILENCIO_SEG.
 * `escritos` manda sobre lo deducido del texto. Un beat o palabra que no existe detiene la mezcla.
 */
export function tramosDeMusica({ guion, tiempos, anclas = null, escritos = null }) {
  const total = Number(tiempos.duracionTotalSeg), beats = tiempos.beats || [];
  let cambios;
  if (Array.isArray(escritos) && escritos.length) {
    cambios = escritos.map((m) => {
      const quien = `${m.momento || '?'} en ${m.beat || '?'}`;
      if (!MOMENTOS.includes(m.momento)) throw new Error(`[firma] sonidos.json · momento no válido (${quien}). Usa: ${MOMENTOS.join(', ')}.`);
      const b = beats.find((x) => x.id === m.beat);
      if (!b) throw new Error(`[firma] sonidos.json · no existe el beat (${quien}).`);
      if (!m.palabra) return { momento: m.momento, t: b.inicioSeg + (Number(b.pausaPreSeg) || 0) };
      const [w, n] = String(m.palabra).split('#');
      const p = (anclas?.[b.id]?.palabras || []).filter((x) => soloLetras(x.txt) === soloLetras(w))[(Number(n) || 1) - 1];
      if (!p) throw new Error(`[firma] sonidos.json · «${m.palabra}» no se dice en ${m.beat} o faltan las anclas de palabras.`);
      return { momento: m.momento, t: b.inicioSeg + p.t0 };
    }).sort((a, b) => a.t - b.t);
  } else {
    const ultimo = beats.at(-1)?.id;
    cambios = [];
    for (const f of frasesDe(guion, tiempos, anclas)) {
      if (f.beat === beats[0]?.id) continue;
      const previo = cambios.at(-1), lleva = f.t - (previo?.t ?? 0);
      if (f.beat === ultimo) { if (previo?.momento !== 'respuesta') cambios.push({ momento: 'respuesta', t: f.t }); break; }
      let momento = EMPIEZA_DUDA.test(f.texto) ? 'duda' : EMPIEZA_RESPUESTA.test(f.texto) ? 'respuesta' : null;
      if (!momento && !previo) momento = 'duda';
      if (!momento && lleva > TRAMO_LARGO_SEG) momento = previo.momento === 'respuesta' ? (f.primera ? 'duda' : null) : f.ultima ? 'respuesta' : null;
      // Un cambio demasiado seguido marea.
      if (momento && momento !== previo?.momento && lleva >= TRAMO_MIN_SEG && total - f.t >= TRAMO_MIN_SEG) cambios.push({ momento, t: f.t });
    }
  }
  const tramos = [{ momento: 'gancho', desde: 0 }];
  for (const c of cambios) {
    const actual = tramos.at(-1);
    if (c.t < 0.3) { actual.momento = c.momento; continue; }
    if (c.momento === actual.momento) continue;
    tramos.push({ momento: c.momento, desde: c.t });
  }
  tramos.forEach((x, i) => {
    const sig = tramos[i + 1];
    x.hasta = !sig ? total : sig.momento === 'respuesta' ? Math.max(x.desde + 0.5, sig.desde - SILENCIO_SEG) : sig.desde;
  });
  return tramos;
}

/** Reúne lo que necesita un proyecto. Devuelve null si su música no es de la firma. */
export async function musicaDelProyecto({ guion, tiempos, dirProyecto, pista = guion?.musica?.pista, voz = null }) {
  if (!esFirma(pista)) return null;
  const rutaAnclas = path.join(dirProyecto, 'utileria', 'anclasPalabras.js');
  const anclas = fs.existsSync(rutaAnclas) ? (await import(`${pathToFileURL(rutaAnclas).href}?v=${fs.statSync(rutaAnclas).mtimeMs}`)).ANCLAS : null;
  // Con musica.json escrito, la música cuenta la historia (síntesis o IA); sin él, «Misterio» queda de reserva.
  const historia = [PISTA_HISTORIA, PISTA_IA, PISTA_MISTERIO].includes(pista) ? leerJsonOpcional(path.join(dirProyecto, 'musica.json')) : null;
  if (historia || pista === PISTA_HISTORIA || pista === PISTA_IA) {
    if (!historia) throw new Error('[historia] Falta proyectos/<id>/musica.json: lo escribe la skill vc-musica.');
    const { efectos } = (await import('./efectos_sonido.mjs')).reunirEfectos({ guion, tiempos, dirProyecto });
    const cacheDir = path.join(RAIZ_REPO, 'salida', path.basename(dirProyecto), 'cache_audio');
    const mapa = mapaHistoria({ historia, tiempos, anclas, voz, efectos, cacheDir, ...(pista === PISTA_IA ? { motorForzado: 'ia' } : {}) });
    return { ...mapa, choques: choquesHistoria({ tramos: mapa.tramos, efectos }) };
  }
  const escritos = leerJsonOpcional(path.join(dirProyecto, 'sonidos.json'))?.musica || null;
  // Cada música lee sus propias líneas: «energia» es de Misterio y «momento», de Salto.
  const momentos = (Array.isArray(escritos) ? escritos : []).filter((m) => !m.energia);
  const energias = (Array.isArray(escritos) ? escritos : []).filter((m) => m.energia);
  if (pista === PISTA_MISTERIO && energias.length) {
    if (momentos.length) throw new Error('[misterio] sonidos.json · cada línea de "musica" necesita su "energia".');
    return mapaMisterio({ tiempos, anclas, escritos: energias, voz });
  }
  const tramos = tramosDeMusica({ guion, tiempos, anclas, escritos: momentos });
  return pista === PISTA_MISTERIO ? mapaMisterio({ tiempos, anclas, momentos: tramos, voz }) : { version: pista, tramos };
}

/* ------------------------------------------------------------------ composición */

const ACORDES = { // [bajo, notas] que se alternan cada compás
  gancho: [[50, [62, 65, 69, 72]], [46, [62, 65, 70, 74]]],
  duda: [[38, [62, 65, 69]], [38, [62, 64, 69]]],
  respuesta: [[41, [65, 69, 72, 76]], [46, [65, 70, 74, 77]]],
};
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

/** Segundos (desde el inicio del tramo) en que entra el motivo: seguido al principio y luego más espaciado, para no cansar. */
function entradasMotivo(tramo, pulso) {
  const largo = tramo.hasta - tramo.desde, ajustar = (s) => Math.round(s / pulso) * pulso, dura = 3 * pulso;
  const base = tramo.momento === 'gancho' ? [0.1, 3.3] : tramo.momento === 'duda' ? [1.75, 4.2] : [0];
  const salida = base.map((s) => (s < 0.2 ? s : ajustar(s)));
  for (let s = (base.at(-1) || 0) + 8; s < largo; s += 8) salida.push(ajustar(s));
  return salida.filter((s) => s + dura <= largo + 0.3);
}

/** Compone `muestras` muestras estéreo a 48 kHz. */
export function componerFirma({ version, tramos, muestras, voz = null, ...mapa }) {
  if (version === PISTA_HISTORIA) return componerHistoria({ ...mapa, tramos, muestras, voz });
  if (version === PISTA_MISTERIO) return componerMisterio({ ...mapa, tramos, muestras, voz });
  if (!esFirma(version)) throw new Error(`[firma] Versión desconocida: ${version}. Usa: ${Object.keys(PULSOS).join(', ')}.`);
  const PULSO = PULSOS[version], intriga = version === 'salto_intriga', calida = version === 'salto_calida';
  const M = muestras, L = new Float32Array(M), R = new Float32Array(M), eco = new Float32Array(M);
  let semilla = 7;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 1073741823.5 - 1; };
  const sonar = (t, dur, vol, pan, sala, f) => {
    if (dur <= 0.02) return;
    const i0 = Math.round(t * SR), n = Math.round(dur * SR), gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
    for (let i = 0; i < n && i0 + i < M; i += 1) {
      const x = i / SR, s = f(x) * vol * Math.min(1, x / 0.003) * Math.min(1, (dur - x) / 0.03);
      L[i0 + i] += s * gl; R[i0 + i] += s * gr; eco[i0 + i] += s * sala;
    }
  };

  /* Instrumentos */
  const marimba = (m, t, vol, cola = 1) => { const w = TAU * hz(m); sonar(t, 1.5 * cola, vol, 0.08, 0.35, (x) => Math.sin(w * x + 0.9 * Math.exp(-x * 16) * Math.sin(w * 3.99 * x)) * Math.exp(-x * 3.6 / cola) + 0.35 * Math.sin(2 * w * x) * Math.exp(-x * 7) + 0.3 * Math.sin(w / 2 * x) * Math.exp(-x * 4)); };
  const campana = (m, t, vol, cola) => { const w = TAU * hz(m); sonar(t, 2 * cola, vol, 0.05, 0.6, (x) => (Math.sin(w * x) + 0.35 * Math.sin(2.76 * w * x) * Math.exp(-x * 6) + 0.4 * Math.sin(w / 2 * x)) * Math.exp(-x * 2.4 / cola)); };
  const piano = (m, t, vol, cola) => { const w = TAU * hz(m); sonar(t, 2.2 * cola, vol, 0, 0.45, (x) => (Math.sin(w * x + 0.55 * Math.exp(-x * 5) * Math.sin(w * x)) + 0.22 * Math.sin(2 * w * x) * Math.exp(-x * 3) + 0.25 * Math.sin(w / 2 * x)) * Math.exp(-x * 1.7 / cola) * Math.min(1, x / 0.012)); };
  const silbido = (m, t, dur, vol) => { const w = TAU * hz(m); sonar(t, dur, vol, 0.15, 0.4, (x) => Math.sin(w * x + 0.25 * Math.sin(TAU * 5.5 * x) * Math.min(1, x / 0.2)) * Math.min(1, x / 0.03) * Math.min(1, (dur - x) / 0.08)); };
  const pizz = (m, t, vol, pan) => { const w = TAU * hz(m); sonar(t, 0.4, vol, pan, 0.25, (x) => (Math.sin(w * x) + 0.45 * Math.sin(2 * w * x) + 0.2 * Math.sin(3 * w * x)) * Math.exp(-x * 13)); };
  const bajo = (m, t, dur, vol) => { const w = TAU * hz(m); sonar(t, dur, vol, 0, 0, (x) => Math.tanh(1.7 * (Math.sin(w * x) + 0.4 * Math.sin(2 * w * x))) * Math.exp(-x * 2.5)); };
  const colchon = (m, t, dur, vol, pan) => { const w = TAU * hz(m); sonar(t, dur, vol, pan, 0.3, (x) => (Math.sin(w * 1.0015 * x) + Math.sin(w * 0.9985 * x) + 0.25 * Math.sin(2 * w * x)) * Math.min(1, x / 0.5) * Math.min(1, (dur - x) / 0.25)); };
  const bombo = (t, vol) => { let f = 0; sonar(t, 0.26, vol, 0, 0, (x) => { f += TAU * (48 + 90 * Math.exp(-x * 38)) / SR; return Math.sin(f) * Math.exp(-x * 15); }); };
  const sacudida = (t, vol) => { let p = 0; sonar(t, 0.07, vol, -0.3, 0.1, (x) => { const r = azar(), s = r - p; p = r; return s * Math.exp(-x * 60); }); };
  const reloj = (t, vol, alto) => { const w = TAU * (alto ? 2100 : 1650); sonar(t, 0.05, vol, 0.35, 0.3, (x) => Math.sin(w * x) * Math.exp(-x * 110)); };
  const madera = (t, vol, alto) => { const w = TAU * (alto ? 1150 : 820); sonar(t, 0.09, vol, 0.3, 0.3, (x) => (Math.sin(w * x) + 0.4 * Math.sin(2.4 * w * x)) * Math.exp(-x * 60)); };
  const chasquido = (t, vol) => { let p = 0; sonar(t, 0.12, vol, 0.2, 0.5, (x) => { const r = azar(), s = r - 0.5 * p; p = r; return s * Math.exp(-x * 45); }); };
  const cantar = (m, t, vol, cola, d) => {
    if (intriga) { campana(m, t, vol * 0.8, cola); pizz(m - 12, t, vol * 0.5, -0.1); }
    else if (calida) piano(m, t, vol, cola);
    else { marimba(m, t, vol, cola * 0.7); silbido(m + 12, t, Math.max(0.16, d * PULSO * 0.8), vol * 0.2); }
  };

  const corch = PULSO / 2, silencios = [];
  tramos.forEach((p, idx) => {
    const duda = p.momento === 'duda', largo = p.hasta - p.desde, acordes = ACORDES[p.momento];
    for (let k = 0; k < Math.floor(largo / corch); k += 1) {
      const t = p.desde + k * corch, [raiz, notas] = acordes[Math.floor(k / 8) % 2], cabe = (d) => Math.min(d, p.hasta - t);
      const lleno = Math.floor(k / 32) % 2 === 0; // en tramos largos el acompañamiento respira cada cuatro compases
      if (intriga) {
        if (k % 2 === 0) reloj(t, (duda ? 0.2 : 0.1) * (lleno ? 1 : 0.5), k % 4 === 0);
        if (k % 4 === 0) { bajo(raiz, t, cabe(0.9), 0.42); bombo(t, duda ? 0.35 : 0.5); }
        if (k % 8 === 1) bombo(t, 0.22); // latido
        if (lleno && k % 4 === 3) pizz(notas[(k >> 2) % 3] - 12, t, duda ? 0.24 : 0.18, -0.35);
        if (!duda && k % 2 === 1) pizz(notas[(k >> 1) % 4], t, 0.09, 0.4);
        if (k % 8 === 0) [raiz, raiz + 7, raiz + 12].forEach((m, j) => colchon(m + 12, t, cabe(8 * corch), 0.07, (j - 1) * 0.6));
      } else if (calida) {
        if (k % 4 === 0) bajo(raiz, t, cabe(1.1), duda ? 0.2 : 0.28);
        if ((!duda && lleno) || k % 2 === 0) pizz(notas[[0, 1, 2, 3, 2, 1, 2, 1][k % 8] % notas.length] - (duda ? 12 : 0), t, duda ? 0.13 : 0.14, k % 2 ? 0.35 : -0.35);
        if (k % 8 === 0) notas.forEach((m, j) => colchon(m - 12, t, cabe(8 * corch + 0.2), duda ? 0.06 : 0.1, j % 2 ? 0.6 : -0.6));
      } else if (duda) { // de puntillas
        if (k % 2 === 0) pizz([raiz + 12, raiz + 15, raiz + 19, raiz + 15][(k >> 1) % 4], t, 0.38, -0.1);
        if (k % 4 === 3) madera(t, 0.2, k % 8 === 7);
      } else {
        if (k % 4 === 0) { bajo(raiz, t, cabe(0.3), 0.4); bombo(t, 0.45); }
        if (k % 4 === 2) { bajo(raiz + 7, t, cabe(0.25), 0.3); if (lleno) chasquido(t, 0.16); }
        if (k % 2 === 1) notas.slice(0, 3).forEach((m, j) => pizz(m, t + j * 0.008, 0.11, 0.3));
        sacudida(t, k % 2 ? 0.1 : 0.05);
        if (k % 8 === 7) madera(t, 0.14, true);
      }
    }
    const antesDeRespuesta = tramos[idx + 1]?.momento === 'respuesta';
    if (antesDeRespuesta) silencios.push([p.hasta, tramos[idx + 1].desde]);
    if (intriga && duda && antesDeRespuesta && largo > 4) { // aire que sube y se corta justo antes de la respuesta
      let lp = 0; const d = 1.8;
      sonar(p.hasta - d, d, 0.3, 0, 0.1, (x) => { const c = 0.03 + 0.2 * (x / d) ** 2; lp += c * (azar() - lp); return lp * (x / d) ** 2; });
    }
    let entradas = entradasMotivo(p, PULSO);
    if (idx === tramos.length - 1 && largo > 6) { // el video termina con el motivo resuelto, antes del fundido
      const cierre = largo - 1.6 - 2 * PULSO;
      entradas = [...entradas.filter((s) => s < cierre - 4 * PULSO), cierre];
    }
    for (const s of entradas) SALTO.slice(0, duda ? 3 : 4).forEach(([m, e, d], j) => {
      const t = p.desde + s + e * PULSO;
      cantar(m, t, 0.5, j === 3 ? 1.5 : 0.8 + d * 0.2, d);
      if (p.momento === 'respuesta' && !intriga) (calida ? piano : marimba)(m + 12, t, 0.12, 1);
    });
  });

  // Sala corta y silencio limpio antes de cada respuesta
  for (const [ms, gl, gr] of [[31, 0.5, 0.3], [47, 0.3, 0.5], [71, 0.35, 0.25], [97, 0.2, 0.3]]) {
    const d = Math.round(ms * SR / 1000), b = new Float32Array(M);
    for (let i = 0; i < M; i += 1) { b[i] = eco[i] + (i >= d ? b[i - d] * 0.6 : 0); if (i >= d) { L[i] += b[i - d] * gl * 0.45; R[i] += b[i - d] * gr * 0.45; } }
  }
  for (const [a, b] of silencios) for (let i = Math.round(a * SR); i < Math.min(M, Math.round(b * SR)); i += 1) { const c = Math.max(0, 1 - (i / SR - a) / 0.12); L[i] *= c; R[i] *= c; }

  // Techo suave y nivel fijo, para que volumenDb signifique lo mismo que en las demás pistas
  const fin = Math.min(M, Math.round(tramos.at(-1).hasta * SR));
  let pico = 1e-9, e = 0;
  for (let i = 0; i < fin; i += 1) pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
  for (let i = 0; i < M; i += 1) { L[i] = Math.tanh(1.6 * L[i] / pico); R[i] = Math.tanh(1.6 * R[i] / pico); if (i < fin) e += L[i] ** 2 + R[i] ** 2; }
  const g = 10 ** (NIVEL_RMS_DB / 20) / Math.sqrt(e / (2 * fin));
  for (let i = 0; i < M; i += 1) { L[i] *= g; R[i] *= g; }
  return { L, R, n: M };
}

/** Pista corta de muestra (los tres momentos), la que usa la mezcla base antes de la mezcla final. */
export const TRAMOS_MUESTRA = [
  { momento: 'gancho', desde: 0, hasta: 8 }, { momento: 'duda', desde: 8, hasta: 17.54 }, { momento: 'respuesta', desde: 18, hasta: 32 },
];
