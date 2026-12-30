// Órdenes cortas → escenas: que salgan completas, sin huecos de continuidad, y que los errores se digan todos juntos.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pendientes } from './directo_pulir.mjs';
import { FOTO_DE, LISTOS, encuadreDeDos, fotosDe, montar, gestosDe } from './directo_montar.mjs';
import { arreglar, parecida } from './directo_arreglar.mjs';
import { comprobarEscenas, nombresOcupados } from './directo_escenas.mjs';
import { vozEstimada } from './directo_historia.mjs';
import { controlar } from '../.agents/skills/vc-directo/base/web/historia.js';

const BASE = new URL('../.agents/skills/vc-directo/base/web/', import.meta.url), gestos = gestosDe(fs.readFileSync(new URL('gestos.js', BASE), 'utf8'));
const voz = { dur: 12, lines: [0, 1, 2].map((i) => ({ id: `beat_0${i + 1}`, words: ['hola', 'dinero', 'refri', 'fin'].map((w, k) => [w, i * 4 + k, i * 4 + k + .8]) })) };
const cuenta = (con) => ({ cuenta: 'qué debe entender el público aquí', con });
const base = () => ({ casa: {}, reparto: { ana: 'madre', leo: 'hijo' }, cosas: { cel: 'celular' }, planos: [
  { ...cuenta(['ana']), en: [1], cuarto: 'cocina', gente: { ana: { en: 'silla3', cara: 'susto', tiene: 'cel' } } },
  { ...cuenta(['leo']), en: [2], gente: { leo: { camina: 'comedor>refri' } }, a: 'leo', causa: 'oye el grito' },
  { ...cuenta(['leo']), en: [2, 'refri'], casa: { refri: 1 }, a: 'leo', causa: 'llegó' },
  { ...cuenta(['cel', 'ana']), en: [3], gente: { leo: { junto: 'ana' } }, a: ['ana', 'leo'], cambia: { leo: 'se acercó' }, causa: 'ella le enseña el celular' }] });
const orden = (r, n) => Function('at', 't', 'u', `return ${r.escenas.split('escenaDe(t, u, ')[n].split('));\n')[0]}`)(() => 0, 0, 0);

test('el ejemplo se monta sin errores y su historia no deja avisos', () => {
  const r = montar(base(), { voz, gestos }); assert.deepEqual(r.errores, []);
  assert.deepEqual(controlar(r.historia, voz), []);
});
test('todo se hereda: ella sigue sentada, con el celular, y el refri sigue abierto', () => {
  const r = montar(base(), { voz, gestos }), p = orden(r, 4), ana = p.personas.find((x) => x.quien === 'ana');
  assert.equal(ana.sitio, 'silla3'); assert.equal(ana.tiene.cosa, 'cel'); assert.equal(ana.cara, 'susto'); assert.equal(p.casa.estado.refri, 1);
});
test('quien abre un mueble pone la mano; quien va junto a otro lo mira y no pisa muebles', () => {
  const r = montar(base(), { voz, gestos }), leo = (n) => orden(r, n).personas.find((x) => x.quien === 'leo');
  assert.equal(leo(3).toca, 'refri'); assert.ok(leo(3).suelta < 1); assert.equal(leo(4).en.length, 2); assert.equal(typeof leo(4).giro, 'number');
});
test('tras caminar a un asiento, el plano siguiente se sienta; con algo en la mano ya aparece sentada y no lo suelta', () => {
  for (const tiene of [undefined, 'cel']) {
    const o = base(); o.planos[0].gente.ana.tiene = tiene; o.planos[1] = { ...cuenta(['ana']), en: [2], cuarto: 'sala', une: 'va a la sala', causa: 'x', gente: { ana: { camina: 'sala>sofa' } } }; o.planos[2] = { ...cuenta(['ana']), en: [2, 'refri'], causa: 'x' }; o.planos.pop();
    const ana = orden(montar(o, { voz, gestos }), 3).personas[0]; assert.equal(Boolean(ana.seSienta), !tiene); assert.equal(ana.tiene?.cosa, tiene);
  }
});
test('todos los errores salen a la vez y con lo que sí existe', () => {
  const o = base(); Object.assign(o.planos[0].gente.ana, { en: 'sillon_rojo', cara: 'furia', gesto: 'volar' }); o.planos[1].camara = 'gigante'; o.planos[2].casa = { nevera: 1 };
  const { errores, escenas } = montar(o, { voz, gestos }); assert.equal(escenas, undefined);
  for (const x of ['sillon_rojo', 'gigante', 'nevera']) assert.ok(errores.some((e) => e.includes(`«${x}»`) && e.includes('Hay:')), x);
});
test('sin casa: un lugar con fondo y suelo, y código propio en un plano', () => {
  const r = montar({ reparto: { ana: 'madre' }, lugares: { parque: { fondo: { lugar: 'parque' }, suelo: 'tierra_seca' } }, planos: [{ ...cuenta(['ana']), en: [1], lugar: 'parque', gente: { ana: { en: [0, 0] } }, js: ['pisa(ana, u);'] }] }, { voz, gestos });
  assert.deepEqual(r.errores, []); assert.match(r.escenas, /fondo2d\(\{ lugar: "parque" \}\)/); assert.match(r.escenas, /\(\) => \{ pisa\(ana, u\); \}/);
});
test('los import del inventario se conservan al volver a montar', () => {
  const previo = '// <inventario> x\nimport { crearVaso } from "./v.js";\n// </inventario>\nviejo'; const r = montar(base(), { voz, gestos, previo }); assert.match(r.escenas, /crearVaso/); assert.doesNotMatch(r.escenas, /viejo/);
});
test('la historia manda: sin "cuenta" ni "con", o con algo que no sale en el plano, no se monta', () => {
  const o = base(); delete o.planos[0].cuenta; delete o.planos[1].con; o.cosas.lap = 'laptop'; o.planos[2].con = ['lap']; const { errores, escenas } = montar(o, { voz, gestos }); assert.equal(escenas, undefined);
  assert.ok(errores.some((e) => /plano 1.*"cuenta"/.test(e))); assert.ok(errores.some((e) => /plano 2.*"con"/.test(e))); assert.ok(errores.some((e) => /plano 3.*«lap».*no sale/.test(e)));
});
test('sin excusas: a quien nombra la voz se le ve, y «figurado» solo vale dos veces', () => {
  const con = (nombra, palabra = 'hola') => { const v = structuredClone(voz); v.lines[0].words[0][0] = palabra; return montar({ ...base(), nombra }, { voz: v, gestos }).errores; };
  assert.ok(con({}, 'hombre').some((e) => e.includes('«hombre»'))); assert.ok(con({ hombre: '-figurado: solo llama' }, 'hombre').some((e) => e.includes('partida')));
  assert.deepEqual(con({ hombre: 'leo' }, 'hombre'), []); assert.ok(con({ dinero: '-solo se oye' }).some((e) => e.includes('no vale'))); assert.deepEqual(con({ dinero: '-figurado: forma de hablar' }), []);
  assert.ok(con({ hola: '-figurado: a', dinero: '-figurado: b', fin: '-figurado: c' }).some((e) => e.includes('como mucho 2')));
});
const partido = () => ({ casa: {}, reparto: { ana: 'madre', leo: 'hijo' }, lugares: { otro: { fondo: '#223', js: ['crearCuarto()'] } }, cosas: { billete: { objeto: 'billete' } }, planos: [
  { ...cuenta(['ana', 'billete']), en: [1], cuarto: 'cocina', gente: { ana: { en: 'silla3' } }, cosas: { billete: { viaja: ['ana', 'leo'], t: .5 } }, partida: { lugar: 'otro', gente: { leo: { en: [0, 0] } } } },
  { ...cuenta(['leo', 'billete']), en: [2], lugar: 'otro', gente: { leo: { cara: 'feliz' } }, a: 'leo', causa: 'le llegó' }] });
