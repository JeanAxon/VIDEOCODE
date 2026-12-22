// scripts/asignar_arquetipo.mjs — Etiqueta de arquetipo por proyecto.
//
// El arquetipo es una etiqueta del AUTOR (no se infiere del texto): permite que
// el panel de aprendizaje agrupe rendimiento por tipo de gancho.
// Vocabulario único: ARQUETIPOS de generar_ideas.mjs.
//
// Uso:
//   npm run arquetipo -- --listar
//   npm run arquetipo -- --pendientes
//   npm run arquetipo -- --proyecto=<id> --arquetipo=<id>
//   npm run arquetipo -- --proyecto=<id> --quitar
//
// Flags: [--json]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARQUETIPOS } from './generar_ideas.mjs';

const DIR_SCRIPT = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(DIR_SCRIPT, '..');
const DIR_PROYECTOS = path.join(REPO, 'proyectos');
const DIR_SALIDA = path.join(REPO, 'salida');

const IDS = new Set(ARQUETIPOS.map((a) => a.id));

const ARGV = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const i = a.indexOf('=');
    return i >= 0 ? [a.slice(0, i), a.slice(i + 1)] : [a, true];
  })
);
const SALIDA_JSON = Boolean(ARGV['--json']);

function leerJson(ruta) {
  try {
    return JSON.parse(fs.readFileSync(ruta, 'utf8'));
  } catch {
    return null;
  }
}

/** Valida un id de arquetipo contra el catálogo único. */
export function validarArquetipo(id) {
  const limpio = String(id || '').trim();
  return IDS.has(limpio) ? limpio : null;
}

function rutaProyecto(id) {
  return path.join(DIR_PROYECTOS, id);
}

function rutaManifiesto(id) {
  return path.join(rutaProyecto(id), 'proyecto.json');
}

/** Proyectos con rendimiento publicado y sin arquetipo asignado. */
function listarPendientes() {
  if (!fs.existsSync(DIR_SALIDA)) return [];
  const pendientes = [];
  for (const entrada of fs.readdirSync(DIR_SALIDA, { withFileTypes: true })) {
    if (!entrada.isDirectory() || entrada.name.startsWith('_')) continue;
    const id = entrada.name;
    if (!fs.existsSync(path.join(DIR_SALIDA, id, 'rendimiento.json'))) continue;
    const manifiesto = leerJson(rutaManifiesto(id));
    if (manifiesto?.arquetipo && IDS.has(manifiesto.arquetipo)) continue;
    const guion = leerJson(path.join(rutaProyecto(id), 'guion.json'));
    const hook = String(guion?.beats?.[0]?.texto || '').replace(/\s+/g, ' ').trim();
    pendientes.push({ proyecto: id, arquetipoActual: manifiesto?.arquetipo || null, hook });
  }
  return pendientes.sort((a, b) => a.proyecto.localeCompare(b.proyecto));
}

/** Distribución actual de arquetipos entre los proyectos con manifiesto. */
function listarDistribucion() {
  const conteo = new Map();
  let sinArquetipo = 0;
  let invalidos = 0;
  if (fs.existsSync(DIR_PROYECTOS)) {
    const recorrer = (dir) => {
      for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
        const ruta = path.join(dir, entrada.name);
        if (entrada.isDirectory()) {
          recorrer(ruta);
        } else if (entrada.name === 'proyecto.json') {
          const j = leerJson(ruta);
          const a = j?.arquetipo;
          if (!a) sinArquetipo += 1;
          else if (!IDS.has(a)) invalidos += 1;
          else conteo.set(a, (conteo.get(a) || 0) + 1);
        }
      }
    };
    recorrer(DIR_PROYECTOS);
  }
  const filas = ARQUETIPOS.map((a) => ({ arquetipo: a.id, n: conteo.get(a.id) || 0 }));
  return { filas, sinArquetipo, invalidos };
}

function asignar(proyecto, arquetipo) {
  const ruta = rutaManifiesto(proyecto);
  if (!fs.existsSync(ruta)) throw new Error(`No existe ${path.relative(REPO, ruta)}.`);
  const j = leerJson(ruta);
  if (!j) throw new Error(`No se pudo leer ${path.relative(REPO, ruta)} como JSON.`);
  if (arquetipo === null) delete j.arquetipo;
  else j.arquetipo = arquetipo;
  fs.writeFileSync(ruta, `${JSON.stringify(j, null, 2)}\n`, 'utf8');
  return { proyecto, arquetipo: j.arquetipo ?? null, archivo: path.relative(REPO, ruta) };
}

function ejecutarCLI() {
  const proyecto = typeof ARGV['--proyecto'] === 'string' ? ARGV['--proyecto'].trim() : null;
  const quitar = Boolean(ARGV['--quitar']);
  const listar = Boolean(ARGV['--listar']);
  const pendientes = Boolean(ARGV['--pendientes']);
  const arquetipoRaw = typeof ARGV['--arquetipo'] === 'string' ? ARGV['--arquetipo'] : null;

  if (listar) {
    const dist = listarDistribucion();
    if (SALIDA_JSON) {
      console.log(JSON.stringify(dist, null, 2));
      return;
    }
    console.log('Catálogo de arquetipos (scripts/generar_ideas.mjs):');
    for (const a of ARQUETIPOS) {
      const n = dist.filas.find((f) => f.arquetipo === a.id)?.n || 0;
      console.log(`  ${a.id.padEnd(24)} n=${String(n).padStart(3)}  ${a.tituloReel.replace(/\{tema\}/g, 'tema')}`);
    }
    console.log(`\nSin arquetipo: ${dist.sinArquetipo} · desconocidos: ${dist.invalidos}`);
    return;
  }

  if (pendientes) {
    const lista = listarPendientes();
    if (SALIDA_JSON) {
      console.log(JSON.stringify({ total: lista.length, pendientes: lista }, null, 2));
      return;
    }
    console.log(`[arquetipo] ${lista.length} proyecto(s) publicado(s) sin arquetipo:`);
    for (const p of lista) {
      console.log(`\n  ${p.proyecto}${p.arquetipoActual ? ` (actual inválido: ${p.arquetipoActual})` : ''}`);
      console.log(`    gancho: ${p.hook.slice(0, 120) || 's/d'}`);
    }
    console.log('\nAsigna con: npm run arquetipo -- --proyecto=<id> --arquetipo=<id>');
    return;
  }

  if (!proyecto) {
    console.error('Uso: npm run arquetipo -- --listar | --pendientes | --proyecto=<id> --arquetipo=<id> | --proyecto=<id> --quitar');
    process.exit(1);
  }

  if (quitar) {
    const r = asignar(proyecto, null);
    console.log(`[arquetipo] ${r.proyecto}: etiqueta eliminada (${r.archivo}).`);
    return;
  }

  if (!arquetipoRaw) {
    console.error('Indica --arquetipo=<id> (o --quitar). Consulta el catálogo con --listar.');
    process.exit(1);
  }
  const arquetipo = validarArquetipo(arquetipoRaw);
  if (!arquetipo) {
    console.error(`Arquetipo desconocido: "${arquetipoRaw}". Disponibles: ${[...IDS].join(', ')}.`);
    process.exit(1);
  }
  const r = asignar(proyecto, arquetipo);
  console.log(`[arquetipo] ${r.proyecto} -> ${r.arquetipo} (${r.archivo}).`);
}

const esInvocacionDirecta =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (esInvocacionDirecta) {
  try {
    ejecutarCLI();
  } catch (error) {
    console.error(`[arquetipo] Error: ${error.message}`);
    process.exit(1);
  }
}
