// Pruebas del modo de pocos mensajes, en una carpeta temporal y sin red: npm run probar:cierre
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACTORES_DIRECTOR, OBJETOS_LAB, VERBOS_DIRECTOR } from '../libreria/laboratorio2d/catalogo.js';
import { TIPOS_FILA } from '../libreria/laboratorio2d/escena.js';
import {
  EJEMPLO, NOTA_ACTOR, NOTA_FILA, NOTA_OBJETO, NOTA_VERBO, SONIDO_OBJETO, SONIDO_VERBO, anclasEstimadas, hacerEscenas, hacerGuion, leerAccion, leerRespuesta, ponerEfectos, revisar, textoInicial, unir,
} from './chat_contenido.mjs';
import { arreglar, arreglarTexto, enLetras, ordenarNumeros, palabraDicha, parecido } from './chat_arreglos.mjs';
import { decidir, motivosEstilo, motivosReparto } from './guardian_reparto.mjs';
import { auditarSfxGuion, cargarCatalogoSfx, cargarLimitesDuros } from './limites_duros.mjs';
import { anotarAprobacion, comprobarEnlaces, idDeTema, preparar, recibir } from './modo_chat.mjs';
import { esChat, esRapido, motivosModo } from './modo_rapido.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const copia = (x) => structuredClone(x);

/** Un guion entero y válido, hecho con las mismas dos escenas del ejemplo. */
function respuesta() {
  const beats = Array.from({ length: 12 }, (_, i) => {
    const b = { ...copia(EJEMPLO.beats[i % 2]), n: i + 1 };
    // El mundo sigue: el ladrón ya está; el cajero ya está.
    if (i >= 2 && i % 2 === 0) b.acciones = ['inicio | salir | tapa', 'inicio | salir | billetes', 'descontó | cambiar | cajero | fila=saldo, valor=380', 'nunca | subrayar | cajero | fila=ranura', 'vas | aparecer | tu | a_la_izquierda_de=cajero', 'otro | sacudir | ladron', 'llevárselos | accionar | ladron'];
    return b;
  });
  beats[6].texto = 'Haz la prueba con el próximo retiro que hagas en la calle. Si te vas en ese momento otro puede llevárselos.';
  beats[6].acciones.splice(2, 2, 'prueba | resaltar | cajero', 'retiro | subrayar | cajero | fila=ranura', 'calle | sacudir | cajero');
  beats[11].texto = 'A veces alguien tapó la ranura con una pieza de plástico. Mándaselo a tus padres antes de que saquen dinero otra vez.';
  beats[11].acciones = ['inicio | salir | tu', 'alguien | resaltar | ladron', 'ranura | aparecer | tapa | sobre=cajero, fila=ranura', 'plástico | resaltar | tapa', 'padres | aparecer | tu | a_la_izquierda_de=cajero', 'saquen | accionar | tapa', 'otra | resaltar | tu'];
  const t = 'texto de prueba';
  return {
    titulo: t, descripcion: t, arquetipo: 'error_comun', ideaCentral: t, operacionMental: [t], lecturaEnFrio: t, disparadorComentarios: t, razonCompartir: t, promesa: t, avisoLegal: t, comentarioFijado: t, respiro: 8,
    prediccion: { tipo: 'formula', retencionPct: 25, causa: 'gancho', cambio: t }, fuentes: [{ dato: t, url: 'https://www.ejemplo.com/dato', beats: [2] }], actores: copia(EJEMPLO.actores), beats,
  };
}