test('pantalla partida: dos lugares a la vez, el dinero pasa de uno a otro y se queda con quien lo recibe', () => {
  const r = montar(partido(), { voz, gestos }); assert.deepEqual(r.errores, []); assert.deepEqual(controlar(r.historia, voz), []);
  const p = orden(r, 1), otra = p.partida.otra; assert.equal(p.personas[0].quien, 'ana'); assert.equal(otra.personas[0].quien, 'leo');
  assert.equal(p.personas[0].tiene.cosa, 'billete'); assert.ok(p.personas[0].tiene.hasta >= 0); assert.ok(p.cosas.some((c) => c.viaja) && otra.cosas.some((c) => c.viaja)); assert.equal(typeof otra.personas[0].recibe, 'number');
  assert.equal(orden(r, 2).personas[0].tiene.cosa, 'billete'); assert.equal(r.historia.planos.length, 2);
});
test('pantalla partida mal pedida: lo dice', () => {
  const o = partido(); o.planos[0].corte = 'diagonal'; o.planos[0].linea = 2; o.planos[0].partida.gente.ana = {}; const { errores } = montar(o, { voz, gestos });
  for (const x of ['diagonal', '"linea"', 'dos mitades']) assert.ok(errores.some((e) => e.includes(x)), x);
});
test('un lugar que es solo un color no vale: hay que construirlo', () => {
  const o = partido(); delete o.lugares.otro.js; const { errores } = montar(o, { voz, gestos }); assert.ok(errores.some((e) => e.includes('«otro»') && e.includes('solo un color')));
});
test('fuera de la casa: sentarse con «asiento» y hablar con el teléfono en la oreja se heredan', () => {
  const o = partido(); o.cosas.cel = 'celular'; o.planos[0].partida.gente.leo = { en: [0, 0], asiento: .45, tiene: 'cel oreja' }; o.planos[0].cosas = {}; o.planos[0].con = ['ana']; o.planos[1].con = ['leo'];
  const r = montar(o, { voz, gestos }); assert.deepEqual(r.errores, []); const leo = orden(r, 2).personas[0]; assert.equal(leo.asiento, .45); assert.equal(leo.tiene.oreja, true);
});
const enLugar = (gente, mas = {}, planos = 1) => ({ reparto: { ana: 'madre', leo: 'hijo' }, ...mas, planos: Array.from({ length: planos }, (_, i) => ({ ...cuenta(['ana']), en: [i + 1], ...(i ? { causa: 'sigue' } : { lugar: 'consultorio', gente }) })) });
test('un lugar listo se pide por su nombre, con sus sitios, y lo propio se mete dentro', () => {
  const r = montar(enLugar({ ana: { en: 'camilla' }, leo: { en: 'izquierda' } }), { voz, gestos }); assert.deepEqual(r.errores, []);
  assert.match(r.escenas, /import \{ crearAmbiente \} from '\.\.\/\.\.\/\.\.\/piezas_directo\/utileria\/ambientes\.js'/); assert.match(r.escenas, /ELENCO\._consultorio = \{ fondo: .*crearAmbiente\('consultorio', \{ hora: "dia" \}\)/);
  const ana = orden(r, 1).personas.find((x) => x.quien === 'ana'); assert.equal(ana.asiento, LISTOS.consultorio.sitios.camilla[3]);
  const o = enLugar({ ana: { en: 'centro' } }, { lugares: { consultorio: { listo: 'hospital', js: ['crearMaqueta()'] } }, importa: ["import { crearMaqueta } from '../../utileria/maqueta.js';"] }); const q = montar(o, { voz, gestos }); assert.deepEqual(q.errores, []); assert.match(q.escenas, /crearAmbiente\('hospital'.*pieza\(rapida\(crearMaqueta\(\)\)\)/); assert.doesNotMatch(q.escenas, /rapido: true/);
});
test('de día y de noche, el mismo lugar listo se hace dos veces; un sitio que no existe se dice con los que hay', () => {
  const o = enLugar({ ana: { en: 'centro' } }, {}, 2); o.planos[1].hora = 'noche'; const r = montar(o, { voz, gestos }); assert.deepEqual(r.errores, []); assert.equal(orden(r, 2).lugar, 'consultorio__noche'); assert.match(r.escenas, /ELENCO\._consultorio__noche/);
  assert.ok(montar(enLugar({ ana: { en: 'sofa' } }), { voz, gestos }).errores.some((e) => e.includes('«sofa»') && e.includes('camilla')));
});
test('lo hecho deprisa se remata y se disimula; lo ya aprobado, no', () => {
  const o = partido(); o.importa = ["import { crearCuarto } from '../../utileria/lugares.js';"]; const r = montar(o, { voz, gestos }); assert.match(r.escenas, /ELENCO\._otro = \{ rapido: true/); assert.match(r.escenas, /const rapida =/);
  assert.doesNotMatch(montar(o, { voz, gestos, pulidas: ['crearCuarto'] }).escenas, /rapid[ao]/);
});
test('dos personas en vertical: la cámara gira en vez de irse lejos, y ve la cara del primero', () => {
  for (const abre of [.3, .5, .8, 1.2]) for (const tam of ['medio', 'amplio']) { const q = encuadreDeDos(abre, tam); assert.ok(q.d <= { medio: 4.2, amplio: 6.2 }[tam] + .01, `${abre} ${tam}: ${q.d}`); for (const g of q.giros) assert.ok(g >= 0 && g < 80); }
  assert.ok(encuadreDeDos(3, 'medio').lejos);
  const o = enLugar({ ana: { en: 'izquierda' }, leo: { en: 'derecha' } }); o.planos[0].a = ['ana', 'leo']; o.planos[0].camara = 'medio'; const r = montar(o, { voz, gestos }), c = orden(r, 1).camara; assert.ok(c.d <= 4.21); assert.ok(c.az > 0 && c.az < 70, `${c.az}`); // leo está a la derecha: desde su lado se ve a ana
});
test('nadie se balancea: posturas lentas, sin repetir gestos y cada uno a su ritmo', () => {
  const o = enLugar({ ana: { en: 'izquierda', cara: 'triste' }, leo: { en: 'derecha', cara: 'triste' } }), p = orden(montar(o, { voz, gestos }), 1).personas; for (const x of p) { for (const q of x.luego.filter((k) => !k.gesto)) assert.ok(q.d >= .9); assert.equal(x.ve, x.quien === 'ana' ? 'leo' : 'ana'); } assert.notEqual(p[0].luego[0].t, p[1].luego[0].t);
  const largo = enLugar({ ana: { en: 'centro', habla: true } }, {}, 3), r = montar(largo, { voz, gestos }); assert.ok((r.escenas.match(/gesto: "explicar"/g) || []).length <= 2);
});
test('una cosa solo la tiene uno, y la llamada termina al cambiar de lugar', () => {
  const o = enLugar({ ana: { en: 'izquierda', tiene: 'cel' }, leo: { en: 'derecha' } }, { cosas: { cel: { objeto: 'celular' } } }, 3); o.planos[1].gente = { leo: { tiene: 'cel oreja' } }; o.planos[2] = { ...o.planos[2], lugar: 'parque', une: 'salen', cambia: { ana: 'x', leo: 'x' }, gente: { ana: { en: 'izquierda' }, leo: { en: 'derecha' } } };
  const r = montar(o, { voz, gestos }), tienen = (n) => orden(r, n).personas.filter((x) => x.tiene).map((x) => x.quien); assert.deepEqual(r.errores, []); assert.deepEqual(tienen(1), ['ana']); assert.deepEqual(tienen(2), ['leo']); assert.deepEqual(tienen(3), []);
});
test('la lista para pulir cuenta los planos de cada pieza hecha deprisa y calla las aprobadas', () => {
  const o = partido(); o.importa = ["import { crearCuarto } from '../../utileria/lugares.js';"]; const l = pendientes([{ id: 'v', ordenes: o }], []); assert.equal(l[0].nombre, 'crearCuarto'); assert.ok(l[0].planos > 0);
  assert.equal(pendientes([{ id: 'v', ordenes: o }], [{ video: 'v', nombre: 'crearCuarto', estado: 'recomendada' }]).length, 0);
});
const fotos = fotosDe(fs.readFileSync(new URL('piezas.js', BASE), 'utf8')), fotoDe = (r, n) => orden(r, n).foto;
test('fotografía: sale la del lugar, la pedida vale desde su plano y un motor anterior no la lleva', () => {
  assert.equal(Object.keys(fotos).length, 8); for (const n of Object.values(FOTO_DE)) assert.ok(fotos[n], n); for (const n of Object.keys(FOTO_DE)) assert.ok(LISTOS[n], n);
  const o = base(); o.planos[1].foto = 'intriga'; const r = montar(o, { voz, gestos, fotos }); assert.deepEqual(r.errores, []);
  assert.deepEqual([1, 2, 3, 4].map((n) => fotoDe(r, n).nombre), ['hogar', 'intriga', 'intriga', 'intriga']);
  assert.equal(fotoDe(montar(enLugar({ ana: { en: 'camilla' } }), { voz, gestos, fotos }), 1).nombre, 'clinica'); assert.equal(fotoDe(montar(base(), { voz, gestos }), 1), undefined);
  assert.ok(montar({ ...base(), foto: 'terror' }, { voz, gestos, fotos }).errores.some((e) => e.includes('«terror»') && e.includes('intriga')));
});
test('fotografía: el sol no salta entre planos del mismo lugar ni queda de frente a la cámara', () => {
  const o = enLugar({ ana: { en: 'centro' } }, { foto: 'dinero' }, 3); [20, 35, -30].forEach((g, i) => { o.planos[i].camara = `medio ${g} 8`; }); const r = montar(o, { voz, gestos, fotos }), giro = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  assert.equal(fotoDe(r, 1).sol, fotoDe(r, 2).sol); for (const n of [1, 2, 3]) { const p = orden(r, n), g = giro(p.foto.sol, p.camara.az); assert.ok(g >= 34 && g <= 96, `${n}: ${g}`); }
});

const catalogo = JSON.parse(fs.readFileSync(new URL('../.agents/skills/vc-directo/catalogo/catalogo.json', import.meta.url), 'utf8')), unPlano = (o, gente, mas = {}) => ({ ...o, planos: [{ ...cuenta(Object.keys(gente).slice(0, 1)), en: [1], lugar: 'prado', gente, ...mas }] });
test('un animal se dirige como una persona: sitio, postura, mirada, y todo se hereda', () => {
  const o = unPlano({ reparto: { ana: 'madre', toby: { animal: 'perro', raza: 'negro' } } }, { toby: { en: [0, 0], hace: 'sentado', cara: 'alegre' }, ana: { junto: 'toby', ve: 'toby' } }); o.planos.push({ ...cuenta(['toby']), en: [2], causa: 'lo llama', gente: { toby: { camina: [[0, 0], [1, 2]], ritmo: 'trote' } }, a: 'toby' });
  const r = montar(o, { voz, gestos }); assert.deepEqual(r.errores, []); const t = (n) => orden(r, n).cosas.find((c) => c.cosa === 'toby'); assert.equal(t(1).hace, 'sentado'); assert.equal(t(2).hace, undefined); assert.equal(t(2).cara, 'alegre'); assert.equal(t(2).camina.ritmo, 'trote'); assert.ok(r.nuevas); assert.ok(r.escenas.includes("crearPerro({ raza: \"negro\" })")); assert.ok(orden(r, 1).personas[0].en); assert.ok(r.historia.planos[1].objetos.includes('toby'));
  const m = montar(unPlano({ reparto: { x: { animal: 'dragon' }, y: { animal: 'gato' } } }, { y: { en: [0, 0], hace: 'vuela' } }), { gestos }); assert.ok(m.errores.some((e) => e.includes('«dragon»') && e.includes('Hay:'))); assert.ok(m.errores.some((e) => e.includes('«vuela»')));
});
test('un animal en casa: sobre un mueble y por el camino de los cuartos', () => {
  const o = { casa: {}, reparto: { michi: { animal: 'gato' } }, planos: [{ ...cuenta(['michi']), en: [1], cuarto: 'sala', gente: { michi: { sobre: 'sofa', hace: 'dormido' } } }, { ...cuenta(['michi']), en: [2], causa: 'oye algo', gente: { michi: { camina: [[0, 0], 'cocina'] } } }] };
  const r = montar(o, { voz, gestos }); assert.deepEqual(r.errores, []); assert.equal(orden(r, 1).cosas[0].sobre, 'sofa'); assert.ok(orden(r, 1).camara.tope > .3); assert.ok(orden(r, 2).cosas[0].camina.a);
});
test('deportes: quien recibe atrapa o batea solo, y la pelota queda en su mano', () => {
  const o = unPlano({ reparto: { ana: 'madre', leo: 'hijo' }, cosas: { bola: { objeto: 'pelota', opciones: { tipo: 'beisbol' } }, palo: { objeto: 'bate', para: 'leo' } } }, { ana: { en: [-1.6, 0], lanza: { que: 'bola', a: 'leo' } }, leo: { en: [1.6, 0] } }); o.planos.push({ ...cuenta(['leo', 'bola']), en: [2], causa: 'la atrapó', gente: {}, a: 'leo' });
  const r = montar(o, { voz, gestos }); assert.deepEqual(r.errores, []); const j = Object.fromEntries(orden(r, 1).personas.map((p) => [p.quien, p.juega.que])); assert.deepEqual(j, { ana: 'lanza', leo: 'atrapa' }); assert.ok(orden(r, 1).cosas.some((c) => c.cosa === 'bola' && c.enJuego)); assert.equal(orden(r, 2).personas.find((p) => p.quien === 'leo').tiene.cosa, 'bola');
  o.planos[0].gente.leo.batea = 'palo'; o.planos.pop(); const b = montar(o, { voz, gestos }); assert.deepEqual(b.errores, []); assert.equal(orden(b, 1).personas.find((p) => p.quien === 'leo').juega.bate, 'palo'); assert.ok(b.escenas.includes('pz.crearBate({ para: leo })'));
  o.planos[0].gente.ana.lanza.que = 'piedra'; assert.ok(montar(o, { voz, gestos }).errores.some((e) => e.includes('«piedra»')));
});
test('quien se cae sigue en el suelo en el plano siguiente; los rayos X llegan a la persona', () => {
  const o = unPlano({ reparto: { ana: 'madre' } }, { ana: { en: [0, 0], cae: 'atras' } }); o.planos.push({ ...cuenta(['ana']), en: [2], causa: 'le duele', gente: {} }, { ...cuenta(['ana']), en: [3], causa: 'se levanta', gente: { ana: { en: [0, 0], rayos: { organos: ['corazon'], barrido: [0, 1] } } } });
  const r = montar(o, { voz, gestos }); assert.deepEqual(r.errores, []); assert.equal(orden(r, 2).personas[0].juega.t, -9); assert.equal(orden(r, 3).personas[0].juega, undefined); assert.deepEqual(orden(r, 3).personas[0].rayos.barrido, [0, 1]);
  o.planos[2].gente.ana.rayos.organos = ['higado']; assert.ok(montar(o, { voz, gestos }).errores.some((e) => e.includes('«higado»')));
});
test('una pieza del catálogo se pide por su nombre: se importa, se copia si es de otro video y, si no existe, dice las parecidas', () => {
  const con = (cosas, mas) => montar(unPlano({ reparto: { ana: 'madre' }, cosas, ...mas }, { ana: { en: [0, 0] } }, { cosas: { x: { en: [0, 0, -1] } } }), { voz, gestos, catalogo });
  const r = con({ x: { pieza: 'crearMaiz' } }); assert.deepEqual(r.errores, []); assert.deepEqual(r.reusa, []); assert.ok(r.escenas.includes("piezas_directo/utileria/campo.js'"));
  const b = con({ x: { pieza: 'perro_baltico/crearBarco' } }); assert.deepEqual(b.errores, []); assert.deepEqual(b.reusa, ['perro_baltico/escenarios.js']); assert.ok(b.escenas.includes('_reuso/perro_baltico/utileria/escenarios.js'));
  assert.ok(con({ x: { pieza: 'crearBarcos' } }).errores.some((e) => e.includes('Parecidas:'))); assert.ok(con({ x: 'celullar' }).errores.some((e) => e.includes('«celullar»')));
});
test('campo y ciudad: el lugar llega al horizonte y «pon» lo hace crecer sin repetir el movimiento', () => {
  const o = unPlano({ reparto: { ana: 'madre' } }, { ana: { en: 'centro' } }, { lugar: 'sembrado', pon: { crece: [0.2, 0.9] } }); o.planos.push({ ...cuenta(['ana']), en: [2], causa: 'creció', gente: {} }, { ...cuenta(['ana']), en: [3], causa: 'va a la ciudad', une: 'viaja', lugar: 'avenida', gente: { ana: { en: 'centro' } } });
  const r = montar(o, { voz, gestos }); assert.deepEqual(r.errores, []); assert.deepEqual(orden(r, 1).pon.crece, [0.2, 0.9]); assert.equal(orden(r, 2).pon.crece, 0.9); assert.equal(orden(r, 3).pon, undefined); assert.ok(r.escenas.includes('lejos: 12000') && r.escenas.includes('crearAvenida({ hora: "dia" })'));
});

/* ---------- cámara, cortes y cámara lenta */
const { acomodarCortes, pareceSalto, suavizarSalto, variarMovimiento, MIN_PLANO } = await import('./directo_cortes.mjs');
const { aLento, velocidad } = await import('../.agents/skills/vc-directo/base/web/tiempo.js');
const rapida = { dur: 9, lines: [{ words: 'uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho'.split(' ').map((w, i) => [w, i * .5, i * .5 + .4]) }] };
test('cortes: un plano de medio segundo se alarga corriendo el corte, y lo que nombra la voz se sigue viendo', () => {
  const P = [{ en: [1] }, { en: [1, 'siete'] }, { en: [1, 'ocho'] }, { en: [1, 'trece'] }], r = acomodarCortes(P, rapida), t = r.ens.map(([, w]) => (w ? rapida.lines[0].words.find((x) => x[0] === w)[1] : 0));
  assert.ok(t.every((x, i) => (t[i + 1] ?? 9) - x >= MIN_PLANO - .15), String(t)); assert.ok(r.movidos.length); assert.deepEqual(r.ens[0], [1]); assert.deepEqual(r.cortos, []);
  const n = acomodarCortes(P, rapida, { ocho: 'x' }), i8 = n.ens[2][1]; assert.ok(['ocho', 'siete', 'seis', 'cinco'].includes(i8), i8); // «ocho» no puede quedar en el plano de antes
  const bien = [{ en: [1] }, { en: [1, 'siete'] }]; assert.deepEqual(acomodarCortes(bien, rapida).ens, bien.map((p) => p.en));
});
test('cortes: dos encuadres casi iguales de lo mismo se separan 30 grados o cambian de tamaño; los distintos no se tocan', () => {
  const A = { az: 8, cabe: .88 }, o = { solo: true, tope: 1.5, limpio: () => true, otro: () => null };
  assert.deepEqual(suavizarSalto(A, { az: -40, cabe: .88 }, o), {}); assert.equal(suavizarSalto(A, { az: -2, cabe: .88 }, o).az, -22);
  const r = suavizarSalto(A, { az: 4, cabe: .88 }, { ...o, limpio: () => false }); assert.ok(!pareceSalto(A, { az: 4, cabe: r.cabe })); assert.equal(suavizarSalto(A, { az: 4, cabe: .88 }, { ...o, solo: false, tope: 1, limpio: () => false }), null);
  assert.equal(variarMovimiento('acercar', ['acercar', 'acercar'], { dur: 2, puede: () => true }), 'alejar'); assert.equal(variarMovimiento('orbitar', [], { dur: 1.2, puede: () => true }), 'quieta'); assert.equal(variarMovimiento('golpe', [], { dur: 1.2 }), 'golpe');
});
test('cámara lenta: el tiempo nunca salta ni retrocede, frena al 30 % y vuelve', () => {
  const L = { t: 1, hasta: 3 }; let a = 0; for (let u = .01; u < 5; u += .01) { const v = aLento(u, L); assert.ok(v > a && v - a < .0101); assert.ok(Math.abs((v - a) / .01 - velocidad(u - .005, L)) < .02); a = v; }
  assert.equal(aLento(.9, L), .9); assert.ok(Math.abs(velocidad(2, L) - .3) < 1e-9); assert.ok(Math.abs(aLento(5, L) - (5 - 2 * .7)) < 1e-9); assert.equal(aLento(2, null), 2);
});
test('recursos de cine: cada uno con su palabra; en un video anterior o mal pedidos, se explica', () => {
  const pide = (x, cine = 2) => { const o = base(); Object.assign(o.planos[0], x); return montar(o, { voz, gestos, cine }); }, cam = (x) => { const r = pide(x); assert.deepEqual(r.errores, []); return orden(r, 1).camara; };
  const una = { a: 'ana' };
  assert.equal(cam({ ...una, camara: 'medio barrido' }).mov, 'barrido'); const c = cam({ ...una, camara: 'medio abajo pulso acercar' }); assert.ok(c.abajo && c.pulso && c.mov === 'acercar');
  assert.equal(cam({ ...una, camara: 'medio temblor' }).temblor, 0); assert.match(pide({ ...una, temblor: 'dinero' }).escenas, /temblor: at\(1, 'dinero'\)/);
  const deDos = (x) => { const o = base(); Object.assign(o.planos[3], x); const r = montar(o, { voz, gestos, cine: 2 }); assert.deepEqual(r.errores, []); return [orden(r, 4).camara, r.historia.planos[3]]; };
  const [ve, h] = deDos({ camara: 'ojos', a: ['leo', 'ana'], con: ['ana'] }); assert.equal(ve.mov, 'ojos'); assert.ok(h.personas.ana && !h.personas.leo); // a quien mira no se le espera en el cuadro
  const m = base(); m.planos[0].gente.ana.tiene = 'cel enseña'; Object.assign(m.planos[0], { camara: 'ojos', a: ['ana', 'cel'], con: ['cel'] }); const vista = montar(m, { voz, gestos, cine: 2 }); assert.deepEqual(vista.errores, []); assert.ok(!orden(vista, 1).personas[0].tiene.enseña);
  const [f] = deDos({ enfoque: 'dinero' }); assert.equal(f.enfoque, 0); assert.deepEqual(f.a, ['ana', 'leo']); assert.ok(deDos({ enfoque: true })[0].enfoque > 0);
  assert.ok(pide({ ...una, enfoque: 'dinero' }).errores.some((e) => e.includes('pasa de uno a otro'))); assert.ok(pide({ ...una, camara: 'ojos' }).errores.some((e) => e.includes('de quién son')));
  assert.ok(pide({ ...una, camara: 'medio barrido' }, 1).errores.some((e) => e.includes('antes de «barrido»')));
});
test('"lenta" se pide con una palabra; con quien habla o en un video anterior, se explica', () => {
  const o = base(); o.planos[0].lenta = 'dinero'; const r = montar(o, { voz, gestos, cine: true }); assert.deepEqual(r.errores, []); assert.match(r.escenas, /const L = \{ t: at\(1, 'dinero'\) - \(t - u\) \}; \[t, u\] = ralentizar\(t, u, L\); escenaDe/);
  assert.ok(montar(o, { voz, gestos }).errores.some((e) => e.includes('antes de la cámara lenta'))); o.planos[0].gente.ana.habla = true; assert.ok(montar(o, { voz, gestos, cine: true }).errores.some((e) => e.includes('habla')));
});
test('los videos anteriores se montan igual que siempre', () => {
  const o = base(); o.planos.forEach((p) => { p.camara = 'medio 10 5 acercar'; }); const r = montar(o, { voz, gestos }); for (const n of [1, 2, 3, 4]) assert.equal(orden(r, n).camara.mov, 'acercar');
});
test('ejercicios: se piden por su nombre, traen sus objetos, siguen en el plano siguiente y lo imposible se explica', () => {
  const pide = (gente, mas = {}, cine = 3) => montar(unPlano({ reparto: { ana: 'madre', leo: 'hijo' } }, gente, mas), { voz, gestos, cine });
  const o = unPlano({ reparto: { ana: 'madre' } }, { ana: { en: [0, 0], ejercicio: { que: 'sentadillas', con: 'mancuernas', reps: 8 } } }); o.planos.push({ ...cuenta(['ana']), en: [2], causa: 'sigue', gente: {} }, { ...cuenta(['ana']), en: [3], causa: 'para', gente: { ana: { ejercicio: null } } });
  const r = montar(o, { voz, gestos, cine: 3 }); assert.deepEqual(r.errores, []); const j = (n) => orden(r, n).personas[0].juega; assert.equal(j(1).cual, 'sentadilla'); assert.equal(j(2).cual, 'sentadilla'); assert.ok(j(2).t < j(1).t - 1); assert.equal(j(3), undefined); assert.equal(orden(r, 1).personas[0].giro, orden(r, 2).personas[0].giro);
  assert.ok(orden(r, 1).cosas.some((c) => c.cosa === 'ana_mancuerna_i')); assert.match(r.escenas, /ELENCO\.ana_mancuerna_d = pieza\(pz\.crearMancuerna\(\)\)/); assert.ok(orden(r, 1).camara.d >= 5); assert.ok(!orden(r, 3).cosas.length);
  assert.match(pide({ ana: { en: [0, 0], ejercicio: 'lagartijas' } }).escenas, /ana_colchoneta = pieza/);
  const falla = (gente, dice, cine) => assert.ok(pide(gente, {}, cine).errores.some((e) => e.includes(dice)), dice);
  falla({ ana: { en: [0, 0], ejercicio: 'natacion' } }, 'no hay ejercicio'); falla({ ana: { en: [0, 0], ejercicio: { que: 'plancha', con: 'barra' } } }, 'no se hace con'); falla({ ana: { en: [0, 0], ejercicio: { que: 'curl', reps: 0 } } }, '"reps"'); falla({ ana: { en: [0, 0], habla: true, ejercicio: 'curl' } }, 'boca'); falla({ ana: { en: [0, 0], ejercicio: 'curl' } }, 'antes de los ejercicios', 2);
  const tapete = base(); tapete.planos = [{ ...cuenta(['ana']), en: [1], cuarto: 'sala', gente: { ana: { en: [-2.2, 3.2], ejercicio: 'abdominal' } } }]; assert.equal(orden(montar(tapete, { voz, gestos, cine: 3 }), 1).personas[0].juega.piso, .018); // la colchoneta, sobre la alfombra
  const pared = base(); pared.planos = [{ ...cuenta(['ana']), en: [1], cuarto: 'dormitorio', gente: { ana: { en: [.5, 4.2], giro: 90, ejercicio: 'plancha' } } }]; assert.ok(montar(pared, { voz, gestos, cine: 3 }).errores.some((e) => e.includes('no tiene sitio')));
  const s = base(); s.planos[0].gente = { ana: { en: 'sofa', ejercicio: 'lagartija' } }; assert.ok(montar(s, { voz, gestos, cine: 3 }).errores.some((e) => /de pie|sitio/.test(e)));
});
test('luna y sol: se piden por plano, no se mueven en el mismo lugar y hora, y los errores se explican', () => {
  const con = (extra) => { const o = enLugar({ ana: { en: 'centro' } }, {}, 3); o.planos.forEach((p, i) => { p.lugar = 'playa'; p.hora = 'noche'; p.camara = `medio ${[10, 25, -20][i]} 3`; }); Object.assign(o.planos[0], extra); return o; };
  const o = con({ astro: 'luna' }), r = montar(o, { voz, gestos }), a = [1, 2, 3].map((n) => orden(r, n).astro); assert.deepEqual(r.errores, []); assert.equal(a[0].fase, .5); assert.deepEqual(a[1], a[0]); assert.deepEqual(a[2], a[0]);
  o.planos[1].astro = 'no'; assert.equal(orden(montar(o, { voz, gestos }), 3).astro, undefined); assert.equal(orden(montar(con({}), { voz, gestos }), 1).astro, undefined);
  for (const [x, dice, op] of [[{ astro: 'sol' }, 'atardecer'], [{ astro: 'luna verde' }, 'creciente'], [{ astro: 'marte' }, 'marte'], [{ astro: 'luna', lugar: 'cafe' }, 'cielo de verdad'], [{ astro: 'luna' }, 'antes de la luna', { astros: false }]]) assert.ok(montar(con(x), { voz, gestos, ...op }).errores.some((e) => e.includes(dice)), JSON.stringify(x));
});

test('lo que solo puede querer decir una cosa se corrige solo; lo dudoso no se toca', () => {
  const o = base(); o.reparto.ana = 'abuela'; Object.assign(o.planos[0].gente.ana, { cara: 'orgullo', gesto: 'señalar a cámara' }); o.planos[1].gente.leo.cara = 'serio';
  const { ordenes, arreglos } = arreglar(o, { gestos, lugares: LISTOS }); assert.equal(ordenes.reparto.ana, 'suegra'); assert.equal(ordenes.planos[0].gente.ana.cara, 'orgulloso'); assert.equal(ordenes.planos[0].gente.ana.gesto, 'señalar'); assert.equal(arreglos.length, 4);
  assert.equal(o.reparto.ana, 'abuela', 'las órdenes del agente no se tocan'); assert.deepEqual(montar(ordenes, { voz, gestos }).errores, []);
  assert.equal(parecida('banco de parque', Object.keys(LISTOS)), null); assert.equal(parecida('nevera', ['refri', 'estufa']), null); for (const [de, a] of [['vecina', 'madre'], ['nieta', 'nina'], ['medica', undefined]]) { const x = base(); x.reparto.leo = de; assert.equal(arreglar(x, { gestos }).ordenes.reparto.leo, a || de, 'una mujer nunca pasa a hombre'); } assert.deepEqual(arreglar(base(), { gestos }).arreglos, []);
});
test('un nombre que ya usa el motor no obliga a cambiar nada, tampoco en el código del plano', () => {
  const o = base(), web = fileURLToPath(BASE); o.cosas.caido = 'celular'; o.planos[2].con = ['caido']; o.planos[2].cosas = { caido: { en: [0, 1, 0] } }; o.planos[2].js = ['caido.scale.setScalar(2)'];
  const ocupados = nombresOcupados(web, ['ana', 'leo', 'cel', 'caido']); assert.deepEqual([...ocupados.motor], ['caido']);
  const r = montar(o, { voz, gestos, ocupados }); assert.deepEqual(r.errores, []); assert.match(r.escenas, /ELENCO\.caido\.scale/); assert.doesNotMatch(r.escenas, /let [^;]*caido/);
  const dir = fs.mkdtempSync('/tmp/vc_montar_'); fs.mkdirSync(`${dir}/motor`); fs.symlinkSync(web, `${dir}/motor/web`); fs.writeFileSync(`${dir}/motor/escenas.js`, r.escenas); assert.deepEqual(comprobarEscenas(dir).filter((e) => /ya existe|sintaxis/.test(e)), []);
  fs.writeFileSync(`${dir}/motor/escenas.js`, 'let caido = 1;\nlet ELENCO = 2;\n'); assert.equal(comprobarEscenas(dir).filter((e) => e.includes('ya existe')).length, 2, 'los repetidos salen juntos'); fs.rmSync(dir, { recursive: true });
});
test('el tercer encuadre igual se gira solo, y un paso de 20 cm no es un salto', () => {
  const o = { reparto: { ana: 'madre' }, lugares: { parque: { listo: 'parque' } }, planos: [1, 2, 3].flatMap((n) => [{ ...cuenta(['ana']), en: [n], lugar: 'parque', camara: 'medio 20 8', causa: 'sigue', gente: { ana: { en: [n * .1, 0] } } }, { ...cuenta(['ana']), en: [n, 'dinero'], camara: 'primer -20 4', causa: 'sigue' }]) };
  const r = montar(o, { voz, gestos, cine: true }); assert.deepEqual(r.errores, []); assert.equal(controlar(r.historia, voz).filter((x) => /encuadre|cambia de sitio/.test(x)).length, 0);
});
test('sin voz grabada, los tiempos se estiman con el guion', () => {
  const raiz = fs.mkdtempSync('/tmp/vc_voz_'); fs.mkdirSync(`${raiz}/proyectos/x`, { recursive: true }); assert.equal(vozEstimada('x', raiz), null);
  fs.writeFileSync(`${raiz}/proyectos/x/directo.json`, JSON.stringify({ partes: [{ texto: 'Este billete parece bueno.' }, { texto: 'Pero no lo es.' }] })); const v = vozEstimada('x', raiz);
  assert.equal(v.lines.length, 2); assert.ok(v.dur > 1.5 && v.dur < 4); assert.equal(v.lines[1].id, 'beat_02'); fs.rmSync(raiz, { recursive: true });
});
