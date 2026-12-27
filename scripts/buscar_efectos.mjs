// Busca, descarga y prepara efectos de sonido con licencia reutilizable, y los añade al banco (0 tokens).
//   npm run efectos:hay -- caballo pasos agua                                       qué hay ya en el banco, en pocas líneas
//   npm run efectos:fabricar -- --nombre=... --tipo=vapor [--tono=grave] [--forma=sube] [--seg=1]   lo crea sin descargar (fabricar_sonido.mjs)
//   npm run efectos:buscar -- --texto="cash register" [--fuente=todas|freesound|openverse|commons] [--max=8]
//   npm run efectos:traer  -- --id=<ov:...|wc:...> --nombre=caja_registradora --categoria=metal --descripcion="..." [--desde=3 --hasta=5] [--ambiente]
//   npm run efectos:cubrir -- --proyecto=<id>   |   --archivo=<lista.json>     cubre lo que falte de una lista
//   npm run efectos:escuchar                    página para oír todo lo descargado
//   npm run efectos:quitar -- --nombre=<nombre> retira un sonido descargado
//
// Fuentes, en orden: Freesound (si hay FREESOUND_API_KEY en .env.local; clave gratuita y la mejor opción), Openverse
// (sin clave, solo 10 búsquedas al día) y Wikimedia Commons (sin clave). YouTube no se usa: lo libre allí pide créditos
// y suele subirlo quien no es su dueño.
// Lista (`proyectos/<id>/sonidos.json`): { "necesidades": [{ "nombre", "buscar" (en inglés), "categoria", "descripcion",
//   "variantes"?, "maxSeg"?, "ambiente"?, "fuente"?, "fabricar"? }] }. Con «fabricar» y «buscar», primero se busca. `cubrir` solo acepta lo que no pide créditos.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { categoriaDe, fabricar } from './fabricar_sonido.mjs';
import { cargarCatalogoSfx, normalizarNombreSfx } from './limites_duros.mjs';
import { cargarEnvLocal } from './proveedores_voz/registro.mjs';
import { RAIZ_REPO as RAIZ, leerJsonOpcional, resolverRutasProyecto } from './nucleo_proyectos.mjs';

const DIR_SFX = path.join(RAIZ, 'libreria', 'audio', 'sfx');
const BANCO = 'banco_ampliado';
const DIR_BANCO = path.join(DIR_SFX, BANCO);
const RUTA_CATALOGO = path.join(DIR_SFX, 'catalogo_sfx.json');
const DIR_TRABAJO = path.join(RAIZ, 'salida', '_efectos');
const SR = 48000;
const MAX_BYTES = 40 * 1024 * 1024;
const FUENTE_MAX_SEG = 600;
const LICENCIAS_OV = { cc0: 'CC0 1.0', pdm: 'Dominio público' };
/** El canal cobra por sus videos: en el banco solo entra lo que nadie puede reclamar ni pide créditos. */
export const esLibre = (licencia) => /^(CC0|Dominio público|Propio)/.test(licencia || '');

const limpiar = (s, n = 160) => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f|<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

const agotadas = new Set(); // fuentes sin cupo: se saltan hasta la próxima ejecución, sin insistir

function ejecutar(cmd, args, { ms = 90000, binario = false } = {}) {
  return new Promise((ok, mal) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    const partes = [];
    let error = '';
    const reloj = setTimeout(() => p.kill('SIGKILL'), ms);
    p.stdout.on('data', (d) => partes.push(d));
    p.stderr.on('data', (d) => { error = (error + d).slice(-2000); });
    p.on('error', (e) => { clearTimeout(reloj); mal(e); });
    p.on('close', (c) => {
      clearTimeout(reloj);
      const b = Buffer.concat(partes);
      if (c === 0) ok(binario ? b : b.toString('utf8'));
      else mal(new Error(`${cmd} falló: ${limpiar(error, 400) || `código ${c}`}`));
    });
  });
}

/* ------------------------------------------------------------------ búsqueda */

const AGENTE = { 'User-Agent': 'buscador-efectos/1.0' };
async function pedirJson(fuente, url, cabeceras = {}) {
  if (agotadas.has(fuente)) throw new Error('sin cupo por ahora');
  for (let i = 0; ; i += 1) {
    const r = await fetch(url, { headers: { ...AGENTE, ...cabeceras }, signal: AbortSignal.timeout(30000) });
    if (r.ok) return r.json();
    const espera = Number(r.headers.get('retry-after')) || 5;
    if (r.status === 429 && espera <= 60 && i < 2) { await esperar(espera * 1000); continue; }
    if (r.status === 429) { agotadas.add(fuente); throw new Error(`límite de búsquedas agotado${espera > 3600 ? ' por hoy' : ''}`); }
    throw new Error(`respondió ${r.status}`);
  }
}
/** Commons pide consultas de una en una: se encolan con pausa. */
let turnoCommons = Promise.resolve();
function enTurno(tarea) {
  const r = turnoCommons.then(tarea);
  turnoCommons = r.catch(() => {}).then(() => esperar(1200));
  return r;
}
const pedirOpenverse = (url) => pedirJson('openverse', url);

