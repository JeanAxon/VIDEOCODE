// Inventario del modo directo: del guion a las piezas que ya existen, sin modelos ni internet. Las palabras se editan en catalogo/sinonimos.json.
import fs from 'node:fs';
import path from 'node:path';
import { CARPETA, buscar, claveDe, escalas, sinTildes, singular } from './directo_catalogo.mjs';

export const MAXIMO = 28; // con títulos y avisos, la salida no pasa de 40 líneas
const GRUPOS = ['personas', 'lugares', 'objetos'];
/** ella, el, amiga y vecino vienen con la base: persona('ella'), sin copiar nada. Los del mismo nombre de otros videos son otros muñecos. */
export const deLibreria = (e) => e.pieza.startsWith('libreria/');
const DE_LIBRERIA = 'libreria/piezas3d';
const CON_GENTE = ['piezas_directo/persona.js', 'piezas_directo/persona_cocina.js']; // los de la base única (libreria/personajes3d); los de videos viejos no llevan sus mejoras y están apartados en el catálogo
const VESTUARIO = new Set(['ropa_epoca', 'abrigo', 'pliegues'].map((n) => `piezas_directo/${n}.js`)); // visten a una persona: van con persona(), no con pieza()
/** Los cuatro de la librería son más realistas: si el guion pide a alguien más, los reemplaza uno de los otros. */
const DOBLES = { ella: ['hija', 'nuera', 'cientifica'], el: ['novio', 'hermano', 'hijo'], amiga: ['nuera', 'hija', 'cientifica'], vecino: ['hermano', 'hijo', 'novio'] };
const ANTES = new Set('el la los las un una unos unas tu tus su sus mi mis este esta ese esa aquel aquella al del'.split(' '));
const ABSTRACTA = /(cion|sion|dad|miento|ncia|ismo|eza|ura|mente|ando|iendo|ado|ido)$/;

export const leerSinonimos = () => JSON.parse(fs.readFileSync(path.join(CARPETA, 'sinonimos.json'), 'utf8'));
// «él» es una persona y «el» no: se separan antes de quitar las tildes.
const norma = (p) => (p === 'él' ? '@el' : singular(sinTildes(p)));
const trocear = (t) => (t.toLowerCase().match(/[\p{L}\d_]+/gu) || []);
const frase = (t) => trocear(t).map(norma).join(' ');

function preparar(sin) {
  const conceptos = new Map(); const de = new Map();
  for (const grupo of GRUPOS) for (const [clave, otras] of Object.entries(sin[grupo])) conceptos.set(frase(clave), { clave, grupo, nombres: [clave, ...otras].map(frase) });
  for (const k of conceptos.keys()) de.set(k, k);
  for (const [k, c] of conceptos) for (const n of c.nombres) if (!de.has(n)) de.set(n, k);
  return { conceptos, de, frases: [...de.keys()].filter((x) => x.includes(' ')).sort((a, b) => b.length - a.length) };
}

/** Lo que nombra el texto: conceptos conocidos (con cuántas veces), palabras que coinciden con una familia y nombres sin conocer. */
export function leerGuion(texto, sin, familias) {
  const { conceptos, de, frases } = preparar(sin);
  const vacias = new Set(sin.vacias.map(frase));
  let todo = ` ${trocear(texto).map(norma).join(' ')} `;
  const dicho = todo;
  const solo = new Map(Object.entries(sin.solo_si).map(([k, v]) => [frase(k), v.map(frase)]));
  const vale = (p) => !solo.has(p) || solo.get(p).some((x) => dicho.includes(` ${x} `));
  for (const f of sin.enganan) todo = todo.replaceAll(` ${frase(f)} `, ' | ');
  const halla = new Map(); const raras = new Set();
  const suma = (k, dichas, grupo) => { const x = halla.get(k) || { clave: k, dicha: dichas, veces: 0, grupo }; x.veces += 1; halla.set(k, x); };
  for (const f of frases) while (todo.includes(` ${f} `)) { suma(de.get(f), f, conceptos.get(de.get(f)).grupo); todo = todo.replace(` ${f} `, ' | '); }
  const p = todo.trim().split(/\s+/);
  const encaja = (d, x) => { const c = sinTildes(d); return c.endsWith('*') ? x.startsWith(c.slice(0, -1)) : x === c; };
  const dichasDeAccion = (x) => Object.values(sin.acciones).some((a) => a.dichas.some((d) => encaja(d, x)));
  p.forEach((x, i) => {
    if (x.length < 3 || /^\d/.test(x) || vacias.has(x) || !vale(x)) return;
    const k = [x, x.replace(/it([oa])$/, '$1')].map((y) => de.get(y)).find(Boolean);
    if (k) suma(k, x, conceptos.get(k).grupo);
    else if (dichasDeAccion(x)) return;
    else if (ANTES.has(p[i - 1]) && x.length > 3) { if (familias.has(x)) suma(x, x, 'objetos'); else if (!ABSTRACTA.test(x)) raras.add(x); }
  });
  const palabras = trocear(texto).map(sinTildes);
  const acciones = Object.entries(sin.acciones).filter(([, a]) => a.dichas.some((d) => palabras.some((x) => encaja(d, x))) && (!a.si || a.si.some((x) => dicho.includes(` ${frase(x)} `)))).map(([accion, a]) => ({ accion, ...a }));
  for (const x of acciones.flatMap((a) => a.sugiere || [])) { const k = de.get(frase(x)); if (k && !halla.has(k)) suma(k, k, conceptos.get(k).grupo); }
  return { halla: [...halla.values()].sort((a, b) => b.veces - a.veces), raras: [...raras], acciones, conceptos, de };
}

