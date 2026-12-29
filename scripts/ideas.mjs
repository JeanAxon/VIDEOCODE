// scripts/ideas.mjs — Ideas anotadas para videos futuros. No empiezan ningún video: solo esperan su turno (0 tokens).
//
//   npm run ideas                              las muestra
//   npm run ideas -- --anotar="texto"          apunta una
//   npm run ideas -- --quitar=<número>         la borra (ya se hizo o no interesa)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ, argumentos, diaTexto, escribir, leerJson } from './lazo.mjs';

const MAX_LETRAS = 600;
const ruta = (raiz) => path.join(raiz, 'reglas', 'ideas.json');

/** Un archivo dañado detiene todo: seguir como si estuviera vacío borraría las ideas al anotar la siguiente. */
function leer(raiz) {
  if (!fs.existsSync(ruta(raiz))) return { version: 'ideas/1', siguiente: 1, ideas: [] };
  const g = leerJson(ruta(raiz));
  if (!Array.isArray(g?.ideas)) throw new Error('reglas/ideas.json está dañado: revísalo antes de anotar o quitar ideas.');
  return g;
}

export const leerIdeas = (raiz = RAIZ) => leer(raiz).ideas;

export function anotarIdea(texto, raiz = RAIZ) {
  const limpio = String(texto ?? '').replace(/\s+/g, ' ').trim();
  if (!limpio) throw new Error('La idea está vacía.');
  if (limpio.length > MAX_LETRAS) throw new Error(`La idea pasa de ${MAX_LETRAS} letras: resúmela.`);
  const g = leer(raiz);
  const igual = g.ideas.find((i) => i.texto.toLowerCase() === limpio.toLowerCase());
  if (igual) return { ...igual, repetida: true };
  const idea = { n: g.siguiente, texto: limpio, fecha: diaTexto(Date.now()) };
  escribir(ruta(raiz), { ...g, siguiente: g.siguiente + 1, ideas: [...g.ideas, idea] });
  return idea;
}

export function quitarIdea(n, raiz = RAIZ) {
  const g = leer(raiz);
  const idea = g.ideas.find((i) => i.n === Number(n));
  if (!idea) throw new Error(`No hay ninguna idea con el número ${n}.`);
  escribir(ruta(raiz), { ...g, ideas: g.ideas.filter((i) => i !== idea) });
  return idea;
}

export const lineaIdea = (i) => `${i.n}. ${i.texto} (${i.fecha})`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const a = argumentos(process.argv.slice(2));
    if (a.anotar) console.log(`Anotada: ${lineaIdea(anotarIdea(a.anotar))}`);
    if (a.quitar) console.log(`Quitada: ${lineaIdea(quitarIdea(a.quitar))}`);
    const ideas = leerIdeas();
    console.log(ideas.length ? ideas.map(lineaIdea).join('\n') : 'No hay ideas anotadas.');
  } catch (error) {
    console.error(`[ideas] ${error.message}`);
    process.exitCode = 1;
  }
}
