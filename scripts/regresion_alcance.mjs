// Qué archivos de libreria/ y motor/ intervienen en las imágenes de la regresión visual (sin navegador).
// Ante la duda, un archivo cuenta como usado: es preferible revisar de más que dejar pasar un cambio.
import fs from 'node:fs';
import path from 'node:path';

const IMPORTES = /(?:\bfrom|\bimport)\s*\(?\s*(?:\/\*[\s\S]*?\*\/\s*)?['"`]([^'"`]+)['"`]/g;
const ALIAS = /^@(motor|libreria|proyectos)(?=\/|$)/;
const SIEMPRE = /\.(css|woff2?|ttf|otf|svg)$/i; // estilos y fuentes pueden llegar sin que un módulo los nombre
const CODIGO = /\.m?js$/i;
const rel = (raiz, f) => path.relative(raiz, f).split(path.sep).join('/');
const esArchivo = (f) => { try { return fs.statSync(f).isFile(); } catch { return false; } };

/** Recorre los imports desde las carpetas de los proyectos. `rutas` incluye las que ya no existen (módulos borrados). */
export function alcance(proyectos, raiz) {
  const rutas = new Set();
  let texto = '';
  const cola = [];
  const visitar = (abs) => { const r = rel(raiz, abs); if (!rutas.has(r)) { rutas.add(r); if (esArchivo(abs)) cola.push(abs); } };
  const entrar = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.')) continue;
      const abs = path.join(dir, e.name);
      if (e.isDirectory()) entrar(abs); else if (/\.(m?js|html|json|css)$/i.test(e.name)) visitar(abs);
    }
  };
  for (const p of proyectos) entrar(path.join(raiz, 'proyectos', p));
  while (cola.length) {
    const abs = cola.pop();
    if (!/\.(m?js|html|json|css)$/i.test(abs)) continue;
    const t = fs.readFileSync(abs, 'utf8');
    texto += `${t}\n`;
    for (const [, crudo] of t.matchAll(IMPORTES)) {
      const s = crudo.split(/[?#]/)[0];
      const base = s.startsWith('.') ? path.resolve(path.dirname(abs), s)
        : ALIAS.test(s) ? path.join(raiz, s.slice(1))
          : s.startsWith('/') ? path.join(raiz, s) : null;
      if (!base) continue; // paquete de node_modules
      const opciones = [base, `${base}.js`, `${base}.mjs`, path.join(base, 'index.js')];
      const halladas = opciones.filter(esArchivo);
      for (const o of halladas.length ? halladas : opciones) visitar(o);
    }
  }
  return { rutas, texto };
}

/** De los archivos cambiados, los que pueden alterar esas imágenes. */
export function queAfectan(cambiados, proyectos, raiz) {
  const candidatos = cambiados.filter((f) => /^(libreria|motor)\//.test(f));
  if (!candidatos.length) return [];
  const { rutas, texto } = alcance(proyectos, raiz);
  return candidatos.filter((f) => rutas.has(f) || SIEMPRE.test(f) || (!CODIGO.test(f) && texto.includes(path.basename(f))));
}