export const fichaOpenverse = (r) => ({
  id: `ov:${r.id}`, fuente: 'openverse', titulo: limpiar(r.title), autor: limpiar(r.creator, 80), licencia: LICENCIAS_OV[r.license] || r.license,
  duracionSeg: r.duration ? r.duration / 1000 : null, pagina: r.foreign_landing_url, descarga: r.url, etiquetas: (r.tags || []).map((t) => limpiar(t.name, 40)),
});

async function buscarOpenverse(texto, max) {
  const q = new URLSearchParams({ q: texto, license: 'cc0,pdm', page_size: String(Math.min(20, max)) });
  const d = await pedirOpenverse(`https://api.openverse.org/v1/audio/?${q}`);
  return (d.results || []).filter((r) => LICENCIAS_OV[r.license] && !r.mature).map(fichaOpenverse);
}

/** Solo CC0 y dominio público. Lo que obliga a nombrar al autor (CC BY) o pone otras condiciones no sirve aquí. */
export function licenciaLibre(texto) {
  const l = String(texto || '').toLowerCase().replace(/[-_/]/g, ' ');
  if (/\b(sa|nc|nd|sharealike|noncommercial|noderivs)\b/.test(l)) return null;
  if (/cc0|cc zero|creative commons 0|publicdomain zero/.test(l)) return 'CC0 1.0';
  if (/public domain|^pd\b/.test(l)) return 'Dominio público';
  return null;
}

async function buscarFreesound(texto, max) {
  const q = new URLSearchParams({ query: texto, page_size: String(max), fields: 'id,name,username,license,duration,previews,url,tags', filter: 'license:"Creative Commons 0"' });
  const d = await pedirJson('freesound', `https://freesound.org/apiv2/search/text/?${q}`, { Authorization: `Token ${process.env.FREESOUND_API_KEY}` });
  return (d.results || []).map((r) => ({
    id: `fs:${r.id}`, fuente: 'freesound', titulo: limpiar(r.name), autor: limpiar(r.username, 80), licencia: licenciaLibre(r.license), duracionSeg: r.duration,
    pagina: r.url, descarga: r.previews?.['preview-hq-mp3'], etiquetas: (r.tags || []).map((e) => limpiar(e, 40)),
  })).filter((c) => c.licencia && c.descarga);
}

export async function pedirCommons(extra) {
  const q = new URLSearchParams({ action: 'query', format: 'json', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiextmetadatafilter: 'LicenseShortName|Artist|ImageDescription', ...extra });
  let d;
  for (let i = 0; i < 3; i += 1) {
    d = await enTurno(() => pedirJson('commons', `https://commons.wikimedia.org/w/api.php?${q}`));
    if (!d.error) break;
    await esperar(4000 * (i + 1)); // «demasiado ocupado» llega como respuesta correcta con un error dentro
  }
  if (d.error) throw new Error(limpiar(d.error.info, 100));
  const sinHtml = (s, n) => limpiar(String(s || '').replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' '), n);
  return Object.values(d.query?.pages || {}).filter((p) => p.imageinfo?.[0]).map((p) => {
    const f = p.imageinfo[0], m = f.extmetadata || {};
    return {
      id: `wc:${p.pageid}`, fuente: 'commons', titulo: limpiar(p.title.replace(/^File:/, '')), autor: sinHtml(m.Artist?.value, 80) || 'desconocido', licencia: licenciaLibre(m.LicenseShortName?.value),
      duracionSeg: f.duration || null, pagina: f.descriptionurl, descarga: f.url, etiquetas: [sinHtml(m.ImageDescription?.value, 200)], bytes: f.size,
    };
  }).filter((c) => c.licencia && !(c.bytes > MAX_BYTES));
}

/** Commons está lleno de palabras pronunciadas (LL-Q..., En-us-...): no son efectos. */
const ES_PRONUNCIACION = /^(LL-Q|[A-Z][a-z]{1,2}([ -][a-z]{2,})?-)|pronunciation|spoken|wikipedia/i;
async function buscarCommons(texto, max) {
  const l = await pedirCommons({ generator: 'search', gsrsearch: `${texto} filetype:audio`, gsrnamespace: '6', gsrlimit: String(max * 2) });
  return l.filter((c) => !ES_PRONUNCIACION.test(c.titulo));
}

