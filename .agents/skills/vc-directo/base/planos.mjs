// Qué planos hay que redibujar. Un plano se reutiliza solo si nada de lo que lo dibuja cambió; ante la duda, se redibuja.
import crypto from 'node:crypto';
import { parseSync } from 'vite';

export const huellaDe = (...x) => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 20);
const VOZ_ENTERA = /(?<![.\w$])at\b|\b(VO|CAPS|env30)\b/; // lee la voz fuera de su propio tramo

function recorrer(n, f) {
  if (!n || typeof n !== 'object') return;
  if (Array.isArray(n)) { for (const x of n) recorrer(x, f); return; }
  if (n.type) f(n);
  for (const k of Object.keys(n)) recorrer(n[k], f);
}
/** ¿Cambia una variable de fuera? Entonces otros planos pueden depender de él y no se puede tratar suelto. */
function tocaVariablesDeFuera(nodo) {
  const propias = new Set();
  const cambia = new Set();
  const nombres = (p) => recorrer(p, (x) => { if (x.type === 'Identifier') propias.add(x.name); });
  const destinos = (p) => {
    if (!p) return;
    if (p.type === 'Identifier') cambia.add(p.name);
    else if (p.type === 'ArrayPattern') p.elements.forEach(destinos);
    else if (p.type === 'ObjectPattern') p.properties.forEach((x) => destinos(x.value || x.argument));
    else if (p.type === 'AssignmentPattern') destinos(p.left);
    else if (p.type === 'RestElement') destinos(p.argument);
  };
  recorrer(nodo, (n) => {
    if (n.type === 'VariableDeclarator') nombres(n.id);
    if (/Function/.test(n.type)) { nombres(n.params); if (n.id) nombres(n.id); }
    if (n.type === 'AssignmentExpression') destinos(n.left);
    if (n.type === 'UpdateExpression') destinos(n.argument);
    if (/^For(In|Of)Statement$/.test(n.type)) destinos(n.left);
  });
  return [...cambia].some((x) => !propias.has(x));
}

/** Separa escenas.js en el código de cada plano y todo lo demás (sin comentarios). Lo que no reconoce se queda en «lo demás». */
export function separar(codigo) {
  const { program, comments, errors } = parseSync('escenas.js', codigo);
  if (errors.length) throw new Error(`escenas.js no se puede leer: ${errors[0].message}`);
  const fn = program.body.find((n) => n.type === 'FunctionDeclaration' && n.id.name === 'planos');
  const sueltos = (fn?.body.body || []).filter((n) => {
    const c = n.type === 'ExpressionStatement' && n.expression;
    if (!c || c.type !== 'CallExpression' || c.callee.name !== 'add' || c.arguments.length !== 2) return false;
    return /^(Arrow)?Function/.test(c.arguments[1].type) && !tocaVariablesDeFuera(c.arguments[1]) && !tocaVariablesDeFuera(c.arguments[0]);
  });
  const quitar = (desde, hasta, extra = []) => {
    let s = '';
    let i = desde;
    const fuera = [...comments, ...extra].filter((x) => x.start >= desde && x.end <= hasta).sort((a, b) => a.start - b.start || b.end - a.end);
    for (const n of fuera) if (n.start >= i) { s += `${codigo.slice(i, n.start)} `; i = n.end; }
    return (s + codigo.slice(i, hasta)).split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
  };
  const planos = new Map(sueltos.map((n) => { const f = n.expression.arguments[1]; return [codigo.slice(f.start, f.end), quitar(f.start, f.end)]; }));
  const resto = quitar(0, codigo.length, sueltos);
  const cuerpo = fn ? quitar(fn.body.start, fn.body.end, sueltos) : '';
  return { planos, resto, vozEntera: VOZ_ENTERA.test(cuerpo) || /\b(VO|CAPS|env30)\b/.test(resto) };
}

/**
 * Huella de cada plano. `info` viene de la página (window.planosDelVideo): inicio, fotogramas y código que de verdad corre.
 * `comun`: todo lo que no es de un plano concreto (archivos cargados, navegador y tarjeta gráfica).
 * `propia`: solo lo del plano, sin lo común; sirve para reconocerlo cuando cambió algo compartido.
 */
export function huellas({ codigo, info, comun, propia = false }) {
  const { planos, resto, vozEntera } = separar(codigo);
  const { voz } = info;
  const general = propia ? 'propia' : huellaDe(comun, resto, vozEntera ? voz : null);
  return info.planos.map((p) => {
    const texto = planos.get(p.codigo); // sin él, su código ya está en «resto»
    // El subtítulo se ve desde 0,02 s antes de su primera palabra hasta su fin (web/subtitulos.js); la boca mira ±1 fotograma.
    // Una frase que cruza un corte se compone mirando los dos planos: si cambia el vecino, este también se rehace.
    const frases = voz.subtitulos.filter((g) => g.fin > p.desde / 30 - .001 && g.palabras[0][1] <= (p.hasta - 1) / 30 + .021);
    const vecinos = info.planos.filter((q) => q !== p && frases.some((g) => g.fin > q.desde / 30 && g.palabras[0][1] < q.hasta / 30)).map((q) => planos.get(q.codigo) ?? q.codigo);
    const suVoz = VOZ_ENTERA.test(texto ?? p.codigo) ? voz : {
      subtitulos: frases, ...(vecinos.length && { vecinos }),
      volumen: voz.volumen.slice(Math.max(0, p.desde - 30), p.hasta + 30),
    };
    return huellaDe(general, texto ?? p.codigo, p.inicio, p.desde, p.hasta, suVoz);
  });
}
