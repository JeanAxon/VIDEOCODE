// scripts/verificar_sistema.mjs — Salud del sistema de skills/scripts (0 tokens).
//
// Detecta la podredumbre silenciosa de una fábrica operada por skills:
//   - ERRORES: frontmatter inválido en .agents/skills/*/SKILL.md (name ≠ carpeta,
//     description ausente/corta), comandos `npm run X` citados en skills que no
//     existen en package.json, rutas scripts/... citadas que no existen, entradas
//     npm que apuntan a archivos inexistentes, y limites_duros.json ilegible.
//   - AVISOS: scripts/*.mjs ni registrados en package.json ni importados por otro
//     script (huérfanos o librerías sin declarar), archivos .bak en el repo.
//
// Uso: node scripts/verificar_sistema.mjs [--json]
// Salida: exit 1 solo si hay errores; los avisos no bloquean.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';

const SOLO_JSON = process.argv.includes('--json');
const errores = [];
const avisos = [];

// --- package.json y limites_duros.json ---
let pkg = null;
try { pkg = JSON.parse(readFileSync('package.json', 'utf8')); } catch (e) { errores.push(`package.json ilegible: ${e.message}`); }
const scriptsNpm = pkg?.scripts || {};

try { JSON.parse(readFileSync('reglas/limites_duros.json', 'utf8')); } catch (e) { errores.push(`reglas/limites_duros.json ilegible: ${e.message}`); }