const mejor = (l) => [...l].sort((a, b) => deLibreria(b) - deLibreria(a) || Boolean(b.preferida) - Boolean(a.preferida) || (b.estado === 'recomendada') - (a.estado === 'recomendada') || b.fecha.localeCompare(a.fecha))[0];

const mejorPersona = (l) => [...l].sort((a, b) => CON_GENTE.indexOf(a.pieza) - CON_GENTE.indexOf(b.pieza))[0];

/** Una pieza 3D y una 2D por cosa (dos 3D si es un lugar). `necesita` va primero y siempre entra; «-cama» quita una. */
export function proponer({ texto, necesita = [], catalogo, sinonimos = leerSinonimos() }) {
  const buenas = catalogo.filter((e) => e.estado !== 'defectuosa');
  const familias = new Set(buenas.filter((e) => !e.nombre.startsWith('persona ')).map((e) => e.familia));
  const { halla, raras, acciones, conceptos, de } = leerGuion(texto, sinonimos, familias);
  const quita = new Set(necesita.filter((x) => x.startsWith('-')).map((x) => frase(x.slice(1))).map((x) => de.get(x) || x));
  const pedidas = necesita.filter((x) => !x.startsWith('-')).map((x) => { const f = frase(x); const k = de.get(f) || f; return { clave: k, dicha: f, pedida: true, texto: x, grupo: conceptos.get(k)?.grupo || 'objetos' }; });
  const cosas = [...pedidas, ...halla.filter((h) => !pedidas.some((x) => x.clave === h.clave))].filter((c) => !quita.has(c.clave));

  const gente = (n) => mejorPersona(buenas.filter((e) => e.nombre === `persona ${n}` && CON_GENTE.includes(e.pieza)));
  const deCasa = (c) => Object.hasOwn(DOBLES, c.clave.replace('@', '')); const personas = cosas.filter((c) => c.grupo === 'personas');
  const soloLibreria = personas.every(deCasa); const ocupados = new Set(personas.filter((c) => !deCasa(c)).map((c) => c.clave));
  const elegidas = new Map(); const nada = []; const solo2d = []; const fuera = [];
  for (const c of cosas) {
    const nombre = c.texto || conceptos.get(c.clave)?.clave || c.clave;
    const nombres = [...new Set([c.dicha, c.clave, ...(conceptos.get(c.clave)?.nombres || [])])].map((n) => n.replace('@', ''));
    const persona = c.grupo === 'personas';
    const de3d = (n) => buenas.filter((e) => e.dimension !== '2d' && e.familia === n && (persona ? e.nombre.startsWith('persona ') && (soloLibreria ? [DE_LIBRERIA, ...CON_GENTE] : CON_GENTE).includes(e.pieza) : !e.nombre.startsWith('persona ')));
    const tipos = persona ? ['persona'] : c.grupo === 'lugares' ? ['lugar'] : ['objeto', 'animal', 'cerca'];
    const partes = (e) => e.nombre.split(/_/).map((x) => singular(sinTildes(x)));
    const de2d = (n) => tipos.flatMap((g) => buenas.filter((e) => e.dimension === '2d' && e.grupo === g)).filter((e) => e.nombre === n || e.familia === n || partes(e).includes(n)).sort((a, b) => (b.nombre === n) - (a.nombre === n) || (b.familia === n) - (a.familia === n));
    const tres = nombres.map((n) => [n, de3d(n)]).filter(([, l]) => l.length).slice(0, c.grupo === 'lugares' ? 2 : 1).map(([, l]) => ({ ...(persona && !l.some(deLibreria) ? mejorPersona(l) : mejor(l)), variantes: persona ? 0 : l.length - 1 }));
    if (persona && !soloLibreria && deCasa(c)) { const d = DOBLES[c.clave.replace('@', '')].filter((n) => !ocupados.has(n)).map(gente).find(Boolean); if (d) { ocupados.add(d.nombre.slice(8)); tres.splice(0, 1, { ...d, variantes: 0 }); } }
    const dos = nombres.map((n) => de2d(n).find((e) => e.nombre === n)).find(Boolean) || nombres.map((n) => de2d(n)[0]).find(Boolean);
    if (c.pedida && !tres.length && !dos) tres.push(...buscar(catalogo, [sinTildes(c.texto)]).filter((e) => e.nota > 2).slice(0, 2));
    if (!tres.length) (dos ? solo2d : nada).push(nombre);
    const nuevas = [...tres.map((e) => ({ ...e, para: nombre, seccion: e.dimension === '2d' ? '2d' : VESTUARIO.has(e.pieza) ? 'personas' : c.grupo })), ...(dos ? [{ ...dos, para: nombre, seccion: '2d' }] : [])].filter((e) => !elegidas.has(claveDe(e)));
    if (elegidas.size + nuevas.length > MAXIMO) { fuera.push(nombre); continue; }
    for (const e of nuevas) elegidas.set(claveDe(e), e);
  }
  const escala = escalas(catalogo);
  const lista = [...GRUPOS, '2d'].flatMap((s) => [...elegidas.values()].filter((e) => e.seccion === s));
  return { lista: lista.map((e, i) => ({ ...e, n: i + 1, clave: claveDe(e), escala: escala(e) })), nada, solo2d, fuera, raras: raras.filter((x) => !pedidas.some((p) => p.dicha === x)), acciones };
}