const raiz = (p) => p.toLowerCase().replace(/(ing|es|s)$/, '');
/** Sonidos de marcas, series o memes: quien los sube como «libres» no suele ser su dueño. Se descartan siempre. */
export const pareceAjeno = (titulo) => /\b(samsung|iphone|ios|apple|android|nokia|xiaomi|huawei|motorola|whatsapp|messenger|facebook|instagram|tiktok|telegram|discord|skype|windows|playstation|xbox|nintendo|mario|minecraft|roblox|fortnite|netflix|disney|marvel|star wars|lego|memes?|ringtones?|anime|movie|film)\b/i.test(titulo);

/** Orden: que hable de lo pedido, licencia sin crédito, y duración razonable. Lo musical o hablado baja. */
export function puntuar(c, texto, ambiente = false) {
  const pedidas = texto.toLowerCase().split(/\W+/).filter((p) => p.length > 2).map(raiz);
  const enTitulo = new Set(c.titulo.toLowerCase().split(/[^a-z0-9]+/).map(raiz));
  const enEtiquetas = new Set(c.etiquetas.join(' ').toLowerCase().split(/[^a-z0-9]+/).map(raiz));
  let p = 0;
  for (const w of pedidas) p += (enTitulo.has(w) ? 3 : enEtiquetas.has(w) ? 1.5 : -1) / pedidas.length;
  if (/^(CC0|Dominio)/.test(c.licencia)) p += 0.6;
  if (/\b(music|song|remix|loop|beat|melody|trailer|tutorial|podcast|voice|speech|compilation|scream|horror)\b/i.test(c.titulo)) p -= 2;
  const d = c.duracionSeg ?? 0;
  if (ambiente) p += d >= 12 ? 0.8 : -3;
  else p += d > 0 && d <= 12 ? 0.8 : d > 60 ? -1.2 : 0;
  return p;
}

const FUENTES = { freesound: buscarFreesound, openverse: buscarOpenverse, commons: buscarCommons };
const fuentesActivas = () => Object.keys(FUENTES).filter((f) => (f !== 'freesound' || process.env.FREESOUND_API_KEY) && !agotadas.has(f));

export async function buscar(texto, { fuente = 'todas', max = 8, ambiente = false } = {}) {
  const avisos = [];
  const elegidas = fuente === 'todas' ? fuentesActivas() : [fuente];
  const listas = await Promise.all(elegidas.map((f) => {
    if (!FUENTES[f]) throw new Error(`Fuente desconocida: ${limpiar(f, 30)}`);
    return FUENTES[f](texto, Math.max(max, 12)).catch((e) => { avisos.push(`${f}: ${e.message}`); return []; });
  }));
  const lista = listas.flat().filter((c) => !pareceAjeno(c.titulo)).map((c) => ({ ...c, puntos: puntuar(c, texto, ambiente) })).sort((a, b) => b.puntos - a.puntos);
  return { lista: lista.slice(0, max), avisos };
}

/* ------------------------------------------------------------------ descarga y preparación */

async function descargar(ficha, dir) {
  if (!/^https:\/\//.test(ficha.descarga || '')) throw new Error('enlace de descarga no seguro');
  const r = await fetch(ficha.descarga, { headers: AGENTE, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`descarga rechazada (${r.status})`);
  if (Number(r.headers.get('content-length')) > MAX_BYTES) throw new Error('archivo demasiado grande');
  const b = Buffer.from(await r.arrayBuffer());
  if (b.length > MAX_BYTES) throw new Error('archivo demasiado grande');
  const ruta = path.join(dir, 'crudo.bin');
  fs.writeFileSync(ruta, b);
  return { ruta, ficha };
}

async function decodificar(ruta, desde, hasta) {
  const corte = desde != null ? ['-ss', String(desde)] : [];
  if (hasta != null) corte.push('-t', String(hasta - (desde || 0)));
  const b = await ejecutar('ffmpeg', ['-v', 'error', '-protocol_whitelist', 'file,pipe', ...corte, '-i', ruta, '-t', String(FUENTE_MAX_SEG), '-vn', '-af', 'highpass=f=35', '-ar', String(SR), '-ac', '2', '-f', 'f32le', 'pipe:1'], { binario: true });
  const f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - (b.length % 8)));
  const n = f.length / 2, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i += 1) { L[i] = f[2 * i]; R[i] = f[2 * i + 1]; }
  return { L, R, n };
}

