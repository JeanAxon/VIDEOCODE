// scripts/metricas_publicacion.mjs — Tabla Ret/Eng comparada de vídeos publicados.
//
// Lee salida/<id>/rendimiento.json (lo genera `npm run aprendizajes` desde los CSV
// de "Reportes de rendimiento/") y clasifica heurísticamente cada publicación.
// Las etiquetas son una HEURÍSTICA del canal (regla manual de APRENDIZAJES.md:
// "retención <21% muere en los primeros lotes; compartidos+comentarios deciden el
// Día 2"), no una puerta de limites_duros.json. Sirven para priorizar la revisión
// en vc-aprender, nunca para bloquear una publicación.
//
// También exporta `recolectarFilas` y `clasificar` para `panel_aprendizaje.mjs`.
//
// Uso:
//   node scripts/metricas_publicacion.mjs [--proyecto=<id>] [--json]

import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DIR_SALIDA = 'salida';

/**
 * Recolecta la publicación principal (la de más vistas) de cada proyecto con rendimiento.json.
 * Devuelve filas con vistas, retención y tasas por 1k.
 */
export function recolectarFilas({ solo = null } = {}) {
  if (!existsSync(DIR_SALIDA)) throw new Error('No existe salida/');
  const filas = [];
  for (const entrada of readdirSync(DIR_SALIDA, { withFileTypes: true })) {
    if (!entrada.isDirectory()) continue;
    if (solo && entrada.name !== solo) continue;
    const ruta = path.join(DIR_SALIDA, entrada.name, 'rendimiento.json');
    if (!existsSync(ruta)) continue;
    let datos;
    try { datos = JSON.parse(readFileSync(ruta, 'utf8')); } catch { continue; }
    const pubs = Array.isArray(datos.publicaciones) ? datos.publicaciones : [];
    if (!pubs.length) continue;
    // Publicación principal: la de más vistas (reposteos quedan fuera de esta tabla).
    const principal = [...pubs].sort((a, b) => (b.vistas || 0) - (a.vistas || 0))[0];
    const vistas = Number(principal.vistas) || 0;
    const guardadosPor1k = vistas > 0 ? Number(((Number(principal.guardados) || 0) / vistas) * 1000).toFixed(2) : 0;
    filas.push({
      proyecto: datos.proyecto || entrada.name,
      titulo: String(principal.titulo || '').split('\n')[0].slice(0, 60),
      fecha: principal.fecha || null,
      vistas,
      duracionSeg: principal.duracionSeg ?? null,
      retencionPct: principal.retencionPct ?? null,
      compartidosPor1k: principal.compartidosPor1k ?? null,
      comentariosPor1k: principal.comentariosPor1k ?? null,
      comentarios: principal.comentarios ?? null,
      guardadosPor1k: Number(guardadosPor1k),
    });
  }
  return filas;
}

/** Etiqueta heurística de una fila (no es una puerta). */
export function clasificar(f) {
  const etiquetas = [];
  const ret = Number(f.retencionPct);
  const comp1k = Number(f.compartidosPor1k);
  const com = Number(f.comentarios);
  const guard1k = Number(f.guardadosPor1k);
  if (Number.isFinite(ret) && ret < 21) etiquetas.push('sospecha_gancho(ret<21%)');
  if (Number.isFinite(ret) && ret >= 21 && Number.isFinite(comp1k) && comp1k < 1.2 && com === 0) {
    etiquetas.push('riesgo_mitad_dia2(ret sin engagement)');
  }
  if (Number.isFinite(guard1k) && Number.isFinite(comp1k) && guard1k >= 2 && comp1k < 1.2) {
    etiquetas.push('cierre_se_guarda_no_se_comparte');
  }
  if (!etiquetas.length) etiquetas.push('sin_patron_claro');
  return etiquetas;
}

function ejecutarCLI() {
  const ARGV = Object.fromEntries(
    process.argv.slice(2).map((a) => {
      const i = a.indexOf('=');
      return i >= 0 ? [a.slice(0, i), a.slice(i + 1)] : [a, true];
    })
  );
  const SOLO = ARGV['--proyecto'] || null;
  const SALIDA_JSON = Boolean(ARGV['--json']);

  const filas = recolectarFilas({ solo: SOLO });

  if (!filas.length) {
    console.error(SOLO
      ? `Sin salida/${SOLO}/rendimiento.json. Corre primero: npm run aprendizajes`
      : 'Sin ningún salida/<id>/rendimiento.json. Corre primero: npm run aprendizajes');
    process.exit(1);
  }

  // Cadencia: más de una publicación principal el mismo día (fecha = primer token).
  const porFecha = new Map();
  for (const f of filas) {
    if (!f.fecha) continue;
    const dia = String(f.fecha).split(' ')[0];
    porFecha.set(dia, [...(porFecha.get(dia) || []), f.proyecto]);
  }
  const diasConLote = [...porFecha.entries()].filter(([, ps]) => ps.length > 1);

  const ordenadas = filas
    .map((f) => ({ ...f, etiquetas: clasificar(f) }))
    .sort((a, b) => b.vistas - a.vistas);

  if (SALIDA_JSON) {
    console.log(JSON.stringify({ heuristica: 'APRENDIZAJES.md manual (Ret<21% filtra; <1.2 comp/1k y 0 comentarios arriesga Día 2); no es puerta de limites_duros', diasConLote: diasConLote.map(([dia, proyectos]) => ({ dia, proyectos })), filas: ordenadas }, null, 2));
  } else {
    console.log(`[metricas_publicacion] ${ordenadas.length} publicación(es) principal(es) con rendimiento.json`);
    for (const f of ordenadas) {
      console.log(`\n${f.proyecto} — "${f.titulo}"`);
      console.log(`  vistas=${f.vistas} ret=${f.retencionPct ?? 's/d'}% comp/1k=${f.compartidosPor1k ?? 's/d'} com/1k=${f.comentariosPor1k ?? 's/d'} (n=${f.comentarios ?? 's/d'}) guard/1k=${f.guardadosPor1k}`);
      console.log(`  → ${f.etiquetas.join(' · ')}`);
    }
    if (diasConLote.length) {
      console.log('\n⚠ Cadencia: más de un Reel/día en:');
      for (const [dia, ps] of diasConLote) console.log(`  ${dia}: ${ps.join(', ')}`);
    } else {
      console.log('\nCadencia: sin días con más de una publicación principal.');
    }
    console.log('Etiquetas heurísticas (APRENDIZAJES.md): oriéntalas en vc-aprender; no bloquean publicación.');
  }
}

const esInvocacionDirecta =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (esInvocacionDirecta) {
  try {
    ejecutarCLI();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
