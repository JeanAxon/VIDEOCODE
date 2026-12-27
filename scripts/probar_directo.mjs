// Pruebas del modo directo, sin navegador: qué planos cambia cada corrección y el catálogo de piezas.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CARPETA, aprobar, buscar, claveDe, deFamilia, familiaDe, leerCatalogo, marcar, porGuardar, sumar, sumar2d } from './directo_catalogo.mjs';
import { informe, leerSinonimos, ponerImport, proponer } from './directo_inventario.mjs';
import { dibujar2d, lista2d } from '../.agents/skills/vc-directo/catalogo/lista2d.mjs';
import { separar, huellas } from '../.agents/skills/vc-directo/base/planos.mjs';

const CUERPOS = ["(t, u) => { dos(u); }", "(t, u) => { cu(w, 9, -1); }", "(t, u) => { cu(m, 9, -1); }"];
const armar = (cuerpos = CUERPOS, { cabecera = '// plan', extra = '', pared = 1 } = {}) => `${cabecera}
const PARED = ${pared};
function escenario() { mesh(PARED); }
function planos({ at, add }) {
${extra}
${cuerpos.map((c, i) => `  add(at(${i + 1}), ${c});`).join('\n')}
}
`;
const voz = () => ({ subtitulos: [0, 2, 4].map((s) => ({ palabras: [['a', s, s + 1]], fin: s + 1 })), volumen: Array(180).fill(0.1), partes: [], dur: 6 });
const marcas = (codigo, cuerpos = CUERPOS, v = voz(), comun = 'x') => huellas({ codigo, comun, info: { voz: v, planos: cuerpos.map((c, i) => ({ codigo: c, inicio: i * 2, desde: i * 60, hasta: (i + 1) * 60 })) } });
const distintos = (a, b) => a.flatMap((x, i) => (x === b[i] ? [] : [i + 1]));
const base = marcas(armar());

test('separa los planos directos y deja en común los de un bucle', () => {
  const { planos, resto } = separar(armar(CUERPOS, { extra: '  for (let i = 0; i < 3; i++) add(i, (t, u) => { dos(i); });' }));
  assert.equal(planos.size, 3);
  assert.match(resto, /dos\(i\)/);
  assert.doesNotMatch(resto, /cu\(w/);
});
test('cambiar un plano solo cambia ese', () => {
  const c = [CUERPOS[0], '(t, u) => { cu(w, 8, -1); }', CUERPOS[2]];
  assert.deepEqual(distintos(base, marcas(armar(c), c)), [2]);
});
test('un comentario no cambia nada; el escenario o un archivo común, todo', () => {
  assert.deepEqual(distintos(base, marcas(armar(CUERPOS, { cabecera: '// otro plan\n// con más líneas' }))), []);
  assert.deepEqual(distintos(base, marcas(armar(CUERPOS, { pared: 2 }))), [1, 2, 3]);
  assert.deepEqual(distintos(base, marcas(armar(), CUERPOS, voz(), 'y')), [1, 2, 3]);
});
test('una palabra o el volumen solo cambian los planos de ese tramo', () => {
  const palabra = voz(); palabra.subtitulos[1].palabras[0][0] = 'b';
  assert.deepEqual(distintos(base, marcas(armar(), CUERPOS, palabra)), [2]);
  const fuerte = voz(); fuerte.volumen[175] = 0.5;
  assert.deepEqual(distintos(base, marcas(armar(), CUERPOS, fuerte)), [3]);
});
test('ante la duda, todo: at() guardado aparte y variables de fuera', () => {
  const codigo = armar(CUERPOS, { extra: "  const golpe = at(3, 'x');" });
  const fuerte = voz(); fuerte.volumen[175] = 0.5;
  assert.deepEqual(distintos(marcas(codigo), marcas(codigo, CUERPOS, fuerte)), [1, 2, 3]);
  const toca = (n) => [`(t, u) => { cuenta = ${n}; }`, CUERPOS[1], CUERPOS[2]];
  assert.equal(separar(armar(toca(1))).planos.size, 2);
  assert.deepEqual(distintos(marcas(armar(toca(1)), toca(1)), marcas(armar(toca(2)), toca(2))), [1, 2, 3]);
});
test('un plano que lee at() dentro depende de toda la voz', () => {
  const c = [CUERPOS[0], "(t, u) => { dos(t - at(3, 'x')); }", CUERPOS[2]];
  const lejos = voz(); lejos.partes = [1];
  assert.deepEqual(distintos(marcas(armar(c), c), marcas(armar(c), c, lejos)), [2]);
});

/* ---------- catálogo de piezas */
function banco(t) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'directo-cat-'));
  t.after(() => fs.rmSync(raiz, { recursive: true, force: true }));
  const poner = (rel, texto) => { const f = path.join(raiz, 'proyectos', 'directo_a', rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, texto); };
  poner('motor/web/formas.js', 'export const mesh = 1;\n');
  poner('utileria/mesas.js', "// Muebles.\nimport { mesh } from '../motor/web/formas.js';\n/** Mesa redonda de café. */\nexport function crearMesaRedonda() {}\n/** Pastel de boda (familia: postre). */\nexport function crearPastel() {}\n");
  return { raiz, poner };
}
const ficha = (pieza, nombre, extra = {}) => ({ pieza, nombre, llamada: `${nombre}()`, mide: [1, 1, 1], base: 0, descripcion: 'Muebles.', foto: `${nombre}.jpg`, ...extra });
const vieja = ficha('otro/x.js', 'crearMesa', { video: 'otro', fecha: '2026-01-01', estado: 'recomendada', familia: 'mesa', huella: 'h' });
const guardar = (raiz, catalogo, { fallos = [], hechas, fecha = '2026-12-27' } = {}) => {
  const p = porGuardar({ video: 'directo_a', catalogo, raiz });
  const nuevas = p.piezas.flatMap((x) => x.exporta.map((n) => ficha(x.pieza, n))).filter((e) => !hechas || hechas.includes(e.nombre));
  return { ...sumar({ catalogo, piezas: p.piezas, nuevas, fallos, perdidas: p.perdidas, fecha, raiz }), p };
};
const de = (c, nombre) => c.find((e) => e.nombre === nombre);