const PASO = SR / 100; // 10 ms
function envolvente({ L, R, n }) {
  const e = new Float32Array(Math.max(1, Math.ceil(n / PASO)));
  for (let i = 0; i < n; i += 1) e[Math.floor(i / PASO)] += (L[i] * L[i] + R[i] * R[i]) / (2 * PASO);
  return e.map((x) => 10 * Math.log10(x + 1e-12));
}

function recortar(a, ini, fin, entradaMs, salidaMs) {
  const L = a.L.slice(ini, fin), R = a.R.slice(ini, fin), n = L.length;
  const fe = Math.min(n, (entradaMs * SR) / 1000), fs2 = Math.min(n, (salidaMs * SR) / 1000);
  for (let i = 0; i < n; i += 1) { const g = Math.min(1, i / fe, (n - 1 - i) / fs2); L[i] *= g; R[i] *= g; }
  return { L, R, n };
}

/** Aísla los sucesos de una grabación (un golpe, un tintineo) y devuelve los más claros, el mejor primero. */
export function extraerSucesos(a, { maxSeg = 2.5, cuantos = 1 } = {}) {
  const env = envolvente(a);
  const pico = env.reduce((m, x) => Math.max(m, x), -120);
  if (pico < -50) throw new Error('está casi en silencio');
  const fondo = [...env].sort((x, y) => x - y)[Math.floor(env.length * 0.1)];
  const umbral = Math.max(pico - 32, Math.min(fondo + 8, pico - 12));
  const tramos = [];
  let ini = -1, ultimo = -1;
  for (let k = 0; k <= env.length; k += 1) {
    if (k < env.length && env[k] > umbral) { if (ini < 0) ini = k; ultimo = k; }
    else if (ini >= 0 && (k === env.length || k - ultimo > 18)) { tramos.push([ini, ultimo + 1]); ini = -1; }
  }
  const utiles = tramos.map(([i, f]) => {
    let p = -120;
    for (let k = i; k < f; k += 1) p = Math.max(p, env[k]);
    return { i, f, p };
  }).filter((t) => t.f - t.i >= 3 && t.p > pico - 12).sort((x, y) => y.p - x.p).slice(0, cuantos);
  if (!utiles.length) throw new Error('no se distingue un sonido claro');
  return utiles.map(({ i, f }) => {
    const largo = Math.min(f + 8, i + Math.round(maxSeg * 100));
    return recortar(a, Math.max(0, i * PASO - PASO), Math.min(a.n, largo * PASO), 3, largo < f + 8 ? 250 : 40);
  });
}

/** El tramo más parejo de una grabación larga, con la cola fundida en el inicio para repetirse sin corte. */
export function extraerAmbiente(a, { seg = 12 } = {}) {
  const env = envolvente(a), cruce = 100;
  const largo = Math.min(seg * 100, env.length - cruce - 20);
  if (largo < 500) throw new Error('es muy corto para un ambiente (mínimo 6 s)');
  let mejor = null;
  for (let k = 10; k + largo + cruce < env.length; k += 50) {
    const v = [...env.slice(k, k + largo + cruce)].sort((x, y) => x - y);
    const salto = v[Math.floor(v.length * 0.98)] - v[Math.floor(v.length * 0.1)];
    if (!mejor || salto < mejor.salto) mejor = { k, salto, medio: v[v.length >> 1] };
  }
  if (!mejor || mejor.medio < -65) throw new Error('está casi en silencio');
  if (mejor.salto > 26) throw new Error('es demasiado irregular para un ambiente');
  const n = largo * PASO, c = cruce * PASO, i0 = mejor.k * PASO;
  const L = a.L.slice(i0, i0 + n), R = a.R.slice(i0, i0 + n);
  for (let i = 0; i < c; i += 1) {
    const s = Math.sin((i / c) * (Math.PI / 2)), q = Math.cos((i / c) * (Math.PI / 2));
    L[i] = L[i] * s + a.L[i0 + n + i] * q; R[i] = R[i] * s + a.R[i0 + n + i] * q;
  }
  return { L, R, n };
}

function comprobarCalidad({ L, R, n }) {
  let pico = 0, saturadas = 0;
  for (let i = 0; i < n; i += 1) { const x = Math.max(Math.abs(L[i]), Math.abs(R[i])); pico = Math.max(pico, x); if (x > 0.995) saturadas += 1; }
  if (saturadas / n > 0.004) throw new Error('la grabación está saturada');
  return pico;
}

