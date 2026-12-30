// Pruebas del modo directo, sin navegador: qué planos cambia cada corrección y el catálogo de piezas.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CARPETA, aprobar, aprobarTodo, buscar, claveDe, deFamilia, familiaDe, leerCatalogo, marcar, porGuardar, sumar, sumar2d } from './directo_catalogo.mjs';
import { DESTINO as ACTUACION, fabricar as fabricarActuacion } from './generar_actuacion3d.mjs';
import { informe, leerSinonimos, ponerImport, proponer } from './directo_inventario.mjs';
import { dibujar2d, lista2d } from '../.agents/skills/vc-directo/catalogo/lista2d.mjs';
import { MAXIMO, anotar, deLaSkill, elegir, leer, texto } from './directo_lecciones.mjs';
import * as T from 'three';
import * as arbolDeMallas from 'three-mesh-bvh';
import { crearMedidor, contarGestos } from '../.agents/skills/vc-directo/base/web/contacto.js';
import { controlar } from '../.agents/skills/vc-directo/base/web/historia.js';
import { cosasDelGuion, ordenesDe } from './directo_historia.mjs';
import { anotarRevision, huellaVideo, motivoFreno, separarAvisos } from './directo_graves.mjs';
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
test('aprobar todo: pasa lo sin revisar, no toca lo defectuoso, y lo visto por el dueño sigue primero', () => {
  const c = [{ ...vieja, preferida: true, fecha: '2020-01-01' }, { ...vieja, nombre: 'crearMesaNueva', estado: 'sin_revisar' }, { ...vieja, nombre: 'crearMesaRota', estado: 'defectuosa', motivo: 'coja' }];
  const r = aprobarTodo(c);
  assert.deepEqual(r.catalogo.map((e) => e.estado), ['recomendada', 'recomendada', 'defectuosa']);
  assert.equal(r.aprobadas.length, 1);
  assert.equal(buscar(r.catalogo, ['mesa'])[0].nombre, 'crearMesa');
});
test('los movimientos para los demás modos están al día con la base de Flash', () => {
  assert.equal(fs.readFileSync(ACTUACION, 'utf8'), fabricarActuacion(), 'Corre npm run actuacion:generar');
  assert.match(fabricarActuacion(), /^import \{ crearCieloNoche \}/m, 'el cielo de noche de las ventanas va importado también fuera de Flash');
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
test('personas: primero las corregidas, sin mezclar las cuatro de la librería con las demás', () => {
  const quienes = (t) => propuesta(t).lista.filter((e) => e.nombre.startsWith('persona ') && e.dimension !== '2d');
  assert.ok(quienes('Ella saluda a su vecino.').every((e) => e.pieza.startsWith('libreria/')));
  const r = quienes('Ella saluda a su suegra y a su hija.');
  assert.ok(r.length === 3 && r.every((e) => e.pieza.startsWith('piezas_directo/')), r.map(claveDe).join());
  assert.equal(new Set(r.map((e) => e.nombre)).size, 3);
  assert.ok(propuesta('Un romano camina.').lista.some((e) => e.nombre === 'crearRomano' && e.seccion === 'personas'));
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
const cubo = (x, y, z, ...en) => { const o = new T.Mesh(new T.BoxGeometry(x, y, z, 4, 4, 4), new T.MeshBasicMaterial({ side: T.DoubleSide })); o.position.set(...en); o.updateMatrixWorld(true); return o; };
/** Mano de mentira: un taco de 4 cm de medio lado, delante de la muñeca. */
const manoEn = (...en) => { const mano = new T.Group(); mano.interior = new T.Group(); mano.add(mano.interior); mano.interior.add(new T.Mesh(new T.BoxGeometry(.04, .04, .04, 6, 6, 6).translate(0, 0, .06), new T.MeshBasicMaterial())); mano.position.set(...en); mano.updateMatrixWorld(true); return mano; };
const cerca = (a, b, m = .006) => assert.ok(Math.abs(a - b) <= m, `${a} debía ser ${b}`);

test('contacto: mide el hueco y lo hundido en la superficie, no en la caja', () => {
  const M = crearMedidor(arbolDeMallas), caja = cubo(.2, .2, .2, 0, 0, 0);
  cerca(M.contacto(manoEn(0, 0, -.23), caja).hueco, .05); cerca(M.contacto(manoEn(0, 0, -.18), caja).hueco, 0); cerca(M.contacto(manoEn(0, 0, -.13), caja).hundido, .05);
  const tela = new T.Mesh(new T.PlaneGeometry(.4, .4, 8, 8), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  assert.equal(M.contacto(manoEn(0, 0, -.06), tela).hundido, 0); cerca(M.contacto(manoEn(0, 0, -.13), tela).hueco, .05);
  tela.geometry.translate(0, 0, .04); cerca(M.contacto(manoEn(0, 0, -.13), tela).hueco, .09); // la tela se movió: el árbol se ajusta
  tela.visible = false; assert.equal(M.contacto(manoEn(0, 0, 0), tela).hueco, null);
  const olla = new T.Mesh(new T.LatheGeometry([[0, 0], [.2, 0], [.2, .3], [.19, .3], [.19, .01], [0, .01]].map((q) => new T.Vector2(...q)), 32), new T.MeshBasicMaterial());
  assert.equal(M.metido([new T.Vector3(0, .15, 0)], olla), 0); // dentro de su caja, pero en el hueco de la olla
});
test('cruce: apoyado calla; clavado avisa, también en algo fino', () => {
  const M = crearMedidor(arbolDeMallas), mesa = cubo(1, .1, .6, 0, 0, 0), tabla = cubo(1, .015, .6, 0, 3, 0);
  assert.ok(M.cruce(cubo(.2, .2, .2, 0, .15, 0), mesa) < .02); assert.ok(M.cruce(cubo(.2, .2, .2, 0, .145, 0), mesa) < .02); assert.ok(M.cruce(cubo(.2, .2, .2, 0, .07, 0), mesa) >= .02);
  assert.ok(M.cruce(cubo(.2, .2, .2, 0, 3.1075, 0), tabla) < .02); assert.ok(M.cruce(cubo(.2, .2, .2, 0, 3, 0), tabla) >= .04);
  assert.equal(M.cruce(cubo(.2, .2, .2, 0, 1, 0), mesa), 0);
});
test('ropa: la pierna sale por el bajo sin aviso y avisa si atraviesa la falda', () => {
  const M = crearMedidor(arbolDeMallas), pieza = (g, padre) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide })); padre.add(m); return m; };
  const tubo = (r, a, b) => { const p = [], I = []; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 16; j++) { const q = j / 16 * Math.PI * 2; p.push(Math.sin(q) * r, a + (b - a) * i / 20, Math.cos(q) * r); if (i < 20 && j < 16) { const k = i * 17 + j; I.push(k, k + 1, k + 17, k + 17, k + 1, k + 18); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(I); return g; };
  const grupo = new T.Group(), torso = new T.Group(), cabeza = new T.Group(); grupo.add(torso); torso.add(cabeza);
  pieza(new T.LatheGeometry([[.2, .1], [.26, -.25], [.3, -.55], [.29, -.56], [.24, -.42]].map((q) => new T.Vector2(...q)), 48), grupo); // con dobladillo por dentro
  const pierna = (s) => { const g = new T.Group(); g.position.x = s * .1; grupo.add(g); return { s, g, muslo: pieza(tubo(.08, 0, -.5), g), canilla: pieza(tubo(.06, -.48, -1), g) }; }, piernas = [pierna(-1), pierna(1)];
  const p = { grupo, torso, cabeza, piernas, brazos: [] }; grupo.updateMatrixWorld(true); M.vestir(p);
  assert.deepEqual(M.enSuRopa(p), []);
  piernas[1].g.rotation.x = -.6; grupo.updateMatrixWorld(true); const r = M.enSuRopa(p);
  assert.equal(r.length, 1); assert.equal(r[0].quien, 'la pierna izquierda'); assert.ok(r[0].h >= .02);
});

/* ---------- lecciones */
test('lecciones: salen las diez de la skill, se filtran por tema y sin coincidencias salen todas', () => {
  const skill = deLaSkill(); assert.equal(skill.length, 10);
  const suyas = [{ numero: 1, dice: 'solo se infla', regla: 'Que nazca en un punto.', temas: ['espuma'], veces: 1 }, { numero: 2, dice: 'flota', regla: 'Pegada a la tela.', temas: ['mancha'], veces: 2 }];
  assert.deepEqual(elegir(suyas, [], 'Espumas').suyas.map((l) => l.numero), [1]);
  assert.equal(elegir(suyas, skill, 'zzz').skill.length, 10);
  assert.match(texto({ suyas, skill: [] }), /2\. Pegada a la tela\. \(dijo: «flota», 2 veces\)/);
  assert.ok(texto({ suyas: leer(), skill }).length < 5000, 'leerlas todas debe seguir siendo barato');
});
test('leccion: exige sus palabras, regla y temas; la repetida suma una vez y hay un máximo', () => {
  const d = { dice: 'flota', regla: 'Pegada a la tela.', temas: 'mancha,tela', fecha: '2026-12-27', video: 'x' };
  const { lista } = anotar([], d); assert.equal(lista[0].numero, 1);
  const otra = anotar(lista, { ...d, regla: 'pegada a la TELA.' }); assert.equal(otra.lista.length, 1); assert.equal(otra.leccion.veces, 2);
  for (const falta of ['dice', 'regla', 'temas']) assert.throws(() => anotar([], { ...d, [falta]: '' }), /Falta/);
  assert.throws(() => anotar(Array.from({ length: MAXIMO }, (_, i) => ({ ...lista[0], numero: i + 1, regla: `r${i}` })), d), /une dos/);
});
test('gestos: dos veces calla y a la tercera avisa; uno que sigue tras un corte es el mismo', () => {
  const avisos = (veces, hueco) => { const c = contarGestos(), l = []; for (let v = 0; v < veces; v++) for (let q = 0; q < 15; q++) l.push(...c(v * (1 + hueco) + q / 15, [{ p: 'ana', gesto: 'señalar' }])); return l.map((x) => x.vez); };
  assert.deepEqual(avisos(2, 2), []);
  assert.deepEqual(avisos(3, 2), [3]);
  assert.deepEqual(avisos(4, 0), []);
});

/* ---------- control de historia */
const vozH = { dur: 8, lines: [{ words: [['Lavas', 0, .5], ['la', .5, .6], ['túnica.', .6, 1]] }, { words: [['Y', 4, 4.2], ['echas', 4.2, 4.6], ['los', 4.6, 4.8], ['calzones.', 5, 6]] }] };
const fila = (en, mas = {}) => ({ en, se_ve: 'x', lugar: 'río', encuadre: `medio ${en[0] * 20} 0`, causa: 'x', personas: { tu: { ropa: 'verde', donde: 'río', hace: 'lava' } }, objetos: ['tunica'], ...mas });
const tablaH = (dos = {}, tres = {}) => ({ nombra: { túnica: 'tunica', calzones: 'calzones' }, planos: [fila([1], { estado: { mancha: 'verde' } }), fila([2], dos), fila([2, 'calzones'], { encuadre: 'primer 0 0', objetos: ['calzones'], ...tres })] });
test('historia: una tabla correcta calla', () => assert.deepEqual(controlar(tablaH(), vozH, ['tunica', 'calzones']), []));
test('historia: avisa de lo que cambia sin motivo, y calla si está anotado', () => {
  const mal = { estado: { mancha: 'blanca' }, personas: { tu: { ropa: 'camisa', donde: 'casa', hace: 'lava' } } };
  assert.equal(controlar(tablaH(mal, { personas: {} }), vozH).length, 3); // mancha, ropa y sitio
  assert.deepEqual(controlar(tablaH({ ...mal, cambia: { mancha: 'x', tu: 'x' } }, { personas: {} }), vozH), []);
});
test('historia: objeto dicho que no se ve, tarde o sin decir cuál', () => {
  assert.match(controlar(tablaH({}, { objetos: [] }), vozH)[0], /5\.0 s · dice «calzones» y no se ve$/);
  const tarde = structuredClone(vozH); tarde.lines[1].words.splice(3, 0, ['calzones', 4.4, 4.5]); // el objeto llega en la segunda vez
  assert.match(controlar(tablaH({}, { en: [2, 'calzones', 2] }), tarde)[0], /sale 0\.[56] s tarde/);
  const t = tablaH(); delete t.nombra.calzones; assert.match(controlar(t, vozH, ['calzones'])[0], /"nombra" no dice/);
  assert.ok(cosasDelGuion('Y echas los calzones con los trapos').includes('calzones'));
});
test('historia: causa, unión, dos acciones, encuadre y gesto repetidos', () => {
  const di = (dos) => controlar(tablaH(dos), vozH).join('\n');
  assert.match(di({ causa: '' }), /falta "causa"/); assert.match(di({ lugar: 'casa' }), /falta "une"/);
  assert.match(di({ personas: { tu: { ropa: 'verde', donde: 'río', hace: 'pisa y vierte' } } }), /dos cosas a la vez/);
  const p = (n) => ({ planos: Array.from({ length: n }, (_, i) => fila([1], { encuadre: i % 2 ? 'amplio 0 0' : 'medio 0 0', personas: { tu: { ropa: 'a', donde: 'b', hace: 'c', gesto: i % 2 ? '' : 'pensar' } } })) });
  assert.deepEqual(controlar(p(4), null), []); assert.equal(controlar(p(5), null).length, 2);
});
test('medir: cuenta las órdenes de ese proyecto y no las de otro que empieza igual', () => {
  const l = (c, h) => JSON.stringify({ timestamp: h, message: { content: [{ type: 'tool_use', name: 'Bash', input: { command: c } }] } });
  const r = ordenesDe('ropa', [[l('npm run directo -- --proyecto=ropa --paso=voz', '2026-01-01T10:00:00Z'), l('npm run directo -- --proyecto=ropa_2 --paso=voz', '2026-01-01T11:00:00Z')].join('\n')]);
  assert.deepEqual(r, { ordenes: 1, desde: '2026-01-01T10:00:00Z', hasta: '2026-01-01T11:00:00Z' });
});

/* ---------- freno por avisos graves */
const informeR = (tabla, dibujo) => `HISTORIA · ${tabla.length ? `${tabla.length} avisos\n${tabla.join('\n')}` : 'todo lo prometido se ve'}\n\nDIBUJO\n${dibujo.length ? dibujo.join('\n') : 'sin avisos'}\n(40 s de video revisados en 12 s)`;
test('graves: separa lo que se ve roto de lo que solo molesta', () => {
  const graves = ['plano 3 (4.0 s): promete «olla» y está fuera de cuadro', 'voz 5.0 s: dice «olla» y olla no se ve a tiempo (lo tapa ana)', 'falta historia.json: no se compara lo prometido con lo dibujado'];
  const leves = ['plano 4 (6.0 s): promete «taza» y se ve diminuto', 'voz 7.0 s: dice «taza» y taza no se ve a tiempo (casi no asoma)'];
  const gravesD = ['cabeza de ana cortada', 'el texto «HOLA» tapa la cara de ana', 'personajes congelados 2 s', 'la cabeza de ana se mete en la mesa 3 cm', 'mano derecha de ana sin tocar la olla: hueco de 9 cm', 'la olla y la mesa se cruzan 4 cm', 'mano izquierda de ana en la olla, que no se ve', 'salto brusco de la mano de ana', 'un aviso que aún no existe'];
  const levesD = ['encuadre igual al del plano anterior', '«señalar» sale ya 3 veces en el video: cambia el gesto', 'mano derecha de ana sin tocar la olla: hueco de 3 cm', 'mano derecha de ana se mete en la mesa 2 cm', 'salto brusco de la animación'];
  const con = (l) => l.map((x) => `1.0–2.0 s · ${x}`);
  assert.deepEqual(separarAvisos(informeR([...graves, ...leves], con([...gravesD, ...levesD]))), { graves: [...graves, ...con(gravesD)], leves: [...leves, ...con(levesD)] });
  assert.deepEqual(separarAvisos(informeR([], [])), { graves: [], leves: [] });
  assert.equal(separarAvisos(informeR([], ['… y 12 avisos más'])).graves.length, 1);
  assert.throws(() => separarAvisos(undefined), /no terminó bien/);
});
test('graves: sin revisión al día o con un grave no hay video; los leves no frenan', (t) => {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_graves_')); t.after(() => fs.rmSync(raiz, { recursive: true, force: true }));
  const poner = (f, x) => { fs.mkdirSync(path.dirname(path.join(raiz, f)), { recursive: true }); fs.writeFileSync(path.join(raiz, f), x); };
  const freno = (o) => motivoFreno('v', { raiz, ...o });
  const revisar = (dibujo) => anotarRevision('v', informeR([], dibujo), huellaVideo('v', raiz), raiz);
  poner('proyectos/v/motor/escenas.js', 'a');
  assert.match(freno(), /Falta la revisión/);
  revisar(['1.0–2.0 s · cabeza de ana cortada']);
  assert.match(freno(), /1 aviso\(s\) grave[\s\S]*cortada/); assert.equal(freno({ aceptados: true }), null);
  revisar(['1.0–2.0 s · encuadre igual al del plano anterior']);
  assert.equal(freno(), null);
  poner('proyectos/v/motor/web/main.js', 'lo rehace preparar'); assert.equal(freno(), null);
  poner('proyectos/v/motor/escenas.js', 'b');
  assert.match(freno({ aceptados: true }), /cambió después/);
});

// Fuera del navegador nadie traduce «@libreria/…»: sin esto, la importación fallaba y las pruebas de física no corrían.
(await import('node:module')).registerHooks({ resolve: (nombre, contexto, sigue) => sigue(nombre.startsWith('@libreria/') ? new URL(`../libreria/${nombre.slice(10)}`, import.meta.url).href : nombre, contexto) });
const fisica = await import('../proyectos/piezas_directo/utileria/fisica.js');
const { aceleracion } = await import('../.agents/skills/vc-directo/base/web/movimiento.js');
const bloque = (material = 'madera') => { const g = new T.Group(), m = new T.MeshStandardMaterial(); m.userData.material = material; g.add(new T.Mesh(new T.BoxGeometry(0.2, 0.2, 0.2).translate(0, 0.1, 0), m)); return g; };
test('física: 1 m de caída tarda 0,45 s y el golpe se puede pedir en un segundo', () => {
  const c = fisica.caer(bloque('roca'), { de: [0, 1, 0] });
  assert.ok(Math.abs(c.golpes.length ? c.golpes[0].t - 0.4518 : 1) < 0.001);
  assert.ok(Math.abs(c.poner(5, { golpe: 5 }).golpes[0].t - 5) < 1e-9);
});
test('física: el mismo segundo da la misma posición, en cualquier orden', () => {
  const b = bloque('goma'); const c = fisica.lanzar(b, { de: [-1, 1, 0], a: [0, 0, 0], paredes: [{ x: 0.5 }] });
  const ts = [0, 0.3, 0.9, 1.4, 3]; const en = (t) => { c.poner(t); return b.position.toArray().join(); };
  const ida = ts.map(en); assert.deepEqual([...ts].reverse().map(en).reverse(), ida);
});
test('física: cada material choca a su manera y flota según su densidad', () => {
  const golpes = (m) => fisica.caer(bloque(m), { de: [0, 1, 0] }).golpes.length;
  assert.ok(golpes('goma') > golpes('roca')); assert.equal(golpes('barro'), 1); assert.equal(golpes('vidrio'), 1);
  const y = (densidad) => fisica.inmersion({ y0: 0.8, agua: 0.5, fondo: 0, alto: 0.2, densidad })(8);
  assert.ok(Math.abs(y(500) - 0.4) < 0.01); assert.ok(y(2690) < 0.001);
});
test('revisar: la aceleración distingue una caída de una bajada pareja', () => {
  const t = [0, 1, 2, 3].map((i) => i / 15);
  assert.ok(Math.abs(aceleracion(t.map((x) => [x, 1 - 4.9 * x * x])) + 9.8) < 1e-6);
  assert.ok(Math.abs(aceleracion(t.map((x) => [x, 1 - 0.5 * x]))) < 1e-6);
});
