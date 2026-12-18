// Diagnostica la duplicación de `utileria/` por proyecto frente a `libreria/`.
// No modifica nada: mide qué módulos son idénticos, cuánto divergen y cuánto código
// se podría dejar de reescribir (y de reenviar al agente) consolidándolos.
//
// Uso CLI:
//   node scripts/diagnostico_utileria.mjs
//   node scripts/diagnostico_utileria.mjs --json
//   node scripts/diagnostico_utileria.mjs --proyecto=dinero_banco_fallecido
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');
const RUTA_PROYECTOS = path.join(RAIZ, 'proyectos');
const RUTA_LIBRERIA = path.join(RAIZ, 'libreria');

function parsearArgs(argv) {
  const args = { json: false, proyecto: null, plan: false };
  for (const a of argv) {
    if (a === '--json') args.json = true;
    else if (a === '--plan') args.plan = true;
    else if (a.startsWith('--proyecto=')) args.proyecto = a.slice('--proyecto='.length).trim();
  }
  return args;
}

function hash(ruta) {
  return crypto.createHash('sha256').update(fs.readFileSync(ruta)).digest('hex');
}

/** Nombres exportados por un módulo (function/const/class/export {}). */
function exportados(texto) {
  const nombres = new Set();
  for (const m of texto.matchAll(/export\s+(?:async\s+)?function\s+([A-Za-z0-9_$]+)/g)) nombres.add(m[1]);
  for (const m of texto.matchAll(/export\s+(?:const|let|var|class)\s+([A-Za-z0-9_$]+)/g)) nombres.add(m[1]);
  for (const m of texto.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const parte of m[1].split(',')) {
      const nombre = parte.trim().split(/\s+as\s+/).pop();
      if (nombre) nombres.add(nombre);
    }
  }
  return nombres;
}

/** Clasifica un módulo divergente según la relación de exports local ↔ librería. */
function clasificarDivergencia(textoLocal, textoLibreria) {
  const local = exportados(textoLocal);
  const lib = exportados(textoLibreria);
  const localFaltan = [...lib].filter((x) => !local.has(x));
  const soloLocal = [...local].filter((x) => !lib.has(x));
  // Un archivo clásico/IIFE no tiene exports ES: mismo nombre, API distinta.
  if (local.size === 0) return { estado: 'sin_exports_es', soloLocal, localFaltan, shared: 0 };
  let estado = 'divergente';
  if (localFaltan.length === 0 && soloLocal.length === 0) estado = 'mismos_exports';
  else if (soloLocal.length === 0) estado = 'libreria_superset';
  else if (localFaltan.length === 0) estado = 'local_superset';
  return { estado, soloLocal, localFaltan, shared: [...local].filter((x) => lib.has(x)).length };
}

function listarJs(dir) {
  const salida = [];
  if (!fs.existsSync(dir)) return salida;
  const pila = [dir];
  while (pila.length) {
    const actual = pila.pop();
    for (const e of fs.readdirSync(actual, { withFileTypes: true })) {
      const ruta = path.join(actual, e.name);
      if (e.isDirectory()) pila.push(ruta);
      else if (e.isFile() && /\.(m?js)$/.test(e.name)) salida.push(ruta);
    }
  }
  return salida;
}

/**
 * Compara cada módulo de `proyectos/<id>/utileria/` con el módulo homónimo de `libreria/`.
 */
export function diagnosticarUtileria({ proyecto = null } = {}) {
  if (!fs.existsSync(RUTA_PROYECTOS)) throw new Error('No existe proyectos/.');
  const porNombreLibreria = new Map();
  for (const ruta of listarJs(RUTA_LIBRERIA)) {
    const nombre = path.basename(ruta);
    if (!porNombreLibreria.has(nombre)) porNombreLibreria.set(nombre, []);
    porNombreLibreria.get(nombre).push(ruta);
  }

  const proyectos = fs
    .readdirSync(RUTA_PROYECTOS, { withFileTypes: true })
    .filter((e) => e.isDirectory() && (!proyecto || e.name === proyecto))
    .map((e) => e.name);

  const filas = [];
  for (const id of proyectos) {
    const dirUtileria = path.join(RUTA_PROYECTOS, id, 'utileria');
    if (!fs.existsSync(dirUtileria)) continue;
    for (const rutaLocal of listarJs(dirUtileria)) {
      const nombre = path.basename(rutaLocal);
      const candidatos = porNombreLibreria.get(nombre) || [];
      const bytesLocal = fs.statSync(rutaLocal).size;
      if (!candidatos.length) {
        filas.push({ proyecto: id, modulo: nombre, estado: 'solo_local', bytesLocal, bytesLibreria: 0 });
        continue;
      }
      const hashLocal = hash(rutaLocal);
      let mejor = null;
      for (const rutaLib of candidatos) {
        const bytesLib = fs.statSync(rutaLib).size;
        const identico = hash(rutaLib) === hashLocal;
        if (!mejor || identico || bytesLib < mejor.bytesLibreria) {
          mejor = { ruta: rutaLib, bytesLibreria: bytesLib, identico };
        }
        if (identico) break;
      }
      const relacion = mejor.identico
        ? { estado: 'identico', soloLocal: [], localFaltan: [], shared: 0 }
        : clasificarDivergencia(
            fs.readFileSync(rutaLocal, 'utf8'),
            fs.readFileSync(mejor.ruta, 'utf8')
          );
      filas.push({
        proyecto: id,
        modulo: nombre,
        rutaLibreria: path.relative(RAIZ, mejor.ruta).replace(/\\/g, '/'),
        estado: mejor.identico ? 'identico' : 'divergente',
        relacion: relacion.estado,
        soloLocal: relacion.soloLocal,
        localFaltan: relacion.localFaltan,
        bytesLocal,
        bytesLibreria: mejor.bytesLibreria,
        deltaBytes: bytesLocal - mejor.bytesLibreria,
      });
    }
  }

  const resumen = {
    modulos: filas.length,
    identicos: filas.filter((f) => f.estado === 'identico').length,
    divergentes: filas.filter((f) => f.estado === 'divergente').length,
    soloLocal: filas.filter((f) => f.estado === 'solo_local').length,
    bytesLocales: filas.reduce((a, f) => a + f.bytesLocal, 0),
    bytesConsolidables: filas.filter((f) => f.estado === 'identico').reduce((a, f) => a + f.bytesLocal, 0),
    proyectos: new Set(filas.map((f) => f.proyecto)).size,
    relaciones: filas.reduce((acc, f) => {
      const clave = f.relacion || f.estado;
      acc[clave] = (acc[clave] || 0) + 1;
      return acc;
    }, {}),
  };

  return { resumen, filas: filas.sort((a, b) => b.bytesLocal - a.bytesLocal) };
}