function escribirWav(ruta, a, pico) {
  const g = 0.708 / pico, b = Buffer.alloc(44 + a.n * 4); // pico a −3 dB
  b.write('RIFF', 0); b.writeUInt32LE(36 + a.n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(a.n * 4, 40);
  for (let i = 0; i < a.n; i += 1) { b.writeInt16LE(Math.round(a.L[i] * g * 32767), 44 + i * 4); b.writeInt16LE(Math.round(a.R[i] * g * 32767), 46 + i * 4); }
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  fs.writeFileSync(ruta, b);
}

/* ------------------------------------------------------------------ catálogo */

const leerCatalogo = () => JSON.parse(fs.readFileSync(RUTA_CATALOGO, 'utf8').replace(/^\uFEFF/, ''));

export function guardarCatalogo(c) {
  const { sfx, ...cabeza } = c;
  const lineas = Object.entries(sfx).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v, null, 1).replace(/\n\s*/g, ' ')}`);
  const texto = `${JSON.stringify(cabeza, null, 2).replace(/\n\}$/, '')},\n  "sfx": {\n${lineas.join(',\n')}\n  }\n}\n`;
  JSON.parse(texto);
  fs.writeFileSync(`${RUTA_CATALOGO}.tmp`, texto);
  fs.renameSync(`${RUTA_CATALOGO}.tmp`, RUTA_CATALOGO);
}

const descargados = (c) => Object.entries(c.sfx).filter(([k]) => k.startsWith(`${BANCO}/`));

export function escribirLicencias(c) {
  const filas = descargados(c).map(([k, v]) => `| ${k.slice(BANCO.length + 1)}.wav | ${v.titulo} | ${v.autor} | ${v.licencia} | ${v.pagina} |`);
  fs.writeFileSync(path.join(DIR_BANCO, 'LICENCIAS.md'), `# Banco ampliado de efectos\n\nGenerado por \`scripts/buscar_efectos.mjs\`. Todo es de dominio público, CC0 o propio: no hay que dar créditos.\n\n| Archivo | Título original | Autor | Licencia | Fuente |\n|---|---|---|---|---|\n${filas.join('\n')}\n`);
}

function validarPedido(p, categorias) {
  if (!/^[a-z0-9]+(_[a-z0-9]+)*$/.test(p.nombre || '')) throw new Error(`Nombre no válido «${limpiar(p.nombre, 40)}»: minúsculas, números y guion bajo.`);
  if (!categorias.includes(p.categoria)) throw new Error(`${p.nombre}: categoría «${limpiar(p.categoria, 30)}» desconocida (${categorias.join(', ')}).`);
  if (!p.descripcion) throw new Error(`${p.nombre}: falta la descripción.`);
}

