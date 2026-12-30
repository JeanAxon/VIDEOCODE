// Control de historia del modo directo, sin tokens ni navegador: proyectos/<id>/historia.json contra la voz y el guion.
import path from 'node:path';
import fs from 'node:fs';
import { RAIZ_REPO as RAIZ, leerJsonOpcional } from './nucleo_proyectos.mjs';
import { leerCatalogo, sinTildes } from './directo_catalogo.mjs';
import { leerGuion, leerSinonimos } from './directo_inventario.mjs';
import { leerPausas } from './pausas_voz.mjs';
import { controlar } from '../.agents/skills/vc-directo/base/web/historia.js';

/** La voz como la ve la página: { dur, lines: [{ words: [[palabra, desde, hasta]] }] }. null si aún no se ha grabado. */
export function leerVoz(id, raiz = RAIZ) {
  const tiempos = leerJsonOpcional(path.join(raiz, 'salida', id, 'audio_tiempos.json'));
  const ruta = path.join(raiz, 'proyectos', id, 'utileria', 'anclasPalabras.js');
  const m = fs.existsSync(ruta) && fs.readFileSync(ruta, 'utf8').match(/export const ANCLAS\s*=\s*(\{[\s\S]*?\n\})\s*;/);
  if (!tiempos || !m) return null;
  const anclas = JSON.parse(m[1]);
  return { dur: tiempos.beats.at(-1).finSeg, lines: tiempos.beats.map((b) => ({ id: b.id, words: anclas[b.id].palabras.map((p) => [p.txt, b.inicioSeg + p.t0, b.inicioSeg + p.t1]) })) };
}
/** Una voz de mentira con el ritmo medido en siete videos (0,06 s por letra), para comprobar tiempos y palabras antes de grabar. null sin guion. */
export function vozEstimada(id, raiz = RAIZ) {
  const partes = leerJsonOpcional(path.join(raiz, 'proyectos', id, 'directo.json'))?.partes; if (!Array.isArray(partes) || !partes.length || partes.some((p) => typeof p?.texto !== 'string')) return null;
  let t = 0; const lines = partes.map((p, i) => { const words = leerPausas(p.texto).texto.split(/\s+/).filter(Boolean).map((w) => { const a = t; t += (w.length + 1) * .057; return [w, a, t - .03]; }); t += p.pausa ?? .15; return { id: `beat_${String(i + 1).padStart(2, '0')}`, words }; });
  return lines.every((l) => l.words.length) ? { dur: t, lines, estimada: true } : null;
}
/** Palabras del guion que nombran algo que se puede ver, como las escribe el guion, sin tildes. */
export function cosasDelGuion(texto, catalogo = leerCatalogo()) {
  const familias = new Set(catalogo.filter((e) => !e.nombre.startsWith('persona ')).map((e) => e.familia));
  const { halla, raras } = leerGuion(texto, leerSinonimos(), familias);
  const base = [...halla.flatMap((h) => h.dicha.split(' ')), ...raras].map((x) => x.replace('@', '')).filter((x) => x.length > 2);
  const palabras = [...new Set((texto.toLowerCase().match(/\p{L}+/gu) || []).map((x) => sinTildes(x)))];
  return palabras.filter((p) => base.some((b) => p === b || p === `${b}s` || p === `${b}es`));
}
/** Imprime los avisos. Devuelve cuántos hay. */
export function pasoHistoria(id) {
  const carpeta = path.join(RAIZ, 'proyectos', id);
  const historia = leerJsonOpcional(path.join(carpeta, 'historia.json'));
  if (!historia) throw new Error(`Falta proyectos/${id}/historia.json: una fila por plano, antes de dibujar`);
  const voz = leerVoz(id) || vozEstimada(id);
  const guion = leerJsonOpcional(path.join(carpeta, 'directo.json'));
  const avisos = controlar(historia, voz, cosasDelGuion((guion?.partes || []).map((p) => p.texto).join(' ')));
  console.log(`[historia] ${historia.planos.length} planos · ${voz?.estimada ? `aún sin voz: unos ${voz.dur.toFixed(0)} s según el guion` : voz ? `voz de ${voz.dur.toFixed(0)} s` : 'aún sin voz: repítelo después para comprobar los tiempos'}`);
  // las palabras sin dueño van en una línea y no frenan: el guion dice «prueba» o «veinte» sin que haya nada que enseñar
  const sueltas = avisos.map((a) => /^voz (\S+).* s · dice «(.+)» y "nombra" no dice/.exec(a)).filter(Boolean), serios = avisos.filter((a) => !/ y "nombra" no dice/.test(a));
  console.log(serios.length ? serios.map((a) => `  ${a}`).join('\n') : '  sin avisos');
  if (sueltas.length) console.log(`  opcional · palabras sin nada en "nombra": ${sueltas.map((m) => `${m[2]} (${m[1].replace(',', '')} s)`).join(', ')}. Añade solo las que sean un objeto de la historia`);
  return serios.length;
}

/** Cuántas órdenes de este proyecto lanzó un chat y entre qué horas trabajó. `textos`: sus registros .jsonl, el principal primero. */
export function ordenesDe(id, textos) {
  const suya = new RegExp(`--proyecto=${id}(?![\\w-])`); let ordenes = 0; let desde = ''; let hasta = '';
  for (const l of textos.flatMap((t) => t.split('\n'))) {
    const hora = l.match(/"timestamp":"([^"]+)"/)?.[1];
    if (hora) { if (!desde || hora < desde) desde = hora; if (hora > hasta) hasta = hora; }
    if (!l.includes('"tool_use"') || !suya.test(l)) continue;
    try { for (const x of JSON.parse(l).message.content) if (x.type === 'tool_use' && x.name === 'Bash' && /directo/.test(x.input.command) && suya.test(x.input.command)) ordenes += 1; } catch { /* línea a medias */ }
  }
  return { ordenes, desde, hasta };
}
