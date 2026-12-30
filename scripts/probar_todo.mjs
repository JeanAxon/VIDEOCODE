// Ejecuta todas las pruebas unitarias offline (`node:test`) en `scripts/probar_*.mjs`, repartidas en procesos paralelos.
// Uso: npm test [-- <filtro>] [--incluir-remotos]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const incluirRemotos = args.includes('--incluir-remotos');
const filtro = args.find((a) => !a.startsWith('-')) || '';
// Pruebas que dependen de sesión Colab activa / navegador remoto.
const REMOTAS = new Set(['probar_escuela.mjs', 'probar_subtitulos.mjs']);
// Las más largas miden a varias personas: una por proceso (variable QUIEN). Van primero para no quedarse solas al final.
const PERSONAS = ['vecino', 'hija', 'suegra', 'nina'];
const POR_PERSONA = { 'probar_deportes.mjs': PERSONAS, 'probar_ejercicios.mjs': PERSONAS };
const LIMITE_MS = 6 * 60_000;

const tareas = fs.readdirSync(__dirname)
  .filter((f) => /^probar_.*\.mjs$/.test(f) && (incluirRemotos || !REMOTAS.has(f)) && f.includes(filtro))
  .filter((f) => /from\s+['"]node:test['"]/.test(fs.readFileSync(path.join(__dirname, f), 'utf8')))
  .sort()
  .flatMap((f) => (POR_PERSONA[f] || [null]).map((quien) => ({ f, quien })))
  .sort((a, b) => Boolean(b.quien) - Boolean(a.quien));

if (!tareas.length) {
  console.error('[probar_todo] No se encontraron pruebas node:test.');
  process.exit(1);
}

const correr = ({ f, quien }) => new Promise((listo) => {
  const inicio = Date.now();
  const env = { ...process.env, ...(quien && { QUIEN: quien }) };
  const p = spawn(process.execPath, ['--test', path.join(__dirname, f)], { cwd: raiz, env, timeout: LIMITE_MS });
  let texto = '';
  p.stdout.on('data', (d) => { texto += d; });
  p.stderr.on('data', (d) => { texto += d; });
  p.on('error', (e) => { texto += e.message; });
  p.on('close', (codigo, corte) => {
    const cuenta = (que) => Number(texto.match(new RegExp(`^\\S+ ${que} (\\d+)`, 'm'))?.[1] || 0);
    const nombre = quien ? `${f} · ${quien}` : f;
    const bien = codigo === 0;
    const seg = ((Date.now() - inicio) / 1000).toFixed(1);
    console.log(`${bien ? '✔' : '✖'} ${nombre} · ${cuenta('pass')} bien, ${cuenta('fail')} mal · ${seg} s${corte ? ` · cortada a los ${LIMITE_MS / 60_000} min` : ''}`);
    if (!bien) console.log(texto.trimEnd());
    listo({ nombre, bien, pasan: cuenta('pass') });
  });
});

// La mitad de los núcleos: la PC sigue usable mientras prueba.
const obreros = Math.max(1, Math.min(tareas.length, Math.floor(os.availableParallelism() / 2)));
const hechas = [];
await Promise.all(Array.from({ length: obreros }, async () => {
  while (tareas.length) hechas.push(await correr(tareas.shift()));
}));

const malas = hechas.filter((r) => !r.bien);
console.log(`\n[probar_todo] ${hechas.length - malas.length}/${hechas.length} grupos en verde · ${hechas.reduce((s, r) => s + r.pasan, 0)} pruebas bien`);
for (const m of malas) console.log(`  ✖ ${m.nombre}`);
process.exit(malas.length ? 1 : 0);