/** Descarga una ficha y guarda de 1 a `cuantos` sonidos. No sobrescribe nunca. */
async function traer(ficha, pedido, nombres) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vc-efecto-'));
  try {
    const d = await descargar(ficha, dir);
    const a = await decodificar(d.ruta, pedido.desde, pedido.hasta);
    const sonidos = pedido.ambiente ? [extraerAmbiente(a)] : pedido.entero ? [recortar(a, 0, Math.min(a.n, Math.round((pedido.maxSeg || 4) * SR)), 5, 250)] : extraerSucesos(a, { maxSeg: pedido.maxSeg || 2.5, cuantos: nombres.length });
    const picos = sonidos.map(comprobarCalidad);
    const hechos = [];
    sonidos.forEach((s, i) => {
      const ruta = path.join(DIR_BANCO, `${nombres[i]}.wav`);
      if (fs.existsSync(ruta)) throw new Error(`ya existe ${nombres[i]}.wav`);
      escribirWav(ruta, s, picos[i]);
      hechos.push([`${BANCO}/${nombres[i]}`, {
        archivo: `${BANCO}/${nombres[i]}.wav`, alias: nombres[i], categoria: pedido.categoria, descripcion: limpiar(pedido.descripcion),
        ...(pedido.ambiente ? { ambiente: true } : {}), duracionSeg: Number((s.n / SR).toFixed(2)),
        licencia: d.ficha.licencia, autor: d.ficha.autor, titulo: d.ficha.titulo, pagina: d.ficha.pagina,
      }]);
    });
    return hechos;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

export function registrar(hechos) { // síncrono: dos descargas a la vez no se pisan
  for (const [k, v] of hechos) if (!esLibre(v.licencia)) { fs.rmSync(path.join(DIR_SFX, v.archivo), { force: true }); throw new Error(`${k} pide créditos o condiciones (${v.licencia || 'sin licencia'}): no entra en el banco`); }
  const c = leerCatalogo();
  c.subcarpetas = [...new Set([...(c.subcarpetas || []), BANCO])];
  for (const [k, v] of hechos) c.sfx[k] = v;
  guardarCatalogo(c);
  escribirLicencias(c);
}

/** Añade fichas ya elegidas a mano: [{ ficha, nombre, categoria, descripcion, variantes?, maxSeg?, desde?, hasta?, entero?, ambiente? }]. Solo sin créditos obligatorios. */
export async function traerFichas(lista, { hilos = 5, decir = console.log } = {}) {
  const cola = [...lista], { archivosDisco, aliasDisco } = cargarCatalogoSfx({ recargar: true });
  await Promise.all(Array.from({ length: hilos }, async () => {
    for (let p = cola.shift(); p; p = cola.shift()) {
      try {
        validarPedido(p, leerCatalogo().categorias);
        if (!/^(CC0|Dominio)/.test(p.ficha.licencia)) throw new Error(`licencia ${p.ficha.licencia}`);
        const nombres = (p.nombres || nombresDe(p)).filter((n) => !archivosDisco.has(n) && !aliasDisco.has(n));
        if (!nombres.length) { decir(`  = ${p.nombre} ya estaba`); continue; }
        const hechos = await traer(p.ficha, p, nombres);
        registrar(hechos);
        decir(`  ✓ ${hechos.map(([, v]) => `${v.alias} ${v.duracionSeg}s`).join(' · ')}`);
      } catch (e) { decir(`  ⚠ ${p.nombre}: ${e.message}`); }
    }
  }));
  escribirPagina();
}

const nombresDe = (p) => (p.variantes > 1 ? Array.from({ length: Math.min(5, p.variantes) }, (_, i) => `${p.nombre}_${String(i + 1).padStart(2, '0')}`) : [p.nombre]);

/** Crea el sonido con su receta y lo guarda en el banco como cualquier otro. */
function fabricarYGuardar(p) {
  const spec = { ...p.fabricar, nombre: p.nombre }, crudo = fabricar(spec), s = p.ambiente ? extraerAmbiente(crudo) : crudo;
  const pedido = { ...p, categoria: p.categoria || categoriaDe(spec.tipo) };
  validarPedido(pedido, leerCatalogo().categorias);
  escribirWav(path.join(DIR_BANCO, `${p.nombre}.wav`), s, comprobarCalidad(s));
  const clave = `${BANCO}/${p.nombre}`;
  registrar([[clave, { archivo: `${clave}.wav`, alias: p.nombre, categoria: pedido.categoria, descripcion: limpiar(p.descripcion), ...(p.ambiente ? { ambiente: true } : {}), duracionSeg: Number((s.n / SR).toFixed(2)), licencia: 'Propio', autor: 'VIDEOCODE', titulo: `Fabricado: ${spec.tipo}`, pagina: 'scripts/fabricar_sonido.mjs' }]]);
  return clave;
}

const llano = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Qué hay en el banco para cada palabra: nombres sin número de toma y sin los que piden créditos, salvo que no haya otro. */
export function hay(palabras) {
  const todos = Object.values(leerCatalogo().sfx).filter((v) => v.alias);
  return palabras.map((w) => {
    const r = llano(w).replace(/(es|s)$/, ''), son = todos.filter((v) => llano(`${v.alias} ${v.descripcion}`).split(/[^a-z0-9]+/).some((x) => x.startsWith(r)));
    const libres = son.filter((v) => !/BY/.test(v.licencia || '')), g = {};
    for (const v of libres.length ? libres : son) { const b = v.alias.replace(/_\d\d$/, ''); (g[b] = g[b] || []).push(v); }
    const enNombre = (l) => llano(l[0].alias).split('_').some((x) => x.startsWith(r)); // primero lo que se llama así
    const lista = Object.values(g).sort((x, y) => enNombre(y) - enNombre(x)).slice(0, 12).map((l) => `${l[0].alias}${l.length > 1 ? ` (${l.length} tomas)` : ''} ${l[0].duracionSeg ?? '?'}s${l[0].ambiente ? ' ambiente' : ''}`);
    return `${w}: ${lista.length ? `${lista.join(' · ')}${libres.length ? '' : ' [piden créditos]'}` : 'nada'}`;
  });
}

export async function cubrir(necesidades, { hilos = 4, decir = console.log } = {}) {
  const c = leerCatalogo();
  for (const p of necesidades) { if (p.fabricar) fabricar({ ...p.fabricar, nombre: p.nombre, seg: 0.1 }); validarPedido({ ...p, categoria: p.categoria || categoriaDe(p.fabricar?.tipo) }, c.categorias); if (!p.buscar && !p.fabricar) throw new Error(`${p.nombre}: falta «buscar» (en inglés) o «fabricar».`); }
  const { archivosDisco, aliasDisco } = cargarCatalogoSfx({ recargar: true });
  const existe = (n) => archivosDisco.has(n) || aliasDisco.has(n);
  const cola = [...necesidades], informe = { cubiertos: [], yaEstaban: [], sinCubrir: [] };
  const uno = async (p) => {
    let faltan = nombresDe(p).filter((n) => !existe(n));
    if (!faltan.length || (p.variantes > 1 && existe(p.nombre))) { informe.yaEstaban.push(p.nombre); return; }
    const motivos = [];
    const autores = new Set();
    for (const fuente of !p.buscar ? [] : p.fuente ? [p.fuente] : fuentesActivas()) {
      if (!faltan.length) break;
      const { lista, avisos } = await buscar(p.buscar, { fuente, max: 12, ambiente: p.ambiente });
      motivos.push(...avisos);
      for (const ficha of lista.filter((x) => x.puntos > 1 && /^(CC0|Dominio)/.test(x.licencia)).slice(0, 6)) {
        if (!faltan.length) break;
        if (autores.has(ficha.pagina) || agotadas.has(ficha.fuente)) continue;
        try {
          const hechos = await traer(ficha, p, faltan);
          registrar(hechos);
          autores.add(ficha.pagina);
          faltan = faltan.slice(hechos.length);
          informe.cubiertos.push(...hechos.map(([k]) => k));
        } catch (e) { motivos.push(`${ficha.titulo.slice(0, 40)}: ${e.message}`); }
      }
    }
    if (faltan.length && p.fabricar) { for (const n of faltan) informe.cubiertos.push(fabricarYGuardar({ ...p, nombre: n })); faltan = []; }
    if (faltan.length) informe.sinCubrir.push({ nombres: faltan, motivos: motivos.slice(0, 5) });
    decir(`  ${faltan.length ? '⚠' : '✓'} ${p.nombre}${faltan.length ? ` · faltan ${faltan.join(', ')}` : ''}`);
  };
  await Promise.all(Array.from({ length: hilos }, async () => { while (cola.length) await uno(cola.shift()); }));
  escribirPagina();
  return informe;
}

const html = (s) => String(s ?? '').replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);
export function escribirPagina() {
  const c = leerCatalogo();
  const filas = descargados(c).sort((a, b) => a[1].categoria.localeCompare(b[1].categoria) || a[0].localeCompare(b[0])).map(([, v]) =>
    `<tr><td><b>${html(v.alias)}</b><br><small>${html(v.descripcion)}</small></td><td>${html(v.categoria)}${v.ambiente ? ' · ambiente' : ''}</td><td><audio controls preload="none" src="../../libreria/audio/sfx/${html(v.archivo)}"></audio></td><td><a href="${html(/^https:\/\//.test(v.pagina) ? v.pagina : '#')}">${html(v.licencia)}</a><br><small>${html(v.autor)}</small></td></tr>`);
  fs.mkdirSync(DIR_TRABAJO, { recursive: true });
  const ruta = path.join(DIR_TRABAJO, 'escuchar.html');
  fs.writeFileSync(ruta, `<!doctype html><html lang="es"><meta charset="utf-8"><title>Efectos descargados</title><style>body{font:16px system-ui;margin:24px;max-width:1000px}td{padding:8px;border-bottom:1px solid #ccc}small{color:#555}audio{width:260px}</style><h1>Efectos descargados (${filas.length})</h1><p>Si uno no sirve, pide que se quite por su nombre.</p><table>${filas.join('\n')}</table></html>\n`);
  return ruta;
}

