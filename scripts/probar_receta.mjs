// Pruebas de las recetas del gancho: npm run probar:receta
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { RECETAS, activas, avisosRecetas, cambiarEstado, decidirEncaje, elegirReceta, leerEncaje, leerReceta, mejor, puntuar, resultados, sortear, textoReceta, usos } from './recetas_gancho.mjs';
import { textoInicial } from './chat_contenido.mjs';
import { prepararAuto } from './modo_chat.mjs';

const ids = activas();
const nuevo = () => {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'receta_'));
  fs.mkdirSync(path.join(raiz, 'reglas'), { recursive: true });
  for (const f of ['lazo.json', 'estilos.json']) fs.copyFileSync(path.join(import.meta.dirname, '..', 'reglas', f), path.join(raiz, 'reglas', f));
  return raiz;
};

test('el catálogo está completo', () => {
  for (const [id, r] of Object.entries(RECETAS)) {
    assert.equal(r.beats.length, 3, id);
    assert.ok(r.nombre && r.resumen && r.cuando && r.ejemplo && Array.isArray(r.evidencia), id);
    assert.match(textoReceta(id), /Beat 1:[\s\S]*Beat 3:/);
    for (const m of RECETAS[id].desarrollo || []) assert.ok(textoReceta(id).includes(m));
  }
});

test('el sorteo recorre todas antes de repetir y no se puede tirar dos veces', () => {
  const raiz = nuevo();
  const salidas = ids.map((_, i) => elegirReceta(`v${i}`, 'azar', { raiz }).receta);
  assert.deepEqual([...salidas].sort(), [...ids].sort());
  assert.deepEqual(Object.values(usos(raiz)), ids.map(() => 1));
  for (let i = 0; i < 20; i += 1) assert.equal(elegirReceta('v0', 'azar', { raiz }).receta, salidas[0]);
  assert.ok(ids.slice(0, 2).includes(sortear(raiz, ids.slice(0, 2))));
});

test('el dueño puede cambiarla hasta que se publica', () => {
  const raiz = nuevo();
  elegirReceta('a', ids[0], { raiz });
  assert.equal(elegirReceta('a', ids[1], { raiz }).elegidaPor, 'dueño');
  assert.throws(() => elegirReceta('a', 'inventada', { raiz }), /No existe la receta/);
  fs.mkdirSync(path.join(raiz, 'salida/a'), { recursive: true });
  fs.writeFileSync(path.join(raiz, 'salida/a/rendimiento.json'), '{}');
  assert.throws(() => elegirReceta('a', ids[2], { raiz }), /ya se publicó/);
  assert.equal(leerReceta('a', raiz).receta, ids[1]);
});

const ENCAJE = 'amenaza: el ladrón espera a que se vaya; perdida_inmediata: el saldo ya bajó en pantalla';

test('la más apropiada: manda el tema, pero cuentan la novedad y los resultados', async () => {
  const c = leerEncaje(ENCAJE);
  const gana = (cuenta, medidas, canal) => mejor(puntuar(c, { cuenta, medidas, canal })).receta;
  assert.equal(gana({}), 'amenaza');
  assert.equal(gana({ amenaza: 1 }), 'perdida_inmediata'); // la segunda aún no se ha probado
  assert.equal(gana({ amenaza: 1, perdida_inmediata: 1 }), 'amenaza');
  const usadas = { amenaza: 3, perdida_inmediata: 3 };
  const m = (a, b, medidos = 3) => ({ amenaza: { medidos, retencion: a }, perdida_inmediata: { medidos, retencion: b } });
  assert.equal(gana(usadas, m(10, 30), 20), 'perdida_inmediata'); // la primera rinde mal
  assert.equal(gana(usadas, m(10, 30, 2), 20), 'amenaza'); // con 2 medidos todavía no cuenta
  assert.throws(() => leerEncaje('amenaza: el ladrón espera a que se vaya'), /2 o 3/);
  assert.throws(() => leerEncaje('amenaza; caso_real'), /motivo/);
  assert.throws(() => leerEncaje('amenaza: el ladrón espera afuera; nada: un motivo cualquiera'), /No existe/);
  const raiz = nuevo();
  const r = elegirReceta('a', await decidirEncaje(ENCAJE, raiz), { raiz });
  assert.deepEqual([r.receta, r.elegidaPor, r.motivo], ['amenaza', 'encaje', 'el ladrón espera a que se vaya']);
  assert.equal(elegirReceta('a', await decidirEncaje('caso_real: hay un caso con fuente; amenaza: también encajaría', raiz), { raiz }).receta, 'amenaza');
});

