#!/usr/bin/env node
// Calendario editorial de publicación: máximo 1 publicación/día (config `publicacion.maxPorDia`).
// Evita lotes de 3–4 videos el mismo día. `estado_plan.verificarCompuertasPublicacion` bloquea
// render/mezcla si el calendario supera el máximo por fecha.
//
// Uso:
//   node scripts/calendario_publicacion.mjs --planificar=<id> --fecha=YYYY-MM-DD
//   node scripts/calendario_publicacion.mjs --verificar=<id> --fecha=YYYY-MM-DD
//   node scripts/calendario_publicacion.mjs --listar [--json]
//   Flags: --forzar (registra excepción en salida/_agente/forzados.jsonl y APRENDIZAJES.md)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO, cargarLimitesDuros, registrarUsoForzar } from './limites_duros.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RUTA_CALENDARIO = path.join(RAIZ_REPO, 'salida', '_calendario_publicacion.json');

function parsearArgs(argv) {
  const args = { planificar: null, verificar: null, fecha: null, forzar: false, listar: false, json: false };
  for (const a of argv) {
    if (a === '--forzar') args.forzar = true;
    else if (a === '--listar') args.listar = true;
    else if (a === '--json') args.json = true;
    else if (a.startsWith('--planificar=')) args.planificar = a.slice('--planificar='.length).trim();
    else if (a.startsWith('--verificar=')) args.verificar = a.slice('--verificar='.length).trim();
    else if (a.startsWith('--fecha=')) args.fecha = a.slice('--fecha='.length).trim();
  }
  return args;
}

function fechaHoyLocal() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dia}`;
}

function leerCalendario() {
  if (!fs.existsSync(RUTA_CALENDARIO)) return { version: 'calendario/1', publicaciones: [] };
  try {
    const datos = JSON.parse(fs.readFileSync(RUTA_CALENDARIO, 'utf8'));
    if (datos && Array.isArray(datos.publicaciones)) return datos;
  } catch {
    // Si está corrupto, se regenera.
  }
  return { version: 'calendario/1', publicaciones: [] };
}

function guardarCalendario(cal) {
  fs.mkdirSync(path.dirname(RUTA_CALENDARIO), { recursive: true });
  cal.version = cal.version || 'calendario/1';
  cal.actualizadoEn = new Date().toISOString();
  fs.writeFileSync(RUTA_CALENDARIO, `${JSON.stringify(cal, null, 2)}\n`, 'utf8');
}

function maxPorDia() {
  const lim = cargarLimitesDuros();
  const n = Number(lim?.publicacion?.maxPorDia ?? 1);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

export function verificarFecha({ proyecto, fecha }) {
  const cal = leerCalendario();
  const mismoDia = cal.publicaciones.filter((e) => e && e.fecha === fecha);
  const otros = mismoDia.filter((e) => e.proyecto !== proyecto);
  const max = maxPorDia();
  const yaEsta = mismoDia.some((e) => e.proyecto === proyecto);
  const total = otros.length + (yaEsta ? 1 : 0);
  if (!yaEsta && total >= max) {
    return {
      ok: false,
      fecha,
      max,
      publicaciones: otros.map((e) => e.proyecto),
      motivo: `El ${fecha} ya tiene ${total}/${max} publicación(es): ${otros.map((e) => e.proyecto).join(', ')}. Reprograma a otro día.`,
    };
  }
  return { ok: true, fecha, max, publicaciones: otros.map((e) => e.proyecto) };
}

export function planificarPublicacion({ proyecto, fecha, forzar = false }) {
  const chequeo = verificarFecha({ proyecto, fecha });
  if (!chequeo.ok) {
    if (!forzar) throw new Error(chequeo.motivo);
    registrarUsoForzar({ comando: 'calendario_publicacion', proyecto, motivos: [chequeo.motivo] });
  }
  const cal = leerCalendario();
  const existente = cal.publicaciones.find((e) => e && e.proyecto === proyecto && e.fecha === fecha);
  if (!existente) {
    cal.publicaciones.push({
      proyecto,
      fecha,
      estado: 'planificado',
      creadoEn: new Date().toISOString(),
    });
  }
  guardarCalendario(cal);
  return { ok: true, proyecto, fecha, forzado: !chequeo.ok && forzar, publicacionesEseDia: cal.publicaciones.filter((e) => e.fecha === fecha).map((e) => e.proyecto) };
}

async function main() {
  const args = parsearArgs(process.argv.slice(2));
  if (args.listar) {
    const cal = leerCalendario();
    if (args.json) console.log(JSON.stringify(cal, null, 2));
    else if (!cal.publicaciones.length) console.log('[calendario] Sin publicaciones planificadas.');
    else for (const e of cal.publicaciones) console.log(`${e.fecha}  ${e.proyecto}  ${e.estado || 'planificado'}`);
    return;
  }
  const proyecto = args.planificar || args.verificar;
  if (!proyecto) {
    throw new Error('Indica --planificar=<id>, --verificar=<id> o --listar. Opcional: --fecha=YYYY-MM-DD.');
  }
  const fecha = args.fecha || fechaHoyLocal();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new Error(`Fecha inválida "${fecha}"; usa YYYY-MM-DD.`);
  if (args.verificar) {
    const r = verificarFecha({ proyecto, fecha });
    if (!r.ok) {
      console.error(`[calendario] BLOQUEADO ${proyecto} ${fecha}: ${r.motivo}`);
      process.exit(1);
    }
    console.log(`[calendario] OK ${proyecto} ${fecha} (${r.publicaciones.length}/${r.max} ocupado(s)).`);
    return;
  }
  const r = planificarPublicacion({ proyecto, fecha, forzar: args.forzar });
  console.log(
    `[calendario] ${r.proyecto} planificado para ${r.fecha}${r.forzado ? ' (FORZADO)' : ''}. Ese día: ${r.publicacionesEseDia.join(', ')}`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
