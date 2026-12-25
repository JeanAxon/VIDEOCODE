// Qué archivos enseñaría una orden de terminal, también con tuberías, variables, bucles y comodines. Lo usa acceso_lecturas.mjs.
// No ejecuta nada ni pretende entender todo el shell: si una parte no se entiende, no devuelve nada de ella.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const LECTORES = new Set(['cat', 'sed', 'head', 'tail', 'less', 'more', 'nl', 'tac', 'bat', 'awk', 'cut', 'grep', 'egrep', 'rg', 'ugrep', 'jq', 'diff', 'strings']);
const BUSCADORES = new Set(['grep', 'egrep', 'rg', 'ugrep']);
const CON_VALOR = { head: /^-[nc]$/, tail: /^-[nc]$/, grep: /^-[mABCef]$/, egrep: /^-[mABCef]$/, rg: /^-[mABCegt]$/, ugrep: /^-[mABCef]$/, sed: /^-[ei]$/, cut: /^-[cdfb]$/, awk: /^-[Fv]$/, jq: /^--(?:arg|argjson)$/ };
const GUION_PRIMERO = new Set(['sed', 'awk', 'jq', ...BUSCADORES]);
const MAX_COMODIN = 200;

const sinHeredocs = (t) => t.replace(/<<-?\s*(['"]?)([A-Za-z_]\w*)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2(?=\n|$)/g, ' $3');

/** Parte en órdenes simples respetando comillas. Cada una es una lista de palabras { t, lit } (lit: entre comillas simples). */
function trocear(texto) {
  const ordenes = [];
  let palabras = [];
  let p = null;
  const cerrarPalabra = () => { if (p) palabras.push(p); p = null; };
  const cerrarOrden = () => { cerrarPalabra(); if (palabras.length) ordenes.push(palabras); palabras = []; };
  for (let i = 0; i < texto.length; i += 1) {
    const c = texto[i];
    if (c === "'") {
      const fin = texto.indexOf("'", i + 1);
      if (fin < 0) break;
      p ??= { t: '', lit: true };
      p.t += texto.slice(i + 1, fin);
      i = fin;
    } else if (c === '"') {
      p ??= { t: '' };
      for (i += 1; i < texto.length && texto[i] !== '"'; i += 1) { if (texto[i] === '\\') i += 1; p.t += texto[i] ?? ''; }
    } else if (c === '\\') { i += 1; if (texto[i] !== '\n') { p ??= { t: '' }; p.t += texto[i] ?? ''; } }
    else if (c === '#' && !p) { while (i + 1 < texto.length && texto[i + 1] !== '\n') i += 1; }
    else if (c === '&' && (texto[i + 1] === '>' || texto[i - 1] === '>')) { p ??= { t: '' }; p.t += c; }
    else if (/[;|&\n()]/.test(c)) cerrarOrden();
    else if (/\s/.test(c)) cerrarPalabra();
    else { p ??= { t: '' }; p.lit = false; p.t += c; }
  }
  cerrarOrden();
  return ordenes;
}

function comodin(ruta) {
  if (!/[*?[{]/.test(ruta)) return [ruta];
  const llaves = /^(.*?)\{([^{}]*)\}(.*)$/.exec(ruta);
  if (llaves) {
    const rango = /^(\d+)\.\.(\d+)$/.exec(llaves[2]);
    const opciones = rango ? Array.from({ length: Math.min(MAX_COMODIN, Math.max(0, rango[2] - rango[1] + 1)) }, (_, i) => String(Number(rango[1]) + i).padStart(rango[1].length, '0')) : llaves[2].split(',');
    return opciones.flatMap((o) => comodin(llaves[1] + o + llaves[3])).slice(0, MAX_COMODIN);
  }
  let bases = [ruta.startsWith('/') ? '/' : ''];
  for (const parte of ruta.split('/').filter(Boolean)) {
    if (!/[*?[]/.test(parte)) { bases = bases.map((b) => path.join(b, parte)); continue; }
    const re = new RegExp(`^${parte.replace(/[.+^$()|\\{}]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
    bases = bases.flatMap((b) => { try { return fs.readdirSync(b || '.').filter((f) => re.test(f) && (parte.startsWith('.') || !f.startsWith('.'))).map((f) => path.join(b, f)); } catch { return []; } }).slice(0, MAX_COMODIN);
  }
  return bases;
}

/**
 * [{ archivo, modo, lineas, carpeta }] que la orden enseñaría. modo: 'busca' (grep) o 'lee'.
 * lineas: cuántas líneas como mucho, o null si es entero. carpeta: true si es una búsqueda en una carpeta.
 */
export function archivosLeidos(orden, cwd) {
  const vars = new Map([['HOME', [os.homedir()]], ['PWD', [cwd]]]);
  let aqui = cwd;
  const salida = [];
  const expandir = (p) => {
    if (p.lit) return [p.t];
    let formas = [p.t];
    for (const [k, valores] of vars) {
      const re = new RegExp(`\\$(?:\\{${k}\\}|${k}(?!\\w))`, 'g');
      if (formas.some((f) => f.search(re) >= 0)) formas = formas.flatMap((f) => valores.map((v) => f.replace(re, () => v))).slice(0, MAX_COMODIN);
    }
    return formas.filter((f) => !/[$`]/.test(f)).map((f) => f.replace(/^~(?=\/|$)/, os.homedir()));
  };
  const absolutas = (p) => expandir(p).flatMap((f) => (p.lit ? [path.resolve(aqui, f)] : comodin(path.resolve(aqui, f))));
  let anterior = null; // última orden de lectura, para los `| head -40` que vienen detrás
  for (let palabras of trocear(sinHeredocs(orden))) {
    while (palabras.length && /^(?:do|then|else|if|while|!|\{|time|nice|command|sudo)$/.test(palabras[0].t)) palabras = palabras.slice(1);
    while (palabras.length > 1 && palabras[0].t === 'timeout') palabras = palabras.slice(2);
    if (!palabras.length) continue;
    if (palabras[0].t === 'for' && palabras[2]?.t === 'in') { vars.set(palabras[1].t, palabras.slice(3).flatMap((p) => expandir(p).flatMap((f) => (/[*?[{]/.test(f) && !p.lit ? comodin(path.resolve(aqui, f)) : [f])))); continue; }
    while (palabras.length) {
      const a = /^([A-Za-z_]\w*)=([\s\S]*)$/.exec(palabras[0].t);
      if (!a) break;
      vars.set(a[1], expandir({ t: a[2] }));
      palabras = palabras.slice(1);
    }
    if (!palabras.length) continue;
    const verbo = path.basename(palabras[0].t);
    if (verbo === 'cd') { aqui = palabras[1] ? absolutas(palabras[1])[0] ?? aqui : os.homedir(); continue; }
    if (!LECTORES.has(verbo)) { anterior = null; continue; }
    const args = palabras.slice(1);
    const libres = [];
    let lineas = null;
    let guion = null;
    let conPatron = false;
    let enSitio = false;
    for (let i = 0; i < args.length; i += 1) {
      const t = args[i].t;
      if (/^(?:\d|&)?>>?/.test(t)) { if (/^(?:\d|&)?>>?$/.test(t)) i += 1; continue; }
      if (t === '<') continue;
      if (/^-(?:\d+)$/.test(t)) { lineas = Number(t.slice(1)); continue; }
      if (t.startsWith('-') && t.length > 1) {
        if (verbo === 'sed' && /^-i/.test(t)) enSitio = true;
        const n = /^-n(\d+)$/.exec(t) || /^--lines=(\d+)$/.exec(t);
        if (n && !GUION_PRIMERO.has(verbo)) lineas = Number(n[1]);
        if (CON_VALOR[verbo]?.test(t) && !(verbo === 'sed' && /^-i/.test(t))) {
          i += 1;
          if (/^-n$/.test(t)) lineas = Number(args[i]?.t) || null;
          if (/^-[ef]$/.test(t)) { conPatron = true; guion = args[i]?.t; }
        }
        continue;
      }
      libres.push(args[i]);
    }
    if (enSitio) { anterior = null; continue; }
    if (GUION_PRIMERO.has(verbo) && !conPatron) guion = libres.shift()?.t ?? null;
    if (verbo === 'sed' && guion) {
      const tramos = [...guion.matchAll(/(\d+)(?:,(\d+))?p/g)];
      if (args.some((a) => /^-\w*n/.test(a.t)) && tramos.length) lineas = tramos.reduce((s, m) => s + (m[2] ? Math.max(1, m[2] - m[1] + 1) : 1), 0);
    }
    if (!libres.length) {
      if (anterior && lineas !== null && /^(?:head|tail|sed)$/.test(verbo)) for (const x of anterior) if (x.modo === 'lee') x.lineas = Math.min(x.lineas ?? Infinity, lineas);
      if (anterior && BUSCADORES.has(verbo)) for (const x of anterior) x.modo = 'busca';
      continue;
    }
    anterior = [];
    for (const l of libres) for (const archivo of absolutas(l)) {
      let e = null;
      try { e = fs.statSync(archivo); } catch { continue; }
      if (e.isDirectory() && !BUSCADORES.has(verbo)) continue;
      const x = { archivo, modo: BUSCADORES.has(verbo) ? 'busca' : 'lee', lineas, carpeta: e.isDirectory() };
      anterior.push(x);
      salida.push(x);
    }
  }
  return salida;
}