const TITULOS = { personas: 'PERSONAS 3D', lugares: 'LUGARES 3D', objetos: 'OBJETOS 3D', '2d': '2D' };
export const corto = (e) => (e.dimension === '2d' ? e.nombre : e.nombre.replace(/^(persona |crear)/, ''));
/** Lo que lee el agente: 40 líneas como mucho. */
export function informe({ lista, nada, solo2d, fuera, raras, acciones }, id) {
  const l = [`[inventario] ${lista.length} piezas que ya existen · fotos en salida/${id}/inventario.jpg (mismo número)`];
  const recorta = (t, n = 300) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
  for (const s of Object.keys(TITULOS)) {
    const suyas = lista.filter((e) => e.seccion === s);
    if (suyas.length) l.push(TITULOS[s]);
    for (const e of suyas) {
      const datos = e.dimension === '2d' ? `${e.grupo}` : e.nombre.startsWith('persona ') ? 'persona' : VESTUARIO.has(e.pieza) ? 'ropa para una persona adulta' : `${e.mide.map((x) => Number((x * (e.escala || 1)).toFixed(2))).join(' × ')} m${e.escala ? ` con escala ${e.escala}` : ' (escala sin saber: compárala)'}`;
      l.push(`${e.n}. ${e.preferida ? '★ ' : ''}${corto(e)}${sinTildes(e.para) === sinTildes(corto(e)) ? '' : ` (para «${e.para}»)`} · ${datos}${e.variantes ? ` · ${e.variantes} más: --familia=${e.familia}` : ''}`);
    }
  }
  const conPose = acciones.filter((a) => a.en3d || a.en2d);
  if (conPose.length) l.push(recorta(`Acciones: ${conPose.map((a) => `${a.accion} → ${[a.en3d, a.en2d && `2D ${a.en2d}`].filter(Boolean).join(' o ')}`).join(' · ')}`, 600));
  if (nada.length) l.push(recorta(`No hay nada para: ${nada.join(', ')} (toca dibujarlo)`));
  if (solo2d.length) l.push(recorta(`Solo en 2D: ${solo2d.join(', ')} (en 3D toca dibujarlo)`));
  if (raras.length) l.push(recorta(`Sin conocer (si hay que verlo, ponlo en "necesita"): ${raras.slice(0, 10).join(', ')}`));
  if (fuera.length) l.push(recorta(`No cupieron: ${fuera.join(', ')} (ponlas en "necesita")`));
  l.push(`Elige: npm run directo -- --proyecto=${id} --paso=inventario --usar=${lista.slice(0, 2).map((e) => e.n).join(',') || '3,7'}`);
  return l;
}