function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  try {
    const { resumen, filas } = diagnosticarUtileria({ proyecto: args.proyecto });
    if (args.plan) {
      const rutaPlan = path.join(RAIZ, 'salida', '_agente', 'PLAN_CONSOLIDACION_UTILERIA.md');
      const lineas = [
        '# Plan de consolidación de `utileria/`',
        '',
        `Generado: ${new Date().toISOString()}`,
        '',
        `- Módulos analizados: ${resumen.modulos} en ${resumen.proyectos} proyecto(s)`,
        `- Idénticos a ` + '`libreria/`' + `: ${resumen.identicos}`,
        `- Divergentes: ${resumen.divergentes} · solo locales: ${resumen.soloLocal}`,
        '',
        '> Regla: ningún módulo divergente se reemplaza sin correr `npm run ver:beats` del proyecto y confirmar que el render no cambia.',
        '',
        '| Proyecto | Módulo | Local | Librería | Relación | Exports solo local | Faltan en local |',
        '|---|---|---:|---:|---|---|---|',
      ];
      for (const f of filas.filter((x) => x.estado !== 'solo_local')) {
        lineas.push(
          `| \`${f.proyecto}\` | \`${f.modulo}\` | ${(f.bytesLocal / 1024).toFixed(1)} KB | ${(f.bytesLibreria / 1024).toFixed(1)} KB | ` +
            `${f.relacion || f.estado} | ${(f.soloLocal || []).join(', ') || '—'} | ${(f.localFaltan || []).join(', ') || '—'} |`
        );
      }
      lineas.push(
        '',
        '## Siguiente paso por relación',
        '',
        '- `identico`: reemplazar el import por `@libreria/...` y borrar el archivo local (mecánico).',
        '- `libreria_superset`: la librería exporta todo lo local; es el mejor candidato, pero exige `ver:beats` antes y después.',
        '- `mismos_exports`: mismos nombres con posible cambio de comportamiento; revisar el diff.',
        '- `local_superset`: el proyecto tiene extras que conviene subir a `libreria/`.',
        '- `sin_exports_es`: archivo clásico/IIFE con el mismo nombre pero API distinta; NO es un duplicado.',
        '- `divergente`: revisión manual módulo por módulo.',
        ''
      );
      fs.mkdirSync(path.dirname(rutaPlan), { recursive: true });
      fs.writeFileSync(rutaPlan, lineas.join('\n'), 'utf8');
      console.log(`[utileria] plan -> ${path.relative(RAIZ, rutaPlan)}`);
    }
    if (args.json) {
      console.log(JSON.stringify({ resumen, filas }, null, 2));
      return;
    }
    console.log(
      `[utileria] ${resumen.modulos} módulo(s) en ${resumen.proyectos} proyecto(s) · ${(resumen.bytesLocales / 1024).toFixed(0)} KB locales\n` +
        `  idénticos a libreria: ${resumen.identicos} (${(resumen.bytesConsolidables / 1024).toFixed(0)} KB consolidables)\n` +
        `  divergentes: ${resumen.divergentes} · solo locales: ${resumen.soloLocal}`
    );
    for (const f of filas.slice(0, 15)) {
      console.log(
        `  ${f.estado.padEnd(11)} ${f.proyecto.padEnd(30)} ${f.modulo.padEnd(20)} ` +
          `${(f.bytesLocal / 1024).toFixed(1)} KB${f.estado === 'divergente' ? ` (libreria: ${(f.bytesLibreria / 1024).toFixed(1)} KB)` : ''}`
      );
    }
    if (resumen.identicos === 0) {
      console.log('\n  No hay duplicados exactos: consolidar requiere unificar versiones y verificar con ver:beats antes de borrar.');
    }
  } catch (error) {
    console.error('[utileria] Error:', error.message);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  ejecutarCLI();
}