test('guardar suma lo nuevo sin tocar lo demás, y no repite lo que no cambió', (t) => {
  const { raiz } = banco(t);
  const { catalogo } = guardar(raiz, [vieja]);
  assert.equal(catalogo.length, 3);
  assert.deepEqual(de(catalogo, 'crearMesa'), vieja);
  assert.deepEqual([de(catalogo, 'crearMesaRedonda').familia, de(catalogo, 'crearMesaRedonda').descripcion, de(catalogo, 'crearMesaRedonda').estado], ['mesa', 'Mesa redonda de café.', 'sin_revisar']);
  assert.equal(de(catalogo, 'crearPastel').familia, 'postre');
  assert.equal(porGuardar({ video: 'directo_a', catalogo, raiz }).piezas.length, 0);
});
test('cambiar una pieza o lo que importa la devuelve a sin_revisar; lo aprobado sin cambios se queda', (t) => {
  const { raiz, poner } = banco(t);
  const { catalogo, aprobadas } = aprobar(guardar(raiz, [vieja]).catalogo, 'directo_a');
  assert.equal(aprobadas.length, 2);
  poner('motor/web/formas.js', 'export const mesh = 2;\n');
  const r = guardar(raiz, catalogo, { fecha: '2026-12-28' });
  assert.equal(r.cambios.cambiadas.length, 2);
  assert.deepEqual([de(r.catalogo, 'crearPastel').estado, de(r.catalogo, 'crearPastel').fecha, de(r.catalogo, 'crearMesa').estado], ['sin_revisar', '2026-12-28', 'recomendada']);
});
test('lo que desaparece o deja de construirse se queda como defectuoso, y no se reintenta', (t) => {
  const { raiz, poner } = banco(t);
  const { catalogo } = guardar(raiz, []);
  poner('utileria/mesas.js', "import { mesh } from '../motor/web/formas.js';\nexport function crearMesaRedonda() {}\n");
  const r = guardar(raiz, catalogo);
  assert.equal(r.catalogo.length, 2);
  assert.match(de(r.catalogo, 'crearPastel').motivo, /ya no está/);
  assert.equal(porGuardar({ video: 'directo_a', catalogo: r.catalogo, raiz }).piezas.length, 0);
  fs.rmSync(path.join(raiz, 'proyectos', 'directo_a', 'utileria', 'mesas.js'));
  assert.match(de(guardar(raiz, r.catalogo).catalogo, 'crearMesaRedonda').motivo, /ya no existe/);
});
test('si falla la construcción se avisa y se vuelve a intentar; un nombre reservado se dice', (t) => {
  const { raiz, poner } = banco(t);
  poner('utileria/banco_plaza.js', "import * as T from 'three';\nexport function crearBanca() {}\n");
  const r = guardar(raiz, [], { hechas: ['crearPastel'], fallos: [{ pieza: 'directo_a/mesas.js', nombre: 'crearMesaRedonda', motivo: 'x' }] });
  assert.equal(r.catalogo.length, 1);
  assert.equal(porGuardar({ video: 'directo_a', catalogo: r.catalogo, raiz }).piezas.length, 1);
  assert.deepEqual(r.p.omitidas.map((o) => o.pieza), ['directo_a/banco_plaza.js']);
});
test('buscar: recomendadas primero, una por familia con sus variantes, y las defectuosas solo con --todas', () => {
  const c = [vieja, ...['crearMesaAlta', 'crearMesaRota', 'crearSilla'].map((n) => ({ ...vieja, nombre: n, llamada: `${n}()`, estado: 'sin_revisar', fecha: '2026-12-01', familia: familiaDe(n) }))];
  const roto = marcar(c, 'otro/x.js#crearMesaRota', 'coja');
  const r = buscar(roto, ['mesas']);
  assert.deepEqual(r.map((e) => [e.nombre, e.variantes]), [['crearMesa', 1]]);
  assert.equal(deFamilia(roto, 'Mesas').length, 2);
  assert.equal(deFamilia(roto, 'mesa', { todas: true }).length, 3);
  assert.equal(aprobar(roto, 'otro').catalogo.find((e) => e.nombre === 'crearMesaRota').estado, 'defectuosa');
  assert.throws(() => marcar(c, 'otro/x.js#nada', 'x'), /No está/);
  assert.equal(buscar([...c, { ...vieja, nombre: 'mesa', dimension: '2d' }], ['mesa']).length, 2);
});
test('el catálogo real está completo: ninguna ficha sin foto ni datos', () => {
  const c = leerCatalogo();
  assert.ok(c.length >= 585);
  assert.equal(new Set(c.map(claveDe)).size, c.length);
  for (const e of c) {
    assert.ok(e.video && e.fecha && e.familia && ['sin_revisar', 'recomendada', 'defectuosa'].includes(e.estado) && (e.estado !== 'defectuosa' || e.motivo), claveDe(e));
    assert.ok(fs.existsSync(path.join(CARPETA, 'fotos', e.foto)), e.foto);
  }
});