test('los resultados se juntan por receta', () => {
  const raiz = nuevo();
  for (const id of ['a', 'b']) elegirReceta(id, 'amenaza', { raiz });
  const videos = [{ id: 'a', retencionPct: 20 }, { id: 'b', retencionPct: 30 }, { id: 'c', retencionPct: 90 }];
  const r = resultados({ videos, estables: videos }, raiz).find((x) => x.id === 'amenaza');
  assert.deepEqual([r.usos, r.medidos, r.retencion], [2, 2, 25]);
});

test('el texto para escribir lleva la receta, y en automático cada video la suya', async () => {
  assert.match(textoInicial({ tema: 'x', receta: textoReceta('amenaza') }), /Llega la amenaza/);
  assert.doesNotMatch(textoInicial({ tema: 'x' }), /Receta del arranque/);
  const raiz = nuevo();
  const { videos, texto } = await prepararAuto(['Herencia de la casa', 'Cuenta en dólares'], { raiz, recetas: ['caso_real', 'azar'] });
  assert.equal(videos[0].receta, 'caso_real');
  assert.equal(leerReceta(videos[1].id, raiz).elegidaPor, 'azar');
  for (const v of videos) assert.ok(texto.includes(`${v.id} → Receta del arranque: «${RECETAS[v.receta].nombre}»`));
  await assert.rejects(prepararAuto(['a b', 'c d', 'e f'], { raiz, recetas: ['azar', 'azar'] }), /una por tema/);
  await assert.rejects(prepararAuto(['a b', 'c d'], { raiz, encaje: [ENCAJE] }), /un --encaja/);
  const otros = await prepararAuto(['Tarjeta en el cajero'], { raiz, encaje: [ENCAJE] });
  assert.equal(leerReceta(otros.videos[0].id, raiz).elegidaPor, 'encaje');
});

test('avisa qué retirar y qué video que pegó puede dar una receta', () => {
  const raiz = nuevo();
  const v = (id, retencionPct, vistas = 1000) => ({ id, retencionPct, vistas });
  const estables = [v('a', 10), v('b', 11), v('c', 12), v('d', 20), v('e', 20), v('f', 20), v('g', 20), v('pego', 35, 9000), v('pocas', 35), v('cuenta_congelada', 35, 9000), v('visto', 35, 9000)];
  for (const id of ['a', 'b', 'c']) elegirReceta(id, 'amenaza', { raiz });
  const config = { cambioRelevantePct: 5, meta: { retencionPct: 25 } };
  const avisos = (e, n = 3) => avisosRecetas({ estables: e, recetas: resultados({ videos: e, estables: e }, raiz).map((r) => ({ ...r, medidos: Math.min(r.medidos, n) })), config }, raiz, { revisados: ['visto'] }).map((a) => `${a.tipo}:${a.id}`);
  assert.deepEqual(avisos(estables), ['retirar:amenaza', 'nueva:pego']);
  assert.deepEqual(avisos(estables, 2), ['nueva:pego']); // con 2 medidos no se retira nada
  assert.deepEqual(avisos([]), []);
});

test('retirar la saca de las opciones sin borrarla, y siempre quedan 3', () => {
  const datos = structuredClone({ recetas: RECETAS });
  const total = activas(datos.recetas).length;
  cambiarEstado(datos, ids[0], '12 % en 3 videos');
  assert.equal(activas(datos.recetas).length, total - 1);
  assert.equal(datos.recetas[ids[0]].retirada.motivo, '12 % en 3 videos');
  for (const r of ids.slice(1, total - 3)) cambiarEstado(datos, r, 'x');
  assert.throws(() => cambiarEstado(datos, ids.at(-1), 'x'), /menos de 3/);
  cambiarEstado(datos, ids[0]);
  assert.ok(activas(datos.recetas).includes(ids[0]));
});

test('un agente no puede poner una concreta sin que la nombre el dueño', () => {
  for (const args of [['recetas_gancho.mjs', '--proyecto=zz_no_existe', '--receta=amenaza'], ['modo_chat.mjs', 'auto', '--tema=zz no existe', '--receta=amenaza'], ['directo.mjs', '--proyecto=zz_no_existe', '--paso=nuevo', '--receta=amenaza']]) {
    const r = spawnSync(process.execPath, [path.join(import.meta.dirname, args[0]), ...args.slice(1)], { encoding: 'utf8' });
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /solo la elige el dueño/);
  }
  assert.ok(!fs.existsSync(path.join(import.meta.dirname, '..', 'proyectos', 'zz_no_existe')));
});