/* ---------- los import en escenas.js */
const ABRE = '// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js'; const CIERRA = '// </inventario>';
const NOMBRE = /^[A-Za-z_$][\w$]*$/;
/**
 * Pone (o rehace) el bloque de import. `elegidas`: fichas del inventario; `talleres`: [{ video, ruta }] de los que piden prestar();
 * `ocupados`: nombres que ya declara la base. Dos piezas con el mismo nombre no chocan: la segunda lleva otro.
 */
export function ponerImport(codigo, elegidas, { talleres = [], ocupados = [] } = {}) {
  const i = codigo.indexOf('// <inventario>'); const j = codigo.indexOf(CIERRA);
  const resto = i >= 0 && j > i ? codigo.slice(0, i) + codigo.slice(j + CIERRA.length).replace(/^\n/, '') : codigo;
  const usados = new Set([...ocupados, ...[...resto.matchAll(/^(?:const|let|var|function|class)\s+([\w$]+)/gm)].map((m) => m[1])]);
  for (const m of resto.matchAll(/^import\s*\{([^}]*)\}/gm)) for (const x of m[1].split(',')) usados.add(x.trim().split(/\s+as\s+/).pop());
  const libre = (n) => { let x = n; for (let k = 2; usados.has(x); k += 1) x = `${n}${k}`; usados.add(x); return x; };
  const lineas = []; const uso = []; const importado = new Map(); const crea = new Map();
  const importar = (ruta, nombre) => { const k = `${ruta}#${nombre}`; if (!importado.has(k)) { const x = libre(nombre); importado.set(k, x); lineas.push(`import { ${x === nombre ? nombre : `${nombre} as ${x}`} } from '${ruta}';`); } return importado.get(k); };
  const rutaDe = (e) => { const [video, ...r] = e.pieza.split('/'); return `../../utileria/_reuso/${video}/utileria/${r.join('/')}`; };
  for (const e of elegidas) {
    if (e.dimension === '2d') { if (e.crea && !crea.has(e.crea)) { crea.set(e.crea, 1); uso.push(`//   ${e.crea}  // fuera de los planos`); } uso.push(`//   dibujo(${e.llamada});  // 2D, dentro de un plano`); continue; }
    if (e.nombre.startsWith('persona ')) {
      const quien = e.nombre.slice(8); const ropa = e.llamada.match(/ropa: '(\w+)'/)?.[1];
      if (deLibreria(e)) { uso.push(`//   ${quien}: persona('${quien}')`); continue; }
      uso.push(`//   ${quien}: persona('${quien}', { crear: ${importar(rutaDe(e), 'crearPersona')}${ropa ? `, ropa: '${ropa}'` : ''} })`); continue;
    }
    if (VESTUARIO.has(e.pieza)) { uso.push(`//   persona('novio', { crear: ${importar(rutaDe(e), e.nombre)} })  // o hija, hijo, madre, hermano`); continue; }
    const [, funcion, dentro, cola] = e.llamada.match(/^([\w$]+)\((.*)\)(\.\w+)?$/s) || [];
    if (!funcion || !NOMBRE.test(funcion)) throw new Error(`No sé importar «${e.clave}»: usa --paso=piezas --usar=${e.pieza}`);
    const f = importar(rutaDe(e), funcion); const lugar = e.escala && e.escala !== 1 ? `, [0, 0, 0], 0, ${e.escala}` : '';
    const suelta = cola && !['.grupo', '.g'].includes(cola) ? cola : '';
    uso.push(dentro === 'grupo' ? `//   const ${funcion}G = new T.Group(); ${f}(${funcion}G); pieza(${funcion}G${lugar});` : `//   pieza(${f}(${dentro})${suelta}${lugar})`);
  }
  for (const { ruta } of talleres) uso.push(`//   prestar(${importar(ruta, 'taller')})  // lo primero de escenario()`);
  if (!elegidas.length) return resto;
  return `${[ABRE, ...lineas, '// Cómo se usa (3D, en escenario()):', ...uso, CIERRA].join('\n')}\n${resto}`;
}
