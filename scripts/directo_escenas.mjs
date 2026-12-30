// Comprobación en la PC, en décimas de segundo y sin navegador, de lo que haría fallar la página: antes de mandar fotos, revisión o
// video. Mira la sintaxis y los nombres repetidos, y los nombres escritos entre comillas de la casa y de los gestos.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { CUARTOS, MUEBLES, NODOS, USOS } from '../libreria/casa3d/planta.js';

const DE_ANIMALES = ['neutro', 'alegre', 'tierno', 'triste', 'enojado', 'sorpresa', 'sueno'];
const PARTES = ['base', 'comun', 'camara', 'piezas', 'gestos', 'director'];
const sinComentarios = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (x) => x.replace(/[^\n]/g, ' ')).replace(/(^|[\s;{}(,])\/\/[^\n]*/g, (x, a) => a + ' '.repeat(x.length - a.length));

/** Nombre y línea del primer error de sintaxis o nombre repetido, o null. */
function sintaxis(codigo, archivo) {
  // los import van fuera: vm solo entiende módulos con una opción de Node; se cambian por declaraciones con los mismos nombres y líneas
  const plano = codigo.replace(/^import\s+([\s\S]*?)\s+from\s+['"][^'"]+['"];?/gm, (todo, que) => {
    const nombres = que.replace(/[{}]/g, ',').split(',').map((x) => x.trim().split(/\s+as\s+/).pop().trim()).filter(Boolean);
    return `let ${nombres.join(', ')};${'\n'.repeat(todo.split('\n').length - 1)}`;
  }).replace(/^import\s+['"][^'"]+['"];?/gm, '').replace(/^export\s+(default\s+)?/gm, '').replace(/\bimport\.meta\b/g, '({})');
  try { new vm.Script(`(async () => { 'use strict';${plano}\n})`, { filename: archivo }); return null; } catch (e) {
    const n = Number(new RegExp(`${archivo.replace(/\W/g, '\\$&')}:(\\d+)`).exec(e.stack)?.[1]) || 0;
    return { mensaje: e.message, linea: n };
  }
}

/** Qué nombres de `nombres` ya usa el motor de ese video (motor) y cuáles declara el propio agente en su "codigo" (codigo). */
export function nombresOcupados(web, nombres, codigo = '') {
  const base = PARTES.map((n) => path.join(web, `${n}.js`)).filter(fs.existsSync).map((f) => fs.readFileSync(f, 'utf8')).join('\n'), repite = (s) => /already been declared/.test(sintaxis(s, 'x.js')?.mensaje || '');
  const los = nombres.filter((n) => /^[\p{L}_$][\p{L}\w$]*$/u.test(n)), motor = los.length && repite(`${base}\nlet ${los.join(', ')};`) ? los.filter((n) => repite(`${base}\nlet ${n};`)) : [];
  return { motor: new Set(motor), codigo: new Set(codigo ? los.filter((n) => repite(`${codigo}\nlet ${n};`)) : []) };
}
/** Lista de errores seguros de motor/escenas.js; vacía si no se ve ninguno. */
export function comprobarEscenas(carpeta) {
  const ruta = path.join(carpeta, 'motor', 'escenas.js'), web = path.join(carpeta, 'motor', 'web');
  if (!fs.existsSync(ruta)) return ['falta motor/escenas.js'];
  const escenas = fs.readFileSync(ruta, 'utf8'), base = PARTES.map((n) => path.join(web, `${n}.js`)).filter(fs.existsSync).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const antes = base.split('\n').length, mal = [];
  // los nombres repetidos salen todos juntos: cada uno se aparta y se vuelve a mirar
  let texto = escenas, e = sintaxis(`${base}\n${texto}`, 'escenas.js');
  for (let i = 0; i < 20 && e; i += 1) {
    const n = /Identifier '(.+)' has already been declared/.exec(e.mensaje)?.[1], l = e.linea - antes, filas = texto.split('\n'); if (!n || l < 1 || !filas[l - 1]) break;
    const otra = filas[l - 1].replace(new RegExp(`(?<![\\w$.])${n.replace(/\$/g, '\\$')}(?![\\w$])`), `${n}__${i}`); if (otra === filas[l - 1]) break;
    mal.push(`línea ${l}: «${n}» ya existe en el motor o está dos veces: ponle otro nombre`); filas[l - 1] = otra; texto = filas.join('\n'); e = sintaxis(`${base}\n${texto}`, 'escenas.js');
  }
  if (e) { const n = e.linea - antes; mal.push(`${n > 0 ? `línea ${n}: ` : ''}${/already been declared/.test(e.mensaje) ? `${e.mensaje.replace(/Identifier '(.+)' has already.*/, '«$1» ya existe en el motor: ponle otro nombre')}` : e.mensaje}`); }
  const limpio = sinComentarios(escenas), linea = (i) => limpio.slice(0, i).split('\n').length;
  if (/casa(3d|\.js|Habitable)/i.test(escenas)) {
    const sitios = Object.keys(USOS), cuartos = Object.keys(CUARTOS), rutas = [...new Set([...sitios, ...cuartos, ...Object.keys(NODOS), ...Object.keys(MUEBLES)])];
    const mirar = (re, valen, que) => { for (const m of limpio.matchAll(re)) for (const n of m.slice(1).filter(Boolean)) if (!valen.includes(n)) mal.push(`línea ${linea(m.index)}: la casa no tiene ${que} «${n}». Hay: ${valen.join(', ')}`); };
    mirar(/\bcasa\.centrar\(\s*['"](\w+)['"]/g, [...cuartos, ...sitios], 'cuarto ni sitio');
    mirar(/\bcasa\.sitio\(\s*['"](\w+)['"]/g, sitios, 'sitio');
    mirar(/\bcasa\.ruta\(\s*['"](\w+)['"]\s*,\s*['"](\w+)['"]/g, rutas, 'punto de ruta');
  }
  const tabla = /const GESTOS = \{([\s\S]*?)\n\};/.exec(base)?.[1];
  if (tabla) { const hay = [...tabla.matchAll(/^ {2}(?:'([^']+)'|([\p{L}\w]+)):/gmu)].map((m) => m[1] || m[2]); for (const m of limpio.matchAll(/\bgesto:\s*'([^']+)'/g)) if (!hay.includes(m[1]) && !DE_ANIMALES.includes(m[1])) mal.push(`línea ${linea(m.index)}: no hay gesto «${m[1]}». Hay: ${hay.join(', ')}`); }
  return mal;
}