export function quitar(nombre) {
  const c = leerCatalogo(), clave = `${BANCO}/${normalizarNombreSfx(nombre).replace(`${BANCO}/`, '')}`;
  if (!c.sfx[clave]) throw new Error(`«${limpiar(nombre, 40)}» no es un sonido descargado; los originales no se quitan con esta orden.`);
  delete c.sfx[clave];
  fs.rmSync(path.join(DIR_SFX, `${clave}.wav`), { force: true });
  guardarCatalogo(c); escribirLicencias(c); escribirPagina();
}

/* ------------------------------------------------------------------ órdenes */

async function principal([orden, ...resto]) {
  cargarEnvLocal();
  const o = Object.fromEntries(resto.filter((x) => x.startsWith('--')).map((x) => { const [k, ...v] = x.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
  const palabras = resto.filter((x) => !x.startsWith('--'));
  if (orden === 'hay' && palabras.length) console.log(hay(palabras).join('\n'));
  else if (orden === 'fabricar' && o.nombre && o.tipo) {
    if (cargarCatalogoSfx({ recargar: true }).aliasDisco.has(o.nombre)) throw new Error(`Ya existe «${o.nombre}»: usa otro nombre o retíralo antes.`);
    console.log(`✓ ${fabricarYGuardar({ nombre: o.nombre, categoria: o.categoria, descripcion: o.descripcion, ambiente: Boolean(o.ambiente), fabricar: { tipo: o.tipo, tono: o.tono, forma: o.forma, seg: o.seg } })}`);
    escribirPagina();
  } else if (orden === 'buscar' && o.texto) {
    const { lista, avisos } = await buscar(o.texto, { fuente: o.fuente || 'todas', max: Number(o.max) || 8, ambiente: Boolean(o.ambiente) });
    for (const c of lista) console.log(`${c.id} · ${c.duracionSeg ? `${c.duracionSeg.toFixed(1)} s` : '?'} · ${c.licencia} · ${c.titulo} (${c.autor})`);
    for (const a of avisos) console.log(`⚠ ${a}`);
    if (!lista.length) console.log('Sin resultados. Prueba en inglés y con menos palabras.');
  } else if (orden === 'traer' && o.id && o.nombre) {
    const p = { ...o, desde: o.desde != null ? Number(o.desde) : null, hasta: o.hasta != null ? Number(o.hasta) : null, maxSeg: Number(o['max-seg']) || undefined };
    validarPedido(p, leerCatalogo().categorias);
    const [origen, clave] = o.id.split(/:(.*)/);
    let ficha = null;
    if (origen === 'ov' && /^[\w-]+$/.test(clave)) ficha = fichaOpenverse(await pedirOpenverse(`https://api.openverse.org/v1/audio/${clave}/`));
    else if (origen === 'wc' && /^\d+$/.test(clave)) [ficha] = await pedirCommons({ pageids: clave });
    else if (origen === 'fs' && /^\d+$/.test(clave)) {
      const r = await pedirJson('freesound', `https://freesound.org/apiv2/sounds/${clave}/`, { Authorization: `Token ${process.env.FREESOUND_API_KEY}` });
      ficha = { id: o.id, fuente: 'freesound', titulo: limpiar(r.name), autor: limpiar(r.username, 80), licencia: licenciaLibre(r.license), pagina: r.url, descarga: r.previews?.['preview-hq-mp3'] };
    }
    if (!ficha?.licencia) throw new Error('No se encontró, o su licencia no permite reutilizarlo. El id (ov:, wc: o fs:) sale de efectos:buscar.');
    const hechos = await traer(ficha, p, [p.nombre]);
    registrar(hechos); escribirPagina();
    console.log(`✓ ${hechos[0][0]} · ${hechos[0][1].duracionSeg} s · ${ficha.licencia}`);
  } else if (orden === 'cubrir' && (o.proyecto || o.archivo)) {
    const ruta = o.archivo ? path.resolve(o.archivo) : path.join(resolverRutasProyecto(o.proyecto, RAIZ).carpetaProyecto, 'sonidos.json');
    const lista = leerJsonOpcional(ruta);
    if (!Array.isArray(lista?.necesidades)) throw new Error(`Falta ${path.relative(RAIZ, ruta)} con su lista «necesidades».`);
    const r = await cubrir(lista.necesidades);
    console.log(`[efectos] ${r.cubiertos.length} nuevos · ${r.yaEstaban.length} ya estaban · ${r.sinCubrir.length} sin cubrir · escúchalos en salida/_efectos/escuchar.html`);
    for (const f of r.sinCubrir) console.log(`  ✗ ${f.nombres.join(', ')}: ${f.motivos.join(' | ') || 'sin candidatos claros; cambia «buscar»'}`);
    if (r.sinCubrir.length) process.exitCode = 2;
  } else if (orden === 'escuchar') console.log(path.relative(RAIZ, escribirPagina()));
  else if (orden === 'quitar' && o.nombre) { quitar(o.nombre); console.log(`Retirado: ${o.nombre}`); }
  else throw new Error('Órdenes: hay <palabras> · fabricar --nombre= --tipo= --descripcion= · buscar --texto= · traer --id= --nombre= --categoria= --descripcion= · cubrir --proyecto=|--archivo= · escuchar · quitar --nombre=');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).catch((e) => { console.error(`[efectos] ${e.message}`); process.exit(1); });
}
