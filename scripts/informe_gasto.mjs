// Informe de gasto real de un video hecho con Claude Code (0 tokens). SOLO INFORMA: no limita, no
// avisa a los agentes y nunca detiene un cierre. Lo pidió así el dueño: ahorrar no puede costar calidad.
//
//   npm run gasto -- --proyecto=<id>
//
// Lee los registros locales de Claude Code y reparte por estación con el registro del reparto.
// Deja salida/<id>/gasto_real.json. «Recargado» es contexto que ya se había pagado y caducó durante una espera.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO as RAIZ, leerJsonOpcional, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { leerRegistro } from './guardian_reparto.mjs';

const RECARGA_MIN = 5000;
const CAMPOS = ['entrada', 'escritura5m', 'escritura1h', 'lectura', 'salida'];
const cero = () => Object.fromEntries(CAMPOS.map((c) => [c, 0]));
const suma = (a, b) => Object.fromEntries(CAMPOS.map((c) => [c, a[c] + b[c]]));

/** Consumo de un registro .jsonl. Un mismo mensaje sale en varias líneas: se cuenta una vez. */
export function leerConsumo(texto) {
  const usos = new Map();
  for (const l of texto.split('\n')) {
    if (!l.includes('"usage"')) continue;
    let d;
    try { d = JSON.parse(l); } catch { continue; }
    const u = d.type === 'assistant' && d.message?.usage;
    if (!u || !d.message.id) continue;
    const h = u.cache_creation?.ephemeral_1h_input_tokens || 0;
    const v = { entrada: u.input_tokens || 0, escritura5m: Math.max(0, (u.cache_creation_input_tokens || 0) - h), escritura1h: h, lectura: u.cache_read_input_tokens || 0, salida: u.output_tokens || 0 };
    const a = usos.get(d.message.id);
    usos.set(d.message.id, { modelo: d.message.model, v: a ? Object.fromEntries(CAMPOS.map((c) => [c, Math.max(a.v[c], v[c])])) : v });
  }
  const porModelo = {};
  let previo = 0;
  let recargado = 0;
  let contextoMaximo = 0;
  for (const { modelo, v } of usos.values()) {
    const contexto = v.lectura + v.escritura5m + v.escritura1h;
    if (!contexto) continue;
    const r = Math.min(previo, contexto) - v.lectura;
    if (r > RECARGA_MIN) recargado += r;
    previo = contexto;
    contextoMaximo = Math.max(contextoMaximo, contexto);
    porModelo[modelo] = suma(porModelo[modelo] || cero(), v);
  }
  return { porModelo, recargado, contextoMaximo, llamadas: usos.size };
}

/** USD de API, o null si falta el precio de algún modelo. */
export function costo(porModelo, precios) {
  let usd = 0;
  for (const [modelo, v] of Object.entries(porModelo)) {
    const p = precios[Object.keys(precios).find((k) => modelo.startsWith(k))];
    if (!p) return null;
    for (const c of CAMPOS) usd += (v[c] * p[c]) / 1e6;
  }
  return usd;
}

// El registro del reparto apunta permisos, no lo que hizo cada agente: manda el título del encargo.
const ESTACION_POR_TITULO = [[/publicaci/i, 'publicacion'], [/escena|fotograma|animar|cr[ií]tica visual$/i, 'escenas'], [/direcci|storyboard/i, 'direccion'], [/estilo/i, 'estilo'], [/\bvoz\b|audio/i, 'audio'], [/guion|investiga/i, 'guion']];

const carpetaRegistros = (raiz) => path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects', raiz.replace(/[^a-zA-Z0-9]/g, '-'));