function taller() {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_chat_'));
  fs.mkdirSync(path.join(raiz, 'reglas'), { recursive: true });
  fs.mkdirSync(path.join(raiz, 'proyectos'));
  fs.writeFileSync(path.join(raiz, 'reglas/reparto.json'), '{"exentos":[]}');
  for (const f of ['estilos.json', 'lazo.json']) fs.copyFileSync(path.join(REPO, 'reglas', f), path.join(raiz, 'reglas', f));
  const pedir = async (url) => ({ status: url.includes('inventada') ? 404 : 200 });
  const enviar = (x) => recibir({ id: 'video', crudo: JSON.stringify(x), raiz, pedir, qa: async () => [] });
  return { raiz, enviar, en: (f) => path.join(raiz, 'proyectos/video', f), leer: (f) => JSON.parse(fs.readFileSync(path.join(raiz, 'proyectos/video', f), 'utf8')) };
}

test('el texto para pegar explica todas las piezas de la librería y sigue siendo corto', () => {
  for (const [notas, nombres] of [[NOTA_ACTOR, Object.keys(ACTORES_DIRECTOR)], [NOTA_OBJETO, OBJETOS_LAB], [NOTA_VERBO, VERBOS_DIRECTOR], [NOTA_FILA, TIPOS_FILA]]) assert.deepEqual(Object.keys(notas).sort(), [...nombres].sort());
  const texto = textoInicial({ tema: 'Un tema', orden: 'x'.repeat(300), datos: 'dato propio' });
  assert.doesNotMatch(texto, /undefined|\[object/);
  assert.match(texto, /dato propio/);
  assert.ok(texto.length < 14000, `${texto.length} letras: cada una se paga en todos los mensajes`);
});

test('el ejemplo que ve el chat cumple las mismas reglas que se le exigen', () => {
  const { errores } = revisar({ ...respuesta(), beats: EJEMPLO.beats, actores: EJEMPLO.actores });
  assert.deepEqual(errores.filter((e) => e.beat), []);
});

test('lee la respuesta con texto alrededor, comas de más o en dos partes, y avisa si está cortada', () => {
  assert.deepEqual(leerRespuesta('Claro:\n```json\n{"a": [1, 2,],}\n```\nListo.'), { a: [1, 2] });
  assert.deepEqual(leerRespuesta('```json\n{"a": 1,\n```\n```json\n"b": 2}\n```'), { a: 1, b: 2 });
  assert.throws(() => leerRespuesta('{"a": [1, {"b": 2}'), /cortada/);
  assert.throws(() => leerRespuesta('hola'), /No encuentro/);
  assert.deepEqual(leerAccion('mil#2 | conectar | tu | a=banco, texto=paga, y espera, camara=fija'), { en: 'mil#2', hacer: 'conectar', actor: 'tu', a: 'banco', texto: 'paga, y espera', camara: 'fija' });
});

test('una respuesta buena pasa, y cada fallo se señala en su beat', () => {
  assert.deepEqual(revisar(respuesta()).errores, []);
  const fallo = (cambiar) => { const d = respuesta(); cambiar(d); return revisar(d).errores.map((e) => `${e.beat || ''} ${e.mensaje}`).join('\n'); };
  assert.match(fallo((d) => { d.beats[1].acciones[3] = 'metal | resaltar | tapa'; }), /beat_02 .*"metal" no se dice/);
  assert.match(fallo((d) => { d.beats[0].texto = d.beats[0].texto.replace('dinero pero', 'dinero, pero'); }), /beat_01 .*signos prohibidos/);
  assert.match(fallo((d) => { d.beats[0].acciones = d.beats[0].acciones.slice(0, 3); }), /beat_01 .*no pasa nada/);
  assert.match(fallo((d) => { d.beats[2].texto = 'El cajero te descontó quinientos dólares pero nunca te dio los billetes. Si te vas en ese momento otro puede llevárselos.'; }), /beat_03 .*ningún actor muestra 500/);
  assert.match(fallo((d) => { d.beats[1].acciones[2] = 'ranura | aparecer | nave'; }), /beat_02 .*"nave" no está en actores/);
  assert.match(fallo((d) => { d.fuentes = []; }), /Falta "fuentes"/);
  assert.match(fallo((d) => { d.beats.splice(4, 1); }), /sin saltos/);
  assert.match(fallo((d) => { d.beats[3].texto = 'Esto casi nadie lo sabe sobre la ranura de plástico. Tus billetes sí salieron pero chocaron contra esa tapa.'; }), /beat_04 .*casi nadie/);
});

test('una corrección parcial solo cambia lo que trae', () => {
  const antes = respuesta();
  const d = unir(antes, { actores: { casa: { tipo: 'objeto', objeto: 'casa' } }, beats: [{ n: 3, titular: 'OTRO' }] });
  assert.equal(d.beats.length, 12);
  assert.equal(d.beats[2].titular, 'OTRO');
  assert.equal(d.beats[2].texto, antes.beats[2].texto);
  assert.ok(d.actores.casa && d.actores.cajero);
});

test('la voz lleva una pausa larga en la revelación y una media dentro de los límites', () => {
  const lim = cargarLimitesDuros().perfiles.stupy_doo.pausas;
  for (const respiro of [8, 1, 99, undefined]) {
    const p = hacerGuion({ ...respuesta(), respiro }).beats.map((b) => b.pausaPreSeg + b.pausaPostSeg);
    const media = p.reduce((a, b) => a + b) / p.length;
    assert.ok(media >= lim.mediaMin && media <= lim.mediaMax, `media ${media}`);
    assert.ok(p.some((x) => x >= lim.pausaLargaMinSeg && x <= lim.pausaLargaMaxSeg));
    assert.ok(Math.max(...p) <= lim.beatMaxSeg);
  }
});

test('los efectos existen, no piden créditos y cumplen los límites del canal', () => {
  const { indiceCatalogo } = cargarCatalogoSfx();
  for (const n of [...Object.values(SONIDO_OBJETO), ...Object.values(SONIDO_VERBO)].flat()) {
    assert.ok(indiceCatalogo.has(n), `falta ${n}`);
    assert.doesNotMatch(indiceCatalogo.get(n).licencia || '', /BY/, n);
  }
  assert.deepEqual(OBJETOS_LAB.filter((o) => !SONIDO_OBJETO[o]), []);
  assert.deepEqual(VERBOS_DIRECTOR.filter((v) => v !== 'salir' && !SONIDO_VERBO[v]), []);
  const guion = hacerGuion(respuesta());
  const anclas = anclasEstimadas(guion);
  const total = ponerEfectos(guion, hacerEscenas(respuesta()), anclas);
  const minutos = Object.values(anclas).reduce((s, a) => s + a.duracion, 0) / 60;
  assert.ok(total / minutos >= 20 && total / minutos <= 30, `${total / minutos} por minuto`);
  assert.ok(guion.beats.every((b) => b.sfx.length <= 3));
  assert.ok(guion.beats.filter((b) => b.sfx.some((s) => s.enSeg <= 0.25)).length >= guion.beats.length / 2);
  const a = auditarSfxGuion({ guion, perfil: cargarLimitesDuros().perfiles.stupy_doo });
  assert.deepEqual([a.inexistentes, a.repetidos, a.escalera.detectado], [[], [], false]);
});

test('de la primera respuesta al proyecto listo, con una corrección en medio', async () => {
  const { raiz, enviar, en, leer } = taller();
  await assert.rejects(enviar(respuesta()), /no es un video de pocos mensajes/);
  preparar({ id: 'video', tema: 'Un tema', raiz });
  assert.ok(esChat('video', raiz) && esRapido('video', raiz));

  const mala = respuesta();
  mala.fuentes[0].url = 'https://www.ejemplo.com/inventada';
  mala.beats[1].acciones[3] = 'metal | resaltar | nave';
  const r1 = await enviar(mala);
  assert.equal(r1.ok, false);
  const pedido = fs.readFileSync(r1.archivo, 'utf8');
  assert.match(pedido, /no existe \(404\)/);
  assert.match(pedido, /beats 2 completos/);
  assert.equal(fs.existsSync(en('guion.json')), false, 'con fallos no se escribe el proyecto');

  const r2 = await enviar({ fuentes: respuesta().fuentes, beats: [respuesta().beats[1]] });
  assert.deepEqual(r2, { ok: true, errores: [], archivo: en('chat/3_leer_antes_de_aprobar.txt') });
  assert.equal(fs.existsSync(en('chat/2_corregir.txt')), false);
  assert.equal(leer('escenas.json').beats.length, 12);
  assert.equal(leer('prediccion.json').tipo, 'formula');
  assert.deepEqual([motivosEstilo('video', raiz), motivosReparto('video', raiz), motivosModo('video', raiz)], [[], [], []]);
  assert.throws(() => preparar({ id: 'video', tema: 'Otro', raiz }), /ya tiene guion/);
  for (const agente of [null, 'a1']) assert.match(decidir({ trabajo: [{ id: 'video', archivo: 'escenas.json', estaciones: ['escenas'] }], agente, raiz }), /sin agentes/);
});

test('la aprobación es del dueño y se pierde si cambia lo que aprobó', async () => {
  const { raiz, enviar, leer } = taller();
  preparar({ id: 'video', tema: 'Un tema', raiz });
  await enviar(respuesta());
  assert.equal(leer('proyecto.json').lecturaEnFrioRevision, undefined, 'el programa nunca aprueba solo');
  anotarAprobacion('video', respuesta(), raiz);
  const soloImagen = respuesta().beats[1];
  soloImagen.acciones[3] = 'plástico | sacudir | tapa';
  await enviar({ beats: [soloImagen] });
  assert.equal(leer('proyecto.json').lecturaEnFrioRevision.aprobado, true, 'cambiar una acción no toca lo aprobado');
  const otroTexto = { ...soloImagen, texto: soloImagen.texto.replace('A veces', 'Otras veces') };
  assert.deepEqual((await enviar({ beats: [otroTexto] })).errores, []);
  assert.equal(leer('proyecto.json').lecturaEnFrioRevision, undefined);
});

test('un sitio que rechaza programas no se da por falso', async () => {
  const { rotos, avisos } = await comprobarEnlaces([{ url: 'https://a.com/x' }, { url: 'https://b.com/x' }, { url: 'https://c.com/x' }], async (u) => {
    if (u.includes('a.com')) return { status: 403 };
    if (u.includes('b.com')) throw Object.assign(new Error('x'), { cause: { code: 'ENOTFOUND' } });
    return { status: 200 };
  });
  assert.deepEqual([Object.keys(rotos), Object.keys(avisos)], [['https://b.com/x'], ['https://a.com/x']]);
  assert.equal(idDeTema('¿Qué hacer si el cajero no te da los billetes?'), 'hacer_cajero_billetes');
});

/* ------------------------------------------------------------------ arreglos sin gastar mensajes */

const quedan = (d) => revisar(d).errores.map((e) => `${e.beat || ''} ${e.mensaje}`);
const romper = (cambiar) => { const d = respuesta(); cambiar(d); return d; };

test('una respuesta buena no se toca', () => {
  const { datos, hechos, anadidas } = arreglar(respuesta());
  assert.deepEqual([datos, hechos, anadidas], [respuesta(), [], []]);
});

test('un nombre solo se corrige si hay un único parecido', () => {
  assert.equal(parecido('Ladrón', ['ladron', 'tapa']), 'ladron');
  assert.equal(parecido('resalar', VERBOS_DIRECTOR), 'resaltar');
  assert.equal(parecido('billete3', ['billete2', 'tapa']), null);
  assert.equal(parecido('casa', ['cama', 'capa']), null);
  assert.equal(parecido('nave', ['tapa', 'tu']), null);
});

test('los números pasan a letras solo cuando no hay dudas', () => {
  assert.deepEqual([0, 16, 21, 100, 101, 1000, 1500, 21000, 999999].map((n) => enLetras(n)), ['cero', 'dieciséis', 'veintiuno', 'cien', 'ciento uno', 'mil', 'mil quinientos', 'veintiún mil', 'novecientos noventa y nueve mil novecientos noventa y nueve']);
  assert.equal(arreglarTexto('¿Perdiste 500 dólares? El 30% no vuelve!'), 'Perdiste quinientos dólares. El treinta por ciento no vuelve.');
  assert.equal(arreglarTexto('Espera 21 días y 200 personas pierden 1.500 pesos.'), 'Espera veintiún días y doscientas personas pierden mil quinientos pesos.');
  for (const t of ['Llega a las 3:00 con 2.5 kilos.', 'Son 200 cosas.', 'Si te vas, pierdes.']) assert.equal(arreglarTexto(t), t);
});

test('una palabra que no se dice pasa a la de su familia, y si no hay, se deja', () => {
  const texto = 'El cajero te descontó quinientos dólares. El cajero falló.';
  assert.equal(palabraDicha('descontaron', texto), 'descontó');
  assert.equal(palabraDicha('cajero#5', texto), 'cajero#2');
  assert.equal(palabraDicha('te descontó', texto), 'descontó');
  assert.equal(palabraDicha('500', texto), 'quinientos');
  assert.equal(palabraDicha('inicios', texto), 'inicio');
  assert.equal(palabraDicha('metal', texto), null);
});

test('cada fallo mecánico se arregla solo', () => {
  const casos = {
    escritura: (d) => { d.beats[1].acciones[1] = 'alguien | Resaltár | Ladrón'; d.actores.tapa.acento = 'rojo'; d.actores.tapa.brillo = 3; },
    dosPosiciones: (d) => { d.beats[0].acciones[4] = 'otro | aparecer | ladron | junto_a=cajero, encima_de=cajero'; },
    fila: (d) => { d.beats[0].acciones[1] = 'descontó | cambiar | cajero | fila=Saldo, valor=380'; },
    signos: (d) => { d.beats[1].texto = d.beats[1].texto.replace('A veces', '¿A veces').replace('plástico.', 'plástico?'); },
    palabra: (d) => { d.beats[0].acciones[1] = 'descontaron | cambiar | cajero | fila=saldo, valor=380'; },
    orden: (d) => { d.beats[1].acciones.splice(2, 1); d.beats[1].acciones.splice(3, 0, 'billetes | aparecer | tapa | sobre=cajero, fila=ranura'); },
    entrada: (d) => { d.beats[0].acciones.splice(4, 1, 'otro | sacudir | cajero'); },
    relacion: (d) => { d.beats[0].acciones[3] = 'vas | aparecer | tu | a_la_izquierda_de=billetes'; },
  };
  for (const [nombre, cambiar] of Object.entries(casos)) {
    const mala = romper(cambiar);
    assert.notDeepEqual(quedan(mala), [], `${nombre}: el caso debe fallar antes`);
    const { datos, hechos } = arreglar(mala);
    assert.deepEqual(quedan(datos), [], nombre);
    assert.ok(hechos.length, nombre);
  }
});

test('un hueco se resalta y una cantidad dicha se muestra', () => {
  const quieto = (cuantas, arranque) => romper((d) => {
    d.beats[0].acciones = d.beats[0].acciones.slice(0, cuantas);
    d.beats[1].acciones.splice(0, 2, ...arranque, 'alguien | aparecer | ladron | junto_a=cajero');
    d.beats[2].acciones.splice(4, 0, 'vas | aparecer | tu | a_la_izquierda_de=cajero');
  });
  const vacio = arreglar(quieto(4, ['inicio | salir | tu']));
  assert.deepEqual(quedan(vacio.datos), []);
  assert.deepEqual(vacio.anadidas.map((a) => [a.beat, a.hacer]), [[1, 'resaltar']]);
  assert.notDeepEqual(quedan(arreglar(quieto(3, [])).datos), [], 'más de 6 s quietos no se tapan con un resaltado');
  const cifra = arreglar(romper((d) => { d.beats[2].texto = 'El cajero te descontó quinientos dólares pero nunca te dio los billetes. Si te vas en ese momento otro puede llevárselos.'; }));
  assert.deepEqual(quedan(cifra.datos), []);
  assert.deepEqual(cifra.datos.actores.cifra_500, { tipo: 'cifra', valor: 500, prefijo: '$', acento: 'ambar' });
});

test('no pasa de 3 acciones añadidas por video ni de 1 por beat, tampoco entre rondas', () => {
  const flojo = romper((d) => { for (const i of [2, 4, 8, 10]) d.beats[i].acciones = d.beats[i].acciones.filter((a) => !/^(vas|otro|llevárselos)/.test(a)); });
  const r = arreglar(flojo);
  assert.equal(r.anadidas.length, 3);
  assert.equal(new Set(r.anadidas.map((a) => a.beat)).size, 3);
  assert.notDeepEqual(quedan(r.datos), [], 'el resto lo corrige el chat');
  assert.deepEqual(arreglar(r.datos, { previas: r.anadidas }).anadidas, r.anadidas);
});

test('lo que cambia el sentido vuelve al chat sin tocar', () => {
  for (const cambiar of [
    (d) => { d.fuentes = []; },
    (d) => { d.prediccion.tipo = 'otro'; },
    (d) => { d.beats[0].texto = d.beats[0].texto.replace('dinero pero', 'dinero, pero'); },
    (d) => { d.actores.tapa = { tipo: 'etiqueta', texto: 'un rótulo larguísimo que no cabe en pantalla' }; },
  ]) {
    const mala = romper(cambiar);
    const { datos } = arreglar(mala);
    assert.notDeepEqual(quedan(datos), []);
    assert.deepEqual([datos.fuentes, datos.prediccion, datos.beats.map((b) => b.texto), datos.actores.tapa.texto], [mala.fuentes, mala.prediccion, mala.beats.map((b) => b.texto), mala.actores.tapa.texto]);
  }
});

test('con la voz ya aprobada solo cambia la imagen', () => {
  const d = romper((x) => { x.beats[1].texto = '¿Hola?'; x.beats[0].acciones[1] = 'descontaron | cambiar | cajero | fila=saldo, valor=380'; });
  const { datos } = arreglar(d, { soloImagen: true });
  assert.equal(datos.beats[1].texto, '¿Hola?');
  assert.equal(datos.beats[0].acciones[1].en, 'descontó');
});

test('los números de beat se leen, pero un salto no se renumera', () => {
  assert.deepEqual(ordenarNumeros({ beats: [{ n: 'beat_01' }, { n: '2' }] }, true).beats.map((b) => b.n), [1, 2]);
  assert.deepEqual(ordenarNumeros({ beats: [{}, {}] }, true).beats.map((b) => b.n), [1, 2]);
  assert.deepEqual(ordenarNumeros({ beats: [{}, {}] }, false).beats.map((b) => b.n), [undefined, undefined]);
  assert.deepEqual(ordenarNumeros({ beats: [{ n: 4 }, { n: 6 }] }, true).beats.map((b) => b.n), [4, 6]);
});

test('un fallo simple no gasta un segundo mensaje, y el dueño ve qué se arregló', async () => {
  const { raiz, enviar, leer } = taller();
  preparar({ id: 'video', tema: 'Un tema', raiz });
  const r = await enviar(romper((d) => { d.beats[0].acciones[1] = 'descontaron | cambiar | cajero | fila=saldo, valor=380'; }));
  assert.equal(r.ok, true);
  assert.match(fs.readFileSync(r.archivo, 'utf8'), /LO QUE ARREGLÓ EL PROGRAMA\n- Parte 1: .*descontó/);
  const e = leer('chat/estado.json');
  assert.deepEqual([e.respuestas, e.arreglosTotales, e.pendientes], [1, 1, undefined]);
});