for (const [nombre, comando] of Object.entries(scriptsNpm)) {
  const m = String(comando).match(/\b(scripts\/[^\s"']+\.mjs)\b/);
  if (m && !existsSync(m[1])) errores.push(`npm run ${nombre} apunta a ${m[1]} que no existe`);
}

// --- skills: frontmatter y referencias ---
const dirSkills = '.agents/skills';
const carpetas = existsSync(dirSkills) ? readdirSync(dirSkills, { withFileTypes: true }).filter((d) => d.isDirectory()) : [];
const textosSkills = [];

for (const c of carpetas) {
  const ruta = path.join(dirSkills, c.name, 'SKILL.md');
  if (!existsSync(ruta)) { avisos.push(`carpeta de skill sin SKILL.md: ${c.name}`); continue; }
  const texto = readFileSync(ruta, 'utf8');
  textosSkills.push({ ruta, texto, carpeta: c.name });
  const fm = texto.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) { errores.push(`${ruta}: sin frontmatter YAML`); continue; }
  const name = fm[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
  const desc = fm[1].match(/^description:\s*(.+)$/m)?.[1]?.trim() || '';
  if (name !== c.name) errores.push(`${ruta}: name="${name}" no coincide con la carpeta "${c.name}"`);
  if (desc.length < 80) errores.push(`${ruta}: description demasiado corta (${desc.length} caracteres; debe disparar bien la skill)`);
  // referencias locales de la skill (references/*.md) deben existir
  const dirRef = path.join(dirSkills, c.name, 'references');
  if (existsSync(dirRef)) {
    for (const f of readdirSync(path.join(dirSkills, c.name, 'references'))) textosSkills.push({ ruta: path.join(dirRef, f), texto: readFileSync(path.join(dirRef, f), 'utf8'), carpeta: c.name });
  }
}

for (const { ruta, texto, carpeta } of textosSkills) {
  const yaReportado = new Set();
  for (const m of texto.matchAll(/\bnpm run\s+([a-z][a-z0-9:_-]*)/g)) {
    const clave = `npm:${m[1]}`;
    if (!(m[1] in scriptsNpm) && !yaReportado.has(clave)) { yaReportado.add(clave); errores.push(`${ruta}: cita "npm run ${m[1]}" que no existe en package.json`); }
  }
  for (const m of texto.matchAll(/\b(scripts\/[a-zA-Z0-9_./-]+\.mjs)\b/g)) {
    // Una skill importada puede citar sus propios scripts/ locales (carpeta de la skill).
    const existeEnRepo = existsSync(m[1]);
    const existeEnSkill = carpeta ? existsSync(path.join(dirSkills, carpeta, m[1])) : false;
    const clave = `ruta:${m[1]}`;
    if (!existeEnRepo && !existeEnSkill && !yaReportado.has(clave)) { yaReportado.add(clave); errores.push(`${ruta}: cita ${m[1]} que no existe (ni en el repo ni en la carpeta de la skill)`); }
  }
  for (const m of texto.matchAll(/`((?:reglas|motor|mapa)\/[A-Za-z0-9_./-]+\.(?:md|json))`/g)) {
    const clave = `doc:${m[1]}`;
    if (!existsSync(m[1]) && !yaReportado.has(clave)) { yaReportado.add(clave); errores.push(`${ruta}: cita ${m[1]} que no existe`); }
  }
}

// --- scripts huérfanos: ni npm ni importados por otro .mjs del repo ---
const todosMjs = [];
const pila = ['scripts'];
while (pila.length) {
  const dir = pila.pop();
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) pila.push(p);
    else if (e.name.endsWith('.mjs')) todosMjs.push(p);
  }
}
const contenidos = new Map(todosMjs.map((p) => [p, readFileSync(p, 'utf8')]));
// La detección de imports cubre todo el código fuente (no solo scripts/):
// p. ej. interfaz/servidor.mjs importa scripts/snapshots.mjs.
const dirsCodigo = ['motor', 'libreria', 'interfaz'];
const textosCodigo = [];
for (const dir of dirsCodigo) {
  if (!existsSync(dir)) continue;
  const pila2 = [dir];
  while (pila2.length) {
    const d = pila2.pop();
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) pila2.push(p);
      else if (e.name.endsWith('.mjs') || e.name.endsWith('.js')) { try { textosCodigo.push(readFileSync(p, 'utf8')); } catch { /* binario */ } }
    }
  }
}
const registrados = new Set(
  Object.values(scriptsNpm).flatMap((c) => [...String(c).matchAll(/\b(scripts\/[^\s"']+\.mjs)\b/g)].map((m) => m[1]))
);
// Detectar claves duplicadas dentro del bloque "scripts" de package.json.
{
  const rawPkg = readFileSync('package.json', 'utf8');
  const bloqueScripts = rawPkg.match(/"scripts"\s*:\s*\{([\s\S]*?)\}/);
  if (bloqueScripts) {
    const vistos = new Set();
    for (const m of bloqueScripts[1].matchAll(/"([^"]+)"\s*:/g)) {
      if (vistos.has(m[1])) errores.push(`package.json: script npm duplicado "${m[1]}"`);
      vistos.add(m[1]);
    }
  }
}
for (const p of todosMjs) {
  if (registrados.has(p)) continue;
  if (/^scripts\/probar_/.test(p) && contenidos.get(p).includes('node:test')) continue; // las descubre probar_todo.mjs (`npm test`)
  const base = path.basename(p);
  const importado = [...contenidos.entries()].some(([otra, texto]) => otra !== p && (texto.includes(`'./${base}'`) || texto.includes(`'../scripts/${base}'`) || texto.includes(`/${base}'`)))
    || textosCodigo.some((texto) => texto.includes(`/${base}'`) || texto.includes(`/${base}"`));
  if (!importado) avisos.push(`script sin entrada npm ni importado por otro: ${p}`);
}

// --- patrón de invocación directa roto: path.resolve(import.meta.url) nunca coincide con argv[1] ---
for (const p of todosMjs) {
  if (p.endsWith('verificar_sistema.mjs')) continue; // este mismo archivo contiene el literal como patrón de búsqueda
  if (contenidos.get(p).includes('path.resolve(import.meta.url)')) {
    errores.push(`${p}: usa path.resolve(import.meta.url) para detectar invocación directa; nunca coincide. Usa fileURLToPath(import.meta.url).`);
  }
  if (contenidos.get(p).includes('new URL(import.meta.url).pathname')) {
    errores.push(`${p}: deriva rutas de new URL(import.meta.url).pathname (se rompe con espacios/%XX en la ruta). Usa fileURLToPath(import.meta.url).`);
  }
}

// --- frontend de la interfaz: assets /publico/* referenciados desde su index.html ---
const rutaIndexPublico = 'interfaz/publico/index.html';
if (existsSync(rutaIndexPublico)) {
  const html = readFileSync(rutaIndexPublico, 'utf8');
  for (const m of html.matchAll(/(?:src|href)="(\/publico\/[^"]+)"/g)) {
    const rel = m[1].slice('/publico/'.length);
    if (!existsSync(path.join('interfaz', 'publico', rel))) {
      errores.push(`${rutaIndexPublico}: referencia ${m[1]} sin archivo en interfaz/publico/ (y la ruta /publico/* debe servirla el servidor)`);
    }
  }
}

// --- fuentes referenciadas desde libreria/motor deben existir en libreria/fuentes ---
const dirFuentes = 'libreria/fuentes';
if (existsSync(dirFuentes)) {
  const fuentesEnDisco = new Set(readdirSync(dirFuentes));
  const fuentesCitadas = new Set();
  for (const texto of textosCodigo) for (const m of texto.matchAll(/([a-z0-9-]+\.woff2)/g)) fuentesCitadas.add(m[1]);
  for (const cont of contenidos.values()) for (const m of cont.matchAll(/([a-z0-9-]+\.woff2)/g)) fuentesCitadas.add(m[1]);
  for (const f of fuentesCitadas) {
    if (!fuentesEnDisco.has(f)) errores.push(`fuente citada en código pero ausente en ${dirFuentes}/: ${f}`);
  }
}

// --- sonidos: nada que pida créditos o no se sepa de dónde salió ---
for (const [k, v] of Object.entries(JSON.parse(readFileSync('libreria/audio/sfx/catalogo_sfx.json', 'utf8')).sfx)) {
  if (!/^(CC0|Dominio público|Propio)/.test(v.licencia || '')) errores.push(`sonido sin licencia libre: ${k} (${v.licencia || 'sin anotar'})`);
}

// --- archivos .bak ---
for (const p of todosMjs) { /* placeholder: la búsqueda .bak es recursiva abajo */ }
function buscarBak(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) buscarBak(p);
    else if (e.name.endsWith('.bak')) avisos.push(`respaldo suelto en el repo: ${p}`);
  }
}
buscarBak('.');

const resumen = { errores, avisos, skills: carpetas.map((c) => c.name).sort(), totalScriptsMjs: todosMjs.length };
if (SOLO_JSON) {
  console.log(JSON.stringify(resumen, null, 2));
} else {
  console.log(`[verificar_sistema] ${resumen.skills.length} skills · ${todosMjs.length} scripts .mjs · ${errores.length} error(es) · ${avisos.length} aviso(s)`);
  for (const e of errores) console.log(`  ✗ ERROR ${e}`);
  for (const a of avisos) console.log(`  ⚠ ${a}`);
  if (!errores.length) console.log('  ✓ Sin errores: frontmatter, comandos citados y rutas de skills consistentes con package.json.');
}
process.exit(errores.length ? 1 : 0);