export function informeGasto(id, { raiz = RAIZ, registros = carpetaRegistros(raiz) } = {}) {
  const { agentes } = leerRegistro(id, raiz);
  const precios = leerJsonOpcional(path.join(raiz, 'reglas', 'precios_modelos.json'))?.modelos || {};
  if (!fs.existsSync(registros)) return null;
  const filas = [];
  const avisos = [];
  for (const sesion of fs.readdirSync(registros)) {
    const dir = path.join(registros, sesion, 'subagents');
    if (!fs.existsSync(dir)) continue;
    const todos = fs.readdirSync(dir).filter((f) => /^agent-.+\.jsonl$/.test(f)).map((f) => f.slice(6, -6));
    const mios = todos.filter((a) => agentes[a]);
    if (!mios.length) continue;
    const anotar = (estacion, agente, ruta) => filas.push({ estacion, agente, ...leerConsumo(fs.readFileSync(ruta, 'utf8')) });
    for (const a of mios) anotar(ESTACION_POR_TITULO.find(([x]) => x.test(leerJsonOpcional(path.join(dir, `agent-${a}.meta.json`))?.description || ''))?.[1] || agentes[a].estaciones.join('/'), a, path.join(dir, `agent-${a}.jsonl`));
    const chat = path.join(registros, `${sesion}.jsonl`);
    if (fs.existsSync(chat)) anotar('coordinación', sesion, chat);
    if (mios.length < todos.length) avisos.push(`La sesión ${sesion.slice(0, 8)} tuvo ${todos.length - mios.length} agente(s) que no constan en el reparto de este video: no se suman, y la coordinación puede incluir otro trabajo.`);
  }
  if (!filas.length) return null;
  for (const f of filas) {
    f.tokens = Object.values(f.porModelo).reduce((s, v) => s + CAMPOS.reduce((a, c) => a + v[c], 0), 0);
    f.usd = costo(f.porModelo, precios);
  }
  const usd = filas.some((f) => f.usd === null) ? null : filas.reduce((s, f) => s + f.usd, 0);
  if (usd === null) avisos.push('Hay modelos sin precio en reglas/precios_modelos.json: no se calcula el costo.');
  return { version: 'gasto_real/1', proyecto: id, generado: new Date().toISOString(), tokens: filas.reduce((s, f) => s + f.tokens, 0), recargado: filas.reduce((s, f) => s + f.recargado, 0), usd, filas: filas.sort((a, b) => b.tokens - a.tokens), avisos };
}

export function lineasInforme(r) {
  const mill = (n) => `${(n / 1e6).toFixed(1)} M`;
  const usd = (n) => (n === null ? '' : ` · ~${n.toFixed(1)} USD de API`);
  const grupos = new Map();
  for (const f of r.filas) {
    const g = grupos.get(f.estacion) || { tokens: 0, usd: 0, recargado: 0, max: 0, n: 0 };
    grupos.set(f.estacion, { tokens: g.tokens + f.tokens, usd: g.usd === null || f.usd === null ? null : g.usd + f.usd, recargado: g.recargado + f.recargado, max: Math.max(g.max, f.contextoMaximo), n: g.n + 1 });
  }
  return [
    `${mill(r.tokens)} de tokens${usd(r.usd)} · recargado por esperas ${mill(r.recargado)}`,
    ...[...grupos].sort((a, b) => b[1].tokens - a[1].tokens).map(([e, g]) => `  ${e}: ${mill(g.tokens)}${usd(g.usd)} · ${g.n} sesión(es) · contexto máx. ${Math.round(g.max / 1000)}k · recargado ${mill(g.recargado)}`),
    ...r.avisos.map((a) => `  nota: ${a}`),
  ];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const id = process.argv.find((a) => a.startsWith('--proyecto='))?.slice(11);
  if (!id) { console.error('Uso: npm run gasto -- --proyecto=<id>'); process.exit(1); }
  const r = informeGasto(id);
  if (!r) { console.log(`[gasto] ${id}: no hay registros de Claude Code con agentes de este video.`); process.exit(0); }
  const dir = resolverRutasProyecto(id, RAIZ).carpetaSalida;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'gasto_real.json'), `${JSON.stringify(r, null, 2)}\n`);
  console.log(`[gasto] ${id}: ${lineasInforme(r).join('\n')}`);
}