/* ---------- inventario */
const propuesta = (texto, necesita) => proponer({ texto, necesita, catalogo: leerCatalogo() });
const para = (r) => r.lista.map((e) => e.para);
test('del guion salen personas, cosas y plurales; las frases hechas y las palabras vacías no', () => {
  const r = propuesta('El doctor duerme boca abajo. Ella lava los platos con otra esponja sobre la mesa.');
  for (const x of ['médico', 'ella', 'plato', 'mesa', 'esponja', 'cama']) assert.ok(para(r).includes(x), x);
  assert.ok(!r.lista.some((e) => /boca|sobre|otra|telescopio/i.test(e.nombre)));
  assert.ok(!para(propuesta('El perro duerme.')).includes('el'));
  assert.ok(para(propuesta('Él duerme.')).includes('el'));
});
test('un sinónimo sirve, y las palabras engañosas dependen del resto del guion', () => {
  assert.ok(propuesta('La abuela cocina.').lista.some((e) => e.nombre === 'persona suegra'));
  assert.ok(!propuesta('La columna queda derecha.').lista.length);
  assert.ok(propuesta('La columna de la casa se rompió en el terremoto.').lista.some((e) => e.familia === 'columna'));
});
test('necesita manda: va primero, quita con «-» y dice lo que falta', () => {
  const r = propuesta('Ella mira la mesa.', ['cachivache', 'taza', '-mesa']);
  assert.ok(para(r).includes('taza') && !para(r).includes('mesa'));
  assert.deepEqual(r.nada, ['cachivache']);
});
test('la salida nunca pasa de 40 líneas ni propone defectuosas', () => {
  const s = leerSinonimos();
  const r = propuesta(['personas', 'lugares', 'objetos'].flatMap((g) => Object.keys(s[g])).map((x) => `la ${x}`).join('. ') + ' duerme camina discute');
  assert.ok(informe(r, 'x').length <= 40);
  assert.ok(r.fuera.length && r.lista.every((e) => e.estado !== 'defectuosa'));
});
test('los import: un bloque que se rehace igual, sin nombres repetidos', () => {
  const [a, b] = ['uno', 'dos'].map((v) => ({ ...ficha(`${v}/mesas.js`, 'crearMesa'), clave: v, dimension: '3d', escala: 0.5 }));
  const dos = ponerImport('const VIDEO = {};\n', [a, b], { ocupados: ['mesh'] });
  assert.match(dos, /import \{ crearMesa \} from '..\/..\/utileria\/_reuso\/uno/);
  assert.match(dos, /import \{ crearMesa as crearMesa2 \}/);
  assert.equal(ponerImport(dos, [a, b], { ocupados: ['mesh'] }), dos);
  assert.equal(ponerImport(dos, []), 'const VIDEO = {};\n');
  assert.match(ponerImport('function crearMesa() {}\n', [a]), /as crearMesa2/);
  assert.doesNotThrow(() => separar(`${dos}\nfunction planos() {}`));
});
test('todo lo 2D está en el catálogo y su línea dibuja; sumarlo no toca lo 3D', () => {
  const c = leerCatalogo();
  const claves = new Set(c.map(claveDe));
  for (const e of lista2d()) { assert.ok(claves.has(claveDe(e)), `falta ${claveDe(e)}: --paso=catalogo2d`); dibujar2d(e); }
  const tres = c.filter((e) => e.dimension === '3d');
  assert.ok(tres.length >= 585 && c.every((e) => e.dimension));
  assert.deepEqual(sumar2d(c, [], '2026-01-01'), tres);
});
